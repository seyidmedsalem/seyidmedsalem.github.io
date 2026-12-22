/* Noyau commun à toutes les pages : préférences, langue, modes, ciel étoilé,
   navigation, réglages, son, mini-jeu et chargement des modules à la demande.
   Les fonctionnalités propres à une page s'enregistrent via APP.onLang / APP.onMode. */
const CORE_SRC=(document.currentScript&&document.currentScript.src)||'';
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const I=window.I18N,K=window.CONTENT,TH=window.THEMES,col=TH.c,body=document.body,root=document.documentElement;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const coarse=matchMedia('(pointer:coarse)').matches,fine=matchMedia('(pointer:fine)').matches;
const PAGE=body.dataset.page||'home';

/* ---------- préférences (localStorage) ---------- */
const QUAL=['eco','standard','high'];
const autoQuality=()=>coarse||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4?'eco':'standard';
let quality=QUAL.includes(store.get('quality'))?store.get('quality'):autoQuality();
const qf=()=>({eco:.5,standard:1,high:1.5}[quality]);
const DPR=()=>Math.min(devicePixelRatio||1,quality==='eco'?1.25:quality==='high'?3:2);

let LANG=root.lang||'fr';
const isRec=()=>body.classList.contains('rec'),isXp=()=>body.classList.contains('xp');
/* le ciel animé n'existe qu'en mode exploration, ou le temps d'un effet demandé (constellation, hyperespace) */
const skyOn=()=>!isRec()&&(isXp()||body.classList.contains('sky-on'));
const tk=k=>isRec()&&((I[LANG]&&I[LANG][k+'.rec'])!=null||I.fr[k+'.rec']!=null)?k+'.rec':k;
/* français : espaces insécables devant : ; ? ! » et après «, pour qu'aucun signe ne se retrouve seul en début de ligne */
const nb=s=>Array.isArray(s)?s.map(nb):LANG==='fr'&&typeof s==='string'?s.replace(/ ([:;?!»])(?=[\s<.,)]|$)/g,'\u00a0$1').replace(/« /g,'«\u00a0'):s;
const t=(k,v)=>{const key=tk(k);let s=(I[LANG]&&I[LANG][key])??I.fr[key]??k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return nb(s)};
const L=o=>o==null?'':typeof o==='string'?o:nb(o[LANG]??o.fr);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locale=()=>LANG==='ar'?'ar-MA':LANG==='en'?'en-GB':'fr-FR';
const motion=()=>!body.classList.contains('calm');
const mailHref=()=>(($('a[data-mail]')||{}).href||'').split('?')[0];
const mailAddr=()=>mailHref().replace(/^mailto:/,'');

/* ---------- boucle d'animation unique (arrêtée si animations réduites ou onglet caché) ---------- */
const loops=new Set(),statics=new Set();let rafOn=false;
let odd=false;   /* téléphone : une image sur deux, pour ménager la batterie */
const tick=()=>{if(!motion()||document.hidden||!skyOn()){rafOn=false;return}if(coarse&&(odd=!odd)){requestAnimationFrame(tick);return}loops.forEach(f=>{try{f()}catch(e){console.error(e)}});requestAnimationFrame(tick)};
const startTicker=()=>{if(!rafOn&&motion()&&!document.hidden&&skyOn()){rafOn=true;requestAnimationFrame(tick)}};
const drawStatics=()=>statics.forEach(f=>{try{f()}catch(e){console.error(e)}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)startTicker()});

/* ---------- ciel étoilé ---------- */
const cv=$('#sky'),cx=cv.getContext('2d');
let W=0,H=0,stars=[],shoot=[],mx=0,my=0,speed=0,target=0,form=0,formT=0,skyMode=0,skyPick=null,cons=[],consStep=8,skyD=1,tS=0;
const nebula=document.createElement('canvas'),curt=document.createElement('canvas');
/* ambiance du ciel : choix enregistré, sinon l'éclipse avec Deep Space et l'espace profond avec les autres thèmes */
{const v=store.get('ciel');if(/^[0-3]$/.test(v))skyPick=+v}
const syncSky=()=>{const m=skyPick??(TH.name==='deep'?2:0);if(m===skyMode)return false;skyMode=m;return true};syncSky();
function size(){if(!skyOn())return;skyD=Math.min(DPR(),2);W=innerWidth;H=innerHeight;cv.width=W*skyD;cv.height=H*skyD;cx.setTransform(skyD,0,0,skyD,0,0);
  stars=Array.from({length:Math.round(W*H/(coarse?4200:2600)*qf())},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()*.9+.1,t:Math.random()*6}));
  nebula.width=W;nebula.height=H;const n=nebula.getContext('2d');
  paintNebula(n);
  if(!motion())skyFrame()}
