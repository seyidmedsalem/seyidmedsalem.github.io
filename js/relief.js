/* Relief des titres : la tranche des lettres change d'angle avec la hauteur du titre à l'écran et la position de la souris, comme si on regardait un objet.
   Seuls les titres visibles sont recalculés, une fois par image au plus. Animations réduites : relief fixe. */
(() => {
  const A = window.APP; if (!A || !('IntersectionObserver' in window)) return;
  const live = () => A.motion() && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const seen = new Set(), was = new WeakMap(), hero = document.querySelector('.ouv h1');
  let mx = 0, my = 0, ax = 0, ay = 0, raf = 0;
  const set = (e, k, v) => { const o = was.get(e) || {}, q = Math.round(v * 25) / 25; if (o[k] === q) return; o[k] = q; was.set(e, o); e.style.setProperty(k, q); };
  const tick = () => {
    raf = 0; if (!live()) { seen.forEach(e => ['--rl', '--rt', '--px', '--py'].forEach(k => e.style.removeProperty(k))); return; }
    ax += (mx - ax) * .14; ay += (my - ay) * .14; const h = innerHeight, w = innerWidth;
    [...seen].map(e => [e, e.getBoundingClientRect()]).forEach(([e, r]) => { const y = Math.max(-1, Math.min(1, ((r.top + r.height / 2) - h / 2) / (h / 2))), x = Math.max(-1, Math.min(1, ((r.left + Math.min(r.width, w) / 2) - w / 2) / (w / 2))); set(e, '--rl', .42 - x * .35 - ax * .75); set(e, '--rt', .95 - y * .5 - ay * .3); });
    if (hero && seen.has(hero)) { set(hero, '--px', ax); set(hero, '--py', ay); }
    if (Math.abs(mx - ax) + Math.abs(my - ay) > .01) kick();
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); kick(); });
  document.querySelectorAll('main h1,.band>.wrap>h2,.act-t h2,.cp-h h2,.co-h h2,#labo h2,.cx h2,.pj-t h3,.cir .end time,.hum b').forEach(e => io.observe(e));
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick, { passive: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; kick(); }, { passive: true });
  new MutationObserver(kick).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
