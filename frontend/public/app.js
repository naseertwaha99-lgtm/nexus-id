// ═══════════════════════════════════════════════════════════════════
//  NEXUS ID — Full-Stack Client Engine v5
//  All data operations routed to backend API at http://localhost:3001
// ═══════════════════════════════════════════════════════════════════

const API = '/api';

let appData = {
  user: { name: 'Naseer', role: 'Developer · Entrepreneur', location: 'Dar es Salaam, TZ', email: 'naseer@email.com', plan: 'Free Engine Tier', storage_limit_mb: 1024 },
  stats: { scans: 0, messages: 0, unread: 0, filesShared: 0, profileViews: 0, storageUsedMB: 0, storageLimitMB: 1024 },
  messages: [],
  files: [],
  links: [],
  weekly: {},
  contacts: []
};

// ─── UTILITY ─────────────────────────────────────────────────────
function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function fmtBytes(b) {
  if (b >= 1073741824) return (b / 1073741824).toFixed(2) + ' GB';
  if (b >= 1048576)    return (b / 1048576).toFixed(1) + ' MB';
  if (b >= 1024)       return Math.round(b / 1024) + ' KB';
  return b + ' B';
}
function fileIconFromExt(name) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (['jpg','jpeg','png','gif','webp','svg','bmp','ico'].includes(ext)) return 'ti-photo';
  if (ext === 'pdf') return 'ti-file-type-pdf';
  if (['doc','docx'].includes(ext)) return 'ti-file-description';
  if (['xls','xlsx','csv'].includes(ext)) return 'ti-file-spreadsheet';
  if (['ppt','pptx'].includes(ext)) return 'ti-presentation';
  if (['mp4','mov','avi','mkv'].includes(ext)) return 'ti-video';
  if (['mp3','wav','aac'].includes(ext)) return 'ti-music';
  if (['zip','rar','7z','tar'].includes(ext)) return 'ti-file-zip';
  if (['js','ts','py','html','css','json'].includes(ext)) return 'ti-code';
  return 'ti-file';
}
function fileIcon(type) {
  if (type === 'PDF')        return 'ti-file-type-pdf';
  if (type === 'Image')      return 'ti-photo';
  if (type === 'Word')       return 'ti-file-description';
  if (type === 'Slides')     return 'ti-presentation';
  if (type === 'Spreadsheet')return 'ti-file-spreadsheet';
  if (type === 'Video')      return 'ti-video';
  if (type === 'Archive')    return 'ti-file-zip';
  if (type === 'Code')       return 'ti-code';
  return 'ti-file';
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
function tierColor(t) {
  return { Partner: 'var(--liquid-1)', Client: 'var(--liquid-3)', Developer: 'var(--green)', Enterprise: 'var(--amber)' }[t] || 'var(--muted)';
}
function tierBg(t) {
  return { Partner: 'rgba(127,119,221,.2)', Client: 'rgba(79,172,254,.2)', Developer: 'rgba(151,196,89,.2)', Enterprise: 'rgba(239,159,39,.2)' }[t] || 'rgba(255,255,255,.1)';
}
function makeInitials(name) {
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';
}

async function apiFetch(path, opts = {}) {
  const url = API + path;
  const defaults = { headers: { 'Content-Type': 'application/json' } };
  const merged = { ...defaults, ...opts };
  if (opts.headers) merged.headers = { ...defaults.headers, ...opts.headers };
  if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData)) {
    merged.body = JSON.stringify(opts.body);
  } else if (opts.body instanceof FormData) {
    delete merged.headers['Content-Type'];
    merged.body = opts.body;
  }
  const res = await fetch(url, merged);
  return res.json();
}

// ─── DATA LOADING ────────────────────────────────────────────────
async function loadAllData() {
  try {
    const [userRes, statsRes, messagesRes, filesRes, linksRes, analyticsRes, contactsRes] = await Promise.all([
      apiFetch('/user'),
      apiFetch('/stats'),
      apiFetch('/messages'),
      apiFetch('/files'),
      apiFetch('/links'),
      apiFetch('/analytics'),
      apiFetch('/contacts')
    ]);

    if (userRes.success) appData.user = { ...appData.user, ...userRes.user, storage_limit_mb: userRes.user.storage_limit_mb };
    if (statsRes.success) appData.stats = statsRes.stats;
    if (messagesRes.success) appData.messages = messagesRes.messages;
    if (filesRes.success) appData.files = filesRes.files;
    if (linksRes.success) appData.links = linksRes.links;
    if (analyticsRes.success) appData.weekly = analyticsRes.weekly;
    if (contactsRes.success) appData.contacts = contactsRes.contacts;

    renderUI();
  } catch (err) {
    console.error('[Nexus] Failed to load data from backend:', err);
    renderUI();
  }
}

