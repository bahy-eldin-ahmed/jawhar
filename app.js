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
/* أيقونات المواد والأقسام (SVG بسيط، بدون أي مكتبة) */
const SICO={
  tanfidh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  contracts:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>',
  mirath:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.6"/><circle cx="6" cy="19" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M12 7.6v4"/><path d="M6 16.4v-2.4h12v2.4"/><path d="M12 11.6v2.4"/></svg>',
  commercial:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17.5l1.6 3.5h14.8l1.6-3.5z"/><path d="M5.5 17.5V11h13v6.5"/><path d="M12 3v8"/><path d="M8.5 7.5h7"/></svg>',
  muqaran:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v17"/><path d="M7 20.5h10"/><path d="M4 7.5h16"/><path d="M4 7.5l-2 5a3 3 0 0 0 6 0z"/><path d="M20 7.5l2 5a3 3 0 0 1-6 0z"/></svg>'
};
const UICO={
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4.3-4.3"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',
  dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>',
  chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4z"/><path d="M4 6l8 6 8-6"/></svg>',
  exam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8.5 15l2.2 2.2L15 12.5"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V8"/><path d="M7 12l5-5 5 5"/><path d="M4 4h16"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H11v18H5.5A2.5 2.5 0 0 1 3 18.5z"/><path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H13v18h5.5A2.5 2.5 0 0 0 21 18.5z"/></svg>'
};
const PASS_DONE=90; /* نسبة اعتماد «خلصت المادة» في امتحان الإتمام */
const EXLBL={ '':'الامتحان الأول','2':'الامتحان الثاني','3':'امتحان سريع','4':'الامتحان الشامل','5':'اعتماد المادة · ٥٠ سؤالًا' };
const exLbl=sub=>{ const m=String(sub).match(/([2345])$/); return m?EXLBL[m[1]]:EXLBL[''] };
function exStats(rows){
  const st={};
  (rows||[]).forEach(x=>{ const o=st[x.subject]=st[x.subject]||{n:0,best:-1,last:null}; o.n++; if(x.score>o.best)o.best=x.score; if(o.last===null)o.last=x.score });
  return st;
}
function exMeta(o){ if(!o) return ''; let t=''; if(o.best>=0) t+=' · أفضل '+AR(o.best); if(o.last!=null) t+=' · آخر '+AR(o.last); return t }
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

const TH_ICON=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(d?'<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>':'<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8z"/>')+'</svg>';
function head(title, right=''){ return `<div class="top"><h1>${esc(title)}</h1><button id="thm" class="thm" type="button" aria-label="الوضع الليلي" title="الوضع الليلي">${TH_ICON(isDark())}</button>${right}</div>`; }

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

