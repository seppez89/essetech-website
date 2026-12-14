/**
 * Online sign-off for a client proposal page (first used by /proposals/jdrf-k7m2x9/, 11 Dec 2026).
 *
 * The page posts the signer's choices as JSON. This function works out the prices
 * itself (so the record can't be altered in the browser), then sends two emails
 * through Resend:
 *   1. the signed acceptance to Essetech, with Reply-To set to the signer
 *   2. a copy of the same record to the signer, with Reply-To set to Essetech
 * Both use one branded layout (`layout` below): tables and inline styles only, so it
 * holds up in Outlook, Gmail and Apple Mail, and stacks on a phone.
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
    version: '1.2',
    // Older versions still accepted, so a page left open before an update can still be signed.
    acceptVersions: ['1.1', '1.2'],
    users: 3,
    managedPerUser: 149,
    adhocRate: 150,
    onsiteMin: 350,
    pcSetup: 650,
    licenceMove: 300,
    pcNote: '16GB memory, 512GB SSD, Windows 11 Pro, 3-year on-site warranty',
    pcs: { a: { name: 'New PC, Intel Core i5', price: 1910 }, b: { name: 'New PC, Intel Core i7', price: 2115 } },
    web: ['Website care', 'Upgrade', 'Full transformation'],
  },
  // Website proposal, 14 Dec 2026 (v1.2: one option, $1,700 normally $1,990; extra GBP only (v1.3); set by Jonathon). Prices must match the `Q` object in the page.
  'brett-aylen-ni80mn': {
    kind: 'website',
    client: 'Brett Aylen Architecture',
    url: ORIGIN + '/proposals/brett-aylen-ni80mn/',
    version: '1.6',
    build: {
      concept: { title: 'Website: finish the concept, domain and hosting connected', note: 'Fixed price (normally $1,990). Half now, half at launch. About 3 weeks.', price: 1700 },
    },
    care: {
      basic: { title: 'Care plan', note: 'Hosting, domain renewal, backups, monitoring, and your own editor to make changes yourself. Starts at launch, month to month, 30 days to end.', price: 99 },
      plus: { title: 'Care Plus plan', note: 'Everything in Care, plus we make the changes for you, unlimited requests; new projects added for you, monthly report, same-day changes. Starts at launch, month to month, 30 days to end.', price: 149 },
    },
    adds: {
      gbp: { title: 'Google Business Profile tune-up', price: 250 },
    },
    ads: {
      google: { title: 'Google Ads management', setup: 1250, monthly: 1250 },
      both: { title: 'Google + Instagram & Facebook ads', setup: 1750, monthly: 1950 },
    },
  },
};

/** Website proposals: build + care plan + extras. All prices ex GST. */
function priceWebsite(P, b) {
  const build = P.build[b.build];
  const care = P.care[b.care];
  if (!build || !care) return null;
  const lines = [{ title: build.title, note: build.note, price: money(build.price) }];
  let once = build.price;
  const adds = (Array.isArray(b.adds) ? b.adds : []).filter((k, i, a) => P.adds[k] && a.indexOf(k) === i);
  adds.forEach((k) => {
    const a = P.adds[k];
    if (a.price) { once += a.price; lines.push({ title: a.title, note: 'Fixed price extra.', price: money(a.price) }); }
    else lines.push({ title: a.title, note: 'A quote only. No commitment.', price: 'Quote to follow' });
  });
  lines.push({ title: care.title, note: care.note, price: `${money(care.price)} a month` });
  let monthly = care.price;
  const ad = b.ads && P.ads ? P.ads[b.ads] : null;
  if (ad) {
    once += ad.setup;
    monthly += ad.monthly;
    lines.push({ title: `${ad.title}: setup`, note: 'One-off. Ads built in your own Google/Meta accounts.', price: money(ad.setup) });
    lines.push({ title: ad.title, note: 'Month to month. Ad spend is separate, paid by you straight to Google/Meta.', price: `${money(ad.monthly)} a month` });
  }
  return { website: true, managed: false, lines, monthly, once, deposit: once / 2, ads: ad ? b.ads : null };
}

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

