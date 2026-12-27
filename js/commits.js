/* Visitor Commits : les visiteurs laissent un mot, comme un commit.
   Les empreintes publiées sont dans data/commits.json, un vrai fichier du dépôt : tout le monde voit les mêmes. Le formulaire envoie un message (Formspree, comme le contact) ;
   Seyid le relit, puis l'ajoute avec _tools/commits.py. En attendant, seul le visiteur voit la sienne, marquée « en attente » : elle n'est jamais présentée comme publiée. */
(() => {
  const A = window.APP, S = document.getElementById('commits'); if (!A || !S) return;
  const { t, esc } = A, $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)], F = $('#cForm'), box = $('.vc-s', S), ol = $('.vc-o', S), svg = $('svg', box), D = $('.vc-d', S), ok = $('#cOk'), btn = $('#cBtn'), f = { nom: $('#cNom'), msg: $('#cMsg'), hp: $('#cHp') }, NS = 'http://www.w3.org/2000/svg';
  const endpoint = (F.dataset.endpoint || ($('#form') || { dataset: {} }).dataset.endpoint || '').trim(), arrive = Date.now(), REAC = ['bravo', 'inspirant', 'curieux', 'suite'], CLE = 'empreintes', PAUSE = 600000, JOUR = 3;
  const GL = { bravo: 'M12 3.500V9M12 15v5.500M3.500 12H9M15 12h5.500M6.200 6.200l3 3M14.800 14.800l3 3M17.800 6.200l-3 3M9.200 14.800l-3 3', inspirant: 'M9.500 17.500h5M10.500 20.500h3M12 3.500a5.700 5.700 0 0 1 3.300 10.300c-.700.600-.800 1.200-.800 2h-5c0-.800-.100-1.400-.800-2A5.700 5.700 0 0 1 12 3.500', curieux: 'M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15 15l5 5', suite: 'M4 12h15M13.500 6.500 19 12l-5.500 5.500' };
  let liste = [], att = [], sel = null, nx = [], T0 = 0;

  /* ---------- données : tout est contrôlé avant l'affichage, et affiché comme du texte ---------- */
  const net = (s, n) => String(s == null ? '' : s).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const valide = c => { if (!c || typeof c !== 'object') return null; const x = { id: /^[0-9a-f]{7}$/.test(c.id) ? c.id : '', nom: net(c.nom, 24), message: net(c.message, 160), reaction: REAC.includes(c.reaction) ? c.reaction : '', date: isNaN(Date.parse(c.date)) ? '' : c.date, site: c.site === true }; return x.id && x.message && x.date ? x : null; };
  const lire = () => { try { const v = JSON.parse(localStorage.getItem(CLE) || '[]'); return Array.isArray(v) ? v.map(c => ({ ...valide(c), t: +c.t || 0 })).filter(c => c.id) : []; } catch (e) { return []; } }, ecrire = v => { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch (e) {} };
  const empreinte = async c => { try { const h = await crypto.subtle.digest('SHA-1', new TextEncoder().encode([c.nom, c.message, c.reaction, c.date].join('\n'))); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 7); } catch (e) { return ''; } };
  const jour = c => new Intl.DateTimeFormat(A.locale ? A.locale() : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(c.date)), tous = () => [...liste, ...att], glyphe = r => r ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GL[r]}"/></svg>` : '';

  /* ---------- la ligne ---------- */
  const el = (n, a) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
  const dessiner = () => {
    const L = tous(), vis = box.clientWidth, h = box.clientHeight, y = h * .54; if (!vis) return; const petit = vis < 620, pas = Math.max(petit ? 96 : 118, Math.min(petit ? 150 : 210, (vis - 200) / Math.max(1, L.length))), x0 = petit ? 34 : 70, w = Math.max(vis, x0 + pas * L.length + (petit ? 96 : 150)), rtl = document.documentElement.dir === 'rtl', X = v => rtl ? w - v : v;
    ol.style.width = svg.style.width = w + 'px'; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.textContent = ''; nx = L.map((c, i) => ({ x: x0 + pas * i, y: c.site ? y : y + (i % 2 ? -1 : 1) * h * .19 })); const tete = { x: x0 + pas * L.length, y };
    svg.append(el('path', { class: 'm', d: `M${X(0)} ${y}H${X(tete.x)}` }), el('path', { class: 'd', d: `M${X(tete.x + 16)} ${y}H${X(w)}` }));
    L.forEach((c, i) => { if (c.site) return; const n = nx[i], r = Math.min(46, pas * .42); svg.append(el('path', { class: 'b' + (c.t ? ' at' : ''), d: `M${X(n.x - r)} ${y}C${X(n.x - r * .45)} ${y} ${X(n.x - r * .55)} ${n.y} ${X(n.x)} ${n.y}S${X(n.x + r * .45)} ${y} ${X(n.x + r)} ${y}` })); });
    ol.innerHTML = L.map((c, i) => `<li style="left:${X(nx[i].x).toFixed(1)}px;top:${nx[i].y.toFixed(1)}px" class="${c.t ? 'at' : c.site ? 'si' : ''}${i % 2 && !c.site ? ' ht' : ''}"><button type="button" data-n="${i}" aria-pressed="${c.id === sel}" aria-label="${esc(`${c.nom || t('vc.anon')}, ${jour(c)}`)}"><i></i><span dir="ltr">${c.id}</span></button></li>`).join('') + `<li class="te" aria-hidden="true" style="left:${X(tete.x).toFixed(1)}px;top:${y.toFixed(1)}px"><i></i><span>${esc(t('vc.vous'))}</span></li>`; box.tete = { x: X(tete.x), y }; box.classList.toggle('long', w > vis + 2);
  };
  const montrer = (c, anime) => {
    if (!c) return; sel = c.id; $$('button', ol).forEach(b => b.setAttribute('aria-pressed', tous()[+b.dataset.n].id === sel));
    D.innerHTML = `<div class="${anime ? 'va' : ''}"><p class="vc-i" dir="ltr">commit ${c.id}</p><p class="vc-m" dir="auto">${esc(c.message)}</p><p class="vc-w"><b dir="auto">${esc(c.nom || t('vc.anon'))}</b><time datetime="${esc(c.date)}">${esc(jour(c))}</time>${c.reaction ? `<span class="vc-e">${glyphe(c.reaction)}${esc(t('vc.r.' + c.reaction))}</span>` : ''}</p>${c.t ? `<p class="vc-a">${esc(t('vc.att'))}</p>` : ''}</div>`;
  };
  ol.addEventListener('click', e => { const b = e.target.closest('button'); if (b) montrer(tous()[+b.dataset.n], true); });
  ol.addEventListener('keydown', e => { const b = e.target.closest('button'), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !d) return; e.preventDefault(); const l = $$('button', ol), n = l[Math.max(0, Math.min(l.length - 1, +b.dataset.n + (d)))]; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', inline: 'center', behavior: A.motion() ? 'smooth' : 'auto' }); montrer(tous()[+n.dataset.n], true); });

  /* ---------- le mur de l'accueil : des notes de verre. Les notes publiées sont les mêmes pour tout le monde ; celle du visiteur porte la mention « visible par vous seul » ; aucune n'est inventée au nom d'un visiteur. ---------- */
  const M = $('.mur', S), plus = $('#trB'); let page = 0, neuve = '';
  /* places : gauche, haut (0 à 1), inclinaison. La première est au centre : la note du visiteur, ou la place vide qui l'attend. */
  const GRAND = [[.50, .56, -1.6], [.06, .10, -4], [.92, .16, 3.2], [.17, .92, 2.4], [.84, .94, -3], [.33, .02, 1.8], [.68, .02, -2.2], [0, .52, 3]], PETIT = [[.94, .96, -2.4], [.02, .02, -3], [.98, .16, 2.6], [0, .90, 2.2], [.5, .46, -1.4]];
  const mur = () => {
    if (!M) return; const w = M.clientWidth, h = M.clientHeight, P = w < 700 ? PETIT.slice(0, h > 430 ? 5 : h > 340 ? 4 : h > 200 ? 3 : 2) : GRAND.slice(0, h > 400 ? 8 : 5), moi = att[att.length - 1];
    const pub = [...liste].reverse(), L = pub, n = P.length - 1, pages = Math.ceil(L.length / n) || 1; page %= pages; if (plus) plus.hidden = pages < 2;
    M.replaceChildren(...[moi || null, ...L.slice(page * n, page * n + n)].map((c, i) => {
      const e = document.createElement('li'), a = (k, x, d) => { const q = document.createElement(k); q.textContent = x; if (d) q.dir = 'auto'; return q; }; [e.style.cssText] = [`--x:${P[i][0]};--y:${P[i][1]};--r:${P[i][2]}deg;--i:${i}`];
      if (!c) { e.className = 'note libre'; const b = a('button', t('nt.vide')); b.type = 'button'; b.onclick = () => f.msg.focus({ preventScroll: true }); e.append(b); return e; }
      e.className = 'note' + (c.t ? ' moi' : '') + (c.id && c.id === neuve ? ' neuve' : ''); const p = document.createElement('p'); p.className = 'note-p'; p.append(a('b', c.nom || t('vc.anon'), true), a('span', jour(c))); e.append(a('p', c.message, true), p); if (c.t) { const q = a('p', t('nt.att')); q.className = 'note-a'; e.append(q); } return e;
    }));
  };
  if (M) {
    if (plus) plus.onclick = () => { page++; mur(); }; let lw = 0, lh = 0; new ResizeObserver(() => { const w = M.clientWidth, h = M.clientHeight; if (Math.abs(w - lw) < 2 && Math.abs(h - lh) < 60) return; lw = w; lh = h; mur(); }).observe(M);
    /* pendant l'écriture, le mur s'écarte : la place est au sable */
    const ecrit = () => S.classList.toggle('ecrit', !!f.msg.value.trim() || (document.activeElement === f.msg)); F.addEventListener('focusin', ecrit); F.addEventListener('focusout', () => setTimeout(ecrit, 80)); f.msg.addEventListener('input', ecrit); M.pose = () => { document.activeElement === f.msg && f.msg.blur(); ecrit(); };
    /* à la souris, chaque note se déplace */
    let g = null; M.addEventListener('pointerdown', e => { const n = e.target.closest('.note:not(.libre)'); if (!n || e.pointerType !== 'mouse' || e.button) return; const [x, y] = (n.dataset.d || '0,0').split(',').map(Number); g = { n, x: e.clientX - x, y: e.clientY - y }; n.setPointerCapture(e.pointerId); n.classList.add('prise'); M.append(n); e.preventDefault(); });
    M.addEventListener('pointermove', e => { if (!g) return; const x = e.clientX - g.x, y = e.clientY - g.y; g.n.dataset.d = x + ',' + y; g.n.style.transform = `translate(${x}px,${y}px)`; }); ['pointerup', 'pointercancel'].forEach(k => M.addEventListener(k, () => { if (g) g.n.classList.remove('prise'); g = null; }));
  }

  /* ---------- le formulaire ---------- */
  if (!F.hasAttribute('data-simple')) $('.vc-rs', F).insertAdjacentHTML('beforeend', REAC.map((r, i) => `<label><input type="radio" name="reaction" value="${r}"${i ? '' : ' checked'}><span>${glyphe(r)}<b data-r="${r}"></b></span></label>`).join(''));
  const dire = (c, k, v) => { ok.className = 'fstatus ' + c; ok.dataset.k = k; ok.innerHTML = `<p>${esc(t(k, v))}</p>`; }, compte = () => { $('#cN').textContent = `${f.msg.value.length} / ${f.msg.maxLength}`; };
  /* la ligne de code : chaque champ prend la largeur de ce qu'on y écrit. Entrée passe du message au nom, puis envoie. */
  const ajuste = () => { if (!F.hasAttribute('data-simple')) return; [f.msg, f.nom].forEach(e => { e.parentNode.style.setProperty('--n', Math.max(e.value.length, e.placeholder.length) + 1); }); f.msg.style.height = 'auto'; f.msg.style.height = f.msg.scrollHeight + 2 + 'px'; };
  [f.msg, f.nom].forEach(e => e.addEventListener('input', ajuste)); if (F.hasAttribute('data-simple')) { new ResizeObserver(ajuste).observe(F); document.fonts?.ready.then(ajuste); }
  f.msg.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.shiftKey || e.isComposing || !F.hasAttribute('data-simple')) return; e.preventDefault(); f.nom.value.trim() ? F.requestSubmit() : f.nom.focus({ preventScroll: true }); });
  f.msg.addEventListener('input', () => { compte(); if (ok.classList.contains('bad')) { ok.className = 'fstatus'; ok.textContent = ''; } f.msg.removeAttribute('aria-invalid'); });
  /* le message devient un signal : il quitte le champ, rejoint la ligne, et son nœud s'allume */
  const transmettre = fini => {
    if (!A.motion() || !box.clientWidth) return fini(); if (box.scrollWidth > box.clientWidth) box.scrollLeft = box.scrollWidth;
    const g = $('.vc-g', S), G = g.getBoundingClientRect(), B = box.getBoundingClientRect(), a = f.msg.getBoundingClientRect(), p0 = [a.left - G.left + a.width / 2, a.top - G.top + a.height / 2], p2 = [B.left - G.left + box.tete.x - box.scrollLeft, B.top - G.top + box.tete.y], p1 = [p0[0], p2[1] + (p0[1] - p2[1]) * .1], s = document.createElement('i'); s.className = 'vc-x'; g.append(s); f.msg.classList.add('part');
    const at = u => [0, 1].map(k => (1 - u) ** 2 * p0[k] + 2 * u * (1 - u) * p1[k] + u * u * p2[k]), t0 = performance.now(), pas = n => { const u = Math.min(1, (n - t0) / 980), e = u * u * (3 - 2 * u), q = at(e), z = at(Math.max(0, e - .05)), r = Math.atan2(q[1] - z[1], q[0] - z[0]); s.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) rotate(${r.toFixed(3)}rad) scaleX(${(1 + 5 * Math.sin(u * Math.PI)).toFixed(2)})`; if (u < 1) return requestAnimationFrame(pas); s.remove(); f.msg.classList.remove('part'); fini(); }; requestAnimationFrame(pas);
  };
  const recu = c => { att.push(c); ecrire(att); transmettre(() => { dessiner(); montrer(c, true); const i = tous().length - 1, b = $(`button[data-n="${i}"]`, ol); if (b) { b.parentNode.classList.add('ne'); const r = b.getBoundingClientRect(); if (window.FOND) FOND.onde(r.left + r.width / 2, r.top + r.height / 2, .34, 1700); } }); f.msg.value = ''; ajuste(); compte(); dire('good', F.hasAttribute('data-simple') ? 'dz.recu' : 'vc.ok', { id: c.id }); if (window.DESERT && DESERT.envole) { const q = M && M.getBoundingClientRect(); DESERT.envole(q ? q.left + q.width / 2 : innerWidth / 2, q ? q.top + q.height * .56 : innerHeight * .4); } if (M) setTimeout(() => { neuve = c.id; mur(); M.pose(); }, A.motion() ? 1300 : 0); };
  F.addEventListener('submit', async e => {
    e.preventDefault(); if (btn.disabled) return; const m = net(f.msg.value, 140), nom = net(f.nom.value, 24);
    if (m.length < 3) { f.msg.setAttribute('aria-invalid', 'true'); dire('bad', 'vc.court'); f.msg.focus(); return; }
    if (/(https?:|www\.|\b[\w-]+\.(com|net|org|ru|io|xyz|shop|top|info|biz|link)\b|<\s*\/?\w)/i.test(m + ' ' + nom)) { f.msg.setAttribute('aria-invalid', 'true'); dire('bad', 'vc.lien'); f.msg.focus(); return; }
    /* limites : champ piège, trois secondes au moins sur la page, dix minutes entre deux envois, trois par jour */
    const h = lire().map(x => x.t).concat(T0 || []), n = Date.now(); if (f.hp.value || n - arrive < 3000) return dire('bad', 'vc.vite'); if (h.some(x => n - x < PAUSE)) return dire('bad', 'vc.pause'); if (h.filter(x => n - x < 864e5).length >= JOUR) return dire('bad', 'vc.jour');
    if (!endpoint) return dire('bad', 'vc.off'); if (navigator.onLine === false) return dire('bad', 'f.offline');
    const c = { nom, message: m, reaction: (new FormData(F)).get('reaction') || '', date: new Date().toISOString().slice(0, 16) + 'Z' }; c.id = await empreinte(c);
    btn.disabled = true; F.setAttribute('aria-busy', 'true'); btn.classList.add('loading'); ok.className = 'fstatus'; ok.textContent = ''; const ct = new AbortController(), to = setTimeout(() => ct.abort(), 15000);
    try {
      const d = new FormData(); d.append('_subject', `Visitor Commit ${c.id}`); d.append('pseudonyme', nom || '-'); d.append('message', m); d.append('reaction', c.reaction); d.append('commit', JSON.stringify(c));
      const r = await fetch(endpoint, { method: 'POST', body: d, signal: ct.signal, headers: { Accept: 'application/json' } }); let j = {}; try { j = await r.json(); } catch (_) {}
      if (r.status === 429) throw Object.assign(new Error('429'), { key: 'vc.quota' }); if (!r.ok || j.ok !== true) throw new Error(r.status);
      T0 = Date.now(); recu({ ...c, t: T0 });
    } catch (x) { dire('bad', x.key || (x.name === 'AbortError' ? 'f.timeout' : 'vc.err')); } finally { clearTimeout(to); btn.disabled = false; F.removeAttribute('aria-busy'); btn.classList.remove('loading'); }
  });

  /* ---------- départ ---------- */
  const mots = () => { $$('[data-r]', F).forEach(e => { e.textContent = t('vc.r.' + e.dataset.r); }); ajuste(); compte(); if (ok.dataset.k && ok.textContent) dire(ok.className.replace('fstatus ', ''), ok.dataset.k, { id: att.length ? att[att.length - 1].id : '' }); dessiner(); mur(); montrer(tous().find(c => c.id === sel) || tous()[tous().length - 1]); };
  const charger = async () => {
    let j = null; try { j = await (await fetch('/data/commits.json', { cache: 'no-cache' })).json(); } catch (e) {}
    liste = ((j && j.commits) || []).map(valide).filter(Boolean).sort((a, b) => Date.parse(a.date) - Date.parse(b.date)); const pub = new Set(liste.map(c => c.id)); att = lire(); const reste = att.filter(c => !pub.has(c.id)); if (reste.length !== att.length) ecrire(reste); att = reste;
    S.classList.toggle('vide', !tous().length); mots(); if (box.scrollWidth > box.clientWidth) box.scrollLeft = box.scrollWidth;
  };
  A.onLang(mots); new ResizeObserver(dessiner).observe(box); charger();
  window.COMMITS = { get liste() { return liste; }, get attente() { return att; }, endpoint: !!endpoint };
})();