/* ---------- قسم «ملخصات أسيوط»: ملفات مقسّمة على المواد الخمسة، من غير امتحانات ---------- */
const SUMK='sum_';                                    /* بادئة مفاتيح ملفات القسم في جدول files */
const SUMT='ملخصات أسيوط';
const SUMG=SUBJECTS.map(s=>({k:SUMK+s.k,t:s.t}));      /* المجموعات الخمس جوه القسم */
const isSumKey=k=>String(k||'').indexOf(SUMK)===0;
const subjLabel=k=>{ const s=SUBJECTS.find(x=>x.k===k); if(s) return s.t; const g=SUMG.find(x=>x.k===k); return g?SUMT+' · '+g.t:'' };
const SUMI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16l9 5 9-5"/></svg>';
function sumCard(){
  const n=files.filter(f=>isSumKey(f.subject)).length;
  return `<button class="subj s-sum" id="sumb"><span class="si">${SUMI}</span><span class="tx"><span class="t">${SUMT}<small>ملخصات المواد الخمسة، كل مادة في مجموعة لوحدها</small></span></span><span class="c">${n?nFiles(n):'انتظرونا'}</span></button>`;
}
/* ---------- قسم «شرح بالفيديو»: دروس مكتبة المواد ---------- */
const VIDURL='https://bahy-eldin-ahmed.github.io/law-course/';
const VIDI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 11l6-3.5v9l-6-3.5z"/></svg>';
const VIDFOOT='<div class="vfoot"><div class="vf1">فكرة وإشراف: بهي الدين | Bahy El Din</div><div class="vf2">شرح للمذاكرة والمراجعة بصوت وشرائح مولّدة بالذكاء الاصطناعي، اعتمادًا على كتاب الوجيز في التنفيذ الجبري. قد يتضمن أخطاء، ولا يغني عن الكتاب ومحاضراتك.</div></div>';
let vids=null;
const vprog=()=>{ try{ return JSON.parse(localStorage.getItem('jv_prog')||'{}')||{} }catch(e){ return {} } };
const vsave=p=>{ try{ localStorage.setItem('jv_prog',JSON.stringify(p)) }catch(e){} };
const vlast=id=>{ try{ return parseInt(localStorage.getItem('jv_last_'+id)||'0',10)||0 }catch(e){ return 0 } };
const vsetlast=(id,i)=>{ try{ localStorage.setItem('jv_last_'+id,String(i)) }catch(e){} };
const vfmt=s=>{ s=Math.max(0,Math.floor(s||0)); const m=Math.floor(s/60), r=s%60; return AR(m)+':'+AR((r<10?'0':'')+r) };
function vidTotal(){ return vids? vids.reduce((a,s)=>a+((s.videos||[]).length),0):0 }
function vidCard(){
  const n=vidTotal();
  return `<button class="subj s-vid" id="vidb"><span class="si">${VIDI}</span><span class="tx"><span class="t">شرح بالفيديو<small>دروس مصوّرة للمواد، تتشغّل جوه جوهر من غير تنزيل</small></span></span><span class="c" id="vidc">${n?AR(n)+' فيديو':'…'}</span></button>`;
}
async function loadVids(){
  try{
    const r=await fetch(VIDURL+'data.json',{cache:'no-store'});
    if(!r.ok) throw new Error('x');
    const d=await r.json();
    vids=Array.isArray(d.subjects)?d.subjects.filter(s=>s&&s.videos&&s.videos.length):[];
  }catch(e){ vids=[]; }
  const c=document.getElementById('vidc');
  if(c){ const n=vidTotal(); c.textContent=n?AR(n)+' فيديو':'انتظرونا' }
  return vids;
}
const vidIcon=s=>{ const id=String((s&&s.id)||''); if(id.indexOf('exec')>=0) return SICO.tanfidh||''; if(id.indexOf('mawar')>=0||id.indexOf('mirath')>=0) return SICO.mirath||''; if(id.indexOf('contract')>=0) return SICO.contracts||''; if(id.indexOf('commerc')>=0) return SICO.commercial||''; if(id.indexOf('muqar')>=0) return SICO.muqaran||''; return '' };
const vidURL=v=>VIDURL+String((v&&v.file)||'').replace(/^\/+/,'');
function vrowHTML(s,v,P){
  const p=P[v.id]||{}, pct=p.d?Math.min(100,Math.round(p.t/p.d*100)):0;
  return `<div class="vrow" id="vr-${esc(v.id)}"><div class="vt"><div class="vtop"><span class="vn">${esc(v.label||'')}${p.done?' <span class="vdone">✓</span>':''}</span><span class="vm">${esc(v.pages||'')} · ${AR(v.minutes||0)} دقيقة</span></div><b>${esc(v.title||'')}</b><div class="vbar"><i style="width:${pct}%"></i></div>${(p.t>5&&!p.done)?`<div class="vstop">وقفت عند ${vfmt(p.t)}</div>`:''}</div><div class="vacts"><button class="btn p" data-play="${esc(v.id)}">تشغيل</button><button class="btn s" data-vdl="${esc(v.id)}">تنزيل للمشاهدة بدون نت</button></div></div>`;
}
function videosView(){
  const paint=()=>{
    const list=vids||[];
    if(!list.length){
      app.innerHTML=head('شرح بالفيديو')+'<div class="wrap"><div class="notice">تعذر تحميل قايمة الفيديوهات دلوقتي. اتأكد من الاتصال وجرّب تاني.</div></div>';
      pushBack(homeView); return;
    }
    const P=vprog(); let rb='';
    for(const s of list){ const i=vlast(s.id), x=(s.videos||[])[i], p=x&&P[x.id];
      if(p&&p.t>10&&!p.done&&(!p.d||p.t<p.d-5)){ rb=`<div class="vresume">وصلت لـ <b>${esc(x.label||'')}</b> ووقفت عند ${vfmt(p.t)} <button class="btn p" data-cont="${esc(s.id)}">▶ كمّل من هناك</button></div>`; break } }
    app.innerHTML=head('شرح بالفيديو')+`<div class="wrap subjwrap s-vid">
      <div class="shead"><span class="si">${VIDI}</span><div class="sht"><b>شرح بالفيديو</b><small>${AR(vidTotal())} فيديو · دروس مصوّرة للمواد</small></div></div>
      <div class="notice small">الدروس من مكتبة المواد، وتشتغل هنا مباشرة، وكل درس ليه تنزيل يتشاف بدون نت.</div>
      ${rb}
      ${list.map(s=>{ const sid=esc(s.id), n=(s.videos||[]).length;
        return `<button class="subj sumrow" data-g="${sid}" aria-expanded="false"><span class="si">${vidIcon(s)}</span><span class="tx"><span class="t">${esc(s.name||'')}<small>اضغط لعرض الدروس</small></span></span><span class="c">${AR(n)} فيديو</span></button>
        <div class="sumfiles" id="sf-${sid}" hidden>${s.source?`<div class="vsrc">المصدر: ${esc(s.source)}</div>`:''}${(s.videos||[]).map(v=>vrowHTML(s,v,P)).join('')}</div>`; }).join('')}
      ${VIDFOOT}
      </div>`;
    pushBack(homeView);
    app.querySelectorAll('.sumrow').forEach(b=>b.onclick=()=>{
      const box=document.getElementById('sf-'+b.dataset.g); if(!box) return;
      const open=box.hidden; box.hidden=!open; b.setAttribute('aria-expanded',open?'true':'false');
      const sm=b.querySelector('.t small'); if(sm) sm.textContent=open?'اضغط لطوي الدروس':'اضغط لعرض الدروس';
    });
    const find=id=>{ for(const s of list){ const i=(s.videos||[]).findIndex(x=>x.id===id); if(i>=0) return {s:s,i:i,v:s.videos[i]} } return null };
    const closeAll=()=>{ app.querySelectorAll('.vbox').forEach(b=>b.remove()); app.querySelectorAll('[data-play]').forEach(b=>b.textContent='تشغيل') };
    const refreshRows=(s)=>{ const P2=vprog(); (s.videos||[]).forEach(v=>{ const row=document.getElementById('vr-'+v.id); if(!row) return; const p=P2[v.id]||{}; const bar=row.querySelector('.vbar i'); if(bar) bar.style.width=(p.d?Math.min(100,Math.round(p.t/p.d*100)):0)+'%'; if(p.done&&!row.querySelector('.vdone')){ const vn=row.querySelector('.vn'); if(vn) vn.insertAdjacentHTML('beforeend',' <span class="vdone">✓</span>') } }) };
    const playAt=(s,i,auto)=>{
      const v=(s.videos||[])[i]; if(!v) return;
      const grp=document.getElementById('sf-'+s.id);
      if(grp&&grp.hidden){ grp.hidden=false; const hb=app.querySelector('.sumrow[data-g="'+s.id+'"]'); if(hb){ hb.setAttribute('aria-expanded','true'); const sm=hb.querySelector('.t small'); if(sm) sm.textContent='اضغط لطوي الدروس' } }
      const row=document.getElementById('vr-'+v.id); if(!row) return;
      const had=row.querySelector('.vbox');
      closeAll();
      if(had&&!auto) return;
      vsetlast(s.id,i);
      const box=document.createElement('div'); box.className='vbox';
      box.innerHTML='<video controls playsinline preload="metadata"></video><div class="verr" hidden>تعذّر تشغيل الفيديو. تأكد من اتصال الإنترنت وحاول مرة أخرى.</div><div class="vctl"><button class="btn s" data-nav="prev">السابق</button><button class="btn s" data-nav="next">التالي</button><span class="vsp"><button data-s="1">١×</button><button data-s="1.25">١٫٢٥×</button><button data-s="1.5">١٫٥×</button><button data-s="2">٢×</button></span></div><div class="vnow">'+esc(v.label||'')+': '+esc(v.title||'')+'</div><div class="vmeta">'+esc(v.pages||'')+' · '+AR(v.minutes||0)+' دقيقة</div>';
      row.appendChild(box);
      const pb=row.querySelector('[data-play]'); if(pb) pb.textContent='إغلاق';
      const el=box.querySelector('video');
      el.src=vidURL(v);
      const p=vprog()[v.id];
      el.onloadedmetadata=()=>{ if(p&&p.t&&!p.done&&p.t<el.duration-5) el.currentTime=p.t };
      el.onerror=()=>{ const e=box.querySelector('.verr'); if(e) e.hidden=false };
      let last=0;
      el.ontimeupdate=()=>{ const now=Date.now(); if(now-last<3000) return; last=now; const q=vprog(); q[v.id]=q[v.id]||{}; q[v.id].t=el.currentTime; q[v.id].d=el.duration; vsave(q) };
      el.onended=()=>{ const q=vprog(); q[v.id]={t:0,d:el.duration,done:true}; vsave(q);
        if(i<(s.videos||[]).length-1) playAt(s,i+1,true); else { closeAll(); refreshRows(s) } };
      box.querySelectorAll('[data-nav]').forEach(nb=>nb.onclick=()=>{ const d=nb.dataset.nav==='next'?1:-1; const j=i+d; if(j>=0&&j<(s.videos||[]).length) playAt(s,j,true) });
      box.querySelectorAll('.vsp button').forEach(sb=>sb.onclick=()=>{ el.playbackRate=parseFloat(sb.dataset.s); box.querySelectorAll('.vsp button').forEach(c=>c.classList.toggle('on',c===sb)) });
      el.play().catch(()=>{});
      if(auto){ try{ el.scrollIntoView({block:'center',behavior:'smooth'}) }catch(e){} }
    };
    app.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{ const p=find(b.dataset.play); if(!p) return; const row=document.getElementById('vr-'+p.v.id); if(row&&row.querySelector('.vbox')){ closeAll(); return } playAt(p.s,p.i,false) });
    app.querySelectorAll('[data-cont]').forEach(b=>b.onclick=()=>{ const s=list.find(x=>x.id===b.dataset.cont); if(!s) return; playAt(s,vlast(s.id),true) });
    app.querySelectorAll('[data-vdl]').forEach(b=>b.onclick=async()=>{
      const p=find(b.dataset.vdl); if(!p) return;
      const t0=b.textContent; b.disabled=true; b.textContent='جارٍ التنزيل…';
      try{
        const r=await fetch(vidURL(p.v)); if(!r.ok) throw new Error('x');
        const bl=await r.blob();
        const a=document.createElement('a');
        a.href=URL.createObjectURL(bl); a.download=String(p.v.file||p.v.id).split('/').pop();
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),6000);
        toast('تم تنزيل الفيديو، تقدر تتفرج عليه بدون نت');
      }catch(e){ toast('تعذر تنزيل الفيديو') }
      b.disabled=false; b.textContent=t0;
    });
  };
  if(vids===null){ app.innerHTML=head('شرح بالفيديو')+'<div class="wrap"><div class="vload">جارٍ التحميل…</div></div>'; pushBack(homeView); loadVids().then(paint); }
  else paint();
}
function fileRowHTML(f){
  return `<div class="file"><div class="n">${esc(f.title)}${f.uploaded_by?`<small>مرفوع بواسطة @${esc(f.uploaded_by)}</small>`:''}</div>
     <button class="btn p" data-r="${f.id}">قراءة</button><button class="btn s" data-d="${f.id}">تنزيل</button><div class="dv"><button class="btn" data-sv="${f.id}">حفظ على الجهاز</button><button class="btn" data-ob="${f.id}">فتح في المتصفح</button></div></div>`;
}
function wireFileRows(scope,list){
  const pick=id=>list.find(f=>f.id===id);
  const lab=f=>({t:subjLabel(f.subject)||SUMT});
  scope.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const f=pick(b.dataset.r); readFile(f,lab(f))});
  scope.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const f=pick(b.dataset.d); downloadFile(f,lab(f),b)});
  scope.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>saveDevice(pick(b.dataset.sv),b));
  scope.querySelectorAll('[data-ob]').forEach(b=>b.onclick=()=>openBrowser(pick(b.dataset.ob),b));
  dlIds().then(ids=>scope.querySelectorAll('[data-d]').forEach(b=>{ if(ids.has(b.dataset.d)){b.textContent='✓ محمّل';b.disabled=true} }));
}
function summariesView(){
  const list=files.filter(f=>isSumKey(f.subject));
  app.innerHTML = head(SUMT)+`<div class="wrap subjwrap s-sum">
   <div class="shead"><span class="si">${SUMI}</span><div class="sht"><b>${SUMT}</b><small>${list.length?nFiles(list.length)+' · ':''}ملخصات مقسّمة على المواد الخمسة</small></div></div>
   <div class="notice small">ملخصات مجانية لوجه الله، أعدّها الزملاء للمراجعة، ولا تغني عن الكتاب الجامعي المقرر.</div>
   ${SUMG.map(g=>{ const l=list.filter(f=>f.subject===g.k), sk=g.k.replace(SUMK,'');
     if(!l.length) return `<div class="subj soon s-${sk}"><span class="si">${SICO[sk]||''}</span><span class="tx"><span class="t">${esc(g.t)}</span><small>ملخصات المادة دي</small></span><span class="c">انتظرونا</span></div>`;
     return `<button class="subj s-${sk} sumrow" data-g="${sk}" aria-expanded="false"><span class="si">${SICO[sk]||''}</span><span class="tx"><span class="t">${esc(g.t)}<small>اضغط لعرض الملفات</small></span></span><span class="c">${nFiles(l.length)}</span></button>
      <div class="sumfiles" id="sf-${sk}" hidden>${l.map(fileRowHTML).join('')}</div>` }).join('')}
   </div>`;
  pushBack(()=>homeView());
  wireFileRows(app,list);
  app.querySelectorAll('.sumrow').forEach(b=>b.onclick=()=>{
    const box=document.getElementById('sf-'+b.dataset.g); if(!box) return;
    const open=box.hidden; box.hidden=!open; b.setAttribute('aria-expanded',open?'true':'false');
    const sm=b.querySelector('.t small'); if(sm) sm.textContent=open?'اضغط لطوي الملفات':'اضغط لعرض الملفات';
  });
}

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
  return `<div class="card tgcard"><div class="tgt">عندك سؤال أو مشكلة؟<small>كلّمنا على تليجرام وهنرد عليك بسرعة</small></div><a href="${esc(TG_LINK)}" target="_blank" rel="noopener" class="tgbtn">كلّمنا على تليجرام</a></div>` }