/* décor fixe du thème : nébuleuses, cratères (Lunar Light), dunes (Mars) */
function paintNebula(n){const S=TH.scene;n.clearRect(0,0,W,H);
  S.neb.forEach(([x,y,r,c,a])=>{const g=n.createRadialGradient(x*W,y*H,0,x*W,y*H,r*Math.max(W,H));g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);n.fillStyle=g;n.fillRect(0,0,W,H)});
  if(S.craters){const m=Math.min(W,H);[[.08,.82,.17],[.93,.3,.13],[.8,.93,.22],[.42,.98,.1],[.03,.2,.07],[.6,.06,.08]].forEach(([x,y,r])=>{const X=x*W,Y=y*H,q=r*m,g=n.createLinearGradient(X-q,Y-q,X+q,Y+q);g.addColorStop(0,'rgba(120,134,164,.11)');g.addColorStop(1,'rgba(255,255,255,.35)');n.fillStyle=g;n.beginPath();n.arc(X,Y,q,0,7);n.fill();n.strokeStyle='rgba(255,255,255,.5)';n.lineWidth=1.5;n.stroke()})}
  if(S.dunes)S.dunes.forEach((c,i)=>{const y=H*(.8+i*.065);n.fillStyle=`rgba(${c},.75)`;n.beginPath();n.moveTo(0,H);for(let x=0;x<=W+12;x+=12)n.lineTo(x,y+Math.sin(x*.0042+i*2.1)*H*.022+Math.sin(x*.011+i*4)*H*.008);n.lineTo(W+12,H);n.fill()})}
let lastW=0;addEventListener('resize',()=>{if(coarse&&Math.abs(innerWidth-lastW)<2&&Math.abs(innerHeight-H)<160)return;lastW=innerWidth;size()});
/* profondeur : les étoiles suivent la souris avec un léger retard (pas le doigt, qui les ferait sauter) */
let mxT=0,myT=0;addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mxT=e.clientX/innerWidth-.5;myT=e.clientY/innerHeight-.5},{passive:true});
const addShoot=(x,y)=>{if(motion())shoot.push({x:x??Math.random()*W,y:y??Math.random()*H*.5,vx:-(6+Math.random()*4),vy:3+Math.random()*2,l:1})};
/* éclipse : elle s'estompe quand un texte posé sur le ciel passe devant son halo, puis revient */
let ecA=1,ecT=1,ecN=0,ecY=-1,ecL=0,ecB=[],ecD=false;
if($('main'))new MutationObserver(()=>{ecD=true}).observe($('main'),{childList:true,subtree:true});
const bareText=()=>{const out=[],w=document.createTreeWalker($('main')||body,NodeFilter.SHOW_TEXT),seen=new Map();let n;
  const bare=e=>{if(!e||e===body)return true;if(seen.has(e))return seen.get(e);const m=getComputedStyle(e).backgroundColor.match(/[\d.]+/g)||[],v=(m.length===3||m.length>3&&+m[3]>.5)?false:bare(e.parentElement);seen.set(e,v);return v};
  while(n=w.nextNode())if(n.textContent.trim()&&!n.parentElement.closest('svg,script,style')&&bare(n.parentElement)){const g=document.createRange();g.selectNodeContents(n);out.push(g)}return out};
const eclipseClear=(ex,ey,R,nw)=>{if(nw-ecN<100||(scrollY===ecY&&nw-ecN<900))return;ecN=nw;ecY=scrollY;if(!ecB.length||nw-ecL>4000||ecD&&nw-ecL>800){ecD=false;ecL=nw;ecB=bareText()}
  ex*=cv.clientWidth/W;ey*=cv.clientHeight/H;
  ecT=ecB.some(g=>{const b=g.getBoundingClientRect();if(!b.width||b.bottom<ey-R||b.top>ey+R||b.right<ex-R||b.left>ex+R)return false;
    return[...g.getClientRects()].some(q=>Math.hypot(Math.max(q.left-ex,0,ex-q.right),Math.max(q.top-ey,0,ey-q.bottom))<R)})?.12:1};
