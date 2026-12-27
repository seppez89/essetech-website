/**
 * POST /api/book: takes a booking from /book.html.
 *
 * 1. Re-checks the slot is still free in Apple Calendar.
 * 2. Creates a Microsoft Teams meeting, if the visitor chose Teams (not a phone
 *    call) and Microsoft 365 is configured.
 * 3. Writes the event into Apple Calendar.
 * 4. Emails the visitor an invite (with the Teams link and an .ics file) and
 *    emails Jonathon the details.
 *
 * Env (calendar ones are in api/_cal.js):
 *   RESEND_API_KEY                       required, sends the emails
 *   BOOK_FROM                            default "Jonathon at Essetech <bookings@essetech.com.au>"
 *   BOOK_NOTIFY                          default jonathon@essetech.com.au
 *   MS_TENANT_ID, MS_CLIENT_ID,
 *   MS_CLIENT_SECRET, MS_USER            optional; Microsoft 365 app + mailbox that hosts the Teams meetings
 *   TEAMS_LINK                           optional; one standing Teams meeting link used for every booking
 *                                        when the Microsoft 365 app above is not set up
 */

const crypto = require('crypto');
const { TZ, DURATION, MIN, availability, buildIcs, writeEvent } = require('./_cal');

const FROM = process.env.BOOK_FROM || 'Jonathon at Essetech <bookings@essetech.com.au>';
const NOTIFY = process.env.BOOK_NOTIFY || 'jonathon@essetech.com.au';
const TOPICS = ['AI and automation', 'IT support', 'A new website', 'Something else'];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max) : '');

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 20000) throw new Error('too big');
    chunks.push(c);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

// Light per-instance throttle: 5 bookings per 10 minutes per address.
const hits = new Map();
function throttled(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * MIN);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 500) hits.clear();
  return list.length > 5;
}

