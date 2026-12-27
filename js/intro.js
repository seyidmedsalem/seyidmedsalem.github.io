/* « Le premier signal » : l'ouverture de l'accueil, trois secondes au plus.
     1. un point bleu bat, une onde de verre traverse l'écran ;
     2. des éclats se rassemblent ; le logo SAC pousse le long de ses propres traits, en verre (logo3d.js) ;
     3. il bat une fois, se défait en particules, et ces particules deviennent la sphère de l'accueil (signal.js). La même matière, sans coupure.
   Aucun chargement n'est simulé et rien n'est bloqué : le premier geste (molette, doigt, clic, touche) mène tout de suite à la page.
   Première visite de la session : version entière. Ensuite : une seconde. Animations réduites, ou WebGL absent : la page, directement. */
(() => {
  const root = document.documentElement, A = window.APP, vs = document.querySelector('.vs'); if (!root.classList.contains('fs')) return;
  const long = root.classList.contains('fs-l'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (t, a, b) => clamp((t - a) / (b - a)), doux = x => x * x * (3 - 2 * x), sortie = x => 1 - Math.pow(1 - x, 3);
  try { sessionStorage.setItem('signal', '1'); } catch (e) {}
  let fini = false, T0 = 0, raf = 0, film = null, M = null, cv = null, ax = null, H = 0, lent = 0, last = 0, vite = false; const nes = performance.now();
  const texte = () => root.classList.add('fs-t');
  const fin = saut => {
    if (fini) return; fini = true; cancelAnimationFrame(raf); gestes.forEach(k => removeEventListener(k, passer, opt)); texte(); if (saut) { root.classList.add('fs-saut'); setTimeout(() => root.classList.remove('fs-saut'), 700); }
    if (window.SIGNAL) SIGNAL.film(null); if (window.FOND) FOND.aube(1); if (M) M.fin(); if (cv) cv.remove(); M = cv = null;
    setTimeout(() => { root.classList.add('fs-ok'); root.classList.remove('fs', 'fs-l', 'fs-c', 'fs-t', 'fs-j'); }, 1500);   /* le nom a fini de s'écrire */
    window.INTRO.etat = 'fin';
  };
  const opt = { passive: true, capture: true }, gestes = ['wheel', 'touchmove', 'keydown', 'pointerdown', 'scroll'], passer = e => { if (e.type === 'scroll' && scrollY < 8) return; fin(true); };
  gestes.forEach(k => addEventListener(k, passer, opt));
  window.INTRO = { etat: long ? 'entière' : 'courte', fin };
  if (!A || !A.motion() || !vs || scrollY > 8) { fin(true); return; }
  if (window.FOND) FOND.aube(long ? 0 : .55);

  const verre = async () => {
    cv = document.createElement('canvas'); cv.className = 'fs-v'; cv.setAttribute('aria-hidden', 'true'); H = vs.clientHeight; const u = H / 2 * LOGO3D.F / LOGO3D.CAM, w = Math.min(vs.clientWidth, Math.ceil(2.5 * ech() * u)), h = Math.min(H, Math.ceil(1.75 * ech() * u)), d = Math.min(devicePixelRatio || 1, A.coarse ? 1.5 : 1.75) * (A.quality === 'eco' ? .75 : 1);
    cv.style.cssText = `width:${w}px;height:${h}px`; cv.width = Math.round(w * d); cv.height = Math.round(h * d); vs.append(cv); M = await LOGO3D.creer(cv, { w: () => w }); if (fini && M) { M.fin(); M = null; }
  };
  const ech = () => Math.min(1.22, 1.79 * vs.clientWidth / vs.clientHeight * .90);

  /* la partition, en millisecondes. Une horloge, une fonction du temps : on peut la relire à n'importe quel instant */
  const jouer = t => {
    const clair = root.dataset.theme === 'lunar', z0 = ech(), tr = doux(part(t, 0, 2000)), cam = { lacet: -.62 + .74 * sortie(part(t, 150, 2050)), tangage: .17 * (1 - tr) + .015, z: z0 * (.93 + .07 * tr) };
    if (t < 1690) { film.acte = 1; film.q = Math.pow(part(t, 60, 1180), .8); film.al = t < 1300 ? 1 - .94 * doux(part(t, 760, 1240)) : .06; } else { film.acte = 2; film.q = 1 - part(t, 1740, 2700); film.al = 1; }
    if (t >= 1460 && t < 1690) film.al = Math.max(film.al, doux(part(t, 1460, 1680)));
    Object.assign(film, cam); if (window.SIGNAL) SIGNAL.film(film);
    if (M && cv) { if (t < 2060) { const e = { ...cam, clair, t: 2 + t / 1000, l: doux(part(t, 300, 1080)), o: sortie(part(t, 520, 1220)), d: sortie(part(t, 1040, 1300)), pu: part(t, 1180, 1620) * 1.25 - .1, pi: part(t, 1160, 1240) * (1 - part(t, 1560, 1640)), pt: Math.exp(-Math.pow((t - 1560) / 90, 2)) * .55, k: part(t, 1580, 2020), al: part(t, 240, 420) }; M.dessiner(e, H); } else { M.fin(); cv.remove(); M = cv = null; } }
    if (window.FOND) FOND.aube(doux(part(t, 1450, 2650)));
  };
  const image = n => {
    if (fini) return; raf = requestAnimationFrame(image); const dt = n - last; last = n; let t = n - T0;
    if (long) {
      /* appareil trop lent pour le verre : on passe tout de suite à la suite, sans saccade */
      if (t < 1500 && dt > 42) { if (++lent > 7) { T0 -= 1600 - t; t = 1600; if (M) { M.fin(); cv.remove(); M = cv = null; } lent = -99; } }
      jouer(t); if (t > (innerWidth < 861 ? 1640 : 1840) && !root.classList.contains('fs-t')) texte(); if (t > 1600 && !vite) { vite = true; onde(.42, 1900); } if (t > 2710) fin();
    } else { film.acte = 2; film.q = 1 - part(t, 0, 900); film.al = part(t, 0, 160); if (window.SIGNAL) SIGNAL.film(film); if (window.FOND) FOND.aube(.55 + .45 * doux(part(t, 0, 800))); if (t > 910) fin(); }
  };
  const centre = () => { const r = vs.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, onde = (f, d) => { if (window.FOND) FOND.onde(...centre(), f, d); };
  const lancer = () => { if (fini) return; const s = getComputedStyle(root); film = long ? { acte: 1, q: 0, al: 1, z: ech(), lacet: -.62, tangage: .17 } : { acte: 2, q: 1, al: 0, z: ech() * .9 }; root.classList.add('fs-j'); if (long) onde(1, 2100); else texte(); last = T0 = performance.now(); raf = requestAnimationFrame(image); };
  /* on part dès que la sphère et le verre sont prêts ; si l'appareil traîne, on n'attend pas : la page d'abord */
  let pret = !long; if (long) { if (window.LOGO3D) verre().catch(() => {}).then(() => { pret = true; }); else pret = true; }
  const guet = () => { if (fini) return; const n = performance.now(); if (pret && window.SIGNAL && SIGNAL.pret() && (!long || n - nes > 120)) { lancer(); return; } if (n > (long ? 2600 : 1500) || n - nes > (long ? 1500 : 700)) { fin(true); return; } setTimeout(guet, 30); };
  guet();
})();
