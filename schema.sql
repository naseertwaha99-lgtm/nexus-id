-- ═══════════════════════════════════════════════════════════════
--  NEXUS ID — MariaDB/MySQL Production Schema
-- ═══════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS nexus_id
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE nexus_id;

-- ── USERS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(255)   NOT NULL DEFAULT 'Naseer',
  role            VARCHAR(255)   NOT NULL DEFAULT 'Developer · Entrepreneur',
  location        VARCHAR(255)   NOT NULL DEFAULT 'Dar es Salaam, TZ',
  email           VARCHAR(255)   NOT NULL DEFAULT 'naseer@email.com',
  plan            VARCHAR(100)   NOT NULL DEFAULT 'Free Engine Tier',
  storage_limit_mb INT           NOT NULL DEFAULT 1024,
  created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── MESSAGES ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  from_name       VARCHAR(255)   NOT NULL,
  initials        VARCHAR(4)     NOT NULL,
  note            TEXT           NOT NULL,
  time_label      VARCHAR(100)   NOT NULL DEFAULT 'Just now',
  is_read         TINYINT(1)     NOT NULL DEFAULT 0,
  created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ── FILES ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS files (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(500)   NOT NULL,
  size_str        VARCHAR(50)    NOT NULL DEFAULT '0 B',
  size_mb         DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
  type            VARCHAR(50)    NOT NULL DEFAULT 'File',
  file_path       VARCHAR(1000)  NULL,
  uploaded_date   VARCHAR(100)   NOT NULL,
  created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ── LINKS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS links (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(255)   NOT NULL,
  icon            VARCHAR(100)   NOT NULL DEFAULT 'ti-world',
  bg_color        VARCHAR(100)   NOT NULL DEFAULT 'rgba(255,255,255,.08)',
  text_color      VARCHAR(100)   NOT NULL DEFAULT '#ffffff',
  url             VARCHAR(1000)  NOT NULL,
  clicks          INT            NOT NULL DEFAULT 0,
  created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ── CONTACTS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contacts (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(255)   NOT NULL,
  role            VARCHAR(255)   NOT NULL DEFAULT 'Contact',
  tier            VARCHAR(50)    NOT NULL DEFAULT 'Partner',
  initials        VARCHAR(4)     NOT NULL,
  created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ── ANALYTICS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS analytics (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  day_name        VARCHAR(10)    NOT NULL,
  scan_count      INT            NOT NULL DEFAULT 0,
  created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_day (day_name)
);

-- ═══════════════════════════════════════════════════════════════
--  SEED DATA
-- ═══════════════════════════════════════════════════════════════

INSERT INTO users (name, role, location, email, plan, storage_limit_mb)
VALUES ('Naseer', 'Developer · Entrepreneur', 'Dar es Salaam, TZ', 'naseer@email.com', 'Free Engine Tier', 1024)
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO messages (from_name, initials, note, time_label, is_read) VALUES
  ('Alex Kim',     'AK', 'Great meeting you at the tech summit! Would love to collaborate on the fintech project.',       'Today 2:14 PM',     0),
  ('Sara Rashid',  'SR', 'Hi! Interested in your dev services — can we schedule a call this week?',                       'Today 9:30 AM',     0),
  ('James Mwangi', 'JM', 'Your Nexus card design is incredibly professional. Impressed by the NFC UX flow.',              'Yesterday 6:45 PM', 0),
  ('Fatuma Ali',   'FA', 'Let''s connect on LinkedIn! I run a startup in Nairobi that could use your expertise.',         'Sunday 3:20 PM',    1),
  ('Omar Bakr',    'OB', 'Saw your card at the Dar startup event. The glassmorphic design is next level, amazing work!', 'Saturday 11:00 AM', 1),
  ('Priya Sharma', 'PS', 'Your GitHub profile is really impressive. Are you open to freelance backend contracts?',         'Friday 4:15 PM',    1),
  ('Chen Wei',     'CW', 'Scanned your card at the AI meetup. Would love to discuss your DeepSeek integration work.',     'Thursday 1:30 PM',  1),
  ('Amina Hassan', 'AH', 'Referral from James — would like to explore a potential partnership on a mobile product.',      'Wednesday 10:00 AM',1);

INSERT INTO files (name, size_str, size_mb, type, uploaded_date) VALUES
  ('Portfolio 2025.pdf',        '2.4 MB',  2.40, 'PDF',    'May 1, 2025'),
  ('Headshot Professional.jpg', '890 KB',  0.87, 'Image',  'Apr 28, 2025'),
  ('Resume — Naseer.docx',      '345 KB',  0.34, 'Word',   'Apr 20, 2025'),
  ('Case Study — Fintech.pdf',  '5.1 MB',  5.10, 'PDF',    'Apr 10, 2025'),
  ('Company Deck Q2.pptx',      '8.7 MB',  8.70, 'Slides', 'Mar 30, 2025');

INSERT INTO links (name, icon, bg_color, text_color, url, clicks) VALUES
  ('LinkedIn',    'ti-brand-linkedin', 'rgba(133,183,235,.15)', 'var(--blue)',     'https://linkedin.com',  12),
  ('GitHub',      'ti-brand-github',   'rgba(151,196,89,.15)',  'var(--green)',    'https://github.com',    8),
  ('Portfolio',   'ti-world',          'rgba(127,119,221,.15)', 'var(--liquid-1)', 'https://example.com',   6),
  ('X / Twitter', 'ti-brand-x',        'rgba(255,255,255,.08)', '#ffffff',         'https://x.com',         4),
  ('WhatsApp',    'ti-brand-whatsapp', 'rgba(237,147,177,.15)', 'var(--pink)',     'https://wa.me',         15);

INSERT INTO contacts (name, role, tier, initials) VALUES
  ('Alex Kim',    'Product Manager',  'Partner',    'AK'),
  ('Sara Rashid', 'Startup Founder',  'Client',     'SR'),
  ('Chen Wei',    'AI Engineer',      'Developer',  'CW'),
  ('Omar Bakr',   'Enterprise Exec',  'Enterprise', 'OB');

INSERT INTO analytics (day_name, scan_count) VALUES
  ('Mon', 3), ('Tue', 5), ('Wed', 7), ('Thu', 4), ('Fri', 9), ('Sat', 3), ('Sun', 1)
ON DUPLICATE KEY UPDATE scan_count=VALUES(scan_count);
