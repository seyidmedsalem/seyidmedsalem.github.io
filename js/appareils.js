/* Le Mac et l'iPhone de la scène Full-Stack : on y ouvre les projets de Seyid et on s'en sert.
   Les règles, les routes et les données viennent des dépôts GitHub (README et code) ; les écrans sont refaits ici, sauf les captures, qui sont vraies.
   Rien ne part sur le réseau : chaque requête affichée est rejouée dans le navigateur. js/desert.js pose les deux appareils dans le décor. */
(() => {
  const boite = document.querySelector('.postes'), A = window.APP; if (!boite || !A) return;
  const root = document.documentElement, fr = () => root.lang !== 'en', L = p => typeof p === 'string' ? p : p[fr() ? 0 : 1], GH = 'https://github.com/seyidmedsalem/';
  const el = (t, c, ...e) => { const x = document.createElement(t); if (c) x.className = c; x.append(...e.filter(v => v !== null && v !== undefined)); return x; };
  const bt = (c, txt, f, nom) => { const b = el('button', c); b.type = 'button'; if (typeof txt === 'string') b.textContent = txt; else if (txt) b.append(txt); b.onclick = f; if (nom) b.setAttribute('aria-label', nom); return b; };
  const svg = (d, v = 24) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 0 ${v} ${v}`); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };
  const peu = matchMedia('(prefers-reduced-motion:reduce)'), mvt = () => !(window.DESERT ? DESERT.immobile : peu.matches);

  /* ---------- le serveur et la base : une requête descend, la réponse remonte ---------- */
  const log = document.querySelector('#poLog'), raz = document.querySelector('#poRaz'), lis = () => { try { return Math.max(0, parseInt(localStorage.getItem('requetes'), 10) || 0); } catch (e) { return 0; } }, garde = n => { try { n ? localStorage.setItem('requetes', n) : localStorage.removeItem('requetes'); } catch (e) {} };
  let session = 0, total = lis(), dit = total ? () => A.t('fs.re', { n: total }) : () => '';
  const parle = f => { dit = f; log.textContent = f(); raz.hidden = !total; };
  let ile = () => {};   /* l'îlot de l'iPhone s'ouvre pendant une requête */
  const requete = (nom, code, suite) => { ile(''); const debut = session, v = window.DESERT ? DESERT.requete(0, ici === tel) : 0; parle(() => nom); setTimeout(() => { if (debut !== session) return; total++; garde(total); ile(String(code).split(' ')[0]); parle(() => nom + ' → ' + code); suite && suite(); }, mvt() ? v * 1000 || 0 : 0); };

  /* ---------- les projets ---------- */
  const etat = { boutique: null, tournoi: null, arrosage: null, ascenseur: null };
  const neuf = {
    boutique: () => ({ p: [{ n: 'Laptop', c: ['Informatique', 'Computing'], prix: 1200, s: 10 }, { n: 'Phone', c: ['Téléphonie', 'Phones'], prix: 600, s: 25 }], q: [1, 1], cmd: [], attend: false }),
    tournoi: () => ({ m: null, attend: false }),
    arrosage: () => ({ h: 47, seuil: 35, eau: 0 }),
    ascenseur: () => ({ cab: [0, 3, 6], va: null })
  };
  const R = k => etat[k] ??= neuf[k]();
  const STATUTS = ['CREATED', 'PAID', 'SHIPPED', 'DELIVERED'], prix = n => n.toLocaleString(fr() ? 'fr-FR' : 'en-GB');
  const barre = (v, k) => { const b = el('i', 'apj-j'); b.style.setProperty('--v', v); if (k) b.dataset.k = k; return b; };

  const boutique = (x, refaire) => {
    const s = R('boutique'), api = '/orders-service/api/orders';
    const produits = s.p.map((p, i) => el('li', '', el('div', 'apj-n', el('b', '', p.n), el('small', '', L(p.c) + ' · ' + 'stock ' + p.s)), el('span', 'apj-p', prix(p.prix)),
      el('span', 'apj-q', bt('', '−', () => { s.q[i] = Math.max(1, s.q[i] - 1); refaire(); }, L(['Moins de ', 'Fewer ']) + p.n), el('b', '', String(s.q[i])), bt('', '+', () => { s.q[i]++; refaire(); }, L(['Plus de ', 'More ']) + p.n)),
      bt('apj-b', L(['Commander', 'Order']), () => { if (s.attend) return; s.attend = true; const q = s.q[i], ok = q <= p.s; refaire(); requete('POST ' + api, ok ? '201 CREATED' : L(['409 Stock insuffisant pour cette commande', '409 Not enough stock for this order']), () => { s.attend = false; if (ok) { p.s -= q; s.cmd.unshift({ id: s.cmd.length + 1, n: p.n, q, t: p.prix * q, e: 0 }); s.q[i] = 1; s.mot = ''; } else s.mot = L(['409 · Stock insuffisant', '409 · Not enough stock']); refaire(); }); })));
    x.append(el('h4', '', L(['Bonjour Alice', 'Hello Alice'])), el('ul', 'apj-l', ...produits));
    if (s.mot) x.append(el('p', 'apj-m', s.mot));
    if (s.cmd.length) x.append(el('h5', '', L(['Commandes', 'Orders'])), el('ul', 'apj-l apj-c', ...s.cmd.slice(0, 4).map(c => el('li', '', el('div', 'apj-n', el('b', '', L(['N° ', 'No. ']) + `${c.id} · ${c.q} × ${c.n}`), el('small', '', prix(c.t))),
      c.e < 3 ? bt('apj-s', STATUTS[c.e] + ' → ' + STATUTS[c.e + 1], () => { if (s.attend) return; s.attend = true; requete(`PATCH ${api}/${c.id}/status`, '200 ' + STATUTS[c.e + 1], () => { s.attend = false; c.e++; refaire(); }); }) : el('span', 'apj-s fini', STATUTS[3])))));
    else x.append(el('p', 'apj-v', L(['Demandez-en 11 : le stock ne se laisse pas faire.', 'Ask for 11: the stock will stand its ground.'])));
  };

  const EQ = ['Lions Rabat', 'Atlas Casa', 'Fennecs Fès'];
  const tournoi = (x, refaire) => {
    const s = R('tournoi'); x.append(el('h4', '', L(['Coupe du Printemps', 'Spring Cup'])));
    if (!s.m) { x.append(el('ul', 'apj-l', ...EQ.map(e => el('li', '', el('b', '', e)))), bt('apj-b', L(['Générer le calendrier', 'Generate the fixtures']), () => { if (s.attend) return; s.attend = true; requete('POST /api/matchs/calendrier', '201', () => { s.attend = false; s.m = [[0, 1], [0, 2], [1, 2]].map(q => ({ q, b: null })); refaire(); }); })); return; }
    const but = (m, i, k) => { m.b ??= [0, 0]; m.b[i]++; refaire(); clearTimeout(m.t); m.t = setTimeout(() => requete(`PATCH /api/matchs/${k + 1}/score`, `200 ${m.b[0]}-${m.b[1]}`), 500); };
    x.append(el('ul', 'apj-l apj-t', ...s.m.map((m, k) => el('li', '', bt('', EQ[m.q[0]], () => but(m, 0, k), L(['But pour ', 'Goal for ']) + EQ[m.q[0]]), el('b', 'apj-sc', m.b ? m.b.join(' – ') : '–'), bt('', EQ[m.q[1]], () => but(m, 1, k), L(['But pour ', 'Goal for ']) + EQ[m.q[1]])))));
    const C = EQ.map((n, i) => { const c = { n, pt: 0, d: 0, j: 0, bp: 0 }; s.m.forEach(m => { const k = m.q.indexOf(i); if (k < 0 || !m.b) return; const a = m.b[k], b = m.b[1 - k]; c.j++; c.d += a - b; c.bp += a; c.pt += a > b ? 3 : a === b ? 1 : 0; }); return c; }).sort((a, b) => b.pt - a.pt || b.d - a.d || b.bp - a.bp);
    x.append(el('h5', '', L(['Classement', 'Standings'])), el('ol', 'apj-l apj-r', ...C.map(c => el('li', '', el('b', '', c.n), el('span', '', c.j + L([' J', ' P'])), el('span', '', (c.d > 0 ? '+' : '') + c.d), el('b', '', c.pt + ' pts')))));
    if (s.m.every(m => !m.b)) x.append(el('p', 'apj-v', L(['Touchez une équipe : elle marque.', 'Tap a team: it scores.'])));
  };

  const arrosage = (x) => {
    const s = R('arrosage'), v = el('b', 'apj-g'), g = el('div', 'apj-rond', v, el('small', '', L(['humidité du sol', 'soil moisture']))), pompe = el('span', 'apj-po'), sv = el('b'), r = el('input'); r.type = 'range'; r.min = 20; r.max = 60; r.value = s.seuil; r.setAttribute('aria-label', L(['Seuil d\'arrosage', 'Watering threshold']));
    const montre = () => { v.textContent = Math.round(s.h) + ' %'; g.style.setProperty('--v', s.h / 100); g.classList.toggle('sec', s.h < s.seuil); pompe.textContent = s.eau > 0 ? L(['Pompe en marche', 'Pump running']) : L(['Pompe arrêtée', 'Pump off']); pompe.classList.toggle('on', s.eau > 0); sv.textContent = s.seuil + ' %'; };
    r.oninput = () => { s.seuil = +r.value; montre(); }; r.onchange = () => requete('PUT /devices/1/config', '200', () => {});
    const arrose = (d, auto) => { if (s.eau > 0) return; s.eau = d; montre(); auto ? requete('MQTT irrigation/esp32-01/pump/state', 'ON') : requete('POST /devices/1/pump', '200'); };
    x.append(g, el('div', 'apj-a', pompe, el('label', '', el('span', '', L(['Seuil ', 'Threshold ']), sv), r), bt('apj-b', L(['Arroser 5 s', 'Water for 5 s']), () => arrose(5)), el('p', 'apj-v', L(['Capteur simulé. Laissez sécher : il se débrouille.', 'Simulated sensor. Let it dry: it copes.']))));
    let av = performance.now(); const h = setInterval(() => { if (!x.isConnected) return clearInterval(h); const n = performance.now(), d = Math.min(1, (n - av) / 1000); av = n; if (document.hidden || !visible()) return; if (s.eau > 0) { s.eau -= d; s.h = Math.min(92, s.h + d * 5.5); } else { s.h = Math.max(12, s.h - d * 1.1); if (s.h < s.seuil) arrose(4, true); } montre(); }, 250); montre();
  };

  const ascenseur = (x) => {
    const s = R('ascenseur'), N = 8, im = el('div', 'apj-im'), cab = s.cab.map((e, i) => { const c = el('i', 'apj-ca', el('b')); c.style.setProperty('--c', i); return c; }), m = el('p', 'apj-v', L(['Touchez un étage. La cabine la plus proche arrive.', 'Tap a floor. The nearest car comes.']));
    const place = () => cab.forEach((c, i) => { c.style.setProperty('--e', s.cab[i]); c.firstChild.textContent = s.cab[i] || 'R'; });
    im.append(...Array.from({ length: N }, (_, k) => { const e = N - 1 - k; return bt('apj-et', String(e || 'R'), () => { const d = s.cab.map(c => Math.abs(c - e)), i = d.indexOf(Math.min(...d)); if (!d[i]) { m.textContent = L(['Elle est déjà là. Rapide, non ?', 'Already there. Fast, right?']); return; } cab[i].style.setProperty('--d', d[i] * .34 + 's'); s.cab[i] = e; place(); m.textContent = L([`Cabine ${i + 1}, ${d[i]} étage${d[i] > 1 ? 's' : ''}. Un thread par cabine, aucun serveur.`, `Car ${i + 1}, ${d[i]} floor${d[i] > 1 ? 's' : ''}. One thread per car, no server.`]); parle(() => `Thread cabine-${i + 1} → ${e || 'R'}`); }, L(['Étage ', 'Floor ']) + (e || 'R')); }), ...cab);
    place(); x.append(im, m);
  };

  /* ---------- les vraies applications : leurs écrans photographiés dans le simulateur d'iPhone et dans le navigateur, avec des données d'exemple.
     Chaque zone [x, y, largeur, hauteur, écran visé, nom] est un vrai bouton de l'application, au même endroit que dans l'image. ---------- */
  const IA = 'assets/apps/', TEL = [721, 1568], WEB = [1280, 648];
  const onglets = (y, h, l) => l.map(([x, w, v, n]) => [x, y, w, h, v, n]), RET = v => [15, 97, 107, 107, v, ['Retour', 'Back']];
  const OE = onglets(1420, 110, [[45, 165, 'aujourdhui', ['Aujourd\'hui', 'Today']], [210, 150, 'cours', ['Cours', 'Courses']], [360, 153, 'assistant', ['Assistant', 'Assistant']], [513, 163, 'examens', ['Examens', 'Exams']]]);
  const OD = onglets(1420, 110, [[108, 168, 'accueil', ['Dépenses', 'Expenses']], [276, 166, 'statistiques', ['Statistiques', 'Statistics']], [442, 171, 'reglages', ['Réglages', 'Settings']]]), PLUS = [607, 104, 92, 93, 'ajout', ['Ajouter une dépense', 'Add an expense']];
  const ON = onglets(1420, 110, [[45, 125, 'direct', ['Direct', 'Live']], [170, 120, 'apprendre', ['Apprendre', 'Learn']], [290, 160, 'bibliotheque', ['Bibliothèque', 'Library']], [450, 100, 'carte', ['Carte', 'Map']], [550, 126, 'alertes', ['Alertes', 'Alerts']]]);
  const OW = [['web-direct', ['Direct', 'Live']], ['web-apprendre', ['Apprendre', 'Learn']], ['web-biblio', ['Bibliothèque', 'Library']], ['web-carte', ['Carte', 'Map']], ['web-alertes', ['Alertes', 'Alerts']], ['web-resultats', ['Résultats', 'Results']]].map(([v, n], i) => [12, 114 + i * 41.8, 215, 40, v, n]);
  const VRAIES = {
    'exam-ai': { debut: 'chapitre', cote: [['resume', ['Voir le résumé', 'See the summary']], ['question', ['Voir le QCM', 'See the quiz']]], e: {
      aujourdhui: [[29, 482, 663, 221, 'examens', ['Voir l\'examen', 'See the exam']], ...OE], cours: [[29, 395, 321, 266, 'chapitre', ['Ouvrir le cours', 'Open the course']], ...OE],
      chapitre: [RET('cours'), [29, 547, 663, 132, 'carte', ['Réviser maintenant', 'Review now']], [29, 712, 321, 230, 'resume', ['Résumé', 'Summary']], [371, 712, 321, 230, 'qcm', ['QCM', 'Quiz']], [29, 964, 321, 231, 'carte', ['Flashcards', 'Flashcards']], ...OE],
      resume: [RET('chapitre'), ...OE], carte: [RET('chapitre'), [29, 372, 663, 540, 'reponse', ['Retourner la carte', 'Flip the card']], ...OE], reponse: [RET('chapitre'), [29, 372, 663, 540, 'carte', ['Retourner la carte', 'Flip the card']], ...OE],
      qcm: [RET('chapitre'), [29, 541, 663, 128, 'question', ['Commencer le QCM', 'Start the quiz']], ...OE], question: [RET('qcm'), ...OE], assistant: OE, examens: OE } },
    'mes-depenses': { debut: 'accueil', cote: [['statistiques', ['Voir les statistiques', 'See the statistics']], ['ajout', ['Voir l\'ajout d\'une dépense', 'See how to add an expense']]], e: { accueil: [PLUS, [29, 1150, 663, 260, 'liste', ['Voir les opérations', 'See the transactions']], ...OD], liste: [PLUS, ...OD], ajout: [[36, 140, 149, 79, 'accueil', ['Annuler', 'Cancel']]], statistiques: OD, reglages: OD } },
    entretien: { debut: 'accueil', cote: [['question', ['Voir l\'entretien', 'See the interview']]], sombre: true, e: { accueil: [[32, 1392, 657, 93, 'question', ['Commencer l\'entretien', 'Start the interview']]], question: [[580, 125, 120, 72, 'accueil', ['Arrêter', 'Stop']]] } },
    nez: { debut: 'direct', e: { direct: ON, apprendre: ON, bibliotheque: ON, carte: ON, alertes: ON, ...Object.fromEntries(OW.map(z => [z[4], OW])) } }
  };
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
  const quiz = (d, b, va) => {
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
        zone.append(bilan, bt('aq-suite', L(['Recommencer', 'Try again']), () => va('question', true)),
          bt('aq-retour', L(['Retour au chapitre', 'Back to chapter']), () => va('chapitre', true)));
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
  const ecran = (d, id, debut) => {   /* une vraie application ouverte : une image, et ses boutons posés dessus */
    const V = VRAIES[id], im = el('img'), b = el('div', 'apj-ecran', im), web = debut.startsWith('web-'), T = web ? WEB : TEL, cle = id + (web ? ':web' : ':tel'); b.classList.toggle('web', web); im.decoding = 'async'; im.width = web ? 1440 : 640; im.height = web ? 729 : 1391; d.vues ??= {};
    const va = (v, tape) => { d.vues[cle] = v; if (tape) b.classList.remove('indice'); const z = V.e[v]; im.src = IA + id + '/' + v + '.webp'; im.alt = L(NOMS[id]) + ' : ' + v.replace('web-', ''); b.replaceChildren(im);
      if (id === 'exam-ai' && v === 'question') {
        if (tape || !d.quiz) d.quiz = { i: 0, reponses: [] };
        im.alt = ''; quiz(d, b, va);
      }
      b.append(...z.map(([x, y, w, h, cible, nom]) => { const q = bt('apj-z', '', () => { if (cible !== d.vues[cle]) requete(L(NOMS[id]) + ' · ' + L(nom), 'OK'); va(cible, true); }, L(nom)); q.dataset.v = cible; q.style.cssText = `left:${x / T[0] * 100}%;top:${y / T[1] * 100}%;width:${w / T[0] * 100}%;height:${h / T[1] * 100}%`; return q; }));
      const n = d.ui.querySelector('.po-p'); if (n && tape) n.textContent = d.note(); if (tape && d === tel) mot.textContent = d.note();
      if (tape && mvt()) im.animate([{ opacity: .35, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 230, easing: 'ease-out' }); if (tape && d.ui.dataset.clavier) b.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
      [...new Set(z.map(q => q[4]))].filter(c => c !== v).forEach(c => { new Image().src = IA + id + '/' + c + '.webp'; }); };
    b.addEventListener('click', e => { if (e.target.closest('button,.apj-quiz')) return; b.classList.remove('indice'); void b.offsetWidth; b.classList.add('indice'); });   /* toucher à côté montre où toucher */
    if (!d.vues[cle]) b.classList.add('indice'); b.va = v => { requete(L(NOMS[id]), 'OK'); va(v, true); }; va(d.vues[cle] || debut); return b;
  };
  const NOMS = { 'exam-ai': ['Exam AI', 'Exam AI'], 'mes-depenses': ['Mes Dépenses', 'Mes Dépenses'], entretien: ['Entretien', 'Entretien'], nez: ['Nez', 'Nez'] };
  const appli = (id, mots) => (x, relance, d) => {
    if (d.genre === 'tel') return x.append(ecran(d, id, VRAIES[id].debut)); if (VRAIES[id].e['web-direct']) return x.append(ecran(d, id, 'web-direct'));
    const e = ecran(d, id, VRAIES[id].debut), cote = VRAIES[id].cote.map(([v, n]) => { const i = el('img'), q = bt('apj-cote', i, () => e.va(v), L(n)); i.src = IA + id + '/' + v + '.webp'; i.alt = ''; i.width = 640; i.height = 1391; i.decoding = 'async'; return q; });
    x.append(el('div', 'apj-mot', el('img', 'apj-ic'), el('h4', '', L(NOMS[id])), el('p', '', L(mots)), bt('apj-b', L(['Ouvrir sur l\'iPhone', 'Open on the iPhone']), () => ouvrirTel(id))), e, ...cote); const i = x.querySelector('.apj-ic'); i.src = IA + id + '/icone.webp'; i.alt = '';
  };
  const photo = (src, alt, w, h) => x => { const i = el('img'); i.src = 'assets/' + src; i.alt = L(alt); i.width = w; i.height = h; i.decoding = 'async'; x.append(el('div', 'apj-v0', i)); };
  const P = [
    { id: 'exam-ai', vrai: 1, t: NOMS['exam-ai'], s: 'SwiftUI · Kotlin', f: appli('exam-ai', ['Un cours devient un résumé, un QCM et des flashcards.', 'A course becomes a summary, a quiz and flashcards.']) },
    { id: 'mes-depenses', vrai: 1, t: NOMS['mes-depenses'], s: 'SwiftUI', f: appli('mes-depenses', ['Le mois en clair : budgets, factures, et ce qu\'il en reste.', 'The month at a glance: budgets, bills, and what is left.']) },
    { id: 'entretien', vrai: 1, t: NOMS.entretien, s: 'SwiftUI · FoundationModels', f: appli('entretien', ['Un recruteur pose ses questions. On répond à la voix ou au clavier.', 'A recruiter asks the questions. You answer by voice or keyboard.']) },
    { id: 'nez', vrai: 2, t: NOMS.nez, d: 'bibliotheque-odeurs', s: 'Python · React · SwiftUI', f: appli('nez') },
    { id: 'boutique', t: ['Boutique', 'Shop'], d: 'ecommerce-microservices-springboot', s: 'Spring Boot', i: '<path d="M5 8h14l-1 11.500H6L5 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>', f: boutique },
    { id: 'tournoi', t: ['Tournois', 'Tournaments'], d: 'tournois-microservices-springboot', s: 'Spring Cloud', i: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.500 20h7M9.500 17h5v3h-5z"/>', f: tournoi },
    { id: 'arrosage', t: ['Arrosage', 'Irrigation'], d: 'irrigation-project', s: 'ESP32 · Node.js', i: '<path d="M12 3.500c3.500 4.300 5.500 7.300 5.500 10a5.500 5.500 0 0 1-11 0c0-2.700 2-5.700 5.500-10Z"/><path d="M12 16.500a3 3 0 0 0 3-3"/>', f: arrosage, plus: photo('apps/arrosage/tableau.webp', ['Le vrai tableau de bord, données d\'exemple', 'The real dashboard, sample data'], 1440, 1632) },
    { id: 'ascenseur', t: ['Ascenseur', 'Elevator'], d: 'ascenseur-intelligent', s: 'Java · threads', i: '<rect x="5" y="3.500" width="14" height="17" rx="2"/><path d="M12 3.500v17M8.500 10.500v3M15.500 10.500v3"/>', f: ascenseur, plus: photo('projets/ascenseur-intelligent/demo.webp', ['La vraie application Java', 'The real Java app'], 925, 622) }
  ];
  const mobile = matchMedia('(max-width: 860px), (max-aspect-ratio: 82/100)');
  const sans3D = () => root.classList.contains('nogl');
  const prefereTel = () => mobile.matches && (!sans3D() || innerWidth <= 860);
  let ici = null, attente = null;

  /* ---------- les deux appareils ---------- */
  const X = { reduire: ['Réduire', 'Minimise'], agrandir: ['Agrandir', 'Enlarge'], fermer: ['Fermer le projet', 'Close the project'], projets: ['Projets', 'Projects'], code: ['Code', 'Code'], essai: ['Essayer', 'Try it'], vraie: ['La vraie', 'The real one'], refait: ['Refait ici d\'après le dépôt', 'Rebuilt here from the repository'], capt: ['Vraie application, données d\'exemple', 'Real app, sample data'], simu: ['Vraie application, mesures simulées', 'Real app, simulated readings'], uci: ['Vraie application, mesures publiques UCI', 'Real app, public UCI readings'], ouvrir: ['Ouvrir ', 'Open '], accueil: ['Retour aux projets', 'Back to projects'] };
  const heure = () => new Date().toLocaleTimeString(fr() ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  // Deux vues de la même collection. Le téléphone accompagne le choix sur le Mac.
  const signe = p => p.vrai ? icone(p.id) : el('span', 'po-ic', svg(p.i));
  const dateLocale = () => new Intl.DateTimeFormat(fr() ? 'fr-FR' : 'en-GB',
    { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const statut = () => {
    const s = svg('<path d="M2 10q10-9 20 0M6 14q6-6 12 0M10 18q2-2 4 0"/>');
    return el('span', 'po-signal', s, el('i'));
  };
  const demo = { p: null, libre: 0, vu: false };
  const lanceur = d => {
    const dock = d.genre === 'mac' && !d.grand && !sans3D();
    const g = el('div', dock ? 'po-dock' : 'po-i');
    for (const p of P) {
      const b = bt('', signe(p), () => {
        d.ouvre(p.id);
        if (d === mac && !d.grand && !sans3D() && d.ke < .56) grandir(d, true);
      }, L(X.ouvrir) + L(p.t));
      b.setAttribute('aria-description', p.s);
      b.dataset.p = p.id;
      b.append(el('span', '', L(p.t)));
      if (d.genre === 'mac') {
        b.draggable = !d.grand && !sans3D();
        if (b.draggable) b.title = L(['Glisser vers l’iPhone', 'Drag to the iPhone']);
        b.firstChild.setAttribute('draggable', 'false');
        const voir = () => { demo.vu = true; demo.libre = Date.now() + 4200; if (!transfert && cibleTel !== p) apercu(p); };
        b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') voir(); });
        b.addEventListener('focus', voir);
      }
      g.append(b);
    }
    if (dock) {
      /* au repos, le Mac montre une vraie application dans sa fenêtre ; la toucher l'ouvre pour de bon */
      const sc = el('div', 'po-scene'); sc.inert = true;
      g.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !mvt()) return; for (const b of g.children) { const q = b.getBoundingClientRect(); b.style.setProperty('--g', Math.max(0, 1 - Math.abs(e.clientX - q.left - q.width / 2) / (q.width * 2.1)).toFixed(2)); } });
      g.addEventListener('pointerleave', () => { for (const b of g.children) b.style.removeProperty('--g'); });
      return el('div', 'po-bureau vivant', sc, bt('po-voir', '', () => { const p = demo.p || P[0]; d.ouvre(p.id); if (d.ke < .56) grandir(d, true); }, L(X.projets)), g);
    }
    if (d.genre === 'mac') {
      const info = el('div', 'po-info');
      info.setAttribute('aria-hidden', 'true');
      return el('div', 'po-bureau', g, info);
    }
    return el('div', 'po-e', el('span', 'po-date', dateLocale()), el('b', 'po-h', heure()), g);
  };
  /* La fenêtre du bureau : l'application elle-même, posée là sans être active. */
  /* la lumière que l'écran jette sur le clavier, selon l'application ouverte */
  const LUEURS = { nuit: [.25, .42, .95], 'exam-ai': [.36, .46, .92], 'mes-depenses': [.62, .86, .92], entretien: [.22, .58, .95], nez: [.42, .46, .80] };
  const joue = (p, bouge) => {
    const sc = mac.ui.querySelector('.po-scene'); if (!sc || !p || (demo.p === p && sc.firstChild)) return;
    demo.p = p;
    const x = el('div', 'apj apj-' + p.id); x.classList.toggle('vrai', !!p.vrai); p.f(x, () => {}, { genre: 'mac', ui: sc, vues: {} });
    const f = el('div', 'po-f', el('div', 'po-b', el('span', 'po-feux', el('i'), el('i', 'j'), el('i', 'v')), el('b', '', L(p.t))), x), b = mac.ui.querySelector(`.po-dock [data-p="${p.id}"]`);
    sc.replaceChildren(f); mac.ui.querySelector('.po-m b').textContent = L(p.t); mac.ui.querySelector('.po-voir').setAttribute('aria-label', L(X.ouvrir) + L(p.t));
    mac.ui.querySelectorAll('.po-dock button').forEach(q => q.classList.toggle('ici', q === b));
    if (!bouge || !mvt() || !b) return;
    f.style.transformOrigin = (b.offsetLeft + b.offsetWidth / 2 + b.offsetParent.offsetLeft - f.offsetLeft) + 'px 118%';   /* elle sort de son icône */
    f.animate([{ transform: 'scale(.06,.02)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.85,.25,1)' });
    b.firstChild.animate([{ translate: '0 0' }, { translate: '0 -34%', easing: 'ease-in' }, { translate: '0 0' }, { translate: '0 -14%', easing: 'ease-in' }, { translate: '0 0' }], { duration: 620, easing: 'ease-out' });
  };
  const VRAIS = P.filter(p => p.vrai), autre = p => VRAIES[p.id].cote?.[0]?.[0] || VRAIES[p.id].debut;
  const prepare = p => [VRAIES[p.id].e['web-direct'] ? 'web-direct' : VRAIES[p.id].debut, autre(p)].forEach(v => { new Image().src = IA + p.id + '/' + v + '.webp'; });
  const avance = () => {
    if (document.hidden || mac.app || mac.grand || tel.grand || transfert || sans3D() || !visible() || !DESERT.pileOuverte || DESERT.tenu) return;
    if (!demo.vu) {   /* premier regard : le Mac démarre, l'iPhone se déverrouille */
      demo.vu = true; prepare(VRAIS[0]); demo.libre = Date.now() + 6200; if (!mvt()) return apercu(VRAIS[0]);
      const b = el('i', 'po-boot', el('i'), el('b')); mac.el.querySelector('.po-reflet').before(b); DESERT.eclaire?.(5.1, .55); setTimeout(() => { b.remove(); if (!mac.app && !demo.p) apercu(VRAIS[0]); }, 1500); return;
    }
    if (Date.now() < demo.libre || !mvt() || mac.ui.matches(':focus-within') || mac.ui.querySelector('.po-dock:hover')) return;
    const p = VRAIS[(VRAIS.indexOf(demo.p) + 1) % VRAIS.length]; demo.libre = Date.now() + 5200; tape(L(p.t)); apercu(p); prepare(VRAIS[(VRAIS.indexOf(p) + 1) % VRAIS.length]);
  };
  const verrou = el('div', 'po-veille');
  verrou.setAttribute('aria-hidden', 'true');
  let cibleTel, delai;
  const apercu = p => {
    clearTimeout(delai);
    const info = mac.ui.querySelector('.po-info');
    if (info) info.textContent = p ? L(p.t) + '  ·  ' + p.s : '';
    cibleTel = p; if (p && !mac.app) joue(p, true);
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
    verrou.classList.toggle('reel', !!reel);
    verrou.replaceChildren(...(ec ? [ec] : [el('div', 'po-date', dateLocale()), el('b', 'po-h', heure()), ...(p ? [pastille] : []), bas]));
    if (ec && mvt() && !tel.grand) ec.animate([{ transform: 'scale(.3) translateY(40%)', opacity: 0, borderRadius: '90px' }, { transform: 'none', opacity: 1, borderRadius: '46px' }], { duration: 480, easing: 'cubic-bezier(.2,.85,.25,1)' });
    if (p && !ec && mvt() && !tel.grand && !mac.grand) pastille.animate(
      [{ transform: 'translateY(12px) scale(.92)', opacity: .42 }, { transform: 'none', opacity: 1 }],
      { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const partir = () => {
    clearTimeout(delai);
    delai = setTimeout(() => { demo.libre = Date.now() + 4200; }, 100);
  };
  const ouvrirTel = id => {
    if (id && mac.app === id) {
      const cle = id + ':tel';
      tel.vues ??= {};
      tel.vues[cle] = mac.vues?.[cle];
      if (id === 'exam-ai') tel.quiz = mac.quiz && { i: mac.quiz.i, reponses: [...mac.quiz.reponses] };
    }
    tel.ouvre(id);
    grandir(tel, true);
  };
  /* Le clavier : les vraies touches d'un Mac français, à leur place. Elles s'enfoncent quand le visiteur tape sur le sien. */
  const TOUCHES = [
    [['Escape', 'esc'], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), '']), ['Power', '', 1.5]],
    [['IntlBackslash', '@'], ...'&é"\'(§è!çà'.split('').map((c, i) => ['Digit' + (i + 1) % 10, c]), ['Minus', ')'], ['Equal', '-'], ['Backspace', '', 1.5]],
    [['Tab', '', 1.5], ...'QWERTYUIOP'.split('').map((c, i) => ['Key' + c, 'AZERTYUIOP'[i]]), ['BracketLeft', '^'], ['BracketRight', '$'], ['Enter', '', 1]],
    [['CapsLock', '', 1.75], ...'ASDFGHJKL'.split('').map((c, i) => ['Key' + c, 'QSDFGHJKL'[i]]), ['Semicolon', 'M'], ['Quote', 'ù'], ['Backslash', '`'], ['Enter', '', .75]],
    [['ShiftLeft', '', 1.25], ['Backquote', '<'], ...'ZXCVBNM'.split('').map((c, i) => ['Key' + c, 'WXCVBN,'[i]]), ['Comma', ';'], ['Period', ':'], ['Slash', '='], ['ShiftRight', '', 2.25]],
    [['Fn', ''], ['ControlLeft', ''], ['AltLeft', ''], ['MetaLeft', '', 1.25], ['Space', '', 5], ['MetaRight', '', 1.25], ['AltRight', ''], ['ArrowLeft', ''], ['ArrowUp', ''], ['ArrowRight', '']]
  ];
  const DOIGTS = {}; TOUCHES.forEach(l => l.forEach(([c, t]) => { if (/^[A-Z]$/.test(t)) DOIGTS[t] = c; })); DOIGTS[' '] = 'Space';
  /* la place de chaque touche, en pixels d'un clavier de 834 × 188 : js/desert.js les met en relief */
  const touches = (() => {
    const u = 822 / 14.5, l = []; let y = 5;
    TOUCHES.forEach((r, k) => {
      const h = k ? 28 : 19; let x = 6;
      r.forEach(([c, n, w = 1]) => { if (c === 'ArrowUp') l.push([c, x + 2, y, w * u - 4, h / 2 - 1, ''], ['ArrowDown', x + 2, y + h / 2 + 1, w * u - 4, h / 2 - 1, '']); else l.push([c, x + 2, y, w * u - 4, h, n]); x += w * u; });
      y += h + 3.5;
    });
    return l;
  })();
  const frappe = (code, tient) => window.DESERT?.clavier?.(code, tient);
  let dactylo; const tape = mot => { clearInterval(dactylo); if (!mvt()) return; const l = [...mot.normalize('NFD').replace(/[^A-Za-z ]/g, '').toUpperCase()]; dactylo = setInterval(() => { const c = l.shift(); if (!c) return clearInterval(dactylo); frappe(DOIGTS[c]); }, 85); };
  addEventListener('keydown', e => { if (/^[A-Za-z0-9]+$/.test(e.code) && mvt() && visible()) frappe(e.code, true); }, { passive: true });
  addEventListener('keyup', e => frappe(e.code, false), { passive: true });
  const fabrique = genre => {
    const d = { genre, app: null, plus: false, grand: false, k: 0, el: el('div', genre) }, mac = genre === 'mac'; d.ui = el('div', 'po-ui'); d.touche = bt('po-t', '', () => {
      if (mac && !prefereTel()) grandir(d, true);
      else ouvrirTel(mac ? null : cibleTel?.id);
    });
    if (mac) d.el.append(el('div', 'mac-lid', el('div', 'mac-dos', el('i')), el('div', 'mac-ecran', d.ui, el('i', 'mac-cam'), el('i', 'po-reflet'))), el('div', 'mac-socle', el('div', 'mac-dessus'), el('div', 'mac-avant')));
    else d.el.append(el('i', 'tel-dos'), el('i', 'tel-dos b'), el('i', 'tel-dos c'), el('div', 'tel-face', d.ui, el('i', 'tel-ile', el('b')), el('i', 'po-reflet')));
    (mac ? d.el.querySelector('.mac-ecran') : d.el.lastChild).append(d.touche); d.el.setAttribute('role', 'group');
    d.lid = d.el.querySelector('.mac-lid'); d.ouvre = id => { ici = d; d.app = id; const p = P.find(p => p.id === id); d.plus = !!p?.plus && (mac || id === 'ascenseur'); d.rend(true); if (mac) apercu(p); if (p) requete('GET /projets/' + p.id, '200'); };
    d.ferme = () => { const v = d.app; if (mac) demo.p = P.find(p => p.id === v) || null; demo.libre = Date.now() + 6000; d.app = null; d.rend(true); if (mac) apercu(demo.p); d.ui.querySelector(`[data-p="${v}"]`)?.focus({ preventScroll: true }); };
    d.rend = bouge => {
      const p = P.find(p => p.id === d.app), u = d.ui, foyer = u.contains(document.activeElement) ? [...u.querySelectorAll('button,a,input')].indexOf(document.activeElement) : -1, haut = u.querySelector('.apj')?.scrollTop || 0; ici = d; d.el.setAttribute('aria-label', mac ? 'Mac' : 'iPhone'); d.touche.setAttribute('aria-label', L(X.agrandir) + (mac ? ' (Mac)' : ' (iPhone)'));
      const barreH = el('div', 'po-m', mac ? el('i', 'po-sac') : null, mac ? el('b', '', p ? L(p.t) : L(X.projets)) : null, el('time', '', heure()), statut());
      const corps = p ? (() => { const x = el('div', 'apj apj-' + p.id); const relance = () => { if (d.app === p.id && !d.plus) d.rend(); }; x.classList.toggle('vrai', !!p.vrai); (d.plus ? p.plus : p.f)(x, relance, d); return x; })() : null;
      const lien = p?.d && el('a', 'po-g', L(X.code), svg('<path d="M8 16 16.500 7.500M9.500 7.500h7v7"/>')); if (lien) { lien.href = GH + p.d; lien.target = '_blank'; lien.rel = 'noopener'; }
      const choix = p?.plus && el('span', 'po-c', ...[true, false].map(k => { const b = bt('', L(k ? X.vraie : X.essai), () => { d.plus = k; d.rend(); }); b.setAttribute('aria-pressed', String(d.plus === k)); return b; }));
      d.note = () => L(p.id === 'exam-ai' && d.vues?.['exam-ai:tel'] === 'question' ? ['QCM de démonstration', 'Demo quiz'] : p.vrai === 2 ? d.vues?.['nez:web'] === 'web-resultats' && mac ? X.uci : X.simu : p.vrai || d.plus ? X.capt : X.refait) + ' · ' + p.s; const pied = p && el('p', 'po-p', d.note());
      if (!p) u.replaceChildren(barreH, lanceur(d));
      else if (mac) u.replaceChildren(barreH, el('div', 'po-f' + (bouge ? ' entre' : ''), el('div', 'po-b', el('span', 'po-feux', bt('r', '', d.ferme, L(X.fermer)), bt('j', '', d.ferme, L(X.reduire)), bt('v', '', () => grandir(d, !d.grand), L(d.grand ? X.reduire : X.agrandir))), el('b', '', L(p.t)), choix, lien), corps, pied));
      else if (p.vrai) { const f = el('div', 'po-f plein' + (VRAIES[p.id].sombre ? ' sombre' : '') + (bouge ? ' entre' : ''), corps, bt('po-bc', svg('<path d="M14.500 5.500 8 12l6.500 6.500"/>'), d.ferme, L(X.accueil))); f.lastChild.append(L(X.projets)); u.replaceChildren(f, bt('po-home', '', d.ferme, L(X.accueil))); }
      else u.replaceChildren(barreH, el('div', 'po-f' + (bouge ? ' entre' : ''), el('div', 'po-b', bt('po-r', svg('<path d="M14.500 5.500 8 12l6.500 6.500"/>'), d.ferme, L(X.accueil)), el('b', '', L(p.t)), lien), choix, corps, pied), bt('po-home', '', d.ferme, L(X.accueil)));
      if (corps) corps.scrollTop = haut; if (foyer >= 0 && !bouge) [...u.querySelectorAll('button,a,input')][foyer]?.focus({ preventScroll: true }); else if (bouge && p && d.ui.dataset.clavier) u.querySelector('.po-b button,.po-bc').focus({ preventScroll: true });
      d.ui.classList.toggle('vraie', !!p?.vrai); if (mac && !p && !d.grand && demo.p) { const q = demo.p; demo.p = null; joue(q); } if (d.genre === 'tel') mot.textContent = p ? pied.textContent : ''; taille(d);
    };
    return d;
  };
  const icone = id => { const i = el('img', 'po-ic'); i.src = IA + id + '/icone.webp'; i.alt = ''; i.width = i.height = 180; return i; }, mot = el('p', 'po-mot');
  const mac = fabrique('mac'), tel = fabrique('tel'), fond = bt('po-fond', '', () => grandir(null)), croix = bt('po-x', svg('<path d="m7 7 10 10M17 7 7 17"/>'), () => grandir(null)); fond.tabIndex = -1; boite.append(fond, mac.el, tel.el, croix, mot);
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
    if (origine != null && origine - e.clientY > 28 && tel.app) tel.ferme();
    origine = null;
  });
  const visible = () => root.classList.contains('nogl') || !!window.DESERT && DESERT.pileVue;
  /* la taille du texte suit celle de l'appareil à l'écran : agrandi, il gagne de la place plutôt que de grossir */
  const taille = d => { const large = root.classList.contains('nogl') ? d.el.clientWidth || 320 : d.genre === 'mac' ? 960 : 340, e = root.classList.contains('nogl') ? 1 : d.grand ? d.kg : d.ke || .5, t = Math.max(large / (d.genre === 'mac' ? 60 : 21), Math.min((d.grand ? 16 : d.genre === 'mac' ? 12.6 : 11) / e, large / (d.genre === 'mac' ? 27 : 15.500))); d.ui.style.fontSize = t.toFixed(2) + 'px'; d.el.classList.toggle('etroit', large / t < 36); const petit = !d.grand && !sans3D() && (mobile.matches || d.genre === 'tel' || (d.ke || 1) < .36); d.el.classList.toggle('petit', petit); d.ui.inert = petit;
    if (d.genre === 'mac') {
      d.touche.tabIndex = prefereTel() ? -1 : 0;
      d.touche.setAttribute('aria-label', prefereTel() ? L(X.projets) + ' (iPhone)' : L(X.agrandir) + ' (Mac)');
    }
  };
  // Un écran agrandi conserve son contenu, son focus et sa scène lors d'une rotation.
  const dimensionner = d => {
    const H = window.visualViewport?.height || innerHeight, W = innerWidth;
    d.kg = d === mac
      ? Math.min((W - (W < 700 ? 16 : 120)) / 960, (H - (H < 480 ? 40 : 150)) / 640, 1.35)
      : Math.min((H - (H < 480 ? 20 : 124)) / 700, (W - 40) / 340, 1.1);
  };
  let rendu = null;
  const grandir = (d, oui) => {
    const actif = [mac, tel].find(a => a.grand);
    if (actif && (actif !== d || !oui)) {
      [mac, tel].forEach(a => { a.grand = false; a.el.inert = false; a.el.classList.remove('grand'); });
      root.classList.remove('poste-grand');
      boite.removeAttribute('role'); boite.removeAttribute('aria-modal'); boite.removeAttribute('aria-label');
      actif.rend(); apercu(P.find(p => p.id === mac.app) || demo.p);
      if (!oui) {
        const cible = rendu?.isConnected && rendu !== document.body && !rendu.closest('[inert]') ? rendu : choisir;
        cible.focus({ preventScroll: true }); rendu = null;
      }
    }
    if (d && oui && !sans3D()) {
      rendu ??= document.activeElement;
      dimensionner(d);
      d.grand = true;
      (d === tel ? mac : tel).el.inert = true;
      d.el.classList.add('grand'); root.classList.add('poste-grand');
      boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-label', L(X.projets));
      croix.setAttribute('aria-label', L(X.reduire)); fond.setAttribute('aria-hidden', 'true');
      d.rend();
      (d.ui.querySelector('.po-i button,.po-b button,.po-bc') || croix).focus({ preventScroll: true });
    }
    window.DESERT?.vit();
  };
  addEventListener('keydown', e => {
    const actif = mac.grand ? mac : tel.grand ? tel : null;
    if (!actif || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { e.stopPropagation(); grandir(null); }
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
  const choisir = document.querySelector('#poGo');
  choisir.onclick = () => {
    const d = prefereTel() ? tel : mac;
    attente = null;
    if (d.app) { d.app = null; d.rend(); if (d === mac) apercu(null); }
    if (sans3D()) { taille(d); d.el.scrollIntoView({ block: 'center' }); d.ui.querySelector('.po-i button')?.focus({ preventScroll: true }); }
    else grandir(d, true);
  };
  raz.onclick = () => {
    session++; attente = null; apercu(null);
    etat.tournoi?.m?.forEach(m => clearTimeout(m.t));
    total = 0; garde(0); Object.keys(etat).forEach(k => { etat[k] = null; }); [mac, tel].forEach(d => { d.app = null; d.vues = {}; d.quiz = null; d.rend(); }); window.DESERT?.requete(2); parle(() => A.t('fs.vide')); document.querySelector('#poGo').focus({ preventScroll: true }); };
  const tout = () => { mac.rend(); tel.rend(); apercu(P.find(p => p.id === mac.app) || demo.p); log.textContent = dit(); raz.hidden = !total; }; tout(); A.onLang && A.onLang(tout); setInterval(avance, 700); setInterval(() => { if (!document.hidden) {
    const h = heure(), date = dateLocale();
    boite.querySelectorAll('time,.po-h').forEach(t => { if (t.textContent !== h) t.textContent = h; });
    boite.querySelectorAll('.po-date').forEach(t => { if (t.textContent !== date) t.textContent = date; });
  } }, 15000);
  /* les anciennes adresses de projets, avec leurs noms d'alors */
  const ANCIENS = { examai: 'exam-ai', depenses: 'mes-depenses', odeurs: 'nez', 'bibliotheque-odeurs': 'nez', ecommerce: 'boutique', 'ecommerce-microservices': 'boutique', irrigation: 'arrosage', 'irrigation-project': 'arrosage', 'arrosage-intelligent': 'arrosage', 'ascenseur-intelligent': 'ascenseur', football: 'tournoi', 'tournois-sportifs': 'tournoi' };
  const montre = nom => { const id = ANCIENS[nom] || nom; if (!P.some(p => p.id === id)) return;
    if (sans3D() && prefereTel()) tel.ouvre(id);
    else if (prefereTel()) { attente = id; window.DESERT?.vit(); }
    else mac.ouvre(id); };
  window.POSTES = { mac, tel, taille, grandir, montre, touches,
    get lueur() { return LUEURS[mac.app || demo.p?.id] || LUEURS.nuit; },
    get attente() { return attente; },
    affiche() {
      const id = attente; attente = null;
      if (!prefereTel()) return mac.ouvre(id);
      tel.ouvre(id); grandir(tel, true);
    },
    liste: P.map(p => ({ id: p.id, t: { fr: p.t[0], en: p.t[1] }, s: p.s, signe: () => signe(p) })) };
})();
