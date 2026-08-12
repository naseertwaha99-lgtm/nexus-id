const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { query, getOne } = require('../config/database');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }
});

function fmtBytes(b) {
  if (b >= 1073741824) return (b / 1073741824).toFixed(2) + ' GB';
  if (b >= 1048576)    return (b / 1048576).toFixed(1) + ' MB';
  if (b >= 1024)       return Math.round(b / 1024) + ' KB';
  return b + ' B';
}

function typeFromExt(name) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (['jpg','jpeg','png','gif','webp','svg'].includes(ext)) return 'Image';
  if (ext === 'pdf') return 'PDF';
  if (['doc','docx'].includes(ext)) return 'Word';
  if (['ppt','pptx'].includes(ext)) return 'Slides';
  if (['xls','xlsx','csv'].includes(ext)) return 'Spreadsheet';
  if (['mp4','mov','avi'].includes(ext)) return 'Video';
  if (['zip','rar','7z'].includes(ext)) return 'Archive';
  if (['js','ts','py','html','css'].includes(ext)) return 'Code';
  return 'File';
}

function todayLabel() {
  return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

async function getFiles(req, res, next) {
  try {
    const rows = await query('SELECT * FROM files ORDER BY created_at DESC');
    const files = rows.map(r => ({
      id: r.id,
      name: r.name,
      size: r.size_str,
      sizeMB: Number(r.size_mb),
      type: r.type,
      uploaded: r.uploaded_date
    }));
    res.json({ success: true, files });
  } catch (err) { next(err); }
}

async function uploadFile(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });
    const f = req.file;
    const sizeMB = Math.round((f.size / 1048576) * 100) / 100;
    const sizeStr = fmtBytes(f.size);
    const type = typeFromExt(f.originalname);
    const uploaded = todayLabel();

    const result = await query(
      'INSERT INTO files (name, size_str, size_mb, type, file_path, uploaded_date) VALUES (?, ?, ?, ?, ?, ?)',
      [f.originalname, sizeStr, sizeMB, type, f.path, uploaded]
    );

    res.status(201).json({
      success: true,
      file: { id: Number(result.lastInsertRowid), name: f.originalname, size: sizeStr, sizeMB, type, uploaded }
    });
  } catch (err) { next(err); }
}

async function deleteFile(req, res, next) {
  try {
    const { id } = req.params;
    const file = await getOne('SELECT file_path FROM files WHERE id = ?', [id]);
    if (file && file.file_path && fs.existsSync(file.file_path)) {
      fs.unlinkSync(file.file_path);
    }
    await query('DELETE FROM files WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { getFiles, uploadFile, deleteFile, upload };
