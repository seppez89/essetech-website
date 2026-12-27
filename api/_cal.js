/**
 * Shared calendar code for the booking page (/book.html).
 * Not a route: Vercel ignores files in /api that start with an underscore.
 *
 * Reads Apple Calendar over iCloud CalDAV and turns it into free/busy slots.
 * Event titles, places and people never leave this file: callers only get
 * { t, free } per slot.
 *
 * Env:
 *   ICLOUD_USER            Apple ID email
 *   ICLOUD_APP_PASSWORD    app-specific password (appleid.apple.com)
 *   ICLOUD_CALENDAR        name of the calendar new bookings are written to (optional)
 *   ICLOUD_IGNORE          comma list of calendar names to leave out of busy checks (optional)
 *   BOOK_DAYS              working days, 1=Mon..7=Sun, default "1,2,3,4,5"
 *   BOOK_START / BOOK_END  working hours in Adelaide time, default "09:00" / "17:00"
 *   BOOK_NOTICE_HOURS      minimum notice, default 4
 *   BOOK_BUFFER_MIN        gap kept either side of existing events, default 15
 *   BOOK_HORIZON_DAYS      how many working days ahead are offered, default 10
 */

const TZ = 'Australia/Adelaide';
const DURATION = 30;
const STEP = 30;
const MIN = 60000;

const cfg = () => ({
  days: (process.env.BOOK_DAYS || '1,2,3,4,5').split(',').map((n) => +n % 7),
  start: hm(process.env.BOOK_START || '09:00'),
  end: hm(process.env.BOOK_END || '17:00'),
  notice: (+process.env.BOOK_NOTICE_HOURS || 4) * 60 * MIN,
  buffer: (process.env.BOOK_BUFFER_MIN === undefined ? 15 : +process.env.BOOK_BUFFER_MIN) * MIN,
  horizon: +process.env.BOOK_HORIZON_DAYS || 10,
});
function hm(s) {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + (m || 0);
}

/* ---------- time zones ---------- */

const dtfCache = {};
function parts(ms, tz) {
  let f = dtfCache[tz];
  if (!f) {
    try {
      f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    } catch {
      return parts(ms, TZ);
    }
    dtfCache[tz] = f;
  }
  const p = {};
  for (const x of f.formatToParts(new Date(ms))) if (x.type !== 'literal') p[x.type] = +x.value;
  return p;
}
/** Wall-clock time in a zone -> UTC milliseconds. */
function zoned(y, mo, d, h, mi, s, tz) {
  const guess = Date.UTC(y, mo - 1, d, h, mi, s || 0);
  let ms = guess;
  for (let i = 0; i < 2; i++) {
    const p = parts(ms, tz);
    ms = guess - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms);
  }
  return ms;
}

/* ---------- iCalendar parsing ---------- */

function unfold(ics) {
  return ics.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '').split('\n');
}
function parseProp(line) {
  const i = line.indexOf(':');
  if (i < 0) return null;
  const head = line.slice(0, i).split(';');
  const params = {};
  for (const p of head.slice(1)) {
    const j = p.indexOf('=');
    if (j > 0) params[p.slice(0, j).toUpperCase()] = p.slice(j + 1).replace(/^"|"$/g, '');
  }
  return { name: head[0].toUpperCase(), params, value: line.slice(i + 1).trim() };
}
/** iCalendar date or date-time -> { ms, allDay, local:{y,mo,d,h,mi,s}, tz } */
function parseWhen(value, params) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(value);
  if (!m) return null;
  const [y, mo, d, h, mi, s] = [1, 2, 3, 4, 5, 6].map((k) => +(m[k] || 0));
  const allDay = !m[4];
  const tz = m[7] ? 'UTC' : params.TZID || TZ;
  return { ms: zoned(y, mo, d, h, mi, s, tz), allDay, local: { y, mo, d, h, mi, s }, tz };
}
function parseDuration(v) {
  const m = /^(-)?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(v);
  if (!m) return 0;
  return (m[1] ? -1 : 1) * ((+m[2] || 0) * 7 * 86400 + (+m[3] || 0) * 86400 + (+m[4] || 0) * 3600 + (+m[5] || 0) * 60 + (+m[6] || 0)) * 1000;
}