/** Turn the signer's choices into priced lines ({title, note, price}) and totals. All prices ex GST. */
function price(P, b) {
  const managed = b.support === 'managed';
  const lines = [];
  let monthly = 0;
  let once = 0;
  if (managed) {
    monthly = P.managedPerUser * P.users;
    lines.push({ title: `Managed IT for ${P.users} people`, note: `${money(P.managedPerUser)} a person each month. No lock-in, 30 days' notice to end.`, price: `${money(monthly)} a month` });
  } else {
    lines.push({ title: 'Ad hoc support', note: 'No monthly fee. You pay only when you call.', price: `${money(P.adhocRate)} an hour` });
  }
  if (b.pc) {
    const pc = P.pcs[b.pcmodel] || P.pcs.a;
    once += pc.price + P.pcSetup;
    lines.push({ title: pc.name, note: P.pcNote, price: money(pc.price) });
    lines.push({ title: 'PC setup and file move', note: 'Fixed price for the work.', price: money(P.pcSetup) });
  }
  if (b.licence) {
    const note = 'Goes ahead if Microsoft confirms the Foundation is eligible.';
    if (managed) lines.push({ title: 'Move to not-for-profit licences', note, price: 'Included' });
    else { once += P.licenceMove; lines.push({ title: 'Move to not-for-profit licences', note, price: money(P.licenceMove) }); }
  }
  const web = (Array.isArray(b.web) ? b.web : []).filter((w) => P.web.includes(w));
  const webTitle = { 'Website care': 'Website care plan', Upgrade: 'Website upgrade', 'Full transformation': 'Full website transformation' };
  web.forEach((w) => lines.push({ title: webTitle[w] || `Website: ${w}`, note: 'A quote only. No commitment.', price: 'Quote to follow' }));
  lines.push({ title: 'On-site visits', note: `Only if ever needed. ${money(P.adhocRate)} an hour, ${money(P.onsiteMin)} minimum visit.`, price: 'As needed' });
  return { managed, lines, monthly, once, web };
}

// ---------- email layout ----------
const C = { ink: '#111a33', body: '#3d4763', mute: '#6b7591', line: '#e3e8f3', soft: '#f6f8fd', fire: '#E84425', ok: '#1f9d6b', page: '#eef1f7' };
const FONT = "font-family:'Segoe UI',Arial,Helvetica,sans-serif;";

const sectionTitle = (s) => `<tr><td class="px" style="padding:30px 40px 10px;${FONT}font-size:13px;line-height:18px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.fire}">${esc(s)}</td></tr>`;

function tile(label, big, small, fine) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.soft};border:1px solid ${C.line};border-radius:12px"><tr><td style="padding:18px 20px;${FONT}">
<div style="font-size:13px;line-height:18px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${C.mute}">${esc(label)}</div>
<div style="font-size:30px;line-height:38px;font-weight:700;color:${C.ink};padding-top:4px">${esc(big)}</div>
<div style="font-size:15px;line-height:22px;color:${C.body}">${esc(small)}</div>
<div style="font-size:14px;line-height:20px;color:${C.mute};padding-top:2px">${esc(fine)}</div>
</td></tr></table>`;
}

function chosen(lines) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${lines
    .map((l, i) => `<tr>
<td style="padding:14px 12px 14px 0;${i ? `border-top:1px solid ${C.line};` : ''}${FONT}vertical-align:top"><div style="font-size:16px;line-height:23px;font-weight:700;color:${C.ink}">${esc(l.title)}</div><div style="font-size:14px;line-height:21px;color:${C.mute}">${esc(l.note)}</div></td>
<td align="right" style="padding:14px 0;${i ? `border-top:1px solid ${C.line};` : ''}${FONT}font-size:16px;line-height:23px;font-weight:700;color:${C.ink};vertical-align:top;white-space:nowrap">${esc(l.price)}</td>
</tr>`)
    .join('')}</table>`;
}

function details(rows) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.soft};border:1px solid ${C.line};border-radius:12px"><tr><td style="padding:8px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows
    .map(([k, v], i) => `<tr>
<td width="34%" style="padding:10px 12px 10px 0;${i ? `border-top:1px solid ${C.line};` : ''}${FONT}font-size:14px;line-height:21px;color:${C.mute};vertical-align:top">${esc(k)}</td>
<td style="padding:10px 0;${i ? `border-top:1px solid ${C.line};` : ''}${FONT}font-size:15px;line-height:22px;font-weight:600;color:${C.ink};vertical-align:top;word-break:break-word">${esc(v)}</td>
</tr>`)
    .join('')}</table></td></tr></table>`;
}

function steps(items) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items
    .map((s, i) => `<tr>
