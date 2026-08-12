const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'nexus_id.db');
let db = null;

function save() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function query(sql, params) {
  const stmt = db.prepare(sql);
  if (params && params.length) stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function getOne(sql, params) {
  const rows = query(sql, params);
  return rows[0] || null;
}

function run(sql, params) {
  db.run(sql, params || []);
  const lastRow = db.exec('SELECT last_insert_rowid() AS id');
  const changes = db.getRowsModified();
  save();
  return {
    lastInsertRowid: lastRow.length ? lastRow[0].values[0][0] : 0,
    changes
  };
}

async function initSchema() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA journal_mode = WAL');
  db.run('PRAGMA foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT    NOT NULL DEFAULT 'Naseer',
      role            TEXT    NOT NULL DEFAULT 'Developer · Entrepreneur',
      location        TEXT    NOT NULL DEFAULT 'Dar es Salaam, TZ',
      email           TEXT    NOT NULL DEFAULT 'naseer@email.com',
      plan            TEXT    NOT NULL DEFAULT 'Free Engine Tier',
      storage_limit_mb INTEGER NOT NULL DEFAULT 1024,
      created_at      TEXT    DEFAULT (datetime('now')),
      updated_at      TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      from_name       TEXT    NOT NULL,
      initials        TEXT    NOT NULL,
      note            TEXT    NOT NULL,
      time_label      TEXT    NOT NULL DEFAULT 'Just now',
      is_read         INTEGER NOT NULL DEFAULT 0,
      created_at      TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS files (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT    NOT NULL,
      size_str        TEXT    NOT NULL DEFAULT '0 B',
      size_mb         REAL    NOT NULL DEFAULT 0.0,
      type            TEXT    NOT NULL DEFAULT 'File',
      file_path       TEXT,
      uploaded_date   TEXT    NOT NULL,
      created_at      TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS links (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT    NOT NULL,
      icon            TEXT    NOT NULL DEFAULT 'ti-world',
      bg_color        TEXT    NOT NULL DEFAULT 'rgba(255,255,255,.08)',
      text_color      TEXT    NOT NULL DEFAULT '#ffffff',
      url             TEXT    NOT NULL,
      clicks          INTEGER NOT NULL DEFAULT 0,
      created_at      TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT    NOT NULL,
      role            TEXT    NOT NULL DEFAULT 'Contact',
      tier            TEXT    NOT NULL DEFAULT 'Partner',
      initials        TEXT    NOT NULL,
      created_at      TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS analytics (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      day_name        TEXT    NOT NULL UNIQUE,
      scan_count      INTEGER NOT NULL DEFAULT 0,
      created_at      TEXT    DEFAULT (datetime('now'))
    );
  `);

  // Seed only if empty
  const userCount = getOne('SELECT COUNT(*) AS cnt FROM users');
  if (userCount.cnt === 0) {
    run('INSERT INTO users (name, role, location, email, plan, storage_limit_mb) VALUES (?, ?, ?, ?, ?, ?)',
      ['Naseer', 'Developer · Entrepreneur', 'Dar es Salaam, TZ', 'naseer@email.com', 'Free Engine Tier', 1024]);
  }

  const msgCount = getOne('SELECT COUNT(*) AS cnt FROM messages');
  if (msgCount.cnt === 0) {
    const msgs = [
      ['Alex Kim',     'AK', 'Great meeting you at the tech summit! Would love to collaborate on the fintech project.',       'Today 2:14 PM',     0],
      ['Sara Rashid',  'SR', 'Hi! Interested in your dev services — can we schedule a call this week?',                       'Today 9:30 AM',     0],
      ['James Mwangi', 'JM', 'Your Nexus card design is incredibly professional. Impressed by the NFC UX flow.',              'Yesterday 6:45 PM', 0],
      ['Fatuma Ali',   'FA', "Let's connect on LinkedIn! I run a startup in Nairobi that could use your expertise.",          'Sunday 3:20 PM',    1],
      ['Omar Bakr',    'OB', 'Saw your card at the Dar startup event. The glassmorphic design is next level, amazing work!', 'Saturday 11:00 AM', 1],
      ['Priya Sharma', 'PS', 'Your GitHub profile is really impressive. Are you open to freelance backend contracts?',         'Friday 4:15 PM',    1],
      ['Chen Wei',     'CW', 'Scanned your card at the AI meetup. Would love to discuss your DeepSeek integration work.',     'Thursday 1:30 PM',  1],
      ['Amina Hassan', 'AH', 'Referral from James — would like to explore a potential partnership on a mobile product.',      'Wednesday 10:00 AM',1]
    ];
    const stmt = db.prepare('INSERT INTO messages (from_name, initials, note, time_label, is_read) VALUES (?, ?, ?, ?, ?)');
    for (const m of msgs) { stmt.run(m); }
    stmt.free();
  }

  const fileCount = getOne('SELECT COUNT(*) AS cnt FROM files');
  if (fileCount.cnt === 0) {
    const files = [
      ['Portfolio 2025.pdf',        '2.4 MB',  2.40, 'PDF',    'May 1, 2025'],
      ['Headshot Professional.jpg', '890 KB',  0.87, 'Image',  'Apr 28, 2025'],
      ['Resume — Naseer.docx',      '345 KB',  0.34, 'Word',   'Apr 20, 2025'],
      ['Case Study — Fintech.pdf',  '5.1 MB',  5.10, 'PDF',    'Apr 10, 2025'],
      ['Company Deck Q2.pptx',      '8.7 MB',  8.70, 'Slides', 'Mar 30, 2025']
    ];
    const stmt = db.prepare('INSERT INTO files (name, size_str, size_mb, type, uploaded_date) VALUES (?, ?, ?, ?, ?)');
    for (const f of files) { stmt.run(f); }
    stmt.free();
  }

  const linkCount = getOne('SELECT COUNT(*) AS cnt FROM links');
  if (linkCount.cnt === 0) {
    const links = [
      ['LinkedIn',    'ti-brand-linkedin', 'rgba(133,183,235,.15)', 'var(--blue)',     'https://linkedin.com',  12],
      ['GitHub',      'ti-brand-github',   'rgba(151,196,89,.15)',  'var(--green)',    'https://github.com',    8],
      ['Portfolio',   'ti-world',          'rgba(127,119,221,.15)', 'var(--liquid-1)', 'https://example.com',   6],
      ['X / Twitter', 'ti-brand-x',        'rgba(255,255,255,.08)', '#ffffff',         'https://x.com',         4],
      ['WhatsApp',    'ti-brand-whatsapp', 'rgba(237,147,177,.15)', 'var(--pink)',     'https://wa.me',         15]
    ];
    const stmt = db.prepare('INSERT INTO links (name, icon, bg_color, text_color, url, clicks) VALUES (?, ?, ?, ?, ?, ?)');
    for (const l of links) { stmt.run(l); }
    stmt.free();
  }

  const contactCount = getOne('SELECT COUNT(*) AS cnt FROM contacts');
  if (contactCount.cnt === 0) {
    const contacts = [
      ['Alex Kim',    'Product Manager',  'Partner',    'AK'],
      ['Sara Rashid', 'Startup Founder',  'Client',     'SR'],
      ['Chen Wei',    'AI Engineer',      'Developer',  'CW'],
      ['Omar Bakr',   'Enterprise Exec',  'Enterprise', 'OB']
    ];
    const stmt = db.prepare('INSERT INTO contacts (name, role, tier, initials) VALUES (?, ?, ?, ?)');
    for (const c of contacts) { stmt.run(c); }
    stmt.free();
  }

  const analyticsCount = getOne('SELECT COUNT(*) AS cnt FROM analytics');
  if (analyticsCount.cnt === 0) {
    const days = [['Mon',3],['Tue',5],['Wed',7],['Thu',4],['Fri',9],['Sat',3],['Sun',1]];
    const stmt = db.prepare('INSERT INTO analytics (day_name, scan_count) VALUES (?, ?)');
    for (const d of days) { stmt.run(d); }
    stmt.free();
  }

  save();
}

module.exports = { initSchema, query, getOne, run };
