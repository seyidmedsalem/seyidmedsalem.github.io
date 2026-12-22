/* Galerie d'une fiche projet : carrousel tactile (défilement natif avec aimantation), flèches, points, plein écran, vidéo.
   N'est affichée que si js/media.js liste au moins un fichier réellement présent (aucun emplacement vide en public). */
(() => {
  /* chargé avant core.js : APP n'est lu qu'au moment de l'utilisation */
  const A = new Proxy({}, { get: (_, k) => window.APP[k] }), esc = s => window.APP.esc(s);
  const TX = { prev: { fr: 'Image précédente', en: 'Previous image', ar: 'الصورة السابقة' }, next: { fr: 'Image suivante', en: 'Next image', ar: 'الصورة التالية' }, open: { fr: 'Agrandir', en: 'Enlarge', ar: 'تكبير' }, close: { fr: 'Fermer', en: 'Close', ar: 'إغلاق' }, go: { fr: 'Aller à l\'image {n}', en: 'Go to image {n}', ar: 'انتقل إلى الصورة {n}' } };
  const t = k => TX[k][A.lang] || TX[k].fr;
  function lightbox(it) {
    const d = document.createElement('dialog'); d.className = 'lightbox';
    d.innerHTML = `<button type="button" class="ibtn x" aria-label="${esc(t('close'))}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` + (it.type === 'video'
      ? `<video src="${esc(it.src)}" controls autoplay playsinline ${it.poster ? `poster="${esc(it.poster)}"` : ''}></video>`
      : `<img src="${esc(it.src)}" alt="${esc(it.alt)}">`) + `<p class="small">${esc(it.alt)}</p>`;
    document.body.appendChild(d); d.showModal();
    const close = () => { d.close(); d.remove(); };
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) close(); }); d.addEventListener('cancel', () => setTimeout(() => d.remove(), 0));
  }
  window.Gallery = {
    mount(box, items) {
      if (!box || !items.length) return;
      items = [...items].sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0));
      box.hidden = false;
      box.innerHTML = `<div class="gal${items.every(i => i.tall) ? ' tall' : ''}"><div class="gal-track" tabindex="0" role="region" aria-roledescription="carrousel">${items.map((it, i) => `<figure class="gal-item" aria-roledescription="diapositive" aria-label="${i + 1} / ${items.length}">
        ${it.type === 'video' ? `<video src="${esc(it.src)}" controls preload="none" playsinline ${it.poster ? `poster="${esc(it.poster)}"` : ''}></video>` : `<button type="button" data-i="${i}" aria-label="${esc(t('open'))} : ${esc(it.alt)}"><img src="${esc(it.src)}" alt="${esc(it.alt)}" loading="lazy" decoding="async"></button>`}
        <figcaption>${esc(it.alt)}</figcaption></figure>`).join('')}</div>
        ${items.length > 1 ? `<button type="button" class="gal-arrow prev" aria-label="${esc(t('prev'))}">‹</button><button type="button" class="gal-arrow next" aria-label="${esc(t('next'))}">›</button>
        <div class="gal-nav">${items.map((_, i) => `<button type="button" data-go="${i}" aria-label="${esc(t('go').replace('{n}', i + 1))}" aria-current="${!i}"></button>`).join('')}</div>` : ''}</div>`;
      const tr = box.querySelector('.gal-track'), dots = [...box.querySelectorAll('[data-go]')];
      const idx = () => Math.round(Math.abs(tr.scrollLeft) / tr.clientWidth);
      const go = i => { i = (i + items.length) % items.length; tr.scrollTo({ left: (document.dir === 'rtl' ? -1 : 1) * i * tr.clientWidth, behavior: A.motion() ? 'smooth' : 'auto' }); };
      tr.addEventListener('scroll', () => { const i = idx(); dots.forEach((d, j) => d.setAttribute('aria-current', i === j)); }, { passive: true });
      box.addEventListener('click', e => {
        if (e.target.closest('.gal-arrow.prev')) go(idx() - 1);
        if (e.target.closest('.gal-arrow.next')) go(idx() + 1);
        const d = e.target.closest('[data-go]'); if (d) go(+d.dataset.go);
        const b = e.target.closest('.gal-item [data-i]'); if (b) lightbox(items[+b.dataset.i]);
      });
      tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(idx() + ((e.key === 'ArrowRight') !== (document.dir === 'rtl') ? 1 : -1)); } });
    }
  };
})();
