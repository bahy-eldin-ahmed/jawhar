/* ===== «اسأل جوهر» — بحث في نصوص الكتب داخل المتصفح، بلا أي خدمة خارجية ===== */

const IDX_URL = k => 'ask-' + k + '.json';
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

/* ---------- تطبيع النص العربي ---------- */
const DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

function norm(s) {
  return String(s)
    .replace(DIAC, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064A')
    .replace(/[^\u0621-\u064Aa-zA-Z0-9]+/g, ' ')
    .toLowerCase()
    .trim();
}

const STOP = new Set(('من في علي عن الي ان انه انها ما لا لم لن هل هو هي هم هما انا نحن انت كان كانت يكون تكون هذا هذه هذان ذلك تلك هؤلاء التي الذي الذين اللذان مع او ثم قد كل بعض غير بين عند حتي الا لكن لكنه كما منذ خلال بعد قبل حول دون سوي اي ايه ماذا كيف لماذا متي اين نعم كذلك ايضا به بها بهم فيه فيها عليه عليها منه منها له لها لهم وهو وهي وهذا وهذه وفي وعلي كذلك هناك هنا فان فانه شيء شئ').split(/\s+/).map(norm));

function stem(w) {
  if (w.length <= 3) return w;
  if (/^(وال|بال|كال|فال)/.test(w) && w.length > 5) w = w.slice(3);
  else if (/^لل/.test(w) && w.length > 4) w = w.slice(2);
  else if (/^ال/.test(w) && w.length > 4) w = w.slice(2);
  else if ('وفبلك'.indexOf(w[0]) >= 0 && w.length > 4) w = w.slice(1);
  for (const suf of ['ها', 'هم', 'هن', 'كم', 'نا', 'ات', 'ون', 'ين', 'ية', 'ه', 'ي']) {
    if (w.length - suf.length >= 3 && w.slice(-suf.length) === suf) {
      w = w.slice(0, -suf.length);
      break;
    }
  }
  return w;
}

function tokens(s) {
  const out = [];
  for (let w of norm(s).split(' ')) {
    if (!w || STOP.has(w)) continue;
    w = stem(w);
    if (w.length < 2 || STOP.has(w)) continue;
    out.push(w);
  }
  return out;
}

/* ---------- تحميل الفهرس مادة مادة (lazy) ---------- */
export function buildIndex(o) {
  const passages = [];
  for (const d of o.d) {
    for (const g of d.g) {
      const nx = norm(g[1]).split(' ').map(stem).join(' ');
      passages.push({ p: d.p, t: d.t, s: o.k, pg: g[0], x: g[1], nx: ' ' + nx + ' ', dl: nx ? nx.split(' ').length : 0 });
    }
  }
  return { k: o.k, n: o.n, passages };
}
const _idx = new Map();

function loadSubject(k, indexUrl) {
  if (_idx.has(k)) return _idx.get(k);
  const job = (async () => {
    const url = indexUrl ? await indexUrl(k) : IDX_URL(k);
    const r = await fetch(url);
    if (!r.ok) throw new Error('index ' + k);
    return buildIndex(await r.json());
  })();
  _idx.set(k, job);
  job.catch(() => _idx.delete(k));
  return job;
}

/* ---------- البحث ---------- */
function occ(hay, term) {
  const k = ' ' + term + ' ', out = [];
  let i = -1, n = 0;
  while ((i = hay.indexOf(k, i + 1)) >= 0) { n++; if (out.length < 50) out.push(i); }
  return n;
}

export function searchIndexes(list, query) {
  const qs = tokens(query);
  const uniq = [...new Set(qs)];
  if (!uniq.length) return { hits: [], uniq };
  const k1 = 1.4, b = 0.72;
  const df = new Map(uniq.map(t => [t, 0]));
  const cands = [];
  let N = 0, tot = 0;
  for (const ix of list) {
    for (const p of ix.passages) {
      N++; tot += p.dl || 1;
      const tfs = new Array(uniq.length);
      let matched = 0;
      for (let i = 0; i < uniq.length; i++) {
        const c = occ(p.nx, uniq[i]);
        tfs[i] = c;
        if (c) { matched++; df.set(uniq[i], df.get(uniq[i]) + 1); }
      }
      if (matched) cands.push({ p, tfs, matched });
    }
  }
  if (!N) return { hits: [], uniq };
  const avgdl = tot / N;
  const idf = uniq.map(t => Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5)));
  const need = uniq.length <= 2 ? uniq.length : Math.max(2, Math.ceil(uniq.length * 0.4));
  const phrase = qs.length > 1 ? ' ' + norm(query).split(' ').map(stem).join(' ') + ' ' : '';
  const pairs = [];
  for (let i = 0; i + 1 < qs.length; i++) pairs.push(' ' + qs[i] + ' ' + qs[i + 1] + ' ');
  const hits = [];
  for (const c of cands) {
    if (c.matched < need) continue;
    if (uniq.length === 1 && df.get(uniq[0]) > N * 0.35) continue;
    let sc = 0;
    for (let i = 0; i < uniq.length; i++) {
      const tf = c.tfs[i];
      if (!tf) continue;
      sc += idf[i] * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (c.p.dl || 1) / avgdl));
    }
    if (phrase && c.p.nx.indexOf(phrase) >= 0) sc *= 2.2;
    let pr = 0;
    for (const pr2 of pairs) if (c.p.nx.indexOf(pr2) >= 0) pr++;
    if (pr) sc *= 1 + 0.22 * Math.min(pr, 3);
    const refs = (c.p.x.match(/\(ص/g) || []).length;
    if (refs >= 2) sc *= 0.6; else if (refs === 1) sc *= 0.88;
    if (c.p.x.length < 110) sc *= 0.85;
    hits.push({ p: c.p.p, t: c.p.t, s: c.p.s, pg: c.p.pg, x: c.p.x, score: sc, matched: c.matched });
  }
  hits.sort((a, b) => b.score - a.score || b.matched - a.matched);
  const perDoc = new Map(), out = [];
  for (const h of hits) {
    const n = perDoc.get(h.p) || 0;
    if (n >= 2) continue;
    perDoc.set(h.p, n + 1);
    out.push(h);
    if (out.length >= 6) break;
  }
  return { hits: out, uniq };
}

