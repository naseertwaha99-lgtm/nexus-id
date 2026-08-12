require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initSchema } = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: '*', methods: ['GET','POST','PUT','PATCH','DELETE'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Serve Frontend ────────────────────────────────────────
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend', 'public');
app.use(express.static(FRONTEND_DIR));

// ── API Routes ─────────────────────────────────────────────
app.use('/api/user',      require('./routes/user'));
app.use('/api/stats',     require('./routes/stats'));
app.use('/api/messages',  require('./routes/messages'));
app.use('/api/files',     require('./routes/files'));
app.use('/api/links',     require('./routes/links'));
app.use('/api/contacts',  require('./routes/contacts'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/ai',        require('./routes/ai'));

// ── Health Check ───────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Error Handling ─────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Init DB then Start ─────────────────────────────────────
initSchema().then(() => {
  console.log('[Nexus ID] Database initialized');
  app.listen(PORT, () => {
    console.log(`[Nexus ID] Backend running on http://localhost:${PORT}`);
    console.log(`[Nexus ID] API base: http://localhost:${PORT}/api`);
  });
}).catch(err => {
  console.error('[Nexus ID] Failed to initialize database:', err);
  process.exit(1);
});
