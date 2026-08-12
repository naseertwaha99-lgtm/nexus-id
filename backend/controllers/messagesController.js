const { query, getOne } = require('../config/database');

function makeInitials(name) {
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';
}

async function getMessages(req, res, next) {
  try {
    const rows = await query('SELECT id, from_name, initials, note, time_label, is_read, created_at FROM messages ORDER BY created_at DESC');
    const messages = rows.map(r => ({
      id: r.id,
      from: r.from_name,
      initials: r.initials,
      note: r.note,
      time: r.time_label,
      read: !!r.is_read
    }));
    res.json({ success: true, messages });
  } catch (err) { next(err); }
}

async function createMessage(req, res, next) {
  try {
    const { from, note, time } = req.body;
    if (!note) return res.status(400).json({ success: false, error: 'note is required' });
    const senderName = from || 'Anonymous';
    const initials = makeInitials(senderName);
    const timeLabel = time || 'Just now';

    const result = await query(
      'INSERT INTO messages (from_name, initials, note, time_label, is_read) VALUES (?, ?, ?, ?, 0)',
      [senderName, initials, note, timeLabel]
    );
    const msg = await getOne('SELECT * FROM messages WHERE id = ?', [Number(result.lastInsertRowid)]);
    res.status(201).json({
      success: true,
      message: { id: msg.id, from: msg.from_name, initials: msg.initials, note: msg.note, time: msg.time_label, read: false }
    });
  } catch (err) { next(err); }
}

async function markRead(req, res, next) {
  try {
    const { id } = req.params;
    await query('UPDATE messages SET is_read = 1 WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { getMessages, createMessage, markRead };
