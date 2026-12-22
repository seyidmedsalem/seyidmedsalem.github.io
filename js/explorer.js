/* Page Explorer : assistant, et carte de visite chargée seulement en mode exploration. */
(() => {
  const A = window.APP;
  document.addEventListener('click', e => { if (e.target.closest('[data-ai]')) A.load('/js/assistant.js').then(() => window.SeyidAI && SeyidAI.open()).catch(err => console.error(err)); });
  const holo = () => { if (A.isXp()) A.load('/js/holo-card.js').catch(() => {}); };
  addEventListener('experiencechange', holo);
})();
