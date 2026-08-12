const { query, getOne } = require('../config/database');

async function getAnalytics(req, res, next) {
  try {
    const rows = await query(`SELECT day_name, scan_count FROM analytics ORDER BY CASE day_name
      WHEN 'Mon' THEN 1 WHEN 'Tue' THEN 2 WHEN 'Wed' THEN 3 WHEN 'Thu' THEN 4
      WHEN 'Fri' THEN 5 WHEN 'Sat' THEN 6 WHEN 'Sun' THEN 7 END`);
    const weekly = {};
    rows.forEach(r => { weekly[r.day_name] = r.scan_count; });
    const total = Object.values(weekly).reduce((a, b) => a + b, 0);
    const peak = Object.keys(weekly).reduce((a, b) => (weekly[a] > weekly[b] ? a : b), 'Mon');
    res.json({ success: true, weekly, total, peak, avg: +(total / 7).toFixed(1) });
  } catch (err) { next(err); }
}

async function ensureDay(req, res, next) {
  try {
    const { day } = req.body;
    if (!day) return res.status(400).json({ success: false, error: 'day is required' });
    await query('INSERT OR IGNORE INTO analytics (day_name, scan_count) VALUES (?, 0)', [day]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

async function incrementDay(req, res, next) {
  try {
    const { day } = req.body;
    if (!day) return res.status(400).json({ success: false, error: 'day is required' });
    await query('INSERT INTO analytics (day_name, scan_count) VALUES (?, 1) ON CONFLICT(day_name) DO UPDATE SET scan_count = scan_count + 1', [day]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { getAnalytics, ensureDay, incrementDay };
