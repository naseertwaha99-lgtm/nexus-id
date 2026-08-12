const { getOne, query } = require('../config/database');

function makeInitials(name) {
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';
}

async function gatherContext() {
  const user = await getOne('SELECT * FROM users WHERE id = 1');

  const fileAgg = await getOne('SELECT COALESCE(SUM(size_mb), 0) AS total_mb, COUNT(*) AS cnt FROM files');
  const msgRows = await query('SELECT from_name, note, time_label, is_read FROM messages ORDER BY created_at DESC');
  const fileRows = await query('SELECT name, size_str, type FROM files ORDER BY created_at DESC');
  const linkRows = await query('SELECT name, url, clicks FROM links ORDER BY id ASC');
  const contactRows = await query('SELECT name, role, tier FROM contacts ORDER BY created_at DESC');
  const analyticsRows = await query(`SELECT day_name, scan_count FROM analytics ORDER BY CASE day_name
      WHEN 'Mon' THEN 1 WHEN 'Tue' THEN 2 WHEN 'Wed' THEN 3 WHEN 'Thu' THEN 4
      WHEN 'Fri' THEN 5 WHEN 'Sat' THEN 6 WHEN 'Sun' THEN 7 END`);

  const weekly = {};
  analyticsRows.forEach(r => { weekly[r.day_name] = r.scan_count; });
  const totalScans = Object.values(weekly).reduce((a, b) => a + b, 0);
  const peakDay = Object.keys(weekly).reduce((a, b) => (weekly[a] > weekly[b] ? a : b), 'Mon');

  const totalMB = Number(fileAgg.total_mb) || 0;
  const unreadCount = msgRows.filter(m => !m.is_read).length;

  return {
    user,
    totalScans,
    peakDay,
    weekly,
    totalMB,
    unreadCount,
    msgCount: msgRows.length,
    fileCount: fileRows.length,
    contactCount: contactRows.length,
    totalClicks: linkRows.reduce((s, l) => s + l.clicks, 0),
    messages: msgRows,
    files: fileRows,
    links: linkRows,
    contacts: contactRows
  };
}

function buildSystemPrompt(ctx) {
  const u = ctx.user;
  return `You are the Nexus AI Assistant for the Nexus ID smart business card system. Real-time data:
USER: ${u.name} | ${u.role} | ${u.location} | ${u.plan}
STATS: ${ctx.totalScans} scans | ${ctx.msgCount} messages (${ctx.unreadCount} unread) | ${ctx.fileCount} files | ${ctx.totalClicks} link clicks | ${ctx.totalMB}MB/${u.storage_limit_mb}MB
MESSAGES: ${ctx.messages.map(m => `[${m.is_read ? 'READ' : 'UNREAD'}] ${m.from_name}: "${m.note}" (${m.time_label})`).join(' | ')}
FILES: ${ctx.files.map(f => `${f.name}(${f.size_str})`).join(', ')}
LINKS: ${ctx.links.map(l => `${l.name}:${l.url}(${l.clicks}clicks)`).join(', ')}
CONTACTS: ${ctx.contacts.map(c => `${c.name}(${c.tier})`).join(', ')}
WEEKLY: ${Object.entries(ctx.weekly).map(([d, v]) => d + ':' + v).join(', ')}
Address user as ${u.name}. Be warm and concise. Use tables and highlights for data.`;
}

async function chat(req, res, next) {
  try {
    const { message, history } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'message is required' });

    const apiKey = process.env.OPENROUTER_API_KEY || req.body.api_key || '';
    if (!apiKey || apiKey.length < 10) {
      return res.json({ success: false, reply: null, reason: 'no_api_key' });
    }

    const ctx = await gatherContext();
    const systemPrompt = buildSystemPrompt(ctx);
    const msgs = [{ role: 'system', content: systemPrompt }];
    if (Array.isArray(history)) {
      history.forEach(h => { if (h.role && h.content) msgs.push(h); });
    }
    msgs.push({ role: 'user', content: message });

    const models = ['deepseek/deepseek-v4-flash:free', 'meta-llama/llama-3.3-70b-instruct:free', 'qwen/qwen3-coder:free'];

    for (const model of models) {
      try {
        const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + apiKey,
            'HTTP-Referer': 'http://localhost:3001',
            'X-Title': 'NexusCard AI'
          },
          body: JSON.stringify({ model, max_tokens: 1000, messages: msgs })
        });
        const data = await resp.json();
        if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
          return res.json({ success: true, reply: data.choices[0].message.content });
        }
      } catch (e) { continue; }
    }

    res.json({ success: false, reply: null, reason: 'all_models_failed' });
  } catch (err) { next(err); }
}

module.exports = { chat, gatherContext };