const HT=$('.hero-txt');let skyL=0;
function skyFrame(){if(!skyOn()||!W)return;const nw=performance.now(),k=Math.min(4,Math.max(.2,(nw-skyL)/16.7)),ez=v=>1-Math.pow(1-v,k);skyL=nw;   /* k = temps écoulé, en images à 60/s : même durée sur un appareil lent */
  tS+=.016*k;if(motion()){mx+=(mxT-mx)*ez(.07);my+=(myT-my)*ez(.07)}speed+=(target-speed)*ez(.05);form+=(formT-form)*ez(.06);if(!motion()){speed=target=0;form=formT}
  const SC=TH.scene,pale=TH.name==='lunar';cx.fillStyle=col('bg');cx.fillRect(0,0,W,H);cx.drawImage(nebula,0,0);
  {const de=root,pr=Math.min(1,Math.max(0,scrollY/Math.max(1,de.scrollHeight-H))),st=SC.prog,f=pr*(st.length-1),k=Math.min(st.length-2,Math.floor(f)),u=f-k,c=st[k].map((v,i)=>Math.round(v+(st[k+1][i]-v)*u));
   const tg=cx.createRadialGradient(W*.5,H*1.1,0,W*.5,H*1.1,Math.max(W,H)*1.1);tg.addColorStop(0,`rgba(${c},${SC.progA})`);tg.addColorStop(1,`rgba(${c},0)`);cx.fillStyle=tg;cx.fillRect(0,0,W,H)}
  /* rideaux d'aurore : dessinés en 1/8 de la taille puis agrandis (dégradés flous : même rendu, bien moins de pixels) */
  const cur=skyMode===1?(pale?.45:.36):skyMode===0&&SC.curtain||0;
  if(cur){const q=8,w=Math.ceil(W/q),h=Math.ceil(H/q),len=H*.45/q;if(curt.width!==w||curt.height!==h){curt.width=w;curt.height=h}
    const c=curt.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.globalCompositeOperation='lighter';
    [[.0,'rgba(80,255,170,','rgba(60,140,255,'],[2.1,'rgba(150,255,200,','rgba(200,120,255,'],[4.2,'rgba(60,220,200,','rgba(60,90,255,']].forEach(([k,c1,c2],n)=>{
      const gr=c.createLinearGradient(0,0,0,len);gr.addColorStop(0,c2+'0)');gr.addColorStop(.35,c1+'.2)');gr.addColorStop(.75,c1+'.09)');gr.addColorStop(1,c1+'0)');c.fillStyle=gr;
      for(let i=0;i<w;i++){const x=i*q;c.setTransform(1,0,0,1,i,(H*(.06+n*.06)+Math.sin(x*.0035+tS*.5+k)*70+Math.sin(x*.011+tS*1.3+k)*18)/q);c.fillRect(0,0,1,len)}});
    cx.save();cx.globalCompositeOperation=pale?'multiply':'lighter';cx.globalAlpha=cur;cx.drawImage(curt,0,0,w*q,h*q);cx.restore()}
  if(skyMode===2){const nar=W<861,ex=W*(nar?.86:.8),ey=H*(nar?.6:.2),   /* petit écran : à côté de la planète, pas derrière le texte */
    r=Math.min(W,H)*.07;eclipseClear(ex,ey,r*2.7,motion()?nw:nw+1e3);ecA=motion()?ecA+(ecT-ecA)*ez(.16):ecT;if(!pale){cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(0,0,W,H)}
    cx.save();cx.globalAlpha=ecA;
    const cg=cx.createRadialGradient(ex,ey,r*.9,ex,ey,r*3.2);cg.addColorStop(0,'rgba(255,246,216,.95)');cg.addColorStop(.15,'rgba(255,214,150,.5)');cg.addColorStop(1,'rgba(255,111,97,0)');cx.fillStyle=cg;cx.beginPath();cx.arc(ex,ey,r*3.2,0,7);cx.fill();
    for(let k=0;k<24;k++){const a=k/24*6.283+tS*.05,l=r*(1.6+.6*Math.sin(k*3.1+tS));cx.strokeStyle='rgba(255,240,210,.18)';cx.lineWidth=2;cx.beginPath();cx.moveTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r);cx.lineTo(ex+Math.cos(a)*l,ey+Math.sin(a)*l);cx.stroke()}
    cx.fillStyle='#020306';cx.beginPath();cx.arc(ex,ey,r,0,7);cx.fill();
    const fa=-.8;cx.fillStyle='rgba(255,255,255,.95)';cx.beginPath();cx.arc(ex+Math.cos(fa)*r,ey+Math.sin(fa)*r,3+1.5*Math.sin(tS*3),0,7);cx.fill();cx.restore()}
  const sy=scrollY*.15,hb=form<.01&&HT&&scrollY<H?HT.getBoundingClientRect():null;   /* derrière le texte d'accueil, les étoiles s'effacent */
  for(const s of stars){
    if(speed>.5){const dx=s.x-W/2,dy=s.y-H/2;s.x+=dx*.02*speed*s.z*k;s.y+=dy*.02*speed*s.z*k;if(s.x<0||s.x>W||s.y<0||s.y>H){s.x=W/2+(Math.random()-.5)*60;s.y=H/2+(Math.random()-.5)*60}}
    let px=s.x-mx*40*s.z,py=((s.y-sy*s.z)%H+H)%H-my*40*s.z,a=.4+.6*Math.abs(Math.sin(tS+s.t));
    if(form>.01&&s.tx!=null){px+=(s.tx-px)*form;py+=(s.ty-py)*form;a+=(1-a)*form;s.dx=px;s.dy=py}
    if(hb&&px>hb.left-6&&px<hb.right+6&&py>hb.top-6&&py<hb.bottom+6)a*=.18;
    cx.fillStyle=`rgba(${SC.star},${a*s.z*SC.starA})`;
    if(speed>.5){const dx=px-W/2,dy=py-H/2;cx.strokeStyle=cx.fillStyle;cx.lineWidth=s.z*1.6;cx.beginPath();cx.moveTo(px,py);cx.lineTo(px-dx*.05*speed,py-dy*.05*speed);cx.stroke()}
    else{cx.beginPath();cx.arc(px,py,s.tx!=null&&form>.01?s.z*1.5+form*1.2:s.z*1.5,0,7);cx.fill()}}
  if(form>.5){cx.strokeStyle=col('cyan',(form-.5)*.7);cx.lineWidth=1;cx.beginPath();for(let k=1;k<cons.length;k++){const p=cons[k-1],q=cons[k];if(Math.hypot(p.dx-q.dx,p.dy-q.dy)<consStep*2.2){cx.moveTo(p.dx,p.dy);cx.lineTo(q.dx,q.dy)}}cx.stroke()}
  if(motion()&&Math.random()<(skyMode===3?.18:.005)*k)addShoot();
  shoot=shoot.filter(s=>s.l>0);
  for(const s of shoot){s.x+=s.vx*k;s.y+=s.vy*k;s.l-=.012*k;const g=cx.createLinearGradient(s.x,s.y,s.x-s.vx*14,s.y-s.vy*14);g.addColorStop(0,`rgba(${SC.shoot},${s.l})`);g.addColorStop(1,`rgba(${SC.shoot},0)`);cx.strokeStyle=g;cx.lineWidth=2.5;cx.beginPath();cx.moveTo(s.x,s.y);cx.lineTo(s.x-s.vx*14,s.y-s.vy*14);cx.stroke()}}
