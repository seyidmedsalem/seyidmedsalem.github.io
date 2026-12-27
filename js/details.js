/* Détails de l'accueil : boutons légèrement attirés par la souris, reflet du verre, copie de l'e-mail, transmission du formulaire, et un mot secret. */
(() => {
  const A = window.APP; if (!A) return; const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  /* boutons principaux : ils suivent la souris de quelques pixels, puis reviennent */
  if (A.fine) $$('.btn:not(.sm)').forEach(b => {
    b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !A.motion() || b.disabled) return; const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.translate = `${(x * 7).toFixed(1)}px ${(y * 5).toFixed(1)}px`; });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
  /* le reflet suit le pointeur sur les plaques de verre */
  if (A.fine) $$('[data-verre]').forEach(v => { v.addEventListener('pointermove', e => { const r = v.getBoundingClientRect(); v.style.setProperty('--gx', (e.clientX - r.left).toFixed(0) + 'px'); v.style.setProperty('--gy', (e.clientY - r.top).toFixed(0) + 'px'); v.classList.add('gl'); }); v.addEventListener('pointerleave', () => v.classList.remove('gl')); });
  /* e-mail copié : l'adresse est relue par la lumière */
  document.addEventListener('click', e => { const b = e.target.closest('[data-copy-mail]'); if (!b) return; const l = b.parentElement.querySelector('a[data-mail]'); if (!l) return; let n = 0; const voir = setInterval(() => { if (b.classList.contains('fait')) { clearInterval(voir); l.classList.remove('lu'); void l.offsetWidth; l.classList.add('lu'); setTimeout(() => l.classList.remove('lu'), 1100); } else if (++n > 20) clearInterval(voir); }, 40); });
  /* formulaire : l'onde part du bouton, seulement quand le service a répondu « reçu » */
  addEventListener('contact:ok', () => { const b = $('#sendBtn'), r = b.getBoundingClientRect(); b.classList.add('parti'); setTimeout(() => b.classList.remove('parti'), 1300); if (window.FOND) FOND.onde(r.left + r.width / 2, r.top + r.height / 2, .34, 1900); });
  /* « sac », tapé n'importe où hors d'un champ : la sphère signe */
  let mot = ''; addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.target.closest?.('input,textarea,select,[contenteditable]')) return; mot = (mot + e.key.toLowerCase()).slice(-3); if (mot !== 'sac') return; mot = ''; if (window.FOND) FOND.onde(innerWidth / 2, innerHeight / 2, .30, 1800); if (window.SIGNAL && scrollY < innerHeight * .5) SIGNAL.signer(); });
})();