/* ---------- زرار الرجوع في التليفون ---------- */
let _askPop = null;
function askHistory(onBack) {
  if (_askPop) { window.removeEventListener('popstate', _askPop); _askPop = null; }
  try { history.pushState({ jw: 'ask' }, '', location.href); } catch (e) {}
  _askPop = () => {
    const vx = document.getElementById('vx');
    if (vx) { vx.click(); try { history.pushState({ jw: 'ask' }, '', location.href); } catch (e) {} return; }
    window.removeEventListener('popstate', _askPop);
    _askPop = null;
    if (onBack) onBack();
  };
  window.addEventListener('popstate', _askPop);
}

/* ---------- الواجهة ---------- */
function hl(txt, qtok, esc) {
  const set = new Set(qtok);
  return esc(txt).replace(/[\u0621-\u064Aa-zA-Z0-9\u064B-\u065F]+/g, w => {
    const t = tokens(w);
    return t.some(x => set.has(x)) ? '<mark>' + w + '</mark>' : w;
  });
}

export function askView(deps) {
  const { app, head, esc, SUBJECTS, files, readFile, toast, onBack } = deps;
  const startSubj = deps.subject && SUBJECTS.some(s => s.k === deps.subject) ? deps.subject : 'all';
  const st = { subj: startSubj, log: [], busy: false };
  const EXAMPLES = ['الحجز على الثمار', 'عقد الوكالة', 'الحساب الجاري', 'شروط التنفيذ في مواجهة الغير'];

  app.innerHTML = head('اسأل جوهر') + `<div class="wrap ask">
    <div class="notice small">اكتب سؤالك في أي مسألة من كتب المواد، وهجيب لك أقرب الكلام من الكتب نفسها: نص المقطع، واسم الملف، ورقم الصفحة، وزرار يفتح الصفحة دي في الكتاب. البحث بيحصل في كتب المواد اللي في التطبيق بس.</div>
    <div class="chips" id="chips"></div>
    <div class="asklog" id="asklog"></div>
    <form class="askbar" id="askbar" autocomplete="off">
      <input id="askq" type="text" placeholder="اكتب سؤالك هنا…" maxlength="200" autocomplete="off" enterkeyhint="send">
      <button class="btn p" id="asksend" type="submit">اسأل</button>
    </form></div>`;

  const $ = s => app.querySelector(s);
  const logEl = $('#asklog'), chipsEl = $('#chips'), input = $('#askq');

  const chipList = [{ k: 'all', t: 'كل المواد' }].concat(SUBJECTS.map(s => ({ k: s.k, t: s.t })));
  function paintChips() {
    chipsEl.innerHTML = chipList.map(c => `<button class="chip${st.subj === c.k ? ' on' : ''}" data-k="${c.k}">${esc(c.t)}</button>`).join('');
    chipsEl.querySelectorAll('.chip').forEach(b => b.onclick = () => { st.subj = b.dataset.k; paintChips(); input.focus(); });
  }

  const scopeName = () => st.subj === 'all' ? 'كتب المواد' : ((SUBJECTS.find(s => s.k === st.subj) || {}).t || 'المادة');

  function emptyHTML() {
    return `<div class="aempty"><div class="aei">💬</div><p>اسأل عن أي مسألة في الكتب، ولو مش عارف تبدأ منين جرّب واحد من دول:</p>
      <div class="exs">${EXAMPLES.map(e => `<button class="ex" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div></div>`;
  }

  function hitHTML(h, i, qtok) {
    const body = h.x.length > 520 ? h.x.slice(0, 520).replace(/\s+\S*$/, '') + '…' : h.x;
    return `<div class="hit">
      <div class="hx">${hl(body, qtok, esc)}</div>
      <div class="hm">📄 ${esc(h.t)} · صفحة ${AR(h.pg)}</div>
      <button class="btn s hb" data-open="${i}">افتح الصفحة</button></div>`;
  }

  function msgHTML(m, qi) {
    if (m.role === 'q') return `<div class="bubble q">${esc(m.text)}</div>`;
    if (m.loading) return `<div class="bubble a load"><span class="spinner"></span> بجيب كتب ${esc(scopeName())} وأدور…</div>`;
    if (m.err) return `<div class="bubble a"><div class="aerr">${esc(m.err)}</div></div>`;
    if (!m.hits.length) return `<div class="bubble a"><p>مفيش نتيجة واضحة لسؤالك في ${esc(m.scope)}.</p>
      <p class="amut">جرّب كلمات أقل أو أوضح، أو اكتب اسم المسألة زي ما هي في الكتاب (مثلًا «الحجز على الثمار» أو «عقد الوكالة»)، أو غيّر المادة من فوق.</p></div>`;
    return `<div class="bubble a"><p class="aintro">${m.hits.length === 1 ? 'لقيت مقطع واحد قريب من سؤالك:' : 'لقيت ' + AR(m.hits.length) + ' مقاطع قريبة من سؤالك:'}</p>
      ${m.hits.map((h, i) => hitHTML(h, qi + ':' + i, m.tokens)).join('')}
      <p class="amut">المقاطع دي من ${esc(m.scope)} — اضغط «افتح الصفحة» تشوفها في الكتاب نفسه.</p></div>`;
  }

  function paint(scroll) {
    logEl.innerHTML = st.log.length ? st.log.map((m, i) => msgHTML(m, i)).join('') : emptyHTML();
    logEl.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { input.value = b.dataset.ex; ask(b.dataset.ex); });
    logEl.querySelectorAll('[data-open]').forEach(b => b.onclick = () => {
      const [mi, hi] = b.dataset.open.split(':').map(Number);
      const m = st.log[mi];
      if (!m || !m.hits[hi]) return;
      const h = m.hits[hi], f = files.find(x => x.path === h.p);
      if (!f) { toast('الملف مش موجود دلوقتي، حدّث الصفحة وحاول تاني'); return; }
      const s = SUBJECTS.find(x => x.k === f.subject) || { t: '' };
      readFile(f, s, h.pg);
    });
    if (scroll) window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  async function ask(q) {
    q = String(q || '').trim();
    if (!q || st.busy) return;
    st.busy = true;
    input.value = '';
    st.log.push({ role: 'q', text: q });
    const pend = { role: 'a', loading: true };
    st.log.push(pend);
    paint(true);
    const keys = st.subj === 'all' ? SUBJECTS.map(s => s.k) : [st.subj];
    try {
      const idxs = await Promise.all(keys.map(k => loadSubject(k, deps.indexUrl)));
      const r = searchIndexes(idxs, q);
      pend.loading = false;
      pend.hits = r.hits;
      pend.tokens = r.uniq;
      pend.scope = scopeName();
    } catch (e) {
      pend.loading = false;
      pend.err = 'تعذر تحميل كتب البحث. اتأكد من الاتصال بالإنترنت وحاول تاني.';
    }
    st.busy = false;
    paint(true);
    input.focus();
  }

  $('#askbar').onsubmit = e => { e.preventDefault(); ask(input.value); };
  paintChips();
  paint(false);
  input.focus();
  askHistory(onBack);
  if (deps.autoAsk) ask(deps.autoAsk);
}