loops.add(skyFrame);statics.add(skyFrame);
addEventListener('themechange',()=>{if(syncSky())langCbs.forEach(f=>f.sky&&f());if(skyOn()&&W){paintNebula(nebula.getContext('2d'));if(!motion()||!rafOn)skyFrame()}syncSettings()});
size();
/* effet demandé hors du mode exploration : le ciel s'affiche le temps de l'effet, puis disparaît */
let skyT=0;const borrowSky=ms=>{if(isRec()||isXp())return;body.classList.add('sky-on');if(!W||cv.width<2)size();startTicker();clearTimeout(skyT);if(ms)skyT=setTimeout(()=>body.classList.remove('sky-on'),ms)};
const warp=(d=2200)=>{if(!motion()||isRec())return;borrowSky(d+1600);target=4;dispatchEvent(new Event('hyperespace'));rumble(2);setTimeout(()=>target=0,d)};

/* ---------- constellation du nom ---------- */
function makeCons(txt){const oc=document.createElement('canvas');oc.width=W;oc.height=H;const o=oc.getContext('2d',{willReadFrequently:true});
  let fs=Math.min(W*.24,H*.4,240);o.font=`700 ${fs}px "Space Grotesk",sans-serif`;const tw=o.measureText(txt).width;if(tw>W*.9){fs*=W*.9/tw;o.font=`700 ${fs}px "Space Grotesk",sans-serif`}
  o.fillStyle='#fff';o.textAlign='center';o.textBaseline='middle';o.fillText(txt,W/2,H*.45);
  const img=o.getImageData(0,0,W,H).data;let step=Math.max(5,Math.round(fs/22)),pts=[];
  /* peu d'étoiles sur téléphone : on en ajoute le temps d'écrire le nom, elles s'effacent ensuite */
  for(let n=stars.length;n<360;n++)stars.push({x:Math.random()*W,y:Math.random()*H,z:Math.random()*.6+.4,t:Math.random()*6,tmp:1});
  for(;;){pts=[];for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step)if(img[(y*W+x)*4+3]>128)pts.push([x,y]);if(pts.length<=stars.length*.85)break;step++}
  consStep=step;const pool=stars.slice().sort(()=>Math.random()-.5);stars.forEach(s=>s.tx=null);cons=[];
  pts.forEach(([x,y],k)=>{const s=pool[k];s.tx=x;s.ty=y;s.dx=x;s.dy=y;cons.push(s)})}
let consTimer=0;
function constellation(){if(isRec())return;borrowSky(6200);if(!W)size();makeCons('SEYID');formT=1;body.classList.add('cons');chime();if(!motion())skyFrame();
  clearTimeout(consTimer);consTimer=setTimeout(()=>{formT=0;body.classList.remove('cons');if(!motion()){dropTmp();skyFrame()}else consTimer=setTimeout(dropTmp,2500)},5000)}
const dropTmp=()=>{stars=stars.filter(s=>!s.tmp)};
const setSky=n=>{borrowSky(0);skyPick=skyMode=((n%4)+4)%4;store.set('ciel',String(skyPick));langCbs.forEach(f=>f.sky&&f());if(!motion())skyFrame()};

/* ---------- son (désactivé par défaut, préférence mémorisée) ---------- */
let AC=null,sound=store.get('sound')==='1';
const ensureAC=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(e){}return !!AC};
addEventListener('pointerdown',()=>{if(sound)ensureAC()},{once:true});
const tone=(f1,f2,d,v=.05,type='sine')=>{if(!sound||!AC||isRec())return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f1,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d+.02)};
const rumble=(d=1.6)=>{if(!sound||!AC||isRec())return;const n=AC.currentTime,b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;const src=AC.createBufferSource(),lp=AC.createBiquadFilter(),g=AC.createGain();src.buffer=b;lp.type='lowpass';lp.frequency.setValueAtTime(120,n);lp.frequency.linearRampToValueAtTime(600,n+d*.6);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.35,n+.3);g.gain.exponentialRampToValueAtTime(.0001,n+d);src.connect(lp).connect(g).connect(AC.destination);src.start(n)};
const chime=()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f*1.01,.6,.04,'triangle'),i*120));
const setSound=on=>{sound=on&&ensureAC();store.set('sound',sound?'1':'0');syncSettings();langCbs.forEach(f=>f.snd&&f());if(sound)chime()};
let lastBlip=0,lastEl=null;
document.addEventListener('pointerover',e=>{const el=e.target.closest?.('a,button,.proj');if(!el||el===lastEl)return;lastEl=el;const n=performance.now();if(n-lastBlip<90)return;lastBlip=n;tone(880,1500,.07,.03)});

