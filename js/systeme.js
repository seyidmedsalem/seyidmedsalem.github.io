/* La carte du système : chaque technologie est un composant, rangé dans son domaine. En choisir une allume ses liaisons avec les technologies employées dans les mêmes projets.
   Les technologies, les projets et les descriptions viennent de content-v6.js (CONTENT.sky), comme la liste. Les liaisons longent les plaques, à angle droit : elles ne passent jamais sur un texte. */
(() => {
  const A = window.APP, K = window.CONTENT, box = document.getElementById('systeme'); if (!A || !box || !K.sky) return;
  const { t, L, esc } = A, $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)], F = K.accueil.ciel.map(id => K.sky.find(f => f.id === id)), RANG = [['front', 'mob'], ['back', 'iot'], ['db', 'ia'], ['ops']], T = F.flatMap((f, i) => f.t.map(x => ({ ...x, f: i }))), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ic = x => x.i ? `<i class="ic m" style="--src:url(/assets/icons/${x.i}.svg)"></i>` : `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${x.g}"/></svg>`, bt = i => `<button type="button" class="sy-t" data-i="${i}" aria-pressed="false" tabindex="-1">${ic(T[i])}<span dir="ltr">${esc(T[i].n)}</span></button>`;
  box.innerHTML = `<div class="sy-g"><canvas aria-hidden="true"></canvas>${RANG.flat().map(id => { const f = F.findIndex(x => x.id === id); return `<div class="sy-p" data-f="${f}" data-id="${id}"><button type="button" class="sy-h" data-f="${f}"></button><div class="sy-l">${T.map((x, i) => x.f === f ? bt(i) : '').join('')}</div></div>`; }).join('')}</div><div class="sy-m"></div><div class="sy-d" aria-live="polite"></div>`;
  const G = box.querySelector('.sy-g'), M = box.querySelector('.sy-m'), D = box.querySelector('.sy-d'), cv = G.querySelector('canvas'), c = cv.getContext('2d'), PL = $$('.sy-p', G), kin = i => T.map((x, j) => j !== i && x.p.some(p => T[i].p.includes(p)) ? j : -1).filter(j => j >= 0);
  let sel = Math.max(0, T.findIndex(x => x.n === 'Spring Boot')), petit = false, W = 0, H = 0, base = [], liens = [], t0 = 0, raf = 0, vu = false, fini = true, plaques = []; const BORD = 18;
  const B = () => $$('.sy-t', box);

  /* ---------- le tracé ---------- */
  const mesurer = () => {
    petit = innerWidth < 861; const g = G.getBoundingClientRect(), R = e => { const r = e.getBoundingClientRect(); return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height }; }, dpr = Math.min(2, devicePixelRatio || 1), lw = g.width + 2 * BORD; W = g.width; H = g.height; if (!W) return;
    if (cv.width !== Math.round(lw * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(lw * dpr); cv.height = Math.round(H * dpr); } c.setTransform(dpr, 0, 0, dpr, BORD * dpr, 0);
    const rang = RANG.map(r => r.map(id => ({ id, ...R(PL.find(p => p.dataset.id === id)) })).sort((a, b) => a.x - b.x)), rtl = document.documentElement.dir === 'rtl';
    const canal = rang.slice(0, -1).map((r, i) => (Math.max(...r.map(p => p.y + p.h)) + rang[i + 1][0].y) / 2), trous = rang.map(r => [r[0].x - 9, ...r.slice(1).map((p, i) => (r[i].x + r[i].w + p.x) / 2), r[r.length - 1].x + r[r.length - 1].w + 9]), ligne = id => RANG.findIndex(r => r.includes(id));
    /* au repos : les canaux et les colonnes, en pointillé */
    base = canal.map((y, i) => [[trous[i][0], y], [trous[i][trous[i].length - 1], y]]); rang.forEach((r, i) => { if (i && i < 3) trous[i].forEach(x => base.push([[x, canal[i - 1]], [x, canal[i]]])); r.forEach(p => { const x = p.x + p.w / 2; if (i < 3) base.push([[x, p.y + p.h], [x, canal[i]]]); if (i) base.push([[x, p.y], [x, canal[i - 1]]]); }); });
    plaques = petit ? PL.map(R) : [];
    const port = petit ? f => { const p = R(PL.find(e => +e.dataset.f === f)); return { x: p.x + p.w / 2, y: p.y + p.h / 2, r: ligne(F[f].id), p }; } : i => { const e = R(G.querySelector(`.sy-t[data-i="${i}"]`)), f = T[i].f; return { x: rtl ? e.x + e.w - 3 : e.x + 3, y: e.y + e.h / 2, r: ligne(F[f].id), f }; };
    const route = (a, b, k) => {
      const o = (k % 5 - 2) * 3, P = [[a.x, a.y]], ch = r => canal[r] + o; if (petit) { if (a.r === b.r) return [[a.x, a.y], [b.x, b.y]]; }
      if (a.r === b.r) { if (Math.abs(a.x - b.x) < 2) return [[a.x, a.y], [b.x, b.y]]; const y = ch(a.r < 3 ? a.r : a.r - 1); P.push([a.x, y], [b.x, y]); }
      else { const s = a.r < b.r ? 1 : -1; let x = a.x; for (let r = a.r; r !== b.r; r += s) { const y = ch(s > 0 ? r : r - 1); P.push([x, y]); if (r + s === b.r) { P.push([b.x, y]); break; } const g2 = trous[r + s].reduce((m, v) => Math.abs(v - (a.x + b.x) / 2) + Math.abs(v - x) * .4 < Math.abs(m - (a.x + b.x) / 2) + Math.abs(m - x) * .4 ? v : m); x = g2 + o; P.push([x, y]); } }
      P.push([b.x, b.y]); return P;
    };
    const q = petit ? [...new Set(kin(sel).map(j => T[j].f))].filter(f => f !== T[sel].f) : kin(sel), a = port(petit ? T[sel].f : sel);
    liens = q.map((j, k) => { const b = port(j), P = route(a, b, k); let n = 0; const S = P.slice(1).map((p, i) => { const l = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]); n += l; return l; }); return { P, S, n, b, f: petit ? j : T[j].f }; }); liens.a = a;
  };
  const coul = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), ink = a => `rgb(${coul('--r-ink')}/${a})`, bleu = a => `rgb(${coul('--r-cyan')}/${a})`;
  const trace = (P, r = 9) => { c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) c.arcTo(...P[i], ...P[i + 1], Math.min(r, Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / 2, Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / 2)); c.lineTo(...P[P.length - 1]); };
  const sur = (l, u) => { let d = u * l.n; for (let i = 0; i < l.S.length; i++) { if (d <= l.S[i] || i === l.S.length - 1) { const k = l.S[i] ? Math.min(1, d / l.S[i]) : 0; return [l.P[i][0] + (l.P[i + 1][0] - l.P[i][0]) * k, l.P[i][1] + (l.P[i + 1][1] - l.P[i][1]) * k]; } d -= l.S[i]; } };
  const peindre = now => {
    raf = 0; if (!W) return; const e = A.motion() ? (now - t0) / 1000 : 99, g = 1 - Math.pow(1 - clamp(e / .75), 3); c.clearRect(-BORD, 0, W + 2 * BORD, H); c.lineWidth = 1; c.setLineDash([1, 6]); c.strokeStyle = ink(.26); base.forEach(P => { trace(P); c.stroke(); }); c.setLineDash([]);
    c.lineWidth = 1.25; liens.forEach(l => { c.strokeStyle = bleu(.72); c.setLineDash([l.n * g, l.n * 2]); trace(l.P); c.stroke(); c.setLineDash([]); if (g > .98 && !petit) { c.fillStyle = bleu(1); c.beginPath(); c.arc(l.b.x, l.b.y, 2.6, 0, 7); c.fill(); } });
    if (!petit) { const a = liens.a; c.fillStyle = bleu(1); c.beginPath(); c.arc(a.x, a.y, 3.6, 0, 7); c.fill(); c.strokeStyle = bleu(.35); c.beginPath(); c.arc(a.x, a.y, 3.6 + 7 * clamp(e / .5), 0, 7); c.stroke(); }
    /* trois passages de signal, puis la carte se tait */
    if (e < 5.2 && e > .3) liens.forEach((l, i) => { const u = (e - .3 - i * .05) / 1.55; if (u < 0 || u > 3) return; const p = sur(l, u % 1), k = clamp((3 - u) * 3); const r = c.createRadialGradient(...p, 0, ...p, 9); r.addColorStop(0, bleu(.9 * k)); r.addColorStop(.25, bleu(.45 * k)); r.addColorStop(1, bleu(0)); c.fillStyle = r; c.beginPath(); c.arc(...p, 9, 0, 7); c.fill(); });
    /* sur téléphone, les traits passent derrière les plaques : ils ne croisent jamais leur nom */
    if (petit) plaques.forEach(q => c.clearRect(q.x + 1, q.y + 1, q.w - 2, q.h - 2));
    fini = e >= 5.2; if (!fini && vu && !document.hidden) raf = requestAnimationFrame(peindre);
  };
  const lancer = () => { if (!raf) raf = requestAnimationFrame(peindre); };

  /* ---------- le choix ---------- */
  const nomP = id => esc(t('pjt.' + id));
  const montrer = anime => {
    petit = innerWidth < 861; const x = T[sel], k = kin(sel); if (petit) { M.innerHTML = T.map((y, i) => y.f === x.f ? bt(i) : '').join(''); } else M.textContent = '';
    B().forEach(b => { const i = +b.dataset.i; b.setAttribute('aria-pressed', i === sel); b.classList.toggle('kin', k.includes(i)); b.tabIndex = i === sel ? 0 : -1; });
    PL.forEach(p => { const f = +p.dataset.f; p.classList.toggle('on', f === x.f); p.classList.toggle('lie', k.some(j => T[j].f === f)); p.firstChild.tabIndex = petit ? 0 : -1; if (petit) p.firstChild.setAttribute('aria-pressed', f === x.f); else p.firstChild.removeAttribute('aria-pressed'); });
    const lien = x.p.map(id => { const p = K.projects.find(q => q.id === id); return `<li><a href="/projets/${p.slug}/" data-pj="${id}">${nomP(id)}</a></li>`; }).join('') || (x.lab ? `<li><a href="/laboratoires/data/">${esc(t('co.lab'))}</a></li>` : x.site ? '' : `<li>${esc(t('co.none'))}</li>`);
    D.innerHTML = `<div class="${anime ? 'va' : ''}"><p class="sy-k">${esc(t('co.f.' + F[x.f].id))}</p><b dir="ltr">${esc(x.n)}</b><p class="sy-x">${esc(L(x.d))}</p>${lien ? `<p class="sy-n">${esc(t('sy.in'))}</p><ul class="sy-j">${lien}</ul>` : ''}${k.length ? `<p class="sy-n">${esc(t('sy.with'))}</p><p class="sy-w" dir="ltr">${k.slice(0, 9).map(j => `<button type="button" data-w="${j}">${esc(T[j].n)}</button>`).join('')}</p>` : ''}</div>`;
    mesurer(); t0 = performance.now(); fini = false; lancer();
  };
  const choisir = (i, focus) => { if (i === sel && !focus) return; sel = i; montrer(true); if (focus) { const b = box.querySelector(`.sy-t[data-i="${i}"]`); [...box.querySelectorAll(`.sy-t[data-i="${i}"]`)].filter(e => e.offsetWidth).forEach(e => e.focus({ preventScroll: true })); void b; } if (window.FOND && W && liens.a) FOND.vers('competences', (liens.a.x / W - .5) * .30, (liens.a.y / H - .5) * .34, ((i % 5) - 2) * .07); };
  let att = 0;
  box.addEventListener('click', e => { const b = e.target.closest('.sy-t,.sy-h,[data-w]'); if (!b) return; clearTimeout(att); if (b.dataset.w) choisir(+b.dataset.w, true); else if (b.classList.contains('sy-h')) { const f = +b.dataset.f; choisir(T.findIndex(x => x.f === f)); } else choisir(+b.dataset.i); });
  box.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.sy-t'); clearTimeout(att); if (b && !petit) att = setTimeout(() => choisir(+b.dataset.i), 90); });
  /* les flèches passent d'une technologie à l'autre, dans l'ordre de la carte */
  box.addEventListener('keydown', e => { const b = e.target.closest('.sy-t'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !(d || e.key === 'Home' || e.key === 'End')) return; e.preventDefault(); const v = B().filter(x => x.offsetWidth).map(x => +x.dataset.i), k = v.indexOf(sel), s = document.documentElement.dir === 'rtl' && /Left|Right/.test(e.key) ? -d : d; choisir(e.key === 'Home' ? v[0] : e.key === 'End' ? v[v.length - 1] : v[(k + s + v.length) % v.length], true); });

  const noms = () => { $$('.sy-h', box).forEach(h => { h.textContent = t('co.f.' + F[+h.dataset.f].id); }); montrer(false); };
  A.onLang(noms); let large = 0; new ResizeObserver(() => { const w = innerWidth < 861; if (w !== petit) return montrer(false); mesurer(); lancer(); }).observe(G); void large;
  if (document.fonts) document.fonts.ready.then(() => { mesurer(); lancer(); });
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !vu) { vu = true; t0 = performance.now(); lancer(); } vu = v; }, { rootMargin: '-20% 0px' }).observe(G);
  new MutationObserver(lancer).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- la même chose en liste ---------- */
  const list = $('.sky-list'), vues = $$('[data-co]'); vues.forEach(b => b.addEventListener('click', () => { const m = b.dataset.co === 'map'; box.hidden = !m; list.hidden = m; vues.forEach(x => x.setAttribute('aria-pressed', x === b)); if (m) { mesurer(); lancer(); } }));
  window.SYSTEME = { choisir: n => { const i = T.findIndex(x => x.n === n); if (i >= 0) choisir(i); }, get choix() { return T[sel].n; }, liens: () => kin(sel).map(j => T[j].n) };
})();
