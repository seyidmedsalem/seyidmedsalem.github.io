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

/* ---------- accueil et page Projets : toucher un projet l'ouvre sur place ; le lien vers la page complète reste le repli (nouvel onglet, sans JavaScript) ---------- */
if(A.page==='home'||A.page==='projects'){
  let dlg=null;
  const show=(card,p)=>{
    if(!dlg){dlg=document.createElement('dialog');dlg.id='pjv';dlg.className='sheet';dlg.setAttribute('aria-labelledby','pjvT');body.append(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()})}
    if(A.page==='home'){full(p,card.getAttribute('href'));return}
    const f=(L(p.feats)||[]).slice(0,3);
    dlg.innerHTML=`<div class="sheet-head"><h2 id="pjvT">${esc(L(p.t))}</h2><button type="button" class="ibtn" data-close aria-label="${esc(t('m.close'))}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="pjv">${card.querySelector('.shot,.art')?.outerHTML||''}<p>${esc(L(p.d))}</p><h3>${esc(t('pjv.feats'))}</h3><ul>${f.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>${esc(t('m.tech'))}</h3><p class="pjv-t" dir="ltr">${p.tags.map(esc).join('\u00a0· ')}</p>
      <div class="btns"><a class="btn" href="${card.getAttribute('href')}">${esc(t('pjv.full'))}</a>${p.repo?`<a class="btn alt" href="https://github.com/seyidmedsalem/${esc(p.repo)}" target="_blank" rel="noopener">${esc(t('m.code4'))}</a>`:''}</div></div>`;
    dlg.showModal();dlg.scrollTop=0};
  /* accueil : le panneau reprend l'essentiel de la fiche (contribution, résultats, captures), pour tout voir sans quitter la page */
  const X='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
  function full(p,href){
    const ul=o=>o&&L(o).length?`<ul>${L(o).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'',sec=(k,h)=>h?`<section><h3>${esc(t(k))}</h3>${h}</section>`:'',od=K.accueil?K.accueil.ordre:K.projects.map(x=>x.id),nx=K.projects.find(x=>x.id===od[(od.indexOf(p.id)+1)%od.length]);
    dlg.className='sheet pjx';
    dlg.innerHTML=`<div class="sheet-head"><p>${esc(t(p.ent?'proj.ent':p.acad?'proj.acad':'proj.perso'))}</p><button type="button" class="vue-x" data-close aria-label="${esc(t('mx.close'))}">${X}</button></div>
      <div class="pjv"><h2 id="pjvT" tabindex="-1">${esc(L(p.t))}</h2><p class="lead">${esc(L(p.d))}</p><div class="lens" data-lens="${p.id}"><div class="lens-r"><div class="pjx-m">${K.shot[p.id]||K.art[p.id]||''}</div></div></div>
      ${sec('pi.mine',p.mine?`<p>${esc(L(p.mine))}</p>`:'')}${sec('pjv.feats',ul(p.feats))}${sec('pi.res',ul(p.res))}${sec('m.tech',`<p class="pjv-t" dir="ltr">${(p.stack||p.tags).map(esc).join(', ')}</p>`)}
      <div class="btns"><a class="btn" href="${href}"><span>${esc(t('pjv.full'))}</span> <i aria-hidden="true">→</i></a>${p.repo&&!p.priv?`<a class="btn alt" href="https://github.com/seyidmedsalem/${esc(p.repo)}" target="_blank" rel="noopener">${esc(t('m.code4'))}</a>`:''}</div>
      <a class="pjx-n" href="/projets/${nx.slug}/" data-pj="${nx.id}"><small>${esc(t('proj.next'))}</small><span>${esc(L(nx.t))}</span> <i aria-hidden="true">→</i></a></div>`;
    if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.querySelector('#pjvT').focus({preventScroll:true});if(window.LENS)LENS(dlg.querySelector('.lens'));
    /* les captures réelles, quand le projet en a */
    A.load('/js/media.js').then(()=>{const m=((window.MEDIA||{})[p.slug]||[]).filter(x=>x.type==='image'),box=dlg.querySelector('.pjx-m');if(!m.length||!dlg.open||dlg.querySelector('#pjvT').textContent!==L(p.t))return;box.classList.add('g');box.innerHTML=m.map(x=>`<img src="${esc(x.src)}" alt="${esc(L(x.alt))}" loading="lazy" decoding="async">`).join('');
      box.querySelectorAll('img').forEach(im=>{const f=()=>im.classList.toggle('p',im.naturalHeight>im.naturalWidth);im.complete?f():im.addEventListener('load',f)})}).catch(()=>{});
  }
  if(A.page==='home')A.fiche=id=>{const p=K.projects.find(x=>x.id===id);if(p&&'showModal' in HTMLDialogElement.prototype)show({getAttribute:()=>'/projets/'+p.slug+'/'},p);else if(p)location.href='/projets/'+p.slug+'/'};   /* terminal, recherche */
  $$('.pcard').forEach(c=>c.setAttribute('aria-haspopup','dialog'));
  document.addEventListener('click',e=>{const c=e.target.closest('.pcard,a[data-pj]'),p=c&&K.projects.find(x=>c.getAttribute('href')==='/projets/'+x.slug+'/');
    if(!p||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!('showModal' in HTMLDialogElement.prototype))return;e.preventDefault();show(c,p)});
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
const logo=n=>`<i class="logo" style="--src:url(/assets/icons/${n}.svg)" aria-hidden="true"></i>`;
const caseURL=p=>`/projets/${p.slug}/`;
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

/* ---------- fiche projet (page /projets/<slug>/) ---------- */
  const codeBox=(code)=>`<div class="codebox"><pre class="code">${esc(code)}</pre><button type="button" data-copy>${esc(t('m.code'))}</button></div>`;
  function box(x,y,w,h,title,sub,col){return`<g><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="14" fill="rgb(var(--r-panel2)/.95)" stroke="${col}" stroke-width="2"/><text x="${x}" y="${sub?y-3:y+5}" text-anchor="middle" font-family="var(--sys)" font-weight="600" font-size="16" fill="var(--ink)">${esc(title)}</text>${sub?`<text x="${x}" y="${y+16}" text-anchor="middle" font-size="12.5" fill="var(--soft)">${esc(sub)}</text>`:''}</g>`}
  let arrN=0;
  function arrow(d,col='var(--ice)',dash='',label='',lx=0,ly=0,anim=true){const id='ar'+(arrN++);
    return`<path id="${id}" d="${d}" fill="none" stroke="${col}" stroke-width="2" ${dash?`stroke-dasharray="${dash}"`:''} marker-end="url(#ah)" opacity=".85"/>${anim&&motion()?`<circle r="4" fill="var(--gold)"><animateMotion dur="${(2+(arrN%3)*.6).toFixed(1)}s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>`:''}${label?`<text x="${lx}" y="${ly}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--gold)">${esc(label)}</text>`:''}`}
  function archSVG(p){const A=p.arch,narrow=innerWidth<640,n=A.nodes.map(([a,b])=>[a,L(b)]);
    const defs=`<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ice)"/></marker></defs>`;
    const N='rgb(var(--r-ink)/.2)',cols=[N,N,N,N,N,N];let s='',vb;
    if(A.links==='chain'){if(narrow){vb='0 0 340 '+(n.length*100);n.forEach(([a,b],i)=>{s+=box(170,50+i*100,260,62,a,b,cols[i]);if(i)s+=arrow(`M170 ${50+(i-1)*100+31}V${50+i*100-33}`)})}
      else{vb='0 0 900 150';n.forEach(([a,b],i)=>{const x=112+i*225;s+=box(x,75,202,70,a,b,cols[i]);if(i)s+=arrow(`M${x-225+101} 75H${x-103}`)})}}
    else if(A.links==='gateway'){const cl=t('arch.client'),[g,s1,s2,s3,eu,cf]=n;
      if(narrow){vb='0 0 340 560';s+=box(170,34,150,48,cl,'',cols[5])+arrow('M170 58V84')+box(170,116,240,60,g[0],g[1],cols[3]);
        [s1,s2,s3].forEach((x,i)=>{const y=214+i*82;s+=box(150,y,220,58,x[0],x[1],cols[i]);s+=arrow(`M60 146 V${y} H38`,'var(--ice)','','',0,0,false)});
        s+=arrow('M262 378 C320 378 320 214 262 214','var(--gold)','6 5','Feign',318,300)+arrow('M262 378 C300 378 300 296 262 296','var(--gold)','6 5');
        s+=box(90,500,150,58,eu[0],eu[1]||t('arch.discovery'),N)+box(250,500,150,58,cf[0],cf[1]||t('arch.config'),N);
        s+=arrow('M150 408V470','var(--soft)','3 5','',0,0,false)}
      else{vb='0 0 900 430';s+=box(450,40,170,50,cl,'',cols[5])+arrow('M450 65V96')+box(450,130,240,64,g[0],g[1],cols[3]);
        const xs=[180,450,720];[s1,s2,s3].forEach((x,i)=>{s+=box(xs[i],250,220,64,x[0],x[1],cols[i]);s+=arrow(`M450 162 L${xs[i]} 217`)});
        s+=arrow('M610 250H562','var(--gold)','6 5','OpenFeign',586,236)+arrow('M720 282 C720 330 180 330 180 284','var(--gold)','6 5','OpenFeign',450,320);
        s+=box(330,384,200,58,eu[0],eu[1]||t('arch.discovery'),N)+box(570,384,200,58,cf[0],cf[1]||t('arch.config'),N);
        s+=`<path d="M70 350 H830" stroke="var(--soft)" stroke-dasharray="3 6" opacity=".5"/>`}}
    else{const [mn,as,pa,im,gu]=n;
      if(narrow){vb='0 0 360 430';s+=box(180,36,180,52,mn[0],mn[1],cols[5]);const xs=[62,180,298];[[pa,cols[0]],[as,cols[3]],[gu,cols[1]]].forEach(([x,c],i)=>{s+=box(xs[i],170,112,70,x[0],x[1],c);s+=arrow(`M180 62 L${xs[i]} 133`)});
        s+=box(180,330,300,80,im[0],im[1],cols[2]);xs.forEach((x,i)=>s+=arrow(`M${x} 206 L${180+(x-180)*.6} 288`,'var(--ice)',i===2?'5 4':''));
        s+=`<text x="180" y="410" text-anchor="middle" font-size="12" fill="var(--gold)">ReentrantLock · Condition · record</text>`}
      else{vb='0 0 900 380';s+=box(450,40,200,56,mn[0],mn[1],cols[5]);const xs=[170,450,730];[[pa,cols[0]],[as,cols[3]],[gu,cols[1]]].forEach(([x,c],i)=>{s+=box(xs[i],170,230,66,x[0],x[1],c);s+=arrow(`M450 68 L${xs[i]} 135`)});
        s+=box(450,305,420,76,im[0],im[1],cols[2]);xs.forEach((x,i)=>s+=arrow(`M${x} 204 L${450+(x-450)*.45} 266`,'var(--ice)',i===2?'5 4':''));
        s+=`<text x="450" y="370" text-anchor="middle" font-size="13" fill="var(--gold)">ReentrantLock · Condition · record</text>`}}
    return`<svg class="arch" viewBox="${vb}" role="img" aria-label="${esc(t('m.arch'))}" style="direction:ltr">${defs}${s}</svg>`}
  const LIST=(k,arr)=>arr&&L(arr).length?`<h3>${esc(t(k))}</h3><ul class="feat">${L(arr).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  const PARA=(k,o)=>o?`<h3>${esc(t(k))}</h3><p class="lead" style="margin:0">${esc(L(o))}</p>`:'';
if($('#case')){
  const box_=$('#case'),slug=box_.dataset.slug,i=K.projects.findIndex(p=>p.slug===slug),p=K.projects[i];
  const n=K.projects.length,prev=K.projects[(i-1+n)%n],next=K.projects[(i+1)%n];
  const media=((window.MEDIA||{})[slug]||[]);
  const labURL=(scn,run)=>`/laboratoires/architecture/?scn=${scn}${run?'&run=1':''}#lab`;
  function renderCase(){if(!p)return;arrN=0;const cn=$("[data-proj-name]");if(cn)cn.textContent=L(p.t);
    /* ordre de lecture : résumé, problème, solution, technologies, démonstration, architecture, résultats, code source ; le reste est replié */
    const sec=(k,inner)=>inner?`<section class="case-sec"><h2>${esc(t(k))}</h2>${inner}</section>`:'';
    const acc=(k,inner)=>inner?`<details class="acc"><summary>${esc(t(k))}</summary><div>${inner}</div></details>`:'';
    const ul=arr=>arr&&L(arr).length?`<ul class="feat">${L(arr).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
    const para=o=>o?`<p>${esc(L(o))}</p>`:'';
    const gh=p.repo?`https://github.com/seyidmedsalem/${p.repo}`:'',demo=p.lab?labURL(p.lab,p.lab!=='iot'):p.pg?`/laboratoires/playground/?demo=${p.pg}`:'';
    const story=(K.stories||[]).find(s=>s.proj===p.id);
    let h=`<header class="case-hero"><div><p class="kicker">${esc(t(p.ent?'proj.ent':p.acad?'proj.acad':'proj.perso'))}</p><h1>${esc(L(p.t))}</h1><p class="lead">${esc(t('pjs.'+p.id))}</p>
      ${demo?`<div class="btns"><a class="btn" href="${demo}">${esc(t('m.openLab'))}</a></div>`:gh?`<div class="btns"><a class="btn" href="${gh}">${esc(t('m.codeBtn'))}</a></div>`:''}</div>${K.art[p.id]||''}</header>`;
    if(p.ent)h+=`<p class="note-ent">${esc(t('m.private'))}</p>`;
    h+=sec('m.summary',para(p.d)+para(p.mine));
    h+=p.prob?sec('m.problem',para(p.prob)):sec('m.context',para(p.ctx));
    h+=sec('m.sol4',p.sol?para(p.sol)+acc('m.features',ul(p.feats)):ul(p.feats));
    h+=sec('m.tech',`<ul class="stack">${(p.stack||p.tags).map(x=>`<li>${K.logo[x]?logo(K.logo[x]):''}${esc(x)}</li>`).join('')}</ul>`);
    if(media.length)h+=`<section class="case-sec"><h2>${esc(t('m.shots'))}</h2><div class="gal-box" data-gal hidden></div></section>`;
    if(demo)h+=sec('m.demoT',`<p>${esc(t(p.lab?'lab.real':'lbs.play'))}</p><p><a class="tlink" href="${p.lab?labURL(p.lab):demo}">${esc(t(p.lab?'m.explore':'m.try'))} <i aria-hidden="true">→</i></a></p>${p.demo?acc('m.demo',codeBox(p.demo)):''}`);
    if(p.arch)h+=sec('m.arch',archSVG(p));
    h+=sec('m.results',ul(p.res));
    if(gh)h+=sec('m.code4',`<p><a class="tlink" href="${gh}">github.com/seyidmedsalem/${p.repo} <i aria-hidden="true">→</i></a></p>${p.run?acc('m.run',codeBox(p.run)):''}`);
    else if(p.priv)h+=sec('m.code4',`<p>${esc(t('m.priv2'))}</p>`);
    const more=(p.prob?acc('m.context',para(p.ctx)):'')+acc('m.goals',ul(p.goals))+(p.ch?acc('m.challenges',`<div class="ch">${p.ch.map(c=>{const [q,a]=L(c);return`<div><b class="q">${esc(t('m.challenge'))}</b><p>${esc(q)}</p><b class="a">${esc(t('m.solution'))}</b><p>${esc(a)}</p></div>`}).join('')}</div>`):'')+acc('m.learn',ul(p.learn))+acc('m.next',ul(p.next));
    if(more||story)h+=sec('m.more',more+(story?`<p><a class="tlink" href="/etudes-techniques/#${story.id}">${esc(t('m.stories'))} <i aria-hidden="true">→</i></a></p>`:''));
    h+=`<nav class="pm-foot" aria-label="${esc(t('nav.projects'))}"><a class="tlink" href="${caseURL(prev)}" rel="prev"><i aria-hidden="true">←</i> ${esc(L(prev.t))}</a><a class="tlink" href="${caseURL(next)}" rel="next">${esc(L(next.t))} <i aria-hidden="true">→</i></a></nav>`;
    box_.innerHTML=h;
    if(media.length&&window.Gallery)Gallery.mount(box_.querySelector('[data-gal]'),media.map(m=>({...m,alt:L(m.alt)})))}
  box_.addEventListener('click',e=>{const cp=e.target.closest('[data-copy]');if(cp){const code=cp.previousElementSibling.textContent;(navigator.clipboard?navigator.clipboard.writeText(code):Promise.reject()).then(()=>{cp.textContent=t('m.copied');setTimeout(()=>cp.textContent=t('m.code'),1500)}).catch(()=>{const r=document.createRange();r.selectNodeContents(cp.previousElementSibling);const s=getSelection();s.removeAllRanges();s.addRange(r)})}});
  A.onLang(renderCase);addEventListener('motionchange',renderCase);
}