const WD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

/** Start times (UTC ms) of a repeating event that could touch [from, to]. */
function expand(ev, from, to) {
  const rule = {};
  for (const kv of ev.rrule.split(';')) {
    const [k, v] = kv.split('=');
    rule[k.toUpperCase()] = v;
  }
  const interval = +rule.INTERVAL || 1;
  const count = rule.COUNT ? +rule.COUNT : Infinity;
  const until = rule.UNTIL ? (parseWhen(rule.UNTIL, {}) || {}).ms + (rule.UNTIL.length === 8 ? 86400000 : 0) : Infinity;
  const { y, mo, d, h, mi, s } = ev.start.local;
  const tz = ev.start.tz;
  const at = (date) => zoned(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), h, mi, s, tz);
  const base = new Date(Date.UTC(y, mo - 1, d));
  const byday = rule.BYDAY ? rule.BYDAY.split(',').map((x) => /^([+-]?\d+)?(\w\w)$/.exec(x)).filter(Boolean).map((m) => ({ n: m[1] ? +m[1] : 0, wd: WD[m[2]] })) : null;
  const bymd = rule.BYMONTHDAY ? rule.BYMONTHDAY.split(',').map(Number) : null;
  const out = [];
  let made = 0;
  const freq = rule.FREQ;
  if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(freq)) return [ev.start.ms];
  outer: for (let i = 0, guard = 0; guard < 40000; i += interval, guard++) {
    let cands = [];
    let period;
    if (freq === 'DAILY') {
      period = new Date(base.getTime() + i * 86400000);
      cands = [period];
    } else if (freq === 'WEEKLY') {
      const wk = new Date(base.getTime() + i * 7 * 86400000);
      const sun = wk.getTime() - wk.getUTCDay() * 86400000;
      period = new Date(sun);
      const wds = byday ? byday.map((b) => b.wd) : [base.getUTCDay()];
      cands = wds.sort((a, b) => a - b).map((w) => new Date(sun + w * 86400000));
    } else {
      const first = freq === 'MONTHLY' ? new Date(Date.UTC(y, mo - 1 + i, 1)) : new Date(Date.UTC(y + i, mo - 1, 1));
      period = first;
      const dim = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
      const mk = (day) => new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), day));
      if (byday) {
        for (const b of byday) {
          const hits = [];
          for (let day = 1; day <= dim; day++) if (mk(day).getUTCDay() === b.wd) hits.push(day);
          if (!b.n) cands.push(...hits.map(mk));
          else {
            const pick = b.n > 0 ? hits[b.n - 1] : hits[hits.length + b.n];
            if (pick) cands.push(mk(pick));
          }
        }
        cands.sort((a, b) => a - b);
        if (rule.BYSETPOS) {
          const n = +rule.BYSETPOS;
          const pick = n > 0 ? cands[n - 1] : cands[cands.length + n];
          cands = pick ? [pick] : [];
        }
      } else if (bymd) {
        cands = bymd.map((n) => (n > 0 ? n : dim + 1 + n)).filter((n) => n >= 1 && n <= dim).map(mk).sort((a, b) => a - b);
      } else if (d <= dim) {
        cands = [mk(d)];
      }
    }
    if (period.getTime() - 86400000 > to) break;
    for (const c of cands) {
      const ms = at(c);
      if (ms < ev.start.ms) continue;
      if (ms > until || made >= count || ms > to) break outer;
      made++;
      if (ms + ev.len >= from && !ev.exdates.has(ms)) out.push(ms);
    }
  }
  return out;
}