// ─── NAVIGATION ──────────────────────────────────────────────────
function show(id, btn) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('on'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('on'));
  const titles = { home: 'Dashboard', profile: 'My Profile', inbox: 'Inbox', contacts: 'Contacts', analytics: 'Analytics', files: 'File Vault', ai: 'AI Assistant', settings: 'Settings' };
  document.getElementById('s-' + id).classList.add('on');
  document.getElementById('topbar-title').textContent = titles[id] || id;
  if (btn) btn.classList.add('on');
  if (id === 'home' || id === 'files') triggerStorageAnim();
  if (id === 'analytics') triggerBarsAnim();
}

// ─── RENDER ──────────────────────────────────────────────────────
function renderUI() {
  const u = appData.user, s = appData.stats;
  const initial = u.name.charAt(0).toUpperCase();

  ['footer-initial', 'topbar-avatar', 'disp-initial'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = initial; });
  setText('footer-name', u.name); setText('footer-plan', u.plan);
  setText('dash-greeting', 'Welcome back, ' + u.name);
  setText('disp-name', u.name); setText('disp-role', u.role + ' · ' + u.location);
  setText('set-name', u.name); setText('set-email', u.email); setText('set-loc', u.location); setText('set-plan', u.plan);
  setText('set-role-display', u.role); setText('set-storage-info', storTxt);
  setText('stat-scans', s.scans); setText('stat-messages', s.messages);
  setText('stat-unread', s.unread + ' unread'); setText('stat-files', s.filesShared); setText('stat-views', s.profileViews);

  const storTxt = s.storageUsedMB + ' MB / ' + s.storageLimitMB + ' MB';
  setText('dash-stor-text', storTxt); setText('vault-stor-text', storTxt);

  const badge = document.getElementById('nav-unread-badge');
  if (s.unread > 0) { badge.textContent = s.unread; badge.style.display = 'inline'; }
  else { badge.style.display = 'none'; }
  document.getElementById('notif-dot').style.display = s.unread > 0 ? 'block' : 'none';

  const qrDiv = document.getElementById('qrcode'); qrDiv.innerHTML = '';
  try { new QRCode(qrDiv, { text: window.location.href + '?card=' + encodeURIComponent(u.name), width: 80, height: 80, colorDark: '#05030f', colorLight: '#ffffff' }); } catch (e) {}

  document.getElementById('dashboard-inbox-list').innerHTML = appData.messages.slice(0, 4).map(m => `
    <div class="table-row" onclick="openMsgDetail(${m.id})">
      <div class="t-av" style="background:${m.read ? 'rgba(255,255,255,.06)' : 'rgba(127,119,221,.2)'};">${m.initials}</div>
      <span class="t-name" style="${m.read ? '' : 'color:var(--liquid-3);font-weight:800;'}">${m.from}</span>
      <span class="t-msg">${m.note}</span>
      <span class="t-time">${m.time}</span>
      ${!m.read ? '<div class="t-dot"></div>' : ''}
    </div>`).join('');

  document.getElementById('full-inbox-list').innerHTML = appData.messages.map(m => `
    <div class="table-row" onclick="openMsgDetail(${m.id})">
      <div class="t-av" style="background:${m.read ? 'rgba(255,255,255,.06)' : 'rgba(127,119,221,.2)'};">${m.initials}</div>
      <span class="t-name" style="${m.read ? '' : 'font-weight:800;color:var(--liquid-3);'}">${m.from}</span>
      <span class="t-msg">${m.note}</span>
      <span class="t-time">${m.time}</span>
      ${!m.read ? '<div class="t-dot"></div>' : ''}
    </div>`).join('');

  document.getElementById('profile-links-grid').innerHTML = appData.links.map((l) => `
    <div class="glass-card link-card" onclick="trackLinkClick(${l.id})">
      <div class="link-ico" style="background:${l.bg};color:${l.color};border:none;"><i class="ti ${l.icon}"></i></div>
      <div style="flex:1;"><div class="link-name">${l.name}</div><div class="link-clicks"><i class="ti ti-mouse" style="font-size:10px;"></i> ${l.clicks} clicks</div></div>
      <i class="ti ti-external-link" style="color:var(--faint)"></i>
    </div>`).join('');

  const days = appData.weekly;
  const peak = Object.keys(days).reduce((a, b) => (days[a] > days[b] ? a : b), 'Mon');
  const maxVal = Math.max(...Object.values(days), 1);
  document.getElementById('analytics-bars-container').innerHTML = Object.keys(days).map(day => {
    const v = days[day], h = Math.round((v / maxVal) * 120), isPeak = day === peak;
    const bg = isPeak
      ? 'linear-gradient(to top,rgba(255,255,255,0) 0%,rgba(255,255,255,.2) 85%,rgba(255,255,255,.5) 100%),linear-gradient(to top,var(--liquid-1),var(--liquid-3))'
      : 'linear-gradient(to top,rgba(255,255,255,0) 0%,rgba(255,255,255,.08) 100%),rgba(255,255,255,.06)';
    return `<div class="bar-col ${isPeak ? 'peak' : ''}" onclick="addScanDay('${day}')">
      <div class="bar-fill" data-h="${h}" style="background:${bg};"></div>
      <span>${day}</span>
    </div>`;
  }).join('');

  const totalScans = Object.values(days).reduce((a, b) => a + b, 0);
  document.getElementById('analytics-insight').innerHTML = `
    <div style="display:flex;gap:16px;flex-wrap:wrap;">
      <div style="flex:1;min-width:140px;"><div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:6px;">Peak Day</div><div style="font-family:'Syne';font-size:1.4rem;font-weight:800;color:var(--liquid-3);">${peak}</div><div style="font-size:12px;color:var(--faint);">${days[peak]} scans</div></div>
      <div style="flex:1;min-width:140px;"><div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:6px;">Weekly Total</div><div style="font-family:'Syne';font-size:1.4rem;font-weight:800;color:var(--liquid-1);">${totalScans}</div><div style="font-size:12px;color:var(--faint);">across 7 days</div></div>
      <div style="flex:1;min-width:140px;"><div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:6px;">Daily Avg</div><div style="font-family:'Syne';font-size:1.4rem;font-weight:800;color:var(--amber);">${(totalScans / 7).toFixed(1)}</div><div style="font-size:12px;color:var(--faint);">scans/day</div></div>
      <div style="flex:1;min-width:140px;"><div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:6px;">All-Time</div><div style="font-family:'Syne';font-size:1.4rem;font-weight:800;color:var(--green);">${s.scans}</div><div style="font-size:12px;color:var(--faint);">total scans</div></div>
    </div>`;

  const vtc = document.getElementById('files-table-container');
  if (appData.files.length === 0) {
    vtc.innerHTML = '<div style="padding:24px 16px;text-align:center;color:var(--faint);font-size:14px;"><i class="ti ti-folder-off" style="font-size:28px;display:block;margin-bottom:8px;"></i>No files in vault yet</div>';
  } else {
    vtc.innerHTML = appData.files.map(f => `
      <div class="file-row">
        <div class="file-icon"><i class="ti ${fileIcon(f.type) || fileIconFromExt(f.name)}"></i></div>
        <span class="file-name">${f.name}</span>
        <span class="file-size">${f.size}</span>
        <span class="file-date">${f.uploaded}</span>
        <button class="file-del" onclick="deleteFile(${f.id})" title="Remove"><i class="ti ti-trash"></i></button>
      </div>`).join('');
  }

  const cg = document.getElementById('contacts-grid');
  if (cg) cg.innerHTML = (appData.contacts || []).map(c => `
    <div class="glass-card contact-card">
      <div class="contact-av" style="background:${tierBg(c.tier)};color:${tierColor(c.tier)};">${c.initials}</div>
      <div style="flex:1;min-width:0;">
        <div class="contact-name">${c.name}</div>
        <div class="contact-role">${c.role}</div>
        <span class="contact-tier tier-${c.tier.toLowerCase()}">${c.tier}</span>
      </div>
      <button class="contact-del" onclick="deleteContact(${c.id})" title="Remove"><i class="ti ti-x"></i></button>
    </div>`).join('');

  const key = getApiKey();
  const modeBadge = document.getElementById('ai-mode-badge');
  const sLabel = document.getElementById('ai-status-label'), mLabel = document.getElementById('ai-mode-label');
  if (key) {
    modeBadge.innerHTML = '<i class="ti ti-cloud"></i> Cloud AI';
    modeBadge.style.cssText = 'background:rgba(79,172,254,.15);color:var(--liquid-3);border:1px solid rgba(79,172,254,.3);display:flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;';
    if (sLabel) sLabel.textContent = 'Connected';
    if (mLabel) mLabel.textContent = 'Cloud via OpenRouter';
  } else {
    modeBadge.innerHTML = '<i class="ti ti-cpu"></i> Local NLP';
    modeBadge.style.cssText = 'background:rgba(151,196,89,.1);color:var(--green);border:1px solid rgba(151,196,89,.3);display:flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;';
    if (sLabel) sLabel.textContent = 'Active';
    if (mLabel) mLabel.textContent = 'Local Data';
  }
}

