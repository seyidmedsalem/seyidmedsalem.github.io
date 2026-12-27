(function(){var g=function(k){try{return localStorage.getItem(k)}catch(e){return null}},q=new URLSearchParams(location.search),l=q.get('lang'),d=document.documentElement,B=document.body;
/* Liens de l'ancien site (une seule page) : #projet/<slug>, #lab, #playground… vers les nouvelles pages */
/* une transition de page interrompue par une redirection n'est pas une erreur */
['pageswap','pagereveal'].forEach(function(n){addEventListener(n,function(e){var v=e.viewTransition,f=function(){};if(v){v.ready.catch(f);v.finished.catch(f)}})});
if(B.dataset.page==='home'&&q.get('profil')){location.replace('/explorer/'+location.search+'#profil');return}
if(B.dataset.page==='home'&&location.hash){var h=location.hash,m=h.match(/^#projet\/([\w-]+)/),to=m?'/projets/'+m[1]+'/':({'#playground':'/laboratoires/playground/','#voyage':'/parcours/','#experiences':'/parcours/#experiences','#formation':'/parcours/#formation','#activite':'/competences/#activite','#terminal':'/terminal/','#apropos':'/parcours/#apropos','#labos':'/laboratoires/','#methode':'/etudes-techniques/','#profil':'/explorer/#profil'})[h];
 if(to){var i=to.indexOf('#');location.replace(i<0?to+location.search:to.slice(0,i)+location.search+to.slice(i));return}}
if(['fr','en','ar'].indexOf(l)<0)l=g('lang');if(['fr','en','ar'].indexOf(l)<0)l='fr';
d.lang=l;d.dir=l==='ar'?'rtl':'ltr';
/* thème : adresse (?theme=), puis choix enregistré, puis Deep Space. « auto » (réglage choisi) suit l'appareil. */
var T={deep:'#050505',lunar:'#ffffff'},th=q.get('theme');if(T[th])d.dataset.themeUrl=th;else th=g('theme');if(!T[th])th=th==='auto'&&matchMedia('(prefers-color-scheme: light)').matches?'lunar':'deep';
d.dataset.theme=th;var tm=document.querySelector('meta[name="theme-color"]');if(tm)tm.content=T[th];
/* jusqu'à la 3.7, « astronaute à droite » était enregistré sans choix du visiteur : on l'oublie une fois. */
if(!g('v4')){try{if(g('astro')==='right')localStorage.removeItem('astro');localStorage.setItem('v4','1')}catch(e){}}
/* un seul affichage depuis la 6.0 : les anciens choix enregistrés (mode, animations, qualité) sont oubliés, sinon un visiteur resterait bloqué dessus,
   et les anciennes adresses ?mode=… ouvrent le site normal. Les animations suivent le réglage de l'appareil. */
try{['mode','calm','quality'].forEach(function(k){localStorage.removeItem(k)});sessionStorage.removeItem('mode')}catch(e){}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)B.classList.add('calm');
B.classList.add('astro-off');
/* introduction de l'accueil : entière à la première visite de la session, courte ensuite. Jamais avec les animations réduites, une adresse à ancre ou un navigateur sans WebGL 2 :
   la page s'affiche alors directement. Rien n'est bloqué : tout le contenu est déjà là (js/intro.js, css/seyid.css). ?intro=1 la rejoue. */
if(B.dataset.page==='home'&&!B.hasAttribute('data-desert')&&!B.classList.contains('calm')&&window.WebGL2RenderingContext&&!location.hash){var vu='1';try{vu=sessionStorage.getItem('signal')}catch(e){}d.classList.add('fs',vu&&!q.get('intro')?'fs-c':'fs-l')}
/* page ouverte dans un panneau de l'accueil (laboratoires, activité GitHub) : elle prend les couleurs de l'accueil et perd son en-tête */
if(window.name==='sac-panneau'&&window.self!==window.top){d.classList.add('panneau');var c=document.querySelector('link[href*="/css/site.css"]');if(c)c.href=c.href.replace('/site.css','/home.css')}})();

/* transitions entre pages : une navigation rapide peut interrompre la transition, sans conséquence.
   Capté ici (script synchrone) car « pagereveal » arrive avant les scripts différés. */
(function(){const q=v=>{if(v){['ready','finished','updateCallbackDone'].forEach(k=>v[k]&&v[k].catch(()=>{}))}};addEventListener('pagereveal',e=>q(e.viewTransition));addEventListener('pageswap',e=>q(e.viewTransition))})();
