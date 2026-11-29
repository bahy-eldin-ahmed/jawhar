import * as pdfjs from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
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
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me=null, files=[];
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2800)}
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
   <label>اسم المستخدم (حروف إنجليزية وأرقام)</label><input id="un" class="ltr" type="text" autocomplete="username" autocapitalize="none" maxlength="20">
   <label>كلمة المرور (٦ أحرف على الأقل)</label><input id="pw" class="ltr" type="password" autocomplete="${mode==='up'?'new-password':'current-password'}">
   <div class="err" id="er"></div>
   <button class="btn p" id="go" style="width:100%;margin-top:6px">${mode==='up'?'إنشاء الحساب':'دخول'}</button>
  </div>
  <div class="notice small">${RECORD_NOTICE}</div>
  <div class="credit">فكرة وإشراف: بهي الدين | Bahy El Din</div></div>`;
  $('#tin').onclick=()=>authView('in'); $('#tup').onclick=()=>authView('up');
  const go=async()=>{
    const un=$('#un').value.trim().toLowerCase(), pw=$('#pw').value, er=$('#er');
    er.textContent='';
    if(!/^[a-z0-9_]{3,20}$/.test(un)){er.textContent='اسم المستخدم: ٣ إلى ٢٠ حرفًا إنجليزيًا أو رقمًا أو _';return}
    if(pw.length<6){er.textContent='كلمة المرور قصيرة';return}
    const email=un+'@jawhar.app'; $('#go').disabled=true;
    let r;
    if(mode==='up'){
      const nm=$('#nm').value.trim(); if(nm.length<2){er.textContent='اكتب اسمك';$('#go').disabled=false;return}
      r=await sb.auth.signUp({email,password:pw,options:{data:{name:nm}}});
      if(r.error&&/registered|exists/i.test(r.error.message)) r.error.message='اسم المستخدم مستخدم، اختر غيره';
    } else {
      r=await sb.auth.signInWithPassword({email,password:pw});
      if(r.error) r.error.message='اسم المستخدم أو كلمة المرور غير صحيحة';
    }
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
function homeView(){
  const topBtns = (me.is_admin?'<button id="adm">الإدارة</button>':'')+'<button id="out">خروج</button>';
  app.innerHTML = head('جوهر', topBtns)+`<div class="wrap">
   <div class="notice">${FILES_NOTICE}</div>
   <div class="notice small">${RECORD_NOTICE}</div>
   <button class="subj" id="dlb"><span class="t">التنزيلات</span><span class="c" id="dlc">…</span></button>
   <h2>المواد</h2>
   ${SUBJECTS.map(s=>{const n=files.filter(f=>f.subject===s.k).length;
     return n?`<button class="subj" data-k="${s.k}"><span class="t">${esc(s.t)}</span><span class="c">${n} ملفات</span></button>`
             :`<div class="subj soon"><span class="t">${esc(s.t)}</span><span class="c">قريبًا</span></div>`}).join('')}
   <div class="credit">فكرة وإشراف: بهي الدين | Bahy El Din</div></div>`;
  app.querySelectorAll('.subj[data-k]').forEach(b=>b.onclick=()=>subjectView(b.dataset.k));
  $('#out').onclick=async()=>{try{await sb.auth.signOut()}catch(e){} localStorage.removeItem('jw_me');me=null;authView()};
  $('#dlb').onclick=downloadsView;
  dlList().then(l=>{const e=$('#dlc'); if(e) e.textContent=l.length?l.length+' ملفات':'لا شيء بعد'}).catch(()=>{});
  if(me.is_admin) $('#adm').onclick=adminView;
}
function subjectView(k){
  const s=SUBJECTS.find(x=>x.k===k), list=files.filter(f=>f.subject===k);
  app.innerHTML = head(s.t,'<button id="bk">رجوع</button>')+`<div class="wrap">
   ${list.map(f=>`<div class="file"><div class="n">${esc(f.title)}</div>
     <button class="btn p" data-r="${f.id}">قراءة</button><button class="btn s" data-d="${f.id}">تنزيل</button></div>`).join('')}
   </div>`;
  $('#bk').onclick=homeView;
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>readFile(list.find(f=>f.id===b.dataset.r),s));
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>downloadFile(list.find(f=>f.id===b.dataset.d),s,b));
  dlIds().then(ids=>app.querySelectorAll('[data-d]').forEach(b=>{ if(ids.has(b.dataset.d)){b.textContent='✓ محمّل';b.disabled=true} }));
}
async function downloadsView(){
  app.innerHTML=head('التنزيلات','<button id="bk">رجوع</button>')+'<div class="wrap"><div class="vload" style="color:#666">…</div></div>';
  $('#bk').onclick=homeView;
  let list=[]; try{list=await dlList()}catch(e){}
  const w=$('.wrap');
  if(!list.length){ w.innerHTML='<div class="notice">لا توجد ملفات محمّلة. اضغط «تنزيل» على أي ملف ليُحفظ هنا ويُفتح من غير إنترنت. هذه التنزيلات خاصة بحسابك وداخل التطبيق فقط.</div>'; return }
  w.innerHTML='<div class="notice small">الملفات المحمّلة محفوظة داخل التطبيق لحسابك فقط، وتُفتح من غير إنترنت.</div>'+list.map(x=>`<div class="file"><div class="n">${esc(x.sname)} - ${esc(x.title)}<br><small>${fmtSize(x.size)}</small></div>
    <button class="btn p" data-r="${esc(x.fid)}">قراءة</button><button class="btn s" data-x="${esc(x.fid)}">إزالة</button></div>`).join('');
  w.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>readFile(list.find(x=>x.fid===b.dataset.r).file||{id:b.dataset.r,title:list.find(x=>x.fid===b.dataset.r).title},{t:list.find(x=>x.fid===b.dataset.r).sname}));
  w.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{ if(!confirm('إزالة الملف من التنزيلات؟'))return; await dlDel(b.dataset.x); downloadsView() });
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

/* ---------- reader ---------- */
let zoom=1, curDoc=null, io=null;
async function readFile(f,s){
  const v=document.createElement('div'); v.id='viewer';
  v.innerHTML=`<div class="vt"><button id="vx">✕</button><div class="tt">${esc(s.t)} - ${esc(f.title)}</div><button id="vm">−</button><button id="vp">+</button></div><div id="pages"><div class="vload">جارٍ التحميل…</div></div>`;
  document.body.appendChild(v);
  $('#vx').onclick=()=>{io&&io.disconnect();curDoc&&curDoc.destroy();curDoc=null;v.remove()};
  try{
    let buf=null;
    try{ const rec=await dlGet(f.id); if(rec&&rec.blob){ buf=await rec.blob.arrayBuffer(); logEvent(f.id,'read') } }catch(e){}
    if(!buf){ const u=await signed(f.path); logEvent(f.id,'read'); buf=await (await fetch(u)).arrayBuffer(); }
    curDoc=await pdfjs.getDocument({data:buf}).promise;
    zoom=1; await layoutPages();
    $('#vm').onclick=()=>{zoom=Math.max(.6,zoom-.2);layoutPages()};
    $('#vp').onclick=()=>{zoom=Math.min(3,zoom+.2);layoutPages()};
  }catch(e){ $('#pages').innerHTML='<div class="vload">تعذر فتح الملف</div>' }
}
async function layoutPages(){
  const box=$('#pages'); const doc=curDoc; if(!doc) return;
  io&&io.disconnect(); box.innerHTML='';
  const p1=await doc.getPage(1); const vp1=p1.getViewport({scale:1});
  const W=Math.min(box.clientWidth-16, 900)*zoom, H=W*vp1.height/vp1.width;
  io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){io.unobserve(e.target);renderPage(e.target,doc)} }),{root:box,rootMargin:'800px 0px'});
  for(let i=1;i<=doc.numPages;i++){
    const d=document.createElement('div'); d.className='pg'; d.dataset.n=i; d.style.width=W+'px'; d.style.height=H+'px';
    d.innerHTML=`<span class="pgn">${i} / ${doc.numPages}</span>`; box.appendChild(d); io.observe(d);
  }
}
async function renderPage(el,doc){
  const p=await doc.getPage(+el.dataset.n); const W=parseFloat(el.style.width);
  const base=p.getViewport({scale:1}); const dpr=Math.min(window.devicePixelRatio||1,2);
  const vp=p.getViewport({scale:W/base.width*dpr});
  const c=document.createElement('canvas'); c.width=vp.width; c.height=vp.height;
  await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
  if(doc===curDoc) el.prepend(c);
}

/* ---------- admin ---------- */
async function adminView(){
  app.innerHTML=head('الإدارة','<button id="bk">رجوع</button>')+'<div class="wrap"><div class="vload" style="color:#666">جارٍ التحميل…</div></div>';
  $('#bk').onclick=async()=>{await loadFiles();homeView()};
  const {data:st,error}=await sb.rpc('admin_stats');
  if(error){toast('غير مسموح');return}
  const per=st.per_file||[];
  const subjName=k=>(SUBJECTS.find(s=>s.k===k)||{}).t||k;
  $('.wrap').innerHTML=`
   <div class="stats">
    <div class="stat"><b>${st.users}</b><span>مسجّلون</span></div>
    <div class="stat"><b>${st.active_7d}</b><span>نشطون آخر ٧ أيام</span></div>
    <div class="stat"><b>${st.opens}</b><span>مرات فتح التطبيق</span></div>
    <div class="stat"><b>${st.downloads}</b><span>تنزيلات الملفات</span></div>
    <div class="stat"><b>${st.reads}</b><span>مرات القراءة</span></div>
   </div>
   <h2>رفع ملف جديد</h2>
   <div class="card">
    <label>المادة</label><select id="us">${SUBJECTS.map(s=>`<option value="${s.k}">${esc(s.t)}</option>`).join('')}</select>
    <label>عنوان الملف</label><input id="ut" type="text" maxlength="80">
    <label>الملف (PDF)</label><input id="uf" type="file" accept="application/pdf">
    <div class="err" id="ue"></div>
    <button class="btn p" id="ub" style="width:100%">رفع</button>
   </div>
   <h2>الملفات وعدد التنزيلات</h2>
   <div class="tw"><table><tr><th>المادة</th><th>الملف</th><th>تنزيل</th><th>قراءة</th><th></th></tr>
   ${per.map(r=>`<tr><td>${esc(subjName(r.subject))}</td><td>${esc(r.title)}</td><td>${r.downloads}</td><td>${r.reads}</td><td><button class="btn d" data-del="${r.id}" style="padding:4px 10px">حذف</button></td></tr>`).join('')||'<tr><td colspan=5>لا ملفات</td></tr>'}
   </table></div>
   <h2>المسجّلون</h2>
   <div class="tw"><table><tr><th>الاسم</th><th>المستخدم</th><th>التسجيل</th><th>آخر فتح</th><th>فتح</th></tr>
   ${(st.people||[]).map(p=>`<tr><td>${esc(p.name)}</td><td dir="ltr">${esc(p.username)}</td><td>${fmt(p.created_at)}</td><td>${fmt(p.last_open)}</td><td>${p.opens}</td></tr>`).join('')||'<tr><td colspan=5>لا أحد بعد</td></tr>'}
   </table></div>
   <div class="notice small">رقم «المسجّلون» هو عدد الحسابات المنشأة، وهو أقرب رقم لعدد من استعمل التطبيق. عدد مرات تثبيت التطبيق على الهاتف لا يمكن قياسه بدقة.</div>`;
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
    if(!confirm('حذف الملف نهائيًا؟'))return;
    const f=files.find(x=>x.id===b.dataset.del);
    if(f) await sb.storage.from('files').remove([f.path]);
    await sb.from('files').delete().eq('id',b.dataset.del); await loadFiles(); adminView();
  });
  $('#ub').onclick=async()=>{
    const ue=$('#ue'); ue.textContent='';
    const file=$('#uf').files[0], title=$('#ut').value.trim(), subject=$('#us').value;
    if(!file||!title){ue.textContent='اختر الملف واكتب عنوانه';return}
    if(file.type!=='application/pdf'){ue.textContent='الملف يجب أن يكون PDF';return}
    $('#ub').disabled=true; $('#ub').textContent='جارٍ الرفع…';
    const path=`${subject}/${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}.pdf`;
    const up=await sb.storage.from('files').upload(path,file,{contentType:'application/pdf'});
    if(up.error){ue.textContent='فشل الرفع: '+up.error.message;$('#ub').disabled=false;$('#ub').textContent='رفع';return}
    const mx=Math.max(0,...files.filter(f=>f.subject===subject).map(f=>f.sort));
    const ins=await sb.from('files').insert({subject,title,path,sort:mx+1});
    if(ins.error){ue.textContent='فشل الحفظ';$('#ub').disabled=false;$('#ub').textContent='رفع';return}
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
  if(navigator.onLine && !sessionStorage.getItem('touched')){ sessionStorage.setItem('touched','1'); try{sb.rpc('touch')}catch(e){} }
  await loadFiles(); homeView();
}
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
boot();
