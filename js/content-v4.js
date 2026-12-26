/* Version 4 (refonte minimaliste) : textes courts dans les trois langues et illustrations au trait.
   Les illustrations n'utilisent que les variables du thème : un seul accent, le reste en gris. */
(function () {
  const I = window.I18N, K = window.CONTENT;
  const add = (fr, en, ar) => { Object.assign(I.fr, fr); Object.assign(I.en, en); Object.assign(I.ar, ar); };

  /* titres complets des deux projets en microservices */
  const T = (id, fr, en, ar) => { const p = K.projects.find(x => x.id === id); if (p) p.t = { fr, en, ar }; };
  T('tournois', 'Tournois sportifs en microservices', 'Sports tournaments in microservices', 'بطولات رياضية بالخدمات المصغّرة');
  T('ecommerce', 'E-commerce en microservices', 'E-commerce in microservices', 'تجارة إلكترونية بالخدمات المصغّرة');
  /* trois technologies principales, dans l'ordre affiché */
  const MAIN = { irrigation: ['ESP32', 'MQTT', 'React'], odeurs: ['FastAPI', 'Random Forest', 'SwiftUI'], examai: ['SwiftUI', 'Kotlin', 'Cloudflare'], depenses: ['SwiftUI', 'SwiftData', 'Swift Charts'], tournois: ['Spring Boot', 'Spring Cloud', 'Docker'], ecommerce: ['Spring Boot', 'OpenFeign', 'Docker'], ascenseur: ['Java', 'Threads', 'Swing'], dari: ['Laravel', 'Flutter', 'Dart'], pharmacie: ['Java', 'Spring Boot', 'MySQL'], nicmr: ['Web', 'Dashboard'] };
  K.projects.forEach(p => { p.main = MAIN[p.id] || p.tags.slice(0, 3); ['fr', 'en', 'ar'].forEach(l => { I[l]['pjt.' + p.id] = p.t[l]; I[l]['pjd.' + p.id] = p.d[l]; }); });

  add({
    'lang.title': 'Langues', 'gh.lead': 'Mes contributions publiques, mises à jour chaque jour.', 'gh.title': 'Activité GitHub', 'master.title': 'Modules du Master', 'master.lead': 'Deux semestres étudiés, le troisième en cours, puis le stage de fin d\'études.', 'sk.also': 'J\'utilise ou j\'étudie aussi', 'hero.ctaCVs': 'Mon CV', 'nav.explorer': 'Explorer', 'nav.settings': 'Réglages', 'nav.exitxp': 'Quitter l\'exploration', 'nav.exitrec': 'Quitter le mode recruteur', 'page.explorer': 'Explorer',
    'hero.badge': 'Disponible pour un stage PFE en 2027', 'hero.job': 'Développeur Full-Stack & IoT',
    'hero.intro': 'Étudiant en Master 2 à Rabat, je développe des applications web, des architectures distribuées et des objets connectés.',
    'hero.mail': 'E-mail',
    'home.projT': 'Mes projets', 'home.projS': 'Trois projets personnels, avec leur code sur GitHub.', 'home.discover': 'Cliquer pour voir', 'home.touch': 'Toucher pour voir', 'term.homeT': 'Terminal', 'term.homeS': 'Découvrez mon profil en ligne de commande : choisissez une commande ou écrivez-la.', 'term.full': 'Ouvrir le terminal complet', 'home.allP': 'Voir tous mes projets',
    'pjs.irrigation': 'Système IoT qui surveille l\'humidité du sol et automatise l\'arrosage.',
    'pjs.odeurs': 'Nez électronique qui reconnaît les odeurs, sur iPhone, Watch et web.',
    'set.dark': 'Sombre', 'set.light': 'Clair', 'home.state': 'Du capteur à l’iPhone. Je conçois des objets connectés, des services web et des applications mobiles.',
    'proj.lineT': 'Tous mes projets, d’un coup d’œil.', 'proj.closeT': 'Regardez de plus près.', 'proj.prev': 'Précédent', 'proj.next': 'Suivant', 'proj.quick': 'Accès rapide aux projets',
    'pjn.irrigation': 'Arrosage', 'pjn.odeurs': 'Odeurs', 'pjn.examai': 'Exam AI', 'pjn.depenses': 'Mes Dépenses', 'pjn.tournois': 'Tournois', 'pjn.ecommerce': 'E-commerce', 'pjn.ascenseur': 'Ascenseur', 'pjn.dari': 'Dari', 'pjn.pharmacie': 'Pharmacie', 'pjn.nicmr': 'Domaines .mr',
    'home.more': 'En savoir plus',
    'pjs.examai': 'Transforme un cours en résumé, QCM, cartes mémoire et examen blanc.',
    'pjs.depenses': 'Suivi des dépenses et des budgets sur iPhone, avec statistiques.',
    'pjs.tournois': 'Calendrier automatique, scores et classement, en services indépendants.',
    'pjs.ecommerce': 'Boutique en services : stock réservé, commandes suivies jusqu\'à la livraison.',
    'pjs.ascenseur': 'Plusieurs cabines, un thread chacune, et un algorithme qui réduit l\'attente.',
    'pjs.dari': 'Application consacrée au logement et à l\'achat.', 'proj.acad': 'Projet de fin d\'études',
    'pjs.pharmacie': 'Gestion des stocks, des ventes et des fournisseurs, en équipe.',
    'pjs.nicmr': 'Application web de suivi de l\'état des noms de domaine.',
    'tl.title': 'Mon parcours', 'tl.all': 'Découvrir mon parcours complet',
    'tl.1y': '2025 – 2027', 'tl.1t': 'Master Ingénierie du Développement Logiciel et Décisionnel', 'tl.1o': 'Université Mohammed V de Rabat',
    'tl.5y': '2026', 'tl.5t': 'Stage chez NIC.mr', 'tl.5o': 'Réseaux et services Internet',
    'tl.2y': '2024', 'tl.2t': 'Stage chez Syskat', 'tl.2o': 'Développement d\'une application de gestion de pharmacie',
    'tl.3y': '2023', 'tl.3t': 'Stage chez NIC.mr', 'tl.3o': 'Développement d\'une application de suivi des domaines .mr',
    'tl.4y': '2022 – 2025', 'tl.4t': 'Licence Informatique et Gestion', 'tl.4o': 'ISCAE, Nouakchott',
    'sk4.title': 'Compétences', 'sk4.back': 'Backend', 'sk4.front': 'Frontend', 'sk4.iot': 'IoT et infrastructure', 'sk4.data': 'Data et décisionnel', 'sk4.dataNote': 'Étudié pendant mon Master', 'sk4.mobile': 'Mobile', 'sk4.all': 'Explorer mes compétences',
    'ct.title': 'Travaillons ensemble', 'ct.text': 'Je recherche un stage de fin d\'études en 2027. Vous souhaitez discuter d\'une opportunité ou d\'un projet ? Écrivez-moi.', 'ct.cta': 'Me contacter',
    'contact.title': 'Travaillons ensemble', 'contact.lead': 'Je recherche un stage de fin d\'études en 2027. Écrivez-moi, je réponds par e-mail.',
    'foot.up': 'Retour en haut',
    'proj.title': 'Mes projets', 'proj.lead': 'Projets personnels et applications réalisées en stage.',
    'labs.lead': 'Trois démonstrations interactives, exécutées dans votre navigateur.', 'labs.go': 'Ouvrir',
    'lbs.arch': 'Suivez un message à travers une architecture IoT ou des microservices.', 'lbs.play': 'Lancez du code et observez ce qu\'il fait, étape par étape.', 'lbs.data': 'Manipulez des algorithmes de machine learning et de BI.',
    'lab.lead': 'Suivez un message, du capteur au tableau de bord ou d\'un service à l\'autre.', 'pg.lead': 'Choisissez une démonstration, lancez-la et lisez son code.', 'dl.lead': 'Des algorithmes de data science à manipuler, avec leur code Python.', 'dl.leadShort': 'Des algorithmes de data science à manipuler.',
    'lt.sim': 'Simulation', 'lt.par': 'Paramètres', 'lt.exp': 'Explication', 'lt.code': 'Code', 'lt.log': 'Messages', 'lt.res': 'Résultats', 'lt.label': 'Parties du laboratoire',
    'voy.title': 'Mon parcours', 'voy.lead': 'De Nouakchott à Rabat : mes études et mes trois stages.', 'jn.tl': 'Études et stages', 'jn.more': 'Détails',
    'jn.earthT': 'Mon voyage sur la Terre', 'jn.earthL': 'Le même parcours, étape par étape, sur une carte.', 'jn.earthB': 'Explorer mon voyage en 3D', 'jn.load': 'Chargement…',
    'jn.docs': 'CV et documents', 'jn.master': 'Voir les modules du Master',
    'sk.title': 'Compétences', 'sk.lead': 'Ce que j\'utilise dans mes projets et ce que j\'étudie en Master.', 'sk.viewT': 'Vue interactive', 'sk.viewL': 'Mes domaines sous forme de système solaire.', 'gh.moreT': 'Vues détaillées de l\'activité',
    'ex.title': 'Explorer', 'ex.lead': 'Démonstrations, ressources et expériences facultatives.', 'ex.search': 'Rechercher sur le site',
    'ex.g1': 'Laboratoires', 'ex.g2': 'Découvrir', 'ex.g3': 'Ressources',
    'ex.uni': 'Mon univers 3D', 'ex.uniD': 'Pilotez un vaisseau entre les pages du site.', 'ex.cine': 'Présentation de 30 secondes', 'ex.cineD': 'Mon parcours, raconté en six scènes.',
    'ex.term': 'Terminal interactif', 'ex.termD': 'Le portfolio en ligne de commande.', 'ex.sk': 'Visualisation des compétences', 'ex.skD': 'Mes domaines en système solaire.', 'ex.ai': 'Assistant SEYID AI', 'ex.aiD': 'Posez une question sur mon profil. Rien n\'est envoyé.',
    'ex.st': 'Études techniques', 'ex.stD': 'Des décisions tirées du code de mes projets.', 'ex.gh': 'Activité GitHub', 'ex.ghD': 'Mes contributions sur douze mois.', 'ex.jr': 'Journal technique', 'ex.jrD': 'Notes et retours d\'expérience.', 'ex.doc': 'Documents', 'ex.docD': 'CV et documents publics.',
    'xp.title': 'Mode exploration', 'xp.off': 'Ciel animé, astronaute, mini-jeu et effets spatiaux.', 'xp.on': 'Le mode exploration est actif sur tout le site.',
    'pjv.feats': 'L\'essentiel', 'pjv.full': 'Voir la fiche complète',
    'fx.btn': 'Effets spatiaux', 'fx.spin': 'Faire tourner la planète', 'fx.shoot': 'Étoiles filantes', 'fx.ai': 'Parler à l\'astronaute', 'fx.astro': 'Accrochez-vous !', 'fx.tip': 'Planète : glisser, double clic, appui long. Ciel : un clic ou un toucher.',
    'xp.start': 'Activer l\'exploration', 'xp.stop': 'Passer en mode classique', 'xp.tools': 'Effets', 'xp.launch': 'Compte à rebours', 'xp.card': 'Ma carte de visite', 'xp.game': 'Mini-jeu de la fusée', 'xp.pres': 'Visite automatique',
    'prof.title': 'Personnaliser ma visite', 'prof.lead': 'Choisissez un profil pour voir les pages qui vous concernent.',
    'ctl.pro': 'Classique', 'set.persoB': 'Choisir un profil de visite', 'set.perso': 'Personnalisation', 'set.modeNote': 'L\'exploration ajoute le ciel animé et les effets spatiaux.', 'set.astroShow': 'Afficher l\'astronaute',
    'm.summary': 'Résumé', 'm.tech': 'Technologies', 'm.demoT': 'Démonstration', 'm.code4': 'Code source', 'm.sol4': 'Solution', 'm.openLab': 'Ouvrir la démonstration', 'm.more': 'Pour aller plus loin', 'm.noDemo': '', 'm.all': 'Tous mes projets'
  }, {
    'lang.title': 'Languages', 'gh.lead': 'My public contributions, updated every day.', 'gh.title': 'GitHub activity', 'master.title': 'Master\'s modules', 'master.lead': 'Two semesters completed, the third in progress, then the final-year internship.', 'sk.also': 'I also use or study', 'hero.ctaCVs': 'My CV', 'nav.explorer': 'Explore', 'nav.settings': 'Settings', 'nav.exitxp': 'Leave exploration', 'nav.exitrec': 'Leave recruiter mode', 'page.explorer': 'Explore',
    'hero.badge': 'Available for a final-year internship in 2027', 'hero.job': 'Full-Stack & IoT Developer',
    'hero.intro': 'Second-year Master\'s student in Rabat, I build web applications, distributed architectures and connected devices.',
    'hero.mail': 'Email',
    'home.projT': 'My projects', 'home.projS': 'Three personal projects, with their code on GitHub.', 'home.discover': 'Click to view', 'home.touch': 'Tap to view', 'term.homeT': 'Terminal', 'term.homeS': 'Explore my profile from the command line: pick a command or type it.', 'term.full': 'Open the full terminal', 'home.allP': 'See all my projects',
    'pjs.irrigation': 'IoT system that monitors soil moisture and automates watering.',
    'pjs.odeurs': 'Electronic nose that recognises smells, on iPhone, Watch and web.',
    'set.dark': 'Dark', 'set.light': 'Light', 'home.state': 'From sensor to iPhone. I build connected devices, web services and mobile apps.',
    'proj.lineT': 'All my projects at a glance.', 'proj.closeT': 'Take a closer look.', 'proj.prev': 'Previous', 'proj.next': 'Next', 'proj.quick': 'Quick access to projects',
    'pjn.irrigation': 'Watering', 'pjn.odeurs': 'Smells', 'pjn.examai': 'Exam AI', 'pjn.depenses': 'Mes Dépenses', 'pjn.tournois': 'Tournaments', 'pjn.ecommerce': 'E-commerce', 'pjn.ascenseur': 'Elevator', 'pjn.dari': 'Dari', 'pjn.pharmacie': 'Pharmacy', 'pjn.nicmr': '.mr domains',
    'home.more': 'Learn more',
    'pjs.examai': 'Turns a course into a summary, quiz, flashcards and mock exam.',
    'pjs.depenses': 'Expense and budget tracking on iPhone, with statistics.',
    'pjs.tournois': 'Automatic fixtures, scores and standings, as independent services.',
    'pjs.ecommerce': 'A shop as services: reserved stock, orders tracked to delivery.',
    'pjs.ascenseur': 'Several cars, one thread each, and an algorithm that cuts waiting time.',
    'pjs.dari': 'Application for housing and buying.', 'proj.acad': 'Final-year project',
    'pjs.pharmacie': 'Stock, sales and supplier management, built with a team.',
    'pjs.nicmr': 'Web application that tracks the status of domain names.',
    'tl.title': 'My background', 'tl.all': 'See my full background',
    'tl.1y': '2025 – 2027', 'tl.1t': 'Master\'s in Software and Decision-Support Engineering', 'tl.1o': 'Mohammed V University, Rabat',
    'tl.5y': '2026', 'tl.5t': 'Internship at NIC.mr', 'tl.5o': 'Networks and Internet services',
    'tl.2y': '2024', 'tl.2t': 'Internship at Syskat', 'tl.2o': 'Development of a pharmacy management application',
    'tl.3y': '2023', 'tl.3t': 'Internship at NIC.mr', 'tl.3o': 'Development of an application to monitor .mr domains',
    'tl.4y': '2022 – 2025', 'tl.4t': 'Bachelor\'s in Computer Science and Management', 'tl.4o': 'ISCAE, Nouakchott',
    'sk4.title': 'Skills', 'sk4.back': 'Backend', 'sk4.front': 'Frontend', 'sk4.iot': 'IoT and infrastructure', 'sk4.data': 'Data and decision support', 'sk4.dataNote': 'Studied during my Master\'s', 'sk4.mobile': 'Mobile', 'sk4.all': 'Explore my skills',
    'ct.title': 'Let\'s work together', 'ct.text': 'I am looking for a final-year internship in 2027. Want to discuss an opportunity or a project? Write to me.', 'ct.cta': 'Contact me',
    'contact.title': 'Let\'s work together', 'contact.lead': 'I am looking for a final-year internship in 2027. Write to me, I reply by email.',
    'foot.up': 'Back to top',
    'proj.title': 'My projects', 'proj.lead': 'Personal projects and applications built during internships.',
    'labs.lead': 'Three interactive demos that run in your browser.', 'labs.go': 'Open',
    'lbs.arch': 'Follow a message through an IoT architecture or microservices.', 'lbs.play': 'Run code and watch what it does, step by step.', 'lbs.data': 'Try out machine learning and BI algorithms.',
    'lab.lead': 'Follow a message from the sensor to the dashboard, or from one service to another.', 'pg.lead': 'Pick a demo, run it and read its code.', 'dl.lead': 'Data science algorithms to try out, with their Python code.', 'dl.leadShort': 'Data science algorithms to try out.',
    'lt.sim': 'Simulation', 'lt.par': 'Settings', 'lt.exp': 'Explanation', 'lt.code': 'Code', 'lt.log': 'Messages', 'lt.res': 'Results', 'lt.label': 'Parts of the lab',
    'voy.title': 'My background', 'voy.lead': 'From Nouakchott to Rabat: my studies and my three internships.', 'jn.tl': 'Studies and internships', 'jn.more': 'Details',
    'jn.earthT': 'My journey on the globe', 'jn.earthL': 'The same path, step by step, on a map.', 'jn.earthB': 'Explore my journey in 3D', 'jn.load': 'Loading…',
    'jn.docs': 'CV and documents', 'jn.master': 'See the Master\'s modules',
    'sk.title': 'Skills', 'sk.lead': 'What I use in my projects and what I study in my Master\'s.', 'sk.viewT': 'Interactive view', 'sk.viewL': 'My fields as a solar system.', 'gh.moreT': 'Detailed activity views',
    'ex.title': 'Explore', 'ex.lead': 'Demos, resources and optional experiences.', 'ex.search': 'Search the site',
    'ex.g1': 'Labs', 'ex.g2': 'Discover', 'ex.g3': 'Resources',
    'ex.uni': 'My 3D universe', 'ex.uniD': 'Fly a ship between the pages of the site.', 'ex.cine': '30-second presentation', 'ex.cineD': 'My background, told in six scenes.',
    'ex.term': 'Interactive terminal', 'ex.termD': 'The portfolio on the command line.', 'ex.sk': 'Skills visualisation', 'ex.skD': 'My fields as a solar system.', 'ex.ai': 'SEYID AI assistant', 'ex.aiD': 'Ask a question about my profile. Nothing is sent.',
    'ex.st': 'Technical stories', 'ex.stD': 'Decisions taken from my projects\' code.', 'ex.gh': 'GitHub activity', 'ex.ghD': 'My contributions over twelve months.', 'ex.jr': 'Technical journal', 'ex.jrD': 'Notes and lessons learned.', 'ex.doc': 'Documents', 'ex.docD': 'CV and public documents.',
    'xp.title': 'Exploration mode', 'xp.off': 'Animated sky, astronaut, mini-game and space effects.', 'xp.on': 'Exploration mode is on across the whole site.',
    'pjv.feats': 'Key points', 'pjv.full': 'See the full page',
    'fx.btn': 'Space effects', 'fx.spin': 'Spin the planet', 'fx.shoot': 'Shooting stars', 'fx.ai': 'Talk to the astronaut', 'fx.astro': 'Hold on tight!', 'fx.tip': 'Planet: drag, double click, long press. Sky: click or tap.',
    'xp.start': 'Turn on exploration', 'xp.stop': 'Switch to classic mode', 'xp.tools': 'Effects', 'xp.launch': 'Countdown', 'xp.card': 'My business card', 'xp.game': 'Rocket mini-game', 'xp.pres': 'Automatic tour',
    'prof.title': 'Personalise my visit', 'prof.lead': 'Pick a profile to see the pages that matter to you.',
    'ctl.pro': 'Classic', 'set.persoB': 'Choose a visit profile', 'set.perso': 'Personalisation', 'set.modeNote': 'Exploration adds the animated sky and space effects.', 'set.astroShow': 'Show the astronaut',
    'm.summary': 'Summary', 'm.tech': 'Technologies', 'm.demoT': 'Demo', 'm.code4': 'Source code', 'm.sol4': 'Solution', 'm.openLab': 'Open the demo', 'm.more': 'Going further', 'm.all': 'All my projects'
  }, {
    'lang.title': 'اللغات', 'gh.lead': 'مساهماتي العامة، تُحدَّث كل يوم.', 'gh.title': 'نشاط GitHub', 'master.title': 'وحدات الماستر', 'master.lead': 'فصلان دُرسا والثالث جارٍ، ثم تدريب نهاية الدراسة.', 'sk.also': 'أستخدم أو أدرس أيضًا', 'hero.ctaCVs': 'سيرتي', 'nav.explorer': 'استكشف', 'nav.settings': 'الإعدادات', 'nav.exitxp': 'مغادرة الاستكشاف', 'nav.exitrec': 'مغادرة وضع المُوظِّف', 'page.explorer': 'استكشف',
    'hero.badge': 'متاح لتدريب نهاية الدراسة في 2027', 'hero.job': 'مطوّر Full-Stack وإنترنت الأشياء',
    'hero.intro': 'طالب في السنة الثانية من الماستر بالرباط، أطوّر تطبيقات الويب والبنيات الموزّعة والأجهزة المتصلة.',
    'hero.mail': 'البريد',
    'home.projT': 'مشاريعي', 'home.projS': 'ثلاثة مشاريع شخصية، وشيفرتها على GitHub.', 'home.discover': 'انقر للعرض', 'home.touch': 'المس للعرض', 'term.homeT': 'الطرفية', 'term.homeS': 'اكتشف ملفي عبر سطر الأوامر: اختر أمرًا أو اكتبه.', 'term.full': 'فتح الطرفية الكاملة', 'home.allP': 'عرض كل مشاريعي',
    'pjs.irrigation': 'نظام إنترنت أشياء يراقب رطوبة التربة ويؤتمت الري عن بُعد.',
    'pjs.odeurs': 'أنف إلكتروني يتعرّف على الروائح، على iPhone وWatch والويب.',
    'set.dark': 'داكن', 'set.light': 'فاتح', 'home.state': 'من المستشعر إلى iPhone. أصمّم أجهزة متصلة وخدمات ويب وتطبيقات جوال.',
    'proj.lineT': 'كل مشاريعي في لمحة.', 'proj.closeT': 'ألقِ نظرة أقرب.', 'proj.prev': 'السابق', 'proj.next': 'التالي', 'proj.quick': 'وصول سريع إلى المشاريع',
    'pjn.irrigation': 'الري', 'pjn.odeurs': 'الروائح', 'pjn.examai': 'Exam AI', 'pjn.depenses': 'Mes Dépenses', 'pjn.tournois': 'البطولات', 'pjn.ecommerce': 'المتجر', 'pjn.ascenseur': 'المصعد', 'pjn.dari': 'Dari', 'pjn.pharmacie': 'الصيدلية', 'pjn.nicmr': 'نطاقات ‎.mr',
    'home.more': 'اعرف المزيد',
    'pjs.examai': 'يحوّل الدرس إلى ملخّص واختبار وبطاقات ذاكرة وامتحان تجريبي.',
    'pjs.depenses': 'متابعة المصاريف والميزانيات على iPhone مع إحصاءات.',
    'pjs.tournois': 'جدول تلقائي ونتائج وترتيب في خدمات مستقلة خلف بوابة واحدة.',
    'pjs.ecommerce': 'متجر بخدمات مستقلة: حجز المخزون وتتبّع الطلب حتى التسليم.',
    'pjs.ascenseur': 'عدة مقصورات، خيط لكل منها، وخوارزمية تقلّل الانتظار.',
    'pjs.dari': 'تطبيق مخصّص للسكن والشراء.', 'proj.acad': 'مشروع نهاية الدراسة',
    'pjs.pharmacie': 'تطبيق لتسيير المخزون والمبيعات والموردين، أُنجز مع الفريق في Syskat.',
    'pjs.nicmr': 'تطبيق ويب لتتبّع حالة أسماء النطاقات، أُنجز في NIC.mr.',
    'tl.title': 'مساري', 'tl.all': 'اكتشف مساري الكامل',
    'tl.1y': '2025 – 2027', 'tl.1t': 'ماستر هندسة تطوير البرمجيات والأنظمة القرارية', 'tl.1o': 'جامعة محمد الخامس بالرباط',
    'tl.5y': '2026', 'tl.5t': 'تدريب في NIC.mr', 'tl.5o': 'الشبكات وخدمات الإنترنت',
    'tl.2y': '2024', 'tl.2t': 'تدريب في Syskat', 'tl.2o': 'تطوير تطبيق لتسيير صيدلية',
    'tl.3y': '2023', 'tl.3t': 'تدريب في NIC.mr', 'tl.3o': 'تطوير تطبيق لتتبّع نطاقات ‎.mr',
    'tl.4y': '2022 – 2025', 'tl.4t': 'إجازة في المعلوماتية والتسيير', 'tl.4o': 'ISCAE، نواكشوط',
    'sk4.title': 'المهارات', 'sk4.back': 'الواجهة الخلفية', 'sk4.front': 'الواجهة الأمامية', 'sk4.iot': 'إنترنت الأشياء والبنية التحتية', 'sk4.data': 'البيانات ودعم القرار', 'sk4.dataNote': 'درستُها في الماستر', 'sk4.mobile': 'الهاتف', 'sk4.all': 'استكشف مهاراتي',
    'ct.title': 'لنعمل معًا', 'ct.text': 'أبحث عن تدريب نهاية الدراسة في 2027. هل تودّ مناقشة فرصة أو مشروع؟ راسلني.', 'ct.cta': 'تواصل معي',
    'contact.title': 'لنعمل معًا', 'contact.lead': 'أبحث عن تدريب نهاية الدراسة في 2027. راسلني وسأردّ عبر البريد الإلكتروني.',
    'foot.up': 'العودة إلى الأعلى',
    'proj.title': 'مشاريعي', 'proj.lead': 'مشاريع شخصية وتطبيقات أُنجزت خلال التدريب.',
    'labs.lead': 'ثلاثة عروض تفاعلية تعمل داخل متصفحك.', 'labs.go': 'افتح',
    'lbs.arch': 'تتبّع رسالة عبر بنية إنترنت الأشياء أو الخدمات المصغّرة.', 'lbs.play': 'شغّل الشيفرة وشاهد ما تفعله خطوة بخطوة.', 'lbs.data': 'جرّب خوارزميات التعلّم الآلي وذكاء الأعمال.',
    'lab.lead': 'تتبّع رسالة من المستشعر إلى لوحة التحكم، أو من خدمة إلى أخرى.', 'pg.lead': 'اختر عرضًا وشغّله واقرأ شيفرته.', 'dl.lead': 'خوارزميات علم البيانات للتجربة، مع شيفرة Python.', 'dl.leadShort': 'خوارزميات علم البيانات للتجربة.',
    'lt.sim': 'المحاكاة', 'lt.par': 'الإعدادات', 'lt.exp': 'الشرح', 'lt.code': 'الشيفرة', 'lt.log': 'الرسائل', 'lt.res': 'النتائج', 'lt.label': 'أقسام المختبر',
    'voy.title': 'مساري', 'voy.lead': 'من نواكشوط إلى الرباط: دراستي وتدريباتي الثلاثة.', 'jn.tl': 'الدراسة والتدريب', 'jn.more': 'التفاصيل',
    'jn.earthT': 'رحلتي على الأرض', 'jn.earthL': 'المسار نفسه، خطوة بخطوة، على خريطة.', 'jn.earthB': 'استكشف رحلتي بالأبعاد الثلاثة', 'jn.load': 'جارٍ التحميل…',
    'jn.docs': 'السيرة الذاتية والوثائق', 'jn.master': 'عرض وحدات الماستر',
    'sk.title': 'المهارات', 'sk.lead': 'ما أستخدمه في مشاريعي وما أدرسه في الماستر.', 'sk.viewT': 'عرض تفاعلي', 'sk.viewL': 'مجالاتي على شكل نظام شمسي.', 'gh.moreT': 'عروض مفصّلة للنشاط',
    'ex.title': 'استكشف', 'ex.lead': 'عروض وموارد وتجارب اختيارية.', 'ex.search': 'ابحث في الموقع',
    'ex.g1': 'المختبرات', 'ex.g2': 'اكتشف', 'ex.g3': 'الموارد',
    'ex.uni': 'كوني ثلاثي الأبعاد', 'ex.uniD': 'قُد مركبة بين صفحات الموقع.', 'ex.cine': 'عرض في 30 ثانية', 'ex.cineD': 'مساري في ستة مشاهد.',
    'ex.term': 'الطرفية التفاعلية', 'ex.termD': 'الموقع عبر سطر الأوامر.', 'ex.sk': 'عرض المهارات', 'ex.skD': 'مجالاتي على شكل نظام شمسي.', 'ex.ai': 'المساعد SEYID AI', 'ex.aiD': 'اطرح سؤالًا عن ملفي. لا يُرسَل أي شيء.',
    'ex.st': 'دراسات تقنية', 'ex.stD': 'قرارات مستخرجة من شيفرة مشاريعي.', 'ex.gh': 'نشاط GitHub', 'ex.ghD': 'مساهماتي خلال اثني عشر شهرًا.', 'ex.jr': 'المدوّنة التقنية', 'ex.jrD': 'ملاحظات ودروس مستفادة.', 'ex.doc': 'الوثائق', 'ex.docD': 'السيرة الذاتية والوثائق العامة.',
    'xp.title': 'وضع الاستكشاف', 'xp.off': 'سماء متحركة ورائد فضاء ولعبة ومؤثرات فضائية.', 'xp.on': 'وضع الاستكشاف مفعّل في كل الموقع.',
    'pjv.feats': 'أهم النقاط', 'pjv.full': 'عرض الصفحة الكاملة',
    'fx.btn': 'مؤثرات فضائية', 'fx.spin': 'تدوير الكوكب', 'fx.shoot': 'شهب', 'fx.ai': 'التحدث مع رائد الفضاء', 'fx.astro': 'تمسّك جيدًا!', 'fx.tip': 'الكوكب: سحب، نقر مزدوج، ضغط مطوّل. السماء: نقرة أو لمسة.',
    'xp.start': 'تفعيل الاستكشاف', 'xp.stop': 'الانتقال إلى الوضع الكلاسيكي', 'xp.tools': 'المؤثرات', 'xp.launch': 'العدّ التنازلي', 'xp.card': 'بطاقتي المهنية', 'xp.game': 'لعبة الصاروخ', 'xp.pres': 'جولة تلقائية',
    'prof.title': 'خصّص زيارتي', 'prof.lead': 'اختر ملفًا لعرض الصفحات التي تهمّك.',
    'ctl.pro': 'كلاسيكي', 'set.persoB': 'اختيار ملف زيارة', 'set.perso': 'التخصيص', 'set.modeNote': 'يضيف الاستكشاف السماء المتحركة والمؤثرات الفضائية.', 'set.astroShow': 'إظهار رائد الفضاء',
    'm.summary': 'ملخّص', 'm.tech': 'التقنيات', 'm.demoT': 'العرض التفاعلي', 'm.code4': 'الشيفرة المصدرية', 'm.sol4': 'الحل', 'm.openLab': 'افتح العرض', 'm.more': 'للمزيد', 'm.all': 'كل مشاريعي'
  });
  /* les variantes « mode recruteur » de ces titres n'ont plus de raison d'être : le texte normal est déjà sobre */
  ['fr', 'en', 'ar'].forEach(l => ['proj.title', 'sk.title', 'voy.title', 'contact.title', 'contact.lead', 'home.projLead'].forEach(k => { delete I[l][k + '.rec']; }));

  /* ---------- illustrations au trait (320 × 180) ---------- */
  const o = 'fill="none" stroke="var(--art)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', a = 'fill="none" stroke="var(--cyan)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
  const orbit = '<g fill="none" stroke="var(--line)" stroke-width="1.5"><circle cx="160" cy="90" r="74"/><circle cx="160" cy="90" r="118"/></g>';
  const node = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--panel)"/>`;
  /* classes : dr goutte, lf feuille, wv onde, fl lumière qui voyage le long du trait, pop petit rebond, br barre, lift cabine, pt point (animées dans css/art.css) */
  const fl = (...d) => d.map((x, i) => `<path class="fl" style="--i:${i}" d="${x}"/>`).join('');
  const art = {
    irrigation: `<g ${o} style="stroke:var(--a2,var(--art))"><path d="M104 138h112"/><path d="M160 138V96"/><path class="lf l" d="M160 112c-4-16-18-22-32-21 1 14 13 24 32 21Z"/><path class="lf r" d="M160 104c3-18 17-27 33-26 0 16-13 28-33 26Z"/></g><g ${a}><path class="dr" d="M160 30c9 12 14 19 14 26a14 14 0 0 1-28 0c0-7 5-14 14-26Z"/><path class="wv" d="M196 44a24 24 0 0 1 0 26"/><path class="wv" style="--i:1" d="M208 35a40 40 0 0 1 0 44"/></g>`,
    odeurs: `<g ${o}><path d="M172 34c-4 22-22 38-30 58-5 13 2 26 16 27 5 11 19 13 27 5"/><path d="M185 124c4 8 4 14 2 20"/></g><g ${a}><path class="wv" d="M66 74c12-10 22 10 34 0s16-6 20-2"/><path class="wv" style="--i:1" d="M58 96c12-10 22 10 34 0s22 10 32 1"/><path class="wv" style="--i:2" d="M70 118c12-10 22 10 34 0s18 6 26 4"/><circle cx="214" cy="80" r="5"/><circle cx="244" cy="62" r="5"/><circle cx="246" cy="100" r="5"/><path d="m219 77 20-12M219 83l22 14"/></g>`,
    examai: `<g ${o}><rect x="126" y="24" width="68" height="132" rx="12"/><path d="M150 34h20M140 104h40M140 118h28"/><path d="M92 60h18M92 74h18M92 88h12"/><rect x="82" y="46" width="44" height="58" rx="6"/></g><g ${a}><path d="m138 66 22-10 22 10-22 10Z" fill="var(--panel)"/><path d="M147 71v12c8 6 18 6 26 0V71"/><rect x="208" y="58" width="44" height="32" rx="6"/><path d="m220 74 7 7 13-14"/></g>`,
    depenses: `<g ${o}><rect x="126" y="24" width="68" height="132" rx="12"/><path d="M150 34h20M140 112h40M140 126h26"/><path d="M212 122V98M228 122V84M244 122V68M204 122h48"/></g><g ${a}><circle cx="160" cy="74" r="20" fill="var(--panel)"/><path d="M160 54v20l15 13"/><circle cx="92" cy="90" r="17"/><path d="M92 81v18M86 86h9a4 4 0 0 1 0 8h-9"/></g>`,
    tournois: `<g ${o}><path d="M72 46h40v28h32M72 74h40M72 106h40v28h32M72 134h40"/><path d="M248 46h-40v28h-32M248 74h-40M248 106h-40v28h-32M248 134h-40"/></g><g ${a}>${fl('M72 46h40v28h32', 'M248 134h-40', 'M72 134h40', 'M248 46h-40v28h-32', 'M72 106h40v28h32', 'M248 106h-40v28h-32')}<g class="pop"><circle cx="160" cy="90" r="17" fill="var(--panel)"/><path d="m153 90 5 5 9-10"/></g></g>`,
    ecommerce: `<g ${o}><path d="M160 72v20M160 92H92v14M160 92h68v14M160 92v14"/>${node(64, 106, 56, 34)}${node(132, 106, 56, 34)}${node(200, 106, 56, 34)}<path d="M80 123h24M148 123h24M216 123h24"/></g><g ${a}>${fl('M160 72v20H92v14', 'M160 72v34', 'M160 72v20h68v14')}${node(122, 38, 76, 34)}<path class="sh" d="M138 55h44m-7-6 7 6-7 6"/></g>`,
    ascenseur: `<g ${o}><rect x="116" y="26" width="88" height="128" rx="6"/><path d="M116 58h26M116 90h26M116 122h26M178 58h26M178 90h26M178 122h26M160 26v38"/></g><g ${a}><g class="lift"><rect x="142" y="64" width="36" height="42" rx="5" fill="var(--panel)"/><path d="M160 64v42"/></g><path d="M222 78l8-10 8 10M222 102l8 10 8-10"/></g>`,
    dari: `<g ${o}><path d="M84 88 142 42l58 46"/><path d="M98 78v62h88V78"/><path class="glow" d="M128 140v-34h28v34"/></g><g ${a}><rect x="196" y="84" width="36" height="58" rx="7" fill="var(--panel)"/><path d="M209 133h10"/><path class="wv" d="M205 72a13 13 0 0 1 18 0"/><path class="wv" style="--i:1" d="M198 63a23 23 0 0 1 32 0"/></g>`,
    pharmacie: `<g ${o}><rect x="92" y="38" width="136" height="104" rx="8"/><path d="M92 64h136M110 122h32M110 106h22"/><path class="br" d="M168 126v-14"/><path class="br" style="--i:1" d="M184 126v-26"/><path class="br" style="--i:2" d="M200 126v-36"/></g><g ${a}><path class="pop" d="M121 74v20M111 84h20"/></g>`,
    nicmr: `<g ${o}><circle cx="150" cy="90" r="48"/><path d="M102 90h96M150 42c17 14 25 30 25 48s-8 34-25 48c-17-14-25-30-25-48s8-34 25-48Z"/></g><g ${a}>${fl('M150 42c17 14 25 30 25 48s-8 34-25 48', 'M102 90h96', 'M150 138c-17-14-25-30-25-48s8-34 25-48')}<g class="pop"><rect x="182" y="102" width="58" height="32" rx="8" fill="var(--panel)"/><path d="m199 118 7 7 14-14"/></g></g>`,
    arch: `<g ${o}><path d="M100 90h28M192 90h28"/>${node(52, 70, 48, 40)}${node(220, 70, 48, 40)}<circle cx="76" cy="90" r="6"/><path class="br" d="M234 98V86"/><path class="br" style="--i:1" d="M244 98V80"/><path class="br" style="--i:2" d="M254 98v-8"/></g><g ${a}>${fl('M100 90h28', 'M192 90h28')}${node(128, 64, 64, 52)}<path class="sh" d="M146 90h28m-8-7 8 7-8 7"/></g>`,
    play: `<g ${o}><rect x="84" y="36" width="152" height="108" rx="8"/><path d="M84 58h152"/><circle cx="96" cy="47" r="1.5"/><circle cx="106" cy="47" r="1.5"/><path class="ty" d="M160 80h52"/><path class="ty" style="--i:1" d="M160 98h36"/><path class="ty" style="--i:2" d="M160 116h44"/></g><g ${a}><path class="sh" d="m108 84 16 14-16 14"/></g>`,
    data: `<g ${o}><path d="M92 38v104h136"/><g fill="var(--art)" stroke="none">${[[116, 118], [130, 108], [146, 114], [160, 92], [178, 86], [190, 66], [208, 62]].map(([x, y], i) => `<circle class="pt" style="--i:${i}" cx="${x}" cy="${y}" r="3.5"/>`).join('')}</g></g><g ${a}><path d="M104 128 220 52"/>${fl('M104 128 220 52')}</g>`
  };
  K.art = {}; Object.keys(art).forEach(k => { K.art[k] = `<svg class="art" viewBox="0 0 320 180"  aria-hidden="true" focusable="false">${orbit}${art[k].replace(/<(path|rect|circle) /g, '<$1 pathLength="1" ')}</svg>`; });
  /* grandes cartes de projet : couleur, puis vraie capture quand elle existe, sinon l'illustration au trait (jamais de fausse capture) */
  const ph = (f, c) => `<img class="ph${c || ''}" src="/assets/projets/${f}.webp" width="640" height="1399" alt="" loading="lazy" decoding="async">`, scr = (f, w, h) => `<img class="scr" src="/assets/projets/${f}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`;
  const watch = '<span class="wt"><img src="/assets/projets/bibliotheque-odeurs/watch.webp" width="862" height="496" alt="" loading="lazy" decoding="async"></span>';
  const SHOT = { irrigation: ['lunar', '#e6f6e3', '#c3e8cb', '', '#1767ad;--a2:#3f8a50'], odeurs: ['lunar', '#dfedff', '#b8d6ff', scr('bibliotheque-odeurs/web-resultats', 800, 537) + watch], examai: ['deep', '#2a2350', '#0f0d1c', ph('exam-ai/cours')], depenses: ['lunar', '#fdf1d3', '#f8dda0', ph('mes-depenses/statistiques')],
    tournois: ['lunar', '#ffe9d6', '#ffcfa6', '', '#b04a18'], ecommerce: ['lunar', '#eee8ff', '#d3c6ff', '', '#5b3bc4'], ascenseur: ['deep', '#232a52', '#0b0e20', scr('ascenseur-intelligent/interface', 925, 622)], dari: ['lunar', '#f7e8dc', '#e8c8ad', '', '#9a4a1c'], pharmacie: ['lunar', '#dcf4f3', '#b2e2e2', '', '#0f7377'], nicmr: ['deep', '#2c2c30', '#101012'] };
  K.shot = {}; Object.keys(SHOT).forEach(k => { const [th, c1, c2, m, ac] = SHOT[k]; K.shot[k] = `<span class="shot${m ? '' : ' line'}" data-theme="${th}" style="--c1:${c1};--c2:${c2}${ac ? ';--ac:' + ac : ''}" aria-hidden="true">${m || K.art[k]}</span>`; });
  K.labs.forEach((l, i) => { l.key = ['arch', 'play', 'data'][i]; });
})();
