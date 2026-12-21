/* Page /univers/ : un vaisseau à piloter entre des planètes qui mènent aux parties du portfolio.
   Three.js (r128) n'est chargé que sur cette page. Qualité (économique / standard / haute) suivie en direct.
   Contrôles : clavier (WASD / ZQSD / flèches, Maj), glisser pour regarder, molette pour zoomer, joystick tactile.
   Pilote automatique : « Y aller » vers une destination, ou visite complète. Sans WebGL : liste des destinations. */
(function () {
  const A = window.APP, K = window.CONTENT, $ = id => document.getElementById(id);
  const { t, L, esc } = A;
  const cv = $('uniCanvas'); if (!cv) return;
  const P = id => (K.projects || []).find(p => p.id === id) || {};
  const R = id => (K.reco || {})[id] || {};
  /* couleurs du thème (Lunar Light : la scène reste de nuit, avec des planètes argentées) */
  const lunar = A.themes.name === 'lunar', hx = n => A.hex(n, cv);
  const col = n => { const v = parseInt(hx(n).slice(1), 16); if (!lunar) return v; const m = (s, g) => Math.round((v >> s & 255) * .4 + g * .6); return m(16, 201) << 16 | m(8, 209) << 8 | m(0, 224); };
  const bgc = hx('bg');
  /* destinations : uniquement des pages réelles du site */
  const DEST = [
    { id: 'irrigation', c: col('mint'), r: 9, a: 0.2, d: 70, name: () => L(P('irrigation').t), info: () => L(P('irrigation').d), url: '/projets/arrosage-intelligent/' },
    { id: 'tournois', c: col('gold'), r: 11, a: 1.1, d: 105, ring: true, name: () => L(P('tournois').t), info: () => L(P('tournois').d), url: '/projets/tournois-sportifs/' },
    { id: 'ecommerce', c: col('coral'), r: 8, a: 2.0, d: 135, name: () => L(P('ecommerce').t), info: () => L(P('ecommerce').d), url: '/projets/ecommerce-microservices/' },
    { id: 'ascenseur', c: col('violet'), r: 7, a: 2.9, d: 160, name: () => L(P('ascenseur').t), info: () => L(P('ascenseur').d), url: '/projets/ascenseur-intelligent/' },
    { id: 'datalab', c: col('cyan'), r: 10, a: 3.8, d: 190, ring: true, name: () => t('nav.data'), info: () => L(R('datalab').d), url: '/laboratoires/data/' },
    { id: 'skills', c: col('blue'), r: 12, a: 4.7, d: 220, name: () => t('nav.skills'), info: () => '', url: '/competences/' },
    { id: 'journey', c: col('pink'), r: 9, a: 5.5, d: 250, name: () => t('nav.journey'), info: () => L(R('journey').d), url: '/parcours/' },
    { id: 'contact', c: col('ink'), r: 6, a: 0.7, d: 280, name: () => t('nav.contact'), info: () => L(R('contact').d), url: '/contact/' }
  ];
  /* texte de secours pour « Compétences » si aucune recommandation n'existe */
  const SKILLS_TXT = { fr: 'Java/Spring, web, IoT, cloud, data et mobile : les technologies utilisées dans les projets.', en: 'Java/Spring, web, IoT, cloud, data and mobile: the technologies used in the projects.', ar: 'Java/Spring والويب وإنترنت الأشياء والسحابة والبيانات والهاتف: التقنيات المستخدمة في المشاريع.' };
  DEST[5].info = () => (K.reco.skills ? L(K.reco.skills.d) : L(SKILLS_TXT));

  const dests = $('uniDests'), target = $('uniTarget'), info = $('uniInfo'), intro = $('uniIntro'), map = $('uniMap'), fb = $('uniFallback');
  function listHTML() { return '<ul>' + DEST.map((d, i) => `<li><button type="button" data-go="${i}"><i style="background:#${d.c.toString(16).padStart(6, '0')}"></i>${esc(d.name())}</button></li>`).join('') + '</ul>'; }
  function fallback() {
    fb.hidden = false; cv.hidden = true; $('uniHud').hidden = true;
    const draw = () => { fb.innerHTML = `<h1>${esc(t('uni.title'))}</h1><p>${esc(t('uni.noGL'))}</p><ul class="uni-list">${DEST.map(d => `<li><a href="${d.url}"><b>${esc(d.name())}</b><span>${esc(d.info())}</span></a></li>`).join('')}</ul><a class="btn alt" href="/">${esc(t('uni.back'))}</a>`; };
    A.onLang(draw); draw();
  }
  function hasGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

  function start(THREE) {
    if (!THREE || !hasGL()) return fallback();
    const Q = () => A.quality;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: Q() !== 'eco', powerPreference: 'high-performance' }); }
    catch (e) { return fallback(); }
    renderer.setClearColor(bgc);
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(bgc, 0.0016);
    const cam = new THREE.PerspectiveCamera(60, 1, 0.5, 4000);

    /* lumière et soleil */
    scene.add(new THREE.AmbientLight(0x404a70, 0.9));
    const sunLight = new THREE.PointLight(0xffe2b0, 1.6, 0, 0); scene.add(sunLight);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(18, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffd27d }));
    scene.add(sun);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(26, 32, 24), new THREE.MeshBasicMaterial({ color: 0xff9f43, transparent: true, opacity: 0.18 }));
    scene.add(glow);

    /* étoiles : quantité selon la qualité */
    let stars;
    function makeStars() {
      if (stars) { scene.remove(stars); stars.geometry.dispose(); }
      const n = { eco: 1200, standard: 3500, high: 7000 }[Q()] || 3500, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const r = 700 + Math.random() * 1500, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1); pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th)], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      stars = new THREE.Points(g, new THREE.PointsMaterial({ color: hx('ink'), size: 1.6, sizeAttenuation: false }));
      scene.add(stars);
    }
    makeStars();

    /* planètes et orbites */
    const seg = () => ({ eco: 20, standard: 36, high: 56 }[Q()] || 36);
    DEST.forEach((d, i) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.SphereGeometry(d.r, seg(), Math.round(seg() * 0.7)), new THREE.MeshStandardMaterial({ color: d.c, roughness: 0.75, metalness: 0.05, emissive: d.c, emissiveIntensity: 0.12 }));
      g.add(m);
      if (d.ring) { const ring = new THREE.Mesh(new THREE.RingGeometry(d.r * 1.4, d.r * 2.1, 64), new THREE.MeshBasicMaterial({ color: d.c, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })); ring.rotation.x = Math.PI / 2.4; g.add(ring); }
      const orbit = new THREE.Mesh(new THREE.RingGeometry(d.d - 0.25, d.d + 0.25, 128), new THREE.MeshBasicMaterial({ color: hx('blue'), side: THREE.DoubleSide, transparent: true, opacity: 0.16 }));
      orbit.rotation.x = Math.PI / 2; scene.add(orbit);
      d.g = g; d.mesh = m; scene.add(g); d.i = i;
    });
    const place = time => DEST.forEach(d => { const a = d.a + (A.motion() ? time * 0.012 * (120 / d.d) : 0); d.g.position.set(Math.cos(a) * d.d, Math.sin(d.a * 3) * 6, Math.sin(a) * d.d); d.mesh.rotation.y = time * 0.15; });

    /* vaisseau */
    const ship = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6, 12), new THREE.MeshStandardMaterial({ color: 0xe6ecff, metalness: 0.4, roughness: 0.35 }));
    hull.rotation.x = -Math.PI / 2; ship.add(hull);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(7, 0.3, 2), new THREE.MeshStandardMaterial({ color: hx('blue'), metalness: 0.3, roughness: 0.5 }));
    wing.position.z = 1.2; ship.add(wing);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3, 10), new THREE.MeshBasicMaterial({ color: hx('cyan'), transparent: true, opacity: 0.8 }));
    flame.rotation.x = Math.PI / 2; flame.position.z = 4.4; ship.add(flame);
    ship.position.set(0, 10, 330); scene.add(ship);
    let yaw = 0, pitch = 0, speed = 0, camDist = 26;

    /* entrées */
    const keys = new Set();
    let joy = { x: 0, y: 0 }, boost = false, auto = null, tour = -1, tourWait = 0;
    const KEYMAP = { KeyW: 'f', KeyZ: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyQ: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyR: 'u', KeyF: 'dn' };
    const onKey = down => e => {
      const el = e.target; if (el && el.closest && el !== cv && el.closest('input,textarea,select,button,a')) return;
      const k = KEYMAP[e.code]; if (e.key === 'Shift') boost = down;
      if (!k) { if (down && e.key === 'Escape' && auto) stopAuto(); return; }
      e.preventDefault(); if (down) { keys.add(k); stopAuto(); } else keys.delete(k);
    };
    addEventListener('keydown', onKey(true)); addEventListener('keyup', onKey(false));
    addEventListener('blur', () => keys.clear());
    let drag = null;
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { drag = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} } cv.focus({ preventScroll: true }); hideIntro(); });
    cv.addEventListener('pointermove', e => { if (!drag) return; yaw -= (e.clientX - drag.x) * 0.004; pitch = Math.max(-0.9, Math.min(0.9, pitch - (e.clientY - drag.y) * 0.003)); drag = { x: e.clientX, y: e.clientY }; stopAuto(); });
    cv.addEventListener('pointerup', () => { drag = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); camDist = Math.max(12, Math.min(80, camDist + Math.sign(e.deltaY) * 3)); }, { passive: false });
    /* joystick tactile */
    const pad = $('uniPad'), stick = $('uniStick'), knob = stick.querySelector('i');
    let sid = null;
    stick.addEventListener('pointerdown', e => { sid = e.pointerId; try { stick.setPointerCapture(sid); } catch (x) {} moveStick(e); stopAuto(); hideIntro(); });
    stick.addEventListener('pointermove', e => { if (e.pointerId === sid) moveStick(e); });
    const endStick = () => { sid = null; joy = { x: 0, y: 0 }; knob.style.transform = ''; };
    stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
    function moveStick(e) { const r = stick.getBoundingClientRect(), R0 = r.width / 2; let x = (e.clientX - r.left - R0) / R0, y = (e.clientY - r.top - R0) / R0; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } joy = { x, y }; knob.style.transform = `translate(${x * R0 * 0.55}px,${y * R0 * 0.55}px)`; }
    const bb = $('uniBoost');
    bb.addEventListener('pointerdown', () => { boost = true; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => bb.addEventListener(ev, () => { boost = false; }));
    if (A.coarse) pad.classList.add('on');

    /* pilote automatique */
    function goTo(i, fromTour) { auto = DEST[i]; if (!fromTour) tour = -1; hideIntro(); updTarget(true); }
    function stopAuto() { if (!auto && tour < 0) return; auto = null; tour = -1; syncTourBtn(); }
    function startTour() { tour = 0; tourWait = 0; goTo(0, true); syncTourBtn(); }
    const tourBtn = $('uniTour');
    function syncTourBtn() { tourBtn.textContent = tour >= 0 ? t('uni.stop') : t('uni.tour'); }
    tourBtn.addEventListener('click', () => { if (tour >= 0) stopAuto(); else startTour(); });
    $('uniPilot').addEventListener('click', () => { hideIntro(); cv.focus(); });
    function hideIntro() { if (!intro.hidden) { intro.hidden = true; dests.classList.add('on'); } }
    dests.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) goTo(+b.dataset.go); });

    /* affichage tête haute */
    let near = null, lastTarget = '';
    function updTarget(force) {
      let s = '';
      if (auto) s = t('uni.dist').replace('{d}', auto.name()).replace('{k}', Math.round(ship.position.distanceTo(auto.g.position)));
      else if (near) s = t('uni.near').replace('{d}', near.name());
      if (force || s !== lastTarget) { target.textContent = s; target.hidden = !s; lastTarget = s; }
    }
    let shownInfo = null;
    function showInfo(d) {
      if (shownInfo === d) return; shownInfo = d;
      if (!d) { info.hidden = true; return; }
      info.hidden = false;
      info.innerHTML = `<h2>${esc(d.name())}</h2><p>${esc(d.info())}</p><a class="btn" href="${d.url}">${esc(t('uni.open'))} →</a>`;
    }
    function drawMap() {
      const c = map.getContext('2d'), W = map.width, s = W / 2 / 300;
      c.clearRect(0, 0, W, W); c.fillStyle = A.c('panel', .85, cv); c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 1, 0, 7); c.fill();
      c.strokeStyle = A.c('blue', .3, cv); DEST.forEach(d => { c.beginPath(); c.arc(W / 2, W / 2, d.d * s, 0, 7); c.stroke(); });
      c.fillStyle = A.c('gold', 1, cv); c.beginPath(); c.arc(W / 2, W / 2, 4, 0, 7); c.fill();
      DEST.forEach(d => { c.fillStyle = '#' + d.c.toString(16).padStart(6, '0'); c.beginPath(); c.arc(W / 2 + d.g.position.x * s, W / 2 + d.g.position.z * s, auto === d ? 5 : 3.2, 0, 7); c.fill(); if (auto === d) { c.strokeStyle = '#fff'; c.stroke(); } });
      const x = W / 2 + ship.position.x * s, y = W / 2 + ship.position.z * s;
      c.save(); c.translate(Math.max(6, Math.min(W - 6, x)), Math.max(6, Math.min(W - 6, y))); c.rotate(-yaw);
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -7); c.lineTo(5, 5); c.lineTo(-5, 5); c.closePath(); c.fill(); c.restore();
    }

    /* boucle */
    const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
    function size() {
      const w = innerWidth, h = innerHeight;
      renderer.setPixelRatio(A.DPR()); renderer.setSize(w, h, false);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    size(); addEventListener('resize', size);
    addEventListener('qualitychange', () => { size(); makeStars(); });
    let last = performance.now(), time = 0, running = true, mapT = 0;
    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
      place(time);
      /* commandes manuelles */
      let turn = (keys.has('l') ? 1 : 0) - (keys.has('r') ? 1 : 0) - joy.x;
      let thrust = (keys.has('f') ? 1 : 0) - (keys.has('b') ? 0.6 : 0) - joy.y;
      if (keys.has('u')) pitch = Math.min(0.9, pitch + dt); if (keys.has('dn')) pitch = Math.max(-0.9, pitch - dt);
      /* pilote automatique : s'oriente puis avance jusqu'à la planète */
      if (auto) {
        tmp.copy(auto.g.position).sub(ship.position);
        const dist = tmp.length(), want = Math.atan2(-tmp.x, -tmp.z), wantP = Math.asin(Math.max(-1, Math.min(1, tmp.y / dist)));
        let dy = want - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        turn = Math.max(-1, Math.min(1, dy * 2.5)); pitch += (wantP - pitch) * Math.min(1, dt * 2);
        const stopAt = auto.r * 3.2 + 8;
        thrust = dist > stopAt ? Math.min(1, (dist - stopAt) / 60 + 0.25) * (Math.abs(dy) < 0.6 ? 1 : 0.2) : 0;
        if (dist <= stopAt + 1 && speed < 4) {
          if (tour >= 0) { tourWait += dt; if (tourWait > 4.5) { tourWait = 0; tour = (tour + 1) % DEST.length; auto = DEST[tour]; } }
          else auto = null;
        }
      }
      yaw += turn * dt * 1.6;
      const max = (boost ? 90 : 40) * (A.motion() ? 1 : 0.8);
      speed += (thrust * max - speed) * Math.min(1, dt * 2.2);
      fwd.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
      ship.position.addScaledVector(fwd, speed * dt);
      if (ship.position.length() > 900) ship.position.setLength(900);
      /* pas de collision : on repousse le vaisseau hors des planètes et du soleil */
      [[sun.position, 30]].concat(DEST.map(d => [d.g.position, d.r + 4])).forEach(([p, rr]) => { tmp.copy(ship.position).sub(p); if (tmp.length() < rr) ship.position.copy(p).add(tmp.setLength(rr)); });
      ship.rotation.set(0, yaw, 0); ship.rotateX(pitch); ship.rotateZ(-turn * 0.35);
      flame.scale.setScalar(0.3 + Math.abs(speed) / 60); flame.visible = Math.abs(speed) > 1;
      /* caméra en poursuite */
      tmp.copy(fwd).multiplyScalar(-camDist).add(ship.position); tmp.y += camDist * 0.32;
      cam.position.lerp(tmp, Math.min(1, dt * 4)); cam.lookAt(ship.position);
      /* planète la plus proche */
      let nd = null, nk = Infinity;
      DEST.forEach(d => { const k = ship.position.distanceTo(d.g.position) - d.r; if (k < nk) { nk = k; nd = d; } });
      near = nk < 45 ? nd : null;
      showInfo(near && (!auto || auto === near) ? near : null);
      updTarget();
      mapT += dt; if (mapT > 0.1) { mapT = 0; drawMap(); }
      if (A.motion() && stars) stars.rotation.y += dt * 0.004;
      renderer.render(scene, cam);
      requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { last = performance.now(); requestAnimationFrame(frame); } });
    requestAnimationFrame(frame);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); running = false; fallback(); });
    A.onLang(() => { dests.innerHTML = listHTML(); syncTourBtn(); const d = shownInfo; shownInfo = null; showInfo(d); updTarget(true); });
    dests.innerHTML = listHTML(); syncTourBtn(); target.hidden = true;
    /* lien partageable : /univers/?dest=datalab */
    const q = A.qs.get('dest'), qi = DEST.findIndex(d => d.id === q); if (qi >= 0) goTo(qi);
    window.UNI = { goTo, startTour, stop: stopAuto, state: () => ({ pos: ship.position.toArray().map(Math.round), speed: Math.round(speed), auto: auto && auto.id, near: near && near.id, tour }) };
  }

  if (window.THREE) start(window.THREE);
  else A.three().then(start).catch(fallback);
})();