/** All busy [start, end] pairs (UTC ms) in an iCalendar document within [from, to]. */
function busyFromIcs(ics, from, to) {
  const lines = unfold(ics);
  const out = [];
  let ev = null;
  let depth = 0;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      ev = { exdates: new Set(), props: {} };
      depth = 0;
      continue;
    }
    if (!ev) continue;
    if (line.startsWith('BEGIN:')) depth++;
    else if (line.startsWith('END:') && line !== 'END:VEVENT') depth--;
    else if (line === 'END:VEVENT') {
      const e = ev;
      ev = null;
      if (!e.start || e.transp === 'TRANSPARENT' || e.status === 'CANCELLED') continue;
      e.len = e.end ? e.end.ms - e.start.ms : e.dur || (e.start.allDay ? 86400000 : 0);
      if (e.len <= 0) continue;
      const starts = e.rrule && !e.recurId ? expand(e, from, to) : [e.start.ms];
      for (const s of starts) if (s < to && s + e.len > from) out.push([s, s + e.len]);
    } else if (depth === 0) {
      const p = parseProp(line);
      if (!p) continue;
      if (p.name === 'DTSTART') ev.start = parseWhen(p.value, p.params);
      else if (p.name === 'DTEND') ev.end = parseWhen(p.value, p.params);
      else if (p.name === 'DURATION') ev.dur = parseDuration(p.value);
      else if (p.name === 'RRULE') ev.rrule = p.value;
      else if (p.name === 'TRANSP') ev.transp = p.value.toUpperCase();
      else if (p.name === 'STATUS') ev.status = p.value.toUpperCase();
      else if (p.name === 'RECURRENCE-ID') ev.recurId = true;
      else if (p.name === 'EXDATE') for (const v of p.value.split(',')) { const w = parseWhen(v, p.params); if (w) ev.exdates.add(w.ms); }
    }
  }
  return out;
}

/* ---------- CalDAV (iCloud) ---------- */

function auth() {
  const u = process.env.ICLOUD_USER;
  const p = process.env.ICLOUD_APP_PASSWORD;
  if (!u || !p) throw Object.assign(new Error('calendar not configured'), { code: 'NOT_CONFIGURED' });
  return 'Basic ' + Buffer.from(`${u}:${p}`).toString('base64');
}
async function dav(method, url, body, depth) {
  const r = await fetch(url, {
    method,
    headers: { Authorization: auth(), 'Content-Type': 'application/xml; charset=utf-8', Depth: String(depth), 'User-Agent': 'essetech-booking/1.0' },
    body,
  });
  const text = await r.text();
  if (!r.ok && r.status !== 207) throw new Error(`caldav ${method} ${r.status}`);
  return text;
}
const unxml = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#13;/g, '\r').replace(/&#10;/g, '\n').replace(/&amp;/g, '&');
const tag = (xml, name) => {
  const m = new RegExp(`<(?:[\\w-]+:)?${name}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w-]+:)?${name}>`, 'i').exec(xml);
  return m ? m[1] : '';
};
const responses = (xml) => xml.split(/<(?:[\w-]+:)?response[\s>]/i).slice(1);
const PROPFIND = (props) => `<?xml version="1.0" encoding="utf-8"?><d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:prop>${props}</d:prop></d:propfind>`;

let calCache = null;
async function calendars() {
  if (calCache && Date.now() - calCache.at < 30 * 60 * MIN) return calCache.list;
  const root = 'https://caldav.icloud.com';
  const principal = unxml(tag(tag(await dav('PROPFIND', root + '/', PROPFIND('<d:current-user-principal/>'), 0), 'current-user-principal'), 'href')).trim();
  if (!principal) throw new Error('caldav: no principal');
  const home = unxml(tag(tag(await dav('PROPFIND', new URL(principal, root).href, PROPFIND('<c:calendar-home-set/>'), 0), 'calendar-home-set'), 'href')).trim();
  if (!home) throw new Error('caldav: no calendar home');
  const homeUrl = new URL(home, root).href;
  const xml = await dav('PROPFIND', homeUrl, PROPFIND('<d:resourcetype/><d:displayname/><c:supported-calendar-component-set/><d:current-user-privilege-set/>'), 1);
  const list = [];
  for (const r of responses(xml)) {
    if (!/<(?:[\w-]+:)?calendar[\s/>]/i.test(tag(r, 'resourcetype'))) continue;
    if (!/name="VEVENT"/i.test(r)) continue;
    list.push({
      url: new URL(unxml(tag(r, 'href')).trim(), homeUrl).href,
      name: unxml(tag(r, 'displayname')).trim(),
      writable: /<(?:[\w-]+:)?write(?:-content)?\s*\/>/i.test(tag(r, 'current-user-privilege-set')),
    });
  }
  if (!list.length) throw new Error('caldav: no calendars');
  calCache = { at: Date.now(), list };
  return list;
}

const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');

