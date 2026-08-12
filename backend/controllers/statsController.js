const { getOne, query } = require('../config/database');

async function getStats(req, res, next) {
  try {
    const user = await getOne('SELECT storage_limit_mb FROM users WHERE id = 1');
    const storageLimit = user ? user.storage_limit_mb : 1024;

    const fileAgg = await getOne('SELECT COALESCE(SUM(size_mb), 0) AS total_mb, COUNT(*) AS file_count FROM files');
    const totalMB = Number(fileAgg.total_mb) || 0;
    const filesShared = Number(fileAgg.file_count) || 0;

    const msgAgg = await getOne('SELECT COUNT(*) AS total, SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) AS unread FROM messages');
    const totalMessages = Number(msgAgg.total) || 0;
    const unread = Number(msgAgg.unread) || 0;

    const scanRow = await getOne('SELECT COALESCE(SUM(scan_count), 0) AS total FROM analytics');
    const scans = Number(scanRow.total) || 0;

    const linkAgg = await getOne('SELECT COALESCE(SUM(clicks), 0) AS total FROM links');
    const profileViews = Number(linkAgg.total) || 0;

    res.json({
      success: true,
      stats: {
        scans,
        messages: totalMessages,
        unread,
        filesShared,
        profileViews,
        storageUsedMB: Math.round(totalMB * 100) / 100,
        storageLimitMB: storageLimit
      }
    });
  } catch (err) { next(err); }
}

module.exports = { getStats };
