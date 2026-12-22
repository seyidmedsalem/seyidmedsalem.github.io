/* Code Playground : démonstrations contrôlées et prédéfinies.
   Sécurité : aucun eval(), aucun new Function(), aucun code saisi n'est exécuté.
   Le code affiché est soit la source JavaScript de la démo (obtenue avec Function.prototype.toString),
   soit un extrait Java du dépôt, signalé comme non exécuté. */
(function () {
  const A = window.APP, { esc, $ } = A;
  const W = s => (s[A.lang] ?? s.fr);
  const T = (fr, en, ar) => ({ fr, en, ar });
  const ui = k => W(UI[k] || { fr: k });
  const UI = {
    explorer: T('Démos', 'Demos', 'العروض'), run: T('Exécuter', 'Run', 'تشغيل'), pause: T('Pause', 'Pause', 'إيقاف'), step: T('Pas', 'Step', 'خطوة'), reset: T('Réinitialiser', 'Reset', 'إعادة'), full: T('Plein écran', 'Full screen', 'ملء الشاشة'), exitFull: T('Quitter le plein écran', 'Exit full screen', 'الخروج من ملء الشاشة'),
    jsNote: T('Ce code JavaScript est celui qui fait réellement tourner la démo dans votre navigateur.', 'This JavaScript is the code that actually runs the demo in your browser.', 'هذا الكود بـJavaScript هو الذي يشغّل العرض فعلًا في متصفحك.'),
    javaNote: T('Extrait Java du dépôt, affiché pour comparaison : il n\'est pas exécuté ici.', 'Java excerpt from the repository, shown for comparison: it is not run here.', 'مقتطف Java من المستودع للمقارنة فقط: لا يُنفَّذ هنا.'),
    fake: T('Données fictives · API simulée localement', 'Fake data · API simulated locally', 'بيانات وهمية · واجهة محاكاة محليًا'),
    elev: T('Ascenseur', 'Elevator', 'المصعد'), algo: T('Algorithmes', 'Algorithms', 'الخوارزميات'), iot: T('Simulateur IoT', 'IoT simulator', 'محاكي إنترنت الأشياء'), rest: T('Client REST', 'REST client', 'عميل REST'), ds: T('Structures de données', 'Data structures', 'هياكل البيانات'),
    floor: T('Étage', 'Floor', 'الطابق'), call: T('Appeler', 'Call', 'استدعاء'), random: T('Passager aléatoire', 'Random passenger', 'راكب عشوائي'), auto: T('Arrivées automatiques', 'Automatic arrivals', 'وصول تلقائي'), cabin: T('Cabine', 'Cabin', 'المقصورة'), queue: T('File', 'Queue', 'الطابور'), dir: T('Sens', 'Direction', 'الاتجاه'), doors: T('Portes', 'Doors', 'الأبواب'), open: T('ouvertes', 'open', 'مفتوحة'), closed: T('fermées', 'closed', 'مغلقة'), served: T('Servis', 'Served', 'المخدومون'),
    algoSel: T('Algorithme', 'Algorithm', 'الخوارزمية'), size: T('Taille', 'Size', 'الحجم'), speed: T('Vitesse', 'Speed', 'السرعة'), shuffle: T('Nouveau tableau', 'New array', 'مصفوفة جديدة'), compare: T('Comparer avec', 'Compare with', 'مقارنة مع'), none: T('aucun', 'none', 'لا شيء'), cmp: T('Comparaisons', 'Comparisons', 'المقارنات'), swp: T('Échanges / écritures', 'Swaps / writes', 'التبديلات / الكتابات'), target: T('Valeur cherchée', 'Target value', 'القيمة المطلوبة'), time: T('Temps', 'Time', 'الزمن'), space: T('Espace', 'Space', 'الذاكرة'), best: T('Meilleur', 'Best', 'الأفضل'), worst: T('Pire', 'Worst', 'الأسوأ'), found: T('trouvée à l\'indice {i}', 'found at index {i}', 'وُجدت في الموضع {i}'), notFound: T('absente du tableau', 'not in the array', 'غير موجودة'), sorted: T('Tableau trié', 'Array sorted', 'رُتّبت المصفوفة'),
    send: T('Envoyer', 'Send', 'إرسال'), history: T('Historique', 'History', 'السجل'), body: T('Corps JSON', 'JSON body', 'جسم JSON'), params: T('Paramètres (?clé=valeur)', 'Params (?key=value)', 'المعاملات (?key=value)'), response: T('Réponse', 'Response', 'الرد'),
    push: T('Ajouter', 'Add', 'إضافة'), pop: T('Retirer', 'Remove', 'حذف'), find: T('Chercher', 'Search', 'بحث'), value: T('Valeur', 'Value', 'القيمة'), stack: T('Pile', 'Stack', 'المكدس'), fifo: T('File', 'Queue', 'الطابور'), list: T('Liste chaînée', 'Linked list', 'القائمة المترابطة'), tree: T('Arbre binaire de recherche', 'Binary search tree', 'شجرة البحث الثنائية'), empty: T('Structure vide', 'Empty structure', 'الهيكل فارغ'),
    iotIntro: T('Même moteur que l\'Architecture Lab (js/simulations/iot-engine.js), vu ici sous forme de console.', 'Same engine as the Architecture Lab (js/simulations/iot-engine.js), shown here as a console.', 'المحرّك نفسه المستعمل في مختبر البنيات (js/simulations/iot-engine.js)، معروض هنا كوحدة تحكم.'),
    openLab: T('Voir le schéma animé dans le Lab', 'See the animated diagram in the Lab', 'عرض المخطط المتحرك في المختبر')
  };

  /* ---------- coloration syntaxique minimale (lecture seule) ---------- */
  const KW = new Set('const let var function return if else for while do break continue yield new class public private static void int boolean true false null this synchronized implements try catch throw of in switch case default'.split(' '));
  function hl(src) {
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)); last = re.lastIndex;
      if (m[1]) out += `<span class="tk-c">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-s">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-n">${esc(m[3])}</span>`;
      else if (m[4]) out += KW.has(m[4]) ? `<span class="tk-k">${esc(m[4])}</span>` : `<span class="tk-f">${esc(m[4])}</span>`;
      else out += KW.has(m[5]) ? `<span class="tk-k">${esc(m[5])}</span>` : /^[A-Z]/.test(m[5]) ? `<span class="tk-t">${esc(m[5])}</span>` : esc(m[5]);
    }
    out += esc(src.slice(last));
    return out.split('\n').map(l => `<span class="l">${l || ' '}</span>`).join('');
  }
  const dedent = s => { const ls = s.split('\n'); const ind = Math.min(...ls.slice(1).filter(l => l.trim()).map(l => l.match(/^\s*/)[0].length)); return [ls[0], ...ls.slice(1).map(l => l.slice(isFinite(ind) ? ind : 0))].join('\n'); };
  const src = f => dedent(f.toString());

  /* ================= Démo 1 : ascenseur (logique du dépôt ascenseur-intelligent) ================= */
  /* Un pas = un étage parcouru (Thread.sleep(1000) dans Ascenseur.run). */
  function elevatorStep(E) {
    // 1. les passagers arrivés à destination sortent et libèrent une place (sem.release)
    E.cabin = E.cabin.filter(p => { if (p.dest === E.floor) { E.free++; E.served++; E.log(`P${p.id} sort à l'étage ${E.floor}`); return false; } return true; });
    // 2. on embarque ceux qui vont dans le même sens, tant qu'il reste une place (sem.tryAcquire)
    const q = E.queues[E.floor];
    while (q.length) {
      const p = q[0];
      const sameWay = (E.dir === 1 && p.dest > E.floor) || (E.dir === -1 && p.dest < E.floor);
      if (!sameWay) break;
      if (E.free === 0) { E.log('Cabine pleine (Semaphore(4))'); break; }
      E.free--; E.cabin.push(q.shift()); E.log(`P${p.id} monte → étage ${p.dest}`);
    }
    // 3. on passe à l'étage suivant et on change de sens aux extrémités (0 et 4)
    E.floor += E.dir;
    if (E.floor === 4) E.dir = -1;
    if (E.floor === 0) E.dir = 1;
  }
  const JAVA_ELEV = `// Ascenseur.java (dépôt ascenseur-intelligent)
public void run(){
    while(true){
        cabine.removeIf(p -> {
            if(p.dest==etage){ sem.release(); return true;} return false;
        });
        Etage e=im.etages[etage];
        synchronized(e){
            while(!e.file.isEmpty()){
                Personne p=e.file.peek();
                if((direction==1 && p.dest>etage) ||
                   (direction==-1 && p.dest<etage)){
                    if(sem.tryAcquire()){
                        cabine.add(p);
                        e.file.poll();
                    } else break;
                } else break;
            }
        }
        etage+=direction;
        if(etage==4) direction=-1;
        if(etage==0) direction=1;
        try{Thread.sleep(1000);}catch(Exception ex){}
    }
}`;
  function demoElevator(vis, con) {
    const E = { floor: 0, dir: 1, cabin: [], free: 4, queues: [[], [], [], [], []], served: 0, id: 0, doors: false, log: m => con(m) };
    let autoGen = true, genT = 0;
    const COL = ['var(--cyan)', 'var(--mint)', 'var(--gold)', 'var(--violet)', 'var(--coral)'];
    const add = (from, dest) => { if (dest === from) return; const p = { id: ++E.id, from, dest }; E.queues[from].push(p); con(`P${p.id} appelle à l'étage ${from} → ${dest}`, 'info'); draw(); };
    const rnd = () => { const d = Math.random() * 5 | 0; let x; do x = Math.random() * 5 | 0; while (x === d); add(d, x); };
    vis.innerHTML = `<div class="pg-ctl"><label>${esc(ui('floor'))} <select id="elFrom">${[0, 1, 2, 3, 4].map(i => `<option>${i}</option>`).join('')}</select></label> → <select id="elTo" aria-label="${esc(ui('floor'))} →">${[0, 1, 2, 3, 4].map(i => `<option${i === 4 ? ' selected' : ''}>${i}</option>`).join('')}</select>
      <button type="button" class="pg-btn" id="elCall">${esc(ui('call'))}</button><button type="button" class="pg-btn" id="elRnd">${esc(ui('random'))}</button>
      <label class="sw"><input type="checkbox" id="elAuto" checked> ${esc(ui('auto'))}</label></div>
      <div class="pg-stats" id="elStats"></div><svg class="pg-svg" id="elSvg" viewBox="0 0 420 330" role="img"></svg>`;
    $('#elCall').onclick = () => add(+$('#elFrom').value, +$('#elTo').value);
    $('#elRnd').onclick = rnd; $('#elAuto').onchange = e => autoGen = e.target.checked;
    let cabY = 0;
    function draw() {
      const fy = i => 290 - i * 64, y = fy(E.floor);
      cabY = A.motion() ? cabY + (y - cabY) * .5 : y;
      let s = '';
      const nr = innerWidth < 620, pf = nr ? 13 : 9, fx = 300; $('#elSvg').setAttribute('viewBox', nr ? '14 -6 302 330' : '0 0 420 330');   /* téléphone : cadre serré, chiffres lisibles */
      for (let i = 0; i < 5; i++) { s += `<line x1="20" x2="400" y1="${fy(i) + 26}" y2="${fy(i) + 26}" stroke="rgb(var(--r-cyan)/.15)"/><text x="24" y="${fy(i) + 6}" fill="var(--dim)" font-size="${nr ? 15 : 13}" font-family="monospace">${i}</text>`;
        s += `<circle cx="64" cy="${fy(i)}" r="9" fill="${E.queues[i].length ? COL[i] : 'none'}" stroke="${COL[i]}"/>`;
        E.queues[i].slice(0, nr ? 4 : 8).forEach((p, k) => s += `<g transform="translate(${fx - k * 22} ${fy(i) - 6})"><circle r="${nr ? 10 : 8}" fill="${COL[p.dest]}"/><text y="${nr ? 4.5 : 4}" text-anchor="middle" font-size="${pf}" fill="var(--on)" font-weight="700">${p.dest}</text></g>`); }
      s += `<rect x="120" y="14" width="96" height="300" rx="6" fill="rgb(var(--r-panel)/.6)" stroke="rgb(var(--r-cyan)/.2)"/>`;
      const dw = E.doors ? 30 : 0;
      s += `<g transform="translate(124 ${cabY - 26})"><rect width="88" height="52" rx="6" fill="var(--s2)" stroke="var(--cyan)"/>${E.cabin.map((p, k) => `<circle cx="${14 + k * 20}" cy="26" r="${nr ? 10 : 8}" fill="${COL[p.dest]}"/><text x="${14 + k * 20}" y="${nr ? 30.5 : 30}" text-anchor="middle" font-size="${pf}" fill="var(--on)" font-weight="700">${p.dest}</text>`).join('')}
        <rect x="0" width="${44 - dw}" height="52" fill="var(--s3)" opacity=".85"/><rect x="${44 + dw}" width="${44 - dw}" height="52" fill="var(--s3)" opacity=".85"/></g>`;
      s += `<text x="168" y="12" text-anchor="middle" font-size="16" fill="var(--gold)">${E.dir === 1 ? '▲' : '▼'}</text>`;
      $('#elSvg').innerHTML = s;
      $('#elStats').innerHTML = [[ui('floor'), E.floor], [ui('dir'), E.dir === 1 ? '▲ +1' : '▼ −1'], [ui('cabin'), `${E.cabin.length}/4`], [ui('queue'), E.queues.reduce((a, b) => a + b.length, 0)], [ui('doors'), ui(E.doors ? 'open' : 'closed')], [ui('served'), E.served]].map(([a, b]) => `<div>${esc(a)}<b>${esc(String(b))}</b></div>`).join('');
    }
    function step() { genT++; if (autoGen && genT % 2 === 0 && E.queues.flat().length < 16) rnd(); // une arrivée toutes les 1,5 s environ (Main.java)
      E.doors = true; draw(); elevatorStep(E); setTimeout(() => { E.doors = false; draw(); }, 260); hlLine(); }
    let hi = 0; const hlLine = () => { const ls = document.querySelectorAll('#ideCode .l'); ls.forEach(l => l.classList.remove('hl')); const pick = [3, 10, 18, 19]; const l = ls[pick[hi++ % pick.length]]; if (l) l.classList.add('hl'); };
    rnd(); rnd(); draw();
    return { step, interval: 900, reset() { Object.assign(E, { floor: 0, dir: 1, cabin: [], free: 4, queues: [[], [], [], [], []], served: 0, id: 0 }); draw(); } };
  }

  /* ================= Démo 2 : algorithmes (générateurs : un yield = une étape) ================= */
  function* bubbleSort(a, st) {
    for (let i = 0; i < a.length - 1; i++) {
      for (let j = 0; j < a.length - 1 - i; j++) {
        st.cmp++; yield { c: [j, j + 1] };
        if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; st.swp++; yield { s: [j, j + 1] }; }
      }
    }
  }
  function* selectionSort(a, st) {
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) { st.cmp++; yield { c: [min, j] }; if (a[j] < a[min]) min = j; }
      if (min !== i) { [a[i], a[min]] = [a[min], a[i]]; st.swp++; yield { s: [i, min] }; }
    }
  }
  function* insertionSort(a, st) {
    for (let i = 1; i < a.length; i++) {
      let j = i;
      while (j > 0) { st.cmp++; yield { c: [j - 1, j] }; if (a[j - 1] <= a[j]) break; [a[j - 1], a[j]] = [a[j], a[j - 1]]; st.swp++; yield { s: [j - 1, j] }; j--; }
    }
  }
  function* mergeSort(a, st, lo = 0, hi = a.length - 1) {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    yield* mergeSort(a, st, lo, mid); yield* mergeSort(a, st, mid + 1, hi);
    const left = a.slice(lo, mid + 1), right = a.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) { st.cmp++; yield { c: [lo + i, mid + 1 + j] }; a[k++] = left[i] <= right[j] ? left[i++] : right[j++]; st.swp++; yield { s: [k - 1] }; }
    while (i < left.length) { a[k++] = left[i++]; st.swp++; yield { s: [k - 1] }; }
    while (j < right.length) { a[k++] = right[j++]; st.swp++; yield { s: [k - 1] }; }
  }
  function* quickSort(a, st, lo = 0, hi = a.length - 1) {
    if (lo >= hi) return;
    const pivot = a[hi]; let i = lo;
    for (let j = lo; j < hi; j++) { st.cmp++; yield { c: [j, hi], p: hi }; if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; st.swp++; yield { s: [i, j], p: hi }; i++; } }
    [a[i], a[hi]] = [a[hi], a[i]]; st.swp++; yield { s: [i, hi] };
    yield* quickSort(a, st, lo, i - 1); yield* quickSort(a, st, i + 1, hi);
  }
  function* binarySearch(a, st, target) {
    a.sort((x, y) => x - y);
    let lo = 0, hi = a.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1; st.cmp++; yield { c: [mid], range: [lo, hi] };
      if (a[mid] === target) { yield { d: [mid], found: mid }; return; }
      if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    yield { found: -1 };
  }
  const ALGOS = {
    bubble: { n: 'Bubble sort', f: bubbleSort, t: ['O(n)', 'O(n²)', 'O(n²)'], s: 'O(1)' },
    selection: { n: 'Selection sort', f: selectionSort, t: ['O(n²)', 'O(n²)', 'O(n²)'], s: 'O(1)' },
    insertion: { n: 'Insertion sort', f: insertionSort, t: ['O(n)', 'O(n²)', 'O(n²)'], s: 'O(1)' },
    merge: { n: 'Merge sort', f: mergeSort, t: ['O(n log n)', 'O(n log n)', 'O(n log n)'], s: 'O(n)' },
    quick: { n: 'Quick sort', f: quickSort, t: ['O(n log n)', 'O(n log n)', 'O(n²)'], s: 'O(log n)' },
    binary: { n: 'Binary search', f: binarySearch, t: ['O(1)', 'O(log n)', 'O(log n)'], s: 'O(1)' }
  };
  function demoAlgo(vis, con, setCode) {
    let algo = 'bubble', other = '', n = 24, base = [], runs = [], target = 0;
    vis.innerHTML = `<div class="pg-ctl"><label>${esc(ui('algoSel'))} <select id="alSel">${Object.entries(ALGOS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('')}</select></label>
      <label>${esc(ui('compare'))} <select id="alCmp"><option value="">${esc(ui('none'))}</option>${Object.entries(ALGOS).filter(([k]) => k !== 'binary').map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('')}</select></label>
      <label>${esc(ui('size'))} <input type="range" id="alN" min="8" max="64" value="24"></label><button type="button" class="pg-btn" id="alShuf">${esc(ui('shuffle'))}</button>
      <label id="alTgtL" hidden>${esc(ui('target'))} <input type="number" id="alTgt" class="pg-in" style="width:80px"></label></div>
      <div id="alRuns"></div><table class="cplx" id="alCx"></table>`;
    const fresh = () => { base = Array.from({ length: n }, () => 5 + Math.random() * 95 | 0); target = base[Math.random() * n | 0]; $('#alTgt').value = target; };
    function setup() {
      const keys = [algo].concat(other && algo !== 'binary' && other !== algo ? [other] : []);
      runs = keys.map(k => { const a = base.slice(), st = { cmp: 0, swp: 0 }; return { k, a, st, g: ALGOS[k].f(a, st, k === 'binary' ? +$('#alTgt').value : undefined), ev: {}, done: false }; });
      $('#alRuns').className = runs.length > 1 ? 'cmp' : '';
      $('#alRuns').innerHTML = runs.map((r, i) => `<div><h5>${ALGOS[r.k].n}</h5><div class="bars" id="alB${i}"></div><div class="pg-stats" id="alS${i}"></div></div>`).join('');
      $('#alTgtL').hidden = algo !== 'binary';
      $('#alCx').innerHTML = `<tr><th></th><th>${esc(ui('best'))}</th><th>Moy.</th><th>${esc(ui('worst'))}</th><th>${esc(ui('space'))}</th></tr>` + keys.map(k => `<tr><td>${ALGOS[k].n}</td>${ALGOS[k].t.map(x => `<td class="mono">${x}</td>`).join('')}<td class="mono">${ALGOS[k].s}</td></tr>`).join('');
      setCode([[ALGOS[algo].n.replace(' ', '') + '.js', src(ALGOS[algo].f), 'js']].concat(keys[1] ? [[ALGOS[keys[1]].n.replace(' ', '') + '.js', src(ALGOS[keys[1]].f), 'js']] : []));
      draw();
    }
    function draw() {
      runs.forEach((r, i) => { const mx = 100, e = r.ev, rg = e.range;
        $('#alB' + i).innerHTML = r.a.map((v, k) => `<i style="height:${v / mx * 100}%${rg && (k < rg[0] || k > rg[1]) ? ';opacity:.25' : ''}" class="${e.d && e.d.includes(k) ? 'd' : e.s && e.s.includes(k) ? 's' : e.c && e.c.includes(k) ? 'c' : e.p === k ? 'p' : ''}"></i>`).join('');
        $('#alS' + i).innerHTML = `<div>${esc(ui('cmp'))}<b>${r.st.cmp}</b></div><div>${esc(ui('swp'))}<b>${r.st.swp}</b></div>`; });
    }
    function step() {
      let alive = false;
      runs.forEach(r => { if (r.done) return; const x = r.g.next(); if (x.done) { r.done = true; r.ev = {}; con(`${ALGOS[r.k].n} : ${r.k === 'binary' ? '' : ui('sorted') + ' · '}${ui('cmp')} ${r.st.cmp}, ${ui('swp')} ${r.st.swp}`, 'ok'); }
        else { r.ev = x.value; alive = true; if (x.value.found !== undefined) con(`${ALGOS[r.k].n} : ${$('#alTgt').value} ${x.value.found >= 0 ? ui('found').replace('{i}', x.value.found) : ui('notFound')}`, x.value.found >= 0 ? 'ok' : 'err'); } });
      draw(); return alive;
    }
    $('#alSel').onchange = e => { algo = e.target.value; setup(); }; $('#alCmp').onchange = e => { other = e.target.value; setup(); };
    $('#alN').oninput = e => { n = +e.target.value; fresh(); setup(); }; $('#alShuf').onclick = () => { fresh(); setup(); con(base.join(', '), 'info'); };
    $('#alTgt').onchange = setup;
    fresh(); setup();
    return { step, interval: 60, reset() { setup(); } };
  }

  /* ================= Démo 3 : simulateur IoT (moteur partagé avec le Lab) ================= */
  function demoIoT(vis, con) {
    const E = window.IoTEngine.create();
    vis.innerHTML = `<p class="small" style="margin:0;color:var(--soft)">${esc(ui('iotIntro'))}</p><div class="pg-ctl">
      <button type="button" class="pg-btn" data-i="send">send()</button><button type="button" class="pg-btn" data-i="dry">dry()</button><button type="button" class="pg-btn" data-i="pump">togglePump(10)</button>
      <button type="button" class="pg-btn" data-i="cut">disconnect()</button><button type="button" class="pg-btn" data-i="up">reconnect()</button></div>
      <div class="pg-stats" id="ioS"></div><p><button type="button" class="pg-btn" id="ioLab">${esc(ui('openLab'))}</button></p>`;
    const S = () => E.state;
    E.on(ev => { if (ev.k === 'hop') { if (ev.proto === 'mqtt') con(`#${ev.id} MQTT ${ev.from}→${ev.to} ${ev.topic} ${JSON.stringify(ev.payload)}`); else if (ev.proto === 'ws') con(`#${ev.id} WS emit('${ev.ev}') ${JSON.stringify(ev.payload)}`, 'info'); else if (ev.proto === 'sql') con(`#${ev.id} SQL ${ev.sql}`); else if (ev.proto === 'http') con(`#${ev.id} HTTP ${ev.method} ${ev.path}`, 'info'); }
      else if (ev.k === 'log') { let s = W(window.IoTEngine.LOG)[ev.key] || ev.key; if (ev.v) for (const x in ev.v) s = s.split('{' + x + '}').join(ev.v[x]); con(s, ev.lvl === 'err' ? 'err' : 'ok'); }
      else if (ev.k === 'gpio') con(`GPIO 23 ${ev.on ? 'HIGH' : 'LOW'}`, 'ok');
      paint(); });
    const paint = () => { const s = S(); $('#ioS').innerHTML = [['soil', s.soil.toFixed(1) + ' %'], ['pump', s.pump ? 'ON' : 'OFF'], ['tank', Math.round(s.tank) + ' %'], ['online', String(s.online)], ['t', Math.round(s.t) + ' s']].map(([a, b]) => `<div>${a}<b>${b}</b></div>`).join(''); };
    vis.querySelector('.pg-ctl').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const k = b.dataset.i; con('> engine.' + b.textContent, 'info');
      if (k === 'send') E.sendReading(); else if (k === 'dry') E.dry(); else if (k === 'pump') E.togglePump(10); else if (k === 'cut') E.disconnect(); else E.reconnect(); paint(); };
    $('#ioLab').onclick = () => A.focusModule('lab', 'iot');
    paint();
    return { step() { E.step(3); paint(); }, interval: 200, reset() { E.reset(); paint(); }, code: [['iot-engine.js · reading()', 'see js/simulations/iot-engine.js']] };
  }

  /* ================= Démo 4 : client REST local (données fictives) ================= */
  function restHandler(db, method, path, body) {
    const m = path.match(/^\/api\/(equipes|tournois|matchs)(?:\/(\d+))?(\/detail)?\/?$/);
    if (!m) return [404, { error: 'Not Found', path }];
    const [, res, idS, detail] = m, id = idS ? +idS : null, rows = db[res], key = { equipes: 'idEquipe', tournois: 'idTournois', matchs: 'idMatch' }[res];
    const find = () => rows.find(r => r[key] === id);
    if (detail) {
      if (res !== 'matchs' || method !== 'GET') return [405, { error: 'Method Not Allowed' }];
      const mt = find(); if (!mt) return [404, { error: 'Not Found' }];
      return [200, { match: mt, equipe1: db.equipes.find(e => e.idEquipe === mt.idEquipe1), equipe2: db.equipes.find(e => e.idEquipe === mt.idEquipe2), tournoi: db.tournois.find(t => t.idTournois === mt.idTournois) }];
    }
    if (method === 'GET') { if (id == null) return [200, rows]; const r = find(); return r ? [200, r] : [404, { error: 'Not Found' }]; }
    if (method === 'POST') { if (id != null) return [405, { error: 'Method Not Allowed' }]; if (!body || typeof body !== 'object' || Array.isArray(body)) return [400, { error: 'Bad Request', message: 'JSON object expected' }];
      const r = Object.assign({}, body, { [key]: Math.max(0, ...rows.map(x => x[key])) + 1 }); rows.push(r); return [200, r]; }
    if (method === 'PUT') { if (id == null) return [405, { error: 'Method Not Allowed' }]; const r = find(); if (!r) return [404, { error: 'Not Found' }];
      if (!body || typeof body !== 'object') return [400, { error: 'Bad Request' }]; Object.assign(r, body, { [key]: id }); return [200, r]; }
    if (method === 'DELETE') { if (id == null) return [405, { error: 'Method Not Allowed' }]; const i = rows.findIndex(r => r[key] === id); if (i < 0) return [404, { error: 'Not Found' }]; rows.splice(i, 1); return [204, null]; }
    return [405, { error: 'Method Not Allowed' }];
  }
  function demoRest(vis, con) {
    const seed = () => ({ equipes: [{ idEquipe: 1, nom: 'Lions Rabat', coach: 'Coach A', ville: 'Rabat' }, { idEquipe: 2, nom: 'Atlas Casa', coach: 'Coach B', ville: 'Casablanca' }, { idEquipe: 3, nom: 'Fennecs Fès', coach: 'Coach C', ville: 'Fès' }],
      tournois: [{ idTournois: 1, nom: 'Coupe du Printemps', sport: 'Football' }, { idTournois: 2, nom: "Tournoi d'Été", sport: 'Basketball' }],
      matchs: [{ idMatch: 1, idTournois: 1, idEquipe1: 1, idEquipe2: 2, scoreEquipe1: 0, scoreEquipe2: 0 }, { idMatch: 2, idTournois: 2, idEquipe1: 2, idEquipe2: 3, scoreEquipe1: 0, scoreEquipe2: 0 }] });
    let db = seed(); const hist = [];
    vis.innerHTML = `<span class="fake">${esc(ui('fake'))}</span><div class="rest-grid"><div class="pg-ctl" style="direction:ltr"><select id="rsM"><option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option></select>
      <input type="text" id="rsU" value="/api/matchs/1/detail" style="flex:1;min-width:180px" aria-label="Endpoint"><button type="button" class="pg-btn on" id="rsGo">${esc(ui('send'))}</button></div>
      <label class="small">${esc(ui('params'))} <input type="text" id="rsP" class="pg-in" placeholder="?ville=Rabat" style="width:100%"></label>
      <label class="small">${esc(ui('body'))}<textarea id="rsB" spellcheck="false">{ "nom": "Étoile Tanger", "coach": "Coach D", "ville": "Tanger" }</textarea></label>
      <div><b class="small">${esc(ui('response'))}</b> <span id="rsC"></span><pre class="code" id="rsR" style="max-height:220px;overflow:auto">—</pre></div>
      <div><b class="small">${esc(ui('history'))}</b><ol class="hist" id="rsH"></ol></div></div>`;
    const send = () => {
      const method = $('#rsM').value, path = $('#rsU').value.trim().split('?')[0], qs = ($('#rsP').value || $('#rsU').value.split('?')[1] || '').replace(/^\?/, '');
      let body = null;
      if (method === 'POST' || method === 'PUT') { try { body = JSON.parse($('#rsB').value); } catch (e) { show(400, { error: 'Bad Request', message: 'JSON invalide : ' + e.message }); return log(method, path, 400); } }
      let [code, res] = restHandler(db, method, path, body);
      if (code === 200 && Array.isArray(res) && qs) { const p = new URLSearchParams(qs); res = res.filter(r => [...p].every(([k, v]) => String(r[k]) === v)); }
      show(code, res); log(method, path + (qs ? '?' + qs : ''), code);
    };
    const show = (code, res) => { $('#rsC').innerHTML = `<b class="code c${String(code)[0]}">${code}</b> <span class="small">${{ 200: 'OK', 204: 'No Content', 400: 'Bad Request', 404: 'Not Found', 405: 'Method Not Allowed' }[code] || ''}</span>`; $('#rsR').textContent = res == null ? '(vide)' : JSON.stringify(res, null, 2); };
    const log = (m, p, c) => { hist.unshift([m, p]); con(`${m} ${p} → ${c}`, c < 300 ? 'ok' : 'err'); $('#rsH').innerHTML = hist.slice(0, 8).map(([a, b], i) => `<li><button type="button" data-h="${i}">${a} ${esc(b)}</button></li>`).join(''); };
    $('#rsGo').onclick = send; $('#rsU').onkeydown = e => { if (e.key === 'Enter') send(); };
    $('#rsH').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; const [m, p] = hist[+b.dataset.h]; $('#rsM').value = m; $('#rsU').value = p; };
    return { step: send, interval: 0, reset() { db = seed(); hist.length = 0; $('#rsH').innerHTML = ''; $('#rsR').textContent = '—'; $('#rsC').innerHTML = ''; con('Base fictive réinitialisée', 'info'); } };
  }

  /* ================= Démo 5 : structures de données ================= */
  function bstInsert(node, v) { if (!node) return { v, l: null, r: null }; if (v < node.v) node.l = bstInsert(node.l, v); else if (v > node.v) node.r = bstInsert(node.r, v); return node; }
  function bstSearch(node, v, path = []) { if (!node) return path; path.push(node.v); if (v === node.v) return path; return bstSearch(v < node.v ? node.l : node.r, v, path); }
  function bstRemove(node, v) {
    if (!node) return null;
    if (v < node.v) node.l = bstRemove(node.l, v); else if (v > node.v) node.r = bstRemove(node.r, v);
    else { if (!node.l) return node.r; if (!node.r) return node.l; let m = node.r; while (m.l) m = m.l; node.v = m.v; node.r = bstRemove(node.r, m.v); }
    return node;
  }
  function demoDS(vis, con, setCode) {
    let kind = 'stack', items = [], root = null, mark = [];
    vis.innerHTML = `<div class="pg-ctl" role="group">${['stack', 'fifo', 'list', 'tree'].map(k => `<button type="button" class="pg-btn${k === kind ? ' on' : ''}" data-k="${k}">${esc(ui(k))}</button>`).join('')}</div>
      <div class="pg-ctl"><label>${esc(ui('value'))} <input type="number" id="dsV" class="pg-in" value="42" style="width:90px"></label><button type="button" class="pg-btn" id="dsAdd">${esc(ui('push'))}</button><button type="button" class="pg-btn" id="dsRm">${esc(ui('pop'))}</button><button type="button" class="pg-btn" id="dsFind">${esc(ui('find'))}</button></div>
      <svg class="pg-svg" id="dsSvg" viewBox="0 0 480 260" role="img"></svg>`;
    const codeFor = { stack: [['Stack.js', 'push(v)  { items.push(v); }          // O(1)\npop()    { return items.pop(); }      // O(1), sommet = dernier\npeek()   { return items[items.length - 1]; }']], fifo: [['Queue.js', 'enqueue(v) { items.push(v); }        // en queue\ndequeue()  { return items.shift(); } // en tête (FIFO)']], list: [['LinkedList.js', 'append(v) { /* on parcourt jusqu\'au dernier maillon */ }\nremove()  { head = head.next; }       // O(1)\nfind(v)   { for (let n = head; n; n = n.next) if (n.v === v) return n; }  // O(n)']], tree: [['bst.js', [bstInsert, bstSearch, bstRemove].map(src).join('\n\n')]] };
    const layout = (n, d, x0, x1, out = []) => { if (!n) return out; const x = (x0 + x1) / 2; out.push({ n, x, y: 30 + d * 52, d }); layout(n.l, d + 1, x0, x, out); layout(n.r, d + 1, x, x1, out); return out; };
    function draw() {
      let s = '';
      const box = (x, y, v, on) => `<g transform="translate(${x} ${y})"><rect x="-24" y="-18" width="48" height="36" rx="8" fill="${on ? 'var(--cyan)' : 'var(--s2)'}" stroke="var(--cyan)"/><text y="5" text-anchor="middle" font-family="monospace" font-size="14" fill="${on ? 'var(--on)' : 'var(--ink)'}">${v}</text></g>`;
      if (kind === 'stack') { items.slice(-6).forEach((v, i) => s += box(240, 230 - i * 40, v, mark.includes(i + Math.max(0, items.length - 6)))); s += `<text x="300" y="${235 - (Math.min(items.length, 6) - 1) * 40}" fill="var(--gold)" font-size="12">← top</text>`; }
      else if (kind === 'fifo' || kind === 'list') { items.slice(0, 8).forEach((v, i) => { s += box(40 + i * 56, 130, v, mark.includes(i)); if (kind === 'list' && i) s += `<path d="M${40 + (i - 1) * 56 + 24} 130 H${40 + i * 56 - 26}" stroke="var(--violet)" stroke-width="2" marker-end="url(#dsa)"/>`; });
        s = `<defs><marker id="dsa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--violet)"/></marker></defs>` + s;
        if (items.length) s += `<text x="16" y="100" fill="var(--gold)" font-size="12">${kind === 'fifo' ? 'front' : 'head'}</text>${kind === 'fifo' ? `<text x="${40 + (Math.min(items.length, 8) - 1) * 56 - 12}" y="170" fill="var(--gold)" font-size="12">back</text>` : ''}`; }
      else { const L = layout(root, 0, 0, 480); L.forEach(o => { [o.n.l, o.n.r].forEach(c => { const q = L.find(z => z.n === c); if (q) s += `<line x1="${o.x}" y1="${o.y}" x2="${q.x}" y2="${q.y}" stroke="rgb(var(--r-cyan)/.35)"/>`; }); });
        L.forEach(o => s += `<g transform="translate(${o.x} ${o.y})"><circle r="18" fill="${mark.includes(o.n.v) ? 'var(--cyan)' : 'var(--s2)'}" stroke="var(--cyan)"/><text y="5" text-anchor="middle" font-family="monospace" font-size="13" fill="${mark.includes(o.n.v) ? 'var(--on)' : 'var(--ink)'}">${o.n.v}</text></g>`); }
      if (!s.includes('<g')) s += `<text x="240" y="130" text-anchor="middle" fill="var(--dim)" font-size="14">${esc(ui('empty'))}</text>`;
      $('#dsSvg').innerHTML = s;
    }
    const v = () => { const x = parseInt($('#dsV').value, 10); return isFinite(x) ? Math.max(-999, Math.min(999, x)) : 0; };
    vis.querySelector('.pg-ctl').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k; items = kind === 'tree' ? [] : [12, 7, 42]; root = null; mark = []; if (kind === 'tree') [50, 30, 70, 20, 40, 60, 80].forEach(x => root = bstInsert(root, x)); vis.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); setCode(codeFor[kind]); draw(); };
    $('#dsAdd').onclick = () => { const x = v(); mark = []; if (kind === 'tree') { root = bstInsert(root, x); mark = [x]; } else { if (items.length >= (kind === 'stack' ? 12 : 8)) return con('Limite d\'affichage atteinte', 'err'); items.push(x); mark = [items.length - 1]; } con(`${kind}.add(${x})`, 'ok'); draw(); $('#dsV').value = Math.random() * 99 | 0; };
    $('#dsRm').onclick = () => { mark = []; if (kind === 'tree') { root = bstRemove(root, v()); con(`bst.remove(${v()})`); } else if (!items.length) con(ui('empty'), 'err'); else con(`${kind}.remove() → ${kind === 'stack' ? items.pop() : items.shift()}`, 'ok'); draw(); };
    $('#dsFind').onclick = async () => { const x = v(); if (kind === 'tree') { const p = bstSearch(root, x); for (let i = 0; i < p.length; i++) { mark = p.slice(0, i + 1); draw(); await new Promise(r => setTimeout(r, A.motion() ? 350 : 0)); } con(p[p.length - 1] === x ? `trouvé en ${p.length} comparaison(s)` : 'absent', p[p.length - 1] === x ? 'ok' : 'err'); return; }
      for (let i = 0; i < items.length; i++) { mark = [i]; draw(); await new Promise(r => setTimeout(r, A.motion() ? 250 : 0)); if (items[i] === x) return con(`trouvé à la position ${i}`, 'ok'); } mark = []; draw(); con('absent', 'err'); };
    [50, 30, 70, 20, 40, 60, 80].forEach(x => root = bstInsert(root, x)); items = [12, 7, 42];
    setCode(codeFor[kind]); draw();
    return { step() { $('#dsAdd').click(); }, interval: 0, reset() { items = []; root = null; mark = []; draw(); } };
  }

  /* ================= coquille de l'IDE ================= */
  const DEMOS = [
    { id: 'elevator', k: 'elev', f: demoElevator, code: () => [['elevatorStep.js', src(elevatorStep), 'js'], ['Ascenseur.java', JAVA_ELEV, 'java']] },
    { id: 'algo', k: 'algo', f: demoAlgo },
    { id: 'iot', k: 'iot', f: demoIoT, code: () => [['iot-engine.js', 'reading() · togglePump() · step(dt)\n// source complète : js/simulations/iot-engine.js', 'js']] },
    { id: 'rest', k: 'rest', f: demoRest, code: () => [['restHandler.js', src(restHandler), 'js']] },
    { id: 'ds', k: 'ds', f: demoDS }
  ];
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m8 6-6 6 6 6M16 6l6 6-6 6"/></svg>';
  const host = $('#ide');
  let cur = null, inst = null, timer = 0, playing = false, files = [], tab = 0;
  function shell() {
    host.innerHTML = `<div class="ide-bar"><span class="dots"><i style="background:var(--coral)"></i><i style="background:var(--gold)"></i><i style="background:var(--mint)"></i></span><span class="title" id="ideTitle"></span>
      <button type="button" class="run" id="ideRun">▶ ${esc(ui('run'))}</button><button type="button" id="idePause">❚❚ ${esc(ui('pause'))}</button><button type="button" id="ideStep">⏭ ${esc(ui('step'))}</button><button type="button" id="ideReset">↺ ${esc(ui('reset'))}</button><button type="button" id="ideFull" aria-pressed="false">⤢ ${esc(ui('full'))}</button></div>
      <nav class="ide-ex" aria-label="${esc(ui('explorer'))}"><p class="ide-h">${esc(ui('explorer'))}</p>${DEMOS.map(d => `<button type="button" data-d="${d.id}">${ICON}${esc(ui(d.k))}</button>`).join('')}</nav>
      <div class="ide-main"><div class="ide-tabs" role="tablist" id="ideTabs"></div><p class="ide-note" id="ideNote"></p>
        <div class="ide-split"><pre class="ide-code" id="ideCode" tabindex="0"></pre><div class="ide-vis" id="ideVis"></div></div>
        <div class="ide-con" id="ideCon" role="log" aria-live="polite"></div></div>`;
    host.querySelector('.ide-ex').onclick = e => { const b = e.target.closest('[data-d]'); if (b) open(b.dataset.d); };
    $('#ideRun').onclick = play; $('#idePause').onclick = pause; $('#ideStep').onclick = () => { pause(); inst && inst.step && inst.step(); };
    $('#ideReset').onclick = () => { pause(); inst && inst.reset && inst.reset(); $('#ideCon').innerHTML = ''; };
    /* sans API plein écran (iPhone) : on passe par le bouton de la page, qui a un repli en CSS */
    const pageFs = () => { const b = document.querySelector('[data-fullscreen]'); if (b) b.click(); };
    $('#ideFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.body.classList.contains('pseudo-fs')) pageFs(); else if (host.requestFullscreen) host.requestFullscreen().catch(pageFs); else pageFs(); };
    document.addEventListener('fullscreenchange', () => { const b = $('#ideFull'); if (b) { const on = document.fullscreenElement === host; b.setAttribute('aria-pressed', on); b.textContent = '⤢ ' + ui(on ? 'exitFull' : 'full'); } });
    $('#ideTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = +b.dataset.t; paintCode(); } };
  }
  const con = (m, cls = '') => { const c = $('#ideCon'); if (!c) return; const d = document.createElement('div'); d.className = cls; d.textContent = `[${new Date().toLocaleTimeString(A.locale())}] ${m}`; c.appendChild(d); while (c.children.length > 120) c.firstChild.remove(); c.scrollTop = c.scrollHeight; };
  function setCode(list) { files = list.map(([n, s, lang]) => ({ n, s, lang: lang || (/\.java$/.test(n) ? 'java' : 'js') })); tab = 0; paintCode(); }
  function paintCode() {
    $('#ideTabs').innerHTML = files.map((f, i) => `<button type="button" role="tab" data-t="${i}" aria-selected="${i === tab}">${esc(f.n)}</button>`).join('');
    const f = files[tab]; if (!f) return; $('#ideCode').innerHTML = hl(f.s); $('#ideNote').textContent = ui(f.lang === 'java' ? 'javaNote' : 'jsNote');
  }
  function open(id) {
    pause(); cur = DEMOS.find(d => d.id === id) || DEMOS[0];
    host.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-current', b.dataset.d === cur.id));
    $('#ideTitle').textContent = `~/playground/${cur.id}`; $('#ideCon').innerHTML = '';
    if (cur.code) setCode(cur.code());
    inst = cur.f($('#ideVis'), con, setCode);
    $('#idePause').disabled = $('#ideRun').disabled = !inst.interval;
    if (!inst.interval) $('#ideRun').disabled = false;
  }
  function play() { if (!inst) return; if (!inst.interval) { inst.step(); return; } if (playing) return; playing = true; const tick = () => { if (!playing) return; if (!document.hidden && visible) { const r = inst.step(); if (r === false) { pause(); return; } } timer = setTimeout(tick, inst.interval); }; tick(); }
  function pause() { playing = false; clearTimeout(timer); }
  let visible = true; new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting)).observe(host);
  shell(); open('elevator');
  A.onLang(() => { const id = cur && cur.id; shell(); open(id); });
  A.onMode(on => { if (on) pause(); });
  A.mods.playground = { focus(scn) { open(scn || 'elevator'); } };
})();
