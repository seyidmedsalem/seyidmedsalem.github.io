/* Data Lab · KNN : point à classer déplaçable, K, distance euclidienne ou de Manhattan, voisins, vote et frontières de décision. */
(() => {
  const { T, L3, rng, gauss, fmt, PAL, canvas, plot, el, range, seg, button } = DL;
  const A = window.APP;
  const D = (a, b, m) => m === 'man' ? Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) : Math.hypot(a[0] - b[0], a[1] - b[1]);
  const CLS = [T('Classe A', 'Class A', 'الفئة A'), T('Classe B', 'Class B', 'الفئة B'), T('Classe C', 'Class C', 'الفئة C')];
  function data(seed) {
    const r = rng(seed), C = [[.27, .68], [.72, .7], [.5, .26]], pts = [];
    for (let c = 0; c < 3; c++) for (let i = 0; i < 22; i++) pts.push({ x: Math.min(.98, Math.max(.02, C[c][0] + gauss(r) * .11)), y: Math.min(.98, Math.max(.02, C[c][1] + gauss(r) * .11)), c });
    return pts;
  }
  /* vote majoritaire ; en cas d'égalité, la classe dont le voisin le plus proche est le plus près l'emporte */
  function vote(nb) {
    const n = [0, 0, 0]; nb.forEach(v => n[v.p.c]++); const mx = Math.max(...n);
    const tied = n.map((v, i) => v === mx ? i : -1).filter(i => i >= 0);
    return { n, c: tied.length === 1 ? tied[0] : nb.find(v => tied.includes(v.p.c)).p.c, tie: tied.length > 1 };
  }

  DL.register({
    id: 'knn',
    explain: T(
      `<p><b>KNN</b> (k plus proches voisins) classe un nouveau point d'après les <b>K points connus les plus proches</b>. Il n'y a pas de phase d'entraînement : tout le calcul se fait au moment de la prédiction.</p>
       <ol><li>Calculer la distance entre le point à classer et chaque point connu.</li><li>Garder les K plus proches.</li><li>Chaque voisin vote pour sa classe ; la classe majoritaire l'emporte.</li></ol>
       <p>Les <b>frontières de décision</b> (fond coloré) montrent la classe prédite pour chaque position. Un K petit suit chaque point (frontières irrégulières, risque de surapprentissage) ; un K grand lisse les frontières.</p>
       <p>En cas d'égalité, cette démonstration retient la classe du voisin le plus proche parmi les classes à égalité.</p>
       <p class="small">Faites glisser l'étoile, ou cliquez pour la déplacer. Choisissez une classe puis « Ajouter des points » pour en placer de nouveaux.</p>`,
      `<p><b>KNN</b> (k-nearest neighbours) classifies a new point from the <b>K closest known points</b>. There is no training phase: all the work happens at prediction time.</p>
       <ol><li>Compute the distance from the query point to every known point.</li><li>Keep the K closest.</li><li>Each neighbour votes for its class; the majority wins.</li></ol>
       <p>The <b>decision boundaries</b> (coloured background) show the predicted class at each position. A small K follows every point (jagged boundaries, risk of overfitting); a large K smooths them.</p>
       <p>On a tie, this demo picks the class of the closest neighbour among the tied classes.</p>
       <p class="small">Drag the star, or click to move it. Choose a class then "Add points" to place new ones.</p>`,
      `<p>تصنّف <b>KNN</b> (أقرب K جيران) نقطة جديدة اعتمادًا على <b>أقرب K نقاط معروفة</b>. لا توجد مرحلة تدريب: كل الحساب يتم عند التنبؤ.</p>
       <ol><li>حساب المسافة بين النقطة وكل نقطة معروفة.</li><li>الاحتفاظ بأقرب K.</li><li>يصوّت كل جار لفئته، وتفوز فئة الأغلبية.</li></ol>
       <p>تُظهر <b>حدود القرار</b> (الخلفية الملوّنة) الفئة المتوقعة في كل موضع. قيمة K صغيرة تتبع كل نقطة (حدود متعرّجة وخطر الإفراط في التعلّم)، وقيمة كبيرة تنعّم الحدود.</p>
       <p>عند التعادل، يختار هذا العرض فئة أقرب جار بين الفئات المتعادلة.</p>
       <p class="small">اسحب النجمة أو انقر لنقلها. اختر فئة ثم «إضافة نقاط» لوضع نقاط جديدة.</p>`),
    pseudo: T(
`entrée : points étiquetés (x_i, y_i), point q, entier K
pour chaque i : d_i ← distance(q, x_i)
voisins ← les K indices de plus petite distance
pour chaque classe c : votes(c) ← nombre de voisins de classe c
retourner argmax_c votes(c)          // égalité : voisin le plus proche`,
`input: labelled points (x_i, y_i), query q, integer K
for each i: d_i ← distance(q, x_i)
neighbours ← the K indices with the smallest distance
for each class c: votes(c) ← number of neighbours of class c
return argmax_c votes(c)            // tie: closest neighbour`,
`المدخلات: نقاط موسومة (x_i, y_i)، نقطة q، عدد صحيح K
لكل i: d_i ← مسافة(q, x_i)
الجيران ← مؤشرات أصغر K مسافات
لكل فئة c: أصوات(c) ← عدد الجيران من الفئة c
أعِد argmax_c أصوات(c)              // التعادل: أقرب جار`),
    python:
`import numpy as np
from sklearn.neighbors import KNeighborsClassifier

rng = np.random.default_rng(3)
centres = np.array([[.27, .68], [.72, .70], [.50, .26]])
X = np.vstack([c + rng.normal(0, .11, (22, 2)) for c in centres])
y = np.repeat([0, 1, 2], 22)

for metric in ("euclidean", "manhattan"):
    knn = KNeighborsClassifier(n_neighbors=5, metric=metric).fit(X, y)
    q = [[.5, .5]]
    dist, idx = knn.kneighbors(q)
    print(metric, "→ classe", knn.predict(q)[0], "voisins", idx[0], dist[0].round(3))`,

    init(ctx) {
      const o = canvas(ctx.stage, .62), P = plot(o);
      let pts = data(3), q = [.5, .5], shown = 0, adding = false, addC = 0, grid = null;
      const K = range(ctx.ctl, { id: 'knnK', label: T('Nombre de voisins K', 'Number of neighbours K', 'عدد الجيران K'), min: 1, max: 15, value: 5, on: () => { grid = null; full(); } });
      const met = seg(ctx.ctl, { label: T('Distance', 'Distance', 'المسافة'), value: 'euc', opts: [{ v: 'euc', t: T('Euclidienne', 'Euclidean', 'إقليدية') }, { v: 'man', t: T('Manhattan', 'Manhattan', 'مانهاتن') }], on: () => { grid = null; full(); } });
      const bnd = seg(ctx.ctl, { label: T('Frontières de décision', 'Decision boundaries', 'حدود القرار'), value: 'on', opts: [{ v: 'on', t: T('Afficher', 'Show', 'إظهار') }, { v: 'off', t: T('Masquer', 'Hide', 'إخفاء') }], on: draw });
      const cl = seg(ctx.ctl, { label: T('Classe des points ajoutés', 'Class of added points', 'فئة النقاط المضافة'), value: '0', opts: CLS.map((t, i) => ({ v: String(i), t })), on: v => addC = +v });
      const acts = el('div', { class: 'dl-acts' }); ctx.ctl.appendChild(acts);
      const bAdd = button(acts, T('Ajouter des points', 'Add points', 'إضافة نقاط'), () => { adding = !adding; bAdd.el.setAttribute('aria-pressed', adding); bAdd.el.classList.toggle('gold', adding); });
      bAdd.el.setAttribute('aria-pressed', 'false');
      const bNew = button(acts, T('Nouvelles données', 'New data', 'بيانات جديدة'), () => { pts = data(Math.floor(Math.random() * 1e6)); grid = null; full(); });
      [K, met, bnd, cl, bAdd, bNew].forEach(c => ctx.relabel(c.relabel));

      const sorted = () => pts.map(p => ({ p, d: D(q, [p.x, p.y], met.v) })).sort((a, b) => a.d - b.d);
      let drag = false;
      o.cv.addEventListener('pointerdown', e => {
        const [x, y] = o.at(e), px = P.ix(x), py = P.iy(y); if (px < 0 || px > 1 || py < 0 || py > 1) return;
        if (adding) { pts.push({ x: px, y: py, c: addC }); grid = null; full(); return; }
        drag = true; o.cv.setPointerCapture(e.pointerId); q = [px, py]; full();
      });
      o.cv.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = o.at(e); q = [Math.min(1, Math.max(0, P.ix(x))), Math.min(1, Math.max(0, P.iy(y)))]; full(); });
      o.cv.addEventListener('pointerup', () => drag = false);
      o.cv.setAttribute('role', 'img');

      function full() { shown = K.v; draw(); kpis(); }
      /* Pas à pas : les voisins apparaissent un par un, du plus proche au plus lointain */
      function step() { if (shown >= K.v) shown = 0; shown++; draw(); kpis(); return shown < K.v; }
      function reset() { shown = 0; draw(); kpis(); }
      function boundaries() {
        if (grid) return grid; const s = 8, cells = [];
        for (let x = P.pad; x < o.w - P.pad; x += s) for (let y = P.pad; y < o.h - P.pad; y += s) {
          const c = [P.ix(x + s / 2), P.iy(y + s / 2)];
          const nb = pts.map(p => ({ p, d: D(c, [p.x, p.y], met.v) })).sort((a, b) => a.d - b.d).slice(0, K.v);
          cells.push([x, y, s, vote(nb).c]);
        }
        return grid = cells;
      }
      function draw() {
        const g = o.g; g.clearRect(0, 0, o.w, o.h);
        if (bnd.v === 'on' && pts.length) boundaries().forEach(([x, y, s, c]) => { g.fillStyle = PAL[c] + '22'; g.fillRect(x, y, s, s); });
        P.grid(g);
        const nb = sorted().slice(0, shown);
        nb.forEach(v => { g.strokeStyle = PAL[v.p.c]; g.globalAlpha = .7; g.beginPath(); g.moveTo(P.x(q[0]), P.y(q[1])); g.lineTo(P.x(v.p.x), P.y(v.p.y)); g.stroke(); g.globalAlpha = 1; });
        /* rayon du K-ième voisin (cercle en euclidien, losange en Manhattan) */
        if (nb.length) { const rd = nb[nb.length - 1].d, cx = P.x(q[0]), cy = P.y(q[1]), rx = rd * (o.w - P.pad * 2), ry = rd * (o.h - P.pad * 2); g.strokeStyle = A.c('ink',.45); g.setLineDash([5, 5]); g.beginPath(); if (met.v === 'man') { g.moveTo(cx + rx, cy); g.lineTo(cx, cy - ry); g.lineTo(cx - rx, cy); g.lineTo(cx, cy + ry); g.closePath(); } else g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke(); g.setLineDash([]); }
        const inNb = new Set(nb.map(v => v.p));
        pts.forEach(p => { g.beginPath(); const X = P.x(p.x), Y = P.y(p.y); if (p.c === 0) g.arc(X, Y, 5, 0, 7); else if (p.c === 1) g.rect(X - 4.5, Y - 4.5, 9, 9); else { g.moveTo(X, Y - 6); g.lineTo(X + 5.5, Y + 4); g.lineTo(X - 5.5, Y + 4); g.closePath(); } g.fillStyle = PAL[p.c]; g.fill(); if (inNb.has(p)) { g.lineWidth = 2.5; g.strokeStyle = A.c('ink'); g.stroke(); g.lineWidth = 1; } });
        const v = nb.length ? vote(nb) : null, X = P.x(q[0]), Y = P.y(q[1]);
        g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 12; g.lineTo(X + r * Math.cos(a), Y + r * Math.sin(a)); } g.closePath();
        g.fillStyle = v && shown === K.v ? PAL[v.c] : A.c('ink'); g.fill(); g.strokeStyle = A.c('bg'); g.lineWidth = 2; g.stroke(); g.lineWidth = 1;
        o.cv.setAttribute('aria-label', L3(T(`Point à classer en (${fmt(q[0])} ; ${fmt(q[1])}), ${shown} voisins affichés`, `Query point at (${fmt(q[0])}, ${fmt(q[1])}), ${shown} neighbours shown`, `النقطة المراد تصنيفها (${fmt(q[0])}، ${fmt(q[1])})، ${shown} جيران`)));
      }
      function kpis() {
        const nb = sorted().slice(0, shown), v = nb.length ? vote(nb) : null;
        ctx.kpi([
          { k: T('Voisins affichés', 'Neighbours shown', 'الجيران المعروضون'), v: `${shown} / ${K.v}` },
          ...CLS.map((t, i) => ({ k: T(`Votes ${t.fr}`, `Votes ${t.en}`, `أصوات ${t.ar}`), v: v ? String(v.n[i]) : '0' })),
          { k: T('Prédiction', 'Prediction', 'التنبؤ'), v: v && shown === K.v ? L3(CLS[v.c]) + (v.tie ? L3(T(' (égalité)', ' (tie)', ' (تعادل)')) : '') : '–', cls: v && shown === K.v ? 'on' : '' },
          { k: T('Distance du K-ième voisin', 'Distance to K-th neighbour', 'مسافة الجار رقم K'), v: nb.length ? fmt(nb[nb.length - 1].d, 3) : '–' },
        ]);
      }
      o.onresize = () => { grid = null; draw(); };
      full();
      return { step, reset, lang: () => { draw(); kpis(); } };
    }
  });
})();
