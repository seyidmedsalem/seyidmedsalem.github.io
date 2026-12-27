/* Palette de recherche et de commandes (Cmd/Ctrl + K, « / », bouton loupe).
   Tout est local : l'index est construit à partir du contenu déjà chargé (commandes, parties de la page) ; aucune requête n'est envoyée. */
(function () {
  const A = window.APP, K = window.CONTENT;
  const { t, L, esc } = A;
  const T = (fr, en) => ({ fr, en });
  const S = {
    ph: T('Rechercher une page, une commande…', 'Search a page, a command…'),
    label: T('Recherche dans le portfolio', 'Search the portfolio'),
    none: T('Aucun résultat. Essayez « GitHub », « parcours », « CV » ou « contact ».', 'No results. Try "GitHub", "journey", "CV" or "contact".'),
    hint: T('↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer', '↑ ↓ to choose · Enter to open · Esc to close'),
    count: T('{n} résultat(s)', '{n} result(s)'),
    close: T('Fermer la recherche', 'Close search'),
    g: {
      cmd: T('Commandes', 'Commands'), sect: T('Sur cette page', 'On this page'), page: T('Pages', 'Pages')
    }
  };
  const lx = v => typeof v === 'string' ? v : L(v);
  /* normalisation : minuscules, sans accents latins ni voyelles courtes arabes, alif unifié */
  const norm = s => String(s || '').replace(/\u00a0/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function items() {
    const out = [];
    const add = (g, title, sub, act, extra) => out.push({ g, title, sub: sub || '', act, key: norm([title, sub, extra || ''].join(' ')) });
    /* commandes */
    ['fr', 'en'].filter(l => l !== A.lang).forEach(l => add('cmd', { fr: 'Français', en: 'English' }[l], T('Changer la langue', 'Change language'), () => A.applyLang(l), 'langue language lang ' + l + ' ' + { fr: 'francais french', en: 'anglais english' }[l]));
    add('cmd', T('Télécharger le CV (PDF)', 'Download the CV (PDF)'), '', A.cv(), 'cv resume pdf curriculum');
    add('cmd', T('Copier l\'adresse e-mail', 'Copy the email address'), '', () => navigator.clipboard && navigator.clipboard.writeText(A.mailAddr()), 'mail email courriel');
    add('cmd', T('Ouvrir l\'assistant SEYID AI', 'Open the SEYID AI assistant'), T('Questions sur le profil, sans envoi de données', 'Questions about the profile, no data sent'),
      () => A.load('/js/assistant.js').then(() => window.SeyidAI && SeyidAI.open()), 'assistant ai chat question aide help');
    if (A.page === 'home') {
      /* accueil : tout se passe dans la page */
      add('cmd', T('Changer de thème', 'Switch theme'), THEMES.name === 'lunar' ? T('Passer au thème sombre', 'Go to the dark theme') : T('Passer au thème clair', 'Go to the light theme'), () => THEMES.set(THEMES.name === 'lunar' ? 'deep' : 'lunar'));
      add('cmd', T('Ouvrir le terminal', 'Open the terminal'), T('Explorer le portfolio en ligne de commande', 'Explore the portfolio from the command line'), () => { const b = document.querySelector('[data-lab=term]'); if (b) b.click(); A.aller('terminal'); if (window.VERRE) setTimeout(VERRE.focus, 700); });
      if (window.POSTES) add('sect', T('Projets', 'Projects'), T('Huit démonstrations', 'Eight demos'), () => A.aller('projets'), 'apps portfolio');
      (window.POSTES ? POSTES.liste : []).forEach(p => add('cmd', p.t, T('Ouvrir le projet · ' + p.s, 'Open the project · ' + p.s), () => { A.aller('projets'); POSTES.montre(p.id); }, 'projet project application app ' + p.id + ' ' + p.s));
      add('cmd', T('Me contacter', 'Contact me'), 'E-mail, LinkedIn, GitHub', () => A.aller('contact'), 'contact message email stage pfe hire');
      [['about', 'ab.t'], ['expertises', 'xp.t'], ['competences', 'co.title'], ['parcours', 'ci.title'], ['lab', 'la.t'], ['commits', 'vc.t'], ['contact', 'mc.contact']].forEach(([id, k]) => { const h = document.querySelector('#' + id + ' h2,#' + id + ' h1'); if (h) add('sect', h.textContent.trim(), '', () => A.aller(id), id); });
    } else add('cmd', T('Réglages d\'affichage', 'Display settings'), T('Langue, thème et son', 'Language, theme and sound'),
      () => { const b = document.querySelector('[data-settings]'); b && b.click(); }, 'reglages settings parametres theme son');
    /* les deux autres pages du site */
    add('page', t('dz.tout'), '', '/complet/', 'complet version detaillee detailed');
    add('page', T('Mes projets, sur GitHub', 'My projects, on GitHub'), 'github.com/seyidmedsalem', 'https://github.com/seyidmedsalem', 'projets projects github code depot repo java spring react mobile');
    add('page', 'Inside My Code', T('Entrer dans mes applications, en 3D', 'Step inside my applications, in 3D'), '/inside/', 'inside explore 3d');
    return out;
  }

  function score(it, words) {
    let sc = 0;
    for (const w of words) {
      const i = it.key.indexOf(w);
      if (i < 0) return -1;
      sc += i === 0 ? 3 : (it.key[i - 1] === ' ' ? 2 : 1);
      if (norm(lx(it.title)).includes(w)) sc += 3;
    }
    /* accueil : ce qui se passe dans la page d'abord */
    return A.page === 'home' && /^(cmd|sect)$/.test(it.g) ? sc + 3 : sc;
  }

  let dlg, input, list, info, all = [], shown = [], cur = 0, lastFocus;
  const ORDER = ['cmd', 'sect', 'page'];

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'palette';
    dlg.setAttribute('aria-label', L(S.label));
    dlg.innerHTML = `<div class="pal-box"><div class="pal-top"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="text" enterkeyhint="go" id="palQ" role="combobox" aria-expanded="true" aria-controls="palList" aria-autocomplete="list" autocomplete="off" spellcheck="false">
      <button type="button" class="pal-x">Esc</button></div>
      <ul id="palList" role="listbox"></ul><p class="pal-info small" aria-live="polite"></p></div>`;
    document.body.appendChild(dlg);
    input = dlg.querySelector('input'); list = dlg.querySelector('ul'); info = dlg.querySelector('.pal-info');
    input.addEventListener('input', render);
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
      else if (e.key === 'Enter') { e.preventDefault(); run(shown[cur]); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Home' && e.ctrlKey) { cur = 0; mark(); }
    });
    list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) run(shown[+li.dataset.i]); });
    list.addEventListener('mousemove', e => { const li = e.target.closest('[data-i]'); if (li && +li.dataset.i !== cur) { cur = +li.dataset.i; mark(false); } });
    dlg.querySelector('.pal-x').addEventListener('click', close);
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
  }
  function labels() {
    dlg.setAttribute('aria-label', L(S.label));
    input.placeholder = L(S.ph); input.setAttribute('aria-label', L(S.label));
    dlg.querySelector('.pal-x').setAttribute('aria-label', L(S.close));
  }
  function render() {
    const q = norm(input.value).trim(), words = q.split(/\s+/).filter(Boolean);
    let res;
    if (!words.length) res = all.filter(i => i.g === 'cmd' || i.g === (A.page === 'home' ? 'sect' : 'page') || i.g === 'page');
    else res = all.map(i => [i, score(i, words)]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1] || ORDER.indexOf(a[0].g) - ORDER.indexOf(b[0].g)).map(x => x[0]).slice(0, 30);
    /* regroupe par catégorie en gardant l'ordre de pertinence des groupes */
    const groups = []; res.forEach(i => { if (!groups.includes(i.g)) groups.push(i.g); });
    if (!words.length) groups.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    shown = []; let html = '';
    groups.forEach(g => {
      html += `<li role="presentation" class="pal-g">${esc(L(S.g[g]))}</li>`;
      res.filter(i => i.g === g).forEach(i => { html += `<li role="option" id="pal-${shown.length}" data-i="${shown.length}" aria-selected="false"><b>${esc(lx(i.title))}</b>${i.sub ? `<span>${esc(lx(i.sub))}</span>` : ''}</li>`; shown.push(i); });
    });
    list.innerHTML = html || `<li class="pal-none" role="presentation">${esc(L(S.none))}</li>`;
    info.textContent = (words.length ? L(S.count).replace('{n}', shown.length) + ' · ' : '') + L(S.hint);
    cur = 0; mark();
  }
  function mark(scroll = true) {
    list.querySelectorAll('[aria-selected="true"]').forEach(x => x.setAttribute('aria-selected', 'false'));
    const li = list.querySelector(`[data-i="${cur}"]`);
    if (li) { li.setAttribute('aria-selected', 'true'); input.setAttribute('aria-activedescendant', li.id); if (scroll) li.scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  }
  function move(d) { if (!shown.length) return; cur = (cur + d + shown.length) % shown.length; mark(); }
  function run(it) {
    if (!it) return;
    close();
    if (typeof it.act === 'function') { it.act(); return; }
    if (A.ouvrirLieu && A.ouvrirLieu(it.act)) return;
    const u = new URL(it.act, location.origin);
    if (u.pathname === location.pathname && u.hash) { location.hash = u.hash; return; }
    location.href = it.act;
  }
  function close() { if (dlg && dlg.open) dlg.close(); }
  function open(q) {
    if (!dlg) { build(); A.onLang(() => { if (dlg.open) { all = items(); labels(); render(); } }); }
    lastFocus = document.activeElement;
    all = items(); labels();
    input.value = q || '';
    if (!dlg.open) dlg.showModal();
    render(); input.focus();
  }
  window.Palette = { open, close };
})();
