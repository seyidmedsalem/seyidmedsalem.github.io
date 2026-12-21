/* Data Lab · K-Means : affectation puis mise à jour des centroïdes, inertie réelle, convergence et méthode du coude. */
(() => {
  const { T, L3, rng, gauss, fmt, PAL, canvas, plot, el, range, seg, button } = DL;
  const A = window.APP;
  const dist = (a, b, m) => m === 'man' ? Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) : Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* l'inertie est toujours la somme des carrés des distances euclidiennes au centroïde (définition de K-Means) */
  const sq = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

  function blobs(seed, n = 90, k = 4) {
    const r = rng(seed), C = Array.from({ length: k }, () => [.15 + r() * .7, .15 + r() * .7]), pts = [];
    for (let i = 0; i < n; i++) { const c = C[i % k]; pts.push([Math.min(.98, Math.max(.02, c[0] + gauss(r) * .07)), Math.min(.98, Math.max(.02, c[1] + gauss(r) * .07))]); }
    return pts;
  }
  function initC(pts, k, how, r) {
    if (!pts.length) return [];
    if (how === 'rand') { const idx = new Set(); while (idx.size < Math.min(k, pts.length)) idx.add(Math.floor(r() * pts.length)); return [...idx].map(i => pts[i].slice()); }
    /* k-means++ : chaque nouveau centre est tiré avec une probabilité proportionnelle à D(x)² */
    const C = [pts[Math.floor(r() * pts.length)].slice()];
    while (C.length < Math.min(k, pts.length)) {
      const d = pts.map(p => Math.min(...C.map(c => sq(p, c)))), s = d.reduce((a, b) => a + b, 0);
      let x = r() * s, i = 0; while (i < d.length - 1 && (x -= d[i]) > 0) i++; C.push(pts[i].slice());
    }
    return C;
  }
  const inertia = (pts, C, lab) => pts.reduce((s, p, i) => s + (lab[i] >= 0 ? sq(p, C[lab[i]]) : 0), 0);
  /* exécution complète (pour la méthode du coude) : meilleure de 5 initialisations k-means++ */
  function fullRun(pts, k, m, seed) {
    let best = Infinity;
    for (let t = 0; t < 5; t++) {
      const r = rng(seed + t * 97); let C = initC(pts, k, 'pp', r), lab = new Array(pts.length).fill(-1);
      for (let it = 0; it < 100; it++) {
        let ch = false; pts.forEach((p, i) => { let b = 0, bd = Infinity; C.forEach((c, j) => { const d = dist(p, c, m); if (d < bd) { bd = d; b = j; } }); if (lab[i] !== b) { lab[i] = b; ch = true; } });
        C = C.map((c, j) => { const g = pts.filter((_, i) => lab[i] === j); return g.length ? [g.reduce((s, p) => s + p[0], 0) / g.length, g.reduce((s, p) => s + p[1], 0) / g.length] : c; });
        if (!ch) break;
      }
      best = Math.min(best, inertia(pts, C, lab));
    }
    return best;
  }

  DL.register({
    id: 'kmeans',
    explain: T(
      `<p><b>K-Means</b> répartit des points en <b>K groupes</b> sans connaître de bonne réponse à l'avance (apprentissage non supervisé).</p>
       <ol><li><b>Initialisation</b> : on place K centroïdes (au hasard, ou avec <i>k-means++</i> qui les écarte les uns des autres).</li>
       <li><b>Affectation</b> : chaque point rejoint le centroïde le plus proche (distance euclidienne ou de Manhattan).</li>
       <li><b>Mise à jour</b> : chaque centroïde se déplace à la moyenne de ses points.</li>
       <li>On répète 2 et 3 jusqu'à ce qu'aucun point ne change de groupe : c'est la <b>convergence</b>.</li></ol>
       <p>L'<b>inertie</b> est la somme des carrés des distances de chaque point à son centroïde. Elle diminue à chaque itération. La <b>méthode du coude</b> trace l'inertie pour K = 1 à 8 : on choisit le K où la courbe cesse de chuter fortement.</p>
       <p class="small">Avec la distance de Manhattan, la moyenne n'est plus le centre optimal (ce serait la médiane, algorithme K-Medians) : la démonstration le montre, l'inertie peut alors stagner.</p>
       <p class="small">Cliquez dans le graphique pour ajouter un point.</p>`,
      `<p><b>K-Means</b> splits points into <b>K groups</b> without knowing a right answer beforehand (unsupervised learning).</p>
       <ol><li><b>Initialisation</b>: place K centroids (randomly, or with <i>k-means++</i>, which spreads them apart).</li>
       <li><b>Assignment</b>: each point joins its nearest centroid (Euclidean or Manhattan distance).</li>
       <li><b>Update</b>: each centroid moves to the mean of its points.</li>
       <li>Repeat 2 and 3 until no point changes group: this is <b>convergence</b>.</li></ol>
       <p><b>Inertia</b> is the sum of squared distances from each point to its centroid. It decreases at every iteration. The <b>elbow method</b> plots inertia for K = 1 to 8: pick the K where the curve stops dropping sharply.</p>
       <p class="small">With Manhattan distance, the mean is no longer the optimal centre (that would be the median, i.e. K-Medians): the demo shows inertia may then stall.</p>
       <p class="small">Click in the chart to add a point.</p>`,
      `<p>تقسّم خوارزمية <b>K-Means</b> النقاط إلى <b>K مجموعات</b> دون معرفة إجابة صحيحة مسبقًا (تعلّم غير مُوجَّه).</p>
       <ol><li><b>التهيئة</b>: نضع K مراكز (عشوائيًا، أو بطريقة <i>k-means++</i> التي تباعد بينها).</li>
       <li><b>الإسناد</b>: تنضم كل نقطة إلى أقرب مركز (مسافة إقليدية أو مانهاتن).</li>
       <li><b>التحديث</b>: ينتقل كل مركز إلى متوسط نقاطه.</li>
       <li>نكرّر 2 و3 حتى لا تغيّر أي نقطة مجموعتها: هذا هو <b>التقارب</b>.</li></ol>
       <p><b>القصور الذاتي</b> هو مجموع مربعات المسافات بين كل نقطة ومركزها، ويتناقص في كل تكرار. ترسم <b>طريقة الكوع</b> القصور لقيم K من 1 إلى 8، ونختار K حيث يتوقف الانخفاض الحاد.</p>
       <p class="small">مع مسافة مانهاتن لم يعد المتوسط هو المركز الأمثل (بل الوسيط، أي K-Medians)، وقد يتوقف القصور عن الانخفاض.</p>
       <p class="small">انقر في الرسم لإضافة نقطة.</p>`),
    pseudo: T(
`entrée : points X, nombre de groupes K
centroïdes ← initialiser(X, K)        // aléatoire ou k-means++
répéter
    pour chaque point x de X
        groupe(x) ← argmin_j distance(x, centroïde_j)
    pour chaque groupe j
        centroïde_j ← moyenne des points du groupe j
jusqu'à ce qu'aucune affectation ne change
inertie ← Σ ‖x − centroïde(groupe(x))‖²`,
`input: points X, number of clusters K
centroids ← initialise(X, K)          // random or k-means++
repeat
    for each point x in X
        cluster(x) ← argmin_j distance(x, centroid_j)
    for each cluster j
        centroid_j ← mean of the points in cluster j
until no assignment changes
inertia ← Σ ‖x − centroid(cluster(x))‖²`,
`المدخلات: النقاط X، عدد المجموعات K
المراكز ← تهيئة(X, K)                // عشوائيًا أو k-means++
كرّر
    لكل نقطة x في X
        مجموعة(x) ← argmin_j مسافة(x, مركز_j)
    لكل مجموعة j
        مركز_j ← متوسط نقاط المجموعة j
حتى لا يتغيّر أي إسناد
القصور ← Σ ‖x − مركز(مجموعة(x))‖²`),
    python:
`import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs

X, _ = make_blobs(n_samples=90, centers=4, cluster_std=0.7, random_state=7)

model = KMeans(n_clusters=4, init="k-means++", n_init=5, random_state=7)
labels = model.fit_predict(X)
print("Centroïdes :", model.cluster_centers_)
print("Inertie   :", round(model.inertia_, 3))
print("Itérations:", model.n_iter_)

# Méthode du coude
for k in range(1, 9):
    print(k, round(KMeans(n_clusters=k, n_init=5, random_state=7).fit(X).inertia_, 2))`,

    init(ctx) {
      const box = el('div', { class: 'dl-split' }); ctx.stage.appendChild(box);
      const left = el('div'), right = el('div', { class: 'dl-elbow' }); box.append(left, right);
      const o = canvas(left, .66), P = plot(o);
      const eTitle = el('p', { class: 'small dl-cap' }); right.appendChild(eTitle);
      const eo = canvas(right, .62, 150, 220);
      let seed = 7, pts = blobs(seed), C = [], lab = [], phase = 'init', iter = 0, conv = false, prevI = null, r = rng(seed), moved = [], elbow = null;

      const K = range(ctx.ctl, { id: 'kmK', label: T('Nombre de groupes K', 'Number of clusters K', 'عدد المجموعات K'), min: 1, max: 8, value: 4, on: () => reset() });
      const how = seg(ctx.ctl, { label: T('Initialisation', 'Initialisation', 'التهيئة'), value: 'pp', opts: [{ v: 'pp', t: T('k-means++', 'k-means++', 'k-means++') }, { v: 'rand', t: T('Aléatoire', 'Random', 'عشوائية') }], on: () => reset() });
      const met = seg(ctx.ctl, { label: T('Distance', 'Distance', 'المسافة'), value: 'euc', opts: [{ v: 'euc', t: T('Euclidienne', 'Euclidean', 'إقليدية') }, { v: 'man', t: T('Manhattan', 'Manhattan', 'مانهاتن') }], on: () => { elbow = null; reset(); } });
      const acts = el('div', { class: 'dl-acts' }); ctx.ctl.appendChild(acts);
      const bNew = button(acts, T('Nouveaux points', 'New points', 'نقاط جديدة'), () => { seed = Math.floor(Math.random() * 1e6); pts = blobs(seed, 60 + Math.floor(Math.random() * 60), 2 + Math.floor(Math.random() * 4)); elbow = null; reset(); });
      const bClr = button(acts, T('Effacer les points', 'Clear points', 'مسح النقاط'), () => { pts = []; elbow = null; reset(); });
      [K, how, met, bNew, bClr].forEach(c => ctx.relabel(c.relabel));

      o.cv.addEventListener('pointerdown', e => {
        const [x, y] = o.at(e), px = P.ix(x), py = P.iy(y); if (px < 0 || px > 1 || py < 0 || py > 1) return;
        pts.push([px, py]); elbow = null; lab.push(-1);
        if (phase !== 'init') { assign(); } draw(); kpis(); drawElbow();
      });
      o.cv.setAttribute('role', 'img');

      function reset() {
        ctx.stop(); r = rng(seed + K.v * 13); C = []; lab = pts.map(() => -1); phase = 'init'; iter = 0; conv = false; prevI = null; moved = []; draw(); kpis(); drawElbow(); ctx.status(T('Prêt', 'Ready', 'جاهز'));
      }
      function assign() { let ch = 0; pts.forEach((p, i) => { let b = 0, bd = Infinity; C.forEach((c, j) => { const d = dist(p, c, met.v); if (d < bd) { bd = d; b = j; } }); if (lab[i] !== b) { lab[i] = b; ch++; } }); return ch; }
      function update() { moved = C.map(c => c.slice()); C = C.map((c, j) => { const g = pts.filter((_, i) => lab[i] === j); return g.length ? [g.reduce((s, p) => s + p[0], 0) / g.length, g.reduce((s, p) => s + p[1], 0) / g.length] : c; }); }
      /* une étape = une phase : initialisation, puis alternance affectation / mise à jour */
      function step() {
        if (!pts.length) return false;
        if (conv) return false;
        if (phase === 'init') { C = initC(pts, K.v, how.v, r); phase = 'assign'; moved = []; }
        else if (phase === 'assign') { const ch = assign(); iter++; const I = inertia(pts, C, lab); if (ch === 0 || (prevI !== null && Math.abs(prevI - I) < 1e-12 && ch === 0)) conv = true; prevI = I; phase = conv ? 'done' : 'update'; }
        else if (phase === 'update') { update(); phase = 'assign'; if (iter > 60) conv = true; }
        draw(); kpis(); return !conv;
      }
      function draw() {
        const g = o.g; g.clearRect(0, 0, o.w, o.h); P.grid(g);
        /* zones de Voronoï approximatives (fond) une fois les centroïdes placés */
        if (C.length && phase !== 'init') {
          const s = 10; for (let x = P.pad; x < o.w - P.pad; x += s) for (let y = P.pad; y < o.h - P.pad; y += s) {
            const q = [P.ix(x + s / 2), P.iy(y + s / 2)]; let b = 0, bd = Infinity; C.forEach((c, j) => { const d = dist(q, c, met.v); if (d < bd) { bd = d; b = j; } });
            g.fillStyle = PAL[b % PAL.length] + '14'; g.fillRect(x, y, s, s);
          }
        }
        pts.forEach((p, i) => { g.beginPath(); g.arc(P.x(p[0]), P.y(p[1]), 4.2, 0, 7); g.fillStyle = lab[i] >= 0 ? PAL[lab[i] % PAL.length] : A.c('soft'); g.fill(); });
        moved.forEach((m, j) => { if (!C[j]) return; g.strokeStyle = A.c('ink',.5); g.setLineDash([4, 4]); g.beginPath(); g.moveTo(P.x(m[0]), P.y(m[1])); g.lineTo(P.x(C[j][0]), P.y(C[j][1])); g.stroke(); g.setLineDash([]); });
        C.forEach((c, j) => { const X = P.x(c[0]), Y = P.y(c[1]); g.lineWidth = 3; g.strokeStyle = A.c('bg'); g.fillStyle = PAL[j % PAL.length]; g.beginPath(); g.moveTo(X - 9, Y - 9); g.lineTo(X + 9, Y + 9); g.moveTo(X + 9, Y - 9); g.lineTo(X - 9, Y + 9); g.stroke(); g.lineWidth = 3; g.strokeStyle = PAL[j % PAL.length]; g.beginPath(); g.moveTo(X - 7, Y - 7); g.lineTo(X + 7, Y + 7); g.moveTo(X + 7, Y - 7); g.lineTo(X - 7, Y + 7); g.stroke(); g.lineWidth = 1; });
        o.cv.setAttribute('aria-label', L3(T(`${pts.length} points, ${C.length} centroïdes, itération ${iter}`, `${pts.length} points, ${C.length} centroids, iteration ${iter}`, `${pts.length} نقطة، ${C.length} مراكز، التكرار ${iter}`)));
      }
      const PH = { init: T('initialisation', 'initialisation', 'التهيئة'), assign: T('affectation', 'assignment', 'الإسناد'), update: T('mise à jour', 'update', 'التحديث'), done: T('convergé', 'converged', 'تقارب') };
      function kpis() {
        const I = C.length && lab.some(l => l >= 0) ? inertia(pts, C, lab) : NaN;
        ctx.kpi([{ k: T('Points', 'Points', 'النقاط'), v: String(pts.length) }, { k: T('Itération', 'Iteration', 'التكرار'), v: String(iter) },
          { k: T('Prochaine étape', 'Next step', 'الخطوة التالية'), v: L3(conv ? PH.done : PH[phase]), cls: conv ? 'on' : '' }, { k: T('Inertie', 'Inertia', 'القصور الذاتي'), v: fmt(I, 4) }]);
      }
      function drawElbow() {
        eTitle.textContent = L3(T('Méthode du coude : inertie selon K', 'Elbow method: inertia by K', 'طريقة الكوع: القصور حسب K'));
        const g = eo.g; g.clearRect(0, 0, eo.w, eo.h); if (pts.length < 8) return;
        elbow ||= Array.from({ length: 8 }, (_, i) => fullRun(pts, i + 1, met.v, seed));
        const mx = Math.max(...elbow), pad = 22, X = i => pad + i * (eo.w - pad * 2) / 7, Y = v => eo.h - pad - v / mx * (eo.h - pad * 2);
        g.strokeStyle = A.c('ink',.3); g.beginPath(); g.moveTo(pad, pad / 2); g.lineTo(pad, eo.h - pad); g.lineTo(eo.w - pad / 2, eo.h - pad); g.stroke();
        g.strokeStyle = A.c('cyan'); g.lineWidth = 2; g.beginPath(); elbow.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))); g.stroke(); g.lineWidth = 1;
        g.font = '11px Inter,sans-serif'; g.textAlign = 'center';
        elbow.forEach((v, i) => { g.beginPath(); g.arc(X(i), Y(v), i + 1 === K.v ? 6 : 3.5, 0, 7); g.fillStyle = i + 1 === K.v ? A.c('gold') : A.c('cyan'); g.fill(); g.fillStyle = A.c('soft'); g.fillText(String(i + 1), X(i), eo.h - 6); });
      }
      eo.onresize = drawElbow; o.onresize = draw;
      ctx.relabel(drawElbow);
      reset();
      return { step, reset, lang: () => { draw(); kpis(); } };
    }
  });
})();
