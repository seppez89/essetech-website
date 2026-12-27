/**
 * GET /api/availability: free/busy slots for the booking page (/book.html).
 * Returns only { t, free } per half-hour slot. No event titles, places or people.
 * Calendar code and env vars: see api/_cal.js.
 */

const { TZ, DURATION, availability } = require('./_cal');

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET');
    return res.end(JSON.stringify({ ok: false }));
  }
  try {
    const days = await availability();
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, tz: TZ, duration: DURATION, days }));
  } catch (e) {
    console.error('availability:', e.message);
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = e.code === 'NOT_CONFIGURED' ? 503 : 502;
    res.end(JSON.stringify({ ok: false }));
  }
};
