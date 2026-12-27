/* La sculpture de l'accueil, en WebGL direct (aucune bibliothèque).
   Les mêmes particules, dans une seule toile qui change de place :
     - introduction (intro.js) : des éclats se rassemblent en logo SAC, puis le logo devient la sphère ;
     - ouverture : une sphère faite comme une application. Dehors les interfaces, dessous les services, au milieu les données, au centre le logo.
       Un clic l'ouvre (coeur.js) ; un clic au centre défait tout pour écrire le logo SAC, puis elle se reforme ;
     - traversée : le défilement fait entrer la caméra dans la sphère, couche après couche. Rien n'est joué : c'est le défilement qui place la caméra, dans les deux sens ;
     - à propos : ses particules se posent sur les côtes, de Nouakchott à Rabat ;
     - expertises : la forme suit le domaine choisi (interface, services, applications, pipeline, classement, carte ESP32) ;
     - pied de page : elles se rassemblent une dernière fois en logo.
   La matière est neutre (blanche sur noir, graphite sur blanc) ; seules les impulsions sont bleues.
   Le défilement n'est jamais retenu. Rien ne tourne hors de l'écran, et la mémoire graphique est rendue quand on s'éloigne.
   Animations réduites : une image fixe par endroit. Sans WebGL : la même forme, dessinée une fois en 2D. */
