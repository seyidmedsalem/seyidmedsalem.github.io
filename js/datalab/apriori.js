/* Data Lab · Apriori : itemsets fréquents niveau par niveau, règles d'association (support, confiance, lift), graphe interactif.
   Le jeu de transactions est fictif, écrit pour la démonstration. */
(() => {
  const { T, L3, fmt, PAL, canvas, el, range, button } = DL, esc = window.APP.esc;
  const A = window.APP;
  const ITEMS = [T('Pain', 'Bread', 'خبز'), T('Lait', 'Milk', 'حليب'), T('Beurre', 'Butter', 'زبدة'), T('Café', 'Coffee', 'قهوة'), T('Sucre', 'Sugar', 'سكر'), T('Thé', 'Tea', 'شاي'), T('Œufs', 'Eggs', 'بيض'), T('Fromage', 'Cheese', 'جبن')];
  const BASE = [[0, 1, 2], [0, 2], [3, 4], [0, 1, 2, 6], [5, 4, 0], [3, 4, 1], [0, 2, 7], [1, 6], [0, 1, 2], [5, 4], [3, 1], [0, 2, 6], [3, 4, 0], [5, 4, 2], [0, 1, 7], [3, 4, 1, 0]];
  const key = s => s.join(',');
  const sub = (a, b) => a.every(x => b.includes(x));
  function combos(a, k) { const out = []; const rec = (s, i) => { if (s.length === k) { out.push(s.slice()); return; } for (let j = i; j < a.length; j++) { s.push(a[j]); rec(s, j + 1); s.pop(); } }; rec([], 0); return out; }

  DL.register({
    id: 'apriori',
    explain: T(
      `<p><b>Apriori</b> cherche les produits souvent achetés ensemble, puis en déduit des <b>règles d'association</b> « si X alors Y ».</p>
       <ul><li><b>Support</b>(X) : part des transactions qui contiennent X.</li><li><b>Confiance</b>(X → Y) = support(X ∪ Y) / support(X) : probabilité d'acheter Y quand on achète X.</li><li><b>Lift</b>(X → Y) = confiance / support(Y). Supérieur à 1 : X et Y vont plus souvent ensemble que par hasard.</li></ul>
       <p>Principe clé : si un ensemble n'est pas fréquent, aucun de ses sur-ensembles ne l'est. L'algorithme avance donc <b>niveau par niveau</b> (1 produit, puis 2, puis 3…) et élague les candidats dont un sous-ensemble est déjà rejeté.</p>
       <p class="small">Le jeu de données est <b>fictif</b>, écrit pour la démonstration. Cliquez une case du tableau pour ajouter ou retirer un produit d'une transaction : tout est recalculé.</p>`,
      `<p><b>Apriori</b> looks for products often bought together, then derives <b>association rules</b> "if X then Y".</p>
       <ul><li><b>Support</b>(X): share of transactions containing X.</li><li><b>Confidence</b>(X → Y) = support(X ∪ Y) / support(X): probability of buying Y when buying X.</li><li><b>Lift</b>(X → Y) = confidence / support(Y). Above 1: X and Y appear together more often than chance.</li></ul>
       <p>Key principle: if a set is not frequent, none of its supersets is. The algorithm therefore moves <b>level by level</b> (1 product, then 2, then 3…) and prunes candidates whose subset was already rejected.</p>
       <p class="small">The dataset is <b>fictitious</b>, written for the demo. Click a table cell to add or remove a product from a transaction: everything is recomputed.</p>`,
      `<p>تبحث <b>Apriori</b> عن المنتجات التي تُشترى معًا كثيرًا، ثم تستنتج <b>قواعد ارتباط</b> «إذا X فإن Y».</p>
       <ul><li><b>الدعم</b>(X): نسبة المعاملات التي تحتوي X.</li><li><b>الثقة</b>(X → Y) = دعم(X ∪ Y) / دعم(X): احتمال شراء Y عند شراء X.</li><li><b>الرفع</b>(X → Y) = الثقة / دعم(Y). أكبر من 1: يظهر X وY معًا أكثر من الصدفة.</li></ul>
       <p>المبدأ الأساسي: إذا لم تكن مجموعة متكررة فلن تكون أي مجموعة تحتويها متكررة. لذلك تتقدّم الخوارزمية <b>مستوى بمستوى</b> (منتج، ثم اثنان، ثم ثلاثة…) وتستبعد المرشّحين الذين رُفضت إحدى مجموعاتهم الجزئية.</p>
       <p class="small">البيانات <b>وهمية</b> كُتبت للعرض. انقر خانة في الجدول لإضافة منتج إلى معاملة أو حذفه منها، ويُعاد الحساب كله.</p>`),
    pseudo: T(
`L₁ ← {produits dont support ≥ s_min}
k ← 2
tant que L_{k−1} n'est pas vide
    C_k ← jointures de L_{k−1} de taille k
    retirer de C_k tout candidat ayant un sous-ensemble ∉ L_{k−1}
    L_k ← {c ∈ C_k : support(c) ≥ s_min}
    k ← k + 1
pour chaque itemset fréquent I et chaque partie X ⊂ I non vide
    si support(I) / support(X) ≥ conf_min
        émettre la règle X → I \\ X`,
`L₁ ← {items with support ≥ s_min}
k ← 2
while L_{k−1} is not empty
    C_k ← joins of L_{k−1} of size k
    remove from C_k any candidate with a subset ∉ L_{k−1}
    L_k ← {c ∈ C_k : support(c) ≥ s_min}
    k ← k + 1
for each frequent itemset I and each non-empty X ⊂ I
    if support(I) / support(X) ≥ conf_min
        emit rule X → I \\ X`,
`L₁ ← {المنتجات ذات الدعم ≥ s_min}
k ← 2
ما دامت L_{k−1} غير فارغة
    C_k ← دمج عناصر L_{k−1} بحجم k
    احذف من C_k كل مرشّح له مجموعة جزئية ∉ L_{k−1}
    L_k ← {c ∈ C_k : دعم(c) ≥ s_min}
    k ← k + 1
لكل مجموعة متكررة I ولكل جزء غير فارغ X ⊂ I
    إذا كان دعم(I) / دعم(X) ≥ conf_min
        أخرج القاعدة X → I \\ X`),
    python:
`import pandas as pd
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules

# Jeu de transactions fictif
transactions = [
    ["Pain", "Lait", "Beurre"], ["Pain", "Beurre"], ["Café", "Sucre"],
    ["Pain", "Lait", "Beurre", "Œufs"], ["Thé", "Sucre", "Pain"], ["Café", "Sucre", "Lait"],
    ["Pain", "Beurre", "Fromage"], ["Lait", "Œufs"], ["Pain", "Lait", "Beurre"],
    ["Thé", "Sucre"], ["Café", "Lait"], ["Pain", "Beurre", "Œufs"],
    ["Café", "Sucre", "Pain"], ["Thé", "Sucre", "Beurre"], ["Pain", "Lait", "Fromage"],
    ["Café", "Sucre", "Lait", "Pain"],
]
te = TransactionEncoder()
df = pd.DataFrame(te.fit(transactions).transform(transactions), columns=te.columns_)

frequent = apriori(df, min_support=0.25, use_colnames=True)
rules = association_rules(frequent, metric="confidence", min_threshold=0.6)
print(rules[["antecedents", "consequents", "support", "confidence", "lift"]])`,

    init(ctx) {
      let tx = BASE.map(t => t.slice().sort((a, b) => a - b)), level = 0, levels = [], rules = [], sel = -1;
      const sup = range(ctx.ctl, { id: 'apS', label: T('Support minimal', 'Minimum support', 'الحد الأدنى للدعم'), min: 5, max: 60, step: 5, value: 25, fmt: v => v + ' %', on: () => compute(true) });
      const conf = range(ctx.ctl, { id: 'apC', label: T('Confiance minimale', 'Minimum confidence', 'الحد الأدنى للثقة'), min: 10, max: 100, step: 5, value: 60, fmt: v => v + ' %', on: () => compute(true) });
      const acts = el('div', { class: 'dl-acts' }); ctx.ctl.appendChild(acts);
      const bRe = button(acts, T('Transactions d\'origine', 'Original transactions', 'المعاملات الأصلية'), () => { tx = BASE.map(t => t.slice().sort((a, b) => a - b)); compute(true); });
      [sup, conf, bRe].forEach(c => ctx.relabel(c.relabel));

      const top = el('div', { class: 'dl-split ap' }); ctx.stage.appendChild(top);
      const gBox = el('div'), tBox = el('div', { class: 'dl-scroll ap-tx' }); top.append(gBox, tBox);
      const gCap = el('p', { class: 'small dl-cap' }); gBox.appendChild(gCap);
      const o = canvas(gBox, .78, 240, 420);
      const lv = el('div', { class: 'ap-levels' }), rl = el('div', { class: 'dl-scroll ap-rules' }); ctx.stage.append(lv, rl);

      const support = s => tx.filter(t => sub(s, t)).length / tx.length;
      /* calcul complet ; l'affichage révèle ensuite les niveaux un par un */
      function apriori() {
        const smin = sup.v / 100, out = []; let L = [];
        const C1 = ITEMS.map((_, i) => [i]);
        let cands = C1, k = 1;
        while (cands.length) {
          const pruned = k > 1 ? cands.filter(c => combos(c, k - 1).some(s => !L.some(l => key(l) === key(s)))) : [];
          const kept = cands.filter(c => !pruned.includes(c)).map(c => ({ s: c, sup: support(c) }));
          const freq = kept.filter(x => x.sup >= smin - 1e-12);
          out.push({ k, cands: kept, pruned, freq });
          L = freq.map(x => x.s); k++;
          const next = new Map();
          for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
            const a = L[i], b = L[j]; if (key(a.slice(0, -1)) !== key(b.slice(0, -1))) continue;
            const c = [...a, b[b.length - 1]].sort((x, y) => x - y); next.set(key(c), c);
          }
          cands = [...next.values()];
        }
        return out;
      }
      function mkRules() {
        const cmin = conf.v / 100, out = [];
        levels.filter(l => l.k >= 2).forEach(l => l.freq.forEach(({ s, sup: sI }) => {
          for (let r = 1; r < s.length; r++) combos(s, r).forEach(X => {
            const Y = s.filter(i => !X.includes(i)), sX = support(X), sY = support(Y), c = sI / sX;
            if (c >= cmin - 1e-12) out.push({ X, Y, sup: sI, conf: c, lift: c / sY });
          });
        }));
        return out.sort((a, b) => b.lift - a.lift || b.conf - a.conf);
      }
      function compute(all) { ctx.stop(); levels = apriori(); rules = mkRules(); level = all ? levels.length : 1; sel = -1; render(); }
      function step() { if (level >= levels.length) level = 0; level++; render(); return level < levels.length; }
      function reset() { level = 1; sel = -1; render(); }
      const name = s => s.map(i => L3(ITEMS[i])).join(', ');
      function render() {
        const smin = sup.v / 100, shown = levels.slice(0, level), done = level >= levels.length;
        tBox.innerHTML = `<table class="dl-table ap-t"><caption class="small">${esc(L3(T('Transactions fictives (cliquez pour modifier)', 'Fictitious transactions (click to edit)', 'معاملات وهمية (انقر للتعديل)')))}</caption><thead><tr><th>#</th>${ITEMS.map(i => `<th scope="col">${esc(L3(i))}</th>`).join('')}</tr></thead><tbody>${tx.map((t, r) => `<tr><th scope="row">${r + 1}</th>${ITEMS.map((it, c) => `<td><button type="button" class="ap-cell" data-r="${r}" data-c="${c}" aria-pressed="${t.includes(c)}" aria-label="${esc(L3(T(`Transaction ${r + 1}, ${it.fr}`, `Transaction ${r + 1}, ${it.en}`, `المعاملة ${r + 1}، ${it.ar}`)))}">${t.includes(c) ? '●' : ''}</button></td>`).join('')}</tr>`).join('')}</tbody></table>`;
        lv.innerHTML = shown.map(l => `<div class="ap-l"><b>${esc(L3(T(`Niveau ${l.k} : ${l.k} produit(s)`, `Level ${l.k}: ${l.k} item(s)`, `المستوى ${l.k}: ${l.k} منتج`)))}</b>
          <ul>${l.cands.map(x => `<li class="${x.sup >= smin - 1e-12 ? 'ok' : 'ko'}">{${esc(name(x.s))}} <span>${fmt(x.sup * 100, 1)} %</span></li>`).join('')}${l.pruned.map(p => `<li class="pr">{${esc(name(p))}} <span>${esc(L3(T('élagué', 'pruned', 'مُستبعَد')))}</span></li>`).join('')}</ul></div>`).join('');
        rl.innerHTML = done ? (rules.length ? `<table class="dl-table"><caption class="small">${esc(L3(T(`${rules.length} règle(s), triées par lift`, `${rules.length} rule(s), sorted by lift`, `${rules.length} قاعدة، مرتبة حسب الرفع`)))}</caption><thead><tr><th>${esc(L3(T('Règle', 'Rule', 'القاعدة')))}</th><th>${esc(L3(T('Support', 'Support', 'الدعم')))}</th><th>${esc(L3(T('Confiance', 'Confidence', 'الثقة')))}</th><th>Lift</th></tr></thead><tbody>${rules.map((r, i) => `<tr class="${i === sel ? 'on' : ''}" data-i="${i}" tabindex="0"><td>{${esc(name(r.X))}} → {${esc(name(r.Y))}}</td><td>${fmt(r.sup * 100, 1)} %</td><td>${fmt(r.conf * 100, 1)} %</td><td class="${r.lift > 1 ? 'up' : 'dn'}">${fmt(r.lift, 2)}</td></tr>`).join('')}</tbody></table>` : `<p class="small">${esc(L3(T('Aucune règle avec ces seuils.', 'No rule with these thresholds.', 'لا توجد قواعد بهذه العتبات.')))}</p>`) : `<p class="small">${esc(L3(T('Les règles apparaissent une fois tous les niveaux calculés.', 'Rules appear once every level has been computed.', 'تظهر القواعد بعد حساب كل المستويات.')))}</p>`;
        draw();
        const nf = levels.reduce((s, l) => s + l.freq.length, 0);
        ctx.kpi([{ k: T('Transactions', 'Transactions', 'المعاملات'), v: String(tx.length) }, { k: T('Niveau affiché', 'Level shown', 'المستوى المعروض'), v: `${Math.min(level, levels.length)} / ${levels.length}` }, { k: T('Itemsets fréquents', 'Frequent itemsets', 'مجموعات متكررة'), v: String(nf) }, { k: T('Règles', 'Rules', 'القواعد'), v: done ? String(rules.length) : '…' }]);
      }
      /* graphe : produits en cercle, taille = support ; flèches = règles (épaisseur = lift, opacité = confiance) */
      function draw() {
        gCap.textContent = L3(T('Graphe des règles : épaisseur = lift', 'Rule graph: thickness = lift', 'مخطط القواعد: السُّمك = الرفع'));
        const g = o.g, cx = o.w / 2, cy = o.h / 2, R = Math.min(o.w, o.h) / 2 - 42; g.clearRect(0, 0, o.w, o.h);
        const pos = ITEMS.map((_, i) => [cx + R * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / ITEMS.length), cy + R * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / ITEMS.length)]);
        if (level >= levels.length) rules.forEach((r, i) => {
          const hi = sel === -1 || sel === i; g.globalAlpha = hi ? .25 + .75 * r.conf : .06;
          r.X.forEach(a => r.Y.forEach(b => {
            const [x1, y1] = pos[a], [x2, y2] = pos[b], ang = Math.atan2(y2 - y1, x2 - x1), ex = x2 - Math.cos(ang) * 22, ey = y2 - Math.sin(ang) * 22;
            g.strokeStyle = r.lift > 1 ? A.c('cyan') : A.c('coral'); g.lineWidth = Math.min(8, 1 + r.lift * 1.6);
            g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx + (x1 + x2 - 2 * cx) * .15, cy + (y1 + y2 - 2 * cy) * .15, ex, ey); g.stroke();
            g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 10 * Math.cos(ang - .4), ey - 10 * Math.sin(ang - .4)); g.lineTo(ex - 10 * Math.cos(ang + .4), ey - 10 * Math.sin(ang + .4)); g.fill();
          }));
        });
        g.globalAlpha = 1; g.lineWidth = 1; g.font = '600 12px Inter,"Noto Sans Arabic",sans-serif'; g.textAlign = 'center';
        ITEMS.forEach((it, i) => { const s = support([i]), [x, y] = pos[i]; g.beginPath(); g.arc(x, y, 8 + s * 30, 0, 7); g.fillStyle = s >= sup.v / 100 ? A.c('s3') : A.c('s1'); g.fill(); g.strokeStyle = s >= sup.v / 100 ? PAL[0] : A.c('soft',.35); g.lineWidth = 2; g.stroke(); g.lineWidth = 1; g.fillStyle = A.c('ink'); g.fillText(L3(it), x, y + 4); });
        o.cv.setAttribute('role', 'img'); o.cv.setAttribute('aria-label', gCap.textContent);
      }
      tBox.addEventListener('click', e => { const b = e.target.closest('.ap-cell'); if (!b) return; const r = +b.dataset.r, c = +b.dataset.c, t = tx[r]; tx[r] = t.includes(c) ? t.filter(x => x !== c) : [...t, c].sort((a, b) => a - b); compute(true); tBox.querySelector(`.ap-cell[data-r="${r}"][data-c="${c}"]`)?.focus(); });
      const pick = e => { const tr = e.target.closest('tr[data-i]'); if (!tr) return; sel = sel === +tr.dataset.i ? -1 : +tr.dataset.i; rl.querySelectorAll('tr[data-i]').forEach(x => x.classList.toggle('on', +x.dataset.i === sel)); draw(); };
      rl.addEventListener('click', pick); rl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
      o.onresize = draw;
      compute(true);
      return { step, reset, lang: render };
    }
  });
})();
