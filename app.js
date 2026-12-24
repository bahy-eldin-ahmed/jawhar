/* جوهر — اختبر نفسك */
const SUPA = 'https://eyovvggvhgpngvvymtav.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5b3Z2Z2d2aGdwbmd2dnltdGF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4Mzg5ODIsImV4cCI6MjExMzQxNDk4Mn0.zPQSOzd5CmZRuAdZT9ZMMv8AwAl8pTaP0s2VrH-YCeY';
const MAIL_DOMAIN = '@jawhar.local';

const S = {
  session: null, profile: null, subjects: [], tests: [], qcache: {}, qver: {},
  screen: {name: 'home'}, attempts: [], notices: [], adminData: null, reports: []
};

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

/* ---------- supabase REST ---------- */
async function authFetch(path, opts = {}) {
  const h = Object.assign({ 'apikey': ANON, 'Content-Type': 'application/json' }, opts.headers || {});
  if (S.session && S.session.access_token) h['Authorization'] = 'Bearer ' + S.session.access_token;
  const r = await fetch(SUPA + path, Object.assign({}, opts, { headers: h }));
  return r;
}
async function refreshSession() {
  if (!S.session || !S.session.refresh_token) return false;
  const r = await fetch(SUPA + '/auth/v1/token?grant_type=refresh_token', {
    method: 'POST', headers: { 'apikey': ANON, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: S.session.refresh_token })
  });
  if (!r.ok) return false;
  const j = await r.json();
  S.session = j; store.set('jw_session', j);
  return true;
}
async function api(path, opts = {}, retry = true) {
  let r = await authFetch(path, opts);
  if (r.status === 401 && retry) {
    const ok = await refreshSession();
    if (ok) r = await authFetch(path, opts);
    else { await signOut(); throw new Error('انتهت الجلسة، سجّل الدخول تاني.'); }
  }
  if (!r.ok) {
    let msg = 'خطأ في الاتصال';
    try { const j = await r.json(); msg = j.message || j.error_description || j.error || msg; } catch (e) {}
    throw new Error(msg);
  }
  const txt = await r.text();
  return txt ? JSON.parse(txt) : null;
}
const rest = (path, opts) => api('/rest/v1' + path, opts);

/* ---------- auth ---------- */
async function signIn(username, password) {
  const email = username.trim().toLowerCase() + MAIL_DOMAIN;
  const r = await fetch(SUPA + '/auth/v1/token?grant_type=password', {
    method: 'POST', headers: { 'apikey': ANON, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const j = await r.json();
  if (!r.ok) throw new Error(arErr(j));
  S.session = j; store.set('jw_session', j);
  await loadProfile();
}
async function signUp(username, password) {
  const u = username.trim().toLowerCase();
  if (!/^[a-z0-9_\u0621-\u064A]{3,24}$/i.test(u)) throw new Error('اسم المستخدم ٣ حروف على الأقل، حروف وأرقام بدون مسافات.');
  if (password.length < 6) throw new Error('كلمة السر ٦ حروف على الأقل.');
  const email = u + MAIL_DOMAIN;
  const r = await fetch(SUPA + '/auth/v1/signup', {
    method: 'POST', headers: { 'apikey': ANON, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const j = await r.json();
  if (!r.ok) throw new Error(arErr(j));
  if (j.access_token) { S.session = j; store.set('jw_session', j); }
  else {
    const r2 = await fetch(SUPA + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: { 'apikey': ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const j2 = await r2.json();
    if (!r2.ok) throw new Error(arErr(j2));
    S.session = j2; store.set('jw_session', j2);
  }
  await rest('/profiles', {
    method: 'POST', headers: { 'Prefer': 'return=representation' },
    body: JSON.stringify({ id: S.session.user.id, username: u })
  });
  await loadProfile();
}
function arErr(j) {
  const m = (j && (j.message || j.msg || j.error_description || j.error)) || '';
  if (/already registered|already been registered/i.test(m)) return 'الاسم ده متسجل قبل كده. جرّب اسم تاني أو سجّل دخول.';
  if (/invalid login credentials/i.test(m)) return 'الاسم أو كلمة السر غلط.';
  if (/duplicate key/i.test(m)) return 'الاسم ده متسجل قبل كده.';
  if (/password/i.test(m)) return 'كلمة السر ضعيفة، ٦ حروف على الأقل.';
  return m || 'حصلت مشكلة، جرّب تاني.';
}
async function signOut() {
  closeNotifAsk();
  S.session = null; S.profile = null; S.attempts = []; store.del('jw_session');
  S.screen = { name: 'auth' };
  render();
}
async function loadProfile() {
  const rows = await rest('/profiles?select=*&id=eq.' + S.session.user.id);
  S.profile = (rows && rows[0]) || null;
  if (!S.profile) {
    const u = (S.session.user.email || '').replace(MAIL_DOMAIN, '');
    await rest('/profiles', { method: 'POST', headers: { 'Prefer': 'return=representation' }, body: JSON.stringify({ id: S.session.user.id, username: u }) });
    const r2 = await rest('/profiles?select=*&id=eq.' + S.session.user.id);
    S.profile = (r2 && r2[0]) || { username: u, is_admin: false };
  }
  await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ last_seen: new Date().toISOString() }) });
}

/* ---------- data ---------- */
async function loadContent(force) {
  if (S.subjects.length && !force) return;
  const [subs, tests, exams] = await Promise.all([
    rest('/subjects?select=*&order=sort'),
    rest('/tests?select=*&active=eq.true&order=subject,sort'),
    rest('/exams?select=*&order=starts_at')
  ]);
  S.subjects = subs || [];
  S.tests = tests || [];
  S.exams = exams || [];
  syncNativeExams();
}
function nativeBridge() { return window.JawharNative || null; }
function pageLabel(p) {
  const v = String(p || '').trim();
  if (/^(الكتاب|الملخص|صفحة)/.test(v)) return esc(v);
  return 'الكتاب ص ' + esc(v);
}
function appNotifOn() { const n = nativeBridge(); if (!n) return false; try { return !!n.remindersEnabled(); } catch (e) { return false; } }
function syncNativeExams() {
  const n = nativeBridge(); if (!n) return;
  try {
    const list = (S.exams || []).map(e => ({ t: e.title || e.subject, ms: new Date(e.starts_at).getTime() })).filter(x => x.ms > 0);
    n.setExams(JSON.stringify(list));
  } catch (e) {}
  // مفيش تنبيه مكرر: لو إشعارات التطبيق شغالة، نشيل اشتراك الويب بتاع نفس الحساب
  try {
    if (S.profile && S.profile.push_sub && n.remindersEnabled && n.remindersEnabled()) {
      S.profile.push_sub = null;
      rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ push_sub: null }) }).catch(() => {});
    }
  } catch (e) {}
}
async function loadQuestions(testId, force) {
  if (!force && S.qcache[testId] && S.qver[testId] != null) return S.qcache[testId];
  const ver = await api('/rest/v1/rpc/bank_version', { method: 'POST', body: '{}' });
  const qs = await api('/rest/v1/rpc/quiz_questions', { method: 'POST', body: JSON.stringify({ p_test: testId }) });
  S.qcache[testId] = qs || [];
  S.qver[testId] = ver;
  return S.qcache[testId];
}
function staleTest() {
  const t = RUN && RUN.test;
  RUN = null;
  if (t) { S.qcache[t.id] = null; S.qver[t.id] = null; }
  toast('الاختبار ده اتحدّث أثناء الحل، ابدأه تاني.');
  if (t) go('subject', { code: t.subject, level: t.level }); else go('home');
}
async function loadAttempts() {
  S.attempts = await rest('/attempts?select=*&order=created_at.desc&limit=300') || [];
}
async function loadReports() {
  try { S.reports = await rest('/reports?select=*&order=created_at.desc') || []; } catch (e) { S.reports = S.reports || []; }
}
function reportOf(qid) { return (S.reports || []).find(r => String(r.question_id) === String(qid)); }
function reportStatus(qid) {
  const r = reportOf(qid); if (!r) return '';
  if (r.status === 'fixed') return 'بلاغك: اتصلح';
  if (r.status === 'ok') return 'بلاغك: اتأكد إنه صح';
  return 'بلاغك: قيد المراجعة';
}
async function loadNotices() {
  S.notices = await rest('/notices?select=*&order=created_at.desc&limit=20') || [];
}

