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

/* ---------- les anciennes adresses /#projet/<nom> mènent au Mac et à l'iPhone de l'accueil, le projet ouvert s'il y est ---------- */
if(A.page==='home'){
  const parAdresse=()=>{const m=location.hash.match(/^#projet\/([\w-]+)$/);if(!m)return;history.replaceState(history.state,'',location.pathname+location.search+'#projets');$('#projets')?.scrollIntoView({behavior:'instant'});window.POSTES?.montre(m[1])};
  addEventListener('hashchange',parAdresse);if(document.readyState==='complete')parAdresse();else addEventListener('load',parAdresse);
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

/* ---------- terminal ---------- */
if($('#out')){
  const out=$('#out'),cmd=$('#cmd'),hist=[],win=$('.term,.vr-w'),tw=win.querySelector('.tw');let hi=0,off=false;
  const print=(h,cls)=>{const d=document.createElement('div');if(cls)d.className=cls;d.dir='auto';d.innerHTML=h;out.appendChild(d);tw.scrollTop=tw.scrollHeight};
  const HELP={fr:{whoami:'qui suis-je',apropos:'mon parcours',projets:'mon GitHub',experiences:'mes stages',competences:'mes domaines techniques',master:'les modules de mon Master',langues:'les langues que je parle',contact:'me joindre',cv:'ouvrir mon CV',langue:'changer de langue (fr, en)',constellation:'mon nom dans les étoiles',ciel:"changer l'ambiance du ciel",hyperespace:'passer à la vitesse lumière',jeu:'lancer le mini-jeu secret',date:'la date et l\'heure',effacer:"vider l'écran",title:'Commandes disponibles :',unknown:'Commande inconnue :',type:'Tapez',sudo:'Permission refusée : seul Seyid a les droits root sur ce site.',welcome:'Bienvenue dans la console de <span class="g">Seyid</span>',cons:'Alignement des étoiles en cours… regardez le ciel.',warp:'Accrochez-vous… saut en cours !',game:'Chargement de la fusée…',sky:'Ciel réglé sur :',opts:'options',open:'Ouverture de la fiche :',notfound:'Projet introuvable. Essayez :',ent:'projet réalisé en stage',lang:'Langue :',},
   en:{whoami:'who am I',apropos:'my background',projets:'my GitHub',experiences:'my internships',competences:'my technical areas',master:"my Master's modules",langues:'languages I speak',contact:'reach me',cv:'open my CV',langue:'change language (fr, en)',constellation:'my name in the stars',ciel:'change the sky',hyperespace:'go to light speed',jeu:'launch the secret mini-game',date:'date and time',effacer:'clear the screen',title:'Available commands:',unknown:'Unknown command:',type:'Type',sudo:'Permission denied: only Seyid has root on this site.',welcome:'Welcome to the console of <span class="g">Seyid</span>',cons:'Aligning the stars… look at the sky.',warp:'Hold on… jumping!',game:'Loading the rocket…',sky:'Sky set to:',opts:'options',open:'Opening sheet:',notfound:'Project not found. Try:',ent:'internship project',lang:'Language:',}};
  HELP.fr.voyage='mon voyage de Nouakchott à Rabat';
  HELP.en.voyage='my journey from Nouakchott to Rabat';
  
  const h_=k=>HELP[A.lang][k]??HELP.fr[k];
  const C={
   aide:()=>`<span class="g">${h_('title')}</span>\n`+['whoami','apropos','projets','explore','voyage','experiences','competences','master','langues','contact','cv','langue','date','effacer'].map(k=>`  <span class="c">${k.padEnd(14)}</span>${esc(h_(k))}`).join('\n'),
   whoami:()=>`<span class="g">Seyid Ahmedsalem Cheikh</span>\n${esc(t('hero.pitch'))}\n${esc(t('rec.locV'))} · ${esc(t('hero.badge'))}`,
   apropos:()=>K.education.map(x=>`<span class="c">${esc(L(x.when))}</span>  ${esc(L(x.t))}\n  ${esc(L(x.o))}`).join('\n')+`\n${esc(t('rec.expV'))}`,
   projets:()=>`${esc(t('dz.gitP'))}\n<a href="https://github.com/seyidmedsalem" target="_blank" rel="noopener">github.com/seyidmedsalem</a>`,
   experiences:()=>K.experiences.map(x=>`<span class="c">${esc(x.org)}</span>  ${esc(L(x.when))} · ${esc(L(x.role))}\n`+L(x.pts).map(p=>`  - ${esc(p)}`).join('\n')).join('\n'),
   cv:()=>`CV : <a href="${A.cv()}" target="_blank" rel="noopener">${A.cv().slice(1)}</a>`,
   master:()=>K.sems.map(s=>`<span class="g">${s.n}</span> · ${esc(L(s.lab))}\n`+s.mods.map(([c,,tt])=>`  <span class="c">${c.padEnd(4)}</span> ${esc(L(tt))}`).join('\n')).join('\n'),
   langues:()=>K.langs.map(x=>`${esc(L(x.n)).padEnd(10)} ${esc(L(x.l))}`).join('\n'),
   competences:()=>K.skills.map(s=>`<span class="c">${esc(L(s.n)).padEnd(16)}</span>${esc(L(s.d))}`).join('\n'),
   contact:()=>`E-mail    <a href="${esc(A.mailHref())}">${esc(A.mailAddr())}</a>\nGitHub    <a href="https://github.com/seyidmedsalem">github.com/seyidmedsalem</a>\nLinkedIn  <a href="https://www.linkedin.com/in/seyid-cheikh/">linkedin.com/in/seyid-cheikh</a>`,
   langue:a=>{const l=['fr','en'].includes(a)?a:{fr:'en',en:'fr'}[A.lang];setTimeout(()=>A.applyLang(l),0);return`${h_('lang')} <span class="g">${l}</span>`},
   date:()=>new Date().toLocaleString(locale(),{dateStyle:'full',timeStyle:'short'}),
   sudo:()=>`<span class="r">${esc(h_('sudo'))}</span>`,
   effacer:()=>{out.innerHTML='';return null}};
  Object.assign(C,{voyage:()=>{setTimeout(()=>A.aller('parcours'),250);return h_('voyage')},explore:()=>{setTimeout(()=>{if(!A.ouvrirLieu||!A.ouvrirLieu('/inside/'))go('/inside/')},250);return h_('explore')}});
  HELP.fr.explore='entrer dans mes applications, en 3D';
  HELP.en.explore='step inside my applications, in 3D';
  
  const alias={help:'aide',clear:'effacer',cls:'effacer',projects:'projets',skills:'competences','compétences':'competences',about:'apropos',ls:'aide',open:'projets',fiche:'projets',explorer:'explore',inside:'explore',lang:'langue',language:'langue',experience:'experiences','expériences':'experiences',languages:'langues','thé':'the',tea:'the'};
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
