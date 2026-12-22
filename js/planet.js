/* Planète de l'accueil : une sphère, un anneau, une lumière. Rotation très lente, arrêtée hors de l'écran.
   Three.js n'est chargé qu'ici, après l'affichage de la page, sur ordinateur (qualité Standard ou Haute).
   En qualité Économique, sans WebGL ou avec les animations réduites, le dessin SVG déjà présent reste affiché. */
(() => {
  const A = window.APP, wrap = A.$('#pw'), svg = A.$('#planet');
  if (!wrap) return;
  let on = null;
  /* ---------- gestes (mode exploration) ----------
     Glisser : la planète tourne puis ralentit. Deux appuis rapides : hyperespace. Appui long : SEYID dans les étoiles.
     Le défilement vertical et le zoom restent au navigateur (touch-action: pan-y pinch-zoom) : s'il prend la main,
     il envoie « pointercancel » et le geste est abandonné. */
  const TAP = 10, HOLD = 600, DOUBLE = 350;
  const P = { rot: 0, vel: 0, pitch: 0, drag: false };   /* angle, vitesse (rad/s), inclinaison ; partagés par la 3D et le dessin SVG */
  let id = null, x0 = 0, y0 = 0, px = 0, pt = 0, t0 = 0, held = false, holdT = 0, last1 = null;
  const inDisc = e => { const r = wrap.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * .34; };
  const end = () => { clearTimeout(holdT); id = null; P.drag = false; P.pitch = 0; wrap.classList.remove('held'); };
  wrap.addEventListener('pointerdown', e => {
    if (!e.isPrimary) { end(); last1 = null; return; }   /* deuxième doigt : c'est un zoom */
    if (!A.isXp() || e.button || !inDisc(e)) return;
    id = e.pointerId; x0 = px = e.clientX; y0 = e.clientY; t0 = pt = performance.now(); held = false; P.vel = 0;
    holdT = setTimeout(() => { held = true; last1 = null; P.drag = false; A.constellation(); }, HOLD);
  });
  addEventListener('pointerdown', e => { if (!e.isPrimary && id !== null) { end(); last1 = null; } }, { passive: true });
  addEventListener('pointermove', e => {
    if (e.pointerId !== id || held) return;
    if (!P.drag) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < TAP) return; clearTimeout(holdT); last1 = null; if (!A.motion()) return; P.drag = true; px = e.clientX; wrap.classList.add('held'); }
    const n = performance.now(), d = (e.clientX - px) / (wrap.clientWidth * .27), dt = Math.max(8, n - pt) / 1000;
    P.rot += d; P.vel = P.vel * .6 + (d / dt) * .4; px = e.clientX; pt = n;
    if (e.pointerType === 'mouse') P.pitch = Math.max(-.7, Math.min(.7, (e.clientY - y0) * .006));
  }, { passive: true });
  addEventListener('pointerup', e => {
    if (e.pointerId !== id) return;
    const n = performance.now(), tap = !P.drag && !held && n - t0 < 300;
    /* inertie : seulement si le doigt était encore en mouvement */
    P.vel = P.drag && n - pt < 90 ? Math.max(-7, Math.min(7, P.vel)) : 0; end();
    if (!tap) { last1 = null; return; }
    if (last1 && n - last1.n < DOUBLE && Math.hypot(e.clientX - last1.x, e.clientY - last1.y) < 40) { last1 = null; A.warp(); } else last1 = { n, x: e.clientX, y: e.clientY };
  });
  addEventListener('pointercancel', e => { if (e.pointerId === id) { P.vel = 0; end(); last1 = null; } }); addEventListener('blur', end);
  wrap.addEventListener('pointermove', e => wrap.classList.toggle('grab', inDisc(e)), { passive: true });
  wrap.addEventListener('contextmenu', e => { if (id !== null || held) e.preventDefault(); });
  /* une image : rotation lente, plus l'élan qui s'éteint */
  const step = dt => { if (!P.drag) { P.rot += (P.vel + (document.body.classList.contains('xp') || on ? .06 : 0)) * dt; P.vel *= Math.exp(-dt * 2); if (Math.abs(P.vel) < .01) P.vel = 0; } };

  /* ---------- dessin SVG (téléphone, sans WebGL) : des taches glissent sur la sphère, sans rien télécharger ---------- */
  const NS = 'http://www.w3.org/2000/svg', band = svg.querySelector('g[clip-path]'), g2 = document.createElementNS(NS, 'g');
  g2.setAttribute('clip-path', 'url(#pc)'); g2.setAttribute('fill', 'var(--p4)');
  const SPOTS = [[0, .32, 30, 9], [.9, -.38, 22, 7], [1.7, .02, 34, 10], [2.6, -.62, 18, 6], [3.3, .5, 26, 8], [4.1, -.12, 20, 7], [4.9, .22, 24, 8], [5.6, -.45, 30, 8]].map(([lon, lat, w, h]) => {
    const e = document.createElementNS(NS, 'ellipse'); e.setAttribute('cy', 280 + 150 * Math.sin(lat)); e.setAttribute('ry', h); g2.append(e); return { e, lon, k: 150 * Math.cos(lat), w }; });
  band.after(g2);
  const paintSvg = () => SPOTS.forEach(s => { const a = s.lon + P.rot, z = Math.cos(a); s.e.setAttribute('opacity', z > 0 ? (.34 * Math.min(1, z * 2.5)).toFixed(3) : 0); if (z > 0) { s.e.setAttribute('cx', (280 + s.k * Math.sin(a)).toFixed(1)); s.e.setAttribute('rx', Math.max(1, s.w * z).toFixed(1)); } });
  paintSvg();
  let sv = true, sr = 0, sl = 0;
  const svgGo = () => sv && svg.style.display !== 'none' && !document.hidden && A.isXp() && A.motion();
  const svgFrame = n => { sr = 0; if (!svgGo()) return; const dt = Math.min(.05, (n - sl) / 1000); sl = n; step(dt); paintSvg(); sr = requestAnimationFrame(svgFrame); };
  const svgKick = () => { if (!sr && svgGo()) { sl = performance.now(); sr = requestAnimationFrame(svgFrame); } };
  new IntersectionObserver(es => { sv = es[0].isIntersecting; svgKick(); }).observe(wrap);
  document.addEventListener('visibilitychange', svgKick); ['motionchange', 'experiencechange'].forEach(n => addEventListener(n, svgKick));

  /* même geste au clavier (panneau « Effets spatiaux ») : un élan, puis la planète ralentit */
  A.spin = () => { if (!A.motion()) return; P.vel = Math.min(7, P.vel + 5); svgKick(); };

  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };

  function init(T) {
    const gl = A.$('#gl'), R = new T.WebGLRenderer({ canvas: gl, alpha: true, antialias: true });
    R.setPixelRatio(A.DPR());
    const S = () => A.themes.scene.planet, sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100); cam.position.z = 14;
    const TX = A.quality === 'high' ? 2048 : 1024, tc = document.createElement('canvas'); tc.width = TX; tc.height = TX / 2;
    const g = tc.getContext('2d'); g.scale(TX / 1024, TX / 1024);
    const paint = P => {
      const gr = g.createLinearGradient(0, 0, 0, 512); [0, .14, .28, .4, .5, .6, .72, .86, 1].forEach((o, i) => gr.addColorStop(o, P.stops[i]));
      g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
      for (let k = 0; k < 70; k++) { g.fillStyle = Math.random() < .5 ? `rgba(${P.light},${Math.random() * .14})` : `rgba(${P.dark},${Math.random() * .16})`; const y = Math.random() * 512, h = 2 + Math.random() * 14; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x / 1024 * Math.PI * 4 + k) * 4); g.lineTo(1024, y + h); g.lineTo(0, y + h); g.fill(); }
      if (P.craters) for (let k = 0; k < 60; k++) { const x = 30 + Math.random() * 960, y = 70 + Math.random() * 372, r = 3 + Math.pow(Math.random(), 3) * 26, sx = r / Math.max(.35, Math.sin(y / 512 * Math.PI)); g.fillStyle = `rgba(${P.dark},.18)`; g.beginPath(); g.ellipse(x, y, sx, r, 0, 0, 7); g.fill(); g.strokeStyle = `rgba(${P.light},.4)`; g.lineWidth = Math.max(1, r * .1); g.beginPath(); g.ellipse(x + r * .08, y + r * .08, sx, r, 0, -.4, 2.4); g.stroke(); }
    };
    const rc = document.createElement('canvas'); rc.width = 1024; rc.height = 4; const rg = rc.getContext('2d');
    const paintRing = P => { const lg = rg.createLinearGradient(0, 0, 1024, 0); [[0, 'A', 0], [.08, 'A', .5], [.42, 'A', .75], [.5, 'A', .08], [.56, 'A', .6], [.92, 'A', .35], [1, 'A', 0]].forEach(([o, k, a]) => lg.addColorStop(o, `rgba(${P['ring' + k]},${a})`)); rg.clearRect(0, 0, 1024, 4); rg.fillStyle = lg; rg.fillRect(0, 0, 1024, 4); };
    paint(S()); paintRing(S());
    const seg = A.quality === 'high' ? 128 : 80, map = new T.CanvasTexture(tc); map.anisotropy = R.capabilities.getMaxAnisotropy();
    const planet = new T.Mesh(new T.SphereGeometry(1.9, seg, seg), new T.MeshStandardMaterial({ map, roughness: .9, metalness: 0 }));
    const r0 = 2.5, r1 = 3.5, geo = new T.RingGeometry(r0, r1, 160), pos = geo.attributes.position, uv = geo.attributes.uv, v = new T.Vector3();
    for (let k = 0; k < pos.count; k++) { v.fromBufferAttribute(pos, k); uv.setXY(k, (v.length() - r0) / (r1 - r0), .5); }
    const rmap = new T.CanvasTexture(rc), ring = new T.Mesh(geo, new T.MeshBasicMaterial({ map: rmap, transparent: true, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2.35;
    const sys = new T.Group(); sys.add(planet, ring); sys.rotation.z = .3; sc.add(sys);
    const sun = new T.DirectionalLight(S().sun, S().sunI || 1.7); sun.position.set(-5, 3.5, 5); sc.add(sun);
    const amb = new T.AmbientLight(S().amb, .5); sc.add(amb);
    const render = () => R.render(sc, cam);
    const fit = () => { const w = wrap.clientWidth, h = wrap.clientHeight; if (!w) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); render(); };
    new ResizeObserver(fit).observe(wrap);
    gl.style.display = 'block'; svg.style.display = 'none'; fit();
    addEventListener('themechange', () => { const P = S(); paint(P); paintRing(P); map.needsUpdate = rmap.needsUpdate = true; sun.color.set(P.sun); sun.intensity = P.sunI || 1.7; amb.color.set(P.amb); render(); });
    let tx = 0, ty = 0, vis = true, raf = 0, last = 0;
    if (A.fine) wrap.addEventListener('pointermove', e => { const r = wrap.getBoundingClientRect(); tx = ((e.clientY - r.top) / r.height - .5) * .22; ty = ((e.clientX - r.left) / r.width - .5) * .35; });
    wrap.addEventListener('pointerleave', () => { tx = ty = 0; });
    const go = () => vis && !document.hidden && A.motion() && !A.isRec();
    const frame = n => { raf = 0; if (!go()) return; const dt = Math.min(.05, Math.max(0, (n - last) / 1000)); last = n;
      step(dt); planet.rotation.y = P.rot; const k = 1 - Math.pow(.05, dt); sys.rotation.x += ((P.drag ? P.pitch : tx) - sys.rotation.x) * k; sys.rotation.y += ((P.drag ? 0 : ty) - sys.rotation.y) * k; render(); raf = requestAnimationFrame(frame); };
    const kick = () => { if (!raf && go()) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(wrap);
    document.addEventListener('visibilitychange', kick); addEventListener('motionchange', kick); addEventListener('experiencechange', () => { fit(); kick(); });
    kick(); return true;
  }

  /* en qualité Économique (téléphone), le dessin SVG tourne lui aussi sous le doigt : Three.js n'est pas chargé */
  const want = () => !on && !A.isRec() && A.motion() && A.quality !== 'eco' && webgl();
  const start = () => { if (!want()) return; on = A.three().then(init).catch(e => { console.error(e); A.$('#gl').style.display = 'none'; svg.style.display = ''; svgKick(); }); };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(() => start(), { timeout: 3000 }) : setTimeout(start, 800));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
  ['motionchange', 'qualitychange', 'experiencechange'].forEach(e => addEventListener(e, start));
})();
