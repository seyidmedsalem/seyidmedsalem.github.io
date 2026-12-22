(function(){var g=function(k){try{return localStorage.getItem(k)}catch(e){return null}},q=new URLSearchParams(location.search),l=q.get('lang'),d=document.documentElement,B=document.body;
/* Liens de l'ancien site (une seule page) : #projet/<slug>, #lab, #playground… vers les nouvelles pages */
/* une transition de page interrompue par une redirection n'est pas une erreur */
['pageswap','pagereveal'].forEach(function(n){addEventListener(n,function(e){var v=e.viewTransition,f=function(){};if(v){v.ready.catch(f);v.finished.catch(f)}})});
if(B.dataset.page==='home'&&q.get('profil')){location.replace('/explorer/'+location.search+'#profil');return}
if(B.dataset.page==='home'&&location.hash){var h=location.hash,m=h.match(/^#projet\/([\w-]+)/),to=m?'/projets/'+m[1]+'/':({'#lab':'/laboratoires/architecture/','#playground':'/laboratoires/playground/','#voyage':'/parcours/','#experiences':'/parcours/#experiences','#formation':'/parcours/#formation','#competences':'/competences/','#activite':'/competences/#activite','#terminal':'/terminal/','#apropos':'/parcours/#apropos','#labos':'/laboratoires/','#methode':'/etudes-techniques/','#profil':'/explorer/#profil'})[h];
 if(to){var i=to.indexOf('#');location.replace(i<0?to+location.search:to.slice(0,i)+location.search+to.slice(i));return}}
if(['fr','en','ar'].indexOf(l)<0)l=g('lang');if(['fr','en','ar'].indexOf(l)<0)l='fr';
d.lang=l;d.dir=l==='ar'?'rtl':'ltr';
/* thème : adresse (?theme=), puis choix enregistré, puis Deep Space. « auto » (réglage choisi) suit l'appareil. */
var T={deep:'#080b12',lunar:'#fafbfd',aurora:'#030f15',mars:'#150907'},th=q.get('theme');if(T[th])d.dataset.themeUrl=th;else th=g('theme');if(!T[th])th=th==='auto'&&matchMedia('(prefers-color-scheme: light)').matches?'lunar':'deep';
d.dataset.theme=th;var tm=document.querySelector('meta[name="theme-color"]');if(tm)tm.content=T[th];
/* jusqu'à la 3.7, « astronaute à droite » était enregistré sans choix du visiteur : on l'oublie une fois. Le mode, lui, n'est jamais effacé. */
if(!g('v4')){try{if(g('astro')==='right')localStorage.removeItem('astro');localStorage.setItem('v4','1')}catch(e){}}
/* trois modes : exploration (par défaut), classique, recruteur. Ordre : adresse (?mode=), visite en cours, choix enregistré, exploration.
   Une adresse partagée vaut pour la visite (sessionStorage) et ne remplace pas le choix enregistré ; un lien suivi depuis le site est un choix. */
var M={exploration:'explore',classique:'pro',professionnel:'pro',recruteur:'rec',recruiter:'rec'},OK={explore:1,pro:1,rec:1},um=M[q.get('mode')],md;
try{if(um){if(document.referrer&&new URL(document.referrer).origin===location.origin){localStorage.setItem('mode',um);sessionStorage.removeItem('mode')}else sessionStorage.setItem('mode',um)}md=um||sessionStorage.getItem('mode')}catch(e){md=um}
if(!OK[md])md=g('mode');if(!OK[md])md='explore';
var rec=md==='rec',xp=md==='explore',c=g('calm'),calm=c==='1'||(c===null&&matchMedia('(prefers-reduced-motion: reduce)').matches);
if(rec)B.classList.add('rec');if(xp)B.classList.add('xp');if(calm||rec)B.classList.add('calm');
var a=g('astro');if(!(!rec&&(a==='left'||a==='right'||(a===null&&xp&&matchMedia('(min-width:861px)').matches))))B.classList.add('astro-off');if(a==='left')B.classList.add('astro-left');})();

/* transitions entre pages : une navigation rapide peut interrompre la transition, sans conséquence.
   Capté ici (script synchrone) car « pagereveal » arrive avant les scripts différés. */
(function(){const q=v=>{if(v){['ready','finished','updateCallbackDone'].forEach(k=>v[k]&&v[k].catch(()=>{}))}};addEventListener('pagereveal',e=>q(e.viewTransition));addEventListener('pageswap',e=>q(e.viewTransition))})();