/* ---------- expériences, formation, Master, aperçu technique, compétences ---------- */
if($('#timeline')){
  const E=K.education,X=K.experiences,rows=[{...E[0],id:'formation'},{...X[0],id:'experiences'},...X.slice(1),E[1]];
  const renderTL=()=>{$('#timeline').innerHTML=rows.map(x=>`<li${x.id?` id="${x.id}"`:''}><time>${esc(L(x.when))}</time><div><h3 aria-level="2">${esc(x.org?`${L(x.role)}, ${x.org}`:L(x.t))}</h3><p>${esc(x.org?(x.sub?L(x.sub):''):L(x.o))}</p>${x.pts?`<ul>${L(x.pts).map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}</div></li>`).join('')};
  A.onLang(renderTL);
}
if($('#sems')){
  let mFilter='';
  function renderMaster(){const D=K.doms;
    $('#sems').innerHTML=K.sems.map(s=>`<div class="sem glass"><header><b>${s.n}</b><span class="${s.st}">${esc(L(s.lab))}</span></header><ul>${s.mods.map(([c,d,tt])=>`<li data-d="${d}" class="${mFilter&&mFilter!==d?'dim':''}"><i style="background:${D[d].c}"></i><span><b style="color:var(--soft);font-weight:500">${c}</b> · ${esc(L(tt))}</span></li>`).join('')}</ul></div>`).join('');
    const all=K.sems.flatMap(s=>s.mods);
    $('#mfilters').innerHTML=`<button type="button" class="${mFilter?'':'on'}" data-d="">${esc(t('master.all'))} (${all.length})</button>`+Object.entries(D).map(([k,v])=>`<button type="button" data-d="${k}" class="${mFilter===k?'on':''}"><i style="background:${v.c}"></i>${esc(v[A.lang])} (${all.filter(m=>m[1]===k).length})</button>`).join('')}
  $('#mfilters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mFilter=b.dataset.d;$$('#mfilters button').forEach(x=>x.classList.toggle('on',x===b));$$('#sems li').forEach(li=>li.classList.toggle('dim',!!mFilter&&li.dataset.d!==mFilter));tone(700,1100,.08,.03)});
  A.onLang(renderMaster);
}
if($('#solar')){
  function renderSkills(){$('#bars').innerHTML=K.skills.map(s=>`<div class="legend"><div><i style="background:${s.c}"></i><span><b style="margin:0;font-size:18px">${esc(L(s.n))}</b><br><span style="color:var(--soft);font-size:15px">${esc(L(s.d))}</span></span></div></div>`).join('');
    let so=`<defs><radialGradient id="sun" cx=".4" cy=".4"><stop offset="0" stop-color="#fff6d8"/><stop offset=".6" stop-color="#ffc46b"/><stop offset="1" stop-color="#ff6f61"/></radialGradient><radialGradient id="sh"><stop offset=".3" stop-color="#ffc46b" stop-opacity=".45"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></radialGradient></defs>`;
    K.skills.forEach((_,i)=>{so+=`<circle cx="260" cy="260" r="${80+i*30}" fill="none" stroke="rgb(var(--r-ice)/.15)" stroke-dasharray="3 6"/>`});
    so+=`<circle cx="260" cy="260" r="80" fill="url(#sh)"/><circle cx="260" cy="260" r="42" fill="url(#sun)"/><text x="260" y="${innerWidth<480?267:265}" text-anchor="middle" font-size="${innerWidth<480?22:14}" font-weight="700" fill="#3a1748">${A.lang==='ar'?'أنا':A.lang==='en'?'Me':'Moi'}</text>`;
    K.skills.forEach((s,i)=>{const r=80+i*30,z=10,a=i*61;so+=`<g class="orb" style="animation-duration:${16+i*7}s;animation-delay:-${i*3}s"><g transform="rotate(${a} 260 260)"><circle cx="${260+r}" cy="260" r="${z}" fill="${s.c}"><title>${esc(L(s.n))}</title></circle><circle cx="${260+r-z*.35}" cy="${260-z*.35}" r="${z*.35}" fill="#fff" opacity=".5"/></g></g>`});
    $('#solar').innerHTML=so}
  const tb=$('#tiltbox');
  tb.addEventListener('pointermove',e=>{if(!motion()||!fine)return;const r=tb.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;$('#solar').style.setProperty('--sx',42+y*30+'deg');$('#solar').style.setProperty('--sz',x*30+'deg')});
  tb.addEventListener('pointerleave',()=>{$('#solar').style.setProperty('--sx','42deg');$('#solar').style.setProperty('--sz','0deg')});
  A.onLang(renderSkills);
}

/* ---------- activité GitHub ---------- */
if($('#line')&&GH){
  const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
  let ghm=null;
  function ghModel(){const days=GH.days.map(([d,c])=>({d:pd(d),c}));const last=days[days.length-1].d,months=[];
    for(let k=11;k>=0;k--){const dt=new Date(last.getFullYear(),last.getMonth()-k,1);months.push({y:dt.getFullYear(),m:dt.getMonth(),v:0})}
    days.forEach(x=>{const mm=months.find(o=>o.y===x.d.getFullYear()&&o.m===x.d.getMonth());if(mm)mm.v+=x.c});
    const total=days.reduce((a,b)=>a+b.c,0),last30=days.slice(-30).reduce((a,b)=>a+b.c,0),active=days.filter(x=>x.c).length,best=days.reduce((a,b)=>b.c>a.c?b:a,days[0]);
    return{days,months,total,last30,active,best}}
  const mName=(o,len='short')=>new Date(o.y,o.m,1).toLocaleDateString(locale(),{month:len});
  const svg=$('#line'),tip=$('#tip');let lineAnim=false;
  function drawLine(anim){if(!ghm)return;const d=ghm.months.map(o=>o.v),W=svg.clientWidth||600,Hh=300,p={l:40,r:16,t:40,b:30};
    const mxv=Math.max(...d,1),step=mxv>60?20:mxv>20?10:5,max=Math.ceil(mxv*1.1/step)*step;
    const bi=d.indexOf(Math.max(...d));
    $('#kpis').innerHTML=`<div><b>${ghm.total}</b>${esc(t('gh.total'))}</div><div><b class="up">${ghm.last30}</b>${esc(t('gh.last'))}</div><div><b>${esc(mName(ghm.months[bi],'long'))}</b>${esc(t('gh.best'))}</div><div><b>${ghm.active}</b>${esc(t('gh.days'))}</div>`;
    const x=i=>p.l+i*(W-p.l-p.r)/11,y=v=>p.t+(Hh-p.t-p.b)*(1-v/max);let s='';
    for(let v=0;v<=max;v+=step)s+=`<line x1="${p.l}" x2="${W-p.r}" y1="${y(v)}" y2="${y(v)}" stroke="rgb(var(--r-ice)/.12)"/><text x="${p.l-8}" y="${y(v)+4}" font-size="14" fill="var(--soft)" text-anchor="end">${v}</text>`;
    const stp=W<480?2:1;ghm.months.forEach((o,i)=>{if((11-i)%stp===0)s+=`<text x="${x(i)}" y="${Hh-8}" font-size="13" fill="var(--soft)" text-anchor="middle">${esc(mName(o))}</text>`});
    const path=d.map((v,i)=>`${i?'L':'M'}${x(i)},${y(v)}`).join('');
    s+=`<defs><linearGradient id="arG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ice)" stop-opacity=".25"/><stop offset="1" stop-color="var(--ice)" stop-opacity="0"/></linearGradient><linearGradient id="lg2" x1="0" x2="1"><stop offset="0" stop-color="var(--ice)"/><stop offset=".7" stop-color="var(--ice)"/><stop offset="1" stop-color="var(--ice)"/></linearGradient></defs>`;
    s+=`<path d="${path}L${x(11)},${y(0)}L${x(0)},${y(0)}Z" fill="url(#arG)"/><path id="lp" d="${path}" fill="none" stroke="url(#lg2)" stroke-width="${W<500?3.5:3}" stroke-linecap="round" stroke-linejoin="round"/>`;
    d.forEach((v,i)=>{const big=i===bi;s+=`<circle cx="${x(i)}" cy="${y(v)}" r="${big?13:7}" fill="${big?'var(--gold)':'var(--ink)'}" opacity=".22"/><circle cx="${x(i)}" cy="${y(v)}" r="${big?6:3.8}" fill="${big?'var(--gold)':'var(--ink)'}"/>`;if(v>0)s+=`<text x="${Math.min(W-p.r-6,x(i))}" y="${y(v)-(big?20:14)}" text-anchor="${i===11?'end':'middle'}" font-size="${big?17:14}" font-weight="700" fill="${big?'var(--gold)':'var(--ink)'}">${v}</text>`});
    s+=`<line id="vl" y1="${p.t}" y2="${Hh-p.b}" stroke="var(--ink)" stroke-dasharray="4 4" opacity="0"/><circle id="dot" r="9" fill="none" stroke="var(--coral)" stroke-width="3" opacity="0"/>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${Hh}`);svg.setAttribute('aria-label',t('gh.title'));svg.innerHTML=s;
    const lp=svg.querySelector('#lp');
    if(anim&&motion()){const Lg=lp.getTotalLength();lp.style.strokeDasharray=Lg;lp.style.strokeDashoffset=Lg;lp.getBoundingClientRect();lp.style.transition='stroke-dashoffset 1.6s ease';lp.style.strokeDashoffset=0}
    svg.onpointermove=e=>{const r=svg.getBoundingClientRect(),i=Math.max(0,Math.min(11,Math.round((e.clientX-r.left-p.l)/((r.width-p.l-p.r)/11))));
      const dot=svg.querySelector('#dot'),vl=svg.querySelector('#vl');dot.setAttribute('cx',x(i));dot.setAttribute('cy',y(d[i]));vl.setAttribute('x1',x(i));vl.setAttribute('x2',x(i));dot.style.opacity=vl.style.opacity=1;
      tip.textContent=`${mName(ghm.months[i],'long')} ${ghm.months[i].y} : ${d[i]} ${t(d[i]>1?'gh.contribN':'gh.contrib1')}`;tip.style.opacity=1;const bx=svg.offsetLeft+x(i);tip.style.left=Math.max(8,Math.min(svg.parentNode.clientWidth-tip.offsetWidth-8,bx-tip.offsetWidth/2))+'px';tip.style.top=(svg.offsetTop+y(d[i])-46)+'px'};
    svg.onpointerleave=()=>{tip.style.opacity=0;svg.querySelector('#dot').style.opacity=svg.querySelector('#vl').style.opacity=0};
    $('#upd').textContent=t('gh.updated')+new Date(GH.updated).toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric'})}
  new ResizeObserver(()=>drawLine(false)).observe(svg);
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();lineAnim=true;drawLine(true)}},{threshold:.4}).observe(svg);
  const fmtDay=d=>d.toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  function drawSpiral(){if(!ghm)return;const sv=$('#spiral'),cx0=300,cy0=300,days=ghm.days,N=days.length,turns=2.4,r0=78,r1=262,pos=k=>{const f=k/N,a=f*turns*2*Math.PI-Math.PI/2,r=r0+(r1-r0)*f;return[cx0+Math.cos(a)*r,cy0+Math.sin(a)*r]};
    let g=`<defs><radialGradient id="spc"><stop offset="0" stop-color="var(--gold)" stop-opacity=".55"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></radialGradient><radialGradient id="sglow"><stop offset="0" stop-color="var(--ink)"/><stop offset=".35" stop-color="var(--gold)"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></radialGradient><radialGradient id="sglow2"><stop offset="0" stop-color="var(--ink)"/><stop offset=".35" stop-color="var(--ice)"/><stop offset="1" stop-color="var(--ice)" stop-opacity="0"/></radialGradient></defs><circle cx="300" cy="300" r="120" fill="url(#spc)"/>`;
    let path='';for(let k=0;k<=N;k+=2){const[x,y]=pos(k);path+=(k?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
    g+=`<path d="${path}" fill="none" stroke="rgb(var(--r-ice)/.18)" stroke-width="10" stroke-linecap="round"/><path d="${path}" fill="none" stroke="rgb(var(--r-ice)/.35)" stroke-width="1.5"/>`;
    days.forEach((o,k)=>{if(o.d.getDate()===1){const[x,y]=pos(k),a=Math.atan2(y-cy0,x-cx0),rr=Math.hypot(x-cx0,y-cy0)+24;g+=`<text x="${cx0+Math.cos(a)*rr}" y="${cy0+Math.sin(a)*rr}" font-size="${innerWidth<480?28:k<N/6?17:21}" font-weight="500" fill="var(--soft)" text-anchor="middle" dominant-baseline="middle">${esc(o.d.toLocaleDateString(locale(),{month:'short'}))}</text>`}});
    const mx=Math.max(...days.map(o=>o.c),1);
    days.forEach((o,k)=>{const[x,y]=pos(k);if(!o.c){g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="var(--ink)" opacity=".35"/>`;return}
      const r=4+Math.sqrt(o.c)*3.2,hot=o.c>=mx*.4;g+=`<g class="st" data-k="${k}" tabindex="0" role="button" aria-label="${esc(fmtDay(o.d))}"><circle cx="${x}" cy="${y}" r="${r*2.6}" fill="url(#${hot?'sglow':'sglow2'})" opacity=".7"/><circle cx="${x}" cy="${y}" r="${r*.55}" fill="var(--ink)"/><path d="M${x-r*1.6},${y}H${x+r*1.6}M${x},${y-r*1.6}V${y+r*1.6}" stroke="var(--ink)" stroke-width="1.2" opacity=".7"/></g>`});
    g+=`<text x="300" y="292" text-anchor="middle" font-family="var(--sys)" font-weight="700" font-size="44" fill="var(--ink)">${ghm.total}</text><text x="300" y="${innerWidth<480?328:322}" text-anchor="middle" font-size="${innerWidth<480?24:16}" fill="var(--soft)">${esc(t('gh.total'))}</text>`;
    sv.innerHTML=g;sv.setAttribute('aria-label',t('spiral.title'));
    $('#spcap').textContent=t('spiral.best',{d:fmtDay(ghm.best.d),n:ghm.best.c})}
  {const sv=$('#spiral');const show=el=>{const o=ghm.days[+el.dataset.k];$('#spcap').textContent=t('spiral.day',{d:fmtDay(o.d),n:o.c,w:t(o.c>1?'gh.contribN':'gh.contrib1')});tone(500+o.c*40,800+o.c*60,.12,.035)};
   sv.addEventListener('click',e=>{const el=e.target.closest('.st');if(el)show(el)});
   sv.addEventListener('pointerover',e=>{const el=e.target.closest('.st');if(el&&e.pointerType==='mouse')show(el)});
   sv.addEventListener('keydown',e=>{const el=e.target.closest('.st');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();show(el)}})}
  const dcols=['var(--k1)','var(--k2)','var(--k3)','var(--k4)','var(--k5)'];
  function drawDonut(){const tm=GH.languages,sum=tm.reduce((a,b)=>a+b[1],0)||1;let a0=-Math.PI/2,dn=`<defs><radialGradient id="dc" cx=".35" cy=".3"><stop offset="0" stop-color="var(--s3)"/><stop offset="1" stop-color="var(--deep)"/></radialGradient></defs><circle cx="180" cy="180" r="100" fill="url(#dc)"/>`;
    tm.forEach(([n,v],i)=>{const a1=a0+v/sum*2*Math.PI,big=a1-a0>Math.PI?1:0,R1=160,R2=112,P=(a,r)=>`${180+r*Math.cos(a)},${180+r*Math.sin(a)}`;
      dn+=`<path d="M${P(a0+.012,R1)} A${R1},${R1} 0 ${big} 1 ${P(a1-.012,R1)} L${P(a1-.012,R2)} A${R2},${R2} 0 ${big} 0 ${P(a0+.012,R2)}Z" fill="${dcols[i%5]}" data-n="${esc(n)}" data-v="${v}"><title>${esc(n)} : ${v}%</title></path>`;a0=a1});
    dn+=`<text id="dt" x="180" y="176" text-anchor="middle" font-family="var(--sys)" font-weight="700" font-size="44" fill="var(--ink)">100%</text><text id="ds" x="180" y="206" text-anchor="middle" font-size="15" fill="var(--soft)">${esc(t('code.center'))}</text>`;
    $('#donut').innerHTML=dn;$('#donut').setAttribute('aria-label',t('code.title'));
    $('#legend').innerHTML=tm.map(([n,v],i)=>`<div><i style="background:${dcols[i%5]}"></i>${esc(n)}<b>${v}%</b></div>`).join('')}
  $('#donut').addEventListener('pointerover',e=>{const p=e.target.closest('path');if(!p)return;$('#dt').textContent=p.dataset.v+'%';$('#ds').textContent=p.dataset.n});
  $('#donut').addEventListener('pointerleave',()=>{$('#dt').textContent='100%';$('#ds').textContent=t('code.center')});
  function renderGH(){ghm=ghModel();if(lineAnim)drawLine(false);drawSpiral();drawDonut();renderStats()}
  fetch('/data/github.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.days)&&j.days.length>30&&j.updated>=GH.updated){GH=j;renderGH()}}).catch(()=>{});
  A.onLang(renderGH);
}

