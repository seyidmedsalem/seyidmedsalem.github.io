/* Contenus de la version 2.0 : textes d'interface (fr, en) et études de cas.
   Toutes les informations sur les projets viennent des dépôts publics (code, README, docker-compose)
   ou du CV. Rien n'est inventé : quand une information manque, la rubrique n'est pas affichée. */
(function () {
  const I = window.I18N, K = window.CONTENT;
  const add = (fr, en) => { Object.assign(I.fr, fr); Object.assign(I.en, en);  };

  add({
    'nav.home': 'Accueil', 'nav.lab': 'Architecture Lab', 'nav.play': 'Code Playground', 'nav.voyage': 'Voyage et expériences', 'nav.more': 'Plus',
    'ctl.mode': 'Mode d\'affichage', 'ctl.explore': 'Exploration', 'ctl.copyMail': 'Copier l\'e-mail', 'ctl.copied': 'E-mail copié', 'ctl.print': 'Version imprimable',
    'pf.label': 'Filtrer les projets', 'pf.all': 'Tous', 'pf.java': 'Java & Spring Boot', 'pf.iot': 'IoT', 'pf.web': 'Web', 'pf.micro': 'Microservices', 'pf.mobile': 'Applications mobiles', 'pf.desktop': 'Applications desktop', 'pf.pro': 'Expériences professionnelles', 'pf.all2': 'Voir tous les projets', 'pf.count': 'Projets affichés : {n}',
    'm.problem': 'Problème', 'm.goals': 'Objectifs', 'm.sol': 'Solution retenue', 'm.mine': 'Ma contribution', 'm.results': 'Résultats vérifiables', 'm.learn': 'Compétences acquises', 'm.next': 'Pistes d\'amélioration',
    'm.codeBtn': 'Voir le code', 'm.try': 'Tester la démonstration', 'm.explore': 'Explorer l\'architecture', 'm.prev': 'Projet précédent', 'm.nextP': 'Projet suivant', 'm.back': 'Retour à la galaxie',
    'm.priv2': 'Projet personnel : le code reste privé.',
    'm.private': 'Projet réalisé en entreprise : le code est privé, aucun lien GitHub n\'est proposé et aucune donnée confidentielle n\'est montrée.',
    'm.verify': 'Vérifiable dans le dépôt public', 'm.tryNote': 'La démonstration est une simulation pédagogique qui tourne dans votre navigateur.',
    'lab.title': 'Architecture Lab', 'lab.lead': 'Le centre de contrôle de mes architectures : suivez une donnée du capteur jusqu\'à l\'écran, ou une requête HTTP de la passerelle jusqu\'à la base.',
    'lab.real': 'Réel : composants, ports, topics et endpoints repris du code de mes dépôts', 'lab.sim': 'Simulé : valeurs, délais et réponses calculés dans votre navigateur',
    'lab.tabIot': 'IoT · Arrosage intelligent', 'lab.tabMs': 'Microservices Spring Boot', 'lab.loading': 'Chargement…',
    'pg.title': 'Code Playground', 'pg.lead': 'Des démonstrations interactives et contrôlées : rien n\'est exécuté à partir de code saisi, et aucune simulation JavaScript ne prétend être du Java ou du Spring Boot réel.',
    'voy.title': 'Mon voyage, de Nouakchott à Rabat', 'voy.lead': 'De ma licence en Mauritanie à mon Master au Maroc : chaque étape s\'allume sur la Terre.',
    'voy.canvas': 'Terre en 3D avec le trajet de Nouakchott à Rabat', 'voy.hint': 'Glissez pour tourner la Terre, molette ou pincement pour zoomer.',
    'voy.credit': 'Continents : Natural Earth (domaine public), texture générée pour ce site.', 'voy.prev': '← Étape précédente', 'voy.next': 'Étape suivante →', 'voy.replay': 'Rejouer mon voyage',
    'voy.noGL': 'La 3D n\'est pas disponible sur cet appareil : voici les étapes sur une carte simplifiée.', 'voy.step': 'Étape {n} sur {m}',
    'techov.title': 'Aperçu technique', 'techov.back': 'Back-end', 'techov.front': 'Front-end', 'techov.iot': 'IoT', 'techov.ops': 'DevOps', 'techov.mobile': 'Mobile',
    'rh.title': 'Développeur Full-Stack', 'rh.pitch': 'Étudiant en Master 2 à Rabat, je conçois des applications connectées, des architectures microservices et des solutions logicielles de bout en bout.', 'rh.avail': 'En recherche de stage PFE 2027',
    'rh.cv': 'Télécharger mon CV', 'rh.projects': 'Découvrir mes projets', 'rh.contact': 'Me contacter'
  }, {
    'nav.home': 'Home', 'nav.lab': 'Architecture Lab', 'nav.play': 'Code Playground', 'nav.voyage': 'Journey & experience', 'nav.more': 'More',
    'ctl.mode': 'Display mode', 'ctl.explore': 'Explore', 'ctl.copyMail': 'Copy e-mail', 'ctl.copied': 'E-mail copied', 'ctl.print': 'Printable version',
    'pf.label': 'Filter projects', 'pf.all': 'All', 'pf.java': 'Java & Spring Boot', 'pf.iot': 'IoT', 'pf.web': 'Web', 'pf.micro': 'Microservices', 'pf.mobile': 'Mobile apps', 'pf.desktop': 'Desktop apps', 'pf.pro': 'Professional experience', 'pf.all2': 'See all projects', 'pf.count': 'Projects shown: {n}',
    'm.problem': 'Problem', 'm.goals': 'Goals', 'm.sol': 'Chosen solution', 'm.mine': 'My contribution', 'm.results': 'Verifiable results', 'm.learn': 'Skills gained', 'm.next': 'Possible improvements',
    'm.codeBtn': 'View the code', 'm.try': 'Try the demo', 'm.explore': 'Explore the architecture', 'm.prev': 'Previous project', 'm.nextP': 'Next project', 'm.back': 'Back to the galaxy',
    'm.priv2': 'Personal project: the code is kept private.',
    'm.private': 'Built in a company: the code is private, so there is no GitHub link and no confidential data is shown.',
    'm.verify': 'Verifiable in the public repository', 'm.tryNote': 'The demo is an educational simulation running in your browser.',
    'lab.title': 'Architecture Lab', 'lab.lead': 'Mission control for my architectures: follow one reading from the sensor to the screen, or one HTTP request from the gateway to the database.',
    'lab.real': 'Real: components, ports, topics and endpoints taken from my repositories', 'lab.sim': 'Simulated: values, delays and responses computed in your browser',
    'lab.tabIot': 'IoT · Smart irrigation', 'lab.tabMs': 'Spring Boot microservices', 'lab.loading': 'Loading…',
    'pg.title': 'Code Playground', 'pg.lead': 'Interactive, controlled demos: nothing is run from typed-in code, and no JavaScript simulation pretends to be real Java or Spring Boot.',
    'voy.title': 'My journey, from Nouakchott to Rabat', 'voy.lead': 'From my bachelor\'s in Mauritania to my Master\'s in Morocco: each step lights up on the globe.',
    'voy.canvas': '3D Earth showing the route from Nouakchott to Rabat', 'voy.hint': 'Drag to turn the Earth, scroll or pinch to zoom.',
    'voy.credit': 'Continents: Natural Earth (public domain), texture generated for this site.', 'voy.prev': '← Previous step', 'voy.next': 'Next step →', 'voy.replay': 'Replay my journey',
    'voy.noGL': '3D is not available on this device: here are the steps on a simplified map.', 'voy.step': 'Step {n} of {m}',
    'techov.title': 'Tech overview', 'techov.back': 'Back end', 'techov.front': 'Front end', 'techov.iot': 'IoT', 'techov.ops': 'DevOps', 'techov.mobile': 'Mobile',
    'rh.title': 'Full-Stack Developer', 'rh.pitch': 'Master\'s student (2nd year) in Rabat, I build connected applications, microservice architectures and end-to-end software.', 'rh.avail': 'Looking for a final-year internship (PFE) in 2027',
    'rh.cv': 'Download my CV', 'rh.projects': 'See my projects', 'rh.contact': 'Contact me'
  });

  /* Étapes du voyage : coordonnées réelles des villes. */
  K.voyage = [
    { city: 'nkc', y: '2022 – 2025', c: 'var(--cyan)', t: { fr: 'Licence à l\'ISCAE', en: 'Bachelor\'s at ISCAE' }, p: { fr: 'Licence Informatique et Gestion à l\'Institut Supérieur de Comptabilité et d\'Administration des Entreprises, à Nouakchott.', en: 'Bachelor\'s in Computer Science and Management at the Higher Institute of Accounting and Business Administration, Nouakchott.' } },
    { city: 'nkc', y: '2023', c: 'var(--blue)', t: { fr: 'Stage chez NIC.mr', en: 'Internship at NIC.mr' }, p: { fr: 'Registre des noms de domaine de la Mauritanie : infrastructure, fiabilité et sécurité des services en ligne.', en: 'Mauritania\'s domain name registry: infrastructure, reliability and security of online services.' }, proj: 'nicmr' },
    { city: 'nkc', y: '2024', c: 'var(--gold)', t: { fr: 'Stage chez Syskat', en: 'Internship at Syskat' }, p: { fr: 'Mai à août 2024 : développement d\'une application de gestion de pharmacie au sein de l\'équipe technique.', en: 'May to August 2024: building a pharmacy management application within the technical team.' }, proj: 'pharmacie' },
    { city: 'rba', y: '2025', c: 'var(--violet)', t: { fr: 'Master à l\'UM5 de Rabat', en: 'Master\'s at UM5 Rabat' }, p: { fr: 'Ingénierie du Développement Logiciel et Décisionnel : microservices, Big Data, machine learning, cloud, BI.', en: 'Software and Decision-Support Engineering: microservices, Big Data, machine learning, cloud, BI.' } },
    { city: 'rba', y: '2026', c: 'var(--pink)', t: { fr: 'Microservices, Java et IoT', en: 'Microservices, Java and IoT' }, p: { fr: 'Deux plateformes Spring Boot (tournois, e-commerce), un arrosage intelligent ESP32 de bout en bout et un ascenseur multithread.', en: 'Two Spring Boot platforms (tournaments, e-commerce), an end-to-end ESP32 smart irrigation system and a multithreaded elevator.' }, proj: 'irrigation' },
    { city: 'nkc', y: '2026', c: 'var(--mint)', t: { fr: 'Stage chez NIC.mr', en: 'Internship at NIC.mr' }, p: { fr: 'Juillet à septembre 2026 : stage en réseaux et services Internet (serveurs web et messagerie, DNS, DHCP, NTP).', en: 'July to September 2026: internship in networks and Internet services (web and mail servers, DNS, DHCP, NTP).' } },
    { city: 'rba', y: '2027', c: 'var(--coral)', next: true, t: { fr: 'Stage PFE et diplôme', en: 'Final internship and degree' }, p: { fr: 'Je cherche un stage de fin d\'études pour terminer mon Master. Votre équipe ?', en: 'I\'m looking for a final-year internship to complete my Master\'s. Your team?' } }
  ];
  K.cities = {
    nkc: { lat: 18.0735, lon: -15.9582, n: { fr: 'Nouakchott, Mauritanie', en: 'Nouakchott, Mauritania' } },
    rba: { lat: 34.0209, lon: -6.8416, n: { fr: 'Rabat, Maroc', en: 'Rabat, Morocco' } }
  };

  /* Aperçu technique (repris du CV), avec logos Simple Icons (CC0). */
  K.techov = [
    ['back', [['Java', 'openjdk'], ['Spring Boot', 'spring'], ['Node.js', 'nodedotjs'], ['Python / Django', 'django'], ['PHP / Laravel', 'laravel']]],
    ['front', [['JavaScript', 'javascript'], ['React', 'react']]],
    ['iot', [['ESP32', 'espressif'], ['MQTT', 'mqtt']]],
    ['ops', [['Docker', 'docker']]],
    ['mobile', [['Swift', 'swift']]]
  ];
  K.logo = { 'ESP32-S3 (C++)': 'espressif', 'Python': 'python', 'Swift': 'swift', 'SwiftUI': 'swift', 'ESP32 (C++)': 'espressif', 'MQTT Mosquitto': 'mqtt', 'Node.js': 'nodedotjs', 'React': 'react', 'Docker Compose': 'docker', 'Java 17': 'openjdk', 'Java': 'openjdk', 'Spring Boot': 'spring', 'Spring Boot 3.2.6': 'spring' };

  /* Études de cas : champs ajoutés aux projets existants. */
  const X = {
    irrigation: {
      slug: 'arrosage-intelligent', cats: ['iot', 'web'], lab: 'iot',
      prob: { fr: 'Un arrosage à heures fixes gaspille l\'eau ou laisse le sol trop sec, et à distance on ne sait ni si la pompe tourne ni si le réservoir est vide.', en: 'Watering on a fixed schedule wastes water or leaves the soil too dry, and from afar you can\'t tell whether the pump is running or the tank is empty.' },
      goals: { fr: ['Mesurer l\'humidité du sol en continu', 'Arroser automatiquement sous un seuil réglable', 'Suivre et piloter à distance, en temps réel', 'Protéger le matériel : durée maximale, réservoir vide, perte de connexion'], en: ['Measure soil moisture continuously', 'Water automatically below an adjustable threshold', 'Monitor and control remotely, in real time', 'Protect the hardware: maximum duration, empty tank, lost connection'] },
      sol: { fr: 'L\'ESP32 publie une mesure toutes les 15 s sur le topic MQTT irrigation/{id}/data. Le backend Node.js l\'enregistre dans SQLite et la pousse au dashboard React via Socket.io (measurement:new). Les commandes repartent par MQTT sur irrigation/{id}/pump/cmd.', en: 'The ESP32 publishes a reading every 15 s on the MQTT topic irrigation/{id}/data. The Node.js backend stores it in SQLite and pushes it to the React dashboard over Socket.io (measurement:new). Commands go back over MQTT on irrigation/{id}/pump/cmd.' },
      mine: { fr: 'Projet personnel, seul contributeur du dépôt : architecture, firmware ESP32, backend Node.js, dashboard React, Docker Compose et documentation.', en: 'Personal project, sole contributor to the repository: architecture, ESP32 firmware, Node.js backend, React dashboard, Docker Compose and documentation.' },
      res: { fr: ['3 services lancés ensemble par Docker Compose : Mosquitto, backend, frontend', 'Firmware testable sans matériel sur le simulateur Wokwi (diagram.json fourni)', 'Sécurités codées dans le firmware : 30 s maximum par arrosage, 60 s entre deux arrosages automatiques', 'Dossier docs/ : cahier des charges, architecture, API, câblage, MCD'], en: ['3 services started together by Docker Compose: Mosquitto, backend, frontend', 'Firmware testable without hardware on the Wokwi simulator (diagram.json included)', 'Safety rules in the firmware: 30 s maximum per watering, 60 s between two automatic waterings', 'docs/ folder: requirements, architecture, API, wiring, data model'] },
      learn: { fr: ['MQTT : topics, QoS, messages retenus, Last Will', 'Temps réel avec Socket.io', 'Contraintes de l\'embarqué (ADC, relais, temporisations)', 'Orchestration multi-services avec Docker Compose'], en: ['MQTT: topics, QoS, retained messages, Last Will', 'Real time with Socket.io', 'Embedded constraints (ADC, relay, timers)', 'Multi-service orchestration with Docker Compose'] },
      next: { fr: ['Tests automatisés du backend', 'MQTT chiffré (TLS) et authentification du broker', 'Essai sur un vrai jardin avec mesure de l\'eau économisée'], en: ['Automated backend tests', 'Encrypted MQTT (TLS) and broker authentication', 'Trial in a real garden measuring the water saved'] }
    },
    tournois: {
      slug: 'tournois-sportifs', cats: ['java', 'micro'], lab: 'tournois',
      prob: { fr: 'Gérer équipes, tournois et matchs en séparant chaque domaine dans un service indépendant, qui doit retrouver les autres et leur parler sans adresse codée en dur.', en: 'Managing teams, tournaments and matches with each domain in its own service, which must find and call the others without hard-coded addresses.' },
      goals: {"fr": ["Un service par domaine, chacun avec sa base", "Organiser un tournoi de bout en bout : calendrier, scores, classement", "Un point d'entrée unique et la découverte dynamique des services", "Configuration centralisée et déploiement Docker"], "en": ["One service per domain, each with its own database", "Run a tournament end to end: fixtures, scores, standings", "A single entry point and dynamic service discovery", "Centralised configuration and Docker deployment"]},
      sol: {"fr": "Gateway (port 8888) qui route /api/equipes, /api/tournois et /api/matchs via Eureka (8761). Config Server (9999) sert les fichiers de config-repo. Le service matchs (7773) génère le calendrier, enregistre les scores et calcule le classement ; il vérifie les équipes (7771) et les tournois (7772) avec OpenFeign. Chaque service a sa base H2.", "en": "A gateway (port 8888) routes /api/equipes, /api/tournois and /api/matchs through Eureka (8761). The Config Server (9999) serves the config-repo files. The match service (7773) generates the fixtures, records scores and computes the standings; it checks teams (7771) and tournaments (7772) with OpenFeign. Each service has its own H2 database."},
      mine: { fr: 'Seul contributeur du dépôt : conception et développement des 6 services, de leur configuration et du Docker Compose.', en: 'Sole contributor to the repository: design and development of the 6 services, their configuration and the Docker Compose file.' },
      res: {"fr": ["6 services Spring Boot, avec Dockerfiles et Docker Compose", "21 tests automatiques : contrôleurs, calendrier et classement", "Intégration continue : GitHub Actions relance les tests à chaque push sur main et à chaque pull request", "Si un service ne répond pas, /detail renvoie les données disponibles avec un avertissement"], "en": ["6 Spring Boot services, with Dockerfiles and Docker Compose", "21 automated tests: controllers, fixtures and standings", "Continuous integration: GitHub Actions runs the tests on every push to main and every pull request", "If a service is down, /detail returns the available data with a warning"]},
      learn: {"fr": ["Spring Cloud Gateway, Eureka, Config Server", "Appels inter-services avec OpenFeign", "Validation des données et erreurs HTTP normalisées", "Tests automatiques et intégration continue"], "en": ["Spring Cloud Gateway, Eureka, Config Server", "Service-to-service calls with OpenFeign", "Input validation and standard HTTP errors", "Automated tests and continuous integration"]},
      next: { fr: ['Disjoncteur (Resilience4j) sur les appels Feign', 'Base persistante (PostgreSQL)', 'Authentification (Spring Security, JWT)'], en: ['Circuit breaker (Resilience4j) on Feign calls', 'Persistent database (PostgreSQL)', 'Authentication (Spring Security, JWT)'] }
    },
    ecommerce: {
      slug: 'ecommerce-microservices', cats: ['java', 'micro'], lab: 'ecommerce',
      prob: {"fr": "Une commande dépend de données qui vivent dans d'autres services : le client, le prix et le stock. Et deux achats simultanés ne doivent jamais vendre le même article deux fois.", "en": "An order depends on data that lives in other services: the customer, the price and the stock. And two simultaneous purchases must never sell the same item twice."},
      goals: {"fr": ["Séparer produits, clients et commandes", "Réserver le stock sans survente", "Suivre une commande de la création à la livraison", "Exposer tout derrière une passerelle"], "en": ["Separate products, customers and orders", "Reserve stock without overselling", "Follow an order from creation to delivery", "Expose everything behind a gateway"]},
      sol: {"fr": "La Gateway (8080) route /orders-service/** vers orders-service via Eureka (8761). Sur POST /api/orders, orders-service vérifie le client, réserve le stock dans products-service avec OpenFeign, puis enregistre la commande avec les prix du moment. Si l'enregistrement échoue, le stock est rendu. Config Server sur le port 8888.", "en": "The gateway (8080) routes /orders-service/** to orders-service through Eureka (8761). On POST /api/orders, orders-service checks the customer, reserves the stock in products-service with OpenFeign, then saves the order with the current prices. If saving fails, the stock is returned. Config Server on port 8888."},
      mine: { fr: 'Seul contributeur du dépôt : les 6 services, la configuration centralisée et le Docker Compose.', en: 'Sole contributor to the repository: the 6 services, the centralised configuration and the Docker Compose file.' },
      res: {"fr": ["6 services orchestrés par Docker Compose, avec contrôle de disponibilité", "18 tests automatiques sur les produits, les clients et les commandes", "Intégration continue avec GitHub Actions", "Routes internes de gestion du stock bloquées par la passerelle"], "en": ["6 services orchestrated by Docker Compose, with health checks", "18 automated tests on products, customers and orders", "Continuous integration with GitHub Actions", "Internal stock routes blocked by the gateway"]},
      learn: {"fr": ["Clients déclaratifs OpenFeign", "Mise à jour atomique et verrouillage optimiste avec JPA", "Compenser une opération quand l'étape suivante échoue", "Tests d'API et intégration continue"], "en": ["Declarative OpenFeign clients", "Atomic updates and optimistic locking with JPA", "Undoing an operation when the next step fails", "API tests and continuous integration"]},
      next: {"fr": ["Authentification (Spring Security, JWT)", "Base persistante (PostgreSQL)", "Rendre automatiquement le stock si la réponse d'une réservation est perdue"], "en": ["Authentication (Spring Security, JWT)", "Persistent database (PostgreSQL)", "Automatically return the stock if a reservation response is lost"]}
    },
    ascenseur: {
      slug: 'ascenseur-intelligent', cats: ['java', 'desktop'], pg: 'elevator',
      prob: {"fr": "Des personnes appellent en parallèle depuis tous les étages : il faut choisir la bonne cabine, partager l'état sans conflit et ne jamais dépasser la capacité.", "en": "People call in parallel from every floor: the right car must be chosen, the state shared without conflicts and the capacity never exceeded."},
      goals: {"fr": ["Un thread par cabine", "Réduire l'attente des passagers", "Ne perdre aucun appel et n'oublier personne", "Comparer les stratégies sur le même trafic"], "en": ["One thread per car", "Reduce passengers' waiting time", "Lose no call and forget nobody", "Compare strategies on the same traffic"]},
      sol: {"fr": "Chaque cabine suit l'algorithme LOOK : elle continue dans le même sens tant qu'il reste une demande, puis fait demi-tour. À chaque appel, la stratégie prédictive simule la suite du trajet de chaque cabine et choisit celle qui fait perdre le moins de temps à tous. L'interface Swing lit une photo immuable de l'immeuble.", "en": "Each car follows the LOOK algorithm: it keeps going the same way while there is demand, then turns around. On each call, the predictive strategy simulates every car's coming trip and picks the one that costs everybody the least time. The Swing interface reads an immutable snapshot of the building."},
      mine: {"fr": "Projet personnel, seul contributeur du dépôt : le modèle, la simulation et l'interface Swing.", "en": "Personal project, sole contributor to the repository: the model, the simulation and the Swing interface."},
      res: {"fr": ["Attente moyenne en trafic mixte : 3,2 s avec la stratégie prédictive, contre 5,9 s à tour de rôle", "Meilleure aussi le matin (3,9 s contre 6,4 s) et le soir (4,4 s contre 6,5 s)", "Mesuré en temps simulé sur 5 000 passagers, 8 étages et 3 cabines", "11 tests automatiques, relancés par GitHub Actions"], "en": ["Average wait in mixed traffic: 3.2 s with the predictive strategy, against 5.9 s with round robin", "Also faster in the morning (3.9 s against 6.4 s) and evening (4.4 s against 6.5 s)", "Measured in simulated time over 5,000 passengers, 8 floors and 3 cars", "11 automated tests, run by GitHub Actions"]},
      learn: {"fr": ["ReentrantLock, Condition et arrêt propre des threads", "Séparer le modèle, la simulation et l'interface", "Mesurer un algorithme avant de conclure", "Dessiner une interface Swing animée"], "en": ["ReentrantLock, Condition and clean thread shutdown", "Separating the model, the simulation and the interface", "Measuring an algorithm before drawing conclusions", "Drawing an animated Swing interface"]},
      next: {"fr": ["Réattribuer un passager si une meilleure cabine se libère", "Prévoir le trafic selon l'heure", "Enregistrer et rejouer une simulation"], "en": ["Reassign a passenger if a better car becomes free", "Predict traffic by time of day", "Record and replay a simulation"]}
    },
    dari: { slug: 'dari', cats: ['mobile', 'web'] },
    pharmacie: {
      slug: 'gestion-pharmacie-syskat', cats: ['java', 'web', 'pro'],
      mine: { fr: 'Stagiaire en développement : participation au développement de l\'application au sein de l\'équipe technique, en respectant les délais et les bonnes pratiques.', en: 'Development intern: helped build the application within the technical team, meeting deadlines and following good practices.' },
      learn: { fr: ['Langages et frameworks web en contexte professionnel', 'Travail en équipe sur un besoin réel'], en: ['Web languages and frameworks in a professional setting', 'Teamwork on a real business need'] }
    },
    nicmr: {
      slug: 'nic-mr', cats: ['pro'],
      mine: { fr: 'Stagiaire : contribution aux tâches techniques et applicatives liées aux services du registre.', en: 'Intern: contributed to technical and application tasks for the registry\'s services.' },
      learn: { fr: ['Gestion des noms de domaine et de l\'infrastructure associée', 'Enjeux de fiabilité, de sécurité et de disponibilité'], en: ['Domain name management and related infrastructure', 'Reliability, security and availability concerns'] }
    }
  };
  K.projects.forEach(p => Object.assign(p, X[p.id] || {}));
  K.featured = ['irrigation', 'odeurs', 'tournois'];
})();
(function(){const I=window.I18N;I.fr['meta.title']='Seyid Ahmedsalem Cheikh — Développeur Full-Stack';I.en['meta.title']='Seyid Ahmedsalem Cheikh — Full-Stack Developer';})();