/* ---------- helpers ---------- */
const AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const num = n => String(n);
/* كل الأرقام تظهر إنجليزي (123) — تحويل أي أرقام عربية جاية من المحتوى نفسه */
const AR2L = { '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9' };
const AR_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/;
const AR_DIGITS_G = /[\u0660-\u0669\u06F0-\u06F9]/g;
function fixDigitsText(node) {
  const t = node && node.nodeValue;
  if (!t || !AR_DIGITS.test(t)) return;
  const out = t.replace(AR_DIGITS_G, c => AR2L[c] || c);
  if (out !== t) node.nodeValue = out;
}
function fixDigitsAttr(el) {
  const v = el.getAttribute('placeholder');
  if (v && AR_DIGITS.test(v)) el.setAttribute('placeholder', v.replace(AR_DIGITS_G, c => AR2L[c] || c));
}
function watchDigits() {
  const run = root => {
    if (!root) return;
    if (root.nodeType === 3) return fixDigitsText(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    while (w.nextNode()) fixDigitsText(w.currentNode);
    if (root.matches && root.matches('[placeholder]')) fixDigitsAttr(root);
    if (root.querySelectorAll) root.querySelectorAll('[placeholder]').forEach(fixDigitsAttr);
  };
  run(document.body);
  new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'characterData') fixDigitsText(m.target);
      else if (m.addedNodes) m.addedNodes.forEach(run);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
}
if (document.body) watchDigits(); else document.addEventListener('DOMContentLoaded', watchDigits);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LEVELS = { easy: 'سهل', medium: 'وسط', hard: 'صعب' };
const LVLMETA = {
  easy:   { key: 'easy',   name: 'سهل',   color: '#17864c', soft: '#e7f6ee', badge: 'س', desc: 'أسئلة كل جزء من الكتاب لوحده — ابدأ من هنا.' },
  medium: { key: 'medium', name: 'وسط',   color: '#a9770b', soft: '#f7eecb', badge: 'و', desc: 'امتحانات على الكتاب كله.' },
  hard:   { key: 'hard',   name: 'صعب',   color: '#0b3b39', soft: '#e3eeec', badge: 'ص', desc: 'امتحان الإتمام: أسئلة على المادة كاملة.' }
};
function lvlChip(k) {
  const m = LVLMETA[k]; if (!m) return '';
  return `<span class="lchip" style="background:${m.soft};color:${m.color};border:1px solid ${m.color}33">${m.name}</span>`;
}
function daysLeft(iso) {
  const d = new Date(iso), now = new Date();
  const a = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((a - b) / 864e5);
}
function examWhen(iso) {
  const n = daysLeft(iso);
  if (n === 0) return 'النهاردة';
  if (n === 1) return 'بكرة';
  if (n > 1) return 'فاضل ' + num(n) + ' يوم';
  return '';
}
function examLine(e) {
  const d = new Date(e.starts_at);
  const date = num(d.getDate()) + ' يناير';
  const time = num(d.getHours()) + ':' + String(d.getMinutes()).padStart(2, '0');
  return examWhen(e.starts_at) + ' · ' + date + ' الساعة ' + time;
}
function nextExam(code) {
  const now = Date.now() - 3 * 3600e3;
  const list = (S.exams || []).filter(e => new Date(e.starts_at).getTime() > now);
  return code ? list.find(e => e.subject === code) : list[0];
}

let CDT = null, CD_CUR = null;
const CD_GRACE = 30 * 60e3;
function cdPick() {
  const now = Date.now();
  const list = (S.exams || []).map(e => ({ e, ms: new Date(e.starts_at).getTime() })).filter(x => x.ms > 0).sort((a, b) => a.ms - b.ms);
  const cur = CD_CUR == null ? null : list.find(x => x.ms === CD_CUR);
  if (cur && now < cur.ms + CD_GRACE) return cur;
  const next = list.find(x => x.ms > now);
  if (next) { CD_CUR = next.ms; return next; }
  return null;
}
function stopCountdown() { if (CDT) { clearInterval(CDT); CDT = null; } }
function startCountdown() {
  stopCountdown();
  if (!document.getElementById('cdgrid')) return;
  const pad = v => num(String(v).padStart(2, '0'));
  const tick = () => {
    if (!document.getElementById('cdgrid')) return stopCountdown();
    const pick = cdPick();
    const head = document.getElementById('cdtitle'), when = document.getElementById('cdwhen');
    const grid = document.getElementById('cdgrid');
    if (!pick) {
      if (head) head.textContent = 'مفيش امتحانات قادمة';
      if (when) when.textContent = '';
      if (grid) grid.innerHTML = '';
      return;
    }
    if (head && head.textContent !== pick.e.title) { head.textContent = pick.e.title; if (when) when.textContent = examLine(pick.e); }
    const ms = pick.ms - Date.now();
    if (ms <= 0) { if (grid) grid.innerHTML = '<div class="cd-started">الامتحان بدأ</div>'; return; }
    const tot = Math.floor(ms / 1000);
    const d = Math.floor(tot / 86400), h = Math.floor((tot % 86400) / 3600), m = Math.floor((tot % 3600) / 60), sec = tot % 60;
    const du = document.getElementById('cdunit-d');
    if (du) du.style.display = d > 0 ? '' : 'none';
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = pad(v); };
    set('cd-d', d); set('cd-h', h); set('cd-m', m); set('cd-s', sec);
  };
  tick();
  CDT = setInterval(tick, 1000);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopCountdown();
  else if (document.getElementById('cdgrid')) startCountdown();
});

const ICONS = {
  home:'<svg viewBox="0 0 24 24"><path d="M3.5 10.6 12 3.6l8.5 7"/><path d="M5.8 9.8V20.4h12.4V9.8"/></svg>',
  results:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l2.9 1.9"/></svg>',
  settings:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.1"/><path d="M12 2.8v2.4M12 18.8v2.4M4.5 12H2.1M21.9 12h-2.4M6.7 6.7 5 5M19 19l-1.7-1.7M6.7 17.3 5 19M19 5l-1.7 1.7"/></svg>',
  admin:'<svg viewBox="0 0 24 24"><path d="M12 3.2 19 6v5.6c0 4.4-3 8-7 9.4-4-1.4-7-5-7-9.4V6z"/><path d="M9.4 12.2l1.9 1.9 3.4-3.7"/></svg>',
  bell:'<svg viewBox="0 0 24 24"><path d="M18 15.4V11a6 6 0 1 0-12 0v4.4L4.6 18h14.8z"/><path d="M10 20.8h4"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M9.5 5 16.5 12l-7 7"/></svg>',
  chev:'<svg class="chev" viewBox="0 0 24 24"><path d="M14.5 6 8 12l6.5 6"/></svg>',
  empty:'<svg viewBox="0 0 24 24" style="width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M4 7h16v12H4z"/><path d="M8 7V4h8v3"/><path d="M8 12h8"/></svg>'
};
const GLYPH = { tanfidh:'ت', contracts:'ع', commercial:'ج', muqaran:'م', mirath:'و' };

function grade(p) {
  if (p >= 90) return ['ممتاز', '#1f8a4c'];
  if (p >= 80) return ['جيد جدًا', '#2f8f5b'];
  if (p >= 70) return ['جيد', '#7a8f2f'];
  if (p >= 60) return ['مقبول', '#b4770a'];
  if (p >= 50) return ['ضعيف', '#c0702b'];
  return ['ضعيف جدًا', '#c0392b'];
}
function endPhrase(p) {
  if (p >= 90) return 'تمام! إنت ماسك المادة. جرّب مستوى أصعب.';
  if (p >= 75) return 'كويس جدًا، فاضل شوية مراجعة على اللي غلطت فيه.';
  if (p >= 60) return 'مقبول. اقرأ شرح الأسئلة اللي غلطت فيها وارجع جرّب تاني.';
  if (p >= 40) return 'محتاج تراجع الجزء ده من الكتاب تاني قبل ما تعيد.';
  return 'متقلش همّ. ابدأ بالأجزاء السهلة، واقرأ الشرح، وبعدها ارجع للامتحان ده.';
}
function dt(iso) {
  const d = new Date(iso);
  const p = n => String(n).padStart(2, '0');
  return num(p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear());
}
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg; document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

/* ---------- router ---------- */
const app = () => document.getElementById('app');
function go(name, params) { closeNotifAsk(); S.screen = Object.assign({ name }, params || {}); window.scrollTo(0, 0); render(); }
function render() {
  if (!S.session) return renderAuth();
  switch (S.screen.name) {
    case 'home': return renderHome();
    case 'subject': return renderSubject();
    case 'test': return renderTest();
    case 'result': return renderResult();
    case 'results': return renderResults();
    case 'settings': return renderSettings();
    case 'admin': return renderAdmin();
    default: return renderHome();
  }
}
function shell(title, body, opts = {}) {
  app().innerHTML = `
  <div class="top">
    ${opts.back ? `<button class="iconbtn" aria-label="رجوع" onclick="${opts.back}">${ICONS.back}</button>` : `<div class="mark">ج</div>`}
    <h1>${esc(title)}</h1><div class="sp"></div>
    ${opts.right || ''}
  </div>
  <div class="main">${body}</div>
  ${tabbar(opts.tab)}`;
}
function tabbar(active) {
  const t = (k, lb) => `<button class="${active === k ? 'on' : ''}" onclick="nav('${k}')">${ICONS[k]}<span>${lb}</span></button>`;
  return `<div class="tabbar">
    ${t('home', 'الرئيسية')}
    ${t('results', 'نتائجي')}
    ${t('settings', 'الإعدادات')}
    ${S.profile && S.profile.is_admin ? t('admin', 'إدارة') : ''}
  </div>`;
}
function nav(k) {
  if (k === 'results') { loadAttempts().then(() => go('results')).catch(e => toast(e.message)); return; }
  go(k);
}

