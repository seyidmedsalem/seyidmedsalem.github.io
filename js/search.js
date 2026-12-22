/* Palette de recherche et de commandes (Cmd/Ctrl + K, « / », bouton loupe).
   Tout est local : l'index est construit à partir du contenu déjà chargé (pages, projets, laboratoires,
   études techniques, recommandations) ; aucune requête n'est envoyée. Les études sont chargées à la demande. */
(function () {
  const A = window.APP, K = window.CONTENT;
  const { t, L, esc } = A;
  const T = (fr, en, ar) => ({ fr, en, ar });
  const S = {
    ph: T('Rechercher une page, un projet, une commande…', 'Search a page, project, command…', 'ابحث عن صفحة أو مشروع أو أمر…'),
    label: T('Recherche dans le portfolio', 'Search the portfolio', 'البحث في الموقع'),
    none: T('Aucun résultat. Essayez « MQTT », « Spring », « CV » ou « contact ».', 'No results. Try "MQTT", "Spring", "CV" or "contact".', 'لا نتائج. جرّب «MQTT» أو «Spring» أو «CV» أو «تواصل».'),
    hint: T('↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer', '↑ ↓ to choose · Enter to open · Esc to close', '↑ ↓ للاختيار · Enter للفتح · Esc للإغلاق'),
    count: T('{n} résultat(s)', '{n} result(s)', '{n} نتيجة'),
    close: T('Fermer la recherche', 'Close search', 'إغلاق البحث'),
    g: {
      cmd: T('Commandes', 'Commands', 'أوامر'), page: T('Pages', 'Pages', 'الصفحات'), proj: T('Projets', 'Projects', 'المشاريع'),
      lab: T('Laboratoires', 'Labs', 'المختبرات'), story: T('Études techniques', 'Technical stories', 'الدراسات التقنية')
    }
  };
  const DL = [
    ['kmeans', 'K-Means', T('Regroupement non supervisé', 'Unsupervised clustering', 'تجميع غير مُوجَّه')],
    ['knn', 'KNN', T('Classification par voisinage', 'Nearest-neighbour classification', 'تصنيف بالجيران')],
    ['linreg', T('Régression linéaire', 'Linear regression', 'الانحدار الخطي'), T('Moindres carrés, descente de gradient', 'Least squares, gradient descent', 'المربعات الصغرى والنزول التدريجي')],
    ['tree', T('Arbre de décision', 'Decision tree', 'شجرة القرار'), T('Gini, entropie, surapprentissage', 'Gini, entropy, overfitting', 'جيني والإنتروبيا والإفراط في التعلّم')],
    ['confusion', T('Matrice de confusion', 'Confusion matrix', 'مصفوفة الالتباس'), T('Précision, rappel, F1', 'Precision, recall, F1', 'الدقة والاستدعاء وF1')],
    ['apriori', 'Apriori', T('Règles d\'association', 'Association rules', 'قواعد الارتباط')],
    ['bi', T('Mini tableau de bord BI', 'Mini BI dashboard', 'لوحة ذكاء أعمال مصغّرة'), T('Indicateurs, tendances, export CSV', 'KPIs, trends, CSV export', 'مؤشرات واتجاهات وتصدير CSV')]
  ];
  const lx = v => typeof v === 'string' ? v : L(v);
  /* normalisation : minuscules, sans accents latins ni voyelles courtes arabes, alif unifié */
  const norm = s => String(s || '').replace(/\u00a0/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

  function items() {
    const out = [];
    const add = (g, title, sub, act, extra) => out.push({ g, title, sub: sub || '', act, key: norm([title, sub, extra || ''].join(' ')) });
    /* commandes */
    ['fr', 'en', 'ar'].filter(l => l !== A.lang).forEach(l => add('cmd', { fr: 'Français', en: 'English', ar: 'العربية' }[l], T('Changer la langue', 'Change language', 'تغيير اللغة'), () => A.applyLang(l), 'langue language lang ' + l + ' ' + { fr: 'francais french فرنسية', en: 'anglais english انجليزية', ar: 'arabe arabic عربية' }[l]));
    add('cmd', A.isRec() ? T('Quitter le mode recruteur', 'Leave recruiter mode', 'مغادرة وضع المُوظِّف') : T('Activer le mode recruteur', 'Switch to recruiter mode', 'تفعيل وضع المُوظِّف'),
      T('Version compacte, à lire ou à imprimer', 'Compact version, to read or print', 'نسخة مختصرة للقراءة أو الطباعة'), () => A.setRec(!A.isRec()), 'recruteur recruiter rh mode imprimer');
    add('cmd', A.isXp() ? T('Quitter l\'exploration', 'Leave exploration', 'مغادرة الاستكشاف') : T('Activer l\'exploration', 'Turn on exploration', 'تفعيل الاستكشاف'),
      T('Ciel animé, astronaute et effets spatiaux', 'Animated sky, astronaut and space effects', 'سماء متحركة ورائد فضاء ومؤثرات'), () => A.setMode(A.isXp() ? 'pro' : 'explore'), 'exploration ciel espace effets');
    add('cmd', A.motion() ? T('Réduire les animations', 'Reduce animations', 'تقليل الحركات') : T('Réactiver les animations', 'Turn animations back on', 'إعادة تفعيل الحركات'),
      '', () => A.setCalm(A.motion()), 'animation motion calme');
    add('cmd', T('Mon parcours en 30 secondes', 'My journey in 30 seconds', 'مساري في 30 ثانية'), T('Présentation interactive', 'Interactive presentation', 'عرض تفاعلي'), () => A.load('/js/cinema.js').then(() => window.Cinema.open()), 'presentation cinema video film parcours intro 30 secondes seconds');
    add('cmd', T('Télécharger le CV (PDF)', 'Download the CV (PDF)', 'تنزيل السيرة الذاتية (PDF)'), '', '/cv-seyid-cheikh.pdf', 'cv resume pdf curriculum');
    add('cmd', T('Copier l\'adresse e-mail', 'Copy the email address', 'نسخ البريد الإلكتروني'), '', () => navigator.clipboard && navigator.clipboard.writeText(A.mailAddr()), 'mail email courriel');
    add('cmd', T('Ouvrir l\'assistant SEYID AI', 'Open the SEYID AI assistant', 'فتح المساعد SEYID AI'), T('Questions sur le profil, sans envoi de données', 'Questions about the profile, no data sent', 'أسئلة عن الملف الشخصي دون إرسال بيانات'),
      () => A.load('/js/assistant.js').then(() => window.SeyidAI && SeyidAI.open()), 'assistant ai chat question aide help');
    add('cmd', T('Réglages d\'affichage', 'Display settings', 'إعدادات العرض'), T('Langue, mode, animations, qualité, astronaute', 'Language, mode, animations, quality, astronaut', 'اللغة والوضع والحركات والجودة ورائد الفضاء'),
      () => { const b = document.querySelector('[data-settings]'); b && b.click(); }, 'reglages settings parametres qualite');
    /* pages du menu */
    const P = [['/', 'nav.home'], ['/projets/', 'nav.projects'], ['/explorer/', 'nav.explorer'], ['/laboratoires/', 'nav.labsAll'], ['/parcours/', 'nav.journey'],
      ['/competences/', 'nav.skills'], ['/etudes-techniques/', 'nav.stories'], ['/journal/', 'nav.journal'], ['/terminal/', 'nav.terminal'], ['/univers/', 'nav.universe'], ['/contact/', 'nav.contact']];
    if (document.querySelector('a[href="/documents/"]')) P.push(['/documents/', 'nav.docs']);
    P.forEach(([u, k]) => add('page', t(k), u, u));
    /* projets */
    (K.projects || []).forEach(p => add('proj', L(p.t), L(p.d), '/projets/' + p.slug + '/', (p.tags || []).join(' ') + ' ' + (p.stack || []).map(lx).join(' ')));
    /* laboratoires et modules du Data Lab */
    (K.labs || []).forEach(l => add('lab', L(l.t), L(l.d), l.url, (l.tags || []).join(' ')));
    DL.forEach(([id, n, d]) => add('lab', 'Data Lab · ' + lx(n), lx(d), '/laboratoires/data/?module=' + id, id));
    /* études techniques (si déjà chargées) */
    (K.stories || []).forEach(s => add('story', L(s.t), L(s.tag), '/etudes-techniques/#' + s.id, L(s.ctx)));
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
    return sc;
  }

  let dlg, input, list, info, all = [], shown = [], cur = 0, lastFocus;
  const ORDER = ['cmd', 'page', 'proj', 'lab', 'story'];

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
    if (!words.length) res = all.filter(i => i.g === 'cmd' || i.g === 'page');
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
    if (!K.stories) A.load('/js/content-stories.js').then(() => { if (dlg.open) { all = items(); render(); } }).catch(() => {});
  }
  window.Palette = { open, close };
})();