/* ---------- galaxie spirale et trou noir ---------- */
  function sectionCanvas(id,build,draw){const c=$(id),g=c.getContext('2d');let w=0,h=0,on=false;
    const rb=()=>{const d=DPR();w=c.clientWidth;h=c.clientHeight;if(!w||!h)return;c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);build(w,h);if(!motion())draw(g,w,h)};
    new ResizeObserver(rb).observe(c);new IntersectionObserver(es=>{on=es[0].isIntersecting}).observe(c);
    addEventListener('themechange',()=>{if(!motion()&&w&&c.clientWidth)draw(g,w,h)});
    loops.add(()=>{if(on&&w)draw(g,w,h)});statics.add(()=>{if(w&&c.clientWidth)draw(g,w,h)})}
if($('#galaxy')){
  {let P=[],rot=0;const names=['gold','ice','pink','violet'];
   sectionCanvas('#galaxy',(w,h)=>{const R=Math.min(w*.42,h*.62),n=coarse?1300:2600;P=[];
     for(let i=0;i<n;i++){const arm=i%3,r=Math.pow(Math.random(),.7)*R,th=arm*2.094+r/R*5.2+(Math.random()-.5)*(0.9-r/R*.5),core=r<R*.15;P.push({r,th,z:(Math.random()-.5)*R*.08*(1-r/R),c:core?0:1+((i>>2)%3),s:core?1.6:Math.random()*1.4+.5})}},
    (g,w,h)=>{g.clearRect(0,0,w,h);const rtl=root.dir==='rtl',cx0=rtl?w*.28:w*.72,cy0=h*.52,tilt=.42;if(motion())rot+=.0016;
     const cg=g.createRadialGradient(cx0,cy0,0,cx0,cy0,Math.min(w,h)*.22);cg.addColorStop(0,A.c('gold',A.themes.scene.glow));cg.addColorStop(1,A.c('gold',0));g.fillStyle=cg;g.fillRect(0,0,w,h);
     for(let k=0;k<4;k++){g.fillStyle=A.c(names[k]);g.globalAlpha=(k?.7:.9)*(A.themes.scene.starsA||1);for(const p of P){if(p.c!==k)continue;const a=p.th+rot*(1.4-p.r/300);g.fillRect(cx0+Math.cos(a)*p.r,cy0+Math.sin(a)*p.r*tilt+p.z,p.s,p.s)}}g.globalAlpha=1})}
}
if($('#bh')){
  {let D=[],F=[],tt=0;
   sectionCanvas('#bh',()=>{D=[];F=[];const n=coarse?800:1400;for(let i=0;i<n;i++)D.push({a:Math.random()*6.283,r:1.25+Math.pow(Math.random(),1.6)*2.6,s:Math.random()*1.6+.6});for(let i=0;i<120;i++)F.push({a:Math.random()*6.283,r:4+Math.random()*6})},
    (g,w,h)=>{const mv=motion(),HS=A.themes.scene.hole,mix=(u,i)=>Math.round(HS.cold[i]+(HS.hot[i]-HS.cold[i])*u);tt+=.016;g.clearRect(0,0,w,h);
     const narrow=w<760,rtl=root.dir==='rtl',ox=narrow?w*.5:(rtl?w*.76:w*.24),R0=Math.min(w,h)*(narrow?.07:.09),tilt=.26,bb=narrow?0:$('.contact .btns').getBoundingClientRect().bottom-g.canvas.getBoundingClientRect().top,oy=narrow?h*.86:Math.max(h*.6,bb+R0*2.2);   /* sous les boutons, jamais derrière */
     const halo=g.createRadialGradient(ox,oy,R0,ox,oy,R0*6);halo.addColorStop(0,`rgba(${HS.halo},.25)`);halo.addColorStop(1,`rgba(${HS.halo},0)`);g.fillStyle=halo;g.fillRect(0,0,w,h);
     for(const f of F){if(mv){f.r-=.012*(8/f.r);f.a+=.02/f.r*4;if(f.r<1.1){f.r=4+Math.random()*6;f.a=Math.random()*6.283}}const st=Math.max(1,3/f.r);const x=ox+Math.cos(f.a)*f.r*R0,y=oy+Math.sin(f.a)*f.r*R0*.9;g.save();g.translate(x,y);g.rotate(f.a+1.57);g.fillStyle=`rgba(${A.themes.scene.star},${Math.min(1,.2+1/f.r)})`;g.fillRect(-st*1.5,-.6,st*3,1.2);g.restore()}
     const ring=front=>{for(const p of D){if(mv)p.a+=.018/Math.pow(p.r,1.5);const s=Math.sin(p.a);if((s>0)!==front)continue;const x=ox+Math.cos(p.a)*p.r*R0,y=oy+s*p.r*R0*tilt,heat=1-(p.r-1.25)/2.6;g.fillStyle=`rgba(${mix(heat,0)},${mix(heat,1)},${mix(heat,2)},${.35+heat*.6})`;g.fillRect(x,y,p.s,p.s)}};
     ring(false);
     const lens=g.createRadialGradient(ox,oy-R0*.25,R0*.9,ox,oy-R0*.25,R0*1.9);lens.addColorStop(0,`rgba(${HS.lens},0)`);lens.addColorStop(.25,`rgba(${HS.lens},${HS.lensA||.55})`);lens.addColorStop(1,`rgba(${HS.lens},0)`);
     g.fillStyle=lens;g.beginPath();g.ellipse(ox,oy-R0*.25,R0*1.9,R0*1.5,0,Math.PI,0);g.fill();
     g.fillStyle='#000';g.beginPath();g.arc(ox,oy,R0,0,7);g.fill();
     g.strokeStyle=`rgba(${HS.rim},${.75+.2*Math.sin(tt*2)})`;g.lineWidth=2;g.beginPath();g.arc(ox,oy,R0*1.04,0,7);g.stroke();
     ring(true)})}
}

