/* Ouvre la palette de recherche (Cmd/Ctrl + K, « / », ou bouton loupe). Le moteur js/search.js n'est chargé qu'à la première ouverture. */
(() => {
  const A = window.APP;
  const open = q => A.load('/js/search.js').then(() => window.Palette && Palette.open(q)).catch(e => console.error(e));
  document.addEventListener('click', e => { if (e.target.closest('[data-search]')) { e.preventDefault(); A.setMenu(false); open(); } });
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    else if (e.key === '/' && !e.target.closest('input,textarea,select,[contenteditable]') && !document.querySelector('dialog[open]')) { e.preventDefault(); open(); }
  });
  /* préchargement discret quand la page est au repos, pour que les premières touches ne soient pas perdues */
  const pre = () => A.load('/js/search.js').catch(() => {});
  addEventListener('load', () => (window.requestIdleCallback || setTimeout)(pre, { timeout: 4000 }));
  /* affiche le bon raccourci selon le système */
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  document.querySelectorAll('.kbd').forEach(k => k.textContent = mac ? '⌘K' : 'Ctrl K');
})();
