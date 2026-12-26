/* La sculpture de l'accueil, en WebGL direct (aucune bibliothèque).
   Les mêmes particules deviennent tour à tour : une sphère, une fenêtre d'interface, des services reliés, le contour des applications, des conteneurs, un arbre de décision, une carte ESP32.
   La matière est neutre (blanche sur noir, graphite sur blanc) ; seules les impulsions qui circulent sont bleues.
   Le défilement choisit la forme ; il n'est jamais retenu. Rien ne tourne hors de l'écran, et la mémoire graphique est rendue quand on s'éloigne.
   Animations réduites : une image fixe par étape. Sans WebGL : la même forme, dessinée une fois en 2D. */
(() => {
  const A = window.APP, box = document.querySelector('.voyage'); if (!A || !box) return;
  const { $, $$ } = A, root = document.documentElement, stage = $('.vs'), about = $('.ap'), xp = $('.sav'), items = $$('.xi'), ticks = $$('.sav-g i'), devs = $('.devs'), labels = $$('.vs-lab span');
  /* étape → forme (rang dans « shapes ») : ouverture, à propos, puis les six expertises */
  const SH = [0, 0, 1, 2, 3, 4, 5, 6], END = SH.length - 1, isBall = i => SH[i] === 0;
  const live = () => A.motion() && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CAM = 5.2, F = 1 / Math.tan(19 * Math.PI / 180), HH = CAM / F, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
  const N = A.quality === 'high' ? 15000 : A.quality === 'eco' || A.coarse ? 5200 : 10500;
  let W = 0, H = 0, asp = 1, tall = false, seed = 7;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * .87;

  /* ---------- outils de forme ----------
     Une forme = des éléments pondérés ; chaque particule en tire un. Le 4e nombre range la luminosité (partie entière / 10) et la place sur un trajet (décimales, 0 = pas d'impulsion). */
  const enc = (lum, u = 0) => Math.round(clamp(lum, 0, 3) * 10) + (u ? clamp(u % 1, .004, .996) : 0);
  const fill = prims => {
    const sum = prims.reduce((s, p) => s + p[0], 0), out = new Float32Array(N * 4); let i = 0;
    prims.forEach(([w, fn], k) => { const n = k === prims.length - 1 ? N - i : Math.min(N - i, Math.round(N * w / sum)); for (let j = 0; j < n; j++, i++) out.set(fn((j + rnd() * .7) / n), i * 4); });
    /* mélange : chaque particule garde un rôle au hasard, et dessiner moins de particules allège partout */
    const s2 = seed; seed = 99; for (let a = N - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); for (let c = 0; c < 4; c++) { const t = out[a * 4 + c]; out[a * 4 + c] = out[b * 4 + c]; out[b * 4 + c] = t; } } seed = s2;
    return out;
  };
  const poly = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k]))); const T = L[L.length - 1]; return { len: T, at: u => { const d = clamp(u) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return pts[i - 1].map((v, c) => mix(v, pts[i][c], k)); } }; };
  const bez = (a, c, b) => u => a.map((v, i) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * c[i] + u * u * b[i]);
  const jit = (p, s) => p.map(v => v + (rnd() - .5) * s);

  let lines;   /* sommets de lignes : x y z | étape, opacité, trajet, genre */
  const line = (a, b, k, al, ua = 0, ub = 0, kind = 0) => lines.push(...a, k, al, ua, kind, ...b, k, al, ub, kind);
  const curve = (at, n, k, al, ph = 0) => { let p = at(0); for (let i = 1; i <= n; i++) { const q = at(i / n); line(p, q, k, al, ph ? (i - 1) / n + ph : 0, ph ? i / n + ph : 0); p = q; } };

  /* forme 0 : sphère tissée. Des fils enroulés autour d'un axe, des poussières, des nœuds reliés ; une impulsion parcourt un fil sur neuf */
  const sphere = () => {
    const loops = tall ? 42 : 76, axes = Array.from({ length: loops }, (_, i) => { const a = i / loops * TAU * 2.618, inc = .5 + .95 * Math.sqrt((i + .5) / loops); return [Math.sin(inc) * Math.cos(a), Math.cos(inc), Math.sin(inc) * Math.sin(a)]; });
    const ring = axes.map((n, i) => { const h = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [n[1] * h[2] - n[2] * h[1], n[2] * h[0] - n[0] * h[2], n[0] * h[1] - n[1] * h[0]]; const l = Math.hypot(...u); u = u.map(v => v / l); const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], off = (i % 7 - 3) * .045, R = Math.sqrt(1 - off * off); return t => { const c = Math.cos(t * TAU) * R, s = Math.sin(t * TAU) * R; return [0, 1, 2].map(k => u[k] * c + v[k] * s + n[k] * off); }; });
    const pls = i => i % 9 === 4 ? .05 + i * .137 : 0;
    ring.forEach((at, i) => curve(at, tall ? 60 : 88, 0, i % 6 ? .13 : .34, pls(i)));
    const M = tall ? 110 : 190, node = Array.from({ length: M }, (_, i) => { const y = 1 - 2 * (i + .5) / M, a = i * 2.39996 + (rnd() - .5) * .5, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r * 1.02, y * 1.02, Math.sin(a) * r * 1.02]; });
    node.forEach((p, i) => node.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < (tall ? .5 : .4)) { const ph = rnd(); line(p, q, 0, .75, ph, ph, 1); } }));
    return fill([
      [58, () => { const i = Math.floor(rnd() * loops), u = rnd(), p = ring[i](u); return [...p.map(v => v * (1 + gauss() * .012)), enc(.5 + rnd() * .35, pls(i) ? u + pls(i) : 0)]; }],
      [22, () => { const y = 1 - 2 * rnd(), a = rnd() * TAU, r = Math.sqrt(1 - y * y), q = 1 + Math.abs(gauss()) * .16; return [Math.cos(a) * r * q, y * q, Math.sin(a) * r * q, enc(.3)]; }],
      [12, () => { const y = 1 - 2 * rnd(), a = rnd() * TAU, r = Math.sqrt(1 - y * y), q = .2 + .45 * rnd(); return [Math.cos(a) * r * q, y * q, Math.sin(a) * r * q, enc(.35)]; }],
      [8, t => { const p = node[Math.floor(t * M) % M]; return [...p, enc(1.3)]; }]
    ]);
  };

  /* forme 6 : une carte de développement ESP32 (module, blindage, antenne, broches, USB, pistes à 45°) */
  const board = () => {
    const P = [], edge = (pts, z, w, lum, al) => { const c = poly([...pts, pts[0]].map(p => [p[0], p[1], z])); P.push([w, u => [...jit(c.at(u), .008), enc(lum)]]); for (let i = 0; i < pts.length; i++) line([...pts[i], z], [...pts[(i + 1) % pts.length], z], 6, al); };
    const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cut = (x0, y0, x1, y1, r) => [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
    const chip = (x, y, w, h, z0, z1, wt, lum) => { const r = rect(x - w, y - h, x + w, y + h); edge(r, z1, wt, lum, .55); edge(r, z0, wt * .4, lum * .6, .25); r.forEach(p => line([...p, z0], [...p, z1], 6, .4)); P.push([wt * 1.2, () => [x + (rnd() * 2 - 1) * w, y + (rnd() * 2 - 1) * h, z1, enc(lum * .32)]]); };
    edge(cut(-.6, -1.1, .6, 1.02, .05), .03, 5, .9, .6); edge(cut(-.6, -1.1, .6, 1.02, .05), -.03, 3, .5, .25);
    P.push([9, () => [(rnd() * 2 - 1) * .58, -1.08 + rnd() * 2.08, .03, enc(.16)]]);
    [[-.5, -1.01], [.5, -1.01], [-.5, .94], [.5, .94]].forEach(([x, y]) => P.push([.5, u => [x + .035 * Math.cos(u * TAU), y + .035 * Math.sin(u * TAU), .035, enc(.9)]]));
    chip(0, .56, .35, .33, .07, .17, 7, 1.1); edge(rect(-.38, .2, .38, 1.24), .07, 4, .8, .5);
    const ant = []; for (let i = 0; i < 7; i++) { const x = -.3 + i * .1; ant.push([x, i % 2 ? 1.19 : .96, .075], [x + .1, i % 2 ? 1.19 : .96, .075]); } const an = poly(ant); P.push([4, u => [...an.at(u), enc(1.2, u + .3)]]); curve(an.at, 40, 6, .8, .3);
    const cv = document.createElement('canvas'); cv.width = 220; cv.height = 70; const g = cv.getContext('2d', { willReadFrequently: true }); g.font = '600 58px Geist,Inter,sans-serif'; g.textAlign = 'center'; g.fillText('ESP32', 110, 56); const im = g.getImageData(0, 0, 220, 70).data, ink = []; for (let y = 0; y < 70; y++) for (let x = 0; x < 220; x++) if (im[(y * 220 + x) * 4 + 3] > 140) ink.push([(x - 110) / 220 * .56, .56 + (35 - y) / 220 * .56]);
    P.push([11, () => { const q = ink[Math.floor(rnd() * ink.length)] || [0, .56]; return [q[0], q[1], .176, enc(1.35)]; }]);
    for (let i = 0; i < 19; i++) [-.535, .535].forEach(x => { const y = -.95 + i * .102; P.push([.5, u => [x, y, .1 - u * .36, enc(.95)]]); P.push([.24, u => [x + .026 * Math.cos(u * TAU), y + .026 * Math.sin(u * TAU), .036, enc(.9)]]); line([x, y, .1], [x, y, -.26], 6, .5); });
    chip(0, -1.06, .14, .1, .03, .15, 2.6, 1); chip(-.33, -.98, .055, .05, .03, .1, .9, .9); chip(.33, -.98, .055, .05, .03, .1, .9, .9); chip(.02, -.42, .12, .12, .03, .08, 2, 1); chip(-.24, -.68, .07, .05, .03, .08, 1, .8);
    [[.12, .2, -.535, 1], [.2, .2, -.535, 3], [.28, .2, -.535, 5], [-.12, .2, -.535, 7], [.05, .2, .535, 2], [-.05, .2, .535, 4], [-.2, .2, .535, 6], [-.28, .2, -.535, 9]].forEach(([x0, y0, x1, i], k) => { const y = -.95 + (9.5 - i) * .102, sx = Math.sign(x1), xa = sx * (.12 + .035 * (k % 5)), pts = [[x0, y0, .036], [x0, y0 - .06, .036], [xa, y0 - .06 - Math.abs(xa - x0), .036], [xa, y + Math.abs(x1 - xa) * .5, .036], [xa + (x1 - xa) * .5, y, .036], [x1, y, .036]], c = poly(pts), ph = k * .37; P.push([2.1, u => [...c.at(u), enc(.7, u + ph)]]); curve(c.at, 26, 6, .5, ph); });
    [[-.12, -.42, -.535, -.55], [.14, -.42, .535, -.24], [.1, -.54, .535, -.75], [-.31, -.68, -.535, -.85], [0, -.54, 0, -.96]].forEach(([a, b, c2, d], k) => { const c = poly([[a, b, .036], [a + (c2 - a) * .4, b, .036], [a + (c2 - a) * .7, d, .036], [c2, d, .036]]); P.push([1.4, u => [...c.at(u), enc(.7, u + k * .23)]]); curve(c.at, 18, 6, .45, k * .23); });
    P.push([5, () => [gauss() * 1.7, gauss() * 1.9, gauss() * 1.2, enc(.16)]]);
    return fill(P);
  };

  /* forme 2 : les services de la boutique en ligne. Trois clients, la passerelle, les commandes, les produits et leur stock, les clients */
  let nodes = [];
  const network = () => {
    const at = tall ? (x, y, z) => [y * .92, -x * .41, z] : (x, y, z) => [x, y, z];
    const V = { s1: at(-2.25, .8, .3), s2: at(-2.45, -.05, -.35), s3: at(-2.2, -.86, .25), esp: at(-1.2, 0, 0), mq: at(.15, .1, .1), api: at(1.45, .86, -.2), db: at(2.45, .72, .3), app: at(1.6, -.72, .3) };
    const P = [], q = tall ? .66 : 1; nodes = [[V.s3, .1], [V.esp, .2], [V.mq, .26], [V.api, .2], [V.app, .2]].map(([p, r], i) => tall ? (i === 4 ? [p[0], p[1] - r * q - .16, p[2], 2] : p[0] > .3 ? [p[0] - r * q - .1, p[1], p[2], 1] : [p[0] + r * q + .1, p[1], p[2]]) : [p[0], p[1] - r - .2, p[2]]);
    const ball = (c, r, w, lum) => P.push([w, () => { const y = 1 - 2 * rnd(), a = rnd() * TAU, s = Math.sqrt(1 - y * y); return [c[0] + Math.cos(a) * s * r, c[1] + y * r, c[2] + Math.sin(a) * s * r, enc(lum)]; }]);
    const halo = (c, r, tx, tz, w, lum, ph) => { const f = u => { const x = Math.cos(u * TAU) * r, z = Math.sin(u * TAU) * r; return [c[0] + x * Math.cos(tz), c[1] + x * Math.sin(tz) + z * Math.sin(tx), c[2] + z * Math.cos(tx)]; }; P.push([w, u => [...f(u), enc(lum, ph ? u + ph : 0)]]); curve(f, 48, 2, .28, ph); };
    [V.s1, V.s2, V.s3].forEach(c => { ball(c, .075 * q, 2.2, 1); halo(c, .14 * q, .5, .2, 1, .6, 0); });
    ball(V.esp, .13 * q, 4, 1); halo(V.esp, .24 * q, .4, -.3, 2, .7, .2); ball(V.mq, .2 * q, 8, 1.1); [[.36, .35, .25, .1], [.48, 1.1, -.5, .5], [.6, .6, .9, .8]].forEach(([r, a, b, ph]) => halo(V.mq, r * q, a, b, 4, .75, ph));
    ball(V.api, .14 * q, 4.5, 1); halo(V.api, .26 * q, .9, .4, 2, .7, .6); [-.07, 0, .07].forEach(d => halo([V.db[0], V.db[1] + d * q, V.db[2]], .14 * q, .25, 0, 1.6, .9, 0)); ball(V.app, .12 * q, 4, 1); halo(V.app, .24 * q, .3, .5, 2, .7, .9);
    [[V.s1, V.esp, .1], [V.s2, V.esp, .45], [V.s3, V.esp, .75], [V.esp, V.mq, .2], [V.mq, V.api, .55], [V.api, V.db, .3], [V.mq, V.app, .05]].forEach(([a, b, ph], k) => { for (let i = 0; i < 3; i++) { const m = a.map((v, c) => (v + b[c]) / 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [m[0] + (rnd() - .5) * .16, m[1] + (k % 2 ? 1 : -1) * l * (.1 + i * .09), m[2] + (i - 1) * .22], f = bez(a, c, b); P.push([2.6, u => [...jit(f(u), .012), enc(i ? .4 : .7, u + ph + i * .31)]]); curve(f, 30, 2, i ? .22 : .5, ph + i * .31); } });
    P.push([12, () => [...at(gauss() * 3.1, gauss() * 1.5, gauss() * 1.4), enc(.18)]]);
    return fill(P);
  };

  /* forme 5 : l'arbre de décision. Un nuage désordonné entre par la racine, chaque embranchement trie, un seul chemin mène à la réponse */
  const tree = () => {
    const P = [], leaves = [], K = tall ? 5 : 6, chosen = 0b010110;
    const grow = (a, dir, len, d, path) => {
      const tip = a.map((v, i) => v + dir[i] * len), on = path === (chosen & (1 << d) - 1), c = [a[0] + dir[0] * len * .3, a[1] + len * .55, a[2] + dir[2] * len * .3], f = bez(a, c, tip), dep = d / (K + 1);
      P.push([on ? 3.6 : 7 / (1 << d) + .35, u => [...jit(f(u), on ? .01 : .02), enc(on ? 1.35 : .5, (dep + u / (K + 1)) * .92 + .02)]]); curve(f, d < 3 ? 12 : 7, 5, on ? .9 : .3, on ? .02 + dep * .92 : 0);
      if (d === K) { leaves.push([tip, on]); return; }
      const sp = .62 - d * .035, tw = d * 1.35 + .4; [0, 1].forEach(s => { const g = s ? 1 : -1, n = [dir[0] + g * sp * Math.cos(tw), dir[1] * .92, dir[2] + g * sp * Math.sin(tw)], l = Math.hypot(...n); grow(tip, n.map(v => v / l), len * .84, d + 1, path | s << d); });
    };
    grow([0, -1.02, 0], [0, 1, 0], .52, 0, 0);
    leaves.forEach(([p, on]) => P.push([on ? 5 : .55, () => [p[0] + gauss() * (on ? .07 : .05), p[1] + gauss() * (on ? .07 : .05), p[2] + gauss() * (on ? .07 : .05), enc(on ? 2 : .6)]]));
    P.push([16, () => { const r = Math.pow(rnd(), .6) * 1.25, a = rnd() * TAU; return [Math.cos(a) * r, -1.06 - Math.abs(gauss()) * .22 * (1.3 - r), Math.sin(a) * r, enc(.38)]; }]);
    P.push([5, u => { const a = u * TAU * 5, r = (1 - u) * 1.1; return [Math.cos(a) * r, -1.12 + u * .1, Math.sin(a) * r, enc(.6, u * .99 + .3)]; }]);
    P.push([6, () => [gauss() * 1.9, gauss() * 1.6, gauss() * 1.4, enc(.15)]]);
    return fill(P);
  };

  /* forme 1 : une page web éclatée en trois couches, comme on la construit. Au fond la structure, au milieu le style, devant les données */
  const page = () => {
    const P = [], rr = (x0, y0, x1, y1, r) => { const pts = [];[[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([cx, cy, q]) => { for (let j = 0; j <= 5; j++) { const a = (q + j / 5) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); return [...pts, pts[0]]; };
    const edge = (b, z, w, lum, al, r = .05) => { const c = poly(rr(...b, r).map(p => [...p, z])); P.push([w, u => [...jit(c.at(u), .008), enc(lum)]]); curve(c.at, 40, 1, al); };
    const area = (b, z, w, lum) => P.push([w, () => [mix(b[0], b[2], rnd()), mix(b[1], b[3], rnd()), z, enc(lum)]]);
    const Z = [-.62, 0, .56], F1 = [-1.5, -1, 1.5, 1];
    /* structure */
    edge(F1, Z[0], 5, .45, .3, .08);[[-1.38, .64, 1.38, .88], [-1.38, -.88, -.78, .52], [-.66, -.1, 1.38, .52], [-.66, -.88, .3, -.22], [.42, -.88, 1.38, -.22]].forEach(b => { edge(b, Z[0], 2, .4, .24, .03); line([b[0], b[1], Z[0]], [b[2], b[3], Z[0]], 1, .1); line([b[0], b[3], Z[0]], [b[2], b[1], Z[0]], 1, .1); });
    /* style : la fenêtre, sa barre, sa colonne, ses blocs */
    edge(F1, Z[1], 9, 1, .7, .09); line([-1.5, .74, Z[1]], [1.5, .74, Z[1]], 1, .5); P.push([2, u => [mix(-1.5, 1.5, u), .74, Z[1], enc(.8)]]);
    [0, 1, 2].forEach(i => P.push([1.1, u => [-1.34 + i * .12 + .035 * Math.cos(u * TAU), .87 + .035 * Math.sin(u * TAU), Z[1], enc(1.1)]]));
    for (let i = 0; i < 5; i++) { const y = .5 - i * .2, l = [.42, .5, .36, .46, .3][i]; P.push([1.3, u => [-1.34 + u * l, y + (rnd() - .5) * .05, Z[1], enc(i === 1 ? 1.2 : .5)]]); line([-1.34, y, Z[1]], [-1.34 + l, y, Z[1]], 1, .3); }
    [[-.66, -.88, .3, -.2], [.42, -.88, 1.38, -.2]].forEach((b, k) => { edge(b, Z[1], 3, .7, .4); area(b, Z[1], 2.6, .22); if (k) for (let i = 0; i < 7; i++) { const x = .54 + i * .125, h = [.2, .34, .27, .46, .38, .52, .3][i]; P.push([1.3, () => [x + rnd() * .07, -.8 + rnd() * h, Z[1] + .02, enc(.95)]]); } else { P.push([4, u => [-.18 + .24 * Math.cos(u * TAU), -.54 + .24 * Math.sin(u * TAU), Z[1] + .02, enc(.6, u + .2)]]); curve(u => [-.18 + .24 * Math.cos(u * TAU), -.54 + .24 * Math.sin(u * TAU), Z[1] + .02], 40, 1, .5, .2); } });
    /* données : la courbe d'humidité, en direct, devant tout le reste */
    const B = [-.72, -.08, 1.62, .66]; edge(B, Z[2], 6, .9, .6, .06); area(B, Z[2], 4, .16);
    const cu = u => [mix(-.6, 1.5, u), .26 + .17 * Math.sin(u * 7.4 + .4) * (1 - u * .35) + .07 * Math.sin(u * 19) - .1 * u, Z[2] + .03]; [.02, .52].forEach(ph => { P.push([7, u => [...jit(cu(u), .008), enc(1.25, u + ph)]]); curve(cu, 70, 1, .9, ph); });
    P.push([5, () => { const u = rnd(), p = cu(u); return [p[0], mix(-.02, p[1], Math.pow(rnd(), .6)), p[2], enc(.3)]; }]);
    [[-1.5, 1], [1.5, 1], [-1.5, -1], [1.5, -1]].forEach(([x, y]) => line([x, y, Z[0]], [x, y, Z[1]], 1, .2)); [[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]].forEach(([x, y]) => line([x - .05, y - .05, Z[1]], [x, y, Z[2]], 1, .28));
    P.push([4, () => [gauss() * 2, gauss() * 1.6, gauss() * 1.2, enc(.15)]]);
    return fill(P);
  };

  /* forme 4 : des conteneurs empilés, et la boucle qui relance les tests autour d'eux */
  const cargo = () => {
    const P = [], bw = .5, bh = .22, bd = .25, box1 = (x, y, z, lum, k) => {
      const c = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(d => [x + a * bw, y + b * bh, z + d * bd]))), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
      E.forEach(([a, b]) => { line(c[a], c[b], 4, .55 * lum); P.push([.7, u => [...jit(c[a].map((v, i) => mix(v, c[b][i], u)), .008), enc(lum)]]); });
      for (let i = 1; i < 9; i++) { const X = x - bw + i * bw * 2 / 9; [1, -1].forEach(q => { line([X, y - bh * .82, z + q * bd], [X, y + bh * .82, z + q * bd], 4, .2 * lum); P.push([.34, u => [X, y + (u * 2 - 1) * bh * .82, z + q * bd, enc(.5 * lum)]]); }); }
      P.push([1.6, () => [x + (rnd() * 2 - 1) * bw, y + bh, z + (rnd() * 2 - 1) * bd, enc(.35 * lum)]]);
      if (k) P.push([.9, u => [x + bw + .012, y + bh * .5 + .03 * Math.sin(u * TAU), z + .03 * Math.cos(u * TAU), enc(1.8)]]);
    };
    const at = [[-1.06, 0], [0, 0], [1.06, 0], [-.53, 1], [.53, 1], [0, 2]]; at.forEach(([x, l], i) => [-.29, .29].forEach((z, j) => { if (l < 2 || j) box1(x, -.62 + l * (bh * 2 + .03), z, (i + j) % 3 ? .8 : 1.1, j); }));
    /* la boucle d'intégration continue : modifier, tester, livrer */
    const ring = (r, tl, ph, w, lum) => { const f = u => { const a = u * TAU; return [Math.cos(a) * r, Math.sin(a) * r * Math.sin(tl) - .1, Math.sin(a) * r * Math.cos(tl)]; }; P.push([w, u => [...jit(f(u), .012), enc(lum, u + ph)]]); curve(f, 100, 4, .5, ph); return f; };
    const f = ring(1.95, -.2, .1, 14, .7); ring(2.05, -.2, .6, 7, .4);
    [.08, .41, .75].forEach(u => { const p = f(u); P.push([4, () => { const y = 1 - 2 * rnd(), a = rnd() * TAU, q = Math.sqrt(1 - y * y) * .085; return [p[0] + Math.cos(a) * q, p[1] + y * .085, p[2] + Math.sin(a) * q, enc(1.3)]; }]); });
    P.push([8, () => { const r = Math.sqrt(rnd()) * 1.9, a = rnd() * TAU; return [Math.cos(a) * r, -.86, Math.sin(a) * r * .75, enc(.22)]; }]);
    P.push([4, () => [gauss() * 2, gauss() * 1.6, gauss() * 1.4, enc(.15)]]);
    return fill(P);
  };

  /* forme 3 : le contour des vraies captures, mesuré dans la page */
  const screens = () => {
    const P = [], u1 = H / 2 / HH, act = devs, aw = W, ah = H, all = [];
    const R0 = stage.getBoundingClientRect(), D0 = devs.getBoundingClientRect(), pin = $('.sav-in').getBoundingClientRect(), ox = D0.left - R0.left, oy = D0.top - pin.top;
    $$('.dev', devs).forEach((d, k) => {
      let x = ox, y = oy, e = d; while (e && e !== act) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } if (!d.offsetWidth) return;
      const w = d.offsetWidth / u1 / 2, h = d.offsetHeight / u1 / 2, cx = (x + d.offsetWidth / 2 - aw / 2) / u1, cy = (ah / 2 - y - d.offsetHeight / 2) / u1, r0 = parseFloat(getComputedStyle(d).borderTopLeftRadius) / u1 || .1; all.push([cx, cy, h]);
      [.012, .05, .11, .2].forEach((g, i) => { const X = w + g, Y = h + g, r = Math.min(r0 + g, X, Y), pts = [];[[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => { for (let j = 0; j <= 8; j++) { const a = (q + j / 8) * Math.PI / 2; pts.push([cx + sx * (X - r) + Math.cos(a) * r, cy + sy * (Y - r) + Math.sin(a) * r, -.02 - i * .12]); } }); pts.push(pts[0]); const c = poly(pts); P.push([[13, 8, 5, 3][i], u => [...jit(c.at(u), i * .008), enc([1.3, .7, .45, .28][i], u + k * .3 + i * .15)]]); curve(c.at, 64, 3, [.8, .35, .18, .1][i], k * .3 + i * .15 + .01); });
    });
    const low = all.length ? Math.min(...all.map(p => p[1] - p[2])) - .1 : -1.2, mid = all.length ? all.reduce((s, p) => s + p[0], 0) / all.length : 0;
    [.7, 1.05, 1.5].forEach((r, i) => P.push([4, u => [mid + Math.cos(u * TAU) * r * (tall ? .55 : .92), low, Math.sin(u * TAU) * r * .6, enc(.5 - i * .12)]]));
    P.push([12, () => [mid + gauss() * (tall ? HH * asp : 1.5), gauss() * HH * .9, -.4 - rnd() * 1.2, enc(.16)]]);
    return fill(P);
  };

  /* ---------- rendu ---------- */
  const NOISE = 'uniform float uT;float org(vec3 p){return .5*sin(p.x*2.3+uT*.5)+.5*sin(p.y*2.9-uT*.37+p.z*1.7)+.4*sin(p.z*3.1+uT*.43+p.x);}\n';
  const HEAD = 'precision highp float;uniform float uT,uQ,uPa,uPb,uIn,uA,uZ,uF,uC;uniform mat3 uR;uniform vec3 uO,uM,cLo,cHi,cHot,cPu;' + NOISE.replace('uniform float uT;', '') + `
  const vec3 LD=vec3(.42,.74,.53);
  /* sombre : la lumière dessine ; clair : c'est l'ombre qui dessine, comme au crayon */
  float shade(vec3 n,float sp){float d=dot(n,LD),k=mix(.1+1.5*pow(max(0.,d*.5+.5),2.6),1.5-1.32*pow(clamp(d*.5+.5,0.,1.),1.25),uIn);return mix(1.,k,sp);}
  float haze(float d){return clamp(1.25-(d-uC)*mix(.46,.4,uIn),.12,1.5);}\n`;
  const VP = HEAD + `attribute vec4 a,b,g,r;uniform float uPx;varying vec4 v;
  float pulse(float w){float u=fract(w);return u<.002?0.:exp(-fract(uT*.2-u)*16.);}
  void main(){float e=clamp(uQ*1.7-r.x*.7,0.,1.);e=e*e*(3.-2.*e);float sp=mix(uPa,uPb,e);
    vec3 n=normalize(g.xyz+1e-4),p=mix(a.xyz,b.xyz,e);p+=n*sp*(org(g.xyz)*.075+.035*sin(uT*.8));
    float mid=4.*e*(1.-e)*(1.-uPa*uPb);p+=mid*.3*vec3(sin(r.y*40.+p.y*2.4),cos(r.z*37.+p.x*2.),sin(r.x*31.+p.x*3.));
    vec3 w=uR*p;float lit=shade(uR*n,sp);w=w*uZ+uO;
    vec2 q=w.xy-uM.xy;float m=exp(-dot(q,q)*4.5)*uM.z;w.xy+=normalize(q+1e-4)*m*.13;w.z+=m*.22;
    float d=uC-w.z,pu=mix(pulse(a.w),pulse(b.w),e)*(1.-mid),l=mix(floor(a.w),floor(b.w),e)*.1*lit*haze(d)+m*.35;
    gl_Position=vec4(w.x*uF/uA,w.y*uF,0.,d);
    gl_PointSize=clamp((1.05+1.5*r.w*r.w+.9*min(l,1.6)+pu*4.4)*uPx/d*uC,1.,22.*uPx);
    vec3 c=mix(mix(cLo,cHi,clamp(l*1.25,0.,1.)),cHot,clamp((l-1.05)*.8,0.,1.));
    v=vec4(mix(c,cPu,clamp(pu*1.6+m*.85,0.,1.)),clamp(l*.8+pu,0.,1.));}`;
    const FP = 'precision mediump float;varying vec4 v;void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c)*4.;if(d>1.)discard;float a=(1.-d);a*=a*v.a;gl_FragColor=vec4(v.rgb*a,a);}';
  const VL = HEAD + `attribute vec3 p;attribute vec4 m;uniform vec2 uK;varying vec4 v;
  void main(){float ka=abs(m.x-uK.x)<.5?clamp(1.-uQ*2.6,0.,1.):0.,kb=abs(m.x-uK.y)<.5?clamp(1.-(1.-uQ)*2.6,0.,1.):0.,k=abs(uK.x-uK.y)<.5?(abs(m.x-uK.x)<.5?1.:0.):max(ka,kb),sp=m.x<.5?1.:0.;vec3 n=normalize(p+1e-4),q=p+n*sp*(org(p)*.075+.035*sin(uT*.8));
    vec3 w=uR*q;float lit=shade(uR*n,sp);w=w*uZ+uO;
    vec2 g=w.xy-uM.xy;float h=exp(-dot(g,g)*4.5)*uM.z;w.xy+=normalize(g+1e-4)*h*.13;w.z+=h*.22;
    float d=uC-w.z,al=m.y*lit*haze(d);
    if(m.w>.5)al=m.y*(pow(max(0.,sin(uT*.55+m.z*6.283)),5.)*.75*lit+h*.9);
    float pu=(m.w<.5&&m.z>.001)?exp(-fract(uT*.2-m.z)*16.):0.;
    gl_Position=vec4(w.x*uF/uA,w.y*uF,0.,d);v=vec4(mix(cHi,cPu,clamp(pu*1.5+h*.85,0.,1.)),clamp(al*.55+pu*.75,0.,1.)*k);}`;
  const FL = 'precision mediump float;varying vec4 v;void main(){gl_FragColor=vec4(v.rgb*v.a,v.a);}';

  let gl, cv, prog, buf, shapes, lineData, count = N, dpr = 1, col, dead = 0, two = false;
  const palette = () => { const l = root.dataset.theme === 'lunar'; col = l ? { lo: [.58, .58, .62], hi: [.2, .2, .23], hot: [.035, .035, .045], pu: [.082, .29, .93], inv: 1, add: false } : { lo: [.34, .34, .37], hi: [.86, .86, .89], hot: [1, 1, 1], pu: [.2, .5, 1], inv: 0, add: true }; };
  const build = () => { seed = 7; lines = []; shapes = [sphere(), page(), network(), screens(), cargo(), tree(), board()]; lineData = new Float32Array(lines); lines = null; };
  const mk = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u, a: k => gl.getAttribLocation(p, k) }; };
  const upload = () => { const put = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }; if (buf) [...buf.s, buf.r, buf.l].forEach(b => gl.deleteBuffer(b)); seed = 31; buf = { s: shapes.map(put), r: put(Float32Array.from({ length: N * 4 }, rnd)), l: put(lineData) }; };
  const start = () => {
    if (cv) cv.remove(); cv = document.createElement('canvas'); stage.prepend(cv); gl = null; two = false;
    try { gl = cv.getContext('webgl', { alpha: true, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance' }); if (gl) { prog = { pt: mk(VP, FP), ln: mk(VL, FL) }; } } catch (e) { gl = null; }
    if (!gl) { const c2 = document.createElement('canvas'); cv.replaceWith(c2); cv = c2; two = true; }
    else { cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; stop(); }); buf = null; upload(); }
    root.classList.add('sig-on'); fit();
  };
  const free = () => { if (!gl) return; const x = gl.getExtension('WEBGL_lose_context'); [...buf.s, buf.r, buf.l].forEach(b => gl.deleteBuffer(b)); buf = null; gl.deleteProgram(prog.pt.p); gl.deleteProgram(prog.ln.p); const old = gl; gl = null; if (x && !old.isContextLost()) x.loseContext(); cv.remove(); cv = null; };
  const fit = () => { if (!cv) return; dpr = Math.min(devicePixelRatio || 1, A.quality === 'high' ? 2.5 : A.coarse ? 1.75 : 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };

  /* pose de chaque étape : lacet, tangage, roulis, x, y, échelle. Ordinateur : la forme se tient dans la partie droite, sauf pour « à propos » où la sphère passe à gauche */
  const flat = () => !tall && innerHeight <= 520 && innerWidth > innerHeight;
  const pose = () => {
    const d = document.dir === 'rtl' ? -1 : 1, hw = HH * asp, k = Math.min(1, hw / 2.86), x = d * hw * .462, r = hw * .49;   /* r : demi-largeur libre à droite */
    if (tall) { const z = Math.min(1, hw / .83) * (H < 700 ? .84 : 1), y = H < 700 ? .86 : .8;
      /* ouverture : la sphère occupe exactement la place libre entre le haut de l'écran et le nom, même quand la barre du navigateur raccourcit la page */
      const n = $('#nom-h'), b = n ? n.getBoundingClientRect().top + scrollY - 12 : H * .5, a = Math.min(44, b * .1), R = Math.min((b - a) / 2, W * .47), Y = (H / 2 - (a + b) / 2) / (H / 2) * HH;
      return [[0, .3, .3, 0, Y, R / (.329 * H)], [0, .3, .3, d * hw * .95, 1.5, .5], [-.42, .16, 0, 0, y - .04, .42 * z], [0, 0, 0, -.04, y - .1, .68 * z], [0, 0, 0, 0, 0, 1], [.5, .3, 0, 0, y - .05, .35 * z], [.4, .06, 0, 0, y, .62 * z], [-.5, -.9, .42, 0, y - .05, .6 * z]]; }
    if (flat()) { const X = d * hw * .5; return [[0, .3, .32, X, 0, 1.15], [0, .3, .32, -d * hw * .96, 0, 1.3], [-.42, .16, 0, X, 0, .82], [0, .1, 0, X, 0, hw * .42 / 2.5], [0, 0, 0, 0, 0, 1], [.5, .34, 0, X, 0, .72], [.4, .04, 0, X, -.02, .9], [-.5, -.95, .5, X, 0, 1]]; }
    return [[0, .3, .32, d * hw * .47, .02, 1.2 * k], [.4, .2, .32, -d * hw * .94, -.05, 1.5 * k], [-.44, .16, 0, x - d * .04, 0, Math.min(.9, r / 1.9)], [0, .12, 0, x - .06, -.04, Math.min(.74, r / 2.75)], [0, 0, 0, 0, 0, 1], [.5, .3, 0, x, .02, Math.min(.74, r / 2.3)], [.4, .04, 0, x, -.02, 1.02 * k], [-.5, -.95, .5, x, .05, 1.16 * k]];
  };
  let POSE = [], s = 0, sT = 0, t = 0, spin = .6, mx = 0, my = 0, px = 0, py = 0, mf = 0, mw = 0, raf = 0, last = 0, seen = false, vel = 0, sy = scrollY, slow = 0, stops = [], shown = -9, was = null;
  const measure = () => {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return false; const same = w === W && Math.abs(h - H) < 2, was = tall; W = w; H = h; asp = W / H; tall = asp < .82; POSE = pose();
    /* où chaque forme est complète : en haut de page, au milieu de « à propos », puis à intervalles réguliers pendant les expertises */
    const pin = live(), top = e => e.getBoundingClientRect().top + scrollY; xp.classList.toggle('pin', pin);
    const run = xp.offsetHeight - H, ab = about.getBoundingClientRect(); stops = [top(box), ab.top + scrollY + Math.max(0, (ab.height - H) / 2), ...items.map((e, i) => pin ? top(xp) + run * (i + .5) / items.length : top(e) + (e.offsetHeight - H) / 2)];
    xp.style.setProperty('--deb', pin ? run / items.length * .5 : 0); fit(); return !same || was !== tall || !shapes;
  };
  const target = () => { const y = scrollY; let i = 0; while (i < stops.length - 1 && y >= stops[i + 1]) i++; if (i >= stops.length - 1) return stops.length - 1; return i + smooth(clamp(((y - stops[i]) / (stops[i + 1] - stops[i]) - .2) / .6)); };
  const view = () => {
    const i = Math.min(END - 1, Math.floor(s)), f = smooth(s - i), a = POSE[i], b = POSE[i + 1], q = a.map((v, k) => mix(v, b[k], f)), w = g => mix(g(i), g(i + 1), f);
    if (tall && !i) q[4] += scrollY / (H / 2) * HH * (1 - f);   /* téléphone : la sphère monte avec la page, le nom ne passe jamais dessus */
    const ball = w(n => +isBall(n)), wire = w(n => +(SH[n] !== 3)), wide = w(n => SH[n] === 2 ? .45 : 1);   /* le contour des écrans reste aligné sur la page */
    let sp = ((spin % TAU) + TAU) % TAU; if (sp > Math.PI) sp -= TAU; q[0] += sp * ball + Math.sin(t * .22) * .24 * (1 - ball) * wire * wide;
    q[0] += px * .22 * wire; q[1] += -py * .16 * wire; return q;
  };
  const mat = ([y, x, z]) => { const cy = Math.cos(y), sy1 = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(z), sz = Math.sin(z); /* Rz·Rx·Ry, rangée par colonnes */ const m = [[cy, 0, sy1], [sx * sy1, cx, -sx * cy], [-cx * sy1, sx, cx * cy]], r = [m[0].map((v, i) => cz * v - sz * m[1][i]), m[0].map((v, i) => sz * v + cz * m[1][i]), m[2]]; return [r[0][0], r[1][0], r[2][0], r[0][1], r[1][1], r[2][1], r[0][2], r[1][2], r[2][2]]; };
  const draw = () => {
    if (!cv || !POSE.length) return; const q = view(), M = mat(q), si = Math.min(END - 1, Math.floor(s)), sq = clamp(s - si);
    if (two) draw2(q, M); else if (gl) {
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, col.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      [prog.ln, prog.pt].forEach((g, k) => {
        const u = g.u; gl.useProgram(g.p); gl.uniform1f(u.uQ, sq); gl.uniform1f(u.uPa, +isBall(si)); gl.uniform1f(u.uPb, +isBall(si + 1)); gl.uniform1f(u.uIn, col.inv); if (u.uK) gl.uniform2f(u.uK, SH[si], SH[si + 1]); gl.uniform1f(u.uT, t); gl.uniform1f(u.uA, asp); gl.uniform1f(u.uZ, q[5]); gl.uniform1f(u.uF, F); gl.uniform1f(u.uC, CAM); gl.uniformMatrix3fv(u.uR, false, M); gl.uniform3f(u.uO, q[3], q[4], 0); gl.uniform3f(u.uM, mx, my, mf);
        if (u.cLo) gl.uniform3fv(u.cLo, col.lo); gl.uniform3fv(u.cHi, col.hi); if (u.cHot) gl.uniform3fv(u.cHot, col.hot); gl.uniform3fv(u.cPu, col.pu);
        if (k) { gl.uniform1f(u.uPx, dpr * (tall ? .82 : clamp(H / 900, .8, 1.35))); const at = { a: buf.s[SH[si]], b: buf.s[SH[si + 1]], g: buf.s[0], r: buf.r }; Object.entries(at).forEach(([k1, b]) => { const l = g.a(k1); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0); }); gl.drawArrays(gl.POINTS, 0, count); Object.keys(at).forEach(k1 => gl.disableVertexAttribArray(g.a(k1))); }
        else { gl.bindBuffer(gl.ARRAY_BUFFER, buf.l); const a = g.a('p'), b = g.a('m'); gl.enableVertexAttribArray(a); gl.enableVertexAttribArray(b); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(b, 4, gl.FLOAT, false, 28, 12); gl.drawArrays(gl.LINES, 0, lineData.length / 7); gl.disableVertexAttribArray(a); gl.disableVertexAttribArray(b); }
      });
    }
    /* textes et repères suivent la même étape */
    const now = Math.round(s) - 2, pin = live(); if (now !== shown || pin !== was) { shown = now; was = pin; items.forEach((e, i) => e.classList.toggle('on', !pin || i === clamp(now, 0, items.length - 1))); ticks.forEach((e, i) => e.classList.toggle('on', i === clamp(now, 0, items.length - 1))); }
    const dv = pin ? clamp(1.35 - Math.abs(s - 4) * 2.1) : 1; devs.style.setProperty('--v', dv.toFixed(3)); devs.classList.toggle('on', dv > .5); stage.style.setProperty('--o', tall ? mix(1, .5, clamp(1 - Math.abs(s - 1) * 1.6)).toFixed(2) : 1);
    const near = pin ? clamp(1 - Math.abs(s - 3) * 3.2) : 0; stage.style.setProperty('--n', near.toFixed(2));
    if (near > 0) nodes.forEach((n, i) => { const e = labels[i]; if (!e) return; const w = [0, 1, 2].map(k => M[k] * n[0] + M[k + 3] * n[1] + M[k + 6] * n[2]), d = CAM - w[2] * q[5], x = (w[0] * q[5] + q[3]) * F / d / asp, y = (w[1] * q[5] + q[4]) * F / d; const lw = (e.offsetWidth || 60) / 2 + 6; e.style.translate = tall ? ['0 -50%', '-100% -50%', '-50% 0'][n[3] || 0] : ''; e.style.transform = `translate(${(tall ? (x + 1) / 2 * W : clamp((x + 1) / 2 * W, lw, W - lw)).toFixed(1)}px,${((1 - y) / 2 * H).toFixed(1)}px)`; });
  };
  /* secours sans WebGL : la forme de l'étape, dessinée une fois */
  const draw2 = (q, M) => { const c = cv.getContext('2d'), k = SH[Math.round(s)], sh = shapes[k], css = v => `rgb(${v.map(x => Math.round(x * 255)).join(' ')}`; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); for (let i = 0; i < Math.min(N, 5200); i++) { const p = sh.subarray(i * 4, i * 4 + 4), w = [0, 1, 2].map(j => M[j] * p[0] + M[j + 3] * p[1] + M[j + 6] * p[2]), d = CAM - w[2] * q[5], l = clamp(Math.floor(p[3]) / 10 * (k ? 1 : .4 + .6 * clamp(w[1] * .6 + w[2] * .5 + .3))); c.fillStyle = `${css(l > .5 ? col.hi : col.lo)}/${(.25 + l * .7).toFixed(2)})`; const z = 1 + l; c.fillRect(((w[0] * q[5] + q[3]) * F / d / asp + 1) / 2 * W, (1 - (w[1] * q[5] + q[4]) * F / d) / 2 * H, z, z); } };

  /* ---------- boucle ---------- */
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const frame = n => {
    raf = 0; if (!seen || document.hidden || !cv) return; const ms = n - last; last = n; const dt = Math.min(.05, ms / 1000); sT = target();
    if (!live() || two) { s = Math.round(sT); t = 6; mf = 0; draw(); return; }
    raf = requestAnimationFrame(frame); t += dt; vel *= .93; spin += dt * (.13 + vel * 1.6); s += (sT - s) * (1 - Math.exp(-dt * 7)); if (Math.abs(sT - s) < .0005) s = sT;
    mf += (mw - mf) * .07; mx += (px * HH * asp - mx) * .14; my += (py * HH - my) * .14; draw();
    /* trop lent plusieurs images de suite : moins de particules, puis une définition plus basse */
    slow = ms > 24 && ms < 200 ? slow + 1 : Math.max(0, slow - .5); if (slow > 40) { slow = 0; if (count > 2600) count = Math.round(count * .72); else if (dpr > 1) { dpr = Math.max(1, dpr - .5); cv.width = W * dpr; cv.height = H * dpr; } }
  };
  const kick = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const refresh = () => { if (measure()) { build(); if (gl) upload(); } palette(); kick(); };
  const wake = () => { clearTimeout(dead); if (!cv) { palette(); measure(); if (!shapes) build(); start(); } sT = target(); if (!last) s = sT; kick(); };

  const boot = () => {
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); else { stop(); clearTimeout(dead); dead = setTimeout(() => { if (!seen) free(); }, 12000); } }, { rootMargin: '10% 0px' }).observe(box);
    let q = 0; new ResizeObserver(() => { clearTimeout(q); q = setTimeout(refresh, 90); }).observe(stage);
    new MutationObserver(() => { palette(); POSE = pose(); setTimeout(refresh, 80); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'dir', 'lang'] });
    new MutationObserver(kick).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', kick);
    addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; vel = clamp(vel + d / 1400, -1.2, 1.2); if (!raf) kick(); }, { passive: true });
    addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; px = e.clientX / innerWidth * 2 - 1; py = 1 - e.clientY / Math.max(1, H) * 2; mw = 1; }, { passive: true });
    document.addEventListener('pointerleave', () => { mw = 0; });
    addEventListener('touchmove', e => { const p = e.touches[0]; px = p.clientX / innerWidth * 2 - 1; py = 1 - p.clientY / Math.max(1, H) * 2; mw = .8; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(n => addEventListener(n, () => { mw = 0; }, { passive: true }));
    document.fonts?.ready.then(() => { if (cv) refresh(); });
  };
  /* le texte s'affiche d'abord ; la sculpture arrive juste après */
  let on = false; const begin = () => { if (on) return; on = true; boot(); };
  if (window.requestIdleCallback) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 120);
  window.SIGNAL = { get s() { return s; }, get stops() { return stops; }, get n() { return count; }, get on() { return !!cv; }, get gl() { return !!gl; } };
})();
