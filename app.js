import * as pdfjs from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
import { askView } from './ask.js';
const URL_ = 'https://cmjhladtssulhxugsxjb.supabase.co';
const KEY = 'sb_publishable_gsu_92rjBfTo7y4VU3MEMw_ry279rFu';
const sb = supabase.createClient(URL_, KEY, {auth:{persistSession:true,autoRefreshToken:true}});
const SUBJECTS = [
  {k:'tanfidh',t:'التنفيذ الجبري'},
  {k:'contracts',t:'العقود الإدارية'},
  {k:'mirath',t:'المواريث والوصية'},
  {k:'commercial',t:'القانون التجاري والبحري والجوي'},
  {k:'muqaran',t:'القضاء والشهادة في الفقه الإسلامي المقارن'}
];
function askc(msg){return new Promise(res=>{const o=document.createElement('div');o.className='dlg';o.innerHTML='<div class="dbox" role="dialog"><p></p><div class="dbtn"><button class="btn p" data-y>موافق</button><button class="btn" data-n>إلغاء</button></div></div>';o.querySelector('p').textContent=msg;const f=v=>{o.remove();res(v)};o.querySelector('[data-y]').onclick=()=>f(true);o.querySelector('[data-n]').onclick=()=>f(false);o.onclick=e=>{if(e.target===o)f(false)};document.body.appendChild(o)})}
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me=null, files=[];
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2800)}
/* ---------- زرار رجوع التليفون ---------- */
const _bs=[]; let _navBack=false;
function pushBack(fn,force){
  if(_navBack&&!force) return false;
  try{ history.pushState({jw:_bs.length+1},''); }catch(e){ return false }
  _bs.push(fn); return true;
}
function replaceBack(fn){ if(_bs.length) _bs[_bs.length-1]=fn; else pushBack(fn); }
function backOnce(){ if(!_bs.length) return false; try{ history.back(); return true }catch(e){ const fn=_bs.pop(); if(fn){ _navBack=true; try{ fn() } finally{ _navBack=false } } return false } }
window.addEventListener('popstate',()=>{ const fn=_bs.pop(); if(!fn) return; _navBack=true; try{ fn() } finally{ _navBack=false } });

const fmt = d => d ? new Date(d).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'}) : '—';

const RECORD_NOTICE = 'يُسجَّل في التطبيق: الاسم واسم المستخدم، وتاريخ التسجيل وآخر فتح، وقراءة الملفات وتنزيلها، لغرض الإحصاء فقط. لا تُحفظ كلمة المرور إلا مشفّرة.';
const FILES_NOTICE = 'هذه الملفات لا تغني عن الكتاب الجامعي المقرر، وإنما هي مراجعة وتدريب أعدّها زميلٌ لكم لتيسير المذاكرة، وهي مجانية بالكامل، لوجه الله تعالى.';

function head(title, right=''){ return `<div class="top"><h1>${esc(title)}</h1>${right}</div>`; }

/* ---------- auth ---------- */
function authView(mode='in'){
  app.innerHTML = `<div class="wrap"><div class="logo"><div class="g">جوهر</div><div class="s">مراجعات وتدريبات لطلبة الشريعة والقانون</div></div>
  <div class="notice">${FILES_NOTICE}</div>
  <div class="tabs"><button id="tin" class="${mode==='in'?'on':''}">تسجيل الدخول</button><button id="tup" class="${mode==='up'?'on':''}">حساب جديد</button></div>
  <div class="card">
   ${mode==='up'?`<label>الاسم</label><input id="nm" type="text" autocomplete="name" maxlength="60">`:''}
   <label>اسم المستخدم (حروف إنجليزية وأرقام)</label><input id="un" class="ltr" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" lang="en" dir="ltr" maxlength="30"><div class="err" id="eu"></div>
   <label>كلمة المرور (٦ أحرف على الأقل)</label><input id="pw" class="ltr" type="password" autocomplete="${mode==='up'?'new-password':'current-password'}">
   <div class="err" id="er"></div>
   <button class="btn p" id="go" style="width:100%;margin-top:6px">${mode==='up'?'إنشاء الحساب':'دخول'}</button>
  </div>
  ${mode==='in'?'<div class="notice small">نسيت كلمة المرور؟ لا يوجد استرجاع تلقائي (التسجيل بدون بريد إلكتروني). تواصل مع بهي الدين لإعادة ضبطها، أو أنشئ حسابًا جديدًا باسم مستخدم آخر.</div>':''}
  <div class="notice small">${RECORD_NOTICE}</div>
  <div class="credit">فكرة وإشراف: بهي الدين | Bahy El Din</div></div>`;
  $('#tin').onclick=()=>authView('in'); $('#tup').onclick=()=>authView('up');
  const go=async()=>{
    const raw=$('#un').value, er=$('#er'), eu=$('#eu');
    const un=raw.replace(/[\u0660-\u0669]/g,c=>c.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,c=>c.charCodeAt(0)-0x6F0).replace(/@.*$/,'').replace(/[\s\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').toLowerCase(), pw=$('#pw').value;
    er.textContent=''; eu.textContent='';
    if(/[\u0600-\u06FF]/.test(un)){eu.textContent='غيّر لوحة المفاتيح للإنجليزية: اسم المستخدم حروف إنجليزية وأرقام فقط';$('#un').focus();return}
    if(!/^[a-z0-9_]{3,20}$/.test(un)){eu.textContent='اسم المستخدم: ٣ إلى ٢٠ حرفًا إنجليزيًا أو رقمًا أو _ (بدون مسافات أو رموز)';$('#un').focus();return}
    if(pw.length<6){er.textContent='كلمة المرور قصيرة';return}
    const email=un+'@jawhar.app'; $('#go').disabled=true;
    let r;
    if(!navigator.onLine){er.textContent='لا يوجد اتصال بالإنترنت، حاول مرة أخرى';$('#go').disabled=false;return}
    try{
    if(mode==='up'){
      const nm=$('#nm').value.trim(); if(nm.length<2){er.textContent='اكتب اسمك';$('#go').disabled=false;return}
      r=await sb.auth.signUp({email,password:pw,options:{data:{name:nm}}});
      if(r.error&&/registered|exists/i.test(r.error.message)) r.error.message='اسم المستخدم مستخدم، اختر غيره';
    } else {
      r=await sb.auth.signInWithPassword({email,password:pw});
      if(r.error) r.error.message=/invalid|credentials/i.test(r.error.message)?'اسم المستخدم أو كلمة المرور غير صحيحة':'تعذر الدخول الآن، حاول بعد قليل';
    }
    }catch(e){ r={error:{message:'تعذر الاتصال بالخادم، حاول مرة أخرى'}} }
    if(mode==='up'&&r.error&&!/مستخدم/.test(r.error.message)) r.error.message=/password/i.test(r.error.message)?'كلمة المرور ضعيفة، اختر غيرها':/rate|too many|limit/i.test(r.error.message)?'محاولات كثيرة، انتظر قليلًا ثم حاول':'تعذر إنشاء الحساب، حاول مرة أخرى';
    if(mode==='up'&&!r.error&&!(r.data&&r.data.session)){ r.error={message:'تم إنشاء الحساب، سجّل الدخول الآن'} }
    $('#go').disabled=false;
    if(r.error){er.textContent=r.error.message;return}
    boot();
  };
  $('#go').onclick=go; app.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')go()}));
}

/* ---------- data ---------- */
async function loadFiles(){
  let data=null,error=null;
  try{ const r=await sb.from('files').select('*').order('sort'); data=r.data; error=r.error }catch(e){error=e}
  if(!error && data){ files=data; try{localStorage.setItem('jw_files',JSON.stringify(data))}catch(e){} }
  else { try{files=JSON.parse(localStorage.getItem('jw_files')||'[]')}catch(e){files=[]} toast('لا يوجد اتصال، تظهر الملفات المحفوظة') }
}
/* ---------- offline store (per user, inside the app) ---------- */
let _db=null;
function dbo(){ return _db||(_db=new Promise((res,rej)=>{const q=indexedDB.open('jawhar-dl',1);q.onupgradeneeded=()=>q.result.createObjectStore('dl',{keyPath:'key'});q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})) }
async function dbTx(mode,fn){ const d=await dbo(); return new Promise((res,rej)=>{const t=d.transaction('dl',mode);const st=t.objectStore('dl');const r=fn(st);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)}) }
const dkey=fid=>me.id+':'+fid;
const dlGet=fid=>dbTx('readonly',st=>st.get(dkey(fid)));
const dlPut=rec=>dbTx('readwrite',st=>st.put(rec));
const dlDel=fid=>dbTx('readwrite',st=>st.delete(dkey(fid)));
async function dlList(){ const all=await dbTx('readonly',st=>st.getAll()); return (all||[]).filter(x=>x.uid===me.id).sort((a,b)=>b.ts-a.ts) }
async function dlIds(){ try{return new Set((await dlList()).map(x=>x.fid))}catch(e){return new Set()} }
const fmtSize=n=>n>1048576?(n/1048576).toFixed(1)+' م.ب':Math.max(1,Math.round(n/1024))+' ك.ب';
async function logEvent(file_id,kind){ try{await sb.from('file_events').insert({file_id,kind})}catch(e){} }

/* ---------- home ---------- */
async function apkUpd(){
  try{
    const wv=/; wv\)|\bwv\b/.test(navigator.userAgent)||!!window.AndroidApp; if(!wv) return;
    let cur=0; try{ if(window.AndroidApp&&typeof AndroidApp.version==='function') cur=+AndroidApp.version()||0 }catch(e){}
    const r=await fetch('app-update.json?ts='+Date.now()); if(!r.ok) return;
    const m=await r.json(); const v=+m.apk_version||0;
    if(!m.url||!(v>cur)||lsget('apkhide',0)>=v) return;
    const b=document.createElement('div'); b.id='updb';
    b.innerHTML='<b>يتوفر إصدار جديد من التطبيق</b><p>اضغط «تحميل التحديث» وسيُفتح الرابط في متصفح الهاتف. ثبّت الملف فوق الحالي مباشرة وستبقى بياناتك كما هي.</p><div class="dbtn"><button class="btn p" id="updl">تحميل التحديث</button><button class="btn" id="updh">لاحقًا</button></div><small id="updu" dir="ltr"></small>';
    document.body.appendChild(b);
    $('#updh').onclick=()=>{lsset('apkhide',v);b.remove()};
    $('#updl').onclick=()=>{const u=$('#updu');u.textContent=m.url;u.style.display='block';toast('إن لم يفتح المتصفح، انسخ الرابط الظاهر');window.location.href=m.url};
  }catch(e){}
}
const TG_LINK=(typeof window!=='undefined'&&window.JW_LINKS&&window.JW_LINKS.telegram)||'';
function tgCard(){ if(!TG_LINK) return '';
  return `<div class="card" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#e8f6fd;border:1px solid #b6e3f5"><div style="font-weight:700">عندك سؤال أو مشكلة؟<small style="display:block;font-weight:400;color:#41606b">كلّمنا على تليجرام وهنرد عليك بسرعة</small></div><a href="${esc(TG_LINK)}" target="_blank" rel="noopener" style="background:#229ED9;color:#fff;text-decoration:none;padding:12px 18px;border-radius:12px;font-weight:700;display:inline-block">كلّمنا على تليجرام</a></div>` }