/* ---------- navigation : menus déroulants, passage automatique au menu hamburger ---------- */
const nav=$('#nav'),burger=$('#burger'),menu=$('#menu');
const setMenu=open=>{if(open&&!nav.classList.contains('collapsed'))return;nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',t(open?'nav.close':'nav.menu'));body.classList.toggle('menu-open',open)};
burger.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(nav.classList.contains('open')){setMenu(false);burger.focus()}});
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target))setMenu(false)});
/* même condition que dans _src/shell.html, qui replie le menu avant le premier affichage (sinon la page est trop large un instant sur téléphone) */
const NARROW=matchMedia('(max-width:860px),(max-height:500px) and (pointer:coarse)');
function fitNav(){const c=NARROW.matches;nav.classList.toggle('collapsed',c);if(!c&&nav.classList.contains('open'))setMenu(false)}
addEventListener('resize',fitNav);addEventListener('pageshow',fitNav);   /* au cas où le navigateur ne signale pas le changement de largeur */
NARROW.addEventListener('change',fitNav);fitNav();
$$('#links a').forEach(a=>{const p=a.getAttribute('href');if(p===location.pathname||(a.dataset.sec&&(body.dataset.sec===a.dataset.sec||(a.dataset.sec==='explorer'&&['labs','more'].includes(body.dataset.sec)))))a.setAttribute('aria-current','page')});
let scrollQ=false;
addEventListener('scroll',()=>{if(scrollQ)return;scrollQ=true;requestAnimationFrame(()=>{scrollQ=false;$('#prog').style.width=(root.scrollTop/Math.max(1,root.scrollHeight-root.clientHeight)*100)+'%';if(!rafOn&&skyOn())skyFrame();scrollCbs.forEach(f=>f())})},{passive:true});

/* ---------- curseur en orbite ---------- */
const cur=$('#cur');let cxp=-100,cyp=-100,ux=-100,uy=-100;
if(fine&&cur){addEventListener('pointermove',e=>{if(!isXp())return;ux=e.clientX;uy=e.clientY;cur.classList.toggle('big',!!e.target.closest?.('a,button,.proj,#pw'))},{passive:true});
  loops.add(()=>{cxp+=(ux-cxp)*.2;cyp+=(uy-cyp)*.2;cur.style.transform=`translate(${cxp}px,${cyp}px)`})}

/* ---------- titres qui se décodent ---------- */
{const glyph='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/*#+=';
 const decode=h=>{const txt=h.textContent;h.dataset.t=txt;if(!motion()||!isXp()||PAGE!=='explorer'||LANG==='ar')return;const t0=performance.now(),dur=800;
   const f=n=>{if(h.dataset.t!==txt)return;const p=Math.min(1,(n-t0)/dur);h.textContent=[...txt].map((ch,i)=>ch===' '||i/txt.length<p?ch:glyph[Math.random()*glyph.length|0]).join('');if(p<1)requestAnimationFrame(f);else h.textContent=txt};requestAnimationFrame(f)};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);decode(e.target)}}),{threshold:.6});
 addEventListener('DOMContentLoaded',()=>$$('main section > .wrap > h2').forEach(h=>io.observe(h)))}

/* ---------- mini-jeu de la fusée (tapez « fusee » sur n'importe quelle page) ---------- */
const G=$('#game'),gc=$('#gc'),gx=gc.getContext('2d');let gw=0,gh=0,ship,rocks,gstars,score,alive,gRaf=0,keys={},best=+store.get('fusee-record')||0,gt=0;
$('#gb').textContent=best;
function gsize(){const d=DPR();gw=gc.clientWidth;gh=gc.clientHeight;gc.width=gw*d;gc.height=gh*d;gx.setTransform(d,0,0,d,0,0)}
function gReset(){ship={x:gw/2,y:gh-70,tx:gw/2};rocks=[];score=0;alive=true;gt=0;gstars=Array.from({length:60},()=>({x:Math.random()*gw,y:Math.random()*gh,v:.5+Math.random()*2}))}
function drawShip(x,y){gx.save();gx.translate(x,y);gx.fillStyle=col('gold',1,gc);gx.beginPath();gx.moveTo(-7,22);gx.quadraticCurveTo(0,36+Math.random()*10,7,22);gx.fill();
  gx.fillStyle='#F8FAFC';gx.beginPath();gx.moveTo(0,-26);gx.bezierCurveTo(14,-12,13,10,9,22);gx.lineTo(-9,22);gx.bezierCurveTo(-13,10,-14,-12,0,-26);gx.fill();
  gx.fillStyle=col('coral',1,gc);gx.beginPath();gx.moveTo(-9,8);gx.lineTo(-18,24);gx.lineTo(-9,22);gx.moveTo(9,8);gx.lineTo(18,24);gx.lineTo(9,22);gx.fill();
  gx.fillStyle='#1e3f7a';gx.beginPath();gx.arc(0,-4,5,0,7);gx.fill();gx.restore()}
