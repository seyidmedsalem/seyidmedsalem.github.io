/* Data Lab · Régression linéaire : moindres carrés (solution exacte) et descente de gradient pas à pas. */
(() => {
  const { T, L3, rng, gauss, fmt, canvas, plot, el, range, seg, button } = DL;
  const A = window.APP;
  /* x et y vivent dans [0,10] ; l'affichage les ramène à [0,1] */
  const S = 10;
  function data(seed) { const r = rng(seed), a = .4 + r() * .6, b = 1 + r() * 3; return Array.from({ length: 14 }, () => { const x = .5 + r() * 9; return [x, Math.min(9.8, Math.max(.2, a * x + b + gauss(r) * 1.1))]; }); }
  function ols(p) {
    const n = p.length; if (n < 2) return null;
    const mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n;
    const sxx = p.reduce((s, q) => s + (q[0] - mx) ** 2, 0), sxy = p.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0);
    if (sxx === 0) return null; const w = sxy / sxx; return { w, b: my - w * mx };
  }
  function metrics(p, m) {
    if (!m || !p.length) return { mse: NaN, rmse: NaN, r2: NaN };
    const n = p.length, my = p.reduce((s, q) => s + q[1], 0) / n;
    const sse = p.reduce((s, q) => s + (q[1] - (m.w * q[0] + m.b)) ** 2, 0), sst = p.reduce((s, q) => s + (q[1] - my) ** 2, 0);
    return { mse: sse / n, rmse: Math.sqrt(sse / n), r2: sst ? 1 - sse / sst : NaN };
  }

  DL.register({
    id: 'linreg',
    explain: T(
      `<p>La <b>régression linéaire</b> cherche la droite <span class="dl-formula">ŷ = w·x + b</span> qui passe au plus près des points.</p>
       <p>« Au plus près » signifie : minimiser l'<b>erreur quadratique moyenne</b> <span class="dl-formula">MSE = (1/n) Σ (yᵢ − ŷᵢ)²</span>. Les traits verticaux sont les <b>résidus</b> yᵢ − ŷᵢ.</p>
       <ul><li><b>Moindres carrés</b> : solution exacte, <span class="dl-formula">w = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²</span> et <span class="dl-formula">b = ȳ − w·x̄</span>.</li>
       <li><b>Descente de gradient</b> : on part de w = b = 0 et on corrige pas à pas dans la direction qui fait baisser la MSE : <span class="dl-formula">w ← w − α·∂MSE/∂w</span>. Un taux α trop grand fait diverger, trop petit ralentit.</li></ul>
       <p><b>RMSE</b> = √MSE, dans l'unité de y. <b>R²</b> = 1 − SSE/SST : part de la variance de y expliquée par la droite (1 = parfait).</p>
       <p class="small">Cliquez pour ajouter un point, faites glisser un point pour le déplacer.</p>`,
      `<p><b>Linear regression</b> looks for the line <span class="dl-formula">ŷ = w·x + b</span> that passes as close as possible to the points.</p>
       <p>"As close as possible" means minimising the <b>mean squared error</b> <span class="dl-formula">MSE = (1/n) Σ (yᵢ − ŷᵢ)²</span>. The vertical segments are the <b>residuals</b> yᵢ − ŷᵢ.</p>
       <ul><li><b>Least squares</b>: exact solution, <span class="dl-formula">w = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²</span> and <span class="dl-formula">b = ȳ − w·x̄</span>.</li>
       <li><b>Gradient descent</b>: start at w = b = 0 and step in the direction that lowers the MSE: <span class="dl-formula">w ← w − α·∂MSE/∂w</span>. Too large an α diverges, too small is slow.</li></ul>
       <p><b>RMSE</b> = √MSE, in y's unit. <b>R²</b> = 1 − SSE/SST: share of y's variance explained by the line (1 = perfect).</p>
       <p class="small">Click to add a point, drag a point to move it.</p>`,
      `<p>يبحث <b>الانحدار الخطي</b> عن المستقيم <span class="dl-formula">ŷ = w·x + b</span> الأقرب إلى النقاط.</p>
       <p>«الأقرب» يعني تقليل <b>متوسط مربع الخطأ</b> <span class="dl-formula">MSE = (1/n) Σ (yᵢ − ŷᵢ)²</span>. القطع العمودية هي <b>البواقي</b> yᵢ − ŷᵢ.</p>
       <ul><li><b>المربعات الصغرى</b>: حل دقيق، <span class="dl-formula">w = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²</span> و<span class="dl-formula">b = ȳ − w·x̄</span>.</li>
       <li><b>الانحدار التدرّجي</b>: نبدأ من w = b = 0 ونصحّح خطوة بخطوة في اتجاه انخفاض MSE: <span class="dl-formula">w ← w − α·∂MSE/∂w</span>. معدّل α كبير جدًا يؤدي إلى التباعد، وصغير جدًا يبطئ.</li></ul>
       <p><b>RMSE</b> = √MSE بوحدة y. <b>R²</b> = 1 − SSE/SST: نسبة تباين y التي يفسّرها المستقيم (1 = تام).</p>
       <p class="small">انقر لإضافة نقطة، واسحب نقطة لتحريكها.</p>`),
    pseudo: T(
`// moindres carrés
x̄, ȳ ← moyennes de x et y
w ← Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)²
b ← ȳ − w·x̄

// descente de gradient
w, b ← 0, 0
répéter
    ŷᵢ ← w·xᵢ + b
    dw ← (2/n) Σ (ŷᵢ − yᵢ)·xᵢ
    db ← (2/n) Σ (ŷᵢ − yᵢ)
    w ← w − α·dw ;  b ← b − α·db
jusqu'à stabilisation de la MSE`,
`// least squares
x̄, ȳ ← means of x and y
w ← Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)²
b ← ȳ − w·x̄

// gradient descent
w, b ← 0, 0
repeat
    ŷᵢ ← w·xᵢ + b
    dw ← (2/n) Σ (ŷᵢ − yᵢ)·xᵢ
    db ← (2/n) Σ (ŷᵢ − yᵢ)
    w ← w − α·dw ;  b ← b − α·db
until the MSE stabilises`,
`// المربعات الصغرى
x̄، ȳ ← متوسطا x وy
w ← Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)²
b ← ȳ − w·x̄

// الانحدار التدرّجي
w، b ← 0، 0
كرّر
    ŷᵢ ← w·xᵢ + b
    dw ← (2/n) Σ (ŷᵢ − yᵢ)·xᵢ
    db ← (2/n) Σ (ŷᵢ − yᵢ)
    w ← w − α·dw ؛  b ← b − α·db
حتى تستقر MSE`),
    python:
`import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score

rng = np.random.default_rng(5)
x = rng.uniform(0.5, 9.5, 14)
y = 0.7 * x + 2 + rng.normal(0, 1.1, 14)

# Moindres carrés
model = LinearRegression().fit(x.reshape(-1, 1), y)
y_hat = model.predict(x.reshape(-1, 1))
mse = mean_squared_error(y, y_hat)
print(f"w={model.coef_[0]:.3f} b={model.intercept_:.3f}")
print(f"MSE={mse:.3f} RMSE={np.sqrt(mse):.3f} R²={r2_score(y, y_hat):.3f}")

# Descente de gradient
w = b = 0.0
alpha = 0.01
for _ in range(2000):
    err = (w * x + b) - y
    w -= alpha * 2 * np.mean(err * x)
    b -= alpha * 2 * np.mean(err)
print(f"Descente de gradient : w={w:.3f} b={b:.3f}")`,

    init(ctx) {
      const box = el('div', { class: 'dl-split' }); ctx.stage.appendChild(box);
      const left = el('div'), right = el('div'); box.append(left, right);
      const o = canvas(left, .66), P = plot(o, 30);
      const lt = el('p', { class: 'small dl-cap' }); right.appendChild(lt);
      const lo = canvas(right, .62, 150, 220);
      let pts = data(5), gd = { w: 0, b: 0 }, hist = [], it = 0, diverged = false;

      const mode = seg(ctx.ctl, { label: T('Méthode', 'Method', 'الطريقة'), value: 'gd', opts: [{ v: 'gd', t: T('Descente de gradient', 'Gradient descent', 'الانحدار التدرّجي') }, { v: 'ols', t: T('Moindres carrés', 'Least squares', 'المربعات الصغرى') }], on: () => { resetGD(); } });
      const lr = range(ctx.ctl, { id: 'lrA', label: T('Taux d\'apprentissage α', 'Learning rate α', 'معدّل التعلّم α'), min: -4, max: -1.3, step: .1, value: -2, fmt: v => fmt(10 ** v, 4), on: () => resetGD() });
      const px = range(ctx.ctl, { id: 'lrX', label: T('Prédire ŷ pour x =', 'Predict ŷ for x =', 'تنبؤ ŷ عند x ='), min: 0, max: 10, step: .1, value: 5, fmt: v => fmt(v, 1), on: () => { draw(); kpis(); } });
      const res = seg(ctx.ctl, { label: T('Résidus', 'Residuals', 'البواقي'), value: 'on', opts: [{ v: 'on', t: T('Afficher', 'Show', 'إظهار') }, { v: 'off', t: T('Masquer', 'Hide', 'إخفاء') }], on: draw });
      const acts = el('div', { class: 'dl-acts' }); ctx.ctl.appendChild(acts);
      const bNew = button(acts, T('Nouveaux points', 'New points', 'نقاط جديدة'), () => { pts = data(Math.floor(Math.random() * 1e6)); resetGD(); });
      const bClr = button(acts, T('Effacer les points', 'Clear points', 'مسح النقاط'), () => { pts = []; resetGD(); });
      [mode, lr, px, res, bNew, bClr].forEach(c => ctx.relabel(c.relabel));

      const cur = () => mode.v === 'ols' ? ols(pts) : gd;
      let dragI = -1;
      o.cv.addEventListener('pointerdown', e => {
        const [x, y] = o.at(e), dx = P.ix(x) * S, dy = P.iy(y) * S; if (dx < 0 || dx > S || dy < 0 || dy > S) return;
        dragI = pts.findIndex(p => Math.hypot(P.x(p[0] / S) - x, P.y(p[1] / S) - y) < 12);
        if (dragI < 0) { pts.push([dx, dy]); dragI = pts.length - 1; }
        o.cv.setPointerCapture(e.pointerId); changed();
      });
      o.cv.addEventListener('pointermove', e => { if (dragI < 0) return; const [x, y] = o.at(e); pts[dragI] = [Math.min(S, Math.max(0, P.ix(x) * S)), Math.min(S, Math.max(0, P.iy(y) * S))]; changed(); });
      o.cv.addEventListener('pointerup', () => dragI = -1);
      o.cv.setAttribute('role', 'img');
      function changed() { if (mode.v === 'gd') { hist = []; it = 0; diverged = false; } draw(); kpis(); drawLoss(); }

      function resetGD() { ctx.stop(); gd = { w: 0, b: 0 }; hist = pts.length ? [metrics(pts, gd).mse] : []; it = 0; diverged = false; ctx.anim(mode.v === 'gd'); draw(); kpis(); drawLoss(); }
      /* un pas = 10 itérations de descente de gradient (affichage plus fluide) */
      function step() {
        if (mode.v !== 'gd' || pts.length < 2) return false;
        const a = 10 ** lr.v, n = pts.length;
        for (let k = 0; k < 10; k++) {
          let dw = 0, db = 0; pts.forEach(([x, y]) => { const e = gd.w * x + gd.b - y; dw += e * x; db += e; });
          gd = { w: gd.w - a * 2 * dw / n, b: gd.b - a * 2 * db / n }; it++;
        }
        const m = metrics(pts, gd).mse; hist.push(m);
        if (!Number.isFinite(m) || m > 1e6) { diverged = true; draw(); kpis(); drawLoss(); return false; }
        const opt = metrics(pts, ols(pts)).mse;
        draw(); kpis(); drawLoss();
        return !(Math.abs(m - opt) < 1e-4 * Math.max(1, opt) || it >= 20000);
      }
      function draw() {
        const g = o.g; g.clearRect(0, 0, o.w, o.h); P.grid(g);
        g.fillStyle = A.c('soft'); g.font = '11px Inter,sans-serif'; g.textAlign = 'center'; for (let i = 0; i <= 10; i += 2) g.fillText(String(i), P.x(i / S), o.h - 10); g.textAlign = 'end'; for (let i = 0; i <= 10; i += 2) g.fillText(String(i), P.pad - 6, P.y(i / S) + 4);
        const m = cur(), clip = v => Math.min(S * 3, Math.max(-S * 3, v));
        g.save(); g.beginPath(); g.rect(P.x(0), P.y(1), P.x(1) - P.x(0), P.y(0) - P.y(1)); g.clip();
        if (mode.v === 'gd') { const o2 = ols(pts); if (o2) { g.strokeStyle = A.c('ink',.25); g.setLineDash([6, 6]); g.beginPath(); g.moveTo(P.x(0), P.y(clip(o2.b) / S)); g.lineTo(P.x(1), P.y(clip(o2.w * S + o2.b) / S)); g.stroke(); g.setLineDash([]); } }
        if (m && Number.isFinite(m.w)) {
          if (res.v === 'on') pts.forEach(([x, y]) => { g.strokeStyle = A.c('coral',.75); g.beginPath(); g.moveTo(P.x(x / S), P.y(y / S)); g.lineTo(P.x(x / S), P.y(clip(m.w * x + m.b) / S)); g.stroke(); });
          g.strokeStyle = A.c('gold'); g.lineWidth = 2.5; g.beginPath(); g.moveTo(P.x(0), P.y(clip(m.b) / S)); g.lineTo(P.x(1), P.y(clip(m.w * S + m.b) / S)); g.stroke(); g.lineWidth = 1;
          const yh = m.w * px.v + m.b; g.fillStyle = A.c('violet'); g.beginPath(); g.arc(P.x(px.v / S), P.y(clip(yh) / S), 6, 0, 7); g.fill();
        }
        g.restore();
        pts.forEach(([x, y]) => { g.beginPath(); g.arc(P.x(x / S), P.y(y / S), 5, 0, 7); g.fillStyle = A.c('cyan'); g.fill(); });
        o.cv.setAttribute('aria-label', L3(T(`${pts.length} points et la droite de régression`, `${pts.length} points and the regression line`, `${pts.length} نقطة ومستقيم الانحدار`)));
      }
      function drawLoss() {
        lt.textContent = L3(T('Évolution de la MSE (descente de gradient)', 'MSE over time (gradient descent)', 'تطوّر MSE (الانحدار التدرّجي)'));
        const g = lo.g; g.clearRect(0, 0, lo.w, lo.h); const pad = 22; g.strokeStyle = A.c('ink',.3); g.beginPath(); g.moveTo(pad, 6); g.lineTo(pad, lo.h - pad); g.lineTo(lo.w - 6, lo.h - pad); g.stroke();
        const hs = hist.filter(Number.isFinite); if (mode.v !== 'gd' || hs.length < 2) return;
        const mx = Math.max(...hs), opt = metrics(pts, ols(pts)).mse, X = i => pad + i * (lo.w - pad - 8) / (hs.length - 1), Y = v => lo.h - pad - Math.min(1, v / mx) * (lo.h - pad - 10);
        g.strokeStyle = A.c('ink',.35); g.setLineDash([4, 4]); g.beginPath(); g.moveTo(pad, Y(opt)); g.lineTo(lo.w - 6, Y(opt)); g.stroke(); g.setLineDash([]);
        g.strokeStyle = A.c('gold'); g.lineWidth = 2; g.beginPath(); hs.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))); g.stroke(); g.lineWidth = 1;
      }
      function kpis() {
        const m = cur(), M = metrics(pts, m), o2 = ols(pts);
        const eq = m && Number.isFinite(m.w) ? `ŷ = ${fmt(m.w, 3)}·x ${m.b < 0 ? '−' : '+'} ${fmt(Math.abs(m.b), 3)}` : '–';
        ctx.kpi([
          { k: T('Équation', 'Equation', 'المعادلة'), v: eq }, { k: T('MSE', 'MSE', 'MSE'), v: fmt(M.mse, 3), cls: diverged ? 'warn' : '' }, { k: T('RMSE', 'RMSE', 'RMSE'), v: fmt(M.rmse, 3) }, { k: T('R²', 'R²', 'R²'), v: fmt(M.r2, 3) },
          { k: T('Prédiction ŷ', 'Prediction ŷ', 'التنبؤ ŷ'), v: m && Number.isFinite(m.w) ? fmt(m.w * px.v + m.b, 2) : '–' },
          ...(mode.v === 'gd' ? [{ k: T('Itérations', 'Iterations', 'التكرارات'), v: String(it) }, { k: T('Écart à l\'optimum (MSE)', 'Gap to optimum (MSE)', 'الفرق عن الأمثل (MSE)'), v: diverged ? L3(T('divergence : réduisez α', 'diverging: lower α', 'تباعد: خفّض α')) : o2 ? fmt(M.mse - metrics(pts, o2).mse, 5) : '–', cls: diverged ? 'warn' : '' }] : []),
        ]);
      }
      o.onresize = draw; lo.onresize = drawLoss; ctx.relabel(drawLoss);
      resetGD();
      return { step, reset: resetGD, lang: () => { draw(); kpis(); drawLoss(); } };
    }
  });
})();