// ─── STORAGE ANIMATIONS ──────────────────────────────────────────
function triggerStorageAnim() {
  const pct = Math.min((appData.stats.storageUsedMB / appData.stats.storageLimitMB) * 100, 100).toFixed(1) + '%';
  setTimeout(() => {
    const d = document.getElementById('dash-stor-bar'), v = document.getElementById('vault-stor-bar');
    if (d) d.style.width = pct; if (v) v.style.width = pct;
  }, 150);
}
function triggerBarsAnim() {
  setTimeout(() => {
    document.querySelectorAll('.bar-fill').forEach(el => { el.style.height = (el.getAttribute('data-h') || 0) + 'px'; });
  }, 150);
}

// ─── STATS ───────────────────────────────────────────────────────
async function bumpStat(key) {
  try {
    if (key === 'scans') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const today = days[new Date().getDay()];
      await apiFetch('/analytics', { method: 'POST', body: { day: today } }).catch(() => {});
      await apiFetch('/stats');
    }
    const res = await apiFetch('/stats');
    if (res.success) appData.stats = res.stats;
    const analyticsRes = await apiFetch('/analytics');
    if (analyticsRes.success) appData.weekly = analyticsRes.weekly;
    renderUI();
    showToast('Metric updated +1');
  } catch (e) { showToast('Update failed'); }
}

