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
  const menuLabel = () => btn.setAttribute('aria-label', t(open ? 'nav.close' : 'nav.menu'));
  const setMenu = on => {
    if (on === open) return; open = on;
    root.classList.toggle('mx-on', on); body.classList.toggle('menu-open', on);   /* mobile.js suit « menu-open » : le geste retour ferme le menu */
    menu.inert = !on; rest.forEach(e => { e.inert = on; }); btn.setAttribute('aria-expanded', on); menuLabel();
    if (on) { back = true; (links.find(a => a.classList.contains('on')) || links[0]).focus({ preventScroll: true }); } else if (back) btn.focus({ preventScroll: true });
  };
  A.setMenu = setMenu; A.onLang(menuLabel);
  btn.addEventListener('click', () => setMenu(!open));
  addEventListener('keydown', e => {
    if (!open || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { e.preventDefault(); setMenu(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const i = links.indexOf(document.activeElement); if (i >= 0) { e.preventDefault(); links[(i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus(); } return; }
    if (e.key !== 'Tab') return;
    /* le clavier reste dans le menu, bouton de fermeture compris */
    const f = [tb, btn, ...menu.querySelectorAll('a[href],button')], i = f.indexOf(document.activeElement); if (i < 0) return;
    if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  /* ---------- ancres : défilement doux, adresse à jour, lecteur d'écran et clavier placés au bon endroit ---------- */
  const goTo = (id, push = true, calme = false) => {
    let el = document.getElementById(id); if (!el) { if (body.hasAttribute('data-desert')) location.href = '/complet/#' + id; return false; }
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
    if (open) { back = false; setMenu(false); setTimeout(() => goTo(id), 140); } else goTo(id);   /* le menu commence à s'effacer, puis la page part */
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
  const virg = () => A.lang === 'ar' ? '، ' : ', ', facts = $('#faits'), carte = $('#carte'), hbB = $('#hbB');
  if (facts) A.onLang(() => {
    const row = (k, v) => `<div><dt>${esc(t(k))}</dt><dd>${esc(v)}</dd></div>`;
    facts.innerHTML = row('ab.edu', t('ab.eduR')) + row('ab.st', [['NIC.mr', '3'], ['Syskat', '2'], ['NIC.mr', '5']].map(([n, k]) => `${n} (${t(`tl.${k}y`)})`).join(virg())) + row('lang.title', K.langs.map(x => `${L(x.n)} (${L(x.l).replace(/^./, c => /^B\d/.test(L(x.l)) ? c : c.toLowerCase())})`).join(virg()));
  });
  if (carte) {
    const card = $('#ct-d'), pts = $$('.ct-p', carte); let at = 'nkc', reste = 0;
    const f = (y, a, b) => `<p class="an">${esc(y)}</p><p>${esc(a)}${b ? `<br>${esc(b)}` : ''}</p>`, ed = K.education;
    const show = () => { pts.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === at)); card.innerHTML = `<div><b>${esc(t('mp.' + at))}</b>${at === 'rba' ? f(L(ed[0].when), L(ed[0].t), L(ed[0].o)) : f(L(ed[1].when), L(ed[1].t), 'ISCAE') + f(`${t('tl.3y')}${virg()}${t('tl.2y')}`, `${t('tl.3t')}${virg()}${t('tl.2t').replace(/^./, c => A.lang === 'ar' ? c : c.toLowerCase())}`)}</div>`; };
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

  /* ---------- projets : à côté de l'index, le visuel du projet survolé (grands écrans) ; les lignes arrivent l'une après l'autre au changement de filtre ---------- */
  const list = $('#projs'), view = $('.pi-v');
  /* les dessins au trait sont recadrés sur leur motif : il remplit la place au lieu de flotter au milieu */
  const cadre = box => box.querySelectorAll('.shot.line .art,:scope>.art').forEach(a => {
    if (a.dataset.c || !a.getBoundingClientRect().width) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    [...a.children].slice(1).forEach(g => { const b = g.getBBox && g.getBBox(); if (!b || !(b.width || b.height)) return; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
    if (x1 > x0) { a.setAttribute('viewBox', [x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6].map(v => v.toFixed(1)).join(' ')); a.dataset.c = 1; } });
  if (list && view) {
    let cur = '';
    const show = c => {
      const k = c && c.getAttribute('href'), v = c && c.querySelector('.shot,.art'); if (!v || k === cur || !view.offsetWidth) return; cur = k;
      [...list.children].forEach(x => x.classList.toggle('sel', x === c)); const n0 = [...list.children].indexOf(c), nb = Math.max(1, list.children.length - 1);
      if (window.FOND) FOND.vers('projets', (n0 % 2 ? .05 : -.05), (n0 / nb - .5) * .42, [.16, -.10, .05, -.18][n0 % 4]);   /* la lumière suit le choix */
      const n = v.cloneNode(true); [n, ...n.querySelectorAll('.wait')].forEach(e => e.classList.remove('wait')); n.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); [...view.children].forEach(o => { o.classList.add('out'); setTimeout(() => o.remove(), 320); }); 
      const p = K.projects.find(x => k === '/projets/' + x.slug + '/'), ch = p && K.accueil.chaines[p.id] || [], z = document.createElement('div'); z.className = 'pv'; z.append(n); if (ch.length) z.insertAdjacentHTML('beforeend', `<ol class="pv-c" dir="ltr">${ch.map((x, i) => `<li style="--i:${i}">${esc(x)}</li>`).join('')}</ol>`); z.style.setProperty('--nb', ch.length); view.append(z); cadre(view);
    };
    ['pointerover', 'focusin'].forEach(e => list.addEventListener(e, x => show(x.target.closest('.pcard'))));
    const fresh = () => { cadre(list); [...list.children].forEach((c, i) => c.style.setProperty('--k', i)); cur = ''; show(list.children[0]); };
    let first = true; new MutationObserver(() => { fresh(); if (first) { first = false; return; } list.classList.remove('go2'); void list.offsetWidth; list.classList.add('go2'); }).observe(list, { childList: true }); addEventListener('resize', () => { if (!cur) fresh(); }); addEventListener('load', fresh);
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

  /* ---------- panneau d'un projet : même recadrage ---------- */
  new MutationObserver(() => { const m = $('#pjv[open] .pjx-m'); if (m && !m.classList.contains('g')) { m.querySelectorAll('.wait').forEach(e => e.classList.remove('wait')); cadre(m); } }).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });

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

  /* ---------- panneaux : un laboratoire s'ouvre par-dessus l'accueil, avec toutes ses fonctions ; le lien garde sa propre adresse ---------- */
  let pan = null, last = null;
  const panel = (url, title, from) => {
    if (!pan) {
      pan = document.createElement('dialog'); pan.id = 'vue'; pan.className = 'vue'; pan.setAttribute('aria-labelledby', 'vueT'); body.append(pan);
      pan.addEventListener('click', e => { if (e.target.closest('[data-close]')) pan.close(); });
      pan.addEventListener('close', () => { pan.querySelector('iframe')?.remove(); if (last && last.isConnected) last.focus({ preventScroll: true }); });
    }
    last = from;
    pan.innerHTML = `<div class="vue-h"><h2 id="vueT">${esc(title)}</h2><a class="tlink" href="${esc(url)}">${esc(t('mx.page'))} <i aria-hidden="true">→</i></a><button type="button" class="vue-x" data-close aria-label="${esc(t('mx.close'))}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div><div class="vue-c" aria-busy="true"></div>`;
    const f = document.createElement('iframe'); f.name = 'sac-panneau'; f.title = title; const u = new URL(url, location.href); u.searchParams.set('lang', A.lang); u.searchParams.set('theme', TH.name); f.src = u;
    f.addEventListener('load', () => {
      try { const w = f.contentWindow, d = w.document; if (!d.body) return; w.dispatchEvent(new w.Event('themechange')); d.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !d.querySelector('dialog[open]')) pan.close(); });
        /* un lien qui quitte le laboratoire s'ouvre dans la page, pas dans le panneau */
        d.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || a.target === '_blank' || a.hasAttribute('download') || a.getAttribute('href')[0] === '#' || a.pathname === w.location.pathname) return; e.preventDefault(); location.href = a.href; });
      } catch (x) { /* page d'erreur du navigateur : rien à régler */ }
      f.classList.add('ok'); pan.querySelector('.vue-c').removeAttribute('aria-busy');
    });
    pan.querySelector('.vue-c').append(f); pan.showModal();
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-vue]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !('showModal' in HTMLDialogElement.prototype)) return;
    e.preventDefault(); panel(a.getAttribute('href'), a.dataset.vue ? t(a.dataset.vue) : a.textContent.trim(), a);
  });
})();