const nFiles=n=>n===1?'ملف واحد':n===2?'ملفان':n<=10?AR(n)+' ملفات':AR(n)+' ملفًا';
function subjCard(s){
  const n=files.filter(f=>f.subject===s.k).length;
  if(!n) return `<div class="subj soon s-${s.k}"><span class="si">${SICO[s.k]||''}</span><span class="tx"><span class="t">${esc(s.t)}</span><small>سيُضاف قريبًا إن شاء الله</small></span><span class="c">قريبًا</span></div>`;
  return `<button class="subj s-${s.k}" data-k="${s.k}"><span class="si">${SICO[s.k]||''}</span><span class="tx"><span class="t">${esc(s.t)}</span><small>ملفات المادة وامتحاناتها</small></span><span class="c">${nFiles(n)}</span></button>`;
}
/* تنبيه إخلاء المسؤولية: بلوك ثابت آخر الصفحة الرئيسية (بدون أي زرار أو تفاعل) */
function discCard(){ return `<section class="disc" aria-label="تنبيه">
   <div class="disc-h">تنبيه</div>
   <p class="disc-lead">هذا التطبيق مجهود شخصي تطوعي، مجاني لوجه الله، هدفه مساعدة الزملاء على المراجعة.</p>
   <ol class="disc-l">
    <li><span class="disc-n">١.</span><span class="disc-t">المحتوى لا يُغني عن الكتاب الجامعي المقرر ولا عن حضور المحاضرات، والمرجع عند أي خلاف هو المقرر الرسمي.</span></li>
    <li><span class="disc-n">٢.</span><span class="disc-t">المحتوى للاستخدام الدراسي الشخصي فقط، ويُمنع استخدامه أو توزيعه أو بيعه لأي غرض تجاري.</span></li>
    <li><span class="disc-n">٣.</span><span class="disc-t">الملفات مرفوعة بواسطة الزملاء، وقد تحتوي أخطاء؛ راجع الكتاب قبل الاعتماد عليها.</span></li>
    <li><span class="disc-n">٤.</span><span class="disc-t">القائم على التطبيق لا يتحمل أي مسؤولية عن أي ضرر أو خسارة ناتجة عن استخدام التطبيق أو الاعتماد على محتواه، والمسؤولية على المستخدم وحده.</span></li>
   </ol>
   <p class="disc-ok">باستخدامك التطبيق فأنت موافق على ما سبق.</p>
  </section>` }
function homeView(){
  const topBtns = '<button id="upnew" aria-label="ارفع ملف" title="ارفع ملف">'+UICO.up+'</button><button id="bell" aria-label="الإشعارات">🔔<span class="bdg" id="bdg"></span></button>'+(me.is_admin?'<button id="adm">الإدارة</button>':'')+'<button id="out">خروج</button>';
  app.innerHTML = head('جوهر', topBtns)+`<div class="wrap">
   ${(()=>{const l=lsget(lastKey(),null); if(!l||!files.find(x=>x.id===l.fid))return ''; const p=lsget(posKey(l.fid),1); return `<button class="subj cont" id="cont"><span class="si">${UICO.play}</span><span class="tx"><span class="t">متابعة القراءة<small>${esc(l.sname)} - ${esc(l.title)}${p>1?' (صفحة '+p+')':''}</small></span></button>`})()}
   <button class="subj ask" id="askb"><span class="si">${UICO.search}</span><span class="tx"><span class="t">اسأل جوهر<small>اكتب أي سؤال وهجيب لك الجواب من كتب المواد، مع اسم الملف ورقم الصفحة</small></span></button>
   ${tgCard()}
   <input type="search" id="srch" class="srch" placeholder="ابحث عن ملف أو مادة…">
   <div id="sres"></div>
   ${sumCard()}
   ${vidCard()}
   <div class="sechead"><h2>المواد</h2><span class="secn">${AR(SUBJECTS.length)} مواد · ${nFiles(files.filter(f=>!isSumKey(f.subject)).length)}</span></div>
   ${SUBJECTS.map(subjCard).join('')}
   <div class="sechead"><h2>حسابك</h2></div>
   <button class="subj util" id="dlb"><span class="si">${UICO.dl}</span><span class="tx"><span class="t">التنزيلات<small>الملفات المحفوظة على جهازك</small></span></span><span class="c" id="dlc">…</span></button>
   <button class="subj util" id="upb2"><span class="si">${UICO.up}</span><span class="tx"><span class="t">ملفاتي المرفوعة<small>الملفات اللي رفعتها وحالتها</small></span></span><span class="c" id="upc"></span></button>
   <button class="subj util" id="resb"><span class="si">${UICO.chart}</span><span class="tx"><span class="t">نتائجي في الامتحانات<small>كل محاولاتك ودرجاتها</small></span></button>
   <button class="subj util" id="msgb"><span class="si">${UICO.mail}</span><span class="tx"><span class="t">رسائلي وشكاواي<small>أرسل شكوى أو مشكلة أو اقتراح وشاهد رد الإدارة</small></span></span><span class="c" id="msgc"></span></button>
   <div class="card rate" id="rate"><div class="rt">قيّم جوهر</div><div class="stars" id="stars"><button data-s="1" aria-label="1 نجوم">★</button><button data-s="2" aria-label="2 نجوم">★</button><button data-s="3" aria-label="3 نجوم">★</button><button data-s="4" aria-label="4 نجوم">★</button><button data-s="5" aria-label="5 نجوم">★</button></div><textarea id="rc" rows="2" maxlength="1000" placeholder="رأيك أو تعليقك (اختياري)"></textarea><button class="btn p" id="rsave" style="width:100%;margin-top:8px">حفظ التقييم</button><div class="mh" id="rmsg"></div></div>
   <div class="card" id="pubr"></div>
   <div class="notice">${FILES_NOTICE}</div>
   <div class="credit">فكرة وإشراف: بهي الدين | Bahy El Din</div>
   ${discCard()}</div>`;
  app.querySelectorAll('.subj[data-k]').forEach(b=>b.onclick=()=>subjectView(b.dataset.k));
  const sumb=$('#sumb'); if(sumb) sumb.onclick=summariesView;
  const vidb=$('#vidb'); if(vidb) vidb.onclick=videosView;
  const upn=$('#upnew'); if(upn) upn.onclick=()=>uploadView();
  $('#out').onclick=async()=>{try{await sb.auth.signOut()}catch(e){} localStorage.removeItem('jw_me');me=null;authView()};
  $('#askb').onclick=()=>askHome();
  $('#dlb').onclick=downloadsView;
  $('#msgb').onclick=messagesView; $('#resb').onclick=myResultsView; $('#upb2').onclick=myUploadsView;
  sb.from('uploads').select('id',{count:'exact',head:true}).eq('user_id',me.id).then(r=>{const e=$('#upc'); if(e) e.textContent=(r.count!=null&&r.count>0)?AR(r.count)+' ملف':'لا شيء بعد'}).catch(()=>{});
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
    const hit=files.filter(f=>(subjLabel(f.subject)+' '+f.title).includes(q));
    r.innerHTML=hit.length?hit.map(f=>`<div class="file"><div class="n">${esc(subjLabel(f.subject))} - ${esc(f.title)}</div><button class="btn p" data-sr="${f.id}">قراءة</button></div>`).join(''):'<div class="notice small">لا نتائج</div>';
    r.querySelectorAll('[data-sr]').forEach(b=>b.onclick=()=>{const f=files.find(x=>x.id===b.dataset.sr);readFile(f,{t:subjLabel(f.subject)})})};
  dlList().then(l=>{const e=$('#dlc'); if(e) e.textContent=l.length?l.length+' ملفات':'لا شيء بعد'}).catch(()=>{});
  if(me.is_admin) $('#adm').onclick=adminView;
}
function subjectView(k){
  const s=SUBJECTS.find(x=>x.k===k), list=files.filter(f=>f.subject===k);
  app.innerHTML = head(s.t)+`<div class="wrap subjwrap s-${s.k}">
   <div class="shead"><span class="si">${SICO[s.k]||''}</span><div class="sht"><b>${esc(s.t)}</b><small>${nFiles(list.length)} · امتحانات المادة وأجزاء الكتاب</small></div></div>
   <button class="subj ask" id="asksub"><span class="si">${UICO.search}</span><span class="tx"><span class="t">اسأل جوهر في المادة دي<small>اسأل أي سؤال وهجيب لك أقرب الكلام من ملفات ${esc(s.t)}</small></span></button>
   <div class="vtabs" role="tablist" aria-label="أقسام المادة">
     <button class="vtab on" data-vt="files" role="tab" aria-selected="true">${UICO.book}الملفات<span class="vc">${AR(list.length)}</span></button>
     <button class="vtab" data-vt="exams" role="tab" aria-selected="false">${UICO.exam}اختبر نفسك<span class="vc" id="vxc">…</span></button>
   </div>
   <div class="vpane" id="vp-files">
   <div class="sechead"><h2>الملفات</h2><span class="secn">${nFiles(list.length)}</span></div>
   ${list.map(f=>`<div class="file"><div class="n">${esc(f.title)}${f.uploaded_by?`<small>مرفوع بواسطة @${esc(f.uploaded_by)}</small>`:''}</div>
     <button class="btn p" data-r="${f.id}">قراءة</button><button class="btn s" data-d="${f.id}">تنزيل</button><div class="dv"><button class="btn" data-sv="${f.id}">حفظ على الجهاز</button><button class="btn" data-ob="${f.id}">فتح في المتصفح</button></div></div>`).join('')||'<div class="notice">لا توجد ملفات في هذه المادة بعد، ستُضاف قريبًا إن شاء الله.</div>'}
   </div>
   <div class="vpane" id="vp-exams" hidden>
   <div class="sechead" id="testhead"><h2>اختبر نفسك</h2><span class="secn">${esc(s.t)}</span></div>
   <div class="notice small" id="testhint">امتحانات المادة دي بس: الأول والثاني والسريع والشامل، وامتحانات أجزاء الكتاب، بنفس التصحيح والتلميحات والنتائج.</div>
   <div id="testsec"><div id="testcomp"></div><div id="testparts"></div></div>
   </div>
   </div>`;
  pushBack(()=>homeView());
  $('#asksub').onclick=()=>askHome(k);
  const vtabs=app.querySelectorAll('[data-vt]');
  const showTab=n=>{ vtabs.forEach(b=>{const on=b.dataset.vt===n; b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false')});
    const pf=$('#vp-files'), pe=$('#vp-exams'); if(pf)pf.hidden=n!=='files'; if(pe)pe.hidden=n!=='exams';
    if(n==='exams'){ const t=$('#testhead'); if(t&&t.scrollIntoView) t.scrollIntoView({block:'start'}) } };
  vtabs.forEach(b=>b.onclick=()=>showTab(b.dataset.vt));
  const done=()=>{ const box=$('#testsec'); const has=box&&box.querySelector('.exam');
    if(!has){ const tb=app.querySelector('[data-vt="exams"]'); if(tb) tb.style.display='none'; showTab('files'); return }
    const c=$('#vxc'); if(c) c.textContent=AR(box.querySelectorAll('.exam').length) };
  Promise.all([examCard(k,s),partsSection(k,s)]).then(done,done);
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>readFile(list.find(f=>f.id===b.dataset.r),s));
  app.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>saveDevice(list.find(f=>f.id===b.dataset.sv),b));
  app.querySelectorAll('[data-ob]').forEach(b=>b.onclick=()=>openBrowser(list.find(f=>f.id===b.dataset.ob),b));
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>downloadFile(list.find(f=>f.id===b.dataset.d),s,b));
  dlIds().then(ids=>app.querySelectorAll('[data-d]').forEach(b=>{ if(ids.has(b.dataset.d)){b.textContent='✓ محمّل';b.disabled=true} }));
}

