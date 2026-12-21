/* Fonctionnalités de section. Chaque bloc ne s'active que si ses éléments existent sur la page :
   le même fichier sert l'accueil, les projets, le parcours, les compétences, le terminal et le contact. */
{
const A=window.APP,{t,L,esc,$,$$,store,loops,statics,motion,isRec,coarse,fine,DPR,locale,tone,chime}=A;
const K=window.CONTENT,body=document.body,root=document.documentElement;
const go=url=>A.go(url);

/* ---------- accueil : cockpit (hyperespace, constellation, ciel, son) ---------- */
if($('#warp')){
  $('#warp').addEventListener('click',()=>{if(!motion())return;A.warp();$('#warp').textContent=t('hero.warping');setTimeout(()=>$('#warp').textContent=t('hero.warp'),2200)});
  $('#consBtn').addEventListener('click',A.constellation);
  const skyLabel=()=>{$('#skyBtn').textContent=t('hero.sky')+K.skies[A.lang][A.skyMode]};skyLabel.sky=true;A.onLang(skyLabel);
  $('#skyBtn').addEventListener('click',()=>A.setSky(A.skyMode+1));
  const sndLabel=()=>{$('#sndBtn').textContent=t('hero.snd')+t(A.sound?'hero.on':'hero.off');$('#sndBtn').setAttribute('aria-pressed',A.sound)};sndLabel.snd=true;A.onLang(sndLabel);
  $('#sndBtn').addEventListener('click',()=>A.setSound(!A.sound));
  $('.hero').addEventListener('click',e=>{if(!e.target.closest('a,button,#pw,#recap,.holo'))A.addShoot(e.clientX,e.clientY)});
}

/* ---------- texte qui s'écrit ---------- */
if($('#type')){
  let ri=0,ci=0,del=false,typeT=0;const ty=$('#type');
  const typeTick=()=>{clearTimeout(typeT);if(!motion()){ty.textContent=K.roles[A.lang][0];return}const w=K.roles[A.lang][ri%K.roles[A.lang].length];ty.textContent=w.slice(0,ci);
    if(!del&&ci<w.length)ci++;else if(del&&ci>0)ci--;else if(!del){del=true;typeT=setTimeout(typeTick,1400);return}else{del=false;ri++}typeT=setTimeout(typeTick,del?40:85)};
  A.onLang(()=>{ri=0;ci=0;del=false;typeTick()});addEventListener('motionchange',typeTick);
}

/* ---------- objets flottants ---------- */
if($('#floats')){
  const fls=[[8,6,46,['var(--violet)','#3a2470'],.35,30],[22,88,26,['var(--mint)','#1f6b5a'],.6,18],[38,4,18,['var(--gold)','#8a4a1e'],.9,12],[52,92,60,['var(--ice)','#1e3f7a'],.25,40],[68,10,30,['var(--peach)','#7a2a45'],.5,22],[84,85,22,['var(--peach)','#8a5a2a'],.8,14]];
  $('#floats').innerHTML=fls.map(([tp,l,sz,c,sp,d],k)=>`<div class="fl" data-s="${sp}" style="top:${tp}%;left:${Math.min(l,94)}%"><i style="width:${sz}px;height:${sz}px;background:radial-gradient(circle at 32% 30%,${c[0]},${c[1]} 70%,var(--bg));box-shadow:0 0 ${sz/2}px color-mix(in srgb,${c[0]} 20%,transparent);animation-duration:${d}s"></i>${k%2?'':`<svg width="${sz*2.2}" height="${sz*.7}" style="position:absolute;left:${-sz*.6}px;top:${sz*.15}px;transform:rotate(-18deg)"><ellipse cx="${sz*1.1}" cy="${sz*.35}" rx="${sz*1.05}" ry="${sz*.22}" fill="none" stroke="${c[0]}" stroke-opacity=".55" stroke-width="2"/></svg>`}</div>`).join('');
  const flEls=$$('.fl');
  A.onScroll(()=>{if(motion()){const y=scrollY;flEls.forEach(el=>el.style.transform=`translate3d(0,${-y*el.dataset.s}px,0)`)}});
}

/* ---------- titre en relief ---------- */
if($('.hero h1')){
  const h1=$('.hero h1');
  $('.hero').addEventListener('pointermove',e=>{if(!motion()||!fine)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;h1.style.setProperty('--ry',x*16+'deg');h1.style.setProperty('--rx',-y*12+'deg')});
}

/* ---------- compteurs, résumé recruteur, langues ---------- */
let GH=window.GH_DATA;
if($('#stats')&&GH){
  const count=el=>{const n=+el.dataset.n;if(!motion()){el.textContent=n;return}const t0=performance.now();const f=tm=>{const p=Math.min(1,(tm-t0)/1500);el.textContent=Math.round(n*(1-(1-p)**3));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  let statsSeen=false;
  function renderStats(){$('#stats').innerHTML=K.stats.map(s=>{const n=s.n==='gh'?GH.total:s.n==='repos'?GH.publicRepos:s.n;return`<div class="stat glass"><b data-n="${n}">${statsSeen?n:0}</b><span>${esc(L(s))}</span></div>`}).join('')}
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();statsSeen=true;$$('#stats b').forEach(count)}},{threshold:.3}).observe($('#stats'));
  A.onLang(renderStats);
}
if($('#recdl')){
  function renderRecap(){$('#recdl').innerHTML=['avail','edu','exp','stack','langs','loc'].map(k=>`<div><dt>${esc(t('rec.'+k))}</dt><dd>${esc(t('rec.'+k+'V'))}</dd></div>`).join('')}
  A.onLang(renderRecap);
}
if($('#lang')){
  function renderLangs(){$('#lang').innerHTML=K.langs.map(x=>{const C=2*Math.PI*34;return`<div class="glass"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="rgb(var(--r-ice)/.15)" stroke-width="8"/><circle cx="42" cy="42" r="34" fill="none" stroke="${x.c}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C*x.v/100} ${C}" transform="rotate(-90 42 42)"/><circle cx="42" cy="42" r="14" fill="${x.c}" opacity=".9"/><circle cx="37" cy="37" r="4" fill="#fff" opacity=".6"/></svg><div><b>${esc(L(x.n))}</b><span>${esc(L(x.l))}</span></div></div>`}).join('');
    if($("#hobbies"))$("#hobbies").innerHTML=K.hobbies[A.lang].map(h=>`<span>${esc(h)}</span>`).join('')}
  A.onLang(renderLangs);
}

