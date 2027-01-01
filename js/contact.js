/* Formulaire de contact compatible GitHub Pages.
   Service d'envoi : Formspree (recommandé) ou FormSubmit, configuré par l'attribut data-endpoint du formulaire.
   Aucune clé secrète : l'identifiant de formulaire Formspree est public par conception.
   Tant que data-endpoint est vide, le formulaire prépare le message dans la messagerie du visiteur.
   Le message n'est jamais effacé en cas d'échec, et la confirmation n'apparaît qu'après une réponse positive du service. */
(() => {
  const A = window.APP, { t, $, esc } = A, F = $('#form');
  if (!F) return;
  const ok = $('#ok'), btn = $('#sendBtn');
  const f = { name: $('#nom'), email: $('#mail'), subject: $('#sujet'), msg: $('#msg'), hp: $('#hp') };
  const endpoint = (F.dataset.endpoint || '').trim();
  const shownAt = Date.now();
  const DRAFT = 'contact-brouillon';

  /* brouillon conservé pendant la session (rechargement, échec d'envoi) */
  try { const d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); if (d) { f.name.value = d.n || ''; f.email.value = d.e || ''; f.msg.value = d.m || ''; if (d.s && f.subject.options) f.subject.value = d.s; } } catch (e) {}
  const save = () => { try { sessionStorage.setItem(DRAFT, JSON.stringify({ n: f.name.value, e: f.email.value, m: f.msg.value, s: f.subject.value })); } catch (e) {} };
  const counter = $('#msgCount');
  const count = () => { if (counter) counter.textContent = t('f.count', { n: f.msg.value.length, max: f.msg.maxLength }); };

  const compose = () => {
    const b = A.mailHref(); if (!b) return '';
    const subj = `${t('f.subjPrefix')} ${f.subject.selectedOptions ? (f.subject.selectedOptions[0]?.textContent || '') + ' · ' : ''}${f.name.value.trim()}`;
    return `${b}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(f.msg.value.trim() + '\n\n' + f.name.value.trim() + ' <' + f.email.value.trim() + '>')}`;
  };
  let summary = false;   /* vrai quand le message affiché est « Vérifiez les champs » */
  const say = (cls, msg, withMail) => {
    summary = false;
    ok.className = 'fstatus ' + cls;
    ok.innerHTML = `<p>${esc(msg)}</p>` + (withMail ? `<p><a class="btn alt" data-compose href="${esc(compose())}">${esc(t('f.mailto'))}</a> <button type="button" class="btn alt" data-copy-mail><span>${esc(t('ctl.copyMail'))}</span></button></p>` : '');
  };

  /* le résultat doit être visible, sans passer sous la barre du haut ni celle du bas */
  const reveal = () => setTimeout(() => {
    if (F.querySelector('[data-pas]')) return;   /* dans la scène, tout tient déjà à l'écran */
    const q = ok.getBoundingClientRect(), tb = document.querySelector('.tabbar'), top = 72, low = (tb && tb.offsetHeight ? innerHeight - tb.offsetHeight : innerHeight) - 12;
    const d = q.bottom > low ? Math.min(q.bottom - low, q.top - top) : q.top < top ? q.top - top : 0;
    if (Math.abs(d) > 1) scrollBy({ top: d, behavior: A.motion() ? 'smooth' : 'instant' });
  }, 60);

  const rules = [
    [f.name, v => v.length >= 2, 'f.errName'],
    [f.email, v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), 'f.errMail'],
    [f.msg, v => v.length >= 10, 'f.errMsg'],
  ];
  const check = (el, force) => {
    const r = rules.find(x => x[0] === el); if (!r) return true;
    const v = el.value.trim(), good = r[1](v), err = $('#' + el.id + '-err');
    if (force || el.getAttribute('aria-invalid') === 'true') { el.setAttribute('aria-invalid', !good); if (err) err.textContent = good ? '' : t(r[2]); }
    return good;
  };
  F.addEventListener('input', e => { save(); count(); check(e.target); const m = ok.querySelector('a[data-compose]'); if (m) m.href = compose();
    if (summary && rules.every(([el, test]) => test(el.value.trim()))) { summary = false; ok.className = 'fstatus'; ok.textContent = ''; } });
  F.addEventListener('focusout', e => { if (e.target.value) check(e.target, true); });

  /* L'accueil pose une question à la fois, et la ville d'en face écrit la réponse avec ses fenêtres (js/desert.js, `ville`). */
  const pas = [...F.querySelectorAll('[data-pas]')], scene = pas.length ? F.closest('section') : null; let ici = 0, mot = 'cx.t', fini = 0;
  const champs = [f.name, f.email, f.msg], dernier = () => !pas.length || ici === pas.length - 1;
  A.motVille = () => mot === 'nom' ? f.name.value.trim() || t('cx.hi') : t(mot);
  const ville = m => { if (m) mot = m; window.DESERT?.ville?.ecrit(A.motVille()); };
  const haute = () => { f.msg.style.height = 'auto'; f.msg.style.height = Math.min(f.msg.scrollHeight, innerHeight * .24) + 'px'; };
  const va = (i, foc = true) => {
    ici = i; pas.forEach((p, k) => { p.hidden = k !== i; }); champs.forEach((c, k) => { if (k !== i) { const e = $('#' + c.id + '-err'); e.textContent = ''; c.removeAttribute('aria-invalid'); } });
    $('#formPriv').hidden = !dernier(); nomme(); if (dernier()) haute(); if (foc) champs[i].focus({ preventScroll: true });
  };
  const ouvre = o => { clearTimeout(fini); scene.classList.toggle('ecrit', o); F.hidden = !o; $('.pl-l').hidden = o; if (o) { ok.className = 'fstatus'; ok.textContent = ''; ville('nom'); va(0); } else ville('cx.t'); };
  if (scene) {
    document.addEventListener('click', e => {
      if (e.target.closest('[data-ecrire]')) { const loin = !scene.contains(e.target); if (F.hidden) ouvre(true); else champs[ici].focus({ preventScroll: true }); if (loin && A.aller) { A.aller('contact'); setTimeout(() => champs[ici].focus({ preventScroll: true }), 60); } }
      if (e.target.closest('[data-retour]')) { if (ici) va(ici - 1); else { ouvre(false); $('.pl-l [data-ecrire]').focus({ preventScroll: true }); } }
    });
    F.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); ouvre(false); $('.pl-l [data-ecrire]').focus({ preventScroll: true }); } if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target === f.msg) { e.preventDefault(); F.requestSubmit(); } });
    f.name.addEventListener('input', () => ville()); f.msg.addEventListener('input', haute);
  }
  const nomme = () => { btn.querySelector('.lbl').textContent = t(!dernier() ? 'cx.next' : endpoint ? 'f.send' : 'f.sendMail'); btn.title = pas.length ? btn.querySelector('.lbl').textContent : ''; };
  const renderNote = () => { nomme(); count(); if (scene) ville(); };
  A.onLang(renderNote);

  const busy = on => { btn.disabled = on; F.setAttribute('aria-busy', on); btn.classList.toggle('loading', on); if (on) btn.querySelector('.lbl').textContent = t('f.sending'); else nomme(); if (scene) window.DESERT?.ville?.attends(on); };

  F.addEventListener('submit', async e => {
    e.preventDefault();
    if (!dernier()) { if (check(champs[ici], true)) va(ici + 1); else champs[ici].focus({ preventScroll: true }); return; }
    const bad = rules.filter(r => !check(r[0], true));
    if (bad.length && scene) { const k = champs.indexOf(bad[0][0]); if (k !== ici) { va(k); check(champs[k], true); } champs[k].focus({ preventScroll: true }); return; }
    if (bad.length) { say('bad', t('f.invalid')); summary = true; bad[0][0].focus(); return; }
    /* anti-spam : champ piège rempli, ou envoi en moins de 3 secondes */
    if (f.hp.value || Date.now() - shownAt < 3000) { say('bad', t('f.tooFast'), true); reveal(); return; }
    if (!endpoint) { say('info', t('f.openMail'), true); reveal(); location.href = compose(); return; }
    if (navigator.onLine === false) { say('bad', t('f.offline'), true); reveal(); return; }

    busy(true); ok.className = 'fstatus'; ok.textContent = ''; dispatchEvent(new CustomEvent('contact:envoi'));
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 15000);
    const data = { name: f.name.value.trim(), email: f.email.value.trim(), subject: f.subject.value, message: f.msg.value.trim() };
    try {
      let r, j = {};
      if (/formsubmit\.co/.test(endpoint)) {
        r = await fetch(endpoint, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...data, _subject: `Portfolio : ${data.subject} · ${data.name}`, _template: 'table', _captcha: 'false', _honey: '' }) });
        try { j = await r.json(); } catch (_) {}
        if (!(r.ok && (j.success === true || j.success === 'true'))) throw new Error(j.message || r.status);
      } else {
        const fd = new FormData(); Object.entries(data).forEach(([k, v]) => fd.append(k, v)); fd.append('_subject', `Portfolio : ${data.subject} · ${data.name}`);
        r = await fetch(endpoint, { method: 'POST', body: fd, signal: ctrl.signal, headers: { Accept: 'application/json' } });
        try { j = await r.json(); } catch (_) {}
        if (r.status === 429) throw Object.assign(new Error('429'), { key: 'f.quota' });
        if (!r.ok || j.ok !== true && !j.next || j.ok === false || (j.errors && j.errors.length)) throw new Error((j.errors && j.errors.map(x => x.message).join(', ')) || r.status);
      }
      say('good', t(scene ? 'cx.sent' : 'f.ok')); dispatchEvent(new CustomEvent('contact:ok')); F.reset(); try { sessionStorage.removeItem(DRAFT); } catch (_) {} count();
      if (scene) { const s = ok.innerHTML; ouvre(false); ok.className = 'fstatus good'; ok.innerHTML = s; ville('cx.ok'); $('.pl-l [data-ecrire]').focus({ preventScroll: true }); fini = setTimeout(() => { ok.className = 'fstatus'; ok.textContent = ''; ville('cx.t'); }, 9000); }
      else for (let k = 0; k < 6; k++) setTimeout(() => A.addShoot(), k * 150);
    } catch (err) {
      say('bad', t(err.key || (err.name === 'AbortError' ? 'f.timeout' : 'f.err')), true);
    } finally { clearTimeout(to); busy(false); reveal(); }
  });
})();