function gLoop(){gt++;gx.fillStyle=col('bg',1,gc);gx.fillRect(0,0,gw,gh);
  gx.fillStyle='#eef2ff';gstars.forEach(s=>{s.y+=s.v*(alive?1+score/600:0.3);if(s.y>gh){s.y=0;s.x=Math.random()*gw}gx.globalAlpha=s.v/2.5;gx.fillRect(s.x,s.y,1.6,1.6)});gx.globalAlpha=1;
  if(alive){if(keys.ArrowLeft||keys.a||keys.q)ship.tx-=7;if(keys.ArrowRight||keys.d)ship.tx+=7;ship.tx=Math.max(20,Math.min(gw-20,ship.tx));ship.x+=(ship.tx-ship.x)*.25;
    if(Math.random()<.03+score/9000){const r=12+Math.random()*22;rocks.push({x:Math.random()*gw,y:-r,r,v:2+Math.random()*2+score/350,a:0,va:(Math.random()-.5)*.08,pts:Array.from({length:9},()=>.75+Math.random()*.35)})}
    score++;$('#gs').textContent=Math.floor(score/10)}
  rocks.forEach(o=>{o.y+=o.v;o.a+=o.va;gx.save();gx.translate(o.x,o.y);gx.rotate(o.a);gx.fillStyle='#6b6f8f';gx.beginPath();o.pts.forEach((k,i)=>{const an=i/9*6.283;gx.lineTo(Math.cos(an)*o.r*k,Math.sin(an)*o.r*k)});gx.closePath();gx.fill();gx.fillStyle='#4b4f6b';gx.beginPath();gx.arc(o.r*.25,-o.r*.2,o.r*.22,0,7);gx.arc(-o.r*.3,o.r*.25,o.r*.15,0,7);gx.fill();gx.restore();
    if(alive&&Math.hypot(o.x-ship.x,o.y-ship.y)<o.r*.85+12){alive=false;const sc=Math.floor(score/10);if(sc>best){best=sc;store.set('fusee-record',best);$('#gb').textContent=best}}});
  rocks=rocks.filter(o=>o.y<gh+50);
  if(alive)drawShip(ship.x,ship.y);
  else{gx.fillStyle='rgba(255,111,97,.9)';gx.beginPath();gx.arc(ship.x,ship.y,18+Math.sin(gt*.3)*4,0,7);gx.fill();gx.fillStyle='#eef2ff';gx.textAlign='center';gx.font='700 30px "Space Grotesk","Noto Sans Arabic",sans-serif';gx.fillText(t('game.boom'),gw/2,gh/2-20);gx.font='16px Inter,"Noto Sans Arabic",sans-serif';gx.fillText(t('game.score')+' : '+Math.floor(score/10),gw/2,gh/2+14);gx.fillText(t('game.again'),gw/2,gh/2+38)}
  gRaf=requestAnimationFrame(gLoop)}