/* ---------- projets (grille, filtres) ---------- */
  const planetArt=(p,i,w=310,h=160,cxp=155,cyp=85,r=48)=>{let st='';for(let k=0;k<18;k++)st+=`<circle cx="${(k*73+(typeof i==='number'?i:7)*31)%w}" cy="${(k*41+(typeof i==='number'?i:7)*17)%h}" r="${k%3?.8:1.4}" fill="var(--ink)" opacity=".7"/>`;
    return`<defs><radialGradient id="pp${i}" cx=".35" cy=".3"><stop offset="0" stop-color="${p.c[0]}"/><stop offset="1" stop-color="${p.c[1]}"/></radialGradient></defs><rect width="${w}" height="${h}" fill="var(--deep)"/>${st}<g class="pl"><circle cx="${cxp}" cy="${cyp}" r="${r}" fill="url(#pp${i})"/>${p.ring?`<ellipse cx="${cxp}" cy="${cyp}" rx="${r*1.7}" ry="${r*.33}" fill="none" stroke="${p.c[0]}" stroke-width="5" opacity=".7" transform="rotate(-14 ${cxp} ${cyp})"/>`:`<circle cx="${cxp+r*1.55}" cy="${cyp-r*.83}" r="${r*.19}" fill="#d8dcf0"/>`}</g>`};
const logo=n=>`<i class="logo" style="--src:url(/assets/icons/${n}.svg)" aria-hidden="true"></i>`;
const caseURL=p=>`/projets/${p.slug}/`;
if($('#projs')){
  const projs=$('#projs'),limit=projs.dataset.limit;
  let pFilter=A.qs.get('filtre')||'all';
  const PF=['all','java','iot','web','micro','desktop','pro'];
  const visibleProjects=()=>limit==='featured'?K.featured.map(id=>K.projects.find(p=>p.id===id)):K.projects.filter(p=>pFilter==='all'||(p.cats||[]).includes(pFilter));
  function renderFilters(){const f=$('#pfilters');if(!f)return;f.innerHTML=PF.map(x=>`<button type="button" class="chip" data-f="${x}" aria-pressed="${x===pFilter}">${esc(t('pf.'+x))} <small>${x==='all'?K.projects.length:K.projects.filter(p=>(p.cats||[]).includes(x)).length}</small></button>`).join('')}
  function renderProjects(){const list=visibleProjects();projs.innerHTML=list.map(p=>{const i=K.projects.indexOf(p);return`<article class="proj" data-slug="${p.slug}" style="--pc:${p.c[0]}">${p.lab||p.pg?`<span class="flag">${esc(t('proj.demoFlag'))}</span>`:p.ent?`<span class="flag ent">${esc(t('proj.ent'))}</span>`:''}<svg class="art" viewBox="0 0 310 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${planetArt(p,i)}</svg>
  <div class="in"><${A.page==='projects'?'h2':'h3'} class="ptitle">${esc(L(p.t))}</${A.page==='projects'?'h2':'h3'}><p>${esc(L(p.d))}</p><div class="tags">${p.tags.map(x=>`<span>${esc(x)}</span>`).join('')}</div>
  <div class="acts"><a class="btn" href="${caseURL(p)}">${esc(t('proj.open'))}</a>${p.repo?`<a class="btn alt" href="https://github.com/seyidmedsalem/${p.repo}">${esc(t('proj.gh'))}</a>`:''}</div></div></article>`}).join('');
    $$('#pfilters .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===pFilter));const c=$('#pcount');if(c)c.textContent=t('pf.count',{n:list.length})}
  $('#pfilters')?.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;pFilter=b.dataset.f;const u=new URL(location.href);pFilter==='all'?u.searchParams.delete('filtre'):u.searchParams.set('filtre',pFilter);history.replaceState(null,'',u);renderProjects()});
  projs.addEventListener('click',e=>{const c=e.target.closest('.proj');if(!c)return;const a=e.target.closest('a');if(a&&!a.href.includes('/projets/'))return;if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();go(caseURL(K.projects.find(p=>p.slug===c.dataset.slug)))});
  projs.addEventListener('pointermove',e=>{const el=e.target.closest('.proj');if(!el||!motion()||e.pointerType!=='mouse'||isRec())return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.transform=`perspective(800px) rotateY(${(x-.5)*10}deg) rotateX(${-(y-.5)*10}deg) translateY(-6px)`;el.style.setProperty('--gx',x*100+'%');el.style.setProperty('--gy',y*100+'%')});
  projs.addEventListener('pointerout',e=>{const el=e.target.closest('.proj');if(el&&!el.contains(e.relatedTarget))el.style.transform=''});
  A.onLang(()=>{renderFilters();renderProjects()});A.onMode(renderProjects);
}

