const { query } = require('../config/database');

function makeInitials(name) {
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';
}

async function getContacts(req, res, next) {
  try {
    const rows = await query('SELECT * FROM contacts ORDER BY created_at DESC');
    const contacts = rows.map(r => ({
      id: r.id,
      name: r.name,
      role: r.role,
      tier: r.tier,
      initials: r.initials
    }));
    res.json({ success: true, contacts });
  } catch (err) { next(err); }
}

async function createContact(req, res, next) {
  try {
    const { name, role, tier } = req.body;
    if (!name) return res.status(400).json({ success: false, error: 'name is required' });
    const initials = makeInitials(name);
    const result = await query(
      'INSERT INTO contacts (name, role, tier, initials) VALUES (?, ?, ?, ?)',
      [name, role || 'Contact', tier || 'Partner', initials]
    );
    res.status(201).json({
      success: true,
      contact: { id: Number(result.lastInsertRowid), name, role: role || 'Contact', tier: tier || 'Partner', initials }
    });
  } catch (err) { next(err); }
}

async function deleteContact(req, res, next) {
  try {
    const { id } = req.params;
    await query('DELETE FROM contacts WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { getContacts, createContact, deleteContact };
