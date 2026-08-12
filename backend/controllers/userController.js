const { getOne, query } = require('../config/database');

async function getUser(req, res, next) {
  try {
    const user = await getOne('SELECT * FROM users ORDER BY id ASC LIMIT 1');
    if (!user) return res.status(404).json({ success: false, error: 'No user found' });
    res.json({ success: true, user });
  } catch (err) { next(err); }
}

async function updateUser(req, res, next) {
  try {
    const { name, role, location, email, plan } = req.body;
    const fields = [];
    const values = [];

    if (name !== undefined)     { fields.push('name = ?');     values.push(name); }
    if (role !== undefined)     { fields.push('role = ?');     values.push(role); }
    if (location !== undefined) { fields.push('location = ?'); values.push(location); }
    if (email !== undefined)    { fields.push('email = ?');    values.push(email); }
    if (plan !== undefined)     { fields.push('plan = ?');     values.push(plan); }

    if (fields.length === 0) return res.status(400).json({ success: false, error: 'No fields to update' });

    values.push(1);
    await query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    const user = await getOne('SELECT * FROM users WHERE id = 1');
    res.json({ success: true, user });
  } catch (err) { next(err); }
}

module.exports = { getUser, updateUser };