async function teamsMeeting({ subject, start, end, html }) {
  const { MS_TENANT_ID: tenant, MS_CLIENT_ID: id, MS_CLIENT_SECRET: secret, MS_USER: user } = process.env;
  if (!tenant || !id || !secret || !user) return /^https:\/\/teams\.(microsoft|live)\.com\//.test(process.env.TEAMS_LINK || '') ? process.env.TEAMS_LINK.trim() : null;
  const tok = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials', scope: 'https://graph.microsoft.com/.default' }),
  });
  if (!tok.ok) throw new Error(`graph token ${tok.status}`);
  const { access_token } = await tok.json();
  const headers = { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' };
  const base = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(user)}/events`;
  const iso = (ms) => new Date(ms).toISOString().slice(0, 19);
  const r = await fetch(base, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      subject,
      body: { contentType: 'HTML', content: html },
      start: { dateTime: iso(start), timeZone: 'UTC' },
      end: { dateTime: iso(end), timeZone: 'UTC' },
      isOnlineMeeting: true,
      onlineMeetingProvider: 'teamsForBusiness',
    }),
  });
  if (!r.ok) throw new Error(`graph event ${r.status} ${(await r.text()).slice(0, 300)}`);
  let ev = await r.json();
  if (!ev.onlineMeeting || !ev.onlineMeeting.joinUrl) {
    const again = await fetch(`${base}/${ev.id}?$select=onlineMeeting`, { headers });
    if (again.ok) ev = await again.json();
  }
  return (ev.onlineMeeting && ev.onlineMeeting.joinUrl) || null;
}

async function email(payload) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error(`resend ${r.status} ${(await r.text()).slice(0, 300)}`);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false });
  }
  let body;
  try {
    body = await readBody(req);
  } catch {
    return send(res, 400, { ok: false });
  }
  // Honeypot: bots fill the hidden field. Pretend it worked, do nothing.
  if (body._honey) return send(res, 200, { ok: true, teams: false });

  const name = clean(body.name, 80);
  const mail = clean(body.email, 120);
  const phone = clean(body.phone, 30);
  const note = clean(body.note, 600);
  const topic = TOPICS.includes(body.topic) ? body.topic : 'Something else';
  const start = Date.parse(body.start);
  const byPhone = body.mode === 'phone';
  if (byPhone && phone.replace(/\D/g, '').length < 8) return send(res, 400, { ok: false });
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) || !Number.isFinite(start)) return send(res, 400, { ok: false });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (throttled(ip)) return send(res, 429, { ok: false });
  if (!process.env.RESEND_API_KEY) {
    console.error('book: RESEND_API_KEY not set');
    return send(res, 503, { ok: false });
  }

  // The slot must be one we offer and still free right now.
  let days;
  try {
    days = await availability();
  } catch (e) {
    console.error('book: availability', e.message);
    return send(res, e.code === 'NOT_CONFIGURED' ? 503 : 502, { ok: false });
  }
  const slot = days.flatMap((d) => d.slots).find((s) => Date.parse(s.t) === start);
  if (!slot || !slot.free) return send(res, 409, { ok: false, taken: true });

  const end = start + DURATION * MIN;
  const fmt = (o) => new Intl.DateTimeFormat('en-AU', { timeZone: TZ, ...o });
  const dateStr = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(start);
  const time = (ms) => fmt({ hour: 'numeric', minute: '2-digit', hour12: true }).format(ms).toLowerCase();
  const zone = (fmt({ timeZoneName: 'short' }).formatToParts(start).find((p) => p.type === 'timeZoneName') || {}).value || 'Adelaide time';
  const when = `${dateStr}, ${time(start)} to ${time(end)} ${zone}`;
  const details = [`How: ${byPhone ? 'Phone call' : 'Microsoft Teams'}`, `With: ${name}`, `Email: ${mail}`, phone && `Phone: ${phone}`, `About: ${topic}`, note && `Note: ${note}`].filter(Boolean);

  let joinUrl = null;
  try {
    if (!byPhone) joinUrl = await teamsMeeting({ subject: `Essetech meeting: ${name}`, start, end, html: details.map(esc).join('<br>') });
  } catch (e) {
    console.error('book: teams', e.message);
  }

  const uid = `${crypto.randomUUID()}@essetech.com.au`;
  try {
    await writeEvent(
      uid,
      buildIcs({
        uid,
        start,
        end,
        summary: `${byPhone ? 'Call' : 'Meeting'}: ${name} (${topic})`,
        description: [...details, byPhone ? `Call them on ${phone}` : joinUrl ? `Teams: ${joinUrl}` : 'No Teams link was created. Send one before the call.', 'Booked on essetech.com.au/book'].join('\n'),
        location: byPhone ? `Phone ${phone}` : joinUrl ? 'Microsoft Teams' : '',
        url: joinUrl || '',
      })
    );
  } catch (e) {
    console.error('book: calendar write', e.message);
    return send(res, 502, { ok: false });
  }

  const first = name.split(/\s+/)[0];
  const invite = buildIcs({
    uid,
    start,
    end,
    method: 'PUBLISH',
    summary: 'Meeting with Jonathon (Essetech)',
    description: byPhone ? `Phone call. Jonathon will ring you on ${phone}.` : joinUrl ? `Join on Microsoft Teams: ${joinUrl}` : 'Jonathon will send the meeting link before the call.',
    location: byPhone ? 'Phone call' : joinUrl ? 'Microsoft Teams' : '',
    url: joinUrl || '',
  });
  const button = joinUrl
    ? `<p style="margin:26px 0 0"><a href="${esc(joinUrl)}" style="display:inline-block;background:#E84425;color:#ffffff;font-weight:700;font-size:16px;padding:14px 26px;border-radius:999px;text-decoration:none">Join on Microsoft Teams</a></p>`
    : `<p style="margin:22px 0 0;font-size:16px;line-height:1.6;color:#111a33">${byPhone ? `I'll call you on ${esc(phone)} at that time.` : "I'll send the meeting link before the call."}</p>`;
  const clientHtml = `<div style="background:#f5f4ef;padding:32px 16px;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif">
