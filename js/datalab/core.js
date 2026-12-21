/* Data Lab : socle commun aux 7 démonstrations (onglets, commandes, canevas, panneau d'explications).
   Chaque module (js/datalab/<id>.js) est chargé à la première ouverture et s'enregistre avec DL.register({...}).
   Tous les calculs sont faits ici, dans le navigateur, sur des données fictives générées localement. */
(() => {
  const A = window.APP, { esc, $ } = A;
  const root = $('#datalab'); if (!root) return;
  const L3 = o => (o && typeof o === 'object') ? (o[A.lang] ?? o.fr) : o;
  const T = (fr, en, ar) => ({ fr, en, ar });

  /* ---------- textes de l'interface ---------- */
  const UI = {
    run: T('Lancer', 'Run', 'تشغيل'), pause: T('Pause', 'Pause', 'إيقاف مؤقت'), step: T('Pas à pas', 'Step', 'خطوة'), reset: T('Réinitialiser', 'Reset', 'إعادة'),
    speed: T('Vitesse', 'Speed', 'السرعة'), explain: T('Explication', 'Explanation', 'الشرح'), pseudo: T('Pseudo-code', 'Pseudo-code', 'شيفرة زائفة'), python: T('Python', 'Python', 'Python'),
    copy: T('Copier', 'Copy', 'نسخ'), copied: T('Copié', 'Copied', 'تم النسخ'), modules: T('Modules du Data Lab', 'Data Lab modules', 'وحدات مختبر البيانات'), pick: T('Démonstration', 'Demo', 'العرض'), more: T('Explication, pseudo-code et Python', 'Explanation, pseudo-code and Python', 'الشرح والشيفرة الوصفية وبايثون'),
    done: T('Terminé', 'Done', 'انتهى'), ready: T('Prêt', 'Ready', 'جاهز'), running: T('En cours…', 'Running…', 'جارٍ…'), loading: T('Chargement du module…', 'Loading module…', 'جارٍ تحميل الوحدة…'),
    loadErr: T('Le module n\'a pas pu se charger.', 'The module could not load.', 'تعذّر تحميل الوحدة.'), status: T('État', 'Status', 'الحالة'),
    fake: T('Données fictives générées dans votre navigateur', 'Fictitious data generated in your browser', 'بيانات وهمية مولّدة في متصفحك'),
  };

  /* ---------- outils partagés par les modules ---------- */
  function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const fmt = (x, d = 2) => Number.isFinite(x) ? x.toLocaleString(A.locale(), { minimumFractionDigits: d, maximumFractionDigits: d }) : '–';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  /* séries des graphiques : --k1…--k8 du thème (tableau modifié sur place, partagé par les modules) */
  const PAL = A.themes.series();

  /* canevas net (haute densité), coordonnées logiques en pixels CSS, redimensionné automatiquement */
  function canvas(host, ratio = .62, min = 260, max = 520) {
    const cv = document.createElement('canvas'); cv.className = 'dl-cv'; host.appendChild(cv);
    const o = { cv, g: cv.getContext('2d'), w: 0, h: 0, onresize: null };
    const fit = () => {
      const w = Math.max(200, host.clientWidth), h = Math.round(Math.min(max, Math.max(min, w * ratio)));
      const d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; cv.style.height = h + 'px'; o.g.setTransform(d, 0, 0, d, 0, 0); o.w = w; o.h = h; o.onresize && o.onresize();
    };
    new ResizeObserver(() => { if (Math.abs(host.clientWidth - o.w) > 1) fit(); }).observe(host); fit();
    /* position du pointeur en coordonnées logiques */
    o.at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left), (e.clientY - b.top)]; };
    return o;
  }
  /* cadre de nuage de points : données dans [0,1]², marge pour les axes */
  function plot(o, pad = 26) {
    return {
      x: v => pad + v * (o.w - pad * 2), y: v => o.h - pad - v * (o.h - pad * 2),
      ix: px => (px - pad) / (o.w - pad * 2), iy: py => (o.h - pad - py) / (o.h - pad * 2), pad,
      grid(g) { g.strokeStyle = A.c('cyan', .1); g.lineWidth = 1; for (let i = 0; i <= 10; i++) { const X = this.x(i / 10), Y = this.y(i / 10); g.beginPath(); g.moveTo(X, this.y(0)); g.lineTo(X, this.y(1)); g.moveTo(this.x(0), Y); g.lineTo(this.x(1), Y); g.stroke(); } g.strokeStyle = A.c('ink', .35); g.strokeRect(this.x(0), this.y(1), this.x(1) - this.x(0), this.y(0) - this.y(1)); }
    };
  }
  function el(tag, attrs = {}, html = '') { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) k === 'class' ? e.className = v : e.setAttribute(k, v); if (html) e.innerHTML = html; return e; }
  /* commandes de formulaire standard */
  function range(host, { id, label, min, max, step = 1, value, fmt: f = v => v, on }) {
    const w = el('div', { class: 'dl-f' }); const i = el('input', { type: 'range', id, min, max, step, value });
    const lab = el('label', { for: id }); const out = el('output', { for: id });
    const set = () => { lab.textContent = L3(label); out.textContent = f(+i.value); };
    i.addEventListener('input', () => { set(); on && on(+i.value); }); w.append(lab, out, i); host.appendChild(w); set();
    return { input: i, get v() { return +i.value; }, set v(x) { i.value = x; set(); }, relabel: set };
  }
  function seg(host, { label, opts, value, on }) {
    const w = el('div', { class: 'dl-f' }); const lab = el('span', { class: 'dl-lab' }); const s = el('div', { class: 'seg', role: 'group' });
    let cur = value;
    const draw = () => { lab.textContent = L3(label); s.setAttribute('aria-label', L3(label)); s.innerHTML = opts.map(o => `<button type="button" data-v="${o.v}" aria-pressed="${o.v === cur}">${esc(L3(o.t))}</button>`).join(''); };
    s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.v; draw(); on && on(cur); });
    w.append(lab, s); host.appendChild(w); draw();
    return { get v() { return cur; }, set v(x) { cur = x; draw(); }, relabel: draw };
  }
  function button(host, label, on, cls = 'btn alt') { const b = el('button', { type: 'button', class: cls }); const set = () => b.textContent = L3(label); set(); b.addEventListener('click', on); host.appendChild(b); return { el: b, relabel: set }; }

  window.DL = { reg: {}, register(m) { this.reg[m.id] = m; }, T, L3, rng, gauss, fmt, PAL, canvas, plot, el, range, seg, button, css };

  /* ---------- liste des modules ---------- */
  const MODS = [
    { id: 'kmeans', c: 'var(--k1)', t: T('K-Means', 'K-Means', 'K-Means'), s: T('Regroupement non supervisé', 'Unsupervised clustering', 'تجميع غير مُوجَّه') },
    { id: 'knn', c: 'var(--k2)', t: T('KNN', 'KNN', 'KNN'), s: T('Classification par voisinage', 'Nearest-neighbour classification', 'تصنيف بالجيران') },
    { id: 'linreg', c: 'var(--k3)', t: T('Régression linéaire', 'Linear regression', 'الانحدار الخطي'), s: T('Moindres carrés et descente de gradient', 'Least squares and gradient descent', 'المربعات الصغرى والانحدار التدرّجي') },
    { id: 'tree', c: 'var(--k4)', t: T('Arbre de décision', 'Decision tree', 'شجرة القرار'), s: T('Gini, entropie et surapprentissage', 'Gini, entropy and overfitting', 'جيني والإنتروبيا والإفراط في التعلّم') },
    { id: 'confusion', c: 'var(--k5)', t: T('Matrice de confusion', 'Confusion matrix', 'مصفوفة الالتباس'), s: T('Précision, rappel, F1', 'Precision, recall, F1', 'الدقة والاستدعاء وF1') },
    { id: 'apriori', c: 'var(--k6)', t: T('Apriori', 'Apriori', 'Apriori'), s: T('Règles d\'association', 'Association rules', 'قواعد الارتباط') },
    { id: 'bi', c: 'var(--k7)', t: T('Mini tableau de bord BI', 'Mini BI dashboard', 'لوحة ذكاء أعمال مصغّرة'), s: T('Indicateurs, tendances, export', 'KPIs, trends, export', 'مؤشرات واتجاهات وتصدير') },
  ];

  root.innerHTML = `<label class="dl-pick"><span id="dlPickL"></span><select id="dlPick"></select></label>
  <div class="dl-tabs" role="tablist"></div>
  <div class="dl-body">
    <div class="dl-main">
      <div class="dl-head"><h2 id="dlTitle"></h2><p class="small" id="dlSub"></p></div>
      <div class="dl-stage" id="dlStage"></div>
      <div class="dl-bar" id="dlBar">
        <div class="dl-play"><button type="button" class="btn" data-a="run"></button><button type="button" class="btn alt" data-a="step"></button><button type="button" class="btn alt" data-a="reset"></button></div>
        <div class="dl-f dl-speed"><label for="dlSpeed"></label><input type="range" id="dlSpeed" min="1" max="10" value="4"></div>
        <p class="dl-status" role="status" aria-live="polite"></p>
      </div>
      <div class="dl-ctl" id="dlCtl"></div>
      <div class="dl-kpi sim-kpi" id="dlKpi" aria-live="polite"></div>
    </div>
    <aside class="dl-side">
      <details class="dl-more" open><summary id="dlMoreS"></summary>
      <div class="dl-ptabs" role="tablist"><button type="button" role="tab" data-p="explain"></button><button type="button" role="tab" data-p="pseudo"></button><button type="button" role="tab" data-p="python"></button></div>
      <div class="dl-pane" id="dlPane" role="tabpanel"></div>
      </details>
    </aside>
  </div>`;
  const tabs = root.querySelector('.dl-tabs'), stage = $('#dlStage'), ctlBox = $('#dlCtl'), kpi = $('#dlKpi'), bar = $('#dlBar'), pane = $('#dlPane'), status = root.querySelector('.dl-status'), speed = $('#dlSpeed');
  let cur = null, inst = null, pTab = 'explain', playing = false, timer = 0, relabels = [];

  function drawTabs() {
    tabs.setAttribute('aria-label', L3(UI.modules));
    /* sélecteur compact des 7 modules (affiché sur mobile à la place des onglets) */
    const pick = $('#dlPick'); $('#dlPickL').textContent = L3(UI.pick); $('#dlMoreS').textContent = L3(UI.more);
    pick.innerHTML = MODS.map(m => `<option value="${m.id}"${m.id === cur ? ' selected' : ''}>${esc(L3(m.t))} · ${esc(L3(m.s))}</option>`).join('');
    tabs.innerHTML = MODS.map(m => `<button type="button" role="tab" id="dlt-${m.id}" aria-selected="${m.id === cur}" tabindex="${m.id === cur ? 0 : -1}" style="--c:${m.c}"><b>${esc(L3(m.t))}</b><small>${esc(L3(m.s))}</small></button>`).join('');
  }
  $('#dlPick').addEventListener('change', e => open(e.target.value, true));
  /* sur petit écran, l'explication et le code sont repliés au départ */
  if (matchMedia('(max-width:860px)').matches) root.querySelector('.dl-more').open = false;
  tabs.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) open(b.id.slice(4), true); });
  tabs.addEventListener('keydown', e => {
    if (!/Arrow(Left|Right)|Home|End/.test(e.key)) return; e.preventDefault();
    const i = MODS.findIndex(m => m.id === cur), rtl = document.dir === 'rtl', n = MODS.length;
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + ((e.key === 'ArrowRight') !== rtl ? 1 : -1) + n) % n;
    open(MODS[j].id, true).then(() => $('#dlt-' + MODS[j].id)?.focus());
  });

  function labels() {
    bar.querySelector('[data-a=run]').textContent = L3(playing ? UI.pause : UI.run);
    bar.querySelector('[data-a=step]').textContent = L3(UI.step);
    bar.querySelector('[data-a=reset]').textContent = L3(UI.reset);
    bar.querySelector('label').textContent = L3(UI.speed);
    root.querySelectorAll('.dl-ptabs [data-p]').forEach(b => { b.textContent = L3(UI[b.dataset.p]); b.setAttribute('aria-selected', b.dataset.p === pTab); });
  }
  function drawPane() {
    const m = DL.reg[cur]; if (!m) return;
    root.querySelectorAll('.dl-ptabs [data-p]').forEach(b => b.setAttribute('aria-selected', b.dataset.p === pTab));
    if (pTab === 'explain') pane.innerHTML = `<div class="dl-explain">${L3(m.explain)}</div><p class="tag-sim small">${esc(L3(UI.fake))}</p>`;
    else { const code = pTab === 'pseudo' ? L3(m.pseudo) : m.python; pane.innerHTML = `<div class="dl-code"><button type="button" class="dl-copy">${esc(L3(UI.copy))}</button><pre dir="ltr"><code>${esc(code)}</code></pre></div>`; }
  }
  root.querySelector('.dl-ptabs').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; pTab = b.dataset.p; drawPane(); });
  pane.addEventListener('click', e => { const b = e.target.closest('.dl-copy'); if (!b) return; const code = pane.querySelector('code').textContent; navigator.clipboard?.writeText(code).then(() => { b.textContent = L3(UI.copied); setTimeout(() => b.textContent = L3(UI.copy), 1400); }); });

  /* ---------- lecture : Lancer / Pause / Pas à pas / Réinitialiser ---------- */
  const setStatus = s => status.textContent = `${L3(UI.status)} : ${L3(s)}`;
  function stop() { playing = false; clearTimeout(timer); labels(); }
  function tick() {
    if (!playing || !inst) return;
    if (document.hidden) { timer = setTimeout(tick, 400); return; }
    const more = inst.step();
    if (more === false) { stop(); setStatus(UI.done); return; }
    timer = setTimeout(tick, Math.round(1400 / (+speed.value * (A.motion() ? 1 : .8)) ** 1.15));
  }
  bar.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a || !inst) return;
    if (a === 'run') { if (playing) { stop(); setStatus(UI.ready); } else { playing = true; labels(); setStatus(UI.running); tick(); } }
    if (a === 'step') { stop(); const more = inst.step(); setStatus(more === false ? UI.done : UI.ready); }
    if (a === 'reset') { stop(); inst.reset(); setStatus(UI.ready); }
  });

  /* ---------- API passée à chaque module ---------- */
  function ctx(m) {
    return {
      stage, ctl: ctlBox, T, L3,
      kpi(list) { kpi.innerHTML = list.map(k => `<div><span>${esc(L3(k.k))}</span><b${k.cls ? ` class="${k.cls}"` : ''}>${esc(k.v)}</b></div>`).join(''); },
      status: setStatus, stop, relabel(f) { relabels.push(f); },
      anim(on) { bar.classList.toggle('noanim', !on); },
    };
  }

  const loaded = {};
  async function open(id, user) {
    if (!MODS.some(m => m.id === id)) id = 'kmeans';
    if (id === cur && inst) return;
    stop(); cur = id; drawTabs(); relabels = [];
    const meta = MODS.find(m => m.id === id);
    $('#dlTitle').textContent = L3(meta.t); $('#dlSub').textContent = L3(meta.s);
    stage.innerHTML = `<p class="loading">${esc(L3(UI.loading))}</p>`; ctlBox.innerHTML = ''; kpi.innerHTML = ''; pane.innerHTML = '';
    try { if (!DL.reg[id]) await (loaded[id] ||= A.load(`/js/datalab/${id}.js`)); }
    catch (e) { stage.innerHTML = `<p class="loading">${esc(L3(UI.loadErr))}</p>`; return; }
    if (cur !== id) return;
    stage.innerHTML = ''; bar.classList.remove('noanim');
    inst?.destroy?.(); inst = DL.reg[id].init(ctx(DL.reg[id]));
    labels(); drawPane(); setStatus(UI.ready);
    /* garde l'onglet actif visible dans la barre d'onglets (défilement horizontal seulement) */
    const tb = $('#dlt-' + id); if (tb) tabs.scrollLeft += (tb.getBoundingClientRect().left + tb.offsetWidth / 2) - (tabs.getBoundingClientRect().left + tabs.clientWidth / 2);
    if (user) { const u = new URL(location.href); u.searchParams.set('module', id); history.replaceState(null, '', u); }
  }

  A.onLang(() => { drawTabs(); labels(); if (cur) { const meta = MODS.find(m => m.id === cur); $('#dlTitle').textContent = L3(meta.t); $('#dlSub').textContent = L3(meta.s); drawPane(); relabels.forEach(f => f()); inst?.lang?.(); } });
  addEventListener('themechange', () => { PAL.splice(0, 8, ...A.themes.series()); inst?.lang?.(); });
  A.mods.datalab = { focus: id => open(id) };
  open(A.qs.get('module') || 'kmeans');

  /* visite guidée de la page */
  A.guideSteps = () => [
    { el: '.dl-tabs', t: T('Choisissez l\'une des 7 démonstrations. Chaque onglet a sa propre adresse, à partager.', 'Pick one of the 7 demos. Each tab has its own shareable address.', 'اختر أحد العروض السبعة. لكل تبويب عنوانه الخاص القابل للمشاركة.') },
    { el: '#dlStage', t: T('La zone interactive : selon le module, cliquez pour ajouter un point ou faites-en glisser un.', 'The interactive area: depending on the module, click to add a point or drag one.', 'المنطقة التفاعلية: حسب الوحدة، انقر لإضافة نقطة أو اسحب نقطة.') },
    { el: '#dlBar', t: T('Lancez l\'algorithme, mettez-le en pause, avancez pas à pas ou réinitialisez. Réglez la vitesse.', 'Run the algorithm, pause it, step through or reset. Adjust the speed.', 'شغّل الخوارزمية أو أوقفها مؤقتًا أو تقدّم خطوة بخطوة أو أعد الضبط. اضبط السرعة.') },
    { el: '#dlCtl', t: T('Les paramètres de l\'algorithme : chaque changement est recalculé immédiatement.', 'The algorithm\'s parameters: every change is recomputed immediately.', 'معاملات الخوارزمية: يُعاد الحساب فور كل تغيير.') },
    { el: '.dl-side', t: T('L\'explication, le pseudo-code et l\'équivalent Python, à copier.', 'The explanation, pseudo-code and Python equivalent, ready to copy.', 'الشرح والشيفرة الزائفة ومقابلها بلغة Python، جاهزة للنسخ.') },
  ];
})();
