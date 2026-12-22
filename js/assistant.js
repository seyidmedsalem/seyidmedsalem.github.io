/* SEYID AI : assistant local du portfolio, ouvert depuis l'astronaute ou la recherche.
   - Aucune requête réseau, aucune clé d'API, aucun modèle externe : des règles simples en FR/EN/AR.
   - Il ne répond qu'à partir des données déjà publiées sur le site (window.CONTENT) et renvoie vers les pages.
   - La conversation reste en mémoire dans l'onglet ; rien n'est enregistré ni envoyé. */
(function () {
  const A = window.APP, K = window.CONTENT;
  const { t, L, esc } = A;
  const T = (fr, en, ar) => ({ fr, en, ar });
  const norm = s => String(s || '').replace(/\u00a0/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’']/g, ' ');
  const list = (arr, lang) => {
    if (arr.length < 2) return arr.join('');
    const and = { fr: ' et ', en: ' and ', ar: ' و' }[lang];
    return arr.slice(0, -1).join(lang === 'ar' ? '، ' : ', ') + and + arr[arr.length - 1];
  };

  const UI = {
    title: T('SEYID AI', 'SEYID AI', 'SEYID AI'),
    sub: T('Assistant local : vos questions ne quittent pas votre navigateur.', 'Local assistant: your questions never leave your browser.', 'مساعد محلي: أسئلتك لا تغادر متصفحك.'),
    ph: T('Posez une question sur le profil…', 'Ask a question about the profile…', 'اطرح سؤالاً عن الملف الشخصي…'),
    send: T('Envoyer', 'Send', 'إرسال'),
    close: T('Fermer l\'assistant', 'Close the assistant', 'إغلاق المساعد'),
    clear: T('Effacer', 'Clear', 'مسح'),
    log: T('Conversation avec SEYID AI', 'Conversation with SEYID AI', 'المحادثة مع SEYID AI'),
    you: T('Vous', 'You', 'أنت'),
    sugg: T('Suggestions', 'Suggestions', 'اقتراحات')
  };
  const CHIPS = [
    ['stage', T('Quand cherche-t-il un stage ?', 'When is he looking for an internship?', 'متى يبحث عن تدريب؟')],
    ['skills', T('Quelles compétences ?', 'Which skills?', 'ما هي مهاراته؟')],
    ['projects', T('Ses projets', 'His projects', 'مشاريعه')],
    ['edu', T('Sa formation', 'His education', 'تكوينه')],
    ['contact', T('Comment le contacter ?', 'How to contact him?', 'كيف أتواصل معه؟')],
    ['privacy', T('Mes données sont-elles envoyées ?', 'Is my data sent anywhere?', 'هل تُرسل بياناتي؟')]
  ];

  /* ---------- réponses : uniquement des faits présents dans CONTENT ---------- */
  const lg = () => A.lang;
  const colon = () => lg() === 'fr' ? ' : ' : ': ';
  const P = id => (K.projects || []).find(p => p.id === id);
  const link = (url, label) => ({ url, label });
  const R = {
    hello: () => ({ text: L(T('Bonjour ! Je réponds aux questions sur le parcours, les projets et les compétences de Seyid. Que voulez-vous savoir ?',
      'Hello! I answer questions about Seyid\'s background, projects and skills. What would you like to know?',
      'مرحباً! أجيب عن الأسئلة حول مسار سيد ومشاريعه ومهاراته. ماذا تريد أن تعرف؟')) }),
    who: () => {
      const e = K.education[0];
      return { text: L(T(`Seyid Ahmedsalem Cheikh est développeur full-stack et IoT. Il prépare le ${L(e.t)} (${L(e.when)}) à la ${L(e.o)}.`,
        `Seyid Ahmedsalem Cheikh is a full-stack and IoT developer. He is studying for a ${L(e.t)} (${L(e.when)}) at the ${L(e.o)}.`,
        `سيد أحمد سالم الشيخ مطوّر Full-Stack وإنترنت الأشياء. يتابع ${L(e.t)} (${L(e.when)}) في ${L(e.o)}.`)),
        links: [link('/parcours/', t('nav.journey')), link('/projets/', t('nav.projects'))] };
    },
    stage: () => {
      const e = K.education[0];
      return { text: L(T(`Il recherche un stage de fin d'études (PFE) en 2027, dans le cadre de son ${L(e.t)} (${L(e.when)}). Le plus simple est de lui écrire via la page Contact.`,
        `He is looking for a final-year internship (PFE) in 2027, as part of his ${L(e.t)} (${L(e.when)}). The easiest way is to write to him through the Contact page.`,
        `يبحث عن تدريب نهاية الدراسة (PFE) سنة 2027 في إطار ${L(e.t)} (${L(e.when)}). أسهل طريقة هي مراسلته عبر صفحة التواصل.`)),
        links: [link('/contact/', t('nav.contact')), link(A.cv(), t('nav.cv'))] };
    },
    skills: () => ({ text: L(T('Ses domaines techniques : ', 'His technical areas: ', 'مجالاته التقنية: ')) + (K.skills || []).map(s => `${L(s.n)} (${L(s.d)})`).join(lg() === 'ar' ? '؛ ' : ' ; ') + '.',
      links: [link('/competences/', t('nav.skills'))] }),
    projects: () => ({ text: L(T(`${K.projects.length} projets sont présentés : ${list(K.projects.map(p => L(p.t)), 'fr')}. Lequel vous intéresse ?`,
      `${K.projects.length} projects are presented: ${list(K.projects.map(p => L(p.t)), 'en')}. Which one interests you?`,
      `يعرض الموقع ${K.projects.length} مشاريع: ${list(K.projects.map(p => L(p.t)), 'ar')}. أيّها يهمّك؟`)),
      links: [link('/projets/', t('nav.projects'))] }),
    edu: () => ({ text: K.education.map(e => `${L(e.t)}${colon()}${L(e.o)} (${L(e.when)})`).join(lg() === 'ar' ? '. ' : '. ') + '.',
      links: [link('/parcours/#formation', t('nav.edu'))] }),
    exp: () => ({ text: L(T('Trois stages : ', 'Three internships: ', 'ثلاثة تدريبات: ')) + K.experiences.map(x => `${x.org}, ${L(x.role)} (${L(x.when)})`).join(lg() === 'ar' ? '؛ ' : ' ; ') + '.',
      links: [link('/parcours/', t('nav.journey'))] }),
    langs: () => ({ text: L(T('Langues : ', 'Languages: ', 'اللغات: ')) + K.langs.map(x => `${L(x.n)} (${L(x.l)})`).join(lg() === 'ar' ? '، ' : ', ') + '.' }),
    contact: () => ({ text: L(T(`Par e-mail (${A.mailAddr()}), par le formulaire de la page Contact, ou sur LinkedIn et GitHub.`,
      `By email (${A.mailAddr()}), through the form on the Contact page, or on LinkedIn and GitHub.`,
      `عبر البريد الإلكتروني (${A.mailAddr()})، أو استمارة صفحة التواصل، أو على LinkedIn وGitHub.`)),
      links: [link('/contact/', t('nav.contact')), link('https://www.linkedin.com/in/seyid-cheikh/', 'LinkedIn'), link('https://github.com/seyidmedsalem', 'GitHub')] }),
    phone: () => ({ text: L(T('Aucun numéro de téléphone n\'est publié sur ce site. Le mieux est d\'écrire par e-mail ou via le formulaire de contact.',
      'No phone number is published on this site. The best way is to write by email or through the contact form.',
      'لا يُنشر أي رقم هاتف في هذا الموقع. الأفضل هو المراسلة عبر البريد الإلكتروني أو استمارة التواصل.')),
      links: [link('/contact/', t('nav.contact'))] }),
    cv: () => ({ text: L(T('Le CV est disponible en PDF (en français et en anglais, sans numéro de téléphone).', 'The CV is available as a PDF (in English and French, without phone number).', 'السيرة الذاتية متاحة بصيغة PDF (بالفرنسية والإنجليزية، دون رقم هاتف).')),
      links: [link(A.cv(), t('nav.cv'))] }),
    location: () => ({ text: L(T('Il est originaire de Mauritanie (licence à Nouakchott) et étudie actuellement à Rabat, au Maroc.',
      'He is from Mauritania (bachelor\'s in Nouakchott) and currently studies in Rabat, Morocco.',
      'هو من موريتانيا (الإجازة في نواكشوط) ويدرس حالياً في الرباط بالمغرب.')),
      links: [link('/parcours/#voyage', t('nav.journey'))] }),
    labs: () => ({ text: L(T('Trois laboratoires interactifs : ', 'Three interactive labs: ', 'ثلاثة مختبرات تفاعلية: ')) + K.labs.map(l => L(l.t)).join(lg() === 'ar' ? '، ' : ', ') + '. ' +
      L(T('Le Data Lab contient des démonstrations pédagogiques sur des données fictives, distinctes des projets réels.', 'The Data Lab holds teaching demos on made-up data, separate from the real projects.', 'يضم مختبر البيانات عروضاً تعليمية على بيانات وهمية، منفصلة عن المشاريع الحقيقية.')),
      links: K.labs.map(l => link(l.url, L(l.t))) }),
    stories: () => ({ text: L(T('La page « Comment je résous les problèmes » détaille six décisions techniques tirées du code de ses dépôts, avec leurs limites.',
      'The "How I solve problems" page details six technical decisions taken from the code of his repositories, with their limits.',
      'تعرض صفحة «كيف أحلّ المشكلات» ستة قرارات تقنية مأخوذة من شيفرة مستودعاته، مع حدودها.')),
      links: [link('/etudes-techniques/', t('nav.stories'))] }),
    rec: () => ({ text: L(T('Le mode recruteur affiche une version sobre : titres professionnels, peu d\'animations, l\'essentiel en premier.',
      'Recruiter mode shows a plain version: professional headings, few animations, essentials first.',
      'يعرض وضع المُوظِّف نسخة بسيطة: عناوين مهنية وحركات قليلة والأهم أولاً.')),
      links: [link('/?mode=recruteur', t('nav.home') + ' · ' + L(T('mode recruteur', 'recruiter mode', 'وضع المُوظِّف')))] }),
    hobbies: () => ({ text: L(T('Centres d\'intérêt : ', 'Interests: ', 'الاهتمامات: ')) + (K.hobbies[lg()] || []).join(lg() === 'ar' ? '، ' : ', ') + '.' }),
    privacy: () => ({ text: L(T('Rien n\'est envoyé : je fonctionne entièrement dans votre navigateur, sans service d\'IA externe. La conversation n\'est pas enregistrée et disparaît quand vous quittez la page.',
      'Nothing is sent: I run entirely in your browser, with no external AI service. The conversation is not saved and disappears when you leave the page.',
      'لا يُرسل أي شيء: أعمل بالكامل داخل متصفحك دون أي خدمة ذكاء اصطناعي خارجية. لا تُحفظ المحادثة وتختفي عند مغادرة الصفحة.')) }),
    thanks: () => ({ text: L(T('Avec plaisir ! Autre chose ?', 'You\'re welcome! Anything else?', 'بكل سرور! هل من شيء آخر؟')) }),
    project: id => {
      const p = P(id);
      return { text: `${L(p.t)}${colon()}${L(p.d)}` + (p.tags && p.tags.length ? ' (' + p.tags.join(', ') + ')' : ''),
        links: [link('/projets/' + p.slug + '/', L(p.t))].concat(p.repo ? [link('https://github.com/seyidmedsalem/' + p.repo, t('m.codeBtn'))] : []) };
    },
    unknown: () => ({ text: L(T('Je ne réponds qu\'aux questions sur le profil de Seyid : stage, compétences, projets, formation, langues, contact. Essayez une suggestion ci-dessous, ou la recherche (Ctrl K).',
      'I only answer questions about Seyid\'s profile: internship, skills, projects, education, languages, contact. Try a suggestion below, or search (Ctrl K).',
      'أجيب فقط عن الأسئلة المتعلقة بملف سيد: التدريب والمهارات والمشاريع والتكوين واللغات والتواصل. جرّب أحد الاقتراحات أدناه أو البحث (Ctrl K).')) })
  };

  /* ---------- reconnaissance de l'intention par mots-clés (normalisés) ---------- */
  const KW = {
    hello: ['bonjour', 'salut', 'hello', 'hi', 'hey', 'salam', 'bonsoir', 'مرحبا', 'السلام', 'اهلا'],
    who: ['qui es', 'qui est', 'presente', 'profil', 'about him', 'who is', 'who are', 'yourself', 'من هو', 'من انت', 'عرف', 'نبذه'],
    stage: ['stage', 'pfe', 'intern', 'disponib', 'available', 'embauche', 'recrut', 'hire', 'opportunit', 'تدريب', 'متاح', 'توظيف', 'تربص'],
    skills: ['competenc', 'skill', 'technolog', 'stack', 'maitris', 'outil', 'tools', 'framework', 'java', 'spring', 'react', 'python', 'django', 'laravel', 'docker', 'مهار', 'تقني', 'ادوات'],
    projects: ['projet', 'project', 'realisation', 'portfolio', 'travaux', 'application', 'mobile', 'iphone', 'android', 'swift', 'مشروع', 'تطبيق', 'مشاريع', 'انجاز'],
    edu: ['formation', 'master', 'licence', 'etude', 'etudi', 'stud', 'bachelor', 'university', 'cursus', 'universit', 'diplom', 'education', 'degree', 'school', 'ecole', 'iscae', 'faculte', 'ماستر', 'دراس', 'جامع', 'تكوين', 'شهاد', 'اجازه'],
    exp: ['quels stages', 'ses stages', 'stages a', 'internships', 'past internships', 'which internships', 'تدريبات', 'التدريبات', 'experience', 'entreprise', 'syskat', 'nic', 'work', 'job', 'company', 'خبر', 'شرك', 'عمل'],
    langs: ['langues', 'langue parl', 'parle', 'speak', 'languages', 'anglais', 'english', 'francais', 'لغات', 'لغه', 'يتكلم', 'يتحدث'],
    contact: ['contact', 'mail', 'joindre', 'ecrire', 'reach', 'linkedin', 'github', 'تواصل', 'بريد', 'راسل', 'اتصل'],
    phone: ['telephone', 'numero', 'phone', 'whatsapp', 'appeler', 'call', 'هاتف', 'رقم', 'واتساب'],
    cv: ['cv', 'resume', 'curriculum', 'سيره'],
    location: ['ou habite', 'ou est', 'ville', 'pays', 'where', 'based', 'location', 'rabat', 'nouakchott', 'maroc', 'mauritan', 'اين', 'مدين', 'بلد', 'الرباط', 'نواكشوط'],
    labs: ['laborato', 'lab', 'labs', 'demo', 'simulat', 'data lab', 'kmeans', 'k-means', 'machine learning', 'مختبر', 'محاكا', 'عرض'],
    stories: ['probleme', 'resous', 'decision', 'etude technique', 'solve', 'problem', 'مشكل', 'قرار'],
    rec: ['recruteur', 'recruiter', 'mode rh', 'وضع'],
    hobbies: ['loisir', 'hobb', 'passion', 'interet', 'interest', 'هواي', 'اهتمام'],
    privacy: ['donnee', 'privacy', 'envoy', 'enregistr', 'chatgpt', 'openai', 'api', 'data', 'sent', 'stored', 'saved', 'stock', 'confidential', 'خصوصي', 'بيانات', 'ترسل'],
    thanks: ['merci', 'thank', 'thx', 'شكرا', 'شكر']
  };
  const PROJ = {
    irrigation: ['arrosage', 'irrigation', 'esp32', 'mqtt', 'iot', 'ري', 'سقي'],
    odeurs: ['odeur', 'nez', 'olfact', 'smell', 'odor', 'odour', 'nose', 'رائح', 'روائح'],
    examai: ['exam ai', 'examai', 'qcm', 'flashcard', 'quiz', 'revision'],
    depenses: ['depense', 'budget', 'expense', 'مصاريف', 'نفقات'],
    tournois: ['tournoi', 'tournament', 'sport', 'eureka', 'feign', 'بطول'],
    ecommerce: ['ecommerce', 'e-commerce', 'commerce', 'commande', 'order', 'shop', 'تجار'],
    ascenseur: ['ascenseur', 'elevator', 'lift', 'thread', 'semaphore', 'concurren', 'مصعد'],
    dari: ['dari', 'logement', 'housing', 'flutter', 'سكن'],
    pharmacie: ['pharmacie', 'pharmacy', 'صيدلي'],
    nicmr: ['nic.mr', 'domaine', 'domain', '.mr', 'نطاق']
  };
  function answer(q) {
    const n = ' ' + norm(q) + ' ';
    /* mots latins : début de mot (« where » ne doit pas trouver « anywhere ») ; mots de 3 lettres ou moins : mot entier ;
       mots arabes : sous-chaîne, à cause des préfixes collés (ال، و، ب…) */
    const hit = w => {
      const x = norm(w), re = x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (/[\u0600-\u06ff]/.test(x)) return n.includes(x);
      return new RegExp('[^a-z0-9]' + re + (x.length <= 3 ? '(?![a-z0-9])' : '')).test(n);
    };
    /* un projet précis est cité : réponse sur ce projet, sauf si la question porte clairement sur autre chose */
    let best = null, bs = 0;
    for (const k in KW) { const s = KW[k].filter(hit).length; if (s > bs) { bs = s; best = k; } }
    let proj = null;
    for (const id in PROJ) if (P(id) && PROJ[id].some(hit)) { proj = id; break; }
    if (proj && (!best || ['projects', 'skills', 'labs', 'stories', 'exp', 'langs'].includes(best))) return R.project(proj);
    return best ? R[best]() : R.unknown();
  }

  /* ---------- interface ---------- */
  let dlg, log, input, chipsBox, lastFocus;
  function bubble(who, text, links) {
    const li = document.createElement('li');
    li.className = 'ai-msg ' + who;
    if (who === 'me') { const s = document.createElement('span'); s.className = 'sr-only'; s.textContent = L(UI.you) + ' : '; li.appendChild(s); }
    const p = document.createElement('p'); p.textContent = text; li.appendChild(p);
    if (links && links.length) {
      const d = document.createElement('div'); d.className = 'ai-links';
      links.forEach(l => { const a = document.createElement('a'); a.href = l.url; a.textContent = l.label + (l.url.startsWith('http') ? ' ↗' : ' →'); if (l.url.endsWith('.pdf')) a.setAttribute('download', ''); d.appendChild(a); });
      li.appendChild(d);
    }
    log.appendChild(li);
    log.scrollTop = log.scrollHeight;
  }
  function ask(q, intent) {
    q = String(q || '').trim().slice(0, 300);
    if (!q) return;
    bubble('me', q);
    const r = intent ? R[intent]() : answer(q);
    setTimeout(() => bubble('bot', r.text, r.links), A.motion() ? 220 : 0);
  }
  function labels() {
    dlg.setAttribute('aria-label', L(UI.title));
    dlg.querySelector('.ai-sub').textContent = L(UI.sub);
    input.placeholder = L(UI.ph); input.setAttribute('aria-label', L(UI.ph));
    dlg.querySelector('.ai-send').setAttribute('aria-label', L(UI.send));
    dlg.querySelector('.ai-x').setAttribute('aria-label', L(UI.close));
    const hb = dlg.querySelector('.ai-hide'); hb.setAttribute('aria-label', A.t('ai.hide')); hb.title = A.t('ai.hide');
    dlg.querySelector('.ai-clear').textContent = L(UI.clear);
    log.setAttribute('aria-label', L(UI.log));
    chipsBox.setAttribute('aria-label', L(UI.sugg));
    chipsBox.innerHTML = CHIPS.map(([k, q]) => `<button type="button" data-k="${k}">${esc(L(q))}</button>`).join('');
  }
  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'ai-panel';
    dlg.innerHTML = `<div class="ai-box">
      <header class="ai-head"><span class="ai-dot" aria-hidden="true"></span><div><h2>SEYID AI</h2><p class="ai-sub small"></p></div>
        <button type="button" class="ai-clear small"></button><button type="button" class="ai-hide"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3 4.1M6.6 6.6C4.3 8 2.7 10.2 2 12c1 2.5 5 7 10 7a10 10 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg></button><button type="button" class="ai-x"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <ul class="ai-log" role="log" aria-live="polite"></ul>
      <div class="ai-chips" role="group"></div>
      <form class="ai-form"><input type="text" maxlength="300" autocomplete="off" enterkeyhint="send"><button type="submit" class="ai-send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button></form></div>`;
    document.body.appendChild(dlg);
    log = dlg.querySelector('.ai-log'); input = dlg.querySelector('input'); chipsBox = dlg.querySelector('.ai-chips');
    dlg.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const q = input.value; input.value = ''; ask(q); });
    chipsBox.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) ask(b.textContent, b.dataset.k); });
    dlg.querySelector('.ai-x').addEventListener('click', close);
    /* masquer l'astronaute (il revient avec « Afficher l'astronaute » en bas de page ou dans Réglages) */
    dlg.querySelector('.ai-hide').addEventListener('click', () => { close(); A.setAstro && A.setAstro('hidden'); });
    dlg.querySelector('.ai-clear').addEventListener('click', () => { log.innerHTML = ''; bubble('bot', R.hello().text); input.focus(); });
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
    A.onLang(() => labels());
    labels();
    bubble('bot', R.hello().text);
  }
  function open() {
    if (!dlg) build();
    lastFocus = document.activeElement;
    if (!dlg.open) dlg.showModal();
    if (A.fine) input.focus(); else dlg.querySelector('.ai-x').focus();
  }
  function close() { if (dlg && dlg.open) dlg.close(); }
  window.SeyidAI = { open, close, answer: q => answer(q) };
})();
