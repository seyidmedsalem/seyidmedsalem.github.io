/* « Voir sous le capot » : l'écran d'un projet se décolle, et les couches de l'application apparaissent dessous (interface, API, services, données).
   Quatre plaques de verre en CSS 3D, et un signal qui les traverse. Les architectures sont celles des dépôts et des fiches ; le trajet est une simulation ralentie, annoncée comme telle : rien n'est envoyé. */
(() => {
  const A = window.APP, K = window.CONTENT, bts = document.querySelectorAll('[data-capot]'); if (!A || !bts.length) return;
  const { t, esc, L } = A, T = (fr, en, ar) => ({ fr, en, ar }), img = (d, f, w, h, c) => `<img class="${c || ''}" src="/assets/projets/${d}/${f}.webp" width="${w}" height="${h}" alt="" decoding="async">`;
  const routes = a => `<span class="cp-r">${a.map(x => `<i>${x}</i>`).join('')}</span>`, blocs = a => `<span class="cp-b">${a.map(x => `<i${x[1] ? ' class="pt"' : ''}>${x[0]}</i>`).join('')}</span>`, bases = a => `<span class="cp-d">${a.map(x => `<i><b></b>${x}</i>`).join('')}</span>`;
  /* e : écran ; c : les quatre couches [technique, dessin de la plaque] ; p : les étapes [couche, phrase] ; n : ce qui est réel et ce qui ne l'est pas */
  const P = {
    ecommerce: {
      c: [['JSON, REST', '<span class="cp-m"><svg viewBox="0 0 90 120"><rect x="24" y="8" width="42" height="98" rx="8"/><path d="M39 14.500H51M35 28H45V38H35ZM35 44H45V54H35ZM49 28H55M49 33H53M49 44H55M49 49H53"/></svg><span><b>Phone</b><u>600</u><em data-w="dc.go"></em></span></span>'],
        ['Spring Cloud Gateway', routes(['/orders-service/**', '/customers-service/**', '/products-service/**'])],
        ['Spring Boot, OpenFeign', blocs([['orders-service'], ['customers-service'], ['products-service'], ['Eureka', 1], ['Config', 1]])],
        ['H2', bases(['orders', 'customers', 'products'])]],
      p: [[0, T('Vous appuyez sur « Commander ». Une requête POST part.', 'You press “Order”. A POST request leaves.', 'تضغط على «اطلب». ينطلق طلب POST.')],
        [1, T('La passerelle la reçoit et demande à Eureka où se trouve le service des commandes.', 'The gateway takes it and asks Eureka where the orders service is.', 'تستقبله البوابة وتسأل Eureka عن مكان خدمة الطلبات.')],
        [2, T('orders-service vérifie le client, puis demande à products-service de réserver le stock.', 'orders-service checks the customer, then asks products-service to reserve the stock.', 'تتحقق orders-service من العميل ثم تطلب من products-service حجز المخزون.')],
        [3, T('Une seule requête SQL vérifie et décrémente le stock : deux achats simultanés ne vendent pas le même article.', 'A single SQL query checks and decrements the stock: two simultaneous purchases never sell the same item.', 'استعلام SQL واحد يتحقق من المخزون وينقصه: لا يُباع المنتج نفسه مرتين في اللحظة ذاتها.')],
        [2, T('La commande est enregistrée. Son prix est figé.', 'The order is saved. Its price is frozen.', 'يُحفظ الطلب ويُثبَّت سعره.')],
        [0, T('201 Created : la commande est confirmée à l\'écran.', '201 Created: the order is confirmed on screen.', '‏201 Created: يظهر تأكيد الطلب على الشاشة.')]],
      n: T('Écran dessiné pour la démonstration. Le trajet suit le code du projet, au ralenti ; aucune commande n\'est envoyée.', 'Screen drawn for the demo. The path follows the project\'s code, in slow motion; no order is sent.', 'شاشة مرسومة للعرض. يتبع المسار كود المشروع ببطء، ولا يُرسل أي طلب.') },
    examai: {
      c: [['SwiftUI, Kotlin', `<span class="cp-t">${img('exam-ai', 'cours', 640, 1399)}${img('exam-ai', 'qcm', 640, 1399)}${img('exam-ai', 'cartes', 640, 1399)}</span>`],
        ['Cloudflare Worker', routes(['cu.k1', 'cu.k2', 'cu.k3'].map(x => `<em data-w="${x}"></em>`))],
        ['Gemini', blocs([['<em data-w="cu.g1"></em>'], ['<em data-w="cu.g2"></em>'], ['<em data-w="cu.g3"></em>']])],
        ['Firestore', bases(['Firestore'])]],
      p: [[0, T('Vous choisissez un cours en PDF.', 'You pick a PDF course.', 'تختار درسًا بصيغة PDF.')],
        [1, T('Le serveur vérifie le compte Firebase et le quota du jour. La clé d\'IA reste chez lui, jamais dans l\'application.', 'The server checks the Firebase account and the daily quota. The AI key stays there, never in the app.', 'يتحقق الخادم من حساب Firebase وحصة اليوم. يبقى مفتاح الذكاء الاصطناعي عنده، لا في التطبيق.')],
        [2, T('Gemini lit le cours et prépare le résumé, les questions et les cartes.', 'Gemini reads the course and prepares the summary, questions and cards.', 'يقرأ Gemini الدرس ويُعدّ الملخص والأسئلة والبطاقات.')],
        [0, T('Le QCM revient dans l\'application.', 'The quiz comes back to the app.', 'يعود الاختبار إلى التطبيق.')],
        [3, T('Firestore garde le cours, pour le retrouver sur un autre appareil.', 'Firestore keeps the course, so you find it on another device.', 'يحفظ Firestore الدرس لتجده على جهاز آخر.')]],
      n: T('Captures réelles de l\'application. Le trajet est simulé : aucun cours n\'est envoyé, aucune IA n\'est appelée ici.', 'Real screenshots of the app. The path is simulated: no course is sent and no AI is called here.', 'لقطات حقيقية من التطبيق. المسار محاكاة: لا يُرسل أي درس ولا يُستدعى أي ذكاء اصطناعي هنا.') },
    odeurs: {
      c: [['React, SwiftUI, WidgetKit', `<span class="cp-w">${img('bibliotheque-odeurs', 'web-resultats', 800, 537, 'g')}${img('bibliotheque-odeurs', 'watch', 862, 496, 'w')}</span>`],
        ['FastAPI', routes(['REST', 'WebSocket', 'MQTT'])],
        ['scikit-learn', blocs([['Random Forest'], ['<em data-w="cu.a1"></em>'], ['<em data-w="cu.a2"></em>']])],
        ['PostgreSQL', bases(['TimescaleDB', 'PostGIS'])]],
      p: [[1, T('Une mesure par seconde arrive au serveur par MQTT.', 'One reading per second reaches the server over MQTT.', 'يصل إلى الخادم قياس كل ثانية عبر MQTT.')],
        [2, T('Sur dix mesures, 200 arbres de décision votent. Sous 70 % de confiance, la réponse reste « odeur inconnue ».', 'Over ten readings, 200 decision trees vote. Below 70% confidence, the answer stays “unknown smell”.', 'على عشرة قياسات تصوّت 200 شجرة قرار. وتحت 70٪ من الثقة يبقى الجواب «رائحة غير معروفة».')],
        [3, T('La détection est enregistrée avec sa date et son lieu.', 'The detection is saved with its date and place.', 'يُسجَّل الاكتشاف بتاريخه ومكانه.')],
        [1, T('Le serveur prévient tous les écrans par WebSocket.', 'The server notifies every screen over WebSocket.', 'ينبّه الخادم كل الشاشات عبر WebSocket.')],
        [0, T('Le web, l\'iPhone et l\'Apple Watch affichent l\'odeur au même moment.', 'The web, the iPhone and the Apple Watch show the smell at the same moment.', 'يعرض الويب وiPhone وApple Watch الرائحة في اللحظة نفسها.')]],
      n: T('Captures réelles des applications, avec des mesures simulées : le montage des capteurs n\'est pas encore fait.', 'Real screenshots of the apps, with simulated readings: the sensors are not assembled yet.', 'لقطات حقيقية من التطبيقات بقياسات محاكاة: لم يُركّب العتاد بعد.') }
  };
  const COUCHES = ['cu.l0', 'cu.l1', 'cu.l2', 'cu.l3'], LIEN = { ecommerce: 'ecommerce', examai: 'examai' }, calme = () => !A.motion();

  bts.forEach(b => {
    const id = b.dataset.capot, d = P[id], art = b.closest('.pj'), vue = art.querySelector('.pj-v'); let box = null, on = false, pas = -1, tm = 0, sel = 0;
    const etat = () => { b.setAttribute('aria-expanded', on); b.querySelector('span').textContent = t(on ? 'cu.fin' : 'cu.voir'); };
    const mots = () => { etat(); if (!box) return; box.querySelectorAll('[data-w]').forEach(e => { e.textContent = t(e.dataset.w); }); box.querySelectorAll('.cp-l button').forEach((e, i) => { e.querySelector('b').textContent = t(COUCHES[i]); }); box.querySelector('.cp-go span').textContent = t('cu.go'); box.querySelector('.cp-n').textContent = L(d.n); box.setAttribute('aria-label', t('cu.voir')); const x = box.querySelector('.cp-3 span'); if (x) x.textContent = t('cu.in'); dire(); };
    /* la phrase de l'étape en cours, ou celle de la couche choisie */
    const dire = () => { const e = pas >= 0 ? d.p[pas] : d.p.find(x => x[0] === sel); box.querySelector('.cp-p').textContent = L(e[1]); };
    const placer = i => { box.style.setProperty('--n', i); box.querySelectorAll('.cp-q').forEach((q, n) => { q.classList.toggle('on', n === i); q.classList.toggle('av', n < i); }); box.querySelectorAll('.cp-l li').forEach((q, n) => { q.classList.toggle('on', n === i); q.firstChild.setAttribute('aria-pressed', n === i); }); };
    const stop = () => { clearTimeout(tm); pas = -1; if (box) box.classList.remove('joue'); };
    const aller = i => { stop(); sel = i; placer(i); dire(); };
    const jouer = () => { stop(); box.classList.add('joue'); let k = 0; const suite = () => { if (!on) return; pas = k; sel = d.p[k][0]; placer(sel); dire(); if (++k < d.p.length) tm = setTimeout(suite, 2100 + L(d.p[k - 1][1]).length * 13); else tm = setTimeout(() => { box.classList.remove('joue'); if (window.FOND) FOND.onde(...centre(), .16, 1200, 380); }, 700); }; suite(); };
    const centre = () => { const r = box.getBoundingClientRect(); return [r.left + r.width * .35, r.top + r.height * .5]; };
    const creer = () => {
      box = document.createElement('div'); box.className = 'capot'; box.id = 'cp-' + id; box.dataset.id = id; box.setAttribute('role', 'group');
      box.innerHTML = `<div class="cp-s" aria-hidden="true" dir="ltr"><div class="cp-o">${d.c.map((c, i) => `<div class="cp-q" style="--i:${i}"><s></s><div>${c[1]}</div></div>`).join('')}<div class="cp-f"></div><div class="cp-x"><i></i></div></div></div>
        <div class="cp-e"><ol class="cp-l">${d.c.map(c => `<li><button type="button" aria-pressed="false"><b></b><span dir="ltr">${esc(c[0])}</span></button></li>`).join('')}</ol><p class="cp-p" role="status"></p><p class="cp-a"><button type="button" class="btn cp-go"><span></span></button>${LIEN[id] ? `<a class="tlink cp-3" href="/inside/?projet=${LIEN[id]}"><span></span> <i aria-hidden="true">→</i></a>` : ''}</p><p class="cp-n"></p></div>`;
      vue.after(box);
      box.querySelectorAll('.cp-l button').forEach((e, i) => e.addEventListener('click', () => aller(i))); box.querySelectorAll('.cp-q').forEach((e, i) => e.addEventListener('click', () => aller(i))); box.querySelector('.cp-go').addEventListener('click', jouer);
      if (A.fine) { const s = box.querySelector('.cp-s'); s.addEventListener('pointermove', e => { if (calme()) return; const r = s.getBoundingClientRect(); box.style.setProperty('--rx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); box.style.setProperty('--ry', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }); s.addEventListener('pointerleave', () => { box.style.setProperty('--rx', 0); box.style.setProperty('--ry', 0); }); }
      b.setAttribute('aria-controls', box.id); mots();
    };
    const ouvrir = v => {
      if (v === on) return; on = v; if (on && !box) creer(); etat(); art.classList.toggle('sous', on); stop();
      box.hidden = !on; if (on) { placer(0); box.classList.remove('ouv-c'); void box.offsetWidth; box.classList.add('ouv-c'); if (window.FOND) FOND.onde(...centre(), .2, 1500, 520); if (innerWidth < 861) { const r = box.getBoundingClientRect(); if (r.top > innerHeight * .6) box.scrollIntoView({ behavior: calme() ? 'auto' : 'smooth', block: 'center' }); } }
    };
    b.addEventListener('click', () => ouvrir(!on)); art.addEventListener('keydown', e => { if (e.key === 'Escape' && on) { ouvrir(false); b.focus({ preventScroll: true }); } });
    /* la commande de la boutique se joue dans l'autre vue */
    const bq = art.querySelector('.bq'); if (bq) bq.addEventListener('click', e => { if (on && e.target.closest('button')) ouvrir(false); }, true);
    new IntersectionObserver(e => { if (!e[e.length - 1].isIntersecting) { if (pas >= 0) { stop(); placer(sel); } } }).observe(art);
    A.onLang(mots); etat();
  });
  window.CAPOT = { projets: Object.keys(P) };
})();
