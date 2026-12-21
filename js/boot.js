(function(){var g=function(k){try{return localStorage.getItem(k)}catch(e){return null}},q=new URLSearchParams(location.search),l=q.get('lang'),d=document.documentElement,B=document.body;
/* Liens de l'ancien site (une seule page) : #projet/<slug>, #lab, #playground… vers les nouvelles pages */
if(B.dataset.page==='home'&&location.hash){var h=location.hash,m=h.match(/^#projet\/([\w-]+)/),to=m?'/projets/'+m[1]+'/':({'#lab':'/laboratoires/architecture/','#playground':'/laboratoires/playground/','#voyage':'/parcours/','#experiences':'/parcours/#experiences','#formation':'/parcours/#formation','#competences':'/competences/','#activite':'/competences/#activite','#terminal':'/terminal/'})[h];
 if(to){var i=to.indexOf('#');location.replace(i<0?to+location.search:to.slice(0,i)+location.search+to.slice(i));return}}
if(['fr','en','ar'].indexOf(l)<0)l=g('lang');if(['fr','en','ar'].indexOf(l)<0)l='fr';
d.lang=l;d.dir=l==='ar'?'rtl':'ltr';
/* thème : adresse (?theme=), puis choix enregistré, puis préférence du système */
var T={deep:'#05060c',lunar:'#eef1f6',aurora:'#030f15',mars:'#150907'},th=q.get('theme');if(T[th])d.dataset.themeUrl=th;else th=g('theme');if(!T[th])th=matchMedia('(prefers-color-scheme: light)').matches?'lunar':'deep';
d.dataset.theme=th;var tm=document.querySelector('meta[name="theme-color"]');if(tm)tm.content=T[th];
var m2=q.get('mode'),rec=m2==='recruteur'||m2==='recruiter'||(m2!=='exploration'&&g('mode')==='rec'),c=g('calm'),calm=c==='1'||(c===null&&matchMedia('(prefers-reduced-motion: reduce)').matches);
if(rec)B.classList.add('rec');if(calm||rec)B.classList.add('calm');
var a=g('astro');if(a==='hidden')B.classList.add('astro-off');if(a==='left')B.classList.add('astro-left');})();

/* transitions entre pages : une navigation rapide peut interrompre la transition, sans conséquence.
   Capté ici (script synchrone) car « pagereveal » arrive avant les scripts différés. */
(function(){const q=v=>{if(v){['ready','finished','updateCallbackDone'].forEach(k=>v[k]&&v[k].catch(()=>{}))}};addEventListener('pagereveal',e=>q(e.viewTransition));addEventListener('pageswap',e=>q(e.viewTransition))})();
