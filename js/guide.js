/* Visite guidée facultative : met en évidence une zone de la page et l'explique, étape par étape.
   Étapes fournies par la page : [{ el: 'sélecteur CSS', t: {fr, en, ar} }]. Clavier : flèches, Entrée, Échap. */
(() => {
  const A = window.APP, { t, esc } = A;
  let steps = [], i = 0, ring, tip, prevFocus;
  const L = o => o[A.lang] || o.fr;
  function end() { ring?.remove(); tip?.remove(); ring = tip = null; removeEventListener('keydown', key, true); removeEventListener('resize', place); prevFocus?.focus?.(); }
  function key(e) {
    if (!tip) return;
    if (e.key === 'Escape') { e.preventDefault(); end(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(i + ((e.key === 'ArrowRight') !== (document.dir === 'rtl') ? 1 : -1)); }
  }
  function place() {
    const s = steps[i], el = s && document.querySelector(s.el); if (!el || !tip) return;
    const b = el.getBoundingClientRect(), m = 6;
    Object.assign(ring.style, { left: b.left - m + 'px', top: b.top - m + 'px', width: b.width + m * 2 + 'px', height: b.height + m * 2 + 'px' });
    const tw = tip.offsetWidth, th = tip.offsetHeight, below = b.bottom + 14 + th < innerHeight;
    tip.style.top = Math.max(8, below ? b.bottom + 14 : b.top - th - 14) + 'px';
    tip.style.left = Math.min(innerWidth - tw - 12, Math.max(12, b.left + b.width / 2 - tw / 2)) + 'px';
  }
  function go(n) {
    if (n < 0 || n >= steps.length) { if (n >= steps.length) end(); return; }
    i = n; const s = steps[i], el = document.querySelector(s.el); if (!el) { go(i + 1); return; }
    el.scrollIntoView({ block: 'center', behavior: A.motion() ? 'smooth' : 'auto' });
    tip.innerHTML = `<p class="small">${esc(t('guide.step').replace('{n}', i + 1).replace('{m}', steps.length))}</p><p id="guideTxt">${esc(L(s.t))}</p>
      <div class="btns">${i ? `<button type="button" class="btn alt" data-g="prev">${esc(t('guide.prev'))}</button>` : ''}<button type="button" class="btn" data-g="next">${esc(t(i === steps.length - 1 ? 'guide.end' : 'guide.next'))}</button><button type="button" class="btn alt" data-g="end">${esc(t('set.done'))}</button></div>`;
    setTimeout(place, A.motion() ? 380 : 30); tip.querySelector('[data-g=next]').focus({ preventScroll: true });
  }
  window.Guide = {
    start(list) {
      steps = (list || []).filter(s => document.querySelector(s.el)); if (!steps.length) return; end();
      prevFocus = document.activeElement;
      ring = document.createElement('div'); ring.className = 'guide-ring'; ring.setAttribute('aria-hidden', 'true');
      tip = document.createElement('div'); tip.className = 'guide-tip'; tip.setAttribute('role', 'dialog'); tip.setAttribute('aria-modal', 'false'); tip.setAttribute('aria-labelledby', 'guideTxt');
      document.body.append(ring, tip);
      tip.addEventListener('click', e => { const g = e.target.closest('[data-g]')?.dataset.g; if (g === 'next') go(i + 1); if (g === 'prev') go(i - 1); if (g === 'end') end(); });
      addEventListener('keydown', key, true); addEventListener('resize', place); addEventListener('scroll', place, { passive: true });
      go(0);
    }, end
  };
})();