/* ---------- رفع ملف من زرار الهيدر ---------- */
function uploadTargets(){ return SUBJECTS.map(s=>({k:s.k,t:s.t})).concat(SUMG.map(g=>({k:g.k,t:SUMT+' · '+g.t}))) }
function uploadView(){
  const opts=uploadTargets();
  app.innerHTML = head('ارفع ملف')+`<div class="wrap">
   <div class="notice small">اختار المادة أو القسم اللي الملف يتبعه. PDF فقط، أقصى ٢٠ ميجا، و٣ ملفات في اليوم. الملف مايظهرش لباقي الطلبة غير بعد مراجعة الإدارة.</div>
   <div class="card">
    <label>المادة أو القسم</label>
    <select id="upk">${opts.map(o=>`<option value="${o.k}">${esc(o.t)}</option>`).join('')}</select>
    <label>الملف (PDF)</label>
    <input id="upf" type="file" accept="application/pdf,.pdf" hidden>
    <button class="btn" id="uppick" style="width:100%">اختار ملف PDF</button>
    <div id="upname" style="font-size:13px;color:var(--mut);margin-top:6px;text-align:center"></div>
    <div class="err" id="uperr"></div>
    <button class="btn p" id="upgo" style="width:100%;margin-top:6px">رفع الملف</button>
   </div>
   <button class="subj util" id="mylist"><span class="si">${UICO.up}</span><span class="tx"><span class="t">ملفاتي المرفوعة<small>حالة كل ملف رفعته وسبب الرفض لو حصل</small></span></span></button>
   </div>`;
  pushBack(()=>homeView());
  $('#mylist').onclick=myUploadsView;
  $('#uppick').onclick=()=>$('#upf').click();
  $('#upf').onchange=()=>{ const f=$('#upf').files&&$('#upf').files[0], n=$('#upname'); if(n) n.textContent=f?f.name:'' };
  const e=$('#uperr'), go=$('#upgo');
  go.onclick=async()=>{
    e.textContent='';
    const k=$('#upk').value, f=$('#upf').files&&$('#upf').files[0];
    if(!f){ e.textContent='اختار ملف PDF الأول'; return }
    if(!/\.pdf$/i.test(f.name)){ e.textContent='الملف لازم يكون PDF'; return }
    if(f.size>20971520){ e.textContent='أقصى حجم ٢٠ ميجا'; return }
    go.disabled=true; go.textContent='جارٍ الرفع…';
    const path=`${me.id}/${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}.pdf`;
    const up=await sb.storage.from('uploads').upload(path,f,{contentType:'application/pdf'});
    if(up.error){ e.textContent='فشل الرفع: '+up.error.message; go.disabled=false; go.textContent='رفع الملف'; return }
    const ins=await sb.from('uploads').insert({subject:k,title:f.name.replace(/\.pdf$/i,''),file_name:f.name,storage_path:path,size_bytes:f.size});
    if(ins.error){ try{ await sb.storage.from('uploads').remove([path]) }catch(x){}
      const m=String(ins.error.message||'');
      e.textContent=m.includes('DAILY_LIMIT')?'وصلت الحد: ٣ ملفات في اليوم':m.includes('TOO_BIG')?'الملف أكبر من ٢٠ ميجا':m.includes('NOT_PDF')?'الملف لازم يكون PDF':'تعذر الحفظ، حاول تاني';
      go.disabled=false; go.textContent='رفع الملف'; return }
    go.disabled=false; go.textContent='رفع الملف'; $('#upf').value=''; const un=$('#upname'); if(un) un.textContent='';
    toast('تم رفع الملف، هيظهر بعد مراجعة الإدارة');
    setTimeout(()=>myUploadsView(),900);
  };
}
/* ---------- student uploads (waiting list until an admin approves) ---------- */
async function myUploadsView(){
  app.innerHTML=head('ملفاتي المرفوعة')+'<div class="wrap"><div class="vload" style="color:var(--mut)">جارٍ التحميل…</div></div>';
  pushBack(()=>homeView());
  let rows=[];
  try{ const r=await sb.from('uploads').select('*').eq('user_id',me.id).order('created_at',{ascending:false}); rows=r.data||[] }catch(e){}
  const subjName=k=>subjLabel(k)||k;
  const st=x=>x.status==='approved'?'<span class="st ok">منشور</span>':x.status==='rejected'?'<span class="st no">مرفوض</span>':'<span class="st wait">قيد المراجعة</span>';
  const dt=x=>{ try{ return new Date(x).toLocaleDateString('ar-EG',{day:'numeric',month:'short'}) }catch(e){ return '' } };
  $('.wrap').innerHTML=`<div class="notice small">أقصى ٣ ملفات في اليوم، PDF وبحد ٢٠ ميجا. الملف مايظهرش لباقي الطلبة غير بعد موافقة الإدارة، وهنا بتشوف حالته وسبب الرفض لو حصل.</div>
   ${rows.length?rows.map(x=>`<div class="file up"><div class="n"><b>${esc(x.title||x.file_name)}</b><small>${esc(subjName(x.subject))} · ${fmtSize(x.size_bytes)} · ${dt(x.created_at)}</small>${x.status==='rejected'&&x.reject_reason?`<small class="rj">سبب الرفض: ${esc(x.reject_reason)}</small>`:''}</div>${st(x)}</div>`).join(''):'<div class="notice">لسه مارفعتش أي ملف. من الصفحة الرئيسية اضغط زرار الرفع اللي فوق جنب الجرس، واختار المادة أو القسم.</div>'}`;
}
async function adminUploads(){
  const w=$('#adup'); if(!w) return; w.innerHTML='<div class="ad-load">…</div>';
  let rows=[];
  try{ const r=await sb.from('uploads').select('*').order('created_at',{ascending:false}); rows=r.data||[] }catch(e){}
  const ids=[...new Set(rows.map(x=>x.user_id))];
  let pf={}; if(ids.length){ try{ const p=await sb.from('profiles').select('id,name,username').in('id',ids); (p.data||[]).forEach(u=>pf[u.id]=u) }catch(e){} }
  const subjName=k=>subjLabel(k)||k;
  const dt=x=>{ try{ return new Date(x).toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) }catch(e){ return '' } };
  const pend=rows.filter(x=>x.status==='pending'), other=rows.filter(x=>x.status!=='pending');
  const row=x=>{ const u=pf[x.user_id]||{}; return `<div class="ad-up">
    <div class="au-n"><b>${esc(x.title||x.file_name)}</b><small>${esc(u.name||'')}${u.username?' · @'+esc(u.username):''} · ${esc(subjName(x.subject))} · ${fmtSize(x.size_bytes)} · ${dt(x.created_at)}</small>${x.status==='rejected'&&x.reject_reason?`<small class="rj">سبب الرفض: ${esc(x.reject_reason)}</small>`:''}</div>
    <div class="au-b"><button class="btn s" data-open="${x.id}">فتح</button>${x.status==='pending'?`<button class="btn p" data-ok="${x.id}">موافقة</button><button class="btn" data-no="${x.id}">رفض</button>`:`<span class="st ${x.status==='approved'?'ok':'no'}">${x.status==='approved'?'منشور':'مرفوض'}</span>`}</div></div>` };
  w.innerHTML=(pend.length?pend.map(row).join(''):'<div class="notice small">مفيش ملفات مستنية مراجعة.</div>')+(other.length?'<div class="sechead"><h2>تمت مراجعتها</h2><span class="secn">'+AR(other.length)+'</span></div>'+other.slice(0,50).map(row).join(''):'');
  w.querySelectorAll('[data-open]').forEach(b=>b.onclick=async()=>{ const x=rows.find(r=>r.id===b.dataset.open); if(!x) return;
    const sg=await sb.storage.from('uploads').createSignedUrl(x.storage_path,600);
    if(sg.error){ toast('تعذر فتح الملف'); return } window.open(sg.data.signedUrl,'_blank') });
  w.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{ const x=rows.find(r=>r.id===b.dataset.ok); if(!x) return;
    if(!await askc('نشر الملف للطلبة في «'+subjName(x.subject)+'»؟')) return;
    b.disabled=true; b.textContent='…';
    const dl=await sb.storage.from('uploads').download(x.storage_path);
    if(dl.error){ toast('تعذر تنزيل الملف'); b.disabled=false; b.textContent='موافقة'; return }
    const path=`${x.subject}/${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}.pdf`;
    const up=await sb.storage.from('files').upload(path,dl.data,{contentType:'application/pdf'});
    if(up.error){ toast('تعذر النشر'); b.disabled=false; b.textContent='موافقة'; return }
    const mx=Math.max(0,...files.filter(f=>f.subject===x.subject).map(f=>f.sort));
    const u=pf[x.user_id]||{};
    const ins=await sb.from('files').insert({subject:x.subject,title:x.title||x.file_name,path,sort:mx+1,uploaded_by:u.username||null});
    if(ins.error){ try{ await sb.storage.from('files').remove([path]) }catch(e){} toast('تعذر الحفظ'); b.disabled=false; b.textContent='موافقة'; return }
    await sb.from('uploads').update({status:'approved',reviewed_by:me.id,reviewed_at:new Date().toISOString()}).eq('id',x.id);
    toast('تم النشر، ظهر الملف في المادة'); await loadFiles(); adminUploads(); });
  w.querySelectorAll('[data-no]').forEach(b=>b.onclick=async()=>{ const x=rows.find(r=>r.id===b.dataset.no); if(!x) return;
    const why=(window.prompt('اكتب سبب الرفض (هيظهر للطالب):')||'').trim();
    if(!why){ toast('الرفض محتاج سبب مكتوب'); return }
    await sb.from('uploads').update({status:'rejected',reject_reason:why,reviewed_by:me.id,reviewed_at:new Date().toISOString()}).eq('id',x.id);
    toast('تم الرفض'); adminUploads(); });
}

