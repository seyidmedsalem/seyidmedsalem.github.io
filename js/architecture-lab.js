/* Architecture Lab : vues interactives des moteurs js/simulations/iot-engine.js et microservices-engine.js.
   Chargé à la demande quand la section approche de l'écran. */
(function () {
  const A = window.APP, { esc, $ } = A;
  const W = s => (s[A.lang] ?? s.fr);
  const tr = (k, v) => { let s = W(TXT)[k] ?? TXT.fr[k] ?? k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
  const PROTO = { adc: 'var(--pr-adc)', gpio: 'var(--pr-adc)', mqtt: 'var(--pr-mqtt)', http: 'var(--pr-http)', ws: 'var(--cyan)', sql: 'var(--pr-sql)', feign: 'var(--pink)', lookup: 'var(--pink)', register: 'var(--pink)', config: 'var(--pr-mqtt)', resp: 'var(--ink)' };
  const narrow = () => innerWidth < 700;
  const pretty = o => JSON.stringify(o, null, 2);

  const TXT = {
    fr: {
      cmd: 'Commandes', send: 'Envoyer une mesure', soil: 'Humidité du sol', dry: 'Simuler un sol sec', pumpOn: 'Allumer la pompe (10 s)', pumpOff: 'Arrêter la pompe', cut: 'Couper la connexion', restore: 'Rétablir la connexion', refill: 'Remplir le réservoir', reset: 'Réinitialiser', speed: 'Vitesse', auto: 'Mode automatique',
      chart: 'Humidité du sol (simulée)', state: 'État', pump: 'Pompe', tank: 'Réservoir', link: 'Connexion ESP32', on: 'EN MARCHE', off: 'ARRÊTÉE', online: 'en ligne', offline: 'hors ligne', cool: 'Délai auto', th: 'seuil',
      mqtt: 'Messages MQTT (simulés)', ws: 'Événements WebSocket (simulés)', log: 'Journal technique', follow: 'Suivre la donnée', followHint: 'Chaque mesure porte un numéro : retrouvez-le dans chaque panneau, du capteur à l\'écran.',
      details: 'Cliquez sur un composant pour voir son rôle.', file: 'Dans le dépôt', legend: 'Protocoles',
      play: 'Simuler une requête', pause: 'Pause', resume: 'Reprendre', slow: 'Ralentir', stepBtn: 'Pas à pas', understand: 'Comprendre l\'architecture', archSel: 'Projet', scnSel: 'Scénario',
      method: 'Méthode', endpoint: 'Endpoint', reqBody: 'Requête JSON', resBody: 'Réponse JSON', code: 'Code HTTP', time: 'Temps de réponse', simTime: '{ms} ms (simulé)', steps: 'Étapes', done: 'Terminé en {ms} ms (temps simulé)', idle: 'Appuyez sur « Simuler une requête ».', none: '—'
    },
    en: {
      cmd: 'Controls', send: 'Send a reading', soil: 'Soil moisture', dry: 'Simulate dry soil', pumpOn: 'Run pump (10 s)', pumpOff: 'Stop the pump', cut: 'Cut the connection', restore: 'Restore the connection', refill: 'Refill the tank', reset: 'Reset', speed: 'Speed', auto: 'Automatic mode',
      chart: 'Soil moisture (simulated)', state: 'State', pump: 'Pump', tank: 'Tank', link: 'ESP32 link', on: 'RUNNING', off: 'STOPPED', online: 'online', offline: 'offline', cool: 'Auto cooldown', th: 'threshold',
      mqtt: 'MQTT messages (simulated)', ws: 'WebSocket events (simulated)', log: 'Technical log', follow: 'Follow the data', followHint: 'Each reading has a number: find it in every panel, from the sensor to the screen.',
      details: 'Click a component to see its role.', file: 'In the repository', legend: 'Protocols',
      play: 'Simulate a request', pause: 'Pause', resume: 'Resume', slow: 'Slow down', stepBtn: 'Step by step', understand: 'Understand the architecture', archSel: 'Project', scnSel: 'Scenario',
      method: 'Method', endpoint: 'Endpoint', reqBody: 'Request JSON', resBody: 'Response JSON', code: 'HTTP code', time: 'Response time', simTime: '{ms} ms (simulated)', steps: 'Steps', done: 'Finished in {ms} ms (simulated time)', idle: 'Press "Simulate a request".', none: '—'
    },
    ar: {
      cmd: 'الأوامر', send: 'إرسال قراءة', soil: 'رطوبة التربة', dry: 'محاكاة تربة جافة', pumpOn: 'تشغيل المضخة (10 ث)', pumpOff: 'إيقاف المضخة', cut: 'قطع الاتصال', restore: 'إعادة الاتصال', refill: 'ملء الخزان', reset: 'إعادة الضبط', speed: 'السرعة', auto: 'الوضع التلقائي',
      chart: 'رطوبة التربة (محاكاة)', state: 'الحالة', pump: 'المضخة', tank: 'الخزان', link: 'اتصال ESP32', on: 'تعمل', off: 'متوقفة', online: 'متصل', offline: 'غير متصل', cool: 'مهلة التلقائي', th: 'العتبة',
      mqtt: 'رسائل MQTT (محاكاة)', ws: 'أحداث WebSocket (محاكاة)', log: 'السجل التقني', follow: 'تتبّع البيانات', followHint: 'لكل قراءة رقم: ابحث عنه في كل لوحة، من المستشعر إلى الشاشة.',
      details: 'انقر على مكوّن لمعرفة دوره.', file: 'في المستودع', legend: 'البروتوكولات',
      play: 'محاكاة طلب', pause: 'إيقاف مؤقت', resume: 'استئناف', slow: 'إبطاء', stepBtn: 'خطوة بخطوة', understand: 'فهم البنية', archSel: 'المشروع', scnSel: 'السيناريو',
      method: 'الطريقة', endpoint: 'نقطة النهاية', reqBody: 'طلب JSON', resBody: 'رد JSON', code: 'رمز HTTP', time: 'زمن الاستجابة', simTime: '{ms} مللي ثانية (محاكاة)', steps: 'المراحل', done: 'انتهى في {ms} مللي ثانية (زمن محاكى)', idle: 'اضغط «محاكاة طلب».', none: '—'
    }
  };
  const T = (fr, en, ar) => ({ fr, en, ar });

  /* ---------- composants IoT (rôles et fichiers réels) ---------- */
  const IOT = {
    sensor: { n: T('Capteurs', 'Sensors', 'المستشعرات'), sub: 'sol, air, niveau', c: 'var(--pr-adc)', f: 'firmware/diagram.json', d: T('Capteur d\'humidité capacitif sur l\'ADC (broche 34, moyenne de 8 lectures), DHT22 pour l\'air, flotteur pour le niveau d\'eau.', 'Capacitive moisture sensor on the ADC (pin 34, average of 8 reads), DHT22 for the air, float switch for the water level.', 'مستشعر رطوبة سعوي على ADC (المنفذ 34، متوسط 8 قراءات)، وDHT22 للهواء، وعوّامة لمستوى الماء.') },
    esp32: { n: 'ESP32', sub: 'firmware C++', c: 'var(--pr-adc)', f: 'firmware/irrigation_esp32/irrigation_esp32.ino', d: T('Lit les capteurs toutes les 15 s, publie en MQTT, décide seul de l\'arrosage automatique et applique les sécurités (30 s max, 60 s entre deux arrosages, réservoir vide).', 'Reads the sensors every 15 s, publishes over MQTT, decides automatic watering on its own and enforces the safety rules (30 s max, 60 s between waterings, empty tank).', 'يقرأ المستشعرات كل 15 ثانية، وينشر عبر MQTT، ويقرر الري التلقائي وحده ويطبق قواعد الأمان (30 ث كحد أقصى، 60 ث بين ريّين، خزان فارغ).') },
    pump: { n: T('Relais + pompe', 'Relay + pump', 'مرحّل + مضخة'), sub: 'GPIO 23', c: 'var(--pr-adc)', f: 'docs/schema_cablage.md', d: T('Le relais 5 V commandé par la broche 23 alimente la mini-pompe.', 'The 5 V relay driven by pin 23 powers the mini pump.', 'يغذي المرحّل 5 فولت المتحكم فيه بالمنفذ 23 المضخة الصغيرة.') },
    broker: { n: 'Mosquitto', sub: 'MQTT :1883', c: 'var(--pr-mqtt)', f: 'mosquitto/config/mosquitto.conf', d: T('Broker Eclipse Mosquitto 2.0 en conteneur. Il relaie les topics irrigation/{id}/data, pump/state, status et pump/cmd, et publie le « Last Will » offline si l\'ESP32 disparaît.', 'Eclipse Mosquitto 2.0 broker in a container. It relays the irrigation/{id}/data, pump/state, status and pump/cmd topics, and publishes the offline Last Will if the ESP32 disappears.', 'وسيط Eclipse Mosquitto 2.0 في حاوية. ينقل المواضيع irrigation/{id}/data وpump/state وstatus وpump/cmd، وينشر رسالة Last Will عند اختفاء ESP32.') },
    backend: { n: 'Node.js', sub: 'Express :5000', c: 'var(--pr-http)', f: 'backend/src/config/mqtt.js', d: T('API REST Express + client MQTT : enregistre les mesures, ouvre et ferme les journaux d\'arrosage, crée les alertes, relaie les commandes du dashboard.', 'Express REST API + MQTT client: stores readings, opens and closes watering logs, creates alerts, relays dashboard commands.', 'واجهة REST بـExpress وعميل MQTT: يحفظ القراءات، ويفتح سجلات الري ويغلقها، وينشئ التنبيهات، وينقل أوامر اللوحة.') },
    db: { n: 'SQLite', sub: 'node:sqlite', c: 'var(--pr-sql)', f: 'backend/src/config/db.js', d: T('Base SQLite (mode WAL) : tables users, devices, measurements, irrigation_logs, alerts, schedules.', 'SQLite database (WAL mode): users, devices, measurements, irrigation_logs, alerts, schedules tables.', 'قاعدة SQLite (وضع WAL): جداول users وdevices وmeasurements وirrigation_logs وalerts وschedules.') },
    ws: { n: 'Socket.io', sub: 'WebSocket', c: 'var(--cyan)', f: 'backend/src/socket.js', d: T('Pousse les événements en temps réel au navigateur : measurement:new, pump:state, device:status, alert:new.', 'Pushes events to the browser in real time: measurement:new, pump:state, device:status, alert:new.', 'يدفع الأحداث إلى المتصفح في الوقت الفعلي: measurement:new وpump:state وdevice:status وalert:new.') },
    ui: { n: 'React', sub: 'dashboard :3000', c: 'var(--cyan)', f: 'frontend/src/App.jsx', d: T('Dashboard React + Tailwind servi par Nginx : jauge, courbe, commande de la pompe, alertes, plannings.', 'React + Tailwind dashboard served by Nginx: gauge, chart, pump control, alerts, schedules.', 'لوحة React وTailwind يقدّمها Nginx: مقياس، منحنى، تحكم في المضخة، تنبيهات، جداول.') }
  };
  const IOT_POS = {
    wide: { vb: '0 0 900 400', w: 138, h: 58, p: { sensor: [80, 90], esp32: [250, 90], pump: [250, 290], broker: [440, 90], backend: [630, 90], db: [630, 290], ws: [810, 90], ui: [810, 290] }, docker: [355, 30, 535, 330] },
    narrow: { vb: '0 0 360 720', w: 168, h: 58, p: { sensor: [90, 50], esp32: [90, 170], pump: [270, 170], broker: [90, 300], backend: [90, 430], db: [270, 430], ws: [90, 560], ui: [270, 660] }, docker: [6, 250, 348, 462] }
  };
  const IOT_LINKS = [['sensor', 'esp32', 'adc'], ['esp32', 'pump', 'gpio'], ['esp32', 'broker', 'mqtt'], ['broker', 'backend', 'mqtt'], ['backend', 'db', 'sql'], ['backend', 'ws', 'ws'], ['ws', 'ui', 'ws'], ['ui', 'backend', 'http']];

  /* ---------- technologies (mode « Comprendre ») ---------- */
  const TECH = {
    gateway: T('Spring Cloud Gateway : point d\'entrée unique. Chaque route associe un préfixe d\'URL à un service (lb://nom) ; StripPrefix=1 retire ce préfixe avant de transmettre.', 'Spring Cloud Gateway: the single entry point. Each route maps a URL prefix to a service (lb://name); StripPrefix=1 removes that prefix before forwarding.', 'Spring Cloud Gateway: نقطة الدخول الوحيدة. يربط كل مسار بادئة عنوان بخدمة (lb://name)، ويحذف StripPrefix=1 البادئة قبل التمرير.'),
    eureka: T('Eureka : l\'annuaire. Chaque service s\'y enregistre au démarrage ; la Gateway et les clients Feign y trouvent l\'adresse réelle des instances.', 'Eureka: the directory. Each service registers at start-up; the gateway and Feign clients look up the real instance addresses there.', 'Eureka: الدليل. تسجّل كل خدمة نفسها عند الإقلاع، وتجد البوابة وعملاء Feign العناوين الفعلية للنسخ.'),
    config: T('Spring Cloud Config : sert les fichiers du dossier config-repo, pour changer la configuration sans reconstruire les services.', 'Spring Cloud Config: serves the files of the config-repo folder, so configuration changes without rebuilding services.', 'Spring Cloud Config: يقدّم ملفات مجلد config-repo لتغيير الإعدادات دون إعادة بناء الخدمات.'),
    feign: T('OpenFeign : une interface Java annotée (@FeignClient) devient un client HTTP. Le service appelle une méthode, Feign fait la requête REST.', 'OpenFeign: an annotated Java interface (@FeignClient) becomes an HTTP client. The service calls a method, Feign makes the REST request.', 'OpenFeign: تتحول واجهة Java موسومة (@FeignClient) إلى عميل HTTP. تستدعي الخدمة دالة، ويُرسل Feign طلب REST.'),
    rest: T('REST : chaque service expose ses ressources en JSON avec GET, POST, PUT et DELETE (@RestController).', 'REST: each service exposes its resources as JSON with GET, POST, PUT and DELETE (@RestController).', 'REST: تعرض كل خدمة مواردها بصيغة JSON عبر GET وPOST وPUT وDELETE (@RestController).'),
    h2: T('H2 : base en mémoire, une par service. Les données de démonstration sont chargées au démarrage (DataInit, CommandLineRunner).', 'H2: in-memory database, one per service. Demo data is loaded at start-up (DataInit, CommandLineRunner).', 'H2: قاعدة في الذاكرة، واحدة لكل خدمة. تُحمَّل البيانات التجريبية عند الإقلاع (DataInit وCommandLineRunner).'),
    docker: T('Docker Compose : un Dockerfile par service et un docker-compose.yml qui lance les 6 conteneurs dans le bon ordre.', 'Docker Compose: one Dockerfile per service and a docker-compose.yml that starts the 6 containers in the right order.', 'Docker Compose: ملف Dockerfile لكل خدمة وملف docker-compose.yml يشغّل الحاويات الست بالترتيب الصحيح.')
  };
  const NODE_TECH = { gateway: 'gateway', eureka: 'eureka', config: 'config', client: 'rest', match: 'feign', orders: 'feign', equipe: 'rest', tournoi: 'rest', products: 'rest', customers: 'rest', dbm: 'h2', dbe: 'h2', dbt: 'h2', dbo: 'h2', dbp: 'h2', dbc: 'h2' };
  const MS_NARROW = {
    tournois: { client: [180, 40], gateway: [180, 130], eureka: [80, 225], config: [280, 225], match: [180, 330], dbm: [180, 420], equipe: [80, 530], tournoi: [280, 530], dbe: [80, 625], dbt: [280, 625] },
    ecommerce: { client: [180, 40], gateway: [180, 130], eureka: [80, 225], config: [280, 225], orders: [180, 330], dbo: [180, 420], products: [80, 530], customers: [280, 530], dbp: [80, 625], dbc: [280, 625] }
  };

  const nodeSVG = (id, x, y, w, h, title, sub, col, extra = '') => `<g class="nd" data-node="${id}" tabindex="0" role="button" aria-label="${esc(sub ? title + ' ' + sub : title)}" transform="translate(${x - w / 2} ${y - h / 2})">
    <rect width="${w}" height="${h}" rx="14" fill="rgb(var(--r-panel)/.96)" stroke="${col}" stroke-width="1.6"/>
    <circle class="led" cx="${w - 12}" cy="12" r="4.5" fill="var(--mint)"/>
    <text x="${w / 2}" y="${sub ? h / 2 - 3 : h / 2 + 5}" text-anchor="middle" class="nt">${esc(title)}</text>${sub ? `<text x="${w / 2}" y="${h / 2 + 15}" text-anchor="middle" class="ns">${esc(sub)}</text>` : ''}${extra}</g>`;

  /* particules qui suivent un segment, ou flash simple si les animations sont réduites */
  function particle(svg, a, b, col, dur, label) {
    const ns = 'http://www.w3.org/2000/svg';
    const nodeA = svg.querySelector(`[data-node="${a}"]`), nodeB = svg.querySelector(`[data-node="${b}"]`);
    [nodeA, nodeB].forEach(n => { if (n) { n.classList.remove('hit'); void n.getBBox; n.classList.add('hit'); setTimeout(() => n.classList.remove('hit'), 700); } });
    const ln = svg.querySelector(`[data-link="${a}-${b}"],[data-link="${b}-${a}"]`);
    if (ln) { ln.classList.add('live'); setTimeout(() => ln.classList.remove('live'), dur + 200); }
    if (!A.motion()) return;
    const pa = svg._pos[a], pb = svg._pos[b]; if (!pa || !pb) return;
    const g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'pt');
    g.innerHTML = `<circle r="9" fill="${col}" opacity=".25"/><circle r="4.5" fill="${col}"/>${label ? `<text y="-12" text-anchor="middle" fill="${col}" font-size="11" font-weight="700">${esc(label)}</text>` : ''}`;
    svg.querySelector('.pts').appendChild(g);
    const t0 = performance.now();
    const f = n => { const k = Math.min(1, (n - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      g.setAttribute('transform', `translate(${pa[0] + (pb[0] - pa[0]) * e} ${pa[1] + (pb[1] - pa[1]) * e})`);
      if (k < 1 && g.isConnected) requestAnimationFrame(f); else g.remove(); };
    requestAnimationFrame(f);
  }

  /* ================= IoT ================= */
  function mountIoT(host) {
    const E = window.IoTEngine.create();
    let lay = null, speed = 5, last = 0, queue = [], qBusy = false, sel = null, visible = false;
    const clock = t => { const m = Math.floor(t / 60), s = Math.floor(t % 60); return `T+${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; };
    function shell() {
      host.innerHTML = `<div class="mc-grid">
        <div class="mc-diagram glass"><div class="mc-legend" aria-label="${esc(tr('legend'))}">${[['adc', 'ADC / GPIO'], ['mqtt', 'MQTT'], ['http', 'HTTP REST'], ['ws', 'WebSocket'], ['sql', 'SQL']].map(([k, n]) => `<span><i style="background:${PROTO[k]}"></i>${n}</span>`).join('')}</div>
          <svg class="mc-svg" id="iotSvg" style="direction:ltr" role="group" aria-label="${esc(tr('details'))}"></svg>
          <div class="mc-info" id="iotInfo" aria-live="polite"><p>${esc(tr('details'))}</p></div></div>
        <div class="mc-side">
          <div class="glass mc-ctl"><h2>${esc(tr('cmd'))}</h2>
            <div class="mc-btns">
              <button type="button" class="btn sm" data-a="send">${esc(tr('send'))}</button>
              <button type="button" class="btn sm alt" data-a="dry">${esc(tr('dry'))}</button>
              <button type="button" class="btn sm alt" data-a="pump" id="iotPump">${esc(tr('pumpOn'))}</button>
              <button type="button" class="btn sm alt" data-a="link" id="iotLink">${esc(tr('cut'))}</button>
              <button type="button" class="btn sm alt" data-a="refill">${esc(tr('refill'))}</button>
              <button type="button" class="btn sm ghost" data-a="reset">${esc(tr('reset'))}</button>
            </div>
            <label class="mc-range">${esc(tr('soil'))} <b id="iotSoilV"></b><input type="range" id="iotSoil" min="5" max="90" step="1"></label>
            <div class="mc-row"><label class="sw"><input type="checkbox" id="iotAuto" checked> ${esc(tr('auto'))}</label>
              <label>${esc(tr('speed'))} <select id="iotSpeed"><option value="1">×1</option><option value="5" selected>×5</option><option value="15">×15</option></select></label></div>
          </div>
          <div class="glass mc-state" id="iotState"></div>
        </div>
        <div class="glass mc-chart"><h2>${esc(tr('chart'))}</h2><canvas id="iotChart" height="170"></canvas></div>
        <div class="glass mc-feed"><h2>${esc(tr('mqtt'))}</h2><ol id="iotMqtt"></ol></div>
        <div class="glass mc-feed"><h2>${esc(tr('ws'))}</h2><ol id="iotWs"></ol></div>
        <div class="glass mc-feed wide"><h2>${esc(tr('log'))}</h2><p class="mc-hint">${esc(tr('followHint'))}</p><ol id="iotLog"></ol></div>
      </div>`;
      drawDiagram(); bind(); paint();
    }
    function drawDiagram() {
      lay = narrow() ? IOT_POS.narrow : IOT_POS.wide;
      const svg = $('#iotSvg'), P = lay.p; svg.setAttribute('viewBox', lay.vb); svg._pos = P;
      const [dx, dy, dx2, dy2] = lay.docker;
      let s = `<rect x="${dx}" y="${dy}" width="${dx2 - dx}" height="${dy2 - dy}" rx="18" class="dock"/><text x="${dx + 12}" y="${dy + 16}" class="dockt">Docker Compose · mosquitto, backend</text>`;
      if (!narrow()) s = `<rect x="${dx}" y="${dy}" width="${880 - dx}" height="${dy2 - dy}" rx="18" class="dock"/><text x="${dx + 12}" y="${dy + 16}" class="dockt">Docker Compose · mosquitto · backend · frontend</text>`;
      s += IOT_LINKS.map(([a, b, p]) => `<line data-link="${a}-${b}" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${PROTO[p]}" class="lk"/>`).join('');
      s += Object.keys(IOT).map(k => { const n = IOT[k]; return nodeSVG(k, P[k][0], P[k][1], lay.w, lay.h, W(typeof n.n === 'string' ? { fr: n.n } : n.n), n.sub, n.c); }).join('');
      s += '<g class="pts"></g>';
      svg.innerHTML = s; showInfo(sel); paintLeds();
    }
    function showInfo(k) {
      sel = k; const box = $('#iotInfo'); if (!box) return;
      if (!k) { box.innerHTML = `<p>${esc(tr('details'))}</p>`; return; }
      const n = IOT[k];
      box.innerHTML = `<b>${esc(W(typeof n.n === 'string' ? { fr: n.n } : n.n))}</b> <span class="mono">${esc(n.sub)}</span><p>${esc(W(n.d))}</p><p class="mono small">${esc(tr('file'))} : <a href="https://github.com/seyidmedsalem/irrigation-project/blob/main/${n.f}">${esc(n.f)}</a></p>`;
    }
    function bind() {
      const svg = $('#iotSvg');
      svg.addEventListener('click', e => { const g = e.target.closest('[data-node]'); if (g) showInfo(g.dataset.node); });
      svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.node) { e.preventDefault(); showInfo(e.target.dataset.node); } });
      host.querySelector('.mc-btns').addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, S = E.state;
        if (a === 'send') E.sendReading(); else if (a === 'dry') E.dry(); else if (a === 'pump') E.togglePump(10);
        else if (a === 'link') S.online ? E.disconnect() : E.reconnect(); else if (a === 'refill') E.refill();
        else if (a === 'reset') { queue = []; ['#iotMqtt', '#iotWs', '#iotLog'].forEach(s => $(s).innerHTML = ''); E.reset(); }
        paint();
      });
      $('#iotSoil').addEventListener('input', e => { E.setSoil(e.target.value); paint(); });
      $('#iotSoil').addEventListener('change', () => E.sendReading());
      $('#iotAuto').addEventListener('change', e => E.setMode(e.target.checked ? 'auto' : 'manual'));
      $('#iotSpeed').addEventListener('change', e => speed = +e.target.value);
    }
    const push = (sel, html, max = 40) => { const ol = $(sel); if (!ol) return; const li = document.createElement('li'); li.innerHTML = html; ol.prepend(li); while (ol.children.length > max) ol.lastChild.remove(); };
    const tag = id => id ? `<span class="tid">#${id}</span>` : '';
    function logLine(lvl, msg, t) { push('#iotLog', `<time>${clock(t)}</time><span class="lv ${lvl}">${lvl.toUpperCase()}</span>${msg}`, 80); }
    /* file d'attente : les sauts d'une même donnée s'affichent l'un après l'autre pour pouvoir la suivre */
    function runQueue() {
      if (qBusy || !queue.length) return; qBusy = true;
      const ev = queue.shift(); let wait = 0;
      if (ev.k === 'log') logLine(ev.lvl, esc(tr2(ev.key, ev.v)), ev.t);
      else if (ev.k === 'gpio') { logLine(ev.on ? 'ok' : 'info', ev.on ? `GPIO 23 HIGH · ${esc(A.lang === 'en' ? 'pump ON' : A.lang === 'ar' ? 'تشغيل المضخة' : 'pompe ON')} (${ev.sec} s, ${esc(ev.why)})` : `GPIO 23 LOW · ${esc(tr2(ev.key))} (${ev.ran} s)`, ev.t); const svg = $('#iotSvg'); if (svg) particle(svg, 'esp32', 'pump', PROTO.gpio, A.motion() ? 400 : 1, ''); wait = 200; }
      else {
        const svg = $('#iotSvg'); wait = A.motion() ? 300 : 0;
        if (svg) particle(svg, ev.from, ev.to, PROTO[ev.proto], A.motion() ? 440 : 1, ev.id ? '#' + ev.id : '');
        const L = `<b>${esc(ev.from)} → ${esc(ev.to)}</b>`;
        if (ev.proto === 'mqtt') push('#iotMqtt', `<time>${clock(ev.t)}</time>${tag(ev.id)}${ev.lwt ? '<span class="lv warn">LWT</span>' : ''}<code>PUBLISH ${esc(ev.topic)}</code>${ev.retain ? ' <small>retain</small>' : ''}${ev.qos ? ' <small>QoS ' + ev.qos + '</small>' : ''}<pre>${esc(JSON.stringify(ev.payload))}</pre>`);
        if (ev.proto === 'ws') push('#iotWs', `<time>${clock(ev.t)}</time>${tag(ev.id)}<code>emit('${esc(ev.ev)}')</code> ${ev.to === 'ui' ? '→ React' : ''}<pre>${esc(JSON.stringify(ev.payload))}</pre>`);
        const what = ev.proto === 'sql' ? `<code>${esc(ev.sql)}</code>` : ev.proto === 'http' ? `<code>${esc(ev.method)} ${esc(ev.path)}</code> ${esc(JSON.stringify(ev.payload))}` : ev.proto === 'adc' ? `ADC ${ev.payload.adc} → ${ev.payload.soil} %` : ev.proto === 'mqtt' ? `<code>${esc(ev.topic)}</code>` : `<code>${esc(ev.ev)}</code>`;
        logLine(ev.proto === 'sql' ? 'db' : 'net', `${tag(ev.id)}${L} <span class="pr" style="color:${PROTO[ev.proto]}">${ev.proto.toUpperCase()}</span> ${what}`, ev.t);
      }
      const go = () => { qBusy = false; runQueue(); };
      wait ? setTimeout(go, wait) : go();
    }
    E.on(ev => {
      if (ev.k === 'hop' || ev.k === 'log' || ev.k === 'gpio') { queue.push(ev); if (queue.length > 80) queue.splice(0, queue.length - 80); runQueue(); }
      else if (ev.k === 'link') paintLeds();
      paint();
    });
    const tr2 = (k, v) => { let s = W(window.IoTEngine.LOG)[k] ?? k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
    function paintLeds() {
      const svg = $('#iotSvg'); if (!svg) return; const S = E.state;
      svg.querySelectorAll('[data-node]').forEach(g => { const k = g.dataset.node, led = g.querySelector('.led');
        let c = 'var(--mint)'; if (k === 'esp32' && !S.online) c = 'var(--coral)'; if (k === 'pump') c = S.pump ? 'var(--cyan)' : 'var(--dim)'; if (k === 'ui' && !S.online) c = 'var(--gold)';
        led.setAttribute('fill', c); });
      svg.querySelectorAll('[data-link="esp32-broker"]').forEach(l => l.classList.toggle('cut', !S.online));
    }
    function paint() {
      const S = E.state; if (!$('#iotState')) return;
      $('#iotSoilV').textContent = Math.round(S.soil) + ' %'; const r = $('#iotSoil'); if (document.activeElement !== r) r.value = Math.round(S.soil);
      $('#iotPump').textContent = tr(S.pump ? 'pumpOff' : 'pumpOn'); $('#iotLink').textContent = tr(S.online ? 'cut' : 'restore');
      $('#iotState').innerHTML = `<h3>${esc(tr('state'))} <span class="mono small">${clock(S.t)}</span></h3><div class="sim-kpi">
        <div><span>${esc(tr('soil'))}</span><b style="color:${S.soil < S.th ? 'var(--coral)' : 'var(--mint)'}">${S.soil.toFixed(1)} %</b><small>${esc(tr('th'))} ${S.th} %</small></div>
        <div><span>${esc(tr('pump'))}</span><b style="color:${S.pump ? 'var(--cyan)' : 'var(--soft)'}">${esc(tr(S.pump ? 'on' : 'off'))}</b><small>${S.pump ? Math.max(0, Math.ceil(Math.min(S.runFor, 30) - (S.t - S.runStart))) + ' s' : ''}</small></div>
        <div><span>${esc(tr('tank'))}</span><b style="color:${S.tank < 15 ? 'var(--coral)' : 'var(--ink)'}">${Math.round(S.tank)} %</b><small>waterLevelOk: ${S.tank > 3}</small></div>
        <div><span>${esc(tr('link'))}</span><b style="color:${S.online ? 'var(--mint)' : 'var(--coral)'}">${esc(tr(S.online ? 'online' : 'offline'))}</b><small>${esc(tr('cool'))} ${Math.ceil(S.cool)} s</small></div></div>`;
      paintLeds();
    }
    function chart() {
      const c = $('#iotChart'); if (!c) return; const d = A.DPR(), w = c.clientWidth, h = c.clientHeight || 170; if (!w) return;
      if (c.width !== Math.round(w * d)) { c.width = w * d; c.height = h * d; }
      const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      const S = E.state, H = S.history, span = 600, t1 = Math.max(span, S.t), t0 = t1 - span, X = t => 34 + (t - t0) / span * (w - 44), Y = v => 10 + (1 - v / 100) * (h - 30);
      g.font = '12px -apple-system,Inter,sans-serif'; g.fillStyle = A.c('dim'); g.strokeStyle = A.c('ice',.12);
      [0, 25, 50, 75, 100].forEach(v => { g.beginPath(); g.moveTo(34, Y(v)); g.lineTo(w - 10, Y(v)); g.stroke(); g.fillText(v + '%', 2, Y(v) + 4); });
      g.strokeStyle = A.c('coral'); g.setLineDash([5, 5]); g.beginPath(); g.moveTo(34, Y(S.th)); g.lineTo(w - 10, Y(S.th)); g.stroke(); g.setLineDash([]);
      g.fillStyle = A.c('cyan',.14); for (let i = 1; i < H.length; i++) if (H[i - 1][2]) g.fillRect(X(H[i - 1][0]), 10, X(H[i][0]) - X(H[i - 1][0]), h - 30);
      g.strokeStyle = A.c('blue'); g.lineWidth = 2; g.beginPath(); H.filter(p => p[0] >= t0).forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); g.lineWidth = 1;
      const lp = H[H.length - 1]; if (lp) { g.fillStyle = A.c('ink'); g.beginPath(); g.arc(X(lp[0]), Y(lp[1]), 3.5, 0, 7); g.fill(); }
    }
    addEventListener('themechange', chart);
    /* horloge de simulation : avance seulement quand la section est visible et l'onglet actif */
    let raf = 0;
    const loop = n => { raf = requestAnimationFrame(loop); if (!visible || document.hidden) { last = n; return; }
      const dt = Math.min(.25, (n - (last || n)) / 1000); last = n; if (!dt) return;
      E.step(dt * speed); paintCheap(); chart(); };
    let pc = 0; const paintCheap = () => { if (++pc % 6 === 0) paint(); };
    new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting && !host.hidden)).observe(host);
    shell(); raf = requestAnimationFrame(loop);
    let wasNarrow = narrow(); addEventListener('resize', () => { if (narrow() !== wasNarrow) { wasNarrow = narrow(); drawDiagram(); } });
    return { rerender() { shell(); }, engine: E, setVisible(v) { visible = v; } };
  }

  /* ================= Microservices ================= */
  function mountMS(host) {
    const M = window.MicroEngine; let SC = M.scenarios(), arch = 'tournois', scn = 'tournois', understand = false, speeds = [1, .5, .25], sp = 0;
    const P = M.player(onStep, onDone);
    function shell() {
      const list = Object.entries(SC).filter(([, v]) => v.arch === arch);
      host.innerHTML = `<div class="mc-grid ms">
        <div class="mc-diagram glass">
          <div class="mc-row"><label>${esc(tr('archSel'))} <select id="msArch"><option value="tournois"${arch === 'tournois' ? ' selected' : ''}>Tournois sportifs</option><option value="ecommerce"${arch === 'ecommerce' ? ' selected' : ''}>E-commerce</option></select></label>
            <label>${esc(tr('scnSel'))} <select id="msScn">${list.map(([k, v]) => `<option value="${k}"${k === scn ? ' selected' : ''}>${esc(W(v.title))}</option>`).join('')}</select></label>
            <a class="mono small" href="https://github.com/seyidmedsalem/${M.ARCH[arch].repo}">github.com/seyidmedsalem/${M.ARCH[arch].repo}</a></div>
          <svg class="mc-svg" id="msSvg" style="direction:ltr" role="group"></svg>
          <div class="mc-btns">
            <button type="button" class="btn sm" data-p="play">${esc(tr('play'))}</button>
            <button type="button" class="btn sm alt" data-p="pause" id="msPause">${esc(tr('pause'))}</button>
            <button type="button" class="btn sm alt" data-p="slow" id="msSlow">${esc(tr('slow'))} (×${speeds[sp]})</button>
            <button type="button" class="btn sm alt" data-p="step">${esc(tr('stepBtn'))}</button>
            <button type="button" class="btn sm ghost" data-p="reset">${esc(tr('reset'))}</button>
            <button type="button" class="btn sm ghost" data-p="und" aria-pressed="${understand}">${esc(tr('understand'))}</button>
          </div>
          <div class="mc-info" id="msInfo" aria-live="polite"><p>${esc(tr('idle'))}</p></div>
          <div class="tech-cards" id="msTech" ${understand ? '' : 'hidden'}>${Object.entries(TECH).map(([k, v]) => `<div class="glass"><b>${esc({ gateway: 'Gateway', eureka: 'Eureka', config: 'Config Server', feign: 'OpenFeign', rest: 'REST', h2: 'H2', docker: 'Docker' }[k])}</b><p>${esc(W(v))}</p></div>`).join('')}</div>
        </div>
        <div class="glass mc-req" id="msReq"></div>
        <div class="glass mc-feed"><h3>${esc(tr('steps'))}</h3><ol id="msSteps" class="steps"></ol></div>
      </div>`;
      draw(); req(null); stepsList(); P.load(SC[scn].steps); bind();
    }
    function draw() {
      const svg = $('#msSvg'), N = M.ARCH[arch].nodes, nar = narrow(), w = nar ? 166 : 150, h = 52;
      const pos = {}; Object.keys(N).forEach(k => pos[k] = nar ? MS_NARROW[arch][k] : [N[k].x, N[k].y]);
      svg.setAttribute('viewBox', nar ? '0 0 360 665' : '0 0 880 390'); svg._pos = pos;
      const links = arch === 'tournois' ? [['client', 'gateway'], ['gateway', 'eureka'], ['gateway', 'match'], ['match', 'eureka'], ['match', 'equipe'], ['match', 'tournoi'], ['match', 'dbm'], ['equipe', 'dbe'], ['tournoi', 'dbt'], ['equipe', 'config'], ['eureka', 'config']]
        : [['client', 'gateway'], ['gateway', 'eureka'], ['gateway', 'orders'], ['orders', 'products'], ['orders', 'customers'], ['orders', 'dbo'], ['products', 'dbp'], ['customers', 'dbc'], ['eureka', 'config']];
      let s = `<rect x="${nar ? 4 : 150}" y="${nar ? 90 : 18}" width="${nar ? 352 : 725}" height="${nar ? 570 : 362}" rx="18" class="dock"/><text x="${nar ? 14 : 162}" y="${nar ? 655 : 372}" class="dockt">Docker Compose · 6 ${A.lang === 'en' ? 'containers' : A.lang === 'ar' ? 'حاويات' : 'conteneurs'}</text>`;
      s += links.map(([a, b]) => `<line data-link="${a}-${b}" x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" class="lk ms"/>`).join('');
      s += Object.keys(N).map(k => { const n = N[k], ww = n.db ? 110 : w, sub = typeof n.sub === 'string' ? n.sub : W(n.sub);
        return nodeSVG(k, pos[k][0], pos[k][1], ww, n.db ? 44 : h, n.n, sub, n.c, n.db ? '' : ''); }).join('') + '<g class="pts"></g>';
      svg.innerHTML = s;
    }
    function req(st, elapsed) {
      const box = $('#msReq'); if (!box) return;
      const first = SC[scn].steps[0], last = SC[scn].steps[SC[scn].steps.length - 1];
      const code = st ? (st.code || (st.kind === 'resp' ? 200 : '…')) : tr('none');
      box.innerHTML = `<h3>${esc(W(SC[scn].title))}</h3><dl class="reqdl">
        <div><dt>${esc(tr('method'))}</dt><dd><span class="meth ${(st && st.method || first.method || '').toLowerCase()}">${esc((st && st.method) || first.method || '—')}</span></dd></div>
        <div><dt>${esc(tr('endpoint'))}</dt><dd class="mono">${esc((st && st.url) || first.url || '')}</dd></div>
        <div><dt>${esc(tr('code'))}</dt><dd><b class="code c${String(code)[0]}">${esc(String(code))}</b></dd></div>
        <div><dt>${esc(tr('time'))}</dt><dd>${elapsed != null ? esc(tr('simTime', { ms: elapsed })) : tr('none')}</dd></div></dl>
        <div class="json2"><div><b>${esc(tr('reqBody'))}</b><pre class="code">${esc(st && st.req ? pretty(st.req) : st && st.sql ? st.sql : first.req ? pretty(first.req) : '—')}</pre></div>
        <div><b>${esc(tr('resBody'))}</b><pre class="code">${esc(st && st.res ? pretty(st.res) : '—')}</pre></div></div>`;
    }
    function stepsList(cur) {
      const ol = $('#msSteps'); if (!ol) return;
      ol.innerHTML = SC[scn].steps.map((s, i) => `<li class="${cur === i + 1 ? 'cur' : cur > i + 1 ? 'past' : ''}${s.fail ? ' fail' : ''}"><span class="pr" style="color:${PROTO[s.kind]}">${esc(s.kind.toUpperCase())}</span> <b>${esc(s.from)} → ${esc(s.to)}</b> ${s.method ? `<code>${esc(s.method)} ${esc(s.url)}</code>` : s.sql ? `<code>${esc(s.sql)}</code>` : s.url ? `<code>${esc(s.url)}</code>` : ''}<small>${esc(W(s.d))}</small></li>`).join('');
      const c = ol.querySelector('.cur'); if (c && ol.scrollHeight > ol.clientHeight) ol.scrollTop = c.offsetTop - ol.offsetTop - 40;
    }
    function onStep(s, i, n, elapsed) {
      const svg = $('#msSvg'); if (!svg) return;
      particle(svg, s.from, s.to, s.fail ? 'var(--coral)' : PROTO[s.kind], A.motion() ? 800 / speeds[sp] : 1, s.method || (s.kind === 'resp' ? String(s.code) : s.kind === 'sql' ? 'SQL' : ''));
      const nd = svg.querySelector(`[data-node="${s.to}"]`); if (nd) nd.classList.toggle('down', !!s.fail);
      $('#msInfo').innerHTML = `<p><b>${i}/${n}</b> · ${esc(W(s.d))}</p>${understand && NODE_TECH[s.to] ? `<p class="small">${esc(W(TECH[NODE_TECH[s.to]]))}</p>` : ''}`;
      req(s, elapsed); stepsList(i);
    }
    function onDone(ms) { const i = $('#msInfo'); if (i) i.insertAdjacentHTML('beforeend', `<p class="ok">✓ ${esc(tr('done', { ms }))}</p>`); }
    function bind() {
      $('#msArch').addEventListener('change', e => { arch = e.target.value; scn = arch; P.reset(); shell(); });
      $('#msScn').addEventListener('change', e => { scn = e.target.value; P.reset(); shell(); });
      $('#msSvg').addEventListener('click', e => { const g = e.target.closest('[data-node]'); if (!g) return; const k = NODE_TECH[g.dataset.node]; const n = M.ARCH[arch].nodes[g.dataset.node];
        $('#msInfo').innerHTML = `<p><b>${esc(n.n)}</b> <span class="mono">${esc(typeof n.sub === 'string' ? n.sub : W(n.sub))}</span></p><p>${esc(W(TECH[k] || TECH.rest))}</p>`; });
      host.querySelector('.mc-btns').addEventListener('click', e => {
        const b = e.target.closest('[data-p]'); if (!b) return; const a = b.dataset.p;
        if (a === 'play') { $('#msSvg').querySelectorAll('.down').forEach(n => n.classList.remove('down')); P.play(); }
        else if (a === 'pause') { const st = P.state; if (st.paused) { P.resume(); b.textContent = tr('pause'); } else { P.pause(); b.textContent = tr('resume'); } }
        else if (a === 'slow') { sp = (sp + 1) % speeds.length; P.setSpeed(speeds[sp]); b.textContent = `${tr('slow')} (×${speeds[sp]})`; }
        else if (a === 'step') { P.step(); $('#msPause').textContent = tr('resume'); }
        else if (a === 'reset') { P.reset(); shell(); }
        else if (a === 'und') { understand = !understand; b.setAttribute('aria-pressed', understand); $('#msTech').hidden = !understand; }
      });
    }
    shell();
    let wasNarrow = narrow(); addEventListener('resize', () => { if (narrow() !== wasNarrow) { wasNarrow = narrow(); P.reset(); shell(); } });
    return { rerender() { P.reset(); SC = M.scenarios(); shell(); }, run(a, autoplay) { if (a) { arch = a.split('-')[0]; scn = SC[a] ? a : arch; } P.reset(); shell(); if (autoplay) P.play(); } };
  }

  /* ---------- onglets ---------- */
  const tabs = [$('#labTabIot'), $('#labTabMs')], panels = [$('#labIot'), $('#labMs')];
  const iot = mountIoT(panels[0]); const ms = mountMS(panels[1]);
  function select(i) { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; }); iot.setVisible(i === 0); }
  tabs.forEach((t, i) => { t.addEventListener('click', () => select(i)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const j = (i + 1) % 2; select(j); tabs[j].focus(); } }); });
  select(0);
  A.onLang(() => { iot.rerender(); ms.rerender(); });
  A.mods.lab = { focus(scn, run) { if (!scn || scn === 'iot') select(0); else { select(1); ms.run(scn, run); } } };
})();
