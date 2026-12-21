/* Data Lab · Arbre de décision (CART) : critère de Gini ou entropie, profondeur maximale, chemin d'une observation,
   précision sur les données d'entraînement et de test pour illustrer le surapprentissage. */
(() => {
  const { T, L3, rng, gauss, fmt, PAL, canvas, plot, el, range, seg, button, esc } = { ...DL, esc: window.APP.esc };
  const A = window.APP;
  const NAMES = [T('Classe A', 'Class A', 'الفئة أ'), T('Classe B', 'Class B', 'الفئة ب')];
  const COL = { get 0() { return PAL[1]; }, get 1() { return PAL[0]; } };
  /* deux classes imbriquées + 12 % d'étiquettes bruitées : un arbre profond finit par « apprendre le bruit » */
  function data(seed) {
    const r = rng(seed), out = [];
    for (let i = 0; i < 160; i++) {
      const x = r(), y = r(); let c = (Math.hypot(x - .38, y - .6) < .25 || (x > .62 && y < .42)) ? 1 : 0;
      if (r() < .12) c = 1 - c; out.push({ x, y, c, test: i % 4 === 0 });
    }
    return out;
  }
  const imp = (n0, n1, crit) => { const n = n0 + n1; if (!n) return 0; const p0 = n0 / n, p1 = n1 / n; return crit === 'gini' ? 1 - p0 * p0 - p1 * p1 : -(p0 ? p0 * Math.log2(p0) : 0) - (p1 ? p1 * Math.log2(p1) : 0); };
  const count = s => { let a = 0, b = 0; s.forEach(p => p.c ? b++ : a++); return [a, b]; };
  function build(S, depth, max, crit, minLeaf = 2, box = [0, 1, 0, 1]) {
    const [n0, n1] = count(S), node = { n0, n1, n: S.length, c: n1 > n0 ? 1 : 0, imp: imp(n0, n1, crit), depth, box };
    if (depth >= max || S.length < minLeaf * 2 || !n0 || !n1) return node;
    let best = null;
    for (const f of ['x', 'y']) {
      const v = [...new Set(S.map(p => p[f]))].sort((a, b) => a - b);
      for (let i = 1; i < v.length; i++) {
        const t = (v[i - 1] + v[i]) / 2, L = S.filter(p => p[f] <= t), R = S.filter(p => p[f] > t);
        if (L.length < minLeaf || R.length < minLeaf) continue;
        const [l0, l1] = count(L), [r0, r1] = count(R);
        const g = node.imp - (L.length * imp(l0, l1, crit) + R.length * imp(r0, r1, crit)) / S.length;
        if (!best || g > best.g + 1e-12) best = { f, t, g, L, R };
      }
    }
    if (!best || best.g <= 1e-12) return node;
    const [x0, x1, y0, y1] = box;
    node.f = best.f; node.t = best.t; node.gain = best.g;
    node.l = build(best.L, depth + 1, max, crit, minLeaf, best.f === 'x' ? [x0, best.t, y0, y1] : [x0, x1, y0, best.t]);
    node.r = build(best.R, depth + 1, max, crit, minLeaf, best.f === 'x' ? [best.t, x1, y0, y1] : [x0, x1, best.t, y1]);
    return node;
  }
  const leaf = (n, p, path = []) => { path.push(n); return n.f ? leaf(p[n.f] <= n.t ? n.l : n.r, p, path) : path; };
  const acc = (root, S) => S.length ? S.filter(p => leaf(root, p).at(-1).c === p.c).length / S.length : NaN;
  const leaves = n => n.f ? leaves(n.l) + leaves(n.r) : 1;

  DL.register({
    id: 'tree',
    explain: T(
      `<p>Un <b>arbre de décision</b> pose une suite de questions simples (« x ≤ 0,42 ? ») pour séparer les classes. L'algorithme CART choisit, à chaque nœud, la question qui réduit le plus l'<b>impureté</b> :</p>
       <ul><li><b>Gini</b> : <span class="dl-formula">1 − Σ pₖ²</span> (0 = nœud pur).</li><li><b>Entropie</b> : <span class="dl-formula">−Σ pₖ log₂ pₖ</span>.</li></ul>
       <p>Le <b>gain</b> d'une séparation est l'impureté du parent moins la moyenne pondérée de celle des enfants.</p>
       <p><b>Surapprentissage</b> : 12 % des étiquettes sont volontairement bruitées. Quand la profondeur augmente, la précision sur les données d'entraînement (●) monte vers 100 %, mais celle sur les données de test (○, jamais vues pendant la construction) stagne ou baisse : l'arbre apprend le bruit. Le graphique de droite le montre pour chaque profondeur.</p>
       <p class="small">« Pas à pas » ajoute un niveau de profondeur. Cliquez dans le graphique pour placer une observation et voir son chemin dans l'arbre.</p>`,
      `<p>A <b>decision tree</b> asks a sequence of simple questions ("x ≤ 0.42?") to separate the classes. At each node, the CART algorithm picks the question that reduces <b>impurity</b> the most:</p>
       <ul><li><b>Gini</b>: <span class="dl-formula">1 − Σ pₖ²</span> (0 = pure node).</li><li><b>Entropy</b>: <span class="dl-formula">−Σ pₖ log₂ pₖ</span>.</li></ul>
       <p>A split's <b>gain</b> is the parent's impurity minus the weighted average of the children's.</p>
       <p><b>Overfitting</b>: 12% of labels are deliberately noisy. As depth grows, training accuracy (●) climbs towards 100%, but test accuracy (○, data never seen while building) stalls or drops: the tree learns the noise. The right-hand chart shows it for each depth.</p>
       <p class="small">"Step" adds one level of depth. Click in the chart to place an observation and see its path in the tree.</p>`,
      `<p>تطرح <b>شجرة القرار</b> سلسلة أسئلة بسيطة («x ≤ 0.42؟») للفصل بين الفئات. تختار خوارزمية CART عند كل عقدة السؤال الذي يقلّل <b>عدم النقاء</b> أكثر:</p>
       <ul><li><b>جيني</b>: <span class="dl-formula">1 − Σ pₖ²</span> (0 = عقدة نقية).</li><li><b>الإنتروبيا</b>: <span class="dl-formula">−Σ pₖ log₂ pₖ</span>.</li></ul>
       <p><b>مكسب</b> التقسيم هو عدم نقاء الأب ناقص المتوسط الموزون لعدم نقاء الأبناء.</p>
       <p><b>الإفراط في التعلّم</b>: 12٪ من الوسوم مشوّشة عمدًا. كلما زاد العمق ارتفعت دقة التدريب (●) نحو 100٪، بينما تركد دقة الاختبار (○، بيانات لم تُستعمل في البناء) أو تنخفض: الشجرة تحفظ الضجيج. يوضّح الرسم الأيمن ذلك لكل عمق.</p>
       <p class="small">«خطوة» تضيف مستوى عمق. انقر في الرسم لوضع ملاحظة ورؤية مسارها في الشجرة.</p>`),
    pseudo: T(
`fonction construire(S, profondeur)
    si profondeur = max ou S est pur ou trop petit
        retourner feuille(classe majoritaire de S)
    pour chaque variable f et chaque seuil t
        gain(f, t) ← impureté(S) − Σ |Sᵢ|/|S| · impureté(Sᵢ)
    (f*, t*) ← argmax gain
    gauche ← construire({s ∈ S : s.f* ≤ t*}, profondeur + 1)
    droite ← construire({s ∈ S : s.f* > t*}, profondeur + 1)
    retourner nœud(f*, t*, gauche, droite)`,
`function build(S, depth)
    if depth = max or S is pure or too small
        return leaf(majority class of S)
    for each feature f and each threshold t
        gain(f, t) ← impurity(S) − Σ |Sᵢ|/|S| · impurity(Sᵢ)
    (f*, t*) ← argmax gain
    left  ← build({s ∈ S : s.f* ≤ t*}, depth + 1)
    right ← build({s ∈ S : s.f* > t*}, depth + 1)
    return node(f*, t*, left, right)`,
`دالة بناء(S، العمق)
    إذا كان العمق = الأقصى أو S نقية أو صغيرة جدًا
        أعِد ورقة(فئة الأغلبية في S)
    لكل متغيّر f ولكل عتبة t
        مكسب(f، t) ← عدم_نقاء(S) − Σ |Sᵢ|/|S| · عدم_نقاء(Sᵢ)
    (f*، t*) ← argmax المكسب
    يسار ← بناء({s ∈ S : s.f* ≤ t*}، العمق + 1)
    يمين ← بناء({s ∈ S : s.f* > t*}، العمق + 1)
    أعِد عقدة(f*، t*، يسار، يمين)`),
    python:
`import numpy as np
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(11)
X = rng.random((160, 2))
y = ((np.hypot(X[:, 0] - .38, X[:, 1] - .6) < .25) | ((X[:, 0] > .62) & (X[:, 1] < .42))).astype(int)
flip = rng.random(160) < .12          # 12 % d'étiquettes bruitées
y[flip] = 1 - y[flip]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=.25, random_state=0)

for depth in range(1, 9):
    tree = DecisionTreeClassifier(criterion="gini", max_depth=depth, min_samples_leaf=2, random_state=0)
    tree.fit(X_tr, y_tr)
    print(depth, "train", round(tree.score(X_tr, y_tr), 3), "test", round(tree.score(X_te, y_te), 3))

print(export_text(DecisionTreeClassifier(max_depth=3).fit(X_tr, y_tr), feature_names=["x", "y"]))`,

    init(ctx) {
      const box = el('div', { class: 'dl-split' }); ctx.stage.appendChild(box);
      const left = el('div'), right = el('div'); box.append(left, right);
      const o = canvas(left, .66), P = plot(o);
      const ct = el('p', { class: 'small dl-cap' }); right.appendChild(ct);
      const co = canvas(right, .7, 160, 230);
      const tv = el('div', { class: 'dl-tree dl-scroll' }); ctx.stage.appendChild(tv);
      let seed = 11, pts = data(seed), root = null, depth = 1, obs = null, curve = null;
      const crit = seg(ctx.ctl, { label: T('Critère', 'Criterion', 'المعيار'), value: 'gini', opts: [{ v: 'gini', t: T('Gini', 'Gini', 'جيني') }, { v: 'ent', t: T('Entropie', 'Entropy', 'الإنتروبيا') }], on: () => { curve = null; rebuild(); } });
      const mx = range(ctx.ctl, { id: 'trD', label: T('Profondeur maximale', 'Maximum depth', 'العمق الأقصى'), min: 1, max: 10, value: 3, on: v => { depth = v; rebuild(); } });
      const acts = el('div', { class: 'dl-acts' }); ctx.ctl.appendChild(acts);
      const bNew = button(acts, T('Nouvelles données', 'New data', 'بيانات جديدة'), () => { seed = Math.floor(Math.random() * 1e6); pts = data(seed); curve = null; rebuild(); });
      [crit, mx, bNew].forEach(c => ctx.relabel(c.relabel));
      depth = mx.v;
      const train = () => pts.filter(p => !p.test), test = () => pts.filter(p => p.test);
      function rebuild() { root = build(train(), 0, depth, crit.v); draw(); drawTree(); kpis(); drawCurve(); }
      /* pas à pas : la profondeur augmente d'un niveau à chaque étape, puis revient à 1 */
      function step() { depth = depth >= 10 ? 1 : depth + 1; mx.v = depth; rebuild(); return depth < 10; }
      function reset() { depth = 1; mx.v = 1; obs = null; rebuild(); }
      o.cv.addEventListener('pointerdown', e => { const [x, y] = o.at(e), px = P.ix(x), py = P.iy(y); if (px < 0 || px > 1 || py < 0 || py > 1) return; obs = { x: px, y: py }; draw(); drawTree(); kpis(); });
      o.cv.setAttribute('role', 'img');

      function draw() {
        const g = o.g; g.clearRect(0, 0, o.w, o.h);
        const paint = n => { if (n.f) { paint(n.l); paint(n.r); return; } const [x0, x1, y0, y1] = n.box; g.fillStyle = COL[n.c] + '26'; g.fillRect(P.x(x0), P.y(y1), P.x(x1) - P.x(x0), P.y(y0) - P.y(y1)); };
        paint(root); P.grid(g);
        const lines = n => { if (!n.f) return; const [x0, x1, y0, y1] = n.box; g.strokeStyle = A.c('ink',.7); g.lineWidth = 1.5; g.beginPath(); if (n.f === 'x') { g.moveTo(P.x(n.t), P.y(y0)); g.lineTo(P.x(n.t), P.y(y1)); } else { g.moveTo(P.x(x0), P.y(n.t)); g.lineTo(P.x(x1), P.y(n.t)); } g.stroke(); g.lineWidth = 1; lines(n.l); lines(n.r); };
        lines(root);
        pts.forEach(p => { g.beginPath(); g.arc(P.x(p.x), P.y(p.y), 4, 0, 7); if (p.test) { g.strokeStyle = COL[p.c]; g.lineWidth = 1.8; g.stroke(); g.lineWidth = 1; } else { g.fillStyle = COL[p.c]; g.fill(); } });
        if (obs) { const X = P.x(obs.x), Y = P.y(obs.y); g.fillStyle = A.c('gold'); g.strokeStyle = A.c('bg'); g.lineWidth = 2; g.beginPath(); g.moveTo(X, Y - 9); g.lineTo(X + 8, Y); g.lineTo(X, Y + 9); g.lineTo(X - 8, Y); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1; }
        o.cv.setAttribute('aria-label', L3(T(`Arbre de profondeur ${depth}, ${leaves(root)} feuilles`, `Tree of depth ${depth}, ${leaves(root)} leaves`, `شجرة بعمق ${depth} و${leaves(root)} أوراق`)));
      }
      function drawTree() {
        const path = obs ? new Set(leaf(root, obs)) : new Set();
        const q = n => `${n.f} ≤ ${fmt(n.t, 3)}`;
        const html = n => `<li><div class="tn${path.has(n) ? ' on' : ''}${n.f ? '' : ' leaf'}" style="--c:${COL[n.c]}">${n.f ? `<b dir="ltr">${q(n)}</b>` : `<b>${esc(L3(NAMES[n.c]))}</b>`}<small>n=${n.n} · ${crit.v === 'gini' ? 'gini' : 'H'}=${fmt(n.imp, 3)} · [${n.n0}, ${n.n1}]</small></div>${n.f ? `<ul>${html(n.l)}${html(n.r)}</ul>` : ''}</li>`;
        tv.innerHTML = `<ul class="tree-root">${html(root)}</ul>`;
      }
      function drawCurve() {
        ct.textContent = L3(T('Précision selon la profondeur (● entraînement, ○ test)', 'Accuracy by depth (● training, ○ test)', 'الدقة حسب العمق (● تدريب، ○ اختبار)'));
        curve ||= Array.from({ length: 10 }, (_, i) => { const r = build(train(), 0, i + 1, crit.v); return [acc(r, train()), acc(r, test())]; });
        const g = co.g; g.clearRect(0, 0, co.w, co.h); const pad = 26, X = i => pad + i * (co.w - pad - 10) / 9, Y = v => co.h - pad - (v - .5) / .5 * (co.h - pad - 10);
        g.strokeStyle = A.c('ink',.3); g.beginPath(); g.moveTo(pad, 6); g.lineTo(pad, co.h - pad); g.lineTo(co.w - 6, co.h - pad); g.stroke();
        g.font = '11px Inter,sans-serif'; g.fillStyle = A.c('soft'); g.textAlign = 'end'; ['50%', '75%', '100%'].forEach((s, i) => g.fillText(s, pad - 4, Y(.5 + i * .25) + 4)); g.textAlign = 'center';
        [[0, A.c('cyan')], [1, A.c('coral')]].forEach(([k, c]) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); curve.forEach((v, i) => i ? g.lineTo(X(i), Y(v[k])) : g.moveTo(X(i), Y(v[k]))); g.stroke(); g.lineWidth = 1; curve.forEach((v, i) => { g.beginPath(); g.arc(X(i), Y(v[k]), i + 1 === depth ? 5 : 3, 0, 7); if (k) { g.strokeStyle = c; g.stroke(); } else { g.fillStyle = c; g.fill(); } }); });
        curve.forEach((_, i) => { g.fillStyle = i + 1 === depth ? A.c('gold') : A.c('soft'); g.fillText(String(i + 1), X(i), co.h - 8); });
      }
      function kpis() {
        const lf = obs ? leaf(root, obs).at(-1) : null;
        ctx.kpi([
          { k: T('Profondeur', 'Depth', 'العمق'), v: String(depth) }, { k: T('Feuilles', 'Leaves', 'الأوراق'), v: String(leaves(root)) },
          { k: T('Précision entraînement', 'Training accuracy', 'دقة التدريب'), v: fmt(acc(root, train()) * 100, 1) + ' %' },
          { k: T('Précision test', 'Test accuracy', 'دقة الاختبار'), v: fmt(acc(root, test()) * 100, 1) + ' %' },
          { k: T('Observation ◆', 'Observation ◆', 'الملاحظة ◆'), v: lf ? L3(NAMES[lf.c]) + ` (${Math.round(Math.max(lf.n0, lf.n1) / lf.n * 100)} %)` : L3(T('cliquez le graphique', 'click the chart', 'انقر الرسم')) },
        ]);
      }
      o.onresize = draw; co.onresize = drawCurve; ctx.relabel(() => { drawCurve(); drawTree(); });
      rebuild();
      return { step, reset, lang: () => { draw(); drawTree(); kpis(); drawCurve(); } };
    }
  });
})();