async function addScanDay(day) {
  try {
    await apiFetch('/analytics', { method: 'POST', body: { day } }).catch(() => {});
    await apiFetch('/analytics', { method: 'PUT', body: { day } });
    const statsRes = await apiFetch('/stats');
    if (statsRes.success) appData.stats = statsRes.stats;
    const analyticsRes = await apiFetch('/analytics');
    if (analyticsRes.success) appData.weekly = analyticsRes.weekly;
    renderUI();
    triggerBarsAnim();
    showToast('+1 scan logged on ' + day);
  } catch (e) { showToast('Update failed'); }
}

// ─── MESSAGE DETAIL ──────────────────────────────────────────────
let _detailMsgId = null;
async function openMsgDetail(id) {
  const m = appData.messages.find(x => x.id === id);
  if (!m) return;
  _detailMsgId = id;
  if (!m.read) {
    try { await apiFetch('/messages/' + id + '/read', { method: 'PATCH' }); } catch (e) {}
    m.read = true;
    const statsRes = await apiFetch('/stats');
    if (statsRes.success) appData.stats = statsRes.stats;
    renderUI();
  }
  const colors = ['rgba(127,119,221,.3)', 'rgba(79,172,254,.3)', 'rgba(237,147,177,.3)', 'rgba(151,196,89,.3)', 'rgba(239,159,39,.3)'];
  const c = colors[id % colors.length];
  document.getElementById('md-av').textContent = m.initials;
  document.getElementById('md-av').style.background = c;
  document.getElementById('md-from').textContent = m.from;
  document.getElementById('md-time').textContent = m.time;
  document.getElementById('md-body').textContent = m.note;
  document.getElementById('msgDetailOverlay').classList.add('open');
}
function closeMsgDetail(e) {
  if (e && e.target !== document.getElementById('msgDetailOverlay')) return;
  document.getElementById('msgDetailOverlay').classList.remove('open');
}
function replySimulate() {
  document.getElementById('msgDetailOverlay').classList.remove('open');
  showToast('Reply simulation — use Inbox Composer to inject messages');
  show('inbox', document.querySelector('[onclick*=inbox]'));
  setTimeout(() => { const cf = document.getElementById('compose-form'); if (cf) cf.style.display = 'flex'; }, 400);
}