/* ---------- auth ---------- */
function renderAuth(mode = 'in', err = '', ok = '') {
  app().innerHTML = `
  <div class="auth">
    <div class="brand"><div class="gem">ج</div></div>
    <h1>جوهر</h1>
    <p class="s">اختبر نفسك في مواد الفرقة الرابعة — مجانًا للجميع</p>
    <div class="card panel">
      ${err ? `<div class="err">${esc(err)}</div>` : ''}
      ${ok ? `<div class="okmsg">${esc(ok)}</div>` : ''}
      <div class="field"><label>اسم المستخدم</label><input id="u" autocomplete="username" placeholder="مثال: ahmed_99"></div>
      <div class="field"><label>كلمة السر</label><input id="p" type="password" autocomplete="current-password" placeholder="٦ حروف على الأقل"></div>
      <button class="btn gold" id="go" style="margin-top:6px">${mode === 'in' ? 'دخول' : 'إنشاء الحساب'}</button>
      <div class="swap">
        <button id="sw">${mode === 'in' ? 'معندكش حساب؟ اعمل حساب جديد' : 'عندك حساب؟ سجّل دخول'}</button>
      </div>
      <div class="muted" style="margin-top:14px;font-size:12px;line-height:1.8">التطبيق بيسجل نشاط الاستخدام (فتح التطبيق والمواد والامتحانات) عشان نعرف إيه اللي بيتذاكر. الأرقام دي بتظهر لإدارة التطبيق بس، ومحدش غير الإدارة بيشوفها.</div>
    </div>
    ${nativeBridge() ? '' : `<div class="card" style="padding:14px;margin-top:12px">
      <div class="muted" style="font-size:12px;line-height:1.7;margin-bottom:10px">التطبيق ده هو نفس نسخة الويب. لو أندرويد طلع تحذير عند التثبيت، اختار «تثبيت على أي حال».</div>
      <button class="btn" onclick="downloadApk()">نزّل التطبيق</button>
    </div>`}
    <p class="fine">الأسئلة والملفات متاحة بعد الدخول فقط · تطبيق مجاني بالكامل</p>
  </div>`;
  document.getElementById('sw').onclick = () => renderAuth(mode === 'in' ? 'up' : 'in');
  const submit = async () => {
    const u = document.getElementById('u').value.trim();
    const p = document.getElementById('p').value;
    if (!u || !p) return renderAuth(mode, 'اكتب الاسم وكلمة السر.');
    const btn = document.getElementById('go'); btn.disabled = true; btn.textContent = 'لحظة...';
    try {
      if (mode === 'in') await signIn(u, p); else await signUp(u, p);
      await loadContent(true); await loadNotices(); await loadReports();
      go('home');
    } catch (e) { renderAuth(mode, e.message); }
  };
  document.getElementById('go').onclick = submit;
  document.getElementById('p').onkeydown = e => { if (e.key === 'Enter') submit(); };
}

/* ---------- home ---------- */
async function renderHome() {
  shell('جوهر', `<div class="loader"><div class="spin"></div></div>`, { tab: 'home' });
  try { await loadContent(); await loadNotices(); await loadReports(); } catch (e) { toast(e.message); }
  trackOpen('app');
  const name = S.profile ? S.profile.username : '';
  const unseen = myNotices().filter(n => !store.get('jw_seen_' + n.id, false)).length;
  const cards = S.subjects.map(s => {
    const ts = S.tests.filter(t => t.subject === s.code);
    const c = { easy: ts.filter(t => t.level === 'easy').length, medium: ts.filter(t => t.level === 'medium').length, hard: ts.filter(t => t.level === 'hard').length };
    return `<button class="subj" onclick="go('subject',{code:'${s.code}'})">
      <span class="bar" style="background:${s.color}"></span>
      <span class="ic" style="background:linear-gradient(150deg,${s.color},${s.color}cc);box-shadow:0 6px 16px ${s.color}33">${GLYPH[s.code] || 'ج'}</span>
      <span class="tx"><span class="nm">${esc(s.name)}</span>
      <span class="mt"><b>${num(ts.length)}</b> اختبار · سهل ${num(c.easy)} · وسط ${num(c.medium)} · صعب ${num(c.hard)}</span></span>
      ${ICONS.chev}
    </button>`;
  }).join('');
  const body = `
    <div class="hello">
      <div class="avatar">${esc((name || 'ط').slice(0, 1))}</div>
      <div class="txt">
        <div class="kicker">أهلًا بيك</div>
        <div class="name">${esc(name)}</div>
      </div>
      <button class="iconbtn" style="background:var(--surface);color:var(--ink2);border-color:var(--line)"
        aria-label="الإشعارات" onclick="showNotices()">${ICONS.bell}${unseen ? `<span class="dot">${num(unseen)}</span>` : ''}</button>
    </div>
    ${nativeBridge() ? '' : `<div class="card" style="padding:16px;margin-bottom:12px">
      <div style="font-weight:700;margin-bottom:6px">نزّل التطبيق</div>
      <div class="muted" style="font-size:12.5px;line-height:1.7;margin-bottom:12px">نفس نسخة الويب على الموبايل. لو أندرويد طلع تحذير عند التثبيت، اختار «تثبيت على أي حال» — التحذير بيظهر لأن التطبيق مش من متجر جوجل.</div>
      <button class="btn gold" onclick="downloadApk()">نزّل التطبيق</button>
    </div>`}
    ${(() => { const e = nextExam(); return e ? `<div class="cd-card" onclick="go('subject',{code:'${e.subject}'})">
      <div class="cd-head"><b id="cdtitle">${esc(e.title)}</b><span id="cdwhen">${examLine(e)}</span></div>
      <div class="cd-grid" id="cdgrid">
        <div class="cd-unit" id="cdunit-d"><div class="cd-n" id="cd-d">٠٠</div><div class="cd-l">يوم</div></div>
        <div class="cd-unit"><div class="cd-n" id="cd-h">٠٠</div><div class="cd-l">ساعة</div></div>
        <div class="cd-unit"><div class="cd-n" id="cd-m">٠٠</div><div class="cd-l">دقيقة</div></div>
        <div class="cd-unit"><div class="cd-n" id="cd-s">٠٠</div><div class="cd-l">ثانية</div></div>
      </div></div>` : ''; })()}
    ${cards || '<div class="empty"><div class="ei">'+ICONS.empty+'</div><div class="et">مفيش مواد متاحة</div><div class="muted">جرّب تحدّث الصفحة.</div></div>'}
    <div class="card" style="padding:16px;margin-top:18px">
      <div class="h2" style="margin:0 0 6px;font-size:15px">إزاي تذاكر من هنا</div>
      <div class="muted">ابدأ بمستوى «سهل» (أسئلة جزء واحد من الكتاب)، وبعدها «وسط» (الكتاب كله)، وبعدها «صعب» (امتحان الإتمام ٥٠ سؤال). كل سؤال معاه شرح ورقم صفحة الكتاب.</div>
    </div>`;
  shell('جوهر', body, { tab: 'home' });
  startCountdown();
  checkUpdate();
  maybeAskNotifications();
}

function maybeAskNotifications() {
  if (!S.profile || S.profile.notif_asked) return;
  if (document.getElementById('notifask')) return;
  const d = document.createElement('div');
  d.id = 'notifask';
  d.style.cssText = 'position:fixed;inset:0;background:rgba(8,28,26,.45);display:flex;align-items:flex-end;justify-content:center;z-index:9999;padding:16px';
  d.innerHTML = `<div style="background:#fff;border-radius:18px;padding:18px;max-width:420px;width:100%;box-shadow:0 18px 50px rgba(0,0,0,.25)">
    <div style="font-weight:700;font-size:17px;margin-bottom:6px">تحب نشغل الإشعارات؟</div>
    <div style="color:#4a5c5a;font-size:14px;line-height:1.7;margin-bottom:14px">نفتكرك بالمذاكرة، وننبهك قبل الامتحان بـ٧ و٣ ويوم. تقدر تقفلها في أي وقت من الإعدادات.</div>
    <button class="btn" style="width:100%;margin-bottom:8px" onclick="notifAskYes()">شغّلها</button>
    <button class="btn ghost" style="width:100%" onclick="notifAskNo()">مش دلوقتي</button>
  </div>`;
  document.body.appendChild(d);
}
function closeNotifAsk() { const d = document.getElementById('notifask'); if (d) d.remove(); }
async function notifAskYes() {
  closeNotifAsk();
  const n = nativeBridge();
  try {
    let ok = true;
    if (n) {
      n.setReminders(true);
      await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ remind: true, notif_asked: true, push_sub: null }) });
    } else {
      ok = await subscribePush();
      await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ remind: !!ok, notif_asked: true }) });
    }
    if (S.profile) { S.profile.remind = !!ok; S.profile.notif_asked = true; }
    toast(ok ? (n ? 'إشعارات الموبايل شغالة' : 'الإشعارات شغالة') : 'المتصفح رفض الإشعارات، تقدر تشغلها من الإعدادات');
  } catch (e) { toast(e.message); }
}
async function notifAskNo() {
  closeNotifAsk();
  try {
    await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ notif_asked: true }) });
    if (S.profile) S.profile.notif_asked = true;
  } catch (e) {}
}
function myNotices() {
  const uid = S.session && S.session.user ? S.session.user.id : null;
  return (S.notices || []).filter(n => !n.user_id || n.user_id === uid);
}
function showNotices() {
  const list = myNotices();
  const items = list.length ? list.map(n => {
    store.set('jw_seen_' + n.id, true);
    return `<div class="row"><div style="flex:1"><b>${esc(n.title)}</b><div class="muted">${esc(n.body || '')}</div></div><div class="muted">${dt(n.created_at)}</div></div>`;
  }).join('') : '<div class="empty" style="padding:26px"><div class="et">مفيش إشعارات جديدة</div><div class="muted">هنبلغك أول ما ينزل اختبار أو حاجة جديدة.</div></div>';
  const d = document.createElement('div');
  d.className = 'sheet-wrap';
  d.innerHTML = `<div class="sheet">
    <div class="h2">الإشعارات</div>${items}
    <button class="btn ghost" style="margin-top:14px" onclick="this.closest('.sheet-wrap').remove()">قفل</button></div>`;
  d.onclick = e => { if (e.target === d) d.remove(); };
  document.body.appendChild(d);
}

