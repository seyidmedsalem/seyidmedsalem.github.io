/* « La traversée » : l'accueil est un seul voyage au-dessus du désert, de Nouakchott à Rabat. WebGL direct, aucune bibliothèque.
   Un fil bleu et des pas mènent d'une scène à l'autre. Les projets se découvrent dans les appareils de la scène Full-Stack.
   Le défilement place la caméra, dans les deux sens ; il n'est jamais retenu. Chaque section de la page porte data-k : le nom d'une étape ci-dessous.
   Animations réduites : une vue fixe par étape. Sans WebGL : la page reste lisible (.nogl). */
(() => {
  const A = window.APP, cv = document.getElementById('desert'); if (!A || !cv) return;
  const root = document.documentElement, secs = [...document.querySelectorAll('[data-k]')], TAU = Math.PI * 2;
  let dur = false;   /* machine trop lente : une image fixe par étape, comme quand les animations sont réduites */
  /* une seule demande au navigateur : Safari garde chaque appel à matchMedia en mémoire et les réévalue tous à chaque image */
  const peu = matchMedia('(prefers-reduced-motion:reduce)'), calme = () => dur || !A.motion() || peu.matches, jour = () => root.dataset.theme === 'lunar';
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, lisse = x => x * x * (3 - 2 * x), coarse = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  const $ = q => document.querySelector(q), plat = () => {
    root.classList.add('nogl'); route.regle();
    const p = window.POSTES;
    if (p) {
      if (p.mac.grand || p.tel.grand) p.grandir(null);
      for (const appareil of [p.mac, p.tel]) {
        appareil.el.style.transform = ''; appareil.el.style.visibility = '';
        p.taille(appareil);
      }
      $('.postes').style.opacity = '';
    }
  };
  /* « Mon parcours » : son historique de développeur, en deux branches. Le défilement avance d'un arrêt à l'autre ;
     sans animation, sans 3D ou sur un téléphone couché, la liste est écrite en entier. */
  const route = (() => {
    const s = $('#parcours'), g = s.querySelector('.rt-g'), L = [...s.querySelectorAll('.rt>li')], B = [...g.querySelectorAll('button')], X = B.map(b => parseFloat(b.style.left)), n = L.length;
    const r = { s, n, i: -1, x: -1, pas: false, apres() {},
      regle() { const v = A.motion() && !peu.matches && !root.classList.contains('nogl') && innerHeight >= 560; if (v === r.pas) return; r.pas = v; s.classList.toggle('pas', v); r.apres(); },
      dire(i) { if (i === r.i) return; r.i = i; L.forEach((l, j) => { l.classList.toggle('on', j === i); const d = l.querySelector('details'); if (d && j !== i) d.open = false; }); B.forEach((b, j) => { b.classList.toggle('fait', j <= i); j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); }); },
      avance(m) { const k = Math.min(n - 2, Math.floor(m)), x = Math.round(mix(X[k], X[k + 1], m - k) * 10) / 10; if (x !== r.x) { r.x = x; g.style.setProperty('--x', x + '%'); } },
      aller(i, doux = true) { const q = s.getBoundingClientRect(); scrollTo({ top: q.top + scrollY + (i + .5) / n * (q.height - innerHeight), behavior: doux ? 'smooth' : 'instant' }); } };
    B.forEach((b, i) => { b.onclick = () => r.aller(i); });
    /* au clavier, un élément d'un autre arrêt qui reçoit le focus fait avancer jusqu'à lui */
    L.forEach((l, i) => l.addEventListener('focusin', () => { if (r.pas && i !== r.i) r.aller(i, false); }));
    const details = () => s.querySelectorAll('details').forEach(d => { const k = d.dataset.d, C = window.CONTENT; d.querySelector('ul').replaceChildren(...(k === 'm' ? C.sems.flatMap(x => x.mods.map(m => A.L(m[2]))) : A.L(C.experiences[k].pts)).map(t => { const e = document.createElement('li'); e.textContent = t; return e; })); });
    details(); A.onLang && A.onLang(details); r.dire(0); r.avance(0); addEventListener('resize', () => r.regle(), { passive: true }); setTimeout(() => r.regle()); r.regle(); return r;
  })();
  A.coeur = A.coeur || (() => { location.href = '/complet/'; });   /* la sphère vit dans la version détaillée */
  if (!calme()) { const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }), { threshold: .12 }); document.querySelectorAll('.dz-t').forEach(e => { e.classList.add('at'); io.observe(e); }); }
  /* le formulaire de contact, dans une fenêtre */
  const dlg = $('#ecrire'); let deOu = null;
  if (dlg) { document.addEventListener('click', e => { const b = e.target.closest('[data-ecrire]'); if (b) { deOu = b; dlg.showModal(); } if (e.target === dlg || (dlg.contains(e.target) && e.target.closest('[data-close]'))) dlg.close(); }); dlg.addEventListener('close', () => { if (deOu && deOu.isConnected) deOu.focus({ preventScroll: true }); }); }
  /* La fin du voyage : Seyid, en quelques lignes de code. Rien d'autre que ce qui est déjà dit sur le site. */
  const MOI = () => ({ fr: [['nom', '"Seyid"'], ['métier', '"Full-Stack"'], ['départ', '"Nouakchott"'], ['arrivée', '"Rabat"'], ['stage', '2027'], ['avec', '"vous"']], en: [['name', '"Seyid"'], ['job', '"Full-Stack"'], ['from', '"Nouakchott"'], ['to', '"Rabat"'], ['internship', '2027'], ['with', '"you"']] })[root.lang.slice(0, 2)] || [];
  const pre = $('.dz-code'), ditMoi = () => { if (pre) pre.textContent = '{\n' + MOI().map(([a, b]) => '  ' + a + ': ' + b).join(',\n') + '\n}'; }; ditMoi(); A.onLang && A.onLang(ditMoi);
  /* « Même dans le désert, il y a des bugs » : la chasse. Corriger le premier en fait sortir d'autres, comme dans la vraie vie. Cinq en tout.
     Chaque bug est un vrai bouton : il se corrige aussi au clavier, et sans 3D. */
  const chasse = (() => {
    const boite = $('.bugs'), bouton = $('#bugGo'), etat = $('#bugS'), NOMS = ['NullPointerException', '404', 'CORS', 'undefined', 'bg.pv'], SORTIE = [[0], [1, 2], [3, 4]];
    const c = { l: [], n: 0, vise: null, corrige(o) {
      if (!o || o.fin) return; const clavier = document.activeElement === o.el; o.fin = performance.now(); o.el.remove(); c.n++; (SORTIE[c.n] || []).forEach(sort); setTimeout(() => { c.l = c.l.filter(x => x !== o); }, calme() ? 0 : 1300);
      dire(); const reste = c.l.find(x => !x.fin); if (clavier) (reste ? reste.el : bouton).focus({ preventScroll: true }); if (window.DESERT) { DESERT.vague?.(o); DESERT.vit(); } } };
    const nom = i => NOMS[i].includes('.') ? A.t(NOMS[i]) : NOMS[i];
    const sort = i => { const el = document.createElement('button'), o = { i, el, at: null, fin: 0 }; el.type = 'button'; el.className = 'bug'; el.append(document.createElement('span')); el.onclick = () => c.corrige(o); el.onpointerenter = el.onfocus = () => { c.vise = o; window.DESERT?.vit(); }; el.onpointerleave = el.onblur = () => { if (c.vise === o) c.vise = null; }; boite.append(el); c.l.push(o); nommer(); };
    const nommer = () => c.l.forEach(o => { o.el.firstChild.textContent = nom(o.i); o.el.setAttribute('aria-label', A.t('bg.fix', { n: nom(o.i) })); });
    const dire = () => { etat.textContent = A.t('bg.' + c.n); bouton.firstElementChild.dataset.i18n = c.n < 5 ? 'bg.go' : 'bg.re'; bouton.firstElementChild.textContent = A.t(c.n < 5 ? 'bg.go' : 'bg.re'); };
    bouton.onclick = () => { if (c.n > 4) { c.n = 0; SORTIE[0].forEach(sort); dire(); window.DESERT?.vit(); } else c.corrige(c.l.find(o => !o.fin)); };
    SORTIE[0].forEach(sort); dire(); A.onLang && A.onLang(() => { nommer(); dire(); }); return c;
  })();
  const champ = $('#cMsg'), signe = $('#cNom'); [champ, signe].forEach(e => e && ['input', 'focus', 'blur'].forEach(k => e.addEventListener(k, () => { if (window.DESERT) DESERT.graver(champ.value, signe ? signe.value : ''); })));
  /* « Explorer mes compétences » : les domaines s'ouvrent ici, et la tour s'éclaire à la hauteur choisie.
     Les technologies viennent de CONTENT.sky, comme dans la version détaillée. */
  const skB=$('#skB'),skGo=$('#skGo'),skL=$('#skL'),SKY=['front','back','mob','ops','db','ia','iot'].map(id=>window.CONTENT.sky.find(f=>f.id===id));
  let domaine=0,lancePierres=()=>false,marquePierre=()=>{},remesurer=()=>{};
  const phare={but:-1,y:3,f:0};
  const montreDomaine=()=>{
    const f=SKY[domaine],p1=document.createElement('p');
    p1.dir='ltr';p1.textContent=f.t.map(x=>x.n).join(' · ');
    skB.querySelector('.dz-sk').replaceChildren(p1);skB.classList.add('pierres');skB.classList.toggle('pierres',lancePierres('savoir',skB.hidden?[]:f.t.map(x=>({n:x.n}))));
    [...skB.querySelectorAll('.dz-act')].forEach((b,i)=>{b.textContent=A.t('co.f.'+SKY[i].id);b.setAttribute('aria-pressed',String(i===domaine));});
    phare.but=skB.hidden?-1:domaine;window.DESERT?.vit();
  };
  skB.querySelector('.dz-tools').append(...SKY.map((f,i)=>{const b=document.createElement('button');b.type='button';b.className='dz-act';b.onclick=()=>{domaine=i;montreDomaine();};return b;}));
  skGo.onclick=()=>{
    const ouvre=skB.hidden;skB.hidden=!ouvre;skL.hidden=ouvre;
    skGo.setAttribute('aria-expanded',String(ouvre));skGo.dataset.i18n=ouvre?'dz.skBack':'sk4.all';skGo.textContent=A.t(skGo.dataset.i18n);
    montreDomaine();
  };
  montreDomaine.change=()=>false;montreDomaine();
  /* « Inside My Code » s'ouvre dans le décor, sans quitter la page. */
  const LIEUX=[];{
  const lieu=(k,go,bloc,cle,montre)=>{
    const l={k,on:false,go:$(go),bloc:$(bloc),montre},sec=l.go.closest('.dz');
    /* téléphone couché : la scène change de hauteur, on reste dessus (après l'ajustement du navigateur) */
    l.centrer=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{if(Math.abs(sec.offsetHeight-l.h)<5)return;l.h=sec.offsetHeight;remesurer();const r=sec.getBoundingClientRect();scrollTo({top:r.top+scrollY+(r.height-innerHeight)/2,behavior:'instant'});}));
    l.ouvrir=v=>{if(v===l.on)return;l.on=v;l.h=sec.offsetHeight;l.bloc.hidden=!v;sec.classList.toggle('ouvert',v);l.go.setAttribute('aria-expanded',String(v));
      const s=l.go.querySelector('span')||l.go;if(v){s.dataset.i18n='dz.skBack';s.textContent=A.t('dz.skBack');}else if(cle){s.dataset.i18n=cle;s.textContent=A.t(cle);}else{delete s.dataset.i18n;s.textContent='Inside My Code';}
      montre();l.centrer();
      window.DESERT?.vit();};
    l.go.onclick=()=>l.ouvrir(!l.on);LIEUX.push(l);return l;};
  const boutons=(hote,n,agir)=>{hote.replaceChildren(...Array.from({length:n},(_,i)=>{const b=document.createElement('button');b.type='button';b.className='dz-act';b.onclick=()=>agir(i);return b;}));return[...hote.children];};
  const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e;};

  /* 3. Inside My Code : les étapes d'une vraie demande flottent dans la nuit, le code réel dessous. Chargé en avance, à l'approche de la scène. */
  let ici=0,pas=0,charge=null;const icT=$('#icB .dz-tools'),icV=$('#icB .ic-v'),icF=$('#icB .ic-f'),icP=$('#icP'),icS=$('#icS');let icB=[];
  const ver=(document.currentScript?.src.match(/\?v=\d+/)||[''])[0];
  const recus=new Set(),chercher=()=>charge??=Promise.all(['ecommerce','projets','extraits'].filter(f=>!recus.has(f)).map(f=>new Promise((ok,ko)=>{const s=document.createElement('script');s.async=false;s.src='/js/inside/'+f+'.js'+ver;s.onload=()=>{if(f!=='projets'||window.INSIDE)recus.add(f);ok();};s.onerror=()=>{charge=null;ko(new Error(f));};document.head.append(s);})));   /* téléchargés ensemble, exécutés dans l'ordre ; après une coupure, seul le fichier manquant est redemandé */
  if(!navigator.connection?.saveData){const io=new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)){io.disconnect();chercher().catch(()=>{});}},{rootMargin:'200% 0px'});io.observe($('#lab'));}
  const projet=()=>INSIDE.projets[INSIDE.ordre[ici]];
  const code=lieu('term','#icGo','#icB','',async()=>{
    icP.hidden=icS.hidden=!code.on||!window.INSIDE_CODE;if(!code.on){lancePierres('term',[]);return;}
    try{await chercher();}catch(e){location.href='/inside/';return;}   /* fichiers introuvables : la page complète prend le relais */
    if(!code.on)return;
    icP.hidden=icS.hidden=false;if(!icB.length)icB=boutons(icT,INSIDE.ordre.length,i=>{ici=i;pas=0;code.montre();});
    icB.forEach((b,i)=>{b.textContent=A.L(INSIDE.projets[INSIDE.ordre[i]].nom);b.setAttribute('aria-pressed',String(i===ici));});
    const p=projet();code.dire();lancePierres('term',p.etapes.map((e,i)=>({n:A.L(p.noeuds[e.n].nom),go:()=>{pas=i;code.dire();}})));marquePierre('term',pas);code.centrer();
  });
  code.dire=()=>{
    const p=projet(),e=p.etapes[pas],n=p.etapes.length,c=e.code&&window.INSIDE_CODE[e.code],val={...p.etat0};
    const txt=A.L(e.v).replace(/\{a\}/g,val.stock).replace(/\{b\}/g,val.stock-1);
    icV.children[0].textContent=(pas+1)+' / '+n;icV.children[1].textContent=A.L(e.t);icV.children[2].textContent=txt;
    const l=c?c.code:[...(e.http?[[].concat(e.http).filter(x=>typeof x==='string').join(' ')]:[]),...(e.ligne?[].concat(e.ligne).filter(x=>typeof x==='string'):[]),...(e.json&&typeof e.json==='object'?JSON.stringify(e.json,null,2).split('\n'):[])];
    icF.hidden=!l.length;const cap=icF.firstElementChild,co=icF.querySelector('code');
    if(c){const a=el('a',c.f);a.href=c.url;a.rel='noopener';a.target='_blank';cap.replaceChildren(a);}else cap.replaceChildren('HTTP');cap.hidden=!c&&!e.http;
    co.replaceChildren(...l.map((x,i)=>{const s=el('span',x||' ');s.style.setProperty('--i',i);if(c)s.dataset.n=c.n+i;if(/^\s*(\/\/|#|\/?\*)/.test(x))s.className='rem';return s;}));co.parentElement.scrollTop=co.parentElement.scrollLeft=0;
    icP.disabled=!pas;const s=icS.querySelector('span');s.dataset.i18n=pas===n-1?'dz.fin':'dz.suiv';s.textContent=A.t(s.dataset.i18n);
    marquePierre('term',pas);window.DESERT?.vit();
  };
  icP.onclick=()=>{if(pas){pas--;code.dire();}};icS.onclick=()=>{pas=(pas+1)%projet().etapes.length;code.dire();};
  /* les autres chemins de l'accueil (terminal, recherche, ancres) mènent au même endroit */
  const vers={'/inside/':code};
  A.ouvrirLieu=u=>{if(u==='/complet/#parcours')return A.aller?.('parcours'),true;const l=vers[u];if(!l)return false;l.ouvrir(true);const s=l.go.closest('.dz'),r=s.getBoundingClientRect();scrollTo({top:r.top+scrollY+(r.height-innerHeight)/2,behavior:calme()?'auto':'smooth'});return true;};
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&A.ouvrirLieu(a.getAttribute('href')))e.preventDefault();});
  }
  let tourne;addEventListener('resize',()=>{clearTimeout(tourne);tourne=setTimeout(()=>{if(montreDomaine.change()){if(!skB.hidden)montreDomaine();LIEUX.forEach(l=>l.on&&l.montre());}},260);},{passive:true});
  A.onLang && A.onLang(()=>{montreDomaine();LIEUX.forEach(l=>l.on&&l.montre());});
  const post=$('#postcard');
  $('#memory').onclick=()=>post.showModal();
  post.addEventListener('click',e=>{if(e.target===post||e.target.closest('button'))post.close();});
  const gl = window.VOL && VOL.ok && cv.getContext('webgl', { alpha: false, antialias: true, depth: true, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('OES_element_index_uint')) return plat();

  /* ---------- le relief : la même fonction ici (caméra, objets) et dans les nuanceurs (image) ---------- */
  const fr = x => x - Math.floor(x), S = Math.sin, ss = (a, b, x) => lisse(clamp((x - a) / (b - a)));
  const chemin = z => 7 * S(z * .019) + 3 * S(z * .043 + 1), cote = z => -62 + 13 * S(z * .012 + .6) + 5 * S(z * .033);
  const dn = (u, r) => { const t = fr(u); return t < r ? Math.pow(t / r, 1.7) : Math.pow((1 - t) / (1 - r), 1.5); };
  const sol = (x, z) => {
    const u = (x * .8 + z * .42) / 52 + S(z * .021 + 1.3) * .3 + S(z * .053 + x * .017) * .12, a = .55 + .45 * S(Math.floor(u) * 2.7 + z * .017 + .5), v = (x * .35 - z * .94) / 21 + .35 * S(x * .06 + 1) + .2 * S(z * .08);
    const c = x - cote(z); let h = 7.5 * a * dn(u, .72) + 1.5 * (.5 + .5 * S(Math.floor(v) * 1.9 + x * .05)) * dn(v, .68); h *= mix(.2, 1, ss(3, 28, Math.abs(x - chemin(z)))); const land=h*ss(4,44,c)+clamp(c*.06,-2,1.6);
    if(z < -798)return mix(land,-1,ss(798,815,-z));
    return land;
  };
  const REL = `
  float chemin(float z){return 7.*sin(z*.019)+3.*sin(z*.043+1.);}
  float cote(float z){return -62.+13.*sin(z*.012+.6)+5.*sin(z*.033);}
  float dn(float u,float r){float t=fract(u);return t<r?pow(max(t/r,1e-4),1.7):pow(max((1.-t)/(1.-r),1e-4),1.5);}
  float sol(vec2 p){float x=p.x,z=p.y,u=(x*.8+z*.42)/52.+sin(z*.021+1.3)*.3+sin(z*.053+x*.017)*.12,a=.55+.45*sin(floor(u)*2.7+z*.017+.5),v=(x*.35-z*.94)/21.+.35*sin(x*.06+1.)+.2*sin(z*.08),c=x-cote(z);
    float h=7.5*a*dn(u,.72)+1.5*(.5+.5*sin(floor(v)*1.9+x*.05))*dn(v,.68);h*=mix(.2,1.,smoothstep(3.,28.,abs(x-chemin(z))));float land=h*smoothstep(4.,44.,c)+clamp(c*.06,-2.,1.6);
    if(z< -798.)return mix(land,-1.,smoothstep(798.,815.,-z));
    return land;}`;
  /* Le relief en p, plus ses deux pentes prises de part et d'autre (±e). Les sinus sont partagés, leurs variations viennent
     des cosinus : même image que cinq appels à sol(), pour moins de la moitié du travail. */
  const REL3 = `
  float dune(float a,float b,float u,float v,float r,float c){return (7.5*a*dn(u,.72)+b*dn(v,.68))*mix(.2,1.,smoothstep(3.,28.,abs(r)))*smoothstep(4.,44.,c)+clamp(c*.06,-2.,1.6);}
  float piste;   /* distance signée au chemin */
  vec3 sol3(vec2 p,float e){float x=p.x,z=p.y;
    vec2 k=vec2(z*.021+1.3,z*.053+x*.017),sk=sin(k),ck=cos(k),q=vec2(x*.06+1.,z*.08),sq=sin(q),cq=cos(q);
    vec4 w=vec4(z*.019,z*.043+1.,z*.012+.6,z*.033),sw=sin(w),cw=cos(w);
    float u=(x*.8+z*.42)/52.+sk.x*.3+sk.y*.12,v=(x*.35-z*.94)/21.+.35*sq.x+.2*sq.y;
    vec2 du=vec2(.8/52.+ck.y*.00204,.42/52.+ck.x*.0063+ck.y*.00636)*e,dv=vec2(.35/21.+cq.x*.021,-.94/21.+cq.y*.016)*e;
    float ia=floor(u)*2.7+z*.017+.5,ib=floor(v)*1.9+x*.05,a=.55+.45*sin(ia),b=.75+.75*sin(ib);
    float r=x-7.*sw.x-3.*sw.y;piste=r;float rz=r-(.133*cw.x+.129*cw.y)*e,c=x+62.-13.*sw.z-5.*sw.w,cz=c-(.156*cw.z+.165*cw.w)*e;
    float bx=.0375*cos(ib)*e,az=.00765*cos(ia)*e,h=dune(a,b,u,v,r,c);
    vec4 k4=vec4(dune(a,b+bx,u+du.x,v+dv.x,r+e,c+e),dune(a,b-bx,u-du.x,v-dv.x,r-e,c-e),dune(a+az,b,u+du.y,v+dv.y,rz,cz),dune(a-az,b,u-du.y,v-dv.y,2.*r-rz,2.*c-cz));
    if(z< -798.){vec3 m=smoothstep(vec3(798.),vec3(815.),vec3(-z,-z-e,-z+e));h=mix(h,-1.,m.x);k4=mix(k4,vec4(-1.),m.xxyz);}
    return h+vec3(0.,k4.x-k4.y,k4.z-k4.w)*.5;}`;
  const LUM = [-.60, .27, -.75], NO = 8;   /* la lune : basse, devant, du côté de l'océan */
  const COM = `precision highp float;uniform float T,J,city;uniform vec3 C;
  const vec3 L=vec3(${LUM.map(v => (v / Math.hypot(...LUM)).toFixed(4)).join()});
  float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
  vec3 ciel(vec3 d){float y=max(d.y,0.),m=max(dot(normalize(vec3(d.x,d.y*1.6,d.z)),L),0.);
    vec3 n=mix(vec3(.030,.066,.175),vec3(.003,.005,.013),pow(y,.42))+vec3(.10,.19,.46)*pow(m,5.)*.55+vec3(.62,.76,1.)*pow(m,60.)*.34+vec3(.9,.95,1.)*pow(m,420.)*.45;
    vec3 j=mix(vec3(.93,.955,1.),vec3(.66,.78,.98),pow(y,.6))+vec3(.10)*pow(m,10.);float angle=atan(d.x,-d.z),star=ha(floor(vec2(angle,y)*480.));
    float night=1.-smoothstep(17.,65.,abs(C.z+660.));
    n+=vec3(.65,.8,1.)*smoothstep(.9983,1.,star)*smoothstep(.01,.2,y)*(.35+.65*night);
    if(night>.001){
      float arc=y-.16-.11*sin(4.*angle+.26*T)-.04*sin(9.*angle-.16*T);
      n+=night*vec3(.055,.22,.95)*(.69*exp(-abs(arc)*18.)+.5*exp(-abs(arc-.045)*76.)+.3*exp(-abs(arc+.03)*112.));
    }
    float bay=smoothstep(763.,809.,-C.z);
    if(bay>.001){
      float dawn=exp(-abs(y-.036)*9.);
      n+=bay*vec3(.036,.14,.44)*dawn*(.38+.85*city);
      vec2 orb=vec2(angle+.118,y-.262);
      float moon=length(orb);
      n+=bay*(vec3(.24,.47,1.)*(.37*exp(-moon*11.)+.3*exp(-moon*47.))+vec3(.81,.9,1.)*(1.-smoothstep(.021,.022,moon)));
    }
    return mix(n,j,J);}
  vec3 brume(vec3 d){float m=max(dot(normalize(d),L),0.),y=0.;
    vec3 n=vec3(.030,.066,.175)+vec3(.10,.19,.46)*pow(m,5.)*.55+vec3(.62,.76,1.)*pow(m,60.)*.34;
    float night=1.-smoothstep(17.,65.,abs(C.z+660.)),bay=smoothstep(763.,809.,-C.z);
    if(night+bay>.001){float angle=atan(d.x,-d.z);
      float arc=y-.16-.11*sin(4.*angle+.26*T)-.04*sin(9.*angle-.16*T);
      n+=night*vec3(.055,.22,.95)*(.69*exp(-abs(arc)*18.)+.5*exp(-abs(arc-.045)*76.)+.3*exp(-abs(arc+.03)*112.));
      float moon=length(vec2(angle+.118,-.262));
      n+=bay*(vec3(.036,.14,.44)*.723*(.38+.85*city)+vec3(.24,.47,1.)*(.37*exp(-moon*11.)+.3*exp(-moon*47.)));}
    return mix(n,vec3(.93,.955,1.)+vec3(.10)*pow(m,10.),J);}`;

  /* ---------- nuanceurs ---------- */
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; };
  const SV = `${COM}${REL}attribute vec2 g;uniform mat4 VP;uniform float Y,Ev;varying vec3 w;varying float om0;void main(){float az=Y+g.x*Ev;vec2 p=C.xz+vec2(sin(az),-cos(az))*g.y;float h=sol(p);w=vec3(p.x,max(h,0.),p.y);float o=1.,t=.9;for(int i=0;i<9;i++){vec3 q=vec3(p.x,h+.25,p.y)+L*t;o=min(o,1.+(q.y-sol(q.xz))*3.2/t);t*=1.55;}om0=smoothstep(.0,1.,o);gl_Position=VP*vec4(w,1.);}`;
  const SF = `${COM}${REL}${REL3}varying vec3 w;varying float om0;uniform sampler2D water,tx,noiseMap;uniform float start;uniform vec4 pointe;uniform vec3 screen;uniform vec4 N;uniform float NK,F,P,lq;uniform vec3 O;uniform vec4 ob[${NO}],oc[${NO}],lu[4];
  /* ce qui creuse le sable, vu de dessus : en rouge la profondeur, en bleu l'ombre des lettres debout */
  float plein;
  float txt(vec2 p){
    vec2 q=(p-N.xy)/N.zw+.5;plein=0.;
    /* la valeur s'éteint avant le bord du cadre : la carte graphique s'y trompe de niveau, et des pointillés apparaissaient */
    if(abs(q.x-.5)>.499||abs(q.y-.5)>.499)return 0.;
    vec2 bo=1.-smoothstep(vec2(.478),vec2(.498),abs(q-.5));vec2 m=texture2D(tx,q).rg;float v=max(m.r-.03,0.)*1.03*bo.x*bo.y;
    if(v<=0.)return 0.;
    plein=v;return v*NK;
  }
  float passage(vec2 p){return 1.-NK*(1.-smoothstep(.20,.37,abs(p.y-N.y)/N.w));}
  float pas(vec2 p){
    float i=floor(p.y/1.74),side=mod(i,2.)*2.-1.;
    float dx=p.x-chemin(p.y)-2.22-.3*sin(p.y*.23);
    if(abs(dx)>1.27)return 0.;
    vec2 v=vec2((dx-.32*side-.085*sin(i*4.))*side,mod(p.y,1.74)-.87+.09*cos(i*4.8));
    v.x+=v.y*(.12+.095*sin(i*3.));
    // Empreinte dans le sable, talon, voûte, avant-pied et orteils.
    float heel=length((v-vec2(.01,.30))*vec2(6.7,5.));
    float toe=length((v-vec2(-.014,-.185))*vec2(4.6,4.8));
    float arch=length((v-vec2(.08,.06))*vec2(10.,3.7));
    float shape=min(heel,min(arch,toe));
    float d1=length((v-vec2(-.13,-.442))*vec2(13.,11.));
    float j=clamp(floor((v.x+.09)/.081),0.,3.);
    float d2=length(v-vec2(-.045+.081*j,-.448+.017*j+.007*j*j))/(.054-.004*j);
    float depth=1.-smoothstep(.32,1.25,shape);
    depth+=.52*(1.-smoothstep(.32,1.31,min(d1,d2)));
    depth-=.135*exp(-abs(shape-1.15)*6.);
    return depth*(.84+.15*sin(i*7.7))*(start>=1.?1.:smoothstep(12.-(start-.58)*72.,14.-(start-.58)*72.,i));
  }
  float haut(vec2 p,float h,float n){if(n<=0.)return h;h-=.31*txt(p)*n;if(abs(piste-2.2)<2.3)h-=.084*pas(p)*n*P*passage(p);float r=length(p-O.xy),q=r-(T-O.z)*17.;if(T-O.z<6.)h+=.55*exp(-q*q*.12)*exp(-(T-O.z)*1.1)*step(O.z,T)*n;return h;}
  void main(){vec2 p=w.xz;vec3 E=C-w;float d=length(E);E/=d;float e=mix(.035,.6,clamp(d/160.,0.,1.));vec3 rel=sol3(p,e);float hc=rel.x;vec3 c,S=brume(vec3(-E.x,0.,-E.z));
    if(hc<.02){ /* l'océan */
      float n1=sin(p.x*.9+T*.9+sin(p.y*.35)*2.)*.5+sin(p.y*1.3-T*1.2+p.x*.4)*.5,n2=sin(p.x*3.1-T*1.7+p.y*1.9)*.5+sin(p.y*4.3+T*2.1)*.5,f=1./(1.+d*.012);
      vec3 N3=normalize(vec3(n1*.09+n2*.07*f,1.,n1*.06-n2*.06*f)),R=reflect(-E,N3);float sp=pow(max(dot(R,L),0.),90.),fr=.04+.96*pow(1.-max(dot(E,N3),0.),5.);
      c=mix(mix(vec3(.004,.010,.030),vec3(.10,.30,.78),J),ciel(R),fr*.85)+mix(vec3(.75,.86,1.),vec3(1.),J)*(sp*1.7+pow(max(dot(R,L),0.),14.)*smoothstep(.45,1.,sin(p.x*3.7+sin(p.y*2.3+T)*2.)*sin(p.y*4.9-T*1.3+sin(p.x*1.7)*2.))*.55*f);
      if(screen.z>.5){
        vec2 uv=gl_FragCoord.xy/screen.xy;
        vec2 waves=texture2D(noiseMap,p*vec2(.034,.16)+vec2(.007,-.021)*T).rb-.5;
        vec2 offset=vec2(n2*.003,n1*.009+n2*.003)+waves*vec2(.016,.042);
        offset*=.45+1.15*(1.-uv.y);
        vec4 echo=texture2D(water,uv+offset);
        c=mix(c,echo.rgb*vec3(.48,.66,.93),echo.a*mix(.39,.78,smoothstep(.06,.56,uv.y)));
        if(p.y< -800.){
          float streak=pow(max(0.,sin(1.7*p.y+waves.x*5.+T)),5.)*.22;
          c+=echo.b*streak*vec3(.17,.45,1.)*(1.-J);
        }
      }
      float ripple=.5+.5*sin(26.*p.y+1.6*sin(p.x*1.8)+T*1.8);
      c+=vec3(.045,.15,.31)*pow(ripple,6.)*(.24+.18*n1+.16*n2)*f;
      float ec=smoothstep(-.50,.02,hc),m=sin(hc*22.+T*1.1+sin(p.y*.22)*1.6);c+=mix(vec3(.42,.52,.72),vec3(.55),J)*ec*smoothstep(.35,1.,m)*(.7+.3*n2);
    }else{
      float near=1.-smoothstep(8.,46.,d),nn=1.-smoothstep(60.,130.,d);
      float a=haut(p,hc,nn),eau=plein;vec3 n=vec3(a-haut(p+vec2(e,0.),rel.y,nn),e,a-haut(p+vec2(0.,e),rel.z,nn))*2.;
      // Différentes échelles de sable, dans les coordonnées du monde.
      vec2 uv=p*mat2(.87,-.49,.49,.87);
      vec3 cloud=texture2D(noiseMap,uv/84.).rgb-.5;
      vec3 fleck=texture2D(noiseMap,uv/12.).rgb-.5;
      vec3 grain=texture2D(noiseMap,uv/5.1).rgb-.5;
      float g=grain.r+.5,g2=grain.b+.5;
      float ridge=uv.x*11.7+2.7*sin(uv.y*.57)+cloud.g*6.+fleck.g*.57+1.2*sin(uv.x*1.7+uv.y);
      float rp=(sin(ridge)+.34*sin(2.*ridge+.8))*(.38+.52*cloud.b+.20*sin(uv.y*2.6+cloud.g));
      n.xz+=vec2(.87,.49)*rp*e*.20*near;
      n.xz+=(grain.rb*.39+fleck.rb*.21+cloud.rb*.09)*e*(1.-smoothstep(10.,52.,d));n=normalize(n);
      float df=max(dot(n,L),0.),om=om0;
      if(ob[0].w>0.)for(int i=0;i<${NO};i++){vec4 o=ob[i],k=oc[i];if(o.w<=0.)break;vec2 v=o.xy-p,m=vec2(-k.y,k.x);float D=dot(L.xz,m),t=dot(v,m)/D;if(t<=0.)continue;vec2 h=p+L.xz*t;float x=abs(dot(h-o.xy,k.xy)),y=w.y+L.y*t-k.z,s=.05+t*.035;om*=1.-(1.-smoothstep(o.z-s,o.z+s,x))*(1.-smoothstep(o.w-s,o.w+s,y))*.93;}
      if(NK>.01){vec2 q=(p-N.xy)/N.zw+.5;if(abs(q.x-.5)<.499&&abs(q.y-.5)<.499)om*=1.-.88*NK*texture2D(tx,q).b;}
      float rim=pow(1.-max(dot(n,E),0.),3.);
      float lu2=pow(df,1.12)*om;vec3 nuit=vec3(.0075,.0125,.031)*(.55+1.1*n.y)+mix(vec3(.74,.90,1.35),vec3(1.30,1.36,1.46),lu2)*lu2*1.02+vec3(.05,.10,.26)*rim*.6;nuit=nuit/(1.+nuit*.32);
      vec3 clair=mix(vec3(.60,.665,.80),vec3(.985,.988,1.),clamp(pow(df,.62)*1.25,0.,1.)*mix(.35,1.,om));c=mix(nuit,clair,J);
      c*=1.+near*(grain.g*.21+fleck.b*.12+cloud.g*.14);
      float et=step(.9972,ha(floor(p*34.)))*(1.-smoothstep(4.,30.,d));c+=et*df*om*mix(vec3(.8,.9,1.2),vec3(.2),J)*(.5+.5*sin(T*2.+g*40.));
      if(lu[0].w>0.)for(int i=0;i<4;i++){vec4 l=lu[i];if(l.w<=0.)break;vec2 v=l.xy-p;float r2=dot(v,v);c+=vec3(.42,.55,1.)*l.w*(.55+.45*g2)/(1.+r2/(l.z*l.z)*3.2)*max(n.y,0.)*mix(1.,.10,J);}
      /* le sillon : une lumière bleue, liquide, qui déborde un peu sur le sable */
      if(lq>.01){vec2 q=(p-N.xy)/N.zw+.5;if(abs(q.x-.5)<.499&&abs(q.y-.5)<.499){vec2 m=texture2D(tx,q,4.5).rg;
        float o1=sin(p.x*3.1+T*1.5+2.*sin(p.y*2.3-T*.9))*.5+.5,o2=pow(.5+.5*sin(p.x*5.3-T*1.1+3.*sin(p.y*3.7+T*.7)),5.),s=smoothstep(.42,.66,eau),rive=smoothstep(.30,.50,eau)*(1.-smoothstep(.58,.80,eau));
        vec3 l=mix(vec3(.03,.16,.80)+vec3(.05,.22,.62)*o1+vec3(.40,.62,.95)*o2*.55,vec3(.05,.27,.92)+vec3(.12,.25,.08)*o1+vec3(.40,.38,.05)*o2,J);
        c=mix(c,l+mix(vec3(.55,.78,1.25),vec3(.30,.40,.10),J)*rive*.75,max(s,rive*.8)*lq);c+=mix(vec3(.05,.21,.85),vec3(-.16,-.10,.02),J)*m.r*(1.-s)*lq*(.75+.25*o1);}}
      if(pointe.z>0.){vec2 v=pointe.xy-p;float r2=dot(v,v),k=max(dot(n,normalize(vec3(v.x,.85,v.y))),0.);
        c+=pointe.z*(vec3(.16,.42,1.15)*k*k*1.5/(1.+r2*.42)*(1.-.62*J)+vec3(.75,.92,1.2)*exp(-r2*26.)*(1.-J));
}
      /* le fil bleu : il part du nom, une fois écrit */
      float route=smoothstep(-675.,-644.,p.y)*(1.-smoothstep(-600.,-583.,p.y));
      if(abs(piste)<10.){float thread=piste-(.28*sin(p.y*.32+T*.25)+.18*sin(p.y*.64-T*.12))*(1.-route);
      float x=abs(thread),wd=.04+d*.0013+route*.11,on=P*smoothstep(F-1.,F+1.5,p.y)*(start>=1.?1.:1.-smoothstep(-5.,0.,abs(p.y-.5)-(start-.70)*230.))*(1.-smoothstep(8.,26.,p.y))*passage(p),im=exp(-pow(abs(fract((p.y+T*13.)/46.)*46.-23.),2.)*.05);
      float road=route*(1.-smoothstep(2.1,2.42,x));
      c=mix(c,vec3(.012,.037,.104)+.22*J,road*.83);
      c+=route*vec3(.19,.48,1.)*exp(-abs(x-2.15)*11.);
      c+=on*(vec3(.10,.30,.95)*(exp(-x*x/(wd*wd))*(1.2+2.2*im)+.10*exp(-x*.8)*(.5+2.*im)))*mix(1.,.55,J);if(J>.5)c=mix(c,vec3(.12,.36,.93),on*exp(-x*x/(wd*wd*1.6)));}
    }
    float fg=1.-exp(-pow(d*.0062,1.35));c=mix(c,S,fg);c+=(ha(gl_FragCoord.xy+fract(T))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
  const CV = `attribute vec2 g;varying vec2 u;void main(){u=g;gl_Position=vec4(g,.9999,1.);}`;
  const CF = `${COM}varying vec2 u;uniform mat4 VI;uniform sampler2D vi;uniform vec4 V;void main(){vec4 a=VI*vec4(u,1.,1.);vec3 d=normalize(a.xyz/a.w-C);vec3 c=ciel(d);
    /* Rabat, au bout : une ligne de lumières sur l'horizon */
    if(V.w>0.&&d.z<0.){vec2 q=vec2((d.x/-d.z-V.x)/V.y+.5,1.-(d.y/length(d.xz)+.004)/V.z);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(vi,q);c=mix(c,mix(vec3(.004,.008,.02),vec3(.52,.62,.80),J),t.b*V.w);c+=mix(vec3(1.25,1.30,1.40),vec3(-.25,-.2,.0),J)*t.r*V.w*(.28+.72*city)*(.75+.25*sin(T*1.7+q.x*300.));}}
    c+=(ha(gl_FragCoord.xy+fract(T))-.5)*.014;gl_FragColor=vec4(c,1.);}`;
  const GV = `${COM}${REL}attribute vec4 g;uniform mat4 VP;uniform float X,B;uniform vec4 Q,Z;varying float al,te;void main(){vec3 w;float gros=1.+g.z;te=0.;
    if(B<.5){vec2 b=vec2(74.,74.),s=g.xy*b+vec2(-6.2,3.1)*(T*(.55+g.z*.8)+X);vec2 p=C.xz+mod(s-C.xz,b)-b*.5;p.y-=26.;float h=sol(p);float k=fract(g.w+T*.12);w=vec3(p.x,max(h,0.)+.05+g.z*g.z*2.6*sin(k*3.14159),p.y);al=step(.03,h)*sin(k*3.14159)*(.16+.5*g.z*g.z);}
    else if(B<1.5){float k=fract(g.w+T*(.25+.3*g.x)),a=g.y*6.2832;vec2 o=vec2(cos(a),sin(a))*Q.z*(.25+.95*g.x);w=vec3(Q.x+o.x,0.,Q.y+o.y);w.y=sol(w.xz)+Q.w*(1.-k*k)*g.z;w.xz+=vec2(-1.6,.8)*k*g.x;al=Z.x*(1.-k)*.9;}
    else if(B<3.5){ /* le message s'envole : g = place dans le texte, deux hasards */
      float a=max(0.,Z.x*1.4-.12-g.x)*Z.z*(.75+.5*g.z);vec2 p=Q.xy+(g.xy-.5)*Q.zw;float h=sol(p);
      p+=vec2(sin(a*2.6+g.w*6.28)*a*.55+a*1.1,-a*a*3.2-a*.6*g.w);w=vec3(p.x,h+.08+a*a*(1.1+1.5*g.z)+sin(a*3.+g.w*9.)*.22*a,p.y);
      al=step(.001,a)*(1.-smoothstep(1.1,2.5,a))*.95;te=smoothstep(.1,1.2,a);gros=.8+g.w*.9;}
    else if(B<5.5){w=Q.xyz;al=Z.x;te=2.;} /* une étoile */
    else{w=vec3(Q.x+(g.x-.5)*Q.z,Q.y-(g.y-.5)*Q.w,Z.w);al=Z.x*step(g.z,Z.z);te=1.;} /* les traits de la constellation */
    gl_Position=VP*vec4(w,1.);gl_PointSize=B>4.5?(B>5.5?Z.y:Z.y*Q.w):min(Z.y*gros*26./gl_Position.w,Z.y*4.);}`;
  const GF = `precision highp float;uniform float J;varying float al,te;void main(){float r=length(gl_PointCoord-.5),a=te>1.5?al*(exp(-r*30.)*1.5+.40*exp(-r*9.))*(1.-smoothstep(.34,.5,r)):al*(1.-smoothstep(.1,.5,r));a=min(a,1.);gl_FragColor=vec4(mix(mix(vec3(.72,.82,1.),vec3(.42,.50,.66),J),mix(vec3(.70,.87,1.),vec3(.05,.25,.84),J),min(te,1.))*a,a*J);}`;
  /* appareils et blocs : même maillage et même lumière que js/volume.js */
  const OV = `attribute vec3 p,q;attribute vec2 a;attribute float b;varying vec3 n,e;varying vec2 u;varying float m;varying float hy;uniform mat4 VP;uniform mat3 R,W;uniform vec3 T,C;uniform float S,flip;void main(){vec3 w=R*(p*S)+T;n=W*(R*q);e=W*(C-w);u=a;m=b;hy=w.y;w.y*=flip;gl_Position=VP*vec4(w,1.);}`;
  const OF = VOL.FS.replace('varying float m;', 'varying float m;varying float hy;uniform float G,Hs,Jr;').replace('gl_FragColor=vec4(c*K,K);', 'if(m>1.5&&m<2.5)c=texture2D(t,u).rgb*mix(.90,1.,Jr)*Hs+c*.10;c+=vec3(.12,.34,1.)*G*(m<.5?.95:m>2.5?.22:.10);gl_FragColor=vec4(c,1.);');
  /* les pixels de l'ouverture. a = place dans le nom, b = place dans la photo (négatif : le pixel n'y sert pas), r = hasard.
     K = avancée nom → visage, départ de la vague, sortie du sable ; P = pointeur, force, présence ; Z = départ du décor, mouvement, regard */
  const pxV = `precision highp float;attribute vec3 c,n,r;attribute vec2 a,b;uniform mat4 VP;uniform vec4 N,F,S,K,P,Z;uniform float T;varying vec4 uv,v;varying vec3 no;varying vec2 q;
    void main(){float pa=step(0.,a.x),pb=step(0.,b.x);vec2 ua=vec2(a.x<0.?-1.-a.x:a.x,a.y),ub=vec2(b.x<0.?-1.-b.x:b.x,b.y);
      vec3 A=vec3(N.x+(ua.x-.5)*N.w,N.y+(.5-ua.y)*N.w*.25,N.z),B=vec3(F.x+(ub.x-.5)*F.w,F.y+(.5-ub.y)*F.w,F.z);
      float d=clamp(length(mix(A,B,.5).xy-K.yz)/N.w*.72+r.x*.22,0.,1.),k=clamp(K.x*1.55-.55*d,0.,1.),e=k*k*(3.-2.*k),vo=4.*k*(1.-k),sg=r.y>.5?1.:-1.,phi=r.z*6.283+k*3.4;
      vec3 p=mix(A,B,e)+vec3(cos(phi)*(.3+r.x*1.4),sin(phi)*(.3+r.y*1.1)+.8,1.5+r.x*3.2)*vo;float yaw=e*6.2832*sg+vo*(r.x-.5)*1.6,pit=vo*(r.z-.5)*3.4,s=mix(S.x*pa,S.y*pb,e)+vo*min(S.x,S.y)*.22*max(pa,pb),vol=vo;
      float i=clamp(K.w*1.9-.9*(ua.x*.62+r.x*.38),0.,1.),ie=1.-pow(1.-i,3.),iv=4.*ie*(1.-ie);
      p=mix(vec3(A.x+(r.y-.5)*11.-2.,-.25,A.z+(r.z-.25)*13.),p,ie)+vec3(sin(r.z*6.3)*1.6,1.6+r.y*2.2,0.)*iv;yaw+=(1.-ie)*7.*sg;pit+=(1.-ie)*3.*(r.x-.5);s*=smoothstep(0.,.12,i)*(1.-.35*iv);vol=max(vol,1.-smoothstep(.93,1.,ie));
      float bas=smoothstep(.79,1.0,ub.y)*smoothstep(.86,1.,e)*Z.y,tb=fract(T*.085+r.y);if(r.x<bas*.92){p+=vec3((r.z-.5)*3.2*tb+sin(tb*7.+r.z*6.)*.18,-tb*tb*3.4-tb*.5,tb*(1.+2.*r.z));s*=(1.-tb)*.92;yaw+=tb*6.*sg;pit+=tb*3.;vol=max(vol,smoothstep(0.,.1,tb));}
      vec2 w=p.xy-P.xy;float t=exp(-dot(w,w)/2.6)*P.z*(1.-vol);p.z+=t*(1.0+.5*r.x);yaw+=w.x*t*.34;pit-=w.y*t*.34;p.z+=mix(.032,.013,e)*sin(T*.9+r.y*40.)*Z.y;
      p+=vec3((r.x-.25)*15.,(r.y-.25)*9.,(r.z-.1)*13.)*Z.x;yaw+=Z.x*(3.+r.y*6.)*sg;pit+=Z.x*r.x*4.;s*=(1.-Z.x*.75)*P.w;vol=max(vol,smoothstep(.0,.05,Z.x));
      vec3 l=c*s*1.008;float cy=cos(yaw),sy=sin(yaw),cp=cos(pit),sp=sin(pit);l=vec3(l.x,l.y*cp-l.z*sp,l.y*sp+l.z*cp);l=vec3(l.x*cy+l.z*sy,l.y,l.z*cy-l.x*sy);vec3 m=vec3(n.x,n.y*cp-n.z*sp,n.y*sp+n.z*cp);no=vec3(m.x*cy+m.z*sy,m.y,m.z*cy-m.x*sy);
      uv=vec4(ua+vec2(c.x,-c.y*4.)*S.z,ub+vec2(c.x,-c.y)*S.w);v=vec4(e,smoothstep(.0,.10,vol),step(.5,n.z),t);q=n.z*n.z>.5?c.xy:n.x*n.x>.5?c.zy:c.xz;gl_Position=VP*vec4(p+l,1.);}`;
  const pxF = `precision highp float;uniform sampler2D tn,tp;uniform vec4 Z;uniform float J,T;varying vec4 uv,v;varying vec3 no;varying vec2 q;
    vec3 peau(float x){float L=pow(x,1.12);return mix(mix(vec3(.010,.020,.058),vec3(1.,1.04,1.09),L)+vec3(-.030,.004,.030)*(1.-abs(L*2.-1.)),vec3(x)*vec3(.97,1.,1.06)+vec3(0.,.012,.05),J);}
    void main(){
      float sd=texture2D(tn,uv.xy).r-.5,mA=smoothstep(-.012,.022,sd);vec4 P=texture2D(tp,uv.zw);float en=step(.5,v.x),f=max(mix(mA,P.a,en),v.y);if(f<.02)discard;
      /* dans les lettres : le regard, à travers une fenêtre qui bouge un peu avec le visiteur */
      vec2 w=vec2(.482,.464)+(uv.xy-.5)*vec2(.757,.189)+Z.zw;vec4 R=texture2D(tp,w);float bA=(1.-smoothstep(.0,.045,sd))*step(-.02,sd);
      vec3 g=mix(mix(vec3(.96,.99,1.10),vec3(.26,.56,1.30),smoothstep(.22,.86,uv.y)),mix(vec3(.03,.10,.34),vec3(.10,.38,1.),smoothstep(.20,.86,uv.y)),J),a=mix(g,peau(R.r)*mix(1.12,1.,J),R.a)+mix(vec3(.24,.44,.85),vec3(.0,.10,.42),J)*bA*(.35+.65*R.a);
      float d=(3.-texture2D(tp,uv.zw+vec2(-.005,-.003)).a-texture2D(tp,uv.zw+vec2(-.011,-.006)).a-texture2D(tp,uv.zw+vec2(-.019,-.010)).a)/3.,h=1.-texture2D(tp,uv.zw+vec2(.006,-.005)).a,r=clamp(d+h*.34,0.,1.);
      vec3 c=mix(a,mix(peau(P.r),g,(1.-P.a)*v.y)+mix(vec3(.20,.48,1.15),vec3(.05,.16,.5),J)*r*P.a*mix(.62,.35,J)*(.35+.65*smoothstep(0.,.5,r)),smoothstep(.48,.92,v.x));
      float b=smoothstep(.36,.5,max(abs(q.x),abs(q.y))),lum=.62+.38*clamp(dot(no,normalize(vec3(-.45,.55,.7))),0.,1.);
      vec3 cote=mix(vec3(.02,.07,.30),vec3(.16,.40,.96),J)*lum+mix(vec3(.16,.44,1.25),vec3(.30,.55,1.),J)*(b*.8+.25*max(no.y,0.));
      c=mix(cote,c*mix(1.,.55+.6*lum,v.y)+mix(vec3(.12,.32,.95),vec3(.05,.16,.5),J)*b*(v.y*.75+v.w*.35)+vec3(.10,.18,.34)*v.w*(1.-J),v.z);gl_FragColor=vec4(c,1.)*f;}`;
  /* le code du monument. cur = ligne, place dans la ligne, chaleur, présence ; bat = le curseur qui clignote */
  const DV = `precision highp float;attribute vec3 g;uniform mat4 VP;uniform vec4 Q;uniform float mirror,Z;varying vec3 u;void main(){vec2 s=g.z<0.?vec2(1.42,1.6):vec2(1.);u=vec3((g.xy-.5)*s+.5,g.z);gl_Position=VP*vec4(Q.x+(u.x-.5)*Q.z,mirror*(Q.y+(.5-u.y)*Q.w),Z+(g.z<0.?-1.6:(g.z-1.)*.62),1.);}`;
  const DF = `precision highp float;uniform sampler2D tx;uniform vec4 cur;uniform float J,bat;varying vec3 u;
    float vu(vec2 p,float l,float d){return l<cur.x-.5?1.:l>cur.x+.5?0.:1.-smoothstep(cur.y-d,cur.y+d,p.x);}
    void main(){float l=floor(u.y*6.),in1=step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5);
      if(u.z<0.){vec2 d=abs(u.xy-.5)*2.;float a=(1.-smoothstep(.72,1.42,d.x))*(1.-smoothstep(.62,1.6,d.y))*cur.w*.74;vec3 b=texture2D(tx,clamp(u.xy,.01,.99),4.).rgb;float h=max(b.r,max(b.g,b.b))*in1*vu(u.xy,l,.06);
        gl_FragColor=vec4(mix(vec3(.007,.017,.052),vec3(.90,.94,1.),J)*a+vec3(.05,.22,.80)*h*.85*(1.-J)*cur.w,a);return;}
      vec3 t=texture2D(tx,u.xy).rgb;float f=smoothstep(.34,.62,max(t.r,max(t.g,t.b)))*vu(u.xy,l,.004),fy=fract(u.y*6.),chaud=l>cur.x-.5&&l<cur.x+.5?exp(-max(cur.y-u.x,0.)*13.)*cur.z:0.;
      float k=step(abs(l-cur.x),.5)*step(cur.y+.010,u.x)*step(u.x,cur.y+.046)*step(.10,fy)*step(fy,.88)*bat;
      vec3 n=t.g>t.r&&t.g>t.b?vec3(.27,.62,1.28):t.b>t.r?vec3(.40,.50,.74):vec3(.93,.97,1.10),j=t.g>t.r&&t.g>t.b?vec3(.05,.30,.88):t.b>t.r?vec3(.36,.43,.58):vec3(.03,.06,.16);
      vec3 c=u.z>.99?mix(n,j,J):mix(vec3(.012,.035,.13)+vec3(.04,.14,.46)*u.z,vec3(.50,.60,.80),J);c=mix(c,mix(vec3(1.05,1.15,1.3),vec3(.10,.38,1.),J),chaud*(u.z>.99?.9:.5));
      f=max(f,k);if(k>0.)c=mix(vec3(.62,.84,1.30),vec3(.06,.32,.95),J)*(u.z>.99?1.:.5);gl_FragColor=vec4(c,1.)*f*cur.w;}`;
  /* les traits de lumière du parcours */
  const IV = `precision highp float;attribute vec3 p;attribute vec4 k;uniform mat4 VP;varying vec4 v;varying float pres;void main(){v=k;gl_Position=VP*vec4(p,1.);pres=smoothstep(8.,14.5,gl_Position.w);}`;
  const IF = `precision highp float;uniform float J,T;uniform vec2 A;varying vec4 v;varying float pres;void main(){float n=floor(v.w+.5),a=A.x*pres*(1.-smoothstep(A.y-.012,A.y,v.z));
    if(n>2.5){gl_FragColor=vec4(mix(vec3(.03,.12,.46),vec3(.42,.60,1.),J)*a*.62,a*mix(.42,.62,J));return;}
    float d=length(v.xy),c=1.-smoothstep(.12,.22,d),h=exp(-d*d*6.)*(1.-smoothstep(.65,1.,d));
    if(n>.5&&n<1.5)a*=step(0.,sin(T*4.2));if(n>1.5)a*=.22+.78*pow(.5+.5*sin(T*2.8-v.z*46.),2.);
    float t=exp(-pow((v.z-A.y)*30.,2.))*step(A.y,.999),f=min(1.,c+(.36+t)*h);
    vec3 b=mix(mix(vec3(.10,.36,1.3),vec3(.90,.97,1.2),c*.88),mix(vec3(.10,.34,.95),vec3(.02,.18,.78),c),J);gl_FragColor=vec4(b*f*a,a*mix(c*.9,f*.95,J));}`;
  /* les lettres debout : des couches empilées, du bleu nuit au blanc. U = place dans l'image, P = pied et taille, B = largeur, bas, haut, épaisseur, R = rotation, bascule, chaleur */
  const EV = `precision highp float;attribute vec3 g;uniform mat4 VP;uniform vec4 U,P,B,R;varying vec3 u;varying vec2 w;void main(){u=vec3(mix(U.x,U.z,g.x),mix(U.w,U.y,g.y),g.z);w=vec2(g.x,g.y);
    vec3 p=vec3(mix(-B.x,B.x,g.x),mix(B.y,B.z,g.y),(g.z-.5)*B.w);float c=cos(R.z),s=sin(R.z);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p.xz=vec2(p.x*R.x+p.z*R.y,p.z*R.x-p.x*R.y);gl_Position=VP*vec4(p*P.w+P.xyz,1.);}`;
  const EF = `precision highp float;uniform sampler2D tx;uniform float J,A,T;uniform vec4 R;varying vec3 u;varying vec2 w;void main(){float a=smoothstep(.36,.62,texture2D(tx,u.xy).r)*A;if(a<.004)discard;
    float y=clamp(w.y*1.25-.25,0.,1.),f=step(.99,u.z),r=smoothstep(.0,.10,fract(w.x*.55+w.y*.38-T*.10))*(1.-smoothstep(.10,.24,fract(w.x*.55+w.y*.38-T*.10)));
    vec3 n=f>.5?mix(vec3(.16,.44,1.22),vec3(.97,.99,1.10),smoothstep(-.05,.62,y))+vec3(.30,.40,.42)*r:mix(vec3(.010,.030,.13),vec3(.06,.26,.98),u.z*u.z);
    vec3 j=f>.5?mix(vec3(.08,.36,.98),vec3(.02,.05,.17),smoothstep(-.05,.60,y))+vec3(.10,.22,.42)*r:mix(vec3(.30,.44,.82),vec3(.10,.34,.96),u.z);
    vec3 c=mix(n,j,J);c=mix(c,mix(vec3(1.05,1.14,1.3),vec3(.16,.46,1.1),J),clamp(R.w,0.,1.)*(f>.5?.85:.5));gl_FragColor=vec4(c,1.)*a;}`;
  /* les bugs : verre noir, bords et pattes de lumière. M = place et taille, D = direction, pas, visé */
  const BV = `precision highp float;attribute vec3 p,n,q;uniform mat4 VP;uniform vec4 M,D;varying vec3 w,o,l;varying float k;void main(){vec3 a=p;a.x+=sin(D.z+q.y)*.26*q.z;a.y+=max(0.,cos(D.z+q.y))*.20*q.z*q.z;l=p;k=q.x;
    o=vec3(n.x*D.x-n.z*D.y,n.y,n.x*D.y+n.z*D.x);w=vec3(a.x*D.x-a.z*D.y,a.y,a.x*D.y+a.z*D.x)*M.w+M.xyz;gl_Position=VP*vec4(w,1.);}`;
  const BF = `precision highp float;uniform float J,T;uniform vec3 C;uniform vec4 D;varying vec3 w,o,l;varying float k;void main(){vec3 v=normalize(C-w),n=normalize(o);
    if(k>.5){gl_FragColor=vec4(mix(mix(vec3(.30,.58,1.25),vec3(.86,.95,1.2),.35+.5*D.w),mix(vec3(.05,.22,.72),vec3(.02,.12,.5),.5),J)*(.72+.28*n.y),1.);return;}
    float f=pow(1.-max(dot(n,v),0.),2.4),s=pow(max(dot(reflect(-v,n),normalize(vec3(-.6,.62,-.5))),0.),42.),e=step(l.x,.62);
    float couture=e*(1.-smoothstep(.016,.034,abs(l.z))),raie=e*(1.-smoothstep(.012,.030,abs(abs(l.z)-.40*sqrt(max(0.,1.-pow((l.x+.28)/1.22,2.))))))*.55;
    vec2 g=vec2((l.x+.95)/.30,(abs(l.z)-.22)/.07);float r=floor(g.x),led=e*step(-.6,g.x)*step(g.x,4.)*(1.-smoothstep(.5,.9,length(vec2((fract(g.x)-.5)*4.2,g.y))))*(.3+.7*step(0.,sin(T*2.6-r*1.1+step(0.,l.z)*1.6)));
    vec3 c=mix(vec3(.006,.012,.034)+vec3(.02,.05,.15)*max(n.y,0.),vec3(.03,.05,.12)+vec3(.05,.08,.18)*max(n.y,0.),J);
    c+=vec3(.12,.40,1.15)*f*(.9+.8*D.w)+vec3(.75,.86,1.)*s*.9+(vec3(.18,.48,1.25)*(couture+raie)+vec3(.62,.84,1.25)*led)*(1.+D.w);gl_FragColor=vec4(c,1.);}`;
  const TV = `precision highp float;attribute vec3 p;attribute vec4 k;uniform mat4 VP;varying vec4 v;void main(){v=k;gl_Position=VP*vec4(p,1.);}`;
  const TF = `precision highp float;uniform float J;varying vec4 v;void main(){float a,h;if(v.w>.5){float r=dot(v.xy,v.xy);h=exp(-r*16.);a=(h*1.5+.38*exp(-r*4.))*(1.-smoothstep(.6,1.,r));}else{h=v.y*v.y*v.y;a=v.y*v.y*(1.-v.x*v.x);}
    a=min(a*v.z,1.);gl_FragColor=vec4(mix(mix(vec3(.13,.42,1.25),vec3(.92,.98,1.2),h),vec3(.05,.28,.92),J)*a,a*J);}`;
  /* les étages du Full-Stack : verre noir, lumière dans les bords. q = matière (0 face, 1 tranche, 2 écran, 3 serveur, 4 base), puis place */
  const HV = `precision highp float;attribute vec3 p,n,q;uniform mat4 VP;uniform vec4 M,D;varying vec3 w,o,k;void main(){k=q;o=vec3(n.x*D.x+n.z*D.y,n.y,n.z*D.x-n.x*D.y);w=vec3(p.x*D.x+p.z*D.y,p.y,p.z*D.x-p.x*D.y)+M.xyz;gl_Position=VP*vec4(w,1.);}`;
  const HF = `precision highp float;uniform float J,T;uniform vec3 C;uniform vec4 D;varying vec3 w,o,k;float h1(vec2 p){return fract(sin(dot(p,vec2(41.7,289.1)))*43758.5);}
    void main(){vec3 v=normalize(C-w),n=normalize(o);float G=D.z,f=pow(1.-max(dot(n,v),0.),3.),s=pow(max(dot(reflect(-v,n),normalize(vec3(-.6,.62,-.5))),0.),24.);vec3 c=mix(vec3(.008,.018,.055)+vec3(.02,.06,.19)*max(n.y,0.)+vec3(.01,.03,.10)*max(n.z,0.),vec3(.62,.71,.90)+vec3(.30,.24,.10)*max(n.y,0.)+vec3(.12,.12,.08)*max(n.z,0.),J),l=mix(vec3(.42,.70,1.30),vec3(.06,.30,.92),J);
      if(k.x<.5)c+=l*smoothstep(.945,.985,k.y)*(.75+G);
      else if(k.x<1.5)c=l*(.80+.5*G)*(.55+.45*max(n.y,0.)+.25*max(n.z,0.));
      else if(k.x<3.5){float y=k.z*3.,r=floor(y),a=fract(y);c+=l*(smoothstep(.93,.985,a)+smoothstep(.07,.015,a))*.45;vec2 g=vec2(k.y*2.6,a);float i=floor(g.x),b=(1.-smoothstep(.17,.25,length(vec2(fract(g.x)-.5,(a-.5)*1.05))))*step(.30,h1(vec2(i,r)));float vie=.25+.75*step(.35,fract(h1(vec2(r,i))*7.+T*(.25+.9*h1(vec2(i,r+4.))*(1.+5.*G))));c+=mix(vec3(.70,.88,1.25),vec3(.02,.24,.85)-c,J)*b*vie*(1.+1.4*G);}
      else{float a=k.z;c+=l*(smoothstep(.86,.95,a)+smoothstep(.14,.05,a))*(.8+.9*G);float u=k.y*.5,q=exp(-pow((fract(u*.31-T*.12)-.5)*9.,2.));c+=l*q*smoothstep(.16,.10,abs(a-.5))*(.35+1.6*G);}
      c+=mix(vec3(.10,.32,.95)*f*(.8+G)+vec3(.7,.84,1.)*s*.5,vec3(.10,.10,.10)*s,J);gl_FragColor=vec4(c,1.);}`;
  let Sb, Ci, Gr, Ob, Cd, Tr, Li, Sc, Lt, Et, Px;
  try { Sb = prog(SV, SF); Ci = prog(CV, CF); Gr = prog(GV, GF); Ob = prog(OV, OF); Cd = prog(DV, DF); Tr = prog(TV, TF); Li = prog(IV, IF); Sc = prog(BV, BF); Lt = prog(EV, EF); Et = prog(HV, HF); Px = prog(pxV, pxF); } catch (e) { console.warn('desert', e.message); return plat(); }
  const vbo = (d, k = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, d, gl.STATIC_DRAW); return b; };

  /* ---------- maillages ---------- */
  const nA = coarse ? 96 : 210, nR = coarse ? 210 : 330, gr = new Float32Array((nA + 1) * (nR + 1) * 2), ix = new Uint32Array(nA * nR * 6);
  { let o = 0, q = 0; for (let j = 0; j <= nR; j++) { const r = .3 * Math.pow(1500, j / nR); for (let i = 0; i <= nA; i++) { gr[o++] = i / nA * 2 - 1; gr[o++] = r; } } for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) { const a = j * (nA + 1) + i, b = a + nA + 1; ix.set([a, a + 1, b, b, a + 1, b + 1], q); q += 6; } }
  const bSol = vbo(gr), bIx = vbo(ix, gl.ELEMENT_ARRAY_BUFFER), bQ = vbo(new Float32Array([-1, -1, 3, -1, -1, 3])), nG = coarse ? 2200 : 6500, nD = coarse ? 420 : 900;
  let gs = 11; const al = () => { gs = gs * 16807 % 2147483647; return gs / 2147483647; }; const bG = vbo(new Float32Array(Array.from({ length: nG * 4 }, al)));
  const { maker, rr, bevel } = VOL.geo;
  const pierreM = (() => { const g = maker(), o = rr(2.7, 1, .11), e = .05, t = .42; g.wall(o, bevel(t, e), 3); g.face(o, e, t / 2, 1, 2, (x, y) => [x / 2.7 + .5, .5 - y]); g.face(o, e, -t / 2, -1, 3); return new Float32Array(g.V); })();
  const mail = { pierre: { b: vbo(pierreM), n: pierreM.length / 9 } };
  /* ---------- textures : captures réelles, noms des services, texte gravé, lumières de la ville ---------- */
  let refaire = () => {};   /* une texture change : l'image fixe (animations réduites) doit être redessinée */
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([6, 7, 10])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
  const pose = (t, c) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
  // Bruit périodique, filtré par mipmaps. Aucune image externe.
  const noiseMap=tex();
  {
    let seed=457;
    const buf=new Uint8Array(256*256*3);
    for(let i=0;i<buf.length;i++){seed=seed*16807%2147483647;buf[i]=seed%256;}
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,256,256,0,gl.RGB,gl.UNSIGNED_BYTE,buf);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  }
  /* ce que le sable porte, vu de dessus : l'empreinte et l'ombre des lettres (pousse) */
  const tT = tex(), [ct, xt] = toile(1024, 512), arabe = t => /[\u0600-\u06ff]/.test(t);
  const tV = tex(); { const [c, x] = toile(2048, 256); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 256); const bat = (a, w, h) => { x.fillStyle = '#00f'; x.fillRect(a, 256 - h, w, h); }; let a = 60; while (a < 1980) { const m = Math.exp(-Math.pow((a - 1100) / 420, 2)), w = 14 + al() * 44, h = (12 + al() * 34 + 16 * m) * Math.pow(m, .8); bat(a, w, h); a += w * (.7 + al() * .5); }
    x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 1100; i++) { const q = 70 + al() * 1900, m = Math.exp(-Math.pow((q - 1100) / 420, 2)); if (al() > m) continue; const y = 254 - al() * 46 * m, r = 1.2 + al() * 1.7; x.fillStyle = `rgba(255,0,0,${.35 + al() * .65})`; x.beginPath(); x.arc(q, y, r, 0, TAU); x.fill(); } pose(tV, c); }

  /* ---------- les étapes : objets, puis caméra ---------- */
  const Z4 = -414;
  /* caméra : [x, y, z] et cible [x, y, z] ; s : place de l'objet à l'écran, à droite (+) ou à gauche (−) */
  const K = {
    nom: { p: [2, 16.5, 25], c: [0, .2, 1.2], s: 0, g: 1 }, cote: { p: [-30, 15, -50], c: [-78, -4, -112], s: 0 },
    bugs: { p: [chemin(-250) + 1.5, 8.6, -230.5], c: [chemin(-250) + 1.2, .9, -250], s: .30 },
    pile: { p: [chemin(Z4) - 2.5, 9.8, Z4 + 28], c: [chemin(Z4), 6.3, Z4], s: .30 },
    savoir: { p: [chemin(-558)-6, 6.8, -510], c: [chemin(-558)+1.5,10,-555], s: .46 }, route: { p: [0,0,0], c: [0,0,0], s: .39 },
    term: { p: [chemin(-660) + 3, 5, -660], c: [chemin(-720)-6,11,-730], s: 0 }, trace: { p: [chemin(-742) + .5, 14.5, -722], c: [chemin(-742), 0, -741.5], s: 0, g: 1 }, rabat: { p: [-36, 6.6, -811], c: [-22, 9.5, -879], s: .39, v: 1 }
  };
  const etapes = secs.map(e => ({ e, k: e.dataset.k, ...K[e.dataset.k] })).filter(e => e.p); if (!etapes.length) return plat();

  /* ---------- mesure et caméra ---------- */
  let intro=0, debut=null, light=0, arrival=null;
  let W = 0, H = 0, dpr = 1, ech = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.5), haut = false, mx = 0, my = 0, ax = 0, ay = 0, souffle = 0, onde = [0, 0, -99], pos = -1, J = jour() ? 1 : 0, nk = 0, fil = 20, t0 = performance.now(), T = 0;
  let aMesurer = false;   /* changer la taille efface la toile : toujours juste avant de dessiner, jamais après */
  const mesure = () => { aMesurer = false; route.regle(); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; haut = W / H < .82 || W <= 860 || W <= 1000 && H <= 480; dpr = Math.min(ech, Math.sqrt(3.2e6 / (W * H))); const lw = Math.round(W * dpr), lh = Math.round(H * dpr); if (cv.width !== lw || cv.height !== lh) { cv.width = lw; cv.height = lh; } etapes.forEach(e => { const r = e.e.getBoundingClientRect(); e.y0 = r.top + scrollY; e.h = r.height; e.c0 ??= e.e.querySelector('.dz-c'); e.libre = !e.tenu && getComputedStyle(e.c0).position !== 'sticky'; e.y = e.y0 + (r.height - H) / 2; }); etapes[0].y = 0; ouvre.t = etapes[0].e.querySelector('.dz-t').offsetTop || H * .7; { const t = etapes[iPile]?.e.querySelector('.dz-t'); ouvre.p = t?.offsetTop || H * .5; ouvre.d = t ? t.offsetLeft + t.offsetWidth : W * .42; } const fin = root.scrollHeight - H; etapes.forEach(e => { e.y = Math.min(e.y, fin); }); };
  // Le geste reste natif. La caméra suit le défilement sans jamais repartir en arrière :
  // un cran de molette après l'autre, elle avance. Après une vraie pause entre deux
  // scènes, elle termine doucement dans le sens du geste.
  let lastScroll=-Infinity,sens=1,yVu=scrollY,visee=-1,yPose=null;
  /* le menu ouvert : la caméra part voir la scène du mot survolé, puis revient */
  let apercu=null,voyage=-1e9;
  const cible = now => {
    if(apercu!==null)return visee=apercu;
    if(drawing)return visee=0;
    if(clavier.on)return visee=iSable;
    let i=0;
    while(i+1<etapes.length&&etapes[i+1].y0<=scrollY)i++;
    if(i===etapes.length-1)return visee=i;
    const t=clamp(1+(scrollY-etapes[i+1].y0)/H);
    if(calme())return visee=i+Math.round(t);
    if(scrollY!==yVu){sens=scrollY>yVu?1:-1;yVu=scrollY;}
    const suivi=i+ss(.12,.88,t);
    if(visee<0||Math.abs(suivi-visee)>1.2){yPose=null;return visee=suivi;}
    if(yPose!==null&&Math.abs(scrollY-yPose)<H*.05)return visee;
    if(now-lastScroll>420){yPose=scrollY;return visee=sens>0?i+(t>.25?1:0):i+(t<.75?0:1);}
    yPose=null;
    return visee=sens>0?Math.max(visee,suivi):Math.min(visee,suivi);
  };
  /* Clavier du téléphone ouvert : iOS remonte la page, et le texte gravé sortait de l'écran. Le formulaire se réduit
     à ses champs, et la caméra recule pour garder les lettres entre le haut de l'écran et lui. */
  const clavier={on:false,k:0,sy:0,z:1,y:null,geste:false,quitte:-1e4},vv=window.visualViewport,sable=$('[data-k=trace]'),iSable=etapes.findIndex(e=>e.k==='trace');
  const forme=sable?.querySelector('.vc-g');
  const cadre=()=>{
    const avant=clavier.on;
    if(avant&&performance.now()-clavier.quitte<240)return;   /* le doigt vient de quitter un champ : ne rien déplacer avant que son clic soit pris en compte */
    clavier.on=coarse&&!!document.activeElement?.closest?.('#cForm')&&vv.height*vv.scale<innerHeight*.78;sable.classList.toggle('clavier',clavier.on);
    if(!clavier.on){
      forme.style.translate='';
      /* iOS a pu faire défiler la page derrière le clavier : on revient où le visiteur écrivait, sauf s'il est parti de lui-même */
      if(avant&&!clavier.geste&&clavier.y!==null&&Math.abs(scrollY-clavier.y)>2)scrollTo({top:clavier.y,behavior:'instant'});
      clavier.geste=false;
    }else{
      /* le bas du formulaire se pose juste au-dessus du clavier. Safari et Chrome ne mesurent pas depuis la même origine
         quand le clavier est ouvert : la toile, fixée en haut de la page, sert de repère commun. */
      const r=forme.getBoundingClientRect(),dy=parseFloat(forme.style.translate.split(' ')[1])||0,pied=vv.offsetTop+vv.height-10,vers=Math.round(cv.getBoundingClientRect().top+pied-(r.bottom-dy));
      if(Math.abs(vers-dy)>1)forme.style.translate='0 '+vers+'px';
      const haut0=vv.offsetTop+Math.min(52,vv.height*.13),bas=pied-r.height-8,place=Math.max(60,bas-haut0);
      clavier.sy=1-(haut0+bas)/H;clavier.z=clamp(place/205,.45,1);
    }
    vit();
  };
  if(sable&&vv){vv.addEventListener('resize',cadre);vv.addEventListener('scroll',cadre);
    sable.addEventListener('focusin',()=>{if(!clavier.on)clavier.y=scrollY;cadre();});sable.addEventListener('focusout',()=>{clavier.quitte=performance.now();setTimeout(cadre,260);});
    /* toucher le bouton ne doit pas fermer le clavier avant le clic ; une fois l'envoi parti, on le ferme pour voir le sable */
    const envoi=sable.querySelector('#cBtn');envoi.addEventListener('mousedown',e=>{if(clavier.on)e.preventDefault();});
    envoi.addEventListener('click',()=>{if(clavier.on&&sable.querySelector('#cMsg').value.trim())document.activeElement.blur();});
    if(window.ResizeObserver)new ResizeObserver(()=>clavier.on&&cadre()).observe(forme);
    /* faire glisser la page pendant l'écriture ferme le clavier : le défilement n'est jamais retenu */
    let y0=0;addEventListener('touchstart',e=>{y0=e.touches[0].clientY;},{passive:true});
    addEventListener('touchmove',e=>{if(clavier.on&&!e.target.closest?.('input,textarea')&&Math.abs(e.touches[0].clientY-y0)>28){clavier.geste=true;document.activeElement.blur();}},{passive:true});
  }

  // Les légendes : pendant un passage, le navigateur les tient lui-même à l'écran (position:fixed).
  // Un script qui les retient arrive toujours une image trop tard sur iPhone, et le texte tremble.
  /* où en est le visiteur dans le parcours : un palier à chaque arrêt, le temps de lire */
  const avanceRoute = (dt, st) => {
    const e = etapes[iRoute]; if (!route.pas) { marche.i = marche.but = 3; return; }
    const q = clamp((scrollY - e.y0) / Math.max(1, e.h - H)) * route.n - .5, x = clamp(q, 0, route.n - 1), k = Math.floor(x); marche.but = k + ss(.20, .80, x - k); route.dire(Math.round(marche.but));
    marche.i = st ? Math.round(marche.but) : Math.abs(marche.but - marche.i) > 2 && Math.abs(pos - iRoute) > .6 ? marche.but : mix(marche.i, marche.but, 1 - Math.exp(-dt * 7)); route.avance(marche.i);
  };
  let foyer=null;
  addEventListener('focusin',e=>{const s=e.target.closest?.('.dz');foyer=s&&e.target.matches(':focus-visible')&&!(coarse&&s===sable&&e.target.closest('#cForm'))?s:null;vit();});
  addEventListener('focusout',()=>{foyer=null;vit();});
  function captions(){
    const still=calme();
    etapes.forEach((e,i)=>{
      const fade=still||e.e===foyer?1:1-ss(.055,.46,Math.abs(i-pos));
      const tenu=clavier.on?i===iSable:!still&&!e.libre&&fade>0&&e.e!==foyer&&!(i===etapes.length-1&&scrollY>=e.y0);
      if(tenu!==e.tenu){e.tenu=tenu;e.e.classList.toggle('tenu',tenu);}
      const value=fade.toFixed(3);
      if(value!==e.opacity){
        e.opacity=value;e.c0.style.opacity=value==='1.000'?'':value;
        e.e.classList.toggle('faded',value==='0.000');
      }
    });
  }
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const inv = m => { const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m, b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32, d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    return new Float32Array([(a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d, (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d, (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d, (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d]); };
  const R3 = (x, y, z) => { const cy = Math.cos(y), sy = S(y), cx = Math.cos(x), sx = S(x), cz = Math.cos(z), sz = S(z), a = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]], r = [a[0].map((v, i) => cz * v - sz * a[1][i]), a[0].map((v, i) => sz * v + cz * a[1][i]), a[2]]; return new Float32Array([r[0][0], r[1][0], r[2][0], r[0][1], r[1][1], r[2][1], r[0][2], r[1][2], r[2][2]]); };
  /* une dalle couchée vers le visiteur, tournée autour de la verticale */
  const couche = y => { const c = Math.cos(y), s = S(y), a = Math.cos(-.82), b = S(-.82); return new Float32Array([c, 0, -s, s * b, a, c * b, s * a, -b, c * a]); };
  const cam = {};
  /* le parcours : la caméra avance d'un arrêt à l'autre, au rythme du défilement. Un arrêt tous les 10,5 m, une fois à gauche, une fois à droite du chemin. */
  const iRoute = etapes.findIndex(e => e.k === 'route'), marche = { i: 0, but: 0 }, borneZ = i => -622 - i * 10.5, coteR = i => -Math.cos(i * Math.PI), borneX = i => chemin(borneZ(i)) + coteR(i) * 2.9, borneY = i => Math.max(0, sol(borneX(i), borneZ(i)));
  const suitRoute = () => { const e = etapes[iRoute], m = marche.i, k = Math.floor(m), y = mix(borneY(k), borneY(k + 1), lisse(m - k)), z = borneZ(m); e.p[0] = chemin(z + 9) - coteR(m) * .9; e.p[1] = y + 5.6; e.p[2] = z + 17.5; e.c[0] = chemin(z) + coteR(m) * 2.7; e.c[1] = y + 3.3; e.c[2] = z; };
  let repere=[0,5,30],ouvre={y:5.5,t:0,p:400,d:600};   /* ouvre : hauteur visée, pour que le visage et le nom tiennent juste au-dessus du texte, sur tous les écrans */
    /* là où la caméra se pose devant le nom */
  const vise = () => {
    suitRoute(); const couche = haut && W > H * 1.25;   /* téléphone couché : les objets passent à droite du texte, comme sur un grand écran */
    {   /* le Mac, l'iPhone et ce qu'il y a dessous remplissent la place libre : à droite du texte, ou au-dessus sur un téléphone debout */
      const e = etapes[iPile], X = chemin(Z4), debout = haut && !couche, [x0, x1, y0, y1] = debout ? [6, W - 6, 60, Math.max(230, ouvre.p - 8)] : [ouvre.d + W * .012, W * .985, couche ? 50 : clamp(H * .085, 62, 110), H * (couche ? .985 : .95)];
      const u = Math.max(18.9 / (x1 - x0), 15.7 / (y1 - y0)), d = u * H / 2 / Math.tan((haut ? 27 : 21) * Math.PI / 180), y = 7.5 + u * ((y0 + y1) / 2 - H / 2 * (debout ? .70 : 1)), f = debout ? 1.34 : couche ? .92 : W / H < 1.25 ? 1.14 : 1;
      e.s = debout ? .3 : (x0 + x1) / W - 1; e.c = [X + .1, y, Z4]; e.p = [X + .1 - d * .088 / f, y + d * .125 / f, Z4 + d * .988 / f];
    }
    const i = Math.min(Math.floor(pos), etapes.length - 1), a = etapes[i], b = etapes[Math.min(i + 1, etapes.length - 1)], k = pos - i, rec = haut ? 1.34 : W / H < 1.25 ? 1.14 : 1, q = e => { const p = e.p, c = e.c; return p.map((v, n) => c[n] + (v - c[n]) * (e.g || e.v || e.k === 'cote' ? (haut && e.g ? 1.55 : haut && e.v && W < H ? 1.16 : 1) : couche && e.s && !e.v ? .92 : rec)); };
    const pa = q(a), pb = q(b), P = pa.map((v, n) => mix(v, pb[n], k)), c = a.c.map((v, n) => mix(v, b.c[n], k)), st = calme() ? 0 : 1; // Survoler les décors entre deux étapes au lieu de les traverser.
    const arc=S(Math.PI*k)**2;
    P[1]+=arc*(a.k==='savoir'?22:a.k==='route'?6:10);
    if(a.k==='savoir')c[1]+=arc*7;
    P[0]+=arc*3;
    const pres=(1-lisse(clamp(pos*1.25)))*nom.vu;   /* face au nom, près du sol ; pour dessiner, la caméra s'élève */
    const plat=haut&&W>H*1.25,v=repere=[haut?-1.2:-1.7,haut?6.4:4.6,haut?31:clamp(27*Math.sqrt(1.6*H/W),24,33)];if(pres>0){const w=[0,ouvre.y,.5];for(let n=0;n<3;n++){P[n]=mix(P[n],v[n],pres);c[n]=mix(c[n],w[n],pres);}}
    P[0] += ax * .9 * st; P[1] += -ay * .55 * st + S(T * .35) * .10 * st; P[1] = Math.max(P[1], sol(P[0], P[2]) + 1.7, 1.5);
    const f = [c[0] - P[0], c[1] - P[1], c[2] - P[2]], l = Math.hypot(...f), F = f.map(v => v / l), r = [-F[2], 0, F[0]], rl = Math.hypot(...r), Rr = r.map(v => v / rl), U = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
    const V = new Float32Array([Rr[0], U[0], -F[0], 0, Rr[1], U[1], -F[1], 0, Rr[2], U[2], -F[2], 0, -(Rr[0] * P[0] + Rr[1] * P[1] + Rr[2] * P[2]), -(U[0] * P[0] + U[1] * P[1] + U[2] * P[2]), F[0] * P[0] + F[1] * P[1] + F[2] * P[2], 1]);
    const fov = (haut ? 54 : 42) * Math.PI / 180, fo = mix(1, clavier.z, clavier.k) / Math.tan(fov / 2), n = .85, z = 900, rt = 1, sx = haut && !couche ? 0 : mix(couche && a.v ? 0 : a.s || 0, couche && b.v ? 0 : b.s || 0, k) * rt, h = e => haut ? (e.g ? (H < 560 && e.k === 'trace' ? .52 : .22) : e.v ? .41 : e.s && !couche ? .30 : 0) : 0, sy = mix(mix(h(a), h(b), k), clavier.sy, clavier.k);
    const PR = new Float32Array([fo * H / W, 0, 0, 0, 0, fo, 0, 0, -sx, -sy, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
    cam.P = P; cam.VP = mul(PR, V); cam.VI = inv(cam.VP); cam.W = new Float32Array([V[0], V[1], V[2], V[4], V[5], V[6], V[8], V[9], V[10]]); cam.Y = Math.atan2(F[0], -F[2]); cam.F = F; cam.bas = F[1];
    /* éventail de sable : juste l'angle vu par les quatre coins de l'écran */
    cam.Ev = Math.min(1.5, .03 + Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => { const m = cam.VI, d = i => (m[i] * x + m[4 + i] * y + m[8 + i] + m[12 + i]) / (m[3] * x + m[7] * y + m[11] + m[15]) - P[i]; return Math.abs(Math.atan2(S(Math.atan2(d(0), -d(2)) - cam.Y), Math.cos(Math.atan2(d(0), -d(2)) - cam.Y))); })));
  };
  const leve = (et, d = 0) => { const i = etapes.findIndex(e => e.k === et); return i < 0 ? 0 : calme() ? (pos > i - .6 ? 1 : 0) : lisse(clamp((pos - (i - .72) - d) / .5)); };

  /* ---------- image ---------- */
  const com = p => { gl.useProgram(p.p); if (p.u.T && p !== Ob) gl.uniform1f(p.u.T, T); if (p.u.J) gl.uniform1f(p.u.J, J); if(p.u.city)gl.uniform1f(p.u.city,light); if (p.u.C) gl.uniform3fv(p.u.C, cam.P); if (p.u.VP) gl.uniformMatrix4fv(p.u.VP, false, cam.VP); };
  const attr = (p, b, L, st) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); L.forEach(([k, n, o]) => { if (p.a[k] === undefined) return; gl.enableVertexAttribArray(p.a[k]); gl.vertexAttribPointer(p.a[k], n, gl.FLOAT, false, st * 4, o * 4); }); }, fin = p => Object.values(p.a).forEach(i => gl.disableVertexAttribArray(i));
  const unite = (n, t, u) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
  /* Repères de la traversée. Un tampon par lieu, coordonnées du terrain,
     deuxième vue sous la ligne d'eau pour les reflets. */
  /* la fin du voyage : place du monument, et ce que la lumière a déjà écrit */
  const MO={x:-21,z:-875,h:24.2,e:17.6,w:27.5,t:14.2,y:14},moi={at:0,g:0,d:0,l:0,u:0,feu:0,la:0,inv:0,invite:false,pas:[],nb:0,ecrit:false,langue:'',bout:null};
  const landscape = (() => {
    const VS = `attribute vec3 p; attribute float material; uniform mat4 VP;
      uniform float mirror,T; varying vec3 world; varying float kind;
      void main(){world=p;kind=material;
        if(material>=4.&&material<5.){
          world.x+=.095*sin(p.x*.68+T*1.25+p.z*.15)+.062*sin(T*.63+p.y*.8);
          world.y+=.043*sin(T*1.8+p.x*1.7);
        }
        gl_Position=VP*vec4(world.x,mirror*world.y,world.z,1.);}`;
    const FS = COM + `
      varying vec3 world; varying float kind;uniform vec4 eclat,mo;
      void main(){
        vec3 p=world;
        float h=p.y,k=floor(kind+.01), tint=fract(kind);
        vec2 uv=vec2(p.x+.74*p.z,h);
        float d=distance(C,p);
        vec3 c;
        if(k<1.5){ // pierre : lits irréguliers et petits éclats de quartz
          vec2 b=uv*vec2(1.35,3.3);
          b.x+=ha(vec2(floor(b.y),2.))*3.;
          b+=.043*sin(b.yx*3.);
          float r=ha(floor(b)),grain=ha(floor(uv*49.));
          vec2 f=fract(b); float edge=min(min(f.x,f.y),min(1.-f.x,1.-f.y));
          float mortar=mix(.6,1.,smoothstep(.01,.08,edge));
          float lum=(.45+.52*r+.18*grain)*mortar*(.32+tint);
          lum=mix(lum,.72*(.32+tint),smoothstep(50.,145.,d));
          c=mix(vec3(.38,.49,.74)*lum,vec3(.38,.48,.63)*lum+.23,J);
        }else if(k<2.5){ // retraits et ombres
          c=mix(vec3(.009,.018,.055),vec3(.15,.22,.38),J)*(.55+tint);
        }else if(k<3.5){ // contours lumineux
          c=mix(mix(vec3(.13,.44,1.),vec3(.94,.98,1.),tint),vec3(.08,.34,.85),J);
        }else if(k<4.5){ // palmes
          c=mix(vec3(.062,.165,.32),vec3(.12,.22,.4),J)*(.19+tint*1.33)+vec3(.12,.23,.35)*pow(tint,3.);
        }else if(k<5.5){ // façades vitrées
          vec2 window=uv*vec2(2.15,2.6);
          float glow=step(.73,ha(floor(window)))*(.45+.55*ha(floor(window)+1.))*step(.46,fract(window.y))*step(.27,fract(window.x));
          c=mix(vec3(.022,.053,.13),vec3(.24,.38,.6),J)*(.35+tint)+vec3(.43,.64,1.)*glow*(1.-J*.8);
        }else if(k>8.5){ // tiroirs de serveurs : verre noir, voyants
          float n=(h-1.2)/2.5,v=fract(n);vec2 g=vec2(uv.x*2.3,v*6.),q=floor(g),f=fract(g);q.y+=floor(n)*11.;
          float r=ha(q),loin=1.-smoothstep(60.,120.,d),on=step(.76,r)*step(.36,f.y)*step(f.y,.70)*step(.16,f.x)*step(f.x,.84)*step(.15,v)*step(v,.86)*(.35+.65*step(-.2,sin(T*(.7+2.6*ha(q.yx))+r*40.)));
          float fente=.80+.20*step(.18,fract(g.y));
          c=mix((vec3(.012,.022,.060)+vec3(.075,.13,.32)*tint)*fente,(vec3(.36,.45,.64)+vec3(.30,.32,.34)*tint)*fente,J);
          c+=mix(vec3(.36,.68,1.35),vec3(-.30,-.16,.16),J)*mix(.10,on,loin);
        }else{ // les accolades de verre noir, et le trait de lumière qui les parcourt
          float cote=p.x<mo.w?mo.x:mo.y,monte=clamp((h-1.4)/24.2,0.,1.);
          if(k<7.5){ // verre noir poli : il reflète le ciel, et garde la lumière dans ses bords
            float bande=smoothstep(.0,.5,fract(uv.x*.045+h*.030+.12))*(1.-smoothstep(.5,.56,fract(uv.x*.045+h*.030+.12)));
            c=mix(vec3(.008,.014,.040)+vec3(.09,.15,.34)*pow(tint,1.6)+vec3(.05,.09,.20)*bande*step(.40,tint)*step(tint,.47),vec3(.10,.14,.24)+vec3(.62,.70,.84)*pow(tint,1.3)+vec3(.12)*bande,J);
            c+=(vec3(.05,.19,.66)*smoothstep(monte-.02,monte+.10,cote)*step(.001,cote)*(.10+1.10*tint*tint)+vec3(.05,.13,.40)*mo.z*exp(-h*.15)*(.15+tint))*(1.-.75*J);
          }else{
            float vu=step(tint/.97,cote),tete=exp(-abs(cote-tint/.97)*34.)*step(cote,.999);
            c=mix(mix(vec3(.02,.05,.15),vec3(.40,.50,.68),J),mix(vec3(.20,.55,1.25),vec3(.06,.32,.90),J),vu);
            c+=vec3(.7,.85,1.)*tete*vu*(1.-J);
          }
        }
        float mist=smoothstep(36.,175.,d)*.86;
        if(eclat.w>.004&&p.z< -540.&&p.z> -600.){ // le domaine choisi éclaire son étage
          vec3 v=p-eclat.xyz;float b=exp(-v.y*v.y*.62)*exp(-dot(v.xz,v.xz)*.032);
          c+=eclat.w*b*(vec3(.09,.32,1.02)*(.42+.9*tint)*(1.-.5*J)+(k>1.5&&k<2.5?vec3(.55,.8,1.15):vec3(0.)));
        }
        if(p.z< -840.){
          float ignition=smoothstep(0.,.28,city-.56*clamp((p.x+77.)/87.,0.,1.));
          float lit=ignition*(1.-.8*J);
          if(k<1.5){
            float uplight=exp(-.34*mod(h+2.48,5.91))*(.5+.5*cos((uv.x+.38)*4.83));
            c=mix(c,vec3(.36,.47,.75)*(.48+tint),.26)*(.59+.47*J+lit*(.5+uplight*.63));
            c+=vec3(.068,.16,.32)*lit*exp(-.82*abs(h-2.6));
            if(h<2.54 && p.z< -879.) c*=.46+.12*cos(uv.x*1.22);
          }else if(k>2.5&&k<3.5)c*=.21+lit*1.65+.66*J;
          else if(k>4.5&&k<5.5)c*=.38+lit*1.02+.46*J;
          mist*=k>6.5?.34:.57;
        }
        c=mix(c,ciel(normalize(vec3(p.x-C.x,.4,p.z-C.z))),mist);
        gl_FragColor=vec4(c,1.);
      }`;
    const pr=prog(VS,FS), sets=[];
    let data=[],seed=136;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const face=(a,b,c,d,m)=>data.push(...a,m,...b,m,...c,m,...a,m,...c,m,...d,m);
    function solid(x,y,z,w,h,d,m=1,ratio=1,yaw=0) {
      const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
        const dx=(a*w*Math.cos(yaw)-b*d*S(yaw))/2,dz=(a*w*S(yaw)+b*d*Math.cos(yaw))/2;
        return [[x+dx,y,z+dz],[x+dx*ratio,y+h,z+dz*ratio]];
      });
      pts.forEach(([a,b],i)=>{
        const [c,e]=pts[(i+1)%4];
        face(a,b,e,c,m+[.16,.06,.43,.64][i]);
      });
      face(...pts.map(t=>t[1]),m+.63);
    }
    function beam(a,b,r,m=3.24) {
      const ring=p=>[[-r,-r,0],[r,-r,r],[r,r,0],[-r,r,-r]].map(v=>p.map((t,i)=>t+v[i]));
      const u=ring(a),v=ring(b);
      for(let i=0;i<4;i++)face(u[i],v[i],v[(i+1)%4],u[(i+1)%4],m);
    }
    function save(z,r,water=false) {
      sets.push({z,r,water,buffer:vbo(new Float32Array(data)),count:data.length/4});data=[];
    }
    // Les compétences : une tour de serveurs, un tiroir par domaine (sept), et ses baies plus basses autour. Pas de 2,5 m.
    const salle=chemin(-558),tx=salle+1.5,tz=-555;
    for(let i=0;i<7;i++){solid(tx,1.2+i*2.5,tz,6.6,2.34,6.4,9,1,.28);solid(tx,1.05+i*2.5,tz,6.72,.07,6.52,3,1,.28);}
    solid(tx,-1,tz,6.3,2.2,6.1,7,1,.28);solid(tx,18.6,tz,6.72,.09,6.52,3,1,.28);solid(tx,18.69,tz,5.6,.5,5.4,7,.9,.28);
    solid(tx+1.6,19.1,tz-1,.1,4.2,.1,7);solid(tx+1.6,23.2,tz-1,.22,.22,.22,3);
    for(let row=0;row<3;row++)for(let i=-6;i<=6;i++){
      const x=salle+i*6.4+(row%2?3.2:0),z=-564-row*9,h=2.5*(1+Math.floor(rand()*2.4)+row);
      if(!row&&Math.abs(x-tx)<6)continue;
      solid(x,-1.3,z,4.9,h+2.4,4.2,9,1);solid(x,h+1.12,z,5,.07,4.3,3,1);
    }
    save(-558,99);
    // Feux de bord de piste entre les deux villes.
    for(let i=0;i<33;i++){
      const z=-594-i*2.4;
      for(const sign of [-1,1]){
        const x=chemin(z)+sign*2.5,y=sol(x,z);
        solid(x,y-.15,z,.09,.62,.09,2);
        solid(x,y+.45,z,.1,.15,.1,3);
      }
    }
    save(-632,75);

    // Bouregreg : rive en pierre, le monument et le pont.
    for(let i=-54;i<55;i++){
      const x=i*2.5-28,h=2+rand()*7;
      solid(x,-1,-896-rand()*15,3+rand()*4,h+1,6,5);
      solid(x,0,-883,2.6,2.55,4,1);
      solid(x,2.52,-881,2.6,.08,.16,3);
    }
    for(let j=0;j<48;j++){
      const x=-83+j*2.7,z=-921-7*Math.sin(j*3.6),height=3.4+7.3*(.5+.5*Math.sin(j*4.15))**2;
      solid(x,0,z,3.2,height,3.4,5);
      if(j%3===0){
        solid(x,height,z,1.34,.52,1.25,2);
        beam([x,height+.3,z],[x,height+1.42,z],.036,2.5);
      }
    }
    /* Le monument du développeur : deux accolades de verre noir au bord du fleuve. Le code s'écrit entre elles (voir « moi »). */
    solid(MO.x,-1.2,MO.z,45,2.1,6,7);solid(MO.x,.9,MO.z,43,.55,4.4,7);solid(MO.x,.55,MO.z+3.03,45,.07,.06,3);
    {
      const bez=(a,b,c,d,t)=>a.map((v,i)=>{const u=1-t;return u*u*u*v+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i];}),m=MO.h/2;
      const demi=[...Array(9)].map((_,i)=>bez([3.1,.9],[.7,.9],[0,1.9],[0,5],i/8)).concat([...Array(12)].map((_,i)=>bez([0,7.4],[0,10.4],[-.8,m],[-3.2,m],i/11)));
      const large=y=>{const v=Math.abs(y-m)/m;return .40+.86*ss(0,.34,v)-.40*ss(.72,1,v);};
      for(const s of [1,-1])for(const haute of [0,1]){
        const P=demi.map(([x,y])=>[x,haute?MO.h-y:y]),n=P.length,C=P.map((p,i)=>{
          const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;
          return {p,nx,ny,h:large(p[1])};});
        const at=(c,k,z)=>[MO.x-s*MO.e+s*(c.p[0]+c.nx*c.h*k),1.45+c.p[1]+c.ny*c.h*k,MO.z+z],lum=(c,k)=>.5+.5*(-.45*s*c.nx*k+.8*c.ny*k),f=1.1;
        for(let i=0;i<n-1;i++){
          const a=C[i],b=C[i+1];
          face(at(a,-.72,f),at(a,.72,f),at(b,.72,f),at(b,-.72,f),7.44);
          for(const k of [-1,1]){const q=(lum(a,k)+lum(b,k))/2;
            face(at(a,k*.72,f),at(a,k,f-.42),at(b,k,f-.42),at(b,k*.72,f),7.12+.80*clamp(q));
            face(at(a,k,f-.42),at(a,k,-f),at(b,k,-f),at(b,k,f-.42),7.04+.42*clamp(q));}
          const u=i=>8+.97*(haute?1-i/(n-1)*.5:i/(n-1)*.5);   /* le trait de lumière, du pied au sommet */
          const l=.13,v=(c,k,m)=>[...at(c,k*l/c.h,f+.03),m];data.push(...v(a,-1,u(i)),...v(a,1,u(i)),...v(b,1,u(i+1)),...v(a,-1,u(i)),...v(b,1,u(i+1)),...v(b,-1,u(i+1)));
        }
        const c=C[0];face(at(c,-1,f-.42),at(c,1,f-.42),at(c,1,-f),at(c,-1,-f),7.3);face(at(c,-.72,f),at(c,.72,f),at(c,1,f-.42),at(c,-1,f-.42),7.5);
      }
    }
    solid(-58,3,-866,47,.63,1.8,2);
    solid(-58,3.53,-865,47,.115,.18,3);
    for(const x of [-69,-47]){
      solid(x,0,-866,1.1,11,1.1,1,.51);
      for(let j=-9;j<=9;j++)if(j)beam([x,10.9-Math.abs(j)*.32,-866],[x+j*1.18,3.64,-866],.039,3.42);
    }
    // Promenade, éclairage de rive et garde-corps.
    for(let j=0;j<45;j++){
      const x=-87+j*2.72;
      solid(x,1.4,-879.8,.055,2.25,.05,2);
      solid(x,3.58,-879.8,.15,.15,.15,3);
      if(j%2===0)solid(x,1.6,-879.7,1.65,.08,.14,3);
    }
    for(let j=0;j<32;j++){
      const x=-81+j*1.44;
      solid(x,3.44,-864.97,.047,.45,.05,3);
    }
    solid(-58,3.94,-864.97,47,.046,.08,3);
    save(-882,127,true);
    // Reflet planaire à résolution réduite, échantillonné dans le shader de l'eau.
    const fb=gl.createFramebuffer(),image=tex(),depth=gl.createRenderbuffer(),size=coarse?256:512;
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    function render(mirror){
      const visible=sets.filter(s=>Math.abs(s.z-cam.P[2])<s.r&&s.z<cam.P[2]+34&&(!mirror||s.water));
      if(!visible.length||mirror&&!ok)return false;
      if(mirror){
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,size,size);
        gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      }
      com(pr);gl.uniform1f(pr.u.mirror,mirror?-1:1);gl.uniform4f(pr.u.eclat,tx,phare.y,tz,phare.f);gl.uniform4f(pr.u.mo,moi.g,moi.d,moi.la,MO.x);
      for(const s of visible){attr(pr,s.buffer,[['p',3,0],['material',1,3]],4);gl.drawArrays(gl.TRIANGLES,0,s.count);}
      fin(pr);
      if(mirror){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);moi.dessine(-1);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);}
      return true;
    }
    /* premier usage d'un nuanceur : la carte graphique le prépare, et l'image attend. Autant le faire avant d'ouvrir le rideau. */
    function chauffe(){
      for(const f of [fb,null]){
        gl.bindFramebuffer(gl.FRAMEBUFFER,f);
        com(pr);gl.uniform1f(pr.u.mirror,1);attr(pr,sets[0].buffer,[['p',3,0],['material',1,3]],4);gl.drawArrays(gl.TRIANGLES,0,3);fin(pr);
        gl.useProgram(Ob.p);attr(Ob,mail.pierre.b,[['p',3,0],['q',3,3],['a',2,6],['b',1,8]],9);gl.drawArrays(gl.TRIANGLES,0,3);fin(Ob);
      }
      sets.forEach(s=>gl.bindBuffer(gl.ARRAY_BUFFER,s.buffer));
    }
    return {render,image,chauffe};
  })();

  /* Le code du monument : l'image du texte (rouge : les noms, vert : les valeurs, bleu : la ponctuation), en tranches pour le relief. */
  const tM=tex(),couches=coarse?4:6,bM=vbo(new Float32Array([-1,...Array(couches).keys()].flatMap(t=>[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]].flatMap(p=>[...p,t<0?-1:t/(couches-1)]))));
  const ecrisMoi=()=>{
    if(moi.langue===root.lang)return;moi.langue=root.lang;const L=MOI(),[c,x]=toile(1024,512),px=k=>`600 ${k}px ui-monospace,"SF Mono",Menlo,Consolas,monospace`;
    x.fillStyle='#000';x.fillRect(0,0,1024,512);x.textBaseline='middle';x.direction='ltr';x.font=px(76);
    const plus=Math.max(...L.map(([a,b])=>x.measureText(a+': '+b+',').width)),k=Math.min(76,76*940/plus);x.font=px(k);moi.pas=[];
    L.forEach(([nom,val],i)=>{
      let X=24;const y=(i+.5)*512/6;
      for(const [t,teinte] of [[nom,'#f00'],[': ','#00f'],[val,/^\d/.test(val)?'#f00':'#0f0'],[i<5?',':'','#00f']]){
        if(i===5&&teinte==='#0f0')moi.nb=moi.pas.length;
        x.fillStyle=teinte;x.fillText(t,X,y);const l=x.measureText(t).width,n=[...t].length;
        if(arabe(t))moi.pas.push([i,(X+l)/1024]);else for(let j=1;j<=n;j++)moi.pas.push([i,(X+x.measureText([...t].slice(0,j).join('')).width)/1024]);
        X+=l;
      }
      if(i<5)for(let j=0;j<4;j++)moi.pas.push(moi.pas[moi.pas.length-1]);   /* un souffle à chaque ligne */
    });
    pose(tM,c);
  };
  moi.dessine=sens=>{
    if(moi.la<=.01)return;gl.useProgram(Cd.p);gl.uniformMatrix4fv(Cd.u.VP,false,cam.VP);gl.uniform1f(Cd.u.J,J);gl.uniform1f(Cd.u.mirror,sens);gl.uniform4f(Cd.u.Q,MO.x,MO.y,MO.w,MO.t);gl.uniform1f(Cd.u.Z,MO.z+1);
    gl.uniform4f(Cd.u.cur,moi.l,moi.u,moi.feu,moi.la);gl.uniform1f(Cd.u.bat,moi.bat);unite(0,tM,Cd.u.tx);attr(Cd,bM,[['g',3,0]],3);gl.drawArrays(gl.TRIANGLES,0,(couches+1)*6);fin(Cd);
  };
  /* le fil bleu longe le quai, trace la première accolade, écrit, puis trace la seconde et attend le visiteur */
  const CADENCE=30,placeMoi=(l,u)=>[MO.x+(u-.5)*MO.w,MO.y+(.5-(l+.5)/6)*MO.t,MO.z+1.2],quai=u=>[mix(-88,MO.x-MO.e+2.6,u),mix(4.1,2.1,lisse(u))+Math.sin(u*9)*.25,mix(-864.6,MO.z+1.3,u)];
  const avanceMoi=(now,dt,st)=>{
    const dernier=etapes.length-1;if(etapes[dernier].k!=='rabat')return;ecrisMoi();
    if(pos<dernier-1.05){moi.at=0;moi.la=moi.g=moi.d=moi.inv=0;moi.ecrit=false;return;}
    if(!moi.at&&pos>dernier-.42)moi.at=now;
    const fin1=moi.pas.length-moi.nb;moi.inv=st?(moi.invite?fin1:0):clamp(moi.inv+dt*(moi.invite?20:-34),0,fin1);
    if(st){moi.g=moi.d=moi.la=1;moi.ecrit=true;moi.feu=0;moi.bat=1;[moi.l,moi.u]=moi.pas[moi.nb-1+Math.round(moi.inv)];return;}
    if(!moi.at)return;
    const a=now-moi.at-900,b=a-650,n=b/CADENCE,c=(n-moi.nb)*CADENCE;moi.g=lisse(clamp(a/800));moi.la=ss(0,500,a);moi.d=lisse(clamp((c-120)/800));moi.ecrit=c>700;
    const q=clamp(Math.floor(n)+Math.round(moi.inv),0,moi.nb+Math.round(moi.inv));[moi.l,moi.u]=q?moi.pas[q-1]:[0,.02];
    moi.feu=mix(moi.feu,+(n>0&&n<moi.nb||moi.inv>0&&moi.inv<fin1),1-Math.exp(-dt*7));moi.bat=n<0?0:n<moi.nb||moi.inv>0&&moi.inv<fin1?1:S(now*.0052)>-.2?1:.06;
    moi.bout=a<0?quai(lisse(clamp((now-moi.at)/900))):n>0&&c<0?placeMoi(moi.l,moi.u+.02):null;
  };
  /* où est le monument à l'écran : pour le toucher */
  const monument={go(){const b=$('#contact [data-ecrire]');moi.invite=true;vit();setTimeout(()=>b&&b.click(),calme()?0:420);}};
  const surMonument=(X,Y)=>{if(!moi.ecrit||pos<etapes.length-1.4)return false;const a=ecran([MO.x-MO.e-3.4,1.5+MO.h,MO.z]),b=ecran([MO.x+MO.e+3.4,1,MO.z]);return a[2]>0&&X>a[0]&&X<b[0]&&Y>a[1]&&Y<b[1];};
  /* traînées et éclats : un seul tampon, un seul tracé. k = travers, long, force, éclat rond ou traînée */
  const bT8=gl.createBuffer();let lueurs=[];
  const trainee=(pts,l,a)=>{   /* de la queue vers la tête */
    const P=cam.P,cote=pts.map((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],r=pts[Math.max(0,i-1)],d=[q[0]-r[0],q[1]-r[1],q[2]-r[2]],e=[p[0]-P[0],p[1]-P[1],p[2]-P[2]],c=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],n=Math.hypot(...c)||1;return c.map(v=>v/n*l);});
    const v=(i,t)=>[...pts[i].map((x,j)=>x+cote[i][j]*t),t,i/(pts.length-1),a,0];
    for(let i=0;i<pts.length-1;i++)lueurs.push(...v(i,-1),...v(i,1),...v(i+1,1),...v(i,-1),...v(i+1,1),...v(i+1,-1));
  };
  const eclat=(p,r,a)=>{const m=cam.W,v=(x,y)=>[p[0]+(m[0]*x+m[1]*y)*r,p[1]+(m[3]*x+m[4]*y)*r,p[2]+(m[6]*x+m[7]*y)*r,x,y,a,1];lueurs.push(...v(-1,-1),...v(1,-1),...v(1,1),...v(-1,-1),...v(1,1),...v(-1,1));};
  const traceLueurs=()=>{
    if(!lueurs.length)return;gl.useProgram(Tr.p);gl.uniformMatrix4fv(Tr.u.VP,false,cam.VP);gl.uniform1f(Tr.u.J,J);gl.bindBuffer(gl.ARRAY_BUFFER,bT8);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(lueurs),gl.DYNAMIC_DRAW);
    attr(Tr,bT8,[['p',3,0],['k',4,3]],7);gl.drawArrays(gl.TRIANGLES,0,lueurs.length/7);fin(Tr);lueurs=[];
  };

  /* Le parcours en lumière : deux branches au sol, et un signe à chaque arrêt. Tout est tracé une fois dans un seul tampon ;
     ensuite, seul l'avancement du trait change. k : travers, bout, avancement, sorte (0 trait, 1 curseur, 2 ondes, 3 fond de verre). */
  const lignes = (() => {
    const V = [], fines = 7, bouts = [];
    const met = (p, a, b, s, k) => V.push(...p, a, b, s, k);
    const long = P => P.reduce((l, p, i) => i ? l + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);
    /* un trait de demi-largeur l suivant P (deux dimensions), posé dans le monde par M ; s(i) donne l'avancement de chaque point */
    const trait = (P, l, M, s, k = 0, ferme = false) => {
      if (ferme) P = P.concat([P[0]]); const n = P.length, R = [];
      const dir = (a, b) => { const x = P[b][0] - P[a][0], y = P[b][1] - P[a][1], d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
      for (let i = 0; i < n; i++) {
        const d0 = i ? dir(i - 1, i) : ferme ? dir(n - 2, n - 1) : dir(0, 1), d1 = i < n - 1 ? dir(i, i + 1) : ferme ? dir(0, 1) : d0, m = [d0[0] + d1[0], d0[1] + d1[1]], q = Math.hypot(...m) || 1, c = Math.max(.45, (m[0] * d1[0] + m[1] * d1[1]) / q), N = [-m[1] / q / c * l, m[0] / q / c * l], [x, y] = P[i];
        if (!i && !ferme) R.push([x - d1[0] * l, y - d1[1] * l, N, -1, s(0)]); R.push([x, y, N, 0, s(i)]); if (i === n - 1 && !ferme) R.push([x + d0[0] * l, y + d0[1] * l, N, 1, s(i)]);
      }
      for (let i = 0; i < R.length - 1; i++) { const [a, b] = [R[i], R[i + 1]], f = (r, t) => met(M(r[0] + r[2][0] * t, r[1] + r[2][1] * t), t, r[3], r[4], k); f(a, -1); f(a, 1); f(b, 1); f(a, -1); f(b, 1); f(b, -1); }
    };
    const fond = (P, M, s) => P.forEach((p, i) => { const c = P.reduce((a, q) => [a[0] + q[0] / P.length, a[1] + q[1] / P.length], [0, 0]), q = P[(i + 1) % P.length]; [c, p, q].forEach(v => met(M(...v), 0, 0, s, 3)); });
    const arc = (x, y, r, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return [x + Math.cos(t) * r, y + S(t) * r]; }), rond = (x, y, r, n = 20) => arc(x, y, r, 0, TAU, n).slice(0, -1), Q = Math.PI / 2;
    const cadre = (x, y, w, h, r) => [...arc(x + r, y + h - r, r, 2 * Q, Q, 6), ...arc(x + w - r, y + h - r, r, Q, 0, 6), ...arc(x + w - r, y + r, r, 0, -Q, 6), ...arc(x + r, y + r, r, -Q, -2 * Q, 6)];
    const point = (x, y, r) => [[[x, y], [x + .02, y]], 0, 0, r];
    const tourne = (P, a) => P.map(([x, y]) => [x * Math.cos(a) - y * S(a), x * S(a) + y * Math.cos(a)]);
    const tirets = (P, n) => { P = P.concat([P[0]]); const L = long(P), at = d => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) return [mix(P[i - 1][0], P[i][0], d / l), mix(P[i - 1][1], P[i][1], d / l)]; d -= l; } return P[0]; }; return Array.from({ length: n }, (_, i) => [0, .2, .4, .6].map(k => [at((i + k) / n * L)])).map(q => q.flat()); };
    /* les six signes : [points, sorte, fermé] ; { f } : un fond de verre bleu */
    const g = .62, pilule = tourne([...arc(1.25, 0, 1.08, -Q, Q, 12), ...arc(-1.25, 0, 1.08, Q, 3 * Q, 12)], g), moitie = tourne([[0, -1.08], [0, 1.08], ...arc(-1.25, 0, 1.08, Q, 3 * Q, 12)], g);
    const SIGNES = [
      /* ISCAE : la première invite de commande */
      [{ f: cadre(-2.8, -1.9, 5.6, 3.8, .45) }, [cadre(-2.8, -1.9, 5.6, 3.8, .45), 0, 1], [[[-2.8, 1.05], [2.8, 1.05]]], point(-2.35, 1.47, .72), point(-1.95, 1.47, .72), point(-1.55, 1.47, .72), [[[-1.9, .3], [-1.0, -.38], [-1.9, -1.06]]], [[[-.55, -1.06], [.55, -1.06]], 1]],
      /* NIC.mr : le .mr de la Mauritanie */
      [point(-2.75, -1.3, 1.25), [[[-1.95, -1.45], [-1.95, 1.25]]], [[[-1.95, .4], ...arc(-1.15, .4, .8, 2 * Q, 0, 12), [-.35, -1.45]]], [[...arc(.45, .4, .8, 2 * Q, 0, 12), [1.25, -1.45]]], [[[2.15, -1.45], [2.15, 1.25]]], [[[2.15, .4], ...arc(2.95, .4, .8, 2 * Q, Q * .62, 9)]]],
      /* Syskat : une gélule */
      [{ f: moitie }, [pilule, 0, 1], [tourne([[0, -1.08], [0, 1.08]], g)], [tourne([[1.0, .55], [1.55, .5]], g)], [[[2.35, 1.95], [2.35, 1.25]]], [[[2.0, 1.6], [2.7, 1.6]]]],
      /* Rabat : une nouvelle branche */
      [[[[-1.35, -1.32], [-1.35, 1.32]]], [rond(-1.35, -1.8, .46), 0, 1], [rond(-1.35, 1.8, .46), 0, 1], [[[-1.35, -1.0], [-1.25, -.55], [-.85, -.25], [-.2, -.1], [.45, .02], [.95, .25], [1.3, .62], [1.4, 1.1]]], [rond(1.4, 1.58, .46), 0, 1]],
      /* NIC.mr, encore : des serveurs qui répondent */
      [{ f: cadre(-1.7, -2.0, 3.4, 1.1, .26) }, { f: cadre(-1.7, -.7, 3.4, 1.1, .26) }, [cadre(-1.7, -2.0, 3.4, 1.1, .26), 0, 1], [cadre(-1.7, -.7, 3.4, 1.1, .26), 0, 1], point(-1.15, -1.45, .8), point(-1.15, -.15, .8), [[[.1, -1.45], [1.15, -1.45]]], [[[.1, -.15], [1.15, -.15]]], ...[.55, 1.05, 1.55].map(r => [arc(0, .72, r, Q * 1.52, Q * .48, 10), 2])],
      /* PFE : la place est libre */
      [...tirets(cadre(-2.7, -1.9, 5.4, 3.8, .5), 17).map(P => [P]), [[[-.55, 0], [.55, 0]]], [[[0, -.55], [0, .55]]], [[[1.25, -.55], [1.25, .55]], 1]]
    ];
    const Z0 = -598, fin0 = borneZ(5), sZ = z => (Z0 - z) / (Z0 - fin0), suite = (a, b, x) => { const P = [], n = Math.ceil(Math.abs(b - a) / .7); for (let i = 0; i <= n; i++) { const z = mix(a, b, i / n); P.push([x(z), z]); } return P; };
    const terre = (x, z) => [x, Math.max(0, sol(x, z)) + .10, z], sent = P => i => sZ(P[Math.min(i, P.length - 1)][1]), gN = z => chemin(z), gR = z => chemin(z) + 1.9, passe = (a, b, de, vers) => z => mix(de(z), vers(z), ss(a, b, -z));
    const compte = f => { const o = V.length / fines; f(); bouts.push([o, V.length / fines - o]); };
    const branche = (P, k = 0) => trait(P, .36, terre, sent(P), k);
    let pret = false, b = null;
    const batir = () => {
      pret = true;
      SIGNES.forEach((l, i) => compte(() => {
        const x = borneX(i), z = borneZ(i), y = borneY(i) + 3.35, a = -coteR(i) * .16, M = (u, v) => [x + u * Math.cos(a), y + v, z - u * S(a)], T0 = l.reduce((s, q) => s + (q.f ? 0 : long(q[0])), 0) || 1; let fait = 0;
        l.forEach(q => { if (q.f) return fond(q.f, M, .7); const [P, k = 0, fe = 0, gros = .34] = q, L = long(P), d = [0]; for (let j = 1; j <= P.length; j++) d.push(d[j - 1] + (P[j] ? Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]) : 0)); trait(P, gros, M, j => (fait + d[Math.min(j, P.length)]) / T0, k, !!fe); fait += L; });
      }));
      compte(() => {
        const f0 = -borneZ(2) + 1.4, f1 = -borneZ(3) - .6, m0 = -borneZ(4) + .7, m1 = m0 + 7.5;
        branche(suite(Z0, borneZ(4), gN)); branche(suite(-f0, -m1, passe(f0, f1, gN, gR))); branche(suite(-m0, -m1, passe(m0, m1, gN, gR)));
        for (let z = -m1 - .8; z > fin0 + .6; z -= 1.15) branche([[gR(z), z], [gR(z - .5), z - .5]]);
        for (let i = 0; i < 6; i++) { const z = borneZ(i), x = (i === 3 || i === 5 ? gR : gN)(z), P = rond(x, z, .62, 22); trait(P, .30, terre, () => sZ(z), 0, true); }
      });
      b = vbo(new Float32Array(V)); V.length = 0;
    };
    const st = () => calme();
    const force = () => iRoute < 0 ? 0 : st() ? +(Math.round(pos) === iRoute) : clamp(1.62 - Math.abs(pos - iRoute) * 2);
    return { force, dessine() {
      const f = force(); if (f <= 0) return; if (!pret) batir();
      const arrive = st() || pos >= iRoute ? 1 : ss(iRoute - .46, iRoute - .02, pos), m = marche.i;
      gl.useProgram(Li.p); gl.uniformMatrix4fv(Li.u.VP, false, cam.VP); gl.uniform1f(Li.u.J, J); gl.uniform1f(Li.u.T, T); attr(Li, b, [['p', 3, 0], ['k', 4, 3]], fines);
      const trace = (i, a, p) => { if (a < .01 || p < .005) return; gl.uniform2f(Li.u.A, a, p * 1.03); gl.drawArrays(gl.TRIANGLES, bouts[i][0], bouts[i][1]); };
      trace(6, f, mix(.02, sZ(borneZ(m)) + .012, arrive));
      for (let i = 0; i < 6; i++) { const q = m - i; if (q < -.7 || q > .75) continue; trace(i, f * (1 - ss(.16, .46, q)), (st() ? 1 : ss(-.64, -.04, q)) * arrive); }
      fin(Li);
    } };
  })();

  /* « Plantez un mot, il pousse » : chaque lettre tapée sort du sable et tient debout, en épaisseur. Une lettre = un petit ressort
     (hauteur, inclinaison) ; un mot arabe reste entier, ses lettres sont liées. Le sable garde leur ombre et le creux sous leurs pieds. */
  const pousse = (() => {
    const NC = coarse ? 8 : 14, TW = coarse ? 1024 : 2048, TH = TW / 2, F = 100, MG = .10, t = tex(), [c, x] = toile(TW, TH);
    const b = vbo(new Float32Array([...Array(NC).keys()].flatMap(i => [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]].flatMap(p => [...p, i / (NC - 1)]))));
    const police = k => `800 ${k}px Geist,"Noto Sans Arabic",Inter,system-ui,sans-serif`, em = s => { x.font = police(F); return x.measureText(s).width / F; };
    const unites = s => arabe(s) ? s.split(' ') : window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(s)].map(q => q.segment) : [...s];
    const RG = 1.72, L0 = 3;   /* écart entre deux lignes debout, taille du curseur seul */
    let L = [], morts = [], cle = null, K0 = L0, bout = null, envoi = 0, but = null, msg = '', nom = '', bat = 0, vide = false;
    const centre = () => [chemin(-742) - .3, haut ? -742 : -743.2];
    const compose = () => {
      const q = [msg, nom, haut, clavier.on].join('\u0000'); if (q === cle) return; cle = q; const [cx, cz] = centre(), larg = haut ? 14.6 : 23, haute = clavier.on ? 7.4 : haut ? 12.5 : 9.4;
      const mots = msg.replace(/ ([:;!?»])/g, '\u00a0$1').split(/[^\S\u00a0]+/).flatMap(m => m.match(/.{1,22}/gu) || []); let k = haut ? 4.2 : 5.6, R;
      for (; ; k *= .94) { R = []; let l = ''; mots.forEach(m => { const z = l ? l + ' ' + m : m; if (l && em(z) * k > larg) { R.push(l); l = m; } else l = z; }); if (l) R.push(l); if (k < .9 || (R.every(r => em(r) * k <= larg) && (Math.max(0, R.length - 1) * RG + (nom ? 1.2 : 0)) * k * .6 + .78 * k <= haute)) break; }
      const D = (Math.max(0, R.length - 1) * RG + (nom && R.length ? 1.2 : 0)) * k, z0 = cz + .55 * k - D / 2, l = R.map((r, i) => ({ r, k, z: z0 + i * RG * k })); if (nom) l.push({ r: '— ' + nom, k: Math.min(k * .56, larg / em('— ' + nom)), z: z0 + D, n: 1 }); K0 = R.length ? k : L0; bout = null;
      const U = l.flatMap(({ r, k, z, n }) => { const ar = arabe(r), u = unites(r), w = em(r), base = /[gjpqyçŷ]/.test(r) || ar ? .27 * k : .06 * k; let p = ''; const s = u.map(c => { const a = em(p); p += c + (ar ? ' ' : ''); const e = em(ar ? p.trimEnd() : p), m = (a + e) / 2 - w / 2; return { c, x: cx + (ar ? -m : m) * k, z, k, w: em(c), base, n }; }); bout ??= {}; bout[n ? 'n' : 'm'] = [cx + (ar ? -w / 2 : w / 2) * k + .12 * k, z, k]; return s; }).filter(u => u.c.trim());
      /* les lettres déjà là gardent leur vie et glissent à leur nouvelle place ; seules les nouvelles poussent */
      let i = 0, j = 0; const n = U.length, o = L.length; while (i < n && i < o && U[i].c === L[i].c) i++; while (j < n - i && j < o - i && U[n - 1 - j].c === L[o - 1 - j].c) j++;
      morts.push(...L.slice(i, o - j)); const now = performance.now();
      L = U.map((u, q) => { const v = q < i ? L[q] : q >= n - j ? L[o - (n - q)] : null, a = al() - .5; return v ? Object.assign(v, { tx: u.x, tz: u.z, tk: u.k, base: u.base, w: u.w }) : { ...u, tx: u.x, tz: u.z, tk: u.k, h: 0, v: 0, r: a * 1.3, s: 0, a, ne: now }; }); atlas(); tapis();
    };
    /* les lettres, blanches sur noir, chacune une seule fois, aussi grandes que possible */
    const atlas = () => {
      const C = [...new Set([...L, ...morts].map(u => u.c))], w = C.map(em); let f = TW * .24, P; for (; f > 24; f *= .92) { let X = 0, Y = 0; const h = 1.34 * f; P = w.map(v => { const l = Math.ceil((v + 2 * MG) * f) + 2; if (X + l > TW) { X = 0; Y += h; } const q = [X, Y]; X += l; return q; }); if (Y + h < TH - 20 && w.every(v => (v + 2 * MG) * f < TW)) break; }
      x.fillStyle = '#000'; x.fillRect(0, 0, TW, TH); x.fillStyle = '#fff'; x.fillRect(TW - 18, TH - 18, 18, 18); x.font = police(f); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
      const R = new Map(C.map((c, i) => { const [X, Y] = P[i]; x.fillText(c, X + MG * f, Y + f); return [c, [X / TW, Y / TH, (X + (w[i] + 2 * MG) * f) / TW, (Y + 1.32 * f) / TH]]; })); [...L, ...morts].forEach(u => { u.uv = R.get(u.c); }); pose(t, c);
    };
    /* vu de dessus : le creux sous chaque lettre (rouge) et son ombre, couchée par la lune (bleu) */
    const tapis = () => {
      const N = cadreN(), u = 1024 / N[2]; xt.setTransform(1, 0, 0, 1, 0, 0); xt.globalCompositeOperation = 'source-over'; xt.fillStyle = '#000'; xt.fillRect(0, 0, 1024, 512); xt.globalCompositeOperation = 'lighter';
      L.forEach(o => { const X = (o.tx - N[0]) * u + 512, Y = (o.tz - N[1]) * u + 256, s = o.tk * u / F, l = Math.max(.18, o.w * .5) * o.tk * u; xt.setTransform(1, 0, 0, .34, X, Y); const g = xt.createRadialGradient(0, 0, 0, 0, 0, l); g.addColorStop(0, 'rgb(92,0,0)'); g.addColorStop(.6, 'rgb(70,0,0)'); g.addColorStop(1, '#000'); xt.fillStyle = g; xt.fillRect(-l, -l, 2 * l, 2 * l);
        xt.setTransform(s, 0, -.80 * s, -1.05 * s, X, Y); const d = xt.createLinearGradient(0, 0, 0, -F * .8); d.addColorStop(0, 'rgb(0,0,235)'); d.addColorStop(1, 'rgb(0,0,120)'); xt.fillStyle = d; xt.font = police(F); xt.textBaseline = 'alphabetic'; xt.textAlign = 'center'; xt.fillText(o.c, 0, 0); });
      xt.setTransform(1, 0, 0, 1, 0, 0); xt.globalCompositeOperation = 'source-over'; pose(tT, ct);
    };
    const cadreN = () => haut ? [chemin(-742) - .3, -742, 22, 11] : [chemin(-742) - .4, -742, 34, 17];
    const la = () => iSable < 0 ? 0 : calme() ? +(Math.round(pos) === iSable) : clamp(1.75 - Math.abs(pos - iSable) * 2.6), foyerIci = () => document.activeElement === signe ? 'n' : document.activeElement === champ ? 'm' : '';
    const vague = o => { const e = T - onde[2]; if (calme() || e < 0 || e > 3) return 0; const r = Math.hypot(o.x - onde[0], o.z - onde[1]) - e * 17; return Math.exp(-r * r * .10) * Math.exp(-e * 1.3); };
    const curseur = () => { const f = foyerIci(), q = bout && (bout[f] || bout.n || bout.m); return q || [centre()[0] + (haut ? 3.6 : 0), centre()[1] + .5 * K0 + (haut ? 1.8 : 0), K0]; };
    return {
      get N() { return cadreN(); }, get actif() { return envoi || morts.length || L.some(o => Math.abs(o.v) > .05 || Math.abs(o.s) > .05 || Math.abs(o.x - o.tx) > .02); },
      dire(m, n) { if (envoi) { L = []; envoi = 0; cle = null; } msg = m; nom = m ? n : ''; }, refaire() { cle = null; },
      /* envoyée : les lettres sautent, tournent et se rejoignent là où la note de verre va naître */
      partir(X, Y) { if (calme() || !L.length || la() < .5) { L = []; msg = nom = ''; cle = null; return; } envoi = performance.now(); but = [X, Y]; onde = [centre()[0], centre()[1], T]; },
      bouge(now, dt) {
        const st = calme(); if (la() <= 0) return; if (!envoi) compose(); const p = Math.min(dt, .05) / 2;
        const vit1 = (o, h) => { if (st) { o.h = h; o.r = 0; o.x = o.tx; o.z = o.tz; o.k = o.tk; return; } const g = 1 - Math.exp(-dt * 12); o.x = mix(o.x, o.tx, g); o.z = mix(o.z, o.tz, g); o.k = mix(o.k, o.tk, g); for (let i = 0; i < 2; i++) { o.v += ((h - o.h) * 190 - o.v * 11.5) * p; o.h += o.v * p; o.s += (-o.r * 130 - o.s * 6.5 + vague(o) * o.a * 90) * p; o.r += o.s * p; } };
        L.forEach(o => vit1(o, 1)); morts.forEach(o => vit1(o, -.35)); morts = st ? [] : morts.filter(o => o.h > .02);
        if (envoi && now - envoi > 420 && !vide) { vide = true; const l = L; L = []; tapis(); L = l; } if (envoi && now - envoi > 640 + 620) { envoi = 0; vide = false; L = []; msg = nom = ''; cle = null; }
        bat = !L.length && !foyerIci() && !$('.mur .libre') ? 0 : st ? 1 : foyerIci() ? (now % 1060 < 600 ? 1 : .08) : .62 + .38 * S(now * .0026);
      },
      dessine() {
        const f = la(); if (f <= 0 || !L) return; gl.useProgram(Lt.p); gl.uniformMatrix4fv(Lt.u.VP, false, cam.VP); gl.uniform1f(Lt.u.J, J); gl.uniform1f(Lt.u.T, calme() ? 1 : T); unite(0, t, Lt.u.tx); attr(Lt, b, [['g', 3, 0]], 3);
        const now = performance.now(), st = calme(), pas = Math.min(20, 600 / Math.max(1, L.length)), vers = envoi && cam.VI ? auLoin(but[0], but[1], 15) : null;
        [...morts, ...L].forEach((o, i) => { if (!o.uv) return; const y0 = Math.max(0, sol(o.x, o.z)); let X = o.x, Y = y0 + o.base + (o.h - 1) * 1.2 * o.k - (1 - f) * 1.4 * o.k + vague(o) * 1.5 + (st ? 0 : S(T * 1.3 + i * .8) * .035 * o.k), Z = o.z, k = o.k, ry = st ? 0 : ax * .22, a = 1;
          if (vers) { const u = clamp((now - envoi - i * pas) / 640), e = u * u * (3 - 2 * u); X = mix(X, vers[0], e); Y = mix(Y, vers[1], e) + S(u * Math.PI) * 2.6; Z = mix(Z, vers[2], e); k *= 1 - .93 * e; ry += e * 6.28 * (o.a > 0 ? 1 : -1); a = 1 - ss(.86, 1, u); }
          if (a <= 0) return; gl.uniform4f(Lt.u.U, ...o.uv); gl.uniform4f(Lt.u.P, X, Y, Z, k); gl.uniform4f(Lt.u.B, (o.w / 2 + MG), -.32, 1, .20); gl.uniform4f(Lt.u.R, Math.cos(ry), S(ry), o.r, st ? 0 : Math.exp(-(now - o.ne) / 420)); gl.uniform1f(Lt.u.A, a); gl.drawArrays(gl.TRIANGLES, 0, NC * 6); });
        /* le curseur : une barre de lumière plantée dans le sable */
        if (!envoi) { const [X, z, k] = curseur(), y = Math.max(0, sol(X, z)) - (1 - f) * k; gl.uniform4f(Lt.u.U, (TW - 12) / TW, (TH - 12) / TH, (TW - 6) / TW, (TH - 6) / TH); gl.uniform4f(Lt.u.P, X, y, z, k); gl.uniform4f(Lt.u.B, .055, .04, .86, .11); gl.uniform4f(Lt.u.R, 1, 0, 0, .75); gl.uniform1f(Lt.u.A, bat * f); gl.drawArrays(gl.TRIANGLES, 0, NC * 6); }
        fin(Lt);
      },
      /* le sable jailli au pied des lettres qui viennent de pousser */
      jets(grains) { if (la() <= 0 || envoi) return; const now = performance.now(); L.filter(o => now - o.ne < 900).slice(-7).forEach(o => { const e = Math.exp(-(now - o.ne) / 260); gl.uniform4f(Gr.u.Q, o.x, o.z, o.w * o.k * .62, o.k * .62); gl.uniform4f(Gr.u.Z, e, dpr * 1.25, 0, 0); grains(bG, 1, nD >> 2); }); },
      lueurs() { const f = la(); if (f <= 0 || calme()) return; const now = performance.now(); L.filter(o => now - o.ne < 800).slice(-7).forEach(o => { const e = Math.exp(-(now - o.ne) / 190); eclat([o.x, Math.max(0, sol(o.x, o.z)) + .3, o.z], o.k * (.5 + .7 * (1 - e)), e * f * .8); }); if (envoi) { const u = (now - envoi) / 1260, p = auLoin(but[0], but[1], 15); eclat(p, .5 + 3.2 * u, ss(.15, .7, u) * (1 - ss(.85, 1, u))); } },
      lumiere() { const [X, z, k] = curseur(); return [X, z + .4, k, envoi ? 0 : bat * la() * .42]; },
      /* l'étiquette « Votre note ici » se pose au pied du curseur, tant que rien n'est écrit */
      etiquette() { if (la() < .3) return; const e = $('.mur .libre'); if (!e) return; const [X, z] = curseur(), p = ecran([X, 0, z]), m = e.parentNode, dans = p[2] > 0 && p[0] > 40 && p[0] < W - 40 && p[1] > 0 && p[1] < H; e.style.visibility = dans ? '' : 'hidden'; if (!dans) { e.style.transform = 'none'; return; }   /* hors de l'image, l'étiquette élargissait la page : le téléphone la dézoomait et la faisait remonter */
        e.style.transform = `translate(${(p[0] - m.offsetLeft).toFixed(1)}px,${(p[1] - m.offsetTop).toFixed(1)}px) translate(-50%,calc(-100% + 46px))`; }
    };
  })();
  /* le point du décor derrière un point de l'écran, à la distance d */
  const auLoin = (X, Y, d) => { const f = z => { const a = [X / W * 2 - 1, 1 - Y / H * 2, z, 1], o = [0, 1, 2, 3].map(r => a.reduce((s, v, c) => s + cam.VI[c * 4 + r] * v, 0)); return o.slice(0, 3).map(v => v / o[3]); }, a = cam.P, q = f(1), v = q.map((k, i) => k - a[i]), l = Math.hypot(...v); return v.map((k, i) => a[i] + k / l * d); };

  /* Le nom, en distance au bord des lettres : net à toutes les tailles, avec une petite image. */
  const nom={t:tex(),N:[0,0,.5,1],h:1,on:0,x:0,vu:1,sdf:null};
  const ecrisNom=()=>{
    const w=coarse?512:1024,h=w/4,[c,x]=toile(w,h),mot='SEYID',f=k=>`700 ${k}px Geist,Inter,system-ui,sans-serif`;let k=h*1.18;x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textBaseline='alphabetic';x.font=f(k);
    const e=k*.035,L=[...mot].map(l=>x.measureText(l)),T0=L.reduce((s,m)=>s+m.width,0)+e*(mot.length-1),q=Math.min(1,w*.95/T0,h*.90/L[1].actualBoundingBoxAscent);k*=q;x.font=f(k);
    let X=(w-T0*q)/2;const Y=(h+L[1].actualBoundingBoxAscent*q)/2;[...mot].forEach((l,i)=>{x.fillText(l,X,Y);X+=(L[i].width+e)*q;});
    /* distance exacte au bord : deux passes (lignes, puis colonnes) sur l'intérieur et sur l'extérieur */
    const p=x.getImageData(0,0,w,h).data,n=w*h,M=1e9,A=new Float32Array(n),B=new Float32Array(n);for(let i=0;i<n;i++){const v=p[i*4]/255;A[i]=v>=1?0:v<=0?M:Math.max(0,.5-v)**2;B[i]=v>=1?M:v<=0?0:Math.max(0,v-.5)**2;}
    const D=(g,o,s,m)=>{const r=new Float32Array(m),v=new Int32Array(m),z=new Float32Array(m+1);for(let i=0;i<m;i++)r[i]=g[o+i*s];let j=0;v[0]=0;z[0]=-M;z[1]=M;for(let i=1;i<m;i++){let t;do{t=(r[i]+i*i-r[v[j]]-v[j]*v[j])/(2*i-2*v[j]);}while(t<=z[j]&&--j>-1);j++;v[j]=i;z[j]=t;z[j+1]=M;}for(let i=0,q=0;i<m;i++){while(z[q+1]<i)q++;g[o+i*s]=(i-v[q])**2+r[v[q]];}};
    for(const g of [A,B]){for(let i=0;i<w;i++)D(g,i,w,h);for(let i=0;i<h;i++)D(g,i*w,1,w);}
    const o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=clamp(.5+(Math.sqrt(B[i])-Math.sqrt(A[i]))/w/.0625)*255;
    nom.sdf={o,w,h};gl.bindTexture(gl.TEXTURE_2D,nom.t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,w,h,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,o);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    nom.la=T0*q/w;nom.ha=L[1].actualBoundingBoxAscent*q/h;
  };
  ecrisNom();
  const poseNom=(now,dt,st)=>{
    /* le nom et le visage occupent la place libre entre le haut de l'écran et le texte ; u = un pixel de l'écran, dans le décor */
    const plat=haut&&W>H*1.25,u=2*(repere[2]-.5)*Math.tan((haut?27:21)*Math.PI/180)/H,pied=plat?H*.93:ouvre.t-(haut?clamp(H*.022,10,24):clamp(H*.045,22,46)),cime=plat?H*.12:haut?64:clamp(H*.055,40,64),
      place=Math.max(120,pied-cime)*u,h=Math.min(place*1.02,plat?W*u*.44:haut?W*u*.97:15),l=plat?W*u*.44:haut?W*u*.96:Math.min(W*u*.80,34),x0=plat?W*u*.23+repere[0]*.2:haut?.1:-.2,but=drawing?0:1-ss(.55,.98,pos);
    nom.on=st?but:Math.abs(but-nom.on)<.004?but:mix(nom.on,but,1-Math.exp(-dt*(drawing?7:16)));nom.h=l/4;const y0=sol(x0,.5)+.1;pixels.F[0]=x0-.004*h;pixels.F[1]=y0+h/2;pixels.F[2]=.5;pixels.F[3]=h;
    nom.N=[x0,y0+h*.47,.5,l];ouvre.y=y0+u*(pied-H/2*(haut?.78:1));nom.x=mix(nom.x,ax,st?1:1-Math.exp(-dt*5));nom.vu=st?+!drawing:mix(nom.vu,+!drawing,1-Math.exp(-dt*4.5));
  };
  /* L'ouverture : chaque grain est un pixel en trois dimensions. Ils sortent du sable et écrivent SEYID, le regard de Seyid dans les lettres ;
     puis ils s'envolent et recomposent son visage. Après la première révélation, seul un clic relance la transition. */
  const pixels=(()=>{
    const img=$('.dz-ph'),t=tex(),CN=coarse?92:150,CF=coarse?46:62,F=[0,0,.5,10],V=[0,0,0,0],G=8;let b=null,ix2=null,n=0,al=null,pret=false,k=0,but=0,quand=0,intr=0,onX=0,onY=0,doigt=0,rx=0,ry=0;
    const hasard=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647;})();
    /* une case par pixel : celles du nom (dans l'image du nom), celles du visage (dans la photo), triées de gauche à droite et mariées deux à deux */
    const batir=()=>{
      if(!al||!nom.sdf)return;const {o,w,h}=nom.sdf,A=[],B=[];
      for(let j=0;j<CN/4;j++)for(let i=0;i<CN;i++){let v=0;for(const [p,q] of [[.5,.5],[.12,.12],[.88,.12],[.12,.88],[.88,.88]])v=Math.max(v,o[Math.min(h-1,(j+q)*4/CN*h|0)*w+Math.min(w-1,(i+p)/CN*w|0)]||0);if(v>124)A.push([(i+.5)/CN,(j+.5)*4/CN]);}
      for(let j=0;j<CF;j++)for(let i=0;i<CF;i++){let v=0;for(const [p,q] of [[.5,.5],[.12,.12],[.88,.12],[.12,.88],[.88,.88]])v=Math.max(v,al[Math.min(199,(j+q)/CF*200|0)*200+Math.min(199,(i+p)/CF*200|0)]);if(v>100)B.push([(i+.5)/CF,(j+.5)/CF]);}
      const tri=l=>l.map(p=>[p,p[0]+(hasard()-.5)*.16]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);let a=tri(A),c=tri(B);const N=Math.max(a.length,c.length),plein=l=>Array.from({length:N},(_,i)=>{const j=i*l.length/N|0,neuf=!i||(i-1)*l.length/N>>0!==j;return neuf?l[j]:[-1-l[j][0],l[j][1]];});a=plein(a);c=plein(c);n=N;
      const C=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]],D=new Float32Array(N*24*13),I=new Uint32Array(N*36);let d=0,e=0;
      for(let i=0;i<N;i++){const r=[hasard(),hasard(),hasard()];C.forEach((q,f)=>{const s=i*24+f*4;for(const [u,v] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){const p=q[2]?[u*q[2],v,q[2]/2]:q[0]?[q[0]/2,v,-u*q[0]]:[u,q[1]/2,-v*q[1]];D.set([...p,...q,...a[i],...c[i],...r],d);d+=13;}I.set([s,s+1,s+2,s,s+2,s+3],e);e+=6;});}
      if(b){gl.deleteBuffer(b);gl.deleteBuffer(ix2);}b=vbo(D);ix2=vbo(I,gl.ELEMENT_ARRAY_BUFFER);pret=true;vit();
    };
    const charge=()=>{if(!img.naturalWidth)return;const [c,x]=toile(200,200);x.drawImage(img,0,0,200,200);const d=x.getImageData(0,0,200,200).data;al=new Uint8Array(40000);for(let i=0;i<40000;i++)al[i]=d[i*4+3];
      gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);for(const [a,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);batir();};
    /* le point du plan du nom qui se trouve sous le pointeur */
    const plan=(X,Y)=>{if(!cam.VI)return null;const f=z=>{const a=[X/W*2-1,1-Y/H*2,z,1],o=[0,1,2,3].map(r=>a.reduce((s,v,c)=>s+cam.VI[c*4+r]*v,0));return o.slice(0,3).map(v=>v/o[3]);},a=f(-1),c=f(1),q=(nom.N[2]-a[2])/(c[2]-a[2]);return[a[0]+(c[0]-a[0])*q,a[1]+(c[1]-a[1])*q];};
    const bascule=(x,y)=>{V[0]=x;V[1]=y;but=1-but;quand=Infinity;vit();};
    return {
      F,batir,get enCours(){return pret&&nom.on>.02&&(intr<1||k!==but);},get visage(){return k;},
      charge(){if(!img)return;if(img.complete&&img.naturalWidth)setTimeout(charge);else img.addEventListener('load',charge,{once:true});},
      go(){bascule(rx,ry);},
      bouge(now,dt,st){
        if(!pret)return;const vu=nom.on>.02;
        if(st){intr=1;k=but=1;}
        else{
          if(vu&&(intro>.06||pos>.05))intr=Math.min(1,intr+dt/(pos>.1?.8:2.6));if(!vu&&pos>1){k=but=0;quand=0;}
          if(intr>=1&&!quand)quand=now+1200;if(quand&&now>quand&&intr>=1&&pos<.3&&vu)bascule(nom.N[0],nom.N[1]);
          k=but>k?Math.min(but,k+dt/1.85):Math.max(but,k-dt/1.85);
        }
        const p=!coarse&&!st&&now-repos<5000?plan((mx+1)/2*W,(my+1)/2*H):null;doigt=mix(doigt,p&&pos<.3&&(mx||my)?1:0,1-Math.exp(-dt*4));if(p){onX=mix(onX,p[0],1-Math.exp(-dt*9));onY=mix(onY,p[1],1-Math.exp(-dt*9));}
      },
      dessine(){
        if(!pret||nom.on<.01||intr<=0||cam.P[2]<nom.N[2]+1)return;const q=clamp(pos*1.45),l=nom.N[3];
        gl.depthMask(true);gl.useProgram(Px.p);gl.uniformMatrix4fv(Px.u.VP,false,cam.VP);gl.uniform4f(Px.u.N,...nom.N);gl.uniform4f(Px.u.F,...F);gl.uniform4f(Px.u.S,l/CN,F[3]/CF,1/CN,1/CF);gl.uniform4f(Px.u.K,k,V[0],V[1],intr);gl.uniform4f(Px.u.P,onX,onY,doigt,nom.on);gl.uniform4f(Px.u.Z,calme()?0:q*q,calme()?0:1,nom.x*.014,-ay*.008);gl.uniform1f(Px.u.T,calme()?3:T);gl.uniform1f(Px.u.J,J);
        unite(0,nom.t,Px.u.tn);unite(1,t,Px.u.tp);attr(Px,b,[['c',3,0],['n',3,3],['a',2,6],['b',2,8],['r',3,10]],13);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ix2);gl.drawElements(gl.TRIANGLES,n*36,gl.UNSIGNED_INT,0);fin(Px);gl.depthMask(false);
      },
      sous(X,Y){if(!pret||nom.on<.9||intr<1||drawing||!cam.VP)return false;const f=k>.5,c=f?[F[0],F[1],F[2]]:nom.N,x=f?F[3]*.29:nom.N[3]*nom.la/2,y=f?F[3]*.46:nom.h*nom.ha*.55,a=ecran([c[0]-x,c[1]+y,c[2]]),d=ecran([c[0]+x,c[1]-y,c[2]]);if(!(a[2]>0&&X>a[0]&&X<d[0]&&Y>a[1]&&Y<d[1]))return false;const p=plan(X,Y);rx=p[0];ry=p[1];return true;}
    };
  })();
  /* « Même dans le désert, il y a des bugs » : des scarabées de verre noir marchent sur la dune ; on les corrige en les touchant.
     Un seul maillage : corps, tête, pattes, antennes. q : 0 verre ou 1 lumière, décalage du pas, amplitude (0 à la hanche, 1 au pied). */
  const iBug = etapes.findIndex(e => e.k === 'bugs');
  const insectes = (() => {
    const V = [], met = (p, n, q) => V.push(...p, ...n, ...q);
    const galet = (c, r, bas, la, lo, sorte = 0) => { const P = (i, j) => { const u = mix(bas, Math.PI / 2, i / la), v = j / lo * TAU, n = [Math.cos(u) * Math.cos(v), S(u), Math.cos(u) * S(v)], m = n.map((k, w) => k / r[w]), l = Math.hypot(...m); return [n.map((k, w) => c[w] + k * r[w]), m.map(k => k / l)]; };
      for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const [p, n] = P(i + a, j + b); met(p, n, [sorte, 0, 0]); } };
    const tige = (a, b, r, qa, qb) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), u = d.map(v => v / l), s = Math.abs(u[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]], k = Math.hypot(...x), e = x.map(v => v / k), f = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]];
      for (let i = 0; i < 3; i++) { const o = w => { const t = (i + w) / 3 * TAU; return e.map((v, j) => (v * Math.cos(t) + f[j] * S(t)) * r); }, A = o(0), B = o(1), q = (p, w) => p.map((v, j) => v + w[j]); for (const [p, w, z] of [[a, A, qa], [b, A, qb], [b, B, qb], [a, A, qa], [b, B, qb], [a, B, qa]]) met(q(p, w), w.map(v => v / r), z); } };
    const f = coarse ? 1 : 1.5; galet([-.28, .22, 0], [1.22, .74, .88], -.25, 9 * f | 0, 24 * f | 0); galet([.86, .24, 0], [.46, .50, .66], -.25, 6 * f | 0, 18 * f | 0); galet([1.30, .22, 0], [.34, .30, .40], -.3, 5 * f | 0, 14 * f | 0);
    [[.78, 1.50, 1.95], [.10, .10, -.10], [-.62, -1.25, -1.95]].forEach(([h, g, p], i) => [-1, 1].forEach(c => { const ph = ((i + (c > 0 ? 1 : 0)) % 2) * Math.PI; tige([h, .22, c * .62], [g, .74, c * (1.20 + (i === 1 ? .16 : 0))], .050, [1, ph, 0], [1, ph, .55]); tige([g, .74, c * (1.20 + (i === 1 ? .16 : 0))], [p, .03, c * (1.62 + (i === 1 ? .26 : 0))], .042, [1, ph, .55], [1, ph, 1]); }));
    [-1, 1].forEach(c => { tige([1.5, .38, c * .18], [1.92, .74, c * .46], .030, [1, 0, 0], [1, 0, 0]); tige([1.92, .74, c * .46], [2.34, .66, c * .80], .026, [1, 0, 0], [1, 0, 0]); galet([2.36, .66, c * .82], [.07, .07, .07], -Math.PI / 2, 4, 8, 1); });
    const b = vbo(new Float32Array(V)), n = V.length / 9;
    const Zb = -250, cx = () => chemin(Zb), aire = () => haut ? [-4.2, 4.2, -5.5, 5] : [-4.6, 9.6, -7.5, 6.5], h = (x, z) => Math.max(0, sol(x, z)), hasard = () => { const a = aire(); return [cx() + mix(a[0], a[1], Math.random()), Zb + mix(a[2], a[3], Math.random())]; };
    /* places de départ : lisibles, jamais l'une sur l'autre */
    const DEP = [[.56, .60], [.24, .20], [.86, .34], [.12, .78], [.70, .06]], place = i => { const a = aire(), [u, v] = DEP[i % DEP.length]; return [cx() + mix(a[0], a[1], u), Zb + mix(a[2], a[3], v)]; };
    let souris = null; const vus = () => iBug < 0 ? 0 : calme() ? +(Math.round(pos) === iBug) : clamp(2.2 - Math.abs(pos - iBug) * 2.6);
    const bouge = (now, dt) => {
      const st = calme(); if (!vus()) return;
      chasse.l.forEach(o => {
        if (!o.pose || o.haut !== haut) { [o.x, o.z] = place(o.i); o.a ??= o.i * 2.1 + 2.6; o.haut = haut; o.pose = true; o.pas = 0; o.suite = []; o.but = hasard(); o.pause = 0; o.s = (o.i ? 1.05 : 1.45) * (haut ? .92 : 1); if (o.at === null) o.at = now; }
        if (o.fin || st) return; const t = now - o.at; if (t < 700) return;
        let d = [o.but[0] - o.x, o.but[1] - o.z], v = 1.5; const l = Math.hypot(...d);
        if (souris) { const e = [o.x - souris[0], o.z - souris[1]], m = Math.hypot(...e); if (m < 3.4 && m > .01) { d = e; v = 2.4; o.pause = 0; } }
        const A = aire(); if (l < .8) { o.but = hasard(); o.pause = now + 500 + Math.random() * 1300; }
        if (o.x < cx() + A[0] - .6 || o.x > cx() + A[1] + .6 || o.z < Zb + A[2] - .6 || o.z > Zb + A[3] + .6) { d = [cx() + (A[0] + A[1]) / 2 - o.x, Zb + (A[2] + A[3]) / 2 - o.z]; o.pause = 0; }
        chasse.l.forEach(q => { if (q === o || q.fin || !q.pose) return; const e = [o.x - q.x, o.z - q.z], m = Math.hypot(...e); if (m < 3.6 && m > .01) d = d.map((k, i) => k + e[i] / m * 9); });
        if (now < o.pause) v = 0; o.v = mix(o.v || 0, v, 1 - Math.exp(-dt * 5)); const vers = Math.atan2(d[1], d[0]), w = Math.atan2(S(vers - o.a), Math.cos(vers - o.a)); o.a += clamp(w, -1, 1) * dt * 2.6 * Math.min(1, o.v); o.x += Math.cos(o.a) * o.v * dt; o.z += S(o.a) * o.v * dt; o.pas += o.v * dt * 5.4;
        const p = o.suite[0]; if (!p || Math.hypot(p[0] - o.x, p[2] - o.z) > .22) { o.suite.unshift([o.x, h(o.x, o.z) + .07, o.z]); o.suite.length > 26 && o.suite.pop(); }
      });
    };
    const etat = o => { const st = calme(), now = performance.now(), t = clamp((now - o.at) / 800), f = o.fin ? clamp((now - o.fin) / 1250) : 0; o.y = h(o.x, o.z) - (st ? 0 : (1 - lisse(t)) * 1.5 * o.s) + f * f * 17; o.k = o.s * (1 - ss(.55, 1, f)); o.X = o.x + f * f * 5 * Math.cos(o.a); o.Zz = o.z - f * f * 9; o.f = f; return o; };
    return {
      bouge, vus, liste: () => vus() > .02 ? chasse.l.filter(o => o.pose) : [],
      pointe(X, Y) { souris = null; if (X === null || calme() || vus() < .6 || !cam.VI) return; const p = point(X, Y); souris = p; },
      dessine() {
        const L = this.liste(); if (!L.length) return; gl.useProgram(Sc.p); gl.uniformMatrix4fv(Sc.u.VP, false, cam.VP); gl.uniform1f(Sc.u.J, J); gl.uniform1f(Sc.u.T, T); gl.uniform3fv(Sc.u.C, cam.P); attr(Sc, b, [['p', 3, 0], ['n', 3, 3], ['q', 3, 6]], 9);
        L.map(etat).forEach(o => { if (o.k < .02) return; gl.uniform4f(Sc.u.M, o.X, o.y, o.Zz, o.k); gl.uniform4f(Sc.u.D, Math.cos(o.a), S(o.a), o.pas + (o.fin ? T * 30 : 0), o === chasse.vise ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, n); }); fin(Sc);
      },
      lueurs() {
        const F = Math.min(1, vus()); this.liste().forEach(o => { if (calme()) return; if (!o.fin && o.suite.length > 3) { const l = o.suite.slice().reverse(); l.push([o.x, h(o.x, o.z) + .07, o.z]); trainee(l, .13, .62 * F); }
          if (o.fin && o.f < 1) { const q = i => { const f = clamp(o.f - i * .028), g = f * f; return [o.x + g * 5 * Math.cos(o.a), h(o.x, o.z) + g * 17 + .5, o.z - g * 9]; }; trainee([...Array(12)].map((_, i) => q(11 - i)), .30, F * (1 - o.f * .6)); eclat([o.x, h(o.x, o.z) + .3, o.z], 3.4 * (1 - o.f), Math.exp(-o.f * 7)); } });
      },
      /* l'étiquette suit son bug ; toucher l'un ou l'autre le corrige */
      etiquettes() { this.liste().forEach(o => { if (o.fin) return; const p = ecran([o.x, h(o.x, o.z) + 1.55 * o.s, o.z]), w = o.el.offsetWidth / 2 + 6; o.el.style.visibility = p[2] > 0 && p[1] > 0 && p[1] < H - 8 ? '' : 'hidden'; o.el.style.transform = `translate(${clamp(p[0], w, W - w).toFixed(1)}px,${clamp(p[1], 0, H - 8).toFixed(1)}px) translate(-50%,-100%)`; }); },
      sous(X, Y) { if (vus() < .8) return null; let m = 1, r = null; const f = H / 2 / Math.tan((haut ? 54 : 42) * Math.PI / 360); this.liste().forEach(o => { if (o.fin) return; const [x, y, w] = ecran([o.x, h(o.x, o.z) + .4, o.z]), k = Math.hypot(X - x, (Y - y) * 1.25) / Math.max(30, f / w * o.s * 1.9); if (k < m) { m = k; r = o; } }); return r; }
    };
  })();

  /* « Vous voyez un écran. Je fais tout ce qu'il y a dessous. » : un Mac et un iPhone (de vrais éléments de la page, js/appareils.js) posés dans le décor ;
     sous eux, un serveur et une base de données sortent de terre. Chaque requête descend les étages, puis remonte avec la réponse. */
  const iPile = etapes.findIndex(e => e.k === 'pile');
  const etages = (() => {
    const Z = Z4, X = chemin(Z), XM = X - 1.3, XT = X + 6.55, V = [], lots = [], TOIT = 4.5, met = (p, n, q) => V.push(...p, ...n, ...q);
    /* un prisme couché : contour arrondi, dessus, dessous et tour ; m = matière du tour */
    const contour = (l, h, r, n = 9) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], q) => Array.from({ length: n }, (_, i) => { const t = (q + i / (n - 1)) * Math.PI / 2; return [a * (l / 2 - r) + Math.cos(t) * r, b * (h / 2 - r) + S(t) * r, Math.cos(t), S(t)]; }));
    const prisme = (C, e, m, y0, dz) => { let p = 0; C.forEach((c, i) => { const d = C[(i + 1) % C.length], s = p, f = p += Math.hypot(d[0] - c[0], d[1] - c[1]); for (const [k, w] of [[c, 0], [d, 0], [d, 1], [c, 0], [d, 1], [c, 1]]) met([k[0], y0 + w * e, k[1] + dz], [k[2], 0, k[3]], [m, k === c ? s : f, w]);
      for (const [y, z] of [[y0 + e, 1], [y0, -1]]) for (const [v, b] of [[[0, 0], 0], [c, 1], [d, 1]]) met([v[0], y, v[1] + dz], [0, z, 0], [0, b, 0]); }); };
    const lot = f => { const d = V.length / 9; f(); lots.push([d, V.length / 9 - d]); };
    lot(() => prisme(contour(13.5, 6, .5), 1.2, 3, TOIT - 1.2, 1.4));
    lot(() => { const nb = coarse ? 40 : 64, c = Array.from({ length: nb }, (_, i) => { const t = i / nb * TAU; return [Math.cos(t) * 2.7, S(t) * 2.7, Math.cos(t), S(t)]; }); for (let i = 0; i < 3; i++) prisme(c, .74, 4, .22 + i * .90, 1.2); });
    const b = vbo(new Float32Array(V)), els = [...document.querySelectorAll('.etages li')], cadre = $('.postes'), vols = [], chaud = [0, 0], G = [0, 0], KM = 12.8 / 960, KT = 3.7 / 340;
    let r = 0, arrive = 0, montre = false;
    const la = () => iPile < 0 ? 0 : calme() ? +(Math.round(pos) === iPile) : clamp(1.9 - Math.abs(pos - iPile) * 2.4), fuite = () => (1 - Math.min(1, la())) * 6, base = () => Math.max(0, sol(X, Z)) - (TOIT - .06) * (1 - r) - fuite(), bat = i => calme() ? 0 : S(T * .8 + i * 1.7) * .05;
    const P = window.POSTES, chauffe = i => { chaud[i] = 1; setTimeout(() => { chaud[i] = 0; vit(); }, 200); };
    /* du décor à la page : la matrice CSS qui pose un élément de w × h pixels au point C (milieu de son bord bas), tourné de a, un pixel valant k */
    const matrice = (C, k, a, w, h) => {
      const m = cam.VP, c = Math.cos(a) * k, s = S(a) * k, O = [C[0] - c * w / 2, C[1] + k * h, C[2] + s * w / 2], col = (v, q) => { const g = [0, 1, 2, 3].map(i => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i] * q); return [(g[0] + g[3]) * W / 2, (g[3] - g[1]) * H / 2, -g[2] * 9000, g[3]]; };
      const R = [col([c, 0, -s], 0), col([0, -k, 0], 0), col([s, 0, c], 0), col(O, 1)], n = R[3][3] + R[0][3] * w / 2 + R[1][3] * h / 2; return n > 1 ? R.flat().map(v => v / n) : null;
    };
    const pose3 = (d, C, k, a, w, h, dt) => {   /* agrandi, l'appareil quitte sa place et vient à plat au milieu de l'écran */
      const but = +d.grand; d.k = calme() ? but : Math.abs(but - d.k) < .002 ? but : mix(d.k, but, 1 - Math.exp(-dt * 9)); const A1 = matrice(C, k, a, w, h); if (!A1) return false; const g = d.kg || 1, hb = d.genre === 'mac' ? h + 20 : h, B1 = [g, 0, 0, 0, 0, g, 0, 0, 0, 0, g, 0, (W - g * w) / 2, ((window.visualViewport?.height || H) - g * hb) / 2 + (H < 480 ? 0 : d.genre === 'mac' ? 22 : 20), 0, 1], q = lisse(d.k);
      d.el.style.transform = `matrix3d(${A1.map((v, i) => +mix(v, B1[i], q).toFixed(7)).join()})`; const e = Math.hypot(A1[0] - A1[3] * W / 2, A1[1] - A1[3] * H / 2); if (!d.ke || Math.abs(e / d.ke - 1) > .06 && r === 1 && !fuite()) { d.ke = e; P.taille(d); } return true;
    };
    return {
      X, Z, la, vols, get r() { return r; }, get vif() { return vols.length > 0 || r > 0 && r < 1 || !!P && [P.mac, P.tel].some(d => d.k !== +d.grand); },
      /* une requête : elle part de l'appareil touché, traverse le serveur, va à la base et revient. Renvoie sa durée, en secondes. */
      requete(k, tel) { if (k === 2) { chauffe(1); vit(); return 0; } if (calme() || la() < .5) return 0; const v = { at: performance.now(), tel }; vols.push(v); [[230, 0], [470, 1], [700, 0]].forEach(([t, i]) => setTimeout(() => chauffe(i), t)); setTimeout(() => { vols.splice(vols.indexOf(v), 1); vit(); }, 960); vit(); return .92; },
      bouge(now, dt) {
        const st = calme(), ici = Math.abs(pos - iPile) < .34; if (P && !ici && (P.mac.grand || P.tel.grand)) P.grandir(null); if (!la()) { arrive = 0; r = 0; return; } if (ici && !arrive) arrive = now;
        if (ici && apercu === null && P?.attente) P.affiche();
        if (st) r = 1; else if (arrive && now - arrive > 350 && r < 1) { if (!r) onde = [XM, Z + 1, T]; r = Math.min(1, r + dt / 1.9 * (.4 + 1.2 * S(Math.PI * clamp(r + .12)))); }
        [0, 1].forEach(i => { G[i] = mix(G[i], chaud[i], 1 - Math.exp(-dt * (chaud[i] ? 18 : 5))); }); this.dt = dt;
      },
      dessine() {
        if (!la()) return; gl.useProgram(Et.p); gl.uniformMatrix4fv(Et.u.VP, false, cam.VP); gl.uniform1f(Et.u.J, J); gl.uniform1f(Et.u.T, calme() ? 1 : T); gl.uniform3fv(Et.u.C, cam.P); attr(Et, b, [['p', 3, 0], ['n', 3, 3], ['q', 3, 6]], 9);
        lots.forEach(([d, n], i) => { gl.uniform4f(Et.u.M, XM, base() + (i ? 0 : bat(0)), Z, 1); gl.uniform4f(Et.u.D, 1, 0, G[i], 0); gl.drawArrays(gl.TRIANGLES, d, n); }); fin(Et);
      },
      /* deux fils relient le serveur à la base, un autre part vers l'iPhone ; la requête les suit */
      lueurs() {
        const f = Math.min(1, la()); if (!f) return; const y = base(), t = y + TOIT + bat(0), av = Z + 4.5, fil = [...Array(14)].map((_, i) => { const u = i / 13; return [mix(XM + 6.5, XT, lisse(u)), mix(t - .5, t + .9, u) - S(Math.PI * u) * 1.1, mix(Z + 2, Z + 2.2, u)]; });
        [-1.7, 1.7].forEach(x => trainee([[XM + x, y + 2.7, Z + 3], [XM + x, t - 1.1, Z + 3]], .09, .8 * f * r)); if (P) trainee(fil, .08, .7 * f * ss(.7, 1, r)); if (calme()) return;
        const trajet = v => { const a = v.tel ? [[XT, t + .9, Z + 2.2], [XM + 6.6, t - .5, av - 1]] : [[XM, t + .1, av], [XM, t - .4, av]], m = [XM + 1.7, t - .7, av], bs = [XM + 1.7, y + 1.7, Z + 3.95]; return [...a, m, bs, m, ...a.slice().reverse()]; };
        vols.forEach(v => { const e = (performance.now() - v.at) / 920, p = trajet(v), n = p.length - 1, q = i => { const u = clamp(e - i * .012) * n, j = Math.min(n - 1, Math.floor(u)); return p[j].map((k, w) => mix(k, p[j + 1][w], u - j)); }; trainee([...Array(9)].map((_, i) => q(8 - i)), .30, f); eclat(q(0), 1.7, f); });
      },
      lumiere() { return [XM, Z + 4.2, 6.4, Math.min(1, la()) * (.26 + .5 * Math.max(...G))]; },
      jet(grains) { const q = r * (1 - r) * 4; if (q < .03) return; gl.uniform4f(Gr.u.Q, XM, Z + 1.4, 6.6, 3.6); gl.uniform4f(Gr.u.Z, q, dpr * 1.3, 0, 0); grains(bG, 1, nD); },
      etiquettes() {
        const f = la(), dt = this.dt || .016; if (cadre && montre !== f > 0) { montre = f > 0; cadre.style.visibility = montre ? 'visible' : ''; } if (!f) return;
        const y = base(), t = y + TOIT, st = calme();
        if (P) {
          const o = ss(.42, 1, r), C = [XM, t + .29 + bat(0), Z - 1.1], g = lisse(P.mac.k); cadre.style.opacity = f < .7 ? ss(.08, .7, f).toFixed(2) : ''; pose3(P.mac, C, KM, 0, 960, 620, dt); P.mac.lid.style.transform = `rotateX(${mix(mix(-89.5, 7, o), 0, g).toFixed(2)}deg)`;
          const q = P.tel.grand || P.tel.k > 0 ? 1 : ss(.55, 1, r); P.tel.el.style.visibility = q ? '' : 'hidden'; if (q) pose3(P.tel, [XT, t + .75 + bat(1) * 3 - (1 - q) * 3, Z + 2.2], KT * mix(.05, 1, q), -.20 + (1 - q) * 3 + (st ? 0 : ax * .06), 340, 700, dt);
        }
        const debout = haut && W <= H * 1.25; els.forEach((e, i) => { const p = ecran([[XM, t + 8.75, Z - 1.4], [XM - 6.4, t - 1.42 + bat(0), Z + 4.4], [XM + 3.1, y + 1.4, Z + 1.2]][i]); if (!i && debout && p[1] < 76) p[0] = Math.max(p[0], 76 + e.offsetWidth / 2); if (i === 1 && debout) p[0] = Math.max(6, Math.min(p[0], ecran([XM - 2.8, y + 1.4, Z + 1.2])[0] - e.offsetWidth - 6)); const v = ss(.55 + i * .12, .8 + i * .1, r) * Math.min(1, f); e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(${['-50%,-100%', '0,0', '0,-50%'][i]})`; e.style.opacity = v.toFixed(2); });
      }
    };
  })();

  /* Les compétences : des tuiles de verre sortent de la tour, à la hauteur éclairée, et viennent flotter devant le visiteur.
     Leur place est calculée une fois, dans le décor, à partir de l'espace libre à l'écran. Changer de domaine les fait retomber. */
  const gravures = {};
  const LIEU = Object.fromEntries(['savoir', 'term'].map(k => [k, { k, i: etapes.findIndex(e => e.k === k), l: [], on: -1, file: k === 'term' }])), dim = { W: 0, H: 0 };
  const roche = (x, w, h) => {   /* une tuile de verre noir : un reflet en biais, un bord allumé */
    const f = (...c) => { const g = x.createLinearGradient(0, 0, w * .55, h); c.forEach(([k, v]) => g.addColorStop(k, v)); return g; };
    x.fillStyle = f([0, '#1c3f96'], [.34, '#0b1c4e'], [1, '#050b24']); x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(150,196,255,.10)'; x.beginPath(); x.moveTo(w * .06, 0); x.lineTo(w * .40, 0); x.lineTo(w * .16, h); x.lineTo(-w * .18, h); x.fill();
    x.strokeStyle = f([0, '#d6e8ff'], [.5, '#4f93ff'], [1, '#2358c8']); x.lineWidth = 9; x.strokeRect(14, 14, w - 28, h - 28);
  };
  const mot3 = (x, n, cx, cy, kMax, large) => { let k = kMax + 4; do { k -= 4; x.font = `700 ${k}px Geist,Inter,system-ui,sans-serif`; } while (k > 40 && x.measureText(n).width > large); x.textAlign = 'center'; x.textBaseline = 'middle'; const g = (dx, dy, f) => { x.fillStyle = f; x.fillText(n, cx + dx, cy + dy, large + 20); }; g(-2, -4, 'rgba(6,10,32,.85)'); g(2, 3, 'rgba(190,210,255,.35)'); g(0, 0, '#ffffff'); };
  const graverPierre = (n, sous) => {
    const cle = n + '|' + (sous || ''); if (gravures[cle]) return gravures[cle]; const t = tex(), [c, x] = toile(512, 256); x.scale(512 / 690, 1); roche(x, 690, 256);
    if (sous) { mot3(x, n, 345, 104, 104, 610); x.globalAlpha = .92; mot3(x, sous, 345, 194, 56, 560); x.globalAlpha = 1; } else mot3(x, n, 345, 134, 100, 600); pose(t, c); return gravures[cle] = t;
  };
  lancePierres = (k, noms) => {
    const Z = LIEU[k]; dim.W = innerWidth; dim.H = innerHeight; const now = performance.now(); Z.l.forEach(q => { if (!q.fin) q.fin = now + al() * 160; }); if (!noms.length || Z.i < 0) { vit(); return false; }
    const garder = Z.l.filter(q => q.fin && now - q.fin < 1300), base = { lieu: Z, fin: 0, h: 0 };
    if (aMesurer || !W) mesure(); const garde = [pos, ax, ay]; pos = Z.i; ax = ay = 0; vise(); const VI = cam.VI, P = cam.P, F = cam.F; [pos, ax, ay] = garde; if (pos >= 0) vise();
    /* la place libre : au-dessus du texte sur un téléphone, à côté sur un grand écran */
    const R = 2.7, sec = etapes[Z.i].e, blocs = Z.file ? [sec.querySelector('#icB')] : [sec.querySelector('.dz-t')], bloc = blocs[0].getBoundingClientRect(), n = noms.length;
    const dessous = parseFloat(getComputedStyle(sec.querySelector('.dz-c')).paddingBottom) || 26;   /* barre de Safari comprise */
    const bas = Z.file ? bloc.height + sec.querySelector('.dz-c>.dz-b').getBoundingClientRect().height + dessous + 34 : bloc.height + (haut ? dessous : 26), z = Z.file ? { x0: W * .06, x1: W * .94, y0: 66, y1: H - Math.min(H * .84, bas) - 6 } : haut ? { x0: 14, x1: W - 14, y0: 74, y1: H - Math.min(H * .78, bas) - 16 } : { x0: W * .50, x1: W * .955, y0: H * .15, y1: H * .66 }; if (z.y1 - z.y0 < (Z.file ? 56 : 118)) { Z.l = garder; vit(); return false; }
    let col = n < 4 ? Math.min(n, 2) : n === 4 ? 2 : 3; const ec = haut ? 9 : 20;
    const lig = Math.ceil(n / col), max = haut ? Math.min(250, W * .44) : 270, l = Z.file ? Math.min((z.y1 - z.y0) * .62 * R, haut ? W * .52 : 300) : Math.min((z.x1 - z.x0 - ec * (col - 1)) / col, ((z.y1 - z.y0 - ec * (lig - 1)) / lig) * R, max), h = l / R, d = haut ? 25 : 27, u = 2 * d * Math.tan((haut ? 54 : 42) * Math.PI / 360) / H, lace = Math.atan2(F[0], -F[2]);
    const X0 = (z.x0 + z.x1) / 2, Y0 = haut && !Z.file ? z.y1 - (lig * h + (lig - 1) * ec) / 2 - Math.max(0, (z.y1 - z.y0 - lig * h - (lig - 1) * ec) * .38) : (z.y0 + z.y1) / 2;
    const monde = (x, y, dd) => { const a = [x / W * 2 - 1, 1 - y / H * 2, 1, 1], o = [0, 1, 2, 3].map(q => a.reduce((s, v, c) => s + VI[c * 4 + q] * v, 0)), ra = P.map((v, q) => o[q] / o[3] - v), av = ra.reduce((s, v, q) => s + v * F[q], 0); return P.map((v, q) => v + ra[q] * dd / av); };
    const T0 = k === 'savoir' ? () => [chemin(-558) + 1.5, 17.4 - domaine * 2.5, -551.3] : i => monde(X0 + (i - n / 2) * 40, H * .55, 90);
    if (Z.file) { Z.pas = (haut ? .80 : .86) * l + ec; Z.monde = monde; Z.X0 = X0; Z.Y0 = Y0; Z.d = d; Z.sens = 1; Z.cote = haut ? 1.3 : 3.3; Z.vu = Math.max(0, Z.on); }
    Z.l = garder.concat(noms.map((o, i) => {
      const r = Math.floor(i / col), nb = Math.min(col, n - r * col), kk = i % col, x = X0 + (kk - (nb - 1) / 2) * (l + ec) + (r % 2 && nb === col && !haut ? l * .10 : 0), y = Y0 + (r - (lig - 1) / 2) * (h + ec);
      return { ...base, t: graverPierre(o.n), m: mail.pierre, R, go: o.go, i, de: T0(i), a: monde(x, y, d), s: l / R * u, ry: -lace - (Z.file ? 0 : Math.atan2(x / W * 2 - 1, 1) * (haut ? .10 : .34)) + (al() - .5) * .12, rx: -Math.asin(F[1]) + (al() - .5) * .07, rz: (al() - .5) * .07, at: now + 160 + i * 95, ph: al() * 6.3 };
    })); vit(); return true;
  };
  remesurer = () => { aMesurer = true; vit(); };
  let survol = null, trait = null; marquePierre = (k, i, plein = false) => { const Z = LIEU[k]; Z.plein = plein && haut; if (Z.file && Z.on >= 0 && Z.on !== i && Z.l.length) trait = { de: Z.on, a: i, at: performance.now() }; Z.on = i; vit(); };
  montreDomaine.change = () => Math.abs(innerWidth - dim.W) > 2 || Math.abs(innerHeight - dim.H) > 130;   /* l'écran a vraiment changé (rotation, fenêtre), pas la barre de Safari */
  let scenePierres = [], tickP = 0;
  const pierres = tick => {
    const st = calme(), dt = Math.min(.05, (tick - tickP) / 1000); tickP = tick;
    return scenePierres = Object.values(LIEU).flatMap(Z => {
      const plonge = Z.i < 0 ? 1 : ss(.10, .55, Math.abs(pos - Z.i)); if (!Z.l.length || plonge >= 1) return [];
      Z.couche = st ? +!!Z.plein : mix(Z.couche || 0, +!!Z.plein, 1 - Math.exp(-dt * 6));
      if (Z.file) Z.vu = st ? Math.max(0, Z.on) : mix(Z.vu, Math.max(0, Z.on), 1 - Math.exp(-dt * 5));
      return Z.l.map(q => {
        const t = st ? 1 : clamp((tick - q.at) / 1050), f = q.fin ? Math.max(0, tick - q.fin) / 1000 : 0; if (t <= 0 || f > 1.3 || (st && q.fin)) return null;
        const actif = !q.fin && (q === survol || Z.on === q.i); q.h = st ? +actif : mix(q.h, +actif, 1 - Math.exp(-dt * 9));
        const e = 1 - Math.pow(1 - t, 3), chaud = (1 - t) * .9 + (t > .82 && t < 1 ? .25 : 0) + q.h * (Z.file ? .62 : .42);
        let a = q.a, sz = 1; if (Z.file) { const k = q.i - Z.vu, m = Math.abs(k); if (m > Z.cote + .5) return null; sz = (1 - .30 * Math.min(1, m) - .09 * Math.max(0, m - 1)) * clamp((Z.cote + .5 - m) * 2); a = Z.monde(Z.X0 + Z.sens * (k * Z.pas - Math.sign(k) * Math.max(0, m - 1) * Z.pas * .10), Z.Y0 + m * m * 3, Z.d + Math.min(m, 1) * 1.5); }
        const arc = S(Math.PI * Math.min(1, e)) , vie = st ? 0 : t, b = 1 + 1.5 * Math.pow(t - 1, 3) + .5 * Math.pow(t - 1, 2), pr = q.h * (Z.file ? 0 : 1.6), P = cam.P;
        const p = [mix(q.de[0], a[0], e) + arc * 3.2 * (q.ph > 3 ? 1 : -1), mix(q.de[1], a[1], e) + arc * 3.4 + vie * S(T * .9 + q.ph) * .10 - f * f * 19 - plonge * 26, mix(q.de[2], a[2], e)], dd = Math.hypot(P[0] - p[0], P[1] - p[1], P[2] - p[2]) || 1;
        return { q, t, f, R: R3(q.rx + (1 - e) * 2.4 + f * 1.6, q.ry + (1 - e) * 5.2 + (st ? 0 : ax * .10 + S(T * .55 + q.ph) * .05), q.rz + (1 - e) * 1.3 + f * (q.ph - 3) * .5), s: q.s * sz * (.25 + .75 * clamp(b, 0, 1.1)), p: p.map((v, i) => v + (P[i] - v) / dd * pr), G: chaud };
      }).filter(Boolean);
    });
  };
  /* où est chaque pierre à l'écran : pour la toucher ou la survoler */
  const ecran = p => { const m = cam.VP, c = [0, 1, 3].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); return [(c[0] / c[2] + 1) / 2 * W, (1 - c[1] / c[2]) / 2 * H, c[2]]; };
  pixels.charge();
  const pierreSous = (X, Y) => { if (surMonument(X, Y)) return monument; if (pixels.sous(X, Y)) return pixels; const ins = insectes.sous(X, Y); if (ins) return ins.cible ??= { go: () => chasse.corrige(ins) }; const f = H / 2 / Math.tan((haut ? 54 : 42) * Math.PI / 360); let mieux = null, loin = 1e9; scenePierres.forEach(v => { if (!v.q.go || v.q.fin || v.t < .6) return; const [x, y, w] = ecran(v.p), k = f / w * v.s; if (w > 0 && w < loin && Math.abs(X - x) < k * v.q.R / 2 + 4 && Math.abs(Y - y) < k / 2 + 4) { mieux = v.q; loin = w; } }); return mieux; };
  /* Inside My Code : la demande voyage d'une étape à la suivante */
  const comete = tick => {
    if (!trait || calme()) return; const u = (tick - trait.at) / 900; if (u >= 1.25) { trait = null; return; } const A1 = scenePierres.find(v => v.q.lieu.file && !v.q.fin && v.q.i === trait.de), B1 = scenePierres.find(v => v.q.lieu.file && !v.q.fin && v.q.i === trait.a); if (!A1 || !B1) return;
    gl.uniform1f(Gr.u.B, 5); for (let i = 0; i < 18; i++) { const k = lisse(clamp(u - i * .014)); if (u - i * .014 > 1) continue; gl.uniform4f(Gr.u.Q, mix(A1.p[0], B1.p[0], k), mix(A1.p[1], B1.p[1], k) + S(Math.PI * k) * 1.5, mix(A1.p[2], B1.p[2], k) + .8, i ? 19 - i : 44); gl.uniform4f(Gr.u.Z, i ? .6 * (1 - i / 18) : 1, dpr, 0, 0); gl.drawArrays(gl.POINTS, 0, 1); }
  };
  const dessine = () => {
    const tick = performance.now(); vise(); if (drawing) encrer(); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    const reflections=landscape.render(true);
    /* sol */
    com(Sb);
    unite(2,landscape.image,Sb.u.water);
    unite(3,noiseMap,Sb.u.noiseMap);
    gl.uniform1f(Sb.u.start,intro);gl.uniform4fv(Sb.u.pointe,pointe);
    gl.uniform3f(Sb.u.screen,cv.width,cv.height,reflections?1:0); gl.uniform1f(Sb.u.Y, cam.Y); gl.uniform1f(Sb.u.Ev, cam.Ev); gl.uniform4fv(Sb.u.N, grave.N); gl.uniform1f(Sb.u.NK, nk); gl.uniform1f(Sb.u.F, fil); gl.uniform1f(Sb.u.lq, calme() || grave.ou !== 'trace' ? +(grave.ou === 'trace') : nk); gl.uniform1f(Sb.u.P, drawing ? 0 : 1); gl.uniform3fv(Sb.u.O, onde);
    const a = new Float32Array(NO * 4), b = new Float32Array(NO * 4), l = new Float32Array(16); let nl = 0; { const f = nom.on * (calme() ? 1 : ss(.30, .66, intro)) * (1 + (calme() ? 0 : 2.2 * Math.exp(-Math.pow((intro - CHUTE) * 14, 2)))); if (f > .02) for (const i of [-1, 1]) l.set([nom.N[0] + i * nom.N[3] * .25, nom.N[2] + .8, nom.N[3] * .17, f * .30], nl++ * 4); } { const f = lignes.force(), i = Math.round(marche.i); if (f > .02) l.set([borneX(i), borneZ(i) + 1.6, 3.6, f * (.42 - .8 * Math.min(.5, Math.abs(marche.i - i)))], nl++ * 4); } if (etages.la() && nl < 4) l.set(etages.lumiere(), nl++ * 4); insectes.liste().slice(0, NO).forEach((o, i) => { if (!o.k || o.fin) return; const c = Math.cos(o.a), d = S(o.a); a.set([o.x, o.z, o.s * 1.15, o.s * .8], i * 4); b.set([c, d, sol(o.x, o.z), 0], i * 4); if (nl < 4) l.set([o.x, o.z, o.s * 2.2, .30 * Math.min(1, insectes.vus()) + (o === chasse.vise ? .3 : 0)], nl++ * 4); });
    gl.uniform4fv(Sb.u.ob, a); gl.uniform4fv(Sb.u.oc, b); gl.uniform4fv(Sb.u.lu, l); unite(0, drawing ? encre.t : tT, Sb.u.tx); attr(Sb, bSol, [['g', 2, 0]], 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIx); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0); fin(Sb);
    landscape.render(false); insectes.dessine(); etages.dessine();
    const vol = pierres(tick);
    if (vol.length) { gl.useProgram(Ob.p); gl.uniform1f(Ob.u.flip, 1); gl.uniformMatrix4fv(Ob.u.VP, false, cam.VP); gl.uniformMatrix3fv(Ob.u.W, false, cam.W); gl.uniform3fv(Ob.u.C, cam.P); gl.uniform2f(Ob.u.l, ax * .6, ay * .6); if (Ob.u.K) gl.uniform1f(Ob.u.K, 1); gl.uniform1f(Ob.u.Jr, J); let me = null;
      vol.forEach(v => { if (me !== v.q.m) { me = v.q.m; attr(Ob, me.b, [['p', 3, 0], ['q', 3, 3], ['a', 2, 6], ['b', 1, 8]], 9); } gl.uniformMatrix3fv(Ob.u.R, false, v.R); gl.uniform3f(Ob.u.T, ...v.p); gl.uniform1f(Ob.u.S, v.s); gl.uniform1f(Ob.u.G, v.G); gl.uniform1f(Ob.u.Hs, 1.18 + v.G * .5); unite(0, v.q.t, Ob.u.t); gl.drawArrays(gl.TRIANGLES, 0, me.n); }); fin(Ob); }
    /* ciel, au fond */
    com(Ci); gl.depthFunc(gl.LEQUAL); gl.uniformMatrix4fv(Ci.u.VI, false, cam.VI); const ir = etapes.findIndex(e => e.v), kv = ir < 0 ? 0 : clamp((pos - ir + 1.9) / 1.4); gl.uniform4f(Ci.u.V,  .1, 1.8, .14, kv); unite(1, tV, Ci.u.vi); attr(Ci, bQ, [['g', 2, 0]], 2); gl.drawArrays(gl.TRIANGLES, 0, 3); fin(Ci); gl.depthFunc(gl.LESS);
    /* vent, sable qui coule des objets qui se lèvent, sable soulevé par la plume, étoiles */
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    pixels.dessine();pousse.dessine();moi.dessine(1);
    com(Gr); const grains = (b, mode, n) => { gl.uniform1f(Gr.u.B, mode); attr(Gr, b, [['g', 4, 0]], 4); gl.drawArrays(gl.POINTS, 0, n); };
    if (!calme()) { gl.uniform1f(Gr.u.X, souffle); gl.uniform4f(Gr.u.Z, 1, dpr, 0, 0); grains(bG, 0, nG);
      vol.forEach(v => { const e = v.f ? Math.max(0, .8 - v.f) : v.t < 1 ? .85 * S(Math.PI * v.t) : 0; if (e < .05 || v.q.lieu.file) return; const h = v.p[1] - Math.max(0, sol(v.p[0], v.p[2])); if (h < .2) return; gl.uniform4f(Gr.u.Q, v.p[0], v.p[2], v.s * 1.1, h); gl.uniform4f(Gr.u.Z, e, dpr * 1.2, 0, 0); grains(bG, 1, nD >> 2); });   /* le sable qui coule des pierres */
      comete(tick);
      if (drawing && encre.f > .05 && stroke && stroke.moved) { gl.uniform4f(Gr.u.Q, encre.x, encre.z, .5, .9); gl.uniform4f(Gr.u.Z, encre.f * .7, dpr * 1.1, 0, 0); grains(bG, 1, nD >> 2); }
      pousse.jets(grains);
      etages.jet(grains); }
    fin(Gr); lignes.dessine();
    if (moi.bout && !calme()) { const t0 = (tick - moi.at) / 900; if (t0 < 1.02) trainee([...Array(16)].map((_, i) => quai(lisse(clamp(t0 - (15 - i) * .022)))), .34, 1); eclat(moi.bout, t0 < 1.02 ? 1.9 : 1.5, .9); }
    insectes.lueurs(); etages.lueurs(); pousse.lueurs(); traceLueurs(); gl.depthMask(true);
  };
  const grave = { N: [0, .5, 24, 12], ou: '' }, pointe = [0, 0, 0, 0];
  xt.fillRect(0, 0, 1024, 512); pose(tT, ct);
  /* L'entrée, de 0 à 1 : les pixels sortent du sable et écrivent le nom ; à .62, une onde parcourt le sol. */
  const CHUTE = .62;
  const texte = (now, dt) => {
    pointe[2] = 0; if (drawing) {   /* la lumière suit le doigt */
      grave.N = encre.N || PLEIN; const k = calme() ? 1 : 1 - Math.exp(-dt * 26); if (stroke) { encre.x = mix(encre.x, stroke.p[0], k); encre.z = mix(encre.z, stroke.p[1], k); }
      encre.f = calme() ? 0 : mix(encre.f, stroke ? 1 : 0, 1 - Math.exp(-dt * (stroke ? 14 : 5))); if (encre.f < .01) encre.f = 0; pointe[0] = encre.x; pointe[1] = encre.z; pointe[2] = encre.f * .85; return 1; }
    const i = Math.round(pos), e = etapes[clamp(i, 0, etapes.length - 1)], ou = e.k === 'trace' ? 'trace' : i <= 1 ? 'nom' : '';
    if (ou && ou !== grave.ou) { grave.ou = ou; nk = 0; pousse.refaire(); }
    if (grave.ou === 'nom') grave.N = [0, .5, 24, 12]; else if (grave.ou === 'trace') { grave.N = pousse.N; const [x, z, , f] = pousse.lumiere(); pointe[0] = x; pointe[1] = z; pointe[2] = f; }
    return ou === grave.ou ? 1 : 0;
  };

  /* Dessiner dans le sable. Le relief est une image vue de dessus, gardée par la carte graphique : chaque mouvement n'y ajoute
     que son bout de trait. Avant, l'image entière (1024 × 1024) était renvoyée à chaque mouvement, et le trait se cassait en segments. */
  const hero=$('#accueil'), pad=hero.querySelector('.dz-c'), pen=$('#sand'), clear=$('#erase');
  const PLEIN=[0,-22,96,96], taille=coarse?1024:2048, maxi=gl.getExtension('EXT_blend_minmax');
  const encre={t:null,fb:null,p:null,b:null,N:null,vide:true,file:[],x:0,z:0,f:0};
  let drawing=false, stroke=null, side=1;
  const encrePrete=()=>{
    if(encre.t)return;
    encre.p=prog(`attribute vec2 g;attribute vec4 s;attribute vec2 r;uniform vec4 N;varying vec2 w,q;varying vec4 k;void main(){w=g;k=s;q=r;gl_Position=vec4((g-N.xy)/N.zw*2.,0.,1.);}`,
      `precision highp float;varying vec2 w,q;varying vec4 k;void main(){vec2 a=w-k.xy,b=k.zw-k.xy;float d=length(a-b*clamp(dot(a,b)/max(dot(b,b),1e-6),0.,1.));gl_FragColor=vec4(1.-smoothstep(q.y,q.x,d),0.,0.,1.);}`);
    encre.b=gl.createBuffer();encre.fb=gl.createFramebuffer();encre.t=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,encre.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,taille,taille,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
    gl.bindFramebuffer(gl.FRAMEBUFFER,encre.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,encre.t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  };
  /* un bout de trait : du point a au point b, rayon r, cœur plat jusqu'à c */
  const bout=(a,b,r,c)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,ux=dx/l*r,uz=dz/l*r,P=[[a[0]-ux+uz,a[1]-uz-ux],[a[0]-ux-uz,a[1]-uz+ux],[b[0]+ux+uz,b[1]+uz-ux],[b[0]+ux-uz,b[1]+uz+ux]];
    if(!dx&&!dz)P.splice(0,4,[a[0]-r,a[1]-r],[a[0]-r,a[1]+r],[a[0]+r,a[1]-r],[a[0]+r,a[1]+r]);
    for(const n of [0,1,2,2,1,3])encre.file.push(P[n][0],P[n][1],a[0],a[1],b[0],b[1],r,c);
  };
  /* le carré de sable visible : toute la finesse de l'image sert là où l'on dessine */
  const cadrer=()=>{
    const L=[[0,H],[W,H],[W/2,H],[0,H*.3],[W/2,H*.3],[W,H*.3]].map(q=>point(...q)),X=L.map(q=>q[0]),Z=L.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),z1=Math.max(...Z),t=clamp(Math.max(x1-x0,z1-Math.min(...Z))*1.12,20,96);
    encre.N=[t<96?(x0+x1)/2:cam.P[0],t<96?(z1+Math.min(...Z))/2:z1+3-t/2,t,t];
  };
  const encrer=()=>{
    if(!encre.N)cadrer();grave.N=encre.N;
    /* le doigt s'est arrêté : le trait rejoint exactement sa position */
    if(stroke&&!stroke.neuf&&stroke.reste){bout(stroke.m,stroke.p,stroke.r,stroke.r*.05);stroke.m=stroke.p;stroke.reste=false;}
    if(stroke)stroke.neuf=false;
    if(!encre.vide&&!encre.file.length)return;
    encrePrete();gl.bindFramebuffer(gl.FRAMEBUFFER,encre.fb);gl.viewport(0,0,taille,taille);gl.disable(gl.DEPTH_TEST);
    if(encre.vide){gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);encre.vide=false;}
    if(encre.file.length){
      const n=encre.file.length/8;gl.useProgram(encre.p.p);gl.uniform4fv(encre.p.u.N,encre.N);gl.enable(gl.BLEND);
      if(maxi){gl.blendEquation(maxi.MAX_EXT);gl.blendFunc(gl.ONE,gl.ONE);}else gl.blendFunc(gl.ONE_MINUS_DST_COLOR,gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER,encre.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(encre.file),gl.DYNAMIC_DRAW);encre.file=[];
      attr(encre.p,encre.b,[['g',2,0],['s',4,2],['r',2,6]],8);gl.drawArrays(gl.TRIANGLES,0,n);fin(encre.p);gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,encre.t);gl.generateMipmap(gl.TEXTURE_2D);
  };
  function erase(){encre.vide=true;encre.file=[];vit();}
  /* Safari prend parfois le trait pour un défilement : on retient un doigt seul (deux doigts zooment toujours).
     L'écouteur n'existe que pendant le dessin, pour ne jamais ralentir le défilement normal. */
  const tenir=e=>{if(e.touches.length===1&&e.cancelable&&!e.target.closest('button,a'))e.preventDefault();};
  function drawMode(active){
    for(const t of ['touchstart','touchmove'])pad[active?'addEventListener':'removeEventListener'](t,tenir,{passive:false});
    drawing=active;stroke=null;encre.N=null;encre.f=0;
    hero.classList.toggle('drawing',active);
    pen.setAttribute('aria-pressed',String(active));
    pen.dataset.i18n=active?'dz.stop':'dz.draw';
    pen.textContent=A.t(pen.dataset.i18n);
    clear.hidden=!active;
    if(active){window.scrollTo({top:0,behavior:'instant'});pos=0;erase();mx=my=ax=ay=0;}
    vit();
  }
  pen.onclick=()=>drawMode(!drawing);
  clear.onclick=erase;
  addEventListener('keydown',e=>{if(drawing&&e.key==='Escape')drawMode(false);});
  addEventListener('scroll',()=>{if(drawing&&scrollY>H*.42)drawMode(false);},{passive:true});
  /* le point du sable sous le doigt : le rayon coupe la dune, trouvée par dichotomie */
  function point(X,Y){
    const v=[X/W*2-1,1-Y/H*2,1,1];
    const a=[0,1,2,3].map(i=>v.reduce((s,k,j)=>s+cam.VI[4*j+i]*k,0));
    const ray=cam.P.map((p,i)=>a[i]/a[3]-p);
    let lo=0,hi=1,x,z;
    for(let n=0;n<19;n++){
      const t=(lo+hi)/2;
      x=cam.P[0]+ray[0]*t;z=cam.P[2]+ray[2]*t;
      if(cam.P[1]+ray[1]*t>sol(x,z))lo=t;else hi=t;
    }
    return [x,z];
  }
  pad.addEventListener('pointerdown',e=>{
    if(!drawing||!cam.VI||!e.isPrimary||e.button!==0||e.target.closest('button,a'))return;
    pad.setPointerCapture(e.pointerId);
    const p=point(e.clientX,e.clientY);stroke={id:e.pointerId,p,m:p,r:.42,at:e.timeStamp,moved:false,reste:false,neuf:true};encre.x=p[0];encre.z=p[1];vit();
  });
  pad.addEventListener('pointermove',e=>{
    if(!stroke||stroke.id!==e.pointerId)return;
    /* le navigateur regroupe plusieurs positions par image : on les prend toutes, et une courbe passe entre elles */
    const L=e.getCoalescedEvents?e.getCoalescedEvents():[];
    for(const v of L.length?L:[e]){
      const q=point(v.clientX,v.clientY),{p,m}=stroke,d=Math.hypot(q[0]-p[0],q[1]-p[1]);
      if(d<(stroke.moved?.03:.12))continue;
      const f=[(p[0]+q[0])/2,(p[1]+q[1])/2],n=clamp(Math.ceil((Math.hypot(p[0]-m[0],p[1]-m[1])+d/2)/.22),1,24),r0=stroke.r,r1=mix(r0,mix(.46,.36,clamp(d/Math.max(4,v.timeStamp-stroke.at)*18)),.3);let a=m;
      for(let i=1;i<=n;i++){const t=i/n,u=1-t,b=[u*u*m[0]+2*u*t*p[0]+t*t*f[0],u*u*m[1]+2*u*t*p[1]+t*t*f[1]],r=mix(r0,r1,t);bout(a,b,r,r*.05);a=b;}
      stroke.p=q;stroke.m=f;stroke.r=r1;stroke.at=v.timeStamp;stroke.moved=stroke.neuf=stroke.reste=true;
    }
    vit();
  });
  pad.addEventListener('pointerup',e=>{
    if(!stroke||stroke.id!==e.pointerId)return;
    if(stroke.moved)bout(stroke.m,stroke.p,stroke.r,stroke.r*.05);
    else{   /* un simple toucher laisse une empreinte de pas */
      const c=Math.cos(.23*side),k=S(.23*side),[X,Z]=stroke.p,o=(x,y)=>[X+(x*side*c-y*k)/10.67,Z+(x*side*k+y*c)/10.67];
      for(const [x,y,w,h] of [[0,6,4,5],[2,0,2.5,5],[0,-4,5,4],[-3,-10,1.7,1.8],[.3,-10,1.2,1.5],[3,-9,1,1.2],[5,-7,.9,1]]){
        const l=Math.abs(h-w),r=(Math.min(w,h)+.9)/10.67;bout(o(x-(w>h?l:0),y-(h>w?l:0)),o(x+(w>h?l:0),y+(h>w?l:0)),r,Math.max(0,r-.17));
      }
      side*=-1;
    }
    stroke=null;vit();
  });
  pad.addEventListener('lostpointercapture',()=>{if(stroke&&stroke.moved)bout(stroke.m,stroke.p,stroke.r,stroke.r*.05);stroke=null;vit();});

  /* ---------- boucle ---------- */
  let raf = 0, av = 0, vel = 0, repos = performance.now(), plein = true;
  /* La définition suit la puce. 1) Avant de montrer l'image : quelques images chronométrées jusqu'au bout.
     2) Ensuite, si les images arrivent en retard : une réduction, puis huit tours sans dessiner pour savoir
     si c'est vraiment le dessin. Si l'écran reste lent sans lui, c'est l'économie d'énergie : on n'y touche plus. */
  const px = new Uint8Array(4), fini = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), bas0 = coarse ? 1.1 : .7;
  let jauge = calme() ? 0 : 5, couts = [], lent = [], reduit = 0, sonde = 0, bride = false, saut = false, mAv = 0;
  const milieu = l => l.slice(1).map((v, i) => v - l[i]).sort((a, b) => a - b);
  const reduire = k => { const n = Math.max(bas0, dpr * k); if (n < dpr - .01) { ech = n; aMesurer = true; reduit++; } };
  const chrono = () => { const a = performance.now(); if (!couts.length) landscape.chauffe(); dessine(); fini(); couts.push(performance.now() - a); if (--jauge && (couts.length < 3 || couts.at(-1) < 45)) return; jauge = 0; const m = Math.min(...couts.slice(1)); /* la première image prépare la carte graphique : elle ne compte pas */ if (m > 15) { const n = Math.max(coarse ? 1.25 : .85, dpr * Math.sqrt(15 / m)); if (n < dpr) { ech = n; aMesurer = true; } } };
  const surveille = now => {
    lent.push(now); if (lent.length < 46) return; const l = milieu(lent), m = l[l.length >> 1], hz = l[l.length >> 3]; lent = []; mAv = m;
    if (hz < 12 && !saut && l.filter(v => v > hz * 1.5).length > l.length * .12) { saut = true; return; }   /* écran rapide : 60 images régulières valent mieux que 120 irrégulières */
    if (bride || m < 21) return;
    if (m > 90 && reduit > 3) { dur = true; va(); return; }
    if (!reduit) reduire(.84); else if (reduit < 5) sonde = -1;
  };
  const tour = now => {
    raf = 0; if (document.hidden) return; const st = calme();
    if (sonde < 0 && now - lastScroll > 400) { sonde = 9; lent = []; }
    if (sonde > 0) { lent.push(now); if (!--sonde) { const l = milieu(lent); lent = []; if (l[l.length >> 1] > 21) bride = true; else reduire(.8); } raf = requestAnimationFrame(tour); return; }
    if (!st && saut && now - av < 13) { raf = requestAnimationFrame(tour); return; }
    /* personne ne bouge et rien ne s'anime : deux fois moins d'images, le téléphone reste froid */
    const actif = now - repos < 2600 || intro < 1 || pixels.enCours || jauge > 0 || chasse.l.some(o => o.fin) || etages.vif || pousse.actif || (arrival !== null && light < 1) || (moi.at && (!moi.ecrit || moi.feu > .05));
    if (!st && !actif) { if (plein) { plein = false; lent = []; } if (now - av < 30) { raf = requestAnimationFrame(tour); return; } } else if (!plein) { plein = true; lent = []; }
    if (aMesurer) mesure();
    const reel = clamp((now - av) / 1000 || .016, 0, .4), dt = Math.min(.1, reel), c = cible(now);
    av = now; if (pos < 0) pos = c;
    if (st) { pos = c; vel = 0; } else {   /* ressort amorti : départ et arrivée sans à-coup */
      const w = now - voyage < 1700 ? 5.2 : now - lastScroll > 420 ? 6.2 : 14, x = pos - c, k = (vel + w * x) * dt, e = Math.exp(-w * dt); vel = (vel - w * k) * e; pos = c + (x + k) * e; if (Math.abs(pos - c) < .0004 && Math.abs(vel) < .002) { pos = c; vel = 0; } }
    pos = clamp(pos, 0, etapes.length - 1);
    T = st ? 6 : (now - t0) / 1000; ax += (mx - ax) * (1 - Math.exp(-dt * 3)); ay += (my - ay) * (1 - Math.exp(-dt * 3)); souffle += dt * Math.abs(ax) * .5;
    clavier.k = st ? +clavier.on : mix(clavier.k, +clavier.on, 1 - Math.exp(-dt * 9)); if (clavier.k < .002) clavier.k = 0;
    if (jauge) { vise(); chrono(); raf = requestAnimationFrame(tour); return; }
    if(debut===null)debut=now;
    if(st||drawing)intro=1;
    else if(intro<1){const i0=intro;intro=Math.min(1,intro+dt/(c>.08?.45:3.5));if(i0<CHUTE&&intro>=CHUTE&&c<=.08)onde=[grave.N[0],grave.N[1]+grave.N[3]*.1,T];}   /* 3,5 s ; un défilement l'abrège */
    if(pos<etapes.length-1.48){arrival=null;light=0;}
    else{
      if(arrival===null)arrival=now;
      light=st?1:ss(0,2.4,(now-arrival)*.001);
    }
    const v = texte(now, dt); nk = drawing ? 1 : grave.ou === 'nom' ? 0 : st ? 1 : clamp(nk + reel * (v ? 1.4 : -1.8)); const jj = jour() ? 1 : 0; J = st ? jj : Math.abs(jj - J) < .004 ? jj : J + (jj - J) * (1 - Math.exp(-dt * 6));
    fil = st ? -2000 : mix(fil, etapes[clamp(Math.round(pos), 0, etapes.length - 1)] ? cam.P ? cam.P[2] - 95 : 20 : 20, 1 - Math.exp(-dt * 2.2)); avanceRoute(dt, st); phare.f = st ? +(phare.but >= 0) : mix(phare.f, +(phare.but >= 0), 1 - Math.exp(-dt * 4)); if (phare.but >= 0) { const y = 17.4 - phare.but * 2.5; phare.y = st || phare.f < .05 ? y : mix(phare.y, y, 1 - Math.exp(-dt * 5)); }
    captions();avanceMoi(now,dt,st);poseNom(now,dt,st);pixels.bouge(now,dt,st);
    const end=etapes[etapes.length-1].e;
    if(end.classList.contains('illumine')!==(light>.64))end.classList.toggle('illumine',light>.64);
    insectes.bouge(now, dt); pousse.bouge(now, dt); etages.bouge(now, dt); dessine(); insectes.etiquettes(); etages.etiquettes(); pousse.etiquette(); if (!cv.classList.contains('la')) cv.classList.add('la');
    if (!st) { if (plein && now - debut > 900 && document.hasFocus()) surveille(now); if (!dur) raf = requestAnimationFrame(tour); }
  };
  const va = () => { if (!raf) { lent = []; raf = requestAnimationFrame(tour); } }, vit = () => { repos = performance.now(); va(); };
  addEventListener('scroll', () => {lastScroll=performance.now();vit();}, { passive: true }); addEventListener('resize', () => { aMesurer = true; vit(); }, { passive: true }); addEventListener('themechange', vit); document.addEventListener('visibilitychange', va);
  addEventListener('pointermove', e => { if (drawing || e.pointerType !== 'mouse') return; mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; const q = e.target.closest('a,button,input,textarea,dialog,[role=dialog],pre') ? null : pierreSous(e.clientX, e.clientY); if (q !== survol) { survol = q; root.classList.toggle('sur-pierre', !!q); } insectes.pointe(e.target.closest('a,button,dialog') ? null : e.clientX, e.clientY); if (!dlg?.open) moi.invite = q === monument || !!e.target.closest('#contact [data-ecrire]'); vit(); }, { passive: true });
  /* toucher le sable : une onde part du doigt */
  const touche = (X, Y) => { if (calme() || !cam.VI) return; const f = z => { const a = [X / W * 2 - 1, 1 - Y / H * 2, z, 1], o = [0, 1, 2, 3].map(r => a.reduce((s, v, c) => s + cam.VI[c * 4 + r] * v, 0)); return o.slice(0, 3).map(v => v / o[3]); }, a = f(-1), b = f(1), d = b.map((v, i) => v - a[i]); if (d[1] >= 0) return; const t = (a[1] - 1) / -d[1]; onde = [a[0] + d[0] * t, a[2] + d[2] * t, T]; vit(); };
  addEventListener('click', e => { if (drawing || e.target.closest('a,button,input,textarea,select,label,dialog,[role=dialog],.vr,pre,summary')) return; const pq = pierreSous(e.clientX, e.clientY); if (pq) { pq.go(); return; } touche(e.clientX, e.clientY); if (champ && e.target.closest('[data-k=trace] .dz-c') && !e.target.closest('.vc-g')) champ.focus({ preventScroll: true }); });   /* toucher le sable de la dernière scène : on écrit dessus */
  /* « M'écrire » : le code se complète avec le visiteur */
  document.addEventListener('focusin', e => { if (!dlg?.open) { const v = !!e.target.closest?.('#contact [data-ecrire]:focus-visible'); if (v !== moi.invite) { moi.invite = v; vit(); } } }); if (dlg) { new MutationObserver(() => { moi.invite = dlg.open; vit(); }).observe(dlg, { attributes: true, attributeFilter: ['open'] }); }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; cv.classList.remove('la'); plat(); });
  new ResizeObserver(() => { aMesurer = true; va(); }).observe(document.body); if (document.fonts) document.fonts.ready.then(() => { pousse.refaire(); ecrisNom(); pixels.batir(); va(); });
  refaire = va; window.DESERT = { requete: (k, tel) => etages.requete(k, tel), get immobile() { return calme(); }, get pileVue() { return etages.la() > .5; }, apercu(id) { const el = id && document.getElementById(id), i = el ? etapes.findIndex(e => e.e === el || e.e.contains(el)) : -1, v = i < 0 || calme() ? null : i; if (v === apercu) return; apercu = v; voyage = performance.now(); vit(); }, voyage() { apercu = null; voyage = performance.now(); vit(); }, graver: (s, nom) => { pousse.dire((s || '').trim(), (nom || '').trim()); vit(); }, envole: (x, y) => { pousse.partir(x, y); vit(); }, vague: o => { if (!calme() && o.pose) onde = [o.x, o.z, T]; }, vit, touche, get pos() { return pos; }, get echelle() { return dpr; }, get fixe() { return dur; }, get rythme() { return mAv; }, get etat() { return [couts.map(c => c.toFixed(1)).join(' '), reduit, bride ? 'bridé' : '', saut ? 'une sur deux' : ''].join(' | '); } };
  /* les modules communs parlent encore à la lumière de fond : ici, leur onde court dans le sable */
  window.FOND = window.FOND || { onde: (x, y) => touche(x, y), vers() {}, aube() {}, sur() {}, regler() {}, reveil() {}, plein() {} };
  mesure(); va();
})();
