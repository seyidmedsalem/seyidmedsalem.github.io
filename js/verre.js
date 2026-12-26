/* Accueil : le terminal en verre.
   Le moteur (commandes, historique) reste celui de features.js ; ici, la fenêtre, sa lumière et quelques commandes de plus.
   Une toile WebGL peint derrière la fenêtre des lumières bleues et blanches très lentes, puis les revoit à travers une plaque de verre :
   bords qui dévient l'image, liseré éclairé, ombre portée. Le texte est du HTML ordinaire posé dessus : il reste net.
   Tout est local : aucune commande système, aucun envoi. */
(() => {
  const A = window.APP, K = window.CONTENT, V = document.getElementById('verre'); if (!A || !V || !A.term) return;
  const { t, L, esc } = A, $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)], E = A.term, root = document.documentElement, W = $('.vr-w', V), cv = $('.vr-f', V), icone = $('.vr-i', V), rouvre = $('.vr-r', V), puces = $('#chips'), barre = $('.vr-h', V), dit = $('#vrS'), hote = V.closest('.lab-s');
  const live = () => A.motion() && !matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (x, a, b) => Math.min(Math.max(a, b), Math.max(a, x));
  const petit = () => innerWidth <= 860 || !matchMedia('(pointer:fine)').matches;

  /* ================= commandes ================= */
  const lien = (u, s, ext = 1) => `<a href="${esc(u)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(s)}</a>`, AIDE = {
    fr: { whoami: 'qui suis-je', about: 'mon parcours en bref', projects: 'mes projets', skills: 'mes domaines techniques', experience: 'mes stages', education: 'mes études', github: 'mon code public', contact: 'me joindre', cv: 'ouvrir mon CV', interests: 'ce que j\'aime', clear: 'vider l\'écran', fiche: 'ouvrir un projet (ex. fiche ecommerce)' },
    en: { whoami: 'who I am', about: 'my background in short', projects: 'my projects', skills: 'my technical areas', experience: 'my internships', education: 'my studies', github: 'my public code', contact: 'reach me', cv: 'open my CV', interests: 'what I like', clear: 'clear the screen', fiche: 'open a project (e.g. fiche ecommerce)' },
    ar: { whoami: 'من أنا', about: 'مساري باختصار', projects: 'مشاريعي', skills: 'مجالاتي التقنية', experience: 'تدريباتي', education: 'دراستي', github: 'الكود المفتوح', contact: 'التواصل معي', cv: 'فتح سيرتي الذاتية', interests: 'ما أحبه', clear: 'مسح الشاشة', fiche: 'فتح مشروع (مثال: fiche ecommerce)' }
  };
  const { C, HELP, alias } = E, fiches = () => K.accueil.ordre.map(id => K.projects.find(p => p.id === id));
  C.aide = () => { const l = (o, ks) => ks.map(k => `  <span class="c">${k.padEnd(13)}</span>${esc(o[k] ?? HELP.fr[k])}`).join('\n'); return `<span class="g">${esc(HELP[A.lang].title)}</span>\n${l(AIDE[A.lang], Object.keys(AIDE.fr))}\n${l(HELP[A.lang], ['simulateur', 'lab', 'playground', 'data', 'voyage', 'journal', 'master', 'langues', 'langue', 'date'])}\n<span class="q">${esc(t('vr.hint'))}</span>`; };
  C.whoami = () => `<span class="g">Seyid Ahmedsalem Cheikh</span>\n${esc(t('vr.w2'))}, ${esc(t('vr.w3'))}\n${esc(t('vr.who'))}\n${esc(t('hh.av'))}`;
  C.projets = () => fiches().map((p, i) => `<span class="q">${String(i + 1).padStart(2, '0')}</span>  <span class="g">${esc(L(p.t))}</span>  <span class="n">fiche ${p.id}</span>\n    ${esc(p.main.join(', '))}${p.repo && !p.priv ? `\n    ${lien('https://github.com/seyidmedsalem/' + p.repo, 'github.com/seyidmedsalem/' + p.repo)}` : ''}`).join('\n');
  C.fiche = a => { const p = K.projects.find(x => a && (x.id.startsWith(a) || (x.repo && x.repo.startsWith(a)) || L(x.t).toLowerCase().includes(a))); if (!p) return `<span class="r">${esc(HELP[A.lang].notfound)}</span> ${fiches().map(x => x.id).join(', ')}`; setTimeout(() => sinon(() => A.fiche(p.id)), 260); return `${esc(HELP[A.lang].open)} <span class="g">${esc(L(p.t))}</span>`; };
  C.education = () => K.education.map(x => `<span class="c">${esc(L(x.when))}</span>\n  <span class="g">${esc(L(x.t))}</span>\n  ${esc(L(x.o))}`).join('\n');
  C.github = () => { const n = K.projects.filter(p => p.repo && !p.priv); return `${lien('https://github.com/seyidmedsalem', 'github.com/seyidmedsalem')}\n${n.map(p => `  ${lien('https://github.com/seyidmedsalem/' + p.repo, p.repo)}`).join('\n')}`; };
  C.interests = () => K.hobbies[A.lang].join(A.lang === 'ar' ? '، ' : ', ');
  C.contact = () => `E-mail    ${lien(A.mailHref(), A.mailAddr(), 0)}\nGitHub    ${lien('https://github.com/seyidmedsalem', 'github.com/seyidmedsalem')}\nLinkedIn  ${lien('https://www.linkedin.com/in/seyid-cheikh/', 'linkedin.com/in/seyid-cheikh')}\n${lien('#contact', t('vr.go'), 0)}`;
  C.competences = () => K.skills.map(s => `<span class="c">${esc(L(s.n))}</span>\n  ${esc(L(s.d))}`).join('\n');
  C.experiences = () => K.experiences.map(x => `<span class="g">${esc(x.org)}</span>  <span class="q">${esc(L(x.when))}</span>\n  ${esc(L(x.role))}\n${L(x.pts).map(p => `  <span class="q">·</span> ${esc(p)}`).join('\n')}`).join('\n\n');
  const non = C.sudo; C.sudo = a => /^hire\s+seyid\b/.test(a || '') ? `<span class="g">${esc(t('vr.hire'))}</span>\n${lien('#contact', t('vr.go'), 0)}` : non(a);
  Object.assign(alias, { apropos: 'apropos', studies: 'education', etudes: 'education', 'études': 'education', interets: 'interests', 'intérêts': 'interests', hobbies: 'interests', history: 'historique', project: 'projets', projet: 'projets', skill: 'competences' });
  /* en arabe, les réponses rédigées s'écrivent de droite à gauche, même quand elles commencent par un mot latin */
  ['whoami', 'apropos', 'projets', 'competences', 'experiences', 'education', 'master', 'langues', 'interests', 'sudo'].forEach(k => { const f = C[k]; C[k] = a => { const r = f(a); return r != null && A.lang === 'ar' ? '\u200f' + r : r; }; });
  C.historique = () => E.hist.map((h, i) => `<span class="q">${String(i + 1).padStart(3)}</span>  ${esc(h)}`).join('\n');
  /* la ligne tapée : utilisateur, commande, arguments, chacun sa couleur */
  E.prompt = raw => { const [c, ...a] = raw.split(/\s+/); return `<span class="ps" dir="ltr"><span class="u">seyid@portfolio</span> <span class="d">~ %</span> <span class="k">${esc(c)}</span>${a.length ? ` <span class="n">${esc(a.join(' '))}</span>` : ''}</span>`; };
  const accueil = () => { E.out.innerHTML = ''; E.print(`<span class="hi">${esc(t('vr.w1'))}</span>\n${esc(t('vr.w2'))}\n${esc(t('vr.w3'))}\n${esc(t('vr.w4'))}\n\n${esc(t('vr.w5')).replace('{h}', '<span class="c">"help"</span>')}`); E.tw.scrollTop = 0; };
  E.welcome = accueil;
  const dis = s => { dit.textContent = ''; setTimeout(() => { dit.textContent = s; }, 40); };

  /* clavier : Tab complète (et propose), Ctrl+L vide l'écran ; les flèches sont dans le moteur */
  const NOMS = () => [...new Set([...Object.keys(AIDE.fr), ...Object.keys(C), 'help', 'projects', 'skills', 'experience', 'about', 'clear', 'lang'])].filter(k => !['sudo', 'historique'].includes(k)).sort();
  E.cmd.addEventListener('keydown', e => {
    if ((e.ctrlKey && !e.altKey && !e.metaKey) && e.key.toLowerCase() === 'l') { e.preventDefault(); e.stopImmediatePropagation(); E.out.innerHTML = ''; return; }
    if (e.key !== 'Tab' || e.shiftKey || !E.cmd.value.trim()) return;
    const v = E.cmd.value.toLowerCase(), m0 = /^(\S+)\s+(\S*)$/.exec(v), src = m0 ? (['fiche', 'open'].includes(m0[1]) ? K.accueil.ordre : ['langue', 'lang'].includes(m0[1]) ? ['fr', 'en', 'ar'] : []) : NOMS(), deb = m0 ? m0[2] : v, m = src.filter(k => k.startsWith(deb)); e.stopImmediatePropagation();
    if (!m.length) return; e.preventDefault(); let c = m[0]; m.forEach(k => { while (!k.startsWith(c)) c = c.slice(0, -1); });
    const plus = m.length === 1 ? (!m0 && ['fiche', 'open', 'langue', 'lang'].includes(c) ? ' ' : '') : ''; if (c.length > deb.length || plus) E.cmd.value = (m0 ? m0[1] + ' ' : '') + c + plus; else if (m.length > 1) E.print(`<span class="q" dir="ltr">${m.map(esc).join('   ')}</span>`);
    E.caret();
  }, true);
  /* commandes rapides : la commande s'écrit, puis s'exécute */
  puces.innerHTML = ['whoami', 'projects', 'skills', 'experience', 'github', 'contact', 'help'].map(k => `<button type="button" data-c="${k}">${k}</button>`).join('');
  let ecrit = 0; const taper = c => { clearTimeout(ecrit); if (!live()) { E.cmd.value = ''; E.run(c); E.caret(); return; } let i = 0; const pas = () => { E.cmd.value = c.slice(0, ++i); E.caret(); E.tw.scrollTop = E.tw.scrollHeight; ecrit = setTimeout(i < c.length ? pas : () => { E.cmd.value = ''; E.caret(); E.run(c); }, i < c.length ? 26 : 130); }; pas(); };
  puces.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (mode === 'min' || mode === 'clos') { ouvrir(false); setTimeout(() => taper(b.dataset.c), live() ? 260 : 0); } else taper(b.dataset.c); });
  V.addEventListener('click', e => { const a = e.target.closest('#out a[href^="#"]'); if (a && mode === 'plein') { e.preventDefault(); A.aller(a.getAttribute('href').slice(1)); } });
  W.addEventListener('click', e => { if (e.target.closest('a,button') || !e.target.closest('.tw') || String(getSelection())) return; E.cmd.focus({ preventScroll: true }); });

  /* ================= la fenêtre : un rectangle porté par des ressorts ================= */
  const R = {}; ['x', 'y', 'w', 'h', 'r', 'o', 's'].forEach(k => { R[k] = { p: 0, v: 0, t: 0 }; });
  let mode = 'normal', avant = 'normal', SW = 0, SH = 0, pos = null, tenu = null, mou = 1, vu = false, fini = null, pret = false;
  const basPuces = () => puces.offsetHeight || 0;
  const plage = () => { const m = mode === 'plein' ? (petit() ? 8 : 26) : petit() ? 10 : 22, b = V.classList.contains('serre') ? m : Math.max(m, basPuces()); return { m, b }; };
  /* la place voulue, selon l'état */
  const place = () => {
    const { m, b } = plage(), rayon = petit() ? 24 : 26;
    if (mode === 'plein') { const w = Math.min(SW - 2 * m, 1500); return { x: (SW - w) / 2, y: m + (petit() ? 0 : 4), w, h: SH - m - b - (petit() ? 6 : 16), r: rayon }; }
    const libre = !petit(), w = libre ? Math.min(SW * .79, 900) : SW - 2 * m, h = SH - b - (libre ? 74 : m + 6); let x = (SW - w) / 2, y = libre ? 36 : m;
    if (libre && pos) { x = clamp(pos[0] * SW - w / 2, 8, SW - w - 8); y = clamp(pos[1] * SH - h / 2, 8, SH - b - h + 6); }
    if (mode === 'min') return { x: SW / 2 - 32, y: (SH - b) / 2 - 32, w: 64, h: 64, r: 18 };
    return { x, y, w, h, r: rayon };
  };
  const vise = (o, vite) => { Object.entries(o).forEach(([k, v]) => { R[k].t = v; if (vite) { R[k].p = v; R[k].v = 0; } }); };
  const pose = () => {
    const f = k => R[k].p, calme = Object.values(R).every(k => k.v === 0), x = calme ? Math.round(f('x')) : f('x'), y = calme ? Math.round(f('y')) : f('y');
    W.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${Math.abs(f('s') - 1) > .0005 ? ` scale(${f('s').toFixed(4)})` : ''}`; W.style.width = Math.round(f('w')) + 'px'; W.style.height = Math.round(f('h')) + 'px'; W.style.borderRadius = f('r').toFixed(1) + 'px'; W.style.opacity = clamp(f('o'), 0, 1).toFixed(3);
    if (!icone.hidden) icone.style.transform = `translate(${Math.round(R.x.t)}px,${Math.round(R.y.t)}px)`;
  };
  const ressort = dt => { let bouge = false; const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; Object.entries(R).forEach(([k, s]) => { const drag = tenu && (k === 'x' || k === 'y'), a = drag ? 420 : mou === 2 ? 150 : 230, c = drag ? 34 : mou === 2 ? 19 : 25; for (let i = 0; i < n; i++) { s.v += (a * (s.t - s.p) - c * s.v) * h; s.p += s.v * h; } const fin = k === 'o' || k === 's' ? .0015 : .06; if (Math.abs(s.t - s.p) < fin && Math.abs(s.v) < fin * 12) { s.p = s.t; s.v = 0; } else bouge = true; }); return bouge; };
  const mesure = () => { SW = V.clientWidth; SH = V.clientHeight; V.classList.toggle('serre', mode === 'plein' && SH < 400); };
  const cale = vite => { mesure(); if (!SW) return; vise(place(), vite || !live()); V.classList.toggle('libre', !petit() && mode === 'normal'); if (vite || !live()) pose(); taille(); go(); };

  const etat = m => {
    mode = m; const cache = m === 'min' || m === 'clos'; W.classList.toggle('hors', cache); W.inert = cache; rouvre.hidden = m !== 'clos'; if (m !== 'min') icone.hidden = true;
    $$('[data-w=max],[data-w=full]', V).forEach(b => { b.setAttribute('aria-pressed', m === 'plein'); b.setAttribute('aria-label', t(m === 'plein' ? (b.dataset.w === 'max' ? 'vr.unmax' : 'vr.unfull') : 'vr.' + (b.dataset.w === 'max' ? 'max' : 'full'))); b.title = b.getAttribute('aria-label'); });
  };
  const apres = f => { fini = f; if (!live()) { fini = null; f && f(); } };
  const ouvrir = (foc = true) => {
    const de = mode; if (de !== 'min' && de !== 'clos') return; const neuf = de === 'clos'; etat('normal'); mesure(); mou = 2;
    if (neuf) { vise(place(), true); vise({ s: .96, o: 0 }, true); accueil(); } vise({ ...place(), s: 1, o: 1 }, !live()); V.classList.toggle('libre', !petit()); pose(); go(); if (foc && !petit()) E.cmd.focus({ preventScroll: true });
  };
  const reduire = () => { if (mode === 'min') return; mou = 1; etat('min'); vise(place(), !live()); V.classList.remove('libre'); pose(); icone.hidden = false; icone.style.transform = `translate(${Math.round(R.x.t)}px,${Math.round(R.y.t)}px)`; icone.focus({ preventScroll: true }); go(); };
  const fermer = () => { mou = 1; etat('clos'); V.classList.remove('libre'); vise({ s: .96, o: 0 }, !live()); pose(); rouvre.focus({ preventScroll: true }); go(); };

  /* plein écran : toute la fenêtre du navigateur, la page reste derrière ; Échap ou le même bouton pour revenir */
  let autres = [], retour = null;
  const cadreEcran = () => { const v = window.visualViewport; V.style.setProperty('--vh', Math.round(v ? v.height : innerHeight) + 'px'); V.style.setProperty('--vy', Math.round(v ? v.offsetTop : 0) + 'px'); };
  const plein = (on, ensuite) => {
    if (on === (mode === 'plein')) return; mou = 1; const h = hote.getBoundingClientRect(), g = { x: R.x.p, y: R.y.p };
    if (on) {
      retour = document.activeElement; cadreEcran(); V.classList.add('plein'); root.classList.add('vr-on'); etat('plein'); V.setAttribute('role', 'dialog'); V.setAttribute('aria-modal', 'true'); V.setAttribute('aria-label', t('vr.win'));
      autres = []; let n = V; while (n && n !== document.body) { [...n.parentElement.children].forEach(c => { if (c !== n && !c.inert && !/^(SCRIPT|STYLE|DIALOG)$/.test(c.tagName)) { c.inert = true; autres.push(c); } }); n = n.parentElement; }
      mesure(); const hy = h.top - (parseFloat(getComputedStyle(V).getPropertyValue('--vy')) || 0); vise({ x: h.left + g.x, y: hy + g.y, w: R.w.p, h: R.h.p }, true); fini = null; cale(false); if (!live()) pose(); if (!petit()) E.cmd.focus({ preventScroll: true });
    } else {
      autres.forEach(c => { c.inert = false; }); autres = []; root.classList.remove('vr-on'); ['role', 'aria-modal', 'aria-label'].forEach(a => V.removeAttribute(a)); etat('normal'); V.classList.add('nu');
      const w = hote.clientWidth, H = hote.clientHeight; SW = w; SH = H; V.classList.remove('serre'); const p = place(); vise({ ...p, x: p.x + h.left, y: p.y + h.top - (V.getBoundingClientRect().top) }, !live());
      apres(() => { V.classList.remove('plein', 'nu'); V.style.removeProperty('--vh'); V.style.removeProperty('--vy'); mesure(); vise(place(), true); V.classList.toggle('libre', !petit()); taille(); pose(); image(); E.tw.scrollTop = E.tw.scrollHeight; if (ensuite) ensuite(); }); pose(); go();
      if (!ensuite && retour && retour.isConnected && V.contains(retour)) retour.focus({ preventScroll: true });
    }
  };
  const sinon = f => mode === 'plein' ? plein(false, f) : f();
  const copier = async b => { const s = E.out.innerText.replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim(); let ok = false; try { await navigator.clipboard.writeText(s); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0;left:0;top:0'; V.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } a.remove(); b.focus({ preventScroll: true }); } dis(t(ok ? 'vr.copied' : 'vr.nocopy')); if (!ok) return; const p = b.querySelector('path'), d = b.dataset.d || (b.dataset.d = p.getAttribute('d')); b.classList.add('fait'); p.setAttribute('d', 'M3 8.500 6.500 12 13 4.500'); clearTimeout(b.t); b.t = setTimeout(() => { b.classList.remove('fait'); p.setAttribute('d', d); }, 1500); };
  V.addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b) return; const k = b.dataset.w;
    if (k === 'close') sinon(fermer); else if (k === 'min') sinon(reduire); else if (k === 'max' || k === 'full') plein(mode !== 'plein'); else if (k === 'open') ouvrir(); else if (k === 'copy') copier(b); else if (k === 'clear') { E.out.innerHTML = ''; dis(t('vr.clear')); if (!petit()) E.cmd.focus({ preventScroll: true }); }
  });
  barre.addEventListener('dblclick', e => { if (!e.target.closest('button')) plein(mode !== 'plein'); });
  V.addEventListener('keydown', e => {
    if (mode !== 'plein') return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); plein(false); return; }
    if (e.key !== 'Tab' || e.defaultPrevented) return; const f = $$('button,a[href],input', V).filter(x => x.getClientRects().length), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  if (window.visualViewport) ['resize', 'scroll'].forEach(n => visualViewport.addEventListener(n, () => { if (mode !== 'plein') return; cadreEcran(); cale(petit()); E.tw.scrollTop = E.tw.scrollHeight; }));

  /* déplacement par la barre : la fenêtre suit avec un peu d'inertie, et ne sort jamais de son cadre */
  barre.addEventListener('pointerdown', e => { if (e.button || mode !== 'normal' || petit() || e.target.closest('button')) return; e.preventDefault(); tenu = { dx: e.clientX - R.x.t, dy: e.clientY - R.y.t, id: e.pointerId, l: [] }; try { barre.setPointerCapture(e.pointerId); } catch (x) {} V.classList.add('tenu'); go(); });
  const borne = (x, y) => { const { b } = plage(); return [clamp(x, 8, SW - R.w.t - 8), clamp(y, 8, SH - b - R.h.t + 6)]; };
  barre.addEventListener('pointermove', e => { if (!tenu || e.pointerId !== tenu.id) return; const [x, y] = borne(e.clientX - tenu.dx, e.clientY - tenu.dy); vise({ x, y }, !live()); tenu.l.push([performance.now(), x, y]); if (tenu.l.length > 6) tenu.l.shift(); if (!live()) pose(); go(); });
  const lache = () => { if (!tenu) return; const l = tenu.l, a = l[0], b = l[l.length - 1]; let [x, y] = [R.x.t, R.y.t]; if (live() && a && b && b[0] - a[0] > 8 && performance.now() - b[0] < 60) { const k = 130 / (b[0] - a[0]); [x, y] = borne(x + clamp((b[1] - a[1]) * k, -160, 160), y + clamp((b[2] - a[2]) * k, -90, 90)); } vise({ x, y }, !live()); pos = [(x + R.w.t / 2) / SW, (y + R.h.t / 2) / SH]; tenu = null; mou = 2; V.classList.remove('tenu'); go(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => barre.addEventListener(n, lache));

  /* ================= la lumière ================= */
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', FS = `precision highp float;
  uniform vec2 R;uniform float T,L,O,D,Q;uniform vec4 W;uniform vec3 M;
  float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
  float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  /* rideaux de lumière : trois ondes à des profondeurs différentes ; s = flou (0 net, 1 vu à travers le verre) */
  vec3 fond(vec2 p,float s){
    vec2 u=(p-.5*R)/clamp(R.y,420.,760.);float b=0.,c=0.;
    for(int i=0;i<3;i++){float f=float(i),z=1.-f*.24;
      float y=(f-1.)*.30+.05+.20*sin(u.x*(1.25+.3*f)+T*(.055+.018*f)+f*2.2)+.085*sin(u.x*2.7-T*.08+f*4.1),d=u.y-y;
      float w=mix(.15,.27,s)+.05*sin(u.x*1.9+T*.10+f*1.3),bas=d>0.?w*1.9:w*.62;
      float a=.55+.45*sin(u.x*1.15-T*.06+f*2.6);
      b+=exp(-d*d/(bas*bas))*a*z*.62;
      float k=mix(.010,.055,s)*(1.+f*.7);c+=exp(-d*d/(k*k))*(.35+.65*pow(max(sin(u.x*1.45+T*.075+f*2.),0.),3.))*z*mix(1.,.42,s);}
    float v=length(u*vec2(.72,1.));b*=1.-.42*smoothstep(.45,1.15,v);
    vec3 n=vec3(.014,.019,.036)+vec3(.030,.155,.62)*b+vec3(.10,.30,.52)*b*b*.42+vec3(.80,.90,1.)*c*.50;
    vec3 j=mix(vec3(.948,.963,.988),vec3(.545,.735,.985),clamp(b*.80,0.,1.));j=mix(j,vec3(1.),clamp(c*.85,0.,1.));
    vec3 q=mix(n,j,L);
    if(s<.55)for(int i=0;i<2;i++){float f=float(i),C=74.+f*46.;vec2 e=p+vec2(T*(3.2-f*5.),-T*(4.6-f*1.8))+f*31.,g=floor(e/C),h=vec2(ha(g+f*7.),ha(g+13.7));float o=length(e-(g+.2+.6*h)*C),l=smoothstep(1.7-f*.5,.2,o)*step(.5,h.x)*(.35+.65*sin(T*.5+h.y*6.28)*sin(T*.5+h.y*6.28));q=mix(q,mix(vec3(.80,.89,1.),vec3(.20,.42,.88),L),l*(1.-s*1.8)*.75);}
    return q;}
  void main(){
    vec2 p=vec2(gl_FragCoord.x,gl_FragCoord.y)/D;p.y=R.y-p.y;vec2 q=p-W.xy;float d=sd(q,W.zw,Q),a=smoothstep(.7,-.7,d)*O;vec3 c=vec3(0.);
    if(a<.999){c=fond(p,0.);float o=max(sd(q-vec2(0.,20.),W.zw-10.,Q),0.),o2=max(d,0.);
      /* ombre portée douce, et un peu de lumière concentrée sous la plaque, comme sous un vrai verre */
      c=mix(c,mix(vec3(.004,.006,.014),vec3(.44,.56,.76),L),O*(exp(-o/30.)*mix(.62,.34,L)+exp(-o2/6.)*mix(.30,.10,L)));
      c+=O*exp(-abs(sd(q-vec2(0.,13.),W.zw-2.,Q))/9.)*smoothstep(0.,1.,q.y/W.w)*mix(vec3(.05,.13,.30),vec3(.10,.09,.05),L)*.8;}
    if(a>.001){
      vec2 e=vec2(1.2,0.),n=vec2(sd(q+e.xy,W.zw,Q)-sd(q-e.xy,W.zw,Q),sd(q+e.yx,W.zw,Q)-sd(q-e.yx,W.zw,Q));n/=max(length(n),1e-4);
      float B=clamp(min(W.z,W.w)*.19,20.,46.),k=clamp(1.+d/B,0.,1.),k2=k*k,k5=k2*k2*k;
      /* la tranche courbe dévie l'image vers l'intérieur ; au centre, elle est seulement adoucie */
      vec3 g=fond(p-n*k2*mix(k,1.,.35)*74.+vec2(n.y,-n.x)*k2*k*9.,1.-.92*smoothstep(.12,.80,k));float l=dot(g,vec3(.30,.59,.11));g=mix(vec3(l),g,1.32);
      vec3 nuit=g*.60+vec3(.020,.026,.042),jour=mix(g,vec3(1.),.40);
      /* derrière le texte, la clarté est bornée : le contraste tient quelles que soient les lumières */
      vec3 mx=mix(vec3(.105,.150,.265),vec3(1.),k5);nuit=mx*(1.-exp(-nuit/mx));jour=max(jour,mix(vec3(.800,.865,.960),vec3(0.),k5));g=mix(nuit,jour,L);
      vec2 u=normalize(mix(vec2(-.42,-.91),(M.xy-W.xy)/max(length(M.xy-W.xy),1.),M.z*.85));float f=max(dot(n,u),0.),r=max(-dot(n,u),0.);
      g+=k5*(.09+.72*f*f)*mix(vec3(.40,.52,.72),vec3(.55),L)+k5*r*r*r*mix(vec3(.10,.24,.52),vec3(.16),L);
      g*=1.-mix(.26,.07,L)*smoothstep(.50,.72,k)*(1.-smoothstep(.72,.94,k));
      float s=dot(p-M.xy,p-M.xy);g+=exp(-s/44000.)*M.z*mix(vec3(.022,.036,.062),vec3(.05),L);
      c=mix(c,g,a);}
    c+=(ha(p+fract(T))-.5)/170.;gl_FragColor=vec4(c,1.);}`;
  let gl = null, U = {}, dpr = 1, T = 0, raf = 0, last = 0, bouge = 0, lent = 0, saut = false, mx = .3, my = 0, tx = .3, ty = 0, mf = 0, mt = 0, qual = 1;
  const allumer = () => { try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!gl) throw 0; const p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); ['R', 'T', 'L', 'O', 'D', 'Q', 'W', 'M'].forEach(k => { U[k] = gl.getUniformLocation(p, k); }); V.classList.remove('sans'); } catch (e) { if (e) console.warn('verre : repli sans WebGL', e.message || ''); gl = null; V.classList.add('sans'); } };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; V.classList.add('sans'); }); cv.addEventListener('webglcontextrestored', () => { allumer(); taille(); image(); });
  const taille = () => { dpr = Math.min(devicePixelRatio || 1, (petit() ? 1.25 : 1.6)) * qual; const w = Math.round(V.clientWidth * dpr), h = Math.round(V.clientHeight * dpr); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } };
  const image = () => {
    const ww = R.w.p * R.s.p, hh = R.h.p * R.s.p, X = R.x.p + R.w.p / 2, Y = R.y.p + R.h.p / 2; W.style.setProperty('--mx', (mx * SW - R.x.p).toFixed(0) + 'px'); W.style.setProperty('--my', (my * SH - R.y.p).toFixed(0) + 'px'); if (!gl) return;
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width / dpr, cv.height / dpr); gl.uniform1f(U.T, T); gl.uniform1f(U.L, root.dataset.theme === 'lunar' ? 1 : 0); gl.uniform1f(U.O, V.classList.contains('nu') ? 0 : clamp(R.o.p, 0, 1)); gl.uniform1f(U.D, dpr); gl.uniform1f(U.Q, R.r.p); gl.uniform4f(U.W, X, Y, ww / 2, hh / 2); gl.uniform3f(U.M, mx * SW, my * SH, mf); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const boucle = n => {
    raf = 0; if (!vu || document.hidden) return; const ms = n - last; last = n; const dt = Math.min(.05, ms / 1000), anim = ressort(dt); if (anim) { pose(); bouge = n; } else if (fini) { const f = fini; fini = null; pose(); f(); } else if (bouge && n - bouge < 60) pose();
    if (!live()) { T = 40; image(); if (anim) go(); return; }
    /* sans pointeur, la lumière se promène seule, très lentement */
    if (!mt) { tx = .5 + .42 * Math.sin(T * .11); ty = .22 + .2 * Math.cos(T * .09); } mx += (tx - mx) * .09; my += (ty - my) * .09; mf += ((mt ? 1 : .55) - mf) * .06; T += dt;
    const vif = n - bouge < 500; saut = !saut; if (vif || saut) image(); if (vif && ms > 26 && ms < 200) lent++; else lent = Math.max(0, lent - .25); if (lent > 26 && qual > .5) { lent = 0; qual *= .75; taille(); }
    raf = requestAnimationFrame(boucle);
  };
  function go() { if (!raf && vu) { last = performance.now(); raf = requestAnimationFrame(boucle); } }
  V.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = V.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; mt = 1; bouge = performance.now(); }, { passive: true }); V.addEventListener('pointerleave', () => { mt = 0; });
  addEventListener('themechange', () => { if (vu) image(); }); new MutationObserver(() => { if (vu) requestAnimationFrame(() => image()); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', go);

  /* première apparition, quand on arrive au laboratoire */
  const naitre = () => { pret = true; V.classList.add('pret'); allumer(); mesure(); vise(place(), true); vise({ s: 1, o: 1 }, true); if (live()) { vise({ s: .96, o: 0 }, true); mou = 2; vise({ s: 1, o: 1 }); } taille(); pose(); image(); V.classList.toggle('libre', !petit()); };
  new IntersectionObserver(e => { vu = e[e.length - 1].isIntersecting; if (vu && !pret) naitre(); if (vu) { if (V.clientWidth !== SW && mode !== 'plein') cale(true); go(); } }, { rootMargin: '6% 0px' }).observe(V);
  new ResizeObserver(() => { if (!pret || !V.clientWidth) return; if (mode === 'plein') cadreEcran(); if (V.classList.contains('nu')) return; cale(true); image(); }).observe(hote); addEventListener('resize', () => { if (mode === 'plein') { cadreEcran(); cale(true); image(); } });
  A.onLang(() => { accueil(); etat(mode); $$('.vr-o button,.vr-b button', V).forEach(b => { b.title = b.getAttribute('aria-label'); }); E.caret(); if (pret) cale(true); });
  window.VERRE = { sortir: f => sinon(f), focus: () => { if (mode === 'min' || mode === 'clos') ouvrir(); else E.cmd.focus({ preventScroll: true }); }, get mode() { return mode; }, get rect() { return ['x', 'y', 'w', 'h'].map(k => Math.round(R[k].p)); }, get repos() { return Object.values(R).every(s => s.v === 0); }, get gl() { return !!gl; }, get qualite() { return qual; }, get T() { return T; } };
})();
