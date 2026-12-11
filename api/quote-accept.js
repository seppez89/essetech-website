/**
 * Online sign-off for a client proposal page (first used by /proposals/jdrf-k7m2x9/, 11 Dec 2026).
 *
 * The page posts the signer's choices as JSON. This function works out the prices
 * itself (so the record can't be altered in the browser), then sends two emails
 * through Resend:
 *   1. the signed acceptance to Essetech, with Reply-To set to the signer
 *   2. a copy of the same record to the signer, with Reply-To set to Essetech
 *
 * PRICES LIVE IN TWO PLACES. If a price changes, change it here AND in the `Q`
 * object near the bottom of the proposal's index.html, and bump `version` in both.
 *
 * Env: RESEND_API_KEY (required), ENQUIRY_TO, ENQUIRY_FROM (optional overrides).
 */

const TO = process.env.ENQUIRY_TO || 'jonathon@essetech.com.au';
const FROM = process.env.ENQUIRY_FROM || 'Essetech <website@essetech.com.au>';
const ORIGIN = 'https://www.essetech.com.au';

const PROPOSALS = {
  'jdrf-k7m2x9': {
    client: 'JDR Foundation',
    url: ORIGIN + '/proposals/jdrf-k7m2x9/',
    version: '1.1',
    users: 3,
    managedPerUser: 149,
    adhocRate: 150,
    onsiteMin: 350,
    pcSetup: 650,
    licenceMove: 300,
    pcs: { a: { name: 'New PC, Intel Core i5 (16GB, 512GB SSD)', price: 1910 }, b: { name: 'New PC, Intel Core i7 (16GB, 512GB SSD)', price: 2115 } },
    web: ['Website care', 'Upgrade', 'Full transformation'],
  },
};

const money = (n) => '$' + Number(n).toLocaleString('en-AU');
const incGst = (n) => '$' + (n * 1.1).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').trim().slice(0, max || 200) : '');

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

/** Turn the signer's choices into priced lines and totals. */
function price(P, b) {
  const managed = b.support === 'managed';
  const lines = [];
  let monthly = 0;
  let once = 0;
  if (managed) {
    monthly = P.managedPerUser * P.users;
    lines.push([`Managed IT for ${P.users} people`, `${money(monthly)} a month + GST`]);
  } else {
    lines.push(['Ad hoc support', `${money(P.adhocRate)} an hour + GST, only when you call`]);
  }
  if (b.pc) {
    const pc = P.pcs[b.pcmodel] || P.pcs.a;
    once += pc.price + P.pcSetup;
    lines.push([pc.name, `${money(pc.price)} + GST`]);
    lines.push(['PC setup and file move', `${money(P.pcSetup)} + GST`]);
  }
  if (b.licence) {
    if (managed) lines.push(['Move to not-for-profit licences', 'Included with Managed IT']);
    else { once += P.licenceMove; lines.push(['Move to not-for-profit licences', `${money(P.licenceMove)} + GST`]); }
  }
  const web = (Array.isArray(b.web) ? b.web : []).filter((w) => P.web.includes(w));
  web.forEach((w) => lines.push([`Website: ${w.toLowerCase()}`, 'Quote requested, no commitment']));
  lines.push(['On-site visits, if ever needed', `${money(P.adhocRate)} an hour, ${money(P.onsiteMin)} minimum visit`]);
  return { managed, lines, monthly, once, web };
}

function table(rows) {
  return `<table style="border-collapse:collapse;width:100%;max-width:560px">${rows
    .map(([k, v]) => `<tr><td style="padding:9px 12px;border:1px solid #e3e8f3;background:#f6f8fd;font-weight:600;vertical-align:top">${esc(k)}</td><td style="padding:9px 12px;border:1px solid #e3e8f3;vertical-align:top">${esc(v)}</td></tr>`)
    .join('')}</table>`;
}

