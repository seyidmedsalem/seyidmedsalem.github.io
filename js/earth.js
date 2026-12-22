/* « Mon voyage, de Nouakchott à Rabat » : Terre en Three.js (r128).
   Textures générées pour ce site à partir des contours Natural Earth (domaine public) : voir tools/make_earth.py.
   Le rendu s'arrête hors écran, onglet caché ou en mode recruteur ; les ressources WebGL sont libérées en mode recruteur. */
(function () {
  const A = window.APP, { esc, $ } = A, K = window.CONTENT;
  const STEPS = K.voyage, C = K.cities;
  const PROG = [0, .12, .25, 1, 1, 1, 1];
  let cur = 0, auto = 0, G = null;

  /* ---------- panneau : liste des étapes et carte ---------- */
  function renderPanel(animate) {
    $('#voySteps').innerHTML = STEPS.map((s, i) => `<li><button type="button" data-i="${i}" style="--c:${s.c}" ${i === cur ? 'aria-current="step"' : ''}><i></i><span><b>${esc(s.y)}</b><span class="st">${esc(A.L(s.t))}</span></span></button></li>`).join('');
    const s = STEPS[cur], p = s.proj && K.projects.find(x => x.id === s.proj);
    const card = $('#voyCard');
    card.innerHTML = `<span class="city">${esc(A.t('voy.step', { n: cur + 1, m: STEPS.length }))} · ${esc(A.L(C[s.city].n))}</span><h2>${esc(s.y)} · ${esc(A.L(s.t))}</h2><p>${esc(A.L(s.p))}</p>${p ? `<a class="btn alt" href="/projets/${p.slug}/">${esc(A.t('proj.open'))} : ${esc(A.L(p.t))}</a>` : s.next ? `<a class="btn" href="/contact/">${esc(A.t('hero.ctaContact'))}</a>` : ''}`;
    if (animate) { card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); }
    $('#voyPrev').disabled = cur === 0; $('#voyNext').disabled = cur === STEPS.length - 1;
  }
  function go(i, fromAuto) {
    cur = Math.max(0, Math.min(STEPS.length - 1, i)); if (!fromAuto) stopAuto();
    renderPanel(true); if (G) G.focus(cur);
  }
  const stopAuto = () => { clearTimeout(auto); auto = 0; };
  function replay() { stopAuto(); go(0, true); const next = () => { if (cur >= STEPS.length - 1) { auto = 0; return; } auto = setTimeout(() => { go(cur + 1, true); next(); }, A.motion() ? 2600 : 1600); }; next(); }
  $('#voySteps').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); });
  $('#voyPrev').addEventListener('click', () => go(cur - 1));
  $('#voyNext').addEventListener('click', () => go(cur + 1));
  $('#voyReplay').addEventListener('click', replay);

  /* ---------- repli sans WebGL : carte plate simplifiée ---------- */
  /* lite = true : qualité « Économique » (défaut sur téléphone). La Terre 3D coûte près d'une seconde de calcul
     sur un téléphone moyen : on montre la carte simplifiée, avec un bouton pour afficher la 3D à la demande. */
  function fallback(lite) {
    const box = $('#voyFallback'); box.hidden = false; $('#earth').hidden = true;
    const P = c => [(c.lon + 25) / 20 * 400, (40 - c.lat) / 26 * 300];
    const a = P(C.nkc), b = P(C.rba);
    const draw = () => {
      const s = STEPS[cur], on = s.city;
      box.innerHTML = `<p class="small" style="margin:0 0 6px;color:var(--soft)">${esc(A.t(lite ? 'voy.eco' : 'voy.noGL'))}${lite ? ` <button type="button" class="btn alt voy-3d" data-show3d>${esc(A.t('voy.show3d'))}</button>` : ''}</p><svg viewBox="0 0 400 300" role="img" aria-label="${esc(A.t('voy.canvas'))}">
        <rect width="400" height="300" rx="16" fill="var(--deep)"/>${[...Array(7)].map((_, i) => `<line x1="${i * 66}" y1="0" x2="${i * 66}" y2="300" stroke="rgb(var(--r-cyan)/.08)"/><line x1="0" y1="${i * 50}" x2="400" y2="${i * 50}" stroke="rgb(var(--r-cyan)/.08)"/>`).join('')}
        <path d="M${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2 - 60} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}" fill="none" stroke="var(--cyan)" stroke-width="2.5" stroke-dasharray="${PROG[cur] >= 1 ? '0' : '6 6'}"/>
        ${[['nkc', a], ['rba', b]].map(([k, p]) => `<circle cx="${p[0]}" cy="${p[1]}" r="${k === on ? 9 : 6}" fill="${k === on ? STEPS[cur].c : 'var(--blue)'}"/><text x="${k === 'rba' ? p[0] - 14 : p[0] + 14}" y="${p[1] + 5}" direction="ltr" text-anchor="${k === 'rba' ? 'end' : 'start'}" fill="var(--ink)" font-size="14">${esc(A.L(C[k].n))}</text>`).join('')}</svg>`;
    };
    const on3d = e => { if (!e.target.closest('[data-show3d]')) return; box.removeEventListener('click', on3d); show3d(); };
    if (lite) box.addEventListener('click', on3d);
    draw(); return { lite, focus: draw, rerender: draw, dispose() { box.removeEventListener('click', on3d); } };
  }

  /* ---------- globe Three.js ---------- */
  function globe() {
    const THREE = window.THREE, cv = $('#earth');
    let R;
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: !A.coarse, alpha: true, powerPreference: 'low-power' }); } catch (e) { return null; }
    if (!R.getContext()) return null;
    const small = A.coarse || innerWidth < 700 || A.quality === 'eco', gl = R.getContext(), maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const hi = !small && maxTex >= 4096 && (A.quality === 'high' || devicePixelRatio >= 1.5) ? 4096 : 2048;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 100); cam.position.set(0, 0, 3.6);
    const world = new THREE.Group(); world.rotation.order = 'XYZ'; scene.add(world);
    const loader = new THREE.TextureLoader(), disposables = [];
    const tex = (u, cb) => { const t = loader.load(u, () => { cb && cb(t); render(); }); t.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy()); disposables.push(t); return t; };
    const seg = small ? 64 : 96;
    const geo = new THREE.SphereGeometry(1, seg, seg); disposables.push(geo);
    /* océan bleu en attendant les continents : sans image, la sphère serait noire */
    const mat = new THREE.MeshPhongMaterial({ color: 0x123f7a, specularMap: tex(`/assets/textures/spec-${hi === 4096 && !small ? 4096 : 2048}.jpg`), specular: new THREE.Color('#14243d'), shininess: 55 });
    disposables.push(mat);
    tex(`/assets/textures/earth-${hi}.jpg`, t => { mat.map = t; mat.color.set(0xffffff); mat.needsUpdate = true; });
    world.add(new THREE.Mesh(geo, mat));
    let clouds = null;
    if (!small) {
      const cg = new THREE.SphereGeometry(1.012, seg, seg), cm = new THREE.MeshPhongMaterial({ color: 0xffffff, alphaMap: tex('/assets/textures/clouds-2048.jpg'), transparent: true, opacity: .26, depthWrite: false });
      clouds = new THREE.Mesh(cg, cm); world.add(clouds); disposables.push(cg, cm);
    }
    /* atmosphère : halo bleu par effet de Fresnel */
    const ag = new THREE.SphereGeometry(1.12, 48, 48), am = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'varying vec3 vN;void main(){float i=pow(0.72-dot(vN,vec3(0.0,0.0,1.0)),3.2);gl_FragColor=vec4(0.31,0.55,1.0,1.0)*i;}' });
    scene.add(new THREE.Mesh(ag, am)); disposables.push(ag, am);
    scene.add(new THREE.AmbientLight(0x2a3560, .55));
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.1); sun.position.set(-2.4, 1.4, 3.6); scene.add(sun);
    if (!small) { const sg = new THREE.BufferGeometry(), N = 700, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { const v = new THREE.Vector3().randomDirection ? new THREE.Vector3().randomDirection() : new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(); v.multiplyScalar(30 + Math.random() * 20); pos.set([v.x, v.y, v.z], i * 3); }
      sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const sm = new THREE.PointsMaterial({ color: 0xdfe6ff, size: .08, sizeAttenuation: true, transparent: true, opacity: .8 });
      scene.add(new THREE.Points(sg, sm)); disposables.push(sg, sm); }

    /* latitude / longitude → point sur la sphère (même convention que SphereGeometry) */
    const ll = (lat, lon, r = 1) => { const phi = (lon + 180) * Math.PI / 180, th = (90 - lat) * Math.PI / 180;
      return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th)); };
    const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); disposables.push(t); return t; })();
    const pins = {};
    Object.keys(C).forEach(k => {
      const p = ll(C[k].lat, C[k].lon, 1.006), m = new THREE.SpriteMaterial({ map: glowTex, color: A.hex('cyan', cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const s = new THREE.Sprite(m); s.position.copy(p); s.scale.setScalar(.05); world.add(s); disposables.push(m);
      const rg = new THREE.RingGeometry(.016, .02, 40), rm = new THREE.MeshBasicMaterial({ color: A.hex('cyan', cv), transparent: true, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(rg, rm); ring.position.copy(p); ring.lookAt(p.clone().multiplyScalar(2)); world.add(ring); disposables.push(rg, rm);
      pins[k] = { s, ring, m, rm, p };
    });
    /* arc lumineux : grand cercle surélevé entre les deux villes */
    const a = ll(C.nkc.lat, C.nkc.lon), b = ll(C.rba.lat, C.rba.lon), pts = [];
    for (let i = 0; i <= 80; i++) { const t = i / 80, v = new THREE.Vector3().copy(a).lerp(b, t).normalize(); v.multiplyScalar(1.004 + Math.sin(Math.PI * t) * .1); pts.push(v); }
    const curve = new THREE.CatmullRomCurve3(pts), tg = new THREE.TubeGeometry(curve, 120, .0055, 8, false), tm = new THREE.MeshBasicMaterial({ color: A.hex('cyan', cv), transparent: true, opacity: .95 });
    const tube = new THREE.Mesh(tg, tm); world.add(tube); disposables.push(tg, tm);
    const ghost = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: A.hex('blue', cv), transparent: true, opacity: .18 })); world.add(ghost); disposables.push(ghost.material);
    const IDX = tg.index.count;
    /* petit satellite original : corps + deux panneaux solaires */
    const sat = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .045), new THREE.MeshPhongMaterial({ color: 0xf8fafc, emissive: 0x222a44 }));
    const pg = new THREE.BoxGeometry(.06, .002, .03), pm = new THREE.MeshPhongMaterial({ color: 0x4f8cff, emissive: 0x10204a, shininess: 60 });
    const p1 = new THREE.Mesh(pg, pm), p2 = new THREE.Mesh(pg, pm); p1.position.x = .048; p2.position.x = -.048;
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff6f61, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); beacon.scale.setScalar(.05);
    sat.add(body, p1, p2, beacon); sat.scale.setScalar(.65); world.add(sat); disposables.push(body.geometry, body.material, pg, pm, beacon.material);

    /* état animé */
    let prog = 0, progT = 0, yaw = 0, pitch = 0, yawT = 0, pitchT = 0, dist = 3.6, distT = 3.6, idleSpin = true, visible = false, raf = 0, t0 = performance.now();
    const aim = k => { const p = pins[k].p, ya = Math.atan2(-p.x, p.z), z2 = -p.x * Math.sin(ya) + p.z * Math.cos(ya); return [ya, Math.atan2(p.y, z2)]; };
    const wrap = (v, ref) => { while (v - ref > Math.PI) v -= 2 * Math.PI; while (v - ref < -Math.PI) v += 2 * Math.PI; return v; };
    function focus(i) {
      const s = STEPS[i], [ya, pi] = aim(s.city); yawT = wrap(ya + (s.city === 'rba' && PROG[i] >= 1 ? .08 : 0), yaw); pitchT = pi - .05; progT = PROG[i]; distT = small ? 3.6 : 3.2; idleSpin = false;
      Object.keys(pins).forEach(k => { const on = k === s.city; pins[k].m.color.set(A.hex(on ? s.c : 'cyan', cv)); pins[k].rm.color.set(A.hex(on ? s.c : 'cyan', cv)); });
      if (!A.motion()) { yaw = yawT; pitch = pitchT; prog = progT; dist = distT; }
      kick();
    }
    function place() {
      world.rotation.set(pitch, yaw, 0);
      cam.position.z = dist;
      const n = Math.max(0, Math.round(IDX * prog / 6) * 6); tg.setDrawRange(0, n || 0); tube.visible = n > 0;
      const sq = Math.min(.96, Math.max(.02, prog)), sp = curve.getPointAt(sq), tn = curve.getTangentAt(sq);
      sat.position.copy(sp).multiplyScalar(1.015); sat.lookAt(sp.clone().add(tn)); sat.visible = true;
    }
    function render() { if (!R) return; place(); R.render(scene, cam); }
    function frame(n) {
      raf = 0; if (!visible || document.hidden || !R) return;
      const dt = Math.min(.05, (n - t0) / 1000); t0 = n;
      if (A.motion()) {
        if (idleSpin && !drag) yawT += dt * .08;
        const e = 1 - Math.pow(.02, dt);
        yaw += (yawT - yaw) * e; pitch += (pitchT - pitch) * e; dist += (distT - dist) * e; prog += (progT - prog) * Math.min(1, dt * 1.6);
        if (clouds) clouds.rotation.y += dt * .01;
        const pulse = 1 + (Math.sin(n / 320) + 1) * .35; Object.values(pins).forEach(p => p.ring.scale.setScalar(pulse));
        render(); raf = requestAnimationFrame(frame);
      } else { yaw = yawT; pitch = pitchT; prog = progT; dist = distT; render(); }
    }
    const kick = () => { if (!raf && visible && !document.hidden) { t0 = performance.now(); raf = requestAnimationFrame(frame); } };
    function fit() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); render(); }
    new ResizeObserver(fit).observe(cv.parentElement);
    new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; kick(); })).observe(cv);
    document.addEventListener('visibilitychange', kick);
    /* rotation à la souris ou au doigt, zoom à la molette ou par pincement */
    let drag = null; const ptrs = new Map(); let pinch0 = 0;
    cv.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, e); if (ptrs.size === 1) { drag = { x: e.clientX, y: e.clientY, yaw: yawT, pitch: pitchT }; idleSpin = false; } if (ptrs.size === 2) { const [p, q] = [...ptrs.values()]; pinch0 = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); } if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, e);
      if (ptrs.size === 2) { const [p, q] = [...ptrs.values()], d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (pinch0) { distT = Math.max(1.7, Math.min(5, distT * pinch0 / d)); pinch0 = d; } }
      else if (drag) { yawT = drag.yaw + (e.clientX - drag.x) * .006; if (e.pointerType === 'mouse') pitchT = Math.max(-1.2, Math.min(1.2, drag.pitch + (e.clientY - drag.y) * .006)); }
      if (!A.motion()) { yaw = yawT; pitch = pitchT; dist = distT; render(); } else kick(); });
    const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; if (!ptrs.size) drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); distT = Math.max(1.7, Math.min(5, distT * (1 + Math.sign(e.deltaY) * .08))); if (!A.motion()) { dist = distT; render(); } else kick(); }, { passive: false });
    cv.tabIndex = 0;
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (k) { e.preventDefault(); yawT += k[0]; pitchT = Math.max(-1.2, Math.min(1.2, pitchT + k[1])); idleSpin = false; if (!A.motion()) { yaw = yawT; pitch = pitchT; render(); } else kick(); }
      if (e.key === '+' || e.key === '=') { distT = Math.max(1.7, distT * .9); kick(); } if (e.key === '-') { distT = Math.min(5, distT * 1.1); kick(); } });
    fit(); focus(cur); yaw = yawT - .9; pitch = pitchT; dist = 3.6; kick();
    return {
      theme() { tm.color.set(A.hex('cyan', cv)); ghost.material.color.set(A.hex('blue', cv)); Object.keys(pins).forEach(k => { const h = A.hex(k === STEPS[cur].city ? STEPS[cur].c : 'cyan', cv); pins[k].m.color.set(h); pins[k].rm.color.set(h); }); kick(); },
      focus, rerender() { render(); }, kick,
      dispose() { cancelAnimationFrame(raf); raf = 0; disposables.forEach(d => d.dispose && d.dispose()); R.dispose(); R.forceContextLoss && R.forceContextLoss(); R = null; }
    };
  }

  function start() { if (G || A.isRec()) return; G = !window.EARTH_3D && A.quality === 'eco' ? fallback(true) : (window.THREE && globe()) || fallback(); }
  function show3d() {
    if (G) G.dispose(); G = null;
    $('#voyFallback').hidden = true; $('#earth').hidden = false;
    G = (window.THREE && globe()) || fallback(); if (G.focus) G.focus(cur);
  }
  addEventListener('themechange', () => G && G.theme && G.theme());
  addEventListener('qualitychange', () => { if (G && G.lite && A.quality !== 'eco') show3d(); });
  /* la Terre (texture + géométrie, ~1 s de calcul sur téléphone) est construite après le chargement,
     quand le navigateur est libre : la page devient utilisable tout de suite */
  renderPanel(false);
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 300));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
  A.onLang(() => { renderPanel(false); G && G.rerender(); });
  A.onMode(on => { if (on) { stopAuto(); if (G) { G.dispose(); G = null; } } else { const c = $('#earth'); if (c && !c.hidden) { const n = c.cloneNode(true); c.replaceWith(n); } start(); } });
  addEventListener('motionchange', () => G && G.kick && G.kick());
  A.mods.voyage = { focus(i) { go(i || 0); } };
})();