/* ---------- subject ---------- */
function renderSubject() {
  const s = S.subjects.find(x => x.code === S.screen.code) || { name: 'مادة', code: S.screen.code, color: '#0a3a38' };
  trackOpen('subject', s.code);
  const mine = S.tests.filter(t => t.subject === s.code);
  const best = {};
  S.attempts.forEach(a => { if (a.test_id && (!best[a.test_id] || a.score > best[a.test_id])) best[a.test_id] = a.score; });
  const order = ['easy', 'medium', 'hard'];
  const sections = order.map(k => {
    const m = LVLMETA[k];
    const tests = mine.filter(t => t.level === k);
    const rows = tests.length ? tests.map((t, i) => {
      const b = best[t.id];
      return `<button class="test" onclick="startTest('${t.id}')">
        <span class="num" style="background:${m.soft};color:${m.color}">${num(i + 1)}</span>
        <div class="tt"><div class="t1">${esc(t.title)}</div>
        <div class="t2">${t.n ? num(t.n) + ' سؤال · ' : ''}${m.name}${b != null ? ' · أفضل درجة ' + num(Math.round(b)) + ' من 100' : ' · لسه محلتوش'}</div></div>
        <div class="go" style="background:${m.soft};color:${m.color}">${b != null ? 'أعد' : 'ابدأ'}</div></button>`;
    }).join('') : `<div class="card" style="padding:14px"><div class="muted">مفيش اختبارات في المستوى ده لسه.</div></div>`;
    return `<div id="lvl-${k}">
      <div class="lvlhead">
        <span class="lvlbadge" style="background:${m.color}">${m.badge}</span>
        <div class="lvltt"><b>مستوى ${m.name}</b><span>${num(tests.length)} اختبار · ${m.desc}</span></div>
      </div>
      <div class="lvlbar" style="background:linear-gradient(90deg,${m.color},${m.color}33)"></div>
      ${rows}</div>`;
  }).join('');
  const seg = order.map(k => {
    const m = LVLMETA[k];
    return `<button onclick="const el=document.getElementById('lvl-${k}'); if(el) el.scrollIntoView({behavior:'smooth',block:'start'})" style="color:${m.color}">${m.name}</button>`;
  }).join('');
  shell(s.name, `
    <div class="seg seg-jump">${seg}</div>
    ${(() => { const e = nextExam(s.code); return e ? `<div class="exam-mini">${esc(e.title)}: ${examLine(e)}</div>` : ''; })()}
    <div class="muted" style="margin:-2px 2px 4px">${num(mine.length)} اختبار في 3 مستويات — من الأسهل للأصعب.</div>
    ${sections}`, { back: "go('home')", tab: 'home' });
  loadCounts(s.code, mine);
}
const COUNTED = {};
async function loadCounts(code, tests) {
  if (!tests.length) return;
  if (COUNTED[code]) return;
  COUNTED[code] = true;
  const ids = tests.map(t => t.id);
  try {
    const rows = await rest('/questions?select=test_id&test_id=in.(' + ids.map(encodeURIComponent).join(',') + ')');
    const c = {}; (rows || []).forEach(r => c[r.test_id] = (c[r.test_id] || 0) + 1);
    let changed = false;
    tests.forEach(t => { const v = c[t.id] || 0; if (t.n !== v) { t.n = v; changed = true; } });
    if (changed && S.screen.name === 'subject' && S.screen.code === code) renderSubject();
  } catch (e) { COUNTED[code] = false; }
}

/* ---------- test ---------- */
let RUN = null;
async function startTest(id) {
  const t = S.tests.find(x => x.id === id);
  trackOpen('test', id);
  shell(t ? t.title : 'اختبار', `<div class="loader"><div class="spin"></div></div>`, { back: `go('subject',{code:'${t ? t.subject : ''}'})` });
  try {
    const qs = await loadQuestions(id);
    if (!qs.length) { toast('الاختبار ده لسه فاضي.'); return go('subject', { code: t.subject }); }
    RUN = { test: t, qs, i: 0, answers: [], flags: [], hints: 3, hintShown: false, started: Date.now(), locked: false };
    S.screen = { name: 'test' };
    renderTest();
  } catch (e) { toast(e.message); }
}
function renderTest() {
  const r = RUN; if (!r) return go('home');
  const q = r.qs[r.i];
  const done = r.answers.filter(a => a != null).length;
  const pct = Math.round(done / r.qs.length * 100);
  const LTR = ['أ', 'ب', 'ج', 'د', 'هـ'];
  const opts = q.options.map((o, k) =>
    `<button class="opt" data-k="${k}" onclick="pick(${k})"><span class="k">${LTR[k] || num(k + 1)}</span><span>${esc(o)}</span></button>`).join('');
  shell(r.test.title, `
    <div class="qwrap">
      <div class="qmeta"><span class="qcount">${num(r.i + 1)} / ${num(r.qs.length)}</span><div class="prog"><i style="width:${pct}%"></i></div></div>
      <div class="qtext">${esc(q.q)}</div>
      <div id="opts">${opts}</div>
      <div class="hintbar">
        <button onclick="showHint()" id="hintbtn">تلميح (${num(r.hints)})</button>
        <button class="rpbtn" onclick="openReport('${r.test.id}',${q.ord},${r.answers[r.i] == null ? 'null' : r.answers[r.i]},${q.id || 'null'})">فيه غلط؟</button>
      </div>
      <div id="rstat" class="rstat">${reportStatus(q.id || '')}</div>
      <div id="hintbox"></div>
      <div id="exp"></div>
    </div>
    <div class="nav">
      <button class="btn ghost" style="flex:0 0 auto;width:auto;padding:14px 18px" onclick="askExit()">خروج</button>
      <button class="btn" id="next" disabled onclick="nextQ()">${r.i + 1 === r.qs.length ? 'خلّص الاختبار' : 'التالي'}</button>
    </div>`, { back: "askExit()" });
  r.locked = false; r.hintShown = false;
}
async function pick(k) {
  const r = RUN; if (!r || r.locked) return;
  const q = r.qs[r.i];
  r.locked = true; r.answers[r.i] = k;
  const opts = document.querySelectorAll('#opts .opt');
  opts.forEach(el => { el.disabled = true; });
  const bar = document.querySelector('.prog i');
  if (bar) bar.style.width = Math.round((r.i + 1) / r.qs.length * 100) + '%';
  let res = { ok: false, answer: -1, explain: '', page: null };
  try {
    res = await api('/rest/v1/rpc/check_answer', { method: 'POST', body: JSON.stringify({ p_test: r.test.id, p_ord: q.ord, p_choice: k, p_ver: (S.qver[r.test.id] == null ? null : S.qver[r.test.id]) }) });
    if (res && res.stale) { staleTest(); return; }
  } catch (e) { toast(e.message); }
  q.answer = res.answer; q.explain = res.explain; q.page = res.page; r.flags[r.i] = !!res.ok;
  const fresh = document.querySelectorAll('#opts .opt');
  if (res.answer >= 0 && fresh[res.answer]) fresh[res.answer].classList.add('right');
  if (!res.ok && fresh[k]) fresh[k].classList.add('wrong');
  document.getElementById('exp').innerHTML = `
    <div class="exp">
      <div class="verdict" style="color:${res.ok ? 'var(--ok)' : 'var(--bad)'}">${res.ok ? 'إجابة صحيحة' : 'الإجابة الصحيحة: ' + esc((q.options || [])[res.answer] || '')}</div>
      <div>${esc(res.explain || '')}</div>
      ${res.page ? `<div class="pg">${pageLabel(res.page)}</div>` : ''}
    </div>`;
  document.getElementById('hintbtn').style.display = 'none';
  document.getElementById('next').disabled = false;
}
function showHint() {
  const r = RUN; if (!r || r.locked || r.hints <= 0) return;
  const q = r.qs[r.i];
  if (!q.hint) return toast('مفيش تلميح للسؤال ده.');
  r.hints--; r.hintShown = true;
  document.getElementById('hintbox').innerHTML = `<div class="hintbox">${esc(q.hint)}</div>`;
  document.getElementById('hintbtn').textContent = 'تلميح (' + num(r.hints) + ')';
}
function nextQ() {
  const r = RUN;
  if (r.i + 1 < r.qs.length) { r.i++; renderTest(); }
  else finishTest();
}
function askExit() {
  if (!RUN) return go('home');
  if (document.getElementById('exitmask')) return;
  const d = document.createElement('div');
  d.className = 'rpmask'; d.id = 'exitmask';
  d.innerHTML = `<div class="rpcard"><div class="h2">تخرج من الاختبار؟</div>
    <div class="muted" style="margin-bottom:14px">هتضيع الإجابات اللي اخترتها في المحاولة دي.</div>
    <div class="grid2"><button class="btn ghost" onclick="document.getElementById('exitmask').remove()">كمّل</button>
    <button class="btn" onclick="doExitTest()">اخرج</button></div></div>`;
  document.body.appendChild(d);
}
function doExitTest() {
  const t = RUN && RUN.test;
  const m = document.getElementById('exitmask'); if (m) m.remove();
  RUN = null;
  if (t) go('subject', { code: t.subject, level: t.level }); else go('home');
}
/* رجوع زرار الموبايل: بيرجع خطوة لورا، ومن الرئيسية بس يقفل التطبيق */
function jawharBack() {
  const m = document.getElementById('exitmask'); if (m) { m.remove(); return true; }
  if (document.getElementById('rpmask')) { closeReport(); return true; }
  const sh = document.querySelector('.sheet-wrap'); if (sh) { sh.remove(); return true; }
  const s = S.screen || {};
  if (!S.session) return false;
  if (s.name === 'test') { askExit(); return true; }
  if (s.name === 'admin') {
    if (s.tab && s.tab !== 'overview') { go('admin', { tab: 'overview' }); return true; }
    go('home'); return true;
  }
  if (s.name === 'subject' || s.name === 'result' || s.name === 'results' || s.name === 'settings') { go('home'); return true; }
  return false;
}
window.jawharBack = jawharBack;
async function finishTest() {
  const r = RUN;
  const correct = (r.flags || []).filter(Boolean).length;
  const total = r.qs.length;
  const score = Math.round(correct / total * 100);
  const seconds = Math.round((Date.now() - r.started) / 1000);
  S.lastRun = { test: r.test, qs: r.qs, answers: r.answers, correct, total, score, seconds };
  try {
    await rest('/attempts', {
      method: 'POST', headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify({ user_id: S.session.user.id, test_id: r.test.id, subject: r.test.subject, level: r.test.level, score, correct, total, seconds, answers: r.answers })
    });
    S.attempts.unshift({ test_id: r.test.id, subject: r.test.subject, level: r.test.level, score, correct, total, created_at: new Date().toISOString() });
  } catch (e) { toast('النتيجة محصلتش تتسجل: ' + e.message); }
  RUN = null;
  go('result');
}
function renderResult() {
  const r = S.lastRun; if (!r) return go('home');
  const [g, col] = grade(r.score);
  const rev = r.qs.map((q, i) => {
    const mine = r.answers[i];
    const ok = mine === q.answer;
    return `<div class="rev"><div class="qq">${num(i + 1)}. ${esc(q.q)}</div>
      <div class="a ${ok ? 'g' : 'b'}">إجابتك: ${mine == null ? '—' : esc(q.options[mine])} ${ok ? '✔' : '✘'}</div>
      ${ok ? '' : `<div class="a g">الصح: ${esc(q.options[q.answer])}</div>`}
      <div class="a muted" style="color:var(--mut)">${esc(q.explain || '')}</div>
      ${q.page ? `<div class="pg" style="font-size:12px;color:var(--gold)">${pageLabel(q.page)}</div>` : ''}
      <div style="display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap">
        <button class="rpbtn" onclick="openReport('${r.test.id}',${q.ord},${mine == null ? 'null' : mine},${q.id || 'null'})">فيه غلط؟</button>
        <span class="rstat">${reportStatus(q.id || '')}</span></div></div>`;
  }).join('');
  shell('النتيجة', `
    <div class="score">
      <div class="ring">
        <svg width="150" height="150" viewBox="0 0 150 150">
          <circle cx="75" cy="75" r="64" fill="none" stroke="var(--line)" stroke-width="11"/>
          <circle cx="75" cy="75" r="64" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round"
            stroke-dasharray="${(2 * Math.PI * 64).toFixed(1)}" stroke-dashoffset="${(2 * Math.PI * 64 * (1 - r.score / 100)).toFixed(1)}"/>
        </svg>
        <div class="val" style="color:${col}">${num(r.score)}</div>
      </div>
      <div class="d">${num(r.correct)} صح من ${num(r.total)} · ${r.seconds < 60 ? num(r.seconds) + ' ثانية' : num(Math.round(r.seconds / 60)) + ' دقيقة'}</div>
      <div class="pill" style="background:${col}22;color:${col};border:1px solid ${col}55">${g}</div>
      <div class="muted" style="margin-top:12px">${endPhrase(r.score)}</div>
    </div>
    <div style="padding:0 0 6px"><div class="h2">مراجعة الإجابات</div>${rev}</div>
    <div class="grid2" style="margin-bottom:14px">
      <button class="btn" onclick="startTest('${r.test.id}')">أعد الاختبار</button>
      <button class="btn ghost" onclick="go('subject',{code:'${r.test.subject}',level:'${r.test.level}'})">اختبارات تانية</button>
    </div>`, { tab: 'home' });
}

