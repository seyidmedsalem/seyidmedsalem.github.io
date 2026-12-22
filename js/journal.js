/* Journal de bord : liste (/journal/) et page d'article (/journal/<slug>/).
   Les données viennent de /data/journal.json, produit par _tools/build.py. La version publique ne contient
   que les articles « status: published » ; les brouillons n'existent que dans l'aperçu local (--drafts). */
(function () {
  const A = window.APP; if (!A) return;
  const { t, esc, $ } = A;
  const norm = s => String(s || '').replace(/\u00a0/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const dateFmt = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString(A.locale(), { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return d; } };
  let data = null;
  const get = () => data ? Promise.resolve(data) : fetch('/data/journal.json?' + Date.now().toString(36).slice(-4)).then(r => r.ok ? r.json() : []).catch(() => []).then(d => (data = d));

  /* ---------- liste ---------- */
  const list = $('#jrList');
  if (list) {
    const q = $('#jrQ'), cats = $('#jrCats');
    let cat = A.qs.get('cat') || '';
    get().then(arts => {
      function drawCats() {
        const all = [...new Set(arts.map(a => a.cat).filter(Boolean))];
        cats.hidden = !all.length;
        cats.innerHTML = ['', ...all].map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === cat}">${esc(c || t('jr.all'))}</button>`).join('');
      }
      function draw() {
        if (!arts.length) { list.innerHTML = `<p class="jr-empty glass">${esc(t('jr.empty'))}</p>`; q.closest('.jr-tools').hidden = true; return; }
        const words = norm(q.value).split(/\s+/).filter(Boolean);
        const res = arts.filter(a => (!cat || a.cat === cat) && words.every(w => norm([a.title, a.desc, a.cat, (a.tags || []).join(' ')].join(' ')).includes(w)));
        list.innerHTML = res.length ? res.map(a => `<a class="jr-card glass" href="/journal/${a.slug}/" lang="${a.lang}">
          <p class="kicker">${esc(a.cat)} · <time datetime="${a.date}">${esc(dateFmt(a.date))}</time> · ${esc(t('jr.min').replace('{n}', a.min))}${a.draft ? ` · <span class="jr-draft">${esc(t('jr.draft'))}</span>` : ''}</p>
          <h2>${esc(a.title)}</h2><p>${esc(a.desc)}</p><ul class="tags">${(a.tags || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></a>`).join('')
          : `<p class="jr-empty">${esc(t('jr.none'))}</p>`;
      }
      cats.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; drawCats(); draw(); const u = new URL(location.href); cat ? u.searchParams.set('cat', cat) : u.searchParams.delete('cat'); history.replaceState(null, '', u); });
      q.addEventListener('input', draw);
      A.onLang(() => { drawCats(); draw(); }); drawCats(); draw();
    });
  }

  /* ---------- article ---------- */
  const art = $('#article');
  if (art) {
    const slug = art.dataset.slug;
    const minEl = art.querySelector('[data-min]'), timeEl = art.querySelector('time');
    A.onLang(() => {
      if (minEl) minEl.textContent = t('jr.min').replace('{n}', minEl.dataset.min);
      if (timeEl) timeEl.textContent = dateFmt(timeEl.getAttribute('datetime'));
      art.querySelectorAll('[data-copy]').forEach(b => { b.textContent = t('m.code'); });
    });
    /* sommaire vide : on le masque */
    const toc = art.querySelector('.art-toc'); if (toc && !toc.querySelector('li')) toc.hidden = true;
    art.addEventListener('click', e => {
      const cp = e.target.closest('[data-copy]');
      if (cp) { const code = cp.previousElementSibling.textContent; (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => { cp.textContent = '✓'; setTimeout(() => { cp.textContent = t('m.code'); }, 1500); }).catch(() => {}); return; }
      const sh = e.target.closest('[data-share]');
      if (sh) {
        const url = location.origin + location.pathname, title = document.title;
        const done = () => { const s = sh.querySelector('span'); const old = s.textContent; s.textContent = t('jr.copied'); setTimeout(() => { s.textContent = old; }, 1800); };
        if (navigator.share && A.coarse) navigator.share({ title, url }).catch(() => {});
        else if (navigator.clipboard) navigator.clipboard.writeText(url).then(done).catch(() => {});
      }
    });
    /* articles associés : même catégorie ou mots-clés communs */
    get().then(arts => {
      const me = arts.find(a => a.slug === slug); if (!me) return;
      const sc = a => (a.cat === me.cat ? 2 : 0) + (a.tags || []).filter(x => (me.tags || []).includes(x)).length;
      const rel = arts.filter(a => a.slug !== slug).map(a => [a, sc(a)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
      const box = $('#jrRelated'); if (!box || !rel.length) return;
      const draw = () => { box.innerHTML = `<h2>${esc(t('jr.related'))}</h2><div class="jr-rel">${rel.map(a => `<a class="jr-card glass" href="/journal/${a.slug}/"><p class="kicker">${esc(a.cat)}</p><h3>${esc(a.title)}</h3></a>`).join('')}</div>`; };
      A.onLang(draw); draw();
    });
  }
})();
