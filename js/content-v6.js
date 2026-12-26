/* Textes de l'accueil « Connected Intelligence » : français, anglais, arabe. Tous les faits viennent des fiches projet et du parcours. */
(() => {
  const I = window.I18N, put = o => Object.entries(o).forEach(([k, [f, e, a]]) => { I.fr[k] = f; I.en[k] = e; I.ar[k] = a; });
  put({
    'sg.sign': ['Je connecte le monde physique aux expériences numériques.', 'I connect the physical world to digital experiences.', 'أربط العالم المادي بالتجارب الرقمية.'],
    'sg.proj': ['Mes projets', 'My projects', 'مشاريعي'],
    /* accueil en une page */
    'mx.exp': ['Expertises', 'Expertise', 'الخبرات'],
    'mx.lab': ['Laboratoire', 'Lab', 'المختبر'],
    'mx.top': ['Seyid Cheikh, retour au début', 'Seyid Cheikh, back to top', 'Seyid Cheikh، العودة إلى البداية'],
    'mx.dec': ['Découvrir', 'Discover', 'اكتشف'],
    'mx.page': ['Ouvrir la page', 'Open the page', 'فتح الصفحة'],
    'mx.close': ['Fermer', 'Close', 'إغلاق'],
    'mx.net': ['Réseaux', 'Networks', 'الشبكات'],
    'ab.t': ['Je construis des applications complètes, du capteur à l\'écran.', 'I build complete applications, from sensor to screen.', 'أبني تطبيقات متكاملة، من المستشعر إلى الشاشة.'],
    'ab.p1': ['Je m\'appelle Seyid. J\'ai étudié l\'informatique et la gestion à Nouakchott, à l\'ISCAE, puis j\'ai rejoint Rabat pour un Master en ingénierie du développement logiciel et décisionnel.', 'My name is Seyid. I studied computer science and management in Nouakchott, at ISCAE, then moved to Rabat for a Master\'s in software and decision-support engineering.', 'اسمي سيد. درستُ المعلوميات والتسيير في نواكشوط بمعهد ISCAE، ثم التحقتُ بالرباط لمتابعة ماستر في هندسة تطوير البرمجيات ودعم القرار.'],
    'ab.p2': ['Trois stages en entreprise et dix projets m\'ont fait passer par le firmware, les microservices, le web et le mobile. Je cherche maintenant une équipe pour mon stage de fin d\'études.', 'Three company internships and ten projects have taken me through firmware, microservices, web and mobile. I am now looking for a team for my final-year internship.', 'ثلاثة تدريبات في شركات وعشرة مشاريع قادتني عبر البرامج الثابتة والخدمات المصغّرة والويب والهاتف. وأبحث الآن عن فريق لتدريب نهاية الدراسة.'],
    'ab.loc': ['Ville', 'City', 'المدينة'],
    'ab.edu': ['Études', 'Studies', 'الدراسة'],
    'ab.eduV': ['Master 2, Université Mohammed V de Rabat', 'Second-year Master\'s, Mohammed V University in Rabat', 'السنة الثانية ماستر، جامعة محمد الخامس بالرباط'],
    'ab.free': ['Disponible', 'Available', 'متاح'],
    'ab.freeV': ['Stage PFE en 2027', 'Final-year internship in 2027', 'تدريب نهاية الدراسة في 2027'],
    'ab.hob': ['En dehors du code', 'Outside code', 'خارج البرمجة'],
    'ab.mods': ['Modules du Master', 'Master\'s modules', 'وحدات الماستر'],
    'xs.iaN': ['IA', 'AI', 'الذكاء الاصطناعي'],
    'xs.frontend': ['Des tableaux de bord qui suivent les capteurs en temps réel, et ce site, écrit sans framework.', 'Dashboards that follow sensors in real time, and this site, written without a framework.', 'لوحات تحكم تتابع المستشعرات في الوقت الحقيقي، وهذا الموقع المكتوب دون إطار عمل.'],
    'xs.backend': ['Un service par métier, une seule entrée, et un stock qui reste juste même quand deux clients achètent en même temps.', 'One service per domain, a single entry point, and stock that stays correct even when two customers buy at once.', 'خدمة لكل مجال ومدخل واحد، ومخزون يبقى صحيحًا حتى عندما يشتري زبونان في اللحظة نفسها.'],
    'xs.mobile': ['Des applications natives sur iPhone, une version Android, et une montre qui prévient en cas de danger.', 'Native iPhone apps, an Android version, and a watch that warns you of danger.', 'تطبيقات أصلية على iPhone ونسخة Android وساعة تنبّه عند الخطر.'],
    'xs.devops': ['Tous les services d\'un projet démarrent avec une commande. Les tests repartent à chaque modification du code.', 'All of a project\'s services start with one command. Tests run again on every code change.', 'تنطلق كل خدمات المشروع بأمر واحد، وتُعاد الاختبارات مع كل تعديل على الكود.'],
    'xs.ia': ['200 arbres de décision votent pour reconnaître une odeur. Sous 70 % de confiance, la réponse reste « odeur inconnue ».', '200 decision trees vote to recognise a smell. Below 70% confidence, the answer stays “unknown smell”.', '200 شجرة قرار تصوّت للتعرّف على الرائحة. وتحت 70٪ من الثقة يبقى الجواب «رائحة غير معروفة».'],
    'xs.iot': ['Une carte ESP32 lit le sol, décide et arrose. Les limites de sécurité de la pompe sont écrites dans son code.', 'An ESP32 board reads the soil, decides and waters. The pump\'s safety limits are written into its code.', 'لوحة ESP32 تقرأ التربة وتقرّر وتسقي. وحدود أمان المضخة مكتوبة في كودها.'],
    'pi.t': ['Dix projets.', 'Ten projects.', 'عشرة مشاريع.'],
    'pi.l': ['Choisissez un domaine, puis ouvrez un projet sans quitter la page.', 'Pick a field, then open a project without leaving the page.', 'اختر مجالًا ثم افتح مشروعًا دون مغادرة الصفحة.'],
    'pi.s': ['Quatre d\'entre eux, en mouvement.', 'Four of them, in motion.', 'أربعة منها وهي تتحرك.'],
    'pi.mine': ['Ma contribution', 'My part', 'مساهمتي'],
    'pi.res': ['Résultats', 'Results', 'النتائج'],
    'hh.job': ['Développeur <em>Full-Stack</em>', '<em>Full-Stack</em> Developer', 'مطوّر <em>Full-Stack</em>'],
    'nav.theme': ['Changer de thème', 'Change theme', 'تغيير المظهر'],
    'nav.toLight': ['Passer au thème clair', 'Switch to light theme', 'الانتقال إلى المظهر الفاتح'],
    'nav.toDark': ['Passer au thème sombre', 'Switch to dark theme', 'الانتقال إلى المظهر الداكن'],
    'nav.langset': ['Langue et réglages', 'Language and settings', 'اللغة والإعدادات'],
    'cp.src': ['Extrait du code de la carte', 'Excerpt from the board\'s code', 'مقتطف من كود اللوحة'],
    'sg.n1': ['Capteurs', 'Sensors', 'المستشعرات'],
    'sg.n5': ['Application', 'App', 'التطبيق'],
    'sg.a1': ['Tout commence par un signal.', 'It all starts with a signal.', 'كل شيء يبدأ بإشارة.'],
    'sg.a1d': ['Un capteur mesure, un ESP32 écoute. C\'est le point de départ de mon projet d\'arrosage.', 'A sensor measures, an ESP32 listens. That is where my watering project begins.', 'مستشعر يقيس وESP32 يستمع: من هنا يبدأ مشروع الري الخاص بي.'],
    'sg.a2': ['Les données prennent vie.', 'Data comes to life.', 'البيانات تنبض بالحياة.'],
    'sg.a2d': ['MQTT transporte la mesure. Une API l\'enregistre, puis la partage en temps réel.', 'MQTT carries the reading. An API stores it, then shares it in real time.', 'ينقل MQTT القياس، وتحفظه واجهة API ثم تشاركه في الوقت الحقيقي.'],
    'sg.a3': ['Les données deviennent des décisions.', 'Data becomes decisions.', 'البيانات تتحول إلى قرارات.'],
    'sg.a3d': ['200 arbres de décision votent pour reconnaître une odeur. Sous 70 % de confiance, la réponse reste « odeur inconnue ».', '200 decision trees vote to recognise a smell. Below 70% confidence, the answer stays “unknown smell”.', '200 شجرة قرار تصوّت للتعرّف على الرائحة. وتحت 70٪ من الثقة يبقى الجواب «رائحة غير معروفة».'],
    'sg.a4': ['Du capteur à l\'écran.', 'From sensor to screen.', 'من المستشعر إلى الشاشة.'],
    'sg.a4d': ['Trois applications que j\'ai développées.', 'Three apps I built.', 'ثلاثة تطبيقات طوّرتها.'],
    'sg.skip': ['Aller aux projets', 'Skip to projects', 'الانتقال إلى المشاريع'],

    /* projets */
    'cp.title': ['Quatre projets, quatre signaux.', 'Four projects, four signals.', 'أربعة مشاريع، أربع إشارات.'],
    'cp.more': ['Voir le projet', 'View the project', 'عرض المشروع'],
    'cp.all': ['Voir les dix projets', 'See all ten projects', 'عرض المشاريع العشرة'],
    'cp.o1': ['Chaque odeur laisse une empreinte. Ce nez électronique apprend à la reconnaître, et sait dire « odeur inconnue ».', 'Every smell leaves a fingerprint. This electronic nose learns to recognise it, and can say “unknown smell”.', 'لكل رائحة بصمة. يتعلّم هذا الأنف الإلكتروني التعرّف عليها، ويعرف كيف يقول «رائحة غير معروفة».'],
    'cp.oN': ['Mesures simulées : le montage des capteurs n\'est pas encore fait. Molécules et courbes : illustration.', 'Simulated readings: the sensors are not assembled yet. Molecules and curves are illustrative.', 'قياسات محاكاة: لم يُركّب العتاد بعد. الجزيئات والمنحنيات للتوضيح فقط.'],
    'cp.cafe': ['Café', 'Coffee', 'قهوة'], 'cp.vin': ['Vin', 'Wine', 'نبيذ'], 'cp.banane': ['Banane', 'Banana', 'موز'], 'cp.gaz': ['Gaz', 'Gas', 'غاز'],
    'cp.i1': ['Le sol sèche, la carte le mesure, la pompe se déclenche. Même sans réseau, la plante est arrosée.', 'The soil dries, the board measures it, the pump starts. Even offline, the plant gets watered.', 'تجفّ التربة فتقيسها اللوحة وتعمل المضخة. وحتى دون شبكة تُروى النبتة.'],
    'cp.iN': ['Valeurs simulées. Seuil et sécurités repris du code.', 'Simulated values. Threshold and safety limits taken from the code.', 'قيم محاكاة. العتبة وحدود الأمان مأخوذة من الكود.'],
    'cp.hum': ['Humidité du sol', 'Soil moisture', 'رطوبة التربة'], 'cp.th': ['seuil', 'threshold', 'العتبة'],
    'cp.dry': ['Le sol sèche', 'The soil is drying', 'التربة تجفّ'], 'cp.water': ['Arrosage', 'Watering', 'ري'], 'cp.srv': ['Serveur', 'Server', 'الخادم'],
    'cp.e1': ['Un cours en PDF entre. Un résumé, un QCM et des cartes mémoire en sortent.', 'A PDF course goes in. A summary, a quiz and flashcards come out.', 'يدخل درس بصيغة PDF، فيخرج ملخّص واختبار وبطاقات للحفظ.'],
    'cp.eN': ['Captures réelles du cours d\'exemple intégré à l\'application.', 'Real screenshots of the sample course built into the app.', 'لقطات حقيقية من الدرس النموذجي المدمج في التطبيق.'],
    'cp.pdf': ['Cours en PDF', 'PDF course', 'درس PDF'],
    'cp.m1': ['Une commande traverse six services. Suivez-la, ou touchez un module pour voir son rôle.', 'One order crosses six services. Follow it, or tap a module to see its role.', 'طلب واحد يعبر ست خدمات. تتبّعه، أو المس وحدة لمعرفة دورها.'],
    'cp.mN': ['Parcours repris du code, à vitesse ralentie. Rien n\'est envoyé.', 'Path taken from the code, slowed down. Nothing is sent.', 'المسار مأخوذ من الكود بسرعة مُبطّأة. لا يُرسل أي شيء.'],
    'cp.bO': ['Passer une commande', 'Place an order', 'تقديم طلب'], 'cp.bP': ['Voir les produits', 'List products', 'عرض المنتجات'],
    'ms.client': ['Le navigateur envoie la requête.', 'The browser sends the request.', 'يرسل المتصفح الطلب.'],
    'ms.gateway': ['api-gateway : une seule entrée pour tous les services.', 'api-gateway: a single entry point for every service.', 'api-gateway: مدخل واحد لجميع الخدمات.'],
    'ms.eureka': ['Eureka : l\'annuaire qui sait où tourne chaque service.', 'Eureka: the directory that knows where each service runs.', 'Eureka: الدليل الذي يعرف مكان كل خدمة.'],
    'ms.config': ['config-server : les réglages de tous les services, au même endroit.', 'config-server: every service\'s settings, in one place.', 'config-server: إعدادات جميع الخدمات في مكان واحد.'],
    'ms.orders': ['orders-service : crée la commande et calcule le total.', 'orders-service: creates the order and computes the total.', 'orders-service: تُنشئ الطلب وتحسب المجموع.'],
    'ms.customers': ['customers-service : vérifie que le client existe.', 'customers-service: checks that the customer exists.', 'customers-service: تتحقق من وجود العميل.'],
    'ms.products': ['products-service : le catalogue, et la réservation du stock.', 'products-service: the catalogue, and stock reservation.', 'products-service: الكتالوج وحجز المخزون.'],
    'ms.done': ['Réponse envoyée au client.', 'Response sent to the client.', 'أُرسل الرد إلى العميل.'],

    /* compétences */
    'co.title': ['Ce qui se connecte.', 'What connects.', 'ما يتصل ببعضه.'],
    'co.lead': ['Touchez une technologie : ses liens et ses projets apparaissent.', 'Tap a technology to reveal its links and projects.', 'المس تقنية لتظهر روابطها ومشاريعها.'],
    'co.map': ['Constellation', 'Constellation', 'كوكبة'], 'co.list': ['Liste', 'List', 'قائمة'], 'co.view': ['Affichage des compétences', 'Skills view', 'عرض المهارات'],
    'co.none': ['Pas de projet public associé.', 'No public project attached.', 'لا يوجد مشروع عام مرتبط.'], 'co.lab': ['Voir le Data Lab', 'Open the Data Lab', 'فتح مختبر البيانات'],
    'co.f.back': ['Backend', 'Backend', 'الواجهة الخلفية'], 'co.f.front': ['Frontend', 'Frontend', 'الواجهة الأمامية'], 'co.f.mob': ['Mobile', 'Mobile', 'الهاتف'], 'co.f.ia': ['IA et données', 'AI and data', 'الذكاء الاصطناعي والبيانات'], 'co.note': ['Machine Learning, Data Mining et BI : étudiés pendant mon Master.', 'Machine Learning, Data Mining and BI: studied in my Master\'s.', 'التعلّم الآلي والتنقيب في البيانات وذكاء الأعمال: درستُها في الماستر.'], 'co.f.iot': ['IoT', 'IoT', 'إنترنت الأشياء'], 'co.f.db': ['Bases de données', 'Databases', 'قواعد البيانات'], 'co.f.ops': ['DevOps', 'DevOps', 'DevOps'],

    /* parcours */
    'ci.title': ['Le circuit.', 'The circuit.', 'الدارة.'],
    'ci.lead': ['Études et stages, de Nouakchott à Rabat.', 'Studies and internships, from Nouakchott to Rabat.', 'الدراسة والتدريبات، من نواكشوط إلى الرباط.'],
    'ci.next': ['La prochaine connexion', 'The next connection', 'الاتصال القادم'],
    'ci.team': ['Et si c\'était votre équipe ?', 'What if it were your team?', 'ماذا لو كان فريقكم؟'],

    /* laboratoire */
    'la.title': ['Le laboratoire.', 'The laboratory.', 'المختبر.'],
    'la.lead': ['Sept instruments qui fonctionnent vraiment, dans votre navigateur.', 'Seven instruments that really work, in your browser.', 'سبع أدوات تعمل فعلًا داخل متصفحك.'],
    'la.list': ['Instruments', 'Instruments', 'الأدوات'], 'la.open': ['Ouvrir', 'Open', 'فتح'],
    'la.q': ['Quels projets utilisent MQTT ?', 'Which projects use MQTT?', 'ما المشاريع التي تستخدم MQTT؟'],
    'la.r': ['Arrosage intelligent et Bibliothèque des odeurs.', 'Smart watering and the Smell library.', 'الري الذكي ومكتبة الروائح.'],
    'la.loc': ['Réponse trouvée dans la page. Rien n\'est envoyé.', 'Answer found in the page. Nothing is sent.', 'الجواب موجود في الصفحة. لا يُرسل أي شيء.'],
    'la.jr': ['Premiers articles en cours de rédaction', 'First articles being written', 'المقالات الأولى قيد الكتابة'],
    'la.sim': ['Simulation', 'Simulation', 'محاكاة'],

    /* contact */
    'cx.t': ['Les grandes idées commencent par une connexion.', 'Great ideas start with a connection.', 'الأفكار العظيمة تبدأ باتصال.'],
    'cx.time': ['Heure à Rabat', 'Time in Rabat', 'الوقت في الرباط']
  });

  /* ---------- constellation : familles, technologies, projets liés ----------
     p : projets (identifiants des fiches) où la technologie figure réellement ; i : icône (assets/icons) ; g : dessin original quand il n'y en a pas */
  const T = (fr, en, ar) => ({ fr, en, ar });
  window.CONTENT.sky = [
    { id: 'back', t: [
      { n: 'Java', i: 'openjdk', p: ['ecommerce', 'tournois', 'ascenseur', 'pharmacie'], d: T('Le langage de mes microservices, de l\'ascenseur et du stage chez Syskat.', 'The language of my microservices, the elevator and the Syskat internship.', 'لغة خدماتي المصغّرة والمصعد وتدريب Syskat.') },
      { n: 'Spring Boot', i: 'spring', p: ['ecommerce', 'tournois', 'pharmacie'], d: T('Les services des projets e-commerce, tournois et pharmacie.', 'The services behind the e-commerce, tournament and pharmacy projects.', 'خدمات مشاريع التجارة والبطولات والصيدلية.') },
      { n: 'Spring Cloud', i: 'spring', p: ['ecommerce', 'tournois'], d: T('Eureka, Config et Gateway : annuaire, réglages et entrée unique.', 'Eureka, Config and Gateway: directory, settings and single entry point.', 'Eureka وConfig وGateway: الدليل والإعدادات والمدخل الموحّد.') },
      { n: 'Python', i: 'python', p: ['odeurs'], d: T('Le serveur et le modèle du nez électronique.', 'The server and model of the electronic nose.', 'خادم الأنف الإلكتروني ونموذجه.') },
      { n: 'FastAPI', g: 'M13 2 5 13.500h6L10 22l9-12.500h-6.500z', p: ['odeurs'], d: T('L\'API qui reçoit une mesure par seconde et prévient les écrans.', 'The API that takes one reading per second and alerts the screens.', 'الواجهة التي تستقبل قياسًا كل ثانية وتنبّه الشاشات.') },
      { n: 'Node.js', i: 'nodedotjs', p: ['irrigation'], d: T('Le serveur du système d\'arrosage, avec Express.', 'The watering system\'s server, with Express.', 'خادم نظام الري مع Express.') },
      { n: 'Laravel', i: 'laravel', p: ['dari'], d: T('Utilisé pour Dari, en PHP, avec Flutter.', 'Used for Dari, in PHP, with Flutter.', 'استُخدم في Dari بلغة PHP مع Flutter.') },
      { n: 'Django', i: 'django', p: [], d: T('Framework web en Python.', 'Python web framework.', 'إطار ويب بلغة Python.') }] },
    { id: 'iot', t: [
      { n: 'ESP32', i: 'espressif', p: ['irrigation', 'odeurs'], d: T('Lit les capteurs du sol et commande la pompe.', 'Reads the soil sensors and drives the pump.', 'يقرأ مستشعرات التربة ويتحكم في المضخة.') },
      { n: 'MQTT', i: 'mqtt', p: ['irrigation', 'odeurs'], d: T('Transporte les mesures de la carte au serveur.', 'Carries readings from the board to the server.', 'ينقل القياسات من اللوحة إلى الخادم.') },
      { n: 'C++', g: 'M10 7.500A5.500 5.500 0 1 0 10 16.500M13 12h4M15 10v4M18.500 12h4M20.500 10v4', p: ['irrigation', 'odeurs'], d: T('Le firmware de l\'ESP32.', 'The ESP32 firmware.', 'البرنامج الثابت لـ ESP32.') },
      { n: 'WebSocket', g: 'M4 8h13l-3.500-3.500M20 16H7l3.500 3.500', p: ['irrigation', 'odeurs'], d: T('Envoie les mesures aux écrans, en temps réel.', 'Pushes readings to the screens in real time.', 'يرسل القياسات إلى الشاشات في الوقت الحقيقي.') }] },
    { id: 'mob', t: [
      { n: 'Swift', i: 'swift', p: ['examai', 'depenses', 'odeurs'], d: T('Le langage de mes applications iPhone.', 'The language of my iPhone apps.', 'لغة تطبيقاتي على iPhone.') },
      { n: 'SwiftUI', i: 'swift', p: ['examai', 'depenses', 'odeurs'], d: T('Les écrans d\'Exam AI, de Mes Dépenses et du nez électronique.', 'The screens of Exam AI, Mes Dépenses and the electronic nose.', 'شاشات Exam AI وMes Dépenses والأنف الإلكتروني.') },
      { n: 'Kotlin', g: 'M5 4h14L5 20zM12 12l7 8H5', p: ['examai'], d: T('La version Android d\'Exam AI, avec Jetpack Compose.', 'The Android version of Exam AI, with Jetpack Compose.', 'نسخة Android من Exam AI مع Jetpack Compose.') },
      { n: 'Flutter', g: 'M14 3 5 12l3 3L20 3zM14 11l-5 5 5 5h6l-5-5 5-5z', p: ['dari'], d: T('Utilisé pour Dari, avec Laravel.', 'Used for Dari, with Laravel.', 'استُخدم في Dari مع Laravel.') }] },
    { id: 'ia', t: [
      { n: 'scikit-learn', g: 'M12 21v-7M12 14 6 9M12 14l6-5M6 9 3.500 5M6 9l2.500-4M18 9l-2.500-4M18 9l2.500-4', p: ['odeurs'], d: T('Une forêt de 200 arbres de décision reconnaît les odeurs.', 'A forest of 200 decision trees recognises smells.', 'غابة من 200 شجرة قرار تتعرّف على الروائح.') },
      { n: 'Gemini', g: 'M12 3c.700 5.500 3.500 8.300 9 9-5.500.700-8.300 3.500-9 9-.700-5.500-3.500-8.300-9-9 5.500-.700 8.300-3.500 9-9Z', p: ['examai'], d: T('Prépare les résumés et les QCM d\'Exam AI, derrière un serveur.', 'Prepares Exam AI\'s summaries and quizzes, behind a server.', 'يُعدّ ملخصات Exam AI واختباراته من خلف خادم.') },
      { n: 'Machine Learning', g: 'M4 20V4M4 20h16M8 15h.010M11 12h.010M13 14h.010M16 8h.010M18 10h.010M7 18 19 5', p: [], lab: 1, d: T('Étudié pendant mon Master, avec des démonstrations dans le Data Lab.', 'Studied in my Master\'s, with demos in the Data Lab.', 'درستُه في الماستر، مع عروض في مختبر البيانات.') },
      { n: 'Data Mining', g: 'M4 5h16l-6 7.500V19l-4 2v-8.500z', p: [], lab: 1, d: T('Étudié pendant mon Master : règles d\'association et groupes.', 'Studied in my Master\'s: association rules and clusters.', 'درستُه في الماستر: قواعد الارتباط والتجميع.') },
      { n: 'Business Intelligence', g: 'M4 4h16v16H4zM8 16v-3M12 16V8M16 16v-5', p: [], lab: 1, d: T('Étudié pendant mon Master ; un petit tableau de bord est dans le Data Lab.', 'Studied in my Master\'s; a small dashboard is in the Data Lab.', 'درستُه في الماستر، وتوجد لوحة صغيرة في مختبر البيانات.') }] },
    { id: 'db', t: [
      { n: 'PostgreSQL', g: 'M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3ZM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3', p: ['odeurs'], d: T('L\'historique du nez électronique, avec TimescaleDB et PostGIS.', 'The electronic nose\'s history, with TimescaleDB and PostGIS.', 'سجلّ الأنف الإلكتروني مع TimescaleDB وPostGIS.') },
      { n: 'MySQL', g: 'M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3ZM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6', p: ['pharmacie'], d: T('La base de l\'application de pharmacie.', 'The pharmacy app\'s database.', 'قاعدة بيانات تطبيق الصيدلية.') },
      { n: 'SQLite', g: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7', p: ['irrigation'], d: T('Les mesures du système d\'arrosage, dans un seul fichier.', 'The watering system\'s readings, in a single file.', 'قياسات نظام الري في ملف واحد.') },
      { n: 'Firestore', g: 'M12 3 4 7l8 4 8-4zM4 12l8 4 8-4M4 17l8 4 8-4', p: ['examai'], d: T('La synchronisation d\'Exam AI entre appareils.', 'Exam AI\'s sync between devices.', 'مزامنة Exam AI بين الأجهزة.') },
      { n: 'SwiftData', g: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM9 9c0-.800 1.300-1.500 3-1.500s3 .700 3 1.500-1.300 1.500-3 1.500S9 9.800 9 9ZM9 9v5c0 .800 1.300 1.500 3 1.500s3-.700 3-1.500V9', p: ['depenses'], d: T('Les données de Mes Dépenses, dans l\'iPhone.', 'Mes Dépenses\' data, on the iPhone.', 'بيانات Mes Dépenses داخل iPhone.') }] },
    { id: 'ops', t: [
      { n: 'Docker', i: 'docker', p: ['ecommerce', 'tournois', 'irrigation', 'odeurs'], d: T('Lance tous les services d\'un projet en une commande.', 'Starts all of a project\'s services with one command.', 'يشغّل كل خدمات المشروع بأمر واحد.') },
      { n: 'GitHub Actions', g: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM10 8.500l5.500 3.500-5.500 3.500z', p: ['ecommerce', 'tournois', 'ascenseur'], d: T('Relance les tests à chaque modification du code.', 'Runs the tests again on every code change.', 'يعيد تشغيل الاختبارات مع كل تعديل.') },
      { n: 'Maven', g: 'M20 4C11 4 6 8 5 16l-1.500 4.500M5 16c6 1 11-1 13-6M9 13l5-4', p: ['tournois', 'ascenseur'], d: T('Construit et teste les projets Java.', 'Builds and tests the Java projects.', 'يبني مشاريع Java ويختبرها.') },
      { n: 'Cloudflare', g: 'M7 18h10.500a3.500 3.500 0 0 0 .500-7 5.500 5.500 0 0 0-10.600-1A4 4 0 0 0 7 18Z', p: ['examai'], d: T('Un petit serveur garde la clé d\'IA d\'Exam AI à l\'abri.', 'A small server keeps Exam AI\'s AI key safe.', 'خادم صغير يحمي مفتاح الذكاء الاصطناعي في Exam AI.') }] },
    { id: 'front', t: [
      { n: 'JavaScript', i: 'javascript', p: ['irrigation', 'odeurs'], site: 1, d: T('Ce site, sans framework, et mes tableaux de bord.', 'This site, without a framework, and my dashboards.', 'هذا الموقع دون إطار عمل، ولوحات التحكم.') },
      { n: 'React', i: 'react', p: ['irrigation', 'odeurs'], d: T('Les tableaux de bord de l\'arrosage et du nez électronique.', 'The dashboards for watering and the electronic nose.', 'لوحات تحكم الري والأنف الإلكتروني.') },
      { n: 'TypeScript', g: 'M4 4h16v16H4zM8 11h5M10.500 11v6M18 12c-2.500-1.500-4 .800-2 2s1.500 3.500-1.500 2.300', p: ['odeurs'], d: T('Le site web du nez électronique.', 'The electronic nose\'s web app.', 'موقع الأنف الإلكتروني.') },
      { n: 'Tailwind', g: 'M3 12c1.500-4 4-5 7-3s5 1 6.500-2M7.500 17c1.500-4 4-5 7-3s5 1 6.500-2', p: ['irrigation'], d: T('Le style du tableau de bord d\'arrosage.', 'The watering dashboard\'s styling.', 'تنسيق لوحة تحكم الري.') },
      { n: 'HTML', g: 'm8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14', p: [], site: 1, d: T('La structure de ce site.', 'The structure of this site.', 'بنية هذا الموقع.') },
      { n: 'CSS', g: 'M9 4C6 4 7.500 10 4 12c3.500 2 2 8 5 8M15 4c3 0 1.500 6 5 8-3.500 2-2 8-5 8', p: [], site: 1, d: T('Le style et les animations de ce site.', 'This site\'s styling and animations.', 'تنسيق هذا الموقع وحركاته.') }] }
  ];
})();