let gLast=null;
function openGame(){if(isRec())return;gLast=document.activeElement;G.hidden=false;gsize();gReset();cancelAnimationFrame(gRaf);gLoop();$('#gx').focus()}
function closeGame(){if(G.hidden)return;G.hidden=true;cancelAnimationFrame(gRaf);gLast&&gLast.isConnected&&gLast.focus()}
$('#gx').addEventListener('click',closeGame);
G.addEventListener('click',e=>{if(e.target===G)closeGame()});
gc.addEventListener('pointermove',e=>{if(!ship)return;const r=gc.getBoundingClientRect();ship.tx=e.clientX-r.left});
gc.addEventListener('pointerdown',e=>{if(!alive)gReset();const r=gc.getBoundingClientRect();ship.tx=e.clientX-r.left});
addEventListener('keydown',e=>{if(G.hidden)return;keys[e.key]=true;if(e.key==='Escape')closeGame();if(e.key===' '){e.preventDefault();if(!alive)gReset()}if(e.key.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>keys[e.key]=false);
let typed='';addEventListener('keydown',e=>{if(e.target.closest?.('input,textarea,select,dialog,[contenteditable]'))return;typed=(typed+e.key.toLowerCase()).slice(-6);if(typed.endsWith('fusee')||typed.endsWith('fusée'))openGame()});

/* ---------- langue ---------- */
/* CV : anglais pour les visiteurs en anglais, français pour les autres. La page Documents (#docs) garde les deux. */
const cvUrl=()=>LANG==='en'?'/cv-seyid-cheikh-en.pdf':'/cv-seyid-cheikh.pdf';
const cvLinks=()=>$$('a[href^="/cv-seyid-cheikh"]').forEach(a=>{if(a.closest('#docs'))return;a.setAttribute('href',cvUrl());if(a.getAttribute('download'))a.setAttribute('download',LANG==='en'?'CV-Seyid-Ahmedsalem-Cheikh-EN.pdf':'CV-Seyid-Ahmedsalem-Cheikh.pdf')});
function applyTexts(){
  $$('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);delete el.dataset.t});
  $$('[data-i18n-html]').forEach(el=>el.innerHTML=t(el.dataset.i18nHtml));
  $$('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));
  $$('[data-i18n-ph]').forEach(el=>el.setAttribute('placeholder',t(el.dataset.i18nPh)));
  $$('[data-i18n-title]').forEach(el=>el.setAttribute('title',t(el.dataset.i18nTitle)));
  const tk=body.dataset.title||'',pj=tk.startsWith('proj:')&&(window.CONTENT.projects||[]).find(p=>p.slug===tk.slice(5));
  if(tk!=='raw')document.title=pj?L(pj.t)+' | Seyid Ahmedsalem Cheikh':tk?t(tk)+(PAGE==='home'?'':' | Seyid Ahmedsalem Cheikh'):t('meta.title')}
function applyLang(l,silent){if(!I[l])l='fr';LANG=l;root.lang=l;root.dir=l==='ar'?'rtl':'ltr';if(!silent)store.set('lang',l);
  applyTexts();$$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===l));
  burger.setAttribute('aria-label',t(nav.classList.contains('open')?'nav.close':'nav.menu'));
  langCbs.forEach(f=>{try{f(l)}catch(e){console.error(e)}});cvLinks();if(window.APP)syncAstro();syncSettings();if(!motion())drawStatics();requestAnimationFrame(fitNav)}
$$('[data-lang]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.lang!==LANG)applyLang(b.dataset.lang)}));

/* ---------- mode recruteur, animations réduites, qualité ---------- */
const sysReduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const calmPref=()=>{const v=store.get('calm');return v==='1'||(v===null&&sysReduce)};
function updateMotion(){const calm=calmPref()||isRec(),was=body.classList.contains('calm');body.classList.toggle('calm',calm);
  if(calm){target=speed=0;drawStatics()}else startTicker();if(was!==calm)dispatchEvent(new Event('motionchange'));syncSettings()}
/* trois modes : 'explore' (par défaut), 'pro' (classique), 'rec' (recruteur). boot.js a déjà posé la classe du mode de départ.
   Tout choix du visiteur est enregistré, y compris le mode classique ; il remplace alors le mode venu de l'adresse. */
const mode=()=>isRec()?'rec':isXp()?'explore':'pro';
function setMode(m,silent){const on=m==='rec',xp=m==='explore';body.classList.toggle('rec',on);body.classList.toggle('xp',xp);body.classList.remove('sky-on');
  if(!silent){store.set('mode',m);try{sessionStorage.removeItem('mode')}catch(e){}const u=new URL(location.href);if(u.searchParams.has('mode')){u.searchParams.delete('mode');history.replaceState(history.state,'',u)}}
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));
  if(xp&&!W)size();syncAstro();
  if(on){closeGame();if(sound){sound=false;langCbs.forEach(f=>f.snd&&f())}}
  applyTexts();updateMotion();if(xp){startTicker();if(!motion())skyFrame()}modeCbs.forEach(f=>{try{f(on)}catch(e){console.error(e)}});dispatchEvent(new Event('experiencechange'));requestAnimationFrame(fitNav)}
/* quitter le mode recruteur : retour au choix enregistré, sinon à l'exploration */
const setRec=on=>{const v=store.get('mode');setMode(on?'rec':v==='pro'?'pro':'explore')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;setMenu(false);const m=b.dataset.mode;if(m==='exit')setRec(false);else if(m!==mode())setMode(m)});
const setCalm=on=>{store.set('calm',on?'1':'0');updateMotion()};
const setQuality=q=>{if(!QUAL.includes(q))return;quality=q;store.set('quality',q);size();dispatchEvent(new Event('qualitychange'));syncSettings()};
/* astronaute : masqué par défaut. Il apparaît en exploration (ordinateur et téléphone), ou si le visiteur l'active dans les réglages. */
const astroNow=()=>{const v=store.get('astro');if(isRec())return'hidden';return['left','right','hidden'].includes(v)?v:isXp()?(LANG==='ar'&&matchMedia('(max-width:860px)').matches?'left':'right'):'hidden'};
function syncAstro(){const v=astroNow();body.classList.toggle('astro-off',v==='hidden');body.classList.toggle('astro-left',v==='left');
  if(v!=='hidden'&&window.APP)load('/js/astro.js').catch(()=>{});dispatchEvent(new Event('astrochange'))}
const setAstro=v=>{store.set('astro',v);syncAstro();syncSettings()};

