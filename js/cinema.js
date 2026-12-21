/* « Découvrir mon parcours en 30 secondes » : présentation interactive en six scènes de cinq secondes.
   - Chargée et lancée uniquement quand le visiteur clique sur le bouton (jamais à l'ouverture du site).
   - Toute l'image est une fonction du temps T : la pause, la reprise et la barre de progression en découlent.
   - Textes, projets, technologies et villes viennent de window.CONTENT : rien n'est recopié ici.
   - Terre 3D en Three.js avec les textures du site ; carte plate si WebGL manque ou en qualité « Économique » choisie.
   - Animations réduites ou mode recruteur : mêmes scènes, sans mouvement. */
(() => {
  const A = window.APP, K = window.CONTENT, { esc, L } = A;
  const VQ = ((document.currentScript && document.currentScript.src) || '').split('?')[1] || '';
  const TOTAL = 30, LEN = 5, N = 6;

  /* ---------- textes ---------- */
  const TX = {
    fr: { name: 'Mon parcours en 30 secondes', play: 'Lecture', pause: 'Pause', replay: 'Rejouer', skip: 'Passer', close: 'Fermer', bar: 'Progression', of: '{a} s sur {b} s, {c}', fs: 'Plein écran', fsOff: 'Quitter le plein écran', snd: 'Activer le son', sndOff: 'Couper le son', subs: 'Sous-titres', off: 'Désactivés', caseS: 'Étude de cas', code: 'Code', lab: 'Simulation',
      ch: ['Logo', 'Qui je suis', 'Nouakchott → Rabat', 'Technologies', 'Projets', 'Stage PFE 2027'], tech: 'Mes technologies', proj: 'Mes projets', map: 'Trajet entre Nouakchott et Rabat' },
    en: { name: 'My journey in 30 seconds', play: 'Play', pause: 'Pause', replay: 'Replay', skip: 'Skip', close: 'Close', bar: 'Progress', of: '{a} s of {b} s, {c}', fs: 'Full screen', fsOff: 'Exit full screen', snd: 'Turn sound on', sndOff: 'Turn sound off', subs: 'Subtitles', off: 'Off', caseS: 'Case study', code: 'Code', lab: 'Simulation',
      ch: ['Logo', 'Who I am', 'Nouakchott → Rabat', 'Technologies', 'Projects', 'Internship 2027'], tech: 'My technologies', proj: 'My projects', map: 'Route between Nouakchott and Rabat' },
    ar: { name: 'مساري في 30 ثانية', play: 'تشغيل', pause: 'إيقاف مؤقت', replay: 'إعادة العرض', skip: 'تخطّي', close: 'إغلاق', bar: 'التقدّم', of: '{a} ث من {b} ث، {c}', fs: 'ملء الشاشة', fsOff: 'الخروج من ملء الشاشة', snd: 'تشغيل الصوت', sndOff: 'كتم الصوت', subs: 'الترجمة', off: 'بدون', caseS: 'دراسة حالة', code: 'الكود', lab: 'محاكاة',
      ch: ['الشعار', 'من أنا', 'نواكشوط ← الرباط', 'التقنيات', 'المشاريع', 'تدريب 2027'], tech: 'تقنياتي', proj: 'مشاريعي', map: 'المسار بين نواكشوط والرباط' }
  };
  const SUBS = {
    fr: ['Bienvenue dans mon univers.', 'Je suis Seyid Ahmedsalem Cheikh, développeur Full-Stack et IoT.', 'De Nouakchott à Rabat : ma licence en Mauritanie, puis mon Master au Maroc.', 'Java et Spring, web, IoT, cloud, data et mobile : voici mes outils.', 'Trois projets à explorer : étude de cas, code source et simulation.', 'Je cherche un stage PFE pour 2027. Et si on en parlait ?'],
    en: ['Welcome to my universe.', 'I\'m Seyid Ahmedsalem Cheikh, a Full-Stack and IoT developer.', 'From Nouakchott to Rabat: my Bachelor\'s in Mauritania, then my Master\'s in Morocco.', 'Java and Spring, web, IoT, cloud, data and mobile: these are my tools.', 'Three projects to explore: case study, source code and simulation.', 'I\'m looking for a final-year internship in 2027. Shall we talk?'],
    ar: ['مرحبًا بكم في كوني.', 'أنا سيد أحمد سالم الشيخ، مطوّر Full-Stack وإنترنت الأشياء.', 'من نواكشوط إلى الرباط: الإجازة في موريتانيا، ثم الماستر في المغرب.', 'Java وSpring والويب وإنترنت الأشياء والسحابة والبيانات والهاتف: هذه أدواتي.', 'ثلاثة مشاريع للاستكشاف: دراسة حالة وكود المصدر ومحاكاة.', 'أبحث عن تدريب نهاية الدراسة سنة 2027. هل نتحدّث؟']
  };
  const tx = (k, v = {}) => String((TX[A.lang] || TX.fr)[k]).replace(/\{(\w)\}/g, (_, x) => v[x]);

  /* ---------- outils de temps ---------- */
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const out = v => 1 - Math.pow(1 - clamp(v), 3);
  /* apparition d'un élément : départ, durée, position d'origine */
  const rev = (el, u, at, d = .6, { x = 0, y = 0, s = 1 } = {}) => { const e = out((u - at) / d), q = 1 - e; el.style.opacity = e; el.style.transform = q ? `translate(${x * q}px,${y * q}px) scale(${1 + (s - 1) * q})` : 'none'; };

  /* ---------- icônes ---------- */
  const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    play: ic('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'), pause: ic('<path d="M8 5v14M16 5v14" stroke-width="3.4"/>'), replay: ic('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.6h4.6"/>'),
    snd: ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'), mute: ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'),
    fs: ic('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), fsOff: ic('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'), skip: ic('<path d="M5 5l8 7-8 7zM18 5v14"/>'),
    cv: ic('<path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16"/>'), mail: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>')
  };
  const LOGO = `<svg class="cn-logo" viewBox="0 0 64 64" role="img" aria-label="SAC"><defs><linearGradient id="cng" x1="0" y1="1" x2="1" y2="0"><stop stop-color="var(--cyan)"/><stop offset="1" stop-color="var(--violet)"/></linearGradient></defs>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><ellipse class="dr" pathLength="1" cx="32" cy="32" rx="29" ry="10.5" transform="rotate(-22 32 32)" stroke="url(#cng)" stroke-width="2.2" opacity=".45"/>
    <g stroke="var(--logo,#F8FAFC)" stroke-width="4.4"><path class="dr" pathLength="1" d="M21.5 23.6c-1.6-2.2-4.2-3-6.7-2.5-3 .6-4.8 3.4-3.5 5.9 1 1.9 3.6 2.7 5.8 3.4 2.6.9 4.7 2.9 3.9 5.8-.8 2.8-3.9 4.1-6.9 3.5-2.1-.4-3.8-1.5-5-3.1"/><path class="dr" pathLength="1" d="M25.4 43.6 32 20.4l6.6 23.2"/><path class="dr" pathLength="1" d="M28 35.6h8"/><path class="dr" pathLength="1" d="M55.6 25c-1.7-2.8-4.4-4.4-7.4-4.2-4.8.4-7.6 5-7.6 11.2s2.8 10.8 7.6 11.2c3 .2 5.7-1.4 7.4-4.2"/></g>
    <path class="dr" pathLength="1" d="M5.2 44.3A29 10.5 -22 0 0 58.8 19.7" stroke="url(#cng)" stroke-width="2.6"/></g><path class="st" d="M56.5 13.2l1.3 3.4 3.4 1.3-3.4 1.3-1.3 3.4-1.3-3.4-3.4-1.3 3.4-1.3z" fill="var(--gold)"/></svg>`;
  /* départ et durée du tracé de chaque élément du logo, dans l'ordre du SVG */
  const DRAW = [[.3, 1.1], [.8, .8], [1.3, .7], [1.75, .3], [1.8, .8], [2.2, .7]];

  /* ---------- schéma d'architecture réel de chaque projet (mêmes données que la fiche) ---------- */
  function archMini(p) {
    const n = p.arch.nodes, W = 330;
    const bx = (x, y, w, name, c) => `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="9" fill="rgb(var(--r-panel2)/.95)" stroke="${c}" stroke-width="1.6"/><text x="${x}" y="${y + 4}" text-anchor="middle"${name.length > 15 ? ' style="font-size:10px"' : ''}>${esc(name)}</text>`;
    let s = '', links = [];
    if (p.arch.links === 'chain') {
      const step = W / n.length, w = step - 14;
      n.forEach((d, i) => { const x = step * (i + .5); if (i) links.push([x - step + w / 2, 44, x - w / 2, 44]); s += bx(x, 44, w, d[0], ['var(--mint)', 'var(--violet)', 'var(--ice)', 'var(--gold)'][i % 4]); });
    } else {
      const xs = [57, 165, 273];
      s += bx(165, 19, 110, n[0][0], 'var(--gold)');
      n.slice(1, 4).forEach((d, i) => { links.push([165, 34, xs[i], 55]); s += bx(xs[i], 70, 102, d[0], ['var(--mint)', 'var(--violet)', 'var(--ice)'][i]); });
    }
    const ln = links.map(l => `<path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}" stroke="rgb(var(--r-ice)/.6)" stroke-width="1.6"/>`).join('');
    return `<svg class="cn-arch" viewBox="0 0 ${W} 88" aria-hidden="true">${ln}${s}${links.map(l => `<circle class="pk" r="3.2" fill="var(--gold)" data-l="${l}"/>`).join('')}</svg>`;
  }

  /* ---------- contenu des six scènes ---------- */
  function scenes() {
    const v = K.voyage, city = (k, s) => `<div class="cn-city" data-c="${k}"><b>${esc(L(K.cities[k].n))}</b><span>${esc(s.y)} · ${esc(L(s.t))}</span></div>`;
    const techs = K.techov.flatMap(g => g[1]), feat = K.featured.map(id => K.projects.find(p => p.id === id)).filter(Boolean);
    const shot = p => { const m = ((window.MEDIA || {})[p.slug] || []).filter(x => x.type === 'image'); return m.find(x => x.main) || m[0]; };
    return [
      `<div class="cn-mid">${LOGO}</div>`,
      `<div class="cn-mid cn-id"><h2 dir="ltr">${['Seyid', 'Ahmedsalem', 'Cheikh'].map(w => `<span>${w}</span>`).join(' ')}</h2><p class="cn-job">${esc(A.t('rh.title'))}</p><p class="cn-sub">${esc((K.roles[A.lang] || K.roles.fr)[1])}</p></div>`,
      `<div class="cn-globe"><canvas role="img" aria-label="${esc(tx('map'))}"></canvas><div class="cn-flat" hidden></div>${city('nkc', v[0])}${city('rba', v[3])}</div>`,
      `<div class="cn-mid cn-tech"><h2>${esc(tx('tech'))}</h2><ul class="cn-logos">${techs.map(([n, i]) => `<li><i class="logo" style="--src:url(/assets/icons/${i}.svg)"></i><span dir="ltr">${esc(n)}</span></li>`).join('')}</ul><ul class="cn-dom">${K.skills.map(s => `<li style="--c:${s.c}"><i></i>${esc(L(s.n))}</li>`).join('')}</ul></div>`,
      `<div class="cn-mid cn-projs"><h2>${esc(tx('proj'))}</h2><div class="cn-cards">${feat.map(p => { const m = shot(p); return `<article style="--c:${p.c[0]}"><div class="vis">${m ? `<img src="${esc(m.src)}" alt="${esc(L(m.alt))}">` : archMini(p)}</div><h3>${esc(L(p.t))}</h3><p class="tg" dir="ltr">${p.tags.slice(0, 4).map(esc).join(' · ')}</p><div class="ac"><a href="/projets/${p.slug}/">${esc(tx('caseS'))}</a><a href="https://github.com/seyidmedsalem/${p.repo}">${esc(tx('code'))}</a>${p.lab ? `<a href="/laboratoires/architecture/?scn=${p.lab}#lab">${esc(tx('lab'))}</a>` : ''}</div></article>`; }).join('')}</div></div>`,
      `<div class="cn-mid cn-end"><svg class="cn-mark" viewBox="0 0 64 64" aria-hidden="true"><use href="/assets/brand/logo.svg#sac"/></svg><p class="cn-badge"><i></i>${esc(A.t('rh.avail'))}</p><h2>${esc(A.t('rec.availV'))}</h2><p class="cn-sub">${esc(A.t('rec.eduV'))}</p><div class="cn-cta"><a class="btn gold" href="/cv-seyid-cheikh.pdf" download="CV-Seyid-Ahmedsalem-Cheikh.pdf">${IC.cv}<span>${esc(A.t('hero.ctaCV'))}</span></a><a class="btn" href="/contact/">${IC.mail}<span>${esc(A.t('hero.ctaContact'))}</span></a></div></div>`
    ];
  }

  /* ---------- ciel : voyage dans les étoiles, accéléré entre deux scènes ---------- */
  function makeSky(cv) {
    const g = cv.getContext('2d'); let W = 0, H = 0, D = 1, cols = [];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = A.coarse || innerWidth < 700 ? 230 : 420, st = [...Array(n)].map(() => ({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, z: rnd(), c: rnd() < .72 ? 0 : 1 + Math.floor(rnd() * 3), p: rnd() * 6.28 }));
    const trip = T => { let z = T * .012; for (let i = 1; i < N; i++) z += ss(i * LEN - .5, i * LEN + .55, T) * .34; return z; };
    return {
      fit() { D = Math.min(devicePixelRatio || 1, A.coarse ? 1.5 : 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); cols = ['ink', 'cyan', 'gold', 'violet'].map(c => A.hex(c, cv)); },
      draw(T, still) {
        g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round';
        const z0 = still ? 0 : trip(T), dz = still ? 0 : z0 - trip(T - .03), R = Math.max(W, H) * .5, on = still ? 1 : ss(0, 1.6, T);
        for (const s of st) {
          const z = 1 - ((s.z + z0) % 1), k = .22 / (z * .9 + .1), x = W / 2 + s.x * R * k * 2, y = H / 2 + s.y * R * k * 2;
          if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
          const a = on * Math.min(1, (1 - z) * 3) * Math.min(1, z * 9) * (still ? .8 : .7 + .3 * Math.sin(T * 2.2 + s.p)), r = .5 + 1.3 * (1 - z);
          g.globalAlpha = a; 
          if (dz > .002) { const k2 = .22 / ((z + dz * 1.6) * .9 + .1); g.strokeStyle = cols[s.c]; g.lineWidth = r * 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(W / 2 + s.x * R * k2 * 2, H / 2 + s.y * R * k2 * 2); g.stroke(); }
          else { g.fillStyle = cols[s.c]; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
        }
        g.globalAlpha = 1;
      }
    };
  }

  /* ---------- Terre 3D (mêmes textures et même convention que /parcours/) ---------- */
  function makeGlobe(cv, THREE, imgs) {
    let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: !A.coarse, alpha: true }); } catch (e) { return null; }
    if (!R.getContext()) return null;
    const small = A.coarse || innerWidth < 700, trash = [], keep = o => (trash.push(o), o);
    R.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 50), world = new THREE.Group(); scene.add(world);
    const tex = im => { if (!im) return null; const t = keep(new THREE.Texture(im)); t.needsUpdate = true; t.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy()); R.initTexture(t); return t; };
    const seg = small ? 56 : 88, geo = keep(new THREE.SphereGeometry(1, seg, seg));
    world.add(new THREE.Mesh(geo, keep(new THREE.MeshPhongMaterial({ map: tex(imgs[0]), specularMap: tex(imgs[1]), specular: new THREE.Color('#0b1626'), shininess: 14 }))));
    let clouds = null;
    if (imgs[2]) { clouds = new THREE.Mesh(keep(new THREE.SphereGeometry(1.012, seg, seg)), keep(new THREE.MeshPhongMaterial({ color: 0xffffff, alphaMap: tex(imgs[2]), transparent: true, opacity: .24, depthWrite: false }))); world.add(clouds); }
    scene.add(new THREE.Mesh(keep(new THREE.SphereGeometry(1.12, 48, 48)), keep(new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'varying vec3 vN;void main(){float i=pow(0.72-dot(vN,vec3(0.0,0.0,1.0)),3.2);gl_FragColor=vec4(0.31,0.55,1.0,1.0)*i;}' }))));
    scene.add(new THREE.AmbientLight(0x2a3560, .6)); const sun = new THREE.DirectionalLight(0xfff4e0, 1.1); sun.position.set(-2.4, 1.4, 3.6); scene.add(sun);
    const ll = c => { const phi = (c.lon + 180) * Math.PI / 180, th = (90 - c.lat) * Math.PI / 180; return new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)); };
    const P = { nkc: ll(K.cities.nkc), rba: ll(K.cities.rba) }, pins = {};
    for (const k in P) { const m = new THREE.Mesh(keep(new THREE.RingGeometry(.013, .02, 40)), keep(new THREE.MeshBasicMaterial({ color: A.hex(k === 'nkc' ? 'cyan' : 'gold', cv), side: THREE.DoubleSide, transparent: true, depthWrite: false }))); m.position.copy(P[k]).multiplyScalar(1.006); m.lookAt(P[k].clone().multiplyScalar(2)); world.add(m); pins[k] = m; }
    const pts = []; for (let i = 0; i <= 60; i++) { const q = i / 60; pts.push(P.nkc.clone().lerp(P.rba, q).normalize().multiplyScalar(1.006 + Math.sin(Math.PI * q) * .07)); }
    const curve = new THREE.CatmullRomCurve3(pts), SEG = 100, tg = keep(new THREE.TubeGeometry(curve, SEG, .0045, 8, false));
    const tube = new THREE.Mesh(tg, keep(new THREE.MeshBasicMaterial({ color: A.hex('cyan', cv) }))); world.add(tube);
    const sat = new THREE.Group(), pg = keep(new THREE.BoxGeometry(.06, .002, .03)), pm = keep(new THREE.MeshPhongMaterial({ color: 0x4f8cff, emissive: 0x10204a }));
    sat.add(new THREE.Mesh(keep(new THREE.BoxGeometry(.03, .03, .045)), keep(new THREE.MeshPhongMaterial({ color: 0xf8fafc, emissive: 0x3a4468 }))));
    [-.048, .048].forEach(x => { const p = new THREE.Mesh(pg, pm); p.position.x = x; sat.add(p); }); sat.scale.setScalar(.7); world.add(sat);
    const aim = p => { const y = Math.atan2(-p.x, p.z); return [y, Math.atan2(p.y, -p.x * Math.sin(y) + p.z * Math.cos(y))]; }, a = aim(P.nkc), b = aim(P.rba);
    let W = 0, H = 0; const v = new THREE.Vector3();
    const api = {
      fit() { W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; R.setSize(W, H, false); cam.aspect = W / H; cam.setViewOffset(W, H, 0, Math.round(H * .1), W, H); },
      draw(u, still) {
        const pr = ss(1.1, 3.6, u), q = ss(.6, 3.7, u), far = cam.aspect < .8 ? 1.25 : 1;
        world.rotation.set(a[1] + (b[1] - a[1]) * q, a[0] - (1 - ss(0, 1.5, u)) * 1.3 + (b[0] - a[0]) * q, 0);
        cam.position.z = (4.6 - 2.05 * ss(0, 1.8, u) - .1 * ss(3.4, 5, u)) * far;
        if (clouds) clouds.rotation.y = still ? 0 : u * .012;
        tg.setDrawRange(0, Math.round(SEG * pr) * 48); tube.visible = pr > .01;
        const c = clamp(pr, .01, .99); sat.position.copy(curve.getPointAt(c)).multiplyScalar(1.02); sat.up.copy(sat.position).normalize(); v.copy(sat.position).add(curve.getTangentAt(c)); world.updateMatrixWorld(); sat.lookAt(world.localToWorld(v)); sat.scale.setScalar(.7 * (1 - ss(3.5, 3.9, u)) + .0001);
        pins.nkc.scale.setScalar(1.2 + (still ? 0 : .3 * Math.sin(u * 5))); pins.rba.scale.setScalar(pr > .97 ? 1.4 + (still ? 0 : .3 * Math.sin(u * 5)) : 1);
        R.render(scene, cam);
      },
      at(k) { v.copy(P[k]).multiplyScalar(1.01).applyMatrix4(world.matrixWorld); const vis = v.z > .25; v.project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, vis }; },
      dispose() { trash.forEach(o => o.dispose && o.dispose()); R.dispose(); R.forceContextLoss && R.forceContextLoss(); }
    };
    api.fit(); R.compile(scene, cam); return api;
  }

  /* carte plate : la même texture, cadrée sur l'Afrique de l'Ouest et le Maghreb (1 unité = 1 degré) */
  function makeFlat(box) {
    const a = K.cities.nkc, b = K.cities.rba, vb = [-44, -49, 62, 46];
    box.innerHTML = `<svg viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="/assets/textures/earth-2048.jpg" x="-180" y="-90" width="360" height="180" preserveAspectRatio="none"/><path pathLength="1" d="M${a.lon} ${-a.lat}Q${(a.lon + b.lon) / 2 - 6} ${-(a.lat + b.lat) / 2 - 2} ${b.lon} ${-b.lat}" fill="none" stroke="var(--cyan)" stroke-width=".5" stroke-linecap="round" stroke-dasharray="1 1"/><circle cx="${a.lon}" cy="${-a.lat}" r=".8" fill="var(--cyan)"/><circle cx="${b.lon}" cy="${-b.lat}" r=".8" fill="var(--gold)"/></svg>`;
    const path = box.querySelector('path'), svg = box.firstChild; let W = 0, H = 0;
    return { flat: true, fit() { W = box.clientWidth; H = box.clientHeight; },
      draw(u) { path.style.strokeDashoffset = 1 - ss(1.1, 3.6, u); svg.style.transform = `scale(${1 + .12 * ss(0, 5, u)})`; },
      at(k) { const c = K.cities[k], s = Math.max(W / vb[2], H / vb[3]), z = +(svg.style.transform.match(/[\d.]+/) || [1])[0]; return { x: W / 2 + (c.lon - vb[0] - vb[2] / 2) * s * z, y: H / 2 + (-c.lat - vb[1] - vb[3] / 2) * s * z, vis: true }; }, dispose() {} };
  }

  /* ---------- son : nappe douce et carillon, synthétisés sur place (aucun fichier, aucune voix) ---------- */
  function makeSound() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    const ac = new C(), master = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; master.gain.value = 0; lp.connect(master).connect(ac.destination);
    const CH = [[110, 164.8, 220], [130.8, 196, 261.6], [146.8, 220, 293.7], [98, 146.8, 246.9], [110, 164.8, 277.2], [130.8, 196, 329.6]];
    const os = CH[0].map((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.value = .3; o.connect(g).connect(lp); o.start(); return o; });
    return {
      on(v) { if (v) ac.resume(); master.gain.setTargetAtTime(v ? .12 : 0, ac.currentTime, v ? .5 : .08); },
      scene(i) { os.forEach((o, k) => o.frequency.setTargetAtTime(CH[i][k], ac.currentTime, .4)); [4, 6, 8].forEach((m, k) => { const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + k * .13; o.frequency.value = CH[i][k] * 4; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.16, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + 1.1); o.connect(g).connect(master); o.start(at); o.stop(at + 1.2); }); },
      close() { ac.close(); }
    };
  }

  /* ---------- préparation (feuille de style, Three.js, textures) ---------- */
  let cssP; const css = () => cssP || (cssP = new Promise((ok, ko) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/cinema.css' + (VQ ? '?' + VQ : ''); l.onload = ok; l.onerror = () => { cssP = null; l.remove(); ko(new Error('cinema.css')); }; document.head.appendChild(l); }));
  const img = s => new Promise((ok, ko) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = () => ko(new Error(s)); i.src = s; });
  /* sur téléphone la qualité « Économique » est automatique : elle évite la 3D au chargement des pages, pas ici, où le
     visiteur a demandé la présentation. Si elle a été choisie dans les réglages, elle est respectée. */
  const webgl = () => { try { const g = document.createElement('canvas').getContext('webgl'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } };
  const flatOnly = () => !webgl() || A.store.get('quality') === 'eco' || !!(navigator.connection && navigator.connection.saveData);

  /* ---------- lecteur ---------- */
  let live = null;
  async function open() {
    if (live) return; live = {};
    try { await css(); } catch (e) { live = null; throw e; }
    await A.load('/js/media.js').catch(() => {});
    const back = document.activeElement, still = () => !A.motion(), rtl = A.lang === 'ar';
    const d = document.createElement('dialog'); d.className = 'cine'; d.id = 'cine'; d.setAttribute('aria-label', tx('name'));
    const canFs = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    d.innerHTML = `<div class="cn-box"><canvas class="cn-sky" aria-hidden="true"></canvas>
      <div class="cn-top"><span class="cn-ch"></span><button type="button" class="cn-skip"><span></span>${IC.skip}</button></div>
      <div class="cn-stage">${scenes().map((h, i) => `<section class="cn-sc s${i + 1}" aria-label="${esc((TX[A.lang] || TX.fr).ch[i])}" hidden>${h}</section>`).join('')}</div>
      <p class="cn-subs" aria-live="polite"><span></span></p>
      <div class="cn-ctl"><div class="cn-bar" dir="ltr">${'<i><b></b></i>'.repeat(N)}<input type="range" min="0" max="${TOTAL}" step="0.1" value="0" aria-label="${esc(tx('bar'))}"></div>
        <div class="cn-row"><button type="button" class="cn-play"></button><span class="cn-time" dir="ltr" aria-hidden="true"><b></b><span> / 0:${TOTAL}</span></span><span class="sp"></span>
        <label class="cn-cc"><span aria-hidden="true">CC</span><select aria-label="${esc(tx('subs'))}"><option value="">${esc(tx('off'))}</option><option value="fr">Français</option><option value="en">English</option><option value="ar">العربية</option></select></label>
        <button type="button" class="cn-snd" aria-pressed="false"></button>${canFs ? '<button type="button" class="cn-fs"></button>' : ''}</div></div></div>`;
    document.body.appendChild(d);
    const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)], box = $('.cn-box'), secs = $$('.cn-sc'), bars = $$('.cn-bar b'), range = $('.cn-bar input'), sub = $('.cn-subs span'), sel = $('.cn-cc select');
    const bPlay = $('.cn-play'), bSnd = $('.cn-snd'), bFs = $('.cn-fs'), bSkip = $('.cn-skip');
    const lab = (b, i, l) => { b.innerHTML = i; b.setAttribute('aria-label', l); b.title = l; };
    let T = 0, playing = true, cur = -1, raf = 0, last = 0, snd = null, sndOn = false, globe = null, flat = null, geo = null, stop = false, subKey = '';
    sel.value = SUBS[A.lang] ? A.lang : 'fr';

    /* les animations de la page, cachées par la présentation, sont suspendues puis rétablies */
    const held = [...A.loops]; held.forEach(f => A.loops.delete(f));

    const sky = makeSky($('.cn-sky')), els = {
      dr: $$('.cn-logo .dr'), st: $('.cn-logo .st'), logo: $('.cn-logo'), nm: $$('.cn-id h2 span'), job: $('.cn-job'), sub: $('.cn-id .cn-sub'), cities: $$('.cn-city'),
      th: $('.cn-tech h2'), li: $$('.cn-logos li'), dom: $$('.cn-dom li'), ph: $('.cn-projs h2'), cards: $$('.cn-cards article'), pk: $$('.pk').map(c => ({ c, l: c.dataset.l.split(',').map(Number) })), end: [...$('.cn-end').children]
    };
    const DO = [
      u => { els.dr.forEach((p, i) => { const q = ss(DRAW[i][0], DRAW[i][0] + DRAW[i][1], u); p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = 1 - q; p.style.visibility = q > .001 ? 'visible' : 'hidden'; });
        const q = out((u - 2.7) / .6); els.st.style.opacity = q; els.st.style.transform = `rotate(${(1 - q) * 180}deg) scale(${q})`; els.logo.style.transform = `scale(${.9 + .1 * ss(0, 4.5, u)})`; els.logo.style.setProperty('--g', ss(2.4, 3.6, u)); },
      u => { els.nm.forEach((e, i) => rev(e, u, .3 + i * .28, .8, { y: 46, s: 1.25 })); rev(els.job, u, 1.5, .7, { y: 24 }); rev(els.sub, u, 2.1, .7, { y: 18 }); },
      u => { geo.draw(u, still()); els.cities.forEach(e => { const k = e.dataset.c, p = geo.at(k), o = p.vis ? ss(k === 'nkc' ? 1.3 : 3.2, k === 'nkc' ? 1.8 : 3.7, u) : 0, w = e.offsetWidth, W = d.clientWidth;
          /* Rabat au-dessus de son point ; Nouakchott au-dessous, ou à côté quand l'écran est trop bas */
          e.dataset.pin = Math.round(p.x) + ',' + Math.round(p.y);
          const hh = e.offsetHeight, top = -e.parentElement.offsetTop, low = top + $('.cn-stage').clientHeight - hh - 4, side = k === 'nkc' && p.y + 22 > low;
          e.style.opacity = o; e.style.transform = `translate(${clamp(side ? (p.x - w - 24 >= 12 ? p.x - w - 24 : p.x + 20) : p.x - w / 2, 12, Math.max(12, W - w - 12))}px,${clamp(k === 'rba' ? p.y - hh - 30 : side ? p.y - hh / 2 : p.y + 22, top + 2, low)}px)`; }); },
      u => { rev(els.th, u, .15, .5, { y: 20 }); els.li.forEach((e, i) => { const an = i * 2.4; rev(e, u, .3 + i * .11, .75, { x: Math.cos(an) * 260, y: Math.sin(an) * 200, s: .2 }); }); els.dom.forEach((e, i) => rev(e, u, 1.9 + i * .16, .5, { y: 26 })); },
      u => { rev(els.ph, u, .15, .5, { y: 20 }); els.cards.forEach((e, i) => { rev(e, u, .3 + i * .28, .7, { y: 70, s: .86 }); e.classList.toggle('on', !still() && u > 1.4 + i && u < 2.4 + i); }); els.pk.forEach(({ c, l }, i) => { const q = still() ? .5 : (u * .7 + i * .21) % 1; c.setAttribute('cx', l[0] + (l[2] - l[0]) * q); c.setAttribute('cy', l[1] + (l[3] - l[1]) * q); }); },
      u => { els.end.forEach((e, i) => rev(e, u, .2 + i * .22, .7, { y: 30, s: i ? 1 : .4 })); }
    ];

    function pickGeo() {
      const g = globe || flat || (flat = makeFlat($('.cn-flat')));
      if (g === geo) return; geo = g; $('.cn-flat').hidden = !g.flat; $('.cn-globe canvas').hidden = !!g.flat;
    }
    function render() {
      const i = Math.min(N - 1, Math.floor(T / LEN)), u = T - i * LEN, calm = still();
      if (i !== cur) {
        const had = cur >= 0 && secs[cur].contains(document.activeElement);
        secs.forEach((s, k) => { s.hidden = k !== i; }); cur = i;
        if (i === 2) { pickGeo(); geo.fit(); }
        $('.cn-ch').textContent = `${i + 1}/${N} · ${(TX[A.lang] || TX.fr).ch[i]}`;
        if (had) bPlay.focus();
        if (snd && sndOn && playing) snd.scene(i);
        syncEnd();
      }
      sky.draw(T, calm);
      const fin = i < N - 1 ? 1 - ss(LEN - .4, LEN, u) : 1;
      secs[i].style.opacity = calm ? 1 : fin; secs[i].style.transform = calm || fin === 1 ? 'none' : `scale(${1 + .12 * (1 - fin)})`;
      DO[i](calm ? LEN - .5 : u);
      bars.forEach((b, k) => { b.style.transform = `scaleX(${clamp((T - k * LEN) / LEN)})`; });
      const sec = Math.floor(T); if (+range.value !== T) range.value = T;
      const tt = `0:${String(sec).padStart(2, '0')}`, tm = $('.cn-time'); if (tm.firstChild.textContent !== tt) { tm.firstChild.textContent = tt; range.setAttribute('aria-valuetext', tx('of', { a: sec, b: TOTAL, c: (TX[A.lang] || TX.fr).ch[i] })); }
      const k = sel.value + i; if (k !== subKey) { subKey = k; const s = SUBS[sel.value]; sub.parentElement.hidden = !s; if (s) { sub.lang = sel.value; sub.dir = sel.value === 'ar' ? 'rtl' : 'ltr'; sub.textContent = s[i]; } }
    }
    function syncEnd() { bSkip.firstChild.textContent = tx(cur === N - 1 ? 'close' : 'skip'); }
    function syncPlay() { const end = T >= TOTAL; lab(bPlay, end ? IC.replay : playing ? IC.pause : IC.play, tx(end ? 'replay' : playing ? 'pause' : 'play')); box.classList.toggle('paused', !playing && !end); }
    function frame(n) {
      raf = 0; if (stop) return;
      if (playing) { T = Math.min(TOTAL, T + clamp((n - last) / 1000, 0, .25)); if (T >= TOTAL) { playing = false; syncPlay(); syncSnd(); } }
      last = n; render(); if (playing) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && !stop) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const syncSnd = () => { lab(bSnd, sndOn ? IC.snd : IC.mute, tx(sndOn ? 'sndOff' : 'snd')); bSnd.setAttribute('aria-pressed', sndOn); if (snd) snd.on(sndOn && playing); };
    function setPlay(v) { if (v && T >= TOTAL) T = 0; playing = v; syncPlay(); syncSnd(); kick(); }
    function seek(v) { T = clamp(v, 0, TOTAL); if (T >= TOTAL) playing = false; syncPlay(); syncSnd(); kick(); }
    const toggle = () => setPlay(!playing);
    const isFs = () => document.fullscreenElement || document.webkitFullscreenElement;
    /* un <dialog> ne peut pas passer lui-même en plein écran : c'est la boîte intérieure qui y passe */
    const fs = () => { const r = isFs() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (box.requestFullscreen || box.webkitRequestFullscreen).call(box); if (r && r.catch) r.catch(() => {}); };
    const syncFs = () => { if (bFs) lab(bFs, isFs() ? IC.fsOff : IC.fs, tx(isFs() ? 'fsOff' : 'fs')); };
    const setSnd = () => { if (!snd) snd = makeSound(); if (!snd) return; sndOn = !sndOn; syncSnd(); if (sndOn && playing) snd.scene(cur); };

    bPlay.addEventListener('click', toggle); bSnd.addEventListener('click', setSnd); if (bFs) bFs.addEventListener('click', fs); bSkip.addEventListener('click', () => d.close());
    range.addEventListener('input', () => seek(+range.value)); sel.addEventListener('change', () => { render(); });
    $('.cn-stage').addEventListener('click', e => { if (!e.target.closest('a,button')) toggle(); });
    /* aller vers un lien : la présentation se met en pause */
    d.addEventListener('click', e => { if (e.target.closest('a') && playing) setPlay(false); });
    d.addEventListener('keydown', e => {
      if (e.target === sel || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase(), free = !e.target.closest('button,a');
      if (k === ' ' && free || k === 'k') { e.preventDefault(); toggle(); }
      else if (k === 'f' && bFs) { e.preventDefault(); fs(); } else if (k === 'm') { e.preventDefault(); setSnd(); }
      else if (k === 'arrowright' || k === 'arrowleft') { e.preventDefault(); seek(T + (k === 'arrowright' ? 5 : -5)); }
    });
    const vis = () => { if (document.hidden && playing) setPlay(false); };
    const fit = () => { sky.fit(); if (geo && cur === 2) geo.fit(); if (!playing) kick(); };
    const mo = () => kick(), th = () => { sky.fit(); kick(); };
    const fsEv = () => { syncFs(); fit(); };
    document.addEventListener('visibilitychange', vis); document.addEventListener('fullscreenchange', fsEv); document.addEventListener('webkitfullscreenchange', fsEv); addEventListener('motionchange', mo); addEventListener('themechange', th);
    const ro = new ResizeObserver(fit); ro.observe(box);
    d.addEventListener('close', () => {
      stop = true; cancelAnimationFrame(raf); ro.disconnect(); if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      document.removeEventListener('visibilitychange', vis); document.removeEventListener('fullscreenchange', fsEv); document.removeEventListener('webkitfullscreenchange', fsEv); removeEventListener('motionchange', mo); removeEventListener('themechange', th);
      if (globe) globe.dispose(); if (snd) snd.close(); held.forEach(f => A.loops.add(f)); A.startTicker(); document.documentElement.classList.remove('cine-on');
      live = null; setTimeout(() => d.remove(), 60); if (back && back.focus) back.focus({ preventScroll: true });
    }, { once: true });

    document.documentElement.classList.add('cine-on'); d.showModal(); bPlay.focus(); sky.fit(); syncPlay(); syncSnd(); syncFs(); render(); kick();
    live = { d, seek, setPlay, get T() { return T; }, get playing() { return playing; }, get geo() { return geo && (geo.flat ? 'flat' : '3d'); }, get ready3d() { return !!globe; } };
    if (!flatOnly()) {
      const small = A.coarse || innerWidth < 700, t = n => img(`/assets/textures/${n}-2048.jpg`);
      Promise.all([A.three(), t('earth'), t('spec').catch(() => null), small ? null : t('clouds').catch(() => null)])
        .then(([THREE, ...im]) => { if (stop || cur === 2) return; const cv = $('.cn-globe canvas'); globe = makeGlobe(cv, THREE, im); if (globe) { cv.addEventListener('webglcontextlost', () => { if (stop) return; globe = null; if (cur === 2) { pickGeo(); geo.fit(); kick(); } }); } })
        .catch(() => {});   /* hors ligne ou WebGL absent : la carte plate prend le relais */
    }
  }
  window.Cinema = { open, get live() { return live; } };
})();