async function resend(key, payload) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error(`resend ${r.status}: ${await r.text()}`);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false });
  }

  let b;
  try {
    b = await readBody(req);
  } catch {
    return send(res, 400, { ok: false });
  }

  // Honeypot: bots fill the hidden field. Pretend it worked, send nothing.
  if (b._honey) return send(res, 200, { ok: true, copy: false });

  const P = PROPOSALS[b.proposal];
  const name = clean(b.name, 120);
  const position = clean(b.position, 120);
  const email = clean(b.email, 200);
  const organisation = clean(b.organisation, 200);
  const abn = clean(b.abn, 40);
  const message = typeof b.message === 'string' ? b.message.trim().slice(0, 3000) : '';
  if (!P || !name || !position || !organisation || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || b.agree !== true || !['managed', 'adhoc'].includes(b.support)) {
    return send(res, 400, { ok: false });
  }
  // The page and this function must agree on the prices being accepted.
  if (b.version !== P.version) return send(res, 409, { ok: false, reason: 'version' });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('quote-accept: RESEND_API_KEY not set');
    return send(res, 500, { ok: false });
  }

  const q = price(P, b);
  const when = new Date().toLocaleString('en-AU', { timeZone: 'Australia/Adelaide', dateStyle: 'full', timeStyle: 'short' }) + ' (Adelaide time)';
  const accepted = q.managed ? `This quote and the Managed IT Services Agreement, version ${P.version}` : 'This quote and the ad hoc rates shown on the proposal page';
  const totals = [
    ['Each month', q.monthly ? `${money(q.monthly)} + GST (${incGst(q.monthly)} inc GST)` : 'Nothing. You pay only when you call'],
    ['One-off', q.once ? `${money(q.once)} + GST (${incGst(q.once)} inc GST)` : 'Nothing'],
  ];
  const signer = [
    ['Signed by', `${name}, ${position}`],
    ['For', organisation + (abn ? ` (ABN ${abn})` : '')],
    ['Email', email],
    ['Signed online', when],
    ['Accepted', accepted],
  ];
  const textBlock = (rows) => rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const ip = clean(String(req.headers['x-forwarded-for'] || '').split(',')[0], 60);

  // 1. Essetech's copy. If this fails, the sign-off has not been received.
  try {
    await resend(key, {
      from: FROM,
      to: [TO],
      reply_to: email,
      subject: `QUOTE ACCEPTED: ${P.client}: ${name}`,
      html: `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;font-size:15px;color:#111a33">
<p style="margin:0 0 14px"><b>${esc(name)}</b> signed off the ${esc(P.client)} proposal online. Reply to this email to answer them.</p>
${table(q.lines)}<div style="height:12px"></div>${table(totals)}<div style="height:12px"></div>${table(signer.concat(message ? [['Message', message]] : [], [['Sent from', ip || 'unknown'], ['Proposal page', P.url]]))}
</div>`,
      text: `${name} signed off the ${P.client} proposal online.\n\n${textBlock(q.lines)}\n\n${textBlock(totals)}\n\n${textBlock(signer)}${message ? `\nMessage: ${message}` : ''}\nSent from: ${ip || 'unknown'}\nProposal page: ${P.url}`,
    });
  } catch (e) {
    console.error('quote-accept: essetech copy failed', e);
    return send(res, 502, { ok: false });
  }

  // 2. The signer's copy. A failure here doesn't undo the sign-off; the page tells them to print instead.
  let copy = true;
  try {
    await resend(key, {
      from: FROM,
      to: [email],
      reply_to: TO,
      subject: `Your copy: IT proposal accepted for ${organisation}`,
      html: `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;font-size:15px;line-height:1.6;color:#111a33;max-width:600px">
<p style="margin:0 0 18px"><img src="${ORIGIN}/essetech-logo.png" alt="Essetech" height="56" style="height:56px;width:auto;border:0"></p>
<p style="margin:0 0 14px">Hi ${esc(name.split(' ')[0])},</p>
<p style="margin:0 0 14px">Thank you. This is your copy of what you signed off online. Jonathon will be in touch within one business day to confirm the next steps and send a countersigned copy.</p>
<p style="margin:18px 0 8px;font-weight:700">What you chose</p>
${table(q.lines)}
<p style="margin:18px 0 8px;font-weight:700">Totals</p>
${table(totals)}
<p style="margin:18px 0 8px;font-weight:700">Sign-off</p>
${table(signer)}
<p style="margin:18px 0 0">You can read the full proposal${q.managed ? ' and agreement' : ''} again at any time: <a href="${P.url}" style="color:#E84425">${P.url}</a></p>
<p style="margin:14px 0 0">Any questions, reply to this email or call Jonathon on 0404 311 791.</p>
<p style="margin:22px 0 0;font-size:13px;color:#6b7591">Essetech Pty Ltd · ACN 697 426 163 · Brooklyn Park SA 5032</p>
</div>`,
      text: `Hi ${name.split(' ')[0]},\n\nThank you. This is your copy of what you signed off online. Jonathon will be in touch within one business day to confirm the next steps and send a countersigned copy.\n\nWHAT YOU CHOSE\n${textBlock(q.lines)}\n\nTOTALS\n${textBlock(totals)}\n\nSIGN-OFF\n${textBlock(signer)}\n\nFull proposal: ${P.url}\n\nAny questions, reply to this email or call Jonathon on 0404 311 791.\n\nEssetech Pty Ltd, ACN 697 426 163, Brooklyn Park SA 5032`,
    });
  } catch (e) {
    copy = false;
    console.error('quote-accept: signer copy failed', e);
  }

  return send(res, 200, { ok: true, copy, monthly: q.monthly, once: q.once });
};
