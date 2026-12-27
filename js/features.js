/* Fonctionnalités de section. Chaque bloc ne s'active que si ses éléments existent sur la page :
   le même fichier sert l'accueil, les projets, le parcours, les compétences, le terminal et le contact. */
{
const A=window.APP,{t,L,esc,$,$$,store,loops,statics,motion,coarse,fine,DPR,locale,tone,chime}=A;
const K=window.CONTENT,body=document.body,root=document.documentElement;
const go=url=>A.go(url);

/* ---------- effets du mode exploration (page Explorer) ---------- */
if($('#warp')){
  $('#warp').addEventListener('click',()=>{if(!motion())return;A.warp();$('#warp').textContent=t('hero.warping');setTimeout(()=>$('#warp').textContent=t('hero.warp'),2200)});
  $('#consBtn').addEventListener('click',A.constellation);
  const skyLabel=()=>{$('#skyBtn').textContent=t('hero.sky')+K.skies[A.lang][A.skyMode]};skyLabel.sky=true;A.onLang(skyLabel);
  $('#skyBtn').addEventListener('click',()=>A.setSky(A.skyMode+1));
  const sndLabel=()=>{$('#sndBtn').textContent=t('hero.snd')+t(A.sound?'hero.on':'hero.off');$('#sndBtn').setAttribute('aria-pressed',A.sound)};sndLabel.snd=true;A.onLang(sndLabel);
  $('#sndBtn').addEventListener('click',()=>A.setSound(!A.sound));
}

/* ---------- accueil, mode exploration : gestes du ciel et bouton « Effets spatiaux » ---------- */
if($('#fxBtn')){
  /* zone vide = ni commande, ni carte, ni planète, ni lettres d'un texte. « click » n'est jamais émis après un défilement ou un zoom. */
  const onText=e=>{const b=e.target.closest('h1,h2,h3,p,li,dt,dd,time,span');if(!b)return false;const r=document.createRange();r.selectNodeContents(b);return[...r.getClientRects()].some(q=>e.clientX>=q.left-4&&e.clientX<=q.right+4&&e.clientY>=q.top-4&&e.clientY<=q.bottom+4)};
  const onPlanet=e=>{const r=$('#pw').getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.34};
  const fb=$('#fxBtn'),fp=$('#fxPanel'),open=on=>{fp.hidden=!on;fb.setAttribute('aria-expanded',on)};
  document.addEventListener('click',e=>{
    if(!fp.hidden&&!e.target.closest('#fx')){open(false);return}   /* ce clic ne sert qu'à fermer */
    if(!A.isXp()||e.defaultPrevented||!e.target.closest('main,body')||e.target.closest('a,button,input,select,textarea,label,summary,dialog,nav,footer,[role=dialog],.tabbar,.pcard,#nav,#astro,#bubble,#fx')||onPlanet(e)||onText(e)||String(getSelection()))return;
    A.addShoot(e.clientX,e.clientY)});
  fb.addEventListener('click',()=>open(fp.hidden));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!fp.hidden){open(false);fb.focus()}});
  addEventListener('experiencechange',()=>open(false));
  const skyL=()=>{$('#fxSky').textContent=t('hero.sky')+K.skies[A.lang][A.skyMode]};skyL.sky=true;A.onLang(skyL);
  const sync=()=>{fp.querySelectorAll('[data-fx=spin],[data-fx=warp],[data-fx=shoot]').forEach(b=>b.disabled=!motion())};sync();addEventListener('motionchange',sync);
  const FX={spin:()=>A.spin&&A.spin(),warp:()=>A.warp(),name:()=>A.constellation(),shoot:()=>{for(let i=0;i<4;i++)setTimeout(()=>A.addShoot(),i*260)},sky:()=>A.setSky(A.skyMode+1),ai:()=>A.load('/js/assistant.js').then(()=>window.SeyidAI&&SeyidAI.open()).catch(err=>console.error(err))};
  fp.addEventListener('click',e=>{const b=e.target.closest('[data-fx]');if(!b)return;const k=b.dataset.fx;if(k!=='sky'){open(false);fb.focus({preventScroll:true})}FX[k]()});
}

