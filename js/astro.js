/* Astronaute : ancré dans un coin, il ne suit plus le curseur.
   - Il se déplace de lui-même vers l'autre coin, ou se réduit, s'il recouvre un bouton, un lien ou un champ.
   - Ses commandes permettent de le masquer ou de changer de côté (réactivation : Réglages ou pied de page).
   - Un clic ouvre l'assistant SEYID AI (js/assistant.js, chargé seulement à ce moment-là). */
(() => {
  const A = window.APP, { t, $, motion, isRec, coarse } = A;
  const el = $('#astro'), bub = $('#bubble'), body = document.body;
  if (!el) return;
  let bt = 0;
  const SMALL = matchMedia('(max-width:860px)');

  const interactiveUnder = side => {
    const r = el.getBoundingClientRect(), w = r.width || 60, h = r.height || 70;
    const x0 = side === 'left' ? 12 : innerWidth - w - 12, y0 = innerHeight - h - 12;
    const pts = [[x0 + w * .5, y0 + h * .5], [x0 + 6, y0 + 6], [x0 + w - 6, y0 + 6], [x0 + 6, y0 + h - 6], [x0 + w - 6, y0 + h - 6]];
    const prev = el.style.pointerEvents; el.style.pointerEvents = 'none'; bub.style.pointerEvents = 'none';
    const hit = pts.some(([x, y]) => { const e = document.elementFromPoint(x, y); return e && e.closest('a,button,input,textarea,select,label,summary,[role="button"],canvas#earth,.ide,.dl-stage,#gc'); });
    el.style.pointerEvents = prev; bub.style.pointerEvents = '';
    return hit;
  };
  /* esquive : côté préféré, sinon l'autre, sinon réduit */
  const dodge = () => {
    if (body.classList.contains('astro-off') || body.classList.contains('chat-open')) return;
    const pref = body.classList.contains('astro-left') ? 'left' : 'right', other = pref === 'left' ? 'right' : 'left';
    let side = pref, min = false;
    /* sur téléphone, js/mobile.js s'en charge : il l'efface au lieu de le déplacer */
    if (!SMALL.matches && interactiveUnder(pref)) { if (!interactiveUnder(other)) side = other; else min = true; }
    el.dataset.side = side; el.classList.toggle('mini', min);
  };
  let dq = 0; const schedule = () => { clearTimeout(dq); dq = setTimeout(dodge, 140); };
  addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule);
  addEventListener('astrochange', schedule); addEventListener('load', () => setTimeout(dodge, 300));
  new MutationObserver(schedule).observe(document.querySelector('main'), { childList: true, subtree: true });

  const say = (msg, ms = 4200) => {
    if (body.classList.contains('astro-off')) return;
    bub.textContent = msg; bub.classList.add('on'); A.tone(660, 990, .15, .04, 'triangle');
    clearTimeout(bt); bt = setTimeout(() => bub.classList.remove('on'), ms);
  };
  bub.addEventListener('click', () => bub.classList.remove('on'));

  const openChat = () => {
    bub.classList.remove('on');
    A.load('/js/assistant.js').then(() => window.SeyidAI && SeyidAI.open()).catch(() => say(t('ai.loadErr')));
  };
  el.querySelector('.astro-btn').addEventListener('click', openChat);
  el.querySelector('[data-astro="hide"]').addEventListener('click', () => { A.setAstro('hidden'); });
  el.querySelector('[data-astro="side"]').addEventListener('click', () => { A.setAstro(body.classList.contains('astro-left') ? 'right' : 'left'); });
  document.addEventListener('click', e => { if (e.target.closest('[data-astro-show]')) { e.preventDefault(); A.setAstro('right'); setTimeout(() => say(t('ai.back')), 300); } });

  /* un seul message d'accueil, sur ordinateur, à la première page vue de la session */
  let greeted = false; try { greeted = sessionStorage.getItem('astro-salut') === '1'; sessionStorage.setItem('astro-salut', '1'); } catch (e) {}
  if (!greeted && !coarse) setTimeout(() => { if (!isRec() && !$('#launch') && !interactiveUnder(el.dataset.side || 'right')) say(t('ai.hello'), 5200); }, 6000);
  /* il réagit au saut hyperespace */
  addEventListener('hyperespace', () => { if (!interactiveUnder(el.dataset.side || 'right')) say(t('fx.astro'), 2600); });
  A.onLang(() => { el.querySelector('.astro-btn').setAttribute('aria-label', t('ai.open')); });
})();