/* ---------- panneau de réglages ---------- */
var SD=$('#settings');
function syncSettings(){if(!SD)return;const set=(n,v)=>{const r=SD.querySelector(`input[name="${n}"][value="${v}"]`);if(r)r.checked=true};
  set('s-lang',LANG);set('s-mode',mode());set('s-anim',calmPref()?'calm':'full');set('s-q',quality);set('s-astro',astroNow());set('s-theme',TH.pref);
  const sn=SD.querySelector('input[name="s-snd"]');if(sn)sn.checked=sound;SD.querySelector('.s-recnote').hidden=!isRec()}
if(SD){SD.addEventListener('change',e=>{const n=e.target.name,v=e.target.value;
    if(n==='s-lang')applyLang(v);else if(n==='s-mode')setMode(v);else if(n==='s-anim')setCalm(v==='calm');else if(n==='s-q')setQuality(v);else if(n==='s-snd')setSound(e.target.checked);else if(n==='s-astro')setAstro(v);else if(n==='s-theme')TH.set(v)});
  document.addEventListener('click',e=>{if(e.target.closest('[data-settings]')){setMenu(false);syncSettings();SD.showModal()}});
  SD.addEventListener('click',e=>{if(e.target===SD||e.target.closest('[data-close]'))SD.close()});
  $('#sReset')?.addEventListener('click',()=>{['theme','lang','mode','calm','quality','sound','astro','profil','ciel'].forEach(k=>store.del(k));try{sessionStorage.removeItem('mode')}catch(e){}location.href=location.pathname})}

/* ---------- copier l'e-mail, imprimer ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy-mail]');if(b){const a=mailAddr(),lab=b.querySelector('span')||b,old=lab.textContent,done=()=>{lab.textContent=t('ctl.copied');setTimeout(()=>lab.textContent=old,1800)};
  (navigator.clipboard?navigator.clipboard.writeText(a):Promise.reject()).then(done).catch(()=>{location.href=mailHref()})}
  if(e.target.closest('[data-print]'))window.print();
  if(e.target.closest('[data-top]')){e.preventDefault();scrollTo({top:0,behavior:motion()?'smooth':'auto'});$('#main').focus({preventScroll:true})}
  if(e.target.closest('[data-game]')){e.preventDefault();openGame()}});

/* ---------- chargement à la demande ---------- */
var langCbs=new Set(),modeCbs=new Set(),scrollCbs=new Set(),loaded={};
/* même suffixe de version que core.js : un module chargé plus tard n'est jamais servi depuis un ancien cache */
const VQ=(CORE_SRC.split('?')[1]||'');
const load=src=>loaded[src]||(loaded[src]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src+(VQ&&src.startsWith('/')?(src.includes('?')?'&':'?')+VQ:'');s.onload=ok;s.onerror=()=>{delete loaded[src];ko(new Error(src))};document.head.appendChild(s)}));
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const qs=new URLSearchParams(location.search);
window.APP={cv:cvUrl,c:TH.c,hex:TH.hex,themes:TH,t,L,esc,$,$$,store,loops,statics,startTicker,drawStatics,motion,isRec,coarse,fine,DPR,locale,tone,chime,rumble,addShoot,warp,constellation,setSky,openGame,closeGame,mailHref,mailAddr,load,page:PAGE,qs,
  get lang(){return LANG},get quality(){return quality},get sound(){return sound},get skyMode(){return skyMode},
  three:()=>window.THREE?Promise.resolve(window.THREE):load(THREE_URL).then(()=>window.THREE),
  onLang:f=>langCbs.add(f),onMode:f=>modeCbs.add(f),onScroll:f=>scrollCbs.add(f),mods:{},
  isXp,mode,setMode,applyLang,setRec,setCalm,setQuality,setSound,setAstro,setMenu,
  /* changement de page avec la transition hyperespace (si les animations sont actives) */
  go(url){if(!motion()||!isXp()){location.href=url;return}const z=$('#zoom');if(z){z.hidden=false;z.classList.remove('go');void z.offsetWidth;z.classList.add('go')}target=2.5;setTimeout(()=>location.href=url,420)}};
addEventListener('pageshow',e=>{if(e.persisted){target=0;const z=$('#zoom');if(z)z.hidden=true}});

/* ---------- démarrage (après les scripts de page, qui s'enregistrent avant) ---------- */
addEventListener('DOMContentLoaded',()=>{
  const ql=qs.get('lang'),okl=['fr','en','ar'].includes(ql);
  setMode(mode(),true);
  applyLang(okl?ql:(store.get('lang')||'fr'),!okl);
  $$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
  /* ancre dans l'URL : on s'y place une fois le contenu rendu */
  if(/^#[\w-]+$/.test(location.hash)){const el=document.getElementById(location.hash.slice(1));if(el){if(el.tagName==='DETAILS')el.open=true;const go=()=>scrollTo({top:el.getBoundingClientRect().top+scrollY-(nav.offsetHeight||64)-8,behavior:'instant'});requestAnimationFrame(go);addEventListener('load',()=>setTimeout(go,60),{once:true})}}
  startTicker();body.classList.add('ready')});
}