/* ---------- compte à rebours : lancé seulement par un bouton (page Explorer) ---------- */
if($('#launch')){
  const Ln=$('#launch'),n=$('#lnum');let ts=[];
  const end=()=>{ts.forEach(clearTimeout);ts=[];Ln.classList.add('out');setTimeout(()=>{Ln.hidden=true;$('#launchBtn')?.focus({preventScroll:true})},motion()?600:0)};
  $('#skip').addEventListener('click',end);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!Ln.hidden)end()});
  $('#launchBtn').addEventListener('click',()=>{if(!motion()){A.constellation();return}
    Ln.hidden=false;Ln.classList.remove('out');$('#rocket').classList.remove('up');n.classList.remove('go');$('#skip').focus();
    ['3','2','1',null].forEach((v,k)=>ts.push(setTimeout(()=>{n.textContent=v??t('launch.go');n.classList.toggle('go',k===3);if(k===3){$('#rocket').classList.add('up');A.warp(1400)}},k*750)));ts.push(setTimeout(end,3400))});
}

/* ---------- terminal ---------- */
if($('#out')){
  const out=$('#out'),cmd=$('#cmd'),hist=[],win=$('.term,.vr-w'),tw=win.querySelector('.tw');let hi=0,off=false;
  const print=(h,cls)=>{const d=document.createElement('div');if(cls)d.className=cls;d.dir='auto';d.innerHTML=h;out.appendChild(d);tw.scrollTop=tw.scrollHeight};
  const HELP={fr:{whoami:'qui suis-je',apropos:'mon parcours',projets:'mes projets',fiche:'ouvrir une fiche (ex. fiche irrigation)',simulateur:"lancer le simulateur d'arrosage",experiences:'mes stages',competences:'mes domaines techniques',master:'les modules de mon Master',langues:'les langues que je parle',contact:'me joindre',cv:'ouvrir mon CV',langue:'changer de langue (fr, en, ar)',constellation:'mon nom dans les étoiles',ciel:"changer l'ambiance du ciel",hyperespace:'passer à la vitesse lumière',jeu:'lancer le mini-jeu secret',date:'la date et l\'heure',effacer:"vider l'écran",title:'Commandes disponibles :',unknown:'Commande inconnue :',type:'Tapez',sudo:'Permission refusée : seul Seyid a les droits root sur ce site.',welcome:'Bienvenue dans la console de <span class="g">Seyid</span>',cons:'Alignement des étoiles en cours… regardez le ciel.',warp:'Accrochez-vous… saut en cours !',game:'Chargement de la fusée…',sky:'Ciel réglé sur :',opts:'options',open:'Ouverture de la fiche :',notfound:'Projet introuvable. Essayez :',ent:'projet réalisé en stage',lang:'Langue :',},
   en:{whoami:'who am I',apropos:'my background',projets:'my projects',fiche:'open a project sheet (e.g. fiche irrigation)',simulateur:'launch the irrigation simulator',experiences:'my internships',competences:'my technical areas',master:"my Master's modules",langues:'languages I speak',contact:'reach me',cv:'open my CV',langue:'change language (fr, en, ar)',constellation:'my name in the stars',ciel:'change the sky',hyperespace:'go to light speed',jeu:'launch the secret mini-game',date:'date and time',effacer:'clear the screen',title:'Available commands:',unknown:'Unknown command:',type:'Type',sudo:'Permission denied: only Seyid has root on this site.',welcome:'Welcome to the console of <span class="g">Seyid</span>',cons:'Aligning the stars… look at the sky.',warp:'Hold on… jumping!',game:'Loading the rocket…',sky:'Sky set to:',opts:'options',open:'Opening sheet:',notfound:'Project not found. Try:',ent:'internship project',lang:'Language:',},
   ar:{whoami:'من أنا',apropos:'مساري',projets:'مشاريعي',fiche:'فتح بطاقة مشروع (مثال: fiche irrigation)',simulateur:'تشغيل محاكي الري',experiences:'تدريباتي',competences:'مجالاتي التقنية',master:'وحدات الماستر',langues:'اللغات التي أتحدثها',contact:'التواصل معي',cv:'فتح سيرتي الذاتية',langue:'تغيير اللغة (fr, en, ar)',constellation:'اسمي بالنجوم',ciel:'تغيير أجواء السماء',hyperespace:'الانطلاق بسرعة الضوء',jeu:'تشغيل اللعبة السرية',date:'التاريخ والوقت',effacer:'مسح الشاشة',title:'الأوامر المتاحة:',unknown:'أمر غير معروف:',type:'اكتب',sudo:'تم رفض الإذن: وحده سيد يملك صلاحيات الجذر في هذا الموقع.',welcome:'مرحبًا بك في طرفية <span class="g">سيد</span>',cons:'جارٍ ترتيب النجوم… انظر إلى السماء.',warp:'تمسّك… القفزة جارية!',game:'جارٍ تحميل الصاروخ…',sky:'السماء الآن:',opts:'الخيارات',open:'فتح البطاقة:',notfound:'المشروع غير موجود. جرّب:',ent:'مشروع تدريب',lang:'اللغة:',}};
  Object.assign(HELP.fr,{lab:'ouvrir l\'Architecture Lab (microservices)',playground:'ouvrir le Code Playground',voyage:'mon voyage de Nouakchott à Rabat',simulateur:'ouvrir le simulateur IoT du Lab'});
  Object.assign(HELP.en,{lab:'open the Architecture Lab (microservices)',playground:'open the Code Playground',voyage:'my journey from Nouakchott to Rabat',simulateur:'open the IoT simulator in the Lab'});
  Object.assign(HELP.ar,{lab:'فتح مختبر البنيات (الخدمات المصغّرة)',playground:'فتح ساحة الأكواد',voyage:'رحلتي من نواكشوط إلى الرباط',simulateur:'فتح محاكي إنترنت الأشياء في المختبر'});
  const h_=k=>HELP[A.lang][k]??HELP.fr[k];
  const findProj=a=>K.projects.find(p=>a&&(p.id.startsWith(a)||(p.repo&&p.repo.startsWith(a))||L(p.t).toLowerCase().includes(a)));
  const C={
   aide:()=>`<span class="g">${h_('title')}</span>\n`+['whoami','apropos','projets','fiche','explore','simulateur','lab','playground','data','voyage','journal','experiences','competences','master','langues','contact','cv','langue','date','effacer'].map(k=>`  <span class="c">${k.padEnd(14)}</span>${esc(h_(k))}`).join('\n'),
   whoami:()=>`<span class="g">Seyid Ahmedsalem Cheikh</span>\n${esc(t('hero.pitch'))}\n${esc(t('rec.locV'))} · ${esc(t('hero.badge'))}`,
   apropos:()=>K.education.map(x=>`<span class="c">${esc(L(x.when))}</span>  ${esc(L(x.t))}\n  ${esc(L(x.o))}`).join('\n')+`\n${esc(t('rec.expV'))}`,
   projets:()=>K.projects.map(p=>`<span class="c">▸ ${esc(L(p.t))}</span>  <span class="g">[fiche ${p.id}]</span>  ${esc(p.tags.join(', '))}\n  ${p.repo?`<a href="https://github.com/seyidmedsalem/${esc(p.repo)}">github.com/seyidmedsalem/${esc(p.repo)}</a>`:esc(p.priv?t('m.priv2'):p.acad?t('proj.acad'):h_('ent'))}`).join('\n'),
   fiche:a=>{const p=findProj(a);if(!p)return`<span class="r">${h_('notfound')}</span> ${K.projects.map(x=>x.id).join(', ')}`;setTimeout(()=>go('/projets/'+p.slug+'/'),250);return`${h_('open')} <span class="g">${esc(L(p.t))}</span>`},
   simulateur:()=>{setTimeout(()=>go('/laboratoires/architecture/?scn=iot#lab'),250);return h_('simulateur')},
   lab:()=>{setTimeout(()=>go('/laboratoires/architecture/?scn=tournois#lab'),250);return h_('lab')},
   playground:()=>{setTimeout(()=>go('/laboratoires/playground/'),250);return h_('playground')},
   voyage:()=>{setTimeout(()=>$('#voyage').scrollIntoView({behavior:motion()?'smooth':'auto'}),250);return h_('voyage')},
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
  Object.assign(C,{data:()=>{setTimeout(()=>go('/laboratoires/data/'),250);return h_('data')},journal:()=>{setTimeout(()=>go('/journal/'),250);return h_('journal')},
    voyage:()=>{setTimeout(()=>go('/parcours/'),250);return h_('voyage')},explore:()=>{setTimeout(()=>go('/inside/'),250);return h_('explore')}});
  Object.assign(HELP.fr,{data:'ouvrir le Data Lab (machine learning et BI)',journal:'lire mon journal de bord',explore:'entrer dans mes applications, en 3D'});
  Object.assign(HELP.en,{data:'open the Data Lab (machine learning and BI)',journal:'read my logbook',explore:'step inside my applications, in 3D'});
  Object.assign(HELP.ar,{data:'فتح مختبر البيانات (التعلّم الآلي وذكاء الأعمال)',journal:'قراءة دفتر رحلتي',explore:'الدخول إلى تطبيقاتي بالأبعاد الثلاثة'});
  const alias={help:'aide',clear:'effacer',cls:'effacer',projects:'projets',skills:'competences','compétences':'competences',about:'apropos',ls:'aide',open:'fiche',sim:'simulateur',simulator:'simulateur',explorer:'explore',inside:'explore',lang:'langue',language:'langue',experience:'experiences','expériences':'experiences',languages:'langues'};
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
  if(A.page!=='home'){
  /* titre de la fenêtre : nombre réel de colonnes et de lignes, comme sur Mac */
  const dims=()=>{const c=getComputedStyle(tw),m=document.createElement('span');m.textContent='0'.repeat(50);m.style.cssText='position:absolute;visibility:hidden';tw.appendChild(m);const cw=m.offsetWidth/50,lh=parseFloat(c.lineHeight);m.remove();const w=tw.clientWidth-parseFloat(c.paddingLeft)*2,h=tw.clientHeight-parseFloat(c.paddingTop)*2;if(w>0&&h>20&&cw)$('#ttl').textContent=`seyid — -zsh — ${Math.floor(w/cw)}×${Math.floor(h/lh)}`};
  if('ResizeObserver' in window)new ResizeObserver(dims).observe(tw);dims();
  /* boutons de la fenêtre : fermer la session, réduire, agrandir */
  const shut=v=>{off=v;$('#tform').hidden=v;if(v)print(`\n<span class="ll">${esc(t('term.done'))}</span>`)};
  win.querySelector('.bar').addEventListener('click',e=>{const b=e.target.closest('[data-tw]');if(!b)return;e.stopPropagation();const k=b.dataset.tw;
    if(k==='close'){win.classList.remove('min','max');if(off){termWelcome();cmd.focus({preventScroll:true})}else shut(true);return}
    const on=win.classList.toggle(k);win.classList.remove(k==='min'?'max':'min');win.querySelectorAll('[data-tw=min],[data-tw=max]').forEach(x=>x.setAttribute('aria-pressed',x===b&&on))});
  win.addEventListener('click',e=>{if(e.target.closest('a,button'))return;if(off){termWelcome()}win.classList.remove('min');if(!String(getSelection()))cmd.focus({preventScroll:true})});
  $('#chips').innerHTML=['whoami','projets','simulateur','experiences','cv','master','competences','contact','aide'].map(k=>`<button type="button" data-c="${k}">${k}</button>`).join('');
  $('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(b){if(off)termWelcome();win.classList.remove('min');run(b.dataset.c)}});
  }
  /* accueil : verre.js reprend le moteur, ajoute ses commandes et dessine la fenêtre */
  A.term={C,HELP,alias,print,run,hist,out,cmd,tw,caret,set prompt(f){ligne=f},set welcome(f){accueil=f}};let accueil=null;
  function termWelcome(){if(accueil)return accueil();off=false;$('#tform').hidden=false;out.innerHTML='';print(`<span class="ll" dir="ltr">Last login: ${new Date().toString().slice(0,24).replace(/ \d{4} /,' ')} on ttys000</span>`);print(`${h_('welcome')}\n${h_('type')} <span class="c">aide</span>.`);run('whoami')}
  if(A.page!=='home')A.onLang(termWelcome);
}

/* ---------- présentation « 30 secondes » : chargée et lancée au clic seulement ---------- */
{let busy=false;document.addEventListener('click',e=>{const b=e.target.closest('[data-cinema]');if(!b||busy)return;busy=true;b.setAttribute('aria-busy','true');
  A.load('/js/cinema.js').then(()=>window.Cinema.open()).catch(e=>console.error(e)).finally(()=>{busy=false;b.removeAttribute('aria-busy')})})}

/* ---------- visite automatique de l'accueil : lancée depuis Explorer (/?visite=1) ---------- */
if(A.page==='home'&&A.qs.get('visite')==='1'){
  const order=['#top','#projets','#parcours','#skills','#contact'];let idx=0,tm=0,live=true;
  const stopBtn=document.createElement('button');stopBtn.type='button';stopBtn.className='btn';stopBtn.id='presStop';stopBtn.dataset.i18n='hero.presStop';stopBtn.textContent=t('hero.presStop');body.appendChild(stopBtn);
  const stop=()=>{if(!live)return;live=false;clearTimeout(tm);stopBtn.remove();history.replaceState(history.state,'',location.pathname)};
  const next=()=>{if(!live)return;if(idx>=order.length){stop();return}const el=$(order[idx++]);if(!el)return next();
    el.scrollIntoView({behavior:motion()?'smooth':'auto',block:'start'});tm=setTimeout(next,idx===1?3200:4600)};
  stopBtn.addEventListener('click',stop);
  for(const ev of['wheel','touchstart','keydown'])addEventListener(ev,()=>stop(),{passive:true});
  addEventListener('load',()=>setTimeout(next,400));
}
}
