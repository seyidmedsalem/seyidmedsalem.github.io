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
    const el = document.getElementById(id); if (!el) return false;
    const top = id === 'accueil' ? 0 : el.getBoundingClientRect().top + scrollY + (parseFloat(getComputedStyle(el).getPropertyValue('--deb')) || 0);
    scrollTo({ top, behavior: motion() && !calme ? 'smooth' : 'instant' });
    if (push && location.hash !== '#' + id) history.pushState(null, '', id === 'accueil' ? location.pathname + location.search : '#' + id);
    if (el.matches('section,main')) { if (!el.hasAttribute('tabindex')) el.tabIndex = -1; el.focus({ preventScroll: true }); } return true;
  };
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

  /* ---------- à propos : faits tirés de content-v3.js ---------- */
  const facts = $('#faits');
  if (facts) A.onLang(() => {
    const row = (k, v) => `<div><dt>${esc(t(k))}</dt><dd>${esc(v)}</dd></div>`;
    facts.innerHTML = row('ab.loc', t('rec.locV')) + row('ab.edu', t('ab.eduV')) + row('ab.free', t('ab.freeV')) + row('lang.title', K.langs.map(x => `${L(x.n)} (${L(x.l).replace(/^./, c => /^B\d/.test(L(x.l)) ? c : c.toLowerCase())})`).join(A.lang === 'ar' ? '، ' : ', ')) + row('ab.hob', K.hobbies[A.lang].join(A.lang === 'ar' ? '، ' : ', '));
  });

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
      [...list.children].forEach(x => x.classList.toggle('sel', x === c));
      const n = v.cloneNode(true); [n, ...n.querySelectorAll('.wait')].forEach(e => e.classList.remove('wait')); n.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); [...view.children].forEach(o => { o.classList.add('out'); setTimeout(() => o.remove(), 320); }); view.append(n); cadre(view);
    };
    ['pointerover', 'focusin'].forEach(e => list.addEventListener(e, x => show(x.target.closest('.pcard'))));
    const fresh = () => { cadre(list); [...list.children].forEach((c, i) => c.style.setProperty('--k', i)); cur = ''; show(list.children[0]); };
    let first = true; new MutationObserver(() => { fresh(); if (first) { first = false; return; } list.classList.remove('go2'); void list.offsetWidth; list.classList.add('go2'); }).observe(list, { childList: true }); addEventListener('resize', () => { if (!cur) fresh(); }); addEventListener('load', fresh);
  }

  /* ---------- commandes flottantes : quand un texte passe dessous, il s'efface juste autour de l'icône ---------- */
  const cmds = $$('.cmd>*'); let tick = 0;
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()), solid = e => { const c = getComputedStyle(e).backgroundColor; return /^rgb\(/.test(c) ? c : ''; };
  const under = () => { tick = 0; if (document.hidden) return; cmds.forEach(c => {
    const r = c.getBoundingClientRect(), y = r.top + r.height / 2; let on = false, bg = '';
    for (const x of [r.left + 6, r.left + r.width / 2, r.right - 6]) for (const dy of [-16, 0, 16]) if (!on) { const st = document.elementsFromPoint(x, y + dy).filter(e => !e.closest('.cmd,.mx,.fil')); on = st.some(own); if (on) { const b = st.find(solid); bg = b && b !== body && b !== root ? solid(b) : ''; } }
    if (on) c.style.setProperty('--fond', bg || 'var(--bg)'); c.classList.toggle('sur', on && !root.classList.contains('mx-on')); }); };
  const ask = () => { if (!tick) tick = setTimeout(under, 60); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); ask();

  /* ---------- panneau d'un projet : même recadrage ; signature du contact : elle se trace quand on la voit ---------- */
  new MutationObserver(() => { const m = $('#pjv[open] .pjx-m'); if (m && !m.classList.contains('g')) { m.querySelectorAll('.wait').forEach(e => e.classList.remove('wait')); cadre(m); } }).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
  const sig = $('.cx-l'); if (sig && window.IntersectionObserver) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { sig.classList.add('fait'); o.disconnect(); } }, { threshold: .6 }).observe(sig);

  /* ---------- expertises : un lien atteint au clavier amène son étape à l'écran ---------- */
  const xp = $('.sav');
  if (xp) xp.addEventListener('focusin', e => { const li = e.target.closest('.xi'); if (!li || !xp.classList.contains('pin') || li.classList.contains('on') || !e.target.matches(':focus-visible')) return; const m = document.getElementById('exp-' + li.dataset.k); if (m) scrollTo({ top: m.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });

  /* ---------- parcours : le détail des stages et des modules, replié ---------- */
  const more = $$('.cir [data-x]');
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
