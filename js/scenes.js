/* Scènes de l'accueil : trois projets, constellation, circuit, laboratoire, connexion finale (la démonstration E-commerce est dans clic.js).
   Une seule boucle pour toutes ; une scène ne se dessine que si elle est à l'écran. Animations réduites : une image fixe, lisible, par scène. */
(() => {
  const A = window.APP, K = window.CONTENT; if (!A) return;
  const { $, $$, t, L, esc } = A, root = document.documentElement, TAU = Math.PI * 2;
  const live = () => A.motion() && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = x => x * x * (3 - 2 * x);
  const rtl = () => document.dir === 'rtl', pale = () => root.dataset.theme === 'lunar';
/* deux palettes : l'accueil est noir, blanc, bleu ; /competences/ garde celle du reste du site.
     gold : matière et traits · hot : reflets · blu : ce qui circule, se choisit ou se connecte · pul : l'impulsion elle-même */
  const HOME = document.body.dataset.page === 'home', PAL = HOME
    ? { l: { gold: '82 82 91', soft: '113 113 122', hot: '9 9 11', ink: '9 9 11', leaf: '63 63 70', bg: '255 255 255', blu: '37 99 235', pul: '29 78 216' }, d: { gold: '161 161 170', soft: '122 122 131', hot: '250 250 250', ink: '250 250 250', leaf: '196 196 204', bg: '5 5 5', blu: '59 130 246', pul: '147 197 253' } }
    : { l: { gold: '122 84 28', soft: '110 100 86', hot: '70 40 6', ink: '29 29 31', leaf: '74 104 74', bg: '255 255 255', blu: '122 84 28', pul: '70 40 6' }, d: { gold: '232 208 160', soft: '133 133 133', hot: '255 244 218', ink: '245 245 247', leaf: '150 178 142', bg: '5 5 5', blu: '232 208 160', pul: '255 244 218' } };
  let C; const ink = () => { C = PAL[pale() ? 'l' : 'd']; }; ink();
  const col = (k, a = 1) => `rgb(${C[k]}/${a})`, font = (s, w = 500) => `${w} ${s}px ${document.documentElement.lang === 'ar' ? '"Noto Sans Arabic",' : ''}${HOME ? 'Geist,' : ''}-apple-system,BlinkMacSystemFont,Inter,sans-serif`;

  /* ---------- boucle commune ---------- */
  const all = new Set(); let raf = 0, last = 0;
  const tick = n => { raf = 0; const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; let any = false; all.forEach(s => { if (!s.on) return; if (live()) { any = true; s.t += dt; s.f(dt, s.t); } else if (!s.still) { s.still = true; s.t = s.pose ?? 4; s.f(0, s.t); } }); if (any && !document.hidden) raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver(es => { es.forEach(e => { const s = [...all].find(x => x.el === e.target); if (s) { s.on = e.isIntersecting; s.enter && s.on && s.enter(); s.leave && !s.on && s.leave(); } }); kick(); }, { rootMargin: '8% 0px' });
  const scene = (el, f, o = {}) => { const s = { el, f, t: 0, on: false, still: false, ...o }; all.add(s); io.observe(el); return s; };
  const again = () => { ink(); all.forEach(s => { s.still = false; s.reset && s.reset(); }); kick(); };
  new MutationObserver(() => setTimeout(again, 60)).observe(root, { attributes: true, attributeFilter: ['data-theme', 'dir', 'lang'] });
  new MutationObserver(again).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', kick);
  /* canvas net à la bonne taille ; renvoie [contexte, largeur, hauteur] */
  const fit = cv => { const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round'; return [c, w, h]; };
  let mx = 0, my = 0; addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  const dot = (c, x, y, r, k, a) => { c.fillStyle = col(k, a); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const glow = (c, x, y, r, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r * 5); g.addColorStop(0, col('pul', .55 * a)); g.addColorStop(.25, col('blu', .22 * a)); g.addColorStop(1, col('blu', 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 5, 0, TAU); c.fill(); dot(c, x, y, r, 'pul', a); };

  /* ---------- appareils en volume (volume.js) ; sans WebGL, les captures restent affichées à plat ---------- */
  const vol = (host, els, pose, before, gate) => {
    if (!host || !window.VOL || !VOL.ok) return null; let s, a = 0, b = 0;
    const items = els.map(o => { const it = { kind: 'phone', ...o, img: o.el.querySelector('img') }; it.sp = VOL.turn(o.el, () => live() && st.on); it.at = q => pose(it, q, a, b); return it; });
    const st = VOL.stage(host, items, { ready: () => { s.still = false; kick(); } });
    s = scene(host, (dt, t) => { before && before(); if (!st.on || gate && !gate()) return; a += (mx - a) * .07; b += (my - b) * .07; items.forEach(i => { i.turn = i.sp.step(dt); }); s.now = t; st.draw(a, b, pale()); }, { enter: () => st.open(), leave: () => st.close(), reset: () => st.reset(), pose: 0 });
    if (gate) new MutationObserver(() => { s.still = false; kick(); }).observe(host, { attributes: true, attributeFilter: ['class'] });   /* animations réduites : une image quand ils apparaissent */
    return st;
  };
  const cover = (r, W0) => (x, w, h, img) => { const iw = img.naturalWidth, ih = img.naturalHeight; x.drawImage(img, 0, 0, Math.min(iw, ih * r), ih, 0, 0, w, h); };

  /* téléphones du récit : ils arrivent de dos, se retournent, puis suivent un peu la souris */
  const devs = $('.devs'), act4 = devs;
  if (devs) vol(devs, $$('.dev', devs).map(el => ({ el, kind: el.classList.contains('watch') ? 'watch' : 'phone', paint: el.classList.contains('watch') ? cover(.83) : null })), (it, q, a, b) => {
    const v = live() ? parseFloat(act4.style.getPropertyValue('--v') || 1) : 1, k = 1 - clamp(v * 1.25), n = performance.now() / 1000, big = it.el.classList.contains('big'), rest = big ? (rtl() ? .32 : -.32) : clamp(-q.x / (q.box.width * .26), -1, 1) * .62;
    return { x: q.x, y: q.y - k * 90, w: q.w, z: big ? 40 : 0, rx: -.05 + b * .10 + k * .3, ry: rest + a * .2 + (live() ? Math.sin(n * .6 + q.x * .01) * .04 : 0) + k * (it.el.classList.contains('watch') ? -2.4 : 2.9) + (it.turn || 0), rz: 0 };
  }, null, () => devs.classList.contains('on'));
  if (devs) { let a = 0, b = 0; scene(devs.parentElement, () => { a += (mx - a) * .06; b += (my - b) * .06; devs.style.setProperty('--tx', a.toFixed(3)); devs.style.setProperty('--ty', b.toFixed(3)); }); }

  /* ---------- 01 · bibliothèque des odeurs ----------
     De vraies molécules (squelettes) dérivent vers le capteur, s'y défont, et chacune fait réagir les quatre voies à sa manière : c'est l'empreinte. */
  const po = $('.pj-o');
  if (po) {
    const cv = $('.pj-c', po) || po.querySelector('canvas');
    const MOL = [
      { k: 'cp.vin', a: [['C', -1.3, .35, 0], ['C', 0, -.35, .1], ['O', 1.25, .4, 0], ['H', -2.1, -.3, .3], ['H', -1.4, 1.1, -.6], ['H', .05, -1, .8], ['H', .05, -1, -.7], ['H', 2, -.1, .1]], b: [[0, 1], [1, 2], [0, 3], [0, 4], [1, 5], [1, 6], [2, 7]], f: [.95, .35, .6, .2] },
      { k: 'cp.banane', a: [['C', -3.2, .4, 0], ['C', -2.1, -.3, .2], ['O', -2.1, -1.5, .3], ['O', -1, .4, 0], ['C', .15, -.25, -.2], ['C', 1.25, .45, .1], ['C', 2.35, -.3, 0], ['C', 3.5, .35, .3], ['C', 2.35, -1.5, -.4]], b: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8]], f: [.4, .9, .3, .55] },
      { k: 'cp.cafe', a: [['O', -1.2, .7, 0], ['C', -.2, 1.25, .1], ['C', .75, .5, .1], ['C', .3, -.75, 0], ['C', -1, -.6, -.1], ['C', 1.2, -1.75, .1], ['S', 2.75, -1.25, .3], ['H', 3.2, -2.1, .5]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6], [6, 7]], f: [.3, .5, .95, .8] },
      { k: 'cp.gaz', a: [['C', 0, 0, 0], ['H', 0, 1.1, 0], ['H', 1, -.4, .3], ['H', -.7, -.4, .8], ['H', -.35, -.4, -1]], b: [[0, 1], [0, 2], [0, 3], [0, 4]], f: [1, .2, .25, 1] }
    ];
    const RAD = { C: .3, O: .36, S: .44, H: .17 }, lv = [.1, .1, .1, .1], hist = [[], [], [], []], bits = []; let flow = [], next = 0, k = 0;
    const mol = (c, m, x, y, s, r, al) => {
      const cy = Math.cos(r), sy = Math.sin(r), cx = Math.cos(r * .37 + .5), sx = Math.sin(r * .37 + .5), P = m.a.map(([e, X, Y, Z]) => { const x1 = X * cy + Z * sy, z1 = Z * cy - X * sy, y1 = Y * cx - z1 * sx, z2 = z1 * cx + Y * sx; return [x + x1 * s, y + y1 * s, z2, e]; });
      m.b.forEach(([i, j]) => { const a = P[i], b = P[j], g = c.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, col(a[3] === 'H' ? 'soft' : 'gold', .75 * al)); g.addColorStop(1, col(b[3] === 'H' ? 'soft' : 'gold', .75 * al)); c.strokeStyle = g; c.lineWidth = s * .09; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); });
      P.slice().sort((a, b) => a[2] - b[2]).forEach(([X, Y, Z, e]) => { const q = s * RAD[e] * (1 + Z * .06), g = c.createRadialGradient(X - q * .35, Y - q * .45, q * .05, X, Y, q), d = clamp(.75 + Z * .12, .4, 1); g.addColorStop(0, pale() ? `rgb(244 244 245/${al})` : col('hot', al)); g.addColorStop(.45, pale() ? `rgb(${e === 'O' ? '82 82 91' : e === 'H' ? '212 212 216' : '125 125 135'}/${al})` : col(e === 'H' || e === 'O' ? 'soft' : 'gold', al * d)); g.addColorStop(1, `rgb(${pale() ? (e === 'O' ? '24 24 27' : e === 'H' ? '161 161 170' : '63 63 70') : e === 'O' ? '24 24 27' : e === 'S' ? '82 82 91' : e === 'H' ? '44 44 48' : '39 39 42'}/${al})`); c.fillStyle = g; c.beginPath(); c.arc(X, Y, q, 0, TAU); c.fill(); });
    };
    scene(cv, (dt, tm) => {
      const [c, w, h] = fit(cv), sm = w < 861, dir = rtl() ? -1 : 1, X = u => dir > 0 ? u * w : (1 - u) * w, base = sm ? h * .56 : h * .5, sen = sm ? .52 : .6, S = sm ? 15 : clamp(w / 62, 18, 27);
      if (!dt && !flow.length) { flow = [{ m: MOL[2], u: .2, y: 0, r: 1 }, { m: MOL[1], u: .44, y: .3, r: 2 }]; hist.forEach((a, i) => { for (let j = 0; j < 220; j++) a.push(.12 + .5 * MOL[2].f[i] * Math.exp(-Math.pow((j - 120) / 34, 2)) + .04 * Math.sin(j * .3 + i)); }); }
      next -= dt; if (dt && next <= 0) { flow.push({ m: MOL[k++ % 4], u: -.12, y: Math.sin(k * 2.1) * .5, r: k }); next = sm ? 4.6 : 3.4; }
      flow.forEach(f => { f.u += dt * (sm ? .1 : .085); f.r += dt * .55; const q = clamp((f.u - sen + .06) / .07), y = base + f.y * (sm ? 46 : h * .13) + Math.sin(f.r * 1.2) * 8; if (q > 0 && !f.hit) { f.hit = 1; for (let i = 0; i < 46; i++) bits.push({ u: f.u + (Math.random() - .3) * .05, y: y + (Math.random() - .5) * S * 3, v: .1 + Math.random() * .16, l: 1, w: Math.random() * 6 }); f.push = 1; } if (f.hit && f.push > 0) { f.push -= dt * .55; f.m.f.forEach((v, i) => { lv[i] += (v - lv[i]) * dt * 3.2; }); } if (q < 1) { mol(c, f.m, X(f.u), y, S, f.r, (1 - q) * clamp((f.u + .1) / .12)); c.fillStyle = col('soft', (1 - q) * clamp(f.u / .1) * .95); c.font = font(sm ? 12 : 14); c.textAlign = 'center'; c.fillText(t(f.m.k), X(f.u), y + S * 3.1 + 10); } });
      flow = flow.filter(f => f.u < sen + .1 || f.push > 0);
      for (let i = bits.length; i--;) { const b = bits[i]; b.u += dt * b.v; b.l -= dt * .5; b.y += Math.sin(tm * 2 + b.w) * .4 + ((sm ? h * .62 : base) - b.y) * dt * .6; if (b.l <= 0) { bits.splice(i, 1); continue; } dot(c, X(b.u), b.y, 1.5, 'pul', b.l * .9); }
      /* quatre voies de mesure, qui défilent comme sur un oscilloscope */
      lv.forEach((v, i) => { lv[i] += (.1 - v) * dt * .7; hist[i].push(v + .018 * Math.sin(tm * 7 + i * 2) + .012 * Math.sin(tm * 17 + i)); while (hist[i].length > 220) hist[i].shift(); });
      const y0 = sm ? h - 26 : h - 54, H1 = sm ? 74 : 150, x0 = sm ? 0 : 0, x1 = sm ? 1 : .985;
      hist.forEach((a, i) => { const g = c.createLinearGradient(X(x0), 0, X(x1), 0); const q = i === 2 ? 'hot' : 'blu'; g.addColorStop(0, col(q, 0)); g.addColorStop(.35, col(q, .16 + .1 * i)); g.addColorStop(1, col(q, .95 - i * .12)); c.strokeStyle = g; c.lineWidth = 1.5; c.beginPath(); a.forEach((v, j) => { const x = X(mix(x0, x1, (j + 220 - a.length) / 219)), y = y0 - i * (sm ? 9 : 17) - v * H1; j ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); if (a.length) dot(c, X(x1), y0 - i * (sm ? 9 : 17) - a[a.length - 1] * H1, 2.6, i === 2 ? 'hot' : 'blu', 1); });
    }, { pose: 0 });
  }

  /* ---------- 02 · arrosage : la plante obéit à l'humidité ---------- */
  const pi = $('.pj-i');
  if (pi) {
    const cv = pi.querySelector('canvas'), out = $('.pj-i .hum b'), st = $('.pj-i .hum em'); let hum = 58, pump = 0, drops = [], up = 0, down = -1, turg = 1, shown = '', beat = 0, line = ''; const code = $$('.fw [data-l]', pi);
    const leaf = (c, x, y, a, len, wd, al) => { c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, -wd, len, wd); g.addColorStop(0, col('leaf', .5 * al)); g.addColorStop(.55, col('leaf', .16 * al)); g.addColorStop(1, col('leaf', .05 * al)); c.fillStyle = g; c.strokeStyle = col('leaf', .95 * al); c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * .22, -wd * 1.25, len * .72, -wd * .95, len, 0); c.bezierCurveTo(len * .72, wd * .85, len * .22, wd * 1.1, 0, 0); c.fill(); c.stroke(); c.lineWidth = .9; c.strokeStyle = col('leaf', .7 * al); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -wd * .08, len * .97, 0); for (let i = 1; i < 7; i++) { const u = i / 7.5, X = len * u, e = wd * .82 * Math.sin(Math.PI * Math.pow(u, .8)); c.moveTo(X, 0); c.quadraticCurveTo(X + len * .06, -e * .55, X + len * .12, -e); c.moveTo(X, 0); c.quadraticCurveTo(X + len * .06, e * .5, X + len * .12, e * .92); } c.stroke(); c.restore(); };
    scene(cv, (dt, tm) => {
      const [c, w, h] = fit(cv), sm = w < 520, gy = h * .76, cx = w * (sm ? .37 : .42), top = h * (sm ? .14 : .1);
      /* même règle que le code : sous 35 %, la pompe démarre ; elle s'arrête quand le sol est humide */
      if (dt) { if (!pump) { hum -= dt * 4.2; if (hum < 35) { pump = 1; down = 0; } } else if (down > 1) { hum += dt * 9; if (hum > 62) pump = 0; } beat += dt; if (beat > 2.4) { beat = 0; up = 0; } if (up >= 0) up += dt * .8; if (down >= 0) down += dt * 1.1; }
      turg += (clamp((hum - 26) / 26, .25, 1) - turg) * (dt ? Math.min(1, dt * 1.6) : 1);
      const txt = Math.round(hum) + (pump ? 'w' : 'd'); if (txt !== shown) { shown = txt; out.textContent = Math.round(hum); st.textContent = pump ? t('cp.water') : `${t('cp.th')} 35 %`; st.className = pump ? 'on' : ''; }
      const ln = pump ? (down < 1.25 ? 'start' : 'busy') : 'test'; if (ln !== line) { line = ln; code.forEach(e => e.classList.toggle('on', e.dataset.l === ln)); }
      /* sol, en couches de points, plus sombre et plus dense quand il est humide */
      const g = c.createLinearGradient(0, gy, 0, h); g.addColorStop(0, col('gold', .1 + hum / 900)); g.addColorStop(1, col('gold', 0)); c.fillStyle = g; c.fillRect(0, gy, w, h - gy);
      c.strokeStyle = col('gold', .55); c.lineWidth = 1.2; c.beginPath(); for (let x = 0; x <= w; x += 8) { const y = gy + Math.sin(x * .018) * 3 + Math.sin(x * .05) * 1.4; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      for (let i = 0; i < 150; i++) { const a = (i * 97.13) % 1000 / 1000, b = (i * 41.7) % 1000 / 1000; dot(c, a * w, gy + 8 + b * (h - gy - 8), .7 + (i % 3) * .4, 'soft', (.2 + hum / 190) * (1 - b * .8)); }
      /* racines : l'eau remonte par impulsions pendant l'arrosage */
      const roots = [[-.16, .16], [-.09, .2], [.02, .22], [.1, .19], [.18, .14]]; roots.forEach(([dx, dy], i) => { const x2 = cx + dx * w, y2 = gy + dy * h, f = u => [mix(mix(cx, cx + dx * w * .2, u), mix(cx + dx * w * .2, x2, u), u), mix(mix(gy, gy + dy * h * .6, u), mix(gy + dy * h * .6, y2, u), u)]; c.strokeStyle = col('gold', .5); c.lineWidth = 1.3; c.beginPath(); c.moveTo(cx, gy); for (let j = 1; j <= 16; j++) c.lineTo(...f(j / 16)); c.stroke(); c.lineWidth = .8; [.45, .7].forEach((u, q) => { const p = f(u), s = (i + q) % 2 ? 1 : -1; c.beginPath(); c.moveTo(...p); c.quadraticCurveTo(p[0] + s * 10, p[1] + 6, p[0] + s * 20, p[1] + 16); c.stroke(); }); if (pump && down > 1.4) for (let q = 0; q < 2; q++) { const p = f(1 - (tm * .5 + i * .21 + q * .5) % 1); dot(c, ...p, 2, 'pul', .95); } });
      /* tige et feuilles */
      const sway = Math.sin(tm * .7) * 5 * (live() ? 1 : 0) + (live() ? mx * 7 : 0), bend = (1 - turg) * w * .07, H = gy - top, stem = u => [cx + Math.sin(u * 2.3) * w * .035 + (sway * u * u) + bend * u * u * 1.6, gy - H * u * (1 - .1 * (1 - turg) * u)];
      c.strokeStyle = col('leaf', .95); for (let j = 0; j < 30; j++) { const a = stem(j / 30), b = stem((j + 1) / 30); c.lineWidth = mix(5, 1.6, j / 30); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
      const N = sm ? 8 : 10; for (let i = 0; i < N; i++) { const u = .2 + .76 * i / (N - 1), s = i % 2 ? 1 : -1, p = stem(u), size = (sm ? .3 : .27) * Math.min(w, h) * (1 - .62 * Math.pow(u, 1.4)) * (i ? 1 : .8), droop = (1 - turg) * 1.25 + .035 * Math.sin(tm * .9 + i), a = s > 0 ? -.62 + u * -.35 + droop : Math.PI + .62 + u * .35 - droop; leaf(c, p[0], p[1], a, size, size * .2, .8 + .2 * turg); }
      const tip = stem(1); leaf(c, tip[0], tip[1], -Math.PI / 2 + (1 - turg) * 1.1 - .15, h * .055, h * .012, 1); leaf(c, tip[0], tip[1], -Math.PI / 2 + (1 - turg) * 1.1 + .35, h * .045, h * .01, 1);
      /* sonde, carte, serveur */
      const sx = w * (sm ? .74 : .72), bx = w * (sm ? .84 : .82), by = gy - h * .15, vx = bx, vy = h * .16, bw = sm ? 27 : 36;
      c.strokeStyle = col('gold', .9); c.lineWidth = 1.4; c.beginPath(); c.roundRect(sx - 8, gy - 26, 16, 22, 3); c.moveTo(sx - 6, gy - 4); c.lineTo(sx - 6, gy + h * .1); c.lineTo(sx, gy + h * .125); c.lineTo(sx + 6, gy + h * .1); c.lineTo(sx + 6, gy - 4); c.stroke();
      c.strokeStyle = col('gold', .5); c.beginPath(); c.moveTo(sx, gy - 26); c.bezierCurveTo(sx, by, sx, by, bx - bw, by); c.stroke();
      const box = (x, y, a, b, r) => { const q = c.createLinearGradient(x - a, y - b, x + a, y + b); q.addColorStop(0, col('gold', .3)); q.addColorStop(.5, col('gold', .07)); q.addColorStop(1, col('gold', .2)); c.fillStyle = q; c.strokeStyle = col('gold', .9); c.lineWidth = 1.3; c.beginPath(); c.roundRect(x - a, y - b, a * 2, b * 2, r); c.fill(); c.stroke(); };
      box(bx, by, bw, bw * .56, 5); c.strokeStyle = col('gold', .6); c.beginPath(); for (let i = 0; i < 6; i++) { const X = bx - bw * .75 + i * bw * .3; c.moveTo(X, by - bw * .56); c.lineTo(X, by - bw * .7); c.moveTo(X, by + bw * .56); c.lineTo(X, by + bw * .7); } c.stroke();
      [0, 1, 2].forEach(i => box(vx, vy + i * bw * .5, bw, bw * .19, 3)); [0, 1, 2].forEach(i => dot(c, vx + bw * .7, vy + i * bw * .5, 1.8, 'blu', .5 + .5 * Math.sin(tm * 3 + i * 2)));
      c.font = font(sm ? 12 : 13); c.fillStyle = col('ink', .92); c.textAlign = 'center'; c.fillText('ESP32', bx, by + bw * 1.15 + 6); c.fillText(t('cp.srv'), vx, vy - bw * .5);
      const y1 = vy + bw * 1.35, y2 = by - bw * .85; c.setLineDash([2, 6]); c.strokeStyle = col('soft', .8); c.beginPath(); c.moveTo(bx - 6, y1); c.lineTo(bx - 6, y2); c.moveTo(bx + 6, y1); c.lineTo(bx + 6, y2); c.stroke(); c.setLineDash([]);
      if (up >= 0 && up < 1) glow(c, bx - 6, mix(y2, y1, ease(up)), 2.6); if (down >= 0 && down < 1) glow(c, bx + 6, mix(y1, y2, ease(clamp(down))), 3.4);
      /* gouttes : seulement quand la pompe tourne */
      const nx = cx + w * (sm ? .17 : .2), ny = gy - h * (sm ? .1 : .13); c.strokeStyle = col('gold', .8); c.lineWidth = 2; c.beginPath(); c.moveTo(bx - bw, by + 6); c.bezierCurveTo(bx - w * .13, by + 6, nx + w * .06, ny - 26, nx, ny); c.stroke(); dot(c, nx, ny, 3.4, 'blu', 1);
      if (dt && pump && down > 1 && Math.random() < dt * 26) drops.push({ x: nx + (Math.random() - .5) * 5, y: ny + 4, vx: -26 - Math.random() * w * .16, vy: 0, r: 1.8 + Math.random() * 1.7 });
      if (!dt) drops = [0, 1, 2, 3, 4].map(i => ({ x: nx - i * 9, y: ny + 12 + i * i * 4, r: 2.4 }));
      for (let i = drops.length; i--;) { const d = drops[i]; d.vy = (d.vy || 0) + dt * 420; d.x += (d.vx || 0) * dt; d.y += d.vy * dt; if (d.y > gy + 2) { c.strokeStyle = col('blu', .7); c.lineWidth = 1; c.beginPath(); c.ellipse(d.x, gy + 2, 9, 2.4, 0, 0, TAU); c.stroke(); drops.splice(i, 1); continue; } const q = c.createRadialGradient(d.x - d.r * .3, d.y - d.r * .2, 0, d.x, d.y, d.r * 1.7); q.addColorStop(0, col('pul', 1)); q.addColorStop(1, col('blu', .6)); c.fillStyle = q; c.beginPath(); c.moveTo(d.x, d.y - d.r * 2.4); c.quadraticCurveTo(d.x + d.r * 1.3, d.y - d.r * .2, d.x + d.r, d.y + d.r * .3); c.arc(d.x, d.y + d.r * .3, d.r, 0, Math.PI); c.quadraticCurveTo(d.x - d.r * 1.3, d.y - d.r * .2, d.x, d.y - d.r * 2.4); c.fill(); }
    }, { pose: 1, reset: () => { shown = ''; } });
  }

  /* 01, les deux écrans : le téléphone pivote avec le défilement, la montre passe devant */
  const pv = $('.pj-o .pj-v');
  if (pv) vol(pv, [{ el: $('.iph', pv), paint: (x, w, h, img) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f3f46'); g.addColorStop(.42, '#71717a'); g.addColorStop(1, '#18181b'); x.fillStyle = g; x.fillRect(0, 0, w, h); const ih = h * (470 / 721) / VOL.H, c = document.createElement('canvas'); c.width = w; c.height = Math.ceil(ih); const y = c.getContext('2d'); y.drawImage(img, 0, 0, w, ih); y.globalCompositeOperation = 'destination-in'; const m = y.createLinearGradient(0, 0, 0, ih); m.addColorStop(.86, '#000'); m.addColorStop(1, 'transparent'); y.fillStyle = m; y.fillRect(0, 0, w, ih); x.drawImage(c, 0, 0); } }, { el: $('.wat', pv), kind: 'watch', paint: cover(.83) }], (it, q, a, b) => {
    const wt = it.kind === 'watch', d = rtl() ? -1 : 1, k = live() ? clamp((q.box.top + q.box.height / 2 - innerHeight / 2) / innerHeight, -.9, .9) : 0, n = performance.now() / 1000, w = wt ? q.w : q.w - 14;
    const sm = innerWidth <= 860; return { x: q.x - (wt ? d * q.w * (sm ? -.06 : .1) : 0), y: wt ? q.y - q.w * (sm ? .62 : .5) : q.box.height / 2 - (q.r.top - q.box.top) - w * VOL.H / 2 - 8, w, z: wt ? 120 : 0, rx: (wt ? .1 : -.02) + b * .1 + k * .25, ry: d * (wt ? .5 : -.46) + a * .2 + k * (wt ? -.9 : 1.1) * d + (live() ? Math.sin(n * .55 + (wt ? 2 : 0)) * .05 : 0) + (it.turn || 0), rz: wt ? d * -.08 : 0 };
  });

  /* ---------- 03 · Exam AI : le défilement transforme le cours en écrans ---------- */
  const pe = $('.pj-e .pj-v');
  const unfold = [];
  if (pe) { const side = { l: -1, c: 0, r: 1 }; vol(pe, ['l', 'r', 'c'].map(k => ({ el: $('.mob.' + k, pe), k })), (it, q, a, b) => {
    unfold[0](); const o = side[it.k], f = parseFloat(pe.style.getPropertyValue('--b') || 1), sm = innerWidth <= 860, h = q.w * VOL.H, n = performance.now() / 1000;
    return { x: q.x + o * f * q.w * (sm ? .84 : 1.2), y: q.y - Math.abs(o) * f * h * (sm ? .08 : .05), w: q.w * (o ? .97 : .9 + .1 * f), z: o ? -70 : 50, rx: -.04 + b * .08, ry: -o * f * .62 - (o ? o * (1 - f) * .2 : (1 - f) * .55 - .14) + a * .16 + (live() ? Math.sin(n * .5 + o) * .035 : 0) + (it.turn || 0) };
  }); }
  if (pe) { let p = -1; scene(pe, unfold[0] = () => { const r = pe.getBoundingClientRect(), v = live() ? clamp((innerHeight * .96 - r.top) / (innerHeight * .5 + r.height * .5)) : 1; if (Math.abs(v - p) < .0005) return; p = v; pe.style.setProperty('--p', v.toFixed(4)); pe.style.setProperty('--a', ease(clamp(v / .5)).toFixed(4)); pe.style.setProperty('--b', ease(clamp((v - .42) / .5)).toFixed(4)); }); }

  /* ---------- constellation de compétences ---------- */
  const map = $('#sky-map');
  if (map && K.sky) {
    const F = HOME && K.accueil ? K.accueil.ciel.map(id => K.sky.find(f => f.id === id)) : K.sky, all1 = F.flatMap((f, i) => f.t.map(x => ({ ...x, f: i }))), ic = x => x.i ? `<i class="ic m" style="--src:url(/assets/icons/${x.i}.svg)"></i>` : `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${x.g}"/></svg>`;
    map.innerHTML = `<div class="sky-f" role="group"></div><div class="sky-s"><canvas aria-hidden="true"></canvas><div class="sky-c" aria-hidden="true"><svg viewBox="0 0 64 64"><use href="${HOME ? '/assets/brand/logo-mono.svg#sac' : '/assets/brand/logo.svg?v=6#sac'}"/></svg></div>${F.map((f, i) => `<span class="hub" data-f="${i}"></span>`).join('')}${all1.map((x, i) => `<button type="button" class="tc" data-i="${i}" data-f="${x.f}" aria-pressed="false" tabindex="${i ? -1 : 0}">${ic(x)}<span>${esc(x.n)}</span></button>`).join('')}</div><div class="sky-d" aria-live="polite"></div>`;
    const cv = map.querySelector('canvas'), S = map.querySelector('.sky-s'), D = map.querySelector('.sky-d'), FB = map.querySelector('.sky-f'), B = [...map.querySelectorAll('.tc')], HB = [...map.querySelectorAll('.hub')]; let sel = 0, fam = 0, small = false, pos = [], hubs = [], ax = 0, ay = 0, grow = 1;
    const names = () => { HB.forEach((h, i) => { h.textContent = t('co.f.' + F[i].id); }); FB.innerHTML = F.map((f, i) => `<button type="button" class="chip" data-f="${i}" aria-pressed="${i === fam}">${esc(t('co.f.' + f.id))}</button>`).join(''); };
    const kin = i => all1.map((x, j) => j !== i && x.p.some(p => all1[i].p.includes(p)) ? j : -1).filter(j => j >= 0);
    const layout = () => {
      const w = S.clientWidth, h = S.clientHeight; small = innerWidth < 861; map.classList.toggle('sm', small);
      if (small) { const own = all1.map((x, i) => x.f === fam ? i : -1).filter(i => i >= 0); pos = all1.map((x, i) => { const k = own.indexOf(i), a = -Math.PI / 2 + k / own.length * TAU; return k < 0 ? null : [w / 2 + Math.cos(a) * w * .36, h / 2 + Math.sin(a) * h * .39, .5 + (k % 2) * .4]; }); hubs = F.map(() => [w / 2, h / 2]); }
      else { let k = 0; const n = all1.length + F.length * .9; pos = []; F.forEach((f, i) => { const c0 = k; f.t.forEach((x, j) => { const a = -Math.PI * .5 + (k + .5) / n * TAU, r = j % 2 ? .335 : .452; pos.push([w / 2 + Math.cos(a) * w * r, h / 2 + Math.sin(a) * h * (r + .01), .4 + (j * 37 % 10) / 14]); k++; }); const a = -Math.PI * .5 + (c0 + f.t.length / 2) / n * TAU; hubs[i] = [w / 2 + Math.cos(a) * w * .195, h / 2 + Math.sin(a) * h * .235]; k += .9; }); }
      B.forEach((b, i) => { b.hidden = !pos[i]; });
      if (small) pos.forEach((q, i) => { if (q) { const m = B[i].offsetWidth / 2 + 6; q[0] = Math.max(m, Math.min(w - m, q[0])); } });   /* un nom long reste dans l'écran */
    };
    const show = () => {
      const x = all1[sel], near = kin(sel); B.forEach((b, i) => { b.setAttribute('aria-pressed', i === sel); b.classList.toggle('kin', near.includes(i)); b.tabIndex = i === sel ? 0 : -1; }); HB.forEach((h, i) => h.classList.toggle('on', i === x.f)); grow = 0;
      const links = x.p.map(id => { const p = K.projects.find(q => q.id === id); return `<a href="${p.url || `/projets/${p.slug}/`}">${esc(t('pjt.' + id))}</a>`; }).join('') || (x.lab ? `<a href="/laboratoires/data/">${esc(t('co.lab'))}</a>` : x.site ? '' : `<span>${esc(t('co.none'))}</span>`);
      D.innerHTML = `<b>${esc(x.n)}</b><p>${esc(L(x.d))}</p><div>${links}</div>`; if (!live()) { all.forEach(q => { if (q.el === S) q.still = false; }); kick(); }
    };
    const choose = (i, focus) => { sel = i; if (window.FOND && S.clientWidth) { const b = B[i].getBoundingClientRect(), z = S.getBoundingClientRect(); if (z.width && b.width) FOND.vers('competences', ((b.left + b.width / 2 - z.left) / z.width - .5) * .30, ((b.top + b.height / 2 - z.top) / z.height - .5) * .34, ((i % 5) - 2) * .07); } if (small && all1[i].f !== fam) { fam = all1[i].f; names(); layout(); } show(); if (focus) B[i].focus({ preventScroll: true }); };
    S.addEventListener('click', e => { const b = e.target.closest('.tc'); if (b) choose(+b.dataset.i); }); S.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.tc'); if (b && +b.dataset.i !== sel) choose(+b.dataset.i); });
    S.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const v = B.map((b, i) => b.hidden ? -1 : i).filter(i => i >= 0), k = v.indexOf(sel), s = rtl() && /Left|Right/.test(e.key) ? -d : d; choose(v[(k + s + v.length) % v.length], true); });
    FB.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; fam = +b.dataset.f; names(); layout(); choose(all1.findIndex(x => x.f === fam)); FB.querySelector(`[data-f="${fam}"]`).focus({ preventScroll: true }); });
    scene(S, (dt, tm) => {
      const [c, w, h] = fit(cv); if (!pos.length) layout(); ax += ((live() ? mx : 0) - ax) * .05; ay += ((live() ? my : 0) - ay) * .05; grow = dt ? Math.min(1, grow + dt * 1.5) : 1; const e = ease(grow), o = [w / 2, h / 2], wob = small || !dt ? 0 : 3.5;
      const at = (p, i, z = p[2] || .3) => [p[0] - ax * 16 * z + Math.sin(tm * .5 + i * 1.7) * wob, p[1] - ay * 12 * z + Math.cos(tm * .43 + i * 2.3) * wob], Q = pos.map((p, i) => p && at(p, i)), H = hubs.map((p, i) => at(p, i + 50, .2));
      B.forEach((b, i) => { if (Q[i]) b.style.transform = `translate(${Q[i][0].toFixed(1)}px,${Q[i][1].toFixed(1)}px) translate(-50%,-50%)`; }); HB.forEach((b, i) => { b.style.transform = `translate(${H[i][0].toFixed(1)}px,${H[i][1].toFixed(1)}px) translate(-50%,-50%)`; });
      const seg = (a, b, k, al, lw = 1) => { c.strokeStyle = col(k, al); c.lineWidth = lw; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
      if (!small) { c.strokeStyle = col('soft', .22); c.lineWidth = 1; [.195, .335, .452].forEach((r, i) => { c.beginPath(); c.ellipse(o[0], o[1], w * r, h * (r + .025), 0, 0, TAU); c.setLineDash(i ? [1, 7] : []); c.stroke(); }); c.setLineDash([]); H.forEach((p, i) => seg(o, p, 'soft', .3)); }
      Q.forEach((p, i) => { if (p) seg(small ? o : H[all1[i].f], p, 'soft', i === sel ? 0 : .28); });
      const s = Q[sel]; if (!s) return; const hub = small ? o : H[all1[sel].f], lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      if (!small) seg(o, hub, 'blu', .8, 1.4); seg(hub, lerp(hub, s, e), 'blu', .9, 1.4);
      kin(sel).forEach((j, n) => { const b = Q[j]; if (!b) return; const m = [mix((s[0] + b[0]) / 2, o[0], .35), mix((s[1] + b[1]) / 2, o[1], .35)], f = u => lerp(lerp(s, m, u), lerp(m, b, u), u); c.strokeStyle = col('blu', .5); c.lineWidth = 1; c.beginPath(); c.moveTo(...s); for (let q = 1; q <= 22; q++) c.lineTo(...f(q / 22 * e)); c.stroke(); if (dt) dot(c, ...f((tm * .35 + n * .19) % 1 * e), 1.9, 'pul', .9); });
      if (dt) glow(c, ...lerp(hub, s, (tm * .6) % 1), 2.2, .9);
    }, { reset: () => { names(); layout(); show(); } });
    new ResizeObserver(() => { layout(); all.forEach(s => { if (s.el === S) s.still = false; }); kick(); }).observe(S);
    const list = $('.sky-list'); $$('[data-co]').forEach(b => b.addEventListener('click', () => { const m = b.dataset.co === 'map'; map.hidden = !m; if (list) list.hidden = m; $$('[data-co]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    A.onLang(() => { names(); show(); });
  }

  /* ---------- parcours : la piste se trace au défilement ---------- */
  const cir = $('.cir');
  if (cir) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.classList.add('cir-s'); cir.prepend(svg); let tab = [], pads = [], len = 0, cur = 0, gold, head;
    const build = () => {
      const w = cir.clientWidth, h = cir.clientHeight, li = $$('.cir>li'), one = innerWidth < 861, d = rtl() ? -1 : 1, X = v => d > 0 ? v : w - v, ax1 = one ? 18 : w / 2; if (!w) return;
      pads = li.map((e, i) => ({ e, y: e.offsetTop + (one ? 14 : 30), x: one ? ax1 : ax1 + (i % 2 ? 1 : -1) * 34 }));
      let D = `M${X(ax1)} 0`, y = 0, x = ax1, extra = ''; pads.forEach((p, i) => { const dx = p.x - x; if (one) { const m = (y + p.y) / 2, o = i ? 9 : 0; if (o && p.y - y > 90) D += `V${m - 26}L${X(x + o)} ${m - 26 + o}V${m + 26 - o}L${X(x)} ${m + 26}`; D += `V${p.y}`; } else { const m = (y + p.y) / 2; D += `V${m - Math.abs(dx) / 2}L${X(p.x)} ${m + Math.abs(dx) / 2}V${p.y}`; const s = i % 2 ? 1 : -1; extra += `M${X(p.x + s * 13)} ${p.y}H${X(p.x + s * 64)}M${X(p.x - s * 13)} ${p.y - 9}H${X(p.x - s * 60)}l${-s * d * 22} -22h${-s * d * 70}M${X(p.x - s * 13)} ${p.y}H${X(p.x - s * 92)}l${-s * d * 18} 18h${-s * d * 96}M${X(p.x - s * 13)} ${p.y + 9}H${X(p.x - s * 48)}l${-s * d * 34} 34h${-s * d * 36}`; } x = p.x; y = p.y; });
      const vias = one ? '' : pads.map((p, i) => { const s = i % 2 ? 1 : -1; return [[-152, -31], [-206, 18], [-118, 43]].map(([a, b]) => `<circle cx="${X(p.x + s * a)}" cy="${p.y + b}" r="3.500"/>`).join(''); }).join('');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('width', w); svg.setAttribute('height', h); svg.innerHTML = `<path class="ex" d="${extra}"/><g class="vi">${vias}</g><path class="tk" d="${D}"/><path class="gd" d="${D}"/>${pads.map((p, i) => `<g class="chipx" transform="translate(${X(p.x)} ${p.y})"><path d="M-13-6h-5M-13 0h-5M-13 6h-5M13-6h5M13 0h5M13 6h5M-6-13v-5M0-13v-5M6-13v-5M-6 13v5M0 13v5M6 13v5"/><rect x="-13" y="-13" width="26" height="26" rx="5"/><circle r="${i === pads.length - 1 ? 5.500 : 4}"/></g>`).join('')}<g class="hd"><circle r="16"/><circle r="4.500"/></g>`;
      gold = svg.querySelector('.gd'); head = svg.querySelector('.hd'); len = gold.getTotalLength(); tab = []; for (let i = 0; i <= 260; i++) { const p = gold.getPointAtLength(len * i / 260); tab.push([p.y, p.x]); } gold.style.strokeDasharray = len; paint(cur);
    };
    const paint = y => { let i = 0; while (i < tab.length - 1 && tab[i][0] < y) i++; const k = i / 260; if (!gold) return; gold.style.strokeDashoffset = len * (1 - k); head.setAttribute('transform', `translate(${tab[i][1]} ${tab[i][0]})`); svg.querySelectorAll('.chipx').forEach((g, j) => { const on = tab[i][0] >= pads[j].y - 3; g.classList.toggle('on', on); pads[j].e.classList.toggle('on', on); }); };
    scene(cir, dt => { const r = cir.getBoundingClientRect(), end = pads.length ? pads[pads.length - 1].y : r.height, to = live() ? clamp(innerHeight * .66 - r.top, 0, end) : end; cur = dt ? cur + (to - cur) * Math.min(1, dt * 7) : to; paint(cur); });
    new ResizeObserver(build).observe(cir); A.onLang(() => setTimeout(build, 30)); document.fonts?.ready.then(build);
  }

  /* ---------- laboratoire : sept instruments, un seul écran ---------- */
  const lab = $('.lab');
  if (lab) {
    const cv = lab.querySelector('.lab-s canvas'), term = $('.lab-t'), tabs = $$('.lab [role=tab]'), pan = $('#lab-v'); let cur = 'term', tm = 0, st = {};
    const txt = (c, s, x, y, k = 'ink', a = 1, z = 13, al = 'start', w = 500) => { c.font = font(z, w); c.textAlign = al; c.fillStyle = col(k, a); c.direction = rtl() ? 'rtl' : 'ltr'; c.fillText(s, x, y); }, mono = (c, s, x, y, k, a, z = 12) => { c.font = `400 ${z}px "Geist Mono",ui-monospace,Menlo,monospace`; c.textAlign = 'left'; c.fillStyle = col(k, a); c.fillText(s, x, y); };
    const DRAW = {
      arch(c, w, h, m) { const sm = w < 480, N = ['Client', 'Gateway', 'Orders', 'Products', 'H2'].map((n, i) => [n, w * (.1 + i * .2), h * (.5 + (i % 2 ? -.13 : .1))]), u = m * .42 % 1.25, seg = Math.min(3.999, u * 4), i = Math.floor(seg), f = ease(seg - i); N.forEach((a, k) => { const b = N[k + 1]; if (b) { c.strokeStyle = col('soft', .55); c.lineWidth = 1.2; c.beginPath(); c.moveTo(a[1], a[2]); c.bezierCurveTo((a[1] + b[1]) / 2, a[2], (a[1] + b[1]) / 2, b[2], b[1], b[2]); c.stroke(); } }); N.forEach(([n, x, y], k) => { const on = u < 1 && (k === i || k === i + 1 && f > .8), r = sm ? 19 : 32; c.fillStyle = col('bg', 1); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = col(on ? 'blu' : 'gold', on ? 1 : .55); c.lineWidth = on ? 2 : 1.2; c.stroke(); c.strokeStyle = col(on ? 'blu' : 'gold', on ? .5 : .16); c.beginPath(); c.arc(x, y, r + 7 + (on ? 4 * Math.sin(m * 6) : 0), 0, TAU); c.stroke(); dot(c, x, y, on ? 5 : 3, on ? 'blu' : 'gold', on ? 1 : .7); txt(c, n, x, y + r + 30, 'ink', on ? 1 : .72, sm ? 11 : 13, 'center'); }); if (u < 1) { const a = N[i], b = N[i + 1], mid = (a[1] + b[1]) / 2, q = (p0, p1, p2, p3) => (1 - f) ** 3 * p0 + 3 * (1 - f) ** 2 * f * p1 + 3 * (1 - f) * f * f * p2 + f ** 3 * p3; glow(c, q(a[1], mid, mid, b[1]), q(a[2], a[2], b[2], b[2]), 4); } },
      play(c, w, h, m) { const n = w < 480 ? 18 : 30; if (!st.a || st.n !== n || st.done > 1.6) st = { n, a: Array.from({ length: n }, (_, i) => ((i * 7 + 3) % n + 1) / n), i: 0, j: 0, w: 0, done: 0, l: m }; const dt = Math.min(.1, m - st.l); st.l = m; st.w += dt; while (st.w > .02 && !st.done) { st.w -= .02; if (st.a[st.j] > st.a[st.j + 1]) [st.a[st.j], st.a[st.j + 1]] = [st.a[st.j + 1], st.a[st.j]]; if (++st.j >= n - 1 - st.i) { st.j = 0; if (++st.i >= n - 1) st.done = .01; } } if (st.done) st.done += dt; const code = ['for (let i = 0; i < n; i++)', '  for (let j = 0; j < n-i-1; j++)', '    if (a[j] > a[j+1])', '      swap(a, j, j+1);'], x0 = 32, x1 = w - 32, bw = (x1 - x0) / n, top = h * .42; code.forEach((s, i) => mono(c, s, x0, 40 + i * 22, i === 2 && !st.done ? 'blu' : 'soft', 1, w < 480 ? 11.5 : 13)); st.a.forEach((v, i) => { const H = v * (h - top - 30), on = !st.done && (i === st.j || i === st.j + 1), g = c.createLinearGradient(0, h - 30 - H, 0, h - 30); g.addColorStop(0, col(on ? 'blu' : 'gold', on ? 1 : .75)); g.addColorStop(1, col(on ? 'blu' : 'gold', on ? .6 : .16)); c.fillStyle = g; c.beginPath(); c.roundRect(x0 + i * bw + 1.5, h - 30 - H, bw - 3, H, [3, 3, 0, 0]); c.fill(); }); },
      data(c, w, h, m) { if (!st.p || m - st.s > 9) { let r = 11; const R = () => (r = r * 16807 % 2147483647) / 2147483647, ce = [[.25, .34], [.7, .27], [.55, .74]]; st = { s: m, k: -1, p: Array.from({ length: 105 }, (_, i) => [ce[i % 3][0] + (R() + R() + R() - 1.5) * .22, ce[i % 3][1] + (R() + R() + R() - 1.5) * .28]), c: [[.4, .5], [.5, .4], [.48, .6]], v: [[.4, .5], [.5, .4], [.48, .6]] }; } const k = Math.floor((m - st.s) / 1.3); if (k !== st.k) { st.k = k; st.g = st.p.map(p => st.c.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])).reduce((b, d, i, a) => d < a[b] ? i : b, 0)); st.c = st.c.map((q, i) => { const z = st.p.filter((_, j) => st.g[j] === i); return z.length ? [z.reduce((s, p) => s + p[0], 0) / z.length, z.reduce((s, p) => s + p[1], 0) / z.length] : q; }); } st.v = st.v.map((q, i) => [mix(q[0], st.c[i][0], .06), mix(q[1], st.c[i][1], .06)]); const X = v => 24 + v * (w - 48), Y = v => 20 + v * (h - 40), sh = ['blu', 'soft', 'ink']; c.strokeStyle = col('soft', .14); c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 10; i++) { c.moveTo(X(i / 10), Y(0)); c.lineTo(X(i / 10), Y(1)); c.moveTo(X(0), Y(i / 10)); c.lineTo(X(1), Y(i / 10)); } c.stroke(); st.p.forEach((p, i) => { const g = st.g[i], q = st.v[g]; c.strokeStyle = col(sh[g], .16); c.beginPath(); c.moveTo(X(p[0]), Y(p[1])); c.lineTo(X(q[0]), Y(q[1])); c.stroke(); dot(c, X(p[0]), Y(p[1]), 3.4, sh[g], .95); }); st.v.forEach((q, i) => { c.strokeStyle = col('hot', 1); c.lineWidth = 2; c.beginPath(); c.arc(X(q[0]), Y(q[1]), 10, 0, TAU); c.moveTo(X(q[0]) - 5, Y(q[1])); c.lineTo(X(q[0]) + 5, Y(q[1])); c.moveTo(X(q[0]), Y(q[1]) - 5); c.lineTo(X(q[0]), Y(q[1]) + 5); c.stroke(); }); },
      ai(c, w, h, m) { const q = t('la.q'), r = t('la.r'), u = m % 9, R = rtl(), sm = w < 480, z = sm ? 14 : 17, pad = 26, n = Math.floor(clamp((u - .4) / 1.6) * q.length), rn = Math.floor(clamp((u - 3.4) / 1.8) * r.length), bub = (s, y, mine, a) => { c.font = font(z); const words = s.split(' '), L1 = []; let ln = ''; words.forEach(x => { if (c.measureText(ln + ' ' + x).width > w * (sm ? .7 : .56)) { L1.push(ln); ln = x; } else ln = ln ? ln + ' ' + x : x; }); L1.push(ln); const bw = Math.max(...L1.map(x => c.measureText(x).width)) + 36, bh = L1.length * (z + 8) + 24, right = mine !== R, x = right ? w - pad - bw : pad; c.fillStyle = mine ? col('blu', .16 * a) : col('ink', .06 * a); c.strokeStyle = col(mine ? 'blu' : 'ink', (mine ? .7 : .16) * a); c.lineWidth = 1; c.beginPath(); c.roundRect(x, y, bw, bh, 18); c.fill(); c.stroke(); c.direction = R ? 'rtl' : 'ltr'; L1.forEach((l, i) => txt(c, l, R ? x + bw - 18 : x + 18, y + 20 + z * .72 + i * (z + 8), 'ink', a, z, R ? 'right' : 'left')); c.direction = 'ltr'; return y + bh; }; let y = h * .16; if (n > 0) y = bub(q.slice(0, n), y, true, 1); if (u > 2.1 && u < 3.4) for (let i = 0; i < 3; i++) dot(c, (R ? w - pad - 20 - i * 14 : pad + 20 + i * 14), y + 40, 4, 'soft', .35 + .65 * Math.max(0, Math.sin(m * 7 - i))); if (rn > 0) { y = bub(r.slice(0, rn), y + 24, false, 1); if (u > 5.4) txt(c, t('la.loc'), R ? w - pad : pad, y + 30, 'soft', 1, sm ? 12 : 13, R ? 'right' : 'left'); } },
      gh(c, w, h, m) { const D = (window.GH_DATA || {}).days || []; if (!D.length) return; const wk = Math.ceil(D.length / 7), g = Math.min((w - 48) / wk, 22), x0 = (w - g * wk) / 2, y0 = h / 2 - g * 3.5 + 6, sweep = m * .4 % 1.6, mxv = Math.max(...D.map(d => d[1])); D.forEach(([, v], i) => { const x = i / 7 | 0, y = i % 7, u = x / wk, lit = v ? .28 + .72 * Math.sqrt(v / mxv) : 0, near = Math.exp(-Math.pow((u - sweep) * 14, 2)), a = u < sweep || !live() ? 1 : .35; c.fillStyle = v ? col(near > .5 ? 'pul' : 'blu', lit * a) : col('soft', .13 + near * .3); c.beginPath(); c.roundRect(x0 + x * g + 1.2, y0 + y * g + 1.2, g - 2.4, g - 2.4, Math.min(3, g / 4)); c.fill(); }); const all2 = D.reduce((s, d) => s + d[1], 0), nice = clamp(sweep) * all2; txt(c, String(Math.round(live() ? nice : all2)), w / 2, y0 - 44, 'ink', 1, w < 480 ? 34 : 48, 'center', 500); txt(c, t('gh.total'), w / 2, y0 - 20, 'soft', 1, 13, 'center'); },
      jr(c, w, h, m) { const pw = Math.min(w * .62, 340), ph = h * .8, x = (w - pw) / 2, y = h * .08, u = m * .22 % 1.25, n = 9; [2, 1, 0].forEach(k => { c.fillStyle = col('bg', 1); c.strokeStyle = col('gold', k ? .22 : .7); c.lineWidth = 1.2; c.beginPath(); c.roundRect(x + k * 9, y + k * 7, pw, ph, 10); c.fill(); c.stroke(); }); for (let i = 0; i < n; i++) { const f = clamp(u * n - i), L1 = (i ? [.92, .85, .95, .4, .9, .88, .93, .6][i - 1] : .55) * (pw - 56), Y = y + 38 + i * (ph - 70) / n, dir = rtl() ? -1 : 1, X0 = dir > 0 ? x + 28 : x + pw - 28; if (!f) break; c.strokeStyle = col(i ? 'soft' : 'ink', i ? .7 : 1); c.lineWidth = i ? 2.5 : 6; c.beginPath(); c.moveTo(X0, Y); c.lineTo(X0 + dir * L1 * f, Y); c.stroke(); if (f < 1) glow(c, X0 + dir * L1 * f, Y, 2.6); } txt(c, t('la.jr'), w / 2, y + ph + 30, 'soft', 1, 13, 'center'); }
    };
    const s = scene(lab.querySelector('.lab-s'), (dt, m) => { if (cur === 'term') return; const [c, w, h] = fit(cv); DRAW[cur](c, w, h, live() ? m - tm : 7.9); });
    const open = k => { cur = k; st = {}; tm = s.t; s.still = false; tabs.forEach(b => { const on = b.dataset.lab === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) { pan.setAttribute('aria-labelledby', b.id); if (b.parentElement.scrollWidth > b.parentElement.clientWidth) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: live() ? 'smooth' : 'auto' }); } }); cv.hidden = k === 'term'; term.hidden = k !== 'term'; $$('.lab-f p').forEach(p => { p.hidden = p.dataset.for !== k; }); kick(); };
    $('.lab-l').addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b) open(b.dataset.lab); });
    $('.lab-l').addEventListener('keydown', e => { const i = tabs.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowRight: rtl() ? -1 : 1, ArrowUp: -1, ArrowLeft: rtl() ? 1 : -1, Home: -i, End: tabs.length - 1 - i }[e.key]; if (d == null || i < 0) return; e.preventDefault(); const b = tabs[(i + d + tabs.length) % tabs.length]; b.focus(); open(b.dataset.lab); });
    document.addEventListener('click', e => { if (e.target.closest('.lab [data-ai]')) A.load('/js/assistant.js').then(() => window.SeyidAI && SeyidAI.open()).catch(x => console.error(x)); });
    new ResizeObserver(() => { s.still = false; kick(); }).observe(lab); A.onLang(() => { s.still = false; kick(); });
    if (location.hash === '#terminal') open('term');
  }

  /* ---------- contact : deux points, une connexion ---------- */
  const cx = $('.cx');
  if (cx) {
    const cv = cx.querySelector('canvas'), clock = $('#rabat'); let p = 0, best = 0;
    const time = () => { try { clock.textContent = new Intl.DateTimeFormat(A.locale ? A.locale() : 'fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Casablanca' }).format(new Date()); clock.dateTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Casablanca' }).format(new Date()); } catch (e) { clock.parentElement.hidden = true; } }; time(); setInterval(time, 15000); A.onLang(time);
    scene(cv, (dt, tm) => {
      const r = cv.getBoundingClientRect(), to = live() ? clamp((innerHeight * .98 - r.top) / (innerHeight * .62)) : 1; best = Math.max(best, to); p = dt ? p + (Math.max(to, best > .98 ? 1 : 0) - p) * Math.min(1, dt * 3.4) : to; cx.classList.toggle('fin', p > .9);
      const [c, w, h] = fit(cv), sm = w < 861, d = rtl() ? -1 : 1, X = u => d > 0 ? u * w : (1 - u) * w, m = parseFloat(getComputedStyle(cx).getPropertyValue('--mg')) / w || .06, a = [X(m), h * .7], b = [X(1 - m), h * .34];
      const wave = (u, k, z) => { const e = Math.sin(Math.PI * u); return [mix(a[0], b[0], u), mix(a[1], b[1], ease(u)) + e * (Math.sin(u * 7 + tm * .5 + k * .6) * z + Math.sin(u * 13 - tm * .35 + k) * z * .35)]; }, half = ease(clamp(p / .72)) / 2;
      const N = sm ? 7 : 11, far = h * .1; for (let k = 0; k < N; k++) { const o = k - (N - 1) / 2, z = o * h * .055 * (1 - .4 * ease(clamp((p - .55) / .45))), main = !o; [[0, half], [1, 1 - half]].forEach(([s, e]) => { c.strokeStyle = col(main ? 'blu' : 'soft', main ? 1 : .5 - Math.abs(o) * .07); c.lineWidth = main ? 1.8 : 1; c.beginPath(); for (let i = 0; i <= 64; i++) { const q = wave(mix(s, e, i / 64), k, main ? far * .5 : z + far * .5); i ? c.lineTo(...q) : c.moveTo(...q); } c.stroke(); }); }
      if (half < .497) { glow(c, ...wave(half, (N - 1) / 2, far * .5), 2.6); glow(c, ...wave(1 - half, (N - 1) / 2, far * .5), 2.6); } else if (dt) for (let i = 0; i < 3; i++) glow(c, ...wave((tm * .13 + i / 3) % 1, (N - 1) / 2, far * .5), 2.4, .9);
      [a, b].forEach((q, i) => { dot(c, ...q, 5, i ? 'blu' : 'ink', 1); c.strokeStyle = col(i ? 'blu' : 'ink', .4); c.lineWidth = 1; [13, 22].forEach((R, j) => { c.beginPath(); c.arc(q[0], q[1], R + 2 * Math.sin(tm * 1.2 + j + i), 0, TAU); c.stroke(); }); });
    }, { pose: 3 });
  }

  /* ---------- la fin : les lignes de la page se rejoignent et portent le logo ; une dernière impulsion bleue part du point de l'orbite ---------- */
  const fin = $('.sc-fin');
  if (fin) {
    const cv = fin.querySelector('canvas'), sg = fin.querySelector('.sig-p'); let p = 0, dit = false, imp = -9;
    scene(cv, (dt, tm) => {
      const r = fin.getBoundingClientRect(), to = live() ? clamp((innerHeight - r.top) / (r.height * .94)) : 1; p = dt ? p + (to - p) * Math.min(1, dt * 5) : to; const [c, w, h] = fit(cv), q = sg.getBoundingClientRect(), cx0 = q.left - r.left + q.width / 2, cy0 = q.top - r.top + q.height / 2, R = q.width * .405, sm = w < 700, N = sm ? 18 : 34, k = ease(clamp(p * 1.16));
      for (let i = 0; i < N; i++) {
        const u = (i + .5) / N, x0 = w * (-.04 + 1.08 * u), a = Math.PI * (1 + u), x1 = cx0 + Math.cos(a) * R * .98, y1 = cy0 + Math.sin(a) * R * .46 - (u - .5) * R * .40, f = v => { const m = 1 - v, bx = mix(x0, cx0, .12), by = h * .30, dx = mix(x0, x1, .82), dy = mix(0, y1, .72); return [m * m * m * x0 + 3 * m * m * v * bx + 3 * m * v * v * dx + v * v * v * x1, 3 * m * m * v * by + 3 * m * v * v * dy + v * v * v * y1]; }, bleu = i % 5 === 2, e = clamp(k * 1.25 - Math.abs(u - .5) * .5);
        if (e <= 0) continue; const g = c.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, col(bleu ? 'blu' : 'soft', 0)); g.addColorStop(.35, col(bleu ? 'blu' : 'soft', bleu ? .55 : .26)); g.addColorStop(1, col(bleu ? 'blu' : 'soft', bleu ? .95 : .44)); c.strokeStyle = g; c.lineWidth = bleu ? 1.3 : 1; c.beginPath(); c.moveTo(...f(0)); for (let j = 1; j <= 40; j++) c.lineTo(...f(j / 40 * e)); c.stroke();
        if (bleu && dt && e > .98) glow(c, ...f((tm * .22 + i * .137) % 1), 1.8, .7);
      }
      if (p > .97 && !dit) { dit = true; imp = tm; if (window.FOND) { FOND.onde(q.left + q.width * .92, q.top + q.height * .31, .36, 2100); } } if (p < .5) dit = false;
      const o = tm - imp; if (o < 1.5 && dt) { const z = o / 1.5; c.strokeStyle = col('blu', .8 * (1 - z)); c.lineWidth = 1.5; c.beginPath(); c.arc(cx0 + q.width * .42, cy0 - q.height * .19, 5 + ease(z) * q.width * .9, 0, TAU); c.stroke(); }
      fin.classList.toggle('la', p > .9);
    }, { pose: 3 });
  }
})();
