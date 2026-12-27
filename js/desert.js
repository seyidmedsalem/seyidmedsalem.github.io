/* « La traversée » : l'accueil est un seul voyage au-dessus du désert, de Nouakchott à Rabat. WebGL direct, aucune bibliothèque.
   Le nom est gravé dans le sable, un fil bleu et des pas mènent d'un projet à l'autre, et les projets sont plantés dans les dunes.
   Le défilement place la caméra, dans les deux sens ; il n'est jamais retenu. Chaque section de la page porte data-k : le nom d'une étape ci-dessous.
   Animations réduites : une vue fixe par étape. Sans WebGL : la page reste lisible, avec les captures à plat (.nogl). */
(() => {
  const A = window.APP, cv = document.getElementById('desert'); if (!A || !cv) return;
  const root = document.documentElement, secs = [...document.querySelectorAll('[data-k]')], TAU = Math.PI * 2;
  let dur = false;   /* machine trop lente : une image fixe par étape, comme quand les animations sont réduites */
  const calme = () => dur || !A.motion() || matchMedia('(prefers-reduced-motion:reduce)').matches, jour = () => root.dataset.theme === 'lunar';
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, lisse = x => x * x * (3 - 2 * x), coarse = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  const $ = q => document.querySelector(q), plat = () => { root.classList.add('nogl'); };
  A.coeur = A.coeur || (() => { location.href = '/complet/'; });   /* la sphère vit dans la version détaillée */
  if (!calme()) { const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }), { threshold: .12 }); document.querySelectorAll('.dz-t').forEach(e => { e.classList.add('at'); io.observe(e); }); }
  /* le formulaire de contact, dans une fenêtre */
  const dlg = $('#ecrire'); let deOu = null;
  if (dlg) { document.addEventListener('click', e => { const b = e.target.closest('[data-ecrire]'); if (b) { deOu = b; dlg.showModal(); } if (e.target === dlg || (dlg.contains(e.target) && e.target.closest('[data-close]'))) dlg.close(); }); dlg.addEventListener('close', () => { if (deOu && deOu.isConnected) deOu.focus({ preventScroll: true }); }); }
  /* « Un clic réveille six services » : le trajet du vrai code (passerelle, annuaire, commandes, clients, produits, et retour), ralenti */
  const go = $('#dzGo'), etat = $('#dzS'), NOMS = ['Gateway', 'Eureka', 'Config', 'Orders', 'Customers', 'Products'], RANG = [0, 1, 0, 3, 4, 3, 5, 3, 0];   /* le vrai trajet : la passerelle demande l'adresse à Eureka, puis Orders appelle Customers et Products */
  let blocs = [], enCours = 0, packet = null;
  const allume = (i, v) => { if (blocs[i]) blocs[i].on = v; };
  if (go) go.addEventListener('click', async () => {
    const moi = ++enCours, pause = ms => new Promise(f => setTimeout(f, calme() ? ms * .5 : ms)); blocs.forEach((b, i) => allume(i, .16));
    for (const [step,i] of RANG.entries()) { if (moi !== enCours) return;
      packet=step?{from:RANG[step-1],to:i,at:performance.now()}:null; allume(i, 1); etat.textContent = A.t('dz.sv', { s: NOMS[i] }); if (window.DESERT) DESERT.vit(); await pause(720); if (moi !== enCours) return; allume(i, .30); }
    blocs.forEach((b, i) => allume(i, .75)); etat.textContent = A.t('dz.sok'); packet=null; window.DESERT?.vit(); await pause(2600); if (moi === enCours) {blocs.forEach((b, i) => allume(i, 0)); window.DESERT?.vit();}
  });
  A.onLang && A.onLang(() => { enCours++; blocs.forEach((b, i) => allume(i, 0)); if (etat) etat.textContent = ''; });
  const champ = $('#cMsg'), signe = $('#cNom'); [champ, signe].forEach(e => e && e.addEventListener('input', () => { if (window.DESERT) DESERT.graver(champ.value, signe ? signe.value : ''); }));
  /* « Allumez une étoile » : une petite application en trois couches, qui fonctionne pour de vrai dans le navigateur.
     L'interface envoie une requête, l'API y répond, la base garde les lignes (stockage local, rien ne part ailleurs). */
  const PTS=[[.24,.20],[.05,.5],[.24,.80],[.41,.95],[.59,.05],[.76,.20],[.95,.5],[.76,.80]], TRAITS=[[0,1],[1,2],[3,4],[5,6],[6,7]], DEPART=3;
  const base=(()=>{
    let garde=DEPART;const lignes=n=>PTS.slice(0,n).map(([x,y],i)=>({id:i+1,x,y}));
    return {
      lire(){try{const v=JSON.parse(localStorage.getItem('etoiles'));if(Array.isArray(v))garde=clamp(v.length,DEPART,PTS.length);}catch(e){}return lignes(garde);},
      ecrire(n){garde=n;try{localStorage.setItem('etoiles',JSON.stringify(lignes(n)));}catch(e){}}
    };
  })();
  const api=methode=>{
    const lignes=base.lire();
    if(methode==='GET')return {code:200,mot:'200 OK',corps:lignes};
    if(methode==='DELETE'){base.ecrire(DEPART);return {code:204,mot:'204 No Content'};}
    if(lignes.length>=PTS.length)return {code:409,mot:'409 Conflict'};
    base.ecrire(lignes.length+1);return {code:201,mot:'201 Created',corps:base.lire().at(-1)};
  };
  const ciel={lignes:api('GET').corps.length,vues:0,vols:[],journal:[['GET /etoiles','200 OK']]};ciel.vues=ciel.lignes;
  const bStar=$('#star'),bReset=$('#starReset'),logS=$('#starLog');
  let dalles=[],peindre=()=>{},prevu=ciel.lignes;
  const lueur=i=>{const o=dalles[i];if(!o)return;o.on=1;clearTimeout(o.fin);o.fin=setTimeout(()=>{o.on=0;window.DESERT?.vit();},300);window.DESERT?.vit();};
  const majStar=()=>{
    const plein=prevu>=PTS.length,actif=document.activeElement;
    bStar.hidden=plein;bReset.hidden=ciel.vues<=DEPART||ciel.vols.length>0;
    if(plein&&actif===bStar&&!bReset.hidden)bReset.focus({preventScroll:true});
    if(!plein&&actif===bReset)bStar.focus({preventScroll:true});
  };
  const dire=()=>{logS.textContent=ciel.vues>=PTS.length?A.t('dz.full'):ciel.vues>DEPART?A.t('dz.starN',{n:ciel.vues}):'';};
  async function allumer(){
    if(prevu>=PTS.length)return;
    const vol={n:prevu++,at:performance.now()};ciel.vols.push(vol);majStar();
    const pause=ms=>new Promise(f=>setTimeout(f,calme()?ms*.4:ms));
    const ligne=['POST /etoiles','…'];
    lueur(0);logS.textContent=ligne[0];await pause(400);
    ciel.journal.push(ligne);peindre();lueur(1);await pause(400);
    const r=api('POST');ciel.lignes=base.lire().length;peindre();lueur(2);if(r.corps)logS.textContent=A.t('dz.row',{n:r.corps.id});await pause(400);
    ligne[1]=r.mot;peindre();lueur(1);await pause(400);
    lueur(0);await pause(900);
    ciel.vues=Math.max(ciel.vues,vol.n+1);ciel.vols.splice(ciel.vols.indexOf(vol),1);
    peindre();if(!ciel.vols.length)dire();majStar();window.DESERT?.vit();
  }
  bStar.onclick=allumer;
  bReset.onclick=()=>{const r=api('DELETE');ciel.journal.push(['DELETE /etoiles',r.mot]);ciel.lignes=ciel.vues=prevu=DEPART;dire();lueur(2);majStar();peindre();};
  majStar();dire();

  /* « Explorer mes compétences » : les domaines s'ouvrent ici, et le minaret s'éclaire à la hauteur choisie.
     Les technologies et les projets viennent de CONTENT.sky, comme dans la version détaillée. */
  const skB=$('#skB'),skGo=$('#skGo'),skL=$('#skL'),SKY=['front','back','mob','ops','db','ia','iot'].map(id=>window.CONTENT.sky.find(f=>f.id===id));
  let domaine=0,lancePierres=()=>false,marquePierre=()=>{},remesurer=()=>{};
  const phare={but:-1,y:3,f:0};
  const montreDomaine=()=>{
    const f=SKY[domaine],proj=[...new Set(f.t.flatMap(x=>x.p||[]))],[p1,p2]=[document.createElement('p'),document.createElement('p')];
    p1.dir='ltr';p1.textContent=f.t.map(x=>x.n).join(' · ');
    proj.forEach(id=>{const q=window.CONTENT.projects.find(x=>x.id===id);if(!q)return;const a=document.createElement('a');a.href='#projet/'+q.slug;a.dataset.pj=id;a.textContent=A.t('pjn.'+id);p2.append(a);});
    skB.querySelector('.dz-sk').replaceChildren(p1,p2);skB.classList.add('pierres');skB.classList.toggle('pierres',lancePierres('savoir',skB.hidden?[]:f.t.map(x=>({n:x.n}))));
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
  /* « Mes projets », « Mon parcours » et « Inside My Code » s'ouvrent dans le décor, sans quitter la page.
     Les textes, les captures et le code sont ceux de la version détaillée. */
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

  /* 1. les projets, par domaine : des stèles avec leurs captures, à toucher */
  const FAM=[['full','pf.full'],['back','pf.back'],['mobile','pf.mob2'],['iot','sk4.iot'],['java','pf.java2'],['pro','pf.pro2']],KA=window.CONTENT.accueil;let fam=0;
  const pjL=$('#pjB .dz-li'),pjT=boutons($('#pjB .dz-tools'),FAM.length,i=>{fam=i;projets.montre();});
  const projets=lieu('large','#pjGo','#pjB','sg.proj',()=>{
    const ids=KA.ordre.filter(id=>KA.cats[id].includes(FAM[fam][0]));
    pjT.forEach((b,i)=>{b.textContent=i===3?'IoT':A.t(FAM[i][1]);b.setAttribute('aria-pressed',String(i===fam));});
    pjL.replaceChildren(...ids.map((id,i)=>{const p=window.CONTENT.projects.find(x=>x.id===id),a=el('a',A.t('pjn.'+id));a.href='#projet/'+p.slug;a.dataset.pj=id;a.onfocus=a.onpointerenter=()=>marquePierre('large',i);a.onblur=a.onpointerleave=()=>marquePierre('large',-1);return a;}));
    lancePierres('large',projets.on?ids.map((id,i)=>({n:A.t('pjn.'+id),id,go:()=>pjL.children[i]?.click()})):[]);
  });

  /* 2. le parcours : une borne par étape, et la caméra marche jusqu'à elle */
  const PAS=[['tl.4y','ISCAE','tl.4t','tl.4o'],['tl.3y','NIC.mr','tl.3t','tl.3o',2],['tl.2y','Syskat','tl.2t','tl.2o',1],['tl.1y','Rabat','tl.1t','tl.1o','m'],['tl.5y','NIC.mr','tl.5t','tl.5o',0],[0,'PFE','ci.next','ci.team']];let etape=0;
  const an=i=>PAS[i][0]?A.t(PAS[i][0]):'2027',pcE=$('#pcB .dz-et'),pcT=boutons($('#pcB .dz-tools'),PAS.length,i=>{etape=i;parcours.dire();});
  const parcours=lieu('route','#pcGo','#pcB','tl.all',()=>{parcours.dire();lancePierres('route',parcours.on?PAS.map((p,i)=>({n:an(i),sous:p[1],go:()=>{etape=i;parcours.dire();}})):[]);marquePierre('route',etape);});
  parcours.dire=()=>{
    const [,,t,o,x]=PAS[etape],K=window.CONTENT,L=A.L,l=[el('h3',A.t(t)),el('p',A.t(o))];
    if(x!==undefined){const d=el('details'),u=el('ul');d.ontoggle=()=>marquePierre('route',etape,d.open);d.append(el('summary',A.t(x==='m'?'ab.mods':'jn.more')));(x==='m'?K.sems.flatMap(s=>s.mods.map(m=>L(m[2]))):L(K.experiences[x].pts)).forEach(q=>u.append(el('li',q)));if(x==='m')u.className='large';d.append(u);l.push(d);}
    if(etape===5){const a=el('a',A.t('ct.cta'),'btn');a.href='#contact';l.push(a);}
    pcE.replaceChildren(...l);pcT.forEach((b,i)=>{b.textContent=an(i);b.setAttribute('aria-pressed',String(i===etape));});marquePierre('route',etape);window.DESERT?.vit();
  };

  /* 3. Inside My Code : les étapes d'une vraie demande flottent dans la nuit, le code réel dessous. Chargé au premier clic. */
  let ici=0,pas=0,charge=null;const icT=$('#icB .dz-tools'),icV=$('#icB .ic-v'),icF=$('#icB .ic-f'),icP=$('#icP'),icS=$('#icS');let icB=[];
  const ver=(document.currentScript?.src.match(/\?v=\d+/)||[''])[0];
  const chercher=()=>charge??=['ecommerce','projets','extraits'].reduce((p,f)=>p.then(()=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src='/js/inside/'+f+'.js'+ver;s.onload=ok;s.onerror=()=>{charge=null;ko(new Error(f));};document.head.append(s);})),Promise.resolve());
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
  /* les traces publiées : relues par Seyid, gravées l'une après l'autre dans le sable */
  let traces=null,tr=-1;const trB=$('#trB'),trO=$('#trO');
  if(trB)trB.onclick=async()=>{
    try{traces??=(await(await fetch('/data/commits.json')).json()).commits.slice().reverse();}catch(e){traces=null;trO.textContent=A.t('vc.err');return;}
    if(!traces.length)return;tr=(tr+1)%traces.length;const c=traces[tr];{const m=document.createElement('bdi'),n=document.createElement('bdi');m.textContent='« '+c.message+' »';n.textContent=c.nom;trO.replaceChildren(m,' ',n,traces.length>1?' ('+(tr+1)+'/'+traces.length+')':'');}
    if(!$('#cMsg').value.trim())window.DESERT?.graver?.(c.message,c.nom);
  };
  /* les autres chemins de l'accueil (terminal, recherche, ancres) mènent au même endroit */
  const vers={'/inside/':code,'/complet/#projets':projets,'/complet/#parcours':parcours};
  A.ouvrirLieu=u=>{const l=vers[u];if(!l)return false;l.ouvrir(true);const s=l.go.closest('.dz'),r=s.getBoundingClientRect();scrollTo({top:r.top+scrollY+(r.height-innerHeight)/2,behavior:calme()?'auto':'smooth'});return true;};
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&A.ouvrirLieu(a.getAttribute('href')))e.preventDefault();});
  }
  const quiz=$('#quiz'),startQuiz=$('#tryQuiz'),answers=[...quiz.querySelectorAll('button')];
  let quizDisplay=()=>{},choice=-1;
  function updateQuiz(){
    startQuiz.dataset.i18n=quiz.hidden?'dz.quiz':'dz.return';
    startQuiz.setAttribute('aria-expanded',String(!quiz.hidden));
    startQuiz.textContent=A.t(startQuiz.dataset.i18n);
    $('#answer').textContent=choice<0?'':A.t(choice===1?'dz.yes':'dz.no');
    answers.forEach((el,i)=>el.setAttribute('aria-pressed',String(choice===i)));
    quizDisplay();
  }
  startQuiz.onclick=()=>{quiz.hidden=!quiz.hidden;choice=-1;updateQuiz();};
  answers.forEach((el,i)=>el.onclick=()=>{choice=i;updateQuiz();});
  let tourne;addEventListener('resize',()=>{clearTimeout(tourne);tourne=setTimeout(()=>{if(montreDomaine.change()){if(!skB.hidden)montreDomaine();LIEUX.forEach(l=>l.on&&l.montre());}},260);},{passive:true});
  A.onLang && A.onLang(()=>{updateQuiz();montreDomaine();LIEUX.forEach(l=>l.on&&l.montre());if(!ciel.vols.length)dire();peindre();});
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
    if(z < -110 && z > -375){
      const dz=z+244-86*Math.round((z+244)/86);
      const lake=Math.hypot((x-chemin(z))*.053,dz*.043)+.06*S(x*.8+z*.4);
      return mix(-1,land,ss(.68,1.18,lake));
    }
    return land;
  };
  const REL = `
  float chemin(float z){return 7.*sin(z*.019)+3.*sin(z*.043+1.);}
  float cote(float z){return -62.+13.*sin(z*.012+.6)+5.*sin(z*.033);}
  float dn(float u,float r){float t=fract(u);return t<r?pow(max(t/r,1e-4),1.7):pow(max((1.-t)/(1.-r),1e-4),1.5);}
  float sol(vec2 p){float x=p.x,z=p.y,u=(x*.8+z*.42)/52.+sin(z*.021+1.3)*.3+sin(z*.053+x*.017)*.12,a=.55+.45*sin(floor(u)*2.7+z*.017+.5),v=(x*.35-z*.94)/21.+.35*sin(x*.06+1.)+.2*sin(z*.08),c=x-cote(z);
    float h=7.5*a*dn(u,.72)+1.5*(.5+.5*sin(floor(v)*1.9+x*.05))*dn(v,.68);h*=mix(.2,1.,smoothstep(3.,28.,abs(x-chemin(z))));float land=h*smoothstep(4.,44.,c)+clamp(c*.06,-2.,1.6);
    if(z< -798.)return mix(land,-1.,smoothstep(798.,815.,-z));
    if(z< -110.&&z> -375.){
      float dz=mod(z+244.+43.,86.)-43.;
      float lake=length(vec2((x-chemin(z))*.053,dz*.043))+.06*sin(x*.8+z*.4);
      return mix(-1.,land,smoothstep(.68,1.18,lake));
    }
    return land;}`;
  /* Le relief en p, plus ses deux pentes prises de part et d'autre (±e). Les sinus sont partagés, leurs variations viennent
     des cosinus : même image que cinq appels à sol(), pour moins de la moitié du travail. */
  const REL3 = `
  float dune(float a,float b,float u,float v,float r,float c){return (7.5*a*dn(u,.72)+b*dn(v,.68))*mix(.2,1.,smoothstep(3.,28.,abs(r)))*smoothstep(4.,44.,c)+clamp(c*.06,-2.,1.6);}
  float lac(float land,float r,float z,float o){float dz=mod(z+287.,86.)-43.;return mix(-1.,land,smoothstep(.68,1.18,length(vec2(r*.053,dz*.043))+.06*sin(o)));}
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
    else if(z< -110.&&z> -375.){float o=x*.8+z*.4;h=lac(h,r,z,o);k4=vec4(lac(k4.x,r+e,z,o+.8*e),lac(k4.y,r-e,z,o-.8*e),lac(k4.z,rz,z+e,o+.4*e),lac(k4.w,2.*r-rz,z-e,o-.4*e));}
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
      vec2 orb=vec2(angle-.040,y-.209);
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
      float moon=length(vec2(angle-.040,-.209));
      n+=bay*(vec3(.036,.14,.44)*.723*(.38+.85*city)+vec3(.24,.47,1.)*(.37*exp(-moon*11.)+.3*exp(-moon*47.)));}
    return mix(n,vec3(.93,.955,1.)+vec3(.10)*pow(m,10.),J);}`;

  /* ---------- nuanceurs ---------- */
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; };
  const SV = `${COM}${REL}attribute vec2 g;uniform mat4 VP;uniform float Y,Ev;varying vec3 w;varying float om0;void main(){float az=Y+g.x*Ev;vec2 p=C.xz+vec2(sin(az),-cos(az))*g.y;float h=sol(p);w=vec3(p.x,max(h,0.),p.y);float o=1.,t=.9;for(int i=0;i<9;i++){vec3 q=vec3(p.x,h+.25,p.y)+L*t;o=min(o,1.+(q.y-sol(q.xz))*3.2/t);t*=1.55;}om0=smoothstep(.0,1.,o);gl_Position=VP*vec4(w,1.);}`;
  const SF = `${COM}${REL}${REL3}varying vec3 w;varying float om0;uniform sampler2D water,tx,noiseMap;uniform float start,vent;uniform vec4 plume,pointe;uniform vec3 screen;uniform vec4 N;uniform float NK,F,P,om1;uniform vec3 O;uniform vec4 ob[${NO}],oc[${NO}],lu[4];
  /* Une pointe de lumière écrit : la texture garde, en vert, l'instant où chaque trait est tracé (0 = déjà écrit).
     plume : instant de la pointe, chaleur du trait, douceur du bord, refroidissement. vent : le message s'envole. */
  float braise;
  float txt(vec2 p){
    vec2 q=(p-N.xy)/N.zw+.5;braise=0.;
    /* la valeur s'éteint avant le bord du cadre : la carte graphique s'y trompe de niveau, et des pointillés apparaissaient */
    if(abs(q.x-.5)>.499||abs(q.y-.5)>.499)return 0.;
    vec2 bo=1.-smoothstep(vec2(.478),vec2(.498),abs(q-.5));vec2 m=texture2D(tx,q).rg;float v=max(m.r-.03,0.)*1.03*bo.x*bo.y;
    if(v<=0.)return 0.;
    if(vent>0.)v*=1.-smoothstep(-.03,.06,vent*1.4-.12-q.x+.09*(ha(floor(p*23.))-.5)+.03*sin(q.y*17.));
    if(plume.y>0.){float g=(ha(floor(p*29.))-.5)*plume.z,a=plume.x-m.g;v*=smoothstep(-.5*plume.z,plume.z,a+g);braise=smoothstep(.0,.3,v)*step(.3,m.g)*exp(-max(a,0.)*plume.w)*plume.y;}
    return v*NK;
  }
  float passage(vec2 p){return smoothstep(.20,.37,abs(p.y-N.y)/N.w);}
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
      if(p.y< -110. && p.y> -375.){
        float dist=abs(p.x-chemin(p.y)-.4*sin(p.y*.43+T*.32)+n2*.044);
        c+=vec3(.11,.35,1.)*(exp(-dist*8.)+.3*exp(-dist*.8));
      }
      if(p.y> -375.&&p.y< -110.){
        for(int i=0;i<${NO};i++){
          vec4 o=ob[i];if(o.w<.1)continue;
          vec2 r=(p-o.xy)/o.z;r.y*=2.55;
          float radius=length(r);
          float ring=pow(.5+.5*cos(radius*21.-T*2.+.22*n2),7.);
          c+=vec3(.11,.38,.9)*(.20+.35*ring)*exp(-abs(radius-1.)*1.85);
        }
      }
      float ec=smoothstep(-.50,.02,hc),m=sin(hc*22.+T*1.1+sin(p.y*.22)*1.6);c+=mix(vec3(.42,.52,.72),vec3(.55),J)*ec*smoothstep(.35,1.,m)*(.7+.3*n2);
    }else{
      float near=1.-smoothstep(8.,46.,d),nn=1.-smoothstep(60.,130.,d);
      float a=haut(p,hc,nn),feu=braise;vec3 n=vec3(a-haut(p+vec2(e,0.),rel.y,nn),e,a-haut(p+vec2(0.,e),rel.z,nn))*2.;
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
      float rim=pow(1.-max(dot(n,E),0.),3.);
      float lu2=pow(df,1.12)*om;vec3 nuit=vec3(.0075,.0125,.031)*(.55+1.1*n.y)+mix(vec3(.74,.90,1.35),vec3(1.30,1.36,1.46),lu2)*lu2*1.02+vec3(.05,.10,.26)*rim*.6;nuit=nuit/(1.+nuit*.32);
      vec3 clair=mix(vec3(.60,.665,.80),vec3(.985,.988,1.),clamp(pow(df,.62)*1.25,0.,1.)*mix(.35,1.,om));c=mix(nuit,clair,J);
      c*=1.+near*(grain.g*.21+fleck.b*.12+cloud.g*.14);
      float et=step(.9972,ha(floor(p*34.)))*(1.-smoothstep(4.,30.,d));c+=et*df*om*mix(vec3(.8,.9,1.2),vec3(.2),J)*(.5+.5*sin(T*2.+g*40.));
      if(lu[0].w>0.)for(int i=0;i<4;i++){vec4 l=lu[i];if(l.w<=0.)break;vec2 v=l.xy-p;float r2=dot(v,v);c+=vec3(.42,.55,1.)*l.w*(.55+.45*g2)/(1.+r2/(l.z*l.z)*3.2)*max(n.y,0.)*mix(1.,.10,J);}
      if(om1>0.){float a=p.y-om1;c*=1.-.62*exp(-max(a,-a*2.)*.75)*(1.-smoothstep(.40,.47,abs(p.x-N.x)/N.z))*smoothstep(.10,.30,start)*(1.-smoothstep(.5,.62,start));}   /* l'ombre au pied des lettres dressées */
      /* le trait encore chaud, et la pointe qui éclaire les bords du sable */
      if(feu>.004)c=mix(c+feu*(.55+.45*g2)*mix(vec3(.05,.21,.92),vec3(.62,.84,1.25),feu*feu*feu),mix(vec3(.10,.34,.95),vec3(.45,.66,1.),feu*feu),J*min(1.,feu*1.4));
      if(pointe.z>0.){vec2 v=pointe.xy-p;float r2=dot(v,v),k=max(dot(n,normalize(vec3(v.x,.85,v.y))),0.);
        c+=pointe.z*(vec3(.16,.42,1.15)*k*k*1.5/(1.+r2*.42)*(1.-.62*J)+vec3(.75,.92,1.2)*exp(-r2*26.)*(1.-J));
        if(pointe.w>0.)c=mix(c,mix(vec3(.62,.84,1.25),vec3(.08,.32,.95),J),pointe.z*exp(-pow(v.x*9.,2.))*(1.-smoothstep(pointe.w*.8,pointe.w,abs(v.y))));}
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
    else if(B<2.5){ /* l'entrée : un tourbillon apporte le sable, grain par grain, jusqu'à sa place dans les lettres dressées ; à la chute, il jaillit.
        g = place dans le nom, ordre d'arrivée, hasard ; Z = temps, taille, pied des lettres, inclinaison */
      float r1=fract(g.w*7.13+g.x*3.),r2=fract(g.w*13.7+g.y*5.),k=clamp((Z.x-.01-g.z*.20-r1*.05)/.20,0.,1.);k=k*k*(3.-2.*k);
      float s=(Z.z-g.y)*Q.w,o=max(Z.x-.62,0.)*2.7,a=g.w*6.2832+(1.-k)*(5.+3.*r1)+T*.25*(1.-k);
      vec3 but=vec3(Q.x+(g.x-.5)*Q.z,s*sin(Z.w)+.05,Q.y+(Z.z-.5)*Q.w-s*cos(Z.w));
      vec2 v=vec2(cos(g.w*41.),sin(g.w*41.))*(.4+2.6*r1);but.xz+=v*o;but.y+=o*(1.6+5.2*r2)-o*o*6.;
      float loin=(1.-k)*(7.+17.*r1);w=vec3(mix(Q.x,but.x,k)+cos(a)*loin,mix(.3+15.*r2*r2*(.35+.65*r1),but.y,k),mix(Q.y,but.z,k)+sin(a)*loin*.62);
      w.y+=max(sol(w.xz),0.);al=smoothstep(0.,.035,Z.x-g.z*.10)*mix(.95,.20,k*(1.-step(.0001,o)))*(o>0.?1.-smoothstep(.12,.95,o):1.);te=mix(.8,.3,k)+step(.0001,o)*.35;gros=.85+r2*1.1;}
    else if(B<3.5){ /* le message s'envole : g = place dans le texte, deux hasards */
      float a=max(0.,Z.x*1.4-.12-g.x)*Z.z*(.75+.5*g.z);vec2 p=Q.xy+(g.xy-.5)*Q.zw;float h=sol(p);
      p+=vec2(sin(a*2.6+g.w*6.28)*a*.55+a*1.1,-a*a*3.2-a*.6*g.w);w=vec3(p.x,h+.08+a*a*(1.1+1.5*g.z)+sin(a*3.+g.w*9.)*.22*a,p.y);
      al=step(.001,a)*(1.-smoothstep(1.1,2.5,a))*.95;te=smoothstep(.1,1.2,a);gros=.8+g.w*.9;}
    else if(B<4.5){ /* la requête : un filet de sable lumineux d'une couche à l'autre */
      float a=Z.z-g.x,r=.05+.34*g.z*g.z*smoothstep(0.,.5,abs(a));w=vec3(Q.x+cos(g.y*6.2832)*r,mix(Q.z,Q.w,g.x)+(g.w-.5)*.16,Q.y+sin(g.y*6.2832)*r);
      al=Z.x*step(0.,a)*exp(-a*5.5);te=1.;gros=.7+g.w*.9;}
    else if(B<5.5){w=Q.xyz;al=Z.x;te=2.;} /* une étoile */
    else{w=vec3(Q.x+(g.x-.5)*Q.z,Q.y-(g.y-.5)*Q.w,Z.w);al=Z.x*step(g.z,Z.z);te=1.;} /* les traits de la constellation */
    gl_Position=VP*vec4(w,1.);gl_PointSize=B>4.5?(B>5.5?Z.y:Z.y*Q.w):min(Z.y*gros*26./gl_Position.w,Z.y*4.);}`;
  const GF = `precision highp float;uniform float J;varying float al,te;void main(){float r=length(gl_PointCoord-.5),a=te>1.5?al*(exp(-r*30.)*1.5+.40*exp(-r*9.))*(1.-smoothstep(.34,.5,r)):al*(1.-smoothstep(.1,.5,r));a=min(a,1.);gl_FragColor=vec4(mix(mix(vec3(.72,.82,1.),vec3(.42,.50,.66),J),mix(vec3(.70,.87,1.),vec3(.05,.25,.84),J),min(te,1.))*a,a*J);}`;
  /* appareils et blocs : même maillage et même lumière que js/volume.js */
  const OV = `attribute vec3 p,q;attribute vec2 a;attribute float b;varying vec3 n,e;varying vec2 u;varying float m;varying float hy;uniform mat4 VP;uniform mat3 R,W;uniform vec3 T,C;uniform float S,flip;void main(){vec3 w=R*(p*S)+T;n=W*(R*q);e=W*(C-w);u=a;m=b;hy=w.y;w.y*=flip;gl_Position=VP*vec4(w,1.);}`;
  const OF = VOL.FS.replace('varying float m;', 'varying float m;varying float hy;uniform float G,Hs,Jr;').replace('gl_FragColor=vec4(c*K,K);', 'if(m>1.5&&m<2.5)c=texture2D(t,u).rgb*mix(.90,1.,Jr)*Hs+c*.10;c+=vec3(.12,.34,1.)*G*(m<.5?.95:m>2.5?.22:.10);gl_FragColor=vec4(c,1.);');
  /* SEYID debout dans le désert : des tranches du même texte, du dos vers la face. g = place, rang de la tranche (0 au dos, 1 en face).
     Q = cadre du nom ; Z = avancée de la construction, pied des lettres, inclinaison (debout, puis couché), épaisseur.
     R = morceau de l'image à dresser (tout le nom, ou une seule lettre) ; E = enfoncement dans le sable, chaleur. */
  const LV = `${COM}${REL}attribute vec3 g;uniform mat4 VP;uniform vec4 Q,Z,R;uniform vec2 E;varying vec3 u;void main(){u=vec3(R.xy+g.xy*R.zw,g.z);float s=(Z.y-u.y)*Q.w,m=(g.z-1.)*Z.w;vec3 w=vec3(Q.x+(u.x-.5)*Q.z,s*sin(Z.z)+m*cos(Z.z)-E.x,Q.y+(Z.y-.5)*Q.w-s*cos(Z.z)+m*sin(Z.z));w.y+=sol(w.xz)+.03;gl_Position=VP*vec4(w,1.);}`;
  const LF = `${COM}uniform sampler2D tx;uniform vec4 Z;uniform vec2 E;varying vec3 u;void main(){float r=texture2D(tx,u.xy).r,f=smoothstep(.36,.58,r);if(f<.01)discard;
    float h=clamp((Z.y-u.y)/.50,0.,1.),b=ha(floor(u.xy*vec2(420.,210.))+floor(u.z*31.)*3.7),l=Z.x*1.5-h-.18*u.x-.16*b;if(l<0.)discard;
    float g1=ha(floor(u.xy*vec2(900.,450.))),chaud=max(1.-smoothstep(0.,.16,l),E.y);vec3 c;
    if(u.z>.99){vec2 e=vec2(.0035,.007);vec2 t=vec2(texture2D(tx,u.xy-vec2(e.x,0.)).r-texture2D(tx,u.xy+vec2(e.x,0.)).r,texture2D(tx,u.xy+vec2(0.,e.y)).r-texture2D(tx,u.xy-vec2(0.,e.y)).r);
      vec3 n=normalize(vec3(t*2.4,1.));float d=max(dot(n,normalize(vec3(-.55,.62,.62))),0.);
      c=mix(mix(vec3(.05,.085,.22),vec3(.92,1.02,1.28),d*d),mix(vec3(.52,.62,.84),vec3(.97,.98,1.),d),J)*(.86+.28*g1)*(.80+.20*(1.-h*.5));}
    else c=mix(vec3(.035,.06,.16)+vec3(.05,.13,.42)*u.z*u.z,vec3(.40,.50,.74)+.16*u.z,J)*(.8+.4*g1);
    c=mix(c,mix(vec3(.55,.80,1.35),vec3(.10,.34,.95),J),chaud*.85);gl_FragColor=vec4(c*f,f);}`;
  let Sb, Ci, Gr, Ob, Lt;
  try { Sb = prog(SV, SF); Ci = prog(CV, CF); Gr = prog(GV, GF); Ob = prog(OV, OF); Lt = prog(LV, LF); } catch (e) { console.warn('desert', e.message); return plat(); }
  const vbo = (d, k = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, d, gl.STATIC_DRAW); return b; };

  /* ---------- maillages ---------- */
  const nA = coarse ? 96 : 210, nR = coarse ? 210 : 330, gr = new Float32Array((nA + 1) * (nR + 1) * 2), ix = new Uint32Array(nA * nR * 6);
  { let o = 0, q = 0; for (let j = 0; j <= nR; j++) { const r = .3 * Math.pow(1500, j / nR); for (let i = 0; i <= nA; i++) { gr[o++] = i / nA * 2 - 1; gr[o++] = r; } } for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) { const a = j * (nA + 1) + i, b = a + nA + 1; ix.set([a, a + 1, b, b, a + 1, b + 1], q); q += 6; } }
  const bSol = vbo(gr), bIx = vbo(ix, gl.ELEMENT_ARRAY_BUFFER), bQ = vbo(new Float32Array([-1, -1, 3, -1, -1, 3])), nG = coarse ? 2200 : 6500, nD = coarse ? 420 : 900;
  let gs = 11; const al = () => { gs = gs * 16807 % 2147483647; return gs / 2147483647; }; const bG = vbo(new Float32Array(Array.from({ length: nG * 4 }, al)));
  const M = VOL.mesh(), { maker, rr, bevel } = VOL.geo;
  const bloc = (() => { const g = maker(), o = rr(1, 1.5, .10), e = .02, t = .34; g.wall(o, bevel(t, e), 3); g.face(o, e, t / 2, 1, 2, (x, y) => [x + .5, .5 - y / 1.5]); g.face(o, e, -t / 2, -1, 3); return new Float32Array(g.V); })();
  const dalle = (() => { const g = maker(), o = rr(1.5, 1, .07), e = .014, t = .075; g.wall(o, bevel(t, e), 3); g.face(o, e, t / 2, 1, 2, (x, y) => [x / 1.5 + .5, .5 - y]); g.face(o, e, -t / 2, -1, 3); return new Float32Array(g.V); })();
  const pierreM = (() => { const g = maker(), o = rr(2.7, 1, .11), e = .05, t = .42; g.wall(o, bevel(t, e), 3); g.face(o, e, t / 2, 1, 2, (x, y) => [x / 2.7 + .5, .5 - y]); g.face(o, e, -t / 2, -1, 3); return new Float32Array(g.V); })();
  const steleM = (() => { const g = maker(), o = rr(1.36, 1, .07), e = .03, t = .17; g.wall(o, bevel(t, e), 3); g.face(o, e, t / 2, 1, 2, (x, y) => [x / 1.36 + .5, .5 - y]); g.face(o, e, -t / 2, -1, 3); return new Float32Array(g.V); })();
  const mail = { pierre: { b: vbo(pierreM), n: pierreM.length / 9 }, stele: { b: vbo(steleM), n: steleM.length / 9 }, phone: { b: vbo(M.phone), n: M.phone.length / 9, nu: M.phone.nu }, watch: { b: vbo(M.watch), n: M.watch.length / 9 }, bloc: { b: vbo(bloc), n: bloc.length / 9 }, dalle: { b: vbo(dalle), n: dalle.length / 9 } };
  /* ---------- textures : captures réelles, noms des services, texte gravé, lumières de la ville ---------- */
  let refaire = () => {};   /* une capture arrive : l'image fixe (animations réduites) doit être redessinée */
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([6, 7, 10])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
  const pose = (t, c) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
  const photo = (src, coupe) => { const t = tex(), i = new Image(); i.decoding = 'async'; i.onload = () => { const [c, x] = toile(coupe ? 512 : coarse ? 512 : 1024, coupe ? 512 : coarse ? 1024 : 2048); coupe ? x.drawImage(i, 0, 0, i.naturalHeight * coupe, i.naturalHeight, 0, 0, c.width, c.height) : x.drawImage(i, 0, 0, c.width, c.height); pose(t, c); refaire(); }; t.va = () => { if (!i.src) i.src = src; }; return t; };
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
  const nomme = (n, i) => {
    const t=tex(),[c,x]=toile(256,512),bg=x.createLinearGradient(0,0,243,499);
    bg.addColorStop(0,'#2e497c');bg.addColorStop(.45,'#0b1732');bg.addColorStop(1,'#040919');
    x.fillStyle=bg;x.fillRect(0,0,256,512);
    x.fillStyle='#9bcaff';x.font='500 24px monospace';x.fillText('0'+(i+1),21,48);
    x.fillStyle='#fff';x.font='600 39px system-ui';x.fillText(n,19,108,220);
    for(let row=0;row<4;row++){
      const y=148+row*52;
      x.fillStyle='#050c20';x.fillRect(20,y,216,43);
      x.fillStyle='#78b5ff';x.fillRect(30,y+16,8,9);
      x.fillStyle='#3662a4';
      for(let j=0;j<12;j++)x.fillRect(73+j*11,y+10,3,22);
    }
    x.fillStyle='#9ac7ff';x.fillRect(23,390,70,4);pose(t,c);return t;
  };
  /* Le texte gravé. En rouge : la profondeur (le texte flouté, dont les bords deviennent des pentes). En vert : l'instant où
     la pointe passe, de .5 à 1 ; 0 pour ce qui était déjà écrit. trace(u) donne la place de la pointe dans l'image, de 0 à 1. */
  const tT = tex(), [ct, xt] = toile(1024, 512), nE = coarse ? 3200 : 9000, bE = gl.createBuffer();
  const tranches = coarse ? 12 : 16, bL = (() => { const v = [], X = 20, Y = 6; for (let t = 0; t < tranches; t++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) v.push((i + a) / X, (j + b) / Y, t / (tranches - 1)); return vbo(new Float32Array(v)); })(), nL = tranches * 720;
  /* une lettre seule : même volume, maille plus légère */
  const fines = coarse ? 8 : 12, bLettre = (() => { const v = []; for (let t = 0; t < fines; t++) for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) v.push((i + a) / 2, (j + b) / 4, t / (fines - 1)); return vbo(new Float32Array(v)); })(), nLettre = fines * 48, VIE = 720;
  let neufs = [], premier = 0, naiss = [], couche2 = 0, bord0 = null, glisse = 0;
  let dit = null, lettres = [], vieux = [], trace = () => [.5, .5], change = 0;
  const arabe = t => /[\u0600-\u06ff]/.test(t), police = (k, rtl) => `800 ${k}px ${rtl ? '"Noto Sans Arabic",' : ''}Geist,Inter,system-ui,sans-serif`, vert = u => `rgb(0,${Math.round(127.5 + 127.5 * clamp(u))},0)`;
  const creuse = (t, x, y, k, rtl) => { xt.font = police(k, rtl); xt.shadowColor = '#f00'; xt.shadowBlur = Math.max(2.8, k * .024); xt.shadowOffsetX = 3000; xt.fillStyle = '#f00'; xt.textBaseline = 'middle'; xt.direction = rtl ? 'rtl' : 'ltr'; xt.fillText(t, x - 3000, y); xt.shadowBlur = xt.shadowOffsetX = 0; xt.shadowColor = 'transparent'; };   /* le flou passe par l'ombre portée, dessinée hors de la toile : Safari n'a pas « filter » ici */
  let pied = .75; const signer = (mot, k) => {   /* le nom : gravé d'un coup, et des grains tirés dans ses lettres pour l'entrée */
    xt.font = police(k); xt.textAlign = 'left'; xt.textBaseline = 'middle'; const m = xt.measureText(mot); creuse(mot, 512 - m.width / 2, 256, k); pied = (256 + m.actualBoundingBoxDescent) / 512;
    const d = xt.getImageData(0, 0, 1024, 512).data, g = new Float32Array(nE * 4); let n = 0;
    for (let i = 0; i < 90000 && n < nE; i++) { const x = al() * 1024 | 0, y = al() * 512 | 0; if (d[(y * 1024 + x) * 4] > 120) g.set([x / 1024, y / 512, clamp(x / 1024 * .55 + (pied - y / 512) * .9), al()], n++ * 4); }
    gl.bindBuffer(gl.ARRAY_BUFFER, bE); gl.bufferData(gl.ARRAY_BUFFER, g, gl.STATIC_DRAW);
    xt.globalCompositeOperation = 'lighter'; xt.fillStyle = '#0f0'; xt.fillRect(0, 0, 1024, 512); xt.globalCompositeOperation = 'source-over'; lettres = []; vieux = []; change = 0;
  };
  const graver = (s, max = 330, nomV = '') => {
    const cle = s + '\u0000' + nomV; if (cle === dit) return false; dit = cle; xt.globalCompositeOperation = 'source-over'; xt.fillStyle = '#000'; xt.fillRect(0, 0, 1024, 512);
    if (max === 330) { signer(s, max); pose(tT, ct); return true; }
    s = s.replace(/ ([:;!?»])/g, '\u00a0$1'); const mots = s.split(/[^\S\u00a0]+/), rtl = arabe(s); let k = max, L = [s], sk = 0;
    for (; k > 34; k -= 6) { xt.font = police(k, rtl); sk = nomV ? Math.max(34, k * .42) : 0; L = ['']; mots.forEach(m => { const q = L[L.length - 1], z = q ? q + ' ' + m : m; if (q && xt.measureText(z).width > (haut ? 960 : 800)) L.push(m); else L[L.length - 1] = z; }); if (L.length * k * 1.08 + sk * 1.5 < 480 && L.every(l => xt.measureText(l).width <= (haut ? 975 : 815))) break; }
    const haut0 = 256 - (L.length * k * 1.08 + sk * 1.5) / 2, C = [], lignes = L.map((t, i) => ({ t, k, rtl, y: haut0 + (i + .5) * k * 1.08 })); if (nomV) lignes.push({ t: '— ' + nomV, k: sk, rtl: arabe(nomV), y: haut0 + L.length * k * 1.08 + sk * .85 });
    lignes.forEach((l, i) => { l.h = i ? Math.round((lignes[i - 1].y + l.y) / 2) : 0; l.b = i < lignes.length - 1 ? Math.round((l.y + lignes[i + 1].y) / 2) : 512; });   /* une bande par ligne, sans recouvrement */
    lignes.forEach(l => { xt.font = police(l.k, l.rtl); xt.direction = l.rtl ? 'rtl' : 'ltr'; const w = xt.measureText(l.t).width, d = l.rtl ? -1 : 1, x0 = 512 - d * w / 2; xt.textAlign = l.rtl ? 'right' : 'left'; creuse(l.t, x0, l.y, l.k, l.rtl); let u = '', a = 0; for (const c of l.t) { u += c; const b = Math.max(a, xt.measureText(u).width); C.push({ c: c === '\u00a0' ? ' ' : c, a: x0 + d * a, b: x0 + d * b, y: l.y, k: l.k, h: l.h, l: l.b - l.h }); a = b; } });
    /* seules les lettres nouvelles passent sous la pointe ; les autres sont déjà dans le sable */
    let i = 0, j = 0; const n = C.length, o = vieux.length; while (i < n && i < o && C[i].c === vieux[i]) i++; while (j < n - i && j < o - i && C[n - 1 - j].c === vieux[o - 1 - j]) j++;
    const neuf = C.slice(i, n - j), m = neuf.length; lettres = C.map(c => c.c); change = m;
    /* en vert, le rang de chaque lettre neuve : elle ne s'imprime dans le sable qu'une fois retombée */
    xt.globalCompositeOperation = 'lighter'; neuf.forEach((c, i) => { xt.fillStyle = vert((i + .5) / m); const g0 = Math.round(Math.min(c.a, c.b)) - (!i && c.b >= c.a ? 6 : 0), g1 = Math.round(Math.max(c.a, c.b)) + (!i && c.b < c.a ? 6 : 0); xt.fillRect(g0, c.h, g1 - g0, c.l); }); xt.globalCompositeOperation = 'source-over';
    neufs = neuf; premier = i; naiss.length = Math.min(naiss.length, i + m);
    /* la ligne se recentre à chaque lettre : on la fait glisser au lieu de sauter */
    const debut = C.length && lignes.length === 1 ? { x: C[0].a, k: C[0].k } : null; if (debut && bord0 && bord0.k === debut.k && i) glisse += (bord0.x - debut.x) / 1024; bord0 = debut;
    const fin = C.at(-1) || { a: 512, b: 512, y: 256, k: max }; trace = u => { if (!m) return [fin.b / 1024, fin.y / 512, 0, fin.k]; const f = clamp(u) * m, i = Math.min(m - 1, Math.floor(f)), c = neuf[i], r = f - i; return [mix(c.a, c.b, r) / 1024, (c.y + (u < 1 ? S(r * 9.4) * c.k * .2 : 0)) / 512, c.c === ' ' ? .1 : 1, c.k]; };
    pose(tT, ct); return true;
  };
  const tV = tex(); { const [c, x] = toile(2048, 256); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 256); const bat = (a, w, h) => { x.fillStyle = '#00f'; x.fillRect(a, 256 - h, w, h); }; let a = 60; while (a < 1980) { const m = Math.exp(-Math.pow((a - 1100) / 420, 2)), w = 14 + al() * 44, h = (12 + al() * 34 + 16 * m) * Math.pow(m, .8); bat(a, w, h); a += w * (.7 + al() * .5); }
    bat(1236, 44, 128); bat(1246, 24, 150); /* un minaret carré, comme il y en a à Rabat */ x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 1100; i++) { const q = 70 + al() * 1900, m = Math.exp(-Math.pow((q - 1100) / 420, 2)); if (al() > m) continue; const y = 254 - al() * 46 * m, r = 1.2 + al() * 1.7; x.fillStyle = `rgba(255,0,0,${.35 + al() * .65})`; x.beginPath(); x.arc(q, y, r, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,0,0,1)'; x.beginPath(); x.arc(1258, 102, 2.6, 0, TAU); x.fill(); pose(tV, c); }

  /* ---------- les étapes : objets, puis caméra ---------- */
  const O = [], obj = (k, t, x, z, s, o = {}) => { const e = { k, t, x, z, s, x0: x, z0: z, s0: s, ry: 0, rx: 0, rz: 0, bas: .12, G: 0, m: 0, ...o }; O.push(e); return e; };
  const PX = '/assets/projets/', E = {};
  const place = (z, dx = 0) => [chemin(z) + dx, z];
  const nomsS = NOMS, Z1 = -158, Z2 = -244, Z3 = -330, Z4 = -414;
  E.services = nomsS.map((n, i) => { const r = i / 5, a = -1.05 + r * 2.1; return obj('bloc', nomme(n,i), chemin(Z1) + S(a) * 10.6, Z1 - Math.cos(a) * 9 + 6, 3.3 + (i % 2) * .7, { ry: -a * .62, rz: (i % 2 ? 1 : -1) * .035, rx: -.04, bas: .018, et: 'services', d: i * .07 }); });
  blocs = E.services;
  E.exam = [['cours', 0, 0, 4.82, 0], ['qcm', -7.4, -5, 4.1, .34], ['cartes', 7.4, -6, 4.1, -.34]].map(([n, dx, dz, s, ry], i) => obj('phone', photo(PX + 'exam-ai/' + n + '.webp'), chemin(Z2) + dx, Z2 + dz, s, { ry, rz: [.03, -.05, .06][i], rx: -.05, bas:-.018, et: 'exam', d: i * .12 }));
  E.odeurs = [obj('phone', photo(PX + 'bibliotheque-odeurs/ios-accueil.webp'), chemin(Z3) + 2.2, Z3 - 2, 4.54, { ry: -.2, rz: -.05, rx: -.05, bas:-.014, et: 'odeurs', ile: true }), obj('watch', photo(PX + 'bibliotheque-odeurs/watch.webp', .83), chemin(Z3) - 4.4, Z3 + 4, 4.1, { ry: .34, rx: -.32, rz: .16, bas: .02, et: 'odeurs', d: .14, h: 1.3 })];
  /* La pile : l'interface en haut, l'API au milieu, les données en bas. Elles sortent du sable l'une après l'autre. */
  E.pile=dalles=[9.2,5.55,1.9].map((alt,i)=>obj('dalle',tex(),chemin(Z4),Z4,5.2,{alt,rang:i,et:'pile',ry:-.24,d:(2-i)*.13}));
  peindre=()=>{
    const MONO='ui-monospace,Menlo,Consolas,monospace',rtl=root.dir==='rtl',L=920,D=L-54;
    dalles.forEach((o,i)=>{
      const [c,x]=toile(1024,512);x.scale(1024/L,1);   /* tailles en puissance de deux (exigées par WebGL) ; un peu serré : couché, le texte s'élargit */
      const bg=x.createLinearGradient(0,0,600,512);bg.addColorStop(0,['#1b4fb4','#132f63','#0e2045'][i]);bg.addColorStop(1,'#040a1c');x.fillStyle=bg;x.fillRect(0,0,L,512);
      x.fillStyle='#fff';x.font='600 58px Geist,"Noto Sans Arabic",system-ui';x.textBaseline='middle';x.textAlign=rtl?'right':'left';x.fillText(A.t(['dz.ui','dz.api','dz.base'][i]),rtl?D:54,82);
      x.fillStyle='#ffffff38';x.fillRect(54,128,L-108,2);x.textAlign='left';
      if(i===0){   /* la même constellation que dans le ciel */
        const at=([u,v])=>[250+u*430,168+v*290];x.lineWidth=5;x.strokeStyle='#8fc4ff';
        TRAITS.forEach(([a,b])=>{x.globalAlpha=b<ciel.vues?1:.3;x.setLineDash(b<ciel.vues?[]:[4,13]);x.beginPath();x.moveTo(...at(PTS[a]));x.lineTo(...at(PTS[b]));x.stroke();});x.setLineDash([]);
        PTS.forEach((p,n)=>{x.globalAlpha=n<ciel.vues?1:.55;x.fillStyle=n<ciel.vues?'#fff':'#5b86c9';x.beginPath();x.arc(...at(p),n<ciel.vues?16:10,0,TAU);x.fill();});x.globalAlpha=1;
      }
      if(i===1)ciel.journal.slice(-2).forEach(([q,r],n,l)=>{const y=196+n*156,neuf=n===l.length-1;x.globalAlpha=neuf?1:.6;x.font=`600 58px ${MONO}`;x.fillStyle='#fff';x.fillText(q,54,y);x.font=`500 50px ${MONO}`;x.fillStyle='#8cc8ff';x.fillText('→ '+r,54,y+66);x.globalAlpha=1;});
      if(i===2){
        const l=base.lire().slice(0,ciel.lignes).slice(-4),C=[64,330,620];x.font=`500 40px ${MONO}`;x.fillStyle='#8fb4e8';['id','x','y'].forEach((t,n)=>x.fillText(t,C[n],166));
        l.forEach((r,n)=>{const y=228+n*68,neuf=n===l.length-1;if(neuf){x.fillStyle='#2563eb99';x.fillRect(42,y-32,L-84,64);}x.font=`600 48px ${MONO}`;x.fillStyle='#fff';[r.id,r.x.toFixed(2),r.y.toFixed(2)].forEach((t,n)=>x.fillText(t,C[n],y));});
      }
      pose(o.t,c);
    });
    refaire();
  };
  peindre();
  O.forEach(o=>o.baseYaw=o.ry);
  /* caméra : [x, y, z] et cible [x, y, z] ; s : place de l'objet à l'écran, à droite (+) ou à gauche (−) */
  const K = {
    nom: { p: [2, 16.5, 25], c: [0, .2, 1.2], s: 0, g: 1 }, cote: { p: [-30, 15, -50], c: [-78, -4, -112], s: 0 },
    services: { p: [chemin(Z1) + 1, 6.6, Z1 + 34], c: [chemin(Z1), 2.8, Z1], s: .34 }, exam: { p: [chemin(Z2) - 2, 4.2, Z2 + 29], c: [chemin(Z2), 4.64, Z2], s: .41 },
    odeurs: { p: [chemin(Z3) + 3, 4, Z3 + 24], c: [chemin(Z3) - .6, 4.36, Z3], s: -.36 }, pile: { p: [chemin(Z4) - 2, 5.4, Z4 + 25], c: [chemin(Z4), 7.6, Z4], s: .40 },
    large: { p: [22, 30, -452], c: [-30, 2, -560], s: 0 }, savoir: { p: [chemin(-558)-6, 6.8, -510], c: [chemin(-558)+1.5,10,-555], s: .46 }, route: { p: [chemin(-590)+5, 20,-590], c: [chemin(-622),1,-622], s: .39 },
    term: { p: [chemin(-660) + 3, 5, -660], c: [chemin(-720)-6,11,-730], s: 0 }, trace: { p: [chemin(-742) + .5, 14.5, -722], c: [chemin(-742), 0, -741.5], s: 0, g: 1 }, rabat: { p: [-36, 6.6, -811], c: [-22, 9.5, -879], s: .39, v: 1 }
  };
  const etapes = secs.map(e => ({ e, k: e.dataset.k, ...K[e.dataset.k] })).filter(e => e.p); if (!etapes.length) return plat();

  /* ---------- mesure et caméra ---------- */
  let intro=0, debut=null, light=0, arrival=null;
  let W = 0, H = 0, dpr = 1, ech = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.5), haut = false, mx = 0, my = 0, ax = 0, ay = 0, souffle = 0, onde = [0, 0, -99], pos = -1, J = jour() ? 1 : 0, nk = 0, fil = 20, t0 = performance.now(), T = 0;
  let aMesurer = false;   /* changer la taille efface la toile : toujours juste avant de dessiner, jamais après */
  const mesure = () => { aMesurer = false; W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; haut = W / H < .82 || W <= 860; dpr = Math.min(ech, Math.sqrt(3.2e6 / (W * H))); const lw = Math.round(W * dpr), lh = Math.round(H * dpr); if (cv.width !== lw || cv.height !== lh) { cv.width = lw; cv.height = lh; } etapes.forEach(e => { const r = e.e.getBoundingClientRect(); e.y0 = r.top + scrollY; e.h = r.height; e.c0 ??= e.e.querySelector('.dz-c'); e.libre = !e.tenu && getComputedStyle(e.c0).position !== 'sticky'; e.y = e.y0 + (r.height - H) / 2; }); O.forEach((o, i) => { const c = chemin(o.z0), sv = o.et === 'services'; o.x = haut ? c + (o.x0 - c) * (sv ? .50 : .56) : o.x0; o.z = haut && o.k === 'watch' ? o.z0 + 1.5 : o.z0;
      o.s = o.s0 * (haut && o.k === 'watch' ? .8 : 1);
      if (haut && sv) {
        const scale=clamp(W/H*2.1,.66,1);
        o.x=chemin(Z1)+(i-2.5)*3*scale;
        o.z=Z1;
        o.s=2.67*scale;
      }
      o.anchor=o.x; }); etapes[0].y = 0; const fin = root.scrollHeight - H; etapes.forEach(e => { e.y = Math.min(e.y, fin); }); };
  // Le geste reste natif. La caméra suit le défilement sans jamais repartir en arrière :
  // un cran de molette après l'autre, elle avance. Après une vraie pause entre deux
  // scènes, elle termine doucement dans le sens du geste.
  let lastScroll=-Infinity,sens=1,yVu=scrollY,visee=-1,yPose=null;
  const cible = now => {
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
  const marche = { i: 0, k: 0, but: 0, on: 0 }, borneZ = i => -622 - i * 10.5;   /* le parcours ouvert : la caméra descend et avance de borne en borne */
  const vise = () => {
    const i = Math.min(Math.floor(pos), etapes.length - 1), a = etapes[i], b = etapes[Math.min(i + 1, etapes.length - 1)], k = pos - i, rec = haut ? 1.34 : W / H < 1.25 ? 1.14 : 1, q = e => { const p = e.p, c = e.c; return p.map((v, n) => c[n] + (v - c[n]) * (e.g || e.v || e.k === 'cote' || e.k === 'large' ? (haut && e.g ? 1.55 : 1) : rec)); };
    const pa = q(a), pb = q(b), P = pa.map((v, n) => mix(v, pb[n], k)), c = a.c.map((v, n) => mix(v, b.c[n], k)), st = calme() ? 0 : 1; // Survoler les décors entre deux étapes au lieu de les traverser.
    const arc=S(Math.PI*k)**2;
    P[1]+=arc*(a.k==='savoir'?30:a.k==='route'?6:10);
    if(a.k==='savoir')c[1]+=arc*7;
    P[0]+=arc*(a.k==='odeurs'?-3:3);
    const pres=(1-ss(.46,.98,intro))*(1-clamp(pos*2))*st;   /* l'entrée : la caméra attend plus bas, face aux lettres, puis s'élève quand elles tombent */
    if(pres>0){P[1]-=pres*(haut?7.8:3.6);P[2]+=pres*(haut?3:clamp(15.5*H/W,7,12));P[0]-=pres*(haut?3.3:2.6);c[0]-=pres*(haut?.5:.4);c[1]+=pres*(haut?4.4:3.0);}
    if(st&&intro>CHUTE&&intro<.9&&pos<.5){const q=(intro-CHUTE)*3.5;P[1]+=S(q*38)*.16*Math.exp(-q*5.5);}
    const mw = marche.k * (a.k === 'route' ? 1 - k : b.k === 'route' ? k : 0); if (mw > .001) { const z0 = borneZ(0), z1 = borneZ(marche.i), dx = chemin(z1) - chemin(z0), cote = -Math.cos(marche.i * Math.PI) * (haut ? 4.6 : 3.4); P[0] += mw * (dx - 3 + cote * .8); P[1] -= mw * (haut ? 11 : 10.5); P[2] += mw * (z1 - z0 - (haut ? 6 : 7)); c[0] += mw * (dx + cote); c[1] += mw * 1.4; c[2] += mw * (z1 - z0); }
    P[0] += ax * .9 * st; P[1] += -ay * .55 * st + S(T * .35) * .10 * st; P[1] = Math.max(P[1], sol(P[0], P[2]) + 1.7, 1.5);
    const f = [c[0] - P[0], c[1] - P[1], c[2] - P[2]], l = Math.hypot(...f), F = f.map(v => v / l), r = [-F[2], 0, F[0]], rl = Math.hypot(...r), Rr = r.map(v => v / rl), U = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
    const V = new Float32Array([Rr[0], U[0], -F[0], 0, Rr[1], U[1], -F[1], 0, Rr[2], U[2], -F[2], 0, -(Rr[0] * P[0] + Rr[1] * P[1] + Rr[2] * P[2]), -(U[0] * P[0] + U[1] * P[1] + U[2] * P[2]), F[0] * P[0] + F[1] * P[1] + F[2] * P[2], 1]);
    const fov = (haut ? 54 : 42) * Math.PI / 180, fo = mix(1, clavier.z, clavier.k) / Math.tan(fov / 2), n = .85, z = 900, rt = root.dir === 'rtl' ? -1 : 1, sx = haut ? 0 : mix(a.s || 0, b.s || 0, k) * rt, h = e => haut ? (e.g ? (H < 560 && e.k === 'trace' ? .52 : .22) : e.v ? .41 : e.s ? .30 : 0) : 0, sy = mix(mix(h(a), h(b), k), clavier.sy, clavier.k);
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
  const HT = { phone: VOL.H + .07, watch: 1.5, bloc: 1.5, dalle: .8 };
  /* Repères de la traversée. Un tampon par lieu, coordonnées du terrain,
     deuxième vue sous la ligne d'eau pour les reflets. */
  // Liaisons de services projetées avec la même caméra que les modules.
  const links=(()=>{
    const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
    svg.setAttribute('aria-hidden','true');svg.classList.add('dz-links');
    $('[data-k=services] .dz-c').prepend(svg);
    const wires=[[0,1],[1,3],[0,2],[3,4],[3,5],[0,3]].map(([i,j])=>{
      const path=document.createElementNS(ns,'path');svg.append(path);
      return {i,j,path};
    });
    const dot=document.createElementNS(ns,'circle');svg.append(dot);dot.setAttribute('r','4');
    let active=false;
    return vu=>{
      const fade=clamp(1.25-Math.abs(pos-2)*4);
      if(!fade){if(active)svg.style.opacity=0;active=false;return;}
      active=true;svg.style.opacity=fade;dot.style.opacity=0;
      const nodes=blocs.map(o=>{
        const obj=vu.find(v=>v.o===o);
        if(!obj)return null;
        const m=cam.VP,f=i=>m[i]*o.x+m[4+i]*(obj.y+obj.ht*.5)+m[8+i]*o.z+m[12+i];
        return [W*(1+f(0)/f(3))*.5,H*(1-f(1)/f(3))*.5];
      });
      for(const {i,j,path} of wires){
        if(!nodes[i]||!nodes[j]){path.d0='';path.removeAttribute('d');continue;}
        const [x,y]=nodes[i],[u,v]=nodes[j],h=Math.min(y,v)-Math.min(100,22+Math.abs(x-u)*.22);
        const d='M'+[x,y].map(n=>n.toFixed(1))+' C'+[x,h,u,h,u,v].map(n=>n.toFixed(1));if(path.d0!==d){path.d0=d;path.setAttribute('d',d);}
        const current=packet&&((packet.from===i&&packet.to===j)||(packet.from===j&&packet.to===i));
        const t=current?clamp((performance.now()-packet.at)/720):1;
        path.classList.toggle('active',!!current&&t<1&&!calme());
        if(current&&!calme()&&t<1){
          const f=packet.from===i?t:1-t,b=1-f;
          dot.style.opacity=1;dot.setAttribute('cx',mix(x,u,lisse(f)));
          dot.setAttribute('cy',y*b*b*b+3*h*f*b+v*f*f*f);
        }
      }
    };
  })();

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
      varying vec3 world; varying float kind;uniform vec4 eclat;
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
        }else{
          c=vec3(.035,.11,.32)*(.7+tint)+.45*J;
          c+=vec3(.26,.44,.7)*pow(.5+.5*cos(uv.x*1.4+uv.y*.14),8.);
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
          }else if(k<2.5 && h>3.4 && p.z< -871. && p.z> -876. && abs(p.x+25.)<4.1){
            // Panneaux en creux et entrelacs du minaret.
            vec2 weave=vec2(p.x*3.72,h*1.9);
            vec2 rhombus=abs(fract(vec2(weave.x+weave.y,weave.y-weave.x))-.5);
            float tracery=1.-smoothstep(.045,.14,min(rhombus.x,rhombus.y));
            c+=vec3(.22,.38,.71)*(.31+.69*lit)*(.29+.58*tracery);
          }else if(k>2.5&&k<3.5)c*=.21+lit*1.65+.66*J;
          else if(k>4.5&&k<5.5)c*=.38+lit*1.02+.46*J;
          else if(k>5.5)c+=vec3(.09,.22,.57)*lit*(.4+.6*sin(h*.17));
          mist*=.57;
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
    function palm(x,z,height,base=0) {
      const lean=(rand()-.5)*.46, tip=[x+height*lean,base+height,z];
      for(let i=0;i<8;i++){
        const trunk=t=>[x+height*lean*t*t,base+height*t,z];
        beam(trunk(i/8),trunk((i+1)/8),height*(.021-i*.001),2.42);
      }
      for(let j=0;j<19;j++){
        const a=j*2.4,dx=Math.cos(a),dz=S(a),len=height*(.34+.2*rand()),arch=1.14-j*.081;
        const pos=(t,u=0,drop=0)=>[tip[0]+len*(dx*t-dz*u),tip[1]+len*(arch*t-.92*t*t-drop),z+len*(dz*t+dx*u)];
        const count=coarse?14:23,shade=.09+.43*rand();
        for(let n=0;n<count;n++){
          const t=n/count,e=1/count,v=(.025+.085*S(t*3.13))*(.81+rand()*.34);
          face(pos(t,-.004),pos(t+e,-.004),pos(t+e,.004),pos(t,.004),4.45);
          for(const side of [-1,1]){
            const k=t+v*.81+.036;
            face(pos(t),pos(t+e*.77),pos(k+.007,side*v,v*.73),pos(k,side*v,v*.72),4+shade+rand()*.18);
          }
        }
      }
    }
    for(const z of [Z1,Z2,Z3]){
      const x=chemin(z);
      for(const side of [-1,1]){
        for(let i=0;i<3;i++)palm(x+side*(12+i*4+rand()*2),z-10-i*6,7+rand()*6.4);
        for(let i=0;i<13;i++)solid(x+side*(10+rand()*18),-2,z-10-rand()*8,2+rand()*3,2.5+rand()*2,3,2,.48,rand());
      }
      save(z-15,102,true);
    }

    // Adrar : ruelles et minaret carré inspirés des murs en pierre de Chinguetti.
    const ksar=chemin(-558);
    for(let row=0;row<4;row++)for(let i=-7;i<=7;i++){
      const x=ksar+i*6+rand(),z=-562-row*7+rand()*2,h=4+rand()*5+row*1.65;
      solid(x,-2,z,6.65,h+2,6,1,.97);
      solid(x,h,z,6.52,.4,6.05,1);
      for(let j=-1;j<=1;j++){
        solid(x+j*1.72,h-1.64,z+2.99,.48,.67,.18,rand()>.81?3:2);
        solid(x+j*1.72,h-.52,z+3.05,.17,.17,.6,2);
      }
    }
    const tx=ksar+1.5,tz=-555;
    solid(tx,0,tz,6.8,19,6.8,1,.84,.28);
    for(const y of [4,9,14,17.5,18.3,19]){
      const w=7-y*.055;
      solid(tx,y,tz,w,.22,w,1,1,.28);
      if(y<16)solid(tx-.7,y+1.65,tz+3.29-y*.029,.46,1.12,.48,2,1,.28);
    }
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=tx+2.34*(i*.961-j*.276),z=tz+2.34*(j*.961+i*.276);
      solid(x,19,z,1.1,1.68,1.1,1,.6,.28);solid(x,20.6,z,.42,.67,.42,1,.28);
    }
    for(let i=-6;i<7;i++){
      const x=ksar+i*5,z=-545-Math.abs(i%3);
      if(i===0)continue;
      const h=4.4+rand()*2.6;
      solid(x,-1,z,5.1,h,5,1);
      solid(x,h-1,z,5.2,.29,5,1);
      solid(x,1,z+2.52,1.4,2.3,.1,2);
      for(let j=-2;j<=2;j++)solid(x+j*.27,1.25,z+2.6,.045,1.94,.04,6);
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

    // Bouregreg : rive en pierre, colonnade, tour Hassan, pont et tour Mohammed VI.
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
    const tower=-24;
    solid(tower,-1,-878,8.6,23,8.6,1,.95,.29);
    for(let j=0;j<3;j++){
      const y=3.4+j*5.91;
      solid(tower,y,-878,8.95-j*.12,.24,8.95-j*.12,1,1,.29);
      for(let i=-2;i<=2;i++){
        const dx=i*1.3,x=tower+dx*.958-1.26,z=-878+dx*.286+4.19-j*.06;
        solid(x,y+.4,z,.79,3.6,.22,2,1,.29);
        for(let f=0;f<6;f++){
          const point=t=>[x+.48*Math.cos(t),y+4+.94*S(t),z+.14*Math.cos(t)+.1];
          beam(point(f*Math.PI/6),point((f+1)*Math.PI/6),.069,1.92);
        }
        if(i===0)solid(x,y+.4,z+.14,.24,2,.13,3);
      }
    }
    for(const [y,w] of [[21.55,8.5],[21.96,8.64],[22.1,8.39],[3.12,8.94]]){
      solid(tower,y,-878,w,.125,w,1,1,.29);
    }
    for(let i=-3;i<=3;i++){
      const dx=i*1.11;
      solid(tower+dx*.958-1.28,21,-878+dx*.286+4.14,.29,.34,.22,2,1,.29);
    }
    for(let i=0;i<16;i++){
      const x=tower-8+i*1.4;
      solid(x,-.3,-871,.58,3+i%3*.38,.58,1);
      solid(x,2.69+i%3*.38,-871,.76,.19,.76,1);
    }
    for(let j=0;j<34;j++){
      const w=5.6-4.65*Math.pow(j/34,1.8),x=-6+j*.047;
      solid(x,j*.91,-903,w,.94,w,6,.98,.43);
      solid(x,j*.91,-903,w+.09,.054,w+.09,3,1,.43);
    }
    beam([-4.45,30,-903],[-4.45,34,-903],.065,3.85);
    solid(-58,3,-866,47,.63,1.8,2);
    solid(-58,3.53,-865,47,.115,.18,3);
    for(const x of [-69,-47]){
      solid(x,0,-866,1.1,11,1.1,1,.51);
      for(let j=-9;j<=9;j++)if(j)beam([x,10.9-Math.abs(j)*.32,-866],[x+j*1.18,3.64,-866],.039,3.42);
    }
    // Promenade, éclairage de rive, garde-corps et balises de la tour.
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
    for(let j=0;j<30;j++){
      const t=j/30;
      const edge=u=>[-6+1.58*u+2.4*(1.-u*u),.15+u*30.82,-899.45-u*2.84];
      beam(edge(t),edge(t+1/30),.044,3.77);
    }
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
    function render(mirror,devices){
      const visible=sets.filter(s=>Math.abs(s.z-cam.P[2])<s.r&&s.z<cam.P[2]+34&&(!mirror||s.water));
      if(!visible.length||mirror&&!ok)return false;
      if(mirror){
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,size,size);
        gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      }
      com(pr);gl.uniform1f(pr.u.mirror,mirror?-1:1);gl.uniform4f(pr.u.eclat,tx,phare.y,tz,phare.f);
      for(const s of visible){attr(pr,s.buffer,[['p',3,0],['material',1,3]],4);gl.drawArrays(gl.TRIANGLES,0,s.count);}
      fin(pr);
      if(mirror){drawDevices(devices,-1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);}
      return true;
    }
    /* premier usage d'un nuanceur : la carte graphique le prépare, et l'image attend. Autant le faire avant d'ouvrir le rideau. */
    function chauffe(){
      for(const f of [fb,null]){
        gl.bindFramebuffer(gl.FRAMEBUFFER,f);
        com(pr);gl.uniform1f(pr.u.mirror,1);attr(pr,sets[0].buffer,[['p',3,0],['material',1,3]],4);gl.drawArrays(gl.TRIANGLES,0,3);fin(pr);
        gl.useProgram(Ob.p);attr(Ob,mail.bloc.b,[['p',3,0],['q',3,3],['a',2,6],['b',1,8]],9);gl.drawArrays(gl.TRIANGLES,0,3);fin(Ob);
      }
      sets.forEach(s=>gl.bindBuffer(gl.ARRAY_BUFFER,s.buffer));
    }
    return {render,image,chauffe};
  })();

  // Ancrer les deux villes sur le fil réel du relief, même en vue portrait.
  // Le tracé SVG original sert uniquement de carte de repli sans WebGL.
  const routePins=(()=>{
    const box=$('.dz-road'),svg=box.querySelector('svg');
    const rings=svg.querySelectorAll('circle'),names=svg.querySelectorAll('text');
    const stage=etapes.findIndex(e=>e.k==='route');
    let shown=false,trace='';
    box.classList.add('projected');
    return ()=>{
      const fade=clamp(1.2-Math.abs(pos-stage)*5);
      if(!fade){if(shown)box.style.opacity=0;shown=false;return;}
      shown=true;
      box.style.opacity=fade;
      const m=cam.VP;
      const lieu=[0,1].map(i=>{
        const z=i ? (haut?-648:-637) : (haut?-612:-611),x=chemin(z),y=sol(x,z);
        const f=k=>m[k]*x+m[k+4]*y+m[k+8]*z+m[k+12];
        return [Math.round(W*(1+f(0)/f(3)))*.5,Math.round(H*(1-f(1)/f(3)))*.5];
      });
      const neuf=[W,H,lieu].join();if(neuf===trace)return;trace=neuf;
      svg.setAttribute('viewBox','0 0 '+W+' '+H);
      for(let i=0;i<2;i++){
        const [u,v]=lieu[i];
        for(const circle of [rings[i],rings[i+2]]){
          circle.setAttribute('cx',u);circle.setAttribute('cy',v);
        }
        const left=i===1||u+150>W;
        names[i].setAttribute('x',u+(left?-24:24));names[i].setAttribute('y',v+6);
        names[i].setAttribute('text-anchor',left?'end':'start');
      }
    };
  })();

  function drawDevices(vu,flip){
    /* appareils et blocs */
    if (vu.length) { gl.useProgram(Ob.p); gl.uniform1f(Ob.u.flip,flip); gl.uniformMatrix4fv(Ob.u.VP, false, cam.VP); gl.uniformMatrix3fv(Ob.u.W, false, cam.W); gl.uniform3fv(Ob.u.C, cam.P); gl.uniform2f(Ob.u.l, ax * .6, ay * .6); if (Ob.u.K) gl.uniform1f(Ob.u.K, 1); gl.uniform1f(Ob.u.Jr, J);
      vu.forEach(v => { const o = v.o, me = mail[o.k]; o.t.va && o.t.va(); gl.uniformMatrix3fv(Ob.u.R, false, o.alt ? couche(o.ry + (calme() ? 0 : ax * .08)) : R3(o.rx, o.ry + (calme() ? 0 : ax * .05), o.rz)); gl.uniform3f(Ob.u.T, o.x, v.y, o.z); gl.uniform1f(Ob.u.S, o.s); gl.uniform1f(Ob.u.G, o.G); gl.uniform1f(Ob.u.Hs, o.k === 'bloc' || o.alt ? 1 + o.G * 1.4 : 1); unite(0, o.t, Ob.u.t); attr(Ob, me.b, [['p', 3, 0], ['q', 3, 3], ['a', 2, 6], ['b', 1, 8]], 9); gl.drawArrays(gl.TRIANGLES, 0, o.ile ? me.nu : me.n); }); fin(Ob); }
  }
  /* La constellation « </> » : chaque étoile allumée est une ligne de la base. */
  const iPile = etapes.findIndex(e => e.k === 'pile'), nT = 26, bT = vbo(new Float32Array(TRAITS.flatMap(([a, b]) => Array.from({ length: nT }, (_, i) => { const t = .09 + .82 * i / (nT - 1); return [mix(PTS[a][0], PTS[b][0], t), mix(PTS[a][1], PTS[b][1], t), b + t * .95, 0]; }).flat())));
  let traces = ciel.vues; const nes = [];
  const constellation = grains => {
    const f = calme() ? +(Math.round(pos) === iPile) : clamp(1.7 - Math.abs(pos - iPile) * 2.6); if (iPile < 0 || f <= 0) return;
    const now = performance.now(), z = Z4 - 62, cx = chemin(Z4) + (haut ? 1.5 : 1), cy = haut ? 37.5 : 38, lx = haut ? 27 : 32, ly = haut ? 11.5 : 13.5, ou = i => [cx + (PTS[i][0] - .5) * lx, cy - (PTS[i][1] - .5) * ly, z];
    traces = calme() ? ciel.vues : ciel.vues < traces ? ciel.vues : Math.min(ciel.vues, traces + .028);
    gl.uniform4f(Gr.u.Q, cx, cy, lx, ly); const tout = ciel.vues >= PTS.length && traces >= PTS.length ? 1 : 0; gl.uniform4f(Gr.u.Z, f * (tout ? .85 + (calme() ? 0 : .15 * S(T * 2.4)) : .6), dpr * (tout ? 2.6 : 1.9), traces, z); grains(bT, 6, nT * TRAITS.length);
    const point = (q, taille, a) => { gl.uniform4f(Gr.u.Q, q[0], q[1], q[2], taille); gl.uniform4f(Gr.u.Z, a, dpr, 0, 0); gl.drawArrays(gl.POINTS, 0, 1); }; gl.uniform1f(Gr.u.B, 5);
    PTS.forEach((_, i) => { const la = i < ciel.vues; if (la && !nes[i]) nes[i] = now; if (!la) nes[i] = 0; const age = now - (nes[i] || now); point(ou(i), la ? (tout ? 54 : 40) * (1 + (calme() || i < DEPART ? 0 : 1.7 * Math.exp(-age / 260))) : 20, f * (la ? .88 + (calme() ? 0 : .12 * S(T * 1.9 + i * 1.7)) : .5)); });
    if (calme() || !dalles[0].yc) return;
    ciel.vols.forEach(v => { const t = (now - v.at) / 400, n = Math.floor(t), o = dalles[0], p = [o.x + S(o.ry) * 2.3, o.z + Math.cos(o.ry) * 2.3], y = i => dalles[i].yc;
      if (n < 4) { const [a, b] = [[0, 1], [1, 2], [2, 1], [1, 0]][n]; gl.uniform4f(Gr.u.Q, p[0], p[1], y(a), y(b)); gl.uniform4f(Gr.u.Z, f, dpr * 2.3, (t - n) * 1.3, 0); grains(bG, 4, nD); return; }
      const e = clamp((t - 4) / 2.25), but = ou(v.n), a = [p[0], y(0) + .6, p[1]]; gl.uniform1f(Gr.u.B, 5);
      for (let i = 0; i < 16; i++) { const u = lisse(clamp(e - i * .017)), arc = S(u * Math.PI); point([mix(a[0], but[0], u) - arc * 5, mix(a[1], but[1], u) + arc * 4, mix(a[2], but[2], u)], i ? 20 - i : 46, f * (i ? .55 * (1 - i / 16) : 1)); } });
  };
  /* Les compétences : des pierres gravées sortent du minaret, à la hauteur éclairée, et viennent flotter devant le visiteur.
     Leur place est calculée une fois, dans le décor, à partir de l'espace libre à l'écran. Changer de domaine les fait retomber. */
  const gravures = {}, PJ = '/assets/projets/';
  const LIEU = Object.fromEntries(['savoir', 'large', 'route', 'term'].map(k => [k, { k, i: etapes.findIndex(e => e.k === k), l: [], on: -1, file: k === 'term', debout: k === 'route' }])), dim = { W: 0, H: 0 };
  const roche = (x, w, h) => {   /* une pierre bleue : veines, grains, deux fissures */
    const bg = x.createLinearGradient(0, 0, w * .6, h); bg.addColorStop(0, '#6f82b4'); bg.addColorStop(.55, '#43538a'); bg.addColorStop(1, '#2a3664'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { const r = .6 + al() * al() * 5; x.fillStyle = al() > .5 ? `rgba(196,214,255,${.03 + al() * .10})` : `rgba(8,14,40,${.05 + al() * .16})`; x.beginPath(); x.ellipse(al() * w, al() * h, r * 1.7, r, al() * 3, 0, TAU); x.fill(); }
    x.strokeStyle = 'rgba(9,15,42,.42)'; x.lineWidth = 2; for (let k = 0; k < 2; k++) { let a = al() * w, b = k ? h : 0; x.beginPath(); x.moveTo(a, b); for (let j = 0; j < 4; j++) x.lineTo(a += (al() - .5) * 46, b += (k ? -1 : 1) * (9 + al() * 16)); x.stroke(); }
  };
  const mot3 = (x, n, cx, cy, kMax, large) => { let k = kMax + 4; do { k -= 4; x.font = `700 ${k}px Geist,"Noto Sans Arabic",Inter,system-ui,sans-serif`; } while (k > 40 && x.measureText(n).width > large); x.textAlign = 'center'; x.textBaseline = 'middle'; const g = (dx, dy, f) => { x.fillStyle = f; x.fillText(n, cx + dx, cy + dy, large + 20); }; g(-2, -4, 'rgba(6,10,32,.85)'); g(2, 3, 'rgba(190,210,255,.35)'); g(0, 0, '#ffffff'); };
  const graverPierre = (n, sous) => {
    const cle = n + '|' + (sous || ''); if (gravures[cle]) return gravures[cle]; const t = tex(), [c, x] = toile(512, 256); x.scale(512 / 690, 1); roche(x, 690, 256);
    if (sous) { mot3(x, n, 345, 104, 104, 610); x.globalAlpha = .92; mot3(x, sous, 345, 194, 56, 560); x.globalAlpha = 1; } else mot3(x, n, 345, 134, 100, 600); pose(t, c); return gravures[cle] = t;
  };
  /* une stèle : les vraies captures du projet quand elles existent, sinon le dessin de sa fiche ; son nom gravé dessous */
  const CAPT = { examai: ['exam-ai/cours', 'exam-ai/qcm', 'exam-ai/cartes'], depenses: ['mes-depenses/operations', 'mes-depenses/accueil', 'mes-depenses/statistiques'], odeurs: ['bibliotheque-odeurs/web-resultats'], ascenseur: ['ascenseur-intelligent/interface'] };
  const charger = src => new Promise((ok, ko) => { const m = new Image(); m.onload = () => ok(m); m.onerror = ko; m.src = src; });
  const graverStele = (n, id) => {
    const cle = 'st|' + id + '|' + n; if (gravures[cle]) return gravures[cle]; const t = tex(), [c, x] = toile(512, 512); x.scale(512 / 696, 1); const R = [26, 24, 644, 372];
    roche(x, 696, 512); mot3(x, n, 348, 454, 68, 620); x.fillStyle = '#0a1330'; x.fillRect(...R); pose(t, c); gravures[cle] = t;
    const svg = () => { const s = getComputedStyle(root), q = (window.CONTENT.art[id] || '').replace(/var\((--[\w-]+)[^)]*\)/g, (_, v) => /line|dim/.test(v) ? '#5f7fc0' : /panel|bg|card/.test(v) ? '#0d1a40' : /ink|txt|white/.test(v) ? '#ffffff' : s.getPropertyValue(v).trim() || '#8cc4ff').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" '); return q ? ['data:image/svg+xml;charset=utf-8,' + encodeURIComponent(q)] : []; };
    Promise.all((CAPT[id] ? CAPT[id].map(f => PJ + f + '.webp') : svg()).map(charger)).then(L => {
      x.save(); x.beginPath(); x.rect(...R); x.clip(); const [X, Y, l, h] = R;
      if (L.length === 3) { const bg = x.createLinearGradient(X, Y, X + l, Y + h); bg.addColorStop(0, '#1b4fb4'); bg.addColorStop(1, '#081230'); x.fillStyle = bg; x.fillRect(...R); [[0, 26, 70], [2, l - 206, 70], [1, l / 2 - 104, 26]].forEach(([i, dx, dy], z) => { const w = z === 2 ? 208 : 180, m = L[i]; x.shadowColor = '#000a'; x.shadowBlur = 22; x.fillStyle = '#000'; x.beginPath(); x.roundRect(X + dx - 5, Y + dy - 5, w + 10, 600, 28); x.fill(); x.shadowBlur = 0; x.save(); x.beginPath(); x.roundRect(X + dx, Y + dy, w, 600, 24); x.clip(); x.drawImage(m, X + dx, Y + dy, w, w * m.naturalHeight / m.naturalWidth); x.restore(); }); }
      else if (L.length) { const m = L[0], mw = m.naturalWidth || 640, mh = m.naturalHeight || 360, k = CAPT[id] ? Math.max(l / mw, h / mh) : Math.min(l / mw, h / mh); x.drawImage(m, X + (l - mw * k) / 2, CAPT[id] ? Y : Y + (h - mh * k) / 2, mw * k, mh * k); }
      x.restore(); x.strokeStyle = 'rgba(6,10,32,.7)'; x.lineWidth = 5; x.strokeRect(...R); pose(t, c); vit();
    }).catch(() => {});
    return t;
  };
  lancePierres = (k, noms) => {
    const Z = LIEU[k]; dim.W = innerWidth; dim.H = innerHeight; const now = performance.now(); Z.l.forEach(q => { if (!q.fin) q.fin = now + al() * 160; }); const couche = haut && innerHeight < 560; if (Z.debout) marche.on = +(noms.length > 0 && !couche); if (Z.debout && couche) noms = [];   /* téléphone couché : le texte prend toute la largeur */ if (!noms.length || Z.i < 0) { vit(); return false; }
    const garder = Z.l.filter(q => q.fin && now - q.fin < 1300), base = { lieu: Z, fin: 0, h: 0 };
    if (Z.debout) {   /* les bornes : plantées le long du chemin, tournées vers le marcheur */
      Z.l = garder.concat(noms.map((o, i) => { const z = borneZ(i), x = chemin(z) + (i % 2 ? 5.4 : -5.6), s = haut ? 2.5 : 2.7, y = Math.max(0, sol(x, z)) + s * .42; return { ...base, t: graverPierre(o.n, o.sous), m: mail.pierre, R: 2.7, go: o.go, i, de: [x, y - s * 1.25, z], a: [x, y, z], s, ry: (i % 2 ? -.20 : .16), rx: -.10, rz: (i % 2 ? .035 : -.03), at: now + 250 + i * 150, ph: 0 }; })); vit(); return true;
    }
    if (aMesurer || !W) mesure(); const garde = [pos, ax, ay], mk = marche.k; pos = Z.i; ax = ay = 0; marche.k = 0; vise(); const VI = cam.VI, P = cam.P, F = cam.F; [pos, ax, ay] = garde; marche.k = mk; if (pos >= 0) vise();
    /* la place libre : au-dessus du texte sur un téléphone, à côté sur un grand écran */
    const image = k === 'large', R = image ? 1.36 : 2.7, sec = etapes[Z.i].e, blocs = Z.file ? [sec.querySelector('#icB')] : [sec.querySelector('.dz-t')], bloc = blocs[0].getBoundingClientRect(), rtl = root.dir === 'rtl', n = noms.length;
    const dessous = parseFloat(getComputedStyle(sec.querySelector('.dz-c')).paddingBottom) || 26;   /* barre de Safari comprise */
    const bas = Z.file ? bloc.height + sec.querySelector('.dz-c>.dz-b').getBoundingClientRect().height + dessous + 34 : bloc.height + (haut ? dessous : 26), z = Z.file ? { x0: W * .06, x1: W * .94, y0: 66, y1: H - Math.min(H * .84, bas) - 6 } : haut ? { x0: image ? 22 : 14, x1: W - (image ? 22 : 14), y0: 74, y1: H - Math.min(H * .78, bas) - 16 } : { x0: rtl ? W * .045 : W * (image ? .47 : .50), x1: rtl ? W * (image ? .53 : .50) : W * .955, y0: H * (image ? .13 : .15), y1: H * (image ? .86 : .66) }; if (z.y1 - z.y0 < (Z.file ? 56 : 118)) { Z.l = garder; vit(); return false; }
    let col = n < 4 ? Math.min(n, 2) : n === 4 ? 2 : 3; const ec = haut ? 9 : 20; if (image && haut && n > 1) { const t = c => { const g = Math.ceil(n / c); return Math.min((z.x1 - z.x0 - ec * (c - 1)) / c, (z.y1 - z.y0 - ec * (g - 1)) / g * R); }; col = [2, 3].sort((a, b) => t(b) - t(a))[0]; }
    const lig = Math.ceil(n / col), max = image ? (haut ? 300 : 330) : haut ? Math.min(250, W * .44) : 270, l = Z.file ? Math.min((z.y1 - z.y0) * .62 * R, haut ? W * .52 : 300) : Math.min((z.x1 - z.x0 - ec * (col - 1)) / col, ((z.y1 - z.y0 - ec * (lig - 1)) / lig) * R, max), h = l / R, d = haut ? 25 : 27, u = 2 * d * Math.tan((haut ? 54 : 42) * Math.PI / 360) / H, lace = Math.atan2(F[0], -F[2]);
    const X0 = (z.x0 + z.x1) / 2, Y0 = haut && !Z.file ? z.y1 - (lig * h + (lig - 1) * ec) / 2 - Math.max(0, (z.y1 - z.y0 - lig * h - (lig - 1) * ec) * .38) : (z.y0 + z.y1) / 2;
    const monde = (x, y, dd) => { const a = [x / W * 2 - 1, 1 - y / H * 2, 1, 1], o = [0, 1, 2, 3].map(q => a.reduce((s, v, c) => s + VI[c * 4 + q] * v, 0)), ra = P.map((v, q) => o[q] / o[3] - v), av = ra.reduce((s, v, q) => s + v * F[q], 0); return P.map((v, q) => v + ra[q] * dd / av); };
    const T0 = k === 'savoir' ? () => [chemin(-558) + 1.5, 17.4 - domaine * 2.5, -551.3] : k === 'large' ? i => { const x = -30 + (i - n / 2) * 7, zz = -540 - (i % 2) * 8; return [x, sol(x, zz) - 1, zz]; } : i => monde(X0 + (i - n / 2) * 40, H * .55, 90);
    if (Z.file) { Z.pas = (haut ? .80 : .86) * l + ec; Z.monde = monde; Z.X0 = X0; Z.Y0 = Y0; Z.d = d; Z.sens = rtl ? -1 : 1; Z.cote = haut ? 1.3 : 3.3; Z.vu = Math.max(0, Z.on); }
    Z.l = garder.concat(noms.map((o, i) => {
      const r = Math.floor(i / col), nb = Math.min(col, n - r * col), kk = rtl ? nb - 1 - i % col : i % col, x = X0 + (kk - (nb - 1) / 2) * (l + ec) + (r % 2 && nb === col && !haut ? l * (image ? .04 : .10) : 0), y = Y0 + (r - (lig - 1) / 2) * (h + ec);
      return { ...base, t: image ? graverStele(o.n, o.id) : graverPierre(o.n), m: image ? mail.stele : mail.pierre, R, go: o.go, i, de: T0(i), a: monde(x, y, d), s: l / R * u, ry: -lace - (Z.file ? 0 : Math.atan2(x / W * 2 - 1, 1) * (haut ? .10 : .34)) + (al() - .5) * (image ? .07 : .12), rx: -Math.asin(F[1]) + (al() - .5) * .07, rz: (al() - .5) * (image ? .035 : .07), at: now + 160 + i * 95, ph: al() * 6.3 };
    })); vit(); return true;
  };
  remesurer = () => { aMesurer = true; vit(); };
  let survol = null, trait = null; marquePierre = (k, i, plein = false) => { const Z = LIEU[k]; Z.plein = plein && haut; if (Z.file && Z.on >= 0 && Z.on !== i && Z.l.length) trait = { de: Z.on, a: i, at: performance.now() }; Z.on = i; if (Z.debout && i >= 0) marche.but = i; vit(); };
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
        const e = 1 - Math.pow(1 - t, 3), chaud = (1 - t) * .9 + (t > .82 && t < 1 ? .25 : 0) + q.h * (Z.file || Z.debout ? .62 : .42);
        if (Z.debout) return { q, t, f, s: q.s, p: [q.a[0], mix(q.de[1], q.a[1], e) - f * f * 7 - plonge * 8 - Z.couche * q.s * 1.6 - ss(.12, .62, marche.i - q.i) * q.s * 1.5 + q.h * .35, q.a[2]], R: R3(q.rx, q.ry + (st ? 0 : ax * .05), q.rz), G: chaud };
        let a = q.a, sz = 1; if (Z.file) { const k = q.i - Z.vu, m = Math.abs(k); if (m > Z.cote + .5) return null; sz = (1 - .30 * Math.min(1, m) - .09 * Math.max(0, m - 1)) * clamp((Z.cote + .5 - m) * 2); a = Z.monde(Z.X0 + Z.sens * (k * Z.pas - Math.sign(k) * Math.max(0, m - 1) * Z.pas * .10), Z.Y0 + m * m * 3, Z.d + Math.min(m, 1) * 1.5); }
        const arc = S(Math.PI * Math.min(1, e)) * (Z.k === 'large' ? 1.7 : 1), vie = st ? 0 : t, b = 1 + 1.5 * Math.pow(t - 1, 3) + .5 * Math.pow(t - 1, 2), pr = q.h * (Z.file ? 0 : 1.6), P = cam.P;
        const p = [mix(q.de[0], a[0], e) + arc * 3.2 * (q.ph > 3 ? 1 : -1), mix(q.de[1], a[1], e) + arc * 3.4 + vie * S(T * .9 + q.ph) * .10 - f * f * 19 - plonge * 26, mix(q.de[2], a[2], e)], dd = Math.hypot(P[0] - p[0], P[1] - p[1], P[2] - p[2]) || 1;
        return { q, t, f, R: R3(q.rx + (1 - e) * 2.4 + f * 1.6, q.ry + (1 - e) * 5.2 + (st ? 0 : ax * .10 + S(T * .55 + q.ph) * .05), q.rz + (1 - e) * 1.3 + f * (q.ph - 3) * .5), s: q.s * sz * (.25 + .75 * clamp(b, 0, 1.1)), p: p.map((v, i) => v + (P[i] - v) / dd * pr), G: chaud };
      }).filter(Boolean);
    });
  };
  /* où est chaque pierre à l'écran : pour la toucher ou la survoler */
  const ecran = p => { const m = cam.VP, c = [0, 1, 3].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); return [(c[0] / c[2] + 1) / 2 * W, (1 - c[1] / c[2]) / 2 * H, c[2]]; };
  const pierreSous = (X, Y) => { const f = H / 2 / Math.tan((haut ? 54 : 42) * Math.PI / 360); let mieux = null, loin = 1e9; scenePierres.forEach(v => { if (!v.q.go || v.q.fin || v.t < .6) return; const [x, y, w] = ecran(v.p), k = f / w * v.s; if (w > 0 && w < loin && Math.abs(X - x) < k * v.q.R / 2 + 4 && Math.abs(Y - y) < k / 2 + 4) { mieux = v.q; loin = w; } }); return mieux; };
  /* Inside My Code : la demande voyage d'une étape à la suivante */
  const comete = tick => {
    if (!trait || calme()) return; const u = (tick - trait.at) / 900; if (u >= 1.25) { trait = null; return; } const A1 = scenePierres.find(v => v.q.lieu.file && !v.q.fin && v.q.i === trait.de), B1 = scenePierres.find(v => v.q.lieu.file && !v.q.fin && v.q.i === trait.a); if (!A1 || !B1) return;
    gl.uniform1f(Gr.u.B, 5); for (let i = 0; i < 18; i++) { const k = lisse(clamp(u - i * .014)); if (u - i * .014 > 1) continue; gl.uniform4f(Gr.u.Q, mix(A1.p[0], B1.p[0], k), mix(A1.p[1], B1.p[1], k) + S(Math.PI * k) * 1.5, mix(A1.p[2], B1.p[2], k) + .8, i ? 19 - i : 44); gl.uniform4f(Gr.u.Z, i ? .6 * (1 - i / 18) : 1, dpr, 0, 0); gl.drawArrays(gl.POINTS, 0, 1); }
  };
  const dessine = () => {
    const tick = performance.now(); vise(); if (drawing) encrer(); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    const vu = O.map(o => { const k = leve(o.et, o.d || 0), y = Math.max(0,sol(o.x, o.z)), ht = HT[o.k] * o.s, d = o.z - cam.P[2]; o.m = k;
      if (o.alt) { o.yc = y - 2.6 + (o.alt + 2.6) * k + (calme() ? 0 : S(T * .7 + o.rang * 1.9) * .09 * k) - o.G * .16; return { o, k, y: o.yc, ht, d }; }
      return { o, k, y: y + ht * (.5 - o.bas) - (1 - k) * ht * 1.02, ht, d }; }).filter(v => v.k > .002 && v.d < 14 && v.d > -190);
    const reflections=landscape.render(true,vu);
    /* sol */
    com(Sb);
    unite(2,landscape.image,Sb.u.water);
    unite(3,noiseMap,Sb.u.noiseMap);
    gl.uniform1f(Sb.u.start,intro);gl.uniform1f(Sb.u.vent,vent);gl.uniform4fv(Sb.u.plume,plume);gl.uniform4fv(Sb.u.pointe,pointe);
    gl.uniform3f(Sb.u.screen,cv.width,cv.height,reflections?1:0); gl.uniform1f(Sb.u.Y, cam.Y); gl.uniform1f(Sb.u.Ev, cam.Ev); gl.uniform4fv(Sb.u.N, grave.N); gl.uniform1f(Sb.u.NK, nk); gl.uniform1f(Sb.u.F, fil); gl.uniform1f(Sb.u.om1, intro < CHUTE && !calme() && grave.ou === 'nom' ? grave.N[1] + (pied - .5) * grave.N[3] : 0); gl.uniform1f(Sb.u.P, drawing ? 0 : 1); gl.uniform3fv(Sb.u.O, onde);
    const a = new Float32Array(NO * 4), b = new Float32Array(NO * 4), l = new Float32Array(16); let nl = 0; const pile = vu.find(v => v.o.rang === 2); if (pile) l.set([pile.o.x, pile.o.z + 1.5, 4.6, pile.k * (.30 + pile.o.G * .9)], nl++ * 4); vu.filter(v => !v.o.alt).slice(0, NO).forEach((v, i) => { const o = v.o, ha = v.ht * (1 - o.bas) * v.k; a.set([o.x, o.z, (o.k === 'phone' ? .53 : o.k === 'watch' ? .42 : .5) * o.s, ha], i * 4); b.set([Math.cos(o.ry), -S(o.ry), sol(o.x, o.z), 0], i * 4); if (o.k !== 'bloc' && nl < 4) l.set([o.x + S(o.ry) * o.s * .75, o.z + Math.cos(o.ry) * o.s * .75, o.s * 1.25, v.k * (o.k === 'phone' ? .62 : .10)], nl++ * 4); else if (o.G > .02 && nl < 4) l.set([o.x + S(o.ry) * 2, o.z + 2, 4, o.G * .9], nl++ * 4); });
    gl.uniform4fv(Sb.u.ob, a); gl.uniform4fv(Sb.u.oc, b); gl.uniform4fv(Sb.u.lu, l); unite(0, drawing ? encre.t : tT, Sb.u.tx); attr(Sb, bSol, [['g', 2, 0]], 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIx); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0); fin(Sb);
    landscape.render(false);
    links(vu);routePins();
    drawDevices(vu,1);
    const vol = pierres(tick);
    if (vol.length) { gl.useProgram(Ob.p); gl.uniform1f(Ob.u.flip, 1); gl.uniformMatrix4fv(Ob.u.VP, false, cam.VP); gl.uniformMatrix3fv(Ob.u.W, false, cam.W); gl.uniform3fv(Ob.u.C, cam.P); gl.uniform2f(Ob.u.l, ax * .6, ay * .6); if (Ob.u.K) gl.uniform1f(Ob.u.K, 1); gl.uniform1f(Ob.u.Jr, J); let me = null;
      vol.forEach(v => { if (me !== v.q.m) { me = v.q.m; attr(Ob, me.b, [['p', 3, 0], ['q', 3, 3], ['a', 2, 6], ['b', 1, 8]], 9); } gl.uniformMatrix3fv(Ob.u.R, false, v.R); gl.uniform3f(Ob.u.T, ...v.p); gl.uniform1f(Ob.u.S, v.s); gl.uniform1f(Ob.u.G, v.G); gl.uniform1f(Ob.u.Hs, 1.18 + v.G * .5); unite(0, v.q.t, Ob.u.t); gl.drawArrays(gl.TRIANGLES, 0, me.n); }); fin(Ob); }
    /* ciel, au fond */
    com(Ci); gl.depthFunc(gl.LEQUAL); gl.uniformMatrix4fv(Ci.u.VI, false, cam.VI); const ir = etapes.findIndex(e => e.v), kv = ir < 0 ? 0 : clamp((pos - ir + 1.9) / 1.4); gl.uniform4f(Ci.u.V,  .1, 1.8, .14, kv); unite(1, tV, Ci.u.vi); attr(Ci, bQ, [['g', 2, 0]], 2); gl.drawArrays(gl.TRIANGLES, 0, 3); fin(Ci); gl.depthFunc(gl.LESS);
    /* vent, sable qui coule des objets qui se lèvent, sable soulevé par la plume, étoiles */
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (!calme() && intro > .02 && intro < CHUTE + .01 && grave.ou === 'nom') { com(Lt); unite(0, tT, Lt.u.tx); gl.uniform4fv(Lt.u.Q, grave.N); gl.uniform4f(Lt.u.R, 0, 0, 1, 1); gl.uniform2f(Lt.u.E, 0, 0); gl.uniform4f(Lt.u.Z, clamp((intro - .06) / .34), pied, couche1(), haut ? 1.1 : 1.6); attr(Lt, bL, [['g', 3, 0]], 3); gl.drawArrays(gl.TRIANGLES, 0, nL); fin(Lt); }
    const vives = !calme() && grave.ou === 'trace' && change && !depart ? neufs.map((c, q) => ({ c, t: (tick - (naiss[premier + q] || 1e15)) / VIE })).filter(v => v.t >= 0 && v.t < 1.35 && v.c.c !== ' ') : [];
    if (vives.length) {   /* chaque lettre sort du sable, se dresse, puis bascule et s'imprime */
      com(Lt); unite(0, tT, Lt.u.tx); gl.uniform4fv(Lt.u.Q, grave.N); attr(Lt, bLettre, [['g', 3, 0]], 3);
      vives.forEach(({ c, t }) => { if (t >= 1) return; const x = Math.min(c.a, c.b), pi = (c.y + c.k * .37) / 512, h = c.k * .80 / 512 * grave.N[3], m = 1 - Math.pow(1 - clamp(t / .42), 3), f = clamp((t - .50) / .50);
        gl.uniform4f(Lt.u.R, x / 1024, c.h / 512, Math.abs(c.b - c.a) / 1024, c.l / 512); gl.uniform2f(Lt.u.E, (1 - m) * h * 1.15, 1 - ss(.10, .62, t)); gl.uniform4f(Lt.u.Z, 9, pi, Math.PI / 2 * (1 - f * f * f), c.k / 512 * grave.N[3] * .17); gl.drawArrays(gl.TRIANGLES, 0, nLettre); }); fin(Lt);
    }
    com(Gr); const grains = (b, mode, n) => { gl.uniform1f(Gr.u.B, mode); attr(Gr, b, [['g', 4, 0]], 4); gl.drawArrays(gl.POINTS, 0, n); };
    if (!calme()) { gl.uniform1f(Gr.u.X, souffle); gl.uniform4f(Gr.u.Z, 1, dpr, 0, 0); grains(bG, 0, nG);
      if (intro < 1 && grave.ou === 'nom') { gl.uniform4fv(Gr.u.Q, grave.N); gl.uniform4f(Gr.u.Z, intro, dpr * (haut ? 1.7 : 2.1), pied, couche1()); grains(bE, 2, nE); }
      if (envol > 0) { gl.uniform4fv(Gr.u.Q, grave.N); gl.uniform4f(Gr.u.Z, envol, dpr * 1.5, 3, 0); grains(bV, 3, nV); }
      vol.forEach(v => { const e = v.f ? Math.max(0, .8 - v.f) : v.t < 1 ? .85 * S(Math.PI * v.t) : 0; if (e < .05 || v.q.lieu.file) return; const h = v.p[1] - Math.max(0, sol(v.p[0], v.p[2])); if (h < .2) return; gl.uniform4f(Gr.u.Q, v.p[0], v.p[2], v.s * 1.1, h); gl.uniform4f(Gr.u.Z, e, dpr * 1.2, 0, 0); grains(bG, 1, nD >> 2); });   /* le sable qui coule des pierres */
      comete(tick);
      if (drawing && encre.f > .05 && stroke && stroke.moved) { gl.uniform4f(Gr.u.Q, encre.x, encre.z, .5, .9); gl.uniform4f(Gr.u.Z, encre.f * .7, dpr * 1.1, 0, 0); grains(bG, 1, nD >> 2); }
      vives.slice(-7).forEach(({ c, t }) => { const e = t < .5 ? S(Math.PI * t / .5) : t > .95 ? Math.exp(-(t - .95) * 7) : 0; if (e < .04) return; const N = grave.N, l = c.k / 512 * N[3];   /* le sable jailli à la sortie, puis au choc */
        gl.uniform4f(Gr.u.Q, N[0] + ((c.a + c.b) / 2048 - .5) * N[2], N[1] + (c.y / 512 - .5) * N[3] + (t < .5 ? l * .34 : 0), l * (t < .5 ? .34 : .62), l * (t < .5 ? .50 : .34)); gl.uniform4f(Gr.u.Z, e * .9, dpr * 1.2, 0, 0); grains(bG, 1, nD >> 2); });
      vu.forEach(v => { const q = v.k * (1 - v.k) * 4; if (q < .02) return; gl.uniform4f(Gr.u.Q, v.o.x, v.o.z, v.o.s * .6, v.ht * v.k * .9); gl.uniform4f(Gr.u.Z, q, dpr * 1.3, 0, 0); grains(bG, 1, nD); }); }
    constellation(grains); fin(Gr); gl.depthMask(true);
  };

  /* ---------- texte gravé : le nom à l'arrivée, le message du visiteur plus loin ---------- */
  const grave = { N: [0, 0, 1, 1], ou: '' }, plume = [9, 0, .02, 1], pointe = [0, 0, 0, 0];
  let mot = '', nomV = '', merci = '', ecrit = 0, feu = 0, vent = 0, envol = 0, depart = 0, nV = 0; const bV = gl.createBuffer();
  const vise1 = (u, force, caret) => { const [x, y, a, k] = trace(u); pointe[0] = grave.N[0] + (x - .5) * grave.N[2]; pointe[1] = grave.N[1] + (y - .5) * grave.N[3]; pointe[2] = force * a; pointe[3] = caret ? k / 512 * grave.N[3] * .40 : 0; };
  /* le vent emporte le message, grain par grain, puis le sable répond */
  const envole = nom => {
    merci = A.t('dz.merci') + (nom ? ' ' + nom : ''); if (calme() || grave.ou !== 'trace') { mot = nomV = ''; vit(); return; }
    const d = xt.getImageData(0, 0, 1024, 512).data, L = []; for (let i = 0; i < 90000 && L.length < (coarse ? 2200 : 5200) * 4; i++) { const x = al() * 1024 | 0, y = al() * 512 | 0; if (d[(y * 1024 + x) * 4] > 110) L.push(x / 1024, y / 512, al(), al()); }
    gl.bindBuffer(gl.ARRAY_BUFFER, bV); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STATIC_DRAW); nV = L.length / 4; ecrit = change; depart = performance.now(); vit();
  };
  /* L'entrée, de 0 à 1 : le sable se lève et bâtit SEYID debout (jusqu'à .40), un temps d'arrêt, la bascule (.50), le choc (.62),
     puis l'onde, la poussière, les pas et le fil. */
  const BASCULE = .50, CHUTE = .62, couche1 = () => { const f = clamp((intro - BASCULE) / (CHUTE - BASCULE)); return Math.PI / 2 * (1 - f * f * f); };
  const texte = (now, dt) => {
    pointe[2] = 0; plume[1] = 0; if (drawing) {   /* la lumière suit le doigt */
      grave.N = encre.N || PLEIN; const k = calme() ? 1 : 1 - Math.exp(-dt * 26); if (stroke) { encre.x = mix(encre.x, stroke.p[0], k); encre.z = mix(encre.z, stroke.p[1], k); }
      encre.f = calme() ? 0 : mix(encre.f, stroke ? 1 : 0, 1 - Math.exp(-dt * (stroke ? 14 : 5))); if (encre.f < .01) encre.f = 0; pointe[0] = encre.x; pointe[1] = encre.z; pointe[2] = encre.f * .85; pointe[3] = 0; return 1; }
    const st = calme(), i = Math.round(pos), e = etapes[clamp(i, 0, etapes.length - 1)], ou = e.k === 'trace' ? 'trace' : i <= 1 ? 'nom' : '';
    if (ou && ou !== grave.ou) { grave.ou = ou; dit = null; vieux = []; ecrit = feu = 0; nk = ou === 'trace' ? 1 : 0; }
    if (grave.ou === 'nom') {
      grave.N = haut ? [.3, .5, Math.min(20, 42 * W / H), 13] : [-.6, .5, Math.min(31, 17.7 * W / H), 19]; graver('SEYID');
      if (!st && intro > CHUTE && intro < 1) plume.splice(0, 4, 9, Math.exp(-(intro - CHUTE) * 11), .02, 0);   /* les lettres sont encore chaudes de leur chute */
    } else if (grave.ou === 'trace') {
      grave.N = haut ? [chemin(-742) - .3, -742, 20, 10] : [chemin(-742) - .4, -742, 32, 16];
      if (graver(mot || merci || A.t('tr.ex'), 200, mot ? nomV : '')) ecrit = Math.min(ecrit, change);
      if (st) return ou === grave.ou ? 1 : 0;
      grave.N[0] += glisse * grave.N[2]; glisse *= Math.exp(-dt * 9); if (Math.abs(glisse) < .0004) glisse = 0;
      if (ecrit < change && Math.abs(pos - i) < .3 && !depart) ecrit = Math.min(change, ecrit + dt * Math.max(8.5, (change - ecrit) * 2.2));
      for (let q = 0; q < Math.ceil(ecrit); q++) if (!naiss[premier + q]) naiss[premier + q] = now;
      couche2 = 0; while (couche2 < change && naiss[premier + couche2] && now - naiss[premier + couche2] >= (neufs[couche2].c === ' ' ? 0 : VIE)) couche2++;
      if (couche2 < change) feu = 1; else if (feu) { feu *= Math.exp(-dt * 1.1); if (feu < .02) { feu = 0; vieux = lettres.slice(); change = ecrit = 0; naiss = []; } }
      const u = change ? ecrit / change : 1; if (feu) plume.splice(0, 4, change ? .5 + .5 * couche2 / change + (couche2 === change ? .1 : 0) : .4, feu, .12 / Math.max(1, change), change * 1.1);
      if (!depart) vise1(u, ecrit < change ? 1 : document.activeElement === champ ? (S(now * .0055) > -.25 ? .95 : .12) : .42 + .25 * S(now * .003), 1);
      if (depart) { envol = (now - depart) / 2600; vent = clamp(envol); if (envol > 1.5) { depart = envol = vent = 0; mot = nomV = ''; dit = null; vieux = []; ecrit = feu = 0; } }
    }
    return ou === grave.ou ? 1 : 0;
  };

  // Projection des objets visibles : les zones suivent la caméra, même en portrait.
  function cibleObjet(x, y, objets) {
    let best = 1.4, hit = null;
    for (const o of objets) {
      const m = cam.VP, height = HT[o.k]*o.s;
      const coord = i => m[i]*o.x + m[4+i]*(o.alt?o.yc:Math.max(0,sol(o.x,o.z))+height*(.5-o.bas)) + m[8+i]*o.z + m[12+i];
      const w = coord(3);
      if (w <= 0 || o.m < .5) continue;
      const px = W*(1+coord(0)/w)/2, py = H*(1-coord(1)/w)/2;
      const scale = H/(2*w*Math.tan((haut ? 27 : 21)*Math.PI/180));
      const delta = Math.max(Math.abs(x-px)/Math.max(22,o.s*scale*(o.alt?.76:.53)),Math.abs(y-py)/(height*scale*.5));
      if (delta < best) { best=delta; hit=o; }
    }
    return hit;
  }
  let selected = -1;
  function inspect(i) {
    enCours++;packet=null;
    selected=i;
    blocs.forEach((o,j)=>allume(j,i===j ? 1 : 0));
    etat.textContent=NOMS[i]+' · '+A.t('dz.'+NOMS[i].toLowerCase());
    vit();
  }
  $('#inspect').onclick=()=>inspect((selected+1)%blocs.length);
  // La question d'exemple reste dans la page. Le téléphone ne montre que de vraies
  // captures d'Exam AI : celle du QCM passe devant pendant la question.
  const examHome=E.exam[0].t, examQcm=E.exam[1].t;
  let avant=null;
  quizDisplay=()=>{
    if(quiz.hidden){
      if(avant)E.exam.forEach((o,k)=>{o.t=avant[k];});
      avant=null;
    }else if(!avant){
      avant=E.exam.map(o=>o.t);
      const k=avant.indexOf(examQcm);
      E.exam[k].t=avant[0];E.exam[0].t=examQcm;
    }
    vit();
  };
  let reading=0;
  const scentTex=tex(), widget=photo(PX+'bibliotheque-odeurs/ios-widget.webp'),initial=E.odeurs[0].t;
  function measureScent(){
    reading++;
    const [c,x]=toile(512,512),value=[42,76,58,91][reading%4];
    x.fillStyle='#040b20';x.fillRect(0,0,512,512);
    x.lineWidth=26;x.lineCap='round';
    for(const a of [1,value/100]){
      x.strokeStyle=a===1?'#132855':'#64acff';x.beginPath();x.arc(256,244,174,-Math.PI/2,a*TAU-Math.PI/2);x.stroke();
    }
    x.fillStyle='#fff';x.textAlign='center';x.font='700 94px system-ui';x.fillText(value+'%',256,275);
    pose(scentTex,c);
    E.odeurs[1].t=scentTex;
    E.odeurs[0].t=reading%2?widget:initial;
    $('#sample').textContent=value+' %';vit();
  }
  $('#sense').onclick=measureScent;

  function changeScreen(i) {
    if(!quiz.hidden){quiz.hidden=true;choice=-1;updateQuiz();}
    const screens=E.exam.map(o=>o.t);
    E.exam.forEach((o,j)=>{o.t=screens[(i+j)%3];o.ry=o.baseYaw;});
    vit();
  }
  $('#screens').onclick=()=>changeScreen(1);
  function turn(o) { o.ry=o.ry>o.baseYaw+.25 ? o.baseYaw-.5 : o.baseYaw+.5; vit(); }
  $('#turn').onclick=()=>E.odeurs.forEach(turn);
  for (const key of ['services','exam','odeurs','pile']) {
    const scene=etapes.find(e=>e.k===key).e, group=E[key];
    const area=document.createElement('div');
    area.className='dz-handle';
    area.setAttribute('aria-hidden','true');
    const hint=document.createElement('span');
    hint.dataset.i18n=key==='services'?'dz.move':'dz.hint';hint.textContent=A.t(hint.dataset.i18n);area.append(hint);
    scene.querySelector('.dz-c').append(area);
    let drag=null;
    area.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||!cam.VP)return;
      const o=cibleObjet(e.clientX,e.clientY,group);
      if(!o)return;
      drag={o,x:e.clientX,y:e.clientY,angle:o.ry,start:o.x,id:e.pointerId,moved:false};
      area.setPointerCapture(e.pointerId);
    };
    area.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const {o,x,angle,start}=drag, delta=e.clientX-x;
      if(!drag.moved&&Math.abs(delta)<5)return;
      drag.moved=true;
      if(key==='services'){
        const limit=o.s*(haut ? .11 : .36);
        o.x=o.anchor+clamp(start-o.anchor+delta*35/H,-limit,limit);
        o.ry=o.baseYaw+(o.x-o.anchor)*.35;
      } else if(key==='pile')group.forEach(q=>{q.ry=clamp(angle+delta*.006,-.95,.55);});
      else o.ry=angle+delta*.012;
      vit();
    };
    area.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const {o,x,y,moved}=drag,i=group.indexOf(o);
      drag=null;
      if(moved||Math.hypot(x-e.clientX,y-e.clientY)>10)return;
      if(key==='services')inspect(i);
      if(key==='exam'){
        if(i===0&&(!quiz.hidden||o.t===examHome))startQuiz.click();
        else changeScreen(i||1);
      }
      if(key==='odeurs')measureScent();
      if(key==='pile')allumer();
    };
    area.onlostpointercapture=()=>{drag=null;};
  }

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
    const actif = now - repos < 2600 || intro < 1 || jauge > 0 || packet || ciel.vols.length || depart || (grave.ou === 'trace' && feu > 0) || (arrival !== null && light < 1);
    if (!st && !actif) { if (plein) { plein = false; lent = []; } if (now - av < 30) { raf = requestAnimationFrame(tour); return; } } else if (!plein) { plein = true; lent = []; }
    if (aMesurer) mesure();
    const reel = clamp((now - av) / 1000 || .016, 0, .4), dt = Math.min(.1, reel), c = cible(now);
    av = now; if (pos < 0) pos = c;
    if (st) { pos = c; vel = 0; } else {   /* ressort amorti : départ et arrivée sans à-coup */
      const w = now - lastScroll > 420 ? 6.2 : 14, x = pos - c, k = (vel + w * x) * dt, e = Math.exp(-w * dt); vel = (vel - w * k) * e; pos = c + (x + k) * e; if (Math.abs(pos - c) < .0004 && Math.abs(vel) < .002) { pos = c; vel = 0; } }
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
    const v = texte(now, dt); nk = intro < 1 && pos < .6 && !st && !drawing ? ss(CHUTE - .004, CHUTE + .012, intro) : st||pos<.6||drawing ? 1 : clamp(nk + reel * (v ? 1.4 : -1.8)); const jj = jour() ? 1 : 0; J = st ? jj : Math.abs(jj - J) < .004 ? jj : J + (jj - J) * (1 - Math.exp(-dt * 6));
    fil = st ? -2000 : mix(fil, etapes[clamp(Math.round(pos), 0, etapes.length - 1)] ? cam.P ? cam.P[2] - 95 : 20 : 20, 1 - Math.exp(-dt * 2.2)); marche.k = st ? marche.on : mix(marche.k, marche.on, 1 - Math.exp(-dt * 3)); marche.i = st ? marche.but : mix(marche.i, marche.but, 1 - Math.exp(-dt * 2.8)); phare.f = st ? +(phare.but >= 0) : mix(phare.f, +(phare.but >= 0), 1 - Math.exp(-dt * 4)); if (phare.but >= 0) { const y = 17.4 - phare.but * 2.5; phare.y = st || phare.f < .05 ? y : mix(phare.y, y, 1 - Math.exp(-dt * 5)); } O.forEach(o => { o.G = st ? (o.on || 0) : mix(o.G,o.on||0,1-Math.exp(-dt*9)); });
    captions();
    const end=etapes[etapes.length-1].e;
    if(end.classList.contains('illumine')!==(light>.64))end.classList.toggle('illumine',light>.64);
    dessine(); if (!cv.classList.contains('la')) cv.classList.add('la');
    if (!st) { if (plein && now - debut > 900 && document.hasFocus()) surveille(now); if (!dur) raf = requestAnimationFrame(tour); }
  };
  const va = () => { if (!raf) { lent = []; raf = requestAnimationFrame(tour); } }, vit = () => { repos = performance.now(); va(); };
  addEventListener('scroll', () => {lastScroll=performance.now();vit();}, { passive: true }); addEventListener('resize', () => { aMesurer = true; vit(); }, { passive: true }); addEventListener('themechange', vit); document.addEventListener('visibilitychange', va);
  addEventListener('pointermove', e => { if (drawing || e.pointerType !== 'mouse') return; mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; const q = e.target.closest('a,button,input,textarea,dialog,[role=dialog],pre') ? null : pierreSous(e.clientX, e.clientY); if (q !== survol) { survol = q; root.classList.toggle('sur-pierre', !!q); } vit(); }, { passive: true });
  /* toucher le sable : une onde part du doigt */
  const touche = (X, Y) => { if (calme() || !cam.VI) return; const f = z => { const a = [X / W * 2 - 1, 1 - Y / H * 2, z, 1], o = [0, 1, 2, 3].map(r => a.reduce((s, v, c) => s + cam.VI[c * 4 + r] * v, 0)); return o.slice(0, 3).map(v => v / o[3]); }, a = f(-1), b = f(1), d = b.map((v, i) => v - a[i]); if (d[1] >= 0) return; const t = (a[1] - 1) / -d[1]; onde = [a[0] + d[0] * t, a[2] + d[2] * t, T]; vit(); };
  addEventListener('click', e => { if (drawing || e.target.closest('.dz-handle,a,button,input,textarea,select,label,dialog,[role=dialog],.vr,pre,summary')) return; const pq = pierreSous(e.clientX, e.clientY); if (pq) { pq.go(); return; } touche(e.clientX, e.clientY); if (champ && e.target.closest('[data-k=trace] .dz-c') && !e.target.closest('.vc-g')) champ.focus({ preventScroll: true }); });   /* toucher le sable de la dernière scène : on écrit dessus */
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; cv.classList.remove('la'); plat(); });
  new ResizeObserver(() => { aMesurer = true; va(); }).observe(document.body); if (document.fonts) document.fonts.ready.then(() => { dit = null; nomsS.forEach((n, i) => { gl.deleteTexture(E.services[i].t); E.services[i].t = nomme(n,i); }); va(); });
  /* les captures des applications : chargées une par une quand la page est au calme, pas au moment où elles entrent en scène */
  if (!navigator.connection?.saveData) { const file = O.filter(o => o.t.va), suite = () => { if (!file.length) return; if (performance.now() - lastScroll < 500 || jauge) return setTimeout(suite, 300); file.shift().t.va(); setTimeout(suite, 260); }; setTimeout(suite, 2600); }
  refaire = va; window.DESERT = { graver: (s, nom) => { mot = (s || '').trim(); nomV = (nom || '').trim(); merci = ''; depart = envol = vent = 0; vit(); }, envole, blocs: E.services, vit, touche, get pos() { return pos; }, get echelle() { return dpr; }, get fixe() { return dur; }, get rythme() { return mAv; }, get etat() { return [couts.map(c => c.toFixed(1)).join(' '), reduit, bride ? 'bridé' : '', saut ? 'une sur deux' : ''].join(' | '); } };
  /* les modules communs parlent encore à la lumière de fond : ici, leur onde court dans le sable */
  window.FOND = window.FOND || { onde: (x, y) => touche(x, y), vers() {}, aube() {}, sur() {}, regler() {}, reveil() {}, plein() {} };
  mesure(); va();
})();