// ─── INBOX COMPOSE ────────────────────────────────────────────────
let composeOpen = false;
function toggleCompose() {
  composeOpen = !composeOpen;
  const cf = document.getElementById('compose-form');
  const ch = document.getElementById('compose-chevron');
  cf.style.display = composeOpen ? 'flex' : 'none';
  if (ch) ch.style.transform = composeOpen ? 'rotate(180deg)' : 'rotate(0)';
}
async function injectMessage() {
  const name = (document.getElementById('compose-name').value.trim()) || 'Anonymous';
  const time = (document.getElementById('compose-time').value.trim()) || 'Just now';
  const note = (document.getElementById('compose-msg').value.trim());
  if (!note) { document.getElementById('compose-msg').style.borderColor = 'var(--liquid-2)'; return; }

  try {
    const res = await apiFetch('/messages', { method: 'POST', body: { from: name, note, time } });
    if (res.success) {
      appData.messages.unshift(res.message);
      const statsRes = await apiFetch('/stats');
      if (statsRes.success) appData.stats = statsRes.stats;
    }
  } catch (e) {
    const initials = makeInitials(name);
    const newId = Math.max(0, ...appData.messages.map(m => m.id)) + 1;
    appData.messages.unshift({ id: newId, from: name, initials, note, time, read: false });
  }

  document.getElementById('compose-name').value = '';
  document.getElementById('compose-time').value = '';
  document.getElementById('compose-msg').value = '';
  renderUI();
  showToast('Message injected to inbox from ' + name);
}

// ─── CONTACTS ────────────────────────────────────────────────────
function previewInitials() {
  const name = document.getElementById('c-name').value;
  const ini = makeInitials(name) || '?';
  document.getElementById('initials-preview').textContent = ini;
}
async function addContact() {
  const name = (document.getElementById('c-name').value.trim());
  const role = (document.getElementById('c-role').value.trim()) || 'Contact';
  const tier = document.getElementById('c-tier').value;
  if (!name) { document.getElementById('c-name').style.borderColor = 'var(--liquid-2)'; return; }

  try {
    const res = await apiFetch('/contacts', { method: 'POST', body: { name, role, tier } });
    if (res.success) appData.contacts.unshift(res.contact);
  } catch (e) {
    const initials = makeInitials(name);
    const newId = Math.max(0, ...(appData.contacts || []).map(c => c.id)) + 1;
    if (!appData.contacts) appData.contacts = [];
    appData.contacts.push({ id: newId, name, role, tier, initials });
  }

  document.getElementById('c-name').value = '';
  document.getElementById('c-role').value = '';
  document.getElementById('initials-preview').textContent = '?';
  renderUI();
  showToast('Contact added: ' + name);
}
async function deleteContact(id) {
  try { await apiFetch('/contacts/' + id, { method: 'DELETE' }); } catch (e) {}
  appData.contacts = (appData.contacts || []).filter(c => c.id !== id);
  renderUI();
  showToast('Contact removed');
}

// ─── FILE VAULT — DRAG & DROP ─────────────────────────────────────
function initDragDrop() {
  const zone = document.getElementById('vault-drop-zone');
  if (!zone) return;
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', e => { if (!zone.contains(e.relatedTarget)) zone.classList.remove('dragover'); });
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('dragover');
    uploadFilesToServer(Array.from(e.dataTransfer.files));
  });
  const picker = document.getElementById('file-picker');
  picker.addEventListener('change', () => { uploadFilesToServer(Array.from(picker.files)); picker.value = ''; });
}

async function uploadFilesToServer(fileList) {
  if (!fileList || !fileList.length) return;
  let added = 0;
  for (const file of fileList) {
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(API + '/files', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        appData.files.unshift(data.file);
        added++;
      }
    } catch (e) {
      const sizeMB = file.size / 1048576;
      const sizeStr = fmtBytes(file.size);
      const type = typeFromExt(file.name);
      const newId = Math.max(0, ...appData.files.map(f => f.id)) + 1 + added;
      appData.files.unshift({ id: newId, name: file.name, size: sizeStr, sizeMB: Math.round(sizeMB * 100) / 100, type, uploaded: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) });
      added++;
    }
  }
  const statsRes = await apiFetch('/stats');
  if (statsRes.success) appData.stats = statsRes.stats;
  renderUI();
  triggerStorageAnim();
  showToast(added + ' file' + (added > 1 ? 's' : '') + ' added to vault');
}

async function deleteFile(id) {
  try { await apiFetch('/files/' + id, { method: 'DELETE' }); } catch (e) {}
  appData.files = appData.files.filter(f => f.id !== id);
  const statsRes = await apiFetch('/stats');
  if (statsRes.success) appData.stats = statsRes.stats;
  renderUI();
  triggerStorageAnim();
  showToast('File removed from vault');
}

