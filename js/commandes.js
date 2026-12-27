/* Commandes originales du terminal de l'accueil : core, journey, behind-the-scenes, sac, commits, theme.
   Ce sont des réponses écrites et dessinées dans la page. Aucune commande n'est transmise à un système : verre.js les ajoute au dictionnaire du terminal. */
(() => {
  const A = window.APP, K = window.CONTENT; if (!A) return;
  const { t, L, esc } = A, T = (fr, en, ar) => ({ fr, en, ar }), logo = c => `<svg class="${c}" viewBox="0 0 64 64" aria-hidden="true"><use href="/assets/brand/logo-mono.svg#sac"/></svg>`;
  const anneau = (r, i) => `<ellipse class="a" cx="110" cy="84" rx="${r}" ry="${(r * .74).toFixed(1)}"/><path class="p" style="--k:${i}" pathLength="1" d="M${110 - r} 84a${r} ${(r * .74).toFixed(1)} 0 0 1 ${2 * r} 0a${r} ${(r * .74).toFixed(1)} 0 0 1 ${-2 * r} 0"/>`;
  const CMD = {
    /* la sphère de l'accueil, en coupe */
    core: () => {
      const l = [[T('Interfaces', 'Interfaces', 'الواجهات'), 'React, SwiftUI, Kotlin', 24, 164, 27], [T('API et services', 'API and services', 'الواجهات البرمجية والخدمات'), 'Spring Boot, FastAPI, Node.js', 72, 160, 57], [T('Données', 'Data', 'البيانات'), 'PostgreSQL, MySQL, Firestore', 120, 136, 88]];
      return `<span class="tx-c" dir="ltr"><svg viewBox="0 0 460 168" role="img" aria-label="${esc(l.map(x => L(x[0])).join(', '))}"><g>${[104, 74, 44].map((r, i) => anneau(r, i)).join('')}</g><svg x="86" y="60" width="48" height="48" viewBox="0 0 64 64"><use href="/assets/brand/logo-mono.svg#sac"/></svg>${l.map((x, i) => `<path class="f" d="M${x[3]} ${x[4]}L236 ${x[2] + 4}H250"/><text x="258" y="${x[2] + 8}">${esc(L(x[0]))}</text><text class="s" x="258" y="${x[2] + 24}">${esc(x[1])}</text>`).join('')}</svg><span class="li">${l.map(x => `<b>${esc(L(x[0]))}</b><br>${esc(x[1])}`).join('<br>')}</span></span>${document.body.hasAttribute('data-desert') ? esc(t('dz.arch'))+'\n<a href="#projets">'+esc(t('dz.demo'))+'</a>' : `${esc(t('cm.core'))}\n<a href="#accueil" data-coe>${esc(t('cm.coreL'))}</a>`}`;
    },
    /* Nouakchott, Rabat : les mêmes dates que la section Parcours */
    journey: () => `<span class="tx-j" dir="ltr"><svg viewBox="0 0 460 74" role="img" aria-label="Nouakchott, Rabat"><path class="b" d="M18 50C130 50 150 18 290 18S420 18 442 18"/><path class="p" pathLength="1" d="M18 50C130 50 150 18 290 18S420 18 442 18"/><circle cx="18" cy="50" r="4"/><circle class="r" cx="290" cy="18" r="4"/><circle class="r" cx="442" cy="18" r="4"/><text x="18" y="70">Nouakchott</text><text x="290" y="42" text-anchor="middle">Rabat</text><text x="442" y="42" text-anchor="end">2027</text></svg></span>` + [4, 3, 2, 1, 5].map(n => `<span class="c">${esc(t(`tl.${n}y`))}</span>  <span class="g">${esc(t(`tl.${n}t`))}</span>\n  ${esc(t(`tl.${n}o`))}`).join('\n') + `\n<span class="c">2027</span>  <span class="g">${esc(t('ci.next'))}</span> ${esc(t('ci.team'))}`,
    'behind-the-scenes': () => {
      const S = window.SIGNAL, n = S && S.gl && S.n, v = [
        [T('Image', 'Rendering', 'العرض'), T('WebGL et shaders GLSL, sans bibliothèque 3D', 'WebGL and GLSL shaders, without a 3D library', 'WebGL ومظللات GLSL دون مكتبة ثلاثية الأبعاد')], [T('Page', 'Page', 'الصفحة'), T('HTML, CSS et JavaScript, sans framework', 'HTML, CSS and JavaScript, without a framework', 'HTML وCSS وJavaScript دون إطار عمل')],
        [T('Fabrication', 'Build', 'البناء'), T('un script Python assemble les pages', 'a Python script assembles the pages', 'سكربت Python يجمّع الصفحات')], [T('Hébergement', 'Hosting', 'الاستضافة'), T('GitHub Pages, fichiers statiques', 'GitHub Pages, static files', 'GitHub Pages، ملفات ثابتة')],
        [T('Activité GitHub', 'GitHub activity', 'نشاط GitHub'), T('GitHub Actions la relève chaque jour', 'GitHub Actions collects it every day', 'يجمعها GitHub Actions كل يوم')], [T('Formulaire', 'Form', 'النموذج'), T('Formspree reçoit et transmet les messages', 'Formspree receives and forwards the messages', 'يستقبل Formspree الرسائل ويرسلها')], [T('Écriture', 'Typeface', 'الخط'), T('Geist et Geist Mono', 'Geist and Geist Mono', 'Geist وGeist Mono')]];
      return v.map(([a, b]) => `<span class="c">${esc(L(a))}</span>\n  ${esc(L(b))}`).join('\n') + (n ? `\n<span class="q">${esc(t('cm.pts', { n: n.toLocaleString(A.locale ? A.locale() : 'fr-FR') }))}</span>` : '') + `\n<a href="/inside/">Inside My Code</a>`;
    },
    sac: () => { const S = window.SIGNAL; if (window.FOND) setTimeout(() => FOND.onde(innerWidth / 2, innerHeight / 2, .30, 1700), 520); void S; return `<span class="tx-s">${logo('l')}${logo('l b')}</span>${esc(t('cm.sac'))}`; },
    commits: () => { const V = window.COMMITS; setTimeout(() => A.aller('commits'), 420); const l = V ? V.liste : []; return (l.length ? l.slice(-5).reverse().map(c => `<span class="n" dir="ltr">${esc(c.id)}</span>  <span class="g">${esc(c.nom || t('vc.anon'))}</span>\n  ${esc(c.message)}`).join('\n') + '\n' : '') + `<a href="#commits">${esc(t('vc.t'))}</a>`; },
    theme: a => { const TH = window.THEMES, v = { light: 'lunar', clair: 'lunar', dark: 'deep', sombre: 'deep' }[(a || '').trim()] || (a ? '' : TH.name === 'lunar' ? 'deep' : 'lunar'); if (!v) return `<span class="r">theme light | theme dark</span>`; if (v !== TH.name) setTimeout(() => { const b = document.getElementById('themeT'); if (b) b.click(); }, 160); return esc(t(v === 'lunar' ? 'cm.light' : 'cm.dark')); }
  };
  /* ce qu'affiche « help » : [français, anglais, arabe] */
  const AIDE = { core: ['le système, en coupe', 'the system, in section', 'مقطع من النظام'], journey: ['de Nouakchott à Rabat', 'from Nouakchott to Rabat', 'من نواكشوط إلى الرباط'], 'behind-the-scenes': ['comment ce site est fait', 'how this site is made', 'كيف صُنع هذا الموقع'], sac: ['mon logo', 'my logo', 'شعاري'], commits: ['les empreintes des visiteurs', 'visitors\' marks', 'بصمات الزوار'], theme: ['theme light ou theme dark', 'theme light or theme dark', 'theme light أو theme dark'] };
  if(document.body.hasAttribute('data-desert')){
    CMD.nouakchott=()=>{
      const sky=document.querySelector('.dz-m .dz-c');
      if(sky&&A.motion()&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
        for(let i=0;i<5;i++){
          const star=document.createElement('i');
          star.className='dz-star';star.setAttribute('aria-hidden','true');
          star.style.left=(18+i*21)+'%';sky.append(star);
          const flight=star.animate([{transform:'translate(0,0) rotate(-35deg)',opacity:0},
            {opacity:.9,offset:.22},{transform:'translate(-53vw,38vw) rotate(-35deg)',opacity:0}],
            {duration:1380,delay:i*245,easing:'ease-out'});
          flight.onfinish=flight.oncancel=()=>star.remove();
        }
      }
      return '<span class="c">Nouakchott → Rabat</span>\n'+esc(t('dz.homeNote'))+'\n<a href="#about">'+esc(t('dz.memory'))+' ↗</a>';
    };
  }
  window.CMDS = { CMD, AIDE };
  document.addEventListener('click', e => { if (!e.target.closest('#out [data-coe]') || !A.coeur) return; e.preventDefault(); const f = () => { A.aller('accueil'); setTimeout(() => A.coeur('front'), A.motion() ? 900 : 60); }; window.VERRE ? VERRE.sortir(f) : f(); });
})();
