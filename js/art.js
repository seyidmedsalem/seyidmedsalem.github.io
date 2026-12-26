/* « Le trait » : la touche d'art du site.
   1. Dunes de soie : des lignes d'or calculées en direct, qui ondulent lentement, un reflet qui glisse dessus, une petite caravane. Elles se soulèvent près de la souris ou du doigt.
   2. Dessins des projets : ils se tracent en arrivant à l'écran, puis vivent doucement tant qu'ils sont visibles.
   Rien ne tourne hors de l'écran. Avec les animations réduites : dunes fixes et dessins complets. */
(() => {
  const A = window.APP, root = document.documentElement;
  if (!A) return;
  const go = () => A.motion() && !matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- 1. dunes ---------- */
  const box = A.$('.dunes');
  if (box) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d'); box.append(cv);
    let W = 0, H = 0, N = 0, S = 1, sky = [0, 0, 0], land = [0, 0, 0], pale = false, seen = true, raf = 0, last = 0, t = 0;
    let mx = -1e4, my = 0, tx = -1e4, force = 0, want = 0, gust = 0, sy = scrollY;
    const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (a, o = 1) => `rgb(${a.map(Math.round).join(' ')}/${o})`;
    const rgb = s => { const m = (s.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return m.length > 3 ? { v: m.slice(0, 3), a: m[3] } : { v: m.slice(0, 3), a: 1 }; };
    const colours = () => {
      pale = root.dataset.theme === 'lunar';
      sky = rgb(getComputedStyle(document.body).backgroundColor).v; if (!pale && rgb(getComputedStyle(document.body).backgroundColor).a === 0) sky = [0, 0, 0];
      const n = box.nextElementSibling, b = n && rgb(getComputedStyle(n).backgroundColor); land = b ? mix(sky, b.v, b.a) : sky;
    };
    const size = () => {
      const r = Math.min(2, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight; if (!W || !H) return;
      cv.width = Math.round(W * r); cv.height = Math.round(H * r); c.setTransform(r, 0, 0, r, 0, 0); N = W < 700 ? 30 : 46; S = Math.max(620, Math.min(W, 1500));
    };
    /* profil d'une dune : pente douce au vent, crête nette, versant raide */
    const crest = u => { const v = u + .38 * Math.sin(2 * u); return 1 - Math.pow(Math.abs(Math.sin(v)), .86); };
    const height = (x, d) => {
      const w = (x - W / 2) / S, a = H * .27, o = .07 * Math.sin(t * .23 + d * 2.4);
      let h = a * ((1 - .45 * d) * crest(w * 2.3 + d * 1.25 + .95 + o) + .42 * crest(w * 4.1 - d * 1.7 + 2.2 - o)) + H * .012 * Math.sin(w * 7 + d * 5 - t * .55) + H * .006 * Math.sin(w * 13 - d * 8 + t * .4);
      const k = (x - mx) / (W < 700 ? 70 : 130), v = (H * (.36 + .66 * d) - my) / (H * .5);
      h += force * 30 * Math.exp(-k * k - v * v) + gust * 7 * Math.sin(w * 9 - t * 3 + d * 6);
      return h;
    };
    const Y = (x, d) => H * (.42 + .66 * Math.pow(d, 1.12)) - height(x, d);

    /* caravane : un marcheur et trois dromadaires, à peine plus hauts qu'une lettre */
    const camel = new Path2D('M-14-16C-14-20-10-21.5-6-21.5C-4-27.5 1.500-28.500 3.500-21.500C7-21.200 9.500-19.500 11.500-18.500C14.500-17.500 15.600-21 16.300-25C16.900-28.600 18.600-30.300 21.300-30.200L25.600-29.200C26.800-28.700 26.600-27 25.200-26.900L21.200-26.200C20.600-20 19-14 13-12.500C6-10.700-6-10.700-11-12C-13-12.700-14-14-14-16Z');
    const robe = new Path2D('M-1.800-17C-4-15.500-5.200-6-5.600-1.200L5-1.200C4.800-7 3.600-15.500 1.800-17Z');
    const caravan = (d, ink) => {
      const dir = document.dir === 'rtl' ? 1 : -1, k = W < 700 ? .62 : .86, span = W + 340, p = ((t * 9 + W * .42) % span) - 170;
      [0, 44, 88, 130].forEach((off, i) => {
        const x = dir < 0 ? W - p + off * k : p - off * k; if (x < -50 || x > W + 50) return;
        const y = Y(x, d), a = Math.atan2(Y(x + 7, d) - Y(x - 7, d), 14) * .7, s = Math.sin(t * 2.6 + i * 1.3);
        c.save(); c.translate(x, y + 1); c.rotate(a); c.scale(dir * k, k); c.lineCap = 'round';
        if (!i) { c.fillStyle = pale ? '#2f6fae' : '#7db4e8'; c.fill(robe); c.fillStyle = ink; c.beginPath(); c.arc(.4, -19.400, 2.300, 0, 7); c.fill(); }
        else {
          c.strokeStyle = c.fillStyle = ink; c.lineWidth = 1.500; c.translate(0, -Math.abs(s) * .5); c.fill(camel); c.beginPath();
          [[-10, s], [-7.500, -s], [9, -s], [11.500, s]].forEach(([lx, m]) => { c.moveTo(lx, -13); c.lineTo(lx + m * 1.200, -6.500); c.lineTo(lx + m * 2.600, 0); }); c.moveTo(-14, -16); c.quadraticCurveTo(-17, -13, -16.300, -9); c.stroke();
        }
        c.restore();
      });
    };
    /* grains de sable emportés par le vent */
    const grains = Array.from({ length: 46 }, () => ({ x: Math.random(), d: Math.random(), v: .4 + Math.random(), p: Math.random() * 6 }));

    const draw = () => {
      if (!W || !H) return; c.clearRect(0, 0, W, H);
      const far = pale ? [196, 150, 72] : [246, 212, 148], near = pale ? [126, 82, 26] : [178, 128, 58], shine = pale ? [92, 56, 12] : [255, 250, 236], step = Math.max(5, W / 170), road = Math.round(N * .3), K = 16;
      for (let i = 0; i < N; i++) {
        const d = i / (N - 1), ink = mix(far, near, d), pts = []; for (let x = -step; x <= W + step; x += step) pts.push([x, Y(x, d)]);
        c.beginPath(); c.moveTo(-step, H + 4); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(W + step, H + 4); c.closePath(); c.fillStyle = css(mix(sky, land, Math.min(1, d * 1.500))); c.fill();
        /* lumière : le versant au soleil brille, l'autre reste dans l'ombre ; par-dessus, un reflet glisse lentement comme sur de la soie */
        const g = c.createLinearGradient(0, 0, W, 0), p = ((t * .05 + d * .34 + .2) % 1.500) - .25, fade = 1 - .5 * Math.pow(d, 3);
        for (let j = 0; j <= K; j++) {
          const u = j / K, x = u * W, sl = (Y(x - 9, d) - Y(x + 9, d)) / 18, lit = .5 + .5 * Math.tanh(sl * 4.500), q = (u - p) / .11, sh = Math.exp(-q * q);
          g.addColorStop(u, css(mix(ink, shine, sh * .85), Math.min(1, ((pale ? .38 : .2) + .6 * lit) * fade + sh * .5)));
        }
        c.beginPath(); pts.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineWidth = .7 + d * .5; c.strokeStyle = g; c.stroke();
        if (i === road) caravan(d, css(pale ? [84, 52, 20] : [255, 236, 204]));
      }
      /* le bas se fond dans la section suivante : la dune en devient le sol */
      const f = c.createLinearGradient(0, H * .72, 0, H); f.addColorStop(0, css(land, 0)); f.addColorStop(1, css(land)); c.fillStyle = f; c.fillRect(0, H * .72, W, H * .28 + 1);
      if (go()) { c.fillStyle = css(pale ? [160, 112, 44] : [255, 232, 190], .7); grains.forEach(g => { const x = g.x * (W + 40) - 20, y = Y(x, g.d) - 3 - 5 * Math.abs(Math.sin(t * g.v + g.p)); c.fillRect(x, y, 1.300, 1.300); }); }
    };
    const frame = n => {
      raf = 0; if (!seen || document.hidden || !go()) { draw(); return; }
      raf = requestAnimationFrame(frame); if (n - last < 30) return;
      const dt = Math.min(.06, (n - last) / 1000); last = n; t += dt;
      mx += (tx - mx) * .12; force += (want - force) * .06; gust *= .95;
      grains.forEach(g => { g.x += dt * .035 * g.v * (1 + gust * 3) * (document.dir === 'rtl' ? 1 : -1); if (g.x < 0) g.x = 1; if (g.x > 1) g.x = 0; });
      draw();
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    new ResizeObserver(() => { size(); colours(); draw(); kick(); }).observe(box);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(); }).observe(box);
    new MutationObserver(() => setTimeout(() => { colours(); draw(); kick(); }, 60)).observe(root, { attributes: true, attributeFilter: ['data-theme', 'dir'] });
    new MutationObserver(kick).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', kick);
    addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = box.getBoundingClientRect(), y = e.clientY - r.top; tx = e.clientX - r.left; my = y; if (force < .02) mx = tx; want = y > -40 && y < r.height + 20 ? 1 : 0; }, { passive: true });
    document.addEventListener('pointerleave', () => { want = 0; });
    /* au doigt : la soie suit le contact, sans jamais retenir le défilement (écouteurs passifs) */
    addEventListener('touchmove', e => { const q = e.touches[0], r = box.getBoundingClientRect(), y = q.clientY - r.top; if (y < -40 || y > r.height + 20) { want = 0; return; } tx = q.clientX - r.left; my = y; if (force < .02) mx = tx; want = 1; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(n => addEventListener(n, () => { want = 0; }, { passive: true }));
    addEventListener('scroll', () => { const d = Math.abs(scrollY - sy); sy = scrollY; if (seen) gust = Math.min(1, gust + d / 700); }, { passive: true });
  }

  /* ---------- 2. dessins et frise : se tracent à l'arrivée, puis vivent tant qu'ils sont visibles ---------- */
  if ('IntersectionObserver' in window) {
    const own = new WeakMap();
    const io = new IntersectionObserver(es => es.forEach(({ target, isIntersecting: on }) => {
      const s = own.get(target), ok = go(); if (!s) return;
      if (on && !s.dataset.drawn) { s.dataset.drawn = 1; if (ok) { s.classList.add('draw'); setTimeout(() => s.classList.remove('draw', 'wait'), 2300); } }
      if (!ok) s.classList.remove('wait');
      s.classList.toggle('live', on && ok);
    }), { threshold: .4 });
    const scan = () => A.$$('.art:not([data-a]),.frise:not([data-a])').forEach(s => { s.dataset.a = 1; if (go()) s.classList.add('wait'); const h = s.closest('.shot') || s; own.set(h, s); io.observe(h); });
    let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; scan(); }); }).observe(A.$('main') || document.body, { childList: true, subtree: true });
    scan();
  }

  /* ---------- 3. relief : la carte s'incline vers la souris et un reflet la suit (souris uniquement) ---------- */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let cur = null;
    const off = () => { if (cur) { cur.style.removeProperty('--rx'); cur.style.removeProperty('--ry'); cur.classList.remove('tilt'); cur = null; } };
    document.addEventListener('pointermove', e => {
      const s = e.target.closest?.('.lineup .shot'); if (s !== cur) off(); if (!s || !go()) return; cur = s;
      const r = s.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      s.classList.add('tilt'); s.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2) + 'deg'); s.style.setProperty('--ry', ((x - .5) * 9).toFixed(2) + 'deg'); s.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); s.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    }, { passive: true });
    document.addEventListener('pointerleave', off); addEventListener('scroll', off, { passive: true });
  }
})();