function homeView(){
  const topBtns = '<button id="bell" aria-label="الإشعارات">🔔<span class="bdg" id="bdg"></span></button>'+(me.is_admin?'<button id="adm">الإدارة</button>':'')+'<button id="out">خروج</button>';
  app.innerHTML = head('جوهر', topBtns)+`<div class="wrap">
   ${(()=>{const l=lsget(lastKey(),null); if(!l||!files.find(x=>x.id===l.fid))return ''; const p=lsget(posKey(l.fid),1); return `<button class="subj cont" id="cont"><span class="t">متابعة القراءة<small>${esc(l.sname)} - ${esc(l.title)}${p>1?' (صفحة '+p+')':''}</small></span></button>`})()}
   <button class="subj ask" id="askb"><span class="t">اسأل جوهر<small>اكتب أي سؤال وهجيب لك الجواب من كتب المواد، مع اسم الملف ورقم الصفحة</small></span></button>
   ${tgCard()}
   <input type="search" id="srch" class="srch" placeholder="ابحث عن ملف أو مادة…">
   <div id="sres"></div>
   <button class="subj" id="dlb"><span class="t">التنزيلات</span><span class="c" id="dlc">…</span></button>
   <h2>المواد</h2>
   ${SUBJECTS.map(s=>{const n=files.filter(f=>f.subject===s.k).length;
     return n?`<button class="subj" data-k="${s.k}"><span class="t">${esc(s.t)}</span><span class="c">${n} ملفات</span></button>`
             :`<div class="subj soon"><span class="t">${esc(s.t)}</span><span class="c">قريبًا</span></div>`}).join('')}
   <div class="card rate" id="rate"><div class="rt">قيّم جوهر</div><div class="stars" id="stars"><button data-s="1" aria-label="1 نجوم">★</button><button data-s="2" aria-label="2 نجوم">★</button><button data-s="3" aria-label="3 نجوم">★</button><button data-s="4" aria-label="4 نجوم">★</button><button data-s="5" aria-label="5 نجوم">★</button></div><textarea id="rc" rows="2" maxlength="1000" placeholder="رأيك أو تعليقك (اختياري)"></textarea><button class="btn p" id="rsave" style="width:100%;margin-top:8px">حفظ التقييم</button><div class="mh" id="rmsg"></div></div>
   <div class="card" id="pubr"></div>
   <button class="subj" id="resb"><span class="t">نتائجي في الامتحانات<small>كل محاولاتك ودرجاتها</small></span></button>
   <button class="subj" id="msgb"><span class="t">رسائلي وشكاواي<small>أرسل شكوى أو مشكلة أو اقتراح وشاهد رد الإدارة</small></span><span class="c" id="msgc"></span></button>
   <div class="notice">${FILES_NOTICE}</div>
   <div class="credit">فكرة وإشراف: بهي الدين | Bahy El Din</div></div>`;
  app.querySelectorAll('.subj[data-k]').forEach(b=>b.onclick=()=>subjectView(b.dataset.k));
  $('#out').onclick=async()=>{try{await sb.auth.signOut()}catch(e){} localStorage.removeItem('jw_me');me=null;authView()};
  $('#askb').onclick=()=>askHome();
  $('#dlb').onclick=downloadsView;
  $('#msgb').onclick=messagesView; $('#resb').onclick=myResultsView;
  pubRatings(); bellBadge(); $('#bell').onclick=bellView;
  (()=>{ let cur=0; const paint=()=>app.querySelectorAll('#stars button').forEach(b=>b.classList.toggle('on',+b.dataset.s<=cur));
    app.querySelectorAll('#stars button').forEach(b=>b.onclick=()=>{cur=+b.dataset.s;paint()});
    sb.from('ratings').select('stars,comment').eq('user_id',me.id).maybeSingle().then(r=>{ if(r.data){cur=r.data.stars;paint();$('#rc').value=r.data.comment||'';$('#rmsg').textContent='تقييمك الحالي محفوظ، ويمكنك تعديله'} }).catch(()=>{});
    $('#rsave').onclick=async()=>{ if(!cur){toast('اختر عدد النجوم أولًا');return}
      const r=await sb.from('ratings').upsert({user_id:me.id,stars:cur,comment:$('#rc').value.trim()||null,updated_at:new Date().toISOString()},{onConflict:'user_id'});
      if(r.error){toast('تعذر حفظ التقييم');return} toast('شكرًا لتقييمك'); $('#rmsg').textContent='تم حفظ تقييمك'; pubRatings() }; })();
  (async()=>{ try{ const seen=lsget('jw_seen_'+me.id,0); const {data}=await sb.from('messages').select('replied_at').not('reply','is',null); const n=(data||[]).filter(m=>new Date(m.replied_at).getTime()>seen).length; const e=$('#msgc'); if(e&&n){e.textContent=n+' رد جديد';e.style.color='#a05a00';e.style.fontWeight='700'} }catch(e){} })();
    apkUpd();
  if($('#cont')) $('#cont').onclick=()=>{const l=lsget(lastKey(),null);const f=files.find(x=>x.id===l.fid);const s=SUBJECTS.find(x=>x.k===f.subject)||{t:l.sname};readFile(f,s)};
  $('#srch').oninput=e=>{const q=e.target.value.trim(); const r=$('#sres');
    if(!q){r.innerHTML='';return}
    const hit=files.filter(f=>{const s=(SUBJECTS.find(x=>x.k===f.subject)||{}).t||''; return (s+' '+f.title).includes(q)});
    r.innerHTML=hit.length?hit.map(f=>{const s=SUBJECTS.find(x=>x.k===f.subject)||{t:''};return `<div class="file"><div class="n">${esc(s.t)} - ${esc(f.title)}</div><button class="btn p" data-sr="${f.id}">قراءة</button></div>`}).join(''):'<div class="notice small">لا نتائج</div>';
    r.querySelectorAll('[data-sr]').forEach(b=>b.onclick=()=>{const f=files.find(x=>x.id===b.dataset.sr);readFile(f,SUBJECTS.find(x=>x.k===f.subject)||{t:''})})};
  dlList().then(l=>{const e=$('#dlc'); if(e) e.textContent=l.length?l.length+' ملفات':'لا شيء بعد'}).catch(()=>{});
  if(me.is_admin) $('#adm').onclick=adminView;
}
function subjectView(k){
  const s=SUBJECTS.find(x=>x.k===k), list=files.filter(f=>f.subject===k);
  app.innerHTML = head(s.t)+`<div class="wrap">
   <button class="subj ask" id="asksub"><span class="t">اسأل جوهر في المادة دي<small>اسأل أي سؤال وهجيب لك أقرب الكلام من ملفات ${esc(s.t)}</small></span></button>
   ${list.map(f=>`<div class="file"><div class="n">${esc(f.title)}</div>
     <button class="btn p" data-r="${f.id}">قراءة</button><button class="btn s" data-d="${f.id}">تنزيل</button><div class="dv"><button class="btn" data-sv="${f.id}">حفظ على الجهاز</button><button class="btn" data-ob="${f.id}">فتح في المتصفح</button></div></div>`).join('')||'<div class="notice">لا توجد ملفات في هذه المادة بعد، ستُضاف قريبًا إن شاء الله.</div>'}
   </div>`;
  pushBack(()=>homeView());
  $('#asksub').onclick=()=>askHome(k);
  examCard(k,s); partsSection(k,s);
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>readFile(list.find(f=>f.id===b.dataset.r),s));
  app.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>saveDevice(list.find(f=>f.id===b.dataset.sv),b));
  app.querySelectorAll('[data-ob]').forEach(b=>b.onclick=()=>openBrowser(list.find(f=>f.id===b.dataset.ob),b));
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>downloadFile(list.find(f=>f.id===b.dataset.d),s,b));
  dlIds().then(ids=>app.querySelectorAll('[data-d]').forEach(b=>{ if(ids.has(b.dataset.d)){b.textContent='✓ محمّل';b.disabled=true} }));
}

