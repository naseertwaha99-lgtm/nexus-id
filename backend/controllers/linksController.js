const { query, getOne } = require('../config/database');

async function getLinks(req, res, next) {
  try {
    const rows = await query('SELECT * FROM links ORDER BY id ASC');
    const links = rows.map(r => ({
      id: r.id,
      name: r.name,
      icon: r.icon,
      bg: r.bg_color,
      color: r.text_color,
      url: r.url,
      clicks: r.clicks
    }));
    res.json({ success: true, links });
  } catch (err) { next(err); }
}

async function clickLink(req, res, next) {
  try {
    const { id } = req.params;
    await query('UPDATE links SET clicks = clicks + 1 WHERE id = ?', [id]);
    const link = await getOne('SELECT * FROM links WHERE id = ?', [id]);
    res.json({ success: true, clicks: link ? link.clicks : 0 });
  } catch (err) { next(err); }
}

module.exports = { getLinks, clickLink };
