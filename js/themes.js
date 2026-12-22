/* Thèmes visuels : choix, préférence système, et couleurs des scènes dessinées (ciel, planètes, trou noir).
   Les couleurs d'interface sont dans css/themes.css. js/boot.js pose le thème avant le premier affichage. */
window.THEMES=(()=>{
const root=document.documentElement,LIST=['deep','lunar','aurora','mars'],KEY='theme';
const light=matchMedia('(prefers-color-scheme: light)');
const read=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
const auto=()=>light.matches?'lunar':'deep';
const SCENES={
  deep:{neb:[[.15,.25,.5,'255,111,97',.13],[.85,.15,.45,'79,140,255',.16],[.7,.8,.6,'167,139,250',.15],[.25,.85,.4,'255,210,125',.07]],prog:[[30,50,140],[120,60,170],[170,110,60],[20,110,140]],progA:.28,star:'238,242,255',starA:1,shoot:'255,255,255',
    planet:{stops:['#2a1240','#7a2a55','#e2556a','#ffb08a','#ff7f6a','#ffd9b0','#e2556a','#7a2a55','#2a1240'],light:'255,240,220',dark:'50,18,70',spot:'255,240,225',spot2:'226,85,106',atm:'#ff6f61',atm2:'#ff9e8a',ringA:'255,226,184',ringB:'159,220,255',belt:'#9fdcff',moon:'#c8cfee',sun:'#fff1dc',rim:'#9fdcff',amb:'#3a4280'},
    hole:{halo:'255,140,80',cold:[255,150,80],hot:[255,250,230],lens:'255,210,150',rim:'255,236,200'},glow:.5},
  lunar:{neb:[[.15,.2,.5,'255,255,255',.9],[.85,.15,.5,'126,160,226',.2],[.7,.85,.6,'160,174,205',.26],[.2,.9,.4,'255,255,255',.7]],prog:[[150,176,226],[170,180,205],[186,192,206],[140,172,214]],progA:.24,star:'70,92,146',starA:.5,shoot:'34,80,200',craters:true,
    planet:{stops:['#8d97aa','#a9b2c2','#c3cad6','#d9dee7','#eceff4','#d3d9e3','#bcc4d1','#a2abbc','#8a94a8'],light:'255,255,255',dark:'96,108,134',spot:'240,243,248',spot2:'150,160,182',atm:'#5b8def',atm2:'#9db9f5',ringA:'120,136,168',ringB:'34,80,200',belt:'#4a68b4',moon:'#8fa3cc',sun:'#ffffff',sunI:.95,rim:'#7ea0e2',amb:'#8b96b4',craters:true},
    hole:{halo:'91,141,239',cold:[96,116,160],hot:[34,80,200],lens:'70,104,190',lensA:.2,rim:'34,80,200'},glow:.05,starsA:.4},
  aurora:{neb:[[.15,.2,.5,'34,197,150',.15],[.85,.15,.5,'139,92,246',.2],[.65,.85,.6,'20,160,180',.14],[.2,.9,.4,'190,90,220',.09]],prog:[[20,120,110],[90,60,170],[20,130,150],[30,140,90]],progA:.26,star:'226,255,246',starA:1,shoot:'200,255,236',curtain:.26,
    planet:{stops:['#1a0f45','#3b2a8c','#1f8f8a','#5fe3b4','#2bb39a','#a8ffd8','#6d58d6','#2c1c70','#150c38'],light:'214,255,238',dark:'24,12,66',spot:'226,255,244',spot2:'139,92,246',atm:'#3fe0b0',atm2:'#a98bff',ringA:'199,166,255',ringB:'94,234,212',belt:'#86efc5',moon:'#c9d8ee',sun:'#eafff6',rim:'#c7a6ff',amb:'#24506a'},
    hole:{halo:'94,234,212',cold:[139,92,246],hot:[190,255,228],lens:'150,240,210',rim:'214,255,240'},glow:.35},
  mars:{neb:[[.15,.2,.5,'214,92,44',.17],[.85,.15,.45,'120,176,214',.09],[.7,.8,.6,'190,70,36',.18],[.25,.9,.4,'255,176,110',.09]],prog:[[130,52,26],[160,74,34],[120,48,40],[84,92,116]],progA:.26,star:'255,238,224',starA:.9,shoot:'255,226,200',dunes:['88,34,20','66,25,15','44,17,11'],
    planet:{stops:['#f4e4d8','#a5492a','#c96a3a','#e08a50','#b34e28','#d97a44','#a03f20','#7a2c17','#ecd6c8'],light:'255,214,176',dark:'84,26,12',spot:'122,44,22',spot2:'92,32,18',atm:'#ff8a4c',atm2:'#ffb884',ringA:'255,200,158',ringB:'214,122,72',belt:'#e0a077',moon:'#a88f84',sun:'#fff0e0',sunI:1.45,rim:'#96c8e8',amb:'#5a3428',craters:true},
    hole:{halo:'240,110,60',cold:[214,70,34],hot:[255,226,180],lens:'255,190,130',rim:'255,226,196'},glow:.4}};

/* couleurs résolues pour canvas et WebGL (var() n'y est pas compris) */
let cache=new Map();
const styleOf=el=>{el=el||root;let c=cache.get(el);if(!c){c={s:getComputedStyle(el),v:{}};cache.set(el,c)}return c};
const raw=(n,el)=>{const c=styleOf(el);return c.v[n]??=(()=>{const t=c.s.getPropertyValue('--r-'+n).trim();if(t)return t.split(/\s+/).map(Number);
  const h=c.s.getPropertyValue('--'+n).trim(),m=h.match(/^#(..)(..)(..)$/);return m?m.slice(1).map(x=>parseInt(x,16)):[128,128,128]})()};
const name=x=>{const m=String(x).match(/^var\(--([\w-]+)\)$/);return m?m[1]:null};
const c=(n,a,el)=>`rgba(${raw(n,el)},${a??1})`;
const hex=(x,el)=>{if(/^#/.test(x))return x;return'#'+raw(name(x)||x,el).map(v=>v.toString(16).padStart(2,'0')).join('')};
const series=()=>[1,2,3,4,5,6,7,8].map(i=>hex('k'+i));

const cur=()=>LIST.includes(root.dataset.theme)?root.dataset.theme:'deep';
/* sans choix enregistré : Deep Space ; « auto » n'est suivi que si le visiteur l'a choisi */
const norm=v=>LIST.includes(v)||v==='auto'?v:'deep';
let pref=norm(read());
if(root.dataset.themeUrl)pref=root.dataset.themeUrl;
function apply(){const v=pref==='auto'?auto():pref;cache=new Map();
  if(cur()!==v||!root.dataset.theme)root.dataset.theme=v;
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=hex('bg');
  dispatchEvent(new Event('themechange'))}
function set(v){pref=norm(v);try{localStorage.setItem(KEY,pref)}catch(e){}
  if(root.dataset.themeUrl){delete root.dataset.themeUrl;const u=new URL(location.href);u.searchParams.delete('theme');history.replaceState(history.state,'',u)}
  apply()}
light.addEventListener('change',()=>{if(pref==='auto')apply()});
matchMedia('(prefers-contrast: more)').addEventListener('change',apply);
addEventListener('storage',e=>{if(e.key===KEY&&!root.dataset.themeUrl){pref=norm(e.newValue);apply()}});
return{LIST,set,c,hex,series,get pref(){return pref},get name(){return cur()},get scene(){return SCENES[cur()]}}
})();
