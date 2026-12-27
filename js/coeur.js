/* Le cœur de l'accueil : la sphère s'ouvre et montre les couches d'une application.
   Le dessin est dans signal.js ; ici, le choix d'un domaine (souris, doigt, clavier), ses technologies et ses projets.
   Les technologies et les projets viennent des mêmes données que la section Compétences (content-v6.js) : rien n'est ajouté. */
(() => {
  const A = window.APP, K = window.CONTENT, box = document.getElementById('coeur'), btn = document.getElementById('sph'); if (!A || !box || !btn) return;
  const { t, L, esc } = A, $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)], root = document.documentElement, ouv = $('#accueil'), tabs = $$('[role=tab]', box), hint = $('.sph-h'), FAM = { front: 'front', back: 'back', mob: 'mob', db: 'db', ops: 'ops', ia: 'ia' }, TXT = { front: 'xs.frontend', back: 'xs.backend', mob: 'xs.mobile', ops: 'xs.devops', ia: 'xs.ia', db: 'ce.dbD' };
  let on = false, dom = 'front', place = null;
  const connu = () => { try { return sessionStorage.getItem('sphere') === '1'; } catch (e) { return false; } }; if (connu()) hint.classList.add('vu');

  const ecrire = () => {
    const f = K.sky.find(x => x.id === FAM[dom]), ids = K.accueil.ordre.filter(id => f.t.some(x => x.p.includes(id)));
    $('.coe-d', box).textContent = t(TXT[dom]); $('.coe-k', box).textContent = f.t.map(x => x.n).join(' / ');
    $('.coe-l', box).innerHTML = ids.slice(0, 4).map(id => { const p = K.projects.find(x => x.id === id); return p ? `<a href="/projets/${esc(p.slug)}/" data-pj="${esc(id)}">${esc(t('pjn.' + id) !== 'pjn.' + id ? t('pjn.' + id) : L(p.t))}</a>` : ''; }).join('');
    tabs.forEach(b => { const y = b.dataset.d === dom; b.setAttribute('aria-selected', y); b.tabIndex = y ? 0 : -1; }); $('#coeP').setAttribute('aria-labelledby', 'ce-' + dom);
  };
  const choisir = (d, foc) => { dom = d; ecrire(); const p = $('#coeP'); p.classList.remove('va'); void p.offsetWidth; p.classList.add('va'); if (window.SIGNAL) SIGNAL.ouvrir(d); const b = tabs.find(x => x.dataset.d === d); if (foc) b.focus({ preventScroll: true }); b.scrollIntoView && box.classList.contains('feuille') && b.scrollIntoView({ inline: 'center', block: 'nearest' }); };
  const ouvrir = (d = dom) => { if (!on) { on = true; box.inert = false; ouv.classList.add('coe-on'); btn.setAttribute('aria-expanded', 'true'); hint.classList.add('vu'); try { sessionStorage.setItem('sphere', '1'); } catch (e) {} } choisir(d, true); };
  const ranger = foc => { if (!on) return; on = false; box.inert = true; ouv.classList.remove('coe-on'); btn.setAttribute('aria-expanded', 'false'); if (window.SIGNAL) SIGNAL.fermer(); if (foc) btn.focus({ preventScroll: true }); };
  addEventListener('sphere:fermee', () => ranger(false));

  /* la sphère elle-même est la carte : le centre écrit le logo, chaque couronne ouvre sa couche */
  btn.addEventListener('click', e => {
    if (!on) { ouvrir(); return; }
    if (!e.detail) { ranger(true); return; }   /* touche Entrée */
    const r = btn.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / (r.width / 2);
    if (d < .24) { SIGNAL.signer(); return; } const c = d > .74 ? ['front', 'mob'] : d > .46 ? ['back', 'ops'] : ['db', 'ia']; choisir(c[dom === c[0] ? 1 : 0], true);
  });
  box.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) { choisir(b.dataset.d, true); return; } if (e.target.closest('#coeS')) { SIGNAL.signer(); return; } if (e.target.closest('#coeX')) ranger(true); });
  box.addEventListener('keydown', e => { const b = e.target.closest('[role=tab]'); if (!b) return; const s = document.dir === 'rtl' ? -1 : 1, i = tabs.indexOf(b), n = { ArrowRight: i + s, ArrowLeft: i - s, Home: 0, End: tabs.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); choisir(tabs[(n + tabs.length) % tabs.length].dataset.d, true); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && on && !document.querySelector('dialog[open]') && !root.classList.contains('mx-on')) { e.preventDefault(); ranger(box.contains(document.activeElement)); } });
  A.onLang(ecrire); A.coeur = d => { ouvrir(d); };

  /* le fil lumineux qui relie le nom à la sphère, et la place du panneau : signal.js dit où se trouve la sphère */
  const fil = $('#filN'), nom = $('#nom-h .nm:last-of-type');
  const poser = () => {
    if (!place) return; const { x, y, R, W, tall } = place, o = ouv.getBoundingClientRect(), n = nom.getBoundingClientRect(), rtl = document.dir === 'rtl', feuille = innerWidth <= 860 || innerHeight <= 520 || tall; box.classList.toggle('feuille', feuille);
    if (!feuille) { const w = Math.min(560, R * 2.3), g = Math.max(24, Math.min(W - w - 24, x - w / 2)); box.style.cssText = `left:${g.toFixed(0)}px;top:${(y + R + 6).toFixed(0)}px;width:${w.toFixed(0)}px`; } else box.style.cssText = '';
    if (on) return; const h = n.top - o.top + n.height * .56, dy = h - y, c = Math.abs(dy) < R ? Math.sqrt(R * R - dy * dy) * .985 : 0, a = rtl ? x + c : n.right - o.left + n.height * .16, b = rtl ? n.left - o.left - n.height * .16 : x - c;
    if (!c || tall || b - a < 70) { fil.style.display = 'none'; return; } fil.style.cssText = `left:${a.toFixed(1)}px;top:${h.toFixed(1)}px;width:${(b - a).toFixed(1)}px`;
  };
  addEventListener('sphere:place', e => { place = e.detail; poser(); }); if (document.fonts) document.fonts.ready.then(() => setTimeout(poser, 60)); A.onLang(() => setTimeout(poser, 160));
})();