/* ---------- exams (multiple choice, graded on the server) ---------- */
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const exName=sub=>{const pm=String(sub).match(/^(.*)p(\d+)$/); if(pm){const bb=(SUBJECTS.find(x=>x.k===pm[1])||{}).t||pm[1];return bb+' - الجزء '+AR(+pm[2])} const b=sub.replace(/[234]$/,''),t=(SUBJECTS.find(x=>x.k===b)||{}).t||b;return t+(sub.endsWith('2')?' - الامتحان الثاني':sub.endsWith('3')?' - امتحان سريع':sub.endsWith('4')?' - الامتحان الشامل':' - الامتحان الأول')};
async function examCard(k,s){
  const w=app.querySelector('.wrap'); if(!w) return;
  let exs=[],lasts={};
  try{
    const r=await sb.from('exams').select('subject,title,questions').in('subject',[k,k+'2',k+'3',k+'4']); exs=(r.data||[]).sort((a,b)=>a.subject<b.subject?-1:1);
    if(exs.length){ const q=await sb.from('exam_results').select('subject,score,correct,total,created_at').in('subject',[k,k+'2',k+'3',k+'4']).eq('user_id',me.id).order('created_at',{ascending:false}); (q.data||[]).forEach(x=>{ if(!lasts[x.subject]) lasts[x.subject]=x }) }
  }catch(e){}
  if(!exs.length||!app.querySelector('.wrap')) return;
  const frag=document.createDocumentFragment();
  exs.forEach((ex,ix)=>{
    const last=lasts[ex.subject]||null, n=(ex.questions||[]).length, lbl=ex.subject.endsWith('2')?'الامتحان الثاني':ex.subject.endsWith('3')?'امتحان سريع':ex.subject.endsWith('4')?'امتحان شامل':'الامتحان الأول';
    const d=document.createElement('div'); d.className='file exam';
    d.innerHTML=`<div class="n">📝 ${esc(ex.title||'امتحان الكتاب')}<small style="display:block;font-weight:400;color:#667">${lbl} · ${AR(n)} سؤالًا اختيار من متعدد · الدرجة من ١٠٠${last?' · آخر درجة: '+AR(last.score)+' / ١٠٠':''}</small></div><button class="btn p">${last?'إعادة الامتحان':'ابدأ الامتحان'}</button>`;
    d.querySelector('button').onclick=()=>examView(ex.subject,s,ex); frag.appendChild(d);
  });
  w.insertBefore(frag,w.firstChild);
}
/* ---------- book-part exams (10 questions per 50-page part) ---------- */
const partNo=sub=>{const m=String(sub).match(/p(\d+)$/); return m?+m[1]:0};
async function partsSection(k,s){
  const w=app.querySelector('.wrap'); if(!w) return;
  let exs=[],lasts={};
  try{
    const r=await sb.from('exams').select('subject,title,questions').like('subject',k+'p%');
    exs=(r.data||[]).sort((a,b)=>partNo(a.subject)-partNo(b.subject));
    if(exs.length){ const q=await sb.from('exam_results').select('subject,score,correct,total,created_at').like('subject',k+'p%').eq('user_id',me.id).order('created_at',{ascending:false}); (q.data||[]).forEach(x=>{ if(!lasts[x.subject]) lasts[x.subject]=x }) }
  }catch(e){}
  if(!exs.length||!app.querySelector('.wrap')) return;
  const box=document.createElement('div');
  box.innerHTML='<h2 style="margin:20px 4px 8px">امتحانات أجزاء الكتاب</h2><div class="notice small">ذاكر جزءًا من الكتاب ثم امتحن عليه وحده: ١٠ أسئلة من صفحات الجزء، بنفس نظام التصحيح والشرح والتلميحات.</div>';
  exs.forEach(ex=>{
    const last=lasts[ex.subject]||null, n=(ex.questions||[]).length;
    const d=document.createElement('div'); d.className='file exam';
    d.innerHTML=`<div class="n">📖 ${esc(ex.title||'امتحان جزء من الكتاب')}<small style="display:block;font-weight:400;color:#667">امتحان جزء من الكتاب · ${AR(n)} أسئلة · الدرجة من ١٠٠${last?' · آخر درجة: '+AR(last.score)+' / ١٠٠':''}</small></div><button class="btn p">${last?'إعادة':'ابدأ'}</button>`;
    d.querySelector('button').onclick=()=>examView(ex.subject,s,ex,k);
    box.appendChild(d);
  });
  w.appendChild(box);
}
async function examView(k,s,ex,backTo){
  const Q=ex.questions||[], ans=new Array(Q.length).fill(null), hints={};
  let att=null, left=3;
  try{ const r=await sb.rpc('start_exam',{p_subject:k}); if(r.error||!r.data) throw r.error||1; att=r.data.attempt; left=r.data.hints_left }catch(e){ toast('تعذر بدء الامتحان، تأكد من الاتصال'); return }
  app.innerHTML=head(ex.title||'امتحان')+`<div class="wrap">
   <div class="notice small">اختر إجابة واحدة لكل سؤال. لديك ٣ تلميحات فقط في هذه المحاولة (زر «مساعدة» تحت السؤال). بمجرد اختيارك للإجابة تظهر لك صحيحة أم خاطئة، وتُقفل ولا يمكن تغييرها. درجتك من ١٠٠ تظهر بعد التسليم. يمكنك إعادة الامتحان لاحقًا.</div>
   <div class="exprog" id="xp"></div>
   ${Q.map((q,i)=>`<div class="card xq" id="xq${i}"><div class="xt"><b>${AR(i+1)}.</b> ${esc(q.q)}</div>${(q.o||[]).map((o,j)=>`<label class="xo"><input type="radio" name="q${i}" value="${j}"><span>${esc(o)}</span></label>`).join('')}<button class="btn s xh" data-h="${i}">💡 مساعدة</button><div class="xhint" id="xh${i}"></div></div>`).join('')}
   <div class="err" id="xe"></div>
   <button class="btn p" id="xs" style="width:100%;margin-bottom:24px">إنهاء وتسليم</button></div>`;
  const prog=()=>{const c=ans.filter(a=>a!==null).length; $('#xp').textContent='أجبت عن '+AR(c)+' من '+AR(Q.length)+' · التلميحات المتبقية: '+AR(left)};
  prog();
  const exBack=async()=>{ if(ans.some(a=>a!==null)&&!await askc('الخروج يلغي إجاباتك. متأكد؟')){ pushBack(exBack,true); return } subjectView(backTo||k.replace(/[234]$/,'')) };
  pushBack(exBack);
  app.querySelectorAll('input[type=radio]').forEach(r=>r.onchange=async()=>{
    const i=+r.name.slice(1), j=+r.value, card=$('#xq'+i), ins=[...card.querySelectorAll('input')];
    if(ans[i]!==null) return;
    ins.forEach(x=>x.disabled=true);
    let d; try{ const q=await sb.rpc('check_answer',{p_attempt:att,p_i:i,p_a:j}); d=q.error?null:q.data }catch(e){ d=null }
    if(!d){ ins.forEach(x=>{x.disabled=false;x.checked=false}); toast('تعذر التحقق من الإجابة، حاول مرة أخرى'); return }
    ans[i]=d.a; const lb=[...card.querySelectorAll('.xo')];
    ins.forEach((x,t)=>{x.checked=(t===d.a)});
    lb.forEach((l,t)=>{ if(t===d.k) l.classList.add(d.ok?'xok':'xk'); else if(t===d.a) l.classList.add('xno') });
    const fb=document.createElement('div'); fb.className='xfb '+(d.ok?'g':'r'); fb.textContent=d.ok?'✓ إجابة صحيحة':'✗ إجابة خاطئة، الصحيح هو الخيار المعلَّم بالأخضر';
    if(d.n){ const n=document.createElement('div'); n.className='xn'; n.textContent=d.n; fb.appendChild(n) }
    card.querySelector('.xhint').after(fb); if(d.ok) confetti(card); prog();
  });
  app.querySelectorAll('[data-h]').forEach(b=>b.onclick=async()=>{
    const i=+b.dataset.h, box=$('#xh'+i);
    if(hints[i]!==undefined){ box.textContent=hints[i]; return }
    if(left<=0){ toast('انتهت التلميحات المسموحة في هذه المحاولة'); return }
    if(!await askc('سيُحسب هذا تلميحًا من '+AR(left)+' متبقية. عرض التلميح؟'))return;
    b.disabled=true;
    let r; try{ r=await sb.rpc('get_hint',{p_attempt:att,p_i:i}) }catch(e){ r={error:e} }
    b.disabled=false;
    if(r.error||!r.data){ toast('تعذر عرض التلميح'); return }
    left=r.data.left; hints[i]=r.data.hint?('💡 '+r.data.hint):'لا يوجد تلميح لهذا السؤال'; box.textContent=hints[i]; prog();
  });
  $('#xs').onclick=async()=>{
    const un=ans.filter(a=>a===null).length;
    if(un&&!await askc('لم تُجب عن '+AR(un)+' سؤال. تسليم الامتحان الآن؟'))return;
    $('#xs').disabled=true; $('#xe').textContent='';
    let r; try{ r=await sb.rpc('submit_exam',{p_attempt:att,p_answers:ans}) }catch(e){ r={error:e} }
    if(r.error||!r.data){ $('#xe').textContent='تعذر التسليم، تأكد من الاتصال وحاول مرة أخرى'; $('#xs').disabled=false; return }
    examResult(k,s,ex,r.data,backTo);
  };
}
function confetti(card){ if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c=document.createElement('div'); c.className='cf'; const cols=['#0f7b4f','#e0a800','#d9534f','#2a7de1','#8e44ad','#16a085']; for(let t=0;t<18;t++){ const p=document.createElement('i'); p.style.setProperty('--x',(Math.random()*260-130)+'px'); p.style.setProperty('--y',(-40-Math.random()*80)+'px'); p.style.setProperty('--r',(Math.random()*720-360)+'deg'); p.style.background=cols[t%cols.length]; p.style.animationDelay=(Math.random()*.15)+'s'; c.appendChild(p) } card.appendChild(c); setTimeout(()=>c.remove(),1500) }
function cheer(sc){ return sc>=90?'ما شاء الله، أداءٌ متميّز! أنت على أتمّ الاستعداد، فواصل بثباتك وتفوّقك.':sc>=75?'أحسنت! مستوى جيد جدًا، وبمراجعة يسيرة للأخطاء ستبلغ الإتقان بإذن الله.':sc>=60?'نتيجة طيبة وأساس متين. راجع مواضع الخطأ وأعد المحاولة، وستجد التقدم واضحًا.':sc>=50?'بداية مشجّعة، وأنت على الطريق الصحيح. مزيد من المراجعة وستتحسن نتيجتك بإذن الله.':'لا تحزن، فهذه محاولة للتعلّم لا حكم نهائي. راجع الكتاب بهدوء وأعد الامتحان، فالمثابرة تصنع الفارق.' }
function examResult(k,s,ex,res,backTo){
  const Q=ex.questions||[], wrong=(res.review||[]).filter(x=>x.a!==x.k);
  const col=res.score>=85?'#0f7b4f':res.score>=60?'#a77b12':'#a31616';
  app.innerHTML=head('نتيجة الامتحان')+`<div class="wrap">
   <div class="card xres"><div class="xs" style="color:${col}">${AR(res.score)} <small>/ ١٠٠</small></div><div>${AR(res.correct)} إجابة صحيحة من ${AR(res.total)}</div><div class="xcheer">${cheer(res.score)}</div></div>
   <div class="row2"><button class="btn p" id="xr">إعادة الامتحان</button></div>
   <h2>${wrong.length?'الأسئلة التي أخطأت فيها أو تركتها':'ممتاز، كل الإجابات صحيحة'}</h2>
   ${wrong.map(x=>{const q=Q[x.i]||{o:[]};return `<div class="card xq"><div class="xt"><b>${AR(x.i+1)}.</b> ${esc(q.q)}</div>
     <div class="xw">${x.a===null?'لم تُجب':'إجابتك: '+esc(q.o[x.a])}</div><div class="xc">الصحيح: ${esc(q.o[x.k])}</div>${x.n?`<div class="xn">${esc(x.n)}</div>`:''}</div>`}).join('')}
   </div>`;
  replaceBack(()=>subjectView(backTo||k.replace(/[234]$/,''))); $('#xr').onclick=()=>examView(k,s,ex,backTo);
}
async function myResultsView(){
  app.innerHTML=head('نتائجي')+'<div class="wrap"><div class="vload" style="color:#666">…</div></div>';
  pushBack(()=>homeView());
  let d=[],err=null; try{ const r=await sb.from('exam_results').select('subject,score,correct,total,hints_used,created_at').eq('user_id',me.id).order('created_at',{ascending:false}); d=r.data||[]; err=r.error }catch(e){err=e}
  if(err){ $('.wrap').innerHTML='<div class="notice">تعذر التحميل، حاول لاحقًا</div>'; return }
  const grade=sc=>sc>=85?['ممتاز','#0f7b4f','لا تحتاج سوى مراجعة خفيفة قبل الامتحان']:sc>=75?['جيد جداً','#0f7b4f','تحتاج مراجعة خفيفة لمواضع الخطأ']:sc>=65?['جيد','#a77b12','تحتاج مراجعة متوسطة لبعض الأجزاء']:sc>=50?['مقبول','#a77b12','تحتاج مذاكرة جادة ومراجعة شاملة للمادة']:sc>=30?['ضعيف','#a31616','تحتاج إعادة مذاكرة المادة كاملة']:['ضعيف جداً','#a31616','ابدأ مذاكرة المادة من البداية'];
  const by={}; d.filter(r=>!/p\d+$/.test(r.subject)).forEach(r=>{const b=r.subject.replace(/[234]$/,'');const o=by[b]=by[b]||{n:0,t:0,best:0};o.n++;o.t+=r.score;o.best=Math.max(o.best,r.score)});
  const assess=SUBJECTS.filter(s=>by[s.k]).map(s=>{const o=by[s.k],g=grade(o.best);return `<div class="file"><div class="n">${esc(s.t)}<small style="display:block;font-weight:400;color:#667">${AR(o.n)} ${o.n===1?'محاولة':'محاولات'} · متوسط ${AR(Math.round(o.t/o.n))} / ١٠٠ · التقييم على أساس أفضل درجة</small><small style="display:block;font-weight:400;color:#667">${g[2]}</small></div><b style="color:${g[1]}">${g[0]}<small style="display:block;font-weight:400">${AR(o.best)} / ١٠٠</small></b></div>`}).join('');
  $('.wrap').innerHTML=(assess?'<h2>تقييم مستواك في المواد</h2>'+assess+'<h2>كل المحاولات</h2>':'')+(d.length?d.map(r=>`<div class="file"><div class="n">${esc(exName(r.subject))}<small style="display:block;font-weight:400;color:#667">${fmt(r.created_at)}</small></div><b>${AR(r.score)} / ١٠٠</b><span style="color:#667">${AR(r.correct)}/${AR(r.total)} · تلميحات: ${AR(r.hints_used||0)}</span></div>`).join(''):'<div class="notice">لم تُجرِ أي امتحان بعد. ستجد الامتحان داخل كل مادة.</div>');
}
async function pubRatings(){
  const box=$('#pubr'); if(!box) return;
  let d=null; try{ const r=await sb.rpc('rating_summary'); d=r.data }catch(e){}
  if(!d||!$('#pubr')){ if(box) box.style.display='none'; return }
  if(!d.count){ box.innerHTML='<div class="rt">تقييمات جوهر</div><div class="notice small" style="margin:0">لا توجد تقييمات بعد، كن أول من يقيّم</div>'; return }
  const st=n=>'★'.repeat(n)+'☆'.repeat(5-n);
  box.innerHTML=`<div class="rt">تقييمات جوهر</div><div class="pr"><div class="pa"><div class="pn">${AR(d.avg)}</div><div class="ps">${st(Math.round(d.avg))}</div><div class="pc">${AR(d.count)} تقييم</div></div>
   <div class="pb">${[5,4,3,2,1].map(i=>{const c=d.dist[i]||0;return `<div class="pbr"><span>${AR(i)}</span><div class="bar"><i style="width:${Math.round(c*100/d.count)}%"></i></div></div>`}).join('')}</div></div>
   <div class="plist">${(d.list||[]).map(r=>`<div class="pit"><div class="pih"><span class="pst">${st(r.stars)}</span><span class="pw" dir="ltr">${esc(r.who)}</span><span class="pd">${fmt(r.updated_at)}</span></div>${r.comment?`<div class="pcm">${esc(r.comment)}</div>`:''}<div class="pv" data-rid="${r.rid}"><button class="vb${r.mine===1?' on':''}" data-v="1"${r.own?' disabled':''}>👍 أعجبني <b>${AR(r.likes)}</b></button><button class="vb${r.mine===-1?' on':''}" data-v="-1"${r.own?' disabled':''}>👎 لم يعجبني <b>${AR(r.dislikes)}</b></button></div></div>`).join('')}</div>`;
  box.querySelectorAll('.pv .vb').forEach(b=>b.onclick=async()=>{
    const pv=b.closest('.pv'), v=+b.dataset.v, was=b.classList.contains('on'); b.disabled=true;
    let r; try{ r=await sb.rpc('vote_rating',{p_rid:pv.dataset.rid,p_vote:was?0:v}) }catch(e){ r={error:e} }
    if(r.error||!r.data){ toast('تعذر تسجيل صوتك'); b.disabled=false; return }
    const [a,c]=pv.querySelectorAll('.vb'); a.querySelector('b').textContent=AR(r.data.likes); c.querySelector('b').textContent=AR(r.data.dislikes);
    a.classList.toggle('on',r.data.mine===1); c.classList.toggle('on',r.data.mine===-1); a.disabled=c.disabled=false;
  });
}