<td width="44" style="padding:8px 0;vertical-align:top"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="30" height="30" align="center" style="width:30px;height:30px;background:${C.ink};border-radius:15px;${FONT}font-size:15px;line-height:30px;font-weight:700;color:#ffffff">${i + 1}</td></tr></table></td>
<td style="padding:11px 0 8px;${FONT}font-size:16px;line-height:24px;color:${C.body};vertical-align:top">${s}</td>
</tr>`)
    .join('')}</table>`;
}

const button = (href, label) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td align="center" bgcolor="${C.fire}" style="background:${C.fire};border-radius:999px"><a href="${esc(href)}" style="display:inline-block;padding:15px 30px;${FONT}font-size:16px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none">${esc(label)}</a></td></tr></table>`;

/**
 * One layout for both emails.
 * o = { preheader, tag, heading, intro, tiles:[4-string arrays], lines, signer:[[k,v]], quote, nextTitle, next:[html strings], cta:{href,label}, help (html) }
 */
function layout(o) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<title>${esc(o.heading)}</title>
<style>
body{margin:0;padding:0;background:${C.page}}
a{color:${C.fire}}
@media only screen and (max-width:620px){
  .wrap{width:100%!important}
  .px{padding-left:22px!important;padding-right:22px!important}
  .col{display:block!important;width:100%!important;padding:0 0 12px 0!important}
  .h1{font-size:24px!important;line-height:31px!important}
  .tag{display:none!important}
}
</style></head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">

<tr><td class="px" bgcolor="#ffffff" style="padding:22px 40px;background:#ffffff"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="vertical-align:middle"><a href="${ORIGIN}/" style="text-decoration:none"><img src="${ORIGIN}/essetech-mark.png" width="33" height="44" alt="" style="display:inline-block;vertical-align:middle;border:0;width:33px;height:44px"><img src="${ORIGIN}/essetech-wordmark.png" width="106" height="22" alt="Essetech" style="display:inline-block;vertical-align:middle;border:0;width:106px;height:22px;margin-left:10px"></a></td>
<td class="tag" align="right" style="vertical-align:middle;${FONT}font-size:12px;line-height:16px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${C.mute}">${esc(o.tag)}</td>
</tr></table></td></tr>

<tr><td class="px" bgcolor="${C.ink}" style="padding:36px 40px 38px;background:${C.ink}">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="52" height="52" align="center" bgcolor="${C.ok}" style="width:52px;height:52px;background:${C.ok};border-radius:26px;font-family:Arial,Helvetica,sans-serif;font-size:28px;line-height:52px;font-weight:700;color:#ffffff">&#10003;</td></tr></table>
<h1 class="h1" style="margin:20px 0 0;${FONT}font-size:28px;line-height:36px;font-weight:700;color:#ffffff">${esc(o.heading)}</h1>
<p style="margin:12px 0 0;${FONT}font-size:17px;line-height:26px;color:#c9d2ea">${o.intro}</p>
</td></tr>

<tr><td class="px" style="padding:28px 40px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="col" width="50%" style="padding:0 8px 0 0;vertical-align:top">${tile(...o.tiles[0])}</td>
<td class="col" width="50%" style="padding:0 0 0 8px;vertical-align:top">${tile(...o.tiles[1])}</td>
</tr></table></td></tr>

${sectionTitle(o.chosenTitle || 'What was chosen')}
<tr><td class="px" style="padding:0 40px">${chosen(o.lines)}</td></tr>
<tr><td class="px" style="padding:6px 40px 0;${FONT}font-size:14px;line-height:21px;color:${C.mute}">All prices exclude GST.</td></tr>

${sectionTitle('Signed off by')}
<tr><td class="px" style="padding:0 40px">${details(o.signer)}</td></tr>
${o.quote ? `${sectionTitle('Their message')}
<tr><td class="px" style="padding:0 40px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:14px 18px;border-left:4px solid ${C.fire};background:${C.soft};${FONT}font-size:16px;line-height:25px;color:${C.body};white-space:pre-wrap">${esc(o.quote)}</td></tr></table></td></tr>` : ''}

${sectionTitle(o.nextTitle)}
<tr><td class="px" style="padding:0 40px">${steps(o.next)}</td></tr>

<tr><td class="px" align="center" style="padding:30px 40px 6px">${button(o.cta.href, o.cta.label)}</td></tr>
<tr><td class="px" align="center" style="padding:14px 40px 34px;${FONT}font-size:15px;line-height:23px;color:${C.body}">${o.help}</td></tr>

<tr><td class="px" bgcolor="${C.soft}" style="padding:20px 40px;background:${C.soft};border-top:1px solid ${C.line};${FONT}font-size:13px;line-height:20px;color:${C.mute}">Essetech Pty Ltd &middot; ACN 697 426 163 &middot; ABN 33 697 426 163<br>Brooklyn Park SA 5032 &middot; <a href="tel:+61404311791" style="color:${C.mute}">0404 311 791</a> &middot; <a href="${ORIGIN}/" style="color:${C.mute}">essetech.com.au</a></td></tr>
</table>
</td></tr></table>
</body></html>`;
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
  const isWeb = P && P.kind === 'website';
  if (!P || !name || !position || !organisation || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || b.agree !== true || (!isWeb && !['managed', 'adhoc'].includes(b.support))) {
    return send(res, 400, { ok: false });
  }
  // The page and this function must agree on the prices being accepted.
  if (!(P.acceptVersions || [P.version]).includes(b.version)) return send(res, 409, { ok: false, reason: 'version' });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('quote-accept: RESEND_API_KEY not set');
    return send(res, 500, { ok: false });
  }

  const q = isWeb ? priceWebsite(P, b) : price(P, b);
  if (!q) return send(res, 400, { ok: false });
  const first = name.split(' ')[0];
  const day = new Date().toLocaleDateString('en-AU', { timeZone: 'Australia/Adelaide', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = new Date().toLocaleTimeString('en-AU', { timeZone: 'Australia/Adelaide', hour: 'numeric', minute: '2-digit' });
  const accepted = isWeb
    ? `This website proposal, version ${b.version}: half the one-off price now, the rest at launch; monthly plan from launch, month to month`
    : q.managed ? `This quote and the Managed IT Services Agreement, version ${b.version}` : 'This quote and the ad hoc rates on the proposal page';
  const tiles = isWeb
    ? [
        ['One-off', money(q.once), `+ GST · ${money(q.deposit)} now, ${money(q.deposit)} at launch`, `${incGst(q.once)} including GST`],
        ['Each month, from launch', money(q.monthly), '+ GST a month, month to month', `${incGst(q.monthly)} including GST`],
      ]
    : [
    q.monthly ? ['Each month', money(q.monthly), '+ GST a month', `${incGst(q.monthly)} including GST`] : ['Each month', '$0', 'No monthly fee', `${money(P.adhocRate)} an hour + GST, only when you call`],
    q.once ? ['One-off', money(q.once), '+ GST, once only', `${incGst(q.once)} including GST`] : ['One-off', '$0', 'Nothing to pay up front', 'No one-off jobs chosen'],
  ];
  const what = isWeb ? 'website proposal' : 'IT proposal';
  const signer = [
    ['Name', name],
    ['Position', position],
    ['Organisation', organisation + (abn ? ` (ABN ${abn})` : '')],
    ['Email', email],
    ['Signed online', `${day}, ${time} Adelaide time`],
    ['Accepted', accepted],
  ];
  const ip = clean(String(req.headers['x-forwarded-for'] || '').split(',')[0], 60);
  const textLines = q.lines.map((l) => `${l.title}: ${l.price}\n  ${l.note}`).join('\n');
  const textTotals = tiles.map((t) => `${t[0]}: ${t[1]} ${t[2]} (${t[3]})`).join('\n');
  const textSigner = signer.map(([k, v]) => `${k}: ${v}`).join('\n');

  // 1. Essetech's copy. If this fails, the sign-off has not been received.
  try {
    const todo = ['<b style="color:#111a33">Reply within one business day</b> to confirm the next steps. The page promises this.', 'Send the countersigned copy of what they accepted.'];
    if (b.pc) todo.push('Check the supplier price and stock for the PC before ordering.');
    if (isWeb) todo.push(`Invoice the deposit: ${money(q.deposit)} + GST (half the one-off).`, 'Before launch: copy every DNS record (Google MX, SPF, verification TXT) and set up the redirects.');
    if (isWeb && (b.adds || []).includes('film')) todo.push('Send a quote for the home film (Beat The Fire).');
    if (isWeb && q.ads) todo.push('Ads chosen: get them to add you to their own Google Ads (and Meta) account with their card; agree the daily ad budget.');
    await resend(key, {
      from: FROM,
      to: [TO],
      reply_to: email,
      subject: `QUOTE ACCEPTED: ${P.client}: ${name}`,
      html: layout({
        preheader: `${name} signed off online. ${q.monthly ? money(q.monthly) + ' a month' : 'Ad hoc'}${q.once ? ', ' + money(q.once) + ' one-off' : ''}, ex GST.`,
        tag: 'Quote accepted',
        heading: `${name} accepted the ${P.client} proposal.`,
        intro: `Signed online on ${esc(day)} at ${esc(time)}. They have been emailed a copy of this record.`,
        tiles,
        lines: q.lines,
        signer: signer.concat([['Sent from', ip || 'unknown']]),
        quote: message,
        nextTitle: 'Your next steps',
        next: todo,
        cta: { href: `mailto:${email}?subject=${encodeURIComponent(`Your ${what}: next steps`)}`, label: `Reply to ${first}` },
        help: `Or just reply to this email. It goes straight to ${esc(first)}.<br><a href="${P.url}" style="color:${C.fire}">Open the proposal page</a>`,
      }),
      text: `${name} signed off the ${P.client} proposal online.\n\nWHAT WAS CHOSEN (ex GST)\n${textLines}\n\nTOTALS\n${textTotals}\n\nSIGNED OFF BY\n${textSigner}${message ? `\n\nTHEIR MESSAGE\n${message}` : ''}\n\nSent from: ${ip || 'unknown'}\nProposal page: ${P.url}`,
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
      subject: `Your copy: ${what} accepted for ${organisation}`,
      html: layout({
        preheader: 'Your copy of what you signed off online. Jonathon will be in touch within one business day.',
        tag: 'Your signed copy',
        chosenTitle: 'What you chose',
        heading: `Thank you, ${first}. That's all signed off.`,
        intro: 'This is your copy of what you accepted online. Nothing more is needed from you right now.',
        tiles,
        lines: q.lines,
        signer,
        nextTitle: 'What happens next',
        next: [
          `<b style="color:#111a33">Jonathon confirms by email</b> within one business day.`,
          'You receive a countersigned copy for your records.',
          isWeb ? `You receive the deposit invoice (${money(q.deposit)} + GST) and we book in week 1.` : 'We agree a start date and book the first job at a time that suits you.',
        ],
        cta: { href: P.url, label: q.managed ? 'View the proposal and agreement' : 'View the full proposal' },
        help: `Any questions, reply to this email or call Jonathon on <a href="tel:+61404311791" style="color:${C.ink};font-weight:700;text-decoration:none">0404 311 791</a>.`,
      }),
      text: `Hi ${first},\n\nThank you. That's all signed off. This is your copy of what you accepted online.\n\nWHAT YOU CHOSE (ex GST)\n${textLines}\n\nTOTALS\n${textTotals}\n\nSIGNED OFF BY\n${textSigner}\n\nWHAT HAPPENS NEXT\n1. Jonathon confirms by email within one business day.\n2. You receive a countersigned copy for your records.\n3. ${isWeb ? `You receive the deposit invoice (${money(q.deposit)} + GST) and we book in week 1.` : 'We agree a start date and book the first job at a time that suits you.'}\n\nFull proposal: ${P.url}\n\nAny questions, reply to this email or call Jonathon on 0404 311 791.\n\nEssetech Pty Ltd, ACN 697 426 163, Brooklyn Park SA 5032`,
    });
  } catch (e) {
    copy = false;
    console.error('quote-accept: signer copy failed', e);
  }

  return send(res, 200, { ok: true, copy, monthly: q.monthly, once: q.once });
};