async function busy(from, to) {
  const ignore = (process.env.ICLOUD_IGNORE || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const cals = (await calendars()).filter((c) => !ignore.includes(c.name.toLowerCase()));
  const query = (withExpand) =>
    `<?xml version="1.0" encoding="utf-8"?><c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:prop><c:calendar-data>${withExpand ? `<c:expand start="${stamp(from)}" end="${stamp(to)}"/>` : ''}</c:calendar-data></d:prop><c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"><c:time-range start="${stamp(from)}" end="${stamp(to)}"/></c:comp-filter></c:comp-filter></c:filter></c:calendar-query>`;
  const perCal = await Promise.all(
    cals.map(async (c) => {
      let xml;
      try {
        xml = await dav('REPORT', c.url, query(true), 1);
      } catch {
        xml = await dav('REPORT', c.url, query(false), 1);
      }
      const out = [];
      for (const r of responses(xml)) {
        const data = tag(r, 'calendar-data');
        if (data) out.push(...busyFromIcs(unxml(data), from, to));
      }
      return out;
    })
  );
  return perCal.flat();
}

/* ---------- slots ---------- */

/** Working-day slots for the next `horizon` working days. Only { t, free } leaves here. */
function buildDays(busyList, now) {
  const c = cfg();
  const today = parts(now, TZ);
  const days = [];
  for (let i = 0; days.length < c.horizon && i < 60; i++) {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + i));
    if (!c.days.includes(date.getUTCDay())) continue;
    const [y, mo, d] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
    const slots = [];
    for (let m = c.start; m + DURATION <= c.end; m += STEP) {
      const s = zoned(y, mo, d, Math.floor(m / 60), m % 60, 0, TZ);
      const e = s + DURATION * MIN;
      const free = s - now >= c.notice && !busyList.some(([bs, be]) => bs - c.buffer < e && be + c.buffer > s);
      slots.push({ t: new Date(s).toISOString(), free });
    }
    if (slots.some((s) => Date.parse(s.t) > now)) days.push({ date: date.toISOString().slice(0, 10), slots });
  }
  return days;
}

async function availability(now = Date.now()) {
  const c = cfg();
  const to = now + (c.horizon * 2 + 6) * 86400000;
  return buildDays(await busy(now - 86400000, to), now);
}

/* ---------- writing a booking ---------- */

const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function fold(line) {
  const out = [];
  let buf = Buffer.from(line, 'utf8');
  let first = true;
  while (buf.length > (first ? 75 : 74)) {
    let cut = first ? 75 : 74;
    while (cut > 0 && (buf[cut] & 0xc0) === 0x80) cut--;
    out.push((first ? '' : ' ') + buf.subarray(0, cut).toString('utf8'));
    buf = buf.subarray(cut);
    first = false;
  }
  out.push((first ? '' : ' ') + buf.toString('utf8'));
  return out.join('\r\n');
}
function buildIcs({ uid, start, end, summary, description, location, url, method }) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Essetech//Booking//EN',
    'CALSCALE:GREGORIAN',
    method ? `METHOD:${method}` : '',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${icsText(summary)}`,
    description ? `DESCRIPTION:${icsText(description)}` : '',
    location ? `LOCATION:${icsText(location)}` : '',
    url ? `URL:${url}` : '',
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Reminder',
    'TRIGGER:-PT15M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.filter(Boolean).map(fold).join('\r\n') + '\r\n';
}

async function writeEvent(uid, ics) {
  const cals = await calendars();
  const want = (process.env.ICLOUD_CALENDAR || '').trim().toLowerCase();
  const cal = (want && cals.find((c) => c.name.toLowerCase() === want)) || cals.find((c) => c.writable) || cals[0];
  const r = await fetch(cal.url + encodeURIComponent(uid) + '.ics', {
    method: 'PUT',
    headers: { Authorization: auth(), 'Content-Type': 'text/calendar; charset=utf-8', 'If-None-Match': '*', 'User-Agent': 'essetech-booking/1.0' },
    body: ics,
  });
  if (!r.ok) throw new Error(`caldav PUT ${r.status}`);
}

module.exports = { TZ, DURATION, MIN, availability, buildDays, busyFromIcs, buildIcs, writeEvent, zoned, parts };