/* ---------- notifications (in-app) ---------- */
const bellKey=()=>'jw_bell_'+me.id;
async function bellItems(){
  const out=[];
  files.forEach(f=>out.push({t:'file',ts:f.created_at,title:f.title,subject:f.subject,f}));
  try{ const r=await sb.from('exams').select('subject,title,updated_at'); (r.data||[]).forEach(e=>out.push({t:'exam',ts:e.updated_at,title:e.title||'امتحان',subject:e.subject})) }catch(e){}
  try{ const r=await sb.from('notices').select('id,title,body,subject,created_at').order('created_at',{ascending:false}).limit(50); (r.data||[]).forEach(n=>out.push({t:'note',ts:n.created_at,title:n.title,body:n.body,subject:n.subject,id:n.id})) }catch(e){}
  return out.filter(x=>x.ts).sort((a,b)=>new Date(b.ts)-new Date(a.ts)).slice(0,60);
}
async function bellBadge(){
  const b=$('#bdg'); if(!b) return;
  let seen=lsget(bellKey(),null);
  const items=await bellItems(); if(!$('#bdg')) return;
  if(seen===null){ seen=Date.now(); lsset(bellKey(),seen) }
  const n=items.filter(x=>new Date(x.ts).getTime()>seen).length;
  b.textContent=n?AR(n>99?99:n):''; b.style.display=n?'flex':'none';
}
async function bellView(){
  app.innerHTML=head('الإشعارات')+'<div class="wrap"><div class="vload" style="color:#666">…</div></div>';
  pushBack(()=>homeView());
  const items=await bellItems(); const seen=lsget(bellKey(),Date.now());
  lsset(bellKey(),Date.now());
  const ic={file:'📄',exam:'📝',note:'📢'}, lb={file:'ملف جديد',exam:'امتحان',note:'إشعار'};
  const w=$('.wrap'); if(!w) return;
  w.innerHTML=items.length?items.map((x,i)=>{const sj=(SUBJECTS.find(s=>s.k===x.subject)||{}).t||'';const nw=new Date(x.ts).getTime()>seen;
    return `<button class="file bit${nw?' new':''}" data-i="${i}"><span class="bi">${ic[x.t]}</span><span class="n">${esc(x.title)}<small style="display:block;font-weight:400;color:#667">${lb[x.t]}${sj?' · '+esc(sj):''} · ${fmt(x.ts)}</small>${x.t==='note'&&x.body?`<span class="nb">${esc(x.body)}</span>`:''}</span>${nw?'<span class="nd">جديد</span>':''}</button>`}).join(''):'<div class="notice">لا توجد إشعارات</div>';
  w.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const x=items[+b.dataset.i], s=SUBJECTS.find(q=>q.k===x.subject);
    if(x.t==='file'&&x.f) readFile(x.f,s||{t:''}); else if(s) subjectView(x.subject); else if(x.t==='note') return; else homeView() });
}
async function downloadsView(){
  app.innerHTML=head('التنزيلات')+'<div class="wrap"><div class="vload" style="color:#666">…</div></div>';
  pushBack(()=>homeView());
  let list=[]; try{list=await dlList()}catch(e){}
  const w=$('.wrap');
  if(!list.length){ w.innerHTML='<div class="notice">لا توجد ملفات محمّلة. اضغط «تنزيل» على أي ملف ليُحفظ هنا ويُفتح من غير إنترنت. هذه التنزيلات خاصة بحسابك وداخل التطبيق فقط.</div>'; return }
  w.innerHTML='<div class="notice small">الملفات المحمّلة محفوظة داخل التطبيق لحسابك فقط، وتُفتح من غير إنترنت.</div>'+list.map(x=>`<div class="file"><div class="n">${esc(x.sname)} - ${esc(x.title)}<br><small>${fmtSize(x.size)}</small></div>
    <button class="btn p" data-r="${esc(x.fid)}">قراءة</button><button class="btn s" data-x="${esc(x.fid)}">إزالة</button><div class="dv"><button class="btn" data-sv2="${esc(x.fid)}">حفظ على الجهاز</button></div></div>`).join('');
  w.querySelectorAll('[data-sv2]').forEach(b=>b.onclick=()=>{const x=list.find(y=>y.fid===b.dataset.sv2); saveDevice(x.file||{id:x.fid,title:x.title,path:x.path},b)});
  w.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>readFile(list.find(x=>x.fid===b.dataset.r).file||{id:b.dataset.r,title:list.find(x=>x.fid===b.dataset.r).title},{t:list.find(x=>x.fid===b.dataset.r).sname}));
  w.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{ if(!await askc('إزالة الملف من التنزيلات؟'))return; await dlDel(b.dataset.x); downloadsView() });
}
async function signed(path,dl){
  const {data,error}=await sb.storage.from('files').createSignedUrl(path,600,dl?{download:dl}:undefined);
  if(error) throw error; return data.signedUrl;
}
async function downloadFile(f,s,btn){
  btn.disabled=true;
  try{
    const u=await signed(f.path);
    toast('جارٍ التنزيل...');
    const resp=await fetch(u); if(!resp.ok) throw new Error('x');
    const blob=await resp.blob();
    await dlPut({key:dkey(f.id),uid:me.id,fid:f.id,subject:f.subject,sname:s.t,title:f.title,path:f.path,size:blob.size,ts:Date.now(),blob,file:{id:f.id,title:f.title,path:f.path}});
    logEvent(f.id,'download');
    btn.textContent='✓ محمّل';
    toast('تم الحفظ في «التنزيلات» داخل التطبيق');
  }catch(e){toast('تعذر التنزيل');btn.disabled=false}
}

