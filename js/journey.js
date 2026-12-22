/* Parcours : la Terre 3D (Three.js et sa texture) n'est chargée que si le visiteur la demande. */
(() => {
  const A = window.APP, { t, $ } = A, btn = $('#earthBtn'), box = $('#earthBox');
  if (!btn) return;
  let busy = false;
  function open(focus) {
    if (busy || !box.hidden) return; busy = true; btn.disabled = true; btn.textContent = t('jn.load');
    window.EARTH_3D = true; box.hidden = false;
    /* sans WebGL ou sans réseau, js/earth.js affiche la carte plate */
    A.three().catch(() => {}).then(() => A.load('/js/earth.js')).then(() => { $('#earthGo').hidden = true; if (focus) { box.scrollIntoView({ block: 'nearest', behavior: A.motion() ? 'smooth' : 'auto' }); } })
      .catch(() => { box.hidden = true; busy = false; btn.disabled = false; btn.textContent = t('jn.earthB'); });
  }
  btn.addEventListener('click', () => open(true));
  if (location.hash === '#voyage' && !A.isRec()) open(false);
})();