<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:18px;padding:36px 32px;color:#111a33">
<img src="https://www.essetech.com.au/essetech-logo.png" width="76" alt="Essetech" style="display:block;border:0">
<h1 style="margin:26px 0 0;font-size:26px;line-height:1.2;color:#111a33">You're booked, ${esc(first)}.</h1>
<p style="margin:14px 0 0;font-size:16px;line-height:1.6;color:#111a33">Looking forward to it. Here are the details.</p>
<div style="margin:22px 0 0;border:1px solid #e3e1d9;border-radius:14px;padding:18px 20px">
<div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#6b7280">Meeting with Jonathon, Essetech</div>
<div style="margin-top:8px;font-size:20px;font-weight:700;color:#111a33">${esc(dateStr)}</div>
<div style="margin-top:4px;font-size:16px;color:#111a33">${esc(time(start))} to ${esc(time(end))} ${esc(zone)}, 30 minutes</div>
</div>
${button}
<p style="margin:26px 0 0;font-size:14px;line-height:1.6;color:#6b7280">The attached file adds this to your calendar. Need to change the time? Reply to this email.</p>
<p style="margin:22px 0 0;font-size:15px;line-height:1.6;color:#111a33">Jonathon<br>Essetech<br><a href="tel:0404311791" style="color:#111a33">0404 311 791</a></p>
</div></div>`;
  const clientText = `You're booked, ${first}.\n\nMeeting with Jonathon, Essetech\n${when}\n\n${byPhone ? `I'll call you on ${phone} at that time.` : joinUrl ? `Join on Microsoft Teams: ${joinUrl}` : "I'll send the meeting link before the call."}\n\nNeed to change the time? Reply to this email.\n\nJonathon\nEssetech\n0404 311 791`;

  let clientSent = true;
  try {
    await email({
      from: FROM,
      to: [mail],
      reply_to: NOTIFY,
      subject: `Booked: ${fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(start)}, ${time(start)} with Jonathon (Essetech)`,
      html: clientHtml,
      text: clientText,
      attachments: [{ filename: 'essetech-meeting.ics', content: Buffer.from(invite).toString('base64') }],
    });
  } catch (e) {
    clientSent = false;
    console.error('book: client email', e.message);
  }

  const warn = [!clientSent && 'The invite email to them FAILED. Email them yourself.', !joinUrl && !byPhone && 'No Teams link was created. Send one before the call.'].filter(Boolean);
  try {
    await email({
      from: FROM,
      to: [NOTIFY],
      reply_to: mail,
      subject: `New booking: ${name}, ${fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(start)} ${time(start)}`.replace(/[\r\n]+/g, ' '),
      html: `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;font-size:15px;line-height:1.6;color:#111"><p style="margin:0 0 10px"><strong>${esc(when)}</strong></p><p style="margin:0 0 10px;white-space:pre-wrap">${esc(details.join('\n'))}</p>${joinUrl ? `<p style="margin:0 0 10px"><a href="${esc(joinUrl)}">Teams link</a></p>` : ''}${warn.map((w) => `<p style="margin:0 0 10px;color:#b42318"><strong>${esc(w)}</strong></p>`).join('')}<p style="margin:0;color:#666">It's in your Apple Calendar. Reply to this email to answer ${esc(first)}.</p></div>`,
      text: [when, ...details, joinUrl ? `Teams: ${joinUrl}` : '', ...warn].filter(Boolean).join('\n'),
    });
  } catch (e) {
    console.error('book: notify email', e.message);
  }

  return send(res, 200, { ok: true, mode: byPhone ? 'phone' : 'teams', teams: !!joinUrl, joinUrl: joinUrl || undefined });
};
