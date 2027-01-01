/**
 * Website enquiry handler: replaces FormSubmit (8 Dec 2026). FormSubmit's server
 * went down (Cloudflare 521), so every form on the site showed an error on submit.
 *
 * Accepts urlencoded (the plain HTML forms) or JSON, emails the enquiry through
 * Resend with Reply-To set to the visitor, then redirects to the form's _next page.
 *
 * Env: RESEND_API_KEY (required), ENQUIRY_TO, ENQUIRY_FROM (optional overrides).
 */

const TO = process.env.ENQUIRY_TO || 'jonathon@essetech.com.au';
const FROM = process.env.ENQUIRY_FROM || 'Essetech Website <website@essetech.com.au>';
const ORIGIN = 'https://www.essetech.com.au';

const LABELS = {
  firstName: 'First name',
  lastName: 'Last name',
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  business: 'Business',
  organisation: 'Organisation',
  businessLocation: 'Business location',
  team_size: 'Team size',
  service: 'Interested in',
  message: 'Message',
  source: 'Form',
  enquiry_topic: 'Topic',
  enquiry_page: 'Sent from page',
  landing_page: 'First page visited',
  referring_site: 'Came from',
};

const SERVICES = {
  ai: 'AI Enablement / AI Implementation',
  managed: 'Managed IT Services',
  support: 'IT Support',
  fractional: 'Fractional IT Manager',
  web: 'Web Design',
  security: 'Cyber security',
  cloud: 'Cloud and Microsoft 365',
  automation: 'AI and automation',
  other: 'Not sure / Other',
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function label(key) {
  return LABELS[key] || key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  const type = String(req.headers['content-type'] || '');
  if (type.includes('application/json')) return raw ? JSON.parse(raw) : {};
  return Object.fromEntries(new URLSearchParams(raw));
}

const SORRY = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Message not sent | Essetech</title></head>
<body style="margin:0;font-family:-apple-system,Segoe UI,Arial,sans-serif;background:#0b1220;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center">
<div style="max-width:520px;padding:32px;text-align:center">
<h1 style="font-size:28px;margin:0 0 12px">Sorry, your message didn't send.</h1>
<p style="font-size:17px;line-height:1.6;color:#cbd5e1;margin:0 0 24px">Please go back and try again, or reach us directly. We reply within one business day.</p>
<p style="font-size:18px;margin:0 0 8px"><a href="mailto:support@essetech.com.au" style="color:#fb923c">support@essetech.com.au</a></p>
<p style="font-size:18px;margin:0 0 28px"><a href="tel:0404311791" style="color:#fb923c">0404 311 791</a></p>
<p style="margin:0"><a href="javascript:history.back()" style="display:inline-block;background:#f97316;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700">Go back to the form</a></p>
</div></body></html>`;

function reply(req, res, status, ok, next) {
  const wantsJson = String(req.headers.accept || '').includes('application/json');
  res.setHeader('Cache-Control', 'no-store');
  if (!wantsJson) {
    if (ok) {
      res.statusCode = 303;
      res.setHeader('Location', next || ORIGIN + '/thanks.html');
      return res.end();
    }
    res.statusCode = status;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(SORRY);
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ ok }));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(req, res, 405, false);
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return reply(req, res, 400, false);
  }

  const next = typeof body._next === 'string' && body._next.startsWith(ORIGIN + '/') ? body._next : undefined;

  // Honeypot: bots fill the hidden field. Pretend it worked, send nothing.
  if (body._honey) return reply(req, res, 200, true, next);

  const fields = Object.entries(body)
    .filter(([k, v]) => !k.startsWith('_') && typeof v === 'string' && v.trim())
    .map(([k, v]) => [k, v.trim().slice(0, 5000)]);
  const get = (k) => (fields.find(([key]) => key === k) || [])[1] || '';

  // Last name is optional: a first name on its own is enough.
  const who = get('name') || [get('firstName'), get('lastName')].filter(Boolean).join(' ');
  const phone = get('phone');
  const email = get('email');
  if (!who || (!phone && !email)) return reply(req, res, 400, false);

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('enquiry: RESEND_API_KEY not set');
    return reply(req, res, 500, false);
  }

  const shown = fields.map(([k, v]) => [k, k === 'service' && SERVICES[v] ? SERVICES[v] : v]);
  const base = (typeof body._subject === 'string' && body._subject.trim().slice(0, 150)) || 'New enquiry from essetech.com.au';
  const subject = `${base}: ${who}`.replace(/[\r\n]+/g, ' ');
  const rows = shown
    .map(([k, v]) => `<tr><td style="padding:8px 12px;border:1px solid #ddd;background:#f6f7f8;font-weight:600;white-space:nowrap;vertical-align:top">${esc(label(k))}</td><td style="padding:8px 12px;border:1px solid #ddd;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('');
  const telLink = phone ? `<p style="margin:16px 0 0"><a href="tel:${esc(phone.replace(/[^\d+]/g, ''))}" style="display:inline-block;background:#0b1220;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:600">Call ${esc(who)} on ${esc(phone)}</a></p>` : '';
  const html = `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;font-size:15px;color:#111">
<p style="margin:0 0 12px">New enquiry from the Essetech website. Reply to this email to answer ${esc(who)}.</p>
<table style="border-collapse:collapse">${rows}</table>${telLink}
</div>`;
  const text = shown.map(([k, v]) => `${label(k)}: ${v}`).join('\n');

  const payload = { from: FROM, to: [TO], subject, html, text };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) payload.reply_to = email;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      console.error('enquiry: resend failed', r.status, await r.text());
      return reply(req, res, 502, false);
    }
  } catch (e) {
    console.error('enquiry: resend error', e);
    return reply(req, res, 502, false);
  }

  return reply(req, res, 200, true, next);
};
