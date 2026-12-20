/* Pages de laboratoire : scénario passé dans l'URL (?scn=, ?demo=, ?module=), plein écran et visite guidée. */
(() => {
  const A = window.APP, { t, $ } = A;
  addEventListener('DOMContentLoaded', () => setTimeout(() => {
    const q = A.qs;
    if (A.mods.lab && q.get('scn')) A.mods.lab.focus(q.get('scn'), q.get('run') === '1');
    if (A.mods.playground && q.get('demo')) A.mods.playground.focus(q.get('demo'));
    if (A.mods.datalab && q.get('module')) A.mods.datalab.focus(q.get('module'));
  }, 0));

  /* plein écran (API Fullscreen, avec repli CSS si elle n'est pas disponible, par exemple sur iPhone) */
  const fsBtn = document.querySelector('[data-fullscreen]');
  if (fsBtn) {
    const target = () => document.getElementById(fsBtn.dataset.fullscreen);
    const isFs = () => !!document.fullscreenElement || document.body.classList.contains('pseudo-fs');
    const label = () => { fsBtn.querySelector('span').textContent = t(isFs() ? 'lab.fsExit' : 'lab.fs'); fsBtn.setAttribute('aria-pressed', isFs()); };
    fsBtn.addEventListener('click', () => {
      const el = target(); if (!el) return;
      if (isFs()) { document.fullscreenElement ? document.exitFullscreen() : (document.body.classList.remove('pseudo-fs'), el.classList.remove('is-fs')); }
      else if (el.requestFullscreen) el.requestFullscreen().catch(() => { document.body.classList.add('pseudo-fs'); el.classList.add('is-fs'); label(); });
      else { document.body.classList.add('pseudo-fs'); el.classList.add('is-fs'); }
      setTimeout(label, 60);
    });
    document.addEventListener('fullscreenchange', () => { label(); dispatchEvent(new Event('resize')); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('pseudo-fs')) { document.body.classList.remove('pseudo-fs'); target()?.classList.remove('is-fs'); label(); } });
    A.onLang(label);
  }

  /* visite guidée facultative : étapes définies par la page (A.guideSteps) */
  const G = (fr, en, ar) => ({ fr, en, ar });
  /* étapes par défaut des deux laboratoires existants (le Data Lab définit les siennes) */
  const DEFAULT = {
    'lab-arch': [
      { el: '.lab-tabs', t: G('Deux architectures réelles : l\'arrosage IoT et les microservices Spring Cloud.', 'Two real architectures: IoT irrigation and Spring Cloud microservices.', 'بنيتان حقيقيتان: الري بإنترنت الأشياء والخدمات المصغّرة Spring Cloud.') },
      { el: '.mc-diagram:not([hidden])', t: G('Le schéma : cliquez un composant pour lire son rôle, ses ports et ses topics, repris du code.', 'The diagram: click a component to read its role, ports and topics, taken from the code.', 'المخطط: انقر مكوّنًا لقراءة دوره ومنافذه ومواضيعه المأخوذة من الشيفرة.') },
      { el: '.mc-btns', t: G('Déclenchez un scénario (mesure, sol sec, pompe, coupure de connexion, réservoir) et suivez les messages.', 'Trigger a scenario (reading, dry soil, pump, connection loss, tank) and follow the messages.', 'شغّل سيناريو (قراءة، تربة جافة، مضخة، انقطاع الاتصال، خزان) وتابع الرسائل.') },
      { el: '#iotLog', t: G('Le journal affiche chaque message MQTT, appel REST et événement WebSocket, dans l\'ordre.', 'The log shows every MQTT message, REST call and WebSocket event, in order.', 'يعرض السجل كل رسالة MQTT واستدعاء REST وحدث WebSocket بالترتيب.') },
    ],
    'lab-play': [
      { el: '.ide-ex', t: G('Choisissez une démonstration : ascenseur concurrent, tris, client REST, structures de données.', 'Pick a demo: concurrent elevator, sorting, REST client, data structures.', 'اختر عرضًا: مصعد متزامن، ترتيب، عميل REST، بنى معطيات.') },
      { el: '#ideCode', t: G('Le code de la démonstration, avec les lignes clés commentées.', 'The demo\'s code, with the key lines commented.', 'شيفرة العرض مع شرح الأسطر الأساسية.') },
      { el: '#ideVis', t: G('La visualisation et ses commandes : lancez, ralentissez, observez.', 'The visualisation and its controls: run it, slow it down, watch.', 'العرض المرئي وأدوات التحكم: شغّل، أبطئ، راقب.') },
      { el: '#ideCon', t: G('La console affiche ce que le programme écrit.', 'The console shows what the program prints.', 'تعرض الطرفية ما يكتبه البرنامج.') },
    ],
  };
  const gBtn = document.querySelector('[data-guide]');
  if (gBtn) gBtn.addEventListener('click', () => A.load('/js/guide.js').then(() => window.Guide && Guide.start(A.guideSteps ? A.guideSteps() : DEFAULT[document.body.dataset.page] || [])));
})();
