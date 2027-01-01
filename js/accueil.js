/* Accueil en une page : logo, thème et menu flottants, menu plein écran, ancres, et les parties écrites à partir de content-v3.js.
   La page se parcourt au défilement naturel ; rien ici ne le retient. */
(() => {
  const A = window.APP, TH = window.THEMES, K = window.CONTENT; if (!A) return;
  const { $, $$, t, L, esc } = A, root = document.documentElement, body = document.body, motion = () => A.motion();

  /* ---------- thème : le bouton annonce ce qu'il va faire ; le choix est enregistré comme dans les réglages ---------- */
  const tb = $('#themeT'), themeLabel = () => tb.setAttribute('aria-label', t(TH.name === 'lunar' ? 'nav.toDark' : 'nav.toLight'));
  tb.addEventListener('click', () => {
    const go = () => TH.set(TH.name === 'lunar' ? 'deep' : 'lunar');
    /* fondu court de toute la page quand le navigateur sait le faire ; sinon, changement immédiat */
    if (document.startViewTransition && motion()) { root.classList.add('vt-theme'); const v = document.startViewTransition(go); v.finished.finally(() => root.classList.remove('vt-theme')); ['ready', 'updateCallbackDone'].forEach(k => v[k].catch(() => {})); } else go();
  });
  addEventListener('themechange', themeLabel); A.onLang(themeLabel);

  /* ---------- menu plein écran ---------- */
  const menu = $('#menu'), btn = $('#menuB'), rest = [$('#main'), $('.foot'), $('.skip-link')].filter(Boolean), links = $$('#links a'); let open = false, back = true;
  const liste = $('#links');
  const menuLabel = () => btn.setAttribute('aria-label', t(open ? 'nav.close' : 'nav.menu'));
  const setMenu = on => {
    if (on === open) return; open = on;
    root.classList.toggle('mx-on', on); body.classList.toggle('menu-open', on);   /* mobile.js suit « menu-open » : le geste retour ferme le menu */
    menu.inert = !on; rest.forEach(e => { e.inert = on; }); btn.setAttribute('aria-expanded', on); menuLabel();
    if (on) fil.ouvre(); else { fil.ferme(); window.DESERT?.voyage?.(); }
    if (on) { back = true; (links.find(a => a.classList.contains('on')) || links[0]).focus({ preventScroll: true }); } else if (back) btn.focus({ preventScroll: true });
  };
  A.setMenu = setMenu; A.onLang(menuLabel);
  /* Le fil : les cinq mots y sont posés. La souris ou le doigt glisse dessus, la perle suit, le mot visé grandit, le fil ploie sous lui,
     et la caméra traverse le site au même endroit. x va de 0 (accueil) à 4 (contact). */
  const fil = (() => {
    const nav = $('.mx-n'), svg = $('.mx-f'), [pale, vif] = svg.querySelectorAll('path'), perle = svg.lastElementChild, points = svg.querySelector('g'), N = links.length, debout = matchMedia('(max-width:560px),(max-width:700px) and (orientation:portrait)');
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lisse = v => (v = clamp(v, 0, 1)) * v * (3 - 2 * v), ici = () => Math.max(0, links.findIndex(a => a.classList.contains('on')));
    points.innerHTML = '<circle/>'.repeat(N); const P = [...points.children];
    let c = [], long = 0, base = 0, x = 0, v = 0, but = 0, creux = 0, vc = 0, raf = 0, av = 0, decor = null;
    const mesure = () => {
      const r = svg.getBoundingClientRect(), D = debout.matches, b = links.map(a => a.getBoundingClientRect()), fm = parseFloat(getComputedStyle(links[0]).fontSize);
      c = b.map(q => D ? q.top + q.height / 2 - r.top : q.left + q.width / 2 - r.left); long = D ? r.height : r.width; base = D ? nav.getBoundingClientRect().left - r.left + 12 : r.height - (innerHeight <= 520 ? 26 : 34);
      /* le mot visé grandit, mais ne touche jamais ses voisins */
      const k0 = clamp((D ? 23 : 21) / fm, .3, .62), L = links.map(a => a.firstElementChild.offsetWidth), k1 = D ? Math.min(1, (b[0].width - 40) / Math.max(...L)) : Math.min(1, ...L.flatMap((w, i) => [L[i - 1], L[i + 1]].filter(Boolean).map(o => (2 * (c[1] - c[0] - 12) - o * k0) / w)));
      liste.style.setProperty('--k0', k0.toFixed(3)); liste.style.setProperty('--k1', Math.max(k0, k1).toFixed(3));
    };
    const le = s => { const k = clamp(Math.floor(s), 0, N - 2), f = s - k; return c[k] + (c[k + 1] - c[k]) * f; };   /* de 0–4 à des pixels ; déborde aux deux bouts */
    const dessine = t => {
      const D = debout.matches, px = le(x), pas = (c[1] - c[0]), L = pas * .44, B = D ? -11 : 15, tr = clamp(v * (D ? 3.2 : 5), -13, 13);
      const plis = q => { const d = q - px, e = Math.exp(-d * d / L / L); return base + e * (B * creux) + tr * Math.sin(d / (L * .34)) * Math.exp(-Math.abs(d) / (L * 1.5)) + (motion() ? Math.sin(q / 90 + t * 1.1) * 1.4 : 0); };
      const pt = q => D ? plis(q).toFixed(1) + ' ' + q.toFixed(1) : q.toFixed(1) + ' ' + plis(q).toFixed(1), trait = (a, b) => { let s = 'M' + pt(a); for (let q = a + 9; q < b; q += 9) s += 'L' + pt(q); return s + 'L' + pt(b); };
      const a = D ? c[0] - 22 : 0, z = D ? c[N - 1] + 22 : long, m = clamp(px, a, z);
      pale.setAttribute('d', trait(a, z)); vif.setAttribute('d', trait(a, m)); const q = pt(m).split(' '); perle.setAttribute('cx', q[0]); perle.setAttribute('cy', q[1]);
      const on = ici(); P.forEach((e, i) => { const w = pt(c[i]).split(' '); e.setAttribute('cx', w[0]); e.setAttribute('cy', w[1]); e.setAttribute('r', i === on ? 6.5 : 3); e.classList.toggle('la', i === on); });
      links.forEach((e, i) => e.style.setProperty('--p', lisse(1 - Math.abs(x - i) / .82).toFixed(3)));
    };
    const tour = now => {
      raf = 0; if (!open) return; const dt = clamp((now - av) / 1000, .001, .04); av = now;
      if (!motion()) { x = Math.round(but); v = 0; creux = 1; dessine(0); return; }
      v += ((but - x) * 150 - v * 21) * dt; x += v * dt;   /* la perle : un ressort vif */
      const cb = lisse(1 - Math.abs(x - Math.round(x)) * 2.4); vc += ((cb - creux) * 260 - vc * 11) * dt; creux += vc * dt;   /* le creux : une corde qui rebondit */
      dessine(now / 1000); raf = requestAnimationFrame(tour);
    };
    const va = () => { if (!raf) { av = performance.now(); raf = requestAnimationFrame(tour); } };
    const vise = s => { but = clamp(s, 0, N - 1); if (but !== decor) { decor = but; window.DESERT?.apercu?.(but); } links.forEach((a, i) => a.classList.toggle('vise', i === Math.round(but))); va(); };
    /* autour d'un mot, la caméra se pose ; entre deux, elle voyage */
    const sous = e => { const r = svg.getBoundingClientRect(), q = debout.matches ? e.clientY - r.top : e.clientX - r.left; let k = 0; while (k < N - 2 && q > c[k + 1]) k++; const f = (q - c[k]) / (c[k + 1] - c[k]); return k + lisse((f - .3) / .4); };
    let permis = false; const choisit = i => { permis = true; links[i].click(); permis = false; };
    let doigt = null;
    nav.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { menu.classList.add('souris'); return vise(sous(e)); }
      if (!doigt || doigt.id !== e.pointerId) return; if (!doigt.glisse && Math.hypot(e.clientX - doigt.x, e.clientY - doigt.y) > 15) doigt.glisse = true; if (doigt.glisse) vise(sous(e));
    });
    nav.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { doigt = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY, glisse: false } : null; vise(Math.round(sous(e))); } });
    /* le doigt se lève sur le fil : on y va. Plus loin : rien, on regarde seulement */
    nav.addEventListener('pointerup', e => { const d = doigt; if (!d?.glisse || d.id !== e.pointerId) return; const r = nav.getBoundingClientRect(); vise(Math.round(but)); if (e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30) choisit(Math.round(but)); });
    nav.addEventListener('pointercancel', () => { doigt = null; vise(Math.round(but)); });
    nav.addEventListener('click', e => { if (doigt?.glisse && !permis) { e.preventDefault(); e.stopPropagation(); doigt = null; } }, true);
    nav.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') vise(Math.round(but)); });
    nav.addEventListener('dragstart', e => e.preventDefault()); nav.addEventListener('contextmenu', e => { if (doigt) e.preventDefault(); });
    links.forEach((a, i) => a.addEventListener('focus', () => { if (a.matches(':focus-visible')) vise(i); }));
    /* toucher le décor : on entre dans la scène qu'on regarde */
    menu.addEventListener('click', e => { if (e.target === menu || e.target === nav || e.target === liste) choisit(Math.round(but)); });
    addEventListener('resize', () => { if (open) { mesure(); va(); } }); A.onLang(() => { if (open) { mesure(); va(); } }); addEventListener('themechange', () => open && va());
    return { ouvre() { doigt = null; mesure(); x = -.7; v = 0; creux = 0; vc = 0; decor = null; vise(ici()); }, ferme() { doigt = null; } };
  })();
  btn.addEventListener('click', () => setMenu(!open));
  addEventListener('keydown', e => {
    menu.classList.remove('souris');   /* le cadre du clavier ne se montre qu'au clavier */
    if (!open || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { e.preventDefault(); setMenu(false); return; }
    const pas = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (pas) { const i = links.indexOf(document.activeElement); if (i >= 0) { e.preventDefault(); links[(i + pas + links.length) % links.length].focus(); } return; }
    if (e.key !== 'Tab') return;
    /* le clavier reste dans le menu, bouton de fermeture compris */
    const f = [tb, btn, ...menu.querySelectorAll('a[href],button')], i = f.indexOf(document.activeElement); if (i < 0) return;
    if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  /* ---------- ancres : défilement doux, adresse à jour, lecteur d'écran et clavier placés au bon endroit ---------- */
  const goTo = (id, push = true, calme = false) => {
    const el0 = document.getElementById(id) || document.getElementById({ terminal: 'projets', expertises: 'competences', formation: 'parcours', experiences: 'parcours', apropos: 'parcours', commits: 'contact' }[id]); let el = el0; if (!el) return false; id = el.id;
    let bas = 0;
    if (/^exp-/.test(id)) {
      /* on montre le début de la rubrique, ou plus bas s'il le faut pour que le domaine choisi soit entier à l'écran (téléphone) */
      choisir(id.slice(4)); const i = xs.indexOf(el); bas = xl.getBoundingClientRect().top + scrollY + xs.slice(0, i + 1).reduce((s, x) => s + x.querySelector('h3').offsetHeight + 1, 0) + el.querySelector('.xi-b>div').scrollHeight - innerHeight + 24; el = $('#expertises');
    }
    const top = id === 'accueil' ? 0 : Math.max(bas, el.getBoundingClientRect().top + scrollY + (parseFloat(getComputedStyle(el).getPropertyValue('--deb')) || 0));
    scrollTo({ top, behavior: motion() && !calme ? 'smooth' : 'instant' });
    if (push && location.hash !== '#' + id) history.pushState(null, '', id === 'accueil' ? location.pathname + location.search : '#' + id);
    if (el.matches('section,main')) { if (!el.hasAttribute('tabindex')) el.tabIndex = -1; el.focus({ preventScroll: true }); } return true;
  };
  A.aller = id => { const f = () => goTo(id, id !== 'terminal'); if (window.VERRE) VERRE.sortir(f); else f(); };   /* recherche rapide et terminal */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.closest('dialog')) return;
    const id = a.getAttribute('href').slice(1); if (!document.getElementById(id)) return; e.preventDefault();
    if (open) { back = false; setMenu(false); if (window.DESERT && !root.classList.contains('nogl')) goTo(id, true, true); else setTimeout(() => goTo(id), 140); } else goTo(id);   /* le menu commence à s'effacer, puis la page part */
  });

  /* arrivée par une adresse avec ancre : la page finit de se composer après le premier placement, on se recale tant que le visiteur n'a rien touché */
  const at0 = decodeURIComponent(location.hash.slice(1));
  if (at0 && document.getElementById(at0)) {
    let libre = true; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(k => addEventListener(k, () => { libre = false; }, { once: true, passive: true }));
    const cale = () => libre && goTo(at0, false, true); addEventListener('load', () => { cale(); [250, 700].forEach(d => setTimeout(cale, d)); }); if (document.fonts) document.fonts.ready.then(cale);
  }

  /* rubrique en cours : la dernière dont le haut a passé le milieu de l'écran */
  const parts = links.map(a => [a, document.getElementById(a.dataset.at)]).filter(p => p[1]); let now = null;
  const mark = () => { const lim = innerHeight * .5; let on = parts[0]; parts.forEach(p => { if (p[1].getBoundingClientRect().top < lim) on = p; }); if (on[0] === now) return; now = on[0]; links.forEach(a => { const y = a === now; a.classList.toggle('on', y); y ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); };
  A.onScroll(mark); addEventListener('resize', mark, { passive: true }); mark();
  /* filet de progression : piloté par le CSS quand c'est possible */
  if (!CSS.supports('animation-timeline:scroll()')) { const f = $('.fil'), p = () => { f.style.setProperty('--av', scrollY / Math.max(1, root.scrollHeight - innerHeight)); }; A.onScroll(p); p(); }

  /* ---------- à propos : deux faits, la carte, et ce que je fais quand je ne code pas ---------- */
  const virg = () => ', ', facts = $('#faits'), carte = $('#carte'), hbB = $('#hbB');
  if (facts) A.onLang(() => {
    const row = (k, v) => `<div><dt>${esc(t(k))}</dt><dd>${esc(v)}</dd></div>`;
    facts.innerHTML = row('ab.edu', t('ab.eduR')) + row('ab.st', [['NIC.mr', '3'], ['Syskat', '2'], ['NIC.mr', '5']].map(([n, k]) => `${n} (${t(`tl.${k}y`)})`).join(virg())) + row('lang.title', K.langs.map(x => `${L(x.n)} (${L(x.l).replace(/^./, c => /^B\d/.test(L(x.l)) ? c : c.toLowerCase())})`).join(virg()));
  });
  if (carte) {
    const card = $('#ct-d'), pts = $$('.ct-p', carte); let at = 'nkc', reste = 0;
    const f = (y, a, b) => `<p class="an">${esc(y)}</p><p>${esc(a)}${b ? `<br>${esc(b)}` : ''}</p>`, ed = K.education;
    const show = () => { pts.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === at)); card.innerHTML = `<div><b>${esc(t('mp.' + at))}</b>${at === 'rba' ? f(L(ed[0].when), L(ed[0].t), L(ed[0].o)) : f(L(ed[1].when), L(ed[1].t), 'ISCAE') + f(`${t('tl.3y')}${virg()}${t('tl.2y')}`, `${t('tl.3t')}${virg()}${t('tl.2t').replace(/^./, c => c.toLowerCase())}`)}</div>`; };
    const pick = e => { const b = e.target.closest('.ct-p'); if (!b) return; reste = pas; if (b.dataset.v === at) return; at = b.dataset.v; show(); };
    /* le trajet avance avec le défilement, dans les deux sens : le signal part de Nouakchott, arrive à Rabat, et la fiche le suit. Un choix du visiteur reste jusqu'à la prochaine étape */
    let pas = 0; const part = () => { const r = carte.getBoundingClientRect(), y = r.top + r.height * .5; return Math.min(1, Math.max(0, (innerHeight * .82 - y) / (innerHeight * .29))); };
    A.trajet = () => motion() ? part() : 1; const suivre = () => { const n = A.trajet() > .985 ? 2 : 1; if (n === pas) return; const monte = pas === 1 && n === 2; pas = n; if (reste !== n) { at = n === 2 ? 'rba' : 'nkc'; show(); } if (monte && window.FOND) { const r = pts[1].getBoundingClientRect(); FOND.onde(r.left + r.width / 2, r.top + r.height / 2, .22, 1300, 420); } }; A.onScroll(suivre); suivre();
    ['click', 'focusin'].forEach(k => carte.addEventListener(k, pick)); carte.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') pick(e); }); A.onLang(show);
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { carte.classList.add('vu'); o.disconnect(); } }, { threshold: .3 }).observe(carte);
  }
  if (hbB) {
    const box = $('#hbL'), its = $$('.hb-i', box); let on = false;
    const play = b => { if (!motion() || b.classList.contains('jeu')) return; b.classList.add('jeu'); setTimeout(() => b.classList.remove('jeu'), 1350); };
    hbB.addEventListener('click', () => { on = !on; hbB.setAttribute('aria-expanded', on); box.classList.toggle('on', on); box.inert = !on; if (!on) return; its.forEach((b, i) => setTimeout(() => on && play(b), 650 + i * 260));
      setTimeout(() => { const d = box.getBoundingClientRect().bottom - innerHeight + 24; if (on && d > 0) scrollBy({ top: d, behavior: motion() ? 'smooth' : 'instant' }); }, motion() ? 620 : 30); });
    box.addEventListener('click', e => { const b = e.target.closest('.hb-i'); if (b) play(b); }); box.addEventListener('pointerover', e => { const b = e.target.closest('.hb-i'); if (b && e.pointerType === 'mouse' && !b.contains(e.relatedTarget)) play(b); });
  }

  /* ---------- commandes flottantes : quand un texte passe dessous, il s'efface juste autour de l'icône ---------- */
  const cmds = $$('.cmd>*'); let tick = 0;
  /* seulement si une ligne de texte passe vraiment sous l'icône : la boîte d'un titre fait toute la largeur, pas ses mots */
  const plage = document.createRange(), own = (e, r) => [...e.childNodes].some(n => { if (n.nodeType !== 3 || !n.data.trim()) return false; plage.selectNodeContents(n); return [...plage.getClientRects()].some(q => q.right > r.left - 14 && q.left < r.right + 14 && q.bottom > r.top - 8 && q.top < r.bottom + 8); }), solid = e => { const c = getComputedStyle(e).backgroundColor; return /^rgb\(/.test(c) ? c : ''; };
  const under = () => { tick = 0; if (document.hidden) return; cmds.forEach(c => {
    const r = c.getBoundingClientRect(), y = r.top + r.height / 2; let on = false, bg = '';
    for (const x of [r.left + 6, r.left + r.width / 2, r.right - 6]) for (const dy of [-16, 0, 16]) if (!on) { const st = document.elementsFromPoint(x, y + dy).filter(e => !e.closest('.cmd,.mx,.fil')); on = st.some(e => own(e, r)); if (on) { const b = st.find(solid); bg = b && b !== body && b !== root ? solid(b) : ''; } }
    if (on) c.style.setProperty('--fond', bg || 'var(--bg)'); c.classList.toggle('sur', on && !root.classList.contains('mx-on')); }); };
  const ask = () => { if (!tick) tick = setTimeout(under, 60); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); ask();

  /* ---------- parcours : la ligne s'allume au défilement, chaque étape s'active quand la lumière l'atteint ---------- */
  const his = $('#his');
  if (his) {
    const li = [...his.children]; let ys = [], h = 1;
    const lire = () => { const r = his.getBoundingClientRect(); ys = li.map(e => e.querySelector(':scope>i').getBoundingClientRect().top - r.top + 5); h = r.height; his.style.setProperty('--fin', ys[ys.length - 1].toFixed(0) + 'px'); peindre(); };
    const peindre = () => { const y = motion() ? innerHeight * .68 - his.getBoundingClientRect().top : 1e6, fin = ys[ys.length - 1]; his.style.setProperty('--li', Math.min(1, Math.max(0, y / fin)).toFixed(4)); li.forEach((e, i) => e.classList.toggle('on', y >= ys[i] - 1)); };
    A.onScroll(peindre); new ResizeObserver(lire).observe(his); A.onLang(() => setTimeout(lire, 30)); if (document.fonts) document.fonts.ready.then(lire); lire();
  }

  /* ---------- expertises : un domaine ouvert à la fois ; la sculpture (signal.js) suit le choix ---------- */
  const xl = $('.sav-l'), xs = $$('.xi', xl);
  function choisir(k) {
    const i = Math.max(0, xs.findIndex(x => x.dataset.k === k));
    xs.forEach((x, n) => { const on = n === i; x.classList.toggle('on', on); x.querySelector('button').setAttribute('aria-expanded', on); x.querySelector('.xi-b').inert = !on; });
    if (window.FOND) FOND.vers('expertises', [-.05, .05, .02, -.07, .06, 0][i], (i / 5 - .5) * .34, [-.10, .14, -.18, .08, .20, -.06][i]);
    const dire = n => { if (window.SIGNAL) SIGNAL.show(i); else if (n) setTimeout(dire, 150, n - 1); }; dire(20);
  }
  if (xl) {
    /* la liste garde la hauteur du plus long texte : rien ne bouge dessous quand on change de domaine */
    const hauteur = () => { const m = Math.max(...xs.map(x => x.querySelector('.xi-b>div').scrollHeight)), r = xs.reduce((s, x) => s + x.querySelector('h3').offsetHeight + 1, 1); xl.style.setProperty('--mh', Math.ceil(m + r) + 'px'); };
    xl.addEventListener('click', e => { const b = e.target.closest('h3 button'); if (b) choisir(b.closest('.xi').dataset.k); });
    xl.addEventListener('keydown', e => { const b = e.target.closest('h3 button'), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!b || !d) return; e.preventDefault(); const n = xs[(xs.indexOf(b.closest('.xi')) + d + xs.length) % xs.length]; n.querySelector('button').focus(); choisir(n.dataset.k); });
    choisir((/^#exp-(\w+)/.exec(location.hash) || [])[1]); A.onLang(() => setTimeout(hauteur, 0)); let lw = 0; new ResizeObserver(() => { if (xl.offsetWidth !== lw) { lw = xl.offsetWidth; hauteur(); } }).observe(xl); if (document.fonts) document.fonts.ready.then(hauteur);
  }

  /* ---------- parcours : le détail des stages et des modules, replié ---------- */
  const more = $$(':is(.cir,.his) [data-x]');
  if (more.length) A.onLang(() => more.forEach(d => {
    const k = d.dataset.x, open1 = d.querySelector('details')?.open, pts = k === 'm' ? null : L(K.experiences[+k].pts);
    const inner = k === 'm' ? K.sems.map(s => `<h4>${esc(s.n)} <small>${esc(L(s.lab))}</small></h4><ul>${s.mods.map(m => `<li>${esc(L(m[2]))}</li>`).join('')}</ul>`).join('') : `<ul>${pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
    d.innerHTML = `<details${open1 ? ' open' : ''}><summary>${esc(t(k === 'm' ? 'ab.mods' : 'jn.more'))}</summary><div>${inner}</div></details>`;
  }));
})();
