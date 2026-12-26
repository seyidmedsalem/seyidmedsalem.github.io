/* Carte de visite holographique (section « À propos » de l'accueil).
   - Recto : monogramme SAC (pas de photo), nom, rôle, formation, recherche de stage.
   - Verso : QR code vers le portfolio, e-mail, GitHub, LinkedIn, téléchargement d'une vCard.
   - Aucun numéro de téléphone. Le QR code est produit ici (encodeur QR intégré, niveau M, versions 1 à 6). */
(function () {
  /* ================= encodeur QR (mode octet, correction M) ================= */
  const QR = (function () {
    const ECC = [0, 10, 16, 26, 18, 24, 16];        // codes de correction par bloc, niveau M
    const BLOCKS = [0, 1, 1, 1, 2, 2, 4];           // nombre de blocs, niveau M
    const ALIGN = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
    const rawCodewords = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; } return Math.floor(r / 8); };
    const dataCap = v => rawCodewords(v) - ECC[v] * BLOCKS[v];
    function mul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
    function divisor(d) { const r = new Array(d).fill(0); r[d - 1] = 1; let root = 1; for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = mul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
    function remainder(data, div) { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); } return r; }

    function encode(text) {
      const bytes = Array.from(new TextEncoder().encode(text));
      let v = 1; while (v <= 6 && dataCap(v) * 8 < 4 + 8 + bytes.length * 8) v++;
      if (v > 6) throw new Error('QR : texte trop long');
      /* flux de bits : mode octet, longueur, données, terminateur, remplissage */
      const bits = []; const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
      put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8));
      const cap = dataCap(v) * 8;
      put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
      for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) put(p, 8);
      const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
      /* blocs + Reed-Solomon + entrelacement */
      const nb = BLOCKS[v], el = ECC[v], raw = rawCodewords(v), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = divisor(el);
      const blocks = []; for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k + shortLen - el + (i < nShort ? 0 : 1)); k += d.length; const e = remainder(d, div); if (i < nShort) d.push(0); blocks.push(d.concat(e)); }
      const cw = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - el || j >= nShort) cw.push(b[i]); });

      const size = v * 4 + 17, M = [], F = [];
      for (let y = 0; y < size; y++) { M.push(new Array(size).fill(false)); F.push(new Array(size).fill(false)); }
      const set = (x, y, dark) => { M[y][x] = dark; F[y][x] = true; };
      for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
      const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4); } };
      finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
      const al = ALIGN[v], n = al.length;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
      const format = mask => {
        const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
        const b = ((d << 10) | r) ^ 0x5412, bit = i => ((b >>> i) & 1) === 1;
        for (let i = 0; i <= 5; i++) set(8, i, bit(i));
        set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
        for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
        for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
        for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
        set(8, size - 8, true);
      };
      format(0);
      /* placement en zigzag */
      let k = 0;
      for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
          const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
          if (!F[y][x] && k < cw.length * 8) { M[y][x] = ((cw[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
        }
      }
      const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
        (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
        (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
      const apply = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && MASK[m](x, y)) M[y][x] = !M[y][x]; };
      const penalty = () => {
        let p = 0;
        const lines = []; for (let i = 0; i < size; i++) { lines.push(M[i]); lines.push(M.map(r => r[i])); }
        for (const l of lines) {
          let run = 1;
          for (let i = 1; i <= size; i++) { if (i < size && l[i] === l[i - 1]) run++; else { if (run >= 5) p += run - 2; run = 1; } }
          const s = l.map(b => b ? 1 : 0).join('');
          for (const pat of ['10111010000', '00001011101']) { let at = s.indexOf(pat); while (at >= 0) { p += 40; at = s.indexOf(pat, at + 1); } }
        }
        let dark = 0;
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { if (M[y][x]) dark++; if (x < size - 1 && y < size - 1 && M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) p += 3; }
        return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
      };
      let best = 0, bestP = Infinity;
      for (let m = 0; m < 8; m++) { apply(m); format(m); const p = penalty(); if (p < bestP) { bestP = p; best = m; } apply(m); }
      apply(best); format(best);
      return { size, modules: M, version: v, mask: best };
    }
    function svg(text, label) {
      const q = encode(text), b = 4, n = q.size + b * 2;
      let d = ''; q.modules.forEach((r, y) => r.forEach((on, x) => { if (on) d += `M${x + b},${y + b}h1v1h-1z`; }));
      return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#05060C"/></svg>`;
    }
    return { encode, svg };
  })();
  window.QR = QR;

  /* ================= carte ================= */
  const A = window.APP, box = document.getElementById('holo');
  if (!A || !box) return;
  const { L, esc } = A;
  const T = (fr, en, ar) => ({ fr, en, ar });
  const SITE = 'https://seyidmedsalem.github.io/', GH = 'https://github.com/seyidmedsalem', LI = 'https://www.linkedin.com/in/seyid-cheikh/';
  const S = {
    label: T('Carte de visite de Seyid Ahmedsalem Cheikh', 'Business card of Seyid Ahmedsalem Cheikh', 'بطاقة تعريف سيد أحمد سالم الشيخ'),
    role: T('Développeur Full-Stack & IoT', 'Full-Stack & IoT Developer', 'مطوّر Full-Stack وإنترنت الأشياء'),
    edu: T('Master 2 · Université Mohammed V de Rabat', 'Master 2 · Mohammed V University, Rabat', 'ماستر 2 · جامعة محمد الخامس بالرباط'),
    seek: T('En recherche d\'un stage PFE · 2027', 'Looking for a final-year internship · 2027', 'يبحث عن تدريب نهاية الدراسة · 2027'),
    city: T('Rabat, Maroc', 'Rabat, Morocco', 'الرباط، المغرب'),
    flip: T('Retourner la carte', 'Flip the card', 'اقلب البطاقة'),
    back: T('Revenir au recto', 'Back to the front', 'العودة إلى الوجه الأمامي'),
    qr: T('QR code vers le portfolio seyidmedsalem.github.io', 'QR code to the portfolio seyidmedsalem.github.io', 'رمز QR نحو الموقع seyidmedsalem.github.io'),
    scan: T('Scannez pour ouvrir le portfolio', 'Scan to open the portfolio', 'امسح الرمز لفتح الموقع'),
    vcard: T('Enregistrer le contact (vCard)', 'Save the contact (vCard)', 'حفظ جهة الاتصال (vCard)'),
    vnote: T('Sans numéro de téléphone', 'No phone number', 'دون رقم هاتف'),
    face: T('Recto', 'Front', 'الوجه الأمامي'), verso: T('Verso', 'Back', 'الوجه الخلفي')
  };
  const qrSvg = QR.svg(SITE, '');
  let flipped = false;

  function vcard() {
    const nl = '\r\n', esc2 = s => String(s).replace(/([,;\\])/g, '\\$1');
    const lines = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Cheikh;Seyid Ahmedsalem;;;', 'FN:Seyid Ahmedsalem Cheikh',
      'TITLE:' + esc2(L(S.role)), 'NOTE:' + esc2(L(S.edu) + ' · ' + L(S.seek)),
      'EMAIL;TYPE=INTERNET:' + A.mailAddr(), 'URL:' + SITE, 'X-SOCIALPROFILE;TYPE=linkedin:' + LI, 'X-SOCIALPROFILE;TYPE=github:' + GH,
      'ADR;TYPE=WORK:;;;Rabat;;;' + esc2(L(T('Maroc', 'Morocco', 'المغرب'))), 'END:VCARD'];
    const blob = new Blob([lines.join(nl) + nl], { type: 'text/vcard;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'seyid-cheikh.vcf';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function draw() {
    const mail = A.mailAddr();
    box.innerHTML = `<div class="holo${flipped ? ' is-flipped' : ''}" role="group" aria-roledescription="carte" aria-label="${esc(L(S.label))}">
      <div class="holo-in">
        <section class="holo-face holo-front" aria-label="${esc(L(S.face))}" ${flipped ? 'hidden' : ''}>
          <div class="holo-shine" aria-hidden="true"></div>
          <div class="holo-top"><svg class="holo-logo" viewBox="0 0 64 64" aria-hidden="true"><use href="/assets/brand/logo.svg?v=6#sac"/></svg><span class="holo-chip" aria-hidden="true"></span></div>
          <h3 class="holo-name">Seyid Ahmedsalem Cheikh</h3>
          <p class="holo-role">${esc(L(S.role))}</p>
          <p class="holo-line">${esc(L(S.edu))}</p>
          <p class="holo-seek"><span aria-hidden="true"></span>${esc(L(S.seek))}</p>
          <p class="holo-city small">${esc(L(S.city))}</p>
          <button type="button" class="holo-flip" data-flip>${esc(L(S.flip))} ↻</button>
        </section>
        <section class="holo-face holo-back" aria-label="${esc(L(S.verso))}" ${flipped ? '' : 'hidden'}>
          <figure class="holo-qr">${qrSvg.replace('aria-label=""', `aria-label="${esc(L(S.qr))}"`)}<figcaption class="small">${esc(L(S.scan))}</figcaption></figure>
          <ul class="holo-links">
            <li><a href="mailto:${esc(mail)}" dir="ltr">${esc(mail)}</a></li>
            <li><a href="${GH}" dir="ltr">github.com/seyidmedsalem</a></li>
            <li><a href="${LI}" dir="ltr">linkedin.com/in/seyid-cheikh</a></li>
          </ul>
          <button type="button" class="btn holo-vcf" data-vcf>${esc(L(S.vcard))}</button>
          <p class="small holo-note">${esc(L(S.vnote))}</p>
          <button type="button" class="holo-flip" data-flip>↺ ${esc(L(S.back))}</button>
        </section>
      </div></div>`;
  }
  box.addEventListener('click', e => {
    if (e.target.closest('[data-vcf]')) { vcard(); return; }
    if (!e.target.closest('[data-flip]')) return;
    flipped = !flipped;
    const card = box.querySelector('.holo'), front = box.querySelector('.holo-front'), back = box.querySelector('.holo-back');
    const show = flipped ? back : front, hide = flipped ? front : back;
    show.hidden = false;
    card.classList.toggle('is-flipped', flipped);
    const done = () => { hide.hidden = true; show.querySelector('[data-flip]').focus(); };
    if (A.motion()) setTimeout(done, 600); else done();
  });
  /* reflet holographique qui suit le pointeur (souris uniquement, animations actives) */
  box.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !A.motion()) return;
    const c = box.querySelector('.holo'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    c.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg'); c.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg');
  });
  box.addEventListener('pointerleave', () => { const c = box.querySelector('.holo'); if (c) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
  A.onLang(draw); draw();
})();
