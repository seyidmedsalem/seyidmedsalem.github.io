/* Planète de l'accueil : une sphère, un anneau, une lumière. Rotation très lente, arrêtée hors de l'écran.
   Three.js n'est chargé qu'ici, après l'affichage de la page, sur ordinateur (qualité Standard ou Haute).
   En qualité Économique, sans WebGL ou avec les animations réduites, le dessin SVG déjà présent reste affiché. */
(() => {
  const A = window.APP, wrap = A.$('#pw'), svg = A.$('#planet');
  if (!wrap) return;
  let on = null, drag = null, x0 = 0, spin = 0;
  /* geste (mode exploration) : glisser horizontalement fait tourner la planète. Le défilement vertical reste au navigateur (touch-action: pan-y). */
  wrap.addEventListener('pointerdown', e => { if (!A.isXp() || !A.motion() || e.button) return; drag = e.clientX; x0 = drag; wrap.classList.add('held'); });
  addEventListener('pointermove', e => { if (drag === null) return; spin += (e.clientX - drag) * .012; drag = e.clientX;
    /* un vrai glissement, pas un simple appui ni un début de défilement */
    if (!on && Math.abs(drag - x0) > 10 && !navigator.connection?.saveData) start(true); }, { passive: true });
  ['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, () => { drag = null; wrap.classList.remove('held'); }));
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
    const seg = A.quality === 'high' ? 128 : A.quality === 'eco' ? 48 : 80, map = new T.CanvasTexture(tc); map.anisotropy = R.capabilities.getMaxAnisotropy();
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
      const s = spin * Math.min(1, dt * 6); spin -= s; planet.rotation.y += dt * .06 + s; const k = 1 - Math.pow(.05, dt); sys.rotation.x += (tx - sys.rotation.x) * k; sys.rotation.y += (ty - sys.rotation.y) * k; render(); raf = requestAnimationFrame(frame); };
    const kick = () => { if (!raf && go()) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(wrap);
    document.addEventListener('visibilitychange', kick); addEventListener('motionchange', kick); addEventListener('experiencechange', () => { fit(); kick(); });
    kick(); return true;
  }

  /* sur téléphone (qualité Économique), le dessin SVG suffit : la 3D n'est chargée que si le visiteur touche la planète */
  const want = asked => !on && !A.isRec() && A.motion() && (asked || A.quality !== 'eco') && webgl();
  const start = asked => { if (!want(asked === true)) return; on = A.three().then(init).catch(e => { console.error(e); A.$('#gl').style.display = 'none'; svg.style.display = ''; }); };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(() => start(), { timeout: 3000 }) : setTimeout(start, 800));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
  ['motionchange', 'qualitychange', 'experiencechange'].forEach(e => addEventListener(e, start));
})();