/* ---------- fiche projet (page /projets/<slug>/) ---------- */
  const codeBox=(code)=>`<div class="codebox"><pre class="code">${esc(code)}</pre><button type="button" data-copy>${esc(t('m.code'))}</button></div>`;
  function box(x,y,w,h,title,sub,col){return`<g><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="14" fill="rgb(var(--r-panel2)/.95)" stroke="${col}" stroke-width="2"/><text x="${x}" y="${sub?y-3:y+5}" text-anchor="middle" font-family="Space Grotesk,Inter,sans-serif" font-weight="700" font-size="16" fill="var(--ink)">${esc(title)}</text>${sub?`<text x="${x}" y="${y+16}" text-anchor="middle" font-size="12.5" fill="var(--soft)">${esc(sub)}</text>`:''}</g>`}
  let arrN=0;
  function arrow(d,col='var(--ice)',dash='',label='',lx=0,ly=0,anim=true){const id='ar'+(arrN++);
    return`<path id="${id}" d="${d}" fill="none" stroke="${col}" stroke-width="2" ${dash?`stroke-dasharray="${dash}"`:''} marker-end="url(#ah)" opacity=".85"/>${anim&&motion()?`<circle r="4" fill="var(--gold)"><animateMotion dur="${(2+(arrN%3)*.6).toFixed(1)}s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>`:''}${label?`<text x="${lx}" y="${ly}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--gold)">${esc(label)}</text>`:''}`}
  function archSVG(p){const A=p.arch,narrow=innerWidth<640,n=A.nodes.map(([a,b])=>[a,L(b)]);
    const defs=`<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ice)"/></marker></defs>`;
    const cols=['var(--mint)','var(--violet)','var(--ice)','var(--gold)','var(--pink)','var(--coral)'];let s='',vb;
    if(A.links==='chain'){if(narrow){vb='0 0 340 '+(n.length*100);n.forEach(([a,b],i)=>{s+=box(170,50+i*100,260,62,a,b,cols[i]);if(i)s+=arrow(`M170 ${50+(i-1)*100+31}V${50+i*100-33}`)})}
      else{vb='0 0 900 150';n.forEach(([a,b],i)=>{const x=115+i*223;s+=box(x,75,190,70,a,b,cols[i]);if(i)s+=arrow(`M${x-223+95} 75H${x-97}`)})}}
    else if(A.links==='gateway'){const cl=t('arch.client'),[g,s1,s2,s3,eu,cf]=n;
      if(narrow){vb='0 0 340 560';s+=box(170,34,150,48,cl,'',cols[5])+arrow('M170 58V84')+box(170,116,240,60,g[0],g[1],cols[3]);
        [s1,s2,s3].forEach((x,i)=>{const y=214+i*82;s+=box(150,y,220,58,x[0],x[1],cols[i]);s+=arrow(`M60 146 V${y} H38`,'var(--ice)','','',0,0,false)});
        s+=arrow('M262 378 C320 378 320 214 262 214','var(--gold)','6 5','Feign',318,300)+arrow('M262 378 C300 378 300 296 262 296','var(--gold)','6 5');
        s+=box(90,500,150,58,eu[0],eu[1]||t('arch.discovery'),'var(--pink)')+box(250,500,150,58,cf[0],cf[1]||t('arch.config'),'var(--violet)');
        s+=arrow('M150 408V470','var(--soft)','3 5','',0,0,false)}
      else{vb='0 0 900 430';s+=box(450,40,170,50,cl,'',cols[5])+arrow('M450 65V96')+box(450,130,240,64,g[0],g[1],cols[3]);
        const xs=[180,450,720];[s1,s2,s3].forEach((x,i)=>{s+=box(xs[i],250,220,64,x[0],x[1],cols[i]);s+=arrow(`M450 162 L${xs[i]} 217`)});
        s+=arrow('M610 250H562','var(--gold)','6 5','OpenFeign',586,236)+arrow('M720 282 C720 330 180 330 180 284','var(--gold)','6 5','OpenFeign',450,320);
        s+=box(330,384,200,58,eu[0],eu[1]||t('arch.discovery'),'var(--pink)')+box(570,384,200,58,cf[0],cf[1]||t('arch.config'),'var(--violet)');
        s+=`<path d="M70 350 H830" stroke="var(--soft)" stroke-dasharray="3 6" opacity=".5"/>`}}
    else{const [mn,as,pa,im,gu]=n;
      if(narrow){vb='0 0 360 430';s+=box(180,36,180,52,mn[0],mn[1],cols[5]);const xs=[62,180,298];[[pa,cols[0]],[as,cols[3]],[gu,cols[1]]].forEach(([x,c],i)=>{s+=box(xs[i],170,112,70,x[0],x[1],c);s+=arrow(`M180 62 L${xs[i]} 133`)});
        s+=box(180,330,300,80,im[0],im[1],cols[2]);xs.forEach((x,i)=>s+=arrow(`M${x} 206 L${180+(x-180)*.6} 288`,i===2?'var(--violet)':'var(--ice)',i===2?'5 4':''));
        s+=`<text x="180" y="410" text-anchor="middle" font-size="12" fill="var(--gold)">synchronized · notifyAll() · Semaphore(4)</text>`}
      else{vb='0 0 900 380';s+=box(450,40,200,56,mn[0],mn[1],cols[5]);const xs=[170,450,730];[[pa,cols[0]],[as,cols[3]],[gu,cols[1]]].forEach(([x,c],i)=>{s+=box(xs[i],170,230,66,x[0],x[1],c);s+=arrow(`M450 68 L${xs[i]} 135`)});
        s+=box(450,305,420,76,im[0],im[1],cols[2]);xs.forEach((x,i)=>s+=arrow(`M${x} 204 L${450+(x-450)*.45} 266`,i===2?'var(--violet)':'var(--ice)',i===2?'5 4':''));
        s+=`<text x="450" y="370" text-anchor="middle" font-size="13" fill="var(--gold)">synchronized · notifyAll() · Semaphore(4) · SwingUtilities.invokeLater</text>`}}
    return`<svg class="arch" viewBox="${vb}" role="img" aria-label="${esc(t('m.arch'))}" style="direction:ltr">${defs}${s}</svg>`}
  const LIST=(k,arr)=>arr&&L(arr).length?`<h3>${esc(t(k))}</h3><ul class="feat">${L(arr).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  const PARA=(k,o)=>o?`<h3>${esc(t(k))}</h3><p class="lead" style="margin:0">${esc(L(o))}</p>`:'';
if($('#case')){
  const box_=$('#case'),slug=box_.dataset.slug,i=K.projects.findIndex(p=>p.slug===slug),p=K.projects[i];
  const n=K.projects.length,prev=K.projects[(i-1+n)%n],next=K.projects[(i+1)%n];
  const media=((window.MEDIA||{})[slug]||[]);
  const labURL=(scn,run)=>`/laboratoires/architecture/?scn=${scn}${run?'&run=1':''}#lab`;
  function renderCase(){if(!p)return;arrN=0;const cn=$("[data-proj-name]");if(cn)cn.textContent=L(p.t);
    let h=`<header class="case-hero" style="--pc:${p.c[0]}"><svg class="mini" viewBox="0 0 120 120" aria-hidden="true">${planetArt(p,'m'+i,120,120,60,62,30).replace('<rect width="120" height="120" fill="var(--deep)"/>','')}</svg><div>
      <p class="kicker"><a href="/projets/">${esc(t('nav.projects'))}</a> / ${p.ent?esc(t('proj.ent')):esc(t('proj.perso'))}</p><h1>${esc(L(p.t))}</h1><p class="lead">${esc(L(p.d))}</p>
      ${p.stack?`<ul class="stack">${p.stack.map(x=>`<li>${K.logo[x]?logo(K.logo[x]):''}${esc(x)}</li>`).join('')}</ul>`:''}
      <div class="pm-acts">${p.repo?`<a class="btn" href="https://github.com/seyidmedsalem/${p.repo}">${esc(t('m.codeBtn'))}</a>`:''}${p.lab?`<a class="btn alt" href="${labURL(p.lab,p.lab!=='iot')}">${esc(t('m.try'))}</a><a class="btn alt" href="${labURL(p.lab)}">${esc(t('m.explore'))}</a>`:''}${p.pg?`<a class="btn alt" href="/laboratoires/playground/?demo=${p.pg}">${esc(t('m.try'))}</a>`:''}${(K.stories||[]).some(s=>s.proj===p.id)?`<a class="btn alt" href="/etudes-techniques/#${(K.stories.find(s=>s.proj===p.id)).id}">${esc(t('m.stories'))}</a>`:''}</div></div></header>`;
    if(p.ent)h+=`<p class="note-ent">${esc(t('m.private'))}</p>`;
    h+=`<div class="brief">${[['m.problem',p.prob||p.ctx],['m.mine',p.mine],['m.results',p.res&&L(p.res)[0]]].filter(x=>x[1]).map(([k,v])=>`<div class="glass"><b>${esc(t(k))}</b><p>${esc(typeof v==='string'?v:L(v))}</p></div>`).join('')}</div>`;
    if(media.length)h+=`<section class="case-sec"><h2>${esc(t('m.shots'))}</h2><div class="gal-box" data-gal hidden></div></section>`;
    if(p.arch)h+=`<section class="case-sec"><h2>${esc(t('m.arch'))}</h2>${archSVG(p)}</section>`;
    const acc=(k,inner,open)=>inner?`<details class="acc"${open?' open':''}><summary>${esc(t(k))}</summary><div>${inner}</div></details>`:'';
    const ul=arr=>arr&&L(arr).length?`<ul class="feat">${L(arr).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
    const para=o=>o?`<p>${esc(L(o))}</p>`:'';
    h+=`<section class="case-sec"><h2>${esc(t('m.details'))}</h2>`;
    h+=acc('m.context',para(p.ctx),true)+acc('m.goals',ul(p.goals))+acc('m.sol',para(p.sol))+acc('m.features',ul(p.feats));
    if(p.ch)h+=acc('m.challenges',`<div class="ch">${p.ch.map(c=>{const [q,a]=L(c);return`<div class="glass"><b class="q">${esc(t('m.challenge'))}</b><p>${esc(q)}</p><b class="a">${esc(t('m.solution'))}</b><p>${esc(a)}</p></div>`}).join('')}</div>`);
    if(p.res)h+=acc('m.results',`${ul(p.res)}${p.repo?`<p class="verify">${esc(t('m.verify'))} : <a href="https://github.com/seyidmedsalem/${p.repo}">github.com/seyidmedsalem/${p.repo}</a></p>`:''}`);
    h+=acc('m.learn',ul(p.learn))+acc('m.next',ul(p.next));
    if(p.demo)h+=acc('m.demo',codeBox(p.demo));
    if(p.run)h+=acc('m.run',codeBox(p.run));
    h+=`</section><nav class="pm-foot" aria-label="${esc(t('nav.projects'))}"><a class="btn alt" href="${caseURL(prev)}" rel="prev">← ${esc(L(prev.t))}</a><a class="btn" href="/projets/">${esc(t('m.back'))}</a><a class="btn alt" href="${caseURL(next)}" rel="next">${esc(L(next.t))} →</a></nav>`;
    box_.innerHTML=h;
    if(media.length&&window.Gallery)Gallery.mount(box_.querySelector('[data-gal]'),media.map(m=>({...m,alt:L(m.alt)})))}
  box_.addEventListener('click',e=>{const cp=e.target.closest('[data-copy]');if(cp){const code=cp.previousElementSibling.textContent;(navigator.clipboard?navigator.clipboard.writeText(code):Promise.reject()).then(()=>{cp.textContent=t('m.copied');setTimeout(()=>cp.textContent=t('m.code'),1500)}).catch(()=>{const r=document.createRange();r.selectNodeContents(cp.previousElementSibling);const s=getSelection();s.removeAllRanges();s.addRange(r)})}});
  A.onLang(renderCase);addEventListener('motionchange',renderCase);
}

/* ---------- expériences, formation, Master, aperçu technique, compétences ---------- */
if($('#exps')){
  function renderExps(){$('#exps').innerHTML=K.experiences.map(x=>`<article class="exp glass" style="--c:${x.c}"><header><h3>${esc(x.org)}</h3><time>${esc(L(x.when))}</time></header><p class="role">${esc(L(x.role))}</p>${x.sub?`<span class="org">${esc(L(x.sub))}</span>`:''}<ul>${L(x.pts).map(p=>`<li>${esc(p)}</li>`).join('')}</ul></article>`).join('')}
  A.onLang(renderExps);
}
if($('#edus')){
  function renderEdu(){$('#edus').innerHTML=K.education.map(x=>`<article class="edu glass"><span class="ico" style="color:${x.c};background:radial-gradient(circle at 32% 30%,#fff 0,${x.c} 30%,var(--s2) 100%)"></span><div><time>${esc(L(x.when))}</time><h3>${esc(L(x.t))}</h3><p>${esc(L(x.o))}</p></div></article>`).join('')}
  A.onLang(renderEdu);
}
if($('#sems')){
  let mFilter='';
  function renderMaster(){const D=K.doms;
    $('#sems').innerHTML=K.sems.map(s=>`<div class="sem glass"><header><b>${s.n}</b><span class="${s.st}">${esc(L(s.lab))}</span></header><ul>${s.mods.map(([c,d,tt])=>`<li data-d="${d}" class="${mFilter&&mFilter!==d?'dim':''}"><i style="background:${D[d].c};box-shadow:0 0 8px ${D[d].c}"></i><span><b style="color:var(--soft);font-weight:500">${c}</b> · ${esc(L(tt))}</span></li>`).join('')}</ul></div>`).join('');
    const all=K.sems.flatMap(s=>s.mods);
    $('#mfilters').innerHTML=`<button type="button" class="${mFilter?'':'on'}" data-d="">${esc(t('master.all'))} (${all.length})</button>`+Object.entries(D).map(([k,v])=>`<button type="button" data-d="${k}" class="${mFilter===k?'on':''}"><i style="background:${v.c}"></i>${esc(v[A.lang])} (${all.filter(m=>m[1]===k).length})</button>`).join('')}
  $('#mfilters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mFilter=b.dataset.d;$$('#mfilters button').forEach(x=>x.classList.toggle('on',x===b));$$('#sems li').forEach(li=>li.classList.toggle('dim',!!mFilter&&li.dataset.d!==mFilter));tone(700,1100,.08,.03)});
  A.onLang(renderMaster);
}
if($('#techov')){
  function renderTechov(){$('#techov').innerHTML=`<h2>${esc(t('techov.title'))}</h2><div class="tov">${K.techov.map(([g,items])=>`<div><b>${esc(t('techov.'+g))}</b><ul>${items.map(([n,ic])=>`<li>${logo(ic)}${esc(n)}</li>`).join('')}</ul></div>`).join('')}</div>`}
  A.onLang(renderTechov);
}
if($('#solar')){
  function renderSkills(){$('#bars').innerHTML=K.skills.map(s=>`<div class="legend"><div><i style="background:${s.c}"></i><span><b style="margin:0;font-size:18px">${esc(L(s.n))}</b><br><span style="color:var(--soft);font-size:15px">${esc(L(s.d))}</span></span></div></div>`).join('');
    let so=`<defs><radialGradient id="sun" cx=".4" cy=".4"><stop offset="0" stop-color="#fff6d8"/><stop offset=".6" stop-color="#ffc46b"/><stop offset="1" stop-color="#ff6f61"/></radialGradient><radialGradient id="sh"><stop offset=".3" stop-color="#ffc46b" stop-opacity=".45"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></radialGradient></defs>`;
    K.skills.forEach((_,i)=>{so+=`<circle cx="260" cy="260" r="${80+i*30}" fill="none" stroke="rgb(var(--r-ice)/.15)" stroke-dasharray="3 6"/>`});
    so+=`<circle cx="260" cy="260" r="80" fill="url(#sh)"/><circle cx="260" cy="260" r="42" fill="url(#sun)"/><text x="260" y="265" text-anchor="middle" font-size="14" font-weight="700" fill="#3a1748">${A.lang==='ar'?'أنا':A.lang==='en'?'Me':'Moi'}</text>`;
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
    s+=`<defs><linearGradient id="arG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ice)" stop-opacity=".25"/><stop offset="1" stop-color="var(--ice)" stop-opacity="0"/></linearGradient><linearGradient id="lg2" x1="0" x2="1"><stop offset="0" stop-color="var(--ice)"/><stop offset=".7" stop-color="var(--violet)"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs>`;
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
    g+=`<path d="${path}" fill="none" stroke="rgb(var(--r-ice)/.18)" stroke-width="10" stroke-linecap="round"/><path d="${path}" fill="none" stroke="rgb(var(--r-violet)/.35)" stroke-width="1.5"/>`;
    days.forEach((o,k)=>{if(o.d.getDate()===1){const[x,y]=pos(k),a=Math.atan2(y-cy0,x-cx0),rr=Math.hypot(x-cx0,y-cy0)+24;g+=`<text x="${cx0+Math.cos(a)*rr}" y="${cy0+Math.sin(a)*rr}" font-size="${k<N/6?17:21}" font-weight="500" fill="var(--soft)" text-anchor="middle" dominant-baseline="middle">${esc(o.d.toLocaleDateString(locale(),{month:'short'}))}</text>`}});
    const mx=Math.max(...days.map(o=>o.c),1);
    days.forEach((o,k)=>{const[x,y]=pos(k);if(!o.c){g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="var(--ink)" opacity=".35"/>`;return}
      const r=4+Math.sqrt(o.c)*3.2,hot=o.c>=mx*.4;g+=`<g class="st" data-k="${k}" tabindex="0" role="button" aria-label="${esc(fmtDay(o.d))}"><circle cx="${x}" cy="${y}" r="${r*2.6}" fill="url(#${hot?'sglow':'sglow2'})" opacity=".7"/><circle cx="${x}" cy="${y}" r="${r*.55}" fill="var(--ink)"/><path d="M${x-r*1.6},${y}H${x+r*1.6}M${x},${y-r*1.6}V${y+r*1.6}" stroke="var(--ink)" stroke-width="1.2" opacity=".7"/></g>`});
    g+=`<text x="300" y="292" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="44" fill="var(--ink)">${ghm.total}</text><text x="300" y="322" text-anchor="middle" font-size="16" fill="var(--soft)">${esc(t('gh.total'))}</text>`;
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
    dn+=`<text id="dt" x="180" y="176" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="44" fill="var(--ink)">100%</text><text id="ds" x="180" y="206" text-anchor="middle" font-size="15" fill="var(--soft)">${esc(t('code.center'))}</text>`;
    $('#donut').innerHTML=dn;$('#donut').setAttribute('aria-label',t('code.title'));
    $('#legend').innerHTML=tm.map(([n,v],i)=>`<div><i style="background:${dcols[i%5]}"></i>${esc(n)}<b>${v}%</b></div>`).join('')}
  $('#donut').addEventListener('pointerover',e=>{const p=e.target.closest('path');if(!p)return;$('#dt').textContent=p.dataset.v+'%';$('#ds').textContent=p.dataset.n});
  $('#donut').addEventListener('pointerleave',()=>{$('#dt').textContent='100%';$('#ds').textContent=t('code.center')});
  function renderGH(){ghm=ghModel();if(lineAnim)drawLine(false);drawSpiral();drawDonut();renderStats()}
  fetch('/data/github.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.days)&&j.days.length>30&&j.updated>=GH.updated){GH=j;renderGH()}}).catch(()=>{});
  A.onLang(renderGH);
}