/* ---------- my results ---------- */
function renderResults() {
  const bySub = {};
  S.attempts.forEach(a => { (bySub[a.subject] = bySub[a.subject] || []).push(a); });
  const subs = Object.keys(bySub).map(code => {
    const s = S.subjects.find(x => x.code === code) || { name: code, color: '#0a3a38' };
    const list = bySub[code];
    const avg = Math.round(list.reduce((x, a) => x + a.score, 0) / list.length);
    const [g, col] = grade(avg);
    const rows = list.slice(0, 8).map(a => {
      const t = S.tests.find(x => x.id === a.test_id);
      return `<div class="row"><div class="sp">${esc(t ? t.title : a.test_id)}<div class="muted">${lvlChip(a.level)} ${dt(a.created_at)}</div></div>
        <div class="bignum" style="color:${grade(a.score)[1]}">${num(Math.round(a.score))}</div></div>`;
    }).join('');
    return `<div class="card" style="margin-bottom:12px;overflow:hidden">
      <div style="padding:12px 14px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px">
        <span style="width:10px;height:10px;border-radius:99px;background:${s.color}"></span>
        <b style="flex:1">${esc(s.name)}</b>
        <span class="pill" style="margin:0;background:${col}22;color:${col};border:1px solid ${col}55">${g} · ${num(avg)}</span>
      </div>${rows}</div>`;
  }).join('');
  const total = S.attempts.length;
  const avgAll = total ? Math.round(S.attempts.reduce((x, a) => x + a.score, 0) / total) : 0;
  shell('نتائجي', `
    <div class="grid2" style="margin-bottom:14px">
      <div class="stat"><div class="v">${num(total)}</div><div class="l">محاولة</div></div>
      <div class="stat"><div class="v">${num(avgAll)}</div><div class="l">متوسط الدرجات</div></div>
    </div>
    ${subs || '<div class="card" style="padding:16px"><div class="muted">لسه محلتش أي اختبار. ابدأ من الرئيسية.</div></div>'}`, { tab: 'results' });
}

/* ---------- settings ---------- */
function renderSettings() {
  const p = S.profile || {};
  shell('الإعدادات', `
    <div class="card" style="padding:16px;margin-bottom:12px">
      <div class="row" style="border:0;padding:0 0 10px"><div class="sp"><b>${esc(p.username || '')}</b>
        <div class="muted">${p.is_admin ? 'حساب إدارة' : 'طالب'} · مسجل ${p.created_at ? dt(p.created_at) : ''}</div></div></div>
    </div>
    ${nativeBridge() ? '' : `<div class="card" style="padding:16px;margin-bottom:12px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="flex:1"><b>تنبيهات المذاكرة</b><div class="muted">تنبيه يفتكرك تذاكر وتحل اختبار</div></div>
        <input type="checkbox" id="remind" ${p.remind !== false ? 'checked' : ''} style="width:22px;height:22px" onchange="toggleRemind(this.checked)">
      </div>
    </div>`}
    ${nativeBridge() ? `<div class="card" style="padding:16px;margin-bottom:12px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="flex:1"><b>إشعارات الموبايل</b><div class="muted">تذكير يومي بالمذاكرة + «امتحانك قرب» جوه التطبيق</div></div>
        <input type="checkbox" id="appnotif" ${appNotifOn() ? 'checked' : ''} style="width:22px;height:22px" onchange="toggleAppNotif(this.checked)">
      </div>
    </div>` : ''}
    <div class="card" style="padding:16px;margin-bottom:12px">
      <b>مشكلة أو اقتراح</b><div class="muted" style="margin-bottom:8px">اكتب رسالتك وهتوصل لصاحب التطبيق.</div>
      <div class="field"><textarea id="msg" rows="3" placeholder="اكتب هنا..."></textarea></div>
      <button class="btn" onclick="sendMsg()">إرسال</button>
    </div>
    <button class="btn ghost" onclick="signOut()">تسجيل الخروج</button>`, { tab: 'settings' });
}
const VAPID = 'BP8pNT5dCOgRR7h02hd4IyVMw91bReFeNIHaVx24Scn2MmAoLLHKM625oQaN8Wv9LDVzFrKX37UILmWJ8dDljQY';
function b64ToBytes(s) {
  const pad = '='.repeat((4 - s.length % 4) % 4);
  const b = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...b].map(c => c.charCodeAt(0)));
}
async function subscribePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { toast('المتصفح ده مش بيدعم الإشعارات'); return false; }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('المتصفح رفض الإشعارات'); return false; }
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID) });
  await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ push_sub: sub.toJSON() }) });
  return true;
}
async function unsubscribePush() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) await sub.unsubscribe();
  } catch (e) {}
  await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ push_sub: null }) });
}
async function toggleRemind(v) {
  try {
    await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ remind: v }) });
    S.profile.remind = v;
    if (v) await subscribePush(); else await unsubscribePush();
    toast(v ? 'التنبيهات شغالة' : 'التنبيهات متوقفة');
  } catch (e) { toast(e.message); }
}
async function toggleAppNotif(v) {
  const n = nativeBridge(); if (!n) return;
  try {
    n.setReminders(!!v);
    if (v) {
      await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ remind: true, push_sub: null }) });
      if (S.profile) { S.profile.remind = true; }
      toast('إشعارات الموبايل شغالة');
      setTimeout(() => { try { if (n.notificationsAllowed && !n.notificationsAllowed()) toast('الإشعارات مقفولة من إعدادات أندرويد — افتحها للتطبيق.'); } catch (e) {} }, 2000);
    } else {
      await rest('/profiles?id=eq.' + S.session.user.id, { method: 'PATCH', body: JSON.stringify({ remind: false }) });
      if (S.profile) { S.profile.remind = false; }
      toast('إشعارات الموبايل متوقفة');
    }
  } catch (e) { toast('مش قادر أغير الإعداد ده.'); }
}
async function sendMsg() {
  const el = document.getElementById('msg');
  const body = el.value.trim(); if (!body) return toast('اكتب رسالتك الأول.');
  try {
    await rest('/messages', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ user_id: S.session.user.id, body }) });
    el.value = ''; toast('وصلت الرسالة، شكرًا.');
  } catch (e) { toast(e.message); }
}