/* ---------- toucher un projet l'ouvre sur place. Son adresse est /#projet/<nom> : elle s'ouvre aussi dans un nouvel onglet, et les anciennes pages /projets/<nom>/ y mènent ---------- */
const caseURL=p=>`#projet/${p.slug}`;
if(A.page==='home'){
  let dlg=null;
  const show=p=>{
    if(!dlg){dlg=document.createElement('dialog');dlg.id='pjv';dlg.className='sheet';dlg.setAttribute('aria-labelledby','pjvT');body.append(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()})}
    full(p)};
  /* accueil : le panneau reprend l'essentiel de la fiche (contribution, résultats, captures), pour tout voir sans quitter la page */
  const X='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
  function full(p){
    const ul=o=>o&&L(o).length?`<ul>${L(o).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'',sec=(k,h)=>h?`<section><h3>${esc(t(k))}</h3>${h}</section>`:'',od=K.accueil?K.accueil.ordre:K.projects.map(x=>x.id),nx=K.projects.find(x=>x.id===od[(od.indexOf(p.id)+1)%od.length]);
    dlg.className='sheet pjx';
    dlg.innerHTML=`<div class="sheet-head"><p>${esc(t(p.ent?'proj.ent':p.acad?'proj.acad':'proj.perso'))}</p><button type="button" class="vue-x" data-close aria-label="${esc(t('mx.close'))}">${X}</button></div>
      <div class="pjv"><h2 id="pjvT" tabindex="-1">${esc(L(p.t))}</h2><p class="lead">${esc(L(p.d))}</p><div class="lens" data-lens="${p.id}"><div class="lens-r"><div class="pjx-m">${K.shot[p.id]||K.art[p.id]||''}</div></div></div>
      ${sec('pi.mine',p.mine?`<p>${esc(L(p.mine))}</p>`:'')}${sec('pjv.feats',ul(p.feats))}${sec('pi.res',ul(p.res))}${sec('m.tech',`<p class="pjv-t" dir="ltr">${(p.stack||p.tags).map(esc).join(', ')}</p>`)}
      ${p.repo&&!p.priv?`<div class="btns"><a class="btn" href="https://github.com/seyidmedsalem/${esc(p.repo)}" target="_blank" rel="noopener">${esc(t('m.code4'))}</a></div>`:''}
      <a class="pjx-n" href="${caseURL(nx)}" data-pj="${nx.id}"><small>${esc(t('proj.next'))}</small><span>${esc(L(nx.t))}</span> <i aria-hidden="true">→</i></a></div>`;
    if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.querySelector('#pjvT').focus({preventScroll:true});if(window.LENS)LENS(dlg.querySelector('.lens'));
    /* les captures réelles, quand le projet en a */
    A.load('/js/media.js').then(()=>{const m=((window.MEDIA||{})[p.slug]||[]).filter(x=>x.type==='image'),box=dlg.querySelector('.pjx-m');if(!m.length||!dlg.open||dlg.querySelector('#pjvT').textContent!==L(p.t))return;box.classList.add('g');box.innerHTML=m.map(x=>`<img src="${esc(x.src)}" alt="${esc(L(x.alt))}" loading="lazy" decoding="async">`).join('');
      box.querySelectorAll('img').forEach(im=>{const f=()=>im.classList.toggle('p',im.naturalHeight>im.naturalWidth);im.complete?f():im.addEventListener('load',f)})}).catch(()=>{});
  }
  A.fiche=id=>{const p=K.projects.find(x=>x.id===id);if(p)show(p)};   /* terminal, recherche, assistant */
  const parAdresse=()=>{const m=/^#projet\/([\w-]+)$/.exec(location.hash),p=m&&K.projects.find(x=>x.slug===m[1]);if(!p)return;
    /* l'adresse redevient celle des projets avant l'ouverture : fermer la fiche fait un retour en arrière (mobile.js), qui la rouvrirait sinon */
    history.replaceState(history.state,'',location.pathname+location.search+'#projets');$('#projets')?.scrollIntoView({behavior:'instant'});show(p)};
  addEventListener('hashchange',parAdresse);if(document.readyState==='complete')parAdresse();else addEventListener('load',parAdresse);
  $$('.pcard').forEach(c=>c.setAttribute('aria-haspopup','dialog'));
  document.addEventListener('click',e=>{const c=e.target.closest('.pcard,a[data-pj]'),p=c&&K.projects.find(x=>c.getAttribute('href')===caseURL(x));
    if(!p||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();show(p)});
}

/* ---------- objets flottants ---------- */
if($('#floats')){
  const fls=[[8,6,46,['var(--violet)','#3a2470'],.35,30],[22,88,26,['var(--mint)','#1f6b5a'],.6,18],[38,4,18,['var(--gold)','#8a4a1e'],.9,12],[52,92,60,['var(--ice)','#1e3f7a'],.25,40],[68,10,30,['var(--peach)','#7a2a45'],.5,22],[84,85,22,['var(--peach)','#8a5a2a'],.8,14]];
  $('#floats').innerHTML=fls.map(([tp,l,sz,c,sp,d],k)=>`<div class="fl" data-s="${sp}" style="top:${tp}%;left:${Math.min(l,94)}%"><i style="width:${sz}px;height:${sz}px;background:radial-gradient(circle at 32% 30%,${c[0]},${c[1]} 70%,var(--bg));box-shadow:0 0 ${sz/2}px color-mix(in srgb,${c[0]} 20%,transparent);animation-duration:${d}s"></i>${k%2?'':`<svg width="${sz*2.2}" height="${sz*.7}" style="position:absolute;left:${-sz*.6}px;top:${sz*.15}px;transform:rotate(-18deg)"><ellipse cx="${sz*1.1}" cy="${sz*.35}" rx="${sz*1.05}" ry="${sz*.22}" fill="none" stroke="${c[0]}" stroke-opacity=".55" stroke-width="2"/></svg>`}</div>`).join('');
  const flEls=$$('.fl');
  A.onScroll(()=>{if(motion()){const y=scrollY;flEls.forEach(el=>el.style.transform=`translate3d(0,${-y*el.dataset.s}px,0)`)}});
}

/* ---------- compteurs, langues ---------- */
let GH=window.GH_DATA;
if($('#stats')&&GH){
  const count=el=>{const n=+el.dataset.n;if(!motion()){el.textContent=n;return}const t0=performance.now();const f=tm=>{const p=Math.min(1,(tm-t0)/1500);el.textContent=Math.round(n*(1-(1-p)**3));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  let statsSeen=false;
  function renderStats(){$('#stats').innerHTML=K.stats.map(s=>{const n=s.n==='gh'?GH.total:s.n==='repos'?GH.publicRepos:s.n;return`<div class="stat glass"><b data-n="${n}">${statsSeen?n:0}</b><span>${esc(L(s))}</span></div>`}).join('')}
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();statsSeen=true;$$('#stats b').forEach(count)}},{threshold:.3}).observe($('#stats'));
  A.onLang(renderStats);
}
if($('#lang')){
  function renderLangs(){$('#lang').innerHTML=K.langs.map(x=>`<div><dt>${esc(L(x.n))}</dt><dd>${esc(L(x.l))}</dd></div>`).join('');
    if($("#hobbies"))$("#hobbies").innerHTML=esc(K.hobbies[A.lang].join(', '))}
  A.onLang(renderLangs);
}

/* ---------- projets (grille, filtres) ---------- */
if($('#projs')){
  const projs=$('#projs'),limit=projs.dataset.limit;
  let pFilter=A.qs.get('filtre')||'all';
  /* l'accueil a son propre ordre et trois catégories de plus (content-v6.js) ; la page Projets garde les siens */
  const H1=A.page==='home'&&K.accueil,PF=H1?H1.filtres:['all','java','iot','web','mobile','micro','desktop','pro'],nomF=x=>t(H1&&H1.noms[x]||'pf.'+x),catsOf=p=>(H1?H1.cats[p.id]:p.cats)||[],ALL=H1?H1.ordre.map(id=>K.projects.find(p=>p.id===id)):K.projects;
  const visibleProjects=()=>limit==='featured'?K.featured.map(id=>K.projects.find(p=>p.id===id)):ALL.filter(p=>pFilter==='all'||catsOf(p).includes(pFilter));
  function renderFilters(){const f=$('#pfilters');if(!f)return;const n=x=>x==='all'?ALL.length:ALL.filter(p=>catsOf(p).includes(x)).length;f.innerHTML=PF.map(x=>`<button type="button" class="chip" data-f="${x}" aria-pressed="${x===pFilter}">${esc(nomF(x))} <small>${n(x)}</small></button>`).join('');
    /* téléphone : le même filtre dans un seul sélecteur */
    $('#pfsel').innerHTML=PF.map(x=>`<option value="${x}">${esc(nomF(x))} (${n(x)})</option>`).join('')}
  /* une carte = un lien : illustration, nom, description courte, trois technologies */
  const H='h3';
  function renderProjects(){const list=visibleProjects();projs.innerHTML=list.map(p=>`<a class="pcard" aria-haspopup="dialog" href="${caseURL(p)}">${K.shot[p.id]||K.art[p.id]||''}<span class="pc-in"><${H} class="ptitle">${esc(L(p.t))}</${H}><span class="pc-d">${esc(t('pjs.'+p.id))}</span><span class="pc-t">${p.main.map(esc).join(' · ')}${p.ent?`<em>${esc(t('proj.ent'))}</em>`:''}</span><span class="go"><span class="g-m">${esc(t('home.discover'))}</span><span class="g-t">${esc(t('home.touch'))}</span> <i aria-hidden="true">→</i></span></span></a>`).join('');
    $$('#pfilters .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===pFilter));const q=$('#pfsel');if(q)q.value=pFilter;const c=$('#pcount');if(c)c.textContent=t('pf.count',{n:list.length});projs.scrollLeft=0;projs.dispatchEvent(new Event('scroll'))}
  const setFilter=f=>{pFilter=f;const u=new URL(location.href);pFilter==='all'?u.searchParams.delete('filtre'):u.searchParams.set('filtre',pFilter);history.replaceState(null,'',u);renderProjects()};
  $('#pfilters')?.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b)setFilter(b.dataset.f)});
  $('#pfsel')?.addEventListener('change',e=>setFilter(e.target.value));
  A.onLang(()=>{renderFilters();renderProjects()});
}

/* ---------- grandes cartes : flèches de défilement (le doigt, la molette et le clavier marchent sans elles) ---------- */
$$('.lineup').forEach(box=>{
  const nav=document.createElement('div');nav.className='ln-nav';
  nav.innerHTML=['prev','next'].map(k=>`<button type="button" class="ln-b ${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${k==='prev'?'m15 5-7 7 7 7':'m9 5 7 7-7 7'}"/></svg></button>`).join('');
  box.after(nav);const [p,n]=nav.children;
  const sync=()=>{const max=box.scrollWidth-box.clientWidth,x=Math.abs(box.scrollLeft);nav.hidden=max<8;p.disabled=x<4;n.disabled=x>max-4};
  const move=d=>{const c=box.querySelector('.pcard');if(c)box.scrollBy({left:d*(document.dir==='rtl'?-1:1)*(c.offsetWidth+20),behavior:motion()?'smooth':'auto'})};
  p.addEventListener('click',()=>move(-1));n.addEventListener('click',()=>move(1));
  box.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(box);
  A.onLang(()=>{p.setAttribute('aria-label',t('proj.prev'));n.setAttribute('aria-label',t('proj.next'));requestAnimationFrame(sync)});
});
/* ---------- « Regardez de plus près » : un seul projet ouvert ; sur ordinateur il en reste toujours un, pour garder l'écran à côté ---------- */
$$('.closer').forEach(box=>{const all=[...box.querySelectorAll('.cl')];
  all.forEach(d=>{d.addEventListener('toggle',()=>{if(d.open)all.forEach(o=>{if(o!==d)o.open=false})});
    d.querySelector('summary').addEventListener('click',e=>{if(d.open&&matchMedia('(min-width:861px)').matches)e.preventDefault()})})});

/* ---------- terminal ---------- */
if($('#out')){
  const out=$('#out'),cmd=$('#cmd'),hist=[],win=$('.term,.vr-w'),tw=win.querySelector('.tw');let hi=0,off=false;
  const print=(h,cls)=>{const d=document.createElement('div');if(cls)d.className=cls;d.dir='auto';d.innerHTML=h;out.appendChild(d);tw.scrollTop=tw.scrollHeight};
  const HELP={fr:{whoami:'qui suis-je',apropos:'mon parcours',projets:'mes projets',fiche:'ouvrir une fiche (ex. fiche irrigation)',simulateur:"lancer le simulateur d'arrosage",experiences:'mes stages',competences:'mes domaines techniques',master:'les modules de mon Master',langues:'les langues que je parle',contact:'me joindre',cv:'ouvrir mon CV',langue:'changer de langue (fr, en, ar)',constellation:'mon nom dans les étoiles',ciel:"changer l'ambiance du ciel",hyperespace:'passer à la vitesse lumière',jeu:'lancer le mini-jeu secret',date:'la date et l\'heure',effacer:"vider l'écran",title:'Commandes disponibles :',unknown:'Commande inconnue :',type:'Tapez',sudo:'Permission refusée : seul Seyid a les droits root sur ce site.',welcome:'Bienvenue dans la console de <span class="g">Seyid</span>',cons:'Alignement des étoiles en cours… regardez le ciel.',warp:'Accrochez-vous… saut en cours !',game:'Chargement de la fusée…',sky:'Ciel réglé sur :',opts:'options',open:'Ouverture de la fiche :',notfound:'Projet introuvable. Essayez :',ent:'projet réalisé en stage',lang:'Langue :',},
   en:{whoami:'who am I',apropos:'my background',projets:'my projects',fiche:'open a project sheet (e.g. fiche irrigation)',simulateur:'launch the irrigation simulator',experiences:'my internships',competences:'my technical areas',master:"my Master's modules",langues:'languages I speak',contact:'reach me',cv:'open my CV',langue:'change language (fr, en, ar)',constellation:'my name in the stars',ciel:'change the sky',hyperespace:'go to light speed',jeu:'launch the secret mini-game',date:'date and time',effacer:'clear the screen',title:'Available commands:',unknown:'Unknown command:',type:'Type',sudo:'Permission denied: only Seyid has root on this site.',welcome:'Welcome to the console of <span class="g">Seyid</span>',cons:'Aligning the stars… look at the sky.',warp:'Hold on… jumping!',game:'Loading the rocket…',sky:'Sky set to:',opts:'options',open:'Opening sheet:',notfound:'Project not found. Try:',ent:'internship project',lang:'Language:',},
   ar:{whoami:'من أنا',apropos:'مساري',projets:'مشاريعي',fiche:'فتح بطاقة مشروع (مثال: fiche irrigation)',simulateur:'تشغيل محاكي الري',experiences:'تدريباتي',competences:'مجالاتي التقنية',master:'وحدات الماستر',langues:'اللغات التي أتحدثها',contact:'التواصل معي',cv:'فتح سيرتي الذاتية',langue:'تغيير اللغة (fr, en, ar)',constellation:'اسمي بالنجوم',ciel:'تغيير أجواء السماء',hyperespace:'الانطلاق بسرعة الضوء',jeu:'تشغيل اللعبة السرية',date:'التاريخ والوقت',effacer:'مسح الشاشة',title:'الأوامر المتاحة:',unknown:'أمر غير معروف:',type:'اكتب',sudo:'تم رفض الإذن: وحده سيد يملك صلاحيات الجذر في هذا الموقع.',welcome:'مرحبًا بك في طرفية <span class="g">سيد</span>',cons:'جارٍ ترتيب النجوم… انظر إلى السماء.',warp:'تمسّك… القفزة جارية!',game:'جارٍ تحميل الصاروخ…',sky:'السماء الآن:',opts:'الخيارات',open:'فتح البطاقة:',notfound:'المشروع غير موجود. جرّب:',ent:'مشروع تدريب',lang:'اللغة:',}};
  HELP.fr.voyage='mon voyage de Nouakchott à Rabat';
  HELP.en.voyage='my journey from Nouakchott to Rabat';
  HELP.ar.voyage='رحلتي من نواكشوط إلى الرباط';
  const h_=k=>HELP[A.lang][k]??HELP.fr[k];
  const findProj=a=>K.projects.find(p=>a&&(p.id.startsWith(a)||(p.repo&&p.repo.startsWith(a))||L(p.t).toLowerCase().includes(a)));
  const C={
   aide:()=>`<span class="g">${h_('title')}</span>\n`+['whoami','apropos','projets','fiche','explore','voyage','experiences','competences','master','langues','contact','cv','langue','date','effacer'].map(k=>`  <span class="c">${k.padEnd(14)}</span>${esc(h_(k))}`).join('\n'),
   whoami:()=>`<span class="g">Seyid Ahmedsalem Cheikh</span>\n${esc(t('hero.pitch'))}\n${esc(t('rec.locV'))} · ${esc(t('hero.badge'))}`,
   apropos:()=>K.education.map(x=>`<span class="c">${esc(L(x.when))}</span>  ${esc(L(x.t))}\n  ${esc(L(x.o))}`).join('\n')+`\n${esc(t('rec.expV'))}`,
   projets:()=>K.projects.map(p=>`<span class="c">▸ ${esc(L(p.t))}</span>  <span class="g">[fiche ${p.id}]</span>  ${esc(p.tags.join(', '))}\n  ${p.repo?`<a href="https://github.com/seyidmedsalem/${esc(p.repo)}">github.com/seyidmedsalem/${esc(p.repo)}</a>`:esc(p.priv?t('m.priv2'):p.acad?t('proj.acad'):h_('ent'))}`).join('\n'),
   fiche:a=>{const p=findProj(a);if(!p)return`<span class="r">${h_('notfound')}</span> ${K.projects.map(x=>x.id).join(', ')}`;setTimeout(()=>A.fiche(p.id),250);return`${h_('open')} <span class="g">${esc(L(p.t))}</span>`},
   experiences:()=>K.experiences.map(x=>`<span class="c">${esc(x.org)}</span>  ${esc(L(x.when))} · ${esc(L(x.role))}\n`+L(x.pts).map(p=>`  - ${esc(p)}`).join('\n')).join('\n'),
   cv:()=>`CV : <a href="${A.cv()}" target="_blank" rel="noopener">${A.cv().slice(1)}</a>`,
   master:()=>K.sems.map(s=>`<span class="g">${s.n}</span> · ${esc(L(s.lab))}\n`+s.mods.map(([c,,tt])=>`  <span class="c">${c.padEnd(4)}</span> ${esc(L(tt))}`).join('\n')).join('\n'),
   langues:()=>K.langs.map(x=>`${esc(L(x.n)).padEnd(10)} ${esc(L(x.l))}`).join('\n'),
   competences:()=>K.skills.map(s=>`<span class="c">${esc(L(s.n)).padEnd(16)}</span>${esc(L(s.d))}`).join('\n'),
   contact:()=>`E-mail    <a href="${esc(A.mailHref())}">${esc(A.mailAddr())}</a>\nGitHub    <a href="https://github.com/seyidmedsalem">github.com/seyidmedsalem</a>\nLinkedIn  <a href="https://www.linkedin.com/in/seyid-cheikh/">linkedin.com/in/seyid-cheikh</a>`,
   langue:a=>{const l=['fr','en','ar'].includes(a)?a:{fr:'en',en:'ar',ar:'fr'}[A.lang];setTimeout(()=>A.applyLang(l),0);return`${h_('lang')} <span class="g">${l}</span>`},
   date:()=>new Date().toLocaleString(locale(),{dateStyle:'full',timeStyle:'short'}),
   sudo:()=>`<span class="r">${esc(h_('sudo'))}</span>`,
   effacer:()=>{out.innerHTML='';return null}};
  Object.assign(C,{voyage:()=>{setTimeout(()=>A.aller('parcours'),250);return h_('voyage')},explore:()=>{setTimeout(()=>{if(!A.ouvrirLieu||!A.ouvrirLieu('/inside/'))go('/inside/')},250);return h_('explore')}});
  HELP.fr.explore='entrer dans mes applications, en 3D';
  HELP.en.explore='step inside my applications, in 3D';
  HELP.ar.explore='الدخول إلى تطبيقاتي بالأبعاد الثلاثة';
  const alias={help:'aide',clear:'effacer',cls:'effacer',projects:'projets',skills:'competences','compétences':'competences',about:'apropos',ls:'aide',open:'fiche',explorer:'explore',inside:'explore',lang:'langue',language:'langue',experience:'experiences','expériences':'experiences',languages:'langues'};
  let ligne=raw=>`<span class="ps" dir="ltr">seyid@portfolio ~ % ${esc(raw)}</span>`;
  function run(line){const raw=line.trim();if(!raw)return;print(ligne(raw));hist.push(raw);hi=hist.length;
    let [c,...a]=raw.toLowerCase().split(/\s+/);c=alias[c]||c;const f=C[c];
    if(!f){print(`<span class="r">${h_('unknown')}</span> ${esc(c)}. ${h_('type')} <span class="c">${A.page==='home'?'help':'aide'}</span>.`);return}
    const r=f(a.join(' '));if(r!=null)print(r)}
  $('#tform').addEventListener('submit',e=>{e.preventDefault();run(cmd.value);cmd.value='';caret()});
  cmd.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'&&hi>0){e.preventDefault();cmd.value=hist[--hi]}
    else if(e.key==='ArrowDown'){e.preventDefault();hi=Math.min(hist.length,hi+1);cmd.value=hist[hi]||''}
    else if(e.key==='Tab'){const m=Object.keys(C).filter(k=>k.startsWith(cmd.value.toLowerCase()));if(m.length===1&&cmd.value){e.preventDefault();cmd.value=m[0]}}setTimeout(caret,0)});
  /* curseur en bloc : il suit la vraie position dans le champ */
  const caret=()=>{const w=win.querySelector('.cw'),ch=parseFloat(getComputedStyle(cmd).fontSize)*.584;w.style.setProperty('--cx',Math.max(0,(cmd.selectionStart||0)-cmd.scrollLeft/ch).toFixed(2))};
  ['input','keyup','click','focus','scroll'].forEach(n=>cmd.addEventListener(n,caret));
  document.addEventListener('selectionchange',()=>{if(document.activeElement===cmd)caret()});
  /* accueil : verre.js reprend le moteur, ajoute ses commandes et dessine la fenêtre */
  A.term={C,HELP,alias,print,run,hist,out,cmd,tw,caret,set prompt(f){ligne=f},set welcome(f){accueil=f}};let accueil=null;
  function termWelcome(){if(accueil)return accueil();off=false;$('#tform').hidden=false;out.innerHTML='';print(`<span class="ll" dir="ltr">Last login: ${new Date().toString().slice(0,24).replace(/ \d{4} /,' ')} on ttys000</span>`);print(`${h_('welcome')}\n${h_('type')} <span class="c">aide</span>.`);run('whoami')}
}
}
