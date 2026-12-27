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
  if (dlg) { document.addEventListener('click', e => { const b = e.target.closest('[data-ecrire]'); if (b) { deOu = b; dlg.showModal ? dlg.showModal() : location.assign('/contact/'); } if (e.target === dlg || (dlg.contains(e.target) && e.target.closest('[data-close]'))) dlg.close(); }); dlg.addEventListener('close', () => { if (deOu && deOu.isConnected) deOu.focus({ preventScroll: true }); }); }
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
  const champ = $('#cMsg'); if (champ) champ.addEventListener('input', () => { if (window.DESERT) DESERT.graver(champ.value); });
  // Match de démonstration local, accessible aussi sans WebGL.
  const scores=[0,0], cities=['Rabat','Nouakchott'];
  function ranking(){
    const board=$('#standings');
    board.hidden=scores[0]+scores[1]===0;
    const order=scores[0]>=scores[1]?[0,1]:[1,0];
    board.querySelector('ol').replaceChildren(...order.map((i,j)=>{
      const diff=scores[i]-scores[1-i];
      const row=document.createElement('li'),pts=document.createElement('strong');
      row.textContent=(diff===0?1:j+1)+'  ·  '+cities[i];
      pts.textContent=(diff===0?1:diff>0?3:0)+' '+A.t('dz.points');
      row.append(pts);
      return row;
    }));
  }
  let animateGoal;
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
  A.onLang && A.onLang(()=>{updateQuiz();ranking();});
  let refreshScore=()=>{};
  function goal(i){
    if(i<0)scores.fill(0);else scores[i]++;
    $('#score').textContent=scores.join(' – ');
    ranking();
    if(animateGoal)animateGoal.cancel();
    if(i>=0&&!calme()&&$('#goalLight').animate){
      animateGoal=$('#goalLight').animate([
        {opacity:0,transform:'translateY(30px) scale(.6)'},{opacity:1,offset:.22,transform:'scale(1.08)'},
        {opacity:1,offset:.65,transform:'scale(1)'},{opacity:0,transform:'translateY(-25px)'}
      ],{duration:1250,easing:'ease-out'});
    }
    refreshScore(i);
  }
  ['homeGoal','awayGoal','resetGoal'].forEach((id,i)=>$('#'+id).onclick=()=>goal(i===2?-1:i));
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
    return mix(n,j,J);}`;

  /* ---------- nuanceurs ---------- */
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; };
  const SV = `${COM}${REL}attribute vec2 g;uniform mat4 VP;uniform float Y;varying vec3 w;varying float om0;void main(){vec2 p=C.xz+vec2(sin(Y+g.x),-cos(Y+g.x))*g.y;float h=sol(p);w=vec3(p.x,max(h,0.),p.y);float o=1.,t=.9;for(int i=0;i<9;i++){vec3 q=vec3(p.x,h+.25,p.y)+L*t;o=min(o,1.+(q.y-sol(q.xz))*3.2/t);t*=1.55;}om0=smoothstep(.0,1.,o);gl_Position=VP*vec4(w,1.);}`;
  const SF = `${COM}${REL}varying vec3 w;varying float om0;uniform sampler2D water,tx,noiseMap;uniform float start;uniform vec3 screen;uniform vec4 N;uniform float NK,F,P;uniform vec3 O;uniform vec4 ob[${NO}],oc[${NO}],lu[4];
  // Le vent dégage le sable de gauche à droite. Le dessin libre reste instantané.
  float front(vec2 q){return start*1.38-.16-q.x+.046*sin(q.y*14.)+.018*sin(q.y*39.);}
  float txt(vec2 p){
    vec2 q=(p-N.xy)/N.zw+.5;
    if(abs(q.x-.5)>.495||abs(q.y-.5)>.495)return 0.;
    float v=texture2D(tx,q).r;
    if(start<1.)v*=smoothstep(-.065,.085,front(q)+.05*(ha(floor(p*29.))-.5));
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
    return depth*(.84+.15*sin(i*7.7))*(start>=1.?1.:smoothstep(12.-start*28.,13.-start*28.,i));
  }
  float haut(vec2 p,float n){float h=sol(p);h-=.31*txt(p)*n;h-=.084*pas(p)*n*P*passage(p);float r=length(p-O.xy),q=r-(T-O.z)*17.;h+=.55*exp(-q*q*.12)*exp(-(T-O.z)*1.1)*step(O.z,T)*n;return h;}
  void main(){vec2 p=w.xz;vec3 E=C-w;float d=length(E);E/=d;float hc=sol(p);vec3 c,S=ciel(vec3(-E.x,max(-E.y,0.)*.0,-E.z));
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
      float e=smoothstep(-.50,.02,hc),m=sin(hc*22.+T*1.1+sin(p.y*.22)*1.6);c+=mix(vec3(.42,.52,.72),vec3(.55),J)*e*smoothstep(.35,1.,m)*(.7+.3*n2);
    }else{
      float e=mix(.035,.6,clamp(d/160.,0.,1.)),near=1.-smoothstep(8.,46.,d),nn=1.-smoothstep(60.,130.,d);
      float a=haut(p-vec2(e,0.),nn),b=haut(p+vec2(e,0.),nn),q=haut(p-vec2(0.,e),nn),r=haut(p+vec2(0.,e),nn);vec3 n=vec3(a-b,2.*e,q-r);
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
      for(int i=0;i<${NO};i++){vec4 o=ob[i],k=oc[i];if(o.w<=0.)continue;vec2 v=o.xy-p,m=vec2(-k.y,k.x);float D=dot(L.xz,m),t=dot(v,m)/D;if(t<=0.)continue;vec2 h=p+L.xz*t;float x=abs(dot(h-o.xy,k.xy)),y=w.y+L.y*t-k.z,s=.05+t*.035;om*=1.-(1.-smoothstep(o.z-s,o.z+s,x))*(1.-smoothstep(o.w-s,o.w+s,y))*.93;}
      float rim=pow(1.-max(dot(n,E),0.),3.);
      float lu2=pow(df,1.12)*om;vec3 nuit=vec3(.0075,.0125,.031)*(.55+1.1*n.y)+mix(vec3(.74,.90,1.35),vec3(1.30,1.36,1.46),lu2)*lu2*1.02+vec3(.05,.10,.26)*rim*.6;nuit=nuit/(1.+nuit*.32);
      vec3 clair=mix(vec3(.60,.665,.80),vec3(.985,.988,1.),clamp(pow(df,.62)*1.25,0.,1.)*mix(.35,1.,om));c=mix(nuit,clair,J);
      c*=1.+near*(grain.g*.21+fleck.b*.12+cloud.g*.14);
      if(start<1.){
        vec2 st=(p-N.xy)/N.zw+.5;
        float gust=exp(-abs(front(st))*15.)*smoothstep(.0,.3,st.y)*(1.-smoothstep(.67,1.,st.y));
        c+=gust*(.44+grain.g)*vec3(.23,.42,.78)*(1.-.7*J);
      }
      float et=step(.9972,ha(floor(p*34.)))*(1.-smoothstep(4.,30.,d));c+=et*df*om*mix(vec3(.8,.9,1.2),vec3(.2),J)*(.5+.5*sin(T*2.+g*40.));
      for(int i=0;i<4;i++){vec4 l=lu[i];if(l.w<=0.)continue;vec2 v=l.xy-p;float r2=dot(v,v);c+=vec3(.42,.55,1.)*l.w*(.55+.45*g2)/(1.+r2/(l.z*l.z)*3.2)*max(n.y,0.)*mix(1.,.10,J);}
      /* le fil bleu : il s'écrit devant le visiteur */
      float route=smoothstep(-675.,-644.,p.y)*(1.-smoothstep(-600.,-583.,p.y));
      float thread=p.x-chemin(p.y)-(.28*sin(p.y*.32+T*.25)+.18*sin(p.y*.64-T*.12))*(1.-route);
      float x=abs(thread),wd=.04+d*.0013+route*.11,on=P*smoothstep(F-1.,F+1.5,p.y)*(start>=1.?1.:smoothstep(17.-start*58.,20.-start*58.,p.y))*(1.-smoothstep(8.,26.,p.y))*passage(p),im=exp(-pow(abs(fract((p.y+T*13.)/46.)*46.-23.),2.)*.05);
      float road=route*(1.-smoothstep(2.1,2.42,x));
      c=mix(c,vec3(.012,.037,.104)+.22*J,road*.83);
      c+=route*vec3(.19,.48,1.)*exp(-abs(x-2.15)*11.);
      c+=on*(vec3(.10,.30,.95)*(exp(-x*x/(wd*wd))*(1.2+2.2*im)+.10*exp(-x*.8)*(.5+2.*im)))*mix(1.,.55,J);if(J>.5)c=mix(c,vec3(.12,.36,.93),on*exp(-x*x/(wd*wd*1.6)));
    }
    float fg=1.-exp(-pow(d*.0062,1.35));c=mix(c,S,fg);c+=(ha(gl_FragCoord.xy+fract(T))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
  const CV = `attribute vec2 g;varying vec2 u;void main(){u=g;gl_Position=vec4(g,.9999,1.);}`;
  const CF = `${COM}varying vec2 u;uniform mat4 VI;uniform sampler2D vi;uniform vec4 V;void main(){vec4 a=VI*vec4(u,1.,1.);vec3 d=normalize(a.xyz/a.w-C);vec3 c=ciel(d);
    /* Rabat, au bout : une ligne de lumières sur l'horizon */
    if(V.w>0.&&d.z<0.){vec2 q=vec2((d.x/-d.z-V.x)/V.y+.5,1.-(d.y/length(d.xz)+.004)/V.z);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(vi,q);c=mix(c,mix(vec3(.004,.008,.02),vec3(.52,.62,.80),J),t.b*V.w);c+=mix(vec3(1.25,1.30,1.40),vec3(-.25,-.2,.0),J)*t.r*V.w*(.28+.72*city)*(.75+.25*sin(T*1.7+q.x*300.));}}
    c+=(ha(gl_FragCoord.xy+fract(T))-.5)*.014;gl_FragColor=vec4(c,1.);}`;
  const GV = `${COM}${REL}attribute vec4 g;uniform mat4 VP;uniform float X,B;uniform vec4 Q,Z;varying float al;void main(){vec3 w;
    if(B<.5){vec2 b=vec2(74.,74.),s=g.xy*b+vec2(-6.2,3.1)*(T*(.55+g.z*.8)+X);vec2 p=C.xz+mod(s-C.xz,b)-b*.5;p.y-=26.;float h=sol(p);float k=fract(g.w+T*.12);w=vec3(p.x,max(h,0.)+.05+g.z*g.z*2.6*sin(k*3.14159),p.y);al=step(.03,h)*sin(k*3.14159)*(.16+.5*g.z*g.z);}
    else if(B>1.5){
      float t=Z.x*1.38-.16;
      vec2 p=Q.xy+Q.zw*vec2(t-.5-.24*g.z*g.z+.045*sin(13.*g.y),.64*(g.y-.5));
      w=vec3(p.x,sol(p)+.05+g.z*g.w*1.18,p.y);
      al=(1.-g.z)*(.5+.5*g.w)*smoothstep(.0,.25,Z.x)*(1.-smoothstep(.62,.99,Z.x));
    }
    else{float k=fract(g.w+T*(.25+.3*g.x)),a=g.y*6.2832;vec2 o=vec2(cos(a),sin(a))*Q.z*(.25+.95*g.x);w=vec3(Q.x+o.x,0.,Q.y+o.y);w.y=sol(w.xz)+Q.w*(1.-k*k)*g.z;w.xz+=vec2(-1.6,.8)*k*g.x;al=Z.x*(1.-k)*.9;}
    gl_Position=VP*vec4(w,1.);gl_PointSize=min(Z.y*(1.+g.z)*26./gl_Position.w,Z.y*4.);}`;
  const GF = `precision highp float;uniform float J;varying float al;void main(){vec2 q=gl_PointCoord-.5;float a=al*(1.-smoothstep(.1,.5,length(q)));gl_FragColor=vec4(mix(vec3(.72,.82,1.),vec3(.42,.50,.66),J)*a,a*J);}`;
  /* appareils et blocs : même maillage et même lumière que js/volume.js */
  const OV = `attribute vec3 p,q;attribute vec2 a;attribute float b;varying vec3 n,e;varying vec2 u;varying float m;varying float hy;uniform mat4 VP;uniform mat3 R,W;uniform vec3 T,C;uniform float S,flip;void main(){vec3 w=R*(p*S)+T;n=W*(R*q);e=W*(C-w);u=a;m=b;hy=w.y;w.y*=flip;gl_Position=VP*vec4(w,1.);}`;
  const OF = VOL.FS.replace('varying float m;', 'varying float m;varying float hy;uniform float G,Hs,Jr;').replace('gl_FragColor=vec4(c*K,K);', 'if(m>1.5&&m<2.5)c=texture2D(t,u).rgb*mix(.90,1.,Jr)*Hs+c*.10;c+=vec3(.12,.34,1.)*G*(m<.5?.95:m>2.5?.22:.10);gl_FragColor=vec4(c,1.);');
  let Sb, Ci, Gr, Ob;
  try { Sb = prog(SV, SF); Ci = prog(CV, CF); Gr = prog(GV, GF); Ob = prog(OV, OF); } catch (e) { console.warn('desert', e.message); return plat(); }
  const vbo = (d, k = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, d, gl.STATIC_DRAW); return b; };

  /* ---------- maillages ---------- */
  const nA = coarse ? 170 : 300, nR = coarse ? 230 : 380, gr = new Float32Array((nA + 1) * (nR + 1) * 2), ix = new Uint32Array(nA * nR * 6);
  { let o = 0, q = 0; for (let j = 0; j <= nR; j++) { const r = .3 * Math.pow(1500, j / nR); for (let i = 0; i <= nA; i++) { gr[o++] = (i / nA * 2 - 1) * 1.18; gr[o++] = r; } } for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) { const a = j * (nA + 1) + i, b = a + nA + 1; ix.set([a, a + 1, b, b, a + 1, b + 1], q); q += 6; } }
  const bSol = vbo(gr), bIx = vbo(ix, gl.ELEMENT_ARRAY_BUFFER), bQ = vbo(new Float32Array([-1, -1, 3, -1, -1, 3])), nG = coarse ? 2200 : 6500, nD = coarse ? 420 : 900;
  let gs = 11; const al = () => { gs = gs * 16807 % 2147483647; return gs / 2147483647; }; const bG = vbo(new Float32Array(Array.from({ length: nG * 4 }, al)));
  const M = VOL.mesh(), { maker, rr, bevel } = VOL.geo;
  const bloc = (() => { const g = maker(), o = rr(1, 1.5, .10), e = .02, t = .34; g.wall(o, bevel(t, e), 3); g.face(o, e, t / 2, 1, 2, (x, y) => [x + .5, .5 - y / 1.5]); g.face(o, e, -t / 2, -1, 3); return new Float32Array(g.V); })();
  const mail = { phone: { b: vbo(M.phone), n: M.phone.length / 9, nu: M.phone.nu }, watch: { b: vbo(M.watch), n: M.watch.length / 9 }, bloc: { b: vbo(bloc), n: bloc.length / 9 } };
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
  const tT = tex(), [ct, xt] = toile(1024, 512); let dit = null;
  const graver = (s, max = 330) => {   /* le texte est flouté : ses bords deviennent des pentes que la lune éclaire */
    if (s === dit) return; dit = s; xt.fillStyle = '#000'; xt.fillRect(0, 0, 1024, 512); if (s) { const mots = s.split(/\s+/), rtl = /[\u0600-\u06ff]/.test(s), police = k => `800 ${k}px ${rtl ? '"Noto Sans Arabic",' : ''}Geist,Inter,system-ui,sans-serif`; let k = max, L = [s];
      for (; k > 34; k -= 6) { xt.font = police(k); L = ['']; mots.forEach(m => { const q = L[L.length - 1], z = q ? q + ' ' + m : m; if (q && xt.measureText(z).width > 960) L.push(m); else L[L.length - 1] = z; }); if (L.length * k * 1.08 < 480 && L.every(l => xt.measureText(l).width <= 975)) break; }
      /* le flou passe par l'ombre portée du texte, dessiné hors de la toile : Safari n'a pas « filter » ici */ xt.shadowColor = '#fff'; xt.shadowBlur = Math.max(2.8, k * .024); xt.shadowOffsetX = 3000; xt.fillStyle = '#fff'; xt.textAlign = 'center'; xt.textBaseline = 'middle'; xt.direction = rtl ? 'rtl' : 'ltr'; L.forEach((l, i) => xt.fillText(l, 512 - 3000, 256 + (i - (L.length - 1) / 2) * k * 1.08)); xt.shadowBlur = xt.shadowOffsetX = 0; xt.shadowColor = 'transparent'; }
    pose(tT, ct); };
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
  E.match=['Rabat','Nouakchott'].map((team,i)=>obj('bloc',tex(),chemin(Z4)+(i?3:-3),Z4,5,{team,et:'match',ry:i?-.18:.18}));
  refreshScore=scorer=>{
    E.match.forEach((o,i)=>{
      if(i===scorer){o.flash=performance.now();}else o.flash=0;
      const [c,x]=toile(256,512),bg=x.createLinearGradient(0,0,0,512);
      bg.addColorStop(0,i?'#152038':'#1446a0');bg.addColorStop(1,'#030715');
      x.fillStyle=bg;x.fillRect(0,0,256,512);
      x.textAlign='center';x.fillStyle='#fff';x.font='600 34px system-ui';
      x.fillText(o.team,128,78,232);x.font='bold 164px system-ui';x.fillText(scores[i],128,274,212);
      x.fillStyle='#91c7ff';x.fillRect(96,318,64,5);pose(o.t,c);
    });
    refaire();
  };
  refreshScore();
  O.forEach(o=>o.baseYaw=o.ry);
  /* caméra : [x, y, z] et cible [x, y, z] ; s : place de l'objet à l'écran, à droite (+) ou à gauche (−) */
  const K = {
    nom: { p: [2, 16.5, 25], c: [0, .2, 1.2], s: 0, g: 1 }, cote: { p: [-30, 15, -50], c: [-78, -4, -112], s: 0 },
    services: { p: [chemin(Z1) + 1, 6.6, Z1 + 34], c: [chemin(Z1), 2.8, Z1], s: .34 }, exam: { p: [chemin(Z2) - 2, 4.2, Z2 + 29], c: [chemin(Z2), 4.64, Z2], s: .41 },
    odeurs: { p: [chemin(Z3) + 3, 4, Z3 + 24], c: [chemin(Z3) - .6, 4.36, Z3], s: -.36 }, match: { p: [chemin(Z4) - 1.5, 4.5, Z4 + 21], c: [chemin(Z4), 4, Z4], s: .39 },
    large: { p: [22, 30, -452], c: [-30, 2, -560], s: 0 }, savoir: { p: [chemin(-558)-6, 6.8, -510], c: [chemin(-558)+1.5,10,-555], s: .46 }, route: { p: [chemin(-590)+5, 20,-590], c: [chemin(-622),1,-622], s: .39 },
    term: { p: [chemin(-660) + 3, 5, -660], c: [chemin(-720)-6,11,-730], s: 0 }, trace: { p: [chemin(-742) + .5, 14.5, -722], c: [chemin(-742), 0, -741.5], s: 0, g: 1 }, rabat: { p: [-36, 6.6, -811], c: [-22, 9.5, -879], s: .39, v: 1 }
  };
  const etapes = secs.map(e => ({ e, k: e.dataset.k, ...K[e.dataset.k] })).filter(e => e.p); if (!etapes.length) return plat();

  /* ---------- mesure et caméra ---------- */
  let intro=0, debut=null, light=0, arrival=null;
  let W = 0, H = 0, dpr = 1, ech = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.5), haut = false, mx = 0, my = 0, ax = 0, ay = 0, souffle = 0, onde = [0, 0, -99], pos = -1, J = jour() ? 1 : 0, nk = 0, fil = 20, t0 = performance.now(), T = 0;
  const mesure = () => { W = innerWidth; H = cv.clientHeight || innerHeight; haut = W / H < .82 || W <= 860; dpr = ech; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); etapes.forEach(e => { const r = e.e.getBoundingClientRect(); e.y0 = r.top + scrollY; e.h = r.height; e.y = e.y0 + (r.height - H) / 2; }); O.forEach((o, i) => { const c = chemin(o.z0), sv = o.et === 'services'; o.x = haut ? c + (o.x0 - c) * (sv ? .50 : o.et==='match' ? .89 : .56) : o.x0; o.z = haut && o.k === 'watch' ? o.z0 + 1.5 : o.z0;
      o.s = o.s0 * (haut && o.k === 'watch' ? .8 : 1);
      if (haut && sv) {
        const scale=clamp(W/H*2.1,.66,1);
        o.x=chemin(Z1)+(i-2.5)*3*scale;
        o.z=Z1;
        o.s=2.67*scale;
      }
      o.anchor=o.x; }); etapes[0].y = 0; const fin = root.scrollHeight - H; etapes.forEach(e => { e.y = Math.min(e.y, fin); }); };
  // Le geste reste natif. Quand le défilement s'arrête, seule la caméra
  // termine son mouvement. Les légendes suivent le même repère que les objets.
  let lastScroll=-Infinity;
  const cible = now => {
    if(drawing)return 0;
    let i=0;
    while(i+1<etapes.length&&etapes[i+1].y0<=scrollY)i++;
    if(i===etapes.length-1)return i;
    const t=clamp(1+(scrollY-etapes[i+1].y0)/H);
    if(calme())return i+Math.round(t);
    return i+mix(ss(.05,.95,t),Math.round(t),ss(150,420,now-lastScroll));
  };
  function captions(){
    const y=scrollY,still=calme();
    etapes.forEach((e,i)=>{
      const offset=Math.max(0,e.y0-y,y-e.y0-e.h+H);
      const fade=still?1:1-ss(.055,.46,Math.abs(i-pos));
      const shift=still||fade===0||offset>H*.8||i===etapes.length-1&&y>=e.y0?0:
        Math.round((e.y0>y?-1:1)*offset);
      if(shift!==e.shift){e.shift=shift;e.e.style.setProperty('--lift',shift+'px');}
      const value=fade.toFixed(3);
      if(value!==e.opacity){
        e.opacity=value;e.e.style.setProperty('--caption',value);
        e.e.classList.toggle('faded',value==='0.000');
      }
    });
  }
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const inv = m => { const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m, b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32, d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    return new Float32Array([(a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d, (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d, (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d, (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d]); };
  const R3 = (x, y, z) => { const cy = Math.cos(y), sy = S(y), cx = Math.cos(x), sx = S(x), cz = Math.cos(z), sz = S(z), a = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]], r = [a[0].map((v, i) => cz * v - sz * a[1][i]), a[0].map((v, i) => sz * v + cz * a[1][i]), a[2]]; return new Float32Array([r[0][0], r[1][0], r[2][0], r[0][1], r[1][1], r[2][1], r[0][2], r[1][2], r[2][2]]); };
  const cam = {};
  const vise = () => {
    const i = Math.min(Math.floor(pos), etapes.length - 1), a = etapes[i], b = etapes[Math.min(i + 1, etapes.length - 1)], k = pos - i, rec = haut ? 1.34 : W / H < 1.25 ? 1.14 : 1, q = e => { const p = e.p, c = e.c; return p.map((v, n) => c[n] + (v - c[n]) * (e.g || e.v || e.k === 'cote' || e.k === 'large' ? (haut && e.g ? 1.55 : 1) : rec)); };
    const pa = q(a), pb = q(b), P = pa.map((v, n) => mix(v, pb[n], k)), c = a.c.map((v, n) => mix(v, b.c[n], k)), st = calme() ? 0 : 1; // Survoler les décors entre deux étapes au lieu de les traverser.
    const arc=S(Math.PI*k)**2;
    P[1]+=arc*(a.k==='savoir'?30:a.k==='route'?6:10);
    if(a.k==='savoir')c[1]+=arc*7;
    P[0]+=arc*(a.k==='odeurs'?-3:3);
    P[2]+= (1-intro)*(haut?2.6:3.8);
    P[1]+= (1-intro)*3.8;
    P[0] += ax * .9 * st; P[1] += -ay * .55 * st + S(T * .35) * .10 * st; P[1] = Math.max(P[1], sol(P[0], P[2]) + 1.7, 1.5);
    const f = [c[0] - P[0], c[1] - P[1], c[2] - P[2]], l = Math.hypot(...f), F = f.map(v => v / l), r = [-F[2], 0, F[0]], rl = Math.hypot(...r), Rr = r.map(v => v / rl), U = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
    const V = new Float32Array([Rr[0], U[0], -F[0], 0, Rr[1], U[1], -F[1], 0, Rr[2], U[2], -F[2], 0, -(Rr[0] * P[0] + Rr[1] * P[1] + Rr[2] * P[2]), -(U[0] * P[0] + U[1] * P[1] + U[2] * P[2]), F[0] * P[0] + F[1] * P[1] + F[2] * P[2], 1]);
    const fov = (haut ? 54 : 42) * Math.PI / 180, fo = 1 / Math.tan(fov / 2), n = .85, z = 900, rt = root.dir === 'rtl' ? -1 : 1, sx = haut ? 0 : mix(a.s || 0, b.s || 0, k) * rt, h = e => haut ? (e.g ? .22 : e.v ? .41 : e.s ? .30 : 0) : 0, sy = mix(h(a), h(b), k);
    const PR = new Float32Array([fo * H / W, 0, 0, 0, 0, fo, 0, 0, -sx, -sy, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
    cam.P = P; cam.VP = mul(PR, V); cam.VI = inv(cam.VP); cam.W = new Float32Array([V[0], V[1], V[2], V[4], V[5], V[6], V[8], V[9], V[10]]); cam.Y = Math.atan2(F[0], -F[2]); cam.bas = F[1];
  };
  const leve = (et, d = 0) => { const i = etapes.findIndex(e => e.k === et); return i < 0 ? 0 : calme() ? (pos > i - .6 ? 1 : 0) : lisse(clamp((pos - (i - .72) - d) / .5)); };

  /* ---------- image ---------- */
  const com = p => { gl.useProgram(p.p); if (p.u.T && p !== Ob) gl.uniform1f(p.u.T, T); if (p.u.J) gl.uniform1f(p.u.J, J); if(p.u.city)gl.uniform1f(p.u.city,light); if (p.u.C) gl.uniform3fv(p.u.C, cam.P); if (p.u.VP) gl.uniformMatrix4fv(p.u.VP, false, cam.VP); };
  const attr = (p, b, L, st) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); L.forEach(([k, n, o]) => { if (p.a[k] === undefined) return; gl.enableVertexAttribArray(p.a[k]); gl.vertexAttribPointer(p.a[k], n, gl.FLOAT, false, st * 4, o * 4); }); }, fin = p => Object.values(p.a).forEach(i => gl.disableVertexAttribArray(i));
  const unite = (n, t, u) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
  const HT = { phone: VOL.H + .07, watch: 1.5, bloc: 1.5 };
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
        if(!nodes[i]||!nodes[j]){path.removeAttribute('d');continue;}
        const [x,y]=nodes[i],[u,v]=nodes[j],h=Math.min(y,v)-Math.min(100,22+Math.abs(x-u)*.22);
        path.setAttribute('d','M'+x+','+y+' C'+x+','+h+' '+u+','+h+' '+u+','+v);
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
      varying vec3 world; varying float kind;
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

    // L'arène. Gradins en arc, liserés et mâts de projecteurs.
    for(let i=0;i<76;i++){
      const a=(i-38)*.041, x=chemin(Z4)+Math.sin(a)*26,z=Z4-Math.cos(a)*24;
      solid(x,-1,z,1.18,6,2,2,1,a);
      for(let j=0;j<5;j++)solid(x,2+j*.58,z+.96,1.04,.1,.24,rand()>.5?3:6,1,a);
      if(i%10===3){
        solid(x,1,z,.23,11,.23,6);
        for(let j=-3;j<=3;j++)solid(x+j*.4,11.3,z,.28,.58,.25,3);
      }
    }
    save(Z4-21,76);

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
      com(pr);gl.uniform1f(pr.u.mirror,mirror?-1:1);
      for(const s of visible){attr(pr,s.buffer,[['p',3,0],['material',1,3]],4);gl.drawArrays(gl.TRIANGLES,0,s.count);}
      fin(pr);
      if(mirror){drawDevices(devices,-1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);}
      return true;
    }
    return {render,image};
  })();

  // Ancrer les deux villes sur le fil réel du relief, même en vue portrait.
  // Le tracé SVG original sert uniquement de carte de repli sans WebGL.
  const routePins=(()=>{
    const box=$('.dz-road'),svg=box.querySelector('svg');
    const rings=svg.querySelectorAll('circle'),names=svg.querySelectorAll('text');
    const stage=etapes.findIndex(e=>e.k==='route');
    let shown=false;
    box.classList.add('projected');
    return ()=>{
      const fade=clamp(1.2-Math.abs(pos-stage)*5);
      if(!fade){if(shown)box.style.opacity=0;shown=false;return;}
      shown=true;
      box.style.opacity=fade;
      const m=cam.VP;
      svg.setAttribute('viewBox','0 0 '+W+' '+H);
      for(let i=0;i<2;i++){
        const z=i ? (haut?-648:-637) : (haut?-612:-611),x=chemin(z),y=sol(x,z);
        const f=k=>m[k]*x+m[k+4]*y+m[k+8]*z+m[k+12];
        const u=W*(1+f(0)/f(3))*.5,v=H*(1-f(1)/f(3))*.5;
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
      vu.forEach(v => { const o = v.o, me = mail[o.k]; o.t.va && o.t.va(); gl.uniformMatrix3fv(Ob.u.R, false, R3(o.rx, o.ry + (calme() ? 0 : ax * .05), o.rz)); gl.uniform3f(Ob.u.T, o.x, v.y, o.z); gl.uniform1f(Ob.u.S, o.s); gl.uniform1f(Ob.u.G, o.G); gl.uniform1f(Ob.u.Hs, o.k === 'bloc' ? 1 + o.G * 1.4 : 1); unite(0, o.t, Ob.u.t); attr(Ob, me.b, [['p', 3, 0], ['q', 3, 3], ['a', 2, 6], ['b', 1, 8]], 9); gl.drawArrays(gl.TRIANGLES, 0, o.ile ? me.nu : me.n); }); fin(Ob); }
  }
  const dessine = () => {
    vise(); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    const vu = O.map(o => { const k = leve(o.et, o.d || 0), y = Math.max(0,sol(o.x, o.z));
      if(o.et==='match'){
        const a=calme()||!o.flash?1:clamp((performance.now()-o.flash)/870);
        o.G=S(a*Math.PI)*.7;o.rz=S(a*TAU)*(1-a)*.09;
      }
      const baseY=y+(o.et==='match'?o.G*1.6:0), ht = HT[o.k] * o.s; o.m = k; return { o, k, y: baseY + ht * (.5 - o.bas) - (1 - k) * ht * 1.02, ht, d: o.z - cam.P[2] }; }).filter(v => v.k > .002 && v.d < 14 && v.d > -190);
    const reflections=landscape.render(true,vu);
    /* sol */
    com(Sb);
    unite(2,landscape.image,Sb.u.water);
    unite(3,noiseMap,Sb.u.noiseMap);
    gl.uniform1f(Sb.u.start,intro);
    gl.uniform3f(Sb.u.screen,cv.width,cv.height,reflections?1:0); gl.uniform1f(Sb.u.Y, cam.Y); gl.uniform4fv(Sb.u.N, grave.N); gl.uniform1f(Sb.u.NK, nk); gl.uniform1f(Sb.u.F, fil); gl.uniform1f(Sb.u.P, drawing ? 0 : 1); gl.uniform3fv(Sb.u.O, onde);
    const a = new Float32Array(NO * 4), b = new Float32Array(NO * 4), l = new Float32Array(16); let nl = 0; vu.slice(0, NO).forEach((v, i) => { const o = v.o, ha = v.ht * (1 - o.bas) * v.k; a.set([o.x, o.z, (o.k === 'phone' ? .53 : o.k === 'watch' ? .42 : .5) * o.s, ha], i * 4); b.set([Math.cos(o.ry), -S(o.ry), sol(o.x, o.z), 0], i * 4); if (o.k !== 'bloc' && nl < 4) l.set([o.x + S(o.ry) * o.s * .75, o.z + Math.cos(o.ry) * o.s * .75, o.s * 1.25, v.k * (o.k === 'phone' ? .62 : .10)], nl++ * 4); else if (o.G > .02 && nl < 4) l.set([o.x + S(o.ry) * 2, o.z + 2, 4, o.G * .9], nl++ * 4); });
    gl.uniform4fv(Sb.u.ob, a); gl.uniform4fv(Sb.u.oc, b); gl.uniform4fv(Sb.u.lu, l); if(drawing && dirty){pose(ink,sheet);dirty=false;} unite(0, drawing ? ink : tT, Sb.u.tx); attr(Sb, bSol, [['g', 2, 0]], 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIx); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0); fin(Sb);
    landscape.render(false);
    links(vu);routePins();
    drawDevices(vu,1);
    /* ciel, au fond */
    com(Ci); gl.depthFunc(gl.LEQUAL); gl.uniformMatrix4fv(Ci.u.VI, false, cam.VI); const ir = etapes.findIndex(e => e.v), kv = ir < 0 ? 0 : clamp((pos - ir + 1.9) / 1.4); gl.uniform4f(Ci.u.V,  .1, 1.8, .14, kv); unite(1, tV, Ci.u.vi); attr(Ci, bQ, [['g', 2, 0]], 2); gl.drawArrays(gl.TRIANGLES, 0, 3); fin(Ci); gl.depthFunc(gl.LESS);
    /* vent, et sable qui coule des objets qui se lèvent */
    if (!calme()) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); com(Gr); gl.uniform1f(Gr.u.X, souffle); gl.uniform4f(Gr.u.Z, 1, dpr, 0, 0); gl.uniform1f(Gr.u.B, 0); attr(Gr, bG, [['g', 4, 0]], 4); gl.drawArrays(gl.POINTS, 0, nG);
      if(intro<1){
        gl.uniform1f(Gr.u.B,2);gl.uniform4fv(Gr.u.Q,grave.N);gl.uniform4f(Gr.u.Z,intro,dpr*1.46,0,0);
        gl.drawArrays(gl.POINTS,0,nG);
      }
      gl.uniform1f(Gr.u.B, 1); vu.forEach(v => { const q = v.k * (1 - v.k) * 4; if (q < .02) return; gl.uniform4f(Gr.u.Q, v.o.x, v.o.z, v.o.s * .6, v.ht * v.k * .9); gl.uniform4f(Gr.u.Z, q, dpr * 1.3, 0, 0); gl.drawArrays(gl.POINTS, 0, nD); }); fin(Gr); gl.depthMask(true); }
  };

  /* ---------- texte gravé : le nom à l'arrivée, le message du visiteur plus loin ---------- */
  const grave = { N: [0, 0, 1, 1], ou: '' }; let mot = '';
  const texte = () => { if(drawing){grave.N=[0,-22,96,96];return 1;} const i = Math.round(pos), e = etapes[clamp(i, 0, etapes.length - 1)], ou = e.k === 'trace' ? 'trace' : i <= 1 ? 'nom' : ''; if (ou && ou !== grave.ou) { grave.ou = ou; nk = 0; } if (grave.ou === 'nom') { grave.N = haut ? [.3,.5,Math.min(20,42*W/H),13] : [-.6,.5,Math.min(31,17.7*W/H),19]; graver('SEYID'); } else if (grave.ou === 'trace') { grave.N = haut ? [chemin(-742) - .3, -742, 20, 10] : [chemin(-742) - .4, -742, 32, 16]; graver(mot || (window.APP.t('tr.ex')), 200); } return ou === grave.ou ? 1 : 0; };

  // Projection des objets visibles : les zones suivent la caméra, même en portrait.
  function cibleObjet(x, y, objets) {
    let best = 1.4, hit = null;
    for (const o of objets) {
      const m = cam.VP, height = HT[o.k]*o.s;
      const coord = i => m[i]*o.x + m[4+i]*(Math.max(0,sol(o.x,o.z))+height*(.5-o.bas)) + m[8+i]*o.z + m[12+i];
      const w = coord(3);
      if (w <= 0 || o.m < .5) continue;
      const px = W*(1+coord(0)/w)/2, py = H*(1-coord(1)/w)/2;
      const scale = H/(2*w*Math.tan((haut ? 27 : 21)*Math.PI/180));
      const delta = Math.max(Math.abs(x-px)/Math.max(22,o.s*scale*.53),Math.abs(y-py)/(height*scale*.5));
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
  for (const key of ['services','exam','odeurs','match']) {
    const scene=etapes.find(e=>e.k===key).e, group=E[key];
    const area=document.createElement('div');
    area.className='dz-handle';
    area.setAttribute('aria-hidden','true');
    if(key!=='match'){
      const hint=document.createElement('span');
      hint.dataset.i18n=key==='services'?'dz.move':'dz.hint';hint.textContent=A.t(hint.dataset.i18n);area.append(hint);
    }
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
      if(!drag||drag.id!==e.pointerId||key==='match')return;
      const {o,x,angle,start}=drag, delta=e.clientX-x;
      if(!drag.moved&&Math.abs(delta)<5)return;
      drag.moved=true;
      if(key==='services'){
        const limit=o.s*(haut ? .11 : .36);
        o.x=o.anchor+clamp(start-o.anchor+delta*35/H,-limit,limit);
        o.ry=o.baseYaw+(o.x-o.anchor)*.35;
      } else o.ry=angle+delta*.012;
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
      if(key==='match')goal(i);
    };
    area.onlostpointercapture=()=>{drag=null;};
  }

  // Le dessin réutilise le relief du texte. Le rayon est intersecté avec la dune
  // par dichotomie pour garder le tracé sous le pointeur.
  const hero=$('#accueil'), pad=hero.querySelector('.dz-c'), pen=$('#sand'), clear=$('#erase');
  const ink=tex(), [sheet,ctx]=toile(1024,1024);
  let drawing=false, stroke=null, dirty=false, side=1;
  function erase(){
    ctx.fillStyle='#000';ctx.fillRect(0,0,1024,1024);
    dirty=true;vit();
  }
  function drawMode(active){
    drawing=active;stroke=null;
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
  function point(e){
    const v=[e.clientX/W*2-1,1-e.clientY/H*2,1,1];
    const a=[0,1,2,3].map(i=>v.reduce((s,k,j)=>s+cam.VI[4*j+i]*k,0));
    const ray=cam.P.map((p,i)=>a[i]/a[3]-p);
    let lo=0,hi=1,x,z;
    for(let n=0;n<19;n++){
      const t=(lo+hi)/2;
      x=cam.P[0]+ray[0]*t;z=cam.P[2]+ray[2]*t;
      if(cam.P[1]+ray[1]*t>sol(x,z))lo=t;else hi=t;
    }
    return [(x/96+.5)*1024,((z+22)/96+.5)*1024];
  }
  pad.addEventListener('pointerdown',e=>{
    if(!drawing||!cam.VI||!e.isPrimary||e.button!==0||e.target.closest('button,a'))return;
    pad.setPointerCapture(e.pointerId);
    stroke={id:e.pointerId,last:point(e),moved:false};
  });
  pad.addEventListener('pointermove',e=>{
    if(!stroke||stroke.id!==e.pointerId)return;
    const q=point(e),p=stroke.last;
    if(Math.hypot(q[0]-p[0],q[1]-p[1])<1)return;
    ctx.lineCap='round';ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.shadowColor='white';ctx.shadowBlur=3;
    ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();
    stroke.last=q;stroke.moved=dirty=true;vit();
  });
  pad.addEventListener('pointerup',e=>{
    if(!stroke||stroke.id!==e.pointerId)return;
    if(!stroke.moved){
      ctx.save();ctx.translate(...stroke.last);ctx.rotate(.23*side);ctx.scale(side,1);side*=-1;
      ctx.fillStyle='white';ctx.shadowColor='white';ctx.shadowBlur=2;
      for(const [x,y,w,h] of [[0,6,4,5],[2,0,2.5,5],[0,-4,5,4],[-3,-10,1.7,1.8],[.3,-10,1.2,1.5],[3,-9,1,1.2],[5,-7,.9,1]]){
        ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);ctx.fill();
      }
      ctx.restore();dirty=true;vit();
    }
    stroke=null;
  });
  pad.addEventListener('lostpointercapture',()=>{stroke=null;});

  /* ---------- boucle ---------- */
  let raf = 0, av = 0, lent = [], calé = 0, mAv = 0; const net = ech, depart = performance.now(); let repos = performance.now();
  const tour = now => {
    raf = 0; if (document.hidden) return; const reel = Math.min(.4, (now - av) / 1000 || .016), dt = Math.min(.05, reel), c = cible(now), st = calme();
    if (!st && now - repos > 9000 && now - av < 30) { raf = requestAnimationFrame(tour); return; }   /* personne ne bouge : deux fois moins d'images */
    av = now; if (pos < 0) pos = c; const vx = c - pos; pos = st ? c : Math.abs(vx) < .0004 ? c : pos + vx * (1 - Math.exp(-dt * 7)); T = st ? 6 : (now - t0) / 1000; ax += (mx - ax) * (1 - Math.exp(-dt * 3)); ay += (my - ay) * (1 - Math.exp(-dt * 3)); souffle += dt * Math.abs(ax) * .5;
    if(debut===null)debut=now;
    if(st||drawing||c>.08)intro=1;
    else intro=Math.max(intro,ss(.03,2.24,(now-debut)*.001));
    if(pos<etapes.length-1.48){arrival=null;light=0;}
    else{
      if(arrival===null)arrival=now;
      light=st?1:ss(0,2.4,(now-arrival)*.001);
    }
    const v = texte(); nk = st||pos<.6||drawing ? 1 : clamp(nk + reel * (v ? 1.4 : -1.8)); const jj = jour() ? 1 : 0; J = st ? jj : Math.abs(jj - J) < .004 ? jj : J + (jj - J) * (1 - Math.exp(-dt * 6));
    fil = st ? -2000 : mix(fil, etapes[clamp(Math.round(pos), 0, etapes.length - 1)] ? cam.P ? cam.P[2] - 95 : 20 : 20, 1 - Math.exp(-dt * 2.2)); O.forEach(o => { o.G = st ? (o.on || 0) : mix(o.G,o.on||0,1-Math.exp(-dt*9)); });
    captions();
    const end=etapes[etapes.length-1].e;
    if(end.classList.contains('illumine')!==(light>.64))end.classList.toggle('illumine',light>.64);
    dessine(); if (!cv.classList.contains('la')) cv.classList.add('la');
    if (!st) { if (now - depart > 900) lent.push(now); const nb = lent.length - 1, du = now - lent[0]; if (nb >= 50 || (nb >= 5 && du > 900)) { const m = lent.slice(1).map((v, i) => v - lent[i]).sort((a, b) => a - b)[nb >> 1]; lent = [];   /* médiane : un à-coup de chargement ne compte pas */
      if (m > 21 && calé < 9 && document.hasFocus() && now - repos < 8000) {
        if (mAv && m < 45 && m > mAv * .92) { ech = net; calé = 9; mesure(); }   /* réduire n'a rien changé : l'écran est bridé (économie d'énergie), on rend la netteté */
        else if (calé < 4 && ech > .62) { calé++; mAv = m; ech *= m > 60 ? .7 : .84; mesure(); } else if (m > 90) { dur = true; va(); return; } } } raf = requestAnimationFrame(tour); }
  };
  const va = () => { if (!raf) { lent = []; raf = requestAnimationFrame(tour); } }, vit = () => { repos = performance.now(); va(); };
  addEventListener('scroll', () => {lastScroll=performance.now();vit();}, { passive: true }); addEventListener('resize', () => { mesure(); vit(); }, { passive: true }); addEventListener('themechange', vit); document.addEventListener('visibilitychange', va);
  addEventListener('pointermove', e => { if (drawing || e.pointerType !== 'mouse') return; mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; vit(); }, { passive: true });
  /* toucher le sable : une onde part du doigt */
  const touche = (X, Y) => { if (calme() || !cam.VI) return; const f = z => { const a = [X / W * 2 - 1, 1 - Y / H * 2, z, 1], o = [0, 1, 2, 3].map(r => a.reduce((s, v, c) => s + cam.VI[c * 4 + r] * v, 0)); return o.slice(0, 3).map(v => v / o[3]); }, a = f(-1), b = f(1), d = b.map((v, i) => v - a[i]); if (d[1] >= 0) return; const t = (a[1] - 1) / -d[1]; onde = [a[0] + d[0] * t, a[2] + d[2] * t, T]; vit(); };
  addEventListener('click', e => { if (!drawing && !e.target.closest('.dz-handle,a,button,input,textarea,select,label,dialog,[role=dialog],.vr')) touche(e.clientX, e.clientY); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; cv.classList.remove('la'); plat(); });
  new ResizeObserver(() => { mesure(); va(); }).observe(document.body); if (document.fonts) document.fonts.ready.then(() => { dit = null; nomsS.forEach((n, i) => { gl.deleteTexture(E.services[i].t); E.services[i].t = nomme(n,i); }); va(); });
  refaire = va; window.DESERT = { graver: s => { mot = (s || '').trim(); if (!calme()) onde = [chemin(-742), -742, T]; vit(); }, blocs: E.services, vit, touche, get pos() { return pos; }, get echelle() { return ech; }, get fixe() { return dur; }, get rythme() { return mAv; } };
  /* les modules communs parlent encore à la lumière de fond : ici, leur onde court dans le sable */
  window.FOND = window.FOND || { onde: (x, y) => touche(x, y), vers() {}, aube() {}, sur() {}, regler() {}, reveil() {}, plein() {} };
  mesure(); va();
})();