/* ---------- admin ---------- */
function trackOpen(kind, ref) {
  try {
    if (!S.session || !S.session.user) return;
    if (S.profile && S.profile.is_admin) return;
    const d = new Date();
    const day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const key = 'jw_op_' + String(S.session.user.id).slice(0, 8) + '_' + kind + '_' + (ref || '') + '_' + day;
    const now = Date.now();
    const cur = store.get(key, null);
    if (cur && cur.id) {
      if (cur.t && now - cur.t < 120000) return;
      store.set(key, { id: cur.id, t: now });
      rest('/opens?id=eq.' + cur.id, { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ last_at: new Date(now).toISOString() }) }).catch(() => {});
      return;
    }
    rest('/opens', { method: 'POST', headers: { 'Prefer': 'return=representation' }, body: JSON.stringify({ user_id: S.session.user.id, kind: kind, ref: ref || null }) })
      .then(rows => { const row = rows && rows[0]; if (row && row.id) store.set(key, { id: row.id, t: now }); })
      .catch(() => {});
  } catch (e) {}
}
function dtt(iso) {
  if (!iso) return '—';
  const d = new Date(iso); const p = n => String(n).padStart(2, '0');
  let h = d.getHours(); const ap = h >= 12 ? 'م' : 'ص'; h = h % 12; if (!h) h = 12;
  return num(p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear()) + ' · ' + num(h + ':' + p(d.getMinutes())) + ' ' + ap;
}
async function loadAdmin(force) {
  if (S.adminData && !force) return S.adminData;
  const [stats, msgs, profs] = await Promise.all([
    rest('/rpc/admin_stats', { method: 'POST', body: '{}' }),
    rest('/messages?select=*&order=created_at.desc&limit=100'),
    rest('/profiles?select=id,username')
  ]);
  S.adminData = { stats: stats || {}, msgs: msgs || [], profs: profs || [] };
  return S.adminData;
}
function refreshAdmin() { S.adminData = null; renderAdmin(); }
function peopleBlock(list) {
  list = list || [];
  const opened = list.filter(p => p.last_open).length;
  const solved = list.filter(p => (p.attempts || []).length).length;
  const rows = list.map(p => {
    const at = p.attempts || [];
    const best = at.length ? Math.max.apply(null, at.map(a => a.score)) : null;
    const ah = at.map(a => `<div class="muted" style="font-size:12px">${dtt(a.created_at)} — ${num(Math.round(a.score))} (${num(a.correct)} من ${num(a.total)})</div>`).join('');
    return `<div class="row"><div class="sp"><b>${esc(p.username)}</b>
      <div class="muted">آخر فتح ${p.last_open ? dtt(p.last_open) : 'لسه مفتحوش'}</div>
      ${ah || '<div class="muted" style="font-size:12px">محلش الاختبار ده</div>'}</div>
      <div class="bignum">${best == null ? '—' : num(Math.round(best))}</div></div>`;
  }).join('');
  return `<div class="muted" style="margin:8px 2px 6px">${num(opened)} فتحوا · ${num(solved)} حلّوا · ${num(Math.max(list.length - opened, 0))} لسه مفتحوش — الرقم الكبير = أعلى درجة</div>
    <div class="card" style="overflow:hidden;margin-bottom:14px">${rows || '<div class="row"><div class="muted">مفيش طلبة.</div></div>'}</div>`;
}
async function renderAdmin() {
  if (!S.profile || !S.profile.is_admin) return go('home');
  const tab = S.screen.tab || 'overview';
  shell('الإدارة', `<div class="loader"><div class="spin"></div></div>`, { tab: 'admin' });
  try { await loadAdmin(true); } catch (e) { toast(e.message); }
  const d = S.adminData || { stats: {}, msgs: [], profs: [] };
  const oKind = S.screen.open || null, oKey = S.screen.key || null;
  let oData = null;
  try {
    if (oKind === 'test' && oKey) oData = await api('/rest/v1/rpc/admin_test_students', { method: 'POST', body: JSON.stringify({ p_test: oKey }) });
    else if (oKind === 'subject' && oKey) oData = await api('/rest/v1/rpc/admin_subject_students', { method: 'POST', body: JSON.stringify({ p_subject: oKey }) });
    else if (oKind === 'student' && oKey) oData = await api('/rest/v1/rpc/admin_student_attempts', { method: 'POST', body: JSON.stringify({ p_user: oKey }) });
  } catch (e) { toast(e.message); }
  const st = d.stats || {};
  const tabs = [['overview', 'نظرة عامة'], ['students', 'الطلبة'], ['subjects', 'المواد'], ['tests', 'الاختبارات'], ['msgs', 'الرسائل'], ['reports', 'البلاغات'], ['add', 'إضافة اختبار']];
  const tabbarHtml = `<div class="tabs">${tabs.map(t => `<button class="${tab === t[0] ? 'on' : ''}" onclick="go('admin',{tab:'${t[0]}'})">${t[1]}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'overview') {
    const g = (v) => v == null ? '—' : num(v);
    body = `<div class="grid2">
      <div class="stat"><div class="v">${g(st.students)}</div><div class="l">طالب مسجل</div></div>
      <div class="stat"><div class="v">${g(st.new_today)}</div><div class="l">سجلوا النهاردة</div></div>
      <div class="stat"><div class="v">${g(st.new_week)}</div><div class="l">سجلوا الأسبوع ده</div></div>
      <div class="stat"><div class="v">${g(st.opened_today)}</div><div class="l">فتحوا التطبيق النهاردة</div></div>
      <div class="stat"><div class="v">${g(st.active_24h)}</div><div class="l">فتحوا آخر ٢٤ ساعة</div></div>
      <div class="stat"><div class="v">${g(st.active_7d)}</div><div class="l">فتحوا آخر ٧ أيام</div></div>
      <div class="stat"><div class="v">${g(st.attempts)}</div><div class="l">محاولة امتحان</div></div>
    </div>
    <div class="card" style="padding:14px;margin-top:12px"><b>متوسط الدرجات العام</b>
      <div class="bignum" style="font-size:22px;margin-top:4px">${st.avg == null ? 'لسه مفيش نتائج' : num(st.avg) + ' من ١٠٠'}</div>
      <div class="muted">محسوب من ${g(st.attempts)} محاولة مسجلة في الداتابيز</div></div>
    <div class="card" style="padding:14px;margin-top:12px"><b>المحتوى</b>
      <div class="muted" style="margin-top:4px">${g(st.tests)} اختبار · ${g(st.questions)} سؤال · ${g(st.exams)} امتحان في الجدول · ${g(st.messages)} رسالة</div></div>
    <button class="btn ghost" style="margin-top:12px" onclick="refreshAdmin()">حدّث الأرقام</button>
    <div class="card" style="padding:14px;margin-top:12px"><b>إشعار جديد</b>
      <div class="field" style="margin-top:8px"><input id="nt" placeholder="عنوان الإشعار"></div>
      <div class="field"><input id="nb" placeholder="نص الإشعار (اختياري)"></div>
      <button class="btn" onclick="addNotice()">أرسل للكل</button></div>`;
  } else if (tab === 'students') {
    const sort = S.screen.sort || 'new';
    const list = (st.students_list || []).slice();
    const cmps = {
      new: (a, b) => new Date(b.created_at) - new Date(a.created_at),
      open: (a, b) => new Date(b.last_open || b.last_seen || 0) - new Date(a.last_open || a.last_seen || 0),
      attempts: (a, b) => (b.attempts || 0) - (a.attempts || 0),
      avg: (a, b) => (b.avg || 0) - (a.avg || 0)
    };
    list.sort(cmps[sort] || cmps.new);
    const sorts = [['new', 'الأحدث تسجيلًا'], ['open', 'آخر فتح'], ['attempts', 'أكتر محاولات'], ['avg', 'أعلى متوسط']];
    const sbar = `<div class="tabs" style="margin-bottom:10px">${sorts.map(s => `<button class="${sort === s[0] ? 'on' : ''}" onclick="go('admin',{tab:'students',sort:'${s[0]}'})">${s[1]}</button>`).join('')}</div>`;
    const rows = list.map(p => `<div class="row" style="cursor:pointer" onclick="go('admin',{tab:'students',open:'student',key:'${esc(p.username)}'})"><div class="sp"><b>${esc(p.username)}</b>
        <div class="muted">آخر فتح ${dtt(p.last_open || p.last_seen)}</div>
        <div class="muted">مسجل ${dtt(p.created_at)} · ${num(p.subjects_opened || 0)} مادة · متوسط ${p.avg == null ? '—' : num(p.avg)}</div></div>
        <div class="bignum">${num(p.attempts || 0)}</div></div>`
      + (oKind === 'student' && oKey === p.username ? (function () {
          const at = oData || [];
          if (!at.length) return '<div class="muted" style="margin:6px 2px 12px">محلش أي امتحان لحد الآن.</div>';
          return '<div class="muted" style="margin:8px 2px 6px">الامتحانات اللي حلّها (الأحدث الأول)</div><div class="card" style="overflow:hidden;margin-bottom:14px">'
            + at.map(a => `<div class="row"><div class="sp">${esc(a.title)}<div class="muted">${esc(a.subject)} · ${lvlChip(a.level)} ${dtt(a.created_at)}</div></div>
              <div class="bignum">${num(Math.round(a.score))}</div></div>`).join('') + '</div>';
        })() : '')).join('');
    body = sbar + `<div class="muted" style="margin-bottom:8px">${num(list.length)} طالب — الرقم الكبير = عدد المحاولات</div>
      <div class="card" style="overflow:hidden">${rows || '<div class="row"><div class="muted">مفيش طلبة.</div></div>'}</div>`;
  } else if (tab === 'subjects') {
    const rows = (st.subjects || []).map(s => `<div class="row" style="cursor:pointer" onclick="go('admin',{tab:'subjects',open:'subject',key:'${s.code}'})"><div class="sp"><b>${esc(s.name)}</b>
        <div class="muted">${num(s.opens || 0)} طالب فتحوا المادة · ${num(s.attempts || 0)} محاولة · دوس تشوف مين</div></div>
        <div class="bignum">${s.avg == null ? '—' : num(s.avg)}</div></div>`
      + (oKind === 'subject' && oKey === s.code ? peopleBlock(oData) : '')).join('');
    body = `<div class="muted" style="margin-bottom:8px">الرقم الكبير = متوسط الدرجات</div>
      <div class="card" style="overflow:hidden">${rows || '<div class="row"><div class="muted">مفيش مواد.</div></div>'}</div>`;
  } else if (tab === 'tests') {
    const tests = st.test_stats || [];
    const bySub = {};
    tests.forEach(t => { (bySub[t.subject] = bySub[t.subject] || []).push(t); });
    const subName = c => { const s = (st.subjects || []).find(x => x.code === c); return s ? s.name : c; };
    const blocks = Object.keys(bySub).map(code => {
      const rows = bySub[code].map(t => `<div class="row" style="cursor:pointer" onclick="go('admin',{tab:'tests',open:'test',key:'${t.id}'})"><div class="sp">${esc(t.title)}
          <div class="muted">${lvlChip(t.level)} ${num(t.opens || 0)} فتح · ${num(t.attempts || 0)} محاولة · دوس تشوف مين</div></div>
          <div class="bignum">${t.avg == null ? '—' : num(t.avg)}</div></div>`
        + (oKind === 'test' && oKey === t.id ? peopleBlock(oData) : '')).join('');
      return `<div class="h2">${esc(subName(code))}</div><div class="card" style="overflow:hidden;margin-bottom:14px">${rows}</div>`;
    }).join('');
    body = `<div class="muted" style="margin-bottom:10px">الرقم الكبير = متوسط الدرجات لكل اختبار</div>${blocks || '<div class="card" style="padding:16px"><div class="muted">مفيش اختبارات.</div></div>'}`;
  } else if (tab === 'msgs') {
    const rows = (d.msgs || []).map(m => {
      const pr = (d.profs || []).find(x => x.id === m.user_id);
      return `<div class="card" style="padding:12px 14px;margin-bottom:10px">
        <div class="muted">${esc(pr ? pr.username : '—')} · ${dtt(m.created_at)}</div>
        <div style="margin:6px 0">${esc(m.body)}</div>
        ${m.reply ? `<div class="okmsg" style="margin:0">ردك: ${esc(m.reply)}</div>` : `
        <div class="field" style="margin:6px 0"><input id="rp-${m.id}" placeholder="اكتب الرد"></div>
        <button class="btn ghost" onclick="replyMsg(${m.id})">رد</button>`}
      </div>`;
    }).join('');
    body = rows || '<div class="card" style="padding:16px"><div class="muted">مفيش رسائل.</div></div>';
  } else if (tab === 'reports') {
    let reps = [];
    try { reps = await rest('/reports?select=*&order=created_at.desc&limit=200') || []; } catch (e) { reps = []; }
    S.adminReports = reps;
    const qids = reps.map(r => r.question_id).filter(Boolean);
    let qs = [];
    if (qids.length) { try { qs = await api('/rest/v1/rpc/admin_report_questions', { method: 'POST', body: JSON.stringify({ p_ids: qids }) }) || []; } catch (e) { qs = []; toast('مش قادر أجيب نص السؤال: ' + e.message); } }
    const qById = {}; qs.forEach(q => qById[q.id] = q);
    const KINDS = { q: 'نص السؤال', answer: 'الإجابة الصح', explain: 'الشرح', page: 'رقم الصفحة' };
    const open = reps.filter(r => r.status === 'open').length;
    const cards = reps.map(r => {
      const q = qById[r.question_id] || {};
      const pr = (d.profs || []).find(x => x.id === r.user_id);
      const LTR = ['أ', 'ب', 'ج', 'د', 'هـ'];
      const opts = (q.options || []).map((o, k) => `<div style="padding:3px 0;${k === q.answer ? 'color:var(--ok);font-weight:700' : ''}">${LTR[k] || k + 1}) ${esc(o)}${k === q.answer ? ' ✔' : ''}</div>`).join('');
      const chosenTxt = r.chosen == null ? '—' : (LTR[r.chosen] || r.chosen) + ') ' + esc((q.options || [])[r.chosen] || '');
      const pill = r.status === 'fixed' ? '<span class="pill" style="background:#1b7f5f22;color:var(--ok);border:1px solid #1b7f5f55">اتصلح</span>'
        : r.status === 'ok' ? '<span class="pill">اتأكد إنه صح</span>'
        : '<span class="pill" style="background:#b8860b22;color:var(--gold);border:1px solid #b8860b55">قيد المراجعة</span>';
      const actions = r.status === 'open' ? `
        <div class="field" style="margin-top:8px"><label>صحح الإجابة الصح</label>
          <div style="display:flex;gap:8px"><select id="rq-${r.id}" style="flex:1">${(q.options || []).map((o, k) => `<option value="${k}" ${k === q.answer ? 'selected' : ''}>${LTR[k] || k + 1}) ${esc(o)}</option>`).join('')}</select>
          <button class="btn ghost" style="width:auto;padding:10px 14px" onclick="repFixAnswer(${r.id},${r.question_id})">صحح</button></div></div>
        <div class="field"><label>عدّل الشرح</label>
          <div style="display:flex;gap:8px"><textarea id="rx-${r.id}" rows="2" style="flex:1">${esc(q.explain || '')}</textarea>
          <button class="btn ghost" style="width:auto;padding:10px 14px" onclick="repFixExplain(${r.id},${r.question_id})">حفظ</button></div></div>
        <div class="field"><label>مفيش مشكلة (سبب اختياري)</label>
          <div style="display:flex;gap:8px"><input id="rn-${r.id}" style="flex:1" placeholder="مثال: السؤال مطابق للكتاب ص ١٧">
          <button class="btn ghost" style="width:auto;padding:10px 14px" onclick="repOk(${r.id})">مفيش مشكلة</button></div></div>`
        : `<div class="muted" style="margin-top:6px">${esc(r.admin_note || '')}</div>`;
      return `<div class="card" style="padding:14px;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="muted">${esc(pr ? pr.username : '—')} · ${dtt(r.created_at)} · ${KINDS[r.kind] || r.kind}</div>${pill}</div>
        <div class="qtext" style="font-size:15px;margin:8px 0">${esc(q.q || '(السؤال مش موجود)')}</div>
        <div class="muted">الاختبار: ${esc(q.test_id || r.test_id || '')} · سؤال ${num(r.ord || 0)}</div>
        <div style="margin:8px 0;font-size:14px">${opts}</div>
        <div class="muted">إجابة الطالب: ${chosenTxt}</div>
        <div class="muted" style="margin-top:4px">الشرح: ${esc(q.explain || '')}</div>
        ${r.note ? `<div class="okmsg" style="margin-top:8px">ملاحظة الطالب: ${esc(r.note)}</div>` : ''}
        ${actions}</div>`;
    }).join('');
    body = `<div class="muted" style="margin-bottom:10px">${num(open)} بلاغ مستني المراجعة من ${num(reps.length)}</div>`
      + (cards || '<div class="card" style="padding:16px"><div class="muted">مفيش بلاغات.</div></div>');
  } else if (tab === 'add') {
    const opts = S.subjects.map(s => `<option value="${s.code}">${esc(s.name)}</option>`).join('');
    body = `<div class="card" style="padding:16px">
      <div class="field"><label>المادة</label><select id="a-sub">${opts}</select></div>
      <div class="field"><label>المستوى</label><select id="a-lvl"><option value="easy">سهل</option><option value="medium">وسط</option><option value="hard">صعب</option></select></div>
      <div class="field"><label>اسم الاختبار</label><input id="a-title" placeholder="مثال: امتحان الفصل الأول"></div>
      <div class="field"><label>الأسئلة (كل سؤال في سطر JSON)</label>
        <textarea id="a-json" rows="8" placeholder='{"q":"نص السؤال","o":["أ","ب","ج","د"],"k":0,"explain":"الشرح","hint":"تلميح","page":"17"}'></textarea></div>
      <button class="btn" onclick="addTest()">أضف الاختبار</button>
      <div class="muted" style="margin-top:10px">k = رقم الإجابة الصحيحة (٠ للأولى). الاختبار يظهر للطلبة على طول.</div>
    </div>`;
  }
  shell('الإدارة', tabbarHtml + body, { tab: 'admin' });
}

