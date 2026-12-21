/* Data Lab · Mini tableau de bord BI sur un jeu de commandes fictif (24 mois), filtres, comparaison de périodes, export CSV. */
(() => {
  const { T, L3, rng, fmt, PAL, el, seg } = DL, A = window.APP, esc = A.esc;
  const REG = [T('Nord', 'North', 'الشمال'), T('Centre', 'Centre', 'الوسط'), T('Sud', 'South', 'الجنوب'), T('Est', 'East', 'الشرق')];
  const CAT = [T('Informatique', 'Computing', 'المعلوميات'), T('Maison', 'Home', 'المنزل'), T('Sport', 'Sport', 'الرياضة')];
  const PROD = [
    { t: T('Ordinateur portable', 'Laptop', 'حاسوب محمول'), c: 0, p: 650 }, { t: T('Écran 24"', '24" monitor', 'شاشة 24"'), c: 0, p: 140 }, { t: T('Clavier', 'Keyboard', 'لوحة مفاتيح'), c: 0, p: 35 },
    { t: T('Lampe', 'Lamp', 'مصباح'), c: 1, p: 28 }, { t: T('Cafetière', 'Coffee maker', 'آلة قهوة'), c: 1, p: 75 }, { t: T('Chaise', 'Chair', 'كرسي'), c: 1, p: 95 },
    { t: T('Ballon', 'Ball', 'كرة'), c: 2, p: 22 }, { t: T('Vélo', 'Bicycle', 'دراجة'), c: 2, p: 310 }, { t: T('Tapis de yoga', 'Yoga mat', 'سجادة يوغا'), c: 2, p: 25 },
  ];
  /* 24 mois fictifs, notés M1…M24 pour ne pas laisser croire à de vraies dates */
  function gen() {
    const r = rng(2024), rows = [];
    for (let m = 0; m < 24; m++) {
      const season = 1 + .25 * Math.sin((m % 12) / 12 * 2 * Math.PI - 1) + (m % 12 === 10 || m % 12 === 11 ? .35 : 0), trend = 1 + m * .018;
      const n = Math.round((55 + r() * 15) * season * trend);
      for (let i = 0; i < n; i++) {
        const pi = Math.floor(r() ** 1.35 * PROD.length), reg = Math.floor(r() * r() * 4 + (r() < .3 ? 1 : 0)) % 4, q = 1 + Math.floor(r() ** 3 * 4);
        rows.push({ id: rows.length + 1, m, reg, prod: pi, cat: PROD[pi].c, q, amount: Math.round(PROD[pi].p * q * (.9 + r() * .2) * 100) / 100 });
      }
    }
    return rows;
  }

  DL.register({
    id: 'bi',
    explain: T(
      `<p>Un <b>tableau de bord BI</b> résume des données de ventes en quelques indicateurs (<b>KPI</b>) que l'on peut filtrer.</p>
       <ul><li><b>Chiffre d'affaires</b> = Σ montants ; <b>Commandes</b> = nombre de lignes ; <b>Panier moyen</b> = CA / commandes.</li>
       <li><b>Comparaison de périodes</b> : chaque KPI est comparé à la période précédente de même durée (ex. les 6 derniers mois contre les 6 d'avant) : <span class="dl-formula">variation = (actuel − précédent) / précédent</span>.</li>
       <li>Les filtres (région, catégorie) s'appliquent à tous les graphiques en même temps, comme dans Power BI ou Tableau.</li></ul>
       <p>Les données sont <b>fictives</b> : 24 mois notés M1 à M24, générés par un algorithme reproductible avec saisonnalité et tendance. L'export CSV contient exactement les lignes filtrées.</p>
       <p class="small">Cliquez une barre « Régions » ou « Catégories » pour filtrer.</p>`,
      `<p>A <b>BI dashboard</b> summarises sales data into a few filterable indicators (<b>KPIs</b>).</p>
       <ul><li><b>Revenue</b> = Σ amounts; <b>Orders</b> = number of rows; <b>Average basket</b> = revenue / orders.</li>
       <li><b>Period comparison</b>: each KPI is compared with the previous period of the same length (e.g. last 6 months vs the 6 before): <span class="dl-formula">change = (current − previous) / previous</span>.</li>
       <li>Filters (region, category) apply to every chart at once, as in Power BI or Tableau.</li></ul>
       <p>The data is <b>fictitious</b>: 24 months labelled M1 to M24, produced by a reproducible generator with seasonality and trend. The CSV export holds exactly the filtered rows.</p>
       <p class="small">Click a "Regions" or "Categories" bar to filter.</p>`,
      `<p>تلخّص <b>لوحة ذكاء الأعمال</b> بيانات المبيعات في بضعة مؤشرات (<b>KPI</b>) قابلة للتصفية.</p>
       <ul><li><b>رقم المعاملات</b> = Σ المبالغ؛ <b>الطلبات</b> = عدد الأسطر؛ <b>متوسط السلة</b> = رقم المعاملات / الطلبات.</li>
       <li><b>مقارنة الفترات</b>: يُقارن كل مؤشر بالفترة السابقة بنفس المدة (مثل آخر 6 أشهر مقابل الستة قبلها): <span class="dl-formula">التغيّر = (الحالي − السابق) / السابق</span>.</li>
       <li>تنطبق المرشّحات (المنطقة، الفئة) على كل الرسوم في آن واحد، كما في Power BI أو Tableau.</li></ul>
       <p>البيانات <b>وهمية</b>: 24 شهرًا مرقّمة من M1 إلى M24، مولّدة بخوارزمية قابلة للتكرار مع موسمية واتجاه. يحتوي تصدير CSV على الأسطر المصفّاة بالضبط.</p>
       <p class="small">انقر شريطًا في «المناطق» أو «الفئات» للتصفية.</p>`),
    pseudo: T(
`lignes ← commandes filtrées (région, catégorie)
période ← les N derniers mois ; précédente ← les N mois d'avant
pour chaque indicateur f ∈ {CA, commandes, panier moyen}
    actuel ← f(lignes ∈ période)
    avant  ← f(lignes ∈ précédente)
    variation ← (actuel − avant) / avant
tendance ← Σ montant groupé par mois
top ← Σ montant groupé par produit, trié décroissant, 5 premiers`,
`rows ← orders filtered (region, category)
period ← last N months ; previous ← the N months before
for each indicator f ∈ {revenue, orders, average basket}
    current ← f(rows ∈ period)
    before  ← f(rows ∈ previous)
    change  ← (current − before) / before
trend ← Σ amount grouped by month
top ← Σ amount grouped by product, sorted descending, first 5`,
`الأسطر ← الطلبات المصفّاة (المنطقة، الفئة)
الفترة ← آخر N أشهر ؛ السابقة ← الأشهر N قبلها
لكل مؤشر f ∈ {رقم المعاملات، الطلبات، متوسط السلة}
    الحالي ← f(الأسطر ∈ الفترة)
    السابق ← f(الأسطر ∈ السابقة)
    التغيّر ← (الحالي − السابق) / السابق
الاتجاه ← Σ المبلغ مجمّعًا حسب الشهر
الأفضل ← Σ المبلغ مجمّعًا حسب المنتج، مرتّبًا تنازليًا، أول 5`),
    python:
`import pandas as pd

df = pd.read_csv("ventes-demo.csv")   # fichier exporté depuis ce tableau de bord
N = 6
last = df["mois"].max()
cur = df[df["mois"] > last - N]
prev = df[(df["mois"] <= last - N) & (df["mois"] > last - 2 * N)]

def kpi(d):
    ca = d["montant"].sum()
    return {"CA": ca, "commandes": len(d), "panier_moyen": ca / len(d)}

k_cur, k_prev = kpi(cur), kpi(prev)
for k in k_cur:
    print(k, round(k_cur[k], 2), f"{(k_cur[k] - k_prev[k]) / k_prev[k]:+.1%}")

print(df.groupby("mois")["montant"].sum())                  # tendance
print(cur.groupby("produit")["montant"].sum().nlargest(5))  # top produits
print(cur.groupby("region")["montant"].sum())               # régions`,

    init(ctx) {
      ctx.anim(false);
      const rows = gen(); let fReg = -1, fCat = -1;
      const per = seg(ctx.ctl, { label: T('Période', 'Period', 'الفترة'), value: '6', opts: [{ v: '3', t: T('3 mois', '3 months', '3 أشهر') }, { v: '6', t: T('6 mois', '6 months', '6 أشهر') }, { v: '12', t: T('12 mois', '12 months', '12 شهرًا') }], on: render });
      const wrapR = el('div', { class: 'dl-f' }), labR = el('label', { for: 'biReg' }), selR = el('select', { id: 'biReg' }); wrapR.append(labR, selR); ctx.ctl.appendChild(wrapR);
      const wrapC = el('div', { class: 'dl-f' }), labC = el('label', { for: 'biCat' }), selC = el('select', { id: 'biCat' }); wrapC.append(labC, selC); ctx.ctl.appendChild(wrapC);
      const acts = el('div', { class: 'dl-acts' }); ctx.ctl.appendChild(acts);
      const bCsv = el('button', { type: 'button', class: 'btn' }); acts.appendChild(bCsv);
      const bClr = el('button', { type: 'button', class: 'btn alt' }); acts.appendChild(bClr);
      const all = T('Toutes', 'All', 'الكل');
      function ctlLabels() {
        labR.textContent = L3(T('Région', 'Region', 'المنطقة')); labC.textContent = L3(T('Catégorie', 'Category', 'الفئة'));
        selR.innerHTML = `<option value="-1">${esc(L3(all))}</option>` + REG.map((r, i) => `<option value="${i}">${esc(L3(r))}</option>`).join(''); selR.value = fReg;
        selC.innerHTML = `<option value="-1">${esc(L3(all))}</option>` + CAT.map((r, i) => `<option value="${i}">${esc(L3(r))}</option>`).join(''); selC.value = fCat;
        bCsv.textContent = L3(T('Exporter en CSV', 'Export CSV', 'تصدير CSV')); bClr.textContent = L3(T('Effacer les filtres', 'Clear filters', 'مسح المرشّحات')); per.relabel();
      }
      selR.addEventListener('change', () => { fReg = +selR.value; render(); }); selC.addEventListener('change', () => { fCat = +selC.value; render(); });
      bClr.addEventListener('click', () => { fReg = fCat = -1; ctlLabels(); render(); });
      ctx.relabel(ctlLabels); ctlLabels();

      const dash = el('div', { class: 'bi' }); ctx.stage.appendChild(dash);
      const money = x => x.toLocaleString(A.locale(), { maximumFractionDigits: 0 }) + ' DH';
      const filt = () => rows.filter(r => (fReg < 0 || r.reg === fReg) && (fCat < 0 || r.cat === fCat));
      const kp = d => { const ca = d.reduce((s, r) => s + r.amount, 0); return { ca, n: d.length, avg: d.length ? ca / d.length : NaN }; };
      const delta = (a, b) => b ? (a - b) / b : NaN;
      const dTxt = x => Number.isFinite(x) ? `${x >= 0 ? '▲ +' : '▼ '}${fmt(x * 100, 1)} %` : '–';
      function bars(title, list, onClickAttr, active) {
        const mx = Math.max(...list.map(x => x.v), 1);
        return `<div class="bi-card"><h3>${esc(L3(title))}</h3><ul class="bi-bars">${list.map((x, i) => `<li><button type="button" ${onClickAttr ? `data-${onClickAttr}="${x.i}" aria-pressed="${active === x.i}"` : 'disabled'} style="--w:${x.v / mx * 100}%;--c:${PAL[i % PAL.length]}"><span>${esc(x.t)}</span><b>${money(x.v)}</b></button></li>`).join('')}</ul></div>`;
      }
      function render() {
        const N = +per.v, d = filt(), cur = d.filter(r => r.m >= 24 - N), prev = d.filter(r => r.m >= 24 - 2 * N && r.m < 24 - N);
        const a = kp(cur), b = kp(prev);
        const months = Array.from({ length: 24 }, (_, m) => d.filter(r => r.m === m).reduce((s, r) => s + r.amount, 0));
        const top = PROD.map((p, i) => ({ i, t: L3(p.t), v: cur.filter(r => r.prod === i).reduce((s, r) => s + r.amount, 0) })).sort((x, y) => y.v - x.v).slice(0, 5);
        const regs = REG.map((t, i) => ({ i, t: L3(t), v: cur.filter(r => r.reg === i).reduce((s, r) => s + r.amount, 0) }));
        const cats = CAT.map((t, i) => ({ i, t: L3(t), v: cur.filter(r => r.cat === i).reduce((s, r) => s + r.amount, 0) }));
        /* courbe mensuelle (SVG) : période actuelle en surbrillance */
        const W = 600, H = 170, pad = 30, mx = Math.max(...months, 1), X = m => pad + m * (W - pad - 10) / 23, Y = v => H - pad - v / mx * (H - pad - 12);
        const path = months.map((v, m) => `${m ? 'L' : 'M'}${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join('');
        const svg = `<svg viewBox="0 0 ${W} ${H}" class="bi-svg" role="img" aria-label="${esc(L3(T('Chiffre d\'affaires mensuel, M1 à M24', 'Monthly revenue, M1 to M24', 'رقم المعاملات الشهري من M1 إلى M24')))}">
          <rect x="${X(24 - N) - 6}" y="4" width="${X(23) - X(24 - N) + 12}" height="${H - pad - 2}" rx="8" fill="rgb(var(--r-cyan)/.08)"/>
          <rect x="${X(Math.max(0, 24 - 2 * N)) - 6}" y="4" width="${X(23 - N) - X(Math.max(0, 24 - 2 * N)) + 12}" height="${H - pad - 2}" rx="8" fill="rgb(var(--r-gold)/.06)"/>
          <path d="${path}L${X(23)},${H - pad}L${X(0)},${H - pad}Z" fill="rgb(var(--r-cyan)/.12)"/><path d="${path}" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          ${months.map((v, m) => `<circle cx="${X(m)}" cy="${Y(v)}" r="3" fill="${m >= 24 - N ? 'var(--cyan)' : 'var(--dim)'}"><title>M${m + 1} : ${money(v)}</title></circle>`).join('')}
          ${[0, 5, 11, 17, 23].map(m => `<text x="${X(m)}" y="${H - 10}" text-anchor="middle" fill="var(--soft)" font-size="11">M${m + 1}</text>`).join('')}</svg>`;
        dash.innerHTML = `<p class="truth"><span class="tag-sim small">${esc(L3(T(`Données fictives : ${rows.length} commandes générées, ${d.length} après filtres`, `Fictitious data: ${rows.length} generated orders, ${d.length} after filters`, `بيانات وهمية: ${rows.length} طلبًا مولّدًا، ${d.length} بعد التصفية`)))}</span></p>
          <div class="bi-kpis">${[[T('Chiffre d\'affaires', 'Revenue', 'رقم المعاملات'), money(a.ca), delta(a.ca, b.ca)], [T('Commandes', 'Orders', 'الطلبات'), a.n.toLocaleString(A.locale()), delta(a.n, b.n)], [T('Panier moyen', 'Average basket', 'متوسط السلة'), Number.isFinite(a.avg) ? money(a.avg) : '–', delta(a.avg, b.avg)]].map(([k, v, dl]) => `<div class="bi-k"><span>${esc(L3(k))}</span><b>${esc(v)}</b><small class="${dl >= 0 ? 'up' : 'dn'}">${esc(dTxt(dl))} <i>${esc(L3(T(`vs ${N} mois précédents`, `vs previous ${N} months`, `مقابل ${N} أشهر سابقة`)))}</i></small></div>`).join('')}</div>
          <div class="bi-card bi-wide"><h3>${esc(L3(T('Tendance mensuelle du chiffre d\'affaires', 'Monthly revenue trend', 'اتجاه رقم المعاملات الشهري')))}</h3>${svg}<p class="small"><span class="bi-sw cy"></span>${esc(L3(T('période actuelle', 'current period', 'الفترة الحالية')))} <span class="bi-sw go"></span>${esc(L3(T('période de comparaison', 'comparison period', 'فترة المقارنة')))}</p></div>
          <div class="bi-row">${bars(T('Top 5 produits (période actuelle)', 'Top 5 products (current period)', 'أفضل 5 منتجات (الفترة الحالية)'), top, '', -2)}${bars(T('Régions', 'Regions', 'المناطق'), regs, 'reg', fReg)}${bars(T('Catégories', 'Categories', 'الفئات'), cats, 'cat', fCat)}</div>`;
        ctx.kpi([]);
      }
      dash.addEventListener('click', e => {
        const r = e.target.closest('[data-reg]'), c = e.target.closest('[data-cat]');
        if (r) { fReg = fReg === +r.dataset.reg ? -1 : +r.dataset.reg; ctlLabels(); render(); }
        if (c) { fCat = fCat === +c.dataset.cat ? -1 : +c.dataset.cat; ctlLabels(); render(); }
      });
      /* export CSV (séparateur ; et BOM UTF-8 pour Excel), généré localement */
      bCsv.addEventListener('click', () => {
        const head = ['id', 'mois', 'region', 'categorie', 'produit', 'quantite', 'montant'];
        const q = s => `"${String(s).replace(/"/g, '""')}"`;
        const lines = filt().map(r => [r.id, r.m + 1, q(REG[r.reg].fr), q(CAT[r.cat].fr), q(PROD[r.prod].t.fr), r.q, r.amount.toFixed(2)].join(';'));
        const blob = new Blob(['\ufeff' + head.join(';') + '\n' + lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ventes-demo.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      });
      render();
      return { step: () => false, reset: () => { fReg = fCat = -1; per.v = '6'; ctlLabels(); render(); }, lang: () => { ctlLabels(); render(); } };
    }
  });
})();
