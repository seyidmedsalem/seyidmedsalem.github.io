/* Le Mac et l'iPhone de la scène Full-Stack : on y ouvre les projets de Seyid et on s'en sert.
   Tous les écrans sont des captures des vraies applications, avec des données d'exemple : la version Mac sur le Mac, la version iPhone sur l'iPhone.
   Chaque requête affichée est rejouée dans le navigateur. Une seule part vraiment : la météo de Rabat (Open-Meteo, sans clé ni donnée du visiteur), quand on ouvre le Mac. js/desert.js pose les deux appareils dans le décor. */
(() => {
  const boite = document.querySelector('.postes'), A = window.APP; if (!boite || !A) return;
  const root = document.documentElement, fr = () => root.lang !== 'en', L = p => typeof p === 'string' ? p : p[fr() ? 0 : 1], GH = 'https://github.com/seyidmedsalem/';
  const el = (t, c, ...e) => { const x = document.createElement(t); if (c) x.className = c; x.append(...e.filter(v => v !== null && v !== undefined)); return x; };
  const bt = (c, txt, f, nom) => { const b = el('button', c); b.type = 'button'; if (typeof txt === 'string') b.textContent = txt; else if (txt) b.append(txt); b.onclick = f; if (nom) b.setAttribute('aria-label', nom); return b; };
  const svg = (d, v = 24) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 0 ${v} ${v}`); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };
  const peu = matchMedia('(prefers-reduced-motion:reduce)'), mvt = () => !(window.DESERT ? DESERT.immobile : peu.matches);

  /* ---------- le serveur et la base : une requête descend, la réponse remonte ---------- */
  const log = document.querySelector('#poLog'), lis = () => { try { return Math.max(0, parseInt(localStorage.getItem('requetes'), 10) || 0); } catch (e) { return 0; } }, garde = n => { try { n ? localStorage.setItem('requetes', n) : localStorage.removeItem('requetes'); } catch (e) {} };
  let session = 0, total = lis(), dit = total ? () => A.t('fs.re', { n: total }) : () => '';
  const parle = f => { dit = f; log.textContent = f(); };
  let ile = () => {};   /* l'îlot de l'iPhone s'ouvre pendant une requête */
  const requete = (nom, code, suite) => { ile(''); const debut = session, v = window.DESERT ? DESERT.requete(0, ici === tel) : 0; parle(() => nom); setTimeout(() => { if (debut !== session) return; total++; garde(total); ile(String(code).split(' ')[0]); parle(() => nom + ' → ' + code); suite && suite(); }, mvt() ? v * 1000 || 0 : 0); };

  /* ---------- les vraies applications : leurs écrans photographiés dans le simulateur d'iPhone et dans le navigateur, avec des données d'exemple.
     Chaque zone [x, y, largeur, hauteur, écran visé, nom] est un vrai bouton de l'application, au même endroit que dans l'image. ---------- */
  const IA = 'assets/apps/', TEL = [721, 1568], WEB = [1280, 648], PAGES = window.PAGES || {};
  const VRAIES = {
    'exam-ai': { debut: 'chapitre', web: 'web-chapitre', veille: 'resume', vues: ['web-chapitre', 'web-resume', 'web-qcm', 'web-carte'] }, 'mes-depenses': { debut: 'accueil', web: 'web-accueil', veille: 'statistiques', vues: ['web-paiements', 'web-budgets', 'web-ajout'] }, entretien: { debut: 'accueil', web: 'web-accueil', veille: 'question', sombre: true, fond: '#07070e', vues: ['web-exigeant', 'web-technique'] },
    nez: { debut: 'direct', web: 'web-direct', fond: '#040405' }, dari: { debut: 'accueil', web: 'web-accueil', fond: '#0e1429', veille: 'chercher', sombre: true },
    pharmacie: { debut: 'accueil', web: 'web-accueil', fond: '#030304', veille: 'caisse', sombre: true, barre: true }, tournoi: { debut: 'accueil', web: 'web-accueil', fond: '#070707', veille: 'tournoi', sombre: true, barre: true }
  };
  /* le nom de chaque écran, pour les menus du Mac et les lecteurs d'écran */
  const ECRANS = { accueil: ['Accueil', 'Home'], chercher: ['Chercher', 'Search'], publier: ['Publier', 'Publish'], favoris: ['Favoris', 'Favourites'], compte: ['Compte', 'Account'], annonce: ['Annonce', 'Listing'], louer: ['Louer', 'Rent'], acheter: ['Acheter', 'Buy'], tout: ['Toutes les annonces', 'All listings'], commerces: ['Commerces', 'Shops'], connexion: ['Se connecter', 'Sign in'],
    caisse: ['Caisse', 'Till'], medicaments: ['Médicaments', 'Medicines'], medicament: ['Médicament', 'Medicine'], stock: ['Stock bas', 'Low stock'], peremption: ['Péremption', 'Expiry'], archives: ['Archivés', 'Archived'], ventes: ['Ventes', 'Sales'], ticket: ['Ticket', 'Receipt'], clients: ['Clients', 'Customers'], client: ['Client', 'Customer'], commandes: ['Commandes', 'Orders'], fournisseurs: ['Fournisseurs', 'Suppliers'], equipe: ['Équipe', 'Team'], plus: ['Plus', 'More'],
    'f-medicament': ['Nouveau médicament', 'New medicine'], 'f-client': ['Nouveau client', 'New customer'], 'f-commande': ['Nouvelle commande', 'New order'], 'f-fournisseur': ['Nouveau fournisseur', 'New supplier'], 'f-compte': ['Nouveau compte', 'New account'],
    matchs: ['Matchs', 'Matches'], match: ['Match', 'Match'], avenir: ['À jouer', 'To play'], finis: ['Terminés', 'Finished'], equipes: ['Équipes', 'Teams'], tournoi: ['Coupe de Nouakchott', 'Nouakchott Cup'], tournoi2: ['Tournoi d\'Été', 'Summer tournament'], creer: ['Nouveau tournoi', 'New tournament'], inscrire: ['Nouvelle équipe', 'New team'], score: ['Saisir le score', 'Enter the score'], ajouter: ['Ajouter un match', 'Add a match'],
    direct: ['Direct', 'Live'], apprendre: ['Apprendre', 'Learn'], biblio: ['Bibliothèque', 'Library'], bibliotheque: ['Bibliothèque', 'Library'], odeur: ['Odeur', 'Smell'], carte: ['Carte', 'Map'], alertes: ['Alertes', 'Alerts'], resultats: ['Résultats', 'Results'], appareils: ['Appareils', 'Devices'],
    aujourdhui: ['Aujourd\'hui', 'Today'], cours: ['Cours', 'Courses'], chapitre: ['Le cours', 'The course'], resume: ['Résumé', 'Summary'], qcm: ['QCM', 'Quiz'], question: ['Question', 'Question'], reponse: ['Retourner la carte', 'Flip the card'], assistant: ['Assistant', 'Assistant'], examens: ['Examens', 'Exams'], 'exam-ai:carte': ['Flashcards', 'Flashcards'], 'entretien:web-accueil': ['Recruteur bienveillant', 'Friendly recruiter'], exigeant: ['Recruteur exigeant', 'Demanding recruiter'], technique: ['Recruteur technique', 'Technical recruiter'], fin: ['Terminé', 'Finished'], 'entretien:question': ['L\'entretien', 'The interview'], options: ['Options', 'Options'],
    statistiques: ['Statistiques', 'Statistics'], reglages: ['Réglages', 'Settings'], ajout: ['Ajouter une dépense', 'Add an expense'], paiements: ['Paiements réguliers', 'Regular payments'], budgets: ['Budgets par catégorie', 'Budgets by category'], 'mes-depenses:accueil': ['Dépenses', 'Expenses'] };
  const nomEcran = (id, v) => { const k = v.replace('web-', ''), n = /-(\d+)$/.exec(k), q = ECRANS[id + ':' + v] || ECRANS[id + ':' + k] || ECRANS[id + ':' + k.replace(/-\d+$/, '')] || ECRANS[k] || ECRANS[k.replace(/-\d+$/, '')] || [k, k]; return L(q) + (n && id !== 'entretien' ? ' ' + (/annonce|medicament|client/.test(k) ? +n[1] : +n[1] + 1) : ''); };
  /* L'exercice reprend les cinq notions du résumé affiché dans Exam AI.
     Seuls le cadre, la barre d'état et les onglets restent ceux de la capture. */
  const questions = [
    {
      titre: ['Courbe de l’oubli', 'Forgetting curve'],
      q: ['Sans révision, quand la perte de mémoire est-elle la plus rapide ?', 'Without review, when is forgetting fastest?'],
      choix: [['Dans les premières 24 à 48 heures', 'Après un mois', 'Après un an', 'Jamais si on a bien compris'],
              ['In the first 24 to 48 hours', 'After a month', 'After a year', 'Never if you understood it']],
      cle: 0, info: ['La courbe descend surtout juste après l’apprentissage.', 'The steepest drop comes just after learning.']
    },
    {
      titre: ['Répétition espacée', 'Spaced repetition'],
      q: ['Quel calendrier espace progressivement les révisions ?', 'Which schedule gradually increases the gaps between reviews?'],
      choix: [['Trois fois ce soir', 'Tous les jours à 18 h', 'Aux jours 1, 3 et 7', 'Une seule fois avant l’examen'],
              ['Three times tonight', 'Every day at 6 pm', 'On days 1, 3 and 7', 'Just once before the exam']],
      cle: 2, info: ['Entre les révisions, le délai passe de deux à quatre jours.', 'The gap between reviews grows from two days to four.']
    },
    {
      titre: ['Rappel actif', 'Active recall'],
      q: ['Quel geste entraîne le rappel actif ?', 'Which action practises active recall?'],
      choix: [['Relire le chapitre', 'Répondre de mémoire', 'Surligner les titres', 'Recopier le résumé'],
              ['Reread the chapter', 'Answer from memory', 'Highlight the headings', 'Copy the summary']],
      cle: 1, info: ['Chercher la réponse avant de la lire exerce la mémoire.', 'Trying to retrieve the answer before reading it trains recall.']
    },
    {
      titre: ['Entrelacement', 'Interleaving'],
      q: ['Comment s’entraîner à choisir la bonne méthode ?', 'How can you practise choosing the right method?'],
      choix: [['Répéter un seul problème', 'Lire la solution en premier', 'Classer les fiches par couleur', 'Alterner les types d’exercices'],
              ['Repeat the same problem', 'Read the solution first', 'Sort cards by colour', 'Mix different types of problems']],
      cle: 3, info: ['Changer de problème oblige à identifier la méthode adaptée.', 'Switching problems makes you select a suitable method.']
    },
    {
      titre: ['Consolidation', 'Consolidation'],
      q: ['Après les révisions, qu’est-ce qui aide à consolider les acquis ?', 'After studying, what helps consolidate new memories?'],
      choix: [['Une nuit blanche', 'Une nuit de sommeil', 'Changer de cahier', 'Multiplier les distractions'],
              ['An all-nighter', 'A night of sleep', 'Switching notebooks', 'Adding distractions']],
      cle: 1, info: ['Le sommeil aide à stabiliser les souvenirs de la journée.', 'Sleep helps stabilise the memories formed during the day.']
    }
  ];
  const quiz = (d, b, va, pre) => {
    const zone = el('div', 'apj-quiz');
    b.append(zone);
    const afficher = (focus = false) => {
      const { i, reponses } = d.quiz, item = questions[i], n = questions.length;
      const titre = el('b', 'aq-titre', item ? 'Question ' + (i + 1) + '/' + n : L(['Résultat', 'Result']));
      const ligne = el('progress'); ligne.max = n; ligne.value = reponses.length;
      ligne.setAttribute('aria-label', L(['Réponses données', 'Questions answered']));
      zone.replaceChildren(titre, ligne);
      if (!item) {
        const score = reponses.filter((r, j) => r === questions[j].cle).length;
        const bilan = el('div', 'aq-bilan', el('strong', '', score + ' / ' + n),
          el('b', '', L(['QCM terminé', 'Quiz complete'])));
        bilan.setAttribute('role', 'status');
        zone.append(bilan, bt('aq-suite', L(['Recommencer', 'Try again']), () => va(pre + 'question', true)),
          bt('aq-retour', L(['Retour au chapitre', 'Back to chapter']), () => va(pre + 'chapitre', true)));
      } else {
        const repondu = i < reponses.length, choix = L(item.choix);
        const groupe = el('div', 'aq-choix');
        groupe.setAttribute('role', 'group'); groupe.setAttribute('aria-label', L(item.q));
        choix.forEach((label, j) => {
          const lettre = String.fromCharCode(65 + j);
          const bouton = bt('', el('b', '', lettre), () => {
            if (reponses.length !== i) return;
            reponses.push(j);
            afficher(true);
          });
          bouton.append(el('span', '', label)); bouton.disabled = repondu;
          if (repondu && (j === item.cle || j === reponses[i])) {
            bouton.className = j === item.cle ? 'aq-ok' : 'aq-ko';
            bouton.append(j === item.cle ? '✓' : '×');
          }
          groupe.append(bouton);
        });
        zone.append(el('small', '', L(item.titre)), el('p', 'aq-question', L(item.q)), groupe);
        if (repondu) {
          const ok = reponses[i] === item.cle;
          const message = el('div', 'aq-correction', el('b', ok ? 'aq-ok' : 'aq-ko',
            ok ? L(['Bonne réponse', 'Correct']) : L(['La réponse était ', 'Correct answer — ']) + String.fromCharCode(65 + item.cle)), L(item.info));
          message.setAttribute('role', 'status');
          const suite = i + 1 === n ? L(['Voir mon score', 'See score']) : L(['Question suivante', 'Next question']);
          zone.append(message, bt('aq-suite', suite, () => { d.quiz.i++; afficher(true); }));
        }
      }
      if (focus && d.ui.dataset.clavier) zone.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
    };
    afficher();
  };
  const images = new Map(), charge = s => { if (!images.has(s)) { const i = new Image(); i.src = s; images.set(s, i); } return images.get(s); };
  const statutTel = () => el('span', 'po-signal', ...[['0 0 19 12', '<rect y="8" width="3.200" height="4" rx="1"/><rect x="5.200" y="5.600" width="3.200" height="6.400" rx="1"/><rect x="10.400" y="3" width="3.200" height="9" rx="1"/><rect x="15.600" width="3.200" height="12" rx="1"/>'],
    ['0 0 17 12.400', '<path d="M8.500 2.600c2.400 0 4.700.9 6.400 2.600.1.1.3.1.5 0l1.200-1.300c.1-.1.1-.3 0-.5a11.700 11.700 0 0 0-16.200 0c-.1.200-.1.400 0 .500l1.200 1.300c.2.1.4.1.5 0a9.200 9.200 0 0 1 6.400-2.600zm0 4.100c1.300 0 2.600.5 3.500 1.400.1.1.4.1.5 0l1.200-1.300c.1-.1.1-.3 0-.5a7.600 7.600 0 0 0-10.400 0c-.1.2-.1.4 0 .5l1.200 1.300c.1.1.4.1.5 0 .9-.9 2.200-1.400 3.500-1.400zm2.400 2.800c.1.1.1.3 0 .4l-2.200 2.300c-.1.1-.3.1-.4 0L6.100 9.900c-.1-.1-.1-.3 0-.4a3.700 3.700 0 0 1 4.800 0z"/>'],
    ['0 0 27 13', '<rect width="24.400" height="13" rx="4"/><path d="M25.400 4.400v4.200c.8-.3 1.400-1.200 1.400-2.100s-.6-1.800-1.400-2.100z"/>']].map(([v, d]) => { const s = svg(d); s.setAttribute('viewBox', v); return s; }));
  const barreTel = () => el('div', 'po-m apj-barre', el('time', '', heure()), statutTel());
  const ecran = (d, id, debut, barre) => {   /* une vraie application ouverte : la page entière défile, la barre du haut, le menu et les onglets restent en place */
    const V = VRAIES[id], web = debut.startsWith('web-'), G = PAGES[id], R = G[web ? 'w' : 't'], T = R.s || (web ? WEB : TEL), cle = id + (web ? ':web' : ':tel'), pre = web ? 'web-' : '';
    const im = el('img'), toile = el('div', 'apj-toile'), page = el('div', 'apj-page', toile), b = el('div', 'apj-ecran', page); b.classList.toggle('web', web); b.classList.toggle('macos', !!R.s); im.decoding = 'async'; im.draggable = false; im.width = web ? R.s ? R.s[0] * 1.6 : 1440 : 640;
    d.vues ??= {}; d.haut ??= {}; const fil = (d.fil ??= {})[cle] ??= { l: [d.vues[cle] || debut], i: 0 };
    const pose = (hote, H) => ([x, y, w, h, c]) => { const q = bt('apj-z', '', () => { if (c === d.vues[cle]) return page.scrollTo({ top: 0, behavior: mvt() ? 'smooth' : 'instant' }); requete(L(NOMS[id]) + ' · ' + nomEcran(id, c), 'OK'); va(c, true); }, nomEcran(id, c)); q.dataset.v = c; q.style.cssText = `left:${x / T[0] * 100}%;top:${y / H * 100}%;width:${w / T[0] * 100}%;height:${h / H * 100}%`; hote.append(q); };
    const va = (v, tape, retour) => {
      if (!G.p[v]) v = debut; const avant = d.vues[cle], [H, Z, parent, plus] = G.p[v], long = H > T[1] + 6, src = IA + id + '/' + v, fixe = el('div', 'apj-fixe');
      if (avant) d.haut[cle + avant] = page.scrollTop; d.vues[cle] = v; b.vue = v; if (web && actif(d)) ((d.vus ??= {})[id] ??= new Set()).add(v); if (tape) b.classList.remove('indice');
      if (tape && !retour && avant !== v) { fil.l = fil.l.slice(0, fil.i + 1).concat(v); fil.i = fil.l.length - 1; }
      im.height = Math.round(H * im.width / T[0]); im.src = src + (long ? '-l' : '') + '.webp'; im.alt = L(NOMS[id]) + ' : ' + nomEcran(id, v); toile.style.cssText = `aspect-ratio:${T[0]}/${H};background-image:url(${src}.webp)`; toile.replaceChildren(im); page.classList.toggle('longue', long);
      if (long) for (const [x, y, w, h, a = 0] of [...R.f, ...(plus || [])]) { const i = el('i'); i.bande = [charge(src + '.webp'), x / T[0], y / T[1], w / T[0], h / T[1]]; i.style.cssText = `background-image:url(${src}.webp);clip-path:inset(${y / T[1] * 100}% ${(T[0] - x - w) / T[0] * 100}% ${(T[1] - y - h) / T[1] * 100}% ${x / T[0] * 100}%${a ? ` round ${a / T[0] * 100}cqw` : ''})`; fixe.append(i); }
      const jeu = id === 'exam-ai' && v === pre + 'question'; const colle = z => jeu || barre && z[1] + z[3] <= TM || long && (plus || []).some(q => z[0] >= q[0] - 20 && z[1] >= q[1] - 20 && z[0] + z[2] <= q[0] + q[2] + 20 && z[1] + z[3] <= q[1] + q[3] + 20), dans = pose(toile, H), dessus = pose(fixe, T[1]); Z.forEach(z => (colle(z) ? dessus : dans)(z)); if (!parent) R.n.forEach(pose(fixe, T[1])); b.replaceChildren(page, ...(barre ? [barre] : []), fixe, ...(V.barre && !web ? [barreTel()] : []));
      if (jeu) { if (tape || !d.quiz) d.quiz = { i: 0, reponses: [] }; im.alt = ''; quiz(d, { append: z => fixe.before(z) }, va, pre); }
      page.tabIndex = long ? 0 : -1; if (long) { page.setAttribute('role', 'region'); page.setAttribute('aria-label', im.alt); } else page.removeAttribute('role'); page.scrollTop = retour ? d.haut[cle + v] || 0 : 0; if (retour === undefined && !tape) requestAnimationFrame(() => { page.scrollTop = d.haut[cle + v] || 0; });
      b.dispatchEvent(new CustomEvent('vue', { bubbles: true })); if (tape && d === tel) mot.textContent = d.note();
      if (tape && mvt()) toile.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); if (tape && d.ui.dataset.clavier) (fixe.querySelector('button') || toile.querySelector('button'))?.focus({ preventScroll: true });
      [...new Set([...R.n, ...Z].map(q => q[4]))].filter(c => c !== v).slice(0, 8).forEach(c => { new Image().src = IA + id + '/' + c + '.webp'; }); };
    b.addEventListener('click', e => { if (e.target.closest('button,.apj-quiz,.po-b') || b.glisse) return; b.classList.remove('indice'); void b.offsetWidth; b.classList.add('indice'); });   /* toucher à côté montre où toucher */
    if (d === tel) doigt(page, b);
    b.va = (v, r) => { requete(L(NOMS[id]) + ' · ' + nomEcran(id, v), 'OK'); va(v, true, r); }; b.fil = fil; b.recule = n => { const i = fil.i + n; if (!fil.l[i]) return; fil.i = i; b.va(fil.l[i], true); }; b.saute = y => page.scrollBy({ top: y, behavior: mvt() ? 'smooth' : 'instant' }); va(d.vues[cle] || debut); return b;
  };
  /* À la souris, l'iPhone se fait glisser comme avec le doigt, avec son élan. */
  const doigt = (page, b) => {
    let y0 = null, y, v, t, elan;
    page.addEventListener('pointerdown', e => { cancelAnimationFrame(elan); if (e.pointerType !== 'mouse' || e.button || !page.classList.contains('longue')) return; y0 = y = e.clientY; v = 0; t = e.timeStamp; b.glisse = false; });
    page.addEventListener('pointermove', e => { if (y0 === null) return; const k = page.offsetHeight / page.getBoundingClientRect().height, d = e.clientY - y; if (!b.glisse && Math.abs(e.clientY - y0) < 6) return; if (!b.glisse) { b.glisse = true; page.setPointerCapture(e.pointerId); } page.scrollTop -= d * k; v = .7 * v + .3 * d * k / Math.max(1, e.timeStamp - t) * 16; y = e.clientY; t = e.timeStamp; });
    const fin = () => { if (y0 === null) return; y0 = null; if (!b.glisse) return; const va = () => { v *= .95; page.scrollTop -= v; if (Math.abs(v) > .4) elan = requestAnimationFrame(va); }; if (mvt()) va(); setTimeout(() => { b.glisse = false; }, 40); };
    page.addEventListener('pointerup', fin); page.addEventListener('pointercancel', fin); page.addEventListener('click', e => { if (b.glisse) { e.stopPropagation(); e.preventDefault(); } }, true);
  };
  const NOMS = { 'exam-ai': ['Exam AI', 'Exam AI'], 'mes-depenses': ['Mes Dépenses', 'Mes Dépenses'], entretien: ['Entretien', 'Entretien'], nez: ['Nez', 'Nez'], dari: ['Dari', 'Dari'], pharmacie: ['Pharmacie', 'Pharmacy'], tournoi: ['Tournois', 'Tournaments'] };
  const appli = id => (x, relance, d) => x.append(ecran(d, id, VRAIES[id].debut));
  const P = [
    { id: 'exam-ai', vrai: 1, t: NOMS['exam-ai'], s: 'SwiftUI · Kotlin', f: appli('exam-ai') },
    { id: 'mes-depenses', vrai: 1, t: NOMS['mes-depenses'], s: 'SwiftUI', f: appli('mes-depenses') },
    { id: 'entretien', vrai: 1, t: NOMS.entretien, s: 'SwiftUI · FoundationModels', f: appli('entretien') },
    { id: 'nez', vrai: 2, t: NOMS.nez, d: 'bibliotheque-odeurs', s: 'Python · React · SwiftUI', f: appli('nez') },
    { id: 'dari', vrai: 1, t: NOMS.dari, s: 'SwiftUI · Spring Boot', f: appli('dari') },
    { id: 'pharmacie', vrai: 1, t: NOMS.pharmacie, s: 'Java · Spring Boot', f: appli('pharmacie') },
    { id: 'tournoi', vrai: 1, t: NOMS.tournoi, d: 'tournois-microservices-springboot', s: 'Spring Cloud · Java', f: appli('tournoi') }
  ];
  const mobile = matchMedia('(max-width: 860px), (max-aspect-ratio: 82/100)');
  const sans3D = () => root.classList.contains('nogl');
  const souris = matchMedia('(hover: hover) and (pointer: fine)');   /* un ordinateur, même dans une fenêtre étroite, garde le Mac */
  const prefereTel = () => mobile.matches && !(souris.matches && innerWidth >= 620) && (!sans3D() || innerWidth <= 860);
  let ici = null, attente = null;

  /* ---------- les deux appareils ---------- */
  const X = { reduire: ['Réduire', 'Minimise'], agrandir: ['Agrandir', 'Enlarge'], fermer: ['Fermer le projet', 'Close the project'], projets: ['Projets', 'Projects'], code: ['Code', 'Code'], capt: ['Vraie application, données d\'exemple', 'Real app, sample data'], simu: ['Vraie application, mesures simulées', 'Real app, simulated readings'], uci: ['Vraie application, mesures publiques UCI', 'Real app, public UCI readings'], ouvrir: ['Ouvrir ', 'Open '], accueil: ['Retour aux projets', 'Back to projects'] };
  const heure = () => new Date().toLocaleTimeString(fr() ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  // Deux vues de la même collection. Le téléphone accompagne le choix sur le Mac.
  /* le Terminal : ses réponses viennent du site (features.js, verre.js, commandes.js). Aucune commande n'arrive à un vrai système. */
  const TER = { id: 'terminal', t: ['Terminal', 'Terminal'], s: 'zsh' }, coque = A.term ? document.getElementById('verre') : null, ecrire = () => A.term.cmd.focus({ preventScroll: true });
  const signe = p => p === TER ? el('span', 'po-ic mo-tm', svg('<path d="m12 15 8 7-8 7M23 31h12"/>', 48)) : icone(p.id);
  const dateLocale = () => new Intl.DateTimeFormat(fr() ? 'fr-FR' : 'en-GB',
    { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const demo = { p: null, libre: 0, vu: false };
  const GIT = '<path d="M12 .3a12 12 0 0 0-3.800 23.400c.6.1.8-.3.8-.6v-2c-3.300.7-4-1.600-4-1.600-.600-1.400-1.400-1.800-1.400-1.800-1-.7.1-.7.1-.7 1.200 0 1.900 1.200 1.900 1.200 1 1.800 2.800 1.300 3.500 1 0-.8.4-1.300.7-1.600-2.700-.3-5.500-1.300-5.500-6 0-1.200.5-2.300 1.300-3.100-.2-.4-.6-1.600 0-3.200 0 0 1-.3 3.400 1.200a11.500 11.500 0 0 1 6 0c2.300-1.500 3.300-1.200 3.300-1.200.6 1.600.2 2.800.1 3.200.8.8 1.300 1.900 1.300 3.200 0 4.600-2.800 5.600-5.500 5.900.5.400.9 1.100.9 2.300v3.300c0 .3.1.7.8.6A12 12 0 0 0 12 .3"/>';
  const CV = '/cv-seyid-cheikh.pdf', SIGNES = { cv: '<path fill="#fff" d="M11 5h18l9 9v29H11z"/><path fill="#cfd8ea" d="m29 5 9 9h-9z"/><path stroke="#8fa0c4" stroke-width="2" d="M16 21h17M16 26h17M16 31h11"/><rect x="11" y="35" width="27" height="8" fill="#1d4ed8"/><text x="24.500" y="41.600" fill="#fff" font-size="7" font-weight="700" text-anchor="middle">PDF</text>', dossier: '<defs><linearGradient id="do1" x2="0" y2="1"><stop stop-color="#3fa3ec"/><stop offset="1" stop-color="#1c7fd0"/></linearGradient><linearGradient id="do2" x2="0" y2="1"><stop stop-color="#8bd3fb"/><stop offset=".5" stop-color="#62bdf6"/><stop offset="1" stop-color="#46a7ec"/></linearGradient></defs><path fill="url(#do1)" d="M3 11.500A3.500 3.500 0 0 1 6.500 8h9.700c1 0 1.900.4 2.600 1.100l1.700 1.700c.6.6 1.500 1 2.400 1h18.600a3.500 3.500 0 0 1 3.500 3.500V30H3z"/><path fill="#ffffff40" d="M5.500 14.600h37v5h-37z"/><path fill="url(#do2)" d="M3 19a3 3 0 0 1 3-3h36a3 3 0 0 1 3 3v18.500a3.500 3.500 0 0 1-3.500 3.500h-35A3.500 3.500 0 0 1 3 37.500z"/><path fill="none" stroke="#d3f0ff" stroke-opacity=".75" stroke-width=".7" d="M3.500 18.700A2.500 2.500 0 0 1 6 16.350h36a2.500 2.500 0 0 1 2.500 2.350"/><path fill="none" stroke="#0f5fa8" stroke-opacity=".35" stroke-width=".7" d="M3.400 37.500a3.100 3.100 0 0 0 3.100 3.150h35a3.100 3.100 0 0 0 3.100-3.150"/>' };
  const lienVers = (c, h, nom, ...e) => { const a = el('a', c, ...e); a.href = h; a.target = '_blank'; a.rel = 'noopener'; a.draggable = false; a.setAttribute('aria-label', nom); return a; };
  /* l'écran d'accueil de l'iPhone : deux widgets, les sept applications, et le Dock avec de quoi me joindre */
  const accueilTel = d => {
    const jour = new Date(), J = o => new Intl.DateTimeFormat(fr() ? 'fr-FR' : 'en-GB', o).format(jour), photo = el('img'); photo.src = 'assets/images/seyid.webp'; photo.alt = 'Seyid'; photo.draggable = false;
    const mail = bt('ip-l mail', svg('<rect x="3" y="5.500" width="18" height="13" rx="2.400"/><path d="m3.800 7 8.200 6.400L20.200 7"/>'), () => { grandir(null); A.aller?.('contact'); }, L(['M\'écrire', 'Write to me']));
    return el('div', 'ip', el('div', 'po-m', el('time', '', heure()), statutTel()), el('div', 'ip-w', el('div', 'ip-c', el('b', '', J({ weekday: 'long' })), el('strong', '', String(jour.getDate())), el('span', '', J({ month: 'long' }))), el('div', 'ip-ph', photo)),
      el('div', 'po-i', ...P.map(p => { const b = bt('', signe(p), () => d.ouvre(p.id), L(X.ouvrir) + L(p.t)); b.dataset.p = p.id; b.append(el('span', '', L(p.t))); return b; })),
      el('div', 'ip-d', mail, lienVers('ip-l in', 'https://www.linkedin.com/in/seyid-cheikh/', 'LinkedIn', svg('<path d="M6.900 9.300H3.700V20h3.200zM5.300 3.900a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800M20.300 13.900c0-3.200-1.700-4.800-4-4.800a3.500 3.500 0 0 0-3.100 1.700V9.300H10V20h3.200v-5.300c0-1.400.3-2.800 2-2.800s1.800 1.600 1.800 2.900V20h3.300z"/>')), lienVers('ip-l git', 'https://github.com/seyidmedsalem', 'GitHub', svg(GIT)), lienVers('ip-l cv', CV, 'CV', svg(SIGNES.cv, 48))));
  };
  /* ---------- l'intérieur du Mac, mesuré sur un vrai macOS. Tout est en points : un bureau de U × H points, mis à l'échelle de l'écran. ---------- */
  const TM = 52, DOCK = 84, borne = (a, v, b) => Math.max(a, Math.min(b, v)), lisse = t => t * t * (3 - 2 * t), actif = d => d.grand || sans3D();
  const nomF = id => id === 'finder' ? 'Finder' : id === 'terminal' ? 'Terminal' : L(NOMS[id]), projet = id => P.find(p => p.id === id), place = (d, n) => { const u = d.ui.getBoundingClientRect(), r = n.getBoundingClientRect(), k = d.U / u.width; return [(r.left - u.left) * k, (r.top - u.top) * k, r.width * k, r.height * k]; };
  /* la taille d'une fenêtre : celle de la vraie application, réduite seulement si le bureau est plus petit */
  const cadre = (d, id, plein) => {
    const { U, H, m } = d, dispo = H - m - DOCK; if (id === 'finder') return plein ? { w: U, h: H - m, z: 1 } : { w: Math.min(820, U * .92), h: Math.min(500, dispo), z: 1 };
    if (id === 'terminal') return plein ? { w: U, h: H - m, z: 1 } : { w: Math.min(700, U * .92), h: Math.min(450, dispo), z: 1 };
    const s = PAGES[id].w.s, [sw, sh] = s || WEB, t = s ? 0 : TM, z = plein ? Math.min(U / sw, (H - m - t) / sh) : Math.min(1, U * .92 / sw, (dispo - t) / sh);
    return { w: plein ? U : sw * z, h: plein ? H - m : sh * z + t, z, e: [sw * z, sh * z] };
  };
  const pose = (d, w) => {
    const f = w.el, c = cadre(d, w.id, w.plein), libre = d.H - d.m - DOCK - c.h, x = w.plein ? 0 : borne(80 - c.w, (d.U - c.w) / 2 + w.dx, d.U - 80), y = w.plein ? d.m : borne(d.m, d.m + libre * .45 + w.dy, d.H - 70);
    f.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${c.w.toFixed(1)}px;height:${c.h.toFixed(1)}px;--z:${c.z.toFixed(4)};--po-w:${VRAIES[w.id]?.fond || '#1e1e1e'}`; f.classList.toggle('plein', !!w.plein); w.xy = [x, y];
    w.regle?.(); const e = f.querySelector('.apj-ecran'); if (e) { e.style.width = c.e[0].toFixed(1) + 'px'; e.style.height = c.e[1].toFixed(1) + 'px'; }
  };
  const feux = (f, r, v) => el('span', 'po-feux', bt('r', svg('<path d="m7 7 10 10M17 7 7 17"/>'), f, L(X.fermer)), bt('j', svg('<path d="M5 12h14"/>'), r, L(X.reduire)), bt('v', svg('<path d="M8 6h10v10zM16 18H6V8z"/>'), v, L(['Plein écran', 'Full screen'])));
  /* une fenêtre se prend par sa barre, comme sur un vrai Mac */
  const saisir = (d, barre, w) => {
    let o = null; barre.addEventListener('pointerdown', e => { if (e.button || w.plein || d.expo || e.target.closest('button,a,input')) return; o = [e.clientX, e.clientY, w.dx, w.dy, d.U / d.ui.getBoundingClientRect().width]; barre.setPointerCapture(e.pointerId); });
    barre.addEventListener('pointermove', e => { if (!o) return; w.dx = o[2] + (e.clientX - o[0]) * o[4]; w.dy = o[3] + (e.clientY - o[1]) * o[4]; pose(d, w); });
    ['pointerup', 'pointercancel'].forEach(k => barre.addEventListener(k, () => { if (!o) return; o = null; const c = cadre(d, w.id); w.dx = w.xy[0] - (d.U - c.w) / 2; w.dy = w.xy[1] - d.m - (d.H - d.m - DOCK - c.h) * .45; })); barre.addEventListener('dblclick', e => { if (!e.target.closest('button,a')) d.pleine(w.id); });
  };
  const I = { avant: '<path d="M14.500 5.500 8 12l6.500 6.500"/>', apres: '<path d="M9.500 5.500 16 12l-6.500 6.500"/>', loupe: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>', tel: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>', code: '<path d="m8.500 7-5 5 5 5M15.500 7l5 5-5 5"/>', tourne: '<path d="M18.500 12a6.500 6.500 0 1 1-2-4.700M17 4v3.700h-3.700"/>', grille: '<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>', liste: '<path d="M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4 6.500h.6M4 12h.6M4 17.500h.6"/>' };
  const capsule = (...e) => el('span', 'po-caps', ...e);
  /* la fenêtre d'une application : la vraie fenêtre Mac de Seyid, ou un site dans le navigateur */
  const fenetre = (d, w, vif) => {
    if (w.id === 'finder') return finder(d, w); if (w.id === 'terminal') return terminal(d, w);
    const id = w.id, p = projet(id), nat = !!PAGES[id].w.s, corps = el('div', 'apj apj-' + id), lum = vif ? feux(() => d.ferme(id), () => d.reduit(id), () => d.pleine(id)) : el('span', 'po-feux', el('i'), el('i', 'j'), el('i', 'v')), b = el('div', 'po-b' + (nat ? ' nu' : ''), lum);
    const e = ecran(d, id, VRAIES[id].web, nat ? b : null), f = el('div', 'po-f ' + (nat ? 'nat' : 'web'), nat ? null : b, corps); corps.append(e); f.dataset.f = id; w.e = e;
    if (!nat) {
      const g = bt('po-nv', svg(I.avant), () => e.recule(-1), L(['Page précédente', 'Previous page'])), a = bt('po-nv', svg(I.apres), () => e.recule(1), L(['Page suivante', 'Next page'])), i = el('i', 'po-prog');
      const suit = () => { g.disabled = !e.fil.i; a.disabled = e.fil.i >= e.fil.l.length - 1; if (vif && mvt()) i.animate([{ width: '0', opacity: 1 }, { width: '72%', opacity: 1, offset: .45 }, { width: '100%', opacity: 1, offset: .8 }, { width: '100%', opacity: 0 }], { duration: 620, easing: 'ease-out' }); }; e.addEventListener('vue', suit); g.disabled = !e.fil.i; a.disabled = e.fil.i >= e.fil.l.length - 1;
      b.append(capsule(g, a), el('span', 'po-url', el('span', '', 'localhost'), bt('po-nv', svg(I.tourne), () => { suit(); e.saute(-1e5); }, L(['Recharger', 'Reload']))), capsule(bt('po-nv', svg(I.tel), () => ouvrirTel(id), L(['Ouvrir sur l\'iPhone', 'Open on the iPhone'])), p.d ? lienVers('po-nv', GH + p.d, L(X.code), svg(I.code)) : null), i);
    }
    if (vif) { f.setAttribute('role', 'group'); f.setAttribute('aria-label', L(p.t)); saisir(d, b, w); } return f;
  };
  /* le Finder : la barre latérale sur toute la hauteur, les icônes ou la liste */
  const RANGS = [['tout', ['Applications', 'Applications'], '<path d="M12 4.500 5 19M12 4.500 19 19M3.500 15.500h17"/>', () => true], ['mac', ['Mac', 'Mac'], '<path d="M5 5.500h14v10H5zM2.500 18.500h19"/>', p => PAGES[p.id].w.s], ['tel', ['iPhone', 'iPhone'], I.tel, p => !VRAIES[p.id].barre], ['web', ['Web', 'Web'], '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>', p => !PAGES[p.id].w.s], ['code', ['Code public', 'Public code'], I.code, p => p.d]];
  const finder = (d, w) => {
    const cote = el('nav', 'fi-c'), g = el('div', 'fi-g'), ti = el('div', 'po-ti'), F = w.fil ??= { l: ['tout'], i: 0 }; cote.setAttribute('aria-label', L(X.projets));
    const av = bt('po-nv', svg(I.avant), () => { F.i--; peins(); }, L(['Dossier précédent', 'Previous folder'])), ap = bt('po-nv', svg(I.apres), () => { F.i++; peins(); }, L(['Dossier suivant', 'Next folder']));
    const vues = ['grille', 'liste'].map(k => bt('po-nv', svg(I[k]), () => { w.vue = k; peins(); }, L(k === 'grille' ? ['Icônes', 'Icons'] : ['Liste', 'List'])));
    const peins = () => {
      const T = RANGS.find(t => t[0] === F.l[F.i]) || RANGS[0], l = P.filter(T[3]), li = w.vue === 'liste', foyer = cote.contains(document.activeElement); av.disabled = !F.i; ap.disabled = F.i >= F.l.length - 1; vues.forEach((b, i) => b.setAttribute('aria-pressed', String(!!i === li)));
      cote.replaceChildren(el('small', '', L(['Favoris', 'Favourites'])), ...RANGS.map(t => { const b = bt('', svg(t[2]), () => { if (t === T) return; F.l = F.l.slice(0, F.i + 1).concat(t[0]); F.i++; peins(); }); b.append(L(t[1])); if (t === T) b.setAttribute('aria-current', 'true'); return b; }), el('small', '', L(['Documents', 'Documents'])), lienVers('', CV, 'CV (PDF)', svg('<path d="M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6M9 16h6"/>'), 'CV'));
      ti.replaceChildren(el('b', '', L(T[1])), el('small', '', l.length + ' ' + L(X.projets).toLowerCase())); g.className = 'fi-g' + (li ? ' li' : ''); g.replaceChildren(...l.map(p => { const b = bt('', signe(p), () => d.ouvre(p.id), L(X.ouvrir) + L(p.t)); b.dataset.p = p.id; b.setAttribute('aria-description', p.s); b.append(el('span', '', L(p.t))); if (li) b.append(el('small', '', p.s), el('small', '', PAGES[p.id].w.s ? 'Mac · iPhone' : VRAIES[p.id].barre ? 'Web' : 'Web · iPhone')); return b; }));
      if (foyer) cote.querySelector('[aria-current]').focus({ preventScroll: true });
    };
    const b = el('div', 'po-b', capsule(av, ap), ti, capsule(...vues), capsule(bt('po-nv', svg(I.loupe), () => d.cherche(true), L(['Chercher', 'Search'])))), f = el('div', 'po-f fi', cote, feux(() => d.ferme('finder'), () => d.reduit('finder'), () => d.pleine('finder')), el('div', 'fi-d', b, g));
    f.dataset.f = 'finder'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Finder'); peins(); saisir(d, b, w); saisir(d, cote, w); return f;
  };
  /* le Terminal : le titre donne la vraie taille de la fenêtre, en colonnes et en lignes */
  const terminal = (d, w) => {
    const ti = el('b', 'po-ti'), b = el('div', 'po-b tm-b', feux(() => d.ferme('terminal'), () => d.reduit('terminal'), () => d.pleine('terminal')), ti), f = el('div', 'po-f zsh', b, coque), tw = A.term.tw;
    w.regle = () => { if (!f.isConnected) return; const s = getComputedStyle(tw), x = el('canvas').getContext('2d'); x.font = `${s.fontSize} ${s.fontFamily}`; ti.textContent = `seyid — -zsh — ${Math.floor((tw.clientWidth - 24) / x.measureText('0').width)}×${Math.floor((tw.clientHeight - 12) / parseFloat(s.lineHeight))}`; tw.scrollTop = tw.scrollHeight > tw.clientHeight && A.term.hist.length ? 1e6 : 0; };
    f.dataset.f = 'terminal'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Terminal'); saisir(d, b, w); b.addEventListener('click', e => { if (!e.target.closest('button')) ecrire(); }); return f;
  };
  if (coque) {
    const { C, alias } = A.term, sans = s => s.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase(), lien = p => `<a href="#projet/${p.id}" data-app="${p.id}">${L(p.t)}</a>`; A.term.apps = P.map(p => p.id);
    C.projets = C.github = () => P.map(p => lien(p) + ' '.repeat(Math.max(2, 16 - L(p.t).length)) + `<span class="q">${p.s}</span>`).join('\n') + '\n<a href="' + GH.replace(/\/$/, '') + '" target="_blank" rel="noopener">' + GH.replace(/^https:\/\/|\/$/g, '') + '</a>';
    C.open = a => { const q = sans(a), p = q && P.find(p => [p.id, ...p.t].some(n => sans(n).startsWith(q))); if (!p) return C.projets(); setTimeout(() => mac.ouvre(p.id), 120); return null; };
    delete alias.open; alias.ls = 'projets';
    coque.addEventListener('click', e => { const a = e.target.closest('a'), h = a?.getAttribute('href'); if (!a) { if (!String(getSelection())) ecrire(); } else if (a.dataset.app) { e.preventDefault(); mac.ouvre(a.dataset.app); } else if (h.startsWith('#')) { e.preventDefault(); A.aller(h.slice(1)); } });
  }
  /* le Dock : ses icônes gonflent sous la souris comme une vague, et celle qu'on vise ne bouge pas */
  const mini = () => { const i = el('img', 'mo-cv'); i.src = 'assets/images/cv-mini.webp'; i.alt = ''; i.width = 212; i.height = 300; i.draggable = false; return i; };
  const CORBEILLE = '<defs><linearGradient id="cb1"><stop stop-color="#b9bcc0"/><stop offset=".22" stop-color="#eceef0"/><stop offset=".7" stop-color="#cfd2d5"/><stop offset="1" stop-color="#9da1a6"/></linearGradient><linearGradient id="cb2" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".28"/><stop offset=".3" stop-color="#000" stop-opacity="0"/></linearGradient></defs><ellipse cx="24" cy="9.500" rx="15.300" ry="3" fill="#5f6469"/><g class="pa"><path fill="#f7f8fa" d="m10.500 9 3-5.500 5 1.200 2.500 5z"/><path fill="#c9ced6" d="m13.500 3.500 5 1.200-1.500 4.800z"/></g><g class="pb"><path fill="#2f7bff" d="m19 9.500 3.500-7 6 1.500 1.500 6z"/><path fill="#8fbcff" d="m22.500 2.500 6 1.500-4 4z"/></g><g class="pc"><path fill="#fff" d="m27.500 9.500 3-5.800 5.500 1.800 1.500 4z"/><path fill="#d5dae2" d="m30.500 3.700 5.500 1.800-4.500 3.500z"/></g><path fill="url(#cb1)" fill-opacity=".94" d="M8.700 9.500c0 1.700 6.850 3 15.300 3s15.300-1.300 15.300-3l-2.500 31.200c-.2 2.400-5.700 4.300-12.800 4.300s-12.600-1.900-12.800-4.300z"/><path fill="url(#cb2)" d="M8.700 9.500c0 1.700 6.850 3 15.300 3s15.300-1.300 15.300-3l-2.500 31.200c-.2 2.400-5.700 4.300-12.800 4.300s-12.600-1.900-12.800-4.300z"/><path fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".7" d="M8.700 9.500c0 1.700 6.850 3 15.300 3s15.300-1.300 15.300-3"/>';
  const dock = d => {
    const vif = actif(d), g = el('div', 'po-dock'), T = 52, F = 13, M = 7;
    const fi = bt('k-dos', el('span', 'po-ic mo-fi', el('i')), () => { d.ouvre('finder'); if (!actif(d)) grandir(d, true); }, 'Finder'); fi.dataset.f = 'finder'; fi.append(el('span', '', 'Finder')); g.append(fi);
    for (const p of P) {
      const b = bt('', signe(p), () => { d.ouvre(p.id); if (!actif(d)) grandir(d, true); }, L(X.ouvrir) + L(p.t)); b.setAttribute('aria-description', p.s); b.dataset.p = b.dataset.f = p.id; b.append(el('span', '', L(p.t))); b.firstChild.setAttribute('draggable', 'false');
      b.draggable = !vif; if (!vif) {
        b.title = L(['Glisser vers l’iPhone', 'Drag to the iPhone']); const voir = () => { demo.vu = true; demo.libre = Date.now() + 5200; if (!transfert && cibleTel !== p) envoie(p, 160); };
        b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') voir(); }); b.addEventListener('focus', voir);
      }
      g.append(b);
    }
    if (coque) { const te = bt('', signe(TER), () => { d.ouvre('terminal'); if (!actif(d)) grandir(d, true); }, L(X.ouvrir) + 'Terminal'); te.dataset.f = 'terminal'; te.append(el('span', '', 'Terminal')); g.append(te); }
    const cv = lienVers('k-cv', CV, 'CV (PDF)', mini()); cv.append(el('span', '', 'CV Seyid.pdf'));
    /* la corbeille se remplit quand on ferme une fenêtre, et se vide quand on la touche */
    const co = bt('k-co', svg(CORBEILLE, 48), () => { if (!actif(d)) return grandir(d, true); d.jette(0); }), nomme = () => { const n = d.papiers ? L(['Vider la corbeille', 'Empty the Bin']) : L(['Corbeille', 'Bin']); co.setAttribute('aria-label', n); co.lastChild.textContent = n; co.style.setProperty('--n', d.papiers); }; co.append(el('span')); co.firstChild.setAttribute('viewBox', '3.500 1.500 41 44'); d.papiers ??= 3;
    d.jette = n => { const vide = !d.papiers; d.papiers = n ? Math.min(3, d.papiers + n) : 0; nomme(); if (mvt()) co.firstChild.animate(n ? [{ transform: 'none' }, { transform: 'scaleY(.93)' }, { transform: 'none' }] : [0, -9, 8, -6, 4, 0].map(r => ({ transform: `rotate(${vide ? r / 2 : r}deg)` })), { duration: n ? 220 : 420 }); }; nomme();
    g.append(el('i'), cv, co);
    /* où est la souris le long du Dock, même quand le Mac est vu de biais : trois repères invisibles donnent la perspective */
    let rep = null, pris = null; const ou = X => { rep ??= [0, 50, 100].map(v => { const i = el('i', 'po-rep'); i.style.left = v + '%'; g.after(i); return i; }); const [a, b, c] = rep.map(i => i.getBoundingClientRect().left), k = (b - a) / (c - b), q = (X - a) / (k * (c - X)); return d.U * q / (1 + q); };
    g.addEventListener('pointerdown', e => { pris = e.target.closest('button,a'); }, true); g.addEventListener('click', e => { const p = pris; pris = null; if (p && p !== e.target.closest('button,a')) { e.stopImmediatePropagation(); e.preventDefault(); p.click(); } }, true);   /* c'est l'icône pressée qui compte, même si la vague a bougé */
    g.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !mvt()) return; const l = [...g.children], W = l.map(b => b.tagName === 'I' ? F : T), tot = W.reduce((a, b) => a + b, 2 * M), x = borne(0, ou(e.clientX) - (d.U - tot) / 2 - M, tot - 2 * M);
      let c = 0, sous = 0, neuf = 2 * M; l.forEach((b, i) => { const v = b.tagName === 'I' ? 0 : Math.max(0, Math.cos(Math.min(1, Math.abs(x - c - W[i] / 2) / (T * 2.7)) * Math.PI / 2)), w = W[i] + v * 24; b.style.setProperty('--g', v.toFixed(3)); if (x >= c) sous += x >= c + W[i] ? w : w * (x - c) / W[i]; neuf += w; c += W[i]; });
      g.style.setProperty('--dx', (x - sous - (tot - neuf) / 2).toFixed(1) + 'px');
    });
    g.addEventListener('pointerleave', () => { for (const b of g.children) b.style.removeProperty('--g'); g.style.removeProperty('--dx'); });
    return g;
  };
  const saute = b => mvt() && b?.firstChild.animate([{ translate: '0 0' }, { translate: '0 -26px', easing: 'ease-in' }, { translate: '0 0' }, { translate: '0 -10px', easing: 'ease-in' }, { translate: '0 0' }], { duration: 620, easing: 'ease-out' });
  /* une fenêtre dessinée dans une image, pour la faire couler dans le Dock */
  const cliche = f => {
    const R = f.getBoundingClientRect(), k = f.offsetWidth / R.width, q = 1.3, w = f.offsetWidth, h = f.offsetHeight, c = el('canvas'), x = c.getContext('2d'), al = (X, Y, W, H, r) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, W, H, r) : x.rect(X, Y, W, H); }; c.width = w * q; c.height = h * q; x.scale(q, q); al(0, 0, w, h, 24 * (parseFloat(f.style.getPropertyValue('--z')) || 1)); x.clip(); x.fillStyle = getComputedStyle(f).backgroundColor; x.fillRect(0, 0, w, h); x.textBaseline = 'middle';
    const bord = f.querySelector('.tw')?.getBoundingClientRect().top ?? -1e9;
    for (const n of f.querySelectorAll('*')) {
      if (n.closest('svg') || n.closest('.apj-z')) continue; const b = n.getBoundingClientRect(), s = getComputedStyle(n), X = (b.left - R.left) * k, Y = (b.top - R.top) * k, W = b.width * k, H = b.height * k; if (!W || !H || Y > h || Y + H < 0 || s.visibility === 'hidden' || s.opacity === '0') continue;
      if (n.tagName === 'IMG') { if (n.complete && n.naturalWidth) { x.save(); al(X, Y, W, H, parseFloat(s.borderRadius) || 0); x.clip(); x.drawImage(n, X, Y, W, H); x.restore(); } }
      else if (n.bande) { const [im, a, b2, c2, d2] = n.bande; if (im.naturalWidth) x.drawImage(im, a * im.width, b2 * im.height, c2 * im.width, d2 * im.height, X + a * W, Y + b2 * H, c2 * W, d2 * H); }
      else if (!/^rgba\(.*, 0\)$|transparent/.test(s.backgroundColor)) { x.fillStyle = s.backgroundColor; al(X, Y, W, H, Math.min(H / 2, parseFloat(s.borderRadius) || 0)); x.fill(); }
      for (const t of n.childNodes) if (t.nodeType === 3 && t.data.trim()) { let o = 0; for (const l of t.data.split('\n')) { const a = o + l.length - l.trimStart().length, r = document.createRange(); o += l.length + 1; if (!l.trim()) continue; r.setStart(t, a); r.setEnd(t, a + l.trim().length); const g = r.getBoundingClientRect(); if (g.top < bord && n.closest('.tw')) continue; x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; x.fillStyle = s.color; x.fillText(l.trim(), (g.left - R.left) * k, (g.top + g.height / 2 - R.top) * k); } }
    }
    return c;
  };
  /* le génie : la fenêtre se resserre vers son icône, puis coule dedans */
  const genie = (d, im, A, B, sens) => new Promise(ok => {
    const q = Math.min(2, devicePixelRatio || 1), c = el('canvas', 'mo-genie'), x = c.getContext('2d'), n = 180, bords = 48, t0 = performance.now(), T = 520; c.width = d.U * q; c.height = d.H * q; x.scale(q, q); d.ui.querySelector('.po-bureau').append(c); let fini = false; const fin = () => { if (fini) return; fini = true; c.remove(); ok(); }; setTimeout(fin, T + 400);
    const va = () => {
      if (fini) return; const t = Math.min(1, (performance.now() - t0) / T), e = sens ? 1 - t : t, a = lisse(Math.min(1, e / .48)), b = Math.pow(borne(0, (e - .22) / .78, 1), 1.7), haut = A[1] + (B[1] - A[1]) * b, bas = A[1] + A[3] + (B[1] + B[3] - A[1] - A[3]) * a, ht = Math.max(0, bas - haut), dh = ht / n; x.clearRect(0, 0, d.U, d.H);
      const cote = Y => { const s = lisse(borne(0, (Y - A[1]) / Math.max(1, B[1] - A[1]), 1)) * a; return [A[0] + (B[0] - A[0]) * s, A[0] + A[2] + (B[0] + B[2] - A[0] - A[2]) * s]; };
      x.save(); x.beginPath(); for (let i = 0; i <= bords; i++) x.lineTo(cote(haut + ht * i / bords)[0], haut + ht * i / bords); for (let i = bords; i >= 0; i--) x.lineTo(cote(haut + ht * i / bords)[1], haut + ht * i / bords); x.closePath(); x.clip();   /* un contour lisse, puis l'image rangée par rangée */
      for (let i = 0; i < n; i++) { const Y = haut + dh * i, [l, r] = cote(Y); x.drawImage(im, 0, i / n * im.height, im.width, im.height / n, l - .8, Y, r - l + 1.6, dh + .7); } x.restore();
      t < 1 ? requestAnimationFrame(va) : fin();
    }; va();
  });
  const jourCourt = () => { const t = new Intl.DateTimeFormat(fr() ? 'fr-FR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date()); return t[0].toUpperCase() + t.slice(1); };
  const court = v => !/^web-(f-|connexion|creer|inscrire|score|ajouter|question|reponse|fin)|-\d+$/.test(v), pages = id => [...new Set([VRAIES[id].web, ...PAGES[id].w.n.map(z => z[4]), ...(VRAIES[id].vues || [])])].filter(court);
  /* les signes de la barre, aux formes et aux épaisseurs de macOS */
  const wifi = '<path stroke-linecap="butt" stroke-width="3.200" d="M2.250 9.450a14.100 14.100 0 0 1 19.500 0M6.100 13.450a8.550 8.550 0 0 1 11.800 0"/><path fill="currentColor" stroke-width="1" d="M9.250 16.900a4 4 0 0 1 5.500 0L12 19.700z"/>', CC = '<rect x="4" y="4" width="16" height="6.500" rx="3.250" stroke-width="1.600"/><rect x="5.900" y="5.700" width="6.400" height="3.100" rx="1.550" fill="currentColor" stroke-width="0"/><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M7.250 13h9.500a4.050 4.050 0 0 1 0 8.100h-9.500a4.050 4.050 0 0 1 0-8.100m6 2.050a2 2 0 0 0 0 4h3.300a2 2 0 0 0 0-4z"/>', LOUPE = '<circle cx="10.200" cy="10.200" r="6.300" stroke-width="2.100"/><path stroke-width="2.400" d="m15.100 15.100 5 5"/>';
  /* la batterie est celle du visiteur, lue par le navigateur ; Safari et Firefox ne la donnent pas, elle reste alors cachée */
  let pile = null; const peintPile = s => { s.hidden = !pile; if (!pile) return; const v = Math.round(pile.level * 100); s.replaceChildren(el('i', '', String(v), pile.charging ? svg('<path fill="currentColor" stroke="none" d="M14 2 5 13.500h6L9.500 22 19 10h-6.500z"/>') : null)); s.style.setProperty('--v', v + '%'); s.classList.toggle('bas', v <= 20 && !pile.charging); s.classList.toggle('charge', pile.charging); s.title = v + ' %'; }, batterie = () => { const s = el('span', 'po-pile'); peintPile(s); return s; };
  navigator.getBattery?.().then(b => { pile = b; const f = () => document.querySelectorAll('.po-pile').forEach(peintPile); b.onlevelchange = b.onchargingchange = f; f(); }).catch(() => {});
  const copie = t => { t && navigator.clipboard?.writeText(t).catch(() => {}); };
  /* la barre des menus. Chaque ligne fait quelque chose. */
  /* la barre des menus évite l'encoche, comme sur un vrai Mac : le menu qui la toucherait passe de l'autre côté, et ce qui ne tient plus disparaît */
  const loge = d => {
    const b = d.ui.querySelector('.po-m'), dr = b?.querySelector('.po-dr'); if (!dr || !d.U) return; const c = d.U / 2, n = sans3D() ? 0 : 64 * d.U / 914, fin = d.U - 29 - dr.offsetWidth; let saut = !n;
    for (const e of b.children) { if (e === dr) break; e.style.cssText = ''; if (!e.offsetWidth) continue; if (!saut && e.offsetLeft + e.offsetWidth > c - n) { saut = true; e.style.marginLeft = (c + n - e.offsetLeft).toFixed(1) + 'px'; } if (saut && e.offsetLeft + e.offsetWidth > fin) e.style.display = 'none'; }
  };
  const barreMac = (d, id, vif) => {
    const w = id && d.fen.get(id), app = !!projet(id), ter = id === 'terminal', p = app && projet(id), e = w?.e, S = null;
    const plein = [L(w?.plein ? ['Quitter le plein écran', 'Exit full screen'] : ['Passer en plein écran', 'Enter full screen']), () => d.pleine(id)], reste = d.ordre.filter(k => !d.mini.has(k));
    const M = [['', [[L(['À propos de ce Mac', 'About this Mac']), () => d.apropos()], S, [L(['Tout fermer', 'Close everything']), () => d.vide()], [A.t('fs.raz'), raz], ...(sans3D() ? [] : [[L(['Quitter ce Mac', 'Leave this Mac']), () => grandir(null)]])]],
      [app ? L(p.t) : ter ? 'Terminal' : 'Finder', ter ? [[L(['À propos de Seyid', 'About Seyid']), () => d.apropos()], S, [L(['Quitter ', 'Quit ']) + 'Terminal', () => d.ferme(id)]] : app ? [[L(['À propos de ', 'About ']) + L(p.t), () => d.apropos(id)], S, [L(['Quitter ', 'Quit ']) + L(p.t), () => d.ferme(id)]] : [[L(['À propos de Seyid', 'About Seyid']), () => d.apropos()], ...(reste.length ? [S, [L(['Tout fermer', 'Close everything']), () => d.vide()]] : [])]],
      [ter ? 'Shell' : L(['Fichier', 'File']), [...(ter ? [[L(['Afficher les commandes', 'Show the commands']), () => { A.term.run('help'); ecrire(); }], [L(['Effacer l\'écran', 'Clear the screen']), () => { A.term.run('clear'); ecrire(); }]] : app ? [[L(['Ouvrir sur l\'iPhone', 'Open on the iPhone']), () => ouvrirTel(id)], ...(p.d ? [[L(['Voir le code', 'See the code']), () => window.open(GH + p.d, '_blank', 'noopener')]] : [])] : [[L(['Nouvelle fenêtre Finder', 'New Finder window']), () => d.ouvre('finder')], [L(['Ouvrir le CV', 'Open the CV']), () => window.open(CV, '_blank', 'noopener')]]), ...(w ? [S, [L(['Fermer la fenêtre', 'Close the window']), () => d.ferme(id)]] : [])]],
      [L(['Édition', 'Edit']), [[L(['Copier l\'adresse e-mail', 'Copy the email address']), () => copie(document.querySelector('a[data-mail]')?.textContent)], [L(['Copier le lien du site', 'Copy the site link']), () => copie(location.origin + location.pathname)], S, [L(['Rechercher', 'Find']), () => d.cherche(true)]], 'ed'],
      [L(['Présentation', 'View']), app ? [...pages(id).map(v => [nomEcran(id, v), () => e.va(v), e?.vue === v]), S, plein] : [[L(['Widgets', 'Widgets']), () => d.ui.classList.toggle('sans-w'), !d.ui.classList.contains('sans-w')], [L(['Fond vivant', 'Live wallpaper']), () => { d.fige = !d.fige; d.ui.classList.toggle('fige', d.fige); }, !d.fige], ...(w ? [S, plein] : [])]],
      ...(app && !PAGES[id].w.s ? [[L(['Historique', 'History']), [[L(['Reculer', 'Back']), () => e.recule(-1)], [L(['Avancer', 'Forward']), () => e.recule(1)], S, ...[...new Set(e ? [...e.fil.l].reverse() : [])].slice(0, 9).map(v => [nomEcran(id, v), () => e.va(v)])], 'ed']] : []),
      [L(['Aller', 'Go']), P.map(q => [L(q.t), () => d.ouvre(q.id), q.id === id])],
      [L(['Fenêtre', 'Window']), [...(w ? [[L(X.reduire), () => d.reduit(id)], plein, S] : []), ...(reste.length ? [['Mission Control', () => d.mission(true)], S, ...reste.map(k => [nomF(k), () => d.ouvre(k), k === id])] : [['Finder', () => d.ouvre('finder')]])]],
      [L(['Aide', 'Help']), [[L(['Écrire à Seyid', 'Write to Seyid']), () => document.querySelector('a[data-mail]')?.click()]]]];
    const barre = el('div', 'po-m', ...M.map(([nom, lignes, rang], i) => {
      if (!vif) return i ? el(i === 1 ? 'b' : 'span', rang || '', nom) : el('span', '', el('i', 'po-sac'));
      const b = bt(i ? 'po-mn' : 'po-mn sac', i ? nom : el('i', 'po-sac'), () => ouvre(b, liste(lignes)), i ? undefined : 'SAC'); b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); if (i === 1) b.classList.add('gras'); if (rang) b.classList.add(rang);
      b.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && d.menu?.b.classList.contains('po-mn') && d.menu.b !== b && !d.menu.b.classList.contains('droit')) ouvre(b, liste(lignes)); }); return b; }));
    const liste = lignes => { const m = el('div', 'po-mu', ...lignes.map(l => { if (!l) return el('hr'); const [t, f, coche] = l, q = bt('', t, () => { d.fermeMenu(); f(); }); q.setAttribute('role', coche === undefined ? 'menuitem' : 'menuitemcheckbox'); if (coche !== undefined) q.setAttribute('aria-checked', String(!!coche)); return q; })); m.setAttribute('role', 'menu'); return m; };
    const ouvre = (b, m) => {
      const meme = d.menu?.b === b; d.fermeMenu(); if (meme) return; if (b.classList.contains('droit')) m.style.right = '8px'; else m.style.left = b.offsetLeft + 'px';
      m.addEventListener('keydown', ev => { const l = [...m.querySelectorAll('button')], i = l.indexOf(document.activeElement), n = { ArrowDown: i + 1, ArrowUp: i - 1 }[ev.key]; if (n === undefined || ev.target.matches('input')) return; ev.preventDefault(); ev.stopPropagation(); l[(n + l.length) % l.length].focus({ preventScroll: true }); });
      b.setAttribute('aria-expanded', 'true'); d.menu = { b, m }; d.ui.append(m); if (d.ui.dataset.clavier) m.querySelector('button,input')?.focus({ preventScroll: true });
    };
    const icones = () => [svg(wifi), svg(LOUPE), svg(CC)];
    if (vif) {
      const [a, b, c] = icones(), droit = (s, f, nom, q = bt('po-mn droit', s, f, nom)) => q, langue = droit(el('i', 'po-lg', fr() ? 'FR' : 'EN'), () => A.applyLang(fr() ? 'en' : 'fr'), fr() ? 'Passer en anglais' : 'Switch to French'), centre = droit(c, () => ouvre(centre, controle(d)), L(['Centre de contrôle', 'Control Centre'])); centre.setAttribute('aria-expanded', 'false');
      langue.classList.add('lg'); barre.append(el('span', 'po-dr', langue, batterie(), el('span', 'po-wifi', a), droit(b, () => d.cherche(true), L(['Chercher', 'Search'])), centre, el('span', 'po-jour', jourCourt()), el('time', '', heure())));
    } else barre.append(el('span', 'po-dr', el('i', 'po-lg', fr() ? 'FR' : 'EN'), batterie(), ...icones(), el('span', 'po-jour', jourCourt()), el('time', '', heure())));
    return barre;
  };
  /* le centre de contrôle : le vrai état du réseau, la luminosité de cet écran, son fond qui s'éclaire sous la souris */
  const controle = d => {
    const net = navigator.onLine, i = el('input'), regle = () => { d.lum = +i.value; d.ui.style.setProperty('--nuit', ((100 - d.lum) / 100 * .82).toFixed(3)); i.style.setProperty('--v', (i.value - 15) / 85); }; i.type = 'range'; i.min = 15; i.max = 100; i.value = d.lum ?? 100; i.setAttribute('aria-label', L(['Luminosité', 'Brightness'])); i.oninput = regle; regle();
    const tuile = (ic, t, s, oui, f) => { const q = f ? bt('cc-t', el('i', '', svg(ic)), f) : el('div', 'cc-t', el('i', '', svg(ic))); q.classList.toggle('oui', oui); q.append(el('span', '', el('b', '', t), el('small', '', s))); return q; }, etat = v => L(v ? ['Activé', 'On'] : ['Désactivé', 'Off']);
    const fond = tuile('<path d="M4 19C4 10 10 4 20 4c0 9-5 15-14 15M4 20 14 10"/>', L(['Fond vivant', 'Live wallpaper']), etat(!d.fige), !d.fige, () => { d.fige = !d.fige; d.ui.classList.toggle('fige', d.fige); fond.classList.toggle('oui', !d.fige); fond.querySelector('small').textContent = etat(!d.fige); });
    const m = el('div', 'po-mu cc', tuile(wifi, 'Wi-Fi', L(net ? ['Connecté', 'Connected'] : ['Hors ligne', 'Offline']), net), fond, el('label', 'cc-l', el('b', '', L(['Écran', 'Display'])), i)); m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', L(['Centre de contrôle', 'Control Centre'])); return m;
  };
  /* Spotlight : une application, ou directement une de ses pages */
  const spotlight = d => {
    const i = el('input'), l = el('div', 'sp-l'), sans = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), tout = [...P, ...(coque ? [TER] : [])].flatMap(p => p === TER ? [{ p, t: 'Terminal', s: 'zsh' }] : [{ p, t: L(p.t), s: p.s }, ...pages(p.id).filter(v => v !== VRAIES[p.id].web).map(v => ({ p, v, t: nomEcran(p.id, v), s: L(p.t) }))]);
    const cherche = () => { const q = sans(i.value.trim()), r = tout.filter(r => q ? sans(r.t + ' ' + r.s).includes(q) : !r.v).sort((a, b) => !sans(a.t).startsWith(q) - !sans(b.t).startsWith(q)).slice(0, 7); l.replaceChildren(...r.map(r => { const b = bt('', signe(r.p), () => { d.cherche(false); d.ouvre(r.p.id, r.v); }); b.append(el('b', '', r.t), el('small', '', r.s)); return b; })); };
    i.type = 'text'; i.placeholder = L(['Recherche Spotlight', 'Spotlight Search']); i.setAttribute('aria-label', L(['Chercher une application ou une page', 'Search for an app or a page'])); i.autocomplete = 'off'; i.spellcheck = false; i.oninput = cherche; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); l.querySelector('button')?.click(); } if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); l.querySelector('button')?.focus({ preventScroll: true }); } }; cherche();
    l.addEventListener('keydown', e => { const q = [...l.children], n = q.indexOf(document.activeElement) + ({ ArrowDown: 1, ArrowUp: -1 }[e.key] || 0); if (!/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); (q[n] || i).focus({ preventScroll: true }); });
    const s = el('div', 'po-sp', el('div', 'sp-b', el('label', '', svg(I.loupe), i), l)); s.addEventListener('click', e => { if (e.target === s) d.cherche(false); }); return s;
  };
  /* Rabat, maintenant : la hauteur du soleil et la phase de la lune sont calculées. Le Maroc vit à l'heure de Greenwich toute l'année ; les navigateurs plus anciens ne le savent pas encore. */
  const rabat = (t = Date.now()) => {
    const J = t / 864e5 - 10957.5, r = Math.PI / 180, g = (357.529 + .98560028 * J) * r, q = 280.459 + .98564736 * J, l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * r, e = 23.439 * r, de = Math.asin(Math.sin(e) * Math.sin(l)), eq = ((q - Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / r) % 360 + 540) % 360 - 180, midi = 12 + (6.84 - eq) / 15, a = 34.02 * r;
    const demi = Math.acos((Math.sin(-.833 * r) - Math.sin(a) * Math.sin(de)) / (Math.cos(a) * Math.cos(de))) / r / 15, haut = h => Math.asin(Math.sin(a) * Math.sin(de) + Math.cos(a) * Math.cos(de) * Math.cos((h - midi) * 15 * r)) / r, h = t / 36e5 % 24;
    return { h, haut, leve: midi - demi, couche: midi + demi, lune: ((J - 5.26) / 29.530588853 % 1 + 1) % 1 };
  };
  const hm = h => { const m = Math.round(h * 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  /* la vraie météo de Rabat, demandée une fois par demi-heure à Open-Meteo. Sans réponse, le widget montre le ciel calculé. */
  const NUAGE = 'M7 20a4.300 4.300 0 0 1-.500-8.570A5.800 5.800 0 0 1 17.700 13 3.550 3.550 0 0 1 17.400 20z', LUNE = '<path fill="#fff" d="M18.800 14.600A7.700 7.700 0 1 1 9.600 5.200a6.200 6.200 0 0 0 9.200 9.400z"/><path fill="#fff" d="m17 3.500.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>', SOLEIL = '<g stroke="#ffd84a" stroke-width="2"><circle cx="12" cy="12" r="4.300" fill="#ffd84a"/><path d="M12 2.800v2M12 19.200v2M2.800 12h2M19.200 12h2M5.500 5.500l1.400 1.400M17.100 17.100l1.400 1.400M5.500 18.500l1.400-1.400M17.100 6.900l1.400-1.400"/></g>', gouttes = c => `<path fill="#fff" d="${NUAGE}" transform="translate(0 -4.500)"/><path stroke="${c}" stroke-width="2" d="m8.500 18-1 3M12.500 18l-1 3M16.500 18l-1 3"/>`;
  const TEMPS = [[0, ['Ciel dégagé', 'Clear'], n => n ? LUNE : SOLEIL], [1, ['Plutôt dégagé', 'Mostly clear'], n => n ? LUNE : SOLEIL], [2, ['Quelques nuages', 'Partly cloudy'], n => `<g transform="translate(9 -1) scale(.62)">${n ? LUNE : SOLEIL}</g><path fill="#fff" d="${NUAGE}"/>`], [3, ['Couvert', 'Overcast'], () => `<path fill="#fff" d="${NUAGE}" transform="translate(0 -2)"/>`], [48, ['Brouillard', 'Fog'], () => `<path fill="#fff" d="${NUAGE}" transform="translate(0 -5)"/><path stroke="#fff" stroke-width="1.800" d="M5 18h14M7.500 21.300h9"/>`], [57, ['Bruine', 'Drizzle'], () => gouttes('#9fd0ff')], [67, ['Pluie', 'Rain'], () => gouttes('#6db8ff')], [77, ['Neige', 'Snow'], () => gouttes('#fff')], [82, ['Averses', 'Showers'], () => gouttes('#6db8ff')], [86, ['Neige', 'Snow'], () => gouttes('#fff')], [99, ['Orage', 'Thunderstorm'], () => `<path fill="#fff" d="${NUAGE}" transform="translate(0 -4.500)"/><path fill="#ffd84a" d="m12.500 14-3.500 5h2.600l-1.100 4 4-5.500h-2.700l1.700-3.500z"/>`]];
  const temps = c => TEMPS.find(t => c <= t[0]) || TEMPS[3]; let meteo = null, demande = 0;
  const lisMeteo = async () => {
    if (Date.now() - Math.max(meteo?.t || 0, demande) < 18e5) return; demande = Date.now();
    try { const m = JSON.parse(sessionStorage.getItem('meteo-rabat')); if (m && Date.now() - m.t < 18e5) meteo = m; } catch {}
    if (!meteo || Date.now() - meteo.t >= 18e5) try {
      const j = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=34.02&longitude=-6.84&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&forecast_hours=7&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=GMT', { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout?.(7000) })).json(), a = j.current, H = j.hourly, n = Math.round, m = { t: Date.now(), d: n(a.temperature_2m), c: a.weather_code, j: a.is_day, h: H.time.slice(1, 7).map((h, i) => [h.slice(11, 13), H.weather_code[i + 1], H.is_day[i + 1], n(H.temperature_2m[i + 1])]) };
      m.x = Math.max(n(j.daily.temperature_2m_max[0]), m.d); m.n = Math.min(n(j.daily.temperature_2m_min[0]), m.d); if (![m.d, m.c, m.x, m.n, ...m.h.map(v => v[3])].every(Number.isFinite) || m.h.length < 6) return; meteo = m;
      try { sessionStorage.setItem('meteo-rabat', JSON.stringify(m)); } catch {}
    } catch { return; }
    boite.querySelector('.mo-w.ciel')?.replaceWith(ciel());
  };
  const FLECHE = '<path d="M21 3 3 10.500l7.500 3L13.500 21z" fill="currentColor" stroke="none"/>';
  const ciel = () => {
    if (meteo && Date.now() - meteo.t < 72e5) {
      const m = meteo, [, nom, dessin] = temps(m.c), w = lienVers('mo-w ciel temps ' + (m.j ? 'jour' : 'nuit') + (m.c > 2 ? ' gris' : ''), 'https://open-meteo.com/', L(['Météo à Rabat : ', 'Weather in Rabat: ']) + m.d + '°, ' + L(nom) + '. Open-Meteo');
      w.append(el('div', '', el('b', '', 'Rabat', svg(FLECHE), el('small', '', 'Open-Meteo')), el('strong', '', m.d + '°')), el('div', 'dt', svg(dessin(!m.j)), el('b', '', L(nom)), el('b', '', `↑ ${m.x}° ↓ ${m.n}°`)), el('div', 'hs', ...m.h.map(([h, c, j, v]) => el('span', '', el('i', '', h + (fr() ? ' h' : ':00')), svg(temps(c)[2](!j)), el('b', '', v + '°')))));
      return w;
    }
    /* sans météo : l'heure de Rabat, la lune et le soleil, redessinés chaque minute */
    const r = rabat(), y = h => 27 - r.haut(h) * .3, nuit = r.haut(r.h) < -.8, bord = nuit && r.haut(r.h) > -7, k = Math.cos(r.lune * 2 * Math.PI), c = r.lune < .5, X1 = 312, trait = (a, b) => 'M' + Array.from({ length: 49 }, (_, i) => a + (b - a) * i / 48).map(h => (h / 24 * X1).toFixed(1) + ' ' + y(h).toFixed(1)).join('L');
    const astre = nuit ? svg(`<circle cx="12" cy="12" r="9" fill="#ffffff2e"/><path fill="#fff" d="M12 3a9 9 0 0 ${c ? 1 : 0} 0 18A${(9 * Math.abs(k)).toFixed(2)} 9 0 0 ${(k > 0) === c ? 0 : 1} 12 3"/>`) : svg('<circle cx="12" cy="12" r="5" fill="#ffd84a"/><path stroke="#ffd84a" d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>');
    const cv = svg(`<path d="${trait(0, 24)}" stroke="#ffffff47" stroke-width="2.500"/><path d="${trait(r.leve, r.couche)}" stroke="#fff" stroke-width="2.500"/><path d="M0 27H${X1}" stroke="#ffffff3d" stroke-width="1"/><circle cx="${(r.h / 24 * X1).toFixed(1)}" cy="${y(r.h).toFixed(1)}" r="8" fill="${nuit ? '#ffffff2b' : '#ffd84a55'}"/><circle cx="${(r.h / 24 * X1).toFixed(1)}" cy="${y(r.h).toFixed(1)}" r="4" fill="${nuit ? '#fff' : '#ffd84a'}"/>`); cv.setAttribute('viewBox', '0 0 312 54');
    const w = el('div', 'mo-w ciel ' + (nuit ? bord ? 'bord' : 'nuit' : 'jour'), el('div', '', el('b', '', 'Rabat', svg(FLECHE)), el('strong', '', hm(Math.floor(r.h * 60) / 60))), el('div', 'dt', astre, el('b', '', L(nuit ? bord ? r.h < 12 ? ['Aube', 'Dawn'] : ['Crépuscule', 'Dusk'] : ['Nuit', 'Night'] : ['Jour', 'Day'])), el('b', '', `↑ ${hm(r.leve)} ↓ ${hm(r.couche)}`)), cv); return w;
  };
  /* les widgets du bureau : le ciel de Rabat, GitHub et ses langages (data/github.json), le mois, et ce que le visiteur a déjà ouvert */
  const pc = () => fr() ? ' %' : '%', SUIVIES = ['exam-ai', 'mes-depenses', 'entretien', 'nez'], vues = (d, id) => { const l = pages(id); return Math.round(l.filter(v => d.vus?.[id]?.has(v)).length / l.length * 100); };
  let git = null; const widgets = d => {
    const jour = new Date(), J = o => new Intl.DateTimeFormat(fr() ? 'fr-FR' : 'en-GB', o).format(jour), n = new Date(jour.getFullYear(), jour.getMonth() + 1, 0).getDate(), deb = (new Date(jour.getFullYear(), jour.getMonth(), 1).getDay() + 6) % 7;
    const cal = el('div', 'mo-w cal', el('b', '', J({ month: 'long' })), el('div', '', ...(fr() ? 'LMMJVSD' : 'MTWTFSS').split('').map(c => el('i', '', c)), ...Array.from({ length: deb }, () => el('span')), ...Array.from({ length: n }, (_, i) => el('span', i + 1 === jour.getDate() ? 'jour' : (i + deb) % 7 > 4 ? 'we' : '', String(i + 1))))), w = lienVers('mo-w git', 'https://github.com/seyidmedsalem', 'GitHub'), lg = lienVers('mo-w lg', 'https://github.com/seyidmedsalem?tab=repositories', L(['Langages de mes dépôts publics', 'Languages of my public repositories']));
    const montre = g => { const l = g.days.slice(-182), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 439 116'); s.innerHTML = l.map(([, v], i) => `<rect x="${Math.floor(i / 7) * 17}" y="${i % 7 * 17}" width="14" height="14" rx="3.500" fill="${v ? ['#ffffff73', '#ffffffa6', '#ffffffd4', '#fff'][v > 9 ? 3 : v > 5 ? 2 : v > 2 ? 1 : 0] : '#ffffff1c'}"/>`).join('');
      w.replaceChildren(el('b', '', svg(GIT), 'GitHub', el('i', 'po-sac')), s, el('small', '', g.total + L([' contributions en un an', ' contributions in a year']))); lg.replaceChildren(el('b', '', L(['Langages', 'Languages'])), ...g.languages.map(([k, v]) => el('span', '', el('i', '', v + pc()), k))); };
    if (git) montre(git); else fetch('data/github.json').then(r => r.json()).then(g => { git = g; montre(g); }).catch(() => {});
    const an = el('div', 'mo-w an', ...SUIVIES.map(id => { const b = bt('', svg('<circle cx="32" cy="32" r="28"/><circle class="v" cx="32" cy="32" r="28" pathLength="100"/>', 64), () => d.ouvre(id)); b.dataset.a = id; b.append(icone(id), el('small')); return b; }));
    d.anneaux = () => { for (const b of an.children) { const v = vues(d, b.dataset.a); b.style.setProperty('--v', v); b.classList.toggle('vu', v > 0); b.lastChild.textContent = v ? v + pc() : ''; b.setAttribute('aria-label', L(NOMS[b.dataset.a]) + ' : ' + v + L([' % des pages ouvertes', ' % of pages opened'])); } }; d.anneaux(); lisMeteo();
    return el('div', 'mo-ws', ciel(), w, lg, cal, an);
  };
  const papier = () => el('div', 'mo-fond', el('i'));
  const bureau = d => {
    if (!actif(d)) {   /* au repos, le Mac montre une vraie application dans sa fenêtre ; la toucher fait entrer dedans */
      const sc = el('div', 'po-scene'); sc.inert = true;
      return el('div', 'po-bureau vivant', papier(), sc, bt('po-voir', '', () => { d.ouvre((demo.p || P[0]).id); grandir(d, true); }, L(X.projets)), dock(d));
    }
    const cv = lienVers('po-fi', CV, 'CV (PDF)', mini(), el('span', '', 'CV Seyid.pdf')), dos = bt('po-fi', svg(SIGNES.dossier, 48), () => d.ouvre('finder'), L(X.projets)); dos.append(el('span', '', L(X.projets))); return el('div', 'po-bureau', papier(), widgets(d), el('div', 'po-fis', dos, cv), dock(d));
  };
  /* tout ce que le Mac sait faire de ses fenêtres */
  const interieur = d => {
    d.fen = new Map(); d.ordre = []; d.mini = new Map(); d.etat = {}; d.finder = true; const sol = () => d.ui.querySelector('.po-bureau'), icone1 = id => d.ui.querySelector(`.po-dock [data-f="${id}"]`), front = () => d.ordre.filter(k => !d.mini.has(k)).at(-1) || null;
    const cree = id => { const w = d.etat[id] ??= (() => { const n = d.ordre.length - 1; return { id, dx: id === 'finder' ? 0 : (n % 4) * 26 - 26, dy: id === 'finder' ? 0 : (n % 4) * 12 }; })(); w.el = fenetre(d, w, true); d.fen.set(id, w); pose(d, w); sol().querySelector('.po-dock').before(w.el); w.regle?.(); return w; };
    const maj = () => { const k = front(), avant = d.app; d.app = k && projet(k) ? k : null; d.ordre.forEach((id, i) => { const w = d.fen.get(id); if (!w) return; w.el.style.zIndex = i + 1; w.el.classList.toggle('avant', id === k); }); const b = sol(); b.classList.toggle('occupe', !!k); b.classList.toggle('plein', !!(k && d.fen.get(k)?.plein)); for (const q of b.querySelectorAll('.po-dock [data-f]')) q.classList.toggle('ici', d.ordre.includes(q.dataset.f)); d.barre(); d.anneaux?.(); return avant; };
    d.barre = () => { const v = d.ui.querySelector('.po-m'), n = barreMac(d, actif(d) ? front() : demo.p?.id, actif(d)); d.menu = null; d.ui.querySelectorAll('.po-mu').forEach(m => m.remove()); v ? v.replaceWith(n) : d.ui.append(n); loge(d); };
    d.rend = () => {
      const vif = actif(d); d.fen.clear(); d.expo = false; d.el.setAttribute('aria-label', 'Mac'); d.touche.setAttribute('aria-label', L(X.agrandir) + ' (Mac)'); taille(d); d.ui.replaceChildren(bureau(d)); d.ui.classList.toggle('vif', vif);
      if (vif) { d.ordre.forEach(k => { const w = cree(k); if (d.mini.has(k)) { w.el.style.visibility = 'hidden'; w.el.inert = true; range(k, d.mini.get(k)); } }); maj(); } else { d.app = null; const q = demo.p; demo.p = null; d.barre(); if (q) joue(q); }
    };
    d.ouvre = (id, page) => {
      ici = d; const neuf = !d.ordre.includes(id); if (projet(id) && page) (d.vues[id + ':web'] = page); d.ordre = d.ordre.filter(k => k !== id).concat(id); const w = d.fen.get(id);
      if (actif(d) && sol()) {
        if (d.expo) d.mission(false); if (d.mini.has(id)) { revient(id); if (page) w.e.va(page); }
        else if (!w) { const n = cree(id); maj(); if (mvt()) { n.el.animate([{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }], { duration: 230, easing: 'cubic-bezier(.2,.9,.3,1)' }); if (neuf) saute(icone1(id)); } } else { maj(); if (page) w.e.va(page); }
        if (id === 'terminal') { if (d.ui.dataset.clavier || souris.matches) ecrire(); } else if (d.ui.dataset.clavier) d.fen.get(id).el.querySelector('.fi-g button,.apj-z,button')?.focus({ preventScroll: true });
      }
      if (projet(id)) { apercu(projet(id)); requete('GET /projets/' + id, '200'); }
    };
    const ote = id => { if (id === 'terminal') { A.term.hist.length = 0; A.term.accueil(); } d.ordre = d.ordre.filter(k => k !== id); d.mini.delete(id); d.fen.get(id)?.el.remove(); d.fen.delete(id); delete d.etat[id]; d.ui.querySelector(`.k-mini[data-m="${id}"]`)?.remove(); };
    d.ferme = id => { const w = d.fen.get(id); if (!w) return; if (projet(id)) { demo.p = projet(id); demo.libre = Date.now() + 6000; } const fin = () => { ote(id); maj(); d.jette?.(1); if (d.ui.dataset.clavier) icone1(id)?.focus({ preventScroll: true }); }; if (mvt()) { const a = w.el.animate([{}, { opacity: 0, scale: .96 }], { duration: 120 }); a.onfinish = a.oncancel = fin; } else fin(); };
    d.vide = () => { const n = d.ordre.length; [...d.ordre].forEach(ote); maj(); if (n) d.jette?.(n); };
    d.pleine = id => { const w = d.fen.get(id); if (!w) return; const f = w.el, a = place(d, f); w.plein = !w.plein; pose(d, w); f.style.zIndex = d.ordre.indexOf(id) + 1; maj(); if (mvt()) { const b = place(d, f); f.animate([{ transformOrigin: '0 0', transform: `translate(${a[0] - b[0]}px,${a[1] - b[1]}px) scale(${a[2] / b[2]},${a[3] / b[3]})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.8,.2,1)' }); } reprend(id); };
    const reprend = id => { if (id === 'terminal' && souris.matches && front() === id) ecrire(); };   /* le Terminal devant écoute le clavier, comme un vrai */
    const range = (id, im) => { const b = bt('k-mini', el('span', 'po-ic', im, id === 'finder' ? null : signe(projet(id) || TER)), () => d.ouvre(id), L(X.ouvrir) + nomF(id)); b.dataset.m = id; b.append(el('span', '', nomF(id))); d.ui.querySelector('.po-dock .k-cv').before(b); return b; };
    d.reduit = id => { const w = d.fen.get(id); if (!w || d.mini.has(id)) return; const im = cliche(w.el), A = place(d, w.el); d.mini.set(id, im); const b = range(id, im), B = place(d, b.firstChild); w.el.style.visibility = 'hidden'; w.el.inert = true; maj(); if (d.ui.dataset.clavier) b.focus({ preventScroll: true }); if (!mvt()) return; b.firstChild.style.opacity = 0; genie(d, im, A, B).then(() => { b.firstChild.style.opacity = ''; }); };
    const revient = id => { const w = d.fen.get(id), im = d.mini.get(id), b = d.ui.querySelector(`.k-mini[data-m="${id}"]`), B = b && place(d, b.firstChild), A = place(d, w.el), fin = () => { w.el.style.visibility = ''; w.el.inert = false; reprend(id); }; d.mini.delete(id); b?.remove(); maj(); if (mvt() && B) genie(d, im, A, B, true).then(fin); else fin(); };
    /* Mission Control : toutes les fenêtres côte à côte, on en choisit une */
    d.mission = oui => { const l = d.ordre.filter(k => !d.mini.has(k)); if (oui && !l.length) return; d.expo = oui; sol().classList.toggle('expo', oui); const n = Math.ceil(Math.sqrt(l.length)), r = Math.ceil(l.length / n), W = d.U * .94 / n, H = (d.H - d.m - 40) / r; l.forEach((k, i) => { const w = d.fen.get(k), f = w.el, c = cadre(d, k, w.plein), s = Math.min(1, W * .9 / c.w, (H - 40) * .92 / c.h), der = Math.floor(i / n) === r - 1 ? (n - (l.length - n * (r - 1))) * W / 2 : 0; if (!oui) { f.style.transform = ''; return; } f.dataset.nom = nomF(k); f.style.setProperty('--s', 1 / s); f.style.transform = `translate(${(d.U * .03 + W * (i % n + .5) + der - w.xy[0] - c.w / 2).toFixed(1)}px,${(d.m + 14 + H * (Math.floor(i / n) + .5) - w.xy[1] - c.h / 2).toFixed(1)}px) scale(${s.toFixed(3)})`; }); };
    d.cherche = oui => { const s = d.ui.querySelector('.po-sp'); if (!oui) { s?.remove(); return; } if (s) return; d.fermeMenu(); const n = spotlight(d); d.ui.append(n); n.querySelector('input').focus({ preventScroll: true }); };
    d.apropos = id => {
      d.ui.querySelector('.mo-ap')?.remove(); const p = id && projet(id), ferme = () => a.remove(), a = el('div', 'mo-ap', feux(ferme, ferme, ferme), p ? signe(p) : el('i', 'po-sac'), el('b', '', p ? L(p.t) : 'Seyid Ahmedsalem Cheikh'), el('p', '', p ? p.s : L(['Développeur Full-Stack', 'Full-Stack developer'])), p ? el('p', '', d.note(p).split(' · ')[0]) : null, p ? null : lienVers('mo-bt', CV, 'CV (PDF)', L(['Plus d\'infos…', 'More info…'])));
      a.setAttribute('role', 'dialog'); a.setAttribute('aria-label', L(['À propos', 'About'])); a.ferme = ferme; d.ui.append(a); if (d.ui.dataset.clavier) a.querySelector('button').focus({ preventScroll: true });
    };
    /* toucher une fenêtre la met devant ; dans Mission Control, elle est choisie */
    d.ui.addEventListener('pointerdown', e => { const f = e.target.closest('.po-f'), id = f?.dataset.f; if (!actif(d) || d.expo || !id || front() === id || e.target.closest('.po-feux')) return; d.ordre = d.ordre.filter(k => k !== id).concat(id); maj(); }, true);
    d.ui.addEventListener('click', e => { if (!d.expo || e.target.closest('.po-m,.po-mu,.po-dock')) return; e.stopPropagation(); e.preventDefault(); const id = e.target.closest('.po-f')?.dataset.f; d.mission(false); if (id) { d.ordre = d.ordre.filter(k => k !== id).concat(id); maj(); } }, true);
    d.ui.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !actif(d) || d.fige || !mvt()) return; const u = d.ui.getBoundingClientRect(), i = d.ui.querySelector('.mo-fond i'); if (!i) return; i.style.setProperty('--x', ((e.clientX - u.left) / u.width * 100).toFixed(1) + '%'); i.style.setProperty('--y', ((e.clientY - u.top) / u.height * 100).toFixed(1) + '%'); });
    d.replace = () => d.fen.forEach(w => { const z = w.el.style.zIndex, v = w.el.style.visibility; pose(d, w); w.el.style.zIndex = z; w.el.style.visibility = v; });
  };
  /* la lumière que l'écran jette sur le clavier, selon l'application ouverte */
  const LUEURS = { nuit: [.25, .42, .95], 'exam-ai': [.46, .28, 1], 'mes-depenses': [.10, .74, .46], entretien: [.05, .60, .84], nez: [.44, .48, .95], dari: [.26, .36, 1], pharmacie: [.08, .72, .36], tournoi: [.16, .70, .34] };
  const joue = (p, bouge) => {
    const sc = mac.ui.querySelector('.po-scene'); if (!sc || !p || (demo.p === p && sc.firstChild)) return;
    demo.p = p; const w = { id: p.id, dx: 0, dy: 0 }; w.el = fenetre(mac, w, false); w.el.classList.add('avant'); sc.replaceChildren(w.el); pose(mac, w); mac.barre();
    const b = mac.ui.querySelector(`.po-dock [data-p="${p.id}"]`); mac.ui.querySelector('.po-voir').setAttribute('aria-label', L(X.ouvrir) + L(p.t)); mac.ui.querySelectorAll('.po-dock [data-f]').forEach(q => q.classList.toggle('ici', q === b));
    if (bouge && mvt() && b) { w.el.animate([{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }); saute(b); }
  };
  const VRAIS = P.filter(p => p.vrai), autre = p => VRAIES[p.id].veille || VRAIES[p.id].debut;
  const prepare = p => [VRAIES[p.id].web || VRAIES[p.id].debut, autre(p)].forEach(v => { new Image().src = IA + p.id + '/' + v + '.webp'; });
  /* premier regard : le Mac démarre pendant qu'il s'ouvre, comme un vrai, puis l'application part vers l'iPhone */
  const demarre = () => {
    if (demo.vu || attente || mac.app || mac.grand || tel.grand || transfert || sans3D()) return;
    demo.vu = true; prepare(VRAIS[0]); demo.libre = Date.now() + 9200; if (!mvt()) return apercu(VRAIS[0]);
    const b = el('i', 'po-boot', el('i'), el('b')); mac.el.querySelector('.po-reflet').before(b); DESERT.eclaire?.(5.1, .55); setTimeout(() => { b.remove(); if (mac.app || demo.p) return; envoie(VRAIS[0], 620); }, 1400);
  };
  const avance = () => {
    if (document.hidden || mac.app || mac.grand || tel.grand || transfert || sans3D() || !visible() || !DESERT.pileOuverte || DESERT.tenu) return;
    if (!demo.vu) return demarre();
    if (Date.now() < demo.libre || !mvt() || mac.ui.matches(':focus-within') || mac.ui.querySelector('.po-dock:hover')) return;
    const p = VRAIS[(VRAIS.indexOf(demo.p) + 1) % VRAIS.length]; demo.libre = Date.now() + 6400; tape(L(p.t)); envoie(p, 950); prepare(VRAIS[(VRAIS.indexOf(p) + 1) % VRAIS.length]);
  };
  const LAMPE = () => el('i', 'po-rond', svg('<path fill="currentColor" stroke="none" d="M7.600 2.800h8.800v2.400H7.600zM7.600 6.600h8.800v.8c0 1.700-1.900 2.600-1.900 4.600v8a1.200 1.200 0 0 1-1.200 1.200h-2.600A1.200 1.200 0 0 1 9.500 20v-8c0-2-1.900-2.900-1.900-4.600zM12 11.300a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/>')), PHOTO = () => el('i', 'po-rond b', svg('<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M9.100 4.800h5.800l1.300 2.100h2.700A2.100 2.100 0 0 1 21 9v8.200a2.100 2.100 0 0 1-2.100 2.100H5.100A2.100 2.100 0 0 1 3 17.200V9a2.100 2.100 0 0 1 2.100-2.100h2.700zM12 8.700a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zm0 1.500a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400z"/>'));
  const verrou = el('div', 'po-veille');
  verrou.setAttribute('aria-hidden', 'true');
  let cibleTel, delai, depart, montree, trajet = 0;
  /* l'application s'ouvre sur le Mac, puis s'envole vers l'iPhone ; sans mouvement, elle y est tout de suite */
  const envoie = (p, attend) => {
    if (!mvt() || !window.DESERT?.envole || sans3D() || mac.app) return apercu(p);
    clearTimeout(delai); clearTimeout(depart); DESERT.envole(); const n = ++trajet, V = VRAIES[p.id], im = v => { const i = new Image(); i.alt = ''; i.src = IA + p.id + '/' + v + '.webp'; return i; }, web = im(V.web || V.debut), vue = im(autre(p));
    cibleTel = p; joue(p, true); tel.touche.setAttribute('aria-label', L(X.ouvrir) + L(p.t) + ' (iPhone)');
    depart = setTimeout(() => Promise.all([web, vue].map(i => i.decode())).catch(() => 0).then(() => {
      if (n !== trajet) return; const de = mac.ui.querySelector('.po-scene .apj-ecran'); if (transfert || !de || !DESERT.envole({ de, web, tel: vue, lueur: LUEURS[p.id] || LUEURS.nuit, ms: 1050, fini: () => { if (n === trajet) apercu(p, true); } })) return apercu(p);
      montree = null; verrou.classList.add('dort');   /* l'iPhone s'endort, puis s'allume quand l'application se pose */
    }), attend);
  };
  const apercu = (p, arrivee) => {
    clearTimeout(delai); clearTimeout(depart); trajet++; window.DESERT?.envole?.();
    cibleTel = montree = p; if (p && !mac.app) joue(p, true);
    const pastille = el('div', 'po-notif');
    if (p) {
      const ic = signe(p);
      pastille.dataset.p = p.id;
      pastille.append(ic, el('b', '', L(p.t)), el('small', '', p.s));
      tel.touche.setAttribute('aria-label', L(X.ouvrir) + L(p.t) + ' (iPhone)');
    } else {
      tel.touche.setAttribute('aria-label', L(X.agrandir) + ' (iPhone)');
    }
    const bas = el('span', 'po-dever', transfert ? L(['Déposer', 'Drop here']) : p ? L(X.ouvrir).trim() : P.length + ' ' + L(X.projets).toLowerCase(),
      svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'));
    const reel = p?.vrai && !transfert, ec = reel && el('img', 'po-vue');
    if (ec) { ec.src = IA + p.id + '/' + autre(p) + '.webp'; ec.alt = ''; ec.width = 640; ec.height = 1391; }
    verrou.classList.remove('dort'); verrou.classList.toggle('reel', !!reel);
    verrou.replaceChildren(...(ec ? [ec, ...(VRAIES[p.id].barre ? [barreTel()] : [])] : [el('div', 'po-date', dateLocale()), el('b', 'po-h', heure()), ...(p ? [pastille] : []), ...(p || transfert ? [bas] : [LAMPE(), PHOTO()])]));
    if (ec && mvt() && !tel.grand && !arrivee) ec.animate([{ transform: 'scale(.3) translateY(40%)', opacity: 0, borderRadius: '90px' }, { transform: 'none', opacity: 1, borderRadius: '46px' }], { duration: 480, easing: 'cubic-bezier(.2,.85,.25,1)' });
    if (p && !ec && mvt() && !tel.grand && !mac.grand) pastille.animate(
      [{ transform: 'translateY(12px) scale(.92)', opacity: .42 }, { transform: 'none', opacity: 1 }],
      { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const partir = () => {
    clearTimeout(delai);
    delai = setTimeout(() => { demo.libre = Date.now() + 4200; }, 100);
  };
  const ouvrirTel = id => {   /* le téléphone reprend la page où le Mac en était */
    const v = id && mac.vues[id + ':web']?.slice(4); if (id && PAGES[id].p[v] && mac.grand) { tel.vues[id + ':tel'] = v; if (id === 'exam-ai') tel.quiz = mac.quiz && { i: mac.quiz.i, reponses: [...mac.quiz.reponses] }; }
    tel.ouvre(id); grandir(tel, true);
  };
  /* Le clavier du MacBook Air QWERTY, d'après la photo de Seyid. Les touches s'enfoncent quand le visiteur tape sur le sien.
     « deux|signes », « mot|en bas|symbole en haut », « ic|symbole » : js/desert.js les dessine. */
  const TOUCHES = [
    [['Escape', 'mot|esc', 1.5], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 'F|' + (i + 1)]), ['Power', '']],
    [['Backquote', '~|`'], ...'!@#$%^&*()'.split('').map((c, i) => ['Digit' + (i + 1) % 10, c + '|' + (i + 1) % 10]), ['Minus', '_|-'], ['Equal', '+|='], ['Backspace', 'ic|suppr', 1.5]],
    [['Tab', 'ic|tab', 1.5], ...'QWERTYUIOP'.split('').map(c => ['Key' + c, c]), ['BracketLeft', '{|['], ['BracketRight', '}|]'], ['Backslash', '∣|\\']],
    [['CapsLock', 'ic|caps', 1.75], ...'ASDFGHJKL'.split('').map(c => ['Key' + c, c]), ['Semicolon', ':|;'], ['Quote', '"|\''], ['Enter', 'ic|retour', 1.75]],
    [['ShiftLeft', 'ic|maj', 2.25], ...'ZXCVBNM'.split('').map(c => ['Key' + c, c]), ['Comma', '<|,'], ['Period', '>|.'], ['Slash', '?|/'], ['ShiftRight', 'ic|maj', 2.25]],
    [['Fn', 'fn|'], ['ControlLeft', 'mot|control|ctrl'], ['AltLeft', 'mot|option|alt'], ['MetaLeft', 'mot|command|cmd', 1.25], ['Space', '', 5], ['MetaRight', 'mot|command|cmd', 1.25], ['AltRight', 'mot|option|alt'], ['ArrowLeft', 'fl|g'], ['ArrowUp', 'fl|h'], ['ArrowRight', 'fl|d']]
  ];
  const DOIGTS = {}; TOUCHES.forEach(l => l.forEach(([c, t]) => { if (/^[A-Z]$/.test(t)) DOIGTS[t] = c; })); DOIGTS[' '] = 'Space';
  /* la place de chaque touche, en pixels d'un clavier de 855 × 345 : js/desert.js les met en relief */
  const touches = (() => {
    const u = 855 / 14.5, l = [];
    TOUCHES.forEach((r, k) => {
      const y = k * 57.5 + 2.9, h = 51.7; let x = 0;
      r.forEach(([c, n, w = 1]) => { const q = [x + 2.9, w * u - 5.8], bas = [y + h / 2 + .7, h / 2 - .7];
        if (c === 'ArrowUp') l.push([c, q[0], y, q[1], h / 2 - .7, n], ['ArrowDown', q[0], bas[0], q[1], bas[1], 'fl|b']);
        else if (/^Arrow/.test(c)) l.push([c, q[0], bas[0], q[1], bas[1], n]);
        else l.push([c, q[0], y, q[1], h, n]); x += w * u; });
    });
    return l;
  })();
  const frappe = (code, tient) => window.DESERT?.clavier?.(code, tient);
  let dactylo; const tape = mot => { clearInterval(dactylo); if (!mvt()) return; const l = [...mot.normalize('NFD').replace(/[^A-Za-z ]/g, '').toUpperCase()]; dactylo = setInterval(() => { const c = l.shift(); if (!c) return clearInterval(dactylo); frappe(DOIGTS[c]); }, 85); };
  addEventListener('keydown', e => { if (/^[A-Za-z0-9]+$/.test(e.code) && mvt() && visible()) frappe(e.code, true); }, { passive: true });
  addEventListener('keyup', e => frappe(e.code, false), { passive: true });
  const fabrique = genre => {
    const d = { genre, app: null, grand: false, k: 0, el: el('div', genre) }, mac = genre === 'mac'; d.ui = el('div', 'po-ui'); d.touche = bt('po-t', '', () => {
      if (mac && !prefereTel()) grandir(d, true);
      else ouvrirTel(mac ? null : cibleTel?.id);
    });
    if (mac) d.el.append(el('div', 'mac-lid', el('div', 'mac-dos', el('i')), el('div', 'mac-ecran', d.ui, el('i', 'mac-cam'), el('i', 'po-reflet'))), el('div', 'mac-socle', el('div', 'mac-dessus'), el('div', 'mac-avant')));
    else d.el.append(el('i', 'tel-dos'), el('i', 'tel-dos b'), el('i', 'tel-dos c'), el('div', 'tel-face', d.ui, el('i', 'tel-ile', el('b')), el('i', 'po-reflet')));
    (mac ? d.el.querySelector('.mac-ecran') : d.el.lastChild).append(d.touche); d.el.setAttribute('role', 'group');
    d.lid = d.el.querySelector('.mac-lid'); d.vues = {}; d.haut = {}; d.fil = {};
    d.fermeMenu = () => { if (!d.menu) return false; const { b, m } = d.menu; d.menu = null; if (m.contains(document.activeElement)) b.focus({ preventScroll: true }); m.remove(); b.setAttribute('aria-expanded', 'false'); return true; };
    d.note = p => { p ??= P.find(p => p.id === d.app); return L(p.id === 'exam-ai' && /question$/.test(d.vues['exam-ai:' + (mac ? 'web' : 'tel')]) ? ['QCM de démonstration', 'Demo quiz'] : p.vrai === 2 ? d.vues['nez:web'] === 'web-resultats' && mac ? X.uci : X.simu : X.capt) + ' · ' + p.s; };
    if (mac) { interieur(d); return d; }
    const icone1 = id => d.ui.querySelector(`.po-i [data-p="${id}"]`);
    d.ouvre = id => {
      const p = P.find(p => p.id === id); ici = d; const b = icone1(id), q = b?.firstChild.getBoundingClientRect(), u = d.ui.getBoundingClientRect(); d.app = id; d.rend(true);
      if (mvt() && q?.width && d.grand) { const k = d.ui.offsetWidth / u.width; d.ui.querySelector('.po-f').animate([{ transform: `translate(${(q.left + q.width / 2 - u.left - u.width / 2) * k}px,${(q.top + q.height / 2 - u.top - u.height / 2) * k}px) scale(${q.width / u.width},${q.height / u.height})`, borderRadius: '70px', opacity: .4 }, { opacity: 1, offset: .35 }, { transform: 'none', borderRadius: '44px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }); }
      if (p) requete('GET /projets/' + p.id, '200');
    };
    d.ferme = () => {
      const v = d.app, f = d.ui.querySelector('.po-f'); demo.libre = Date.now() + 6000;
      const fin = () => { if (d.app !== v) return; d.app = null; d.rend(); const b = icone1(v); if (d.ui.dataset.clavier) b?.focus({ preventScroll: true }); if (mvt() && b) { b.firstChild.animate([{ transform: 'scale(1.28)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); d.ui.querySelector('.ip').animate([{ transform: 'scale(1.08)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' }); } };
      const a = mvt() && f && f.animate([{ transform: 'none', borderRadius: '44px' }, { transform: 'scale(.24)', borderRadius: '90px', opacity: 0 }], { duration: 230, easing: 'cubic-bezier(.4,0,.7,.4)' });
      if (a) { a.onfinish = a.oncancel = fin; } else fin();
    };
    d.rend = bouge => {
      const p = P.find(p => p.id === d.app), u = d.ui, foyer = u.contains(document.activeElement) ? [...u.querySelectorAll('button,a,input')].indexOf(document.activeElement) : -1; ici = d; d.menu = null; d.el.setAttribute('aria-label', 'iPhone'); d.touche.setAttribute('aria-label', L(X.agrandir) + ' (iPhone)');
      const x = p && el('div', 'apj apj-' + p.id); if (p) { x.classList.toggle('apj-web', !!VRAIES[p.id].barre); p.f(x, () => {}, d); }
      if (!p) u.replaceChildren(accueilTel(d));
      else { const h = bt('po-home', '', d.ferme, L(X.accueil)); if (bouge) h.classList.add('bat'); u.replaceChildren(el('div', 'po-f plein' + (VRAIES[p.id].sombre ? ' sombre' : ''), x), h); }
      if (foyer >= 0 && !bouge) [...u.querySelectorAll('button,a,input')][foyer]?.focus({ preventScroll: true }); else if (bouge && p && d.ui.dataset.clavier) u.querySelector('.apj-z,.po-home').focus({ preventScroll: true });
      mot.textContent = p ? d.note() : ''; taille(d);
    };
    return d;
  };
  const icone = id => { const i = el('img', 'po-ic'); i.src = IA + id + '/icone.webp'; i.alt = ''; i.width = i.height = 180; return i; }, mot = el('p', 'po-mot');
  const mac = fabrique('mac'), tel = fabrique('tel'), fond = bt('po-fond', '', () => { if (mvt()) croix.animate([{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], { duration: 320, easing: 'ease-out' }); }), croix = bt('po-x', svg('<path d="m7 7 10 10M17 7 7 17"/>'), () => grandir(null)); fond.tabIndex = -1; boite.append(fond, mac.el, tel.el, croix, mot);
  tel.el.querySelector('.tel-face').insertBefore(verrou, tel.touche);
  { const i = tel.el.querySelector('.tel-ile'); let t; ile = mot => { if (tel.grand) return i.classList.remove('vit'); clearTimeout(t); i.classList.add('vit'); i.classList.toggle('dit', !!mot); i.firstChild.textContent = mot; t = setTimeout(() => i.classList.remove('vit', 'dit'), mot ? 1900 : 6000); }; }
  mac.ui.addEventListener('pointerleave', partir);
  mac.ui.addEventListener('focusout', partir);
  tel.el.addEventListener('pointerenter', () => clearTimeout(delai));
  tel.el.addEventListener('pointerleave', partir);
  // Glisser une icône du Mac sur l'iPhone. Aucun fichier ni texte extérieur n'est lu.
  let transfert = null;
  const achever = () => {
    if (!transfert) return;
    transfert = null;
    tel.el.classList.remove('po-recoit');
    apercu(null);
  };
  mac.ui.addEventListener('dragstart', e => {
    const source = e.target.closest('[data-p]');
    if (!source || mac.grand || sans3D() || !e.dataTransfer) { e.preventDefault(); return; }
    transfert = P.find(p => p.id === source.dataset.p);
    if (!transfert) return;
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('application/x-seyid-project', transfert.id);
    apercu(transfert);
    tel.el.classList.add('po-recoit');
  });
  mac.ui.addEventListener('dragend', achever);
  tel.touche.addEventListener('dragover', e => {
    if (!transfert) return;
    e.preventDefault(); e.dataTransfer.dropEffect = 'copy';
  });
  tel.touche.addEventListener('drop', e => {
    if (!transfert) return;
    e.preventDefault();
    const id = transfert.id;
    achever(); ouvrirTel(id);
  });
  // Un reflet suit le pointeur sur le verre, sans boucle de rendu supplémentaire.
  for (const d of [mac, tel]) {
    d.el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !mvt()) return;
      const r = d.ui.getBoundingClientRect();
      d.el.style.setProperty('--reflet-x', (100 * (e.clientX - r.left) / r.width).toFixed(1) + '%');
    });
    d.el.addEventListener('pointerleave', () => d.el.style.removeProperty('--reflet-x'));
  }
  // Le geste part de la barre d'accueil, hors des contrôles des applications.
  let origine;
  tel.ui.addEventListener('pointerdown', e => {
    if (!e.target.closest('.po-home')) return;
    origine = e.clientY;
    e.target.setPointerCapture(e.pointerId);
  });
  tel.ui.addEventListener('pointercancel', () => { origine = null; });
  tel.ui.addEventListener('pointerup', e => {
    if (origine != null && origine - e.clientY > 28 && tel.app && !tel.parti) { tel.parti = true; tel.ferme(); setTimeout(() => { tel.parti = false; }, 400); }
    origine = null;
  });
  const visible = () => root.classList.contains('nogl') || !!window.DESERT && DESERT.pileVue;
  /* la taille du texte suit celle de l'appareil à l'écran : agrandi, il gagne de la place plutôt que de grossir */
  const taille = d => {
    const nu = sans3D(), large = nu ? d.el.clientWidth || 320 : d.genre === 'mac' ? 960 : 340, e = nu ? 1 : d.grand ? d.kg : d.ke || .5;
    if (d.genre === 'mac') {   /* le bureau a autant de points que l'écran affiche de pixels : le texte garde sa vraie taille */
      const vu = large * 914 / 960, U = d.grand || nu ? Math.round(borne(780, vu * e / .92, 1470) / 2) * 2 : 1060;
      if (d.U !== U) { d.U = U; d.H = Math.round(U * 594 / 914); d.m = Math.round(d.H * .035); d.ui.style.cssText = `width:${U}px;height:${d.H}px;--m:${d.m}px;--nuit:${d.ui.style.getPropertyValue('--nuit') || 0}`; d.fen && d.replace(); }
      d.ui.style.transform = `translateZ(0) scale(${(vu / U).toFixed(5)})`; d.el.classList.toggle('etroit', U < 900); d.el.classList.toggle('serre', U < 1140); loge(d);
    } else { const t = Math.max(large / 21, Math.min((d.grand ? 16 : 11) / e, large / 15.500)); d.ui.style.fontSize = t.toFixed(2) + 'px'; d.el.classList.toggle('etroit', large / t < 36); }
    const petit = !d.grand && !nu && (mobile.matches || d.genre === 'tel' || (d.ke || 1) < .36); d.el.classList.toggle('petit', petit); d.ui.inert = petit;
    if (d.genre === 'mac') {
      d.touche.tabIndex = 0;
      d.touche.setAttribute('aria-label', prefereTel() ? L(X.projets) + ' (iPhone)' : L(X.agrandir) + ' (Mac)');
    }
  };
  // Un écran agrandi conserve son contenu, son focus et sa scène lors d'une rotation.
  const dimensionner = d => {
    const H = window.visualViewport?.height || innerHeight, W = innerWidth;
    const cote = d === mac && W >= 900;   /* la croix se range à droite de l'écran quand il y a la place */
    d.kg = d === mac
      ? cote ? Math.min((W - 148) / 960, (H - 28) / 668, 2.2) : Math.min((W - (W < 700 ? 16 : 60)) / 960, (H - (H < 480 ? 40 : 140)) / 668)
      : Math.min((H - (H < 480 ? 20 : 124)) / 712, (W - 40) / 340, 1.25);
    d.el.style.setProperty('--kg', d.kg.toFixed(3)); d.dy = H < 480 || cote ? 0 : d === mac ? 26 : 20; boite.classList.toggle('cote', cote); boite.style.setProperty('--cx', (960 * d.kg / 2).toFixed(0) + 'px');
  };
  let rendu = null;
  const grandir = (d, oui) => {
    const actif = [mac, tel].find(a => a.grand);
    if (actif && (actif !== d || !oui)) {
      [mac, tel].forEach(a => { a.grand = false; a.el.inert = false; a.el.classList.remove('grand'); });
      if (actif === mac && mac.app) { demo.p = P.find(p => p.id === mac.app); demo.libre = Date.now() + 6000; }   /* dehors, le Mac garde la fenêtre sous les yeux */
      root.classList.remove('poste-grand');
      boite.removeAttribute('role'); boite.removeAttribute('aria-modal'); boite.removeAttribute('aria-label');
      actif.rend(); apercu(demo.p);
      if (!oui) {
        const cible = rendu?.isConnected && rendu !== document.body && !rendu.closest('[inert]') ? rendu : titre;
        cible.focus({ preventScroll: true }); rendu = null;
      }
    }
    if (d && oui && !sans3D()) {
      rendu ??= document.activeElement;
      dimensionner(d); mac.el.querySelector('.po-boot')?.remove();   /* ouvert pendant qu'il démarre : il est prêt tout de suite */
      d.grand = true;
      (d === tel ? mac : tel).el.inert = true;
      d.el.classList.add('grand'); root.classList.add('poste-grand');
      boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-label', L(X.projets));
      croix.setAttribute('aria-label', L(X.reduire)); fond.setAttribute('aria-hidden', 'true');
      d.rend();
      ([...(souris.matches ? ['.po-f.avant #cmd'] : []), '.po-f.avant .fi-g button', '.po-f.avant .apj-z', '.po-i button', '.apj-z', '.po-dock button'].map(q => d.ui.querySelector(q)).find(Boolean) || croix).focus({ preventScroll: true });
    }
    window.DESERT?.vit();
  };
  addEventListener('keydown', e => {
    const actif = mac.grand ? mac : tel.grand ? tel : null;
    if (!actif || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { e.stopPropagation(); if (actif.fermeMenu()) return; if (actif === mac) { const a = mac.ui.querySelector('.mo-ap'); if (a) return a.ferme(); if (mac.ui.querySelector('.po-sp')) return mac.cherche(false); if (mac.expo) return mac.mission(false); } grandir(null); return; }
    if (e.key === 'F3' && actif === mac) { e.preventDefault(); return mac.mission(!mac.expo); }
    const saut = { ArrowDown: .12, ArrowUp: -.12, PageDown: .9, PageUp: -.9, ' ': e.shiftKey ? -.9 : .9, Home: -99, End: 99 }[e.key], page = actif.ui.querySelector((actif === mac ? '.po-f.avant ' : '') + '.apj-page.longue');
    if (saut && !e.target.matches?.('input') && !(e.key === ' ' && e.target.matches?.('button,a')) && !e.target.closest?.('.po-mu,.sp-l')) { e.preventDefault(); page?.scrollBy({ top: saut * page.clientHeight, behavior: mvt() ? 'smooth' : 'instant' }); }
    if (e.key !== 'Tab') return;
    const premier = actif.ui.querySelector('button:not(:disabled),a[href],input') || croix;
    if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); croix.focus({ preventScroll: true }); }
    else if (!e.shiftKey && document.activeElement === croix) { e.preventDefault(); premier.focus({ preventScroll: true }); }
  }, true);
  addEventListener('resize', () => {
    for (const d of [mac, tel]) {
      if (d.grand) {
        document.getElementById('projets').scrollIntoView({ behavior: 'instant', block: 'start' });
        dimensionner(d);
      }
      taille(d);
    }
  }, { passive: true });
  boite.addEventListener('keydown', e => { [mac, tel].forEach(d => { if (d.el.contains(e.target)) d.ui.dataset.clavier = '1'; }); }); boite.addEventListener('pointerdown', () => [mac, tel].forEach(d => delete d.ui.dataset.clavier));

  /* ---------- la page ---------- */
  /* un menu ouvert se referme au premier clic ailleurs ; le doigt ne fait défiler que l'application */
  boite.addEventListener('pointerdown', e => { [mac, tel].forEach(d => { if (d.menu && !d.menu.m.contains(e.target) && !d.menu.b.contains(e.target)) d.fermeMenu(); }); }, true);
  boite.addEventListener('touchmove', e => { if ((mac.grand || tel.grand) && e.touches.length === 1 && !e.target.closest?.('.apj-page.longue,.sp-l,.fi-g,.tw')) e.preventDefault(); }, { passive: false });
  const titre = document.querySelector('#p4-h');   /* rien n'est écrit dans cette scène : le titre reste pour les lecteurs d'écran, et reçoit le focus quand on quitte un appareil */
  const raz = () => {
    session++; attente = null; apercu(null);
    total = 0; garde(0); [mac, tel].forEach(d => { d.app = null; d.vues = {}; d.haut = {}; d.fil = {}; d.quiz = null; if (d === mac) { if (d.ordre.includes('terminal')) { A.term.hist.length = 0; A.term.accueil(); } d.ordre = []; d.mini.clear(); d.etat = {}; } d.rend(); }); window.DESERT?.requete(2); parle(() => A.t('fs.vide')); };
  const tout = () => { const f = coque?.contains(document.activeElement); mac.rend(); tel.rend(); if (f) ecrire(); apercu(P.find(p => p.id === mac.app) || demo.p); log.textContent = dit(); }; tout(); A.onLang && A.onLang(tout); setInterval(avance, 700); setInterval(() => { if (!document.hidden) {
    const h = heure(), date = dateLocale();
    boite.querySelectorAll('time,.po-h').forEach(t => { if (t.textContent !== h) t.textContent = h; });
    const c = boite.querySelector('.mo-w.ciel'); if (c) lisMeteo(); if (c && c.dataset.m !== h) { const n = ciel(); n.dataset.m = h; c.replaceWith(n); }
    boite.querySelectorAll('.po-date').forEach(t => { if (t.textContent !== date) t.textContent = date; });
  } }, 15000);
  /* les anciennes adresses de projets, avec leurs noms d'alors */
  const ANCIENS = { examai: 'exam-ai', depenses: 'mes-depenses', odeurs: 'nez', 'bibliotheque-odeurs': 'nez', football: 'tournoi', 'tournois-sportifs': 'tournoi' };
  const montre = nom => { const id = ANCIENS[nom] || nom; if (!P.some(p => p.id === id) && !(id === 'terminal' && coque && !prefereTel())) return;
    if (sans3D()) (prefereTel() ? tel : mac).ouvre(id); else { attente = id; window.DESERT?.vit(); } };   /* l'appareil s'ouvre quand le visiteur est arrivé devant */
  /* un lien du Terminal, la recherche : on sort d'abord de l'appareil, puis la page part */
  window.VERRE = { sortir: f => { if (mac.grand || tel.grand) grandir(null); f(); }, focus: ecrire };
  window.POSTES = { mac, tel, taille, grandir, montre, touches,
    get lueur() { return LUEURS[mac.app || demo.p?.id] || LUEURS.nuit; },
    get lueurTel() { return LUEURS[tel.app || montree?.id]; },   /* rien : l'iPhone est verrouillé */
    get attente() { return attente; }, get terminal() { return !!coque && !prefereTel(); },   /* le Terminal est une app du Mac : rien à ouvrir sur un téléphone */
    demarre,
    affiche() {
      const id = attente; attente = null;
      const d = prefereTel() ? tel : mac; d.ouvre(id); grandir(d, true);
    },
    liste: P.map(p => ({ id: p.id, t: { fr: p.t[0], en: p.t[1] }, s: p.s, signe: () => signe(p) })) };
})();
