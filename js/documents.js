/* Bibliothèque de documents publics (CONTENT.documents). Aperçu PDF intégré, téléchargement, lien de vérification si fourni. */
(() => {
  const A = window.APP, { t, L, esc, $ } = A, K = window.CONTENT, box = $('#docs');
  if (!box) return;
  const ICON = { cv: 'M6 3h9l5 5v13H6zM14 3v6h6M9 13h8M9 17h6', cert: 'M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm-3 0-2 7 5-3 5 3-2-7' };
  function render() {
    box.innerHTML = K.documents.map(d => `<article class="doc glass"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${ICON[d.type] || ICON.cv}"/></svg>
      <div><h2>${esc(L(d.t))}</h2><p class="small">${esc(L(d.org))}${d.date ? ' · ' + esc(d.date) : ''}</p><p>${esc(L(d.d))}</p>${d.skills ? `<ul class="tags">${d.skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      <p class="btns"><button type="button" class="btn alt" data-view="${esc(d.file)}">${esc(t('doc.view'))}</button><a class="btn" href="${esc(d.file)}" download>${esc(t('doc.download'))}</a>${d.verify ? `<a class="btn alt" href="${esc(d.verify)}">${esc(t('doc.verify'))}</a>` : ''}</p></div>
      <div class="doc-prev" hidden></div></article>`).join('');
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    const pv = b.closest('.doc').querySelector('.doc-prev'), open = pv.hidden;
    pv.hidden = !open; b.textContent = t(open ? 'doc.close' : 'doc.view');
    if (open && !pv.firstChild) pv.innerHTML = `<iframe src="${esc(b.dataset.view)}#view=FitH" title="${esc(t('doc.view'))}" loading="lazy"></iframe>`;
  });
  A.onLang(render);
})();
