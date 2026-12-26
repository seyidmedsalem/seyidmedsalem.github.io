/* Accueil : « Derrière un clic » (la démonstration E-commerce) et « Voir le code ».
   Rien ne part sur le réseau : le parcours, les adresses et les réponses sont ceux du projet
   ecommerce-microservices-springboot, rejoués à vitesse ralentie. La boutique, elle, est dessinée pour la démonstration. */
(() => {
  const A = window.APP; if (!A) return;
  const { $, $$, t, L, esc } = A, live = () => A.motion() && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = x => x * x * (3 - 2 * x);

  const iso = $('.pj-m .iso');
  if (iso) {
    /* ---------- le plan : sept modules et leur base, en volume ---------- */
    const N = { client: [-3.95, 1.45, .5, .16, 'Client'], gateway: [-2.05, 1.45, .7, .62, 'Gateway'], eureka: [-1.75, -1.25, .56, .36, 'Eureka'], config: [.35, -1.75, .56, .36, 'Config'], orders: [.25, 1.45, .7, .8, 'Orders'], customers: [2.75, -.5, .64, .54, 'Customers'], products: [2.6, 2.1, .64, .7, 'Products'], stock: [4.35, .95, .5, .62, 'H2'] };
    const LK = [['client', 'gateway'], ['gateway', 'orders'], ['gateway', 'eureka'], ['orders', 'customers'], ['orders', 'products'], ['gateway', 'products'], ['orders', 'config'], ['customers', 'config'], ['eureka', 'config'], ['products', 'stock']];
    const U = 92, P = (x, y, z = 0) => [515 + (x - y) * U * .866, 262 + (x + y) * U * .5 - z * U], q = a => a.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
    const nom = (k, n, x, y, a) => `<text transform="matrix(.866 .5 -.866 .5 ${P(x - a, y + a + .36).map(v => v.toFixed(1)).join(' ')})">${esc(n)}</text>`;
    const base = (k, [x, y, s, h, n]) => { const c = P(x, y), rx = s * U * 1.02, ry = rx * .56, H = h * U, el = z => `<ellipse class="${z ? 'cy' : 'cl'}" cx="${c[0].toFixed(1)}" cy="${(c[1] - z).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>`; return `<g class="md" data-n="${k}" tabindex="0" role="button" aria-label="${n}"><ellipse class="sh" cx="${(c[0] + 10).toFixed(1)}" cy="${(c[1] + 12).toFixed(1)}" rx="${(rx * 1.12).toFixed(1)}" ry="${(ry * 1.12).toFixed(1)}"/><g class="up"><path class="cl" d="M${(c[0] - rx).toFixed(1)} ${(c[1] - H).toFixed(1)}V${c[1].toFixed(1)}a${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(rx * 2).toFixed(1)} 0V${(c[1] - H).toFixed(1)}Z"/>${[.36, .68].map(f => `<path class="in" d="M${(c[0] - rx).toFixed(1)} ${(c[1] - H * f).toFixed(1)}a${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(rx * 2).toFixed(1)} 0"/>`).join('')}${el(H)}<ellipse class="led" cx="${c[0].toFixed(1)}" cy="${(c[1] - H).toFixed(1)}" rx="9" ry="5.200"/></g>${nom(k, n, x, y, s)}</g>`; };
    const mod = ([k, v]) => { if (k === 'stock') return base(k, v); const [x, y, a, h, n] = v, T = [P(x - a, y - a, h), P(x + a, y - a, h), P(x + a, y + a, h), P(x - a, y + a, h)], B = [P(x + a, y - a), P(x + a, y + a), P(x - a, y + a)], i = a * .7, I = [P(x - i, y - i, h), P(x + i, y - i, h), P(x + i, y + i, h), P(x - i, y + i, h)], S = P(x, y, h), slots = h > .3 ? [.3, .5, .7].map(z => `<path class="sl" d="M${q([P(x - a * .7, y + a, h * z), P(x + a * .1, y + a, h * z)])}"/>`).join('') : ''; return `<g class="md" data-n="${k}" tabindex="0" role="button" aria-label="${esc(n)}"><path class="sh" d="M${q([P(x - a, y + a), P(x + a, y + a), P(x + a, y - a), P(x + a + .35, y - a + .12), P(x + a + .35, y + a + .35), P(x - a + .1, y + a + .35)])}Z"/><g class="up"><path class="lf" d="M${q([T[3], T[2], B[1], B[2]])}Z"/><path class="rt" d="M${q([T[2], T[1], B[0], B[1]])}Z"/><path class="tp" d="M${q(T)}Z"/><path class="in" d="M${q(I)}Z"/>${slots}<ellipse class="led" cx="${S[0].toFixed(1)}" cy="${S[1].toFixed(1)}" rx="9" ry="5.200"/></g>${nom(k, n, x, y, a)}</g>`; };
    const mid = (a, b) => [N[b][0], N[a][1]], road = (a, b) => { const A1 = N[a], B1 = N[b], m = mid(a, b); return [P(A1[0], A1[1]), P(...m), P(B1[0], B1[1])]; };
    iso.innerHTML = `<svg viewBox="-62 14 1064 640" role="group"><defs><linearGradient id="mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="m1"/><stop offset=".48" class="m2"/><stop offset="1" class="m3"/></linearGradient><linearGradient id="ml" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="m4"/><stop offset="1" class="m5"/></linearGradient><linearGradient id="mr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="m6"/><stop offset="1" class="m7"/></linearGradient></defs><path class="gr" d="${Array.from({ length: 10 }, (_, i) => `M${q([P(-4.4 + i, -2.4), P(-4.4 + i, 2.8)])}M${q([P(-4.4, -2.4 + i * .578), P(4.6, -2.4 + i * .578)])}`).join('')}"/>${LK.map(([a, b]) => `<path class="rd" data-l="${a}-${b}" d="M${q(road(a, b))}"/>`).join('')}${Object.entries(N).sort((a, b) => a[1][0] + a[1][1] - b[1][0] - b[1][1]).map(mod).join('')}<g class="pu"><circle r="15" class="p2"/><circle r="5.500"/></g></svg>`;
    const svg = iso.firstChild, pu = svg.querySelector('.pu'), G = k => svg.querySelector(`[data-n="${k}"]`), say = $('#dcS'), M = $('#dcM'), Ur = $('#dcU'), Ac = $('#dcA'), St = $('#dcR'), Js = $('#dcJ pre'), et = $$('.dc-e li'), b = $('#bqB'), lab = b.querySelector('span'), sk = $('#bqS');

    /* ---------- le scénario, tel que le code le joue ---------- */
    let stock = 25, num = 1, rupture = false, liste = false, etat = 'repos', cle = 'dc.idle', i = 0, raf = 0, last = 0, u = 0, wait = 0, run = [], seen = true;
    const js = o => JSON.stringify(o, null, 2), NOM = { client: 'navigateur', gateway: 'api-gateway :8080', eureka: 'discovery-server (Eureka)', orders: 'orders-service', customers: 'customers-service', products: 'products-service', stock: 'H2 · products-service' };
    const commande = () => {
      const non = rupture, item = [{ productId: 2, quantity: 1 }], url = '/orders-service/api/orders';
      const rep = non ? { status: 409, title: 'Conflict', detail: 'Stock insuffisant pour cette commande' } : { id: num, customerId: 1, status: 'CREATED', createdAt: '…', total: 600, lines: [{ productId: 2, productName: 'Phone', unitPrice: 600, quantity: 1, subtotal: 600 }] };
      return [
        { n: 'client', e: 0, s: 'dc.e1', m: 'POST', u: url, r: 'dc.sent', j: { customerId: 1, items: item }, w: .75 },
        { n: 'gateway', e: 1, s: 'dc.e2', w: .7 }, { n: 'eureka', e: 1, s: 'dc.e2b', w: .6 }, { n: 'gateway', e: 1, w: .05 },
        { n: 'orders', e: 2, s: 'dc.e3', w: .7 }, { n: 'customers', e: 2, s: 'dc.e3b', m: 'GET', u: '/api/customers/1', w: .8 }, { n: 'orders', e: 2, w: .05 },
        { n: 'products', e: 2, s: 'dc.e3c', m: 'POST', u: '/internal/stock/reserve', j: { items: item }, w: .8 },
        { n: 'stock', e: 3, s: non ? 'dc.e4n' : 'dc.e4', ko: non, m: 'SQL', u: 'update Product … where stock >= quantity', w: 1.1, f: () => { if (!non) { stock--; sk.textContent = stock; sk.classList.remove('mv'); void sk.offsetWidth; sk.classList.add('mv'); } } },
        { n: 'products', e: 4, w: .05, ko: non }, { n: 'orders', e: 4, s: 'dc.e5', m: 'POST', u: url, w: .3, ko: non }, { n: 'gateway', e: 4, w: .05, ko: non },
        { n: 'client', e: 4, s: non ? 'dc.ko' : 'dc.ok', r: non ? '409 Conflict' : '201 Created', ok: !non, ko: non, j: rep, f: () => { if (!non) num++; }, fin: 1 }];
    };
    const catalogue = () => { const url = '/products-service/api/products'; return [
      { n: 'client', e: 0, s: 'dc.e1', m: 'GET', u: url, r: 'dc.sent', j: null, w: .6 }, { n: 'gateway', e: 1, s: 'dc.e2', w: .6 }, { n: 'eureka', e: 1, s: 'dc.e2b', w: .5 }, { n: 'gateway', e: 1, w: .05 }, { n: 'products', e: 2, s: 'dc.lp', w: .6 }, { n: 'stock', e: 3, s: 'dc.lp', w: .4 }, { n: 'products', e: 4, w: .05 }, { n: 'gateway', e: 4, s: 'dc.e5', w: .05 },
      { n: 'client', e: 4, s: 'dc.lok', r: '200 OK', ok: 1, fin: 1, j: [{ id: 1, name: 'Laptop', category: 'Informatique', price: 1200, stock: 10 }, { id: 2, name: 'Phone', category: 'Téléphonie', price: 600, stock: rupture ? 0 : stock }] }]; };

    const texte = () => { say.textContent = t(cle, { n: stock }).replace('{n}', stock); lab.textContent = t(etat === 'joue' ? 'dc.run' : etat === 'fini' ? 'dc.re' : 'dc.go'); if (St.dataset.k) St.textContent = t(St.dataset.k); };
    const allume = (k, ko) => { svg.querySelectorAll('.md').forEach(e => { e.classList.toggle('on', e.dataset.n === k); e.classList.toggle('ko', !!ko && e.dataset.n === k); }); };
    const jouer = x => {
      allume(x.n, x.ko); if (x.s) cle = x.s; if (x.m) { M.textContent = x.m; Ur.textContent = x.u; } Ac.textContent = NOM[x.n]; if (x.j !== undefined) Js.textContent = x.j ? js(x.j) : '—'; if (x.f) x.f();
      if (x.r) { const k = /^dc\./.test(x.r); St.dataset.k = k ? x.r : ''; St.textContent = k ? t(x.r) : x.r; St.className = x.ok ? 'ok' : x.ko ? 'ko' : ''; }
      et.forEach((l, n) => { l.classList.toggle('fait', n < x.e || !!x.fin); l.classList.toggle('on', n === x.e); }); b.style.setProperty('--k', x.fin ? 0 : ((i + 1) / run.length).toFixed(3));
      if (x.fin) { etat = 'fini'; b.removeAttribute('aria-disabled'); pu.classList.remove('on'); b.style.setProperty('--k', 0); } texte();
    };
    const place = () => { const a = run[i].n, c = run[i + 1].n, r = LK.some(l => l[0] === a && l[1] === c) ? road(a, c) : road(c, a).reverse(), l1 = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), l2 = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]), d = ease(clamp(u)) * (l1 + l2), p = d < l1 ? [mix(r[0][0], r[1][0], d / (l1 || 1)), mix(r[0][1], r[1][1], d / (l1 || 1))] : [mix(r[1][0], r[2][0], (d - l1) / (l2 || 1)), mix(r[1][1], r[2][1], (d - l1) / (l2 || 1))]; pu.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`); };
    const pas = n => { raf = 0; if (etat !== 'joue' || !seen || document.hidden) return; const dt = Math.min(.05, (n - last) / 1000); last = n; if (wait > 0) wait -= dt; else { u += dt / .5; if (u >= 1) { i++; u = 0; const x = run[i]; jouer(x); if (x.fin) return; wait = x.w; } } place(); raf = requestAnimationFrame(pas); };
    const relance = () => { if (etat === 'joue' && seen && !raf) { last = performance.now(); raf = requestAnimationFrame(pas); } };
    const lancer = l => {
      if (etat === 'joue') return; liste = l; run = l ? catalogue() : commande(); i = 0; u = 0; etat = 'joue'; b.setAttribute('aria-disabled', 'true'); if (!l) { b.classList.remove('tape'); void b.offsetWidth; b.classList.add('tape'); }
      if (!live()) { run.forEach((x, n) => { i = n; if (x.f && !x.fin) x.f(); }); run[i].f && run[i].f(); jouer({ ...run[i], f: null }); say.textContent += ' ' + run.map(x => N[x.n][4]).filter((k, n, a) => n && k !== a[n - 1]).join(' → '); return; }
      jouer(run[0]); wait = run[0].w; place(); pu.classList.add('on'); relance();
    };
    b.addEventListener('click', () => lancer(false)); $('#dcL').addEventListener('click', () => lancer(true));
    $$('.bq-s button').forEach(x => x.addEventListener('click', () => { if (etat === 'joue') return; rupture = x.dataset.sc === 'out'; $$('.bq-s button').forEach(y => y.setAttribute('aria-pressed', y === x)); sk.textContent = rupture ? 0 : stock; repos(); }));
    const T = $('#dcT'), J = $('#dcJ'); T.addEventListener('click', () => { const on = !J.classList.contains('on'); J.classList.toggle('on', on); J.inert = !on; T.setAttribute('aria-pressed', on); });
    /* toucher un module explique son rôle, même pendant l'arrêt */
    const pick = e => { const m = e.target.closest?.('.md'); if (!m || etat === 'joue') return; allume(m.dataset.n); cle = 'ms.' + m.dataset.n; texte(); };
    svg.addEventListener('click', pick); svg.addEventListener('focusin', pick); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } }); svg.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') pick(e); });
    const repos = () => { etat = 'repos'; cle = 'dc.idle'; allume(''); et.forEach(l => l.classList.remove('on', 'fait')); M.textContent = 'POST'; Ur.textContent = '/orders-service/api/orders'; Ac.textContent = '—'; St.className = ''; St.dataset.k = 'dc.wait'; Js.textContent = js({ customerId: 1, items: [{ productId: 2, quantity: 1 }] }); texte(); };
    repos(); A.onLang(texte); document.addEventListener('visibilitychange', relance);
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; relance(); }, { rootMargin: '10% 0px' }).observe(iso.closest('.pj'));
  }

  /* ---------- voir le résultat, voir le code ---------- */
  const DISPO = ['ecommerce', 'tournois', 'ascenseur', 'irrigation', 'odeurs'];   /* dépôts publics seulement : Exam AI et Mes Dépenses sont privés */
  const MOTS = /\b(public|private|static|final|return|new|for|if|else|null|try|catch|throw|int|long|double|boolean|void|enum|abstract|def|with|as|is|None|raise|self|import|true|false|class|float|and|in|lambda)\b/;
  const colore = l => { let o = '', r = l; const re = /(\/\*\*?.*|\/\/.*|#.*$|"""[^]*?"""|"(?:[^"\\]|\\.)*")|([A-Za-z_]\w*)|(\s+|[^\sA-Za-z_"#/]+|.)/y; re.lastIndex = 0; let m; while (re.lastIndex < r.length && (m = re.exec(r))) { const [x, a, w] = m; if (a) o += `<span class="${a[0] === '"' && !a.startsWith('"""') ? 's' : 'm'}">${esc(a)}</span>`; else if (w) o += MOTS.test(w) ? `<span class="k">${w}</span>` : /^\($/.test(r[re.lastIndex] || '') ? `<span class="f">${w}</span>` : esc(w); else o += esc(x); } return o; };
  const LENS = box => {
    if (!box || box.dataset.ok || !DISPO.includes(box.dataset.lens)) return; box.dataset.ok = 1;
    const res = box.querySelector('.lens-r'), sg = document.createElement('div'); sg.className = 'lens-s'; sg.setAttribute('role', 'group');
    sg.innerHTML = '<button type="button" data-v="r" aria-pressed="true"></button><button type="button" data-v="c" aria-pressed="false"></button>'; box.prepend(sg); let code = null;
    const mots = () => { sg.setAttribute('aria-label', t('cl.view')); sg.children[0].textContent = t('cl.res'); sg.children[1].textContent = t('cl.code'); if (code) remplir(); };
    const remplir = () => { code.innerHTML = (window.EXTRAITS[box.dataset.lens] || []).map(x => { let bloc = false; return `<figure><div class="lens-h"><b>${esc(L(x.t))}</b><span>${esc(x.f)} · ${esc(x.lang)}</span></div><pre tabindex="0" dir="ltr" aria-label="${esc(x.f)}">${x.code.map((l, i) => `<span><i aria-hidden="true">${x.n + i}</i>${colore(l) || ' '}</span>`).join('')}</pre><figcaption>${esc(L(x.why))}</figcaption><a class="tlink" href="${esc(x.url)}" target="_blank" rel="noopener"><span>${esc(t('cl.src'))}</span> <i aria-hidden="true">→</i></a></figure>`; }).join(''); };
    const voir = on => { [...sg.children].forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'c') === on)); res.hidden = on; code.hidden = !on; if (!on) { res.classList.remove('in'); void res.offsetWidth; res.classList.add('in'); } };
    sg.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const on = b.dataset.v === 'c'; if (!on && !code) return; if (on && !code) { try { await A.load('/js/extraits.js'); } catch (x) { return; } if (!code) { code = document.createElement('div'); code.className = 'lens-c'; box.append(code); remplir(); } } voir(on); });
    if (box.closest('dialog')) mots(); else A.onLang(mots);
  };
  window.LENS = LENS; $$('.pj .lens').forEach(LENS);
})();
