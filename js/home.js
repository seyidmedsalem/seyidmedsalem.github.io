/* Cartes des laboratoires et profils de visite (pages Explorer et Laboratoires). */
(() => {
  const A = window.APP, { t, L, esc, $, store } = A, K = window.CONTENT;

  /* cartes des laboratoires (Explorer et /laboratoires/) */
  const lc = $('#labcards');
  if (lc) A.onLang(() => {
    lc.innerHTML = K.labs.map(l => `<a class="pcard" href="${l.url}">${K.art[l.key]}<span class="pc-in"><h2 class="ptitle">${esc(L(l.t))}</h2><span class="pc-d">${esc(t('lbs.' + l.key))}</span><span class="go">${esc(t('labs.go'))} <i aria-hidden="true">→</i></span></span></a>`).join('');
  });

  /* profils de visite : facultatif, mémorisé, partageable (?profil=data) */
  const pf = $('#profiles'), reco = $('#reco');
  if (!pf) return;
  const IDS = Object.keys(K.profiles);
  let cur = A.qs.get('profil'); if (!IDS.includes(cur)) cur = store.get('profil'); if (!IDS.includes(cur)) cur = null;
  if (cur) store.set('profil', cur);
  const ICON = { rh: 'M4 7h16v12H4zM9 7V5h6v2', eng: 'm8 9-4 3 4 3m8-6 4 3-4 3M14 5l-4 14', iot: 'M12 20v-6m-4 6h8M5 9a10 10 0 0 1 14 0M8 12a5 5 0 0 1 8 0', data: 'M4 20V10m6 10V4m6 16v-8m4 8H2', explorer: 'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z' };
  function render() {
    pf.innerHTML = IDS.map(id => `<button type="button" role="radio" aria-checked="${id === cur}" data-p="${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${ICON[id]}"/></svg>${esc(t('prof.' + id))}</button>`).join('');
    if (!cur) { reco.innerHTML = `<p class="small">${esc(t('prof.none'))}</p>`; return; }
    reco.innerHTML = `<div class="reco-grid">${K.profiles[cur].map(k => { const r = K.reco[k]; return `<a class="reco-card" href="${k === 'cv' ? A.cv() : r.url}"${r.url.endsWith('.pdf') ? ' download' : ''}><b>${esc(L(r.t))}</b><span>${esc(L(r.d))}</span></a>`; }).join('')}</div>
      <p class="reco-acts"><button type="button" class="linkbtn" data-prof-share>${esc(t('prof.share'))}</button> · <button type="button" class="linkbtn" data-prof-reset>${esc(t('prof.reset'))}</button></p>`;
  }
  pf.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; cur = b.dataset.p === cur ? null : b.dataset.p; cur ? store.set('profil', cur) : store.del('profil'); render(); A.tone(700, 1100, .08, .03); });
  pf.addEventListener('keydown', e => { if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return; const bs = [...pf.querySelectorAll('button')], i = bs.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); const d = /Right|Down/.test(e.key) !== (document.dir === 'rtl') ? 1 : -1; bs[(i + d + bs.length) % bs.length].focus(); });
  reco.addEventListener('click', e => {
    if (e.target.closest('[data-prof-reset]')) { cur = null; store.del('profil'); render(); }
    const sh = e.target.closest('[data-prof-share]');
    if (sh) { const u = `${location.origin}/explorer/?profil=${cur}#profil`; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { sh.textContent = t('prof.copied'); setTimeout(() => sh.textContent = t('prof.share'), 1600); }).catch(() => prompt('', u)); }
  });
  A.onLang(render);
})();