// ─── PROFILE ─────────────────────────────────────────────────────
function openEditModal() {
  const u = appData.user;
  document.getElementById('edit-name').value = u.name;
  document.getElementById('edit-role').value = u.role;
  document.getElementById('edit-loc').value = u.location;
  document.getElementById('edit-email').value = u.email;
  document.getElementById('editModal').style.display = 'flex';
}
async function saveProfile() {
  const name = document.getElementById('edit-name').value.trim();
  const role = document.getElementById('edit-role').value.trim();
  const location = document.getElementById('edit-loc').value.trim();
  const email = document.getElementById('edit-email').value.trim();

  try {
    const res = await apiFetch('/user', { method: 'PUT', body: { name, role, location, email } });
    if (res.success) appData.user = res.user;
  } catch (e) {
    if (name) appData.user.name = name;
    if (role) appData.user.role = role;
    if (location) appData.user.location = location;
    if (email) appData.user.email = email;
  }

  closeModal();
  renderUI();
  showToast('Profile updated across all panels');
}
function closeModal() { document.getElementById('editModal').style.display = 'none'; }

function downloadVCF() {
  const u = appData.user;
  const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${u.name}\nTITLE:${u.role}\nADR:;;${u.location};;;;\nEMAIL:${u.email}\nURL:${window.location.href}\nEND:VCARD`;
  const blob = new Blob([vcard], { type: 'text/vcard' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = u.name.replace(/\s+/g, '_') + '_contact.vcf'; a.click();
  showToast('Contact card downloaded');
}

async function trackLinkClick(id) {
  try { await apiFetch('/links/' + id + '/click', { method: 'POST' }); } catch (e) {}
  const link = appData.links.find(l => l.id === id);
  if (link) { link.clicks++; window.open(link.url, '_blank'); }
  const statsRes = await apiFetch('/stats');
  if (statsRes.success) appData.stats = statsRes.stats;
  renderUI();
}

async function resetAllData() {
  if (!confirm('Reset all data to defaults? This cannot be undone.')) return;
  try {
    await apiFetch('/user', { method: 'PUT', body: { name: 'Naseer', role: 'Developer · Entrepreneur', location: 'Dar es Salaam, TZ', email: 'naseer@email.com' } });
  } catch (e) {}
  await loadAllData();
  showToast('All data reset to defaults');
}

// ─── AI KEY (browser-only localStorage for API key) ───────────────
function getApiKey() {
  const k = localStorage.getItem('nexus_openrouter_key') || '';
  return (k && k.length > 10 && !k.includes('YOUR_')) ? k : null;
}
function saveKeyFromSettings() {
  const input = document.getElementById('key-input-settings');
  const key = input.value.trim().replace(/['"]/g, '');
  if (!key || key.length < 10) { input.style.borderColor = 'var(--liquid-2)'; return; }
  localStorage.setItem('nexus_openrouter_key', key);
  input.value = ''; input.placeholder = 'Key saved ✓ (paste new to replace)';
  renderUI(); showToast('OpenRouter AI key connected!');
}
function clearAIKey() {
  localStorage.removeItem('nexus_openrouter_key');
  const inp = document.getElementById('key-input-settings');
  if (inp) { inp.value = ''; inp.placeholder = 'sk-or-v1-... (get free key at openrouter.ai/keys)'; }
  renderUI(); showToast('AI key cleared');
}

// ─── TOAST ───────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ═══════════════════════════════════════════════════════════════════
//  AI CHAT ENGINE
// ═══════════════════════════════════════════════════════════════════
let chatHistory = [], isTyping = false;

function handleKey(e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }
function sendChip(chip) { document.getElementById('chat-input').value = chip.textContent.trim(); chip.remove(); sendMessage(); }

async function sendMessage() {
  if (isTyping) return;
  const input = document.getElementById('chat-input');
  const text = input.value.trim(); if (!text) return;
  input.value = '';
  appendMsg('user', text);
  chatHistory.push({ role: 'user', content: text });
  showTyping();
  await routeAI(text);
}
function appendMsg(role, html) {
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div'); div.className = 'msg ' + role;
  const av = document.createElement('div'); av.className = 'msg-av';
  if (role === 'user') av.textContent = appData.user.name.charAt(0);
  else av.innerHTML = '<i class="ti ti-sparkles" style="font-size:14px"></i>';
  const bubble = document.createElement('div'); bubble.className = 'msg-bubble'; bubble.innerHTML = html;
  div.appendChild(av); div.appendChild(bubble); box.appendChild(div); box.scrollTop = box.scrollHeight;
}
function showTyping() {
  isTyping = true; document.getElementById('send-btn').disabled = true;
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div'); div.className = 'msg bot'; div.id = 'typing-msg';
  div.innerHTML = `<div class="msg-av"><i class="ti ti-sparkles" style="font-size:14px"></i></div><div class="msg-bubble"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  box.appendChild(div); box.scrollTop = box.scrollHeight;
}
function removeTyping() {
  const t = document.getElementById('typing-msg'); if (t) t.remove();
  isTyping = false; document.getElementById('send-btn').disabled = false;
}