const fname=f=>(String(f.title||'ملف').replace(/[\\/:*?"<>|]+/g,' ').trim()||'ملف')+'.pdf';
async function fileBlob(f){
  try{ const rec=await dlGet(f.id); if(rec&&rec.blob) return rec.blob }catch(e){}
  const resp=await fetch(await signed(f.path)); if(!resp.ok) throw new Error('x'); return await resp.blob();
}
async function saveDevice(f,btn){
  btn.disabled=true; const old=btn.textContent; btn.textContent='…';
  try{
    const blob=await fileBlob(f), file=new File([blob],fname(f),{type:'application/pdf'});
    logEvent(f.id,'download');
    if(window.AndroidApp&&typeof AndroidApp.save==='function'){
      const b64=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=rej;r.readAsDataURL(blob)});
      const ok=AndroidApp.save(fname(f),b64);
      if(!ok) toast('تعذر الحفظ على الجهاز');
      btn.disabled=false; btn.textContent=old; return;
    }
    if(/; wv\)|\bwv\b/.test(navigator.userAgent)){ btn.disabled=false; btn.textContent=old; return openBrowser(f,btn) }
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      try{ await navigator.share({files:[file],title:f.title}); toast('اختر «حفظ» أو أي تطبيق للمشاركة'); }
      catch(e){ if(e&&e.name!=='AbortError') throw e }
    }else{
      const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=fname(f); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(u),60000); toast('بدأ التنزيل، تحقق من مجلد التنزيلات. وإن لم يظهر الملف استخدم «فتح في المتصفح»');
    }
  }catch(e){ toast('تعذر الحفظ، جرّب «فتح في المتصفح»') }
  btn.disabled=false; btn.textContent=old;
}
async function openBrowser(f,btn){
  btn.disabled=true;
  try{
    const u=await signed(f.path,fname(f));
    logEvent(f.id,'download');
    const wv=/; wv\)|\bwv\b/.test(navigator.userAgent);
    const a=document.createElement('a');
    if(wv){ a.href=u.replace('.supabase.co/','.supabase.co./'); toast('يُفتح الآن في متصفح الهاتف ليُحفظ هناك') } else { a.href=u; a.target='_blank'; a.rel='noopener' }
    document.body.appendChild(a); a.click(); a.remove();
  }catch(e){ toast('تعذر فتح الرابط') }
  btn.disabled=false;
}

/* ---------- reader ---------- */
const lsget=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const lsset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const posKey=fid=>'jw_pos_'+(me?me.id:'x')+'_'+fid;
const lastKey=()=>'jw_last_'+(me?me.id:'x');
let curFile=null, saveT=null;

