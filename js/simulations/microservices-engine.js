/* Moteur pas à pas des scénarios microservices (simulation pédagogique).
   Composants, ports, routes, endpoints, clients Feign et données de démarrage repris des dépôts :
   - tournois-microservices-springboot : gateway 8888, Eureka 8761, Config 9999, equipe 7771, tournoi 7772, match 7773,
     route /api/matchs/** (StripPrefix=1), MatchController GET /matchs/{id}/detail, EquipeFeignClient, TournoiFeignClient, DataInit ;
   - ecommerce-microservices-springboot : api-gateway 8080, Eureka 8761, config-server 8888, services métier en port 0 (aléatoire),
     route /orders-service/** (StripPrefix=1), OrderController POST /api/orders, ProductClient, CustomerClient, OrderService.
   Les temps de réponse sont simulés et affichés comme tels. Aucune requête réseau n'est envoyée. */
(function () {
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const iso = d => d.toISOString().slice(0, 10), isoT = d => iso(d) + 'T' + d.toTimeString().slice(0, 8);
  const T = (fr, en, ar) => ({ fr, en, ar });

  const ARCH = {
    tournois: {
      repo: 'tournois-microservices-springboot',
      nodes: {
        client: { n: 'Client', sub: T('navigateur, Postman', 'browser, Postman', 'متصفح، Postman'), x: 82, y: 200, c: '#F8FAFC' },
        gateway: { n: 'Gateway', sub: ':8888', x: 230, y: 200, c: '#FFC46B' },
        eureka: { n: 'Eureka', sub: ':8761', x: 400, y: 60, c: '#FF9EC7' },
        config: { n: 'Config Server', sub: ':9999', x: 600, y: 60, c: '#A78BFA' },
        match: { n: 'match-service', sub: ':7773', x: 420, y: 200, c: '#4F8CFF' },
        equipe: { n: 'equipe-service', sub: ':7771', x: 650, y: 160, c: '#67E8F9' },
        tournoi: { n: 'tournoi-service', sub: ':7772', x: 650, y: 290, c: '#8FE3B0' },
        dbm: { n: 'H2', sub: 'matches', x: 420, y: 340, c: '#c3cae8', db: 1 },
        dbe: { n: 'H2', sub: 'equipes', x: 800, y: 160, c: '#c3cae8', db: 1 },
        dbt: { n: 'H2', sub: 'tournois', x: 800, y: 290, c: '#c3cae8', db: 1 }
      }
    },
    ecommerce: {
      repo: 'ecommerce-microservices-springboot',
      nodes: {
        client: { n: 'Client', sub: T('navigateur, Postman', 'browser, Postman', 'متصفح، Postman'), x: 82, y: 200, c: '#F8FAFC' },
        gateway: { n: 'api-gateway', sub: ':8080', x: 230, y: 200, c: '#FFC46B' },
        eureka: { n: 'Eureka', sub: ':8761', x: 400, y: 60, c: '#FF9EC7' },
        config: { n: 'config-server', sub: ':8888', x: 600, y: 60, c: '#A78BFA' },
        orders: { n: 'orders-service', sub: T('port aléatoire', 'random port', 'منفذ عشوائي'), x: 420, y: 200, c: '#4F8CFF' },
        products: { n: 'products-service', sub: T('port aléatoire', 'random port', 'منفذ عشوائي'), x: 650, y: 160, c: '#67E8F9' },
        customers: { n: 'customers-service', sub: T('port aléatoire', 'random port', 'منفذ عشوائي'), x: 650, y: 290, c: '#8FE3B0' },
        dbo: { n: 'H2', sub: 'ordersservice', x: 420, y: 340, c: '#c3cae8', db: 1 },
        dbp: { n: 'H2', sub: 'productsservice', x: 800, y: 160, c: '#c3cae8', db: 1 },
        dbc: { n: 'H2', sub: 'customersservice', x: 800, y: 290, c: '#c3cae8', db: 1 }
      }
    }
  };

  function scenarios() {
    const m1 = { idMatch: 1, idTournois: 1, idEquipe1: 1, idEquipe2: 2, dateMatch: isoT(day(15)), scoreEquipe1: 0, scoreEquipe2: 0 };
    const e1 = { idEquipe: 1, nom: 'Lions Rabat', coach: 'Coach A', ville: 'Rabat' }, e2 = { idEquipe: 2, nom: 'Atlas Casa', coach: 'Coach B', ville: 'Casablanca' };
    const t1 = { idTournois: 1, nom: 'Coupe du Printemps', dateDebut: iso(day(10)), sport: 'Football' };
    const detail = [
      { from: 'client', to: 'gateway', kind: 'http', method: 'GET', url: 'http://localhost:8888/api/matchs/1/detail', ms: 2, d: T('Le client appelle la passerelle, seul point d\'entrée.', 'The client calls the gateway, the single entry point.', 'يستدعي العميل البوابة، نقطة الدخول الوحيدة.') },
      { from: 'gateway', to: 'eureka', kind: 'lookup', url: 'lb://match-service', ms: 3, res: { service: 'MATCH-SERVICE', instances: ['match-service:7773'] }, d: T('La route /api/matchs/** pointe vers lb://match-service : la Gateway demande à Eureka où se trouve le service.', 'The /api/matchs/** route points to lb://match-service: the gateway asks Eureka where the service is.', 'يشير المسار ‎/api/matchs/**‎ إلى lb://match-service: تسأل البوابة Eureka عن مكان الخدمة.') },
      { from: 'gateway', to: 'match', kind: 'http', method: 'GET', url: '/matchs/1/detail', ms: 4, d: T('StripPrefix=1 retire « /api » puis la requête est transmise à match-service.', 'StripPrefix=1 drops "/api", then the request is forwarded to match-service.', 'يحذف StripPrefix=1 الجزء ‎/api‎ ثم يُمرَّر الطلب إلى match-service.') },
      { from: 'match', to: 'dbm', kind: 'sql', sql: 'select * from matches m where m.id_match=1', ms: 3, res: m1, d: T('MatchRepository.findById(1) lit le match dans sa propre base H2.', 'MatchRepository.findById(1) reads the match from its own H2 database.', 'يقرأ MatchRepository.findById(1) المباراة من قاعدة H2 الخاصة بها.') },
      { from: 'match', to: 'eureka', kind: 'lookup', url: 'equipe-service, tournoi-service', ms: 2, res: { 'EQUIPE-SERVICE': ['equipe-service:7771'], 'TOURNOI-SERVICE': ['tournoi-service:7772'] }, d: T('Les clients OpenFeign résolvent les noms des services via Eureka.', 'The OpenFeign clients resolve service names through Eureka.', 'يحلّ عملاء OpenFeign أسماء الخدمات عبر Eureka.') },
      { from: 'match', to: 'equipe', kind: 'feign', method: 'GET', url: '/equipes/1', ms: 9, res: e1, code: 200, d: T('EquipeFeignClient.getEquipeById(1)', 'EquipeFeignClient.getEquipeById(1)', 'EquipeFeignClient.getEquipeById(1)') },
      { from: 'equipe', to: 'dbe', kind: 'sql', sql: 'select * from equipe e where e.id_equipe=1', ms: 2, d: T('equipe-service lit l\'équipe dans sa base.', 'equipe-service reads the team from its database.', 'تقرأ equipe-service الفريق من قاعدتها.') },
      { from: 'match', to: 'equipe', kind: 'feign', method: 'GET', url: '/equipes/2', ms: 8, res: e2, code: 200, d: T('EquipeFeignClient.getEquipeById(2)', 'EquipeFeignClient.getEquipeById(2)', 'EquipeFeignClient.getEquipeById(2)') },
      { from: 'match', to: 'tournoi', kind: 'feign', method: 'GET', url: '/tournois/1', ms: 9, res: t1, code: 200, d: T('TournoiFeignClient.getTournoiById(1)', 'TournoiFeignClient.getTournoiById(1)', 'TournoiFeignClient.getTournoiById(1)') },
      { from: 'tournoi', to: 'dbt', kind: 'sql', sql: 'select * from tournoi t where t.id_tournois=1', ms: 2, d: T('tournoi-service lit le tournoi dans sa base.', 'tournoi-service reads the tournament from its database.', 'تقرأ tournoi-service البطولة من قاعدتها.') },
      { from: 'match', to: 'gateway', kind: 'resp', code: 200, ms: 2, res: { match: m1, equipe1: e1, equipe2: e2, tournoi: t1 }, d: T('match-service assemble la réponse (LinkedHashMap) et la renvoie.', 'match-service assembles the response (LinkedHashMap) and returns it.', 'تجمّع match-service الرد (LinkedHashMap) وتعيده.') },
      { from: 'gateway', to: 'client', kind: 'resp', code: 200, ms: 1, res: { match: m1, equipe1: e1, equipe2: e2, tournoi: t1 }, d: T('La passerelle renvoie la réponse au client.', 'The gateway returns the response to the client.', 'تعيد البوابة الرد إلى العميل.') }
    ];
    const warn = 'Impossible de récupérer certains détails via Feign: [503] during [GET] to [http://tournoi-service/tournois/1]';
    const fail = detail.slice(0, 8).concat([
      { from: 'match', to: 'tournoi', kind: 'feign', method: 'GET', url: '/tournois/1', ms: 30, code: 503, fail: true, res: { error: 'Load balancer does not contain an instance for the service tournoi-service' }, d: T('Scénario simulé : tournoi-service est arrêté, l\'appel Feign échoue.', 'Simulated scenario: tournoi-service is down, the Feign call fails.', 'سيناريو محاكى: tournoi-service متوقفة، فيفشل استدعاء Feign.') },
      { from: 'match', to: 'gateway', kind: 'resp', code: 200, ms: 2, res: { match: m1, warning: warn }, d: T('Le bloc try/catch du contrôleur renvoie quand même le match, avec un avertissement : c\'est le comportement codé dans MatchController.', 'The controller\'s try/catch still returns the match, with a warning: this is the behaviour coded in MatchController.', 'يعيد try/catch في وحدة التحكم المباراة مع تحذير: هذا هو السلوك المبرمج في MatchController.') },
      { from: 'gateway', to: 'client', kind: 'resp', code: 200, ms: 1, res: { match: m1, warning: warn }, d: T('Le client reçoit une réponse partielle au lieu d\'une erreur 500.', 'The client gets a partial response instead of a 500 error.', 'يتلقى العميل ردًا جزئيًا بدل خطأ 500.') }
    ]);
    const body = { productId: 1, customerId: 1, quantity: 2 };
    const prod = { id: 1, name: 'Laptop', price: 1200 }, cust = { id: 1, name: 'Alice', email: 'alice@example.com' };
    const order = { id: 1, productId: 1, customerId: 1, quantity: 2, total: 2400 };
    const ecom = [
      { from: 'client', to: 'gateway', kind: 'http', method: 'POST', url: 'http://localhost:8080/orders-service/api/orders', req: body, ms: 2, d: T('Le client envoie une commande à la passerelle.', 'The client sends an order to the gateway.', 'يرسل العميل طلبًا إلى البوابة.') },
      { from: 'gateway', to: 'eureka', kind: 'lookup', url: 'lb://orders-service', ms: 3, res: { service: 'ORDERS-SERVICE', instances: ['orders-service:<port aléatoire>'] }, d: T('Les services métier démarrent sur un port aléatoire (server.port: 0) : seul Eureka sait où ils sont.', 'Business services start on a random port (server.port: 0): only Eureka knows where they are.', 'تبدأ خدمات الأعمال على منفذ عشوائي (server.port: 0): وحده Eureka يعرف مكانها.') },
      { from: 'gateway', to: 'orders', kind: 'http', method: 'POST', url: '/api/orders', req: body, ms: 4, d: T('StripPrefix=1 retire « /orders-service » ; OrderController reçoit CreateOrderReq.', 'StripPrefix=1 drops "/orders-service"; OrderController receives CreateOrderReq.', 'يحذف StripPrefix=1 الجزء ‎/orders-service‎؛ وتستقبل OrderController الطلب CreateOrderReq.') },
      { from: 'orders', to: 'products', kind: 'feign', method: 'GET', url: '/api/products/1', ms: 9, res: prod, code: 200, d: T('ProductClient.getProduct(1) : il faut le prix.', 'ProductClient.getProduct(1): the price is needed.', 'ProductClient.getProduct(1): نحتاج السعر.') },
      { from: 'products', to: 'dbp', kind: 'sql', sql: 'select * from product p where p.id=1', ms: 2, d: T('products-service lit le produit dans sa base.', 'products-service reads the product from its database.', 'تقرأ products-service المنتج من قاعدتها.') },
      { from: 'orders', to: 'customers', kind: 'feign', method: 'GET', url: '/api/customers/1', ms: 8, res: cust, code: 200, d: T('CustomerClient.getCustomer(1) : le client doit exister.', 'CustomerClient.getCustomer(1): the customer must exist.', 'CustomerClient.getCustomer(1): يجب أن يوجد الزبون.') },
      { from: 'customers', to: 'dbc', kind: 'sql', sql: 'select * from customer c where c.id=1', ms: 2, d: T('customers-service lit le client dans sa base.', 'customers-service reads the customer from its database.', 'تقرأ customers-service الزبون من قاعدتها.') },
      { from: 'orders', to: 'dbo', kind: 'sql', sql: 'insert into orders (customer_id, product_id, quantity, total) values (1, 1, 2, 2400)', ms: 3, d: T('OrderService calcule total = 1200 × 2 = 2400 puis enregistre la commande.', 'OrderService computes total = 1200 × 2 = 2400 and saves the order.', 'تحسب OrderService المجموع = 1200 × 2 = 2400 ثم تحفظ الطلب.') },
      { from: 'orders', to: 'gateway', kind: 'resp', code: 200, ms: 2, res: order, d: T('La commande enregistrée est renvoyée.', 'The saved order is returned.', 'يُعاد الطلب المحفوظ.') },
      { from: 'gateway', to: 'client', kind: 'resp', code: 200, ms: 1, res: order, d: T('Le client reçoit la commande créée.', 'The client receives the created order.', 'يتلقى العميل الطلب المُنشأ.') }
    ];
    const boot = arch => {
      const svc = arch === 'tournois' ? ['equipe', 'tournoi', 'match'] : ['products', 'customers', 'orders'];
      const cfg = arch === 'tournois' ? 'http://config-service:9999' : 'http://config-server:8888';
      const out = [];
      svc.concat('gateway').forEach(s => {
        const name = ARCH[arch].nodes[s].n;
        out.push({ from: s, to: 'config', kind: 'config', method: 'GET', url: `${cfg}/${name}/default`, ms: 40, res: { name, propertySources: [`config-repo/${name}.yml`] }, d: T(`${name} lit sa configuration au démarrage.`, `${name} loads its configuration at start-up.`, `تقرأ ${name} إعداداتها عند الإقلاع.`) });
        out.push({ from: s, to: 'eureka', kind: 'register', method: 'POST', url: `/eureka/apps/${name.toUpperCase()}`, ms: 30, code: 204, d: T(`${name} s'enregistre auprès d'Eureka.`, `${name} registers with Eureka.`, `تسجّل ${name} نفسها لدى Eureka.`) });
      });
      return out;
    };
    return {
      'tournois': { arch: 'tournois', title: T('GET détail d\'un match (Feign)', 'GET match detail (Feign)', 'GET تفاصيل مباراة (Feign)'), steps: detail },
      'tournois-fail': { arch: 'tournois', title: T('Panne d\'un service (repli)', 'A service goes down (fallback)', 'تعطل خدمة (حل احتياطي)'), steps: fail },
      'tournois-boot': { arch: 'tournois', title: T('Démarrage : Config + Eureka', 'Start-up: Config + Eureka', 'الإقلاع: Config وEureka'), steps: boot('tournois') },
      'ecommerce': { arch: 'ecommerce', title: T('POST créer une commande', 'POST create an order', 'POST إنشاء طلب'), steps: ecom },
      'ecommerce-boot': { arch: 'ecommerce', title: T('Démarrage : Config + Eureka', 'Start-up: Config + Eureka', 'الإقلاع: Config وEureka'), steps: boot('ecommerce') }
    };
  }

  /* Lecteur : avance d'une étape à la fois, avec pause, reprise, ralenti et remise à zéro. */
  function player(onStep, onDone) {
    let steps = [], i = 0, timer = 0, paused = false, speed = 1, running = false, elapsed = 0;
    const BASE = 1100;
    const next = () => {
      timer = 0; if (paused || !running) return;
      if (i >= steps.length) { running = false; onDone && onDone(elapsed); return; }
      const s = steps[i++]; elapsed += s.ms || 0; onStep(s, i, steps.length, elapsed);
      timer = setTimeout(next, BASE / speed);
    };
    return {
      load(list) { clearTimeout(timer); steps = list; i = 0; elapsed = 0; running = false; paused = false; },
      play() { clearTimeout(timer); i = 0; elapsed = 0; running = true; paused = false; next(); },
      pause() { paused = true; clearTimeout(timer); timer = 0; },
      resume() { if (!running) return; paused = false; if (!timer) next(); },
      step() { if (!running) { running = true; i = 0; elapsed = 0; } paused = true; clearTimeout(timer); timer = 0;
        if (i >= steps.length) { running = false; onDone && onDone(elapsed); return; } const s = steps[i++]; elapsed += s.ms || 0; onStep(s, i, steps.length, elapsed); },
      setSpeed(v) { speed = v; },
      reset() { clearTimeout(timer); timer = 0; i = 0; elapsed = 0; running = false; paused = false; },
      get state() { return { i, total: steps.length, paused, running, speed }; }
    };
  }

  window.MicroEngine = { ARCH, scenarios, player };
})();