/* ---------- planète 3D de l'accueil (Three.js chargé seulement ici, après le premier affichage) ---------- */
if($('#pw')){
  let planetOn=false;
  function initPlanet(){if(planetOn||!window.THREE||isRec())return;planetOn=true;try{
    const T=THREE,wrap=$('#pw'),gl=$('#gl'),R=new T.WebGLRenderer({canvas:gl,alpha:true,antialias:true});
    R.setPixelRatio(DPR());
    const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,100);cam.position.set(0,0,14);
    const TX=A.quality==='high'?4096:2048,tc=document.createElement('canvas');tc.width=TX;tc.height=TX/2;const g=tc.getContext('2d');g.scale(TX/1024,TX/1024);
    /* texture, anneau et lumières suivent le thème (js/themes.js, SCENES) */
    const paintTex=S=>{
    const gr=g.createLinearGradient(0,0,0,512);
    [0,.14,.28,.4,.5,.6,.72,.86,1].forEach((o,i)=>gr.addColorStop(o,S.stops[i]));
    g.fillStyle=gr;g.fillRect(0,0,1024,512);
    for(let k=0;k<90;k++){g.fillStyle=Math.random()<.5?`rgba(${S.light},${Math.random()*.18})`:`rgba(${S.dark},${Math.random()*.2})`;const y=Math.random()*512,h=2+Math.random()*16;g.beginPath();g.moveTo(0,y);for(let x=0;x<=1024;x+=64)g.lineTo(x,y+Math.sin(x/90+k)*4);g.lineTo(1024,y+h);g.lineTo(0,y+h);g.fill()}
    g.fillStyle=`rgba(${S.spot},.45)`;g.beginPath();g.ellipse(640,300,70,24,0,0,7);g.fill();g.fillStyle=`rgba(${S.spot2},.6)`;g.beginPath();g.ellipse(640,300,40,12,0,0,7);g.fill();
    if(S.craters)for(let k=0;k<70;k++){const x=Math.random()*1024,y=70+Math.random()*372,r=3+Math.pow(Math.random(),3)*30,sx=r/Math.max(.35,Math.sin(y/512*Math.PI));g.fillStyle=`rgba(${S.dark},.22)`;g.beginPath();g.ellipse(x,y,sx,r,0,0,7);g.fill();g.strokeStyle=`rgba(${S.light},.4)`;g.lineWidth=Math.max(1,r*.12);g.beginPath();g.ellipse(x+r*.08,y+r*.08,sx,r,0,-.4,2.4);g.stroke()}
    };paintTex(A.themes.scene.planet);
    const seg=A.quality==='eco'?72:A.quality==='high'?192:128;
    const planet=new T.Mesh(new T.SphereGeometry(1.6,seg,seg),new T.MeshStandardMaterial({map:(()=>{const tx=new T.CanvasTexture(tc);tx.anisotropy=R.capabilities.getMaxAnisotropy();return tx})(),roughness:.85,metalness:0}));
    const atm=new T.Mesh(new T.SphereGeometry(1.78,64,64),new T.MeshBasicMaterial({color:A.themes.scene.planet.atm,transparent:true,opacity:.14,side:T.BackSide}));
    const atm2=new T.Mesh(new T.SphereGeometry(2.05,64,64),new T.MeshBasicMaterial({color:A.themes.scene.planet.atm2,transparent:true,opacity:.05,side:T.BackSide}));
    const rc=document.createElement('canvas');rc.width=2048;rc.height=4;const rg=rc.getContext('2d');
    const paintRing=S=>{const lg=rg.createLinearGradient(0,0,2048,0);[[0,'B',0],[.12,'A',.75],[.3,'A',.35],[.38,'B',.1],[.5,'A',.85],[.75,'B',.45],[1,'B',0]].forEach(([o,k,a])=>lg.addColorStop(o,`rgba(${S['ring'+k]},${a})`));rg.clearRect(0,0,2048,4);rg.fillStyle=lg;rg.fillRect(0,0,2048,4)};paintRing(A.themes.scene.planet);
    const r0=2.15,r1=3.5,rgeo=new T.RingGeometry(r0,r1,160),pos=rgeo.attributes.position,uv=rgeo.attributes.uv,v=new T.Vector3();
    for(let k=0;k<pos.count;k++){v.fromBufferAttribute(pos,k);uv.setXY(k,(v.length()-r0)/(r1-r0),.5)}
    const ring=new T.Mesh(rgeo,new T.MeshBasicMaterial({map:new T.CanvasTexture(rc),transparent:true,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2.3;
    const N=Math.round(1400*({eco:.5,standard:1,high:1.4}[A.quality])),ap=new Float32Array(N*3);for(let k=0;k<N;k++){const a=Math.random()*6.283,r=3.8+Math.random()*.7;ap[k*3]=Math.cos(a)*r;ap[k*3+1]=(Math.random()-.5)*.18;ap[k*3+2]=Math.sin(a)*r}
    const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(ap,3));
    const belt=new T.Points(bg,new T.PointsMaterial({color:A.themes.scene.planet.belt,size:.035,transparent:true,opacity:.85}));belt.rotation.x=Math.PI/2-Math.PI/2.3;
    const sys=new T.Group();sys.add(atm2,atm,planet,ring,belt);sys.rotation.z=.32;sc.add(sys);
    const moon=new T.Mesh(new T.SphereGeometry(.26,48,48),new T.MeshStandardMaterial({color:A.themes.scene.planet.moon,roughness:1}));sc.add(moon);
    const sun=new T.DirectionalLight(A.themes.scene.planet.sun,A.themes.scene.planet.sunI||1.9);sun.position.set(-5,3,5);sc.add(sun);
    const rim=new T.DirectionalLight(A.themes.scene.planet.rim,.9);rim.position.set(4,-1,-5);sc.add(rim);
    const amb=new T.AmbientLight(A.themes.scene.planet.amb,.55);sc.add(amb);
    const render=()=>R.render(sc,cam);
    addEventListener('themechange',()=>{const S=A.themes.scene.planet;paintTex(S);paintRing(S);planet.material.map.needsUpdate=ring.material.map.needsUpdate=true;
      atm.material.color.set(S.atm);atm2.material.color.set(S.atm2);belt.material.color.set(S.belt);moon.material.color.set(S.moon);sun.color.set(S.sun);sun.intensity=S.sunI||1.9;rim.color.set(S.rim);amb.color.set(S.amb);render()});
    const fit=()=>{const w=wrap.clientWidth,h=wrap.clientHeight;if(!w)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!motion())render()};
    new ResizeObserver(fit).observe(wrap);fit();
    gl.style.display='block';$('#planet').style.display='none';
    let tx=0,ty=0,drag=null,spin=0,vis=true,a=0;
    wrap.addEventListener('pointermove',e=>{const r=wrap.getBoundingClientRect();if(e.pointerType==='mouse'){tx=((e.clientY-r.top)/r.height-.5)*.6;ty=((e.clientX-r.left)/r.width-.5)*.9}if(drag!==null){spin+=(e.clientX-drag)*.01;drag=e.clientX;if(!motion()){planet.rotation.y+=spin*.05;spin=0;render()}}});
    wrap.addEventListener('pointerdown',e=>{drag=e.clientX;gl.style.cursor='grabbing'});
    addEventListener('pointerup',()=>{drag=null;gl.style.cursor='grab'});
    wrap.addEventListener('pointerleave',()=>{tx=ty=0});
    new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(wrap);
    loops.add(()=>{if(!vis||isRec())return;
      planet.rotation.y+=.0035+spin*.05;spin*=.95;belt.rotation.y+=.0012;atm.rotation.y=planet.rotation.y;
      sys.rotation.x+=(tx-sys.rotation.x)*.05;sys.rotation.y+=(ty-sys.rotation.y)*.05;
      const sy=Math.min(scrollY,800);sys.position.y=sy*.0025;cam.position.z=14+sy*.004;
      a+=.008;moon.position.set(Math.cos(a)*4.6,Math.sin(a)*1.3+sys.position.y,Math.sin(a)*4.6);render()});
    statics.add(()=>{if(isRec())return;moon.position.set(4.6,0,0);render()});
    if(!motion()){moon.position.set(4.6,0,0);render()}
  }catch(err){console.error(err);$('#gl').style.display='none';$('#planet').style.display=''}}
  /* qualité « Économique » (défaut sur mobile) : on garde la planète SVG, sans charger Three.js */
  const start=()=>{if(isRec()||!motion()||A.quality==='eco')return;A.three().then(initPlanet).catch(()=>{})};
  addEventListener('load',()=>('requestIdleCallback' in window?requestIdleCallback(start,{timeout:2500}):setTimeout(start,800)));
  addEventListener('motionchange',start);addEventListener('qualitychange',start);A.onMode(on=>{if(!on)start()});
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
     const narrow=w<760,rtl=root.dir==='rtl',ox=narrow?w*.5:(rtl?w*.76:w*.24),oy=narrow?h*.86:h*.6,R0=Math.min(w,h)*(narrow?.07:.09),tilt=.26;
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

/* ---------- écran de décollage (première visite de l'accueil) ---------- */
if($('#launch')){
  {const Ln=$('#launch');let seen=false;try{seen=sessionStorage.getItem('decollage')==='1';sessionStorage.setItem('decollage','1')}catch(e){}
   const end=()=>{if(!Ln.isConnected)return;Ln.classList.add('out');setTimeout(()=>Ln.remove(),700)};
   $('#skip').addEventListener('click',end);
   if(seen||!motion()||isRec()||location.hash.length>1)Ln.remove();else{const n=$('#lnum'),seq=['3','2','1',null];seq.forEach((v,k)=>setTimeout(()=>{if(!Ln.isConnected)return;n.textContent=v??t('launch.go');n.classList.toggle('go',k===3);if(k===3){$('#rocket').classList.add('up');A.warp(1400)}},k*750));setTimeout(end,3400)}}
}

/* ---------- terminal ---------- */
if($('#out')){
  const out=$('#out'),cmd=$('#cmd'),hist=[];let hi=0;
  const print=(h,cls)=>{const d=document.createElement('div');if(cls)d.className=cls;d.dir='auto';d.innerHTML=h;out.appendChild(d);out.scrollTop=out.scrollHeight};
  const HELP={fr:{whoami:'qui suis-je',apropos:'mon parcours',projets:'mes projets',fiche:'ouvrir une fiche (ex. fiche irrigation)',simulateur:"lancer le simulateur d'arrosage",experiences:'mes stages',competences:'mes domaines techniques',master:'les modules de mon Master',langues:'les langues que je parle',contact:'me joindre',cv:'ouvrir mon CV',recruteur:'basculer en mode recruteur',langue:'changer de langue (fr, en, ar)',constellation:'mon nom dans les étoiles',ciel:"changer l'ambiance du ciel",hyperespace:'passer à la vitesse lumière',jeu:'lancer le mini-jeu secret',date:'la date sur Terre',effacer:"vider l'écran",title:'Commandes disponibles :',unknown:'Commande inconnue :',type:'Tapez',sudo:'Permission refusée : seul Seyid a les droits root sur cette galaxie.',welcome:'Bienvenue dans la console de <span class="g">Seyid</span>, pilote de cette galaxie.',cons:'Alignement des étoiles en cours… regardez le ciel.',warp:'Accrochez-vous… saut en cours !',game:'Chargement de la fusée…',sky:'Ciel réglé sur :',opts:'options',open:'Ouverture de la fiche :',notfound:'Projet introuvable. Essayez :',ent:'projet réalisé en stage',lang:'Langue :',rec:'Mode recruteur :',on:'activé',off:'désactivé'},
   en:{whoami:'who am I',apropos:'my background',projets:'my projects',fiche:'open a project sheet (e.g. fiche irrigation)',simulateur:'launch the irrigation simulator',experiences:'my internships',competences:'my technical areas',master:"my Master's modules",langues:'languages I speak',contact:'reach me',cv:'open my CV',recruteur:'toggle recruiter mode',langue:'change language (fr, en, ar)',constellation:'my name in the stars',ciel:'change the sky',hyperespace:'go to light speed',jeu:'launch the secret mini-game',date:'the date on Earth',effacer:'clear the screen',title:'Available commands:',unknown:'Unknown command:',type:'Type',sudo:'Permission denied: only Seyid has root on this galaxy.',welcome:'Welcome to the console of <span class="g">Seyid</span>, pilot of this galaxy.',cons:'Aligning the stars… look at the sky.',warp:'Hold on… jumping!',game:'Loading the rocket…',sky:'Sky set to:',opts:'options',open:'Opening sheet:',notfound:'Project not found. Try:',ent:'internship project',lang:'Language:',rec:'Recruiter mode:',on:'on',off:'off'},
   ar:{whoami:'من أنا',apropos:'مساري',projets:'مشاريعي',fiche:'فتح بطاقة مشروع (مثال: fiche irrigation)',simulateur:'تشغيل محاكي الري',experiences:'تدريباتي',competences:'مجالاتي التقنية',master:'وحدات الماستر',langues:'اللغات التي أتحدثها',contact:'التواصل معي',cv:'فتح سيرتي الذاتية',recruteur:'تبديل وضع المُوظِّف',langue:'تغيير اللغة (fr, en, ar)',constellation:'اسمي بالنجوم',ciel:'تغيير أجواء السماء',hyperespace:'الانطلاق بسرعة الضوء',jeu:'تشغيل اللعبة السرية',date:'التاريخ على الأرض',effacer:'مسح الشاشة',title:'الأوامر المتاحة:',unknown:'أمر غير معروف:',type:'اكتب',sudo:'تم رفض الإذن: وحده سيد يملك صلاحيات الجذر في هذه المجرّة.',welcome:'مرحبًا بك في طرفية <span class="g">سيد</span>، قائد هذه المجرّة.',cons:'جارٍ ترتيب النجوم… انظر إلى السماء.',warp:'تمسّك… القفزة جارية!',game:'جارٍ تحميل الصاروخ…',sky:'السماء الآن:',opts:'الخيارات',open:'فتح البطاقة:',notfound:'المشروع غير موجود. جرّب:',ent:'مشروع تدريب',lang:'اللغة:',rec:'وضع المُوظِّف:',on:'مُفعّل',off:'مُطفأ'}};
  Object.assign(HELP.fr,{lab:'ouvrir l\'Architecture Lab (microservices)',playground:'ouvrir le Code Playground',voyage:'mon voyage de Nouakchott à Rabat',simulateur:'ouvrir le simulateur IoT du Lab'});
  Object.assign(HELP.en,{lab:'open the Architecture Lab (microservices)',playground:'open the Code Playground',voyage:'my journey from Nouakchott to Rabat',simulateur:'open the IoT simulator in the Lab'});
  Object.assign(HELP.ar,{lab:'فتح مختبر البنيات (الخدمات المصغّرة)',playground:'فتح ساحة الأكواد',voyage:'رحلتي من نواكشوط إلى الرباط',simulateur:'فتح محاكي إنترنت الأشياء في المختبر'});
  const h_=k=>HELP[A.lang][k]??HELP.fr[k];
  const findProj=a=>K.projects.find(p=>a&&(p.id.startsWith(a)||(p.repo&&p.repo.startsWith(a))||L(p.t).toLowerCase().includes(a)));
  const C={
   aide:()=>`<span class="g">${h_('title')}</span>\n`+['whoami','apropos','projets','fiche','simulateur','lab','playground','data','voyage','univers','journal','experiences','competences','master','langues','contact','cv','recruteur','langue','constellation','ciel','hyperespace','jeu','date','effacer'].map(k=>`  <span class="c">${k.padEnd(14)}</span>${esc(h_(k))}`).join('\n'),
   whoami:()=>`<span class="g">Seyid Ahmedsalem Cheikh</span>\n${esc(t('hero.pitch'))}\n${esc(t('rec.locV'))} · ${esc(t('hero.badge'))}`,
   apropos:()=>K.education.map(x=>`<span class="c">${esc(L(x.when))}</span>  ${esc(L(x.t))}\n  ${esc(L(x.o))}`).join('\n')+`\n${esc(t('rec.expV'))}`,
   projets:()=>K.projects.map(p=>`<span class="c">▸ ${esc(L(p.t))}</span>  <span class="g">[fiche ${p.id}]</span>  ${esc(p.tags.join(', '))}\n  ${p.repo?`<a href="https://github.com/seyidmedsalem/${esc(p.repo)}">github.com/seyidmedsalem/${esc(p.repo)}</a>`:esc(h_('ent'))}`).join('\n'),
   fiche:a=>{const p=findProj(a);if(!p)return`<span class="r">${h_('notfound')}</span> ${K.projects.map(x=>x.id).join(', ')}`;setTimeout(()=>go('/projets/'+p.slug+'/'),250);return`${h_('open')} <span class="g">${esc(L(p.t))}</span>`},
   simulateur:()=>{setTimeout(()=>go('/laboratoires/architecture/?scn=iot#lab'),250);return h_('simulateur')},
   lab:()=>{setTimeout(()=>go('/laboratoires/architecture/?scn=tournois#lab'),250);return h_('lab')},
   playground:()=>{setTimeout(()=>go('/laboratoires/playground/'),250);return h_('playground')},
   voyage:()=>{setTimeout(()=>$('#voyage').scrollIntoView({behavior:motion()?'smooth':'auto'}),250);return h_('voyage')},
   experiences:()=>K.experiences.map(x=>`<span class="c">${esc(x.org)}</span>  ${esc(L(x.when))} · ${esc(L(x.role))}\n`+L(x.pts).map(p=>`  - ${esc(p)}`).join('\n')).join('\n'),
   cv:()=>`CV : <a href="/cv-seyid-cheikh.pdf" target="_blank" rel="noopener">cv-seyid-cheikh.pdf</a>`,
   master:()=>K.sems.map(s=>`<span class="g">${s.n}</span> · ${esc(L(s.lab))}\n`+s.mods.map(([c,,tt])=>`  <span class="c">${c.padEnd(4)}</span> ${esc(L(tt))}`).join('\n')).join('\n'),
   langues:()=>K.langs.map(x=>`${esc(L(x.n)).padEnd(10)} ${esc(L(x.l))}`).join('\n'),
   competences:()=>K.skills.map(s=>`<span class="c">${esc(L(s.n)).padEnd(16)}</span>${esc(L(s.d))}`).join('\n'),
   contact:()=>`E-mail    <a href="${esc(A.mailHref())}">${esc(A.mailAddr())}</a>\nGitHub    <a href="https://github.com/seyidmedsalem">github.com/seyidmedsalem</a>\nLinkedIn  <a href="https://www.linkedin.com/in/seyid-cheikh/">linkedin.com/in/seyid-cheikh</a>`,
   recruteur:()=>{A.setRec(!isRec());return`${h_('rec')} ${h_(isRec()?'on':'off')}`},
   langue:a=>{const l=['fr','en','ar'].includes(a)?a:{fr:'en',en:'ar',ar:'fr'}[A.lang];setTimeout(()=>A.applyLang(l),0);return`${h_('lang')} <span class="g">${l}</span>`},
   constellation:()=>{A.constellation();return h_('cons')},
   ciel:a=>{const S=K.skies[A.lang],k=S.findIndex(x=>a&&x.startsWith(a));A.setSky(k>=0?k:A.skyMode+1);return`${h_('sky')} <span class="g">${esc(S[A.skyMode])}</span>   (${h_('opts')} : ${esc(S.join(', '))})`},
   hyperespace:()=>{A.warp();return h_('warp')},
   jeu:()=>{setTimeout(A.openGame,300);return h_('game')},
   date:()=>new Date().toLocaleString(locale(),{dateStyle:'full',timeStyle:'short'}),
   sudo:()=>`<span class="r">${esc(h_('sudo'))}</span>`,
   effacer:()=>{out.innerHTML='';return null}};
  Object.assign(C,{data:()=>{setTimeout(()=>go('/laboratoires/data/'),250);return h_('data')},univers:()=>{setTimeout(()=>go('/univers/'),250);return h_('univers')},journal:()=>{setTimeout(()=>go('/journal/'),250);return h_('journal')},
    voyage:()=>{setTimeout(()=>go('/parcours/'),250);return h_('voyage')}});
  Object.assign(HELP.fr,{data:'ouvrir le Data Lab (machine learning et BI)',univers:'piloter le vaisseau dans mon univers 3D',journal:'lire mon journal de bord'});
  Object.assign(HELP.en,{data:'open the Data Lab (machine learning and BI)',univers:'fly the ship through my 3D universe',journal:'read my logbook'});
  Object.assign(HELP.ar,{data:'فتح مختبر البيانات (التعلّم الآلي وذكاء الأعمال)',univers:'قيادة المركبة في كوني ثلاثي الأبعاد',journal:'قراءة دفتر رحلتي'});
  const alias={help:'aide',clear:'effacer',cls:'effacer',projects:'projets',skills:'competences','compétences':'competences',about:'apropos',game:'jeu',sky:'ciel',ls:'aide',open:'fiche',sim:'simulateur',simulator:'simulateur',lang:'langue',language:'langue',recruiter:'recruteur',experience:'experiences','expériences':'experiences',languages:'langues',warp:'hyperespace'};
  function run(line){const raw=line.trim();if(!raw)return;print(`<span style="color:var(--mint)">seyid@galaxie:~$</span> ${esc(raw)}`);hist.push(raw);hi=hist.length;
    let [c,...a]=raw.toLowerCase().split(/\s+/);c=alias[c]||c;const f=C[c];
    if(!f){print(`<span class="r">${h_('unknown')}</span> ${esc(c)}. ${h_('type')} <span class="c">aide</span>.`);return}
    const r=f(a.join(' '));if(r!=null)print(r)}
  $('#tform').addEventListener('submit',e=>{e.preventDefault();run(cmd.value);cmd.value=''});
  cmd.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'&&hi>0){e.preventDefault();cmd.value=hist[--hi]}
    else if(e.key==='ArrowDown'){e.preventDefault();hi=Math.min(hist.length,hi+1);cmd.value=hist[hi]||''}
    else if(e.key==='Tab'){const m=Object.keys(C).filter(k=>k.startsWith(cmd.value.toLowerCase()));if(m.length===1&&cmd.value){e.preventDefault();cmd.value=m[0]}}});
  $('.term').addEventListener('click',e=>{if(!e.target.closest('a'))cmd.focus({preventScroll:true})});
  $('#chips').innerHTML=['whoami','projets','simulateur','experiences','cv','master','competences','contact','constellation','jeu','aide'].map(k=>`<button type="button" data-c="${k}">${k}</button>`).join('');
  $('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(b)run(b.dataset.c)});
  const termWelcome=()=>{out.innerHTML='';print(`${h_('welcome')}\n${h_('type')} <span class="c">aide</span>.`);run('whoami')};
  A.onLang(termWelcome);
}

