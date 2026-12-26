/* Expérience mobile :
   - barre de navigation inférieure (page active, pastille animée) ;
   - bouton « retour » du téléphone : ferme d'abord la fenêtre ouverte (menu, réglages, recherche, assistant, plein écran, jeu) ;
   - fermeture des fenêtres en touchant le fond ;
   - accordéons pour les contenus longs (petits écrans seulement ; les fiches projet en ont déjà) ;
   - clavier virtuel : la barre et l'astronaute s'effacent, le panneau de l'assistant reste au-dessus du clavier ;
   - astronaute effacé pendant le défilement pour ne jamais couvrir un bouton. */
(function () {
  const A = window.APP, body = document.body;
  const M = matchMedia('(max-width:860px),(max-height:500px) and (pointer:coarse)');
  const SMALL = matchMedia('(max-width:860px)');

  /* ---------- barre inférieure ---------- */
  const bar = document.querySelector('.tabbar');
  const ORDER = ['home', 'projects', 'explorer', 'contact'];
  function setActive(i) {
    if (!bar) return;
    bar.querySelectorAll('a').forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (i >= 0) { bar.dataset.i = i; bar.style.setProperty('--i', i); } else { delete bar.dataset.i; }
  }
  if (bar) {
    const sec = body.dataset.sec, path = location.pathname;
    /* la page d'accueil, une fiche projet, un laboratoire… : chaque page rejoint son onglet */
    setActive(path === '/' || path === '/index.html' ? 0 : ORDER.indexOf(sec === 'labs' || sec === 'more' ? 'explorer' : sec));
    bar.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a) return;
      const i = [...bar.querySelectorAll('a')].indexOf(a);
      if (a.getAttribute('aria-current') === 'page' && a.pathname === location.pathname) { e.preventDefault(); scrollTo({ top: 0, behavior: A.motion() ? 'smooth' : 'auto' }); return; }
      setActive(i);   /* la pastille glisse tout de suite, la page suit */
    });
  }

  /* ---------- couches ouvertes et bouton retour ---------- */
  const layers = [];
  let ignorePop = 0, leaving = false;
  function opened(key, close) {
    if (layers.some(l => l.key === key)) return;
    layers.push({ key, close });
    history.scrollRestoration = 'manual';   /* le retour vers cette entrée ne doit pas déplacer la page */
    history.pushState({ layer: key }, '');
  }
  function closed(key) {
    const i = layers.findIndex(l => l.key === key); if (i < 0) return;
    layers.splice(i, 1);
    /* fermée par un bouton : on retire l'entrée d'historique ajoutée à l'ouverture */
    if (!leaving && history.state && history.state.layer === key) { ignorePop++; history.back(); }
  }
  addEventListener('popstate', () => {
    if (!layers.length || layers.length === 1 && !ignorePop) setTimeout(() => { if (!layers.length) history.scrollRestoration = 'auto'; });
    if (ignorePop) { ignorePop--; return; }
    const top = layers.pop(); if (top) top.close();
  });
  /* un lien vers une autre page depuis une fenêtre ouverte : ne pas annuler la navigation */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.origin === location.origin && a.pathname === location.pathname && a.search === location.search) return;
    leaving = true; setTimeout(() => { leaving = false; }, 1500);
  }, true);
  addEventListener('pagehide', () => { leaving = true; });
  addEventListener('pageshow', e => { if (e.persisted) { leaving = false; layers.length = 0; } });

  const watchDialog = d => {
    if (d.__mw) return; d.__mw = 1;
    const key = 'dlg:' + (d.id || d.className || 'x');
    new MutationObserver(() => d.open ? opened(key, () => d.open && d.close()) : closed(key)).observe(d, { attributes: true, attributeFilter: ['open'] });
    if (d.open) opened(key, () => d.close());
    /* toucher le fond (en dehors de la boîte) ferme la fenêtre */
    d.addEventListener('click', e => {
      if (e.target !== d || !d.open || !e.clientX && !e.clientY) return;   /* clic clavier (Entrée) : coordonnées nulles */
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
  };
  document.querySelectorAll('dialog').forEach(watchDialog);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'DIALOG') watchDialog(n); n.querySelectorAll && n.querySelectorAll('dialog').forEach(watchDialog); }))).observe(body, { childList: true, subtree: true });

  /* menu secondaire, plein écran des simulations */
  let wasMenu = false, wasFs = false;
  new MutationObserver(() => {
    const menu = body.classList.contains('menu-open');
    if (menu !== wasMenu) { wasMenu = menu; menu ? opened('menu', () => A.setMenu && A.setMenu(false)) : closed('menu'); }
    const fs = body.classList.contains('pseudo-fs');
    if (fs !== wasFs) { wasFs = fs; fs ? opened('fs', () => { const b = document.querySelector('[data-fullscreen]'); if (b && body.classList.contains('pseudo-fs')) b.click(); }) : closed('fs'); }
  }).observe(body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('fullscreenchange', () => document.fullscreenElement ? opened('nfs', () => document.fullscreenElement && document.exitFullscreen()) : closed('nfs'));
  const game = document.getElementById('game');
  if (game) new MutationObserver(() => game.hidden ? closed('game') : opened('game', () => { const x = document.getElementById('gx'); x ? x.click() : (game.hidden = true); })).observe(game, { attributes: true, attributeFilter: ['hidden'] });

  /* ---------- glisser vers le bas pour fermer un panneau (assistant, réglages) ---------- */
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !M.matches) return;
    const head = e.target.closest('.ai-head,.sheet-head'); if (!head || e.target.closest('button,a,input')) return;
    const dlg = head.closest('dialog'), box = head.closest('.ai-box') || dlg; if (!dlg || !dlg.open) return;
    const y0 = e.clientY; let dy = 0;
    const move = ev => { dy = Math.max(0, ev.clientY - y0); box.style.transition = 'none'; box.style.transform = `translateY(${dy}px)`; };
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      box.style.transition = ''; box.style.transform = '';
      if (dy > 90) dlg.close();
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });

  /* ---------- clavier virtuel ---------- */
  const isField = el => el && (el.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea,select,[contenteditable=true]'));
  document.addEventListener('focusin', e => { if (M.matches && isField(e.target)) body.classList.add('kb-open'); });
  document.addEventListener('focusout', e => { if (isField(e.target)) setTimeout(() => { if (!isField(document.activeElement)) body.classList.remove('kb-open'); }, 120); });
  /* le panneau de l'assistant suit la partie visible de l'écran (au-dessus du clavier) */
  const vv = window.visualViewport;
  if (vv) {
    const fit = () => {
      const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty('--kb', kb + 'px');
      document.documentElement.style.setProperty('--vvh', vv.height + 'px');
    };
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit();
  }

  /* ---------- astronaute : effacé pendant le défilement, et dès qu'il recouvre un élément cliquable ---------- */
  const astroBtn = document.querySelector('#astro .astro-btn');
  const CLICKABLE = 'a[href],button,input,select,textarea,summary,label,[role=button],[role=tab],[tabindex]:not([tabindex="-1"])';
  function dodge() {
    if (!astroBtn) return;
    if (!M.matches) { body.classList.remove('astro-dodge'); return; }
    const r = astroBtn.getBoundingClientRect(); if (!r.width) return;
    const pts = [[.5, .5], [.15, .15], [.85, .15], [.15, .85], [.85, .85], [.5, .1], [.5, .9]];
    const hit = pts.some(([x, y]) => document.elementsFromPoint(r.left + r.width * x, r.top + r.height * y)
      .some(el => !el.closest('#astro') && el.closest(CLICKABLE) && !el.closest('.tabbar')));
    body.classList.toggle('astro-dodge', hit);
  }
  let st = 0;
  addEventListener('scroll', () => {
    if (!M.matches) return;
    if (!body.classList.contains('scrolling')) body.classList.add('scrolling');
    clearTimeout(st); st = setTimeout(() => { body.classList.remove('scrolling'); dodge(); }, 650);
  }, { passive: true });
  addEventListener('resize', () => { clearTimeout(st); st = setTimeout(dodge, 300); });
  addEventListener('load', () => setTimeout(dodge, 400));
  document.addEventListener('click', () => setTimeout(dodge, 450));
  setTimeout(dodge, 1200);

  /* ---------- accordéons des contenus longs (petits écrans) ---------- */
  const acc = (summaryNodes, bodyNodes, open, cls) => {
    const d = document.createElement('details'); d.className = 'm-acc' + (cls ? ' ' + cls : ''); d.open = !!open;
    const s = document.createElement('summary'); summaryNodes.forEach(n => s.appendChild(n));
    const b = document.createElement('div'); b.className = 'm-acc-body'; bodyNodes.forEach(n => b.appendChild(n));
    d.append(s, b); return d;
  };
  function applyAcc() {
    if (!SMALL.matches) return;
    /* modules du Master : un semestre par accordéon, le semestre en cours ouvert */
    document.querySelectorAll('#sems .sem:not([data-acc])').forEach(sem => {
      const head = sem.querySelector('header'), list = sem.querySelector('ul'); if (!head || !list) return;
      sem.dataset.acc = 1;
      const d = acc([head], [list], !!head.querySelector('.now'), 'sem-acc'); sem.appendChild(d);
    });
  }
  /* filtrer les modules par domaine : on ouvre tous les semestres pour montrer le résultat */
  document.addEventListener('click', e => { if (e.target.closest('#mfilters button')) document.querySelectorAll('#sems details.m-acc').forEach(d => { d.open = true; }); });
  /* Data Lab : la mention « démonstrations pédagogiques » est raccourcie sur mobile, un toucher l'affiche en entier */
  const tr = document.querySelector('#datalab-page .truth');
  if (tr) {
    tr.setAttribute('tabindex', '0'); tr.setAttribute('role', 'button'); tr.setAttribute('aria-expanded', 'false');
    const tg = () => { if (!M.matches) return; const o = tr.classList.toggle('open'); tr.setAttribute('aria-expanded', o); };
    tr.addEventListener('click', tg); tr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } });
  }
  const main = document.getElementById('main');
  let at = 0;
  if (main) new MutationObserver(() => { clearTimeout(at); at = setTimeout(applyAcc, 60); }).observe(main, { childList: true, subtree: true });
  applyAcc();
  /* retour à un grand écran : tout redevient visible */
  SMALL.addEventListener('change', () => { if (!SMALL.matches) document.querySelectorAll('details.m-acc').forEach(d => { d.open = true; }); else applyAcc(); });

  A.mobile = { setActive, layers };
})();