async function addNotice() {
  const t = document.getElementById('nt').value.trim(); if (!t) return toast('اكتب عنوان.');
  const b = document.getElementById('nb').value.trim();
  try {
    await rest('/notices', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ title: t, body: b, kind: 'info' }) });
    S.notices.unshift({ id: Date.now(), title: t, body: b, created_at: new Date().toISOString() });
    toast('الإشعار اتنشر');
  } catch (e) { toast(e.message); }
}
async function replyMsg(id) {
  const el = document.getElementById('rp-' + id);
  const v = el.value.trim(); if (!v) return;
  try {
    await rest('/messages?id=eq.' + id, { method: 'PATCH', body: JSON.stringify({ reply: v, replied_at: new Date().toISOString() }) });
    S.adminData = null; renderAdmin();
  } catch (e) { toast(e.message); }
}
async function addTest() {
  const subject = document.getElementById('a-sub').value;
  const level = document.getElementById('a-lvl').value;
  const title = document.getElementById('a-title').value.trim();
  const raw = document.getElementById('a-json').value.trim();
  if (!title || !raw) return toast('اكتب الاسم والأسئلة.');
  let qs;
  try { qs = raw.split('\n').filter(x => x.trim()).map(x => JSON.parse(x)); }
  catch (e) { return toast('صيغة السؤال غلط: ' + e.message); }
  const id = subject + '-x' + Date.now().toString(36);
  try {
    await rest('/tests', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ id, subject, level, title, sort: 99, active: true }) });
    await rest('/questions', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify(qs.map((q, i) => ({ test_id: id, ord: i + 1, q: q.q, options: q.o, answer: q.k, explain: q.explain || null, hint: q.hint || null, page: q.page || null }))) });
    S.tests = []; S.qcache = {}; S.qver = {}; S.adminData = null;
    await loadContent(true);
    toast('الاختبار اتضاف وظهر للطلبة');
    go('admin', { tab: 'add' });
  } catch (e) { toast(e.message); }
}