(() => {
  const A = window.APP, box = document.querySelector('.voyage'); if (!A || !box) return;
  const { $, $$, t: tr } = A, root = document.documentElement, map = $('#carte'), devs = document.createElement('div'), labels = $$('.sav-s .vs-lab span'), nom = $('#nom-h'), btn = $('#sph');
  const SPH = 0, PAGE = 1, NET = 2, SCR = 3, PIPE = 4, TREE = 5, BOARD = 6, SAC = 7, MAP = 8, ECL = 9, ORDER = [PAGE, NET, NET, PIPE, TREE, BOARD];
  const peu = matchMedia('(prefers-reduced-motion:reduce)'), live = () => A.motion() && !peu.matches;
  const CAM = 5.2, F = 1 / Math.tan(19 * Math.PI / 180), HH = CAM / F, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
  const N = A.quality === 'high' ? 15000 : A.quality === 'eco' || A.coarse ? 5200 : 10500, few = A.coarse || innerWidth < 700;
  let W = 0, H = 0, asp = 1, tall = false, seed = 7;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * .87;

  /* ---------- outils de forme ----------
     Une forme = des éléments pondérés ; chaque particule en tire un. Le 4e nombre range le fil (centaines), la luminosité (partie entière / 10) et la place sur un trajet
     (décimales ; 0 = pas d'impulsion ; BLEU = toujours allumé). Un fil numéroté a son propre rythme : ses impulsions accélèrent, ralentissent, s'éteignent.
     Dans la sphère, la dizaine du fil donne sa couche : 0 la trame, 1 les fenêtres web, 2 les écrans de téléphone, 3 les services, 4 les données, 5 les modèles, 6 les liaisons, 7 le logo, 8 les filaments de la traversée. */
  const BLEU = .999, enc = (lum, u = 0, id = 0) => id * 100 + Math.round(clamp(lum, 0, 3) * 10) + (u === BLEU ? BLEU : u ? clamp(u % 1, .004, .996) : 0);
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

  let lines;   /* sommets de lignes : x y z | opacité, trajet, genre (1 : lien entre deux nœuds ; négatif : numéro du fil) */
  const line = (a, b, al, ua = 0, ub = 0, kind = 0) => lines.push(...a, al, ua, kind, ...b, al, ub, kind);
  const curve = (at, n, al, ph = 0, id = 0) => { let p = at(0); for (let i = 1; i <= n; i++) { const q = at(i / n); line(p, q, al, ph ? (i - 1) / n + ph : 0, ph ? i / n + ph : 0, -id); p = q; } };
  const NODE = {};   /* repères écrits sur une forme : [position, texte, alignement] */

  /* la sphère : une application entière, vue de l'extérieur */
  const fib = (n, k = 0) => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + k, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unite = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const sphere = () => {
    const P = [], loops = few ? 36 : 74, axes = Array.from({ length: loops }, (_, i) => { const a = i / loops * TAU * 2.618, inc = .5 + .95 * Math.sqrt((i + .5) / loops); return [Math.sin(inc) * Math.cos(a), Math.cos(inc), Math.sin(inc) * Math.sin(a)]; });
    /* 0 · la trame : des fils enroulés, une impulsion sur un fil sur huit, chacune à son rythme */
    const ring = axes.map((n, i) => { const u = unite(vect(n, Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), v = vect(n, u), off = (i % 7 - 3) * .045, R = Math.sqrt(1 - off * off); return t => { const c = Math.cos(t * TAU) * R, s = Math.sin(t * TAU) * R; return [0, 1, 2].map(k => u[k] * c + v[k] * s + n[k] * off); }; });
    const pls = i => i % 8 === 4 ? (i >> 3) % 9 + 1 : 0;
    ring.forEach((at, i) => curve(at, few ? 56 : 84, i % 6 ? .135 : .34, pls(i) ? .01 : 0, pls(i)));
    const M = few ? 80 : 130, node = fib(M).map(p => p.map(v => v * 1.015));
    node.forEach((p, i) => node.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < (few ? .56 : .44)) { const ph = rnd(); line(p, q, .70, ph, ph, 1); } }));
    P.push([44, () => { const i = Math.floor(rnd() * loops), u = rnd(), p = ring[i](u); return [...p.map(v => v * (1 + gauss() * .011)), enc(.46 + rnd() * .34, pls(i) ? u + .01 : 0, pls(i))]; }]);
    P.push([15, () => { const y = 1 - 2 * rnd(), a = rnd() * TAU, r = Math.sqrt(1 - y * y), q = 1 + Math.abs(gauss()) * .15; return [Math.cos(a) * r * q, y * q, Math.sin(a) * r * q, enc(.28)]; }]);
    P.push([5, t => [...node[Math.floor(t * M) % M], enc(1.25)]]);
    /* 1 et 2 · les interfaces : de petites fenêtres et des écrans de téléphone, posés sur la surface, chacun avec son contenu */
    const nF = few ? 14 : 24;
    fib(nF, .7).forEach((n, i) => {
      const tel = i % 3 === 1, id = tel ? 20 : 10, h = tel ? .155 : .105 + .03 * (i % 2), w = tel ? .078 : .165 + .03 * (i % 3), up = Math.abs(n[1]) > .93 ? [1, 0, 0] : [0, 1, 0], u = unite(vect(up, n)), v = vect(n, u), R = 1.045, T = (x, y) => { const p = [0, 1, 2].map(k => n[k] * R + u[k] * x + v[k] * y); return p; };
      const cadre = [[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]], c = poly(cadre.map(p => T(...p))), pu = i % 4 === 0 ? 1 + i % 5 : 0; P.push([.85, q => [...jit(c.at(q), .003), enc(.62, pu ? q : 0, id + pu)]]); for (let j = 0; j < 4; j++) line(T(...cadre[j]), T(...cadre[j + 1]), .62, pu ? j / 4 + .01 : 0, pu ? (j + 1) / 4 : 0, -(id + pu));
      if (tel) { line(T(-.022, h - .020), T(.022, h - .020), .6, 0, 0, -id); [[.045, 1], [-.035, .72], [-.085, .85]].forEach(([y, l]) => { line(T(-w * .72, y), T(-w * .72 + w * 1.44 * l, y), .42, 0, 0, -id); P.push([.22, q => [...T(-w * .72 + w * 1.44 * l * q, y), enc(.8, 0, id)]]); }); }
      else { line(T(-w, h * .58), T(w, h * .58), .5, 0, 0, -id); P.push([.12, q => [...T(-w + .022 + Math.floor(q * 3) * .02, h * .79), enc(1.2, 0, id)]]); if (i % 2) { const f = x => h * (-.15 + .32 * Math.sin(x * 21 + i) * (1 - Math.abs(x) * 2)); let p = null; for (let j = 0; j <= 14; j++) { const x = -w * .8 + w * 1.6 * j / 14, q = T(x, f(x)); if (p) line(p, q, .6, 0, 0, -id); p = q; } P.push([.45, q => { const x = -w * .8 + w * 1.6 * q; return [...T(x, f(x)), enc(1, 0, id)]; }]); } else [[.18, .9], [-.18, .6], [-.54, .75]].forEach(([y, l]) => { line(T(-w * .8, h * y), T(-w * .8 + w * 1.6 * l, h * y), .4, 0, 0, -id); P.push([.18, q => [...T(-w * .8 + w * 1.6 * l * q, h * y), enc(.7, 0, id)]]); }); }
    });
    /* 3 · les services : de petits blocs reliés entre eux ; les messages passent de l'un à l'autre */
    const nS = few ? 12 : 17, S = fib(nS, 2.1).map(p => p.map(v => v * .665));
    const bloc = (c, a, id, al) => { const s = [-1, 1].flatMap(i => [-1, 1].flatMap(j => [-1, 1].map(k => [c[0] + i * a, c[1] + j * a, c[2] + k * a])));[[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => line(s[i], s[j], al, 0, 0, -id)); };
    S.forEach((c, i) => { const a = i % 4 ? .040 : .060; bloc(c, a, 30, .85); P.push([.62, () => [c[0] + (rnd() * 2 - 1) * a, c[1] + (rnd() * 2 - 1) * a, c[2] + (rnd() * 2 - 1) * a, enc(1.05, 0, 30)]]); });
    let lien = 0; S.forEach((p, i) => S.forEach((q, j) => { if (j <= i || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > (few ? .62 : .54)) return; const m = unite(p.map((v, k) => v + q[k])).map(v => v * .74), f = bez(p, m, q), pu = ++lien % 2 ? 1 + lien % 9 : 0; curve(f, 12, .40, pu ? .01 : 0, 30 + pu); P.push([.34, t => [...jit(f(t), .008), enc(.62, pu ? t : 0, 30 + pu)]]); }));
    /* 4 · les données : des disques empilés, comme on les dessine depuis toujours */
    const eta = [-.225, -.112, 0, .112, .225]; eta.forEach((y, i) => { const f = R => t => [Math.cos(t * TAU) * R, y, Math.sin(t * TAU) * R], pu = i % 2 ? 0 : 1 + i; curve(f(.275), 52, .72, pu ? .01 : 0, 40 + pu); curve(f(.205), 40, .24, 0, 40); P.push([1.9, t => [...jit(f(.275)(t), .005), enc(1, pu ? t : 0, 40 + pu)]]); P.push([.8, () => { const a = rnd() * TAU, q = .205 + rnd() * .07; return [Math.cos(a) * q, y, Math.sin(a) * q, enc(.42, 0, 40)]; }]); });
    for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; line([Math.cos(a) * .275, -.225, Math.sin(a) * .275], [Math.cos(a) * .275, .225, Math.sin(a) * .275], k % 5 ? .10 : .40, 0, 0, -40); }
    /* 5 · les modèles : des mesures rangées en trois groupes, et des arbres de décision qui les séparent */
    [[.44, .10, .10], [-.30, .22, .33], [-.12, -.26, -.38]].forEach((c, g) => { P.push([1.5, () => [c[0] + gauss() * .060, c[1] + gauss() * .060, c[2] + gauss() * .060, enc(g ? .85 : 1.05, g ? 0 : BLEU, 50)]]); const br = (a, d, dir, l) => { const b = a.map((v, k) => v + dir[k] * l); line(a, b, .65, 0, 0, -50); if (d) [-1, 1].forEach(s => br(b, d - 1, unite([dir[0] + s * .62 * Math.cos(d + g), dir[1] * .9, dir[2] + s * .62 * Math.sin(d + g)]), l * .74)); }; br([c[0], c[1] - .13, c[2]], 2, [0, 1, 0], .085); });
    /* 6 · les liaisons : ce qui relie toutes les couches, de la modification au déploiement */
    S.forEach((c, i) => { const n = unite(c), a = n.map(v => v * .32), b = n.map(v => v * 1.0), pu = 1 + i % 9, f = t => a.map((v, k) => mix(v, b[k], t)); curve(f, 8, .30, .01, 60 + pu); P.push([.26, t => [...jit(f(t), .006), enc(.5, t, 60 + pu)]]); });
    /* 7 · au centre, le logo : toujours face à nous, il ne tourne pas avec le reste */
    if (logo) { const k = .165, [bord, plein] = encre(), pose = (a, lum) => u => { const [x, y] = a[Math.floor(u * a.length) % a.length]; return [(x - 32) / 30 * k, (32 - y) / 30 * k, (rnd() - .5) * .02, enc(lum, 0, 70)]; }; P.push([1.6, pose(plein, .30)]); P.push([4.6, pose(bord, .62)]); logo.parts.filter(l => l.w > 3).forEach(({ pts }) => { const l = poly(pts), f = u => { const m = l.at(u); return [(m[0] - 32) / 30 * k, (32 - m[1]) / 30 * k, 0]; }; curve(f, 26, 1.7, 0, 70); });
      logo.parts.filter(l => l.w <= 3).forEach(({ pts }) => { const l = poly(pts), f = u => { const m = l.at(u); return [(m[0] - 32) / 30 * k, (32 - m[1]) / 30 * k, 0]; }; curve(f, 60, .8, .01, 71); P.push([1.3, u => [...f(u), enc(1, u, 71)]]); }); const [cx, cy, r0] = logo.dot; P.push([.5, () => { const a = rnd() * TAU, q = Math.sqrt(rnd()) * r0; return [(cx + Math.cos(a) * q - 32) / 30 * k, (32 - cy - Math.sin(a) * q) / 30 * k, 0, enc(1.6, BLEU, 70)]; }]); }
    /* 8 · les filaments : invisibles au repos ; dans la traversée, ils filent le long du regard */
    for (let i = 0; i < (few ? 48 : 120); i++) { const a = i * 2.39996, q = .20 + 1.6 * Math.sqrt((i + .5) / (few ? 48 : 120)), x = Math.cos(a) * q * 1.15, y = Math.sin(a) * q * .8, z0 = -3.4 + rnd() * 2.4, L = 1.6 + rnd() * 2.6, pu = 1 + i % 9; let p = [x, y, z0]; for (let j = 1; j <= 8; j++) { const b = [x, y, z0 + L * j / 8]; line(p, b, i % 3 ? .75 : 1.5, (j - 1) / 8 + .01, j / 8, -(80 + pu)); p = b; } }
    return fill(P);
  };
  /* des éclats de lumière, venus de partout : le début de l'introduction */
  const eclats = () => fill([[86, () => { const a = rnd() * TAU, q = 1.5 + rnd() * 2.6; return [Math.cos(a) * q * 1.35, Math.sin(a) * q * .9, gauss() * 1.7, enc(.5 + rnd() * .8)]; }], [14, () => { const a = rnd() * TAU, q = 1.2 + rnd() * 2; return [Math.cos(a) * q * 1.3, Math.sin(a) * q * .9, gauss() * 1.4, enc(1.2, BLEU)]; }]]);

  /* le logo SAC, à partir des tracés du vrai fichier (assets/brand/logo-mono.svg) : chaque lettre garde son épaisseur, l'orbite son impulsion, le point reste bleu */
  let logo = null;
  const lire = async () => { try {
    const d = new DOMParser().parseFromString(await (await fetch('/assets/brand/logo-mono.svg')).text(), 'image/svg+xml'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), parts = [];
    d.querySelectorAll('path').forEach(e => { const w = +(e.closest('[stroke-width]')?.getAttribute('stroke-width') || 2);
      e.getAttribute('d').split(/(?=M)/).forEach(s => { p.setAttribute('d', s); const T = p.getTotalLength(), n = Math.max(24, Math.ceil(T / .8)); if (T) parts.push({ w, T, pts: Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(T * i / n); return [q.x, q.y]; }) }); }); });
    const c = d.querySelector('circle'); logo = { parts, dot: ['cx', 'cy', 'r'].map(k => +c.getAttribute(k)) };
  } catch (e) { logo = null; } };
  /* les lettres sont peintes une fois, à l'abri des regards, avec leur vraie épaisseur : on en tire le contour et l'intérieur */
  const encre = () => { if (logo.encre) return logo.encre; const S = 16, c = Object.assign(document.createElement('canvas'), { width: 64 * S, height: 64 * S }).getContext('2d', { willReadFrequently: true });
    c.scale(S, S); c.lineCap = c.lineJoin = 'round'; logo.parts.filter(l => l.w > 3).forEach(({ w, pts }) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); });
    const d = c.getImageData(0, 0, 64 * S, 64 * S).data, on = (x, y) => d[(y * 64 * S + x) * 4 + 3] > 127, bord = [], plein = [];
    for (let y = 2; y < 64 * S - 2; y += 2) for (let x = 2; x < 64 * S - 2; x += 2) if (on(x, y)) (on(x - 2, y) && on(x + 2, y) && on(x, y - 2) && on(x, y + 2) ? plein : bord).push([x / S, y / S]);
    return logo.encre = [bord, plein]; };
  const sac = () => {
    if (!logo) return null; const P = [], [bord, plein] = encre(), Q = (x, y, z = 0) => [(x - 32) / 30, (32 - y) / 30, z], orb = (x, y) => -.16 * (x - 32) / 30 + .30 * (32 - y) / 30 /* même orbite inclinée que le logo en verre (logo3d.js) */;
    const un = (a, u) => a[Math.floor(u * a.length) % a.length];
    P.push([150, u => { const [x, y] = un(bord, u); return [...Q(x + gauss() * .10, y + gauss() * .10, (rnd() - .5) * .07), enc(1.15 + rnd() * .35)]; }]);
    P.push([190, u => { const [x, y] = un(plein, u); return [...Q(x, y, (rnd() - .5) * .09), enc(.45 + rnd() * .40)]; }]);
    logo.parts.filter(l => l.w <= 3).forEach(({ T, pts }) => { const l = poly(pts); P.push([T * .5, u => { const m = l.at(u); return [...Q(m[0] + gauss() * .32, m[1] + gauss() * .32, orb(...m) + (rnd() - .5) * .05), enc(.75, u)]; }]); curve(u => { const m = l.at(u); return Q(...m, orb(...m)); }, 110, .5, .004); });
    const [cx, cy, r] = logo.dot; P.push([20, () => { const a = rnd() * TAU, q = Math.sqrt(rnd()) * r; return [...Q(cx + Math.cos(a) * q, cy + Math.sin(a) * q, orb(cx, cy) + (rnd() - .5) * .10), enc(1.2, BLEU)]; }]);
    P.push([12, () => [gauss() * 1.25, gauss() * 1.05, gauss() * .9, enc(.16)]]);
    return fill(P);
  };

  /* la carte : le tracé de carte.html, posé sur un plan incliné. Le relief est vrai, à la place des massifs (hauteur exagérée) : Haut Atlas, Moyen Atlas, Anti-Atlas, Rif, Adrar, Kédia d'Idjil, Tagant */
  let vb = [448, 640];
  const LAT = [[15, 645], [20, 511], [25, 372.4], [30, 228], [35, 76.2], [38, -18]], geo = (lo, la) => { let i = 1; while (i < LAT.length - 1 && LAT[i][0] < la) i++; const [a, b] = [LAT[i - 1], LAT[i]]; return [102.4 + (lo + 15) * 25.6, a[1] + (b[1] - a[1]) * (la - a[0]) / (b[0] - a[0])]; };
  const MONTS = [[-7.91, 31.06, 4167, 17], [-6.45, 31.51, 4071, 17], [-4.93, 32.48, 3757, 17], [-3.9, 33.57, 3340, 15], [-5.4, 33.1, 2400, 19], [-7.6, 30.73, 3304, 11], [-8.3, 30.05, 2100, 24], [-4.52, 34.85, 2456, 13], [-12.9, 20.5, 800, 30], [-12.52, 22.67, 915, 9], [-11.7, 18.3, 550, 26]].map(([lo, la, m, r]) => [...geo(lo, la), m / 4167 * .235, r]);
  const haut = (x, y) => { let h = 0; for (const [a, b, m, r] of MONTS) { const d = ((x - a) ** 2 + (y - b) ** 2) / (r * r); if (d < 9) h = Math.max(h, m * Math.exp(-d * .8)) + (d < 4 ? .012 * m * Math.sin(x * .8 + y * .55) : 0); } return h; };
  const QC = (x, y, z = 0) => [(x - vb[0] / 2) / (vb[1] / 2), (vb[1] / 2 - y) / (vb[1] / 2), z];
  const coast = () => {
    const g = map && map.querySelector('svg'); if (!g) return null; vb = g.getAttribute('viewBox').split(' ').slice(2).map(Number); const [w, h] = vb, Q = QC, bord = (x, y) => clamp((w - x) / (w * .26)) * clamp((h + 6 - y) / 70) * clamp((y + 30) / 60);
    const P = [], read = d => d.split('M').filter(Boolean).map(s => s.replace('Z', '').split('L').map(p => p.trim().split(' ').map(Number)));
    /* la côte, et son épaisseur : deux lignes plus basses, de plus en plus effacées */
    read(g.querySelector('.ct-c').getAttribute('d')).forEach(pts => { const c = poly(pts.map(p => Q(...p))); P.push([c.len * 6.200, u => { const p = c.at(u); return [...jit(p, .005), enc((.46 + rnd() * .40) * (.35 + .65 * clamp((1 - p[0] / (w / h)) * 2.6)))]; }]); for (let i = 1; i < pts.length; i++) { const f = Math.max(.15, bord(...pts[i])); line(Q(...pts[i - 1]), Q(...pts[i]), .85 * f); line(Q(...pts[i - 1], -.055), Q(...pts[i], -.055), .30 * f); line(Q(...pts[i - 1], -.115), Q(...pts[i], -.115), .14 * f); if (i % 6 === 0) line(Q(...pts[i]), Q(...pts[i], -.115), .12 * f); } });
    const land = new Path2D(g.querySelector('.ct-l').getAttribute('d')), cx = document.createElement('canvas').getContext('2d'), sol = (x, y) => cx.isPointInPath(land, x, y), dots = []; for (let y = 5, j = 0; y < h; y += 7.4, j++) for (let x = j % 2 ? 4 : 8.2; x < w; x += 8.4) if (sol(x, y) && bord(x, y) > .03) dots.push([x, y]);
    P.push([42, u => { const p = dots[Math.floor(u * dots.length) % dots.length], z = haut(...p); return [...jit(Q(...p, z), .003), enc((.12 + .34 * bord(...p)) * (1 + z * 5))]; }]);
    /* les courbes de niveau des massifs (carrés baladeurs) */
    const pas = 5; [.018, .045, .080, .120, .165, .205].forEach((n, k) => { for (let y = 0; y < h; y += pas) for (let x = 0; x < w; x += pas) { const c = [[x, y], [x + pas, y], [x + pas, y + pas], [x, y + pas]], v = c.map(p => haut(...p) - n), pt = []; for (let i = 0; i < 4; i++) { const a = v[i], b = v[(i + 1) % 4]; if (a > 0 !== b > 0) { const t = a / (a - b), q = c[(i + 1) % 4]; pt.push([mix(c[i][0], q[0], t), mix(c[i][1], q[1], t)]); } } if (pt.length === 2 && sol(...pt[0]) && sol(...pt[1])) line(Q(...pt[0], n), Q(...pt[1], n), (.34 + k * .10) * (.3 + .7 * bord(x, y))); } });
    /* le plan de la mer : quelques parallèles et méridiens */
    [20, 25, 30, 35].forEach(la => { const y = geo(0, la)[1]; for (let x = -60; x < w + 40; x += 20) line(Q(x, y, -.115), Q(x + 20, y, -.115), .10 * clamp((x + 60) / 120) * clamp((w + 40 - x) / 160)); }); [-15, -10, -5].forEach(lo => { const x = geo(lo, 20)[0]; for (let y = -10; y < h + 10; y += 20) line(Q(x, y, -.115), Q(x, y + 20, -.115), .10 * clamp((y + 10) / 90) * clamp((h + 10 - y) / 90)); });
    /* le trajet : un arc au-dessus des terres, parcouru au défilement (fil 90, voir uTr) */
    const m = g.querySelector('.ct-t').getAttribute('d').match(/-?[\d.]+/g).map(Number), f0 = bez(Q(m[0], m[1]), Q(m[2], m[3]), Q(m[4], m[5])), f = u => { const p = f0(u); p[2] = .22 * Math.sin(u * Math.PI); return p; }; P.push([2.6, u => [...jit(f(u), .003), enc(.5, u, 90)]]); { let p = f(.004); for (let i = 1; i <= 80; i++) { const q = f(i / 80), a = Math.max(.004, (i - 1) / 80), b = Math.min(.996, i / 80); line(p, q, .9, a, b, -90); line([p[0] + .004, p[1], p[2]], [q[0] + .004, q[1], q[2]], .5, a, b, -90); p = q; } } for (let i = 2; i < 40; i++) { const p = f(i / 40); line(p, [p[0], p[1], 0], .10, i / 40, i / 40, -90); }
    P.push([4, () => [gauss() * w / h * 1.3, gauss() * 1.2, gauss() * .7, enc(.14)]]);
    return fill(P);
  };

  /* une carte de développement ESP32 (module, blindage, antenne, broches, USB, pistes à 45°) */
  const board = () => {
    const P = [], edge = (pts, z, w, lum, al) => { const c = poly([...pts, pts[0]].map(p => [p[0], p[1], z])); P.push([w, u => [...jit(c.at(u), .008), enc(lum)]]); for (let i = 0; i < pts.length; i++) line([...pts[i], z], [...pts[(i + 1) % pts.length], z], al); };
    const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cut = (x0, y0, x1, y1, r) => [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
    const chip = (x, y, w, h, z0, z1, wt, lum) => { const r = rect(x - w, y - h, x + w, y + h); edge(r, z1, wt, lum, .55); edge(r, z0, wt * .4, lum * .6, .25); r.forEach(p => line([...p, z0], [...p, z1], .4)); P.push([wt * 1.2, () => [x + (rnd() * 2 - 1) * w, y + (rnd() * 2 - 1) * h, z1, enc(lum * .32)]]); };
    edge(cut(-.6, -1.1, .6, 1.02, .05), .03, 5, .9, .6); edge(cut(-.6, -1.1, .6, 1.02, .05), -.03, 3, .5, .25);
    P.push([9, () => [(rnd() * 2 - 1) * .58, -1.08 + rnd() * 2.08, .03, enc(.16)]]);
    [[-.5, -1.01], [.5, -1.01], [-.5, .94], [.5, .94]].forEach(([x, y]) => P.push([.5, u => [x + .035 * Math.cos(u * TAU), y + .035 * Math.sin(u * TAU), .035, enc(.9)]]));
    chip(0, .56, .35, .33, .07, .17, 7, 1.1); edge(rect(-.38, .2, .38, 1.24), .07, 4, .8, .5);
    const ant = []; for (let i = 0; i < 7; i++) { const x = -.3 + i * .1; ant.push([x, i % 2 ? 1.19 : .96, .075], [x + .1, i % 2 ? 1.19 : .96, .075]); } const an = poly(ant); P.push([4, u => [...an.at(u), enc(1.2, u + .3)]]); curve(an.at, 40, .8, .3);
    const cv = document.createElement('canvas'); cv.width = 220; cv.height = 70; const g = cv.getContext('2d', { willReadFrequently: true }); g.font = '600 58px Geist,Inter,sans-serif'; g.textAlign = 'center'; g.fillText('ESP32', 110, 56); const im = g.getImageData(0, 0, 220, 70).data, ink = []; for (let y = 0; y < 70; y++) for (let x = 0; x < 220; x++) if (im[(y * 220 + x) * 4 + 3] > 140) ink.push([(x - 110) / 220 * .56, .56 + (35 - y) / 220 * .56]);
    P.push([11, () => { const q = ink[Math.floor(rnd() * ink.length)] || [0, .56]; return [q[0], q[1], .176, enc(1.35)]; }]);
    for (let i = 0; i < 19; i++) [-.535, .535].forEach(x => { const y = -.95 + i * .102; P.push([.5, u => [x, y, .1 - u * .36, enc(.95)]]); P.push([.24, u => [x + .026 * Math.cos(u * TAU), y + .026 * Math.sin(u * TAU), .036, enc(.9)]]); line([x, y, .1], [x, y, -.26], .5); });
    chip(0, -1.06, .14, .1, .03, .15, 2.6, 1); chip(-.33, -.98, .055, .05, .03, .1, .9, .9); chip(.33, -.98, .055, .05, .03, .1, .9, .9); chip(.02, -.42, .12, .12, .03, .08, 2, 1); chip(-.24, -.68, .07, .05, .03, .08, 1, .8);
    [[.12, .2, -.535, 1], [.2, .2, -.535, 3], [.28, .2, -.535, 5], [-.12, .2, -.535, 7], [.05, .2, .535, 2], [-.05, .2, .535, 4], [-.2, .2, .535, 6], [-.28, .2, -.535, 9]].forEach(([x0, y0, x1, i], k) => { const y = -.95 + (9.5 - i) * .102, sx = Math.sign(x1), xa = sx * (.12 + .035 * (k % 5)), pts = [[x0, y0, .036], [x0, y0 - .06, .036], [xa, y0 - .06 - Math.abs(xa - x0), .036], [xa, y + Math.abs(x1 - xa) * .5, .036], [xa + (x1 - xa) * .5, y, .036], [x1, y, .036]], c = poly(pts), ph = k * .37; P.push([2.1, u => [...c.at(u), enc(.7, u + ph)]]); curve(c.at, 26, .5, ph); });
    [[-.12, -.42, -.535, -.55], [.14, -.42, .535, -.24], [.1, -.54, .535, -.75], [-.31, -.68, -.535, -.85], [0, -.54, 0, -.96]].forEach(([a, b, c2, d], k) => { const c = poly([[a, b, .036], [a + (c2 - a) * .4, b, .036], [a + (c2 - a) * .7, d, .036], [c2, d, .036]]); P.push([1.4, u => [...c.at(u), enc(.7, u + k * .23)]]); curve(c.at, 18, .45, k * .23); });
    P.push([5, () => [gauss() * 1.7, gauss() * 1.9, gauss() * 1.2, enc(.16)]]);
    return fill(P);
  };

  /* les services de la boutique en ligne : une requête part du client, traverse la passerelle, les commandes, les clients, puis les produits et leur stock */
  const network = () => {
    const V = { s1: [-2.25, .8, .3], s2: [-2.45, -.05, -.35], s3: [-2.2, -.86, .25], gw: [-1.2, 0, 0], or: [.15, .1, .1], pr: [1.45, .86, -.2], db: [2.45, .72, .3], cu: [1.6, -.72, .3] }, P = [];
    NODE[NET] = [[V.s2, .1, 'Client'], [V.gw, .24, 'Gateway'], [V.or, .6, 'Orders'], [V.pr, .26, 'Products'], [V.cu, .24, 'Customers']].map(([p, r, n]) => [[p[0], p[1] - r - .17, p[2]], n]);
    const ball = (c, r, w, lum, u = 0) => P.push([w, () => { const y = 1 - 2 * rnd(), a = rnd() * TAU, s = Math.sqrt(1 - y * y); return [c[0] + Math.cos(a) * s * r, c[1] + y * r, c[2] + Math.sin(a) * s * r, enc(lum, u)]; }]);
    const halo = (c, r, tx, tz, w, lum, ph) => { const f = u => { const x = Math.cos(u * TAU) * r, z = Math.sin(u * TAU) * r; return [c[0] + x * Math.cos(tz), c[1] + x * Math.sin(tz) + z * Math.sin(tx), c[2] + z * Math.cos(tx)]; }; P.push([w, u => [...f(u), enc(lum, ph)]]); curve(f, 48, .28); };
    [V.s1, V.s2, V.s3].forEach((c, i) => { ball(c, .075, 2.2, 1, i === 1 ? .02 : 0); halo(c, .14, .5, .2, 1, .6, 0); });
    ball(V.gw, .13, 4, 1, .2); halo(V.gw, .24, .4, -.3, 2, .7, .2); ball(V.or, .2, 8, 1.1, .38); [[.36, .35, .25], [.48, 1.1, -.5], [.6, .6, .9]].forEach(([r, a, b]) => halo(V.or, r, a, b, 4, .75, .39));
    ball(V.cu, .12, 4, 1, .54); halo(V.cu, .24, .3, .5, 2, .7, .54); ball(V.pr, .14, 4.5, 1, .74); halo(V.pr, .26, .9, .4, 2, .7, .74); [-.07, 0, .07].forEach(d => halo([V.db[0], V.db[1] + d, V.db[2]], .14, .25, 0, 1.6, .9, .88));
    [[V.s2, V.gw, .03, .16, 1], [V.gw, V.or, .21, .16, 1], [V.or, V.cu, .4, .13, 1], [V.or, V.pr, .58, .15, 1], [V.pr, V.db, .75, .12, 1], [V.s1, V.gw, 0, 0, 0], [V.s3, V.gw, 0, 0, 0]].forEach(([a, b, u0, du, on], k) => { for (let i = 0; i < 3; i++) { const m = a.map((v, c) => (v + b[c]) / 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [m[0] + (rnd() - .5) * .16, m[1] + (k % 2 ? 1 : -1) * l * (.1 + i * .09), m[2] + (i - 1) * .22], f = bez(a, c, b), q = on && !i; P.push([q ? 5 : 2, u => [...jit(f(u), .012), enc(i ? .4 : .8, q ? u0 + u * du : 0)]]); let p = f(0); for (let j = 1; j <= 30; j++) { const z = f(j / 30); line(p, z, i ? .22 : .5, q ? u0 + (j - 1) / 30 * du : 0, q ? u0 + j / 30 * du : 0); p = z; } } });
    P.push([11, () => [gauss() * 3.1, gauss() * 1.5, gauss() * 1.4, enc(.18)]]);
    return fill(P);
  };

  /* le classement : un nuage de mesures entre par la racine, chaque embranchement pose une question, un seul chemin mène à la réponse */
  const tree = () => {
    const P = [], leaves = [], K = 4, chosen = 0b0110;
    const grow = (a, dir, len, d, path) => {
      const tip = a.map((v, i) => v + dir[i] * len), on = path === (chosen & (1 << d) - 1), c = [a[0] + dir[0] * len * .3, a[1] + len * .55, a[2] + dir[2] * len * .3], f = bez(a, c, tip), dep = d / (K + 1);
      P.push([on ? 4.2 : 7 / (1 << d) + .6, u => [...jit(f(u), on ? .01 : .02), enc(on ? 1.35 : .5, on ? (dep + u / (K + 1)) * .9 + .04 : 0)]]); { let p = f(0); for (let j = 1; j <= 12; j++) { const z = f(j / 12); line(p, z, on ? .95 : .34, on ? (dep + (j - 1) / 12 / (K + 1)) * .9 + .04 : 0, on ? (dep + j / 12 / (K + 1)) * .9 + .04 : 0); p = z; } }
      if (d === K) { leaves.push([tip, on]); return; }
      P.push([on ? 2 : .8, () => [tip[0] + gauss() * .03, tip[1] + gauss() * .03, tip[2] + gauss() * .03, enc(on ? 1.8 : .9, on ? (d + 1) / (K + 1) * .9 + .04 : 0)]]);
      const sp = .74 - d * .07, tw = d * .5 + .15; [0, 1].forEach(s => { const g = s ? 1 : -1, n = [dir[0] + g * sp * Math.cos(tw), dir[1] * .92, dir[2] + g * sp * Math.sin(tw)], l = Math.hypot(...n); grow(tip, n.map(v => v / l), len * .84, d + 1, path | s << d); });
    };
    grow([0, -.98, 0], [0, 1, 0], .54, 0, 0);
    leaves.forEach(([p, on]) => { P.push([on ? 8 : 1.9, () => [p[0] + gauss() * (on ? .1 : .075), p[1] + .06 + gauss() * (on ? .1 : .075), p[2] + gauss() * (on ? .1 : .075), enc(on ? 1.9 : .55, on ? BLEU : 0)]]); if (on) NODE[TREE] = [[[p[0], p[1] + .32, p[2]], 'xl.rep']]; });
    NODE[TREE].push([[0, -1.42, 0], 'xl.mes']);
    P.push([14, () => { const r = Math.pow(rnd(), .6) * 1.15, a = rnd() * TAU; return [Math.cos(a) * r, -1.04 - Math.abs(gauss()) * .2 * (1.3 - r), Math.sin(a) * r, enc(.38)]; }]);
    P.push([5, u => { const a = u * TAU * 5, r = (1 - u) * 1.05; return [Math.cos(a) * r, -1.1 + u * .1, Math.sin(a) * r, enc(.6, .02)]; }]);
    P.push([5, () => [gauss() * 1.9, gauss() * 1.6, gauss() * 1.4, enc(.15)]]);
    return fill(P);
  };

  /* une page web éclatée en trois couches, comme on la construit. Au fond la structure, au milieu le style, devant les données */
  const page = () => {
    const P = [], rr = (x0, y0, x1, y1, r) => { const pts = [];[[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([cx, cy, q]) => { for (let j = 0; j <= 5; j++) { const a = (q + j / 5) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); return [...pts, pts[0]]; };
    const edge = (b, z, w, lum, al, r = .05) => { const c = poly(rr(...b, r).map(p => [...p, z])); P.push([w, u => [...jit(c.at(u), .008), enc(lum)]]); curve(c.at, 40, al); };
    const area = (b, z, w, lum) => P.push([w, () => [mix(b[0], b[2], rnd()), mix(b[1], b[3], rnd()), z, enc(lum)]]);
    const Z = [-.62, 0, .56], F1 = [-1.5, -1, 1.5, 1];
    /* structure */
    edge(F1, Z[0], 5, .45, .3, .08);[[-1.38, .64, 1.38, .88], [-1.38, -.88, -.78, .52], [-.66, -.1, 1.38, .52], [-.66, -.88, .3, -.22], [.42, -.88, 1.38, -.22]].forEach(b => { edge(b, Z[0], 2, .4, .24, .03); line([b[0], b[1], Z[0]], [b[2], b[3], Z[0]], .1); line([b[0], b[3], Z[0]], [b[2], b[1], Z[0]], .1); });
    /* style : la fenêtre, sa barre, sa colonne, ses blocs */
    edge(F1, Z[1], 9, 1, .7, .09); line([-1.5, .74, Z[1]], [1.5, .74, Z[1]], .5); P.push([2, u => [mix(-1.5, 1.5, u), .74, Z[1], enc(.8)]]);
    [0, 1, 2].forEach(i => P.push([1.1, u => [-1.34 + i * .12 + .035 * Math.cos(u * TAU), .87 + .035 * Math.sin(u * TAU), Z[1], enc(1.1)]]));
    for (let i = 0; i < 5; i++) { const y = .5 - i * .2, l = [.42, .5, .36, .46, .3][i]; P.push([1.3, u => [-1.34 + u * l, y + (rnd() - .5) * .05, Z[1], enc(i === 1 ? 1.2 : .5)]]); line([-1.34, y, Z[1]], [-1.34 + l, y, Z[1]], .3); }
    [[-.66, -.88, .3, -.2], [.42, -.88, 1.38, -.2]].forEach((b, k) => { edge(b, Z[1], 3, .7, .4); area(b, Z[1], 2.6, .22); if (k) for (let i = 0; i < 7; i++) { const x = .54 + i * .125, h = [.2, .34, .27, .46, .38, .52, .3][i]; P.push([1.3, () => [x + rnd() * .07, -.8 + rnd() * h, Z[1] + .02, enc(.95)]]); } else { P.push([4, u => [-.18 + .24 * Math.cos(u * TAU), -.54 + .24 * Math.sin(u * TAU), Z[1] + .02, enc(.6, u + .2)]]); curve(u => [-.18 + .24 * Math.cos(u * TAU), -.54 + .24 * Math.sin(u * TAU), Z[1] + .02], 40, .5, .2); } });
    /* données : la courbe d'humidité, en direct, devant tout le reste */
    const B = [-.72, -.08, 1.62, .66]; edge(B, Z[2], 6, .9, .6, .06); area(B, Z[2], 4, .16);
    const cu = u => [mix(-.6, 1.5, u), .26 + .17 * Math.sin(u * 7.4 + .4) * (1 - u * .35) + .07 * Math.sin(u * 19) - .1 * u, Z[2] + .03]; [.02, .52].forEach(ph => { P.push([7, u => [...jit(cu(u), .008), enc(1.25, u + ph)]]); curve(cu, 70, .9, ph); });
    P.push([5, () => { const u = rnd(), p = cu(u); return [p[0], mix(-.02, p[1], Math.pow(rnd(), .6)), p[2], enc(.3)]; }]);
    [[-1.5, 1], [1.5, 1], [-1.5, -1], [1.5, -1]].forEach(([x, y]) => line([x, y, Z[0]], [x, y, Z[1]], .2)); [[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]].forEach(([x, y]) => line([x - .05, y - .05, Z[1]], [x, y, Z[2]], .28));
    P.push([4, () => [gauss() * 2, gauss() * 1.6, gauss() * 1.2, enc(.15)]]);
    NODE[PAGE] = [[[-1.05, -1.40, Z[0]], 'xl.0'], [[.1, 1.20, Z[1]], 'xl.1'], [[1.02, -1.16, Z[2]], 'xl.2']];
    return fill(P);
  };

  /* le pipeline de mes projets : une modification, la construction (Maven), les tests, puis les conteneurs. Chaque station s'allume au passage de l'impulsion */
  const pipeline = () => {
    const P = [], X = [-1.95, -.65, .65, 1.95], U = [.06, .32, .58, .84], ring = (x, r, w, lum, u, z = 0) => { const f = q => [x + Math.cos(q * TAU) * r, Math.sin(q * TAU) * r, z]; P.push([w, q => [...jit(f(q), .01), enc(lum, u)]]); curve(f, 64, lum * .5, 0); }, seg = (pts, w, lum, u, al = .7) => { const c = poly(pts); P.push([w, q => [...jit(c.at(q), .014), enc(lum, u)]]); for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], al, u, u); };
    const box1 = (x, y, z, a, b, d, lum, u, ribs = 0) => { const c = [-1, 1].flatMap(i => [-1, 1].flatMap(j => [-1, 1].map(k => [x + i * a, y + j * b, z + k * d]))); [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => { line(c[i], c[j], .55 * lum, u, u); P.push([.75, q => [...jit(c[i].map((v, k) => mix(v, c[j][k], q)), .008), enc(lum, u)]]); }); for (let i = 1; i < ribs; i++) { const v = x - a + i * a * 2 / ribs; line([v, y - b * .8, z + d], [v, y + b * .8, z + d], .25 * lum); P.push([.34, q => [v, y + (q * 2 - 1) * b * .8, z + d, enc(.5 * lum)]]); } };
    X.forEach((x, i) => { ring(x, .5, 5, .7, U[i]); ring(x, .56, 2, .35, 0, -.12); P.push([2.4, () => { const r = Math.sqrt(rnd()) * .5, a = rnd() * TAU; return [x + Math.cos(a) * r, Math.sin(a) * r, -.06, enc(.16)]; }]); });
    seg([[X[0] - .12, .17, .04], [X[0] - .28, 0, .04], [X[0] - .12, -.17, .04]], 3.4, 1.2, U[0]); seg([[X[0] + .12, .17, .04], [X[0] + .28, 0, .04], [X[0] + .12, -.17, .04]], 3.4, 1.2, U[0]); seg([[X[0] + .05, .2, .04], [X[0] - .05, -.2, .04]], 2.4, 1.2, U[0]);
    [[-.13, -.13], [.13, -.13], [0, .13]].forEach(([a, b]) => box1(X[1] + a, b, .04, .115, .115, .115, 1.05, U[1]));
    seg([[X[2] - .23, .01, .05], [X[2] - .06, -.17, .05], [X[2] + .25, .19, .05]], 7, 1.4, U[2], .95);
    [[-.15, -.16], [.15, -.16], [0, .1]].forEach(([a, b]) => box1(X[3] + a * 1.05, b, .05, .145, .1, .12, 1.05, U[3], 5));
    for (let i = 0; i < 3; i++) for (let k = -1; k < 2; k++) { const a = X[i] + .5, b = X[i + 1] - .5, u0 = U[i] + .03, du = U[i + 1] - U[i] - .04, y = k * .05; P.push([k ? 1.4 : 5, q => [mix(a, b, q), y + (rnd() - .5) * .012, 0, enc(k ? .35 : .9, k ? 0 : u0 + q * du)]]); let p = [a, y, 0]; for (let j = 1; j <= 12; j++) { const z = [mix(a, b, j / 12), y, 0]; line(p, z, k ? .2 : .6, k ? 0 : u0 + (j - 1) / 12 * du, k ? 0 : u0 + j / 12 * du); p = z; } }
    NODE[PIPE] = X.map((x, i) => [[x, -.78, 0], ['xl.push', 'xl.build', 'xl.test', 'xl.run'][i]]);
    P.push([8, () => { const r = Math.sqrt(rnd()) * 2.9, a = rnd() * TAU; return [Math.cos(a) * r, -1.12, Math.sin(a) * r * .5, enc(.2)]; }]);
    P.push([4, () => [gauss() * 2.4, gauss() * 1.3, gauss() * 1.2, enc(.15)]]);
    return fill(P);
  };

  /* le contour des vraies captures, mesuré dans la page */
  const screens = () => {
    const P = [], u1 = H / 2 / HH, st = host.el, all = [];
    $$('.dev', devs).forEach((d, k) => {
      let x = 0, y = 0, e = d; while (e && e !== st) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } if (!d.offsetWidth) return;
      const w = d.offsetWidth / u1 / 2, h = d.offsetHeight / u1 / 2, cx = (x + d.offsetWidth / 2 - W / 2) / u1, cy = (H / 2 - y - d.offsetHeight / 2) / u1, r0 = parseFloat(getComputedStyle(d).borderTopLeftRadius) / u1 || .1; all.push([cx, cy, h]);
      [.012, .05, .11, .2].forEach((g, i) => { const X = w + g, Y = h + g, r = Math.min(r0 + g, X, Y), pts = [];[[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => { for (let j = 0; j <= 8; j++) { const a = (q + j / 8) * Math.PI / 2; pts.push([cx + sx * (X - r) + Math.cos(a) * r, cy + sy * (Y - r) + Math.sin(a) * r, -.02 - i * .12]); } }); pts.push(pts[0]); const c = poly(pts); P.push([[13, 8, 5, 3][i], u => [...jit(c.at(u), i * .008), enc([1.3, .7, .45, .28][i], u + k * .3 + i * .15)]]); curve(c.at, 64, [.8, .35, .18, .1][i], k * .3 + i * .15 + .01); });
    });
    const low = all.length ? Math.min(...all.map(p => p[1] - p[2])) - .1 : -1.2, mid = all.length ? all.reduce((s, p) => s + p[0], 0) / all.length : 0;
    [.7, 1.05, 1.5].forEach((r, i) => P.push([4, u => [mid + Math.cos(u * TAU) * r * .92, low, Math.sin(u * TAU) * r * .6, enc(.5 - i * .12)]]));
    P.push([12, () => [mid + gauss() * 1.5, gauss() * HH * .9, -.4 - rnd() * 1.2, enc(.16)]]);
    return fill(P);
  };

  /* ---------- rendu ---------- */
  const NC = 9, HEAD = `precision highp float;uniform float uT,uQ,uPa,uPb,uIn,uA,uZ,uF,uC,uB,uDa,uDb,uOu,uAl,uTr;uniform float uL[${NC}],uH[${NC}],uG[${NC}];uniform mat3 uR;uniform vec3 uO,uM,cLo,cHi,cHot,cPu;uniform vec4 uSi;uniform vec2 uMd;
  float org(vec3 p){return .5*sin(p.x*2.3+uT*.5)+.5*sin(p.y*2.9-uT*.37+p.z*1.7)+.4*sin(p.z*3.1+uT*.43+p.x);}
  const vec3 LD=vec3(.42,.74,.53);
  /* sombre : la lumière dessine ; clair : c'est l'ombre qui dessine, comme au crayon */
  float shade(vec3 n,float sp){float d=dot(n,LD),k=mix(.1+1.5*pow(max(0.,d*.5+.5),2.6),1.5-1.32*pow(clamp(d*.5+.5,0.,1.),1.25),uIn);return mix(1.,k,sp);}
  float haze(float d){return clamp(1.25-(d-uB)*mix(.46,.4,uIn),.12,1.5);}
  /* une impulsion : régulière sur les trajets, irrégulière sur les fils numérotés de la sphère (elle accélère, ralentit, s'éteint, repart) */
  float puls(float u,float id){if(u<.002)return 0.;if(u>.9975)return 1.;if(id<.5)return exp(-fract(uT*.2-u)*16.);
    float T=uT*(.09+.022*id)+.11*sin(uT*(.37+.06*id)+id*1.7);return exp(-fract(T-u)*(11.+id))*smoothstep(-.5,.15,sin(uT*(.19+.031*id)+id*2.1));}
  /* le pointeur agit comme un petit aimant : les particules s'écartent et suivent les lignes d'un dipôle, orienté par le geste */
  vec3 aimant(vec3 w,out float m){vec2 q=w.xy-uM.xy;float d2=dot(q,q)+.02;m=exp(-d2*3.8)*uM.z;vec2 k=vec2(q.x*q.x-q.y*q.y,2.*q.x*q.y)/d2;
    w.xy+=(q/sqrt(d2)*.08+vec2(k.x*uMd.x+k.y*uMd.y,k.y*uMd.x-k.x*uMd.y)*.1)*m;w.z+=m*.2;return w;}
  /* le signal : un cercle parti du pointeur ; les nœuds qu'il touche s'allument à leur tour */
  float signe(vec3 w){float d=(length(w.xy-uSi.xy)-uSi.z)*8.5;return exp(-d*d)*uSi.w;}
  /* une couche de la sphère : sa propre rotation, puis l'ouverture. La face avant glisse vers le bord, comme un iris, et découvre ce qu'il y a dessous */
  vec3 couche(vec3 p,float c){if(c>7.5)return p;if(c>6.5){float a=.16*sin(uT*.4),k=cos(a),s=sin(a);return vec3(k*p.x+s*p.z,p.y,k*p.z-s*p.x);}
    p*=uG[int(c)];float a=uL[int(c)],s=sin(a),k=cos(a);vec3 w=uR*vec3(k*p.x+s*p.z,p.y,k*p.z-s*p.x);
    float o=c<2.5?clamp(uOu,0.,1.):(c<3.5||c>5.5)?clamp(uOu-1.,0.,1.):0.;if(o>.001){float r=length(w)+1e-5,t=acos(clamp(w.z/r,-1.,1.)),q=t/3.14159,b=mix(t,1.26+1.88*pow(q,.62),o);vec2 e=w.xy/(length(w.xy)+1e-5);r*=1.+.07*o;w=vec3(e*sin(b)*r,cos(b)*r);}
    return w;}
  float rang(float w){return floor(w*.001);}
  float proche(float d){return smoothstep(.10,.75,d);}\n`;
  const VP = HEAD + `attribute vec4 a,b,g,r;uniform float uPx;varying vec4 v;
  float pulse(float w){float u=fract(w);if(rang(w)>8.5)return u<uTr?.50*smoothstep(0.,.05,u)+exp(-(uTr-u)*26.)*step(uTr,.985):0.;return puls(u,mod(floor(w*.01),10.));}
  float lum(float w,float sp){return mod(floor(w),100.)*.1*mix(1.,uH[int(rang(w)*sp)],sp);}
  void main(){float e=clamp(uQ*1.7-r.x*.7,0.,1.);e=e*e*(3.-2.*e);float sp=mix(uPa,uPb,e),m;vec3 pa=vec3(a.xy,a.z*uDa),pb=vec3(b.xy,b.z*uDb);
    vec3 wa=uPa>.5?couche(pa,rang(a.w)):uR*pa,wb=uPb>.5?couche(pb,rang(b.w)):uR*pb,w=mix(wa,wb,e),n=normalize((uPa>.5?wa:wb)+1e-4);
    float cs=rang(uPa>.5?a.w:b.w),li=cs>6.5?0.:sp;w+=n*li*(org(g.xyz)*.075+.035*sin(uT*.8))*(cs<.5?1.:.35);
    float mid=4.*e*(1.-e)*(1.-uPa*uPb);w+=mid*.3*vec3(sin(r.y*40.+w.y*2.4),cos(r.z*37.+w.x*2.),sin(r.x*31.+w.x*3.));
    float lit=shade(n,li);w=w*uZ+uO;float s=signe(w)*sp;w=aimant(w,m);m*=mix(1.,.55,sp);
    float d=uC-w.z,l0=mix(lum(a.w,uPa),lum(b.w,uPb),e),pu=max(mix(pulse(a.w),pulse(b.w),e)*(1.-mid)*mix(1.,min(1.,uH[int(cs*sp)]*1.6),sp),s*smoothstep(.9,1.1,l0)),l=l0*lit*haze(d)+m*.35+s*.5*l0;
    gl_Position=d<.06?vec4(2.,2.,2.,1.):vec4(w.x*uF/uA,w.y*uF,0.,d);
    gl_PointSize=clamp((1.05+1.5*r.w*r.w+.9*min(l,1.6)+pu*4.4*(fract(b.w)>.9975||fract(a.w)>.9975?.25:1.))*uPx/max(d,.05)*${CAM},1.,mix(15.,22.,step(${CAM - .1},uC))*uPx);
    vec3 c=mix(mix(cLo,cHi,clamp(l*1.25,0.,1.)),cHot,clamp((l-1.05)*.8,0.,1.));
    v=vec4(mix(c,cPu,clamp(pu*1.6+m*.85,0.,1.)),clamp(l*.8+pu,0.,1.)*uAl*mix(1.,proche(d),step(uC,${CAM - .05})));}`;
  const FP = 'precision mediump float;varying vec4 v;void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c)*4.;if(d>1.)discard;float a=(1.-d);a*=a*v.a;gl_FragColor=vec4(v.rgb*a,a);}';
  /* les connexions : celles de la sphère se détachent une à une, en s'écartant un peu ; celles des autres formes s'effacent ensemble */
  const VL = HEAD + `attribute vec3 p,m;uniform float uS,uFd,uK,uFi;varying vec4 v;
  void main(){float c=floor(abs(m.z)*.1),h=fract(sin(dot(floor(p*3.),vec3(12.9,78.2,37.7)))*43758.5),off=1.-uFd,k=mix(uFd,1.-smoothstep(h*.72,h*.72+.28,off*1.15),uS),z;vec3 w=uS>.5?couche(p,c):uR*vec3(p.xy,p.z*uK),n=normalize(w+1e-4);float li=c>6.5?0.:uS;w+=n*li*((org(p)*.075+.035*sin(uT*.8))*(c<.5?1.:.35)+off*(.1+h*.5));
    float lit=shade(n,li);w=w*uZ+uO;float s=signe(w)*uS;w=aimant(w,z);z*=mix(1.,.55,uS);
    float d=uC-w.z,al=m.x*lit*haze(d)*mix(1.,uH[int(c*uS)],uS);if(m.z>.5)al=m.x*(pow(max(0.,sin(uT*.55+m.y*6.283)),5.)*.75*lit*uH[0]+z*.9+s*1.4);if(c>7.5)al=m.x*uFi;float tj=0.;if(c>8.5){tj=smoothstep(uTr+.002,uTr-.012,m.y);al=m.x*(.16+.84*tj)*haze(d);}
    float pu=(m.z<.5&&m.y>.001)?puls(fract(m.y),mod(-m.z,10.))*(c>7.5?uFi:mix(1.,min(1.,uH[int(c*uS)]*1.6),uS)):0.;if(c>8.5)pu=tj*(.7+exp(-(uTr-m.y)*26.));
    gl_Position=vec4(w.x*uF/uA,w.y*uF,0.,d);v=vec4(mix(cHi,cPu,clamp(pu*1.5+z*.85+s*.8,0.,1.)),clamp(al*.55+pu*.75,0.,1.)*k*uAl*mix(1.,proche(d),step(uC,${CAM - .05})));}`;
  const FL = 'precision mediump float;varying vec4 v;void main(){gl_FragColor=vec4(v.rgb*v.a,v.a);}';

  const MAKE = [sphere, page, network, screens, pipeline, tree, board, sac, coast, eclats], forms = [];
  let gl, cv, prog, rb, count = N, dpr = 1, col, dead = 0, two = false, host = null;
  const palette = () => { const l = root.dataset.theme === 'lunar'; col = l ? { lo: [.58, .58, .62], hi: [.2, .2, .23], hot: [.035, .035, .045], pu: [.082, .29, .93], inv: 1, add: false } : { lo: [.34, .34, .37], hi: [.86, .86, .89], hot: [1, 1, 1], pu: [.2, .5, 1], inv: 0, add: true }; };
  const mk = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u, a: k => gl.getAttribLocation(p, k) }; };
  const put = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  /* une forme n'est calculée que lorsqu'on en a besoin */
  const need = k => { if (!forms[k]) { seed = 7 + k * 13; lines = []; const p = MAKE[k](); if (!p) return false; forms[k] = { p, l: new Float32Array(lines) }; lines = null; } const f = forms[k]; if (gl && !f.bp) { f.bp = put(f.p); f.bl = put(f.l); } return true; };
  const drop = k => { const f = forms[k]; if (f && gl && f.bp) { gl.deleteBuffer(f.bp); gl.deleteBuffer(f.bl); } forms[k] = null; };
  const start = () => {
    if (cv) cv.remove(); cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); host.el.prepend(cv); gl = null; two = false;
    try { gl = cv.getContext('webgl', { alpha: true, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance' }); if (gl) { prog = { pt: mk(VP, FP), ln: mk(VL, FL) }; } } catch (e) { gl = null; }
    forms.forEach(f => { if (f) f.bp = f.bl = null; });
    if (!gl) { const c2 = document.createElement('canvas'); cv.replaceWith(c2); cv = c2; two = true; }
    else { cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; stop(); }); seed = 31; rb = put(Float32Array.from({ length: N * 4 }, rnd)); need(SPH); }
    root.classList.add('sig-on'); root.classList.toggle('sig-gl', !!gl); fit();
  };
  const free = () => { if (!gl) return; const x = gl.getExtension('WEBGL_lose_context'), old = gl; forms.forEach(f => { if (f && f.bp) { gl.deleteBuffer(f.bp); gl.deleteBuffer(f.bl); f.bp = f.bl = null; } }); gl.deleteBuffer(rb); gl.deleteProgram(prog.pt.p); gl.deleteProgram(prog.ln.p); gl = null; if (x && !old.isContextLost()) x.loseContext(); cv.remove(); cv = null; };
  const fit = () => { if (!cv) return; dpr = Math.min(devicePixelRatio || 1, A.quality === 'high' ? 2.5 : A.coarse ? 1.75 : 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };

  /* ---------- où se tient la forme : lacet, tangage, roulis, x, y, échelle ---------- */
  const flat = () => !tall && innerHeight <= 520 && innerWidth > innerHeight, dir = () => 1;
  const poseSphere = () => {
    const d = dir(), hw = HH * asp, k = Math.min(1, hw / 2.86);
    if (tall) { /* téléphone : la sphère occupe exactement la place libre entre le haut de l'écran et le premier texte */
      const n = nom, b = n ? n.getBoundingClientRect().top + scrollY - 14 : H * .5, a = Math.min(44, b * .1), R = Math.min((b - a) / 2, W * .47), Y = (H / 2 - (a + b) / 2) / (H / 2) * HH; return [0, .3, .3, 0, Y, R / (.329 * H)]; }
    return flat() ? [0, .3, .32, d * hw * .5, 0, 1.15] : [0, .3, .32, d * hw * .47, .02, 1.2 * k];
  };
  const poseMap = () => { const r = map.getBoundingClientRect(), q = host.el.getBoundingClientRect(); return [-.16, -.60, .03, (r.left + r.width / 2 - q.left - W / 2) / (H / 2) * HH, (H / 2 - (r.top + r.height / 2 - q.top)) / (H / 2) * HH, r.height / H * HH * 1.06]; };
  const poseXp = k => { const hw = HH * asp, z = w => Math.min(1, hw / w); return { [PAGE]: [-.42, .16, 0, 0, .02, Math.min(.98, hw / 1.95)], [NET]: [0, .12, 0, 0, .06, Math.min(.98, hw / 2.85)], [SCR]: [0, 0, 0, 0, 0, 1], [PIPE]: [-.12, .2, 0, 0, .1, Math.min(.98, hw / 2.75)], [TREE]: [.35, .14, 0, 0, .12, 1.02 * z(1.7)], [BOARD]: [-.5, -.95, .5, 0, .05, 1.16 * z(1.7)] }[k]; };
  const poseSac = z => [0, 0, 0, 0, 0, z];

  let home = [0, 0, 0, 0, 0, 1], s = 0, t = 0, spin = .6, mx = 0, my = 0, cx = -1e4, cy = -1e4, mf = 0, mw = 0, md = [1, 0], raf = 0, last = 0, seen = false, vel = 0, sy = scrollY, slow = 0, born = 0;
  const lg = { on: false, k: 0, hold: 0 }, oc = { on: false, k: 0, e: 0, dom: null }, tv = { v: 0, el: $('.tv') }, si = { x: 0, y: 0, r: 9, w: 0, t: 0 }, xp = { from: PAGE, to: PAGE, want: PAGE, k: 1, t: 0 }, end = { k: 0 };
  /* ce que chaque couche montre : au repos, on devine l'intérieur ; un domaine choisi éclaire la sienne et ouvre celles qui la cachent.
     Ordre : trame, fenêtres web, téléphones, services, données, modèles, liaisons, logo, filaments */
  const REPOS = [1, .95, .95, .62, .60, .40, .22, .75, 0], DOMS = { front: [.45, [.75, 2, .40, .34, .25, .15, .12, .5, 0]], mob: [.45, [.75, .40, 2.2, .34, .25, .15, .12, .5, 0]], back: [1, [.70, .40, .40, 1.9, .45, .20, .35, .5, 0], { 3: 1.16 }], ops: [1, [.70, .45, .45, .9, .7, .20, 2.2, .5, 0]], db: [2, [.62, .32, .32, .40, 2, .22, .22, .16, 0], { 3: 1.12, 4: 1.75 }], ia: [2, [.62, .32, .32, .40, .30, 2.2, .16, .16, 0], { 3: 1.12, 4: .8, 5: 1.45 }] };
  const eclat = Float32Array.from(REPOS), tours = new Float32Array(9), ampl = new Float32Array(9).fill(1);
  const ouverte = h => { const z = h.slice(); if (tall) { z[5] *= .94; } else if (flat()) z[5] *= .9; else { z[4] += .30; z[5] *= .80; } return z; };
  const cibles = () => { const d = oc.on && DOMS[oc.dom]; return d ? d[1] : REPOS; };
  /* la traversée : de 0 (la sphère, à sa place) à 1 (la caméra est au centre). Seul le défilement la fait avancer */
  const avance = () => { const e = tv.el; if (!e || !e.offsetHeight || !live()) return 0; const h = e.offsetHeight; return clamp((scrollY - H * .04) / (h + H * .16)); };
  const measure = () => {
    if (!host) return; const w = host.el.clientWidth, h = host.el.clientHeight; if (!w || !h) return; const moved = w !== W || Math.abs(h - H) > 1; W = w; H = h; asp = W / H; tall = host.id === 'ouv' && asp < .82; if (moved) fit();
    if (host.id === 'ouv') { home = poseSphere(); if (btn) { const z = oc.on ? ouverte(home) : home, R = z[5] / HH * H / 2 * 1.03, r = [W / 2 + z[3] / HH * H / 2, H / 2 - z[4] / HH * H / 2]; dispatchEvent(new CustomEvent('sphere:place', { detail: { x: r[0], y: r[1], R, W, H, tall } })); btn.style.cssText = `left:${(r[0] - R).toFixed(1)}px;top:${(r[1] - R).toFixed(1)}px;width:${(R * 2).toFixed(1)}px;height:${(R * 2).toFixed(1)}px`; } }
    if (host.id === 'xp' && moved) drop(SCR);
  };
  /* à propos : la sphère se défait quand la carte entre à l'écran */
  const target = () => { if (!map || !map.offsetHeight) return 0; const r = map.getBoundingClientRect(); return smooth(clamp(((innerHeight - r.top) / Math.min(r.height, innerHeight) - .22) / .62)); };
  /* ce qu'on dessine maintenant : formes a et b, avancement q, pose */
  const view = () => {
    let a = SPH, b = SPH, q = 0, P, C = CAM, B = CAM, ou = 0, fi = 0, al = 1; const sway = Math.sin(t * .22);
    if (host.id === 'ouv') {
      const hm = home.slice(), v = tv.v, f0 = film; if (tall) hm[4] += scrollY / (H / 2) * HH; let sp = ((spin % TAU) + TAU) % TAU; if (sp > Math.PI) sp -= TAU; hm[0] += sp;
      if (f0) { /* l'introduction tient la caméra : des éclats au logo, puis du logo à la sphère */
        const c = [f0.lacet || 0, f0.tangage || 0, 0, 0, 0, f0.z]; al = f0.al; if (f0.acte === 1 && need(ECL) && need(SAC)) return { a: ECL, b: SAC, q: f0.q, P: c, C, B, ou, fi, al };
        if (need(SAC)) { q = f0.q; const f = smooth(clamp(1 - q)); P = c.map((x, i) => mix(x, hm[i], f)); return { a: SPH, b: SAC, q, P, C, B, ou, fi, al }; } }
      const o = ouverte(hm), k = smooth(oc.k); ou = oc.e * (1 - clamp(lg.k * 2));
      if (lg.k > 0 && need(SAC)) { b = SAC; q = lg.k; const f = smooth(q), z = home.slice(); if (tall) z[4] = hm[4]; z[0] = sway * .16; z[1] = 0; z[2] = 0; z[5] *= tall ? .96 : 1.02; P = hm.map((x, i) => mix(mix(x, o[i], k), mix(z[i], ouverte(z)[i], k), f)); }
      else {
        P = hm.map((x, i) => mix(x, o[i], k));
        if (v > .001) { /* la sphère vient se placer devant nous, puis la caméra y entre */
          const c = smooth(clamp(v / .42)), z = clamp((v - .10) / .90), e = z * z * (3 - 2 * z); P[3] *= 1 - c; P[4] = mix(P[4], 0, c); P[2] = mix(P[2], 0, c); P[1] = mix(P[1], .10, c); P[5] = mix(P[5], 1.32, c);
          C = mix(CAM, .06, e); B = mix(CAM, 1.9, e); ou = Math.max(ou, 2 * smooth(clamp((v - .30) / .52))); fi = smooth(clamp((v - .34) / .34)); }
        q = s; if (q > .001 && need(MAP)) { b = MAP; const m = poseMap(), f = smooth(clamp(q * 1.15)); P = P.map((x, i) => mix(x, m[i], f)); C = mix(C, CAM, f); B = mix(B, CAM, f); fi *= 1 - clamp(q * 1.5); } else q = 0; }
      const w = (b === MAP ? 1 - q : 1) * (1 - .6 * clamp(v * 2)); P[0] += px() * .22 * w; P[1] -= py() * .16 * w;
    } else if (host.id === 'xp') {
      a = xp.from; b = xp.to; q = xp.k; need(a); need(b); const f = smooth(q); P = poseXp(a).map((v, i) => mix(v, poseXp(b)[i], f));
      const free3 = (a === SCR ? 1 - f : 1) * (b === SCR ? 1 - (1 - f) * 0 - f : 1), calm = b === PAGE || b === PIPE || b === NET ? .5 : 1; P[0] += sway * .24 * free3 * calm + px() * .2 * free3; P[1] -= py() * .14 * free3;
    } else { b = need(SAC) ? SAC : SPH; q = end.k; const f = smooth(q), z = Math.min(1, HH * asp / 1.15) * 1.32, sp = (1 - f) * 2.2; P = poseSac(z); P[0] = sp + sway * .3 + px() * .3; P[1] = (1 - f) * .3 - py() * .2; }
    return { a, b, q, P, C, B, ou, fi, al };
  };
  let film = null;   /* réglé par intro.js, image par image ; null le reste du temps */
  const px = () => mw > .01 || mf > .01 ? clamp(cx / innerWidth * 2 - 1, -1, 1) : 0, py = () => mw > .01 || mf > .01 ? clamp(1 - cy / innerHeight * 2, -1, 1) : 0;
  const mat = ([y, x, z]) => { const cy = Math.cos(y), sy1 = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(z), sz = Math.sin(z); /* Rz·Rx·Ry, rangée par colonnes */ const m = [[cy, 0, sy1], [sx * sy1, cx, -sx * cy], [-cx * sy1, sx, cx * cy]], r = [m[0].map((v, i) => cz * v - sz * m[1][i]), m[0].map((v, i) => sz * v + cz * m[1][i]), m[2]]; return [r[0][0], r[1][0], r[2][0], r[0][1], r[1][1], r[2][1], r[0][2], r[1][2], r[2][2]]; };
  /* l'interface se construit : structure, style et données arrivent séparés, s'assemblent, puis se rouvrent */
  const depth = k => { if (k !== PAGE || !live()) return 1; const u = (xp.t % 9) / 9; return mix(1, .06, u < .14 ? 0 : u < .4 ? smooth((u - .14) / .26) : u < .82 ? 1 : 1 - smooth((u - .82) / .18)); };
  const draw = () => {
    if (!cv || !host) return; const v = view(), { a, b, q, P } = v, M = mat(P), da = depth(a), db = depth(b);
    if (two) draw2(v, M); else if (gl) {
      if (!need(a) || !need(b)) return;
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, col.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      const set = g => { const u = g.u; gl.useProgram(g.p); gl.uniform1f(u.uT, t); gl.uniform1f(u.uA, asp); gl.uniform1f(u.uZ, P[5]); gl.uniform1f(u.uF, F); gl.uniform1f(u.uC, v.C); gl.uniform1f(u.uB, v.B); gl.uniform1f(u.uOu, v.ou); gl.uniform1f(u.uTr, A.trajet ? A.trajet() : 1); gl.uniform1f(u.uAl, v.al); gl.uniform1fv(u['uL[0]'], tours); gl.uniform1fv(u['uH[0]'], eclat); gl.uniform1fv(u['uG[0]'], ampl); gl.uniform4f(u.uSi, si.x, si.y, si.r, si.w); gl.uniform1f(u.uIn, col.inv); gl.uniformMatrix3fv(u.uR, false, M); gl.uniform3f(u.uO, P[3], P[4], 0); gl.uniform3f(u.uM, mx, my, mf); gl.uniform2f(u.uMd, md[0], md[1]); if (u.cLo) gl.uniform3fv(u.cLo, col.lo); gl.uniform3fv(u.cHi, col.hi); if (u.cHot) gl.uniform3fv(u.cHot, col.hot); gl.uniform3fv(u.cPu, col.pu); return u; };
      let u = set(prog.ln); const lp = prog.ln.a('p'), lm = prog.ln.a('m'); gl.enableVertexAttribArray(lp); gl.enableVertexAttribArray(lm);
      const wires = (k, on, z) => { if (on <= .003 && !(k === SPH && v.fi > .01) || !forms[k].l.length) return; gl.uniform1f(u.uS, +(k === SPH)); gl.uniform1f(u.uFd, on); gl.uniform1f(u.uFi, v.fi); gl.uniform1f(u.uK, z); gl.bindBuffer(gl.ARRAY_BUFFER, forms[k].bl); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(lm, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.LINES, 0, forms[k].l.length / 6); };
      if (a === b) wires(a, 1, da); else { wires(a, a === SPH ? 1 - q : clamp(1 - q * 2.6), da); wires(b, b === SPH ? q : clamp(1 - (1 - q) * 2.6), db); }
      gl.disableVertexAttribArray(lp); gl.disableVertexAttribArray(lm);
      u = set(prog.pt); gl.uniform1f(u.uQ, a === b ? 1 : q); gl.uniform1f(u.uPa, +(a === SPH)); gl.uniform1f(u.uPb, +(b === SPH)); gl.uniform1f(u.uDa, da); gl.uniform1f(u.uDb, db);
      gl.uniform1f(u.uPx, dpr * (host.id === 'pied' ? .62 : tall || W < 600 ? .82 : clamp(H / 900, .8, 1.35)));
      const at = { a: forms[a].bp, b: forms[b].bp, g: forms[SPH].bp, r: rb }; Object.entries(at).forEach(([k, bf]) => { const l = prog.pt.a(k); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0); }); gl.drawArrays(gl.POINTS, 0, host.id === 'pied' ? Math.min(count, 5200) : count); Object.keys(at).forEach(k => gl.disableVertexAttribArray(prog.pt.a(k)));
    }
    if (host.id === 'ouv' && map) { map.style.setProperty('--mq', b === MAP ? clamp((q - .55) / .4).toFixed(3) : 0); if (b === MAP && !two) villes(); }
    if (host.id === 'ouv') host.el.style.setProperty('--o', (1 - (b === MAP ? 1.3 * q * (1 - q) : 0) - (tall ? .55 * smooth(clamp(tv.v / .16)) * (1 - smooth(clamp((tv.v - .42) / .22))) : 0) - (tall ? .78 : .70) * smooth(clamp((tv.v - (tall ? .78 : .92)) / (tall ? .22 : .08))) * (1 - smooth(clamp(q * 2)))).toFixed(2));
    if (host.id === 'xp') {
      const f = smooth(q), dv = (a === SCR ? 1 - f : 0) + (b === SCR ? f : 0); devs.style.setProperty('--v', clamp(a === b ? +(a === SCR) : dv).toFixed(3)); devs.classList.toggle('on', dv > .4 || a === b && a === SCR);
      const nodes = NODE[b] || [], on = a === b ? 1 : clamp((q - .7) / .3); host.el.style.setProperty('--n', on.toFixed(2));
      labels.forEach((e, i) => { const n = nodes[i]; e.hidden = !n; if (!n) return; if (e.dataset.k !== n[1] + A.lang) { e.dataset.k = n[1] + A.lang; e.textContent = /^xl\./.test(n[1]) ? tr(n[1]) : n[1]; e.style.width = ''; }
        const [X, Y, Z] = [n[0][0], n[0][1], n[0][2] * db], w = [0, 1, 2].map(k => M[k] * X + M[k + 3] * Y + M[k + 6] * Z), d = CAM - w[2] * P[5], lw = (e.offsetWidth || 60) / 2 + 2, x = ((w[0] * P[5] + P[3]) * F / d / asp + 1) / 2 * W, y = (1 - (w[1] * P[5] + P[4]) * F / d) / 2 * H; e.style.transform = `translate(${clamp(x, lw, W - lw).toFixed(1)}px,${clamp(y, 10, H - 10).toFixed(1)}px)`; });
    }
  };
  /* les deux villes sont de vrais boutons de la page : on les pose sur la carte inclinée */
  const villes = () => { if (!vP) vP = $$('.ct-p', map).map(e => [e, ...['--x', '--y'].map(k => parseFloat(e.style.getPropertyValue(k)) / 100)]); const P = poseMap(), M = mat(P), r = map.getBoundingClientRect(), o = host.el.getBoundingClientRect(); vP.forEach(([e, x, y]) => { const p = QC(x * vb[0], y * vb[1]), w = [0, 1, 2].map(j => M[j] * p[0] + M[j + 3] * p[1] + M[j + 6] * p[2]), d = CAM - w[2] * P[5]; e.style.translate = `${(((w[0] * P[5] + P[3]) * F / d / asp + 1) / 2 * W + o.left - r.left - x * r.width).toFixed(1)}px ${((1 - (w[1] * P[5] + P[4]) * F / d) / 2 * H + o.top - r.top - y * r.height).toFixed(1)}px`; }); };
  let vP = null;
  /* secours sans WebGL : la forme de l'endroit, dessinée une fois */
  const draw2 = ({ a, b, q, P }, M) => { const k = q > .5 ? b : a; if (!need(k)) return; const c = cv.getContext('2d'), sh = forms[k].p, css = v => `rgb(${v.map(x => Math.round(x * 255)).join(' ')}`; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); for (let i = 0; i < Math.min(N, 5200); i++) { const p = sh.subarray(i * 4, i * 4 + 4), w = [0, 1, 2].map(j => M[j] * p[0] + M[j + 3] * p[1] + M[j + 6] * p[2]), d = CAM - w[2] * P[5], l = clamp(Math.floor(p[3]) % 100 / 10 * (k ? 1 : .4 + .6 * clamp(w[1] * .6 + w[2] * .5 + .3))); c.fillStyle = `${css(l > .5 ? col.hi : col.lo)}/${(.25 + l * .7).toFixed(2)})`; const z = 1 + l; c.fillRect(((w[0] * P[5] + P[3]) * F / d / asp + 1) / 2 * W, (1 - (w[1] * P[5] + P[4]) * F / d) / 2 * H, z, z); } };

  /* ---------- boucle ---------- */
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const frame = n => {
    raf = 0; if (!seen || document.hidden || !cv || !host) return; const ms = n - last; last = n; const dt = Math.min(.05, ms / 1000);
    if (!live() || two) { const vers = target(); s = Math.round(vers); tv.v = 0; oc.k = +oc.on; oc.e = oc.on && DOMS[oc.dom] ? DOMS[oc.dom][0] : 0; cibles().forEach((x, i) => { eclat[i] = x; ampl[i] = (oc.on && (DOMS[oc.dom][2] || {})[i]) || 1; }); if (vers > .04) lg.k = 0; t = 6; mf = 0; xp.from = xp.to = xp.want; xp.k = 1; end.k = 1; draw(); return; }
    raf = requestAnimationFrame(frame); t += dt; born += dt; vel *= .93; spin += dt * (.13 + vel * 1.6);
    if (host.id === 'ouv') { const to = target(), va = avance(); s += (to - s) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - s) < .0005) s = to; tv.v += (va - tv.v) * (1 - Math.exp(-dt * 13)); if (Math.abs(va - tv.v) < .0004) tv.v = va; if (to > .04 || va > .10) lg.on = false;
      /* chaque couche tourne à son allure ; l'ouverture et la lumière des couches glissent vers le domaine choisi */
      const li = 1 - .55 * oc.k; tours[3] -= dt * .21 * li; tours[6] = tours[3]; tours[4] += dt * .10 * li; tours[5] = tours[4]; if (oc.on && va > .10) fermer();
      const k3 = 1 - Math.exp(-dt * 3.2), e = oc.on && DOMS[oc.dom] ? DOMS[oc.dom][0] : 0, h = cibles(); oc.k = clamp(oc.k + (oc.on ? dt : -dt) / .85); oc.e += (e - oc.e) * k3; const vv = clamp(tv.v * 2.2); for (let i = 0; i < 9; i++) eclat[i] += (mix(h[i], [.9, 1, 1, 1.5, 1.6, 1.2, 1.1, 1.7, 1][i], vv) - eclat[i]) * (vv > .01 ? 1 : k3), ampl[i] += (((oc.on && (DOMS[oc.dom][2] || {})[i]) || 1) - ampl[i]) * k3; const loin = va > .05; if (loin !== tv.loin) { tv.loin = loin; box.classList.toggle('part', loin); }
      /* le signal : au survol, une onde part du pointeur et passe de nœud en nœud */
      si.t += dt; if (si.w > 0) { si.r += dt * .95; si.w = Math.max(0, si.w - dt * .72); } if (mw > .5 && si.t > 1.5 && si.w <= .05 && !film && Math.hypot(mx - home[3], my - home[4]) < home[5] * .98) { si.x = mx; si.y = my; si.r = 0; si.w = 1; si.t = 0; }
      if (lg.on) { lg.k = Math.min(1, lg.k + dt / 1.9); if (lg.k >= 1 && (lg.hold += dt) > 2.6) lg.on = false; } else if (lg.k > 0) lg.k = Math.max(0, lg.k - dt / (to > .04 ? .5 : 1.9)); }
    else if (host.id === 'xp') { xp.t += dt; if (xp.k < 1) xp.k = Math.min(1, xp.k + dt / (xp.want !== xp.to ? .4 : 1.15)); else if (xp.want !== xp.to) { xp.from = xp.to; xp.to = xp.want; xp.k = 0; xp.t = 0; } else xp.from = xp.to; }
    else end.k = Math.min(1, end.k + dt / 2.8);
    const r = host.el.getBoundingClientRect(), hw = HH * asp, tx = ((cx - r.left) / r.width * 2 - 1) * hw, ty = (1 - (cy - r.top) / r.height * 2) * HH; if (mf < .02) { mx = tx; my = ty; } const ox = mx, oy = my; mx += (tx - mx) * .14; my += (ty - my) * .14;
    const dx = mx - ox, dy = my - oy, dl = Math.hypot(dx, dy); if (dl > .004) { md[0] += (dx / dl - md[0]) * .08; md[1] += (dy / dl - md[1]) * .08; } mf += (mw - mf) * .07; draw();
    /* trop lent plusieurs images de suite : moins de particules, puis une définition plus basse */
    slow = ms > 24 && ms < 200 ? slow + 1 : Math.max(0, slow - .5); if (slow > 40) { slow = 0; if (count > 2600) count = Math.round(count * .72); else if (dpr > 1) { dpr = Math.max(1, dpr - .5); cv.width = W * dpr; cv.height = H * dpr; } }
  };
  const kick = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const refresh = () => { measure(); palette(); kick(); };
  const fermer = () => { if (!oc.on) return; oc.on = false; oc.dom = null; measure(); dispatchEvent(new Event('sphere:fermee')); kick(); };
  const wake = h => { clearTimeout(dead); const first = !cv; if (h !== host) { host = h; W = H = 0; if (cv) h.el.prepend(cv); if (h.id === 'pied') end.k = 0; if (h.id === 'ouv') { s = target(); tv.v = avance(); lg.k = 0; lg.on = false; } } if (first) { palette(); measure(); start(); } measure(); draw(); kick(); };

  /* le logo : les fils se détachent, les particules écrivent SAC, puis tout se reforme (bouton au centre de la sphère, commande « sac », clavier) */
  const signer = () => {
    if (!cv || !host || host.id !== 'ouv' || film || !need(SAC)) return false; if (live() && !two) { lg.on = !lg.on; lg.hold = 0; kick(); return true; }
    lg.k = 1; draw(); clearTimeout(lg.fin); lg.fin = setTimeout(() => { lg.k = 0; if (host && host.id === 'ouv') draw(); }, 2600); return true;
  };
  const ouvrir = d => { if (!DOMS[d]) return; const neuf = !oc.on; oc.on = true; oc.dom = d; lg.on = false; if (neuf) measure(); if (window.FOND && live()) { const z = ouverte(home), q = host && host.el.getBoundingClientRect(); if (q && neuf) FOND.onde(q.left + W / 2 + z[3] / HH * H / 2, q.top + H / 2 - z[4] / HH * H / 2, .30, 1700); } if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const hosts = [{ id: 'ouv', box, el: $('.vs') }, { id: 'xp', box: $('.sav-s'), el: $('.sav-s') }, { id: 'pied', box: $('.sig-p'), el: $('.sig-p') }].filter(h => h.el);
  const boot = () => {
    const io = new IntersectionObserver(es => { es.forEach(e => { const h = hosts.find(x => x.box === e.target); h.on = e.isIntersecting; }); const h = hosts.find(x => x === host && x.on) || hosts.find(x => x.on); seen = !!h; if (h) wake(h); else { stop(); clearTimeout(dead); dead = setTimeout(() => { if (!seen) { free(); host = null; } }, 12000); } }, { rootMargin: '10% 0px' });
    let q = 0; const ro = new ResizeObserver(() => { clearTimeout(q); q = setTimeout(refresh, 90); }); hosts.forEach(h => { io.observe(h.box); ro.observe(h.el); }); if (map) ro.observe(map);
    new MutationObserver(() => { palette(); setTimeout(refresh, 80); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'dir', 'lang'] });
    new MutationObserver(kick).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', kick);
    addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; vel = clamp(vel + d / 1400, -1.2, 1.2); if (!raf) kick(); }, { passive: true });
    addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; cx = e.clientX; cy = e.clientY; mw = 1; }, { passive: true });
    document.addEventListener('pointerleave', () => { mw = 0; });
    ['touchstart', 'touchmove'].forEach(n => addEventListener(n, e => { const p = e.touches[0]; cx = p.clientX; cy = p.clientY; mw = .8; }, { passive: true }));
    ['touchend', 'touchcancel'].forEach(n => addEventListener(n, () => { mw = 0; }, { passive: true }));
    document.fonts?.ready.then(() => { drop(BOARD); if (cv) refresh(); }); kick();
  };
  /* le texte s'affiche d'abord ; la sculpture arrive juste après */
  let on = false; const begin = () => { if (on) return; on = true; lire().then(boot); };
  if (root.classList.contains('fs')) begin(); else if (window.requestIdleCallback) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 120);
  window.SIGNAL = { signer, ouvrir, fermer, get ouvert() { return oc.on ? oc.dom : null; }, get v() { return tv.v; }, film(f) { film = f; if (!f) lg.k = 0; kick(); }, pret() { return !!(gl && host && host.id === 'ouv' && forms[SPH] && need(SAC) && need(ECL)); }, get lieuH() { return H; }, show(i) { xp.want = ORDER[i]; if (host && host.id === 'xp') { if (!live() || two) { xp.from = xp.to = xp.want; draw(); } else kick(); } else { xp.from = xp.to = xp.want; xp.k = 1; xp.t = 0; } }, get s() { return s; }, get logo() { return lg.k; }, get forme() { return xp.to; }, get lieu() { return host && host.id; }, get n() { return count; }, get on() { return !!cv; }, get gl() { return !!gl; } };
})();