async function routeAI(userMessage) {
  const apiKey = getApiKey();

  // Route 1: Backend proxy (if key provided, backend routes to OpenRouter)
  if (apiKey) {
    try {
      const br = await apiFetch('/ai/chat', { method: 'POST', body: { message: userMessage, history: chatHistory.slice(-10), api_key: apiKey } });
      if (br.success && br.reply) {
        removeTyping(); chatHistory.push({ role: 'assistant', content: br.reply }); appendMsg('bot', br.reply); return;
      }
    } catch (e) {}
  }

  // Route 2: Local NLP fallback
  setTimeout(() => {
    removeTyping();
    const r = localNLP(userMessage);
    chatHistory.push({ role: 'assistant', content: r }); appendMsg('bot', r);
  }, 700);
}

function localNLP(q) {
  const l = q.toLowerCase(), u = appData.user, s = appData.stats;

  if (/message|inbox|unread|who|sent|received/.test(l)) {
    const unread = appData.messages.filter(m => !m.read);
    let html = `You have <span class="stat-inline">${s.messages} messages</span> — <span class="stat-inline">${s.unread} unread</span>.<br><br>`;
    html += `<table class="data-table"><thead><tr><th>From</th><th>Message</th><th>Time</th><th>Status</th></tr></thead><tbody>`;
    html += appData.messages.map(m => `<tr><td>${m.from}</td><td>${m.note.slice(0, 55)}${m.note.length > 55 ? '…' : ''}</td><td>${m.time}</td><td>${m.read ? 'Read' : '<strong style="color:var(--liquid-2)">Unread</strong>'}</td></tr>`).join('');
    html += `</tbody></table>`;
    if (unread.length) html += `<div class="highlight"><strong>${unread.length} unread from:</strong> ${unread.map(m => m.from).join(', ')}. Click any message in Inbox to open.</div>`;
    return html;
  }
  if (/contact|network|partner|client|developer|enterprise/.test(l)) {
    const cs = appData.contacts || [];
    let html = `You have <span class="stat-inline">${cs.length} contacts</span> in your network:<br><br>`;
    html += `<table class="data-table"><thead><tr><th>Name</th><th>Role</th><th>Tier</th></tr></thead><tbody>`;
    html += cs.map(c => `<tr><td>${c.name}</td><td>${c.role}</td><td>${c.tier}</td></tr>`).join('');
    html += `</tbody></table>`;
    return html;
  }
  if (/file|vault|document|upload|storage|pdf|doc/.test(l)) {
    const totalMB = appData.files.reduce((sum, f) => sum + (f.sizeMB || 0), 0);
    const pct = ((totalMB / s.storageLimitMB) * 100).toFixed(1);
    let html = `Vault contains <span class="stat-inline">${appData.files.length} files</span> using <span class="stat-inline">${totalMB.toFixed(1)} MB</span> (${pct}% of ${s.storageLimitMB} MB).<br><br>`;
    html += `<table class="data-table"><thead><tr><th>File</th><th>Size</th><th>Type</th><th>Uploaded</th></tr></thead><tbody>`;
    html += appData.files.map(f => `<tr><td>${f.name}</td><td>${f.size}</td><td>${f.type}</td><td>${f.uploaded}</td></tr>`).join('');
    html += `</tbody></table>`;
    return html;
  }
  if (/scan|analytic|stat|traffic|metric|chart|peak|week/.test(l)) {
    const days = appData.weekly;
    const peak = Object.keys(days).reduce((a, b) => days[a] > days[b] ? a : b, 'Mon');
    const total = Object.values(days).reduce((a, b) => a + b, 0);
    return `Scan telemetry, ${u.name}:<br><br>
    <span class="stat-inline">Peak: ${peak} (${days[peak]} scans)</span> &nbsp; <span class="stat-inline">Weekly: ${total}</span> &nbsp; <span class="stat-inline">Avg: ${(total / 7).toFixed(1)}/day</span> &nbsp; <span class="stat-inline">All-time: ${s.scans}</span><br><br>
    <div class="highlight"><strong>Tip:</strong> Peak day is <strong>${peak}</strong> — schedule networking events and NFC shares on this day for maximum engagement.</div>`;
  }
  if (/link|linkedin|github|twitter|whatsapp|portfolio|social/.test(l)) {
    return `Profile links, ${u.name}:<div class="link-table">${appData.links.map(lk => `<a href="${lk.url}" target="_blank"><i class="ti ${lk.icon}"></i> ${lk.name} — ${lk.url} <span style="margin-left:auto;font-size:11px;color:var(--faint)">${lk.clicks} clicks</span></a>`).join('')}</div>`;
  }
  if (/storage|space|cloud|gb|mb|limit/.test(l)) {
    const pct = ((s.storageUsedMB / s.storageLimitMB) * 100).toFixed(1);
    return `Storage: <span class="stat-inline">${s.storageUsedMB} MB used</span> of <span class="stat-inline">${s.storageLimitMB} MB</span> (${pct}% full). <span class="stat-inline">${(s.storageLimitMB - s.storageUsedMB).toFixed(0)} MB</span> remaining.`;
  }
  if (/profile|name|role|about|location|email/.test(l)) {
    return `<strong>${u.name}</strong> — ${u.role}, ${u.location}.<br>Email: <a href="mailto:${u.email}">${u.email}</a> · Plan: ${u.plan}`;
  }
  if (/more scan|grow|increase|improve|tip|strategy|optimize|network/.test(l)) {
    const days = appData.weekly;
    const peak = Object.keys(days).reduce((a, b) => days[a] > days[b] ? a : b, 'Mon');
    return `<div class="highlight"><strong>Growth Strategy for ${u.name}:</strong><br><br>
    <strong>1. Peak Day Leverage:</strong> ${peak} is your best scan day (${days[peak]} scans). Schedule events and in-person outreach then.<br><br>
    <strong>2. Expand Links:</strong> ${appData.links.length} links active — add a Calendly or newsletter link to boost scan-to-conversion by ~40%.<br><br>
    <strong>3. File Vault CTAs:</strong> Mention your ${appData.files.length} vault assets in conversations to drive profile views.<br><br>
    <strong>4. Follow Up Inbox:</strong> ${s.unread} unread messages — respond within 24hrs for best collaboration rates.</div>`;
  }
  if (/summary|overview|dashboard|status|report/.test(l)) {
    const days = appData.weekly;
    const peak = Object.keys(days).reduce((a, b) => days[a] > days[b] ? a : b, 'Mon');
    return `Nexus ID summary for ${u.name}:<br><br>
    <span class="stat-inline">${s.scans} scans</span> · <span class="stat-inline">${s.profileViews} views</span> · <span class="stat-inline">${s.messages} messages</span> (${s.unread} unread) · <span class="stat-inline">${(appData.contacts || []).length} contacts</span><br>
    <span class="stat-inline">${appData.files.length} files</span> · <span class="stat-inline">${s.storageUsedMB}MB used</span> · Peak: <span class="stat-inline">${peak}</span><br><br>
    <div class="highlight">Status: ${s.unread > 0 ? '<strong style="color:var(--liquid-2)">' + s.unread + ' unread messages need replies!</strong>' : '<strong style="color:var(--green)">Inbox clear, all good!</strong>'}</div>`;
  }
  if (/key|api|openrouter|deepseek|settings|connect/.test(l)) {
    return `<div class="highlight"><strong>Activate Cloud AI:</strong> Go to <strong>Settings → AI Engine</strong> and paste your free key from <a href="https://openrouter.ai/keys" target="_blank">openrouter.ai/keys</a>. No credit card needed. Once connected, I route through DeepSeek with live web search.</div>`;
  }
  return `<div class="highlight"><strong>Local Data Mode</strong> — Ask me about:<br><br>
  • <strong>Messages</strong> — "Who messaged me?" / "Show unread"<br>
  • <strong>Contacts</strong> — "Show my contacts" / "My network"<br>
  • <strong>Files</strong> — "List my files" / "Storage status"<br>
  • <strong>Analytics</strong> — "Scan stats" / "Peak day?"<br>
  • <strong>Links</strong> — "My profile links"<br>
  • <strong>Growth</strong> — "How to get more scans?"<br><br>
  Connect your OpenRouter key in <strong>Settings</strong> for web-aware cloud AI.</div>`;
}

// ─── INIT ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadAllData();
  initDragDrop();
  const k = localStorage.getItem('nexus_openrouter_key');
  if (k) { const inp = document.getElementById('key-input-settings'); if (inp) inp.placeholder = 'Key saved ✓ (paste new key to replace)'; }
});