/* ---------- exams (multiple choice, graded on the server) ---------- */
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const exName=sub=>{const pm=String(sub).match(/^(.*)p(\d+)$/); if(pm){const bb=(SUBJECTS.find(x=>x.k===pm[1])||{}).t||pm[1];return bb+' - الجزء '+AR(+pm[2])} const b=sub.replace(/[2345]$/,''),t=(SUBJECTS.find(x=>x.k===b)||{}).t||b;return t+(sub.endsWith('2')?' - الامتحان الثاني':sub.endsWith('3')?' - امتحان سريع':sub.endsWith('4')?' - الامتحان الشامل':' - الامتحان الأول')};
async function examCard(k,s){
  if(!document.querySelector('#testcomp')) return;
  const keys=[k,k+'2',k+'3',k+'4',k+'5'];
  let exs=[],rows=[];
  try{
    const r=await sb.from('exams').select('subject,title,questions').in('subject',keys);
    exs=(r.data||[]).sort((a,b)=>((b.questions||[]).length-(a.questions||[]).length)||(a.subject<b.subject?-1:1));
    if(exs.length){ const q=await sb.from('exam_results').select('subject,score,correct,total,created_at').in('subject',keys).eq('user_id',me.id).order('created_at',{ascending:false}); rows=q.data||[] }
  }catch(e){}
  const w=document.querySelector('#testcomp'); if(!w) return;
  const st=exStats(rows);
  const compExam=exs.find(x=>x.subject===k+'5'&&((x.questions||[]).length>0));
  const comp=compExam?rows.filter(x=>x.subject===k+'5'):[];
  const done=!!compExam&&comp.some(x=>x.score>=PASS_DONE);
  const bestDone=comp.length?Math.max.apply(null,comp.map(x=>x.score)):-1;

  /* شارات */
  const badges=[
    {ok:rows.length>0,t:'أول امتحان',i:'🎓'},
    {ok:rows.some(x=>x.score>=90),t:'٩٠٪ أو أكثر',i:'⭐'},
    {ok:rows.length>=5,t:'خمس محاولات',i:'🔥'}
  ];
  const bw=document.createElement('div'); bw.className='badges';
  bw.innerHTML=badges.map(b=>`<span class="bdg2 ${b.ok?'on':''}"><i>${b.i}</i>${b.t}</span>`).join('');
  w.appendChild(bw);

  /* حالة «خلصت المادة» */
  if(done){
    const dc=document.createElement('div'); dc.className='donecard';
    dc.innerHTML=`<span class="dci">✓</span><div class="dct"><b>خلصت المادة</b><small>اعتمدت بامتحان الإتمام بأفضل درجة ${AR(bestDone)} / ١٠٠، مش محتاج تراجعها من الأول. راجع بس اللي أخطأت فيه.</small></div>`;
    w.appendChild(dc);
  }else if(comp.length){
    const dc=document.createElement('div'); dc.className='donecard soon';
    dc.innerHTML=`<span class="dci">…</span><div class="dct"><b>فاضل امتحان الإتمام</b><small>أفضل درجة ${AR(bestDone)} / ١٠٠ — محتاج ${AR(PASS_DONE)} / ١٠٠ عشان تعتمد إنك خلصت المادة.</small></div>`;
    w.appendChild(dc);
  }

  /* تحدي اليوم */
  const ready=exs.filter(x=>(x.questions||[]).length>0);
  if(ready.length){
    const day=Math.floor(Date.now()/864e5);
    const pool=ready.filter(x=>x.subject!==k+'5'); const pick=(pool.length?pool:ready)[day%(pool.length||ready.length)];
    const dly=document.createElement('div'); dly.className='daily';
    dly.innerHTML=`<div class="dl-t"><b>تحدي اليوم</b><small>${esc(pick.title||'امتحان')} · ${AR((pick.questions||[]).length)} سؤالًا · ${exLbl(pick.subject)}</small></div><button class="btn exbtn" id="dlyb">خد التحدي</button>`;
    w.appendChild(dly);
    dly.querySelector('#dlyb').onclick=()=>examView(pick.subject,s,pick);
  }

  /* مجموعة الامتحانات الشاملة */
  const g=document.createElement('details'); g.className='xgroup'; g.open=true;
  g.innerHTML=`<summary><span class="xg-t">امتحانات شاملة</span><span class="xg-n">${AR(exs.length||0)} امتحانات</span></summary><div class="xg-b"><p class="xg-d">امتحان على المادة كلها، والأصعب أولًا: ٥٠ سؤالًا، ثم ٣٠، ثم ٢٥، ثم ٢٠، ثم ١٠.</p></div>`;
  const body=g.querySelector('.xg-b');
  if(!compExam){
    const d=document.createElement('div'); d.className='exam soon';
    d.innerHTML=`<span class="exi">${UICO.exam}</span><div class="n"><b>امتحان الإتمام · ٥٠ سؤالًا</b><small>قريبًا إن شاء الله</small></div>`;
    body.appendChild(d);
  }
  exs.forEach(ex=>{
    const o=st[ex.subject], n=(ex.questions||[]).length;
    const d=document.createElement('div'); d.className='exam'+(done&&ex.subject===k+'5'?' ok':'');
    d.innerHTML=`<span class="exi">${UICO.exam}</span><div class="n"><b>${esc(ex.title||'امتحان الكتاب')}</b><small>${exLbl(ex.subject)} · ${AR(n)} سؤالًا${exMeta(o)}</small></div><button class="btn exbtn">${o?'إعادة':'ابدأ'}</button>`;
    d.querySelector('button').onclick=()=>examView(ex.subject,s,ex); body.appendChild(d);
  });
  w.appendChild(g);
}
/* ---------- book-part exams (10 questions per 50-page part) ---------- */
const partNo=sub=>{const m=String(sub).match(/p(\d+)$/); return m?+m[1]:0};
async function partsSection(k,s){
  let exs=[],lasts={};
  try{
    const r=await sb.from('exams').select('subject,title,questions').like('subject',k+'p%');
    exs=(r.data||[]).sort((a,b)=>partNo(a.subject)-partNo(b.subject));
    if(exs.length){ const q=await sb.from('exam_results').select('subject,score,correct,total,created_at').like('subject',k+'p%').eq('user_id',me.id).order('created_at',{ascending:false}); (q.data||[]).forEach(x=>{ if(!lasts[x.subject]) lasts[x.subject]=x }) }
  }catch(e){}
  const w=document.querySelector('#testparts'); if(!exs.length||!w) return;
  const g=document.createElement('details'); g.className='xgroup';
  g.innerHTML=`<summary><span class="xg-t">امتحانات أجزاء الكتاب</span><span class="xg-n">${AR(exs.length)} امتحانات</span></summary><div class="xg-b"><p class="xg-d">ذاكر جزءًا من الكتاب ثم امتحن عليه وحده: ١٠ أسئلة من صفحات الجزء.</p></div>`;
  const body=g.querySelector('.xg-b');
  exs.forEach(ex=>{
    const last=lasts[ex.subject]||null, n=(ex.questions||[]).length;
    const d=document.createElement('div'); d.className='exam';
    d.innerHTML=`<span class="exi" aria-hidden="true">${UICO.book}</span><div class="n">${esc(ex.title||'امتحان جزء من الكتاب')}<small>${AR(n)} أسئلة من الجزء${last?' · آخر درجة '+AR(last.score)+'/١٠٠':''}</small></div><button class="btn exbtn">${last?'إعادة':'ابدأ'}</button>`;
    d.querySelector('button').onclick=()=>examView(ex.subject,s,ex,k); body.appendChild(d);
  });
  w.appendChild(g);
}
async function examView(k,s,ex,backTo){
  const Q=ex.questions||[], ans=new Array(Q.length).fill(null), hints={};
  let att=null, left=3;
  try{ const r=await sb.rpc('start_exam',{p_subject:k}); if(r.error||!r.data) throw r.error||1; att=r.data.attempt; left=r.data.hints_left }catch(e){ toast('تعذر بدء الامتحان، تأكد من الاتصال'); return }
  const secs=Math.max(5,Q.length)*60;
  let remain=secs, pts=0, streak=0, topStreak=0, done=false, tm=null;
  app.innerHTML=head(ex.title||'امتحان')+`<div class="wrap">
   <div class="notice small">اختر إجابة واحدة لكل سؤال، وكل إجابة تُقفل بعد اختيارها. لديك ٣ تلميحات فقط. مؤقت الامتحان دقيقة لكل سؤال، وعند انتهاء الوقت يُسلَّم تلقائيًا.</div>
   <div class="exprog" id="xp"></div>
   ${Q.map((q,i)=>`<div class="card xq" id="xq${i}"><div class="xt"><b>${AR(i+1)}.</b> ${esc(q.q)}</div>${(q.o||[]).map((o,j)=>`<label class="xo"><input type="radio" name="q${i}" value="${j}"><span>${esc(o)}</span></label>`).join('')}<button class="btn s xh" data-h="${i}">💡 مساعدة</button><div class="xhint" id="xh${i}"></div></div>`).join('')}
   <div class="err" id="xe"></div>
   <button class="btn p" id="xs" style="width:100%;margin-bottom:24px">إنهاء وتسليم</button></div>`;
  const mmss=t=>AR(Math.floor(t/60))+':'+AR(('0'+(t%60)).slice(-2));
  const prog=()=>{ const c=ans.filter(a=>a!==null).length, e=$('#xp'); if(!e) return;
    e.innerHTML=`<span class="xp-i">أجبت ${AR(c)} من ${AR(Q.length)}</span><span class="xp-t ${remain<=60?'low':''}">الوقت ${mmss(remain)}</span><span class="xp-s">نقاط ${AR(pts)} · سلسلة ${AR(streak)}${streak>=3?' 🔥':''}</span>` };
  prog();
  tm=setInterval(()=>{ if(!document.querySelector('#xp')||!document.querySelector('#xs')){ clearInterval(tm); return } remain--; prog(); if(remain<=0){ clearInterval(tm); toast('انتهى وقت الامتحان، جاري التسليم'); submit(true) } },1000);
  const exBack=async()=>{ if(ans.some(a=>a!==null)&&!await askc('الخروج يلغي إجاباتك. متأكد؟')){ pushBack(exBack,true); return } clearInterval(tm); subjectView(backTo||k.replace(/[2345]$/,'')) };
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
    if(d.ok){ streak++; topStreak=Math.max(topStreak,streak); pts+=10+Math.min(streak,5)*2 } else { streak=0 }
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
  const submit=async(auto)=>{
    if(done) return;
    const un=ans.filter(a=>a===null).length;
    if(!auto&&un&&!await askc('لم تُجب عن '+AR(un)+' سؤال. تسليم الامتحان الآن؟'))return;
    done=true; clearInterval(tm);
    const btn=$('#xs'); if(btn){btn.disabled=true}
    const xe=$('#xe'); if(xe) xe.textContent='';
    let r; try{ r=await sb.rpc('submit_exam',{p_attempt:att,p_answers:ans}) }catch(e){ r={error:e} }
    if(r.error||!r.data){ done=false; if(xe) xe.textContent='تعذر التسليم، تأكد من الاتصال وحاول مرة أخرى'; if(btn) btn.disabled=false; return }
    const data=Object.assign({},r.data,{pts,bestStreak:topStreak});
    examResult(k,s,ex,data,backTo);
  };
  $('#xs').onclick=()=>submit(false);
}
function confetti(card){ if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c=document.createElement('div'); c.className='cf'; const cols=['var(--ok)','#e0a800','#d9534f','#2a7de1','#8e44ad','#16a085']; for(let t=0;t<18;t++){ const p=document.createElement('i'); p.style.setProperty('--x',(Math.random()*260-130)+'px'); p.style.setProperty('--y',(-40-Math.random()*80)+'px'); p.style.setProperty('--r',(Math.random()*720-360)+'deg'); p.style.background=cols[t%cols.length]; p.style.animationDelay=(Math.random()*.15)+'s'; c.appendChild(p) } card.appendChild(c); setTimeout(()=>c.remove(),1500) }
function cheer(sc){ return sc>=90?'ما شاء الله، أداءٌ متميّز! أنت على أتمّ الاستعداد، فواصل بثباتك وتفوّقك.':sc>=75?'أحسنت! مستوى جيد جدًا، وبمراجعة يسيرة للأخطاء ستبلغ الإتقان بإذن الله.':sc>=60?'نتيجة طيبة وأساس متين. راجع مواضع الخطأ وأعد المحاولة، وستجد التقدم واضحًا.':sc>=50?'بداية مشجّعة، وأنت على الطريق الصحيح. مزيد من المراجعة وستتحسن نتيجتك بإذن الله.':'لا تحزن، فهذه محاولة للتعلّم لا حكم نهائي. راجع الكتاب بهدوء وأعد الامتحان، فالمثابرة تصنع الفارق.' }
function examResult(k,s,ex,res,backTo){
  const Q=ex.questions||[], wrong=(res.review||[]).filter(x=>x.a!==x.k);
  const col=res.score>=85?'var(--ok)':res.score>=60?'var(--warn)':'var(--bad)';
  app.innerHTML=head('نتيجة الامتحان')+`<div class="wrap">
   <div class="card xres"><div class="xs" style="color:${col}">${AR(res.score)} <small>/ ١٠٠</small></div><div>${AR(res.correct)} إجابة صحيحة من ${AR(res.total)}</div><div class="xcheer">${cheer(res.score)}</div></div>
   ${res.pts!=null?`<div class="xpts">نقاطك في هذه المحاولة: <b>${AR(res.pts)}</b> · أطول سلسلة إجابات صحيحة: <b>${AR(res.bestStreak||0)}</b></div>`:''}
   <div id="rlb"></div>
   ${(res.score>=PASS_DONE&&/[2345]$/.test(k)&&k.endsWith('5'))?`<div class="donecard"><span class="dci">✓</span><div class="dct"><b>خلصت المادة</b><small>اعتمدت بامتحان الإتمام. مش محتاج تراجع المادة من الأول تاني.</small></div></div>`:''}
   <div class="row2"><button class="btn p" id="xr">إعادة الامتحان</button></div>
   <h2>${wrong.length?'الأسئلة التي أخطأت فيها أو تركتها':'ممتاز، كل الإجابات صحيحة'}</h2>
   ${wrong.map(x=>{const q=Q[x.i]||{o:[]};return `<div class="card xq"><div class="xt"><b>${AR(x.i+1)}.</b> ${esc(q.q)}</div>
     <div class="xw">${x.a===null?'لم تُجب':'إجابتك: '+esc(q.o[x.a])}</div><div class="xc">الصحيح: ${esc(q.o[x.k])}</div>${x.n?`<div class="xn">${esc(x.n)}</div>`:''}</div>`}).join('')}
   </div>`;
  replaceBack(()=>subjectView(backTo||k.replace(/[2345]$/,''))); $('#xr').onclick=()=>examView(k,s,ex,backTo);
  (async()=>{
    const box=$('#rlb'); if(!box) return;
    let mine=[]; try{ const r=await sb.from('exam_results').select('score,created_at').eq('user_id',me.id).eq('subject',k).order('created_at',{ascending:false}); mine=r.data||[] }catch(e){}
    let html='';
    if(mine.length>1){ const prev=mine.slice(1).map(x=>x.score), pb=Math.max.apply(null,prev), diff=res.score-pb;
      html+=`<div class="pbest">أفضل درجة قبلها: <b>${AR(pb)}</b> · ${diff>0?'تحسنت '+AR(diff)+' درجة':diff<0?'أقل بـ'+AR(-diff)+' درجة':'نفس الدرجة'} · دي المحاولة رقم ${AR(mine.length)}</div>` }
    let rows=[]; try{ const r=await sb.from('exam_results').select('score,user_id,profiles(username)').eq('subject',k).order('score',{ascending:false}).limit(300); rows=r.data||[] }catch(e){}
    const by={}; rows.forEach(x=>{ const u=x.profiles&&x.profiles.username; if(!u) return; if(by[u]==null||x.score>by[u]) by[u]=x.score });
    const list=Object.keys(by).map(u=>({u,s:by[u]})).sort((x,y)=>y.s-x.s);
    if(list.length>=2){
      const rank=list.findIndex(x=>x.u===me.username)+1;
      html+=`<div class="lb"><div class="lb-h">أفضل ١٠ في هذا الامتحان${rank?` · ترتيبك ${AR(rank)} من ${AR(list.length)}`:''}</div>`+
        list.slice(0,10).map((x,i)=>`<div class="lb-r${x.u===me.username?' me':''}"><span class="lb-i">${AR(i+1)}</span><span class="lb-u">${esc(x.u)}</span><b>${AR(x.s)}</b></div>`).join('')+
        `<div class="lb-f">بأسماء المستخدمين فقط، بدون أي بيانات شخصية.</div></div>`;
    }
    if(box.isConnected) box.innerHTML=html;
  })();
}
async function myResultsView(){
  app.innerHTML=head('نتائجي')+'<div class="wrap"><div class="vload" style="color:var(--mut)">…</div></div>';
  pushBack(()=>homeView());
  let d=[],err=null; try{ const r=await sb.from('exam_results').select('subject,score,correct,total,hints_used,created_at').eq('user_id',me.id).order('created_at',{ascending:false}); d=r.data||[]; err=r.error }catch(e){err=e}
  if(err){ $('.wrap').innerHTML='<div class="notice">تعذر التحميل، حاول لاحقًا</div>'; return }
  const grade=sc=>sc>=85?['ممتاز','var(--ok)','لا تحتاج سوى مراجعة خفيفة قبل الامتحان']:sc>=75?['جيد جداً','var(--ok)','تحتاج مراجعة خفيفة لمواضع الخطأ']:sc>=65?['جيد','var(--warn)','تحتاج مراجعة متوسطة لبعض الأجزاء']:sc>=50?['مقبول','var(--warn)','تحتاج مذاكرة جادة ومراجعة شاملة للمادة']:sc>=30?['ضعيف','var(--bad)','تحتاج إعادة مذاكرة المادة كاملة']:['ضعيف جداً','var(--bad)','ابدأ مذاكرة المادة من البداية'];
  const by={}; d.filter(r=>!/p\d+$/.test(r.subject)).forEach(r=>{const b=r.subject.replace(/[2345]$/,'');const o=by[b]=by[b]||{n:0,t:0,best:0};o.n++;o.t+=r.score;o.best=Math.max(o.best,r.score)});
  const assess=SUBJECTS.filter(s=>by[s.k]).map(s=>{const o=by[s.k],g=grade(o.best);return `<div class="file"><div class="n">${esc(s.t)}<small style="display:block;font-weight:400;color:var(--mut)">${AR(o.n)} ${o.n===1?'محاولة':'محاولات'} · متوسط ${AR(Math.round(o.t/o.n))} / ١٠٠ · التقييم على أساس أفضل درجة</small><small style="display:block;font-weight:400;color:var(--mut)">${g[2]}</small></div><b style="color:${g[1]}">${g[0]}<small style="display:block;font-weight:400">${AR(o.best)} / ١٠٠</small></b></div>`}).join('');
  const doneK=[...new Set(d.filter(r=>/5$/.test(r.subject)&&r.score>=PASS_DONE&&!/p\d+$/.test(r.subject)).map(r=>r.subject.replace(/5$/,'')))];
  const doneLine=doneK.length?`<div class="donecard"><span class="dci">✓</span><div class="dct"><b>خلصت ${AR(doneK.length)} ${doneK.length===1?'مادة':'مواد'}</b><small>${doneK.map(x=>esc((SUBJECTS.find(s=>s.k===x)||{}).t||x)).join(' · ')}</small></div></div>`:'';
  $('.wrap').innerHTML=doneLine+(assess?'<h2>تقييم مستواك في المواد</h2>'+assess+'<h2>كل المحاولات</h2>':'')+(d.length?d.map(r=>`<div class="file"><div class="n">${esc(exName(r.subject))}<small style="display:block;font-weight:400;color:var(--mut)">${fmt(r.created_at)}</small></div><b>${AR(r.score)} / ١٠٠</b><span style="color:var(--mut)">${AR(r.correct)}/${AR(r.total)} · تلميحات: ${AR(r.hints_used||0)}</span></div>`).join(''):'<div class="notice">لم تُجرِ أي امتحان بعد. ستجد الامتحان داخل كل مادة.</div>');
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
  app.innerHTML=head('الإشعارات')+'<div class="wrap"><div class="vload" style="color:var(--mut)">…</div></div>';
  pushBack(()=>homeView());
  const items=await bellItems(); const seen=lsget(bellKey(),Date.now());
  lsset(bellKey(),Date.now());
  const ic={file:'📄',exam:'📝',note:'📢'}, lb={file:'ملف جديد',exam:'امتحان',note:'إشعار'};
  const w=$('.wrap'); if(!w) return;
  w.innerHTML=items.length?items.map((x,i)=>{const sj=subjLabel(x.subject);const nw=new Date(x.ts).getTime()>seen;
    return `<button class="file bit${nw?' new':''}" data-i="${i}"><span class="bi">${ic[x.t]}</span><span class="n">${esc(x.title)}<small style="display:block;font-weight:400;color:var(--mut)">${lb[x.t]}${sj?' · '+esc(sj):''} · ${fmt(x.ts)}</small>${x.t==='note'&&x.body?`<span class="nb">${esc(x.body)}</span>`:''}</span>${nw?'<span class="nd">جديد</span>':''}</button>`}).join(''):'<div class="notice">لا توجد إشعارات</div>';
  w.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const x=items[+b.dataset.i], s=SUBJECTS.find(q=>q.k===x.subject);
    if(x.t==='file'&&x.f) readFile(x.f,s||{t:subjLabel(x.subject)}); else if(s) subjectView(x.subject); else if(x.t==='note') return; else homeView() });
}
async function downloadsView(){
  app.innerHTML=head('التنزيلات')+'<div class="wrap"><div class="vload" style="color:var(--mut)">…</div></div>';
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

/* ---------- الوضع الليلي ---------- */
const THKEY='jw_theme';
const isDark=()=>document.documentElement.getAttribute('data-theme')==='dark';
function applyTheme(dark){
  document.documentElement.setAttribute('data-theme',dark?'dark':'light');
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content',dark?'#0d1513':'#0a3a38');
  document.querySelectorAll('#thm').forEach(b=>{ b.innerHTML=TH_ICON(dark); b.setAttribute('aria-pressed',dark?'true':'false') });
}
function setTheme(dark){ applyTheme(dark); lsset(THKEY,dark?'dark':'light') }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#thm'); if(!b) return; const d=!isDark(); setTheme(d); toast(d?'الوضع الليلي':'الوضع النهاري') });
applyTheme(lsget(THKEY,'light')==='dark');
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
   <h2>رسائلي</h2><div id="ml"><div class="vload" style="color:var(--mut)">جارٍ التحميل…</div></div></div>`;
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
  {k:'up',t:'الملفات المرفوعة',i:'📥'},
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
  const rows=(data||[]).map(r=>`<tr><td data-l="الاسم">${esc(r.profiles?r.profiles.name:'؟')}</td><td data-l="المستخدم" dir="ltr">${esc(r.profiles?r.profiles.username:'')}</td><td data-l="المادة">${esc(exName(r.subject))}</td><td data-l="الدرجة">${AR(r.score)} / ١٠٠ <small style="color:var(--mut)">(${AR(r.correct)}/${AR(r.total)})</small></td><td data-l="تلميحات">${AR(r.hints_used||0)}</td><td data-l="التاريخ">${fmt(r.created_at)}</td></tr>`).join('');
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
  app.innerHTML=head('الإدارة')+'<div class="wrap ad"><div class="vload" style="color:var(--mut)">جارٍ التحميل…</div></div>';
  pushBack(async()=>{await loadFiles();homeView()});
  const {data:st,error}=await sb.rpc('admin_stats');
  if(error){toast('غير مسموح');return}
  const per=st.per_file||[], people=st.people||[];
  const subjName=k=>subjLabel(k)||k;
  const active24=people.filter(p=>p.last_open&&Date.now()-new Date(p.last_open).getTime()<864e5).length;
  const peopleRows=arr=>arr.map(p=>`<tr><td data-l="الاسم">${esc(p.name)}</td><td data-l="المستخدم" dir="ltr">${esc(p.username)}</td><td data-l="التسجيل">${fmt(p.created_at)}</td><td data-l="آخر فتح">${fmt(p.last_open)}</td><td data-l="مرات الفتح">${AR(p.opens)}</td></tr>`).join('')||'<tr><td colspan="5">لا أحد بعد</td></tr>';
  const sortPeople=m=>people.slice().sort((a,b)=> m==='active' ? ((new Date(b.last_open||0).getTime()||0)-(new Date(a.last_open||0).getTime()||0)) : ((new Date(b.created_at||0).getTime()||0)-(new Date(a.created_at||0).getTime()||0)));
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
     <div class="ad-f"><label>المادة</label><select id="us">${SUBJECTS.map(s=>`<option value="${s.k}">${esc(s.t)}</option>`).join('')}<optgroup label="${SUMT}">${SUMG.map(g=>`<option value="${g.k}">${SUMT} · ${esc(g.t)}</option>`).join('')}</optgroup></select></div>
     <div class="ad-f"><label>عنوان الملف</label><input id="ut" type="text" maxlength="80" placeholder="مثال: ملخص المحاضرة الأولى"></div>
     <div class="ad-f"><label>الملف (PDF)</label><input id="uf" type="file" accept="application/pdf"></div>
     <div class="err" id="ue"></div>
     <button class="btn p ad-wide" id="ub">رفع الملف</button>
    </div>
    <div class="ad-tblwrap"><table class="ad-tbl"><thead><tr><th>المادة</th><th>الملف</th><th>تنزيل</th><th>قراءة</th><th></th></tr></thead><tbody>
     ${per.map(r=>`<tr><td data-l="المادة">${esc(subjName(r.subject))}</td><td data-l="الملف">${esc(r.title)}</td><td data-l="تنزيل">${AR(r.downloads)}</td><td data-l="قراءة">${AR(r.reads)}</td><td data-l=""><button class="btn d ad-xs" data-del="${r.id}">حذف</button></td></tr>`).join('')||'<tr><td colspan="5">لا ملفات</td></tr>'}
    </tbody></table></div>
   </section>

   <section class="ad-sec" data-p="up" hidden>
    ${adH('الملفات المرفوعة','كل ملف رفعه طالب بيستنى مراجعتك. مفيش ملف بيظهر للطلبة غير لما توافق عليه.','<button class="btn s" id="upreload">تحديث</button>')}
    <div id="adup"><div class="ad-load">…</div></div>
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
    <div class="ad-f" style="max-width:320px;margin:0 0 12px"><label>الترتيب</label><select id="psort"><option value="new">الأحدث تسجيلًا</option><option value="active">الأحدث فتحًا للتطبيق</option></select></div>
    <div class="ad-tblwrap"><table class="ad-tbl"><thead><tr><th>الاسم</th><th>المستخدم</th><th>التسجيل</th><th>آخر فتح</th><th>فتح</th></tr></thead><tbody id="ptb">
     ${peopleRows(sortPeople('new'))}
    </tbody></table></div>
   </section>`;

  const loaders={over:adMini,rate:adminRatings,msg:adminMessages,exam:adminExams,files:()=>{},up:adminUploads,note:()=>{},admins:adAdmins,people:()=>{}};
  const show=k=>{
    adTab=k;
    app.querySelectorAll('.ad-tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===k));
    app.querySelectorAll('.ad-sec').forEach(s=>{ s.hidden=s.dataset.p!==k });
    (loaders[k]||(()=>{}))();
    try{ window.scrollTo({top:0,behavior:'smooth'}) }catch(e){}
  };
  app.querySelectorAll('.ad-tab').forEach(b=>b.onclick=()=>show(b.dataset.tab));
  show(adTab);
  const ps=$('#psort'); if(ps) ps.onchange=()=>{ const tb=$('#ptb'); if(tb) tb.innerHTML=peopleRows(sortPeople(ps.value)) };
  adMini();

  $('#rreload').onclick=adminRatings; $('#mreload').onclick=adminMessages; $('#upreload').onclick=adminUploads;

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

/* ---------- accepted-upload notice ---------- */
async function checkUpNotices(){
  if(!me||!me.id) return;
  var rows=[];
  try{ var r=await sb.from('uploads').select('id,title,subject,status').eq('user_id',me.id).eq('status','approved'); rows=r.data||[] }catch(e){ return }
  if(!rows.length) return;
  var seen={}; try{ seen=JSON.parse(localStorage.getItem('jw_upok')||'{}')||{} }catch(e){ seen={} }
  var fresh=rows.filter(function(x){return !seen[x.id]});
  if(!fresh.length) return;
  var old=document.querySelector('#upok'); if(old) old.remove();
  var box=document.createElement('div'); box.id='upok'; box.className='upok';
  var tt=document.createElement('div'); tt.className='upok-t';
  var b=document.createElement('b'); b.textContent='تم قبول الملف اللي أرسلته';
  tt.appendChild(b);
  fresh.forEach(function(x){ var s=document.createElement('small'); s.textContent=(x.title||'ملف')+(subjLabel(x.subject)?' · '+subjLabel(x.subject):''); tt.appendChild(s) });
  var xb=document.createElement('button'); xb.className='upok-x'; xb.type='button'; xb.setAttribute('aria-label','إغلاق'); xb.textContent='✕';
  xb.onclick=function(){ fresh.forEach(function(f){seen[f.id]=1}); try{localStorage.setItem('jw_upok',JSON.stringify(seen))}catch(e){}; box.remove() };
  box.appendChild(tt); box.appendChild(xb); document.body.appendChild(box);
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
  checkUpNotices();
  loadVids();
}
if('serviceWorker' in navigator){
  const hadCtl=!!navigator.serviceWorker.controller; let rl=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(hadCtl&&!rl&&!document.querySelector('.xq,#pages')){rl=true;location.reload()} });
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{ r.update().catch(()=>{}); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) r.update().catch(()=>{}) }) }).catch(()=>{});
}
boot();