/* ---------- présentation « 30 secondes » : chargée et lancée au clic seulement ---------- */
{let busy=false;document.addEventListener('click',e=>{const b=e.target.closest('[data-cinema]');if(!b||busy)return;busy=true;b.setAttribute('aria-busy','true');
  A.load('/js/cinema.js').then(()=>window.Cinema.open()).catch(e=>console.error(e)).finally(()=>{busy=false;b.removeAttribute('aria-busy')})})}

/* ---------- mode présentation (accueil) ---------- */
if($('#presBtn')){
  {const order=['#top','#apropos','#projets','#labos','#parcours','#methode','#contact'];let idx=0,tm=0,live=false;
   const stopBtn=$('#presStop'),startBtn=$('#presBtn');
   const stop=()=>{if(!live)return;live=false;clearTimeout(tm);stopBtn.hidden=true;startBtn.textContent=t('hero.pres')};
   const next=()=>{if(!live)return;if(idx>=order.length){A.constellation();stop();return}const id=order[idx++],el=$(id);
     if(!el||el.offsetParent===null)return next();
     el.scrollIntoView({behavior:motion()?'smooth':'auto',block:'start'});
     if(id==='#top')setTimeout(()=>A.warp(),600);
          tm=setTimeout(next,id==='#top'?3200:4600)};
   startBtn.addEventListener('click',e=>{e.stopPropagation();if(live)return stop();live=true;idx=0;stopBtn.hidden=false;startBtn.textContent=t('hero.presOn');next()});
   stopBtn.addEventListener('click',stop);
   for(const ev of['wheel','touchstart','keydown'])addEventListener(ev,()=>stop(),{passive:true})}
}
}