let zoom=1, curDoc=null, io=null, curPage=1, baseRatio=1.414;
const ZMIN=.5, ZMAX=4;
function askHome(subject){
  askView({app,head,esc,SUBJECTS,files,readFile,toast,pushBack,onBack:subject?()=>subjectView(subject):homeView,subject:subject||'',
    indexUrl:k=>signed('ask-index/ask-'+k+'.json')});
}
let _rdPushed=false;
function rdHistory(closeV){
  if(document.querySelector('#askq')) return;          // صفحة «اسأل جوهر» بتدير الرجوع بنفسها
  _rdPushed=pushBack(()=>{ _rdPushed=false; closeV() });
}
async function readFile(f,s,startPage){
  const v=document.createElement('div'); v.id='viewer';
  v.innerHTML=`<div class="vt"><button id="vx" aria-label="إغلاق">✕</button><button id="vd" aria-label="الوضع الليلي" title="الوضع الليلي">🌙</button><button id="vs" aria-label="وضع القراءة" title="وضع القراءة">📖</button><button id="vf" aria-label="ملء الشاشة" title="ملء الشاشة"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><div class="tt">${esc(f.title)}<small>${esc(s.t)}</small></div></div>
  <div id="pages"><div id="pgin"><div class="vload">جارٍ التحميل…</div></div></div>
  <div class="vb"><span class="hint">اسحب بإصبعين للتكبير والتصغير</span><span class="sp"></span><button id="vn" aria-label="التالي">‹</button><span class="pgi"><input id="vi" type="number" min="1" inputmode="numeric" value="1"><span id="vt2">/ …</span></span><button id="vv" aria-label="السابق">›</button></div>`;
  document.body.appendChild(v);
  curFile={f,s}; if(lsget('jw_dark',false)) v.classList.add('dark');
  if(lsget('jw_sepia',false)&&!v.classList.contains('dark')) v.classList.add('sepia');
  $('#vs').onclick=()=>{v.classList.toggle('sepia'); const on=v.classList.contains('sepia'); if(on){v.classList.remove('dark');lsset('jw_dark',false)} lsset('jw_sepia',on); toast(on?'وضع القراءة: لون ورقي مريح للعين':'تم إيقاف وضع القراءة')};
  $('#vd').onclick=()=>{v.classList.toggle('dark');v.classList.remove('sepia');lsset('jw_sepia',false);lsset('jw_dark',v.classList.contains('dark'))};
  const xb=document.createElement('button'); xb.id='vfx'; xb.textContent='✕ خروج من ملء الشاشة'; v.appendChild(xb);
  const fsOn=async()=>{ v.classList.add('immersive'); try{ const el=document.documentElement; const rf=el.requestFullscreen||el.webkitRequestFullscreen; if(rf) await rf.call(el) }catch(e){} };
  const fsOff=()=>{ v.classList.remove('immersive'); try{ if(document.fullscreenElement||document.webkitFullscreenElement){ (document.exitFullscreen||document.webkitExitFullscreen).call(document) } }catch(e){} };
  $('#vf').onclick=()=>v.classList.contains('immersive')?fsOff():fsOn(); xb.onclick=fsOff;
  const fsch=()=>{ if(!document.fullscreenElement&&!document.webkitFullscreenElement&&v.classList.contains('immersive')&&v.dataset.nat==='1'){ v.classList.remove('immersive') } if(document.fullscreenElement||document.webkitFullscreenElement) v.dataset.nat='1'; };
  document.addEventListener('fullscreenchange',fsch); document.addEventListener('webkitfullscreenchange',fsch);
  const closeV=()=>{saveNow();fsOff();document.removeEventListener('fullscreenchange',fsch);document.removeEventListener('webkitfullscreenchange',fsch);io&&io.disconnect();curDoc&&curDoc.destroy();curDoc=null;v.remove()};
  $('#vx').onclick=()=>{ if(_rdPushed){ _rdPushed=false; backOnce(); return } closeV() };
  rdHistory(closeV);
  try{
    let buf=null;
    try{ const rec=await dlGet(f.id); if(rec&&rec.blob){ buf=await rec.blob.arrayBuffer(); logEvent(f.id,'read') } }catch(e){}
    if(!buf){ const u=await signed(f.path); logEvent(f.id,'read'); buf=await (await fetch(u)).arrayBuffer(); }
    curDoc=await pdfjs.getDocument({data:buf}).promise;
    zoom=lsget('jw_zoom',1); curPage=1; await layoutPages();
    $('#vt2').textContent='/ '+curDoc.numPages; $('#vi').max=curDoc.numPages;
    $('#vn').onclick=()=>gotoPage(curPage+1);
    $('#vv').onclick=()=>gotoPage(curPage-1);
    $('#vi').onchange=e=>gotoPage(parseInt(e.target.value)||1);
    const box=$('#pages');
    box.addEventListener('scroll',()=>{ const h=pageH(); if(!h)return; const n=Math.min(curDoc.numPages,Math.max(1,Math.floor((box.scrollTop+box.clientHeight/3-8)/h)+1)); if(n!==curPage){curPage=n;$('#vi').value=n;saveSoon()} },{passive:true});
    pinch(box);
    lsset(lastKey(),{fid:f.id,title:f.title,sname:s.t,subject:f.subject});
    if(startPage&&startPage>=1&&startPage<=curDoc.numPages){ gotoPage(startPage); toast('فتحنا صفحة '+AR(startPage)+' من '+AR(curDoc.numPages)) }
    else { const sp=lsget(posKey(f.id),1); if(sp>1&&sp<=curDoc.numPages){ gotoPage(sp); toast('رجعت لآخر صفحة قرأتها: '+sp) } }
  }catch(e){ const pg=document.getElementById('pgin'); if(pg) pg.innerHTML='<div class="vload">تعذر فتح الملف</div>' }
}
function saveSoon(){ clearTimeout(saveT); saveT=setTimeout(saveNow,600) }
function saveNow(){ clearTimeout(saveT); if(curFile&&curDoc) lsset(posKey(curFile.f.id),curPage) }
function pageH(){ const p=document.querySelector('#pgin .pg'); return p?p.offsetHeight+10:0 }
function gotoPage(n){ if(!curDoc)return; n=Math.min(curDoc.numPages,Math.max(1,n)); curPage=n; $('#vi').value=n; $('#pages').scrollTop=(n-1)*pageH(); }
async function setZoom(z,an){
  z=Math.min(ZMAX,Math.max(ZMIN,z)); if(Math.abs(z-1)<.08)z=1; if(Math.abs(z-zoom)<.001||!curDoc)return;
  const box=$('#pages'); const r=z/zoom;
  const cx=an?an.cx:box.clientWidth/2, cy=an?an.cy:box.clientHeight/2;
  const x0=box.scrollLeft+cx, y0=box.scrollTop+cy;
  const h=pageH(); const frac=h?(y0/h):0;
  zoom=z; lsset('jw_zoom',z); await layoutPages();
  box.scrollLeft=x0*r-cx; box.scrollTop=frac*pageH()-cy;
}
async function layoutPages(){
  const box=$('#pages'); const doc=curDoc; if(!doc) return;
  io&&io.disconnect(); const inn=$('#pgin'); inn.innerHTML='';
  const p1=await doc.getPage(1); const vp1=p1.getViewport({scale:1}); baseRatio=vp1.height/vp1.width;
  const fit=Math.min(box.clientWidth-12, 980);
  const W=fit*zoom, H=W*baseRatio;
  inn.style.width=(W+12>box.clientWidth+1)?(W+12)+'px':'100%';
  io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){renderPage(e.target,doc)} else {const c=e.target.querySelector('canvas'); if(c)c.remove(); e.target.dataset.r=''} }),{root:box,rootMargin:'1500px 0px'});
  for(let i=1;i<=doc.numPages;i++){
    const d=document.createElement('div'); d.className='pg'; d.dataset.n=i; d.style.width=W+'px'; d.style.height=H+'px';
    d.innerHTML=`<span class="pgn">${i}</span>`; inn.appendChild(d); io.observe(d);
  }
}
async function renderPage(el,doc){
  if(el.dataset.r) return; el.dataset.r='1';
  const p=await doc.getPage(+el.dataset.n); const W=parseFloat(el.style.width);
  const base=p.getViewport({scale:1}); const dpr=Math.min(Math.max(window.devicePixelRatio||1,1.5),2.5);
  const vp=p.getViewport({scale:W/base.width*dpr});
  const c=document.createElement('canvas'); c.width=vp.width; c.height=vp.height;
  await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
  if(doc===curDoc && el.dataset.r) el.prepend(c);
}
function pinch(box){
  let d0=0,z0=1,sc=1,an=null,lastTap=0,lx=0,ly=0;
  const inn=()=>$('#pgin');
  const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  const anchor=(x,y)=>{const b=box.getBoundingClientRect();return {cx:x-b.left,cy:y-b.top}};
  box.addEventListener('touchstart',e=>{
    if(e.touches.length===2){
      d0=dist(e.touches);z0=zoom;sc=1;
      an=anchor((e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2);
      inn().style.transformOrigin=(box.scrollLeft+an.cx)+'px '+(box.scrollTop+an.cy)+'px';
      inn().style.willChange='transform';
    }
  },{passive:true});
  box.addEventListener('touchmove',e=>{
    if(e.touches.length===2&&d0){ e.preventDefault(); sc=Math.min(ZMAX/z0,Math.max(ZMIN/z0,dist(e.touches)/d0)); inn().style.transform='scale('+sc+')'; }
  },{passive:false});
  box.addEventListener('touchend',e=>{
    if(d0&&e.touches.length<2){ const z=z0*sc; d0=0; inn().style.transform=''; inn().style.willChange=''; setZoom(z,an); lastTap=0; return }
    if(e.touches.length===0&&e.changedTouches.length===1){
      const t=e.changedTouches[0], now=Date.now();
      if(now-lastTap<300&&Math.hypot(t.clientX-lx,t.clientY-ly)<30){ setZoom(zoom>1.05?1:2.2,anchor(t.clientX,t.clientY)); lastTap=0 }
      else { lastTap=now; lx=t.clientX; ly=t.clientY }
    }
  },{passive:true});
  box.addEventListener('wheel',e=>{ if(e.ctrlKey){ e.preventDefault(); setZoom(zoom*(e.deltaY<0?1.15:1/1.15),anchor(e.clientX,e.clientY)) } },{passive:false});
}


/* ---------- messages / complaints ---------- */
async function messagesView(){
  app.innerHTML=head('رسائلي')+`<div class="wrap">
   <div class="notice small">اكتب شكوى أو مشكلة أو اقتراح. تصل إلى الإدارة فقط، ويظهر ردها هنا، ولا يراها أي مستخدم آخر.</div>
   <div class="card"><label>رسالتك</label><textarea id="mb" maxlength="2000" rows="4" placeholder="اكتب رسالتك هنا…"></textarea>
   <div class="err" id="merr"></div><button class="btn p" id="ms" style="width:100%">إرسال</button></div>
   <h2>رسائلي</h2><div id="ml"><div class="vload" style="color:#666">جارٍ التحميل…</div></div></div>`;
  pushBack(()=>homeView());
  const draw=async()=>{
    const {data,error}=await sb.from('messages').select('*').order('created_at',{ascending:false});
    const ml=$('#ml'); if(!ml)return;
    if(error){ml.innerHTML='<div class="notice small">تعذر تحميل الرسائل، تأكد من الاتصال</div>';return}
    ml.innerHTML=(data||[]).map(m=>`<div class="card msg"><div class="mh">${fmt(m.created_at)}</div><div class="mt">${esc(m.body)}</div>
      ${m.reply?`<div class="mr"><b>رد الإدارة</b> <span class="mh">${fmt(m.replied_at)}</span><div class="mt">${esc(m.reply)}</div></div>`:'<div class="mh">بانتظار الرد…</div>'}</div>`).join('')||'<div class="notice small">لا توجد رسائل بعد</div>';
    lsset('jw_seen_'+me.id,Date.now());
  };
  $('#ms').onclick=async()=>{
    const b=$('#mb').value.trim(), er=$('#merr'); er.textContent='';
    if(!b){er.textContent='اكتب رسالتك أولًا';return}
    if(!navigator.onLine){er.textContent='لا يوجد اتصال بالإنترنت';return}
    $('#ms').disabled=true;
    const r=await sb.from('messages').insert({body:b});
    $('#ms').disabled=false;
    if(r.error){er.textContent='تعذر الإرسال، حاول مرة أخرى';return}
    $('#mb').value=''; toast('تم إرسال رسالتك إلى الإدارة'); draw();
  };
  draw();
}
/* ================= لوحة الإدارة ================= */
const AD_TABS=[
  {k:'over',t:'نظرة عامة',i:'📊'},
  {k:'rate',t:'التقييمات',i:'⭐'},
  {k:'msg',t:'الرسائل والشكاوى',i:'✉️'},
  {k:'exam',t:'نتائج الامتحانات',i:'📝'},
  {k:'files',t:'الملفات',i:'📄'},
  {k:'note',t:'إشعار للطلاب',i:'📢'},
  {k:'admins',t:'المشرفون',i:'🛡️'},
  {k:'people',t:'الطلاب',i:'🎓'}
];
let adTab='over';
const adClamp=n=>Math.max(0,Math.min(5,Math.round(n)));
const adStars=n=>'★'.repeat(adClamp(n))+'☆'.repeat(5-adClamp(n));
function adH(t,sub,extra){ return `<div class="ad-h"><div><h2>${t}</h2>${sub?`<p class="ad-sub">${sub}</p>`:''}</div>${extra||''}</div>` }
function adBadge(k,n){ const e=document.getElementById('adn-'+k); if(!e) return; e.textContent=n>99?'+٩٩':AR(n); e.style.display=n?'inline-flex':'none' }

/* --- التقييمات --- */
async function adminRatings(){
  const box=$('#rlist'); if(!box) return;
  box.innerHTML='<div class="ad-load">جارٍ تحميل التقييمات…</div>';
  let rows=[],err=null;
  try{ const r=await sb.from('ratings').select('user_id,stars,comment,updated_at').order('updated_at',{ascending:false}); rows=r.data||[]; err=r.error }catch(e){ err=e }
  if(err){ box.innerHTML='<div class="notice small">تعذر تحميل التقييمات. تحقق من الاتصال ثم اضغط «تحديث».</div>'; return }
  if(!rows.length){ box.innerHTML='<div class="notice small">لا توجد تقييمات بعد.</div>'; adBadge('rate',0); return }
  const ids=[...new Set(rows.map(r=>r.user_id).filter(Boolean))], pm={};
  if(ids.length){ try{ const p=await sb.from('profiles').select('id,name,username').in('id',ids); (p.data||[]).forEach(x=>{ pm[x.id]=x }) }catch(e){} }
  const n=rows.length, avg=rows.reduce((s,r)=>s+(+r.stars||0),0)/n, dist={1:0,2:0,3:0,4:0,5:0};
  rows.forEach(r=>{ dist[Math.max(1,Math.min(5,Math.round(+r.stars||0)))]++ });
  adBadge('rate',n);
  box.innerHTML=`
   <div class="card ad-rate">
    <div class="ad-avg"><b>${AR(avg.toFixed(1))}</b><span class="ad-st">${adStars(avg)}</span><small>المتوسط من ٥</small></div>
    <div class="ad-bars">${[5,4,3,2,1].map(i=>{const c=dist[i]||0,pc=Math.round(c*100/n);return `<div class="ad-bar"><span class="ad-bi">${AR(i)} ★</span><span class="ad-bt"><i style="width:${pc}%"></i></span><span class="ad-bc">${AR(c)}</span></div>`}).join('')}</div>
    <div class="ad-rc"><b>${AR(n)}</b><span>عدد التقييمات</span></div>
   </div>
   <div class="ad-list">${rows.map(r=>{
     const p=pm[r.user_id]||{}, nm=p.name||'مستخدم', un=p.username?'@'+p.username:'', s=Math.max(1,Math.min(5,Math.round(+r.stars||0)));
     return `<div class="ad-review"><div class="ad-rv-h"><b>${esc(nm)}</b>${un?`<span class="ad-un" dir="ltr">${esc(un)}</span>`:''}<span class="ad-rv-s">${adStars(s)}</span><span class="ad-rv-d">${fmt(r.updated_at)}</span></div>${r.comment?`<div class="ad-rv-c">${esc(r.comment)}</div>`:'<div class="ad-rv-c ad-mut">بدون تعليق</div>'}</div>`}).join('')}</div>`;
}

/* --- الرسائل والشكاوى --- */
async function adminMessages(){
  const box=$('#mlist'); if(!box) return;
  const {data,error}=await sb.from('messages').select('*, profiles(name,username)').order('created_at',{ascending:false});
  if(error){box.innerHTML='<div class="notice small">تعذر تحميل الرسائل، تحقق من الاتصال</div>';return}
  const list=data||[], unread=list.filter(m=>!m.is_read).length;
  adBadge('msg',unread);
  box.innerHTML=list.length?list.map(m=>`<div class="card msg ${m.is_read?'':'unread'}"><div class="mh"><b>${esc(m.profiles?m.profiles.name:'؟')}</b> <span dir="ltr">@${esc(m.profiles?m.profiles.username:'')}</span> · ${fmt(m.created_at)}${m.is_read?'':' · <b style="color:#a05a00">جديدة</b>'}</div>
    <div class="mt">${esc(m.body)}</div>
    ${m.reply?`<div class="mr"><b>ردّك</b> <span class="mh">${fmt(m.replied_at)}</span><div class="mt">${esc(m.reply)}</div></div>`:''}
    <textarea data-rt="${m.id}" rows="2" maxlength="2000" placeholder="${m.reply?'تعديل الرد…':'اكتب الرد…'}">${m.reply?esc(m.reply):''}</textarea>
    <div class="mact"><button class="btn p" data-rs="${m.id}">${m.reply?'تحديث الرد':'إرسال الرد'}</button>
    <button class="btn s" data-rd="${m.id}" data-v="${m.is_read?0:1}">${m.is_read?'تعليم كغير مقروء':'تعليم كمقروء'}</button>
    <button class="btn d" data-rx="${m.id}">حذف</button></div></div>`).join(''):'<div class="notice small">لا توجد رسائل</div>';
  box.querySelectorAll('[data-rs]').forEach(b=>b.onclick=async()=>{
    const t=box.querySelector(`[data-rt="${b.dataset.rs}"]`).value.trim(); if(!t){toast('اكتب الرد أولًا');return}
    const r=await sb.from('messages').update({reply:t,replied_at:new Date().toISOString(),is_read:true}).eq('id',b.dataset.rs);
    toast(r.error?'تعذر إرسال الرد':'تم إرسال الرد'); adminMessages();
  });
  box.querySelectorAll('[data-rd]').forEach(b=>b.onclick=async()=>{ await sb.from('messages').update({is_read:b.dataset.v==='1'}).eq('id',b.dataset.rd); adminMessages() });
  box.querySelectorAll('[data-rx]').forEach(b=>b.onclick=async()=>{ if(!await askc('حذف الرسالة نهائيًا؟'))return; await sb.from('messages').delete().eq('id',b.dataset.rx); adminMessages() });
}

/* --- نتائج الامتحانات --- */
async function adminExams(){
  const box=$('#xlist'); if(!box) return;
  const {data,error}=await sb.from('exam_results').select('subject,score,correct,total,hints_used,created_at,profiles(name,username)').order('created_at',{ascending:false}).limit(200);
  if(error){box.innerHTML='<div class="notice small">تعذر تحميل النتائج</div>';return}
  let sum='';
  try{ const a=await sb.from('exam_results').select('user_id,subject,score').limit(10000); const ex=await sb.from('exams').select('subject'); const by={};
    (ex.data||[]).forEach(e=>by[e.subject]={u:new Set(),n:0,t:0});
    (a.data||[]).forEach(r=>{const o=by[r.subject]||(by[r.subject]={u:new Set(),n:0,t:0});o.u.add(r.user_id);o.n++;o.t+=r.score});
    const ks=Object.keys(by).filter(k=>!/p\d+$/.test(k)).sort();
    sum=ks.length?`<div class="ad-grid ad-grid-3">${ks.map(k=>`<div class="ad-stat"><span class="si">📝</span><b>${AR(by[k].u.size)}</b><span>${esc(exName(k))} · ${AR(by[k].n)} محاولة · متوسط ${AR(by[k].n?Math.round(by[k].t/by[k].n):0)}</span></div>`).join('')}</div>`:'';
  }catch(e){}
  const rows=(data||[]).map(r=>`<tr><td data-l="الاسم">${esc(r.profiles?r.profiles.name:'؟')}</td><td data-l="المستخدم" dir="ltr">${esc(r.profiles?r.profiles.username:'')}</td><td data-l="المادة">${esc(exName(r.subject))}</td><td data-l="الدرجة">${AR(r.score)} / ١٠٠ <small style="color:#667">(${AR(r.correct)}/${AR(r.total)})</small></td><td data-l="تلميحات">${AR(r.hints_used||0)}</td><td data-l="التاريخ">${fmt(r.created_at)}</td></tr>`).join('');
  box.innerHTML=sum+(rows?`<div class="ad-tblwrap"><table class="ad-tbl"><thead><tr><th>الاسم</th><th>المستخدم</th><th>المادة</th><th>الدرجة</th><th>تلميحات</th><th>التاريخ</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<div class="notice small">لا توجد نتائج بعد</div>');
}

/* --- المشرفون --- */
async function adAdmins(){
  const box=$('#alist'); if(!box) return;
  const r=await sb.from('profiles').select('name,username').eq('is_admin',true).order('created_at');
  box.innerHTML=(r.data||[]).map(p=>`<div class="ad-person"><span class="ad-av">${esc((p.name||'م').trim().charAt(0))}</span><span class="ad-pn">${esc(p.name)}<small dir="ltr">@${esc(p.username)}</small></span><span class="ad-tag">مشرف</span></div>`).join('')||'<div class="notice small">لا يوجد مشرفون</div>';
}

/* --- بطاقة الملخص --- */
async function adMini(){
  const box=$('#admini'); if(!box) return;
  let avg=null,cnt=null;
  try{ const q=await sb.rpc('rating_summary'); if(q.data){ avg=q.data.avg; cnt=q.data.count } }catch(e){}
  let unread=null;
  try{ const q=await sb.from('messages').select('is_read'); if(!q.error) unread=(q.data||[]).filter(m=>!m.is_read).length }catch(e){}
  if(cnt!=null) adBadge('rate',cnt);
  if(unread!=null) adBadge('msg',unread);
  box.innerHTML=`<div class="ad-mini-r"><span>⭐ متوسط التقييم</span><b>${cnt?AR((+avg).toFixed(1))+' من ٥':'—'}</b><small>${cnt?AR(cnt)+' تقييم':'لا تقييمات'}</small></div>
   <div class="ad-mini-r"><span>✉️ رسائل غير مقروءة</span><b>${unread==null?'—':AR(unread)}</b><small>${unread?'تحتاج رد':'لا شيء جديد'}</small></div>
   <div class="ad-mini-r"><span>📄 ملفات التطبيق</span><b>${AR(files.length)}</b><small>ملفًا متاحًا للطلاب</small></div>`;
}

/* --- لوحة الإدارة --- */
async function adminView(){
  app.innerHTML=head('الإدارة')+'<div class="wrap ad"><div class="vload" style="color:#667">جارٍ التحميل…</div></div>';
  pushBack(async()=>{await loadFiles();homeView()});
  const {data:st,error}=await sb.rpc('admin_stats');
  if(error){toast('غير مسموح');return}
  const per=st.per_file||[], people=st.people||[];
  const subjName=k=>(SUBJECTS.find(s=>s.k===k)||{}).t||k;
  const active24=people.filter(p=>p.last_open&&Date.now()-new Date(p.last_open).getTime()<864e5).length;
  let tot=null; try{ const t=await sb.rpc('admin_totals'); if(t.data) tot=t.data }catch(e){}
  const T={users:(tot&&tot.users!=null)?tot.users:st.users, opens:(tot&&tot.opens!=null)?tot.opens:st.opens, a24:(tot&&tot.active_24h!=null)?tot.active_24h:active24, a7:(tot&&tot.active_7d!=null)?tot.active_7d:st.active_7d};
  if(!AD_TABS.some(t=>t.k===adTab)) adTab='over';

  $('.wrap').innerHTML=`
   <div class="ad-nav">${AD_TABS.map(t=>`<button class="ad-tab${t.k===adTab?' on':''}" data-tab="${t.k}"><span class="ai">${t.i}</span>${t.t}<span class="n" id="adn-${t.k}"></span></button>`).join('')}</div>

   <section class="ad-sec" data-p="over">
    ${adH('نظرة عامة','أرقام التطبيق باختصار: من دخل، ماذا قرأ، وماذا نزّل.')}
    <div class="ad-grid">
      <div class="ad-stat"><span class="si">👥</span><b>${AR(T.users)}</b><span>مسجّلون</span></div>
      <div class="ad-stat"><span class="si">🔥</span><b>${AR(T.a24)}</b><span>نشطون آخر ٢٤ ساعة</span></div>
      <div class="ad-stat"><span class="si">🗓️</span><b>${AR(T.a7)}</b><span>نشطون آخر ٧ أيام</span></div>
      <div class="ad-stat"><span class="si">📱</span><b>${AR(T.opens)}</b><span>مرات فتح التطبيق</span></div>
      <div class="ad-stat"><span class="si">⬇️</span><b>${AR(st.downloads)}</b><span>تنزيلات الملفات</span></div>
      <div class="ad-stat"><span class="si">📖</span><b>${AR(st.reads)}</b><span>مرات القراءة</span></div>
    </div>
    <div class="card ad-mini" id="admini"><div class="ad-load">…</div></div>
    <div class="notice small">رقم «المسجّلون» هو عدد الحسابات المنشأة، وهو أقرب رقم لعدد من استعمل التطبيق. عدد مرات تثبيت التطبيق على الهاتف لا يمكن قياسه بدقة.</div>
   </section>

   <section class="ad-sec" data-p="rate" hidden>
    ${adH('التقييمات','تقييمات الطلبة: المتوسط، العدد، توزيع النجوم، ثم كل تقييم باسم صاحبه.','<button class="btn s" id="rreload">تحديث</button>')}
    <div id="rlist"><div class="ad-load">جارٍ التحميل…</div></div>
   </section>

   <section class="ad-sec" data-p="msg" hidden>
    ${adH('الرسائل والشكاوى','كل رسالة خاصة بصاحبها، والرد يظهر له وحده.','<button class="btn s" id="mreload">تحديث</button>')}
    <div id="mlist"><div class="ad-load">جارٍ التحميل…</div></div>
   </section>

   <section class="ad-sec" data-p="exam" hidden>
    ${adH('نتائج الامتحانات','من أدّى كل امتحان، وعدد المحاولات، ومتوسط الدرجات، وآخر ٢٠٠ نتيجة.')}
    <div id="xlist"><div class="ad-load">جارٍ التحميل…</div></div>
   </section>

   <section class="ad-sec" data-p="files" hidden>
    ${adH('الملفات','ارفع ملف PDF جديدًا، أو احذف ملفًا. الملف المرفوع يظهر للطلاب فورًا.')}
    <div class="card ad-form">
     <div class="ad-f"><label>المادة</label><select id="us">${SUBJECTS.map(s=>`<option value="${s.k}">${esc(s.t)}</option>`).join('')}</select></div>
     <div class="ad-f"><label>عنوان الملف</label><input id="ut" type="text" maxlength="80" placeholder="مثال: ملخص المحاضرة الأولى"></div>
     <div class="ad-f"><label>الملف (PDF)</label><input id="uf" type="file" accept="application/pdf"></div>
     <div class="err" id="ue"></div>
     <button class="btn p ad-wide" id="ub">رفع الملف</button>
    </div>
    <div class="ad-tblwrap"><table class="ad-tbl"><thead><tr><th>المادة</th><th>الملف</th><th>تنزيل</th><th>قراءة</th><th></th></tr></thead><tbody>
     ${per.map(r=>`<tr><td data-l="المادة">${esc(subjName(r.subject))}</td><td data-l="الملف">${esc(r.title)}</td><td data-l="تنزيل">${AR(r.downloads)}</td><td data-l="قراءة">${AR(r.reads)}</td><td data-l=""><button class="btn d ad-xs" data-del="${r.id}">حذف</button></td></tr>`).join('')||'<tr><td colspan="5">لا ملفات</td></tr>'}
    </tbody></table></div>
   </section>

   <section class="ad-sec" data-p="note" hidden>
    ${adH('إشعار للطلاب','يظهر في جرس الإشعارات داخل التطبيق لكل الطلبة.')}
    <div class="card ad-form">
     <div class="ad-f"><label>العنوان</label><input id="nt" type="text" maxlength="100" placeholder="مثال: أُضيف ملف جديد في المواريث"></div>
     <div class="ad-f"><label>المادة (اختياري)</label><select id="ns"><option value="">بدون</option>${SUBJECTS.map(s=>`<option value="${s.k}">${esc(s.t)}</option>`).join('')}</select></div>
     <div class="ad-f"><label>النص (اختياري)</label><textarea id="nbd" rows="2" maxlength="500"></textarea></div>
     <div class="err" id="ne"></div>
     <button class="btn p ad-wide" id="nsend">نشر الإشعار</button>
    </div>
   </section>

   <section class="ad-sec" data-p="admins" hidden>
    ${adH('المشرفون','المشرف يرى كل لوحة الإدارة ويرفع الملفات ويرد على الرسائل. المشرف الأساسي لا يمكن إزالته.')}
    <div class="card ad-form">
     <div id="alist"><div class="ad-load">…</div></div>
     <div class="ad-f"><label>اسم مستخدم الطالب</label><input id="au" type="text" dir="ltr" autocapitalize="none" autocomplete="off" placeholder="username"></div>
     <div class="err" id="ae"></div>
     <div class="row2"><button class="btn p" id="aadd">تعيين كمشرف</button><button class="btn d" id="arem">إزالة الإشراف</button></div>
    </div>
   </section>

   <section class="ad-sec" data-p="people" hidden>
    ${adH('الطلاب','كل الحسابات المسجّلة، وتاريخ التسجيل، وآخر فتح.')}
    <div class="ad-tblwrap"><table class="ad-tbl"><thead><tr><th>الاسم</th><th>المستخدم</th><th>التسجيل</th><th>آخر فتح</th><th>فتح</th></tr></thead><tbody>
     ${people.map(p=>`<tr><td data-l="الاسم">${esc(p.name)}</td><td data-l="المستخدم" dir="ltr">${esc(p.username)}</td><td data-l="التسجيل">${fmt(p.created_at)}</td><td data-l="آخر فتح">${fmt(p.last_open)}</td><td data-l="مرات الفتح">${AR(p.opens)}</td></tr>`).join('')||'<tr><td colspan="5">لا أحد بعد</td></tr>'}
    </tbody></table></div>
   </section>`;

  const loaders={over:adMini,rate:adminRatings,msg:adminMessages,exam:adminExams,files:()=>{},note:()=>{},admins:adAdmins,people:()=>{}};
  const show=k=>{
    adTab=k;
    app.querySelectorAll('.ad-tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===k));
    app.querySelectorAll('.ad-sec').forEach(s=>{ s.hidden=s.dataset.p!==k });
    (loaders[k]||(()=>{}))();
    try{ window.scrollTo({top:0,behavior:'smooth'}) }catch(e){}
  };
  app.querySelectorAll('.ad-tab').forEach(b=>b.onclick=()=>show(b.dataset.tab));
  show(adTab);
  adMini();

  $('#rreload').onclick=adminRatings; $('#mreload').onclick=adminMessages;

  const setAdm=async make=>{ const u=$('#au').value.trim().toLowerCase().replace(/^@/,''), e=$('#ae'); e.textContent=''; if(!u){e.textContent='اكتب اسم المستخدم';return}
    if(!await askc(make?'تعيين @'+u+' مشرفًا؟ سيصبح قادرًا على رؤية كل لوحة الإدارة.':'إزالة الإشراف عن @'+u+'؟'))return;
    let r; try{ r=await sb.rpc('set_admin',{p_username:u,p_make:make}) }catch(x){ r={error:x} }
    if(r.error||!r.data){e.textContent='تعذر التنفيذ، حاول مرة أخرى';return}
    if(!r.data.ok){e.textContent=r.data.err==='notfound'?'لا يوجد طالب بهذا الاسم':'لا يمكن إزالة الإشراف عن المشرف الأساسي أو عن نفسك';return}
    toast(make?'تم تعيينه مشرفًا':'تمت إزالة الإشراف'); $('#au').value=''; adAdmins() };
  $('#aadd').onclick=()=>setAdm(true); $('#arem').onclick=()=>setAdm(false);

  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
    if(!await askc('حذف الملف نهائيًا؟'))return;
    const f=files.find(x=>x.id===b.dataset.del);
    if(f) await sb.storage.from('files').remove([f.path]);
    await sb.from('files').delete().eq('id',b.dataset.del); await loadFiles(); adminView();
  });
  $('#nsend').onclick=async()=>{ const t=$('#nt').value.trim(); if(t.length<2){$('#ne').textContent='اكتب عنوان الإشعار';return}
    const r=await sb.from('notices').insert({title:t,body:$('#nbd').value.trim()||null,subject:$('#ns').value||null});
    if(r.error){$('#ne').textContent='تعذر النشر';return} toast('تم نشر الإشعار'); $('#nt').value='';$('#nbd').value='';$('#ne').textContent='' };
  $('#ub').onclick=async()=>{
    const ue=$('#ue'); ue.textContent='';
    const file=$('#uf').files[0], title=$('#ut').value.trim(), subject=$('#us').value;
    if(!file||!title){ue.textContent='اختر الملف واكتب عنوانه';return}
    if(file.type!=='application/pdf'){ue.textContent='الملف يجب أن يكون PDF';return}
    $('#ub').disabled=true; $('#ub').textContent='جارٍ الرفع…';
    const path=`${subject}/${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}.pdf`;
    const up=await sb.storage.from('files').upload(path,file,{contentType:'application/pdf'});
    if(up.error){ue.textContent='فشل الرفع: '+up.error.message;$('#ub').disabled=false;$('#ub').textContent='رفع الملف';return}
    const mx=Math.max(0,...files.filter(f=>f.subject===subject).map(f=>f.sort));
    const ins=await sb.from('files').insert({subject,title,path,sort:mx+1});
    if(ins.error){ue.textContent='فشل الحفظ';$('#ub').disabled=false;$('#ub').textContent='رفع الملف';return}
    toast('تم الرفع، ظهر الملف في التطبيق'); await loadFiles(); adminView();
  };
}

/* ---------- boot ---------- */
async function boot(){
  let session=null;
  try{ const r=await sb.auth.getSession(); session=r.data.session }catch(e){}
  if(!session){authView();return}
  let p=null,netErr=false;
  try{ const r=await sb.from('profiles').select('*').eq('id',session.user.id).single(); p=r.data; if(r.error&&!r.data) netErr=!(r.error.code&&String(r.error.code).startsWith('PGRST')) }catch(e){netErr=true}
  if(p){ try{localStorage.setItem('jw_me',JSON.stringify(p))}catch(e){} }
  else if(netErr||!navigator.onLine){ try{p=JSON.parse(localStorage.getItem('jw_me')||'null')}catch(e){} if(p&&p.id!==session.user.id)p=null }
  if(!p){ try{await sb.auth.signOut()}catch(e){} authView(); return }
  me=p;
  if(navigator.onLine && !sessionStorage.getItem('touched')){ sessionStorage.setItem('touched','1'); try{ sb.rpc('touch').then(()=>{},()=>{}) }catch(e){} }
  await loadFiles(); homeView();
}
if('serviceWorker' in navigator){
  const hadCtl=!!navigator.serviceWorker.controller; let rl=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(hadCtl&&!rl&&!document.querySelector('.xq,#pages')){rl=true;location.reload()} });
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{ r.update().catch(()=>{}); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) r.update().catch(()=>{}) }) }).catch(()=>{});
}
boot();