/* ---------- reports ---------- */
const RKINDS = [['q', 'نص السؤال'], ['answer', 'الإجابة الصح'], ['explain', 'الشرح'], ['page', 'رقم الصفحة']];
function openReport(testId, ord, chosen, qid) {
  if (!qid) return toast('مش عارف السؤال، جرّب تحديث الصفحة.');
  const prev = reportOf(qid);
  if (prev) return toast(prev.status === 'open' ? 'بلاغك على السؤال ده مستني المراجعة.' : 'بلاغك على السؤال ده اتجاوب: ' + (prev.status === 'fixed' ? 'اتصلح' : 'اتأكد إنه صح'));
  closeReport();
  const el = document.createElement('div');
  el.className = 'rpmask'; el.id = 'rpmask';
  el.innerHTML = `<div class="rpcard">
    <div class="h2">فيه غلط في السؤال؟</div>
    <div class="muted" style="margin-bottom:10px">اختار نوع المشكلة، ولو حابب اكتب ملاحظة. هنراجعه ونرد عليك.</div>
    ${RKINDS.map((k, i) => `<label class="rpopt"><input type="radio" name="rkind" value="${k[0]}" ${i === 0 ? 'checked' : ''}> ${k[1]}</label>`).join('')}
    <div class="field" style="margin-top:10px"><textarea id="rpnote" rows="3" placeholder="ملاحظة (اختياري)"></textarea></div>
    <div class="grid2" style="margin-top:6px">
      <button class="btn ghost" onclick="closeReport()">إلغاء</button>
      <button class="btn" id="rpsend" onclick="submitReport('${testId}',${ord},${chosen == null ? 'null' : chosen},${qid})">أرسل البلاغ</button>
    </div></div>`;
  document.body.appendChild(el);
}
function closeReport() { const e = document.getElementById('rpmask'); if (e) e.remove(); }
async function submitReport(testId, ord, chosen, qid) {
  const kind = (document.querySelector('input[name="rkind"]:checked') || {}).value || 'q';
  const note = (document.getElementById('rpnote') || {}).value || '';
  const b = document.getElementById('rpsend'); if (b) { b.disabled = true; b.textContent = 'بيتبعت…'; }
  try {
    await rest('/reports', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ user_id: S.session.user.id, question_id: qid, test_id: testId, ord, kind, note: note.trim() || null, chosen }) });
    S.reports.unshift({ question_id: qid, test_id: testId, ord, kind, note: note.trim() || null, chosen, status: 'open', created_at: new Date().toISOString() });
    closeReport(); toast('تم، هنراجعه.');
    const st = document.getElementById('rstat'); if (st) st.textContent = 'بلاغك: قيد المراجعة';
  } catch (e) {
    closeReport();
    toast(/duplicate|unique/i.test(e.message) ? 'بلاغك على السؤال ده مستني المراجعة.' : e.message);
  }
}
async function finishReport(id, status, msg) {
  const r = (S.adminReports || []).find(x => x.id === id);
  try {
    await rest('/reports?id=eq.' + id, { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ status, admin_note: msg, resolved_at: new Date().toISOString() }) });
    if (r) await rest('/notices', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ title: 'بلاغك اتراجع', body: msg, kind: 'info', user_id: r.user_id }) });
    toast('تم');
    S.adminData = null; renderAdmin();
  } catch (e) { toast(e.message); }
}
async function repFixAnswer(id, qid) {
  const sel = document.getElementById('rq-' + id); const k = parseInt(sel.value, 10);
  try {
    await api('/rest/v1/rpc/admin_fix_answer', { method: 'POST', body: JSON.stringify({ p_qid: qid, p_answer: k }) });
    await finishReport(id, 'fixed', 'الإجابة اتصححت');
  } catch (e) { toast(e.message); }
}
async function repFixExplain(id, qid) {
  const v = (document.getElementById('rx-' + id) || {}).value;
  if (!v || !v.trim()) return toast('اكتب الشرح.');
  try {
    await api('/rest/v1/rpc/admin_fix_explain', { method: 'POST', body: JSON.stringify({ p_qid: qid, p_explain: v.trim() }) });
    await finishReport(id, 'fixed', 'الشرح اتعدّل');
  } catch (e) { toast(e.message); }
}
async function repOk(id) {
  const v = (document.getElementById('rn-' + id) || {}).value || '';
  await finishReport(id, 'ok', v.trim() || 'اتأكد إن السؤال صح');
}

let UPD = null;
async function checkUpdate() {
  const nat = nativeBridge();
  if (!nat || typeof nat.appVersionCode !== 'function') return;
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    const mine = nat.appVersionCode() || 0;
    if (j && j.versionCode && j.versionCode > mine) {
      UPD = { code: j.versionCode, name: j.versionName || '', url: j.url || 'jawhar.apk' };
      showUpdateBar();
    }
  } catch (e) {}
}
function showUpdateBar() {
  if (!UPD || document.getElementById('updbar')) return;
  const d = document.createElement('div');
  d.id = 'updbar'; d.className = 'updbar';
  d.innerHTML = `<div class="updtx"><b>فيه نسخة جديدة من التطبيق</b><span>${UPD.name ? 'نسخة ' + esc(UPD.name) : ''}</span></div>
    <button class="btn gold" onclick="doUpdate()">ثبّت التحديث</button>`;
  document.body.appendChild(d);
}
function doUpdate() {
  const nat = nativeBridge();
  if (!nat || !UPD || typeof nat.installUpdate !== 'function') return toast('افتح التطبيق المثبّت عشان تحدّث من جواه.');
  if (typeof nat.canInstallUpdates === 'function' && !nat.canInstallUpdates()) {
    toast('هيظهر لك سؤال يسمح للتطبيق يثبّت تطبيقات — فعّله وارجع اضغط «ثبّت التحديث» تاني.');
    if (typeof nat.openInstallPermission === 'function') nat.openInstallPermission();
    return;
  }
  toast('بننزّل التحديث… ثانية واحدة.');
  nat.installUpdate(UPD.url);
}
async function downloadApk() {
  let url = 'jawhar.apk';
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (r.ok) { const j = await r.json(); if (j && j.url) url = j.url; }
  } catch (e) {}
  const name = url.split('/').pop() || 'jawhar.apk';
  const a = document.createElement('a');
  a.href = url; a.download = name; a.rel = 'noopener';
  document.body.appendChild(a); a.click();
  setTimeout(() => a.remove(), 0);
  toast('بيتحمّل… لو مافتحش، جرّب من المتصفح.');
}

/* ---------- boot ---------- */
(async function boot() {
  const saved = store.get('jw_session', null);
  if (saved) {
    S.session = saved;
    try {
      await loadProfile();
      await loadContent(true); await loadNotices(); await loadReports(); await loadAttempts(); await loadReports();
      S.screen = { name: 'home' };
    } catch (e) { S.session = null; store.del('jw_session'); }
  }
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
