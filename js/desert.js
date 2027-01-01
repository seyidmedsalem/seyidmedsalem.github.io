/* « La traversée » : l'accueil est un seul voyage au-dessus du désert, de Nouakchott à Rabat. WebGL direct, aucune bibliothèque.
   Un fil bleu et des pas mènent d'une scène à l'autre. Les projets se découvrent dans les appareils de la scène Full-Stack.
   Le défilement place la caméra, dans les deux sens ; il n'est jamais retenu. Chaque section de la page porte data-k : le nom d'une étape ci-dessous.
   Animations réduites : une vue fixe par étape. Sans WebGL : la page reste lisible (.nogl). */
(() => {
  const A = window.APP, cv = document.getElementById('desert'); if (!A || !cv) return;
  const root = document.documentElement, secs = [...document.querySelectorAll('[data-k]')], TAU = Math.PI * 2;
  let dur = false;   /* machine trop lente : une image fixe par étape, comme quand les animations sont réduites */
  /* une seule demande au navigateur : Safari garde chaque appel à matchMedia en mémoire et les réévalue tous à chaque image */
  const peu = matchMedia('(prefers-reduced-motion:reduce)'), calme = () => dur || !A.motion() || peu.matches, jour = () => root.dataset.theme === 'lunar';
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, lisse = x => x * x * (3 - 2 * x), coarse = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  const $ = q => document.querySelector(q), plat = () => {
    root.classList.add('nogl'); etage.regle(); route.regle();
    const p = window.POSTES;
    if (p) {
      if (p.mac.grand || p.tel.grand) p.grandir(null);
      for (const appareil of [p.mac, p.tel]) {
        appareil.el.style.transform = ''; appareil.el.style.visibility = '';
        p.taille(appareil);
      }
      $('.postes').style.opacity = '';
    }
  };
  /* Deux scènes avancent par paliers : les compétences et le parcours. Le défilement passe d'un palier au suivant ;
     sans animation, sans 3D ou sur un téléphone couché, la liste est écrite en entier. */
  const paliers = (q, fin = 0) => {   /* fin : un dernier temps, après le dernier palier */
    const s = $(q), L = [...s.querySelectorAll('ol>li')], n = L.length, t = n + fin;
    const r = { s, n, i: -1, pas: false,
      regle() { const v = A.motion() && !peu.matches && !root.classList.contains('nogl') && innerHeight >= 560; if (v === r.pas) return; r.pas = v; s.classList.toggle('pas', v); },
      dire(i) { if (i === r.i) return; r.i = i; L.forEach((l, j) => { l.classList.toggle('on', j === i); const d = l.querySelector('details'); if (d && j !== i) d.open = false; }); },
      ou: (e, H) => clamp((scrollY - e.y0) / Math.max(1, e.h - H)) * t,   /* de 0 à n (+ fin), où en est le visiteur */
      aller(i, doux = true) { const q = s.getBoundingClientRect(); scrollTo({ top: q.top + scrollY + (i + .5) / t * (q.height - innerHeight), behavior: doux ? 'smooth' : 'instant' }); } };
    /* au clavier, un élément d'un autre palier qui reçoit le focus fait avancer jusqu'à lui */
    L.forEach((l, i) => l.addEventListener('focusin', () => { if (r.pas && i !== r.i) r.aller(i, false); }));
    r.dire(0); addEventListener('resize', r.regle, { passive: true }); setTimeout(r.regle); r.regle(); return r;
  };
  const etage = paliers('#competences', .8), route = paliers('#parcours');
  {   /* le parcours : un seul grand nombre, dont le dernier chiffre tourne. Les dates complètes restent dans la liste pour les lecteurs d'écran. */
    const an = document.createElement('p'); an.className = 'rt-y'; an.setAttribute('aria-hidden', 'true'); an.innerHTML = '202<span class="rt-c"><span>' + Array.from({ length: 10 }, (_, i) => '<i>' + i + '</i>').join('') + '</span></span><small></small>'; route.s.querySelector('.rt').before(an);
    const met = i => { const t = (route.s.querySelectorAll('.rt-a')[i]?.textContent || '').split(/\s*[–-]\s*/); an.style.setProperty('--c', (t[0] || '2022').slice(-1)); const s = an.querySelector('small'); if (t[1]) s.textContent = '– ' + t[1]; s.classList.toggle('la', !!t[1]); }, dire = route.dire;
    route.dire = i => { const n = i !== route.i; dire(i); if (n) met(i); }; met(0); setTimeout(() => met(Math.max(0, route.i))); A.onLang && A.onLang(() => met(Math.max(0, route.i)));
  }
  {
    const details = () => route.s.querySelectorAll('details').forEach(d => { const k = d.dataset.d, C = window.CONTENT; d.querySelector('ul').replaceChildren(...(k === 'm' ? C.sems.flatMap(x => x.mods.map(m => A.L(m[2]))) : A.L(C.experiences[k].pts)).map(t => { const e = document.createElement('li'); e.textContent = t; return e; })); });
    details(); A.onLang && A.onLang(details);
  }
  if (!calme()) { const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }), { threshold: .12 }); document.querySelectorAll('.dz-t').forEach(e => { e.classList.add('at'); io.observe(e); }); }
  const gl = window.VOL && VOL.ok && cv.getContext('webgl', { alpha: false, antialias: true, depth: true, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('OES_element_index_uint')) return plat();

  /* ---------- le relief : la même fonction ici (caméra, objets) et dans les nuanceurs (image) ---------- */
  const fr = x => x - Math.floor(x), S = Math.sin, ss = (a, b, x) => lisse(clamp((x - a) / (b - a)));
  const chemin = z => 7 * S(z * .019) + 3 * S(z * .043 + 1), cote = z => -62 + 13 * S(z * .012 + .6) + 5 * S(z * .033);
  const dn = (u, r) => { const t = fr(u); return t < r ? Math.pow(t / r, 1.7) : Math.pow((1 - t) / (1 - r), 1.5); };
  const MAC = [chemin(-414), -414.8, 2.06];   /* la place du Mac : x, z et hauteur du sable, aplani tout autour */
  /* écran large : l'iPhone est à droite du Mac ; écran vertical : il est devant, et le Mac prend toute la largeur */
  let devant = false; const PLAT = [...MAC], TAS = [0, 0], TEL = [0, 0, 0], range = d => { devant = d; PLAT[1] = MAC[1] + (d ? 5.2 : 0); TEL.splice(0, 3, MAC[0] + (d ? 2.55 : 9.6), d ? -399.4 : -410.6, d ? .16 : -.12); TAS[0] = TEL[0] - (d ? 1.1 : .5); TAS[1] = TEL[1] - 5.3; }; range(false);
  const tas = (x, z) => .85 * Math.exp(-((x - TAS[0]) ** 2 + (z - TAS[1]) ** 2) / 3.6);   /* l'iPhone couché y pose la tête */
  const PLACE = 1.9;   /* hauteur du sable là où s'écrit le nom */
  const terre = (x, z) => {
    const u = (x * .8 + z * .42) / 52 + S(z * .021 + 1.3) * .3 + S(z * .053 + x * .017) * .12, a = .55 + .45 * S(Math.floor(u) * 2.7 + z * .017 + .5), v = (x * .35 - z * .94) / 21 + .35 * S(x * .06 + 1) + .2 * S(z * .08);
    const c = x - cote(z); let h = 7.5 * a * dn(u, .72) + 1.5 * (.5 + .5 * S(Math.floor(v) * 1.9 + x * .05)) * dn(v, .68); h *= mix(.2, 1, ss(3, 28, Math.abs(x - chemin(z)))); const land=h*ss(4,44,c)+clamp(c*.06,-2,1.6);
    if(z > -30)return mix(PLACE, land, ss(15, 34, Math.hypot(x, (z - 4) * 1.25)));
    if(z < -798)return mix(land,-1,ss(798,815,-z));
    return Math.abs(z - PLAT[1]) < 22 ? mix(MAC[2], land, ss(13.4, 22, Math.hypot(x - PLAT[0], z - PLAT[1]))) : land;
  };
  /* le sable qui gonfle sous le portrait de l'ouverture : centre, hauteur, 1/largeur */
  const B0 = [0, .5, 0, .17], butte = (x, z) => { const a = (x - B0[0]) * B0[3], b = (z - B0[1]) * B0[3] * 1.7, q = a * a + b * b; return q > 9 ? 0 : B0[2] * Math.exp(-q) * (1 + .11 * S(x * 1.3 + .7 + z * .4) + .06 * S(x * 2.9 - z * 2.1)); };
  const sol = (x, z) => terre(x, z) + (Math.abs(z - TAS[1]) < 8 ? tas(x, z) : B0[2] > 0 && z > -30 ? butte(x, z) : 0);
  const REL = `
  uniform vec3 MACS;uniform vec2 TAS;
  float tas(vec2 p){vec2 g=p-TAS;return .85*exp(-dot(g,g)/3.6);}
  uniform vec4 bu;float butte(vec2 p){vec2 g=(p-bu.xy)*bu.w*vec2(1.,1.7);float q=dot(g,g);return q>9.?0.:bu.z*exp(-q)*(1.+.11*sin(p.x*1.3+.7+p.y*.4)+.06*sin(p.x*2.9-p.y*2.1));}
  float chemin(float z){return 7.*sin(z*.019)+3.*sin(z*.043+1.);}
  float cote(float z){return -62.+13.*sin(z*.012+.6)+5.*sin(z*.033);}
  float dn(float u,float r){float t=fract(u);return t<r?pow(max(t/r,1e-4),1.7):pow(max((1.-t)/(1.-r),1e-4),1.5);}
  float sol(vec2 p){float x=p.x,z=p.y,u=(x*.8+z*.42)/52.+sin(z*.021+1.3)*.3+sin(z*.053+x*.017)*.12,a=.55+.45*sin(floor(u)*2.7+z*.017+.5),v=(x*.35-z*.94)/21.+.35*sin(x*.06+1.)+.2*sin(z*.08),c=x-cote(z);
    float h=7.5*a*dn(u,.72)+1.5*(.5+.5*sin(floor(v)*1.9+x*.05))*dn(v,.68);h*=mix(.2,1.,smoothstep(3.,28.,abs(x-chemin(z))));float land=h*smoothstep(4.,44.,c)+clamp(c*.06,-2.,1.6);
    if(z> -30.){land=mix(${PLACE},land,smoothstep(15.,34.,length(vec2(x,(z-4.)*1.25))));return bu.z>0.?land+butte(p):land;}
    if(z< -798.)return mix(land,-1.,smoothstep(798.,815.,-z));
    return abs(z-MACS.y)<22.?mix(MACS.z,land,smoothstep(13.4,22.,length(p-MACS.xy)))+tas(p):land;}`;
  /* Le relief en p, plus ses deux pentes prises de part et d'autre (±e). Les sinus sont partagés, leurs variations viennent
     des cosinus : même image que cinq appels à sol(), pour moins de la moitié du travail. */
  const REL3 = `
  float dune(float a,float b,float u,float v,float r,float c){return (7.5*a*dn(u,.72)+b*dn(v,.68))*mix(.2,1.,smoothstep(3.,28.,abs(r)))*smoothstep(4.,44.,c)+clamp(c*.06,-2.,1.6);}
  float piste;   /* distance signée au chemin */
  vec3 sol3(vec2 p,float e){float x=p.x,z=p.y;
    vec2 k=vec2(z*.021+1.3,z*.053+x*.017),sk=sin(k),ck=cos(k),q=vec2(x*.06+1.,z*.08),sq=sin(q),cq=cos(q);
    vec4 w=vec4(z*.019,z*.043+1.,z*.012+.6,z*.033),sw=sin(w),cw=cos(w);
    float u=(x*.8+z*.42)/52.+sk.x*.3+sk.y*.12,v=(x*.35-z*.94)/21.+.35*sq.x+.2*sq.y;
    vec2 du=vec2(.8/52.+ck.y*.00204,.42/52.+ck.x*.0063+ck.y*.00636)*e,dv=vec2(.35/21.+cq.x*.021,-.94/21.+cq.y*.016)*e;
    float ia=floor(u)*2.7+z*.017+.5,ib=floor(v)*1.9+x*.05,a=.55+.45*sin(ia),b=.75+.75*sin(ib);
    float r=x-7.*sw.x-3.*sw.y;piste=r;float rz=r-(.133*cw.x+.129*cw.y)*e,c=x+62.-13.*sw.z-5.*sw.w,cz=c-(.156*cw.z+.165*cw.w)*e;
    float bx=.0375*cos(ib)*e,az=.00765*cos(ia)*e,h=dune(a,b,u,v,r,c);
    vec4 k4=vec4(dune(a,b+bx,u+du.x,v+dv.x,r+e,c+e),dune(a,b-bx,u-du.x,v-dv.x,r-e,c-e),dune(a+az,b,u+du.y,v+dv.y,rz,cz),dune(a-az,b,u-du.y,v-dv.y,2.*r-rz,2.*c-cz));
    if(z< -798.){vec3 m=smoothstep(vec3(798.),vec3(815.),vec3(-z,-z-e,-z+e));h=mix(h,-1.,m.x);k4=mix(k4,vec4(-1.),m.xxyz);}
    if(abs(z-MACS.y)<23.){vec2 g=p-MACS.xy,o=vec2(e,0.);vec4 m=smoothstep(vec4(13.4),vec4(22.),vec4(length(g+o),length(g-o),length(g+o.yx),length(g-o.yx)));h=mix(MACS.z,h,smoothstep(13.4,22.,length(g)));k4=mix(vec4(MACS.z),k4,m)+vec4(tas(p+o),tas(p-o),tas(p+o.yx),tas(p-o.yx));h+=tas(p);}
    if(z> -31.){vec2 g=vec2(x,(z-4.)*1.25),o=vec2(e,0.),o2=vec2(0.,e*1.25);h=mix(${PLACE},h,smoothstep(15.,34.,length(g)));k4=mix(vec4(${PLACE}),k4,smoothstep(vec4(15.),vec4(34.),vec4(length(g+o),length(g-o),length(g+o2),length(g-o2))));}
    if(bu.z>0.&&z> -30.){vec2 o=vec2(e,0.);h+=butte(p);k4+=vec4(butte(p+o),butte(p-o),butte(p+o.yx),butte(p-o.yx));}
    return h+vec3(0.,k4.x-k4.y,k4.z-k4.w)*.5;}`;
  const LUM = [-.60, .27, -.75];   /* la lune : basse, devant, du côté de l'océan */
  const COM = `precision highp float;uniform float T,J,city;uniform vec3 C;uniform vec4 Lc;
  const vec3 L=vec3(${LUM.map(v => (v / Math.hypot(...LUM)).toFixed(4)).join()});
  float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
  vec3 ciel(vec3 d){float y=max(d.y,0.),m=max(dot(d,Lc.xyz),0.);
    vec3 n=mix(vec3(.030,.066,.175),vec3(.003,.005,.013),pow(y,.42))+Lc.w*(vec3(.10,.19,.46)*pow(m,5.)*.50+vec3(.34,.50,.95)*(pow(m,60.)*.13+pow(m,520.)*.16));
    vec3 j=mix(vec3(.93,.955,1.),vec3(.66,.78,.98),pow(y,.6))+vec3(.10)*pow(m,10.);float angle=atan(d.x,-d.z),star=ha(floor(vec2(angle,y)*480.));
    float night=1.-smoothstep(17.,65.,abs(C.z+660.));
    n+=vec3(.65,.8,1.)*smoothstep(.9983,1.,star)*smoothstep(.01,.2,y)*(.35+.65*night);
    if(night>.001){
      float arc=y-.16-.11*sin(4.*angle+.26*T)-.04*sin(9.*angle-.16*T);
      n+=night*vec3(.055,.22,.95)*(.17*exp(-abs(arc)*11.)+.09*exp(-abs(arc-.045)*60.)+.05*exp(-abs(arc+.03)*90.));
    }
    float bay=smoothstep(763.,809.,-C.z);
    if(bay>.001){
      float dawn=exp(-abs(y-.036)*9.);
      n+=bay*vec3(.036,.14,.44)*dawn*(.38+.85*city);
      float moon=length(vec2(angle+.118,y-.262));
      n+=bay*vec3(.24,.47,1.)*(.33*exp(-moon*11.)+.26*exp(-moon*47.));
    }
    return mix(n,j,J);}
  vec3 brume(vec3 d){float m=max(dot(normalize(d),Lc.xyz),0.),y=0.;
    vec3 n=vec3(.030,.066,.175)+Lc.w*(vec3(.10,.19,.46)*pow(m,5.)*.50+vec3(.34,.50,.95)*pow(m,60.)*.13);
    float night=1.-smoothstep(17.,65.,abs(C.z+660.)),bay=smoothstep(763.,809.,-C.z);
    if(night+bay>.001){float angle=atan(d.x,-d.z);
      float arc=y-.16-.11*sin(4.*angle+.26*T)-.04*sin(9.*angle-.16*T);
      n+=night*vec3(.055,.22,.95)*(.17*exp(-abs(arc)*11.)+.09*exp(-abs(arc-.045)*60.)+.05*exp(-abs(arc+.03)*90.));
      float moon=length(vec2(angle+.118,-.262));
      n+=bay*(vec3(.036,.14,.44)*.723*(.38+.85*city)+vec3(.24,.47,1.)*(.33*exp(-moon*11.)+.26*exp(-moon*47.)));}
    return mix(n,vec3(.93,.955,1.)+vec3(.10)*pow(m,10.),J);}`;

  /* ---------- nuanceurs ---------- */
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; };
  /* le sable qu'on remue : hauteur et pentes, écrites par remue() ; sr = coin et taille de la nappe */
  const NAPPE = `uniform sampler2D sa;uniform vec4 sr;uniform float carre;
  vec3 remue(vec2 p){vec2 q=(p-sr.xy)*sr.zw;if(sr.z<=0.||q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.)return vec3(0.);vec3 t=texture2D(sa,q).rgb*255.;return vec3((t.r-130.)/180.,(t.g-128.)/62.,(t.b-128.)/62.);}`;
  const SV = `${COM}${REL}${NAPPE}attribute vec2 g;uniform mat4 VP;uniform float Y,Ev;varying vec3 w;varying float om0;void main(){float az=Y+g.x*Ev;vec2 p=carre>.5?g:C.xz+vec2(sin(az),-cos(az))*g.y;float h=sol(p);if(carre>.5)h+=remue(p).x;w=vec3(p.x,max(h,0.),p.y);float o=1.,t=.9;for(int i=0;i<9;i++){vec3 q=vec3(p.x,h+.25,p.y)+L*t;o=min(o,1.+(q.y-sol(q.xz))*3.2/t);t*=1.55;}om0=smoothstep(.0,1.,o);gl_Position=VP*vec4(w,1.);}`;
  const SF = `${COM}${REL}${REL3}${NAPPE}varying vec3 w;varying float om0;uniform sampler2D water,tx,noiseMap;uniform float start;uniform vec4 pointe;uniform vec3 screen;uniform vec4 N;uniform float NK,F,P;uniform vec3 O;uniform vec4 lu[4];uniform vec3 qc[3],qu[3],qv[3];uniform vec2 qe[3],qn;uniform vec3 ecl,lte,volc,imp;uniform vec3 vol;uniform float couche;
  /* ce qui creuse le sable, vu de dessus : en rouge la profondeur, en bleu l'ombre des lettres debout */
  float plein;uniform vec2 nq;
  float txt(vec2 p){
    vec2 q=(p-N.xy)/N.zw+.5;plein=0.;
    /* la valeur s'éteint avant le bord du cadre : la carte graphique s'y trompe de niveau, et des pointillés apparaissaient */
    if(abs(q.x-.5)>.499||abs(q.y-.5)>.499)return 0.;
    vec2 bo=1.-smoothstep(vec2(.478),vec2(.498),abs(q-.5));vec2 m=texture2D(tx,q).rg;float v=max(m.r-.03,0.)*1.03*bo.x*bo.y;
    if(v<=0.)return 0.;
    plein=v;return v*NK*nq.x;
  }
  uniform float plie;   /* le fil passe au pied du portrait, pas à côté */
  float tete(){return mix(27.,.5,smoothstep(.02,.27,start));}
  float venu(float z){return z>.5?smoothstep(0.,.7,z-tete()):1.-smoothstep(0.,7.,.5-z-(start-.80)*330.);}
  float pas(vec2 p){
    float efface=1.-smoothstep(.015,.07,abs(remue(p).x));if(efface<=0.)return 0.;
    efface*=1.-smoothstep(-790.,-770.,p.y)*(1.-smoothstep(-596.,-584.,p.y));if(efface<=0.)return 0.;   /* pas de pas le long de la route */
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
    return efface*depth*(.84+.15*sin(i*7.7))*(start>=1.?1.:smoothstep(12.-(start-.58)*72.,14.-(start-.58)*72.,i));
  }
  /* le Mac est posé : distance au bord de son socle, et le sable qu'il a tassé puis repoussé autour de lui */
  float socle(vec2 p){vec2 k=p-qc[0].xz,q=abs(vec2(dot(k,normalize(qu[0].xz)),dot(k,normalize(qv[0].xz))))-qe[0]+.42;return length(max(q,0.))+min(max(q.x,q.y),0.)-.42;}
  float haut(vec2 p,float h,float n){if(n<=0.)return h;h-=.31*txt(p)*n;if(abs(piste-2.2)<2.3)h-=.084*pas(p)*n*P;float r=length(p-O.xy),q=r-(T-O.z)*17.;if(T-O.z<6.)h+=.55*exp(-q*q*.12)*exp(-(T-O.z)*1.1)*step(O.z,T)*n;return h;}
  void main(){vec2 p=w.xz;if(carre<.5&&sr.z>0.){vec2 q=(p-sr.xy)*sr.zw;if(q.x>.016&&q.y>.016&&q.x<.984&&q.y<.984)discard;}vec3 mo=remue(p);float bouge=smoothstep(.012,.07,abs(mo.x)+length(mo.yz)*.06);vec3 E=C-w;float d=length(E);E/=d;float e=mix(.035,.6,clamp(d/160.,0.,1.));vec3 rel=sol3(p,e);float hc=rel.x;vec3 c,S=brume(vec3(-E.x,0.,-E.z));
    if(hc<.02){ /* l'océan */
      float n1=sin(p.x*.9+T*.9+sin(p.y*.35)*2.)*.5+sin(p.y*1.3-T*1.2+p.x*.4)*.5,n2=sin(p.x*3.1-T*1.7+p.y*1.9)*.5+sin(p.y*4.3+T*2.1)*.5,f=1./(1.+d*.012);
      vec3 N3=normalize(vec3(n1*.09+n2*.07*f,1.,n1*.06-n2*.06*f)),R=reflect(-E,N3),baie=vec3(smoothstep(-800.,-808.,p.y));float sp=pow(max(dot(R,Lc.xyz),0.),90.)*(1.-baie.x),fr=.04+.96*pow(1.-max(dot(E,N3),0.),5.);
      c=mix(mix(vec3(.004,.010,.030),vec3(.10,.30,.78),J),ciel(R),fr*.85)+mix(vec3(.75,.86,1.),vec3(1.),J)*(sp*1.7+(1.-baie.x)*pow(max(dot(R,Lc.xyz),0.),14.)*smoothstep(.45,1.,sin(p.x*3.7+sin(p.y*2.3+T)*2.)*sin(p.y*4.9-T*1.3+sin(p.x*1.7)*2.))*.55*f);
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
          vec3 w1=texture2D(noiseMap,p*vec2(.047,.105)+vec2(.011,-.017)*T).rgb-.5,w2=texture2D(noiseMap,p*vec2(.19,.37)+vec2(-.023,.031)*T).rgb-.5,NL=normalize(vec3((w1.r*.34+w2.r*.26)*f+n1*.02,1.,(w1.b*.62+w2.g*.44)*f+n2*.03)),RL=reflect(-E,NL);
          const vec3 ML=vec3(-.1136,.2619,-.9584);float s=max(dot(RL,ML),0.);
          c+=(vec3(.62,.78,1.12)*smoothstep(.9950,.9996,s)*.62+vec3(.10,.22,.60)*pow(s,70.)*.42)*mix(.22,1.,smoothstep(-872.,-846.,p.y))*mix(1.,.30,J);
        }
      }
      float ripple=.5+.5*sin(26.*p.y+1.6*sin(p.x*1.8)+T*1.8);
      c+=vec3(.045,.15,.31)*pow(ripple,6.)*(.24+.18*n1+.16*n2)*f;
      float ec=smoothstep(-.50,.02,hc),m=sin(hc*22.+T*1.1+sin(p.y*.22)*1.6);c+=mix(vec3(.42,.52,.72),vec3(.55),J)*ec*smoothstep(.35,1.,m)*(.7+.3*n2);
    }else{
      float near=1.-smoothstep(8.,46.,d),nn=1.-smoothstep(60.,130.,d);
      float a=haut(p,hc,nn),eau=plein;vec3 n=vec3(a-haut(p+vec2(e,0.),rel.y,nn),e,a-haut(p+vec2(0.,e),rel.z,nn))*2.;n.xz-=mo.yz*e*2.;
      // Différentes échelles de sable, dans les coordonnées du monde.
      vec2 uv=p*mat2(.87,-.49,.49,.87);
      vec3 cloud=texture2D(noiseMap,uv/84.).rgb-.5;
      vec3 fleck=texture2D(noiseMap,uv/12.).rgb-.5;
      vec3 grain=texture2D(noiseMap,uv/5.1).rgb-.5;
      float g=grain.r+.5,g2=grain.b+.5;
      float ridge=uv.x*11.7+2.7*sin(uv.y*.57)+cloud.g*6.+fleck.g*.57+1.2*sin(uv.x*1.7+uv.y);
      float rp=(sin(ridge)+.34*sin(2.*ridge+.8))*(.38+.52*cloud.b+.20*sin(uv.y*2.6+cloud.g));
      n.xz+=vec2(.87,.49)*rp*e*.20*near*(1.-.85*bouge);
      n.xz+=(grain.rb*.39+fleck.rb*.21+cloud.rb*.09)*e*(1.-smoothstep(10.,52.,d));n=normalize(n);
      float df=max(dot(n,L),0.),om=om0;
      if(carre>.5){float o=0.,pe=L.y/length(L.xz);vec2 di=normalize(L.xz);for(int i=1;i<7;i++){float t=float(i)*float(i)*.045+.06;o=max(o,(remue(p+di*t).x-mo.x-pe*t)/(.035+t*.05));}om*=1.-.85*clamp(o,0.,1.);}   /* les bourrelets font de l'ombre */
      float pres=0.;
      if(qn.x>0.&&length(p-qc[0].xz)<46.){vec3 g=vec3(p.x,w.y,p.y);
        for(int i=0;i<3;i++){vec3 m=cross(qu[i],qv[i]);float a=dot(L,m);if(abs(a)<.03)continue;float t=dot(qc[i]-g,m)/a;if(t<=0.)continue;vec3 k=g+L*t-qc[i];vec2 q=abs(vec2(dot(k,qu[i]),dot(k,qv[i])))-qe[i]+.42;float s=i>1?.10+t*.20:.05+t*.05;om*=1.-qn.x*(i>1?.66:.80)*(1.-smoothstep(-s,s,length(max(q,0.))+min(max(q.x,q.y),0.)-.42))*(1.-smoothstep(12.,40.,t));}
        vec3 k=g-qc[0],m=cross(qv[0],qu[0]);vec2 q=abs(vec2(dot(k,qu[0]),dot(k,qv[0])))-qe[0]+.42;float d=max(length(max(q,0.))-.42,0.),v=max(-dot(k,m),0.);pres=qn.x*(.78*exp(-d*5.5/(1.+3.*v))+.22*exp(-d*.7))/(1.+1.3*v);if(couche>0.){k=g-qc[2];m=cross(qv[2],qu[2]);q=abs(vec2(dot(k,qu[2]),dot(k,qv[2])))-qe[2]+.42;d=max(length(max(q,0.))-.42,0.);v=max(dot(k,m)-.415,0.);pres=max(pres,qn.x*couche*(.80*exp(-d*4.5/(1.+2.5*v))+.20*exp(-d*.8))/(1.+1.2*v));}}   /* l'iPhone couché touche le sable */
      if(NK>.01){vec2 q=(p-N.xy)/N.zw+.5;if(abs(q.x-.5)<.499&&abs(q.y-.5)<.499)om*=1.-.88*NK*nq.y*texture2D(tx,q).b;}
      float rim=pow(1.-max(dot(n,E),0.),3.);
      float lu2=pow(df,1.12)*om;vec3 nuit=vec3(.0075,.0125,.031)*(.55+1.1*n.y)+mix(vec3(.74,.90,1.35),vec3(1.30,1.36,1.46),lu2)*lu2*1.02+vec3(.05,.10,.26)*rim*.6;nuit=nuit/(1.+nuit*.32)*(1.-.40*qn.x);
      vec3 clair=mix(vec3(.60,.665,.80),vec3(.985,.988,1.),clamp(pow(df,.62)*1.25,0.,1.)*mix(.35,1.,om));c=mix(nuit,clair,J);c*=1.-pres*mix(.86,.62,J);c*=1.-.30*clamp(-mo.x*5.,0.,1.);
      if(ecl.z>0.){vec3 k=qc[1]-vec3(p.x,w.y,p.y);float q=dot(k,k);k/=sqrt(q);c+=ecl*max(-dot(k,cross(qu[1],qv[1])),0.)*(.22+.78*max(dot(n,k),0.))*95./(q+26.)*(.62+.76*g2*g)*(1.-.8*pres)*mix(1.,.16,J);}   /* l'écran éclaire le sable devant lui */
      if(volc.z>0.){vec3 k=vol-vec3(p.x,w.y,p.y);float q=dot(k,k);c+=volc*(.30+.70*max(dot(n,k)/sqrt(q),0.))*9./(q+5.)*(.55+.9*g2*g)*(1.-.6*pres)*mix(1.,.16,J);}   /* l'application qui vole éclaire le sable sous elle */
      if(lte.z>0.){vec3 k=qc[2]-vec3(p.x,w.y,p.y),m=cross(qu[2],qv[2]);float d=length(vec3(max(abs(dot(k,qu[2]))-qe[2].x,0.),max(abs(dot(k,qv[2]))-qe[2].y,0.),dot(k,m)));c+=lte*(.34+.95*max(-dot(k/max(length(k),.01),m),0.))*exp(-d*.40)*(.60+.80*g2*g)*(1.-.45*pres)*mix(1.,.14,J);}   /* l'iPhone allumé aussi, tout autour de lui */
      c*=1.+near*(grain.g*.21+fleck.b*.12+cloud.g*.14);
      float et=step(.9972,ha(floor(p*34.)))*(1.-smoothstep(4.,30.,d));c+=et*df*om*mix(vec3(.8,.9,1.2),vec3(.2),J)*(.5+.5*sin(T*2.+g*40.));
      if(lu[0].w>0.)for(int i=0;i<4;i++){vec4 l=lu[i];if(l.w<=0.)break;vec2 v=l.xy-p;float r2=dot(v,v);c+=vec3(.42,.55,1.)*l.w*(.55+.45*g2)/(1.+r2/(l.z*l.z)*3.2)*max(n.y,0.)*mix(1.,.10,J);}
      if(pointe.z>0.){vec2 v=pointe.xy-p;float r2=dot(v,v),k=max(dot(n,normalize(vec3(v.x,.85,v.y))),0.);
        c+=pointe.z*(vec3(.16,.42,1.15)*k*k*1.5/(1.+r2*.42)*(1.-.62*J)+vec3(.75,.92,1.2)*exp(-r2*26.)*(1.-J));
}
      /* le fil bleu : il part du nom, une fois écrit */
      float route=smoothstep(-706.,-684.,p.y)*(1.-smoothstep(-600.,-583.,p.y));
      if(abs(piste)<10.){float thread=piste+plie*exp(-(p.y-.5)*(p.y-.5)*.011)-(.28*sin(p.y*.32+T*.25)+.18*sin(p.y*.64-T*.12))*(1.-route);
      float x=abs(thread),wd=.04+d*.0013+route*.025,on=P*(1.-.80*smoothstep(.03,.16,mo.x))*smoothstep(F-1.,F+1.5,p.y)*(start>=1.?1.:venu(p.y))*(1.-smoothstep(8.,26.,p.y)*step(.30,start)),im=exp(-pow(abs(fract((p.y+T*13.)/46.)*46.-23.),2.)*.05)+(start<.34?2.4*exp(-pow((p.y-tete())*.55,2.))*(1.-smoothstep(.27,.34,start)):0.)+imp.y*1.5*exp(-pow((p.y-imp.x)*.42,2.));
      if(qn.y>0.){float bat=exp(-pow(fract((MACS.y+5.6+T*13.)/46.)*46.-23.,2.)*.035)*.55+imp.z;c+=vec3(.10,.32,1.)*bat*qn.y*exp(-max(socle(p),0.)*1.5-abs(piste)*.42)*mix(.9,.35,J);}   /* à chaque impulsion reçue, le pied du Mac s'éclaire */
      float road=route*(1.-smoothstep(2.1,2.42,x));
      c=mix(c,mix(vec3(.006,.013,.036)+ciel(reflect(-E,vec3(0.,1.,0.)))*.16,vec3(.30,.36,.48),J)*(.94+.12*grain.g),road*.93);   /* asphalte noir, à peine mouillé */
      c+=route*mix(vec3(.16,.42,1.),vec3(-.35,-.20,.10),J)*(exp(-pow((x-2.15)/(.022+d*.0011),2.))*.95+exp(-abs(x-2.15)*7.)*.10);
      c+=on*(mix(vec3(.10,.30,.95),vec3(.17,.30,.62)+vec3(.10,.07,0.)*im,route)*(exp(-x*x/(wd*wd))*(1.2+mix(2.2,.75,route)*im)+.10*exp(-x*.8)*(.5+2.*im)))*mix(1.,.55,J);if(J>.5)c=mix(c,vec3(.12,.36,.93),on*exp(-x*x/(wd*wd*1.6)));}
    }
    float fg=1.-exp(-pow(d*.0062,1.35));c=mix(c,S,fg);c+=(ha(gl_FragCoord.xy+fract(T))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
  const CV = `attribute vec2 g;varying vec2 u;void main(){u=g;gl_Position=vec4(g,.9999,1.);}`;
  const CF = `${COM}varying vec2 u;uniform mat4 VI;uniform sampler2D noiseMap;uniform vec4 V,lune;
    float mers(vec2 p){return texture2D(noiseMap,p*.0062+.137).r*.58+texture2D(noiseMap,p*.0150+.41).g*.27+texture2D(noiseMap,p*.040+.7).b*.15;}
    void main(){vec4 a=VI*vec4(u,1.,1.);vec3 d=normalize(a.xyz/a.w-C);vec3 c=ciel(d);
    if(lune.w>.001){vec2 q=(u-lune.xy)*vec2(lune.z,1.)/abs(V.x);float r=length(q);if(r<1.06){   /* V.x : rayon ; sphère éclairée presque de face */
      float z=sqrt(max(1.-r*r,0.)),m=mers(q/(.55+.45*z)*1.45),k=mix(.66,1.,smoothstep(.30,.62,m))*(.95+.10*texture2D(noiseMap,q*.12).g);
      vec2 a=q-vec2(.20,-.52),b=q-vec2(-.34,.10);k+=.16*exp(-dot(a,a)*90.)+.07*exp(-dot(a,a)*7.)+.10*exp(-dot(b,b)*130.);
      vec3 l=vec3(.84,.90,1.)*k*(.60+.46*pow(z,.55))*(.80+.24*dot(normalize(vec3(q,z+.001)),normalize(vec3(-.5,.35,.8))));c=mix(c,mix(l,vec3(.97,.985,1.),J*.75),(1.-smoothstep(1.-V.w,1.+V.w,r))*lune.w*mix(1.,.5,J));}c+=vec3(.30,.46,.95)*V.y*lune.w*(1.-J)*(.30*exp(-max(r-1.,0.)*1.5)+.10*exp(-max(r-1.,0.)*.35));}
    c+=(ha(gl_FragCoord.xy+fract(T))-.5)*.014;gl_FragColor=vec4(c,1.);}`;
  const GV = `${COM}${REL}attribute vec4 g;uniform mat4 VP;uniform float X,B;uniform vec4 Q,Z;varying float al,te;void main(){vec3 w;float gros=1.+g.z;te=0.;
    if(B<.5){vec2 b=vec2(74.,74.),s=g.xy*b+vec2(-6.2,3.1)*(T*(.55+g.z*.8)+X);vec2 p=C.xz+mod(s-C.xz,b)-b*.5;p.y-=26.;float h=sol(p);float k=fract(g.w+T*.12);w=vec3(p.x,max(h,0.)+.05+g.z*g.z*2.6*sin(k*3.14159),p.y);al=step(.03,h)*sin(k*3.14159)*(.16+.5*g.z*g.z);}
    else if(B<1.5){float k=fract(g.w+T*(.25+.3*g.x)),a=g.y*6.2832;vec2 o=vec2(cos(a),sin(a))*Q.z*(.25+.95*g.x);w=vec3(Q.x+o.x,0.,Q.y+o.y);w.y=sol(w.xz)+Q.w*(1.-k*k)*g.z;w.xz+=vec2(-1.6,.8)*k*g.x;al=Z.x*(1.-k)*.9;}
    else if(B>8.5){w=g.xyz;al=g.w*.95;gros=.7+.9*fract(g.x*37.7);}   /* les grains qui glissent, suivis un par un */
    else if(B>7.5){ /* le Mac touche le sable : des grains jaillissent de ses quatre bords, puis la poussière retombe */
      float a=Z.x,t=g.y*6.2832;vec2 d=vec2(cos(t),sin(t)),b=Z.w>.5?d*min(6.5/max(abs(d.x),.001),4.6/max(abs(d.y),.001)):d*min(1.9/max(abs(d.x),.001),3.9/max(abs(d.y),.001)),v=normalize(b*vec2(.55,1.)+(g.zw-.5)*2.);bool nue=g.x>.86;
      b+=v*(nue?2.6+3.4*g.z:.6+5.2*g.z*g.z)*(1.-exp(-a*(nue?1.5:2.6)));w=vec3(Q.x+Q.z*b.x+Q.w*b.y,0.,Q.y-Q.w*b.x+Q.z*b.y);float y=nue?.25+(.5+1.5*g.w)*(1.-exp(-a*1.3)):(1.2+5.4*g.w*(1.-.5*g.z))*a-6.4*a*a;w.y=sol(w.xz)+max(y,0.);w.xz+=vec2(.7,-.2)*a*a*.5;
      al=Z.z*(nue?.026*smoothstep(0.,.10,a)*pow(max(1.-a/2.3,0.),1.6):step(0.,y)*.85);gros=nue?(80.+130.*(1.-exp(-a*1.7)))*mix(.55,1.,Z.w):.8+1.3*g.z;}
    else if(B<3.5){ /* le message s'envole : g = place dans le texte, deux hasards */
      float a=max(0.,Z.x*1.4-.12-g.x)*Z.z*(.75+.5*g.z);vec2 p=Q.xy+(g.xy-.5)*Q.zw;float h=sol(p);
      p+=vec2(sin(a*2.6+g.w*6.28)*a*.55+a*1.1,-a*a*3.2-a*.6*g.w);w=vec3(p.x,h+.08+a*a*(1.1+1.5*g.z)+sin(a*3.+g.w*9.)*.22*a,p.y);
      al=step(.001,a)*(1.-smoothstep(1.1,2.5,a))*.95;te=smoothstep(.1,1.2,a);gros=.8+g.w*.9;}
    else if(B<5.5){w=Q.xyz;al=Z.x;te=2.;} /* une étoile */
    else{w=vec3(Q.x+(g.x-.5)*Q.z,Q.y-(g.y-.5)*Q.w,Z.w);al=Z.x*step(g.z,Z.z);te=1.;} /* les traits de la constellation */
    gl_Position=VP*vec4(w,1.);gl_PointSize=B>7.5?min(Z.y*gros*26./gl_Position.w,Z.y*210.):B>4.5?(B>5.5?Z.y:Z.y*Q.w):min(Z.y*gros*26./gl_Position.w,Z.y*4.);}`;
  const GF = `precision highp float;uniform float J;varying float al,te;void main(){float r=length(gl_PointCoord-.5),a=te>1.5?al*(exp(-r*30.)*1.5+.40*exp(-r*9.))*(1.-smoothstep(.34,.5,r)):al*(1.-smoothstep(.1,.5,r));a=min(a,1.);gl_FragColor=vec4(mix(mix(vec3(.72,.82,1.),vec3(.42,.50,.66),J),mix(vec3(.70,.87,1.),vec3(.05,.25,.84),J),min(te,1.))*a,a*J);}`;
  /* L'ouverture : chaque grain porte un morceau de la vraie photo, puis un morceau du nom. Le sable ne montre que le regard, rongé par le vent ; il s'effondre,
     coule sur la dune et dresse les lettres. b = place dans la photo, sorte + 10 × ligne (0 visage, 1 emporté par le vent, 2 qui glisse, 3 resté dans le sol, 4 qui s'envole des lettres), usure ;
     c = place dans la ligne, en cadratins, et lumière (négative : pas de lettre) ; r = hasard. F = place du portrait, X et Y = ses axes, face à la caméra ; G = les lignes du nom ;
     E = montée, retombée, mouvement, battement ; K = du visage (0) au nom (1) ; S = grain du visage, points par unité, tangente, grain des lettres ; W = le vent, sur l'écran */
  const pxV = `${COM}${REL}precision highp sampler2D;attribute vec4 b,c;attribute vec3 r;uniform mat4 VP;uniform vec4 F,E,S,G[3];uniform vec3 X,Y;uniform vec2 B4[4];uniform float K;uniform sampler2D W;varying vec4 v;varying vec3 m;varying vec2 o;
    void main(){vec2 u=b.xy;float ran=floor(b.z*.1+.01),so=b.z-ran*10.,us=b.w,res=step(2.5,so);vec4 g=ran<.5?G[0]:ran<1.5?G[1]:G[2];
      vec2 ec=vec2(u.x-.5,.5-u.y)*F.w+(fract(r.yz*7.31)-.5)*S.x*.5;vec3 B=F.xyz+X*ec.x+Y*ec.y,N=c.w<0.?vec3(B.x,0.,F.z+1.):vec3(g.x+c.x*g.w,g.y+c.y*g.w,g.z+c.z*g.w),p=B;
      float gv=S.x*2.15*(1.-.40*us),gn=S.w*2.4*clamp(sqrt(g.w/max(E.z,.01)/3.4),.62,1.),sz=gv,vif=0.,let=0.,pose=1.;
      float j=clamp(K*1.72-.34*(1.-u.y)*(1.-res)-.16*res-.20*min(abs(N.x-F.x)*.06,1.)-.17*r.x,0.,1.);bool petit=res>.5&&so<3.5&&us>.5;if(petit)j=clamp((K-.44-.08*r.x-.05*(1.-u.x))*2.35,0.,1.);
      if(so>3.5){p=N;sz=gn*.62;let=1.;pose=0.;}
      else if(j>=1.){p=N;sz=c.w<0.?0.:gn;let=1.;pose=0.;}
      else if(j>0.){   /* il tombe, coule sur le sable, puis monte dans sa lettre */
        vec3 P0=petit?vec3(0.):res>.5?vec3(N.x+(r.y-.5)*9.,0.,N.z+1.+(r.z-.35)*8.):B;float a=clamp(j/.36,0.,1.),k=smoothstep(.20,.74,j),h=clamp((j-.60)/.40,0.,1.),l=1.-(1.-h)*(1.-h)*(1.-h),t=4.*k*(1.-k),an=r.y*6.283+j*8.;if(petit)P0.xz=mix(mix(B4[0],B4[1],u.x),mix(B4[2],B4[3],u.x),u.y);
        vec2 q=mix(P0.xz+vec2((r.y-.5)*3.,r.z*2.5)*a*a*(1.-res),N.xz,k)+vec2(cos(an),sin(an)*.8)*t*(.3+1.1*r.z);float so2=sol(q)+.04,y=mix(mix(P0.y,so2,a*a),so2,res)+t*(.08+1.5*r.x*r.x*r.x);
        p=vec3(q.x,mix(y,N.y,l),q.y);let=smoothstep(.80,1.,j);pose=(1.-smoothstep(.03,.24,j))*(1.-res);
        sz=mix(mix(gv,S.x*(.75+.6*r.x),smoothstep(0.,.18,j)),gn,let)*mix(1.,smoothstep(0.,.10,j),res);if(petit){sz*=mix(.50,1.,smoothstep(0.,.35,j));vif=.55*(1.-smoothstep(0.,.5,j));}if(c.w<0.)sz*=1.-smoothstep(.34,.46,j);vif=(1.-pose)*(1.-let)*step(.80,r.x)*.55;}
      else{
        if(res>.5)sz=0.;
        float i=clamp((E.x*1.5-.44*(1.-u.y)-.30*r.x*r.x-.22*us-.02)*2.,0.,1.);pose=smoothstep(.70,1.,i);
        if(i<1.){   /* il glisse vers le pied du fil, monte en tournant, puis prend sa place */
          float ra=2.+15.*pow(r.z,.7),an=r.y*6.283;vec2 a=vec2(F.x+cos(an)*ra*1.25,F.z+1.5+sin(an)*ra*.72);float gr=sol(a)+.04,e=i*i*(3.-2.*i),q=1.-e,ph=r.y*6.283+i*5.;
          vec3 c1=vec3(mix(a.x,F.x,.72),gr+.15+r.x*.5,mix(a.y,F.z+1.6,.7)),c2=vec3(mix(B.x,F.x,.35)+cos(ph)*(1.+2.6*r.x),mix(gr,B.y,.45)+r.y*1.5,F.z+1.2+sin(ph)*(1.+2.6*r.z));
          p=q*q*q*vec3(a.x,gr,a.y)+3.*q*q*e*c1+3.*q*e*e*c2+e*e*e*B;sz*=mix(S.x*(.62+.55*r.x)/gv,1.,pose)*smoothstep(0.,.10,i);vif=(1.-pose)*(1.-smoothstep(.0,.75,i))*step(.72,r.x);}}
      if(E.y>0.){   /* on descend : tout retombe en sable */
        float f=clamp((E.y*1.55-.55*r.x-.45*mix(u.y,.5,let))/.55,0.,1.),ff=f*f;p.x+=(r.y-.5)*ff*9.+ff*1.5*r.z;p.z+=(r.z-.25)*5.*ff;if(f>0.){float s=sol(p.xz);p.y=max(mix(p.y,s-.15,ff),s+.03);}
        sz*=mix(1.,.55,smoothstep(0.,.2,f))*(1.-smoothstep(.86,1.,f));pose*=1.-.85*smoothstep(.08,.6,f);}
      if(so>.5&&so<1.5||so>3.5){   /* le vent emporte quelques grains du bord */
        float q=fract(T*(.05+.07*r.x)+r.y);sz*=smoothstep(0.,.06,q)*(1.-q)*(so>3.5?smoothstep(.96,1.,K)*.8:step(.999,pose)*(1.-step(.001,K))*.75);p+=vec3(q*(1.5+(so>3.5?4.:7.)*r.z),q*(.2+1.7*r.x)+sin(q*7.+r.z*6.)*.25*q,(r.z-.3)*2.*q);vif+=.25*q;}
      else if(so>1.5&&so<2.5){float q=fract(T*(.10+.10*r.x)+r.y),s=sol(p.xz)+.03;p.z+=.1+.5*q;p.y=max(p.y-q*q*9.,s);sz*=.62*(1.-smoothstep(.8,1.,q))*smoothstep(0.,.05,q)*step(.999,pose)*(1.-step(.001,K));pose*=1.-smoothstep(0.,.25,q);}
      float cv=let*step(c.z,.012)*step(so,3.5)*smoothstep(.55,1.,(K*1.72-1.25-.20*min(abs(N.x-F.x)*.06,1.))/.27)*(1.-smoothstep(0.,.05,E.y)),vv=0.;
      if(E.z>0.){vec4 w=VP*vec4(p,1.);vec2 n=w.xy/w.w;if(w.w>0.&&abs(n.x)<1.&&abs(n.y)<1.){vec4 t=texture2D(W,n*.5+.5);vec2 D=(t.xy*255.-128.)/127.;D=sign(D)*D*D*.5;float l=length(D);vv=smoothstep(.010,.05,l);
        if(l>.0004){float q=w.w*S.z;vec2 d=D*(.25+1.7*r.x*r.x)+vec2(-D.y,D.x)*(r.y-.5)*1.2+vec2(sin(T*3.1+r.y*40.),cos(T*2.7+r.x*40.))*min(l,.1)*.13;p+=(X*d.x+Y*d.y)*q;p.y=max(p.y,${PLACE}+.02);p.z+=l*q*(.15+r.z);sz*=mix(1.,.60,min(l*11.,1.));vif+=min(l*6.,.5);}}}
      sz*=1.-cv*(1.-vv);gl_Position=VP*vec4(p,1.);float d=sz*S.y/gl_Position.w;gl_PointSize=d;if(d<.35)gl_Position=vec4(2.,2.,2.,1.);
      v=vec4(u,d*gl_Position.w/(S.y*F.w),pose*(1.-.80*us));m=vec3(r.z,vif,us);o=vec2(let,c.w);}`;
  const pxF = `precision highp float;uniform sampler2D tp;uniform vec4 E;uniform float J;varying vec4 v;varying vec3 m;varying vec2 o;
    vec3 peau(float x){float L=pow(x,1.12);return mix(mix(vec3(.010,.020,.058),vec3(1.,1.04,1.09),L)+vec3(-.030,.004,.030)*(1.-abs(L*2.-1.)),vec3(x)*vec3(.97,1.,1.06)+vec3(0.,.012,.05),J);}
    void main(){vec2 c=gl_PointCoord-.5;float gr=fract(sin(dot(floor(c*5.+2.5),vec2(12.99,78.23))+m.x*917.)*437.58);if(dot(c,c)>.25*mix(1.,.62+.55*gr,o.x))discard;vec2 u=v.xy+c*v.z;vec4 P=texture2D(tp,u);float a=mix(1.,P.a,smoothstep(.15,.5,v.w));if(a<.06)discard;
      float g=dot(c,vec2(-.55,-.80)),s=m.x-.5;   /* chaque grain est une petite boule éclairée d'en haut à gauche */
      vec3 co=mix(vec3(.30,.37,.55),vec3(.44,.52,.70),J)*(.62+.85*m.x)*(1.+g*1.1)+mix(vec3(.10,.34,1.05),vec3(.02,.14,.55),J)*m.y;
      if(v.w>.01){float d=(3.-texture2D(tp,u+vec2(-.005,-.003)).a-texture2D(tp,u+vec2(-.011,-.006)).a-texture2D(tp,u+vec2(-.019,-.010)).a)/3.,h=1.-texture2D(tp,u+vec2(.006,-.005)).a,r=clamp(d+h*.34,0.,1.);
        vec3 ph=peau(P.r)+mix(vec3(.20,.48,1.15),vec3(.05,.16,.5),J)*r*mix(.50,.32,J)*(.25+.75*smoothstep(0.,.6,r))*(1.+.7*E.w);
        co=mix(co,ph*(1.+g*.20+s*.11)+mix(vec3(.10,.26,.70),vec3(.0,.06,.26),J)*m.y*.45,min(v.w*1.15,1.));}
      if(o.x>.01){   /* dans une lettre, chaque point est un paquet de grains très fins, pas une bille */
        float q=clamp(o.y+(gr-.5)*.34+s*.16,0.,1.2);vec3 le=mix(mix(mix(vec3(.022,.038,.100),vec3(.33,.40,.63),smoothstep(0.,.55,q)),vec3(.82,.90,1.10),smoothstep(.50,1.15,q)),mix(mix(vec3(.05,.09,.24),vec3(.17,.25,.50),smoothstep(0.,.55,q)),vec3(.42,.53,.82),smoothstep(.55,1.15,q)),J)*(1.+g*.22)+mix(vec3(.10,.34,1.05),vec3(.02,.14,.55),J)*(m.y*.5+E.w*.35*smoothstep(.75,1.1,o.y));co=mix(co,le,o.x);}
      gl_FragColor=vec4(co,1.)*a;}`;
  /* Les lettres, sculptées comme des dunes : même sable et même lumière que le sol. R = taille de l'image (en cadratins), pied, hauteur des capitales ;
     l'image tl donne la pente, l'ombre et le contour. Les grains arrivent d'abord, puis le vent creuse les arêtes ; une main qui passe ouvre la lettre. */
  const leV = `attribute vec2 g;uniform mat4 VP;uniform vec4 G,R;varying vec2 u,w;varying vec3 s;void main(){u=vec2(g.x,1.-g.y);vec2 e=vec2((g.x-.5)*R.x,g.y*R.y-R.z);w=e*G.w;vec4 q=VP*vec4(G.x+w.x,G.y+w.y,G.z+.06,1.);gl_Position=q;s=vec3(q.xy,q.w);}`;
  const leF = `${COM}uniform sampler2D tl,W,noiseMap;uniform vec4 G,R,E;uniform float K,X0;varying vec2 u,w;varying vec3 s;
    void main(){vec4 m=texture2D(tl,u);if(m.a<.03)discard;
      vec3 f=texture2D(noiseMap,w/12.+G.z*.13).rgb-.5,g=texture2D(noiseMap,w/1.9+G.z*.31).rgb-.5,c0=texture2D(noiseMap,w/46.+.37).rgb-.5;float ha1=ha(floor(w*34.)+G.z),y=w.y/(R.w*G.w),ec=clamp(G.w/9.,.16,1.),xk=w.x/mix(.34,1.,ec),li=.04+.07*(1.+sin(xk*.83+G.z))*(1.+.6*sin(xk*2.1+1.3*G.z));
      float av=(K*1.72-1.25-.20*min(abs(G.x+w.x-X0)*.06,1.))/.27,a=smoothstep(0.,.22,av*1.55-ha1*.8-y*.5);
      a*=smoothstep(.30,.68,m.a+(ha1-.5)*.34+g.b*.55)*smoothstep(-.03,.06,w.y/ec-li-(ha1-.5)*.07)*(1.-smoothstep(ha1*.16,ha1*.16+.05,E.y));
      vec4 v=texture2D(W,s.xy/s.z*.5+.5);vec2 D=(v.xy*255.-128.)/127.;D*=D;a*=1.-smoothstep(.016,.06,length(D)*.5-ha1*.03);if(a<.02)discard;
      vec2 q=(m.xy*255.-128.)/127.;float cr=smoothstep(.25,1.,av),sous=smoothstep(-.10,.45,q.x-q.y*.8);vec3 n=vec3(q*mix(.25,1.,cr),0.);
      /* rides du vent sur la face claire, coulées sur la face à l'abri */
      vec2 k2=w/mix(.34,1.,ec);float rg=k2.y*10.5-k2.x*3.2+1.7*sin(k2.x*1.25+k2.y*.62+G.z)+.8*sin(k2.x*2.9-k2.y*1.6),am=.55+.45*sin(k2.x*.9+k2.y*.55+1.7*sin(k2.y*.5+G.z)),rp=sin(rg)+.34*sin(2.*rg+.8);n.xy+=vec2(-.25,.92)*rp*(.06+.24*am)*(1.-sous)*cr;
      float co=texture2D(noiseMap,vec2(w.x*.9+w.y*.72,(w.y-w.x*.8)*.07)/3.1).g-.5;n.xy+=vec2(.75,-.35)*co*1.0*sous*cr;
      n.xy+=g.rb*.10+(vec2(ha1,ha(floor(w*34.)+G.z+7.))-.5)*.26;float pied=1.-smoothstep(0.,.75*ec,w.y);n.y+=pied*.55;n=normalize(vec3(n.xy,.62));
      float df=max(dot(n,normalize(vec3(-.66,.56,.34))),0.),om=mix(1.,m.b,cr)*(1.-.30*pied),l=pow(df,1.12)*om;
      vec3 nu=vec3(.022,.042,.118)*(.95+.5*n.y-.3*n.x)+mix(vec3(.70,.86,1.30),vec3(1.24,1.31,1.44),l)*l*.98;nu/=1.+nu*.34;
      vec3 cl=mix(vec3(.085,.15,.37),vec3(.60,.71,.96),clamp(pow(df,.75)*1.15,0.,1.)*mix(.25,1.,om)),c=mix(nu,cl,J);c*=1.+g.g*.10+f.b*.06+c0.r*.08+(ha1-.5)*.20;
      vec3 so=mix(vec3(.155,.185,.285),vec3(.80,.85,.94),J)*(1.+(ha1-.5)*.2+f.b*.2);c=mix(c,so,pow(1.-smoothstep(0.,.85*ec,w.y-li*ec),2.)*.80);   /* le pied se fond dans la dune */
      c+=step(.994,ha(floor(w*27.)+3.))*df*om*mix(vec3(.5,.6,.85),vec3(.12),J)*(.5+.5*sin(T*2.+g.r*60.));   /* quelques grains qui brillent */
      c+=mix(vec3(.05,.20,.78),vec3(.0,.05,.22),J)*(.10+.9*E.w)*exp(-w.y*.55/ec)*(.35+.65*sous)*mix(1.,.5,J);   /* le fil bleu éclaire le pied */
      gl_FragColor=vec4(c,1.)*a;}`;
  /* l'ombre des lettres, posée dans le bleu de l'image du sable */
  const ecV = `attribute vec2 g;varying vec2 u;void main(){u=g*.5+.5;gl_Position=vec4(g,0.,1.);}`;
  const ecF = `precision mediump float;uniform sampler2D tx;varying vec2 u;void main(){gl_FragColor=vec4(0.,0.,texture2D(tx,u).r,1.);}`;
  const TV = `precision highp float;attribute vec3 p;attribute vec4 k;uniform mat4 VP;varying vec4 v;void main(){v=k;gl_Position=VP*vec4(p,1.);}`;
  const TF = `precision highp float;uniform float J;varying vec4 v;void main(){float a,h;if(v.w>.5){float r=dot(v.xy,v.xy);h=exp(-r*16.);a=(h*1.5+.38*exp(-r*4.))*(1.-smoothstep(.6,1.,r));}else{h=v.y*v.y*v.y;a=v.y*v.y*(1.-v.x*v.x);}
    a=min(a*v.z,1.);gl_FragColor=vec4(mix(mix(vec3(.13,.42,1.25),vec3(.92,.98,1.2),h),vec3(.05,.28,.92),J)*a,a*J);}`;
  /* les étages du Full-Stack : verre noir, lumière dans les bords. q = matière (0 face, 1 tranche, 2 écran, 3 serveur, 4 base), puis place */
  /* 9.2 : le Mac et l'iPhone, en vrais volumes. q = matière, numéro de touche, ombre du creux. L : couvercle (cos, sin), D : 0 socle, 1 couvercle, 2 iPhone */
  const MV = `precision highp float;attribute vec3 p,n,q;uniform mat4 VP;uniform mat3 A;uniform vec3 C;uniform vec4 O,L,ti,tv;varying vec3 w,o,l,m,g;varying vec2 k;void main(){vec3 a=p;float d=q.x==2.?dot(vec4(equal(vec4(q.y),ti)),tv):0.;a.y-=d*.036;k=vec2(q.x,d);l=p;m=n;
    vec3 v=vec3(a.x,a.y*L.x+a.z*L.y,a.z*L.x-a.y*L.y),u=vec3(n.x,n.y*L.x+n.z*L.y,n.z*L.x-n.y*L.y);w=O.xyz+A*v*O.w;o=A*u;g=(C-w)*A;gl_Position=VP*vec4(w,1.);}`;
  /* 9.3 : la lumière d'un studio, neutre : de grands panneaux blancs que l'aluminium sablé étale. r : rugosité */
  const MF = `precision highp float;uniform float J;uniform vec3 C,E,V3;uniform vec4 L;uniform sampler2D tx;varying vec3 w,o,l,m,g;varying vec2 k;
    float bo(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
    float pan(vec3 d,vec3 a,vec2 b,float s){float z=dot(d,a);vec3 u=normalize(vec3(a.z,0.,-a.x)),v=cross(a,u);vec2 q=abs(vec2(dot(d,u),dot(d,v))/max(z,.08))-b;return step(0.,z)*(1.-smoothstep(-s,s,q.x))*(1.-smoothstep(-s,s,q.y));}
    vec3 ciel(vec3 d,float r){float h=d.y,s=.05+r*1.1;vec3 c=mix(mix(vec3(.120,.126,.142),vec3(.215,.222,.238),smoothstep(-.35-r*.6,.10,h)),mix(vec3(.46,.48,.52),vec3(.88,.90,.94),smoothstep(-.6,.2,h)),J);
      c=mix(c,mix(vec3(.56,.575,.60),vec3(.80,.82,.86),J),smoothstep(.15,.95,h));float f=mix(1.,.20,J);
      c+=vec3(1.,.995,.985)*f*(pan(d,vec3(-.349,.598,-.722),vec2(1.15,.60),s)*1.02+pan(d,vec3(-.590,.492,.640),vec2(.55,.62),s)*1.0+pan(d,vec3(.190,-.330,.925),vec2(.95,.62),s)*.62);
      return c+vec3(.84,.92,1.)*f*(pan(d,vec3(.930,.186,.317),vec2(.13,.9),s*.6)*.95+pan(d,vec3(.60,.25,-.76),vec2(.30,.5),s)*.40);}
    float pl(float d,float p){return 1.-smoothstep(-p,p,d);}
    float dalles(vec2 p,vec2 b,float e,float z){return smoothstep(-e,e*z,bo(p,b,min(b.x,b.y)));}
    void main(){vec3 N=normalize(o),V=normalize(C-w),lo=normalize(m);if(dot(N,V)<0.&&L.z>.5)N=normalize(N-V*dot(N,V)*1.02);vec3 R=reflect(-V,N);float t=k.x,nv=max(dot(N,V),0.),F=pow(1.-nv,5.),D=length(C-w),e=D*.0006;
      vec3 al=vec3(.180,.196,.238);float me=1.,ru=.36,af=1.,creux=0.;vec3 em=vec3(0.);
      if(L.z<.5){                                                                      /* ---- le socle ---- */
        if(t<1.5&&lo.y>.9){vec2 a=l.xz;float pz=e/max(nv,.12);
          float d=bo(a-vec2(0.,7.20),vec2(2.84,1.785),.16);                                 /* le pavé tactile */
          al*=mix(1.035,1.,smoothstep(-e,e,d));af*=1.-min(.42,.008/pz)*(1.-smoothstep(.002,.002+pz*1.2,abs(d)));em+=vec3(.05,.055,.065)*pl(abs(d-.018)-.006,pz)*min(1.,.012/pz)*mix(1.,.4,J);
          float n=bo(a-vec2(0.,9.16),vec2(1.04,.075),.06);af*=1.-.50*(1.-smoothstep(-.05,.02,n));  /* l'encoche où l'on pose le doigt */
          al*=mix(vec3(mix(.40,.62,J)),mix(vec3(.66,.67,.70),vec3(1.44,1.43,1.39),J),pow(clamp(a.y/9.15,0.,1.),1.05));                                    /* le métal s'éclaircit de la charnière vers les mains */
          float cu=bo(a-vec2(0.,3.056),vec2(5.29,2.19),.125),ha=1.-smoothstep(.86,1.05,a.y);af*=1.-(.42-.42*ha)*pl(abs(cu-.012)-.010,pz);em+=vec3(.075,.085,.10)*ha*pl(abs(cu-.018)-.014,pz)*mix(1.,.5,J);}
        else if(t<1.5){float n=bo(vec2(l.x,l.y),vec2(1.04,.105),.10);if(lo.z>.4)af*=1.-(.30+.38*smoothstep(-.10,0.,l.y))*(1.-smoothstep(-.05,.02,n));af*=mix(.55,1.,smoothstep(-.50,-.12,l.y));}
        float a=V3.z,q=length(l.xz-V3.xy)-a*8.5,on=exp(-q*q*.9)*exp(-a*1.5)*step(0.,a);
        if(t>1.5&&t<2.5){al=vec3(.058,.061,.070);me=0.;ru=.62;af=smoothstep(-.060,-.010,l.y)*.92+.08;
          if(lo.y>.8){vec3 c=texture2D(tx,vec2(l.x/10.488+.5,(l.z-.917)/4.232*.80664),-.9).rgb;al=mix(al,vec3(.74),c);em=c*(vec3(.56,.57,.60)*(1.-J)+.16*J+vec3(.30,.42,.70)*on);}}
        if(t>2.5&&t<3.5){al=vec3(.012);me=0.;ru=.5;}
        if(t>3.5&&t<4.5){al=vec3(.205,.224,.268)*mix(1.0,1.75,clamp(l.z/5.2,0.,1.));me=.7;ru=.5;af=lo.y>.5?1.:.50;em=vec3(.16,.26,.50)*on;}   /* le fond du clavier est du même métal */
        if(t<1.5&&abs(lo.x)>.5&&lo.y<.5){vec2 a=vec2(l.z,l.y+.125);float p=e*1.1/max(nv,.25),trou=0.,bd=0.;    /* ---- les prises ---- */
          if(l.x<0.){vec2 b=a-vec2(1.42,0.);float d=bo(b,vec2(.372,.076),.075),q=pl(d,p);                /* MagSafe : une plaque en creux, une fente, cinq contacts */
            al=mix(al,vec3(.27,.30,.36),q);af*=1.-q*(.12+.62*smoothstep(-.010,.074,b.y));af*=1.-.60*pl(abs(d)-.005,p);bd=pl(abs(d+.004)-.005,p)*smoothstep(-.01,-.05,b.y);trou=pl(bo(b,vec2(.245,.032),.031),p);
            float u=min(bo(a-vec2(2.21,0.),vec2(.177,.057),.056),bo(a-vec2(2.85,0.),vec2(.177,.057),.056)),v=min(bo(a-vec2(2.21,-.004),vec2(.120,.012),.011),bo(a-vec2(2.85,-.004),vec2(.120,.012),.011));   /* deux Thunderbolt et leur languette */
            trou=max(trou,pl(u,p));bd=max(bd,pl(abs(u-.006)-.005,p)*smoothstep(.02,-.05,a.y));al=mix(al,vec3(.010,.011,.013),trou);al=mix(al,vec3(.085,.092,.108),pl(v,p));
            vec2 c=vec2(b.x-clamp(floor(b.x/.090+.5),-2.,2.)*.090,b.y);float s=pl(length(c)-.014,p);al=mix(al,vec3(.86,.80,.68),s);em+=vec3(.20,.185,.155)*s;}
          else{vec2 b=a-vec2(1.02,0.);float d=length(b)-.084;trou=pl(d,p);bd=pl(abs(d-.006)-.005,p)*smoothstep(.03,-.06,b.y);al=mix(al,vec3(.008,.009,.011),trou);em+=vec3(.045,.050,.060)*pl(abs(length(b)-.052)-.006,p)*smoothstep(.02,-.05,b.y);}
          me*=1.-trou;ru=mix(ru,.9,trou);creux=trou;em+=vec3(.20,.235,.30)*bd*mix(1.,.6,J);}}
      else if(L.z<1.5){                                                                /* ---- l'écran, côté métal ---- */
        if(t<1.5&&lo.z>-.3){float v=smoothstep(-e,e,bo(l.xy-vec2(0.,4.47),vec2(6.415,4.46),.37));al*=v;me=v;ru=mix(.35,ru,v);}
        float dos=1.-smoothstep(-.80,-.15,lo.z);if(dos>0.){vec2 u=vec2(-l.x,4.70-l.y)/2.105+.5;float po=smoothstep(.36,.64,texture2D(tx,vec2(clamp(u.x,.01,.99)*.09668,.80664+clamp(u.y,.01,.99)*.19336)).r);
          float hh=clamp(l.y/9.02,0.,1.);al=mix(al,vec3(.012),po);me*=1.-po;ru=mix(.42,.10,po);                     /* le dos, d'après la photo : clair en haut, sombre en bas, pomme noire et brillante */
          em=mix(mix(vec3(.108,.134,.166),vec3(.325,.345,.392),hh*(.55+.45*hh))*mix(.26,.42,J),mix(vec3(.90,.96,1.10)*mix(.012,.070,smoothstep(3.72,5.20,l.y)),vec3(mix(.022,.150,smoothstep(3.72,5.20,l.y))),J),po)*dos;}}
      else{                                                                            /* ---- l'iPhone 18 Pro Max noir, en millimètres, mesuré sur les photos de Seyid. s : vu de dos, depuis l'axe et le haut ; z : depuis la vitre ---- */
        const float U=21.081;vec2 s=vec2(-l.x,7.751-l.y)*U;float z=(-.004-l.z)*U,p=e*U/max(nv,.22),h=clamp(s.y/163.4,0.,1.);
        vec2 O1=s-vec2(-24.7,14.3),O2=s-vec2(-24.7,33.7),O3=s-vec2(-6.6,24.2);
        if(t<5.5){al=vec3(.078,.079,.084)*mix(1.15,.75,h);ru=.42;
          float an=pl(abs(abs(s.y-81.7)-65.85)-.8,p)*step(35.6,abs(s.x))*step(z,9.2);                                     /* les lignes d'antenne */
          al=mix(al,vec3(.060,.063,.066),an);me=1.-an;ru=mix(ru,.75,an);
          /* la lumière de studio de la photo, relevée millimètre par millimètre : flanc, arrondi du dos, congé et arête du plateau */
          vec2 nb=vec2(-lo.x,lo.y);float li=.5+.5*dot(nb/max(length(nb),.001),vec2(-.707,.707)),ar=-lo.z,hv=mix(1.25,.86,smoothstep(10.,140.,s.y))*(lo.y>0.?mix(1.,1.22,lo.y):mix(1.,.45,-lo.y));
          if(z<8.8){float f=.042+.090*smoothstep(.8,6.,z),a1=(ar-.74)/(ar>.74?.17:.40);f+=.215*exp(-a1*a1)*step(.0,ar);f+=.12*smoothstep(.15,.6,lo.z)*(1.-smoothstep(.93,.99,lo.z));em+=vec3(1.,1.,1.02)*f*hv*(1.-smoothstep(.80,.99,ar));float q=abs(abs(s.y-81.7)-65.85)-.8,aw=max(.10,p*.5);if(abs(s.x)>35.6){em=mix(em,em*.72+.062,an);em*=1.-.45*min(1.,.12/aw+.3)*exp(-q*q/(aw*aw));}}
          else if(ar<.995)em+=mix(.040,.235,smoothstep(.10,.85,li))*(1.-smoothstep(.80,1.,ar))*(.55+.45*smoothstep(11.2,9.,z));
          if(z>11.45){float dp=bo(vec2(s.x,s.y-24.6),vec2(34.2,19.8),8.),lw=max(.20,p*.62),x1=(dp+.26)/lw;vec2 dn=vec2(s.x,24.6-s.y)/vec2(34.2,19.8);float l2=.5+.5*dot(normalize(dn*dn*dn+1e-5),vec2(-.707,.707));
            em+=mix(.15,.36,l2)*exp(-x1*x1)*min(1.,.26/lw+.20);}   /* jamais plus fin qu'un pixel : pas de pointillés */
          if(lo.z>.9){float d=bo(vec2(s.x,s.y-81.7),vec2(37.55,80.25),11.35),v=pl(d,p);al=mix(al,vec3(.004),v);me*=1.-v;ru=mix(ru,.06,v);em+=vec3(.05)*pl(abs(d-.1)-.08,p);}   /* la vitre */
          if(abs(lo.x)>.7&&z<8.75){vec2 a=vec2(z-4.375,s.y);float d=9.;                                              /* les boutons : une fente nette tout autour */
            if(lo.x>0.){d=bo(a-vec2(0.,55.5),vec2(1.55,9.1),1.55);
              float d1=bo(a-vec2(0.,112.05),vec2(2.25,9.25),2.25),d2=bo(a-vec2(0.,112.05),vec2(1.42,8.68),1.42),cv=pl(d1,p),q=pl(d2,p),bas=clamp((a.y-102.8)/18.5,0.,1.);   /* Commande de l'appareil photo : une cuvette, une vitre */
              af*=1.-cv*(1.-q)*mix(.86,.52,smoothstep(.1,1.,bas)*smoothstep(-.5,2.,a.x));al=mix(al,vec3(.010),q);me*=1.-q;ru=mix(ru,.20,q);em+=vec3(.092,.094,.099)*q;em*=1.-cv*(1.-q)*mix(.80,.35,smoothstep(.1,1.,bas)*smoothstep(-.5,2.,a.x));{float fe=max(.09,p*.6),xa=d2/fe;em+=vec3(.16,.163,.17)*exp(-xa*xa)*min(1.,.10/fe+.2);}}
            else d=min(bo(a-vec2(0.,34.15),vec2(1.55,2.85),1.55),min(bo(a-vec2(0.,48.4),vec2(1.55,5.2),1.55),bo(a-vec2(0.,62.85),vec2(1.55,5.15),1.55)));
            float fe=max(.16,p*.55);af*=1.-.88*min(1.,.17/fe+.25)*pl(abs(d-.16)-fe,p*.6);em*=1.-.80*min(1.,.17/fe+.25)*pl(abs(d-.16)-fe,p*.6);}
          if(lo.y<-.7&&z<8.75){vec2 a=vec2(s.x,z-4.375);float d=bo(a,vec2(4.5,1.6),1.6),q=pl(d,p),v=pl(bo(a,vec2(3.3,.38),.3),p);                       /* la prise USB-C et les ouïes */
            vec2 b=vec2(abs(a.x)-clamp(floor((abs(a.x)-11.)/3.1+.5),0.,4.)*3.1-11.,a.y);q=max(q,pl(length(b)-.85,p));al=mix(al,vec3(.008),q);al=mix(al,vec3(.10),v);me*=1.-q;af*=1.-.5*q;}
          if(lo.z<-.55){float bp=bo(vec2(s.x,s.y-104.45),vec2(35.3,55.25),mix(6.5,9.6,smoothstep(70.,140.,s.y))),pan=pl(bp,p)*step(z,8.9),bd=abs(bp);
            vec2 u=vec2(s.x,s.y-97.6)/21.5+.5;float po=smoothstep(.36,.64,texture2D(tx,vec2(clamp(u.x,.01,.99)*.09668,.80664+clamp(u.y,.01,.99)*.19336)).r)*pan;
            float g1=(mix(1.,.56,smoothstep(-39.,16.,s.x))*mix(1.,.64,smoothstep(20.,150.,s.y))+.30*exp(-(s.x+39.)/3.5)*mix(1.,.45,h))*smoothstep(.72,.97,ar);                              /* la lumière vient d'en haut à gauche, comme sur la photo */
            em+=vec3(.128,.128,.134)*g1*(1.-.12*pan)*mix(1.,.90,J);al*=mix(.55,.35,pan);ru=mix(ru,.55,pan);
            af*=1.-.55*pl(bd-.10,p)*step(z,8.9);em*=1.-.30*pl(bd-.10,p)*step(z,8.9);
            al=mix(al,vec3(.02),po);me*=1.-po;ru=mix(ru,.14,po);em=mix(em,em+vec3(.052,.052,.056),po);
            if(z>11.3){                                                                                              /* le plateau : ombres des objectifs, flash, micro, LiDAR */
              vec2 om=vec2(1.1,1.3);float d=min(length(O1-om),min(length(O2-om),length(O3-om)))-8.2,so=.72*exp(-max(d,0.)/1.25);af*=1.-so;em*=1.-so;
              vec2 f=s-vec2(25.4,14.2);float r=length(f),q=pl(r-3.46,p);al=mix(al,vec3(.62,.62,.60)*(.80+.20*cos(r*4.4)),q);me*=1.-q;ru=mix(ru,.16,q);em=mix(em,vec3(.27,.27,.26)+vec3(.45)*exp(-dot(f-vec2(-.5,-.4),f-vec2(-.5,-.4))*1.1),q);
              em+=vec3(.10)*pl(abs(r-3.55)-.09,p);
              r=length(s-vec2(25.4,34.3));q=pl(r-3.3,p);al=mix(al,vec3(.004),q);me*=1.-q;ru=mix(ru,.05,q);em=mix(em,vec3(.006),q);em+=vec3(.055)*pl(abs(r-3.4)-.09,p);
              q=pl(length(s-vec2(25.5,24.2))-.34,p);em*=1.-.8*q;al*=1.-.8*q;af*=1.-.8*q;}}}
        else if(t>7.5){al=vec3(.060,.061,.065);ru=.18;af*=.45+.55*smoothstep(11.5,13.,z);                                   /* la bague des objectifs : un fil de lumière au bord, un autre contre le verre */
          vec2 c=dot(O1,O1)<dot(O2,O2)?O1:O2;if(dot(O3,O3)<dot(c,c))c=O3;float ra=length(c),li=.5+.5*dot(c/ra,vec2(-.62,-.78));
float lw=max(.13,p*.60),x1=(ra-8.02)/lw,x2=(ra-7.50)/lw,co=min(1.,.15/lw+.22),ha=step(.5,-lo.z);
          em+=vec3(.97,.98,1.03)*(ha*co*(mix(.14,.50,li)*exp(-x1*x1)+mix(.16,.05,li)*exp(-x2*x2))+.040*(1.-ha)*(1.+2.4*exp(-pow((z-12.1)/.28,2.))));}
        else{al=vec3(.004);me=0.;ru=.035;vec2 c=dot(O1,O1)<dot(O2,O2)?O1:O2;float i=dot(O3,O3)<dot(c,c)?1.:0.;c=mix(c,O3,i);      /* les objectifs : des étages de verre, vus en profondeur */
          vec3 v=normalize(g);vec2 pr=vec2(-v.x,-v.y)/max(abs(v.z),.30);
          vec2 a=c-pr*.5,b=c-pr*1.5,d=c-pr*2.6,f=c-pr*3.6;float ra=length(a),rb=length(b),rd=length(d),rf=length(f),pp=p*.8,tr=pl(ra-6.1,pp);
          vec3 v1=vec3(.030,.031,.034)*pl(abs(ra-6.35)-.28,pp)+vec3(.085,.087,.095)*pl(abs(ra-6.05)-.07,pp);
          v1+=tr*(vec3(.014,.015,.018)*pl(abs(rb-5.)-.5,pp)+vec3(.026,.027,.034)*pl(abs(rb-4.4)-.05,pp));
          float q=pl(rd-mix(3.5,3.9,i),pp);v1+=tr*q*(vec3(.030,.033,.056)+vec3(.040,.044,.084)*smoothstep(3.9,1.6,rd)*(.5+.5*dot(d/max(rd,.01),vec2(.6,.8))));
          v1*=1.-.80*pl(rf-mix(.95,1.35,i),pp+.15)*tr;
          vec2 h1=f-vec2(-.62,-.66)*mix(.55,1.9,i),h2=f-vec2(.70,.75)*mix(.55,1.7,i);v1+=tr*(vec3(.27,.31,.50)*exp(-dot(h1,h1)*mix(5.5,1.1,i))+vec3(.27,.27,.34)*exp(-dot(h2,h2)*mix(9.,2.2,i))*.75+vec3(.62,.66,.75)*exp(-dot(h1,h1)*mix(40.,9.,i)));
          em+=v1*mix(1.,.85,J);}
        if(t>6.5&&t<7.5){al=vec3(.9);me=0.;}}
      vec3 c=al*ciel(N,1.)*mix(1.,.42,me)*af+ciel(R,ru)*mix(vec3(.040+F*.55*(1.-ru)),al*(.60+F*.35),me)*mix(af,1.,.15*me);
      if(L.z>.5&&L.z<1.5&&lo.z<-.3)c*=mix(vec3(.46,.51,.62),vec3(.86,.90,1.),J);   /* le dos reste noir, même couché sous la lune */
      if(t<1.5&&L.z<1.5){float so=1.-step(.5,L.z),plan=so>.5?smoothstep(.70,.98,lo.y):smoothstep(.70,.98,abs(lo.z)),h=so>.5?clamp(-l.y/.33,0.,1.):clamp((-l.z-.004)/.138,0.,1.);
        /* le flanc : la lumière du ciel y glisse, claire en haut, sombre sous l'arrondi */
        float flanc=(1.-plan)*(1.-smoothstep(.55,.95,-lo.y*so)),bande=so>.5?.34+.66*exp(-pow((h-.26)/.20,2.))+.20*exp(-pow((h-.62)/.10,2.)):.40+.60*exp(-pow((h-.42)/.30,2.));
        c+=al*vec3(.97,.99,1.02)*flanc*bande*(.24+.66*ciel(normalize(N+vec3(0.,.35,0.)),.55).g)*mix(.95,.30,J)*(1.-creux)*af;
        /* le filet de lumière sur l'arête, jamais plus fin qu'un pixel : pas de pointillés */
        float g=so>.5?bo(l.xz-vec2(0.,4.575),vec2(6.465,4.575),.42):bo(l.xy-vec2(0.,4.47),vec2(6.465,4.51),.42),dd=plan>.5?-g:so>.5?-l.y:min(l.z+.142,-.004-l.z),lg=max(.015,e*1.15/max(nv,.30)),x=max(0.,dd-.008)/lg;
        c+=vec3(.42,.47,.56)*exp(-x*x)*min(1.,.020/lg+.12)*step(-.2,lo.y+1.-so)*(.45+.75*smoothstep(.20,.95,ciel(normalize(R+vec3(0.,.5,0.)),.5).g))*mix(.80,.45,J)*(1.-creux);}
      if(L.z<.5){float z=max(l.z,0.),h=.5-.5*z/sqrt(z*z+64.);c+=E*(al*.85+.050)*h*max(lo.y,.15)*step(.0,l.z)*smoothstep(9.5,4.,abs(l.x))*af;}   /* l'écran éclaire le clavier */
      gl_FragColor=vec4(c*mix(1.,.80,J)+em,1.);}`;
  let Mt, Sb, Ci, Gr, Tr, Px, Ec, Le;
  try { Mt = prog(MV, MF); Sb = prog(SV, SF); Ci = prog(CV, CF); Gr = prog(GV, GF); Tr = prog(TV, TF); Px = prog(pxV, pxF); Ec = prog(ecV, ecF); Le = prog(leV, leF); } catch (e) { console.warn('desert', e.message); return plat(); }
  const vbo = (d, k = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, d, gl.STATIC_DRAW); return b; };

  /* ---------- maillages ---------- */
  const nA = coarse ? 96 : 210, nR = coarse ? 210 : 330, gr = new Float32Array((nA + 1) * (nR + 1) * 2), ix = new Uint32Array(nA * nR * 6);
  { let o = 0, q = 0; for (let j = 0; j <= nR; j++) { const r = .3 * Math.pow(1500, j / nR); for (let i = 0; i <= nA; i++) { gr[o++] = i / nA * 2 - 1; gr[o++] = r; } } for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) { const a = j * (nA + 1) + i, b = a + nA + 1; ix.set([a, a + 1, b, b, a + 1, b + 1], q); q += 6; } }
  const bSol = vbo(gr), bIx = vbo(ix, gl.ELEMENT_ARRAY_BUFFER), bQ = vbo(new Float32Array([-1, -1, 3, -1, -1, 3])), nG = coarse ? 2200 : 6500, nD = coarse ? 420 : 900;
  let gs = 11; const al = () => { gs = gs * 16807 % 2147483647; return gs / 2147483647; }; const bG = vbo(new Float32Array(Array.from({ length: nG * 4 }, al)));
  /* ---------- textures : captures réelles, noms des services, texte gravé, lumières de la ville ---------- */
  let refaire = () => {};   /* une texture change : l'image fixe (animations réduites) doit être redessinée */
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([6, 7, 10])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
  const pose = (t, c) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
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
  /* ce que le sable porte, vu de dessus : l'empreinte et l'ombre des lettres */
  const tT = tex(), [ct, xt] = toile(1024, 512);

  /* ---------- les étapes : objets, puis caméra ---------- */
  const Z4 = -414;
  /* caméra : [x, y, z] et cible [x, y, z] ; s : place de l'objet à l'écran, à droite (+) ou à gauche (−) */
  const K = {
    nom: { p: [2, 16.5, 25], c: [0, .2, 1.2], s: 0, g: 1 },
    pile: { p: [chemin(Z4) - 2.5, 9.8, Z4 + 28], c: [chemin(Z4), 6.3, Z4], s: .30 },
    savoir: { p: [chemin(-558)-5, 8, -505], c: [chemin(-558)+1.5,14,-555], s: .40 }, route: { p: [0,0,0], c: [0,0,0], s: .39 },
    rabat: { p: [-25, 6.6, -811], c: [-11, 9.5, -879], s: .39, v: 1 }
  };
  const etapes = secs.map(e => ({ e, k: e.dataset.k, ...K[e.dataset.k] })).filter(e => e.p); if (!etapes.length) return plat();

  /* ---------- mesure et caméra ---------- */
  let intro=0, patience=0, debut=null, light=0;
  let W = 0, H = 0, dpr = 1, ech = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.5), haut = false, mx = 0, my = 0, ax = 0, ay = 0, souffle = 0, onde = [0, 0, -99], pos = -1, J = jour() ? 1 : 0, nk = 0, fil = 20, t0 = performance.now(), T = 0;
  let aMesurer = false;   /* changer la taille efface la toile : toujours juste avant de dessiner, jamais après */
  const mesure = () => { aMesurer = false; etage.regle(); route.regle(); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; haut = W / H < .82 || W <= 860 || W <= 1000 && H <= 480; if (devant !== (haut && W / H < .8)) range(!devant); dpr = Math.min(ech, Math.sqrt(3.2e6 / (W * H))); const lw = Math.round(W * dpr), lh = Math.round(H * dpr); if (cv.width !== lw || cv.height !== lh) { cv.width = lw; cv.height = lh; } if (iVille >= 0) { const e = etapes[iVille], D = W < H && haut;
    /* écran vertical : la caméra se tourne vers la ville, et le pont passe au bord droit */
    if (D) { const y = -Math.atan(.36 * Math.tan(27 * Math.PI / 180) * W / H), P = [-27, 6.6, -808]; e.c = [P[0] + 80 * S(y), 9.6, P[2] - 80 * Math.cos(y)]; e.p = P.map((v, n) => e.c[n] + (v - e.c[n]) / 1.16); } else { e.p = [...K.rabat.p]; e.c = [...K.rabat.c]; } }
  etapes.forEach(e => { const r = e.e.getBoundingClientRect(); e.y0 = r.top + scrollY; e.h = r.height; e.c0 ??= e.e.querySelector('.dz-c'); e.libre = !e.tenu && getComputedStyle(e.c0).position !== 'sticky'; e.y = e.y0 + (r.height - H) / 2; }); etapes[0].y = 0; ouvre.t = etapes[0].e.querySelector('.dz-t').offsetTop || H * .7; const fin = root.scrollHeight - H; etapes.forEach(e => { e.y = Math.min(e.y, fin); }); };
  // Le geste reste natif. La caméra suit le défilement sans jamais repartir en arrière :
  // un cran de molette après l'autre, elle avance. Après une vraie pause entre deux
  // scènes, elle termine doucement dans le sens du geste.
  let lastScroll=-Infinity,sens=1,yVu=scrollY,visee=-1,yPose=null;
  /* le menu ouvert : la caméra part voir la scène du mot survolé, puis revient */
  let apercu=null,voyage=-1e9,menu=false,recul=0;   /* recul : menu ouvert, le décor s'éloigne un peu et monte, les mots ont leur place en bas */
  const cible = now => {
    if(apercu!==null)return visee=apercu;
    let i=0;
    while(i+1<etapes.length&&etapes[i+1].y0<=scrollY)i++;
    if(i===etapes.length-1)return visee=i;
    const t=clamp(1+(scrollY-etapes[i+1].y0)/H);
    if(calme())return visee=i+Math.round(t);
    if(scrollY!==yVu){sens=scrollY>yVu?1:-1;yVu=scrollY;}
    const suivi=i+ss(.12,.88,t);
    if(visee<0||Math.abs(suivi-visee)>1.2){yPose=null;return visee=suivi;}
    if(yPose!==null&&Math.abs(scrollY-yPose)<H*.05)return visee;
    if(now-lastScroll>420){yPose=scrollY;return visee=sens>0?i+(t>.25?1:0):i+(t<.75?0:1);}
    yPose=null;
    return visee=sens>0?Math.max(visee,suivi):Math.min(visee,suivi);
  };
  // Les légendes : pendant un passage, le navigateur les tient lui-même à l'écran (position:fixed).
  // Un script qui les retient arrive toujours une image trop tard sur iPhone, et le texte tremble.
  /* où en est le visiteur dans le parcours : un palier à chaque arrêt, le temps de lire */
  const avanceRoute = (dt, st) => {
    const e = etapes[iRoute]; if (!route.pas) { marche.i = marche.but = 3; return; }
    const q = route.ou(e, H) - .5, x = clamp(q, 0, route.n - 1), k = Math.floor(x); marche.but = k + ss(.20, .80, x - k); route.dire(Math.round(marche.but));
    marche.i = st ? Math.round(marche.but) : Math.abs(marche.but - marche.i) > 2 && Math.abs(pos - iRoute) > .6 ? marche.but : (d => marche.i + clamp(d * (1 - Math.exp(-dt * 6)), -1, 1) * Math.min(1, dt * Math.max(1.25, Math.abs(d) * 1.5) / Math.max(1e-6, Math.abs(d * (1 - Math.exp(-dt * 6))))))(marche.but - marche.i);
  };
  /* Les compétences : la lumière descend dans le minaret, un étage par domaine ; au dernier, toute la ville s'allume. */
  const phare = { f: 0, but: 0 };
  const avanceEtage = (dt, st) => {
    const k = etage.pas ? Math.min(etage.n - 1, Math.floor(etage.ou(etapes[iSavoir], H))) : etage.n - 1; etage.dire(k);
    phare.but = pos < iSavoir - .45 ? 0 : k + 1; phare.f = st ? phare.but : phare.f + clamp(phare.but - phare.f, -dt * 4, dt * 1.7);
  };
  let foyer=null;
  addEventListener('focusin',e=>{const s=e.target.closest?.('.dz');foyer=s&&e.target.matches(':focus-visible')?s:null;vit();});
  addEventListener('focusout',()=>{foyer=null;vit();});
  function captions(){
    const still=calme();
    etapes.forEach((e,i)=>{
      const fade=still||e.e===foyer?1:1-ss(.055,.46,Math.abs(i-pos));
      const tenu=!still&&!e.libre&&fade>0&&e.e!==foyer&&!(i===etapes.length-1&&scrollY>=e.y0);
      if(tenu!==e.tenu){e.tenu=tenu;e.e.classList.toggle('tenu',tenu);}
      const value=fade.toFixed(3);
      if(value!==e.opacity){
        e.opacity=value;e.c0.style.opacity=value==='1.000'?'':value;
        e.e.classList.toggle('faded',value==='0.000');
      }
    });
  }
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const inv = m => { const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m, b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32, d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    return new Float32Array([(a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d, (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d, (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d, (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d]); };
  /* une dalle couchée vers le visiteur, tournée autour de la verticale */
  const couche = y => { const c = Math.cos(y), s = S(y), a = Math.cos(-.82), b = S(-.82); return new Float32Array([c, 0, -s, s * b, a, c * b, s * a, -b, c * a]); };
  const cam = { L: [0, 1, 0, 0] };
  /* le parcours : la caméra avance d'un arrêt à l'autre, au rythme du défilement. Un arrêt tous les 10,5 m, une fois à gauche, une fois à droite du chemin. */
  const iSavoir = etapes.findIndex(e => e.k === 'savoir'), iRoute = etapes.findIndex(e => e.k === 'route'), iVille = etapes.findIndex(e => e.v), marche = { i: 0, but: 0 }, borneZ = i => -622 - i * 10.5, borneY = i => Math.max(0, sol(chemin(borneZ(i)), borneZ(i)));
  const suitRoute = () => { const e = etapes[iRoute], m = marche.i, k = Math.floor(m), y = mix(borneY(k), borneY(k + 1), lisse(m - k)), z = borneZ(m); const g = route.pas ? 0 : -2.6;   /* en liste, le dessin se pousse à droite du texte */ e.p[0] = chemin(z) + 1.6 + g; e.p[1] = y + 5.2; e.p[2] = z + 17; e.c[0] = chemin(z) + g; e.c[1] = y + 3.2; e.c[2] = z; };
  let repere=[0,5,30],ouvre={y:5.5,t:0,h:0};   /* ouvre : hauteur visée, pour que le visage et le nom tiennent juste au-dessus du texte, sur tous les écrans */
    /* là où la caméra se pose devant le nom */
  let cieux = []; const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const cadrage = { cle: '' }, cadreDeux = () => {
    const cle = W + '|' + H; if (cadrage.cle === cle) return cadrage; cadrage.cle = cle;
    const el = 20.5 * Math.PI / 180, D = [0, S(el), Math.cos(el)], U = [0, D[2], -D[1]], m = H / 2 / Math.tan(27 * Math.PI / 180), b = [W * .035, W * .965, clamp(H * .11, 76, 130), H - clamp(H * .06, 26, 64)], c = [MAC[0], MAC[2] + 3, Z4 + 2]; let d;
    const Q = [-6.465, 6.465].flatMap(x => [[x, 0, 4.95], [x, 8.9, -6.5]]).concat([-1.85, 1.85].flatMap(x => [[x + TEL[0] - MAC[0], 0, TEL[1] - Z4 + .2], [x + TEL[0] - MAC[0] - 1.1, 1.3, TEL[1] - Z4 - 7.6]])).map(([x, y, z]) => [MAC[0] + x, MAC[2] + y, Z4 + z]);
    /* la distance la plus courte où tout tient : on coupe l'intervalle en deux, et on recentre à chaque essai */
    const boite = () => { const R = Q.map(p => { const v = p.map((a, i) => a - c[i] - D[i] * d), e = -(v[1] * D[1] + v[2] * D[2]); return [W / 2 + m * v[0] / e, H / 2 - m * (v[1] * U[1] + v[2] * U[2]) / e]; }), X = R.map(r => r[0]), Y = R.map(r => r[1]); return [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; };
    let d0 = 25, d1 = 70; for (let n = 0; n < 15; n++) { d = n < 14 ? (d0 + d1) / 2 : d1; let r; for (let i = 0; i < 9; i++) { r = boite(); const dx = (r[0] + r[1] - b[0] - b[1]) / 2 * d / m * .6, dy = (b[2] + b[3] - r[2] - r[3]) / 2 * d / m * .6; c[0] += dx; c[1] += dy * U[1]; c[2] += dy * U[2]; } r = boite(); if (r[1] - r[0] <= b[1] - b[0] && r[3] - r[2] <= b[3] - b[2]) d1 = d; else d0 = d; }
    cadrage.c = c; cadrage.p = c.map((v, i) => v + D[i] * d / 1.34); return cadrage;
  };
  const vise = () => {
    suitRoute(); const couche = haut && W > H * 1.25;   /* téléphone couché : les objets passent à droite du texte, comme sur un grand écran */
    {   /* le Mac et l'iPhone sont seuls, au milieu de l'écran */
      const e = etapes[iPile], X = chemin(Z4), debout = haut && !couche, [x0, x1, y0, y1] = debout ? [6, W - 6, 88, H - 60] : [W * .05, W * .95, couche ? 50 : clamp(H * .085, 62, 110), H * (couche ? .985 : .93)];
      const u = Math.max((debout ? 21.2 : 19) / (x1 - x0), (debout ? 13.4 : couche ? 11.2 : 13.2) / (y1 - y0)), d = u * H / 2 / Math.tan((haut ? 27 : 21) * Math.PI / 180), y = (debout ? 4.0 : 4.5) + u * ((y0 + y1) / 2 - H / 2), f = debout ? 1.34 : couche ? .92 : W / H < 1.25 ? 1.14 : 1;
      e.s = 0; const xc = X + (debout ? 2.6 : 1.9); e.c = [xc, y, Z4]; e.p = [xc, y + d * .18 / f, Z4 + d * .984 / f]; if (devant) { const q = cadreDeux(); e.c = [...q.c]; e.p = [...q.p]; }
    }
    if (iVille >= 0) { const e = etapes[iVille], k = haut && W < H ? 1.16 : 1, P = e.p.map((v, n) => e.c[n] + (v - e.c[n]) * k), F0 = e.c.map((v, n) => v - P[n]), l = Math.hypot(...F0), F = F0.map(v => v / l), h = Math.hypot(F[0], F[2]), R = [-F[2] / h, 0, F[0] / h]; ville.regle(e, { P, F, R, U: [-R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1]], fo: 1 / Math.tan((haut ? 27 : 21) * Math.PI / 180), sx: haut && !couche ? 0 : e.s, sy: haut ? .41 : 0 }); }
    const i = Math.min(Math.floor(pos), etapes.length - 1), a = etapes[i], b = etapes[Math.min(i + 1, etapes.length - 1)], k = pos - i, rec = haut ? 1.34 : W / H < 1.25 ? 1.14 : 1, q = e => { const p = e.p, c = e.c; return p.map((v, n) => c[n] + (v - c[n]) * (e.g || e.v ? (haut && e.g ? 1.55 : haut && e.v && W < H ? 1.16 : 1) : couche && e.s && !e.v ? .92 : haut && W < H && e.k === 'savoir' ? 1.22 : rec)); };
    {   /* la scène vue de face, caméra posée : sert à garder le Mac dans sa place quand on le tourne */
      const e = etapes[iPile], p = q(e), F0 = e.c.map((v, i) => v - p[i]), l = Math.hypot(...F0), F = F0.map(v => v / l), h = Math.hypot(F[0], F[2]), R = [-F[2] / h, 0, F[0] / h], fo = 1 / Math.tan((haut ? 27 : 21) * Math.PI / 180), dt = haut && !couche;
      e.vue = { P: p, F, R, U: [-R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1]], m: fo * H / 2, x: W / 2, y: H / 2, z: dt ? [6, W - 6, 74, H - 30] : [W * .03, W * .97, couche ? 12 : 26, H * .97] };
    }
    const st = calme() ? 0 : 1, v = repere = [haut ? -1.2 : -1.7, haut ? 6.4 : 4.6, haut ? 31 : clamp(27 * Math.sqrt(1.6 * H / W), 24, 33)];
    /* l'œil et ce qu'il regarde, n'importe où dans la traversée. Entre deux étapes il survole les décors au lieu de les traverser. */
    const oeil = x => {
      const i = Math.min(Math.floor(x), etapes.length - 1), a = etapes[i], b = etapes[Math.min(i + 1, etapes.length - 1)], k = x - i, pb = q(b), P = q(a).map((v, n) => mix(v, pb[n], k)), c = a.c.map((v, n) => mix(v, b.c[n], k)), arc = S(Math.PI * k) ** 2;
      P[1] += arc * ({ nom: 18, savoir: 27, route: 6 }[a.k] || 10);   /* du nom au Mac, 400 m : plus haut, le regard sur l'horizon */
      c[1] += arc * ({ nom: 16, savoir: 7 }[a.k] || 0);
      P[0] += arc * (a.k === 'savoir' ? -15 : 3);   /* elle contourne le minaret */
      const pres = 1 - lisse(clamp(x * 1.25)), w = [0, ouvre.y, .5];   /* face au portrait, près du sol */
      if (pres > 0) for (let n = 0; n < 3; n++) { P[n] = mix(P[n], v[n] + (n === 1 ? ouvre.h : 0), pres); c[n] = mix(c[n], w[n], pres); }
      return [P, c];
    }, [P, c] = oeil(pos);
    P[0] += ax * .9 * st; P[1] += -ay * .55 * st + S(T * .35) * .10 * st; P[1] = Math.max(P[1], sol(P[0], P[2]) + 1.7, 1.5);
    const f = [c[0] - P[0], c[1] - P[1], c[2] - P[2]], l = Math.hypot(...f), F = f.map(v => v / l), r = [-F[2], 0, F[0]], rl = Math.hypot(...r), Rr = r.map(v => v / rl), U = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
    const V = new Float32Array([Rr[0], U[0], -F[0], 0, Rr[1], U[1], -F[1], 0, Rr[2], U[2], -F[2], 0, -(Rr[0] * P[0] + Rr[1] * P[1] + Rr[2] * P[2]), -(U[0] * P[0] + U[1] * P[1] + U[2] * P[2]), F[0] * P[0] + F[1] * P[1] + F[2] * P[2], 1]);
    const fov = (haut ? 54 : 42) * Math.PI / 180, fo = 1 / Math.tan(fov / 2), n = .85, z = 900, rt = 1, sx = haut && !couche ? 0 : mix(a.s || 0, b.s || 0, k) * rt, h = e => haut ? (e.g ? .22 : e.v ? .41 : e.s && !couche ? .30 : 0) : 0, sy = mix(h(a), h(b), k);
    /* où la lune se voit, scène par scène : une place dans l'image, jamais derrière le logo ni le texte */
    const voit = (i, x, y) => { const [P, c] = oeil(i), e = etapes[i], F = unit(c.map((v, n) => v - P[n])), R = unit([-F[2], 0, F[0]]), U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], u = (x * 2 - 1 - (haut && !couche ? 0 : e.s || 0)) * W / H / fo, w = (1 - y * 2 - h(e)) / fo; return unit(F.map((f, n) => f + R[n] * u + U[n] * w)); };
    cieux = (haut && W < H ? [[.24, .135], [.24, .135], [.22, .15]] : [[.15, .19], [.125, .19], [.30, .13]]).map(([x, y], i) => i < etapes.length ? voit(i, x, y) : LUNE);
    const rk = lisse(recul), debout = haut && W < H, rz = 1 - rk * (debout ? .32 : .18);
    const PR = new Float32Array([fo * rz * H / W, 0, 0, 0, 0, fo * rz, 0, 0, -sx * rz, -(sy * rz + rk * (debout ? .32 : .13)), (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
    cam.P = P; cam.VP = mul(PR, V); cam.VI = inv(cam.VP); cam.W = new Float32Array([V[0], V[1], V[2], V[4], V[5], V[6], V[8], V[9], V[10]]); cam.Y = Math.atan2(F[0], -F[2]); cam.F = F; cam.bas = F[1]; cam.sx = sx; cam.sy = sy;
    /* éventail de sable : juste l'angle vu par les quatre coins de l'écran */
    cam.Ev = Math.min(1.5, .03 + Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => { const m = cam.VI, d = i => (m[i] * x + m[4 + i] * y + m[8 + i] + m[12 + i]) / (m[3] * x + m[7] * y + m[11] + m[15]) - P[i]; return Math.abs(Math.atan2(S(Math.atan2(d(0), -d(2)) - cam.Y), Math.cos(Math.atan2(d(0), -d(2)) - cam.Y))); })));
  };
  const leve = (et, d = 0) => { const i = etapes.findIndex(e => e.k === et); return i < 0 ? 0 : calme() ? (pos > i - .6 ? 1 : 0) : lisse(clamp((pos - (i - .72) - d) / .5)); };

  /* ---------- image ---------- */
  const com = p => { gl.useProgram(p.p); if (p.u.T) gl.uniform1f(p.u.T, T); if (p.u.J) gl.uniform1f(p.u.J, J); if(p.u.city)gl.uniform1f(p.u.city,light); if (p.u.C) gl.uniform3fv(p.u.C, cam.P); if (p.u.Lc) gl.uniform4f(p.u.Lc, ...cam.L); if (p.u.VP) gl.uniformMatrix4fv(p.u.VP, false, cam.VP); if (p.u.bu) gl.uniform4fv(p.u.bu, B0); if (p.u.MACS) gl.uniform3fv(p.u.MACS, PLAT); if (p.u.TAS) gl.uniform2fv(p.u.TAS, TAS); };
  const attr = (p, b, L, st) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); L.forEach(([k, n, o]) => { if (p.a[k] === undefined) return; gl.enableVertexAttribArray(p.a[k]); gl.vertexAttribPointer(p.a[k], n, gl.FLOAT, false, st * 4, o * 4); }); }, fin = p => Object.values(p.a).forEach(i => gl.disableVertexAttribArray(i));
  const unite = (n, t, u) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
  /* Repères de la traversée. Un tampon par lieu, coordonnées du terrain,
     deuxième vue sous la ligne d'eau pour les reflets. */
  /* la fin du voyage : un pont à haubans, du bout du chemin au quai de Rabat. u = 0 (sable) à 1 (quai) ; v = de travers */
  const PONT = { a: [-5.6, -806.4], b: [-27, -881], h: 4.2, m: [.475, .81], haut: 18 }, pont = { at: 0, f: 0 };
  PONT.l = Math.hypot(PONT.b[0] - PONT.a[0], PONT.b[1] - PONT.a[1]); PONT.d = [0, 1].map(i => (PONT.b[i] - PONT.a[i]) / PONT.l);
  const surPont = (u, v, y) => { const [x, z] = PONT.d; return [PONT.a[0] + x * u * PONT.l - z * v, y, PONT.a[1] + z * u * PONT.l + x * v]; }, tablier = u => mix(.5, PONT.h, ss(-.04, .13, u));
  /* La ville d'en face est un écran : de vrais immeubles, et chaque fenêtre est un point. Le texte tient dans une petite image
     (une case = une fenêtre) que le nuanceur lit. La taille des fenêtres suit l'écran, pour que les lettres tiennent à gauche du pont. */
  const ville = (() => {
    const NC = 256, NR = 32, Y0 = 2.5, Z = -893, now = () => performance.now();
    const VS = `attribute vec3 p;attribute vec2 q;attribute vec4 f;uniform mat4 VP;uniform float mirror;varying vec3 w;varying vec2 c;varying vec4 k;void main(){w=p;c=q;k=f;gl_Position=VP*vec4(p.x,mirror*p.y,p.z,1.);}`;
    const FS = COM + `
      varying vec3 w;varying vec2 c;varying vec4 k;uniform sampler2D mots;uniform vec2 aa;
      void main(){
        float d=distance(C,w),t=k.y,s=k.z;vec2 i=floor(c),u=fract(c)-.5,a=aa*d;vec3 o;
        float grain=ha(floor(w.xy*9.)+floor(w.z*9.));
        vec3 mur=mix(mix(vec3(.046,.068,.146),vec3(.098,.134,.250),t)*(s>1.5?.50:1.),mix(vec3(.66,.73,.85),vec3(.90,.935,.985),t)*(s>1.5?.80:1.),J);
        if(k.x>1.5)o=mur*(k.x>2.5?1.35:.72)*(.94+.12*grain);                      /* toits, gaines et corniches */
        else{
          bool face=k.x<.5;vec2 T0=(i+.5)/vec2(${NC}.,${NR}.);vec4 m=texture2D(mots,T0);
          float h2=ha(i+t*91.),v=face?m.r:step(.80,h2)*(.10+.30*ha(i+7.))*city,r=face?m.g:h2;
          vec2 l=s>1.5?vec2(.435,.40):s>.5?vec2(.40,.345):vec2(.365,.355);
          vec2 e=clamp((l-abs(u))/a+.5,0.,1.);float vit=e.x*e.y*step(1.,i.y)*step(i.y,k.w-.5);
          mur*=.92+.10*grain;
          mur*=1.-.30*(1.-smoothstep(.0,.06+a.y,abs(u.y+.5)))*(1.-.5*J);            /* l'ombre de chaque plancher */
          if(s>.5&&s<1.5)mur*=1.+.34*(1.-smoothstep(.05,.05+a.x,abs(abs(u.x)-.5)));   /* les montants clairs */
          mur*=face?.80+.30*smoothstep(0.,14.,c.y):.56+.10*J;
          /* la vitre éteinte prend le ciel ; la pièce allumée a un plafond, une lampe, parfois un rideau */
          vec3 verre=mix(vec3(.011,.021,.052)+vec3(.018,.036,.088)*(.35+.65*r)*smoothstep(-.5,.5,u.y)+vec3(.02,.04,.10)*c.y/30.,mix(vec3(.45,.55,.72),vec3(.60,.70,.86),r)*(.86+.22*u.y),J);
          float piece=.74+.46*smoothstep(-.40,.40,u.y)+.16*exp(-pow(u.x-(r-.5)*.5,2.)*26.);if(r>.62&&v<.8)piece*=mix(1.,.55,step(.02,(r>.81?1.:-1.)*u.x));
          float fin=1.-.42*(1.-smoothstep(.014,.014+a.x,abs(u.x)))*(1.-smoothstep(.05,.22,a.x));
          vec3 feu=mix(mix(vec3(.30,.50,1.02),mix(vec3(.80,.90,1.10),vec3(.93,.97,1.06),r),smoothstep(.12,.95,v))*(.25+.84*v),vec3(.03,.19,.84)*(1.25-.35*v),J);
          o=mix(mur,mix(verre,feu*mix(piece,1.,J*.7),smoothstep(.02,mix(.16,.5,J),v))*fin,vit);
          if(face){float g=texture2D(mots,c/vec2(${NC}.,${NR}.)).r;o+=(g*g*vec3(.075,.165,.44)*(1.-.45*vit)+mur*vec3(.5,1.1,2.6)*exp(-c.y*.42)*city*(1.-vit))*(1.-J);o=mix(o,vec3(.16,.33,.90),J*g*g*.72*(1.-vit)*step(1.,i.y));}   /* la lumière déborde sur la façade */
          if(i.y<1.){float b=step(.34,ha(vec2(floor(c.x/2.),t*37.)))*clamp((.34-abs(c.y-.46))/a.y+.5,0.,1.);o=mix(o,mix(vec3(.26,.42,.86),vec3(.34,.45,.66),J),b*(face?.55:.2)*mix(city,1.,J));}   /* les rez-de-chaussée */
        }
        o=mix(o,ciel(normalize(vec3(w.x-C.x,.4,w.z-C.z))),smoothstep(36.,175.,d)*mix(.20,.34,J));
        gl_FragColor=vec4(o,1.);
      }`;
    const pr = prog(VS, FS), b = gl.createBuffer(), im = tex(), px = new Uint8Array(NC * NR * 4), v = new Float32Array(NC * NR), fond = new Float32Array(NC * NR), haut_ = new Uint8Array(NC);
    gl.bindTexture(gl.TEXTURE_2D, im); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NC, NR, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    let n = 0, cle = '', t0 = 0, tn = 40, grille = [0, 0, 1, 1];   /* t0, tn : première colonne et largeur du texte */

    /* ---- les immeubles ---- */
    const batir = (X0, sx, sy) => {
      let g = 57; const al = () => (g = g * 16807 % 2147483647) / 2147483647, D = [], V = (x, y, z, c, r, f) => D.push(x, y, z, c, r, ...f), Q = (A, B, C, E) => { V(...A); V(...B); V(...C); V(...A); V(...C); V(...E); };
      const boite = (x0, x1, y0, y1, z0, z1, t, k = 2) => { const f = [k, t, 0, 0], g2 = [k, t * .5, 0, 0]; Q([x0, y0, z1, 0, 0, f], [x1, y0, z1, 0, 0, f], [x1, y1, z1, 0, 0, f], [x0, y1, z1, 0, 0, f]); for (const x of [x0, x1]) Q([x, y0, z0, 0, 0, g2], [x, y0, z1, 0, 0, g2], [x, y1, z1, 0, 0, g2], [x, y1, z0, 0, 0, g2]); Q([x0, y1, z1, 0, 0, f], [x1, y1, z1, 0, 0, f], [x1, y1, z0, 0, 0, f], [x0, y1, z0, 0, 0, f]); };
      haut_.fill(0);
      for (let c = 0, avant = 0; c < NC;) {
        const dans = c < t0 + tn + 4 && c > t0 - 12, l = Math.min(NC - c, 6 + Math.floor(al() * 6)); let h = (dans ? 14 : 11) + Math.floor(al() * al() * (dans ? 9 : 15)); if (Math.abs(h - avant) < 2) h += 2; avant = h = Math.min(h, NR - 3);
        const z = Z - al() * 1.5, z1 = z - 7 - al() * 4, t = al(), s = Math.floor(al() * 2.99), x0 = X0 + c * sx + sx * .05, x1 = X0 + (c + l) * sx - sx * .05, y1 = Y0 + (h + .28) * sy, f = [0, t, s, h], f1 = [1, t, s, h];
        for (let i = 0; i < l; i++) haut_[c + i] = h;
        Q([x0, Y0, z, c + .05, 0, f], [x1, Y0, z, c + l - .05, 0, f], [x1, y1, z, c + l - .05, h + .28, f], [x0, y1, z, c + .05, h + .28, f]);
        const p = (z - z1) / sx; Q([x0, Y0, z1, c, 0, f1], [x0, Y0, z, c + p, 0, f1], [x0, y1, z, c + p, h + .28, f1], [x0, y1, z1, c, h + .28, f1]); Q([x1, Y0, z, c, 0, f1], [x1, Y0, z1, c + p, 0, f1], [x1, y1, z1, c + p, h + .28, f1], [x1, y1, z, c, h + .28, f1]);
        boite(x0 - sx * .05, x1 + sx * .05, y1, y1 + sy * .30, z1, z + .12, t, 3);   /* la corniche */
        const m = al(), y2 = y1 + sy * .3; if (m > .30) { const a = mix(x0, x1, .18 + al() * .3), w = (x1 - x0) * (.22 + al() * .22); boite(a, a + w, y2, y2 + sy * (.8 + al() * 1.1), z1 + 1, z - 1.6, t * .7); }
        if (m > .62) { const a = mix(x0, x1, .2 + al() * .6); boite(a - .05, a + .05, y2, y2 + sy * (2.4 + al() * 2.6), z - 2.6, z - 2.5, 1, 3); }
        c += l;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.STATIC_DRAW); n = D.length / 9; grille = [X0, Y0, sx, sy];
      g = 911; for (let i = 0; i < NC * NR; i++) { const a = al(), r = Math.floor(i / NC); fond[i] = a < .30 ? .10 + al() * .42 : 0; px[i * 4 + 1] = al() * 255; px[i * 4 + 3] = 255; if (r >= haut_[i % NC]) fond[i] = 0; }
      if (v.every(x => !x)) fond.forEach((x, i) => { v[i] = light ? x : 0; });
    };
    /* place les lettres entre la marge du texte et le bout du pont, tel que la caméra les verra une fois posée */
    const regle = (e, vue) => {
      const k = [W, H, e.p, e.c].join(); if (k === cle) return; cle = k;
      const { P, F, R, U, fo, sx: dx, sy: dy } = vue, pr2 = p => { const o = p.map((x, i) => x - P[i]), f = dot3(o, F); return [(fo * H / W * dot3(o, R) / f + dx + 1) / 2 * W, (1 - fo * dot3(o, U) / f - dy) / 2 * H]; };
      const y = pr2([e.c[0] - 25, Y0 + 7, Z])[1], X = a => { const u = (a / W * 2 - 1 - dx) / (fo * H / W), s = (1 - y / H * 2 - dy) / fo, r = F.map((f, i) => f + R[i] * u + U[i] * s); return P[0] + r[0] * (Z - P[2]) / r[2]; };
      const g = e.e.querySelector('.dz-t').getBoundingClientRect().left || W * .05, fin = pr2(surPont(1, -2.6, PONT.h))[0], a = X(g), q = X(Math.min(W - g, fin - W * .012)) - a;
      const sx = Math.min(q / 43, 1.16); tn = Math.min(Math.floor(q / sx), 96); const d = Math.ceil((a - X(-W * .45)) / sx); t0 = Math.min(d, 96); batir(a - t0 * sx, sx, sx * 1.2); change();
    };
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

    /* ---- les lettres : 5 colonnes de 7 points, et un dessin du navigateur pour les autres alphabets ---- */
    const F = { A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941', F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '417F41', J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F020C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807', Z: '6151494543', 0: '3E5149453E', 1: '427F40', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E', '-': '080808', '.': '6060', '!': '5F', '&': '3649552250', "'": '0503', '’': '0503', ',': '5030', '/': '2010080402', '+': '08083E0808', '@': '324979413E', ' ': '0000' };
    let mot = [], dec = 0, front = 0, long = false, pas = 0, dit = '', voulu = '', sale = true, allume = false, clin = 0, onde2 = 0;
    const compose = t => {
      const s = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/Œ/g, 'OE').replace(/Æ/g, 'AE').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim(), o = [];
      if ([...s].every(k => F[k])) { for (const k of s) { const h = F[k]; for (let i = 0; i < h.length; i += 2) { const m = parseInt(h.substr(i, 2), 16); o.push(Array.from({ length: NR }, (_, r) => r > 2 && r < 10 && m >> 9 - r & 1 ? 1 : 0)); } o.push(new Array(NR).fill(0)); } o.pop(); return o; }
      const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), po = '600 11px system-ui,sans-serif'; x.font = po; c.width = Math.ceil(x.measureText(t).width) + 2; c.height = 12; x.font = po; x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(t, 1, 6.5);
      const d = x.getImageData(0, 0, c.width, 12).data; return Array.from({ length: c.width }, (_, i) => Array.from({ length: NR }, (_, r) => r > 1 && r < 13 ? clamp(d[((12 - r) * c.width + i) * 4 + 3] / 255 * 1.5 - .18) : 0));
    };
    const change = suite => {
      mot = voulu ? compose(voulu) : []; long = mot.length > tn;
      if (long && calme()) { let m = voulu.trim(); while (mot.length > tn && m.includes(' ')) { m = m.slice(0, m.lastIndexOf(' ')).trim(); mot = compose(m); } long = false; }   /* sans mouvement : les mots entiers qui tiennent */
      dec = long && suite ? mot.length - tn : 0;   /* pendant la frappe, on voit la lettre que l'on vient de taper */ front = 0; pas = now() + 1100; sale = true; };
    const but = (c, r) => {
      const i = r * NC + c; if (!allume) return 0; if (r >= haut_[c]) return 0; if (!mot.length || c < t0 - 1 || c > t0 + tn) return fond[i]; if (r < 2 || r > 11) return fond[i] * .34;
      let k = c - t0 + dec; if (long) k %= mot.length + 9; return Math.max(mot[k]?.[r] || 0, 0);
    };
    /* appelé à chaque image : les fenêtres rejoignent leur valeur, colonne après colonne */
    const bouge = (dt, st) => {
      if (!n) return false; const t = now(), on = light > .02; if (on !== allume) { allume = on; front = 0; sale = true; }
      if (long && !st && allume && t > pas) { dec++; pas = t + 95; front = NC; sale = true; }
      if (allume && !st && t > clin) { clin = t + 900; const c = Math.floor(Math.random() * NC), i = (1 + Math.floor(Math.random() * 20)) * NC + c; fond[i] = fond[i] ? 0 : .12 + Math.random() * .36; sale = true; }   /* quelqu'un rentre, quelqu'un sort */
      if (!sale && !onde2) return false; let reste = false; front = st ? NC : Math.min(NC, front + dt * 150); const d = st ? 1 : 1 - Math.exp(-dt * (long ? 26 : 13)), o = onde2 ? (t - onde2) / 1000 : 0; if (onde2 && o > 1.5 && !attend) onde2 = 0;
      for (let r = 1; r < NR; r++) for (let c = 0; c < NC; c++) { const i = r * NC + c; if (Math.abs(c - t0) > front + 4 && !st) { reste = true; } else { const q = but(c, r), e = q - v[i]; if (st || Math.abs(e) < .012) v[i] = q; else { v[i] += e * d; reste = true; } } let x = v[i]; if (onde2 && r < haut_[c] && c >= t0 - 1 && c <= t0 + tn) { const p = (c - t0) / tn - (o * .8 % 1.25) + .1; x = clamp(x + .55 * Math.exp(-p * p * 190) * (.4 + .6 * px[i * 4 + 1] / 255)); } px[i * 4] = x * 255; }
      gl.bindTexture(gl.TEXTURE_2D, im); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NC, NR, gl.RGBA, gl.UNSIGNED_BYTE, px); sale = reste; return reste || onde2 > 0 || long;
    };
    let attend = false;
    const render = (mirror, taille) => {
      if (!n || cam.P[2] > -690) return; com(pr); gl.uniform1f(pr.u.mirror, mirror ? -1 : 1); const k = 2 * Math.tan((haut ? 27 : 21) * Math.PI / 180); gl.uniform2f(pr.u.aa, k * W / H / (mirror ? taille : cv.width) / grille[2], k / (mirror ? taille : cv.height) / grille[3]); unite(1, im, pr.u.mots);
      attr(pr, b, [['p', 3, 0], ['q', 2, 3], ['f', 4, 5]], 9); gl.drawArrays(gl.TRIANGLES, 0, n); fin(pr);
    };
    return { regle, bouge, render, ecrit(t) { if (t === voulu) return; const s = voulu && t.startsWith(voulu) && t.length < voulu.length + 3; voulu = t; change(s); vit(); }, attends(o) { attend = o; if (o) onde2 = now(); vit(); }, get dit() { return voulu; }, get vif() { return allume && (sale || onde2 > 0 || long && !calme()); }, get place() { return [t0, tn, mot.length, ...grille]; }, get prete() { return n > 0; } };
  })();
  const PIERRE = `
      float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+1.),f.x),f.y);}
      /* la pierre sèche de Chinguetti : des lits d'épaisseurs inégales, des pierres de longueurs inégales, des joints creux. q en mètres, d la distance */
      float pierre(vec2 q,float g,float d){
        float y=q.y*4.4+g*5.;y+=.24*sin(y*1.9+g)+.060*sin(y*4.7+1.)+.34*(bruit(vec2(q.x*.34,y*.30+g))-.5);
        float l=floor(y),fy=fract(y),hr=ha(vec2(l,g*7.+2.)),fq=.52+.80*hr,x=q.x*fq+hr*31.,c=floor(x),f=x-c,cut=.27+.46*ha(vec2(c,l+3.)),s=step(cut,f),lw=mix(cut,1.-cut,s),fx=f-s*cut;
        float ex=min(fx,lw-fx)/fq,ey=min(fy,1.-fy)*.22,id=ha(vec2(c*2.+s+.5,l+g*13.)),e=min(ex,ey)-.018*exp(-ex*16.-ey*16.)+(bruit(q*vec2(5.,9.))-.5)*.026,a=d*.0011;
        float joint=smoothstep(.002-a*.4,.022+a,e),lum=(.62+.46*id+.12*hr)*(.80+.40*bruit(q*vec2(3.,11.)+id*9.))*(.90+.20*bruit(q*vec2(18.,40.)));
        lum+=.17*(smoothstep(.07,.02,(1.-fy)*.22)*1.1-smoothstep(.08,.02,fy*.22))*joint*(1.-smoothstep(26.,70.,d));
        return mix(lum*mix(mix(.26,.50,J),1.,joint),.74,smoothstep(70.,170.,d));
      }`;
  const landscape = (() => {
    const VS = `attribute vec3 p; attribute float material; uniform mat4 VP;
      uniform float mirror,T; varying vec3 world; varying float kind,toit;
      void main(){world=p;kind=abs(material);toit=step(material,-.001);
        if(material>=4.&&material<5.){
          world.x+=.095*sin(p.x*.68+T*1.25+p.z*.15)+.062*sin(T*.63+p.y*.8);
          world.y+=.043*sin(T*1.8+p.x*1.7);
        }
        gl_Position=VP*vec4(world.x,mirror*world.y,world.z,1.);}`;
    const FS = COM + `
      varying vec3 world; varying float kind,toit;uniform vec4 eclat;uniform float pont;
${PIERRE}
      void main(){
        vec3 p=world;
        float h=p.y,k=floor(kind+.01), tint=fract(kind);
        vec2 uv=vec2(p.x+.74*p.z,h);
        float d=distance(C,p);
        vec3 c;
        if(k<1.5&&p.z>-700.){ // Chinguetti
          float lum=pierre(mix(uv,p.xz,toit),floor(p.x*.17)+floor(p.z*.15),d)*(.40+1.02*tint)*mix(1.,.86,toit);
          c=mix(vec3(.34,.45,.74)*lum,vec3(.38,.48,.63)*lum+.25,J);
        }else if(k<1.5){ // pierre : lits irréguliers et petits éclats de quartz
          vec2 b=uv*vec2(1.35,3.3);
          b.x+=ha(vec2(floor(b.y),2.))*3.;
          b+=.043*sin(b.yx*3.);
          float r=ha(floor(b)),grain=ha(floor(uv*49.));
          vec2 f=fract(b); float edge=min(min(f.x,f.y),min(1.-f.x,1.-f.y));
          float mortar=mix(.6,1.,smoothstep(.01,.08,edge));
          float lum=(.45+.52*r+.18*grain)*mortar*(.32+tint);
          lum=mix(lum,.72*(.32+tint),smoothstep(50.,145.,d));
          c=mix(vec3(.38,.49,.74)*lum,vec3(.38,.48,.63)*lum+.23,J);
        }else if(k<2.5||k>5.5&&k<6.5){ // retraits et ombres ; 6 : les fenêtres de la ville
          c=mix(vec3(.009,.018,.055),vec3(.15,.22,.38),J)*(.55+tint);
        }else if(k<3.5){ // contours lumineux
          c=mix(mix(vec3(.13,.44,1.),vec3(.94,.98,1.),tint),vec3(.08,.34,.85),J);
        }else if(k<4.5){ // palmes
          c=mix(vec3(.062,.165,.32),vec3(.12,.22,.4),J)*(.19+tint*1.33)+vec3(.12,.23,.35)*pow(tint,3.);
        }else if(k<5.5){ // façades vitrées
          vec2 window=uv*vec2(2.15,2.6);
          float glow=step(.73,ha(floor(window)))*(.45+.55*ha(floor(window)+1.))*step(.46,fract(window.y))*step(.27,fract(window.x));
          c=mix(vec3(.022,.053,.13),vec3(.24,.38,.6),J)*(.35+tint)+vec3(.43,.64,1.)*glow*(1.-J*.8);
        }else if(k<7.5){ // haubans, rives et fil du pont : la lumière passe de l'un à l'autre
          float o=tint/.97,vu=smoothstep(o,o+.035,pont),tete=exp(-abs(pont-o)*24.)*step(.001,pont)*step(pont,.999);
          c=mix(mix(vec3(.085,.13,.26),vec3(.50,.58,.72),J),mix(vec3(.30,.60,1.28),vec3(.07,.33,.92),J),vu)+vec3(.55,.70,.80)*tete*(1.-J);
        }else{ // le béton clair du pont, éclairé par le tablier quand le fil est passé
          float u=dot(p.xz-vec2(${PONT.a.map(v => v.toFixed(2)).join()}),vec2(${PONT.d.map(v => v.toFixed(5)).join()}))/${PONT.l.toFixed(3)},vu=smoothstep(u-.01,u+.10,pont);
          vec2 m=vec2(dot(p.xz,vec2(.71,.71))*1.3,h);
          float n0=bruit(m*.55)*.55+bruit(m*1.9)*.30+bruit(m*6.1)*.15,coul=bruit(vec2(m.x*3.1,h*.22)),joint=1.-.34*(1.-smoothstep(.0,.05+d*.0011,abs(fract(h/2.4)-.5)*2.4)),trou=1.-.40*(1.-smoothstep(.05,.10,length((fract(vec2(m.x*.55,h/2.4+.25))-.5)*vec2(1.8,2.4))))*(1.-smoothstep(28.,46.,d));
          c=mix(vec3(.150,.185,.300),vec3(.70,.74,.82),J)*(.24+1.12*tint)*(.70+.52*n0)*(1.-.20*smoothstep(.45,.85,coul))*joint*trou;
          c*=1.-.45*(1.-smoothstep(.2,1.9,h+.5*coul));c+=vec3(.05,.09,.20)*smoothstep(8.,24.,h)*(1.-J)*(.4+tint);
          float y=h-${PONT.h.toFixed(1)},g=exp(y>0.?-y*.20:y*.62)*.92+.08;c+=vu*(vec3(.13,.27,.70)*g+vec3(.20,.24,.30)*g*g)*(.16+.92*min(tint,.72))*(.62+.62*n0)*joint*(1.-.80*J);
        }
        float mist=smoothstep(36.,175.,d)*.86;
        if(eclat.z>.004&&p.z< -535.&&p.z> -600.){ // la lumière du minaret gagne la ville
          float q=length(p.xz-eclat.xy),bas=clamp(eclat.z*.2,0.,1.),v=(1.-smoothstep(6.+bas*52.,16.+bas*78.,q))*bas;
          float a=v*(exp(-max(h-.6,0.)*.36)*.50+.10*eclat.w*exp(-q*.07))*(.25+tint);
          c=mix(c+a*vec3(.19,.40,.98)+a*a*vec3(.16,.20,.22),mix(c,vec3(.13,.40,.98),clamp(a*.85,0.,.85)),J);
          /* une fenêtre de plus s'éclaire à chaque étage ; au dernier, toute la ville est allumée */
          if(k>5.5&&k<6.5)c=mix(c,mix(vec3(.62,.82,1.28),vec3(.05,.30,.92),J),smoothstep(tint*.8,tint*.8+.2,bas)*step(.001,bas)*step(.30,tint));
        }
        if(p.z< -840.){
          float ignition=smoothstep(0.,.28,city-.56*clamp((p.x+77.)/87.,0.,1.));
          float lit=ignition*(1.-.8*J);
          if(k<1.5){
            float uplight=exp(-.34*mod(h+2.48,5.91))*(.5+.5*cos((uv.x+.38)*4.83));
            c=mix(c,vec3(.36,.47,.75)*(.48+tint),.26)*(.59+.47*J+lit*(.5+uplight*.63));
            c+=vec3(.068,.16,.32)*lit*exp(-.82*abs(h-2.6));
            if(h<2.54 && p.z< -879.) c*=.46+.12*cos(uv.x*1.22);
          }else if(k>2.5&&k<3.5)c*=.21+lit*1.65+.66*J;
          else if(k>4.5&&k<5.5)c*=.38+lit*1.02+.46*J;
          mist*=k>6.5?.34:.57;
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
        face(a,b,e,c,m>6&&m<7?m:m+[.16,.06,.43,.64][i]);
      });
      face(...pts.map(t=>t[1]),m===1?-1.63:m>6&&m<7?m:m+.63);   /* négatif : un toit */
    }
    function beam(a,b,r,m=3.24) {
      const ring=p=>[[-r,-r,0],[r,-r,r],[r,r,0],[-r,r,-r]].map(v=>p.map((t,i)=>t+v[i]));
      const u=ring(a),v=ring(b);
      for(let i=0;i<4;i++)face(u[i],v[i],v[(i+1)%4],u[(i+1)%4],m);
    }
    function save(z,r,water=false) {
      sets.push({z,r,water,buffer:vbo(new Float32Array(data)),count:data.length/4});data=[];
    }
    // Les compétences : le minaret carré de Chinguetti et ses ruelles de pierre. Un étage par domaine : la couronne, trois niveaux, puis la ville.
    const graine=seed;
    const ksar=chemin(-558);
    for(let row=0;row<4;row++)for(let i=-7;i<=7;i++){
      const x=ksar+i*6+rand(),z=-562-row*7+rand()*2,h=4+rand()*5+row*1.65;
      solid(x,-2,z,6.65,h+2,6,1,.97);
      solid(x,h,z,6.52,.4,6.05,1);
      for(let j=-1;j<=1;j++){
        solid(x+j*1.72,h-1.64,z+2.99,.48,.67,.18,6.01+rand()*.97);
        solid(x+j*1.72,h-.52,z+3.05,.17,.17,.6,2);
      }
    }
    const tx=ksar+1.5,tz=-555;
    for(let i=-6;i<7;i++){
      const x=ksar+i*5,z=-545-Math.abs(i%3);
      if(Math.abs(i)<2)continue;   /* la place, devant le minaret */
      const h=4.4+rand()*2.6;
      solid(x,-1,z,5.1,h,5,1);
      solid(x,h-1,z,5.2,.29,5,1);
      solid(x,1,z+2.52,1.4,2.3,.1,2);
      for(let j=-2;j<=2;j++)solid(x+j*.27,1.25,z+2.6,.045,1.94,.04,1);
    }
    save(-558,99);
    seed=graine;for(let i=0;i<39;i++)rand();   // la ville d'après garde son dessin
    // Feux de bord de piste entre les deux villes.
    for(let i=0;i<24;i++){
      const z=-594-i*4.2;
      for(const sign of [-1,1]){
        const x=chemin(z)+sign*2.5,y=sol(x,z);
        solid(x,y-.15,z,.045,.50,.045,2);
        solid(x,y+.35,z,.05,.07,.05,3);
      }
    }
    save(-632,75);

    // Bouregreg : rive en pierre, la ville et le pont.
    for(let i=-54;i<55;i++){
      const x=i*2.5-28;
      solid(x,0,-883,2.6,2.55,4,1);
      solid(x,2.52,-881,2.6,.08,.16,3);
    }
    {   /* le pont : deux pylônes en ogive, vingt haubans de chaque côté, une route qui prolonge celle du parcours */
      const P=surPont,H1=PONT.haut,N=44,ord=u=>7+.97*clamp(u),q4=(a,b,c,d,m)=>face(a,b,c,d,m);
      const pave=(u0,u1,v0,v1,y0,y1,m,dessus=m)=>{   /* un tronçon entre u0 et u1, de v0 à v1 ; y suit le tablier */
        const A=[tablier(u0),tablier(u1)],p=(i,v,y)=>P(i?u1:u0,v,A[i]+y);
        q4(p(0,v0,y1),p(1,v0,y1),p(1,v1,y1),p(0,v1,y1),dessus);
        q4(p(0,v0,y0),p(1,v0,y0),p(1,v0,y1),p(0,v0,y1),m);q4(p(0,v1,y0),p(1,v1,y0),p(1,v1,y1),p(0,v1,y1),m);
        q4(p(0,v0,y0),p(0,v1,y0),p(1,v1,y0),p(1,v0,y0),m);
      };
      for(let i=0;i<N;i++){
        const a=mix(-.10,1.02,i/N),b=mix(-.10,1.02,(i+1)/N),o=ord((a+b)/2);
        pave(a,b,-2.35,2.35,-.62,0,8.34,2.1);
        for(const s of [-1,1]){pave(a,b,s*2.2-.13,s*2.2+.13,0,.30,8.62);pave(a,b,s*1.9-.05,s*1.9+.05,.015,.05,o);}
        pave(a,b,-.10,.10,.015,.05,o);
      }
      const ouvre=y=>{const s=y/H1;return s<.28?3.35-1.25*((.28-s)/.28)**2:.30+3.05*Math.cos(Math.PI/2*(s-.28)/.72)**.82;},C=22;
      for(const u of PONT.m){
        const L=PONT.l,a=y=>(.78-.30*y/H1)/L,b=y=>.52-.20*y/H1;
        for(const s of [-1,1])for(let i=0;i<C;i++){
          const y0=-1.2+(H1+1.2)*i/C,y1=-1.2+(H1+1.2)*(i+1)/C,p=(y,du,dv)=>{const k=Math.max(y,0);return P(u+du*a(k),s*(ouvre(k)+dv*b(k)),y);};
          q4(p(y0,-1,-1),p(y0,-1,1),p(y1,-1,1),p(y1,-1,-1),8.50);q4(p(y0,1,-1),p(y0,1,1),p(y1,1,1),p(y1,1,-1),8.20);
          q4(p(y0,-1,1),p(y0,1,1),p(y1,1,1),p(y1,-1,1),s>0?8.16:8.72);q4(p(y0,-1,-1),p(y0,1,-1),p(y1,1,-1),p(y1,-1,-1),s>0?8.66:8.24);
        }
        const [x,,z]=P(u,0,0),yaw=Math.atan2(PONT.d[1],PONT.d[0]);
        solid(x,H1-2.1,z,1.15,2.3,3.0,8,.42,yaw);solid(x,H1+.2,z,.48,1.7,.62,8,.3,yaw);solid(x,PONT.h-1.5,z,1.1,.9,6.4,8,1,yaw);solid(x,-1.4,z,3,1.9,7.6,8,.92,yaw);
        for(const s of [-1,1])for(const e of [-1,1])for(let i=0;i<10;i++){
          const du=e*(1.7+i*1.16)/L,y=H1*.60+i*H1*.033;
          beam(P(u,s*ouvre(y),y),P(u+du,s*2.2,tablier(u+du)+.25),.030,ord(u+du));
        }
      }
      for(const u of [.02,.12,.21,.93]){const [x,,z]=P(u,0,0);solid(x,-1.4,z,.9,tablier(u)+.9,3.4,8,1,Math.atan2(PONT.d[1],PONT.d[0]));}
    }
    // Promenade, éclairage de rive et garde-corps.
    for(let j=0;j<45;j++){
      const x=-87+j*2.72;
      solid(x,1.4,-879.8,.055,2.25,.05,2);
      solid(x,3.58,-879.8,.15,.15,.15,3);
      if(j%2===0)solid(x,1.6,-879.7,1.65,.08,.14,3);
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
    function render(mirror){
      const visible=sets.filter(s=>Math.abs(s.z-cam.P[2])<s.r&&s.z<cam.P[2]+34&&(!mirror||s.water));
      if(!visible.length||mirror&&!ok)return false;
      if(mirror){
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,size,size);
        gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      }
      com(pr);gl.uniform1f(pr.u.mirror,mirror?-1:1);gl.uniform4f(pr.u.eclat,tx,tz,phare.f,minaret.ouvert);gl.uniform1f(pr.u.pont,pont.f);
      for(const s of visible){attr(pr,s.buffer,[['p',3,0],['material',1,3]],4);gl.drawArrays(gl.TRIANGLES,0,s.count);}
      fin(pr);ville.render(mirror,size);
      if(mirror){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);}
      return true;
    }
    /* premier usage d'un nuanceur : la carte graphique le prépare, et l'image attend. Autant le faire avant d'ouvrir le rideau. */
    function chauffe(){
      for(const f of [fb,null]){
        gl.bindFramebuffer(gl.FRAMEBUFFER,f);
        com(pr);gl.uniform1f(pr.u.mirror,1);attr(pr,sets[0].buffer,[['p',3,0],['material',1,3]],4);gl.drawArrays(gl.TRIANGLES,0,3);fin(pr);
      }
      sets.forEach(s=>gl.bindBuffer(gl.ARRAY_BUFFER,s.buffer));
    }
    return {render,image,chauffe};
  })();

  /* Le fil bleu a suivi tout le parcours : il traverse le pont, les haubans s'allument sur son passage, puis la ville. */
  const avancePont = (now, st) => {
    const n = etapes.length - 1; if (etapes[n].k !== 'rabat') return;
    if (pos < n - 1.05) { pont.at = pont.f = light = 0; return; }
    if (st) { pont.f = light = 1; return; } if (!pont.at && pos > n - .40) pont.at = now; if (!pont.at) return;
    const t = now - pont.at - 100; pont.f = lisse(clamp(t / 2200)); light = ss(1000, 2500, t);
  };
  /* traînées et éclats : un seul tampon, un seul tracé. k = travers, long, force, éclat rond ou traînée */
  const bT8=gl.createBuffer();let lueurs=[];
  const trainee=(pts,l,a)=>{   /* de la queue vers la tête */
    const P=cam.P,cote=pts.map((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],r=pts[Math.max(0,i-1)],d=[q[0]-r[0],q[1]-r[1],q[2]-r[2]],e=[p[0]-P[0],p[1]-P[1],p[2]-P[2]],c=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],n=Math.hypot(...c)||1;return c.map(v=>v/n*l);});
    const v=(i,t)=>[...pts[i].map((x,j)=>x+cote[i][j]*t),t,i/(pts.length-1),a,0];
    for(let i=0;i<pts.length-1;i++)lueurs.push(...v(i,-1),...v(i,1),...v(i+1,1),...v(i,-1),...v(i+1,1),...v(i+1,-1));
  };
  const eclat=(p,r,a)=>{const m=cam.W,v=(x,y)=>[p[0]+(m[0]*x+m[1]*y)*r,p[1]+(m[3]*x+m[4]*y)*r,p[2]+(m[6]*x+m[7]*y)*r,x,y,a,1];lueurs.push(...v(-1,-1),...v(1,-1),...v(1,1),...v(-1,-1),...v(1,1),...v(-1,1));};
  const traceLueurs=()=>{
    if(!lueurs.length)return;gl.useProgram(Tr.p);gl.uniformMatrix4fv(Tr.u.VP,false,cam.VP);gl.uniform1f(Tr.u.J,J);gl.bindBuffer(gl.ARRAY_BUFFER,bT8);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(lueurs),gl.DYNAMIC_DRAW);
    attr(Tr,bT8,[['p',3,0],['k',4,3]],7);gl.drawArrays(gl.TRIANGLES,0,lueurs.length/7);fin(Tr);lueurs=[];
  };

  /* Le parcours d'un seul trait. Le fil bleu de la route se soulève à chaque arrêt et dessine l'étape, en volume, sans jamais se couper.
     Quand on avance, le dessin retombe sur la route, file jusqu'à l'arrêt suivant et devient le dessin d'après. Une même ligne, du premier cours au stage à venir. */
  const dessin = (() => {
    const N = 640, Q = Math.PI / 2, HW = .40, PIED = 3.35;
    const VS = `precision highp float;attribute vec3 p;attribute vec4 k;attribute vec2 m;uniform mat4 VP;uniform vec2 mir;varying vec3 w;varying vec4 v;varying vec2 lg;void main(){w=p;if(mir.x>.5)w.y=2.*mir.y-p.y;v=k;lg=m;gl_Position=VP*vec4(w,1.);}`;
    const FS = COM + `uniform vec2 mir;uniform vec4 A;varying vec3 w;varying vec4 v;varying vec2 lg;   /* v : travers, lumière, avancement, sorte ; lg : le long du segment, sa longueur. A : lumière, bout du trait, demi-largeur du cœur, l'impulsion qui passe */
      float chemin(float z){return 7.*sin(z*.019)+3.*sin(z*.043+1.);}
      void main(){float a=A.x;
        if(mir.x>.5){float t=(C.y-mir.y)/max(C.y-w.y,.01);vec2 g=mix(C.xz,w.xz,t);a*=.30*(1.-smoothstep(1.5,2.05,abs(g.x-chemin(g.y))))*exp(-(mir.y-w.y)*.30)*smoothstep(0.,1.1,mir.y-w.y);}   /* le reflet ne vit que sur la route */
        if(v.w>.5){gl_FragColor=vec4(mix(vec3(.022,.072,.27),vec3(.20,.31,.55),J)*a*v.y,a*v.y*mix(.52,.56,J));return;}
        float x=length(vec2(v.x,lg.x-clamp(lg.x,0.,lg.y))),c=exp(-x*x/(A.z*A.z)),h=exp(-x*mix(8.,4.,step(.5,mir.x)))*(1.-smoothstep(HAUTEUR*.6,HAUTEUR,x)),q=exp(-pow((v.z-A.w)*26.,2.)),b=exp(-pow((v.z-A.y)*60.,2.))*step(A.y,.995);
        float e=v.y*(1.-smoothstep(A.y-.003,A.y,v.z))*a;
        vec3 n=(vec3(.74,.88,1.22)*c*(.86+.9*q+1.5*b)+vec3(.07,.26,1.05)*h*(.66+1.3*q+2.*b))*e;
        if(J>.5)gl_FragColor=vec4(mix(vec3(1.),vec3(.02,.16,.72),clamp((c+h*.20)*e,0.,1.)),1.);else gl_FragColor=vec4(n,1.);}`.replace(/HAUTEUR/g, HW.toFixed(2));
    const pr = prog(VS, FS), bL = vbo(new Float32Array(1)), T2 = new Float32Array((N - 1) * 36), bP = vbo(new Float32Array(1)), bI = gl.createBuffer(), union = gl.getExtension('EXT_blend_minmax');
    { const I = new Uint16Array((N - 1) * 6); for (let i = 0; i < N - 1; i++) I.set([0, 1, 2, 2, 1, 3].map(v => v + i * 4), i * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); }
    const arc = (x, y, r, a, b, n = 16, z = () => 0) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return [x + Math.cos(t) * r, y + S(t) * r, z(t)]; });
    const courbe = (a, b, c, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return a.map((v, j) => u * u * v + 2 * u * t * b[j] + t * t * c[j]); });
    const plat = (y, rx, rz, r) => { const c = [[rx - r, rz - r, Q], [rx - r, -rz + r, 0], [-rx + r, -rz + r, -Q], [-rx + r, rz - r, -2 * Q]], R = [[0, y, rz]]; for (const [cx, cz, a] of c) for (let i = 0; i <= 7; i++) { const t = a - Q * i / 7; R.push([cx + Math.cos(t) * r, y, cz + S(t) * r]); } R.push([0, y, rz]); return R; };   /* un rectangle arrondi, posé à plat */
    const penche = (P, a) => P.map(([x, y, z]) => [x, y * Math.cos(a) - z * S(a), y * S(a) + z * Math.cos(a)]), couche = (P, a) => P.map(([x, y, z]) => [x * Math.cos(a) - y * S(a), x * S(a) + y * Math.cos(a), z]);
    /* une étape : des morceaux [points, lumière] tracés l'un après l'autre ; des vitres ; des points de lumière */
    const cadre = [[0, -1.9, 0], ...arc(-2.35, -1.45, .45, -Q, -2 * Q, 9), ...arc(-2.35, 1.45, .45, 2 * Q, Q, 9), ...arc(2.35, 1.45, .45, Q, 0, 9), ...arc(2.35, -1.45, .45, 0, -Q, 9), [0, -1.9, 0]];
    const g = .58, R1 = 1.08, gel = [[0, -R1, 0], ...arc(-1.25, 0, R1, -Q, -3 * Q, 22), ...arc(1.25, 0, R1, Q, -Q, 22), [0, -R1, 0]], bague = Array.from({ length: 37 }, (_, i) => { const t = -Q + TAU * i / 36; return [0, S(t) * R1, Math.cos(t) * R1]; }), moitie = [[0, R1, 0], ...arc(-1.25, 0, R1, Q, 3 * Q, 16), [0, -R1, 0]];
    const toque = .46, B = 2.95, bol = (a, b) => Array.from({ length: 15 }, (_, i) => { const t = mix(a, b, i / 14); return [Math.cos(t) * 1.6, -1 - S(t) * .18, S(t) * 1.45]; }), plan = [[B, .8, 0], [0, .8, -B], [-B, .8, 0], [0, .8, B], [B, .8, 0]], w = 1.55, dp = 1.15, h = 2.35;
    const RACK = [[-1.72, -1.16], [-.98, -.42], [-.24, .32]], coin = (y, s, a, b) => Array.from({ length: 8 }, (_, i) => { const t = mix(a, b, i / 7); return [s * (1.57 + Math.cos(t) * .38), y, .82 + S(t) * .38]; });
    const boitier = (a, b, toit) => [[0, a, 1.2], ...coin(a, 1, Q, 0), ...(toit ? [[1.95, b, .82], [1.95, b, -.82], ...coin(b, 1, 0, Q).map(([x, y, z]) => [x, y, -z]), ...coin(b, -1, Q, 0).map(([x, y, z]) => [x, y, -z])] : []), ...(toit ? [[-1.95, b, .82], ...coin(b, -1, 0, Q), ...coin(b, 1, Q, 0), ...coin(b, 1, 0, Q), ...coin(b, -1, Q, 0)] : [...coin(b, 1, 0, Q), ...coin(b, -1, Q, 0)]), ...coin(a, -1, 0, Q), [0, a, 1.2]];
    const FIG = [
      { l: 0, t: [[cadre, 1], [[[.62, -1.02, .5], [-.5, -1.02, .5]], 1], [[[-1.85, -1.02, .5], [-1.0, -.36, .5], [-1.85, .30, .5]], 1], [[[-2.8, 1.05, 0], [2.8, 1.05, 0]], .9]], v: [cadre], p: [[-2.35, 1.47, 0, .30], [-1.97, 1.47, 0, .30], [-1.59, 1.47, 0, .30]] },   /* ISCAE : la première invite de commande */
      { l: 0, t: [[[[-2.75, -1.36, 0], [-2.74, -1.36, 0]], 1], [[[-1.95, -1.36, 0], [-1.95, 1.15, 0], [-1.95, .40, 0], ...arc(-1.15, .40, .8, 2 * Q, 0, 22, t => .55 * S(t)), [-.35, -1.36, 0], [-.35, .40, 0], ...arc(.45, .40, .8, 2 * Q, 0, 22, t => .55 * S(t)), [1.25, -1.36, 0]], 1], [[[2.2, -1.36, 0], [2.2, 1.15, 0], [2.2, .40, 0], ...arc(3.0, .40, .8, 2 * Q, Q * .5, 16, t => .45 * S(t))], 1]], v: [], p: [[-2.75, -1.36, 0, .62]] },   /* NIC.mr : le .mr de la Mauritanie, écrit à la main */
      { l: .12, t: [[couche(gel, g), 1], [couche(bague, g), .95], [[[2.35, 1.15, 0], [2.35, 2.05, 0]], 1], [[[1.9, 1.6, 0], [2.8, 1.6, 0]], 1]], v: [couche(moitie, g)], p: [] },   /* Syskat : une gélule */
      { l: 0, t: [[penche([...bol(Q, 0), [1.6, -.12, 0], ...bol(0, 2 * Q), [-1.6, -.12, 0]], toque * .6), 1], [penche([[-B, .8, 0], [0, .8, B], [B, .8, 0], [0, .8, -B], [-B, .8, 0]], toque), 1], [[...penche([[0, .8, 0], [1.75, .8, 1.15]], toque), [1.75, -1.55, 1.3]], 1]], v: [penche(plan, toque)], p: [[1.75, -1.7, 1.3, .55]] },   /* le Master : la toque */
      { l: 0, t: [...RACK.flatMap(([a, b], i) => [[penche(boitier(a, b, i === 2), .30), 1], [penche([[1.25, (a + b) / 2, 1.2], [.35, (a + b) / 2, 1.2]], .30), .8]]), [arc(0, .95, .42, Q * 1.5, Q * .5, 10), 1], [arc(0, .95, .86, Q * .5, Q * 1.5, 14), .85], [arc(0, .95, 1.30, Q * 1.5, Q * .5, 18), .6]], v: [penche(plat(RACK[2][1], 1.95, 1.2, .38), .30), ...RACK.map(([a, b]) => penche([[-1.9, a, 1.1], [-1.9, b, 1.1], [1.9, b, 1.1], [1.9, a, 1.1]], .30))], p: RACK.map(([a, b]) => [...penche([[-1.3, (a + b) / 2, 1.2]], .30)[0], .34]) },   /* NIC.mr, encore : des serveurs qui répondent */
      { l: -.42, t: [[[[.42, -h, dp], [.42, -1.05, dp], [-.42, -1.05, dp], [-.42, -h, dp]], 1], [[[-w, -h, dp], [-w, h, dp], [w, h, dp], [w, -h, dp]], 1], [[[w, h, dp], [w, h, -dp], [w, -h, -dp]], .85], ...[1.45, .6, -.25].flatMap((y, r) => (r % 2 ? [.95, 0, -.95] : [-.95, 0, .95]).map(x => [[[x - (r % 2 ? -.24 : .24), y, dp], [x + (r % 2 ? -.24 : .24), y, dp]], .85]))], v: [[[-w, -h, dp], [-w, h, dp], [w, h, dp], [w, -h, dp]], [[w, -h, dp], [w, h, dp], [w, h, -dp], [w, -h, -dp]]], p: [[0, -1.75, dp, 1.0]], porte: 1 }   /* PFE : votre entreprise, la porte est éclairée */
    ].map(f => {
      /* la tige en courbe puis les morceaux, recoupés en N points réguliers : le même nombre pour tous, c'est ce qui permet de passer d'un dessin à l'autre.
         Le saut d'un morceau au suivant tient dans un seul segment, éteint : on ne le voit que lorsque la ligne redevient droite, sur la route. */
      const O = f.t[0][0][0], dx = O[0], dy = O[1] + PIED, tige = [...Array(25)].map((_, i) => { const t = i / 24, u = 1 - t, p = [[0, 0, 0], [0, 0, -.9], [dx * .9, dy * .18, O[2] - .5], [dx, dy, O[2]]], w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t], q = [0, 1, 2].map(c => p.reduce((s, v, k) => s + v[c] * w[k], 0)); return [q[0], q[1] - PIED, q[2]]; });
      const M = [[[...tige, ...f.t[0][0].slice(1)], f.t[0][1]], ...f.t.slice(1)].map(([P, b]) => { const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(...P[i].map((v, c) => v - P[i - 1][c]))); return { P, b, D, l: D[D.length - 1], n: 0 }; }), T = M.reduce((s, m) => s + m.l, 0);
      let reste = N; M.forEach(m => { m.n = Math.max(6, Math.round(N * m.l / T)); reste -= m.n; }); M.reduce((a, m) => m.n > a.n ? m : a).n += reste;
      const P = new Float32Array(N * 4); let o = 0;
      for (const m of M) {
        const R = []; for (let i = 0, k = 1; i < m.n; i++) { const q = m.l * i / (m.n - 1); while (k < m.P.length - 1 && m.D[k] < q) k++; const u = clamp((q - m.D[k - 1]) / (m.D[k] - m.D[k - 1] || 1)); R.push(m.P[k - 1].map((v, c) => mix(v, m.P[k][c], u))); }
        for (let t = 0; t < 2; t++) { const q = R.map(p => p.slice()); for (let i = 1; i < R.length - 1; i++) R[i] = R[i].map((_, c) => (q[i - 1][c] + 2 * q[i][c] + q[i + 1][c]) / 4); }   /* les angles s'arrondissent à peine, comme un fil qu'on plie */
        R.forEach((p, i) => { P.set([...p, i < R.length - 1 ? m.b : 0], o); o += 4; });
      }
      return { ...f, P };
    });
    const tourne_ = { a: 0, v: 0, tenu: false }, X = new Float32Array(N * 3), B_ = new Float32Array(N), boite = [0, 0, 0, 0]; let bouge_ = false, racine = -622, etat = null;
    const force = () => iRoute < 0 ? 0 : calme() ? +(Math.round(pos) === iRoute) : clamp(1.62 - Math.abs(pos - iRoute) * 2);
    const bouge = (now, dt, st) => {
      const q = tourne_; bouge_ = q.tenu; if (st) { q.a = q.v = 0; return; }
      if (!q.tenu && (q.a || q.v)) { const b = Math.round((q.a + q.v * .25) / TAU) * TAU, w = 4.2, x = q.a - b, k = (q.v + w * x) * dt, e = Math.exp(-w * dt); q.v = (q.v - w * k) * e; q.a = b + (x + k) * e; bouge_ = true; if (Math.abs(q.a - b) < .002 && Math.abs(q.v) < .01) { q.a = q.v = 0; } }
    };
    /* où est chaque point de la ligne : dans le dessin i, sur la route, ou dans le dessin suivant */
    const place = () => {
      const st = calme(), m = clamp(marche.i, 0, 5), i = Math.min(4, Math.floor(m)), k = m - i, e = haut && W < H ? .96 : 1.06;
      const lieu = n => { const z = borneZ(n), f = FIG[n], a = f.l + tourne_.a + (st ? 0 : S(T * .55) * .13 + ax * .34) ; return { z, x: chemin(z), y: borneY(n), c: Math.cos(a), s: S(a), P: f.P }; }, a = lieu(i), b = lieu(Math.min(5, i + 1));
      const va = (o, j, r) => { const P = o.P, u = P[j], v = P[j + 1], w = P[j + 2]; r[0] = o.x + (u * o.c + w * o.s) * e; r[1] = o.y + .10 + (v + PIED) * e; r[2] = o.z + (-u * o.s + w * o.c) * e; }, A = [0, 0, 0], Bb = [0, 0, 0];
      for (let n = 0; n < N; n++) {
        const s = n / (N - 1), j = n * 4, ta = lisse(clamp((k * 1.95 - (1 - s) * .55) / .75)), tb = lisse(clamp((k * 1.95 - .65 - (1 - s) * .55) / .75)); let x, y, z, l;
        if (ta < 1) { va(a, j, A); } if (tb > 0) va(b, j, Bb);
        if (ta <= 0) { [x, y, z] = A; l = a.P[j + 3]; } else if (tb >= 1) { [x, y, z] = Bb; l = b.P[j + 3]; }
        else { const zr = mix(a.z, b.z, s), xr = chemin(zr), yr = mix(a.y, b.y, s) + .10; x = xr; y = yr; z = zr; l = .9; if (ta < 1) { x = mix(A[0], x, ta); y = mix(A[1], y, ta * ta); z = mix(A[2], z, ta); l = a.P[j + 3] ? mix(a.P[j + 3], l, ta) : l * ta ** 3; } if (tb > 0) { x = mix(x, Bb[0], tb); y = mix(y, Bb[1], Math.sqrt(tb)); z = mix(z, Bb[2], tb); l = b.P[j + 3] ? mix(l, b.P[j + 3], tb) : l * (1 - tb) ** 3; } }
        X[n * 3] = x; X[n * 3 + 1] = y; X[n * 3 + 2] = z; B_[n] = l;
      }
      racine = X[2]; etat = { i, k, e, a, b, lieu };
    };
    const ruban = () => {   /* un rectangle face à la caméra par segment, qui dépasse d'une demi-largeur à chaque bout */
      const C = cam.P, M = cam.W; for (let n = 0, o = 0; n < N - 1; n++) {
        const a = n * 3, b = a + 3; let ex = X[a] - C[0], ey = X[a + 1] - C[1], ez = X[a + 2] - C[2]; const r = 1 / Math.hypot(ex, ey, ez); ex *= r; ey *= r; ez *= r;
        let dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2]; const q = dx * ex + dy * ey + dz * ez; dx -= q * ex; dy -= q * ey; dz -= q * ez; let l = Math.hypot(dx, dy, dz); if (l < 1e-5) { dx = M[0]; dy = M[3]; dz = M[6]; l = 0; } else { dx /= l; dy /= l; dz /= l; }
        const sx = (dy * ez - dz * ey) * HW, sy = (dz * ex - dx * ez) * HW, sz = (dx * ey - dy * ex) * HW;
        for (let e = 0; e < 2; e++) { const j = e ? b : a, u = e ? HW : -HW; for (let t = -1; t < 2; t += 2) { T2[o++] = X[j] + dx * u + sx * t; T2[o++] = X[j + 1] + dy * u + sy * t; T2[o++] = X[j + 2] + dz * u + sz * t; T2[o++] = HW * t; T2[o++] = B_[n]; T2[o++] = (n + e) / (N - 1); T2[o++] = 0; T2[o++] = e ? l + HW : -HW; T2[o++] = l; } }
      }
    };
    return { force, bouge, tourne: tourne_, get vif() { return bouge_; }, get racine() { return racine; }, get place() { const n = Math.round(marche.i), z = borneZ(n); return [chemin(z), z]; },
      dessine() {
        const f = force(); if (f <= 0) return; place(); ruban();
        const st = calme(), arrive = st || pos >= iRoute ? 1 : ss(iRoute - .40, iRoute - .01, pos), m = clamp(marche.i, 0, 5), n = Math.round(m), q = Math.abs(m - n), d = Math.hypot(...[0, 1, 2].map(c => X[c] - cam.P[c])), y0 = mix(borneY(Math.floor(m)), borneY(Math.min(5, Math.ceil(m))), m % 1), px = 2 * d * Math.tan((haut ? 27 : 21) * Math.PI / 180) / H, coeur = Math.max(.040, px * 1.15), imp = st ? -1 : (T * .16) % 1.3 - .1;
        com(pr); gl.uniform4f(pr.u.A, f, arrive >= 1 ? 1.01 : arrive, coeur, imp);
        /* les vitres, une fois le dessin posé */
        const fv = f * arrive ** 4 * (1 - ss(.0, .16, q)), F = FIG[n], o = etat.lieu(n), mo = ([u, v, w]) => [o.x + (u * o.c + w * o.s) * etat.e, o.y + .10 + (v + PIED) * etat.e, o.z + (-u * o.s + w * o.c) * etat.e], tri = [];
        if (fv > .01) for (const P of F.v) { const M = P.map(mo); for (let i = 1; i < M.length - 1; i++) for (const p of [M[0], M[i], M[i + 1]]) tri.push(...p, 0, fv, 0, 1); }
        gl.bindBuffer(gl.ARRAY_BUFFER, bL); gl.bufferData(gl.ARRAY_BUFFER, T2, gl.DYNAMIC_DRAW); if (tri.length) { gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tri), gl.DYNAMIC_DRAW); }
        const passe = mir => { gl.uniform2f(pr.u.mir, mir, y0 + .02); if (tri.length && !mir) { attr(pr, bP, [['p', 3, 0], ['k', 4, 3]], 7); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 7); } attr(pr, bL, [['p', 3, 0], ['k', 4, 3], ['m', 2, 7]], 9); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI); if (union) { gl.blendEquation(J > .5 ? union.MIN_EXT : union.MAX_EXT); gl.blendFunc(gl.ONE, gl.ONE); } else if (J > .5) gl.blendFunc(gl.ZERO, gl.SRC_COLOR); else gl.blendFunc(gl.ONE, gl.ONE); gl.drawElements(gl.TRIANGLES, (N - 1) * 6, gl.UNSIGNED_SHORT, 0); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
        gl.disable(gl.DEPTH_TEST); gl.uniform4f(pr.u.A, f, arrive >= 1 ? 1.01 : arrive, coeur * 2.6, imp); passe(1); gl.enable(gl.DEPTH_TEST); gl.uniform4f(pr.u.A, f, arrive >= 1 ? 1.01 : arrive, coeur, imp); passe(0); fin(pr);
        if (fv > .01) for (const p of F.p) eclat(mo(p), p[3] * etat.e, fv * (F.porte ? .9 + (st ? 0 : .25 * S(T * 2.2)) : 1));
        /* l'endroit que l'on peut toucher */
        const E = []; for (const u of [-3, 3]) for (const v of [-2.3, 2.3]) E.push(ecran(mo([u, v, 0]))); boite[0] = Math.min(...E.map(e => e[0])); boite[1] = Math.max(...E.map(e => e[0])); boite[2] = Math.min(...E.map(e => e[1])); boite[3] = Math.max(...E.map(e => e[1]));
      },
      sous(x, y) { return route.pas && Math.abs(pos - iRoute) < .3 && x >= boite[0] && x <= boite[1] && y >= boite[2] && y <= boite[3] ? this : null; }, boite,
      go() { const n = Math.round(marche.i); if (n < 5) route.aller(n + 1); else route.s.querySelector('[data-ecrire]').click(); }
    };
  })();

  /* Le minaret de Chinguetti est fait de cinq blocs, un par domaine. Quand on arrive, ils se séparent : la lumière du fil bleu passe au milieu.
     L'étage choisi sort de la tour et vient se poser devant le visiteur, ses technologies gravées dans la pierre. Les textes viennent de la page (.et). */
  const minaret = (() => {
    const n = etage.n, h0 = 4, ecart = 2.05, tx = chemin(-558) + 1.5, tz = -555, yaw0 = .28, pied = 1.15, larg = y => 9 - .05 * y;
    const VS = `attribute vec3 p,n;attribute vec2 q,k;uniform mat4 VP;uniform vec4 pose,etat;varying vec3 w,N;varying vec2 u,f;
      vec3 to(vec3 v){float c=cos(pose.w),s=sin(pose.w);return vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);}
      void main(){float b=-2.6*(1.-etat.x);vec3 v=p;v.y=max(v.y,b);w=pose.xyz+to(v*etat.w);N=to(n);u=q;f=k;if(k.x<.5)u.y=max(u.y,b);gl_Position=VP*vec4(w,1.);}`;
    const FS = COM + `
      varying vec3 w,N;varying vec2 u,f;uniform sampler2D mots;uniform vec4 etat;uniform float ouv;${PIERRE}
      void main(){
        float d0=distance(C,w),d=d0/etat.w,x=etat.x,i=etat.z,cote=step(f.x,.5),lum=pierre(u,i*3.+f.y,d);vec3 n=normalize(N);
        /* le texte : deux mises en page par étage dans la même image, le nom seul (rouge) ou le nom et ses technologies (vert), et leur halo (bleu) */
        vec2 t=vec2((u.x+4.)/8.,u.y/4.);float dans=cote*step(mod(f.y,2.),.5)*step(0.,t.x)*step(t.x,1.)*step(0.,t.y)*step(t.y,1.),y=smoothstep(.15,.6,x);
        vec2 v=(vec2(mod(i,2.),floor(i*.5+.01))+vec2(t.x,1.-t.y))*vec2(.5,.25);
        vec4 M=texture2D(mots,v)*dans,M2=texture2D(mots,v+vec2(-.0016,-.0016))*dans;float m=mix(M.r,M.g,y),m2=mix(M2.r,M2.g,y);
        lum=mix(lum,mix(.60,.86,J)+.10*bruit(u*3.)+.05*bruit(u*24.),dans*max(x*.66,.42*ouv*smoothstep(1.55,1.0,abs(u.y-2.))));                         /* la pierre est polie là où l'on grave */
        float dif=max(dot(n,L),0.),ap=max(dot(n,vec3(-.43,.36,.83)),0.),li=mix(.34+.98*dif+.42*ap,.62+.42*dif+.36*ap,J);li*=mix(1.,mix(.56,1.,J),x*cote);li*=mix(1.,mix(.80,1.,J),dans*ouv*(1.-x));
        vec3 c=mix(vec3(.34,.45,.74),vec3(.90,.94,1.),J)*lum*li;
        c*=1.-.35*cote*smoothstep(.55,.0,4.-u.y)*(1.-ouv*.6);                                  /* l'ombre de la corniche */
        /* la lumière sort des blocs séparés */
        vec3 bleu=mix(vec3(.13,.32,1.04),vec3(.10,.34,.95),J);float fuite=cote*(exp(-u.y*1.7)*step(i,3.5)+exp(-(4.-u.y)*1.7)*step(.5,i))*(.55+.45*lum);
        if(f.x>.5&&f.x<2.5){float r=length(u);fuite=(1.35*exp(-r*.40)+.25)*(.45+.75*lum);}
        fuite*=mix(1.,.55,x*cote);c=mix(c+bleu*fuite*ouv*.62,mix(c,bleu,clamp(fuite*ouv*.50,0.,.8)),J);
        /* les meurtrières, sur les deux autres faces */
        if(cote*step(.5,mod(f.y,2.))>.5){vec2 b=abs(vec2(mod(u.x+1.5,3.)-1.5,u.y-2.1))-vec2(.20,.62);float e=max(b.x,b.y),a=.004+d*.0012;
          c*=mix(.55,1.,smoothstep(0.,.10,e));c=mix(mix(mix(vec3(.010,.018,.05),vec3(.16,.22,.36),J),mix(vec3(.66,.84,1.30),bleu,J),ouv*(.55+.45*smoothstep(1.5,2.7,u.y))),c,smoothstep(-a,a,e));}
        /* la gravure : un creux, une arête éclairée, puis la lumière qui remplit la lettre de gauche à droite */
        float ecrit=smoothstep(0.,.35,etat.y*1.35-t.x),force=mix(.88*ouv,ecrit,y),cr=clamp(ouv*2.,0.,1.);
        c*=1.-.62*m*cr;c+=(m2-m)*cr*mix(vec3(.10,.15,.28),vec3(.16),J)*(1.-.5*force);
        c=mix(c,mix(mix(vec3(.62,.78,1.10),vec3(.95,.98,1.05),y),vec3(.02,.15,.58),J),m*force);
        c+=bleu*M.b*y*ecrit*(1.-m)*mix(.42,.05,J);
        c=mix(c,ciel(normalize(vec3(w.x-C.x,.4,w.z-C.z))),smoothstep(36.,175.,d0)*.86*(1.-x));
        gl_FragColor=vec4(c,1.);
      }`;
    const pr = prog(VS, FS), D = [], bouts = [];
    const quad = (P, Q, N, k, f) => [0, 1, 2, 0, 2, 3].forEach(i => D.push(...P[i], ...N, ...Q[i], k, f));
    /* un bloc : w0 en bas, w1 en haut, centré en (x, z) ; faces 0 à 3 : devant, droite, derrière, gauche */
    const bloc = (x, y, z, w0, w1, h, k, dy = 0) => {
      for (let f = 0; f < 4; f++) { const c = [1, 0, -1, 0][f], s = [0, 1, 0, -1][f], p = (a, w, y) => [x + (a * c + s) * w / 2, y, z + (-a * s + c) * w / 2], N = [s, 0, c]; quad([p(-1, w0, y), p(1, w0, y), p(1, w1, y + h), p(-1, w1, y + h)], [[-w0 / 2, dy], [w0 / 2, dy], [w1 / 2, dy + h], [-w1 / 2, dy + h]], N, k, f); }
      for (const [yy, w, s, kk] of [[y + h, w1, 1, k ? k : 1], [y, w0, -1, k ? k : 2]]) { const e = w / 2, q = [[-e, -e], [e, -e], [e, e], [-e, e]]; quad(q.map(([a, b]) => [x + a, yy, z + b]), q, [0, s, 0], kk, 5); }
    };
    for (let i = 0; i < n; i++) {
      const o = D.length / 10, y = (n - 1 - i) * h0, a = larg(y), b = larg(y + h0); bloc(0, i === n - 1 ? -2.6 : 0, 0, i === n - 1 ? a + .13 : a, b, i === n - 1 ? h0 + 2.6 : h0, 0, i === n - 1 ? -2.6 : 0);
      bloc(0, h0 - .30, 0, b + .26, b + .24, .24, 3);
      if (!i) { for (const s of [-1, 1]) for (const t of [-1, 1]) { bloc(s * (b / 2 - .62), h0, t * (b / 2 - .62), 1.24, .62, 1.75, 3); bloc(s * (b / 2 - .62), h0 + 1.75, t * (b / 2 - .62), .40, .16, .62, 3); } for (const [s, t] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) bloc(s * (b / 2 - .3), h0, t * (b / 2 - .3), .6, .5, .5, 3); }
      bouts.push([o, D.length / 10 - o]);
    }
    const bf = vbo(new Float32Array(D)); D.length = 0;

    /* ---- les textes, gravés une fois dans une image de 2048 points ; refaits quand la langue change ; un étage par image affichée, pour ne jamais arrêter l'animation ---- */
    let im = null, fait = '', file = [];
    const grave = () => {
      const E = [...etage.s.querySelectorAll('.et>li')].map(l => [l.querySelector('h3').textContent, l.querySelector('p').textContent.split('·').map(t => t.replace(/\u00a0/g, ' ').trim())]), cle = JSON.stringify(E); if (cle === fait) return; fait = cle;
      const [c, x] = toile(2048, 2048), X = 1024, Y = 512, M = 58, po = (w, t) => `${w} ${t}px Geist,-apple-system,Inter,system-ui,sans-serif`; x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 2048); x.globalCompositeOperation = 'lighter'; x.textBaseline = 'middle';
      file = E.map(([nom, L], i) => () => {
        x.save(); x.translate(i % 2 * X, Math.floor(i / 2) * Y); x.beginPath(); x.rect(2, 2, X - 4, Y - 4); x.clip();
        let t = 168; x.font = po(600, t); t = Math.min(t, t * (X - 50) / x.measureText(nom).width); x.font = po(600, t); x.textAlign = 'center'; x.fillStyle = '#f00'; x.fillText(nom, X / 2, Y / 2);
        x.textAlign = 'left'; let f = 112, R; const coupe = l => { const R = ['']; for (const m of L) { const a = R[R.length - 1], b = a ? a + ' · ' + m : m; if (a && x.measureText(b).width > l) R.push(m); else R[R.length - 1] = b; } return R; };
        for (; f > 40; f -= 2) { x.font = po(600, f); R = coupe(X - 2 * M); if (R.length * f * 1.2 <= Y - 196 && R.every(r => x.measureText(r).width <= X - 2 * M)) break; }
        for (let l = X - 2 * M; l > 200; l -= 12) { const Q = coupe(l); if (Q.length > R.length || Q.some(r => x.measureText(r).width > l)) break; R = Q; }   /* des lignes de longueurs proches, jamais un mot seul en bas */
        const ecris = (dx, c1, c2) => { x.font = po(500, 50); x.fillStyle = c1; x.fillText(nom, M + dx, 84); x.font = po(600, f); x.fillStyle = c2; R.forEach((r, j) => x.fillText(r, M + dx, 138 + (Y - 196) / 2 + (j - (R.length - 1) / 2) * f * 1.2)); };
        ecris(0, '#0a0', '#0f0'); x.shadowColor = '#00f'; x.shadowBlur = 34; x.shadowOffsetX = 4096; ecris(-4096, '#000', '#000'); x.restore();
      });
      file.push(() => {
      if (!im) im = tex(); gl.bindTexture(gl.TEXTURE_2D, im); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); c.width = c.height = 1; });
    };
    A.onLang && A.onLang(() => { if (im) { grave(); vit(); } });
    if (document.fonts) Promise.all([document.fonts.load('600 80px Geist'), document.fonts.load('500 50px Geist')]).then(() => { if (im) { fait = ''; grave(); vit(); } }).catch(() => {});

    /* ---- le mouvement : chaque valeur est un ressort amorti ---- */
    const sort = Array.from({ length: n }, () => ({ x: 0, v: 0, l: 0 })), ouv = { x: 0, v: 0 }, tourne = { a: 0, v: 0, tenu: false }, poses = Array.from({ length: n }, () => [0, 0, 0, 0, 1]);
    let bouge_ = false, chute = -9e9, montre = false, fini = false;
    const ressort = (r, but, w, dt) => { const x = r.x - but, k = (r.v + w * x) * dt, e = Math.exp(-w * dt); r.v = (r.v - w * k) * e; r.x = but + (x + k) * e; if (Math.abs(r.x - but) < .002 && Math.abs(r.v) < .010) { r.x = but; r.v = 0; return false; } return true; };
    const bouge = (now, dt, st) => {
      const pres = Math.abs(pos - iSavoir); if (!im && !file.length && (pres < 1.1 || now - t0 > 4500)) grave(); if (file.length) do file.shift()(); while (file.length && (st || !im && pres < .7));
      if (st || !etage.pas) { ouv.x = pres < .75 ? 1 : 0; sort.forEach(s => { s.x = s.v = s.l = 0; }); tourne.a = 0; bouge_ = file.length > 0; return; }
      /* Une pierre n'est dehors que tant qu'on l'affiche : elle rentre dès qu'on change d'étage, dès qu'on quitte la scène, et après le dernier étage. Alors la tour se referme. */
      fini = etage.ou(etapes[iSavoir], H) > n + .02; montre = pres < .06 || montre && pres < .12;
      const bord = (r, a, b) => { const c = 1 - ss(a, b, pres); if (r.x > c) { r.x = c; r.v = Math.min(r.v, 0); } }; sort.forEach(s => bord(s, .12, .42)); bord(ouv, .30, .62);
      const la = !fini && pres < (ouv.x > .5 ? .30 : .34), libre = i => sort.every((s, j) => j === i || s.x < .40); let m = false; if (la && ouv.x < .01 && !ouv.v) chute = now;
      sort.forEach((s, i) => { const but = la && montre && ouv.x > .72 && i === etage.i && (s.x > .02 || libre(i)) ? 1 : 0; m = ressort(s, but, but ? 5.6 : 7.2, dt) || m; const l = but && s.x > .55 ? 1 : 0; s.l += clamp(l - s.l, -dt * 4, dt * 1.35); if (s.l !== l) m = true; });
      m = ressort(ouv, la || sort.some(s => s.x > .12) ? 1 : 0, 3.6, dt) || m;
      if (!tourne.tenu) { const but = Math.round((tourne.a + tourne.v * .25) / Math.PI) * Math.PI, r = { x: tourne.a, v: tourne.v }; m = ressort(r, but, 4.2, dt) || m; tourne.a = r.x; tourne.v = r.v; if (!m && but) tourne.a = 0; } else m = true;
      bouge_ = m || now - chute < 2600 || file.length > 0;
    };
    /* où se pose l'étage sorti : à gauche de la tour sur un grand écran, sous la tour sur un téléphone debout */
    const place = () => {
      const c = ecran([tx, 8, tz]), m = Math.abs(ecran([tx + 5.4, 8, tz])[0] - c[0]), debout = haut && W < H, bas = Math.min(H, innerHeight);
      if (debout) { const l = Math.min(W - 28, 620), sol_ = ecran([tx, 0, tz + 5])[1], h = l * .5; return [W / 2, Math.min((sol_ + bas) / 2 + h * .04, bas - h / 2 - 26), l, true]; }
      const g = Math.max(W * .05, 24), d = c[0] - m - W * .02, l = Math.min(d - g, H * 1.02, 980); return [(g + d) / 2, H * .5, l, false];
    };
    const rect = (p, a) => { const e = a / 2 * p[4], c = Math.cos(p[3]), s = S(p[3]), R = []; for (const u of [-e, e]) for (const v of [-e, e]) for (const y of [0, h0 * p[4]]) R.push(ecran([p[0] + u * c - v * s, p[1] + y, p[2] + u * s + v * c])); return R.some(r => r[2] <= 0) ? null : [Math.min(...R.map(r => r[0])), Math.max(...R.map(r => r[0])), Math.min(...R.map(r => r[1])), Math.max(...R.map(r => r[1]))]; };
    const pose = () => {
      const [X0, Y0, l0, debout] = place(), Z0 = debout ? 4.2 : 9, F = cam.F, M = cam.W, fo = 1 / Math.tan((haut ? 27 : 21) * Math.PI / 180), o = ouv.x;
      /* la pierre, face au visiteur : sa largeur et son milieu, en pixels, deviennent une place dans le décor ; deux mesures suffisent à la caler */
      const devant_ = (a, st) => {
        let X = X0, Y = Y0, l = l0, p; for (let m = 0; m < 4; m++) {
          const wx = ((X / W * 2 - 1) - cam.sx) * Z0 * W / (H * fo), wy = ((1 - Y / H * 2) - cam.sy) * Z0 / fo, e = l * 2 * Z0 / (fo * H * a), f = 1 + a * e / 2 / Z0;
          p = [0, 1, 2].map(j => cam.P[j] + (F[j] * Z0 + M[j * 3] * wx + M[j * 3 + 1] * (wy - h0 / 2 * e)) * f); p.push(cam.Y + Math.atan2(wx, Z0) + (debout ? .12 : .44), e); const r = rect(p, a); if (!r || m === 3) break;
          const q = Math.min(l0 / (r[1] - r[0]), H * (debout ? .40 : .66) / (r[3] - r[2])); l *= q; X += X0 - (r[0] + r[1]) / 2; Y += Y0 - (r[2] + r[3]) / 2; }
        return p;
      };
      for (let i = 0; i < n; i++) {
        const s = sort[i].x, y0 = pied + (n - 1 - i) * (h0 + ecart * o), k = clamp(s), a = larg((n - 1 - i) * h0), A = [tx, y0, tz, yaw0 + tourne.a], R = k ? devant_(a) : A, e = R[4];
        if (!k) { poses[i] = [...A, 1]; continue; }
        /* il sort d'abord droit devant lui, puis glisse vers le visiteur */
        const q = k * k * (3 - 2 * k), t = Math.pow(q, .9), v = [-S(yaw0), Math.cos(yaw0)], B = [A[0] + v[0] * 9, y0 + .4, A[2] + v[1] * 9], b = j => (1 - t) * (1 - t) * A[j] + 2 * t * (1 - t) * B[j] + t * t * R[j], dc = p => Math.hypot(p[0] - cam.P[0], p[1] - cam.P[1], p[2] - cam.P[2]), p = [b(0), b(1), b(2)];
        const g = Math.pow(e, t);   /* la taille suit la distance : il ne grossit jamais d'un coup */
        poses[i] = [p[0], p[1], p[2], mix(A[3], R[3] - ax * .10 + tourne.a, lisse(k)), g];
      }
    };
    const actif = () => Math.abs(pos - iSavoir) < .98 && cam.P[2] > -600 && cam.P[2] < -400;
    const render = () => {
      if (!actif() || !im) return; pose(); com(pr); unite(1, im, pr.u.mots); gl.uniform1f(pr.u.ouv, clamp(ouv.x));
      const ordre = poses.map((_, i) => i).sort((a, b) => sort[a].x - sort[b].x);
      for (const i of ordre) { const p = poses[i], s = sort[i]; gl.uniform4f(pr.u.pose, p[0], p[1], p[2], p[3]); gl.uniform4f(pr.u.etat, clamp(s.x), s.l, i, p[4]); attr(pr, bf, [['p', 3, 0], ['n', 3, 3], ['q', 2, 6], ['k', 2, 8]], 10); gl.drawArrays(gl.TRIANGLES, bouts[i][0], bouts[i][1]); }
      fin(pr);
    };
    /* la colonne de lumière au cœur de la tour, et le sable qui tombe des pierres quand elle s'ouvre */
    const jet = Array.from({ length: coarse ? 40 : 90 }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
    const lumieres = now => {
      if (!actif() || !im) return; const o = clamp(ouv.x), t = (now - chute) / 1000; if (o < .01) return;
      const y1 = pied + n * (h0 + ecart * o) + 11, P = [[tx, y1, tz], [tx, y1 * .5, tz], [tx, -3, tz]]; trainee(P, 1.5, .34 * o); trainee(P, .62, .60 * o); trainee(P, .22, 1.3 * o); eclat([tx, .5, tz + .6], 4.2, .42 * o);
      if (t > .1 && t < 2.4 && !calme()) for (const [a, b, c, e] of jet) { const r = t - .1 - a * .9; if (r < 0 || r > 1.2) continue; const i = 1 + Math.floor(b * (n - 1)), f = larg(i * h0) / 2, u = (c * 2 - 1) * f, x = e < .6 ? [u, f + .05] : [-f - .05, u], ca = Math.cos(yaw0), sa = S(yaw0); eclat([tx + x[0] * ca - x[1] * sa, pied + i * (h0 + ecart * o) - 4.9 * r * r * .8, tz + x[0] * sa + x[1] * ca], .05 + .06 * e, .34 * (1 - r / 1.2)); }
    };
    /* ce que l'on touche : l'étage sorti, puis ceux de la tour */
    const boite = i => rect(poses[i], larg((n - 1 - i) * h0));
    const sous = (X, Y) => { if (!etage.pas || !im || Math.abs(pos - iSavoir) > .3) return -1; const L = poses.map((_, i) => i).sort((a, b) => sort[b].x - sort[a].x); for (const i of L) { const b = boite(i); if (b && X >= b[0] && X <= b[1] && Y >= b[2] - (sort[i].x < .1 ? 8 : 0) && Y <= b[3] + (sort[i].x < .1 ? 8 : 0)) return i; } return -1; };
    return { bouge, render, lumieres, sous, tourne, get fini() { return fini; }, boite, sort, poses, get ouvert() { return clamp(ouv.x); }, get vif() { return bouge_; }, get pret() { return !!im; } };
  })();

  /* L'ouverture : le fil arrive et touche le sable ; les grains se lèvent et montrent le regard de Seyid ; puis il s'effondre, et le même sable dresse son nom. */
  const nom={on:0,lignes:[[0,0,0,1],[0,0,0,1],[0,0,0,1]],em:1};
  const poseNom=(now,dt,st)=>{
    /* u = un pixel de l'écran, dans le décor */
    const plat=haut&&W>H*1.25,tg=Math.tan((haut?27:21)*Math.PI/180),u=2*(repere[2]-.5)*tg/H,pied=plat?H*.95:ouvre.t-(haut?10:-16),but=1-ss(.55,.98,pos),k=lisse(pixels.k);
    const h=plat?H*1.1*u:haut?Math.min(W*1.36,H*.78)*u:Math.min(H*1.06*u,W*u*.64),x0=plat?W*u*.16:haut?.1:-.2;
    nom.on=st?but:Math.abs(but-nom.on)<.004?but:mix(nom.on,but,1-Math.exp(-dt*16));
    const leve=st?1:ss(.25,.60,intro);B0[0]=x0;B0[3]=1/(.42*h*(1+1.3*ss(.30,.75,pixels.k)));B0[2]=pos>1.6?0:.048*h*leve*(1+1.5*ss(.05,.34,pixels.k))*(1-ss(.40,.78,pixels.k));
    const c0=repere[1],yF=PLACE+u*(pied-H/2*(haut?.78:1)),f=[-repere[0],yF-c0,.5-repere[2]],q=Math.hypot(...f),n=f.map(v=>v/q),m=Math.hypot(n[0],n[2]),a=pixels.axes,c=(haut?plat?.40:.39:st?.42:.40)*H;
    a[0]=[-n[2]/m,0,n[0]/m];a[1]=[-a[0][2]*n[1],a[0][2]*n[0]-a[0][0]*n[2],a[0][0]*n[1]];
    /* le regard (à .47 de la photo) se place à cette hauteur de l'écran */
    const e=u*(H/2*(haut?.78:1)-c)-.03*h;pixels.F.splice(0,4,x0,yF+a[1][1]*e,.5+a[1][2]*e,h);
    /* le nom : chaque ligne est debout sur le sable. On cherche la distance où son pied tombe à la bonne place de l'écran. */
    const L=pixels.larg,s=pixels.ech,N=L.length,La=Math.max(...L,1),CA=.72,lift=haut?plat?1:3:2.2,cy=c0+lift,som=s.reduce((a,v)=>a+v*CA,0)||1,fs=Math.min(W*(haut?plat?.50:.72:.58)/La,H*(plat?.43:haut?.36:.35)/(som+.34*(N-1))),milieu=H*(plat?.43:haut?.44:.455),B=[];
    let y=milieu-fs*(som+.34*(N-1))/2;for(let i=0;i<N;i++){y+=s[i]*CA*fs;B.push(y);y+=.34*fs;}
    const an=i=>Math.atan((B[i]-H/2*(haut?.78:1))/(H/2)*tg),z0=plat?10:N>2?-3:-1.5,th=N?Math.atan((cy-PLACE)/(repere[2]-z0))-an(0):0;
    for(let i=0;i<N;i++){const be=th+an(i),z=repere[2]-(cy-PLACE)/Math.tan(be),d=(repere[2]-z)*Math.cos(th)+(cy-PLACE)*S(th);nom.em=fs*2*tg*d/H;nom.lignes[i]=[repere[0]*(z-.5)/(repere[2]-.5),PLACE+.012*nom.em*s[i],z,nom.em*s[i]];}
    const yN=cy-Math.tan(th)*(repere[2]-.5);ouvre.y=mix(yF,yN,k);ouvre.h=lift*k;
  };
  /* le vent que le visiteur fait dans les grains : une petite grille de ressorts posée sur l'écran, lue par chaque grain. Une main qui passe les écarte, ils reviennent seuls.
     Unité : la moitié de la hauteur de l'écran. */
  const vent=(()=>{
    const nx=72,ny=40,D=new Float32Array(nx*ny*2),V=new Float32Array(nx*ny*2),o=new Uint8Array(nx*ny*4).fill(128),t=tex();let vif=false,neuf=true;
    const lieu=i=>[((i%nx+.5)/nx*2-1)*W/H,((i/nx|0)+.5)/ny*2-1],un=(X,Y)=>[(X/W*2-1)*W/H,1-Y/H*2];
    return {t,un,get vif(){return vif;},get force(){let m=0;for(const v of D)m=Math.max(m,Math.abs(v));return m;},
      passe(a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<.001)return;const k=Math.min(l,.16)/l,R2=.0169;
        for(let i=0;i<nx*ny;i++){const [x,y]=lieu(i),s=clamp(((x-a[0])*dx+(y-a[1])*dy)/(l*l)),ex=x-a[0]-dx*s,ey=y-a[1]-dy*s,q=(ex*ex+ey*ey)/R2;if(q>5)continue;const w=Math.exp(-q)*k,e=Math.sqrt(q*R2)||1;V[i*2]+=w*(dx*8+ex/e*l*3.4);V[i*2+1]+=w*(dy*8+ey/e*l*3.4);}
        for(let i=0;i<V.length;i++)V[i]=clamp(V[i],-1.5,1.5);vif=true;vit();},
      souffle(a){for(let i=0;i<nx*ny;i++){const [x,y]=lieu(i),ex=x-a[0],ey=y-a[1],r=Math.hypot(ex,ey)||1,w=Math.exp(-r*r/.10)*1.25*Math.min(1,r*10);V[i*2]+=ex/r*w;V[i*2+1]+=(ey/r+.3)*w;}vif=true;vit();},
      bouge(dt){if(!vif)return;let m=0;const p=Math.min(dt,.034);for(let i=0;i<D.length;i++){V[i]+=(-15*D[i]-4.6*V[i])*p;D[i]=clamp(D[i]+V[i]*p,-.5,.5);m=Math.max(m,Math.abs(D[i]),Math.abs(V[i])*.1);}if(m<.0006){D.fill(0);V.fill(0);vif=false;}neuf=true;},
      pose(){gl.bindTexture(gl.TEXTURE_2D,t);if(!neuf)return;neuf=false;for(let i=0;i<nx*ny;i++)for(const k of [0,1]){const d=D[i*2+k];o[i*4+k]=Math.round(128+Math.sign(d)*Math.sqrt(Math.abs(d)/.5)*127);}
        gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,nx,ny,0,gl.RGBA,gl.UNSIGNED_BYTE,o);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);}
    };
  })();
  const bCarre=vbo(new Float32Array([0,0,1,0,0,1,1,1]));
  const pixels=(()=>{
    const img=$('.dz-ph'),h1=$('#nom-h'),t=tex(),petit=coarse&&Math.min(innerWidth,innerHeight)<600,CF=petit?300:coarse?380:460,F=[0,0,.5,10],axes=[[1,0,0],[0,1,0]],larg=[],ech=[],mots=()=>{const m=h1.textContent.trim().toUpperCase().split(/\s+/);return haut&&W<H*1.25?m:[m[0],m.slice(1).join(' ')];};
    let b=null,n=0,nl=0,pret=false,cell=.02,sens=null,dernier=null,k=0,but=0,quand=0,al=null;
    const hasard=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647;})(),bruit=(()=>{const g=[...Array(1024)].map(hasard),v=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=lisse(x-i),c=lisse(y-j),q=(p,r)=>g[(p*57+r*131)&1023];return mix(mix(q(i,j),q(i+1,j),a),mix(q(i,j+1),q(i+1,j+1),a),c);};return(x,y)=>v(x,y)*.62+v(x*2.3+7,y*2.3+3)*.38;})();
    /* le visage : seulement autour du regard. Plus on s'en éloigne, plus le vent a rongé. */
    const visage=function*(){const d=al,a=(i,j)=>i<0||j<0||i>=CF||j>=CF?0:d[(j*CF+i)*4+3],A=[],L=[];
      for(let j=0;j<CF;j++){if(j%16===0)yield;for(let i=0;i<CF;i++){if(a(i,j)<16)continue;const x=(i+.5)/CF,y=(j+.5)/CF,q=((x-.44)/.345)**2+((y-.440)/(y<.44?.170:.195))**2,e=ss(.42,1.10,q+(bruit(x*5+y*2,y*13)-.5)*1.15+(x-.44)*.75+.9*ss(.37,.28,y)*ss(.38,.27,x));if(hasard()<Math.pow(e,1.6))continue;A.push([x,y,0,e]);
        if(e>.10&&hasard()<(x>.5?.15:.05))L.push([x,y,1,e]);if(e>.10&&y>.46&&hasard()<.22)L.push([x,y,2,e]);}}
      return [A,L];};
    /* les lettres : de vrais volumes de sable. Lumière d'après le bord des lettres, comme si la lune les prenait d'en haut à gauche. */
    /* Mon alphabet de dunes. Chaque lettre = des crêtes : x, y (0 au sol, 1 en haut), demi-largeur de la dune. Les bouts s'effilent, étirés par le vent. */
    const GL={S:[.76,[.70,.77,.02,.56,.93,.085,.33,.945,.11,.145,.80,.13,.18,.61,.14,.37,.495,.15,.58,.36,.15,.62,.18,.13,.45,.055,.115,.21,.06,.095,-.02,.23,.02]],
      E:[.74,[.15,.0,.19,.125,.36,.125,.135,.72,.12,.25,.905,.115,.46,.925,.10,.77,1.04,.012],[.12,.48,.09,.34,.505,.088,.64,.59,.012],[.14,.085,.14,.42,.065,.12,.81,.19,.012]],
      Y:[.74,[.10,1.0,.115,.21,.74,.115,.37,.44,.13],[.80,1.07,.014,.60,.78,.095,.37,.44,.12],[.37,.46,.13,.365,.25,.13,.375,.0,.20]],
      I:[.30,[.15,1.0,.105,.145,.5,.12,.155,.0,.20]],
      D:[.90,[.13,1.0,.11,.125,.5,.12,.15,.0,.18],[.27,.895,.105,.45,.885,.12,.68,.73,.145,.745,.47,.155,.65,.20,.145,.42,.08,.13,.16,.075,.12]],
      A:[.84,[.42,.90,.055,.29,.58,.09,.08,.0,.15],[.40,1.0,.095,.56,.55,.13,.76,.0,.19],[.19,.27,.05,.41,.315,.075,.64,.27,.05]],
      H:[.84,[.13,1.0,.10,.125,.5,.115,.13,.0,.18],[.68,1.0,.10,.68,.5,.12,.70,.0,.185],[.12,.47,.09,.32,.55,.085,.50,.49,.085,.68,.52,.09]],
      M:[1.06,[.10,.0,.165,.15,.5,.11,.215,.92,.095,.38,.58,.125,.52,.20,.11],[.52,.20,.10,.66,.58,.10,.80,.89,.06],[.83,1.0,.095,.88,.5,.125,.935,.0,.185]],
      L:[.70,[.13,1.0,.10,.125,.5,.12,.14,.0,.18],[.13,.08,.13,.40,.065,.12,.80,.21,.012]],
      C:[.76,[.79,.78,.014,.60,.935,.085,.36,.935,.12,.16,.75,.14,.105,.49,.15,.17,.22,.14,.37,.065,.125,.60,.08,.085,.81,.25,.014]],
      K:[.78,[.13,1.0,.10,.125,.5,.12,.13,.0,.18],[.80,1.08,.014,.46,.72,.09,.17,.44,.10],[.28,.56,.09,.48,.31,.12,.76,.0,.19]]};
    const ESP=.05,MOT=.40,CAP=.72,L0=(v=>v.map(x=>x/Math.hypot(...v)))([-.66,.56,.34]),fin1=s=>clamp(Math.sqrt(s/3.4),.62,1),mesureMot=m=>[...m].reduce((s,l)=>s+(l===' '?MOT:(GL[l]||GL.I)[0]+ESP),-ESP);
    /* Sculpte une ligne : en chaque point d'une crête on verse un cône de sable, le sommet poussé sous le vent ; le plus haut gagne, comme deux dunes qui se rencontrent. */
    const sculpte=function*(m,cap,gr){const mg=Math.ceil(cap*.20),cw=Math.ceil(mesureMot(m)*cap)+mg*2,ch=Math.ceil(cap*1.24),pied=ch-Math.ceil(cap*.10),h=new Float32Array(cw*ch);let X=mg;
      let n=-1;for(const l of m){n++;if(l===' '){X+=MOT*cap;continue;}const g=GL[l]||GL.I;
        for(let c of g.slice(1)){yield;const bi=c[1]===1,bx=c[0];if(bi)c=[c[0]+(c[0]-c[3])*.30,1.16,c[2],...c];const N=c.length/3,p=i=>{const k=clamp(i,0,N-1)*3;return[c[k],c[k+1],c[k+2]];};
          for(let i=0;i<N-1;i++){const a=p(i-1),b=p(i),d=p(i+1),e=p(i+2),pas=Math.max(2,Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1])*cap/2.2));
            for(let s=0;s<=pas;s++){const q=s/pas,cr=j=>.5*(2*b[j]+(d[j]-a[j])*q+(2*a[j]-5*b[j]+4*d[j]-e[j])*q*q+(3*b[j]-a[j]-3*d[j]+e[j])*q*q*q),x=cr(0),y=cr(1),bo=(bruit(x*4.5+n*7.3+gr*3,y*4.5)-.5),b2=(bruit(x*3.1+n*3.7+gr*5+9,y*3.1+n)-.5),r=Math.max(.010,cr(2)*(1+bo*.16))*cap;
              const cx=X+(x+bo*.014)*cap,cy=pied-y*cap,ax=r*(.30+.62*b2),ay=r*(.20-.30*b2),A=r*r-ax*ax-ay*ay,x0=Math.max(0,Math.ceil(cx-r)),x1=Math.min(cw-1,cx+r),y0=Math.max(0,Math.ceil(cy-r)),y1=Math.min(ch-1,cy+r);
              for(let j=y0;j<=y1;j++){const vy=j-cy-ay;for(let i2=x0;i2<=x1;i2++){const vx=i2-cx-ax,z=vx*ax+vy*ay;let o=r*(1-(z+Math.sqrt(z*z+(vx*vx+vy*vy)*A))/A);if(bi)o=Math.min(o,((1.0+((i2-X)/cap-bx)*.42)*cap-(pied-j))*1.05);if(o>h[j*cw+i2])h[j*cw+i2]=o;}}}}}
        X+=(g[0]+ESP)*cap;}
      /* pente, ombre portée d'une crête sur sa voisine, contour */
      const o=new Uint8Array(cw*ch*4),li=new Float32Array(cw*ch),dx=-.76,dy=-.65,rm=cap*.14,A=new Float32Array(cw*ch),B=new Float32Array(cw*ch),O=new Float32Array(cw*ch).fill(1);
      for(let j=1;j<ch-1;j++){if(j%24===0)yield;for(let i=1;i<cw-1;i++){const k=j*cw+i,v=h[k];if(!v)continue;A[k]=clamp((h[k-1]-h[k+1])*.5,-1,1);B[k]=clamp((h[k+cw]-h[k-cw])*.5,-1,1);let s=0;for(let q=1;q<9;q++){const e=q*rm*.16,x=(i+dx*e+.5)|0,y=(j+dy*e+.5)|0;if(x<0||y<0)break;s=Math.max(s,(h[y*cw+x]-v-e*.50)/(rm*.14));}O[k]=1-.85*clamp(s);}}yield;
      const doux=(f,n)=>{for(let r=0;r<n;r++)for(const p of [1,cw]){let a=f[0],b=0;const g=p===1?null:f.slice();for(let k=p;k<f.length-p;k++){if(p===1){b=f[k];f[k]=(a+2*b+f[k+1])*.25;a=b;}else f[k]=(g[k-p]+2*g[k]+g[k+p])*.25;}}};doux(A,1);yield;doux(B,1);yield;doux(O,2);yield;
      for(let k=0;k<cw*ch;k++){const g=k*4,v=h[k],nx=A[k],ny=B[k];o[g]=128+nx*127;o[g+1]=128+ny*127;o[g+2]=O[k]*255;o[g+3]=clamp(v/1.6)*255;if(v)li[k]=Math.pow(Math.max(0,(nx*L0[0]+ny*L0[1]+.62*L0[2])/Math.hypot(nx,ny,.62)),1.1)*O[k];}
      const [c,x]=toile(cw,ch),D=x.createImageData(cw,ch);for(let k=0;k<cw*ch;k++){D.data[k*4]=D.data[k*4+1]=D.data[k*4+2]=255;D.data[k*4+3]=o[k*4+3];}x.putImageData(D,0,0);
      return{cw,ch,pied,h,li,o,c,e:cap/CAP};};
    const lignes3=[];
    const lettres=function*(M){const E=petit?104:148,O=[],V=[],M0=mots();larg.length=ech.length=0;let aire=0;for(const m of M0)larg.push(mesureMot(m)*CAP);const La=Math.max(...larg);larg.forEach((w,i)=>{ech[i]=Math.min(La/w,4);});
      const C=[];for(let i=0;i<M0.length;i++){const q=yield* sculpte(M0[i],E*ech[i]*CAP,i);yield;q.s=ech[i];q.w=larg[i]*q.e;let som=0;for(const v of q.h)if(v>.8)som++;aire+=som/fin1(q.s)**2;
        const t=lignes3[i]?.t||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,q.cw,q.ch,0,gl.RGBA,gl.UNSIGNED_BYTE,q.o);
        for(const [a,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);
        lignes3[i]={t,c:q.c,R:[q.cw/q.e,q.ch/q.e,(q.ch-q.pied)/q.e,CAP]};C.push(q);yield;}lignes3.length=C.length;
      const pas=Math.sqrt(aire/(M*.92));cell=pas/E;for(let r=0;r<C.length;r++){const q=C[r],pa=pas*fin1(q.s);let lg=0;for(let y=pa/2;y<q.ch;y+=pa){if(lg++%14===0)yield;for(let x=pa/2;x<q.cw;x+=pa){const X=x+(hasard()-.5)*pa*.8,Y=y+(hasard()-.5)*pa*.8,i=(Y|0)*q.cw+(X|0),v=q.h[i];if(!(v>.8))continue;const px=(X-q.cw/2)/q.e,py=(q.pied-Y)/q.e,l=q.li[i];
        O.push([px,py,-.004*hasard(),clamp(.10+.95*l+(hasard()-.5)*.18,.05,1.1),r]);
        if(v<3&&hasard()<(py>.5?.10:.025))V.push([px,py,0,.8,r]);}}}
      return [O,V];};
    /* ---------- le texte du bas réagit au sable. La vague part du pied du regard et court dans la dune ; quand elle passe sous une lettre, la lettre saute.
       Le vrai texte n'est pas touché : on pose une copie de chaque lettre exactement dessus, puis on la retire. */
    const bas=h1.parentElement,pied4=new Float32Array(8);let copie=null,finC=0;
    const chaque=()=>{const l=[],w=document.createTreeWalker(bas,NodeFilter.SHOW_TEXT),r=document.createRange();while(w.nextNode()){const nd=w.currentNode,cs=getComputedStyle(nd.parentElement),no=h1.contains(nd);for(let i=0;i<nd.data.length;i++){if(!nd.data[i].trim())continue;r.setStart(nd,i);r.setEnd(nd,i+1);const q=r.getBoundingClientRect();if(q.width)l.push({c:nd.data[i],cs,no,x:q.left,y:q.top,w:q.width,h:q.height});}}return l;};
    const cadreNom=l=>{const n=l.filter(e=>e.no);return n.length?[Math.min(...n.map(e=>e.x)),Math.min(...n.map(e=>e.y)),Math.max(...n.map(e=>e.x+e.w)),Math.max(...n.map(e=>e.y+e.h))]:null;};
    /* où sont les pixels du petit nom : chaque grain en prend un */
    const petitNom=nb=>{const l=chaque(),q=cadreNom(l),P=[];if(!q)return P;const w=q[2]-q[0],h=q[3]-q[1],[c,x]=toile(Math.ceil(w*2),Math.ceil(h*2));x.scale(2,2);x.textBaseline='alphabetic';for(const e of l)if(e.no){x.font=`${e.cs.fontWeight} ${e.cs.fontSize} ${e.cs.fontFamily}`;x.fillText(e.c,e.x-q[0],e.y-q[1]+e.h*.77);}
      const d=x.getImageData(0,0,c.width,c.height).data;for(let i=0;i<nb*40&&P.length<nb;i++){const X=hasard(),Y=hasard();if(d[((Y*c.height|0)*c.width+(X*c.width|0))*4+3]>110)P.push([X,Y]);}return P;};
    const range0=()=>{clearTimeout(finC);copie?.remove();copie=null;bas.classList.remove('bouge');};
    let boite=null;const sous4=()=>{if(boite&&cam.VI)[[0,1],[2,1],[0,3],[2,3]].forEach(([a,b],i)=>{const p=point(boite[a],boite[b]);pied4[i*2]=p[0];pied4[i*2+1]=p[1];});};   /* le sable qui est, en ce moment, sous le petit nom */
    const secousse=tombe=>{range0();if(!bas.animate||pos>.05)return;const l=chaque(),q=cadreNom(l),C=bas.parentElement,o=C.getBoundingClientRect(),Z=nom.lignes[0][2],X0=F[0],z0=tombe?.5:Z;if(!l.length||!cam.VI)return;
      boite=q;sous4();
      onde=[X0,z0,T];copie=document.createElement('div');copie.className='dz-sec';copie.setAttribute('aria-hidden','true');let fin=0;
      for(const e of l){const s=document.createElement('b');s.textContent=e.c;Object.assign(s.style,{left:e.x-o.left+'px',top:e.y-o.top+'px',lineHeight:e.h+'px',fontFamily:e.cs.fontFamily,fontSize:e.cs.fontSize,fontWeight:e.cs.fontWeight,letterSpacing:e.cs.letterSpacing,color:e.cs.color});copie.append(s);
        const p=point(e.x+e.w/2,e.y+e.h),vx=p[0]-X0,vz=p[1]-z0,d=Math.hypot(vx,vz)||1,a=Math.random(),b=Math.random()-.5,t=clamp(d/17,0,1.5)*1000+a*70,H0=e.h*(.55+.55*a),x=vx/d*e.h*(.35+.3*a),ro=b*46+vx/d*9,tf=(X,Y,A,k=1)=>`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${A.toFixed(1)}deg) scale(${k})`,up='cubic-bezier(.15,.7,.35,1)',dn='cubic-bezier(.55,0,.9,.5)';
        const saut=[{transform:tf(0,0,0),easing:up},{transform:tf(x*.6,-H0,ro),offset:.22,easing:dn},{transform:tf(x,e.h*.10,ro*-.35),offset:.44,easing:up},{transform:tf(x*.6,-H0*.26,ro*.22),offset:.60,easing:dn},{transform:tf(x*.25,e.h*.04,ro*-.08),offset:.77,easing:'ease-out'},{transform:tf(0,0,0)}];
        let f=saut,du=1050,de=t;
        if(e.no&&tombe){du=980;f=[{transform:tf(0,0,0),opacity:1,easing:up},{transform:tf(x*.7,-H0*1.15,ro),opacity:1,offset:.24,easing:dn},{transform:tf(x*1.2,e.h*.10,ro*1.5,.95),opacity:.72,offset:.50,easing:'ease-in'},{transform:tf(x*1.4,e.h*.30,ro*2.1,.66),opacity:0}];}
        else if(e.no){du=1000;de=1150+t*.35;f=[{transform:tf(x,e.h*.7,ro*1.6,.6),opacity:0,easing:up},{transform:tf(x*.3,-H0*.55,ro*-.4),opacity:1,offset:.5,easing:dn},{transform:tf(0,e.h*.06,ro*.1),opacity:1,offset:.78,easing:'ease-out'},{transform:tf(0,0,0),opacity:1}];}
        s.animate(f,{duration:du,delay:de,fill:'both'});fin=Math.max(fin,du+de);}
      bas.classList.add('bouge');C.append(copie);finC=setTimeout(range0,fin+60);vit();};
    /* range par place, de gauche à droite : 2048 cases suffisent */
    const range=(l,f)=>{const c=Array.from({length:2048},()=>[]);for(const p of l)c[clamp((f(p)+.3)/1.6)*2047|0].push(p);return c.flat();};
    const ouvrage=function*(){
      sens=haut&&W<H*1.25;const [A,L]=yield* visage(),[O,V]=yield* lettres(petit?30000:coarse?48000:84000);yield;
      /* de gauche à droite, chaque grain du visage reçoit une place dans le nom ; s'il en manque, ils sortent du sol ; s'il y en a trop, ils restent dans le sable */
      const a=range(A,p=>p[0]+(hasard()-.5)*.22);yield;const o=range(O,p=>p[0]/larg[p[4]]+.5+(hasard()-.5)*.10);yield;
      const m=o.length,q=a.length,pris=new Uint8Array(m),ta=q<=m?m:q,B=new Float32Array((ta+L.length+V.length)*11);let f=0;const met=(...v)=>{B.set(v,f);B[f+8]=hasard();B[f+9]=hasard();B[f+10]=hasard();f+=11;};
      for(let i=0;i<q;i++){if(i%6000===0)yield;const p=a[i],j=Math.min(m-1,(i+.5)*m/q|0),c=o[j];if(q<=m||!pris[j]){pris[j]=1;met(p[0],p[1],c[4]*10,p[3],c[0],c[1],c[2],c[3]);}else met(p[0],p[1],0,p[3],0,0,0,-1);}
      const pt=petitNom(petit?1800:4200);let ne=0;yield;
      if(q<=m)for(let j=0;j<m;j++){if(j%6000===0)yield;if(!pris[j]){const c=o[j],e=ne<pt.length&&hasard()<.5?pt[ne++]:null;met(e?e[0]:.5,e?e[1]:.5,3+c[4]*10,e?1:0,c[0],c[1],c[2],c[3]);}}
      const nn=f/11;yield;for(const p of L)met(p[0],p[1],p[2],p[3],0,0,0,-1);for(const c of V)met(.5,.5,4+c[4]*10,0,c[0],c[1],c[2],c[3]);if(b)gl.deleteBuffer(b);b=vbo(B);n=nn;nl=f/11-nn;pret=true;encre.vide=true;vit();
    };
    let tache=null;const bati=()=>{if(!al)return;const it=tache=ouvrage(),pas=()=>{if(tache!==it)return;const t=performance.now();do{if(it.next().done){tache=null;return;}}while(performance.now()-t<6);setTimeout(pas,4);};pas();};
    const charge=()=>{if(!img.naturalWidth)return;const [c,x]=toile(CF,CF);x.drawImage(img,0,0,CF,CF);al=x.getImageData(0,0,CF,CF).data;
      gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);for(const [a,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);if(W)bati();};
    const monte=()=>calme()?1:clamp((intro-.27)/.55),chute=()=>calme()?0:clamp((pos-.03)*2.6);
    return {
      F,axes,larg,ech,bati,get pret(){return pret;},get k(){return calme()?0:k;},get enCours(){return pret&&k!==but;},get monte(){return pret?monte():0;},get chute(){return chute();},get nb(){return[n,nl];},
      /* l'ombre des lettres sur le sable : la lune est basse, derrière à gauche */
      get ombre(){return pret&&!calme()?ss(.74,1,k)*(1-chute()):0;},
      ombres(N){const Z=coarse?512:1024,[c,x]=toile(Z,Z);x.fillStyle='#000';x.fillRect(0,0,Z,Z);lignes3.forEach(({c:q,R},i)=>{const [xc,,z,em]=nom.lignes[i],s=em*Z/N[2];for(const [dx,dy] of [[0,0],[2,0],[-2,0],[0,2],[0,-2],[1.4,1.4]]){x.globalAlpha=.36;x.setTransform(s,0,-2.22*s,-2.78*s,(xc-N[0])/N[2]*Z+Z/2+dx*Z/1024,(z-N[1])/N[3]*Z+Z/2+dy*Z/1024);x.drawImage(q,-R[0]/2,-(R[1]-R[2]),R[0],R[1]);}});return c;},
      charge(){if(!img)return;if(img.complete&&img.naturalWidth)setTimeout(charge);else img.addEventListener('load',charge,{once:true});},
      /* toucher le nom ramène le visage ; toucher le visage le fait tomber */
      go(){if(calme()||!pret)return;if(dernier)vent.souffle(dernier);but=1-but;quand=but?0:performance.now()+6400;vit();},
      frole(X,Y,repart){if(!pret||calme()||intro<.8||pos>.3){dernier=null;return;}const p=vent.un(X,Y);if(dernier&&!repart)vent.passe(dernier,p);dernier=p;},
      bouge(now,dt){
        if(al&&W&&!tache&&(!pret||sens!==(haut&&W<H*1.25)))bati();vent.bouge(dt);if(!pret)return;if(calme()){k=but=0;return;}
        if(pos>1.05){k=but=1;quand=0;}
        else{if(intro>=.84&&!but&&!quand)quand=now+950;if(!but&&quand&&now>quand&&pos<.3){but=1;quand=0;}}
        const k0=k;k=but>k?Math.min(but,k+dt/2.9):Math.max(but,k-dt/2.6);
        if(k0<.11&&k>=.11&&but)secousse(true);else if(k0>.86&&k<=.86&&!but)secousse(false);else if(copie&&pos>.3)range0();
        if(copie&&but&&k<.54)sous4();
      },
      dessine(){
        if(!pret||nom.on<.01||cam.P[2]<F[2]+1)return;const m=monte(),q=chute(),st=calme();if(m<=0||q>=1)return;
        vent.pose();com(Px);gl.depthMask(true);gl.uniform4f(Px.u.F,...F);gl.uniform3f(Px.u.X,...axes[0]);gl.uniform3f(Px.u.Y,...axes[1]);const c=Math.abs((((.5+T*13)/46)%1)*46-23),tg=Math.tan((haut?27:21)*Math.PI/180);gl.uniform4f(Px.u.E,m,q,st?0:nom.em,st?0:Math.exp(-c*c*.02)*(intro>=1?1:0));gl.uniform4f(Px.u.S,F[3]/CF,cv.height/2/tg,tg,cell*nom.em);gl.uniform1f(Px.u.K,st?0:k);gl.uniform4fv(Px.u.G,nom.lignes.flat());gl.uniform2fv(Px.u.B4,pied4);
        unite(1,t,Px.u.tp);unite(2,vent.t,Px.u.W);attr(Px,b,[['b',4,0],['c',4,4],['r',3,8]],11);gl.drawArrays(gl.POINTS,0,n);gl.depthMask(false);if(!st&&m>=1)gl.drawArrays(gl.POINTS,n,nl);fin(Px);
        if(!st&&k>.6){com(Le);gl.uniform4f(Le.u.E,m,q,nom.em,Math.exp(-c*c*.02));gl.uniform1f(Le.u.K,k);gl.uniform1f(Le.u.X0,F[0]);unite(2,vent.t,Le.u.W);unite(3,noiseMap,Le.u.noiseMap);attr(Le,bCarre,[['g',2,0]],2);lignes3.forEach(({t,R},i)=>{unite(1,t,Le.u.tl);gl.uniform4f(Le.u.G,...nom.lignes[i]);gl.uniform4f(Le.u.R,...R);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);});fin(Le);}
      },
      sous(X,Y){if(!pret||pos>.3||intro<.86||!cam.VP||calme())return false;
        if(k<.5){const a=ecran([F[0]-F[3]*.34,F[1]+F[3]*.27,F[2]]),d=ecran([F[0]+F[3]*.30,F[1]-F[3]*.18,F[2]]);return a[2]>0&&X>a[0]&&X<d[0]&&Y>a[1]&&Y<d[1];}
        return larg.some((w,i)=>{const [x,y,z,em]=nom.lignes[i],a=ecran([x-w*em/2,y+em*.74,z]),d=ecran([x+w*em/2,y-em*.05,z]);return X>a[0]-8&&X<d[0]+8&&Y>a[1]&&Y<d[1];});}
    };
  })();
  /* Les projets, sans un mot : un Mac posé sur le sable et, couché à côté, un iPhone qui se lève quand on le touche (de vrais éléments de la page, js/appareils.js).
     Chaque requête passe de l'un à l'autre en un trait de lumière. */
  const iPile = etapes.findIndex(e => e.k === 'pile');
  const etages = (() => {
    const Z = Z4, X = chemin(Z), XM = X, TOIT = .22; let [XT, ZT] = TEL;   /* TOIT : le clavier au-dessus du sable ; le dessous du Mac est enfoncé de quelques millimètres */
    const cadre = $('.postes'), vols = [], chaud = [0, 0], G = [0, 0], KM = 12.8 / 960, KT = 3.7 / 340, COINS = (L = 15) => [-6.465, 6.465].flatMap(a => [[a, 0, 0], [a, -.33, 0], [a, 0, 9.15], [a, -.33, 9.15], [a, 9.06 * Math.cos(L * Math.PI / 180), -9.06 * S(L * Math.PI / 180)]]);   /* le socle, puis le haut de l'écran selon la charnière */
    let r = 0, arrive = 0, montre = false, forme, secoue = 0, choc = -1e4, choc2 = -1e4, leve3 = 0, survol = false;   /* leve3 : l'iPhone, 0 couché, 1 debout */   /* r : il tombe fermé (jusqu'à SOL), le fil bleu lui apporte la lumière, il s'ouvre, puis l'iPhone tombe à plat à côté (PIQUE) */
    const SOL = .20, PIQUE = .84, FERME = -104.6 * Math.PI / 180, aTerre = () => r >= SOL ? 1 : 0;
    /* une dalle aux coins ronds et aux bords adoucis ; f place (a, b, c) dans le repère de l'appareil */
    const K0 = KM * .92, Z0 = .917, vague = (x, z) => { onde3 = [x, z, performance.now()]; vit(); }; let onde3 = [0, 0, -1e4];
    const modele = touches => {
      const V = [], lots = [], lot = g => { const d = V.length / 9; g(); lots.push([d, V.length / 9 - d]); };
      const dalle = (l, h, r, c0, c1, bord, f, q, [oa, ob] = [0, 0], n = 9, bi = 5, creux = null) => {   /* bord : l'arrondi, ou [dessous, dessus] ; creux : un trou à fond plat dans le dessus */
        const tour = (l, h, r, oa, ob) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], j) => Array.from({ length: n }, (_, i) => { const t = (j + i / (n - 1)) * Math.PI / 2; return [a * (l / 2 - r) + Math.cos(t) * r + oa, b * (h / 2 - r) + S(t) * r + ob, Math.cos(t), S(t)]; })), C = tour(l, h, r, oa, ob), N = C.length, rangs = [], [e0, e1] = bord.length ? bord : [bord, bord];
        for (const [z, s, e] of [[c0 + e0, -1, e0], [c1 - e1, 1, e1]]) for (let i = 0; i <= bi; i++) { const t = (s < 0 ? 1 - i / bi : i / bi) * Math.PI / 2; rangs.push([z + s * e * S(t), e * (1 - Math.cos(t)), s * S(t), Math.cos(t)]); }
        const pt = (i, R) => { const c = C[i % N]; return [f(c[0] - c[2] * R[1], c[1] - c[3] * R[1], R[0]), f(c[2] * R[3], c[3] * R[3], R[2])]; }, met = (...L) => L.forEach(([p, m]) => V.push(...p, ...m, ...q));
        for (let j = 0; j < rangs.length - 1; j++) for (let i = 0; i < N; i++) { const a = pt(i, rangs[j]), b = pt(i + 1, rangs[j]), c = pt(i + 1, rangs[j + 1]), d = pt(i, rangs[j + 1]); met(a, b, c, a, c, d); }
        if (creux) { const T = tour(creux.l, creux.h, creux.r, creux.a, creux.b), R = rangs[rangs.length - 1], h = f(0, 0, 1), z = R[0], g = [f(creux.a, creux.b, z - creux.p), h], v = (i, y, m) => { const c = T[i % N]; return [f(c[0], c[1], y), m || f(-c[2], -c[3], 0)]; }, noir = (...L) => L.forEach(([p, m]) => V.push(...p, ...m, 4, 0, 0));
          for (let i = 0; i < N; i++) { const a = [pt(i, R)[0], h], b = [pt(i + 1, R)[0], h], c = v(i + 1, z, h), d = v(i, z, h); met(a, b, c, a, c, d); const A = v(i, z), B = v(i + 1, z), D = v(i + 1, z - creux.p), E = v(i, z - creux.p); noir(A, B, D, A, D, E); noir(g, v(i, z - creux.p, h), v(i + 1, z - creux.p, h)); } }
        for (const [R, s] of creux ? [[rangs[0], -1]] : [[rangs[0], -1], [rangs[rangs.length - 1], 1]]) for (let i = 0; i < N; i++) { const m = f(0, 0, s), g = [f(oa, ob, R[0]), m]; met(g, [pt(i, R)[0], m], [pt(i + 1, R)[0], m]); }
      };
      const plat = (a, b, c) => [a, c, b], debout = (a, b, c) => [a, b, c], cote = (a, b, c) => [c, b, a], K = K0, MM = 3.7 / 78;
      /* MacBook Air 13 : 30,41 × 21,5 × 1,13 cm. Ici 1 mm = 0,0425. Le dessous est bien arrondi, le dessus presque droit ; le clavier est encastré, ses touches affleurent. */
      lot(() => { dalle(12.93, 9.15, .42, -.330, 0, [.185, 0], plat, [1, 0, 0], [0, 4.575], 12, 7, { l: 10.58, h: 4.38, r: .125, a: 0, b: 3.056, p: .062 });
        dalle(10.6, .15, .07, -.20, .05, .04, debout, [3, 0, 0], [0, -.03], 5, 3);
        [-1, 1].forEach(x => [1.05, 8.05].forEach(z => dalle(.84, .84, .41, -.385, -.31, .045, plat, [3, 0, 0], [x * 5.3, z], 9, 3)));
        /* MagSafe, Thunderbolt et prise casque sont dessinés dans le métal par MF : nets à toutes les tailles */
        touches.forEach(([c, x, y, l, h], i) => dalle(l * K, h * K, Math.min(.060, h * K * .24), -.055, -.004, .013, plat, [2, c === 'Enter' ? touches.findLastIndex(q => q[0] === c) + 1 : i + 1, 0], [(x + l / 2 - 427.5) * K, Z0 + (y + h / 2) * K], 4, 2)); });
      lot(() => { dalle(12.93, 9.02, .42, -.142, -.004, [.050, .028], debout, [1, 0, 0], [0, 4.47], 12, 4); });
      /* iPhone 18 Pro Max : 78 × 163,4 × 8,75 mm, plateau de 2,8 mm raccordé par un congé, objectifs de 16,4 mm */
      const relief = (l, h, r, [oa, ob], rangs, q, n = 12) => {   /* un relief du dos : chaque rang = profondeur, retrait, normale (profondeur, dehors) */
        const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], j) => Array.from({ length: n }, (_, i) => { const t = (j + i / (n - 1)) * Math.PI / 2, c = Math.cos(t), s = S(t); return [a * (l / 2 - r) + c * r + oa, b * (h / 2 - r) + s * r + ob, c, s]; })), N = C.length, K = rangs.length;
        const pt = (i, R) => { const c = C[i % N]; return [(c[0] - c[2] * R[1]) * MM, (c[1] - c[3] * R[1]) * MM, -.004 - R[0] * MM, c[2] * R[3], c[3] * R[3], -R[2], ...q]; };
        for (let j = 0; j < K - 1; j++) for (let i = 0; i < N; i++) { const a = pt(i, rangs[j]), b = pt(i + 1, rangs[j]), c = pt(i + 1, rangs[j + 1]), d = pt(i, rangs[j + 1]); V.push(...a, ...b, ...c, ...a, ...c, ...d); }
        const R = rangs[K - 1], m = [0, 0, -1, ...q], g = [oa * MM, ob * MM, -.004 - R[0] * MM, ...m]; for (let i = 0; i < N; i++) V.push(...g, ...pt(i, R).slice(0, 3), ...m, ...pt(i + 1, R).slice(0, 3), ...m);
      }, quart = (n, f) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI / 2; return f(Math.cos(t), S(t)); });
      lot(() => { const q = [5, 0, 0], y = v => 163.4 - v, E = 8.75, P = E + 2.8;
        dalle(78 * MM, 163.4 * MM, 12.8 * MM, -.004 - E * MM, -.004, [2.6 * MM, .9 * MM], debout, q, [0, 81.7 * MM], 16, 7);
        relief(73.6, 44.8, 10.6, [0, y(24.6)], quart(8, (c, s) => [E - .04 + 2.84 * (1 - c), 2.60 * s, c, s]), q);
        for (const [x, v] of [[24.7, 14.3], [24.7, 33.7], [6.6, 24.2]]) {
          relief(16.4, 16.4, 8.2, [x, y(v)], [[P - .1, 0, 0, 1], [P + 1.72, 0, 0, 1]], [8, 0, 0], 15);
          relief(14.8, 14.8, 7.4, [x, y(v)], [[P + 1.7, 0, 0, 1], [P + 2.12, 0, 0, 1]], [6, 0, 0], 15); }
        /* à droite le bouton latéral, à gauche Action et le volume ; la Commande de l'appareil photo affleure : elle est dessinée dans le métal */
        [[46.4, 64.6, 1], [31.3, 37, -1], [43.2, 53.6, -1], [57.7, 68, -1]].forEach(([a, b, x]) => dalle(3.1 * MM, (b - a) * MM, 1.54 * MM, x * 1.85 - (x > 0 ? .05 : .42 * MM), x * 1.85 + (x > 0 ? .42 * MM : .05), .16 * MM, cote, q, [-.004 - 4.375 * MM, y((a + b) / 2) * MM], 8, 3)); });
      /* les lettres des touches, puis la pomme */
      const t = tex(), [c, x] = toile(2048, 1024); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 1024); x.fillStyle = '#fff'; const PX = 2048 / 855, ecrit = (n, a, b, k, g = 'center', w = 500) => { x.font = `${w} ${(k * PX).toFixed(1)}px -apple-system,Inter,system-ui,sans-serif`; x.textAlign = g; x.fillText(n, a * PX, b * PX); }; x.textBaseline = 'middle'; x.strokeStyle = '#fff';
      /* les symboles du vrai clavier, dans un carré de 24 */
      const SY = { F1: 'M12 9.200a2.800 2.800 0 1 0 .01 0zM12 5v.8M12 18.200v.8M5 12h.8M18.200 12h.8M7.100 7.100l.5.5M16.400 16.400l.5.5M16.900 7.100l-.5.5M7.600 16.400l-.5.5', F2: 'M12 8.800a3.200 3.200 0 1 0 .01 0zM12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800', F3: 'M2.500 6h9v5h-9zM5 13.500h6.500V18H5zM14.500 6h7v12h-7z', F4: 'M10.500 4.500a6 6 0 1 0 .01 0zM15 15l5 5', F5: 'M12 3.500a2.700 2.700 0 0 0-2.700 2.700v5a2.700 2.700 0 0 0 5.400 0v-5A2.700 2.700 0 0 0 12 3.500zM6.500 10.500v1a5.500 5.500 0 0 0 11 0v-1M12 17v3.500M9 20.500h6', F6: 'M19.500 14.600A8 8 0 1 1 9.600 4.500a6.600 6.600 0 0 0 9.900 10.100z', F7: 'M11 7v10l-8-5zM20.500 7v10l-8-5z', F8: 'M4 7v10l8-5zM16 7v10M20 7v10', F9: 'M3.500 7v10l8-5zM13 7v10l8-5z', F10: 'M6 10h3l4-3.500v11L9 14H6zM5 4.500l14 15', F11: 'M6 10h3l4-3.500v11L9 14H6zM16 10.200a3 3 0 0 1 0 3.600', F12: 'M3.500 10h3l4-3.500v11l-4-3.500h-3zM13.500 10.200a3 3 0 0 1 0 3.600M16 8.200a6 6 0 0 1 0 7.600M18.500 6.300a9 9 0 0 1 0 11.400',
        suppr: 'M9 6h12v12H9l-6-6zM12.500 9.700l4.600 4.600M17.100 9.700l-4.600 4.600', tab: 'M3 12h14M12 7l5 5-5 5M20.500 6v12', maj: 'M12 3.500l8.500 9H16V20H8v-7.500H3.500z', caps: 'M12 2.500l8.500 8.500H16v5H8v-5H3.500zM8 18.500h8v2.500H8z', retour: 'M8.500 9.500V6.500L3 12l5.500 5.500v-3H17a4 4 0 0 0 4-4V6h-3.500v2a1.500 1.500 0 0 1-1.500 1.500z', ctrl: 'M4.500 15L12 7l7.500 8', alt: 'M2.500 6h5.500l8 12h5.500M14 6h7.500', cmd: 'M9 9V6.200A2.700 2.700 0 1 0 6.200 9H17.800A2.700 2.700 0 1 0 15 6.200V17.800A2.700 2.700 0 1 0 17.800 15H6.200A2.700 2.700 0 1 0 9 17.800z', globe: 'M12 3a9 9 0 1 0 .01 0zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18M4.500 7.500h15M4.500 16.500h15' };
      const signe = (n, a, b, k, e = 1.700) => { x.save(); x.translate((a - k / 2) * PX, (b - k / 2) * PX); x.scale(k * PX / 24, k * PX / 24); x.lineWidth = e; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(SY[n])); x.restore(); };
      /* lettre au centre, petit signe au-dessus du chiffre, mots et symboles en bas, repères sous F et J */
      touches.forEach(([c, a, y, l, h, n]) => { const cx = a + l / 2, cy = y + h / 2, d = cx > 427, bord = d ? a + l - 9.500 : a + 9.500;
        if (c === 'Power') { x.lineWidth = .9 * PX; for (const [p, q, o] of [[0, 7, .16], [3.7, 5.700, .42], [.5, 2.600, .30]]) { x.globalAlpha = o; x.beginPath(); x.arc(cx * PX, cy * PX, 14.700 * PX, p, q); x.stroke(); } x.globalAlpha = 1; }
        if (!n) return; const [k, u, v] = n.split('|');
        if (k === 'mot') { ecrit(u, bord, y + 38, 10.700, d ? 'right' : 'left', 400); if (v) signe(v, d ? bord - 6 : bord + 6, y + 14.500, 13); }
        else if (k === 'fn') { signe('globe', a + 15.500, y + 36.500, 14, 1.500); ecrit('fn', a + l - 9, y + 38, 10.700, 'right', 400); }
        else if (k === 'ic') { signe(u, d ? bord - 6 : bord + 6, y + 36.500, 13.500); if (u === 'caps') { x.globalAlpha = .55; x.beginPath(); x.arc((a + 11.500) * PX, (y + 11.500) * PX, 1.600 * PX, 0, 7); x.fill(); x.globalAlpha = 1; } }
        else if (k === 'F' && u) { signe('F' + u, cx, y + 18, u === '3' || u > 6 ? 15.500 : 14, 1.500); ecrit('F' + u, cx, y + 39, 7.700, 'center', 500); }
        else if (k === 'fl') { const q = 3.100 * PX, X = cx * PX, Y = cy * PX, [i, j] = { g: [-1, 0], d: [1, 0], h: [0, -1], b: [0, 1] }[u]; x.beginPath(); x.moveTo(X + i * q, Y + j * q); x.lineTo(X - i * q * .7 + j * q, Y - j * q * .7 + i * q); x.lineTo(X - i * q * .7 - j * q, Y - j * q * .7 - i * q); x.fill(); }
        else if (/^\d$/.test(u)) { ecrit(k, cx, y + 15, 12.500, 'center', 400); ecrit(u, cx, y + 36, 17, 'center', 400); }
        else if (u) { ecrit(k, cx, y + 15.500, 15.500, 'center', 400); ecrit(u, cx, y + 35, 15.500, 'center', 400); }
        else { ecrit(k, cx, cy + .6, 18.700, 'center', 400); if (/^[FJ]$/.test(k)) { x.globalAlpha = .28; x.fillRect((cx - 4.500) * PX, (y + 41.500) * PX, 9 * PX, 1.300 * PX); x.globalAlpha = 1; } } });
      x.setTransform(.108, 0, 0, -.108, 99 - .108 * 770, 925 + .108 * 808); x.fill(new Path2D('M835 1204Q880 1204 982.0 1239.0Q1084 1274 1159 1274Q1282 1274 1378 1208Q1432 1170 1485 1105Q1405 1037 1368 984Q1301 888 1301 772Q1301 645 1372.0 543.0Q1443 441 1534 414Q1496 291 1408 157Q1275 -44 1144 -44Q1092 -44 1000.5 -11.0Q909 22 846 22Q783 22 699.5 -12.5Q616 -47 564 -47Q407 -47 256 219Q105 482 105 735Q105 970 220.5 1118.0Q336 1266 512 1266Q587 1266 693.5 1235.0Q800 1204 835 1204ZM1148 1617Q1148 1553 1118.0 1477.0Q1088 1401 1023 1336Q967 1281 912 1262Q877 1251 806 1245Q808 1397 885.5 1508.0Q963 1619 1142 1660Q1146 1647 1147.0 1637.0Q1148 1627 1148 1617Z')); pose(t, c);
      return { b: vbo(new Float32Array(V)), lots, t, ou: touches.map(([, x, y, l, h]) => [(x + l / 2 - 427.5) * K0, Z0 + (y + h / 2) * K0]), num: new Map(touches.map(([c], i) => [c, i + 1])) };
    };
    /* le tour de chaque appareil : lacet a, bascule b, élan v ; lâché, il revient de face */
    const tour = { mac: { a: 0, b: 0, v: 0, fin: 0 }, tel: { a: 0, b: 0, v: 0, fin: 0 } }, bas = [], ti = [0, 0, 0, 0], tv = [0, 0, 0, 0], lueur = [.25, .42, .95], LUNUIT = [.035, .060, .135], lueurT = [...LUNUIT]; let tenu = null, feuille = null;
    const repere = (a, b) => { const c = Math.cos(a), s = S(a), d = Math.cos(b), e = S(b); return [[c, s * e, -s * d], [0, d, e], [s, -c * e, c * d]]; };
    const place = (C, U, p, k = 1) => C.map((v, i) => v + p[i] * k - (U[0][i] * p[0] + U[1][i] * p[1] + U[2][i] * p[2]) * k);   /* il tourne autour de son centre, pas de sa charnière */
    const la = () => iPile < 0 ? 0 : calme() ? +(Math.round(pos) === iPile) : clamp(1.9 - Math.abs(pos - iPile) * 2.4), fuite = () => (1 - Math.min(1, la())) * 6, base = () => MAC[2] - fuite(), bat = i => calme() ? 0 : S(T * .85 + i * 1.9) * .15;
    const P = window.POSTES, chauffe = i => { chaud[i] = 1; setTimeout(() => { chaud[i] = 0; vit(); }, 200); };
    /* du décor à la page : la matrice CSS qui pose un élément de w × h pixels au point C (milieu de son bord bas), tourné selon le repère U, un pixel valant k */
    const matrice = (C, k, U, w, h) => {
      const m = cam.VP, e = (i, q) => U[i].map(v => v * q), O = C.map((v, i) => v - U[0][i] * k * w / 2 + U[1][i] * k * h), col = (v, q) => { const g = [0, 1, 2, 3].map(i => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i] * q); return [(g[0] + g[3]) * W / 2, (g[3] - g[1]) * H / 2, -g[2] * 9000, g[3]]; };
      const R = [col(e(0, k), 0), col(e(1, -k), 0), col(e(2, k), 0), col(O, 1)], n = R[3][3] + R[0][3] * w / 2 + R[1][3] * h / 2; return n > 1 ? R.flat().map(v => v / n) : null;
    };
    /* l'écran tourne-t-il le dos au visiteur ? mesuré sur la matrice affichée : Safari ne cache pas toujours lui-même l'envers d'un écran */
    const envers = (M, w, h, l) => { const p = (x, y, z) => { const n = M[3] * x + M[7] * y + M[11] * z + M[15]; return [(M[0] * x + M[4] * y + M[8] * z + M[12]) / n, (M[1] * x + M[5] * y + M[9] * z + M[13]) / n]; }, a = p(0, h, 0), b = p(w, h, 0), c = p(0, h - h * Math.cos(l), -h * S(l)); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; };
    const pose3 = (d, C, k, U, w, h, dt) => {   /* agrandi, l'appareil quitte sa place et vient à plat au milieu de l'écran */
      const but = +(d.grand && (d !== P.tel || leve3 > .8 || calme())); d.k = calme() ? but : Math.abs(but - d.k) < .002 ? but : mix(d.k, but, 1 - Math.exp(-dt * 9)); const A1 = matrice(C, k, U, w, h); if (!A1) return false; const g = d.kg || 1, hb = h, B1 = [g, 0, 0, 0, 0, g, 0, 0, 0, 0, g, 0, (W - g * w) / 2, ((window.visualViewport?.height || H) - g * hb) / 2 + (d.dy ?? 20), 0, 1], q = lisse(d.k);
      const M = d.M = A1.map((v, i) => mix(v, B1[i], q)); d.el.style.transform = `matrix3d(${M.map(v => +v.toFixed(7)).join()})`; const e = Math.hypot(A1[0] - A1[3] * W / 2, A1[1] - A1[3] * H / 2); if (!d.ke || Math.abs(e / d.ke - 1) > .06 && r >= (d === P.mac ? SOL : PIQUE) && !fuite()) { d.ke = e; P.taille(d); } return true;
    };
    /* Le sable qu'on remue : une grille de hauteurs autour des appareils. Ce qui passe dessous est poussé devant les bords, les tas
       s'écroulent quand la pente dépasse 32°, puis le vent rebouche peu à peu. Rien n'est dessiné d'avance. */
    const creeSable = () => {
      const [lx, lz, gx, gz] = devant ? [20, 31, 10, 13] : [24, 23, 10.5, 14], c = coarse ? .17 : .11, nx = Math.round(lx / c), nz = Math.round(lz / c), N = nx * nz, x0 = XM - gx, z0 = Z - gz, H = new Float32Array(N), sous = new Float32Array(N), dur = new Float32Array(N), dans = new Uint8Array(N), pres = new Uint8Array(N), px = new Uint8Array(N * 4), lim = .56 * c, av = {}, NG = coarse ? 170 : 420, gp = new Float32Array(NG * 4), gv = new Float32Array(NG * 3); let gi = 0, vivants = 0, repos = 1e9, fige = true, sale = true, lent = 0, rects = [];
      const hasard = (i, j) => { const q = S(i * 12.9898 + j * 78.233) * 43758.5453; return q - Math.floor(q); }, doux = (x, z) => .5 + .25 * S(x * 1.7 + 1.3 * S(z * 1.1)) + .25 * S(z * 2.3 + 1.7 * S(x * .9));
      for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = x0 + (i + .5) * c, z = z0 + (j + .5) * c; sous[k] = sol(x, z); dur[k] = .15 + .42 * doux(x, z); }
      const t = tex(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nx, nz, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
      const pts = new Float32Array(N * 2), tri = new Uint32Array((nx - 1) * (nz - 1) * 6); { let q = 0; for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { pts[k * 2] = x0 + (i ? i < nx - 1 ? i + .5 : nx : 0) * c; pts[k * 2 + 1] = z0 + (j ? j < nz - 1 ? j + .5 : nz : 0) * c; if (i < nx - 1 && j < nz - 1) { tri.set([k, k + 1, k + nx, k + nx, k + 1, k + nx + 1], q); q += 6; } } }
      const bp = vbo(pts), bt = vbo(tri, gl.ELEMENT_ARRAY_BUFFER), bg = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bg); gl.bufferData(gl.ARRAY_BUFFER, gp.byteLength, gl.DYNAMIC_DRAW);
      const grain = (x, y, z, vx, vy, vz) => { const k = gi = (gi + 1) % NG; gp.set([x, y, z, 1], k * 4); gv.set([vx, vy, vz], k * 3); vivants = NG; };
      const pose = (k, e) => { if (k >= 0 && k < N) H[k] = Math.min(.36, H[k] + e); };
      /* une face posée : centre O, demi-axes A et B, coins ronds. Le sable qui dépasse de son dessous part du côté où elle va. */
      const presse = (n, O, A, B, ray, jette) => {
        const p = av[n] || { O, A, B }, dO = O.map((v, i) => v - p.O[i]), dA = A.map((v, i) => v - p.A[i]), dB = B.map((v, i) => v - p.B[i]); av[n] = { O, A, B }; const det = A[0] * B[2] - A[2] * B[0]; if (Math.abs(det) < .02) return 0;
        const la = Math.hypot(...A), lb = Math.hypot(...B), ex = Math.abs(A[0]) + Math.abs(B[0]), ez = Math.abs(A[2]) + Math.abs(B[2]), i0 = Math.max(1, Math.floor((O[0] - ex - x0) / c)), i1 = Math.min(nx - 2, Math.ceil((O[0] + ex - x0) / c)), j0 = Math.max(1, Math.floor((O[2] - ez - z0) / c)), j1 = Math.min(nz - 2, Math.ceil((O[2] + ez - z0) / c)); let pousse = 0; const moi = n === 'mac' ? 1 : 2; rects.push({ O, A, B, det, la, lb, moi });
        for (let j = j0; j <= j1; j++) for (let i = i0, k = j * nx + i0; i <= i1; i++, k++) {
          const x = x0 + (i + .5) * c - O[0], z = z0 + (j + .5) * c - O[2], a = (x * B[2] - z * B[0]) / det, b = (A[0] * z - A[2] * x) / det; if (a > 1 || a < -1 || b > 1 || b < -1) continue;
          const u = Math.abs(a) * la - la + ray, v = Math.abs(b) * lb - lb + ray; if (u > 0 && v > 0 && u * u + v * v > ray * ray) continue;
          const m = O[1] + a * A[1] + b * B[1] - sous[k]; if (H[k] < m - .03) continue; dans[k] = moi; const e = H[k] - m; if (e <= 0) continue; H[k] = m; if (e < .002) continue;
          let vx = dO[0] + a * dA[0] + b * dB[0], vz = dO[2] + a * dA[2] + b * dB[2], s = Math.hypot(vx, vz), part = .9; if (s < 4e-3) { part = .20; if ((1 - Math.abs(a)) * la < (1 - Math.abs(b)) * lb) { const g = Math.sign(a) / la; vx = A[0] * g; vz = A[2] * g; } else { const g = Math.sign(b) / lb; vx = B[0] * g; vz = B[2] * g; } } else { vx /= s; vz /= s; }
          const da = (vx * B[2] - vz * B[0]) / det, db = (A[0] * vz - A[2] * vx) / det, t = Math.min(da ? (Math.sign(da) - a) / da : 1e9, db ? (Math.sign(db) - b) / db : 1e9) + c * (1 + 3.6 * Math.random()), X = O[0] + x + vx * t, Y = O[2] + z + vz * t, I = Math.floor((X - x0) / c), K = Math.floor((Y - z0) / c); if (I < 2 || K < 2 || I > nx - 3 || K > nz - 3) continue;
          const q = K * nx + I, f = e * part; pose(q, f * .28); for (const o of [1, -1, nx, -nx]) pose(q + o, f * .12); for (const o of [nx + 1, nx - 1, 1 - nx, -nx - 1]) pose(q + o, f * .06); pousse += f;
          if (jette && part > .5 && Math.random() < Math.min(.5, f * 9 * jette)) { const g = Math.min(5, .5 + s * jette * 26) * (.35 + Math.random()), w = (Math.random() - .5) * .9; grain(X, sous[q] + H[q] + .05, Y, (vx - vz * w) * g, .5 + Math.random() * 1.1 * Math.min(2.4, g), (vz + vx * w) * g); }
        } return pousse;
      };
      const ecroule = () => { for (let j = 1, k; j < nz - 2; j++) { k = j * nx + 1; for (let i = 1; i < nx - 2; i++, k++) { const h = H[k]; for (let u = 0; u < 2; u++) { const q = u ? k + nx : k + 1, e = h - H[q], d = e + sous[k] - sous[q]; if (dans[k] || dans[q] || !e) { if (d > lim ? dans[q] : d < -lim ? dans[k] : true) continue; } const a = Math.abs(d), m = (a > lim ? (a - lim) * .24 * Math.sign(d) : 0) + e * (repos < .05 ? .016 : .005); H[k] -= m; H[q] += m; } } } };
      /* contre un bord, le sable ne fait pas un mur : il forme un talus, bas près du bord, et le surplus part plus loin */
      const bords = () => { pres.fill(0); for (const { O, A, B, det, la, lb, moi } of rects) { const ex = Math.abs(A[0]) + Math.abs(B[0]) + 1.6, ez = Math.abs(A[2]) + Math.abs(B[2]) + 1.6, i0 = Math.max(4, Math.floor((O[0] - ex - x0) / c)), i1 = Math.min(nx - 5, Math.ceil((O[0] + ex - x0) / c)), j0 = Math.max(4, Math.floor((O[2] - ez - z0) / c)), j1 = Math.min(nz - 5, Math.ceil((O[2] + ez - z0) / c));
        for (let j = j0, k; j <= j1; j++) { k = j * nx + i0; for (let i = i0; i <= i1; i++, k++) { if (dans[k] && dans[k] >= moi) continue; const x = x0 + (i + .5) * c - O[0], z = z0 + (j + .5) * c - O[2], a = (x * B[2] - z * B[0]) / det, b = (A[0] * z - A[2] * x) / det, u = (Math.abs(a) - 1) * la, v = (Math.abs(b) - 1) * lb, d = Math.max(0, u, v); if (d > 1.5) continue;
          const f = O[1] + Math.max(-1, Math.min(1, a)) * A[1] + Math.max(-1, Math.min(1, b)) * B[1] - sous[k], h = f + .12 + .07 * dur[k] + d * .5, e = H[k] - h; if (d < .34 && Math.abs(f) < .25) pres[k] = 1; if (e <= 0) continue; H[k] = h; let vx = u > v ? A[0] * Math.sign(a) / la : B[0] * Math.sign(b) / lb, vz = u > v ? A[2] * Math.sign(a) / la : B[2] * Math.sign(b) / lb; const l = 2 + 4 * Math.random(), g = (Math.random() - .5) * 3, q = k + Math.round(vx * l - vz * g) + nx * Math.round(vz * l + vx * g); if (!dans[q]) { pose(q, e * .5); pose(q + 1, e * .12); pose(q - 1, e * .12); pose(q + nx, e * .12); pose(q - nx, e * .12); } } } } };
      /* le vent : il rebouche vite les bosses, plus lentement les creux, et laisse un petit bourrelet contre les bords */
      const vent = dt => { let m = 0; for (let k = 0; k < N; k++) { const h = H[k]; if (dans[k] || !h && !pres[k]) continue; const b = pres[k] ? .035 + .075 * dur[k] : 0, d = b - h; if (Math.abs(d) < .004) { H[k] = b; continue; } const e = Math.abs(d) * dt * dur[k] * .55 + dt * .012; H[k] += Math.sign(d) * Math.min(Math.abs(d), e); m = Math.max(m, Math.abs(d)); } return m; };
      const envoie = () => { for (let j = 1, k; j < nz - 1; j++) { k = j * nx + 1; const f = Math.min(1, Math.min(j, nz - 1 - j) * c); for (let i = 1; i < nx - 1; i++, k++) { const g = f < 1 ? f : Math.min(1, Math.min(i, nx - 1 - i) * c), o = k * 4; px[o] = Math.max(0, Math.min(255, 130.5 + H[k] * g * 180)); px[o + 1] = Math.max(0, Math.min(255, 128.5 + (H[k + 1] - H[k - 1]) / (2 * c) * g * 62)); px[o + 2] = Math.max(0, Math.min(255, 128.5 + (H[k + nx] - H[k - nx]) / (2 * c) * g * 62)); } } gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, nz, gl.RGBA, gl.UNSIGNED_BYTE, px); sale = false; };
      for (let k = 0; k < N; k++) px.set([130, 128, 128, 255], k * 4);
      let cle = '';
      return {
        t, H, get vif() { return !fige || vivants > 0; }, get creux() { return Math.min(...H); }, get bosse() { return Math.max(...H); },
        oublie() { if (fige && !cle) return; H.fill(0); dans.fill(0); cle = ''; for (const n in av) delete av[n]; fige = sale = true; vivants = 0; gp.fill(0); },
        /* faces : ce qui touche le sol en ce moment */
        bouge(faces, dt, st) {
          const k = faces.map(f => f.slice(1, 4).flat().map(v => v.toFixed(3)).join()).join('|'), change = k !== cle; dt = Math.min(.04, dt || .016); if (change) { cle = k; repos = 0; fige = false; } else repos += dt;
          if (!fige) {
            if (change) { dans.fill(0); rects = []; /* un geste rapide est refait en petits pas : la trace reste continue */
              const de = faces.map(f => av[f[0]]), pas = (f, v) => v ? Math.max(...f[1].map((x, i) => Math.abs(x - v.O[i]))) + Math.hypot(...f[2].map((x, i) => x - v.A[i])) + Math.hypot(...f[3].map((x, i) => x - v.B[i])) : 0, n = st ? 1 : Math.max(1, Math.min(coarse ? 4 : 7, Math.ceil(Math.max(0, ...faces.map((f, i) => pas(f, de[i]))) / (c * 1.6)))); let p = 0;
              for (let e = 1; e <= n; e++) { dans.fill(0); rects = []; faces.forEach((f, i) => { const v = de[i], u = v && n > 1 ? [v.O, v.A, v.B].map((o, j) => o.map((x, h) => mix(x, f[j + 1][h], e / n))) : [f[1], f[2], f[3]]; p += presse(f[0], ...u, f[4], st ? 0 : n); }); if (n > 1 && e < n) ecroule(); }
              for (const n in av) if (!faces.some(f => f[0] === n)) delete av[n]; if (!p && repos === 0 && !st && !this.pousse) repos = .4; this.pousse = p; bords(); }
            if (st) { for (let i = 0; i < 40; i++) ecroule(); for (let i = 0; i < 90; i++) vent(.2); fige = true; }
            else { if (repos < 1) { ecroule(); ecroule(); } if (repos > 2.2) { lent = (lent + 1) % 3; if (!lent && vent(dt * 3) < .006) fige = true; } }
            if (repos < 1 || repos > 2.2 && !lent || st) sale = true;
          }
          if (vivants > 0) { vivants = 0; for (let i = 0; i < NG; i++) { const o = i * 4, q = i * 3; if (!gp[o + 3]) continue; gv[q + 1] -= 9.5 * dt; gp[o] += gv[q] * dt; gp[o + 1] += gv[q + 1] * dt; gp[o + 2] += gv[q + 2] * dt; if (gp[o + 1] < sol(gp[o], gp[o + 2]) + .02) gp[o + 3] = 0; else vivants++; } }
          if (sale) envoie();
        },
        grain,
        regle(u, on) { unite(4, t, u.sa); gl.uniform4f(u.sr, x0, z0, on ? 1 / (nx * c) : 0, 1 / (nz * c)); gl.uniform1f(u.carre, 0); },
        nappe() { gl.uniform1f(Sb.u.carre, 1); attr(Sb, bp, [['g', 2, 0]], 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bt); gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_INT, 0); gl.uniform1f(Sb.u.carre, 0); },
        pluie() { if (!vivants) return; gl.bindBuffer(gl.ARRAY_BUFFER, bg); gl.bufferSubData(gl.ARRAY_BUFFER, 0, gp); gl.uniform4f(Gr.u.Z, 1, dpr * 1.25, 1, 0); gl.uniform1f(Gr.u.B, 9); attr(Gr, bg, [['g', 4, 0]], 4); gl.drawArrays(gl.POINTS, 0, NG); },
        devant, jette() { [bp, bt, bg].forEach(b => gl.deleteBuffer(b)); gl.deleteTexture(t); }
      };
    }; let sable = creeSable();
    return {
      X, Z, la, vols, get sable() { return sable; }, get r() { return r; }, get vif() { return !!feuille || this.monte || la() > 0 && sable.vif || vols.length > 0 || performance.now() - Math.max(choc, choc2) < 2400 || r > 0 && r < 1 || bas.length > 0 || performance.now() - onde3[2] < 2600 || !!tenu || la() > 0 && (tour.tel.a || tour.tel.b || tour.mac.v || tour.mac.ferme || (tour.mac.a || tour.mac.b) && (performance.now() > tour.mac.fin || P?.mac.grand)) || !!P && [P.mac, P.tel].some(d => d.k !== +d.grand); },
      /* une requête : elle part de l'appareil touché, traverse le serveur, va à la base et revient. Renvoie sa durée, en secondes. */
      requete(k, tel) { if (k === 2) { chauffe(1); vit(); return 0; } if (calme() || la() < .5) return 0; const v = { at: performance.now(), tel }; vols.push(v); [[230, 0], [470, 1], [700, 0]].forEach(([t, i]) => setTimeout(() => chauffe(i), t)); setTimeout(() => { vols.splice(vols.indexOf(v), 1); vit(); }, 960); vit(); return .92; },
      bouge(now, dt) {
        if (sable.devant !== devant) { sable.jette(); [XT, ZT] = TEL; sable = creeSable(); }   /* le téléphone a été tourné */
        const st = calme(), ici = Math.abs(pos - iPile) < .34; if (P && !ici && (P.mac.grand || P.tel.grand)) P.grandir(null); if (!la()) { this.envole(); arrive = 0; r = 0; sable.oublie(); Object.assign(tour.mac, { a: 0, b: 0, v: 0, fin: 0, ferme: false }); return; } if (ici && !arrive) arrive = now;
        if (ici && now - arrive > (st ? 600 : 1500) && apercu === null && P?.attente) P.affiche();
        if (st) r = 1; else if (arrive && now - arrive > 250 && r < 1) { const a = r; r = Math.min(1, r + dt / 2.7); if (a < SOL && r >= SOL) { choc = now; onde = [MAC[0], MAC[1], T]; } if (a < PIQUE && r >= PIQUE) choc2 = now; if (a < .5 && r >= .5) P?.demarre?.(); }
        for (const n of ['mac', 'tel']) { const t = tour[n]; if (tenu?.n === n) { if (now - tenu.t > 60) t.v *= Math.exp(-dt * 12); continue; } if (t.ferme) { const v = st ? 0 : t.b - FERME; t.b -= Math.min(v, dt * (1.2 + v * 9)); if (t.b <= FERME + .001) { t.b = FERME; t.ferme = false; if (!st) { choc = now; onde = [MAC[0], MAC[1], T]; } } } if (st) continue; t.a += t.v * dt; t.v *= Math.exp(-dt * (n === 'mac' ? 6 : 2.4)); if (Math.abs(t.v) < .004) t.v = 0;   /* le sable freine le Mac */
          if (now > t.fin || P?.[n].grand) { const k = 1 - Math.exp(-dt * 3.2), f = Math.round(t.a / TAU) * TAU; t.a = mix(t.a, f, k); t.b = mix(t.b, 0, k); if (Math.abs(t.a - f) < .002 && Math.abs(t.b) < .002) t.a = t.b = t.v = 0; } }
        for (let i = 0; i < 4; i++) { const q = bas[i]; ti[i] = q ? q.n : 0; tv[i] = q ? (q.v = Math.min(1, q.v + dt * (now - q.at < 130 ? 22 : -9))) : 0; } for (let i = bas.length; i--;) if (bas[i].v <= 0 && now - bas[i].at > 130) bas.splice(i, 1);
        {   /* il se lève : touché, pris, ou ouvert ; la souris au-dessus le soulève à peine */
          const t = tour.tel, but = P?.tel.grand || P?.tel.k > .05 || tenu?.n === 'tel' || now < t.fin || Math.abs(t.a) > .02 ? 1 : survol && r === 1 ? .22 : 0; leve3 = st ? +(but === 1) : Math.abs(but - leve3) < .002 ? but : mix(leve3, but, 1 - Math.exp(-dt * (but > leve3 ? 7 : 4))); this.monte = leve3 !== but; }
        const lu = P?.lueur || lueur; lu.forEach((v, i) => { lueur[i] = mix(lueur[i], v, st ? 1 : 1 - Math.exp(-dt * 5)); }); { const t = P?.lueurTel; LUNUIT.forEach((v, i) => { const but = t ? t[i] * .62 : v; lueurT[i] = st || Math.abs(but - lueurT[i]) < .002 ? but : mix(lueurT[i], but, 1 - Math.exp(-dt * 6)); }); }
        [0, 1].forEach(i => { G[i] = mix(G[i], chaud[i], 1 - Math.exp(-dt * (chaud[i] ? 18 : 5))); }); this.dt = dt;
      },
      /* la requête : un trait de lumière qui saute du Mac à l'iPhone, ou l'inverse, et revient */
      lueurs() {
        const f = Math.min(1, la()); if (!f || !vols.length || calme()) return; const t = MAC[2], A = [XM + 4.6, t + 6.4, Z - 2], B = [XT - .4, t + 1.4, ZT - 3.4];
        vols.forEach(v => { const [a, c] = v.tel ? [B, A] : [A, B], e = (performance.now() - v.at) / 920, q = i => { const u = clamp(e - i * .014) * 2, k = u > 1 ? 2 - u : u; return [mix(a[0], c[0], k), mix(a[1], c[1], k) + S(Math.PI * k) * (u > 1 ? 1.2 : 3), mix(a[2], c[2], k)]; }; trainee([...Array(9)].map((_, i) => q(8 - i)), .26, f); eclat(q(0), 1.5, f); });
      },
      /* 9.3 : quel que soit l'angle, le Mac touche le sable et reste entier, à côté du titre. Il recule sur le sol juste ce qu'il faut. */
      tenir(U, L = 15) {
        const g = etapes[iPile].vue, pm = [0, 1.9, 4.575], C0 = [XM, MAC[2] + TOIT, Z - 4.2], D = [0, 0, 0]; if (!g) return { D, k: 1 };
        const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], coins = (U, D, l = L) => COINS(l).map(p => C0.map((c, i) => c + pm[i] + D[i] + U[0][i] * (p[0] - pm[0]) + U[1][i] * (p[1] - pm[1]) + U[2][i] * (p[2] - pm[2])));
        const boite = L => { const Q = L.map(p => { const v = p.map((c, i) => c - g.P[i]), d = dot(v, g.F); return [g.x + g.m * dot(v, g.R) / d, g.y - g.m * dot(v, g.U) / d, d]; }), a = Q.map(q => q[0]), b = Q.map(q => q[1]); return [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b), Q.reduce((s, q) => s + q[2], 0) / Q.length, Math.min(...Q.map(q => q[2]))]; };
        const r0 = boite(coins(repere(0, 0), D, 15)), m = W * .008, z = [Math.min(g.z[0], r0[0]), Math.max(g.z[1], r0[1] + m), 14, Math.max(g.z[3], H - 10)], l = Math.hypot(g.F[0], g.F[2]), A = [g.F[0] / l, 0, g.F[2] / l], hz = g.y - g.m * dot(A, g.U) / l;
        if (devant) D[2] = -Math.max(0, 6.465 * Math.abs(U[0][2]) + 4.575 * Math.abs(U[2][2]) - 4.6); else D[0] = -Math.max(0, 6.465 * Math.abs(U[0][0]) + 4.575 * Math.abs(U[2][0]) - 6.6);   /* en tournant, le coin passe à côté de l'iPhone sans le toucher */
        const pose = () => { D[1] -= Math.min(...coins(U, D).map(p => p[1] - terre(p[0], p[2]))) + .11; }; let k = 0;
        for (let n = 0; n < 9; n++) {
          pose(); let b = boite(coins(U, D)); const q = Math.max(1, (b[1] - b[0]) / (z[1] - z[0]), (b[3] - b[2]) / (z[3] - z[2]), (b[3] - hz) / (z[3] - hz), hz > z[2] ? (hz - b[2]) / (hz - z[2]) : 1) - 1; k += b[5] * q; for (let i = 0; i < 3; i++) D[i] += A[i] * b[5] * q;
          b = boite(coins(U, D)); const dx = (Math.max(0, z[0] - b[0]) - Math.max(0, b[1] - z[1])) * b[4] / g.m; for (let i = 0; i < 3; i++) D[i] += g.R[i] * dx;
        }
        pose(); return { D, k: r0[4] / (r0[4] + k) };
      },
      /* D'un écran à l'autre : l'application quitte la fenêtre du Mac, traverse l'air et se pose dans l'iPhone. C'est une vraie feuille dans le décor,
         vue par la même caméra. o : de (la page dans la fenêtre), web et tel (ses deux images), lueur (sa couleur), ms, fini. Sans o, le vol est annulé. */
      envole(o) {
        if (feuille && !feuille.pose) { feuille.el.remove(); feuille = null; }
        if (!o || calme() || la() < .9 || r < 1 || tenu || P.mac.grand || P.tel.grand || P.mac.k > .01 || P.tel.k > .01 || leve3 > .5 || Math.cos(tour.mac.a) < .6 || tour.mac.b < -.5) return false;
        let x = 0, y = 0; for (let e = o.de; e && e !== P.mac.ui; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } const s = 914 / P.mac.ui.offsetWidth, w = o.de.offsetWidth * s, h = o.de.offsetHeight * s; if (!(w > 40 && h > 40)) return false;
        feuille?.el.remove(); const el = document.createElement('div'); el.className = 'vole'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = `--lu:${o.lueur.map(v => Math.round(90 + v * 165)).join(' ')};width:600px;height:${Math.round(600 * h / w)}px;--rx:${(44.7 / 317.8 * 100).toFixed(2)}%;--ry:${(44.7 / 689.8 * 100).toFixed(2)}%`; el.append(o.tel, o.web); cadre.append(el);
        feuille = { ...o, el, at: performance.now(), x: (23 + x * s + w / 2 - 480) * KM, y: (645 - y * s - h / 2) * KM, w: w * KM, h: h * KM, H: Math.round(600 * h / w) }; vit(); return true;
      },
      plane(mac, tel) {
        const f = feuille, now = performance.now(), t = clamp((now - f.at) / f.ms), a = mac.L * Math.PI / 180, add = (p, ...L) => p.map((v, i) => v + L.reduce((s, [d, n]) => s + d[i] * n, 0)), E = mac.U[1].map((v, i) => v * Math.cos(a) - mac.U[2][i] * S(a)), N = mac.U[1].map((v, i) => v * S(a) + mac.U[2][i] * Math.cos(a));
        const A = add(mac.C, [mac.U[0], f.x], [E, f.y], [N, .05]), B = add(tel.C, [tel.U[1], 3.875], [tel.U[2], .04]), P1 = add(A, [N, 3.4], [[0, 1, 0], 1.1]), P2 = add(B, [tel.U[2], 5.2]), e = t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), u = 1 - e, C = A.map((v, i) => v * u * u * u + 3 * P1[i] * u * u * e + 3 * P2[i] * u * e * e + B[i] * e * e * e);
        const q = ss(.28, .97, t), g = ss(.05, .74, t), w = mix(f.w, 317.8 * KT, g), h = mix(f.h, 689.8 * KT, g), pr = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), X0 = unit(mac.U[0].map((v, i) => mix(v, tel.U[0][i], q))), Y1 = E.map((v, i) => mix(v, tel.U[1][i], q)), k = pr(X0, Y1), Y0 = unit(Y1.map((v, i) => v - X0[i] * k)), p = -.20 * S(Math.PI * ss(.08, .96, t)), c = Math.cos(p), s = S(p), X = X0.map((v, i) => v * c + Y0[i] * s), Y = Y0.map((v, i) => v * c - X0[i] * s), Z3 = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
        f.C = C; const M = matrice(add(C, [Y, -h / 2]), 1, [X.map(v => v * w / 600), Y.map(v => v * h / f.H), Z3.map(v => v * w / 600)], 600, f.H); if (M) f.el.style.transform = `matrix3d(${M.map(v => +v.toFixed(7)).join()})`;
        f.web.style.opacity = (1 - ss(.24, .50, t)).toFixed(3);
        if (t >= 1 && !f.pose) {   /* posée : l'iPhone s'allume, le sable saute autour de lui */
          f.pose = now; f.lueur.forEach((v, i) => { lueurT[i] = v * 1.15; }); f.fini(); for (let i = 0; i < (coarse ? 14 : 34); i++) { const c = Math.random() < .5, n = Math.random() * 2 - 1, m = Math.random() < .5 ? -1 : 1, [x, y] = c ? [m * 1.95, n * 3.9] : [n * 1.95, m * 4], z = add(tel.C, [tel.U[0], x], [tel.U[1], 3.875 + y]), v = .7 + Math.random() * 1.3; sable.grain(z[0], Math.max(z[1], terre(z[0], z[2])) + .05, z[2], (tel.U[0][0] * x / 1.95 + tel.U[1][0] * y / 4) * v, .9 + Math.random() * 1.2, (tel.U[0][2] * x / 1.95 + tel.U[1][2] * y / 4) * v); }
        }
        if (f.pose) { const o = 1 - (now - f.pose - 90) / 200; if (o <= 0) { f.el.remove(); feuille = null; } else f.el.style.opacity = Math.min(1, o).toFixed(3); }
      },
      /* où sont les deux appareils, et comment ils sont tournés */
      poses(t, st) {
        const o = ss(.46, .94, r) * (st ? 1 : ss(.05, .6, la())), M = tour.mac, E = tour.tel, gm = 1 - lisse(P.mac.k), gt = 1 - lisse(P.tel.k), chute = st || r >= SOL ? 0 : 1 - r / SOL, v = st ? 1 : clamp((r - PIQUE + .13) / .13), q = P.tel.grand || P.tel.k > 0 || v > 0 ? 1 : 0, pm = [0, 1.9, 4.575];
        /* l'iPhone : couché, la tête sur son tas de sable ; levé, debout face au visiteur, prêt à tourner */
        const a = (performance.now() - choc2) / 1000, vibre = st || a > 1.4 || a < 0 ? 0 : .05 * Math.exp(-a * 5) * Math.abs(S(a * 15)), h = lisse(clamp(leve3)), R = repere(E.a * gt, (mix(-Math.PI / 2 + .175 + vibre + (1 - v) * .22, 0, h) + E.b * h) * gt), cap = TEL[2] * gt, cc = Math.cos(cap), sc = S(cap), Ut = R.map(([x, y, z]) => [x * cc + z * sc, y, z * cc - x * sc]);
        const Um = repere((M.a + chute * .34) * gm, -chute * .13 * gm), ouvert = mix(-89.6, 15, o), tremble = st ? 0 : S(performance.now() * .047) * Math.min(.55, Math.abs(M.v) * .13), L = Math.min(Math.max(-89.6, ouvert + (M.b * 180 / Math.PI + tremble) * o), 45 - 30 * (1 - ss(.85, .98, Um[2][2])));   /* de côté ou de dos, l'écran ne se couche pas : il toucherait l'iPhone ou sortirait de l'image */
        /* M.b : la charnière, de fermé à grand ouvert ; le socle, lui, reste à plat dans le sable */
        const { D, k: recul } = this.tenir(Um, L), cache = st || chute ? -24 * (1 - (1 - chute) ** 2) * +!st : (1 - ss(0, .12, la())) * .8;   /* très loin, fermé, il sort du sable sans qu'on le voie apparaître */
        return { o: o * ss(-80, -25, L), q, recul, mac: { C: place([XM + D[0] * gm, MAC[2] + TOIT + D[1] * gm - cache, Z - 4.2 + D[2] * gm], Um, pm), U: Um, k: 1, L }, tel: { C: [XT - (devant ? .9 : .3) * h, MAC[2] + (devant ? .16 : .30) + (mix(.30, -.10, h) - .30) + S(Math.PI * h) * .25 + (1 - v * v) * 17 - (st ? 0 : (1 - ss(0, .30, la())) * 4), ZT - (devant ? .6 : 1.6) * h], U: Ut, k: KT } };
      },
      decoupe(tel) {
        const e = P.mac.el.querySelector('.mac-ecran'), non = () => { if (this.trou) { this.trou = false; e.style.clipPath = ''; } }, M = P.mac.M; if (!devant || !M || leve3 < .02 || P.tel.k > .004 || P.mac.k > .004) return non();
        const l = this.poses(base() + TOIT, calme()).mac.L * Math.PI / 180, c = Math.cos(l), s = S(l), h = 668, V = [0, 1, 3].map(i => [M[i], -c * M[4 + i] - s * M[8 + i], h * M[4 + i] + M[12 + i]]), [a, b, d] = V, x = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], I = [x(b, d), x(d, a), x(a, b)];
        const R = .62, L = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([i, j], n) => [0, .25, .5, .75, 1].map(q => { const g = (n + q) * Math.PI / 2; return [i * (1.87 - R) + Math.cos(g) * R, 3.875 + j * (3.895 - R) + S(g) * R]; })).flatMap(p => [.01, -.43].map(z => ecran(tel.C.map((v, i) => v + tel.U[0][i] * p[0] + tel.U[1][i] * p[1] + tel.U[2][i] * z)))).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        const cote = L => L.reduce((o, p) => { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); return o; }, []), T = [...cote(L).slice(0, -1), ...cote([...L].reverse()).slice(0, -1)];
        const F = T.map(([X, Y]) => { const q = [0, 1, 2].map(i => I[0][i] * X + I[1][i] * Y + I[2][i]); return [q[0] / q[2] - e.offsetLeft, h - q[1] / q[2] - e.offsetTop].map(v => v.toFixed(1) + 'px').join(' '); });
        this.trou = true; e.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${F.join()},${F[0]},0 0)`;
      },
      /* le Mac passe-t-il devant l'écran de l'iPhone ? L'écran est une page web posée au-dessus du dessin : on l'éteint, et le vrai relief fait le reste */
      cache(d, p) {
        if (!tour.mac.a && !tour.mac.b) return false; const a = d.L * Math.PI / 180, e = d.U[1].map((v, i) => v * Math.cos(a) - d.U[2][i] * S(a)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], pt = (C, A, n, B, m) => C.map((c, i) => c + A[i] * n + B[i] * m), F = [[pt(d.C, d.U[2], 4.575, d.U[1], 0), d.U[0], d.U[2], 6.465, 4.575], [pt(d.C, e, 4.5, d.U[1], 0), d.U[0], e, 6.465, 4.5]].map(f => [...f, [f[1][1] * f[2][2] - f[1][2] * f[2][1], f[1][2] * f[2][0] - f[1][0] * f[2][2], f[1][0] * f[2][1] - f[1][1] * f[2][0]]]);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const q = pt(p.C, p.U[0], -1.85 + i * 1.2333, p.U[1], j * 7.75 / 6), v = q.map((c, k) => c - cam.P[k]); for (const [O, A, B, w, h, N] of F) { const den = dot(v, N); if (Math.abs(den) < 1e-4) continue; const t = dot(O.map((c, k) => c - cam.P[k]), N) / den; if (t <= 0 || t > .995) continue; const k = cam.P.map((c, i) => c + v[i] * t - O[i]); if (Math.abs(dot(k, A)) < w + .25 && Math.abs(dot(k, B)) < h + .25) return true; } } return false;
      },
      dessine() {
        if (!P || !la()) return; if (!forme) forme = modele(P.touches); const { q, mac, tel, o } = this.poses(base() + TOIT, calme()); com(Mt); unite(0, forme.t, Mt.u.tx); attr(Mt, forme.b, [['p', 3, 0], ['n', 3, 3], ['q', 3, 6]], 9); gl.uniform4fv(Mt.u.ti, ti); gl.uniform4fv(Mt.u.tv, tv); { const a = (performance.now() - onde3[2]) / 1000; gl.uniform3f(Mt.u.V3, onde3[0], onde3[1], a < 3 && !calme() ? a : -1); } gl.uniform3fv(Mt.u.E, lueur.map(v => v * o * mix(1.05, .16, J)));
        const pose = (i, d, k, th) => { gl.uniform4f(Mt.u.O, ...d.C, k); gl.uniformMatrix3fv(Mt.u.A, false, d.U.flat()); gl.uniform4f(Mt.u.L, Math.cos(th), S(th), i, 0); gl.drawArrays(gl.TRIANGLES, ...forme.lots[i]); };
        if (P.mac.k <= .004 && (r || P.mac.k)) { pose(0, mac, mac.k, 0); pose(1, mac, mac.k, mac.L * Math.PI / 180); } if (q && P.tel.k <= .004) pose(2, tel, tel.k / KT, 0); fin(Mt);
      },
      clavier(c, tient) { const n = forme?.num.get(c), q = bas.find(q => q.n === n); if (!n || !la()) return; if (tient !== false && !q) vague(...forme.ou[n - 1]); const at = performance.now() + (tient ? 1500 : 0); if (q) q.at = at; else if (tient !== false && bas.length < 4) bas.push({ n, v: 0, at }); vit(); },
      vague, get enfoncees() { return bas.length; }, tour,
      /* l'appareil sous le doigt, d'après sa place à l'écran */
      sous(x, y) {
        if (!P || la() < .9 || r < .94 || P.mac.grand || P.tel.grand) return null; const { mac, tel } = this.poses(base() + TOIT, calme()), dans = (d, B) => { const k = d === mac ? mac.k : 1, L = B.map(p => ecran(d.C.map((v, i) => v + k * (d.U[0][i] * p[0] + d.U[1][i] * p[1] + d.U[2][i] * p[2])))), X = L.map(p => p[0]), Y = L.map(p => p[1]); return x > Math.min(...X) && x < Math.max(...X) && y > Math.min(...Y) && y < Math.max(...Y); };
        return dans(tel, [-1.9, 1.9].flatMap(a => [0, 7.75].flatMap(b => [[a, b, 0], [a, b, -.5]]))) ? 'tel' : dans(mac, [-6.45, 6.45].flatMap(a => [[a, 0, 0], [a, -.45, 9.1], [a, 8.7, -2.3]])) ? 'mac' : null;
      },
      prend(n, x, y) { tenu = { n, x, y, a: tour[n].a, b: tour[n].b, t: performance.now(), dx: x }; tour[n].v = 0; tour[n].ferme = false; vit(); },
      suit(x, y) { const q = tenu, t = q && tour[q.n]; if (!q) return; const s = Math.PI / Math.max(230, W * .30), n = performance.now(), a = q.a + (x - q.x) * s; t.v = mix(t.v, (a - t.a) / Math.max(.008, (n - q.t) / 1000), .35); q.t = n; t.a = a; const dy = y - q.y;
        if (q.n === 'mac') t.b = Math.max(FERME, Math.min(.52, q.b - Math.sign(dy) * Math.max(0, Math.abs(dy) - 16 - .3 * Math.abs(x - q.x)) * s * .8));   /* vers le bas on ferme l'écran, vers le haut on l'ouvre ; un geste de côté n'y touche pas */
        else t.b = Math.max(-.30, Math.min(.55, clamp((q.b + dy * s * .45) * .5 + .5) * 2 - 1)); vit(); },
      lache() { if (!tenu) return; const t = tour[tenu.n]; if (performance.now() - tenu.t > 90) t.v = 0; const mac = tenu.n === 'mac', g = mac ? 4 : 9; t.v = Math.max(-g, Math.min(g, t.v)); t.fin = mac ? 1 / 0 : performance.now() + 2600; if (mac && t.b < -1.15) t.ferme = true; tenu = null; vit(); },   /* le Mac reste où on l'a laissé */
      /* tourné ou fermé, un simple toucher le remet de face et l'ouvre */
      remet(n) { const t = tour.mac; if (n !== 'mac' || Math.abs(Math.atan2(S(t.a), Math.cos(t.a))) < .9 && t.b > -.5) return false; t.ferme = false; t.fin = 0; t.v = 0; if (calme()) t.a = t.b = 0; vit(); return true; },
      get tenu() { return !!tenu; }, get leve() { return leve3; }, set survol(v) { if (v !== survol) { survol = v; vit(); } },
      /* pour les tests : la place réelle du Mac à l'écran, et sa hauteur au-dessus du sable */
      get cadre() { const { mac: d, recul } = this.poses(base() + TOIT, calme()), L = COINS(d.L).map(p => d.C.map((v, i) => v + d.k * (d.U[0][i] * p[0] + d.U[1][i] * p[1] + d.U[2][i] * p[2]))), Q = L.map(ecran); return { x0: Math.min(...Q.map(q => q[0])), x1: Math.max(...Q.map(q => q[0])), y0: Math.min(...Q.map(q => q[1])), y1: Math.max(...Q.map(q => q[1])), sol: Math.min(...L.map(p => p[1] - terre(p[0], p[2]))), plat: Math.max(...[1, 3, 6, 8].map(i => L[i][1] - terre(L[i][0], L[i][2]))), ouvert: d.L, loin: Math.max(...[1, 3, 6, 8].map(i => Math.hypot(L[i][0] - MAC[0], L[i][2] - MAC[1]))), vers: [d.C[0] - MAC[0], d.C[2] - MAC[1]], k: recul }; },
      /* ce qui touche le sol : le dessous du Mac ; le dos de l'iPhone couché, ou son pied quand il est debout */
      creuse() {
        if (!P || !la()) return; const st = calme(), { mac: d, tel: p, q } = this.poses(base() + TOIT, st), pt = (C, ...L) => C.map((c, i) => c + L.reduce((s, [A, n]) => s + A[i] * n, 0)), x = (A, n) => A.map(v => v * n), L = [];
        if (P.mac.k < .01 && r) L.push(['mac', pt(d.C, [d.U[2], 4.575], [d.U[1], -.33]), x(d.U[0], 6.465), x(d.U[2], 4.575), .42]);
        if (q && P.tel.k < .01) { if (p.U[2][1] > .12) L.push(['dos', pt(p.C, [p.U[1], 3.875], [p.U[2], -.415]), x(p.U[0], 1.85), x(p.U[1], 3.875), .6]); if (p.U[1][1] > .12) L.push(['pied', pt(p.C, [p.U[2], -.21]), x(p.U[0], 1.75), x(p.U[2], .21), .15]); }
        /* en se levant, l'iPhone laisse couler le sable resté dessus */
        if (!st && q && leve3 > this.l0 + .004 && leve3 < .97) for (let i = 0; i < (coarse ? 3 : 7); i++) { const b = Math.random(), a = (Math.random() - .5) * 3.6, z = pt(p.C, [p.U[0], a], [p.U[1], b * 7.6], [p.U[2], Math.random() < .5 ? .05 : -.45]); sable.grain(...z, (Math.random() - .5) * .9, .2 + Math.random() * .9, .5 + Math.random()); } this.l0 = leve3;
        sable.bouge(L, this.dt, st);
      },
      /* ce qui fait de l'ombre sur le sable : le socle, l'écran, l'iPhone. Centre, deux axes, demi-tailles */
      ombres(u) {
        const f = P && la() ? Math.min(1, la() * 1.6) : 0; sable.regle(u, f > 0); gl.uniform2f(u.qn, f, 0); gl.uniform3f(u.ecl, 0, 0, 0); gl.uniform3f(u.lte, 0, 0, 0); gl.uniform3f(u.volc, 0, 0, 0); gl.uniform3f(u.imp, 0, 0, 0); gl.uniform1f(u.couche, 0); if (!f) return; const { mac: d, tel: p, q } = this.poses(base() + TOIT, calme()), a = d.L * Math.PI / 180, Y = d.U[1], V = d.U[2], e = Y.map((v, i) => v * Math.cos(a) - V[i] * S(a)), pt = (C, ...L) => C.map((c, i) => c + L.reduce((s, [A, n]) => s + A[i] * n, 0)), m = 1 - ss(0, .5, P.mac.k), n = q * (1 - ss(0, .5, P.tel.k));
        gl.uniform3fv(u.qc, [pt(d.C, [V, 4.575], [Y, -.33]), pt(d.C, [e, 4.47]), pt(p.C, [p.U[1], 3.875])].flat()); gl.uniform3fv(u.qu, [d.U[0], d.U[0], p.U[0]].flat()); gl.uniform3fv(u.qv, [V, e, p.U[1]].flat()); gl.uniform2fv(u.qe, [6.465 * m, 4.575 * m, 6.465 * m, 4.47 * m, 1.85 * n, 3.875 * n]); gl.uniform2f(u.qn, f * Math.max(m, n * .01), f * m * aTerre());
        gl.uniform1f(u.couche, n && r >= PIQUE ? (1 - ss(0, .5, leve3)) * n : 0);
        const o = d.L > -60 ? ss(-60, 15, d.L) * f * m : 0; gl.uniform3fv(u.ecl, lueur.map(v => v * o * 2.1)); if (feuille?.C && !feuille.pose) { const t = (performance.now() - feuille.at) / feuille.ms, k = ss(0, .25, t) * f; gl.uniform3fv(u.vol, feuille.C); gl.uniform3fv(u.volc, feuille.lueur.map(v => v * k)); } gl.uniform3fv(u.lte, lueurT.map(v => v * n * f * (r >= PIQUE ? 1 : 0))); if (!calme() && r < 1) gl.uniform3f(u.imp, mix(MAC[1] + 30, MAC[1] + 5, ss(.26, .48, r)), ss(.24, .30, r) * (1 - ss(.46, .52, r)), ss(.44, .50, r) * (1 - ss(.52, .96, r)) * 1.5);
      },
      lumiere() { return [XM + 2, Z + 7, 6.4, Math.min(1, la()) * (.02 + .5 * Math.max(...G))]; },
      jet(grains) {
        sable.pluie();
        const a = (performance.now() - choc) / 1000, b = (performance.now() - choc2) / 1000; if (b < 2.3 && !P?.mac.grand && !P?.tel.grand) { gl.uniform4f(Gr.u.Q, XT - .45, ZT - 3.8, .99, TEL[2]); gl.uniform4f(Gr.u.Z, b, dpr * 1.2, Math.min(1, la()), .30); grains(bG, 8, nD >> 1); } if (a < 2.3 && !P?.mac.grand) { gl.uniform4f(Gr.u.Q, XM, Z - 4.2 + 4.575, 1, 0); gl.uniform4f(Gr.u.Z, a, dpr * 1.3, Math.min(1, la()), 1); grains(bG, 8, nD); }
        secoue = Math.max(secoue * Math.exp(-(this.dt || .016) * 1.5), clamp((Math.abs(tour.mac.v) - 1.2) / 5) * .9); if (secoue < .03 || P?.mac.grand) return; gl.uniform4f(Gr.u.Q, MAC[0], MAC[1], 8.4, 1.1); gl.uniform4f(Gr.u.Z, secoue, dpr * 1.3, 0, 0); grains(bG, 1, nD); },
      etiquettes() {
        const f = la(), dt = this.dt || .016; if (cadre && montre !== f > 0) { montre = f > 0; cadre.style.visibility = montre ? 'visible' : ''; } if (!f) return;
        const y = base(), t = y + TOIT, st = calme();
        if (P) {
          const { o, q, mac, tel } = this.poses(t, st), g = lisse(P.mac.k); cadre.style.opacity = f < .7 ? ss(.08, .7, f).toFixed(2) : ''; pose3(P.mac, mac.C, KM * mac.k, mac.U, 960, 668, dt); P.mac.lid.style.transform = `rotateX(${mix(mac.L, 0, g).toFixed(2)}deg)`;
          if (feuille) this.plane(mac, tel); P.tel.el.style.visibility = q ? '' : 'hidden'; if (q) { pose3(P.tel, tel.C, tel.k, tel.U, 340, 712, dt); const m = P.tel.k < .004 && P.mac.k < .004 && this.cache(mac, tel); if (m !== P.tel.masque) P.tel.el.classList.toggle('masque', P.tel.masque = m); this.decoupe(tel); } for (const [d, e, h] of [[P.mac, mac, 4], [P.tel, tel, 3.875]]) {
            const l = d === P.mac ? mac.L * Math.PI / 180 : 0, n = e.U[1].map((v, i) => v * S(l) + e.U[2][i] * Math.cos(l)), c = e.C.map((v, i) => cam.P[i] - v - (e.U[1][i] * Math.cos(l) - e.U[2][i] * S(l)) * h), u = n.reduce((s, v, i) => s + v * c[i], 0) / Math.hypot(...c);
            d.el.classList.toggle('vol', d.k > .004); d.el.classList.toggle('dos', d.k <= .004 ? u < .015 : !!d.M && envers(d.M, d === P.mac ? 960 : 340, d === P.mac ? 668 : 712, l * (1 - g))); const b = Math.round((e.U[2][0] * 1.5 + e.U[2][1] * .5) * 400) / 2; if (b !== d.gl) d.el.style.setProperty('--gl', (d.gl = b) + '%');
          }
        }
      }
    };
  })();

  /* où un point du décor se trouve à l'écran */
  const ecran = p => { const m = cam.VP, c = [0, 1, 3].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); return [(c[0] / c[2] + 1) / 2 * W, (1 - c[1] / c[2]) / 2 * H, c[2]]; };
  /* la lune : un point très loin, dans sa direction */
  const LUNE = [S(-.118) * Math.cos(.265), S(.265), -Math.cos(.118) * Math.cos(.265)], HAUTE = () => {   /* au-dessus de la route, elle garde sa place dans l'image : entre le texte et le dessin sur grand écran, sous le logo sur téléphone */
    const debout = haut && W <= H * 1.25, fo = 1 / Math.tan((haut ? 27 : 21) * Math.PI / 180), F = [-1.6, -2, -17].map(v => v / Math.hypot(1.6, 2, 17)), h = Math.hypot(F[0], F[2]), R = [-F[2] / h, 0, F[0] / h], U = [-R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1]];
    const x = ((debout ? .23 : .365) * 2 - 1 - (debout ? 0 : etapes[iRoute].s || 0)) / (fo * H / W), y = (1 - (debout ? .165 : .125) * 2 - (debout ? .30 : 0)) / fo, v = F.map((f, i) => f + R[i] * x + U[i] * y), l = Math.hypot(...v); return v.map(q => q / l);
  }, sur = () => iRoute >= 0 && pos < iRoute + .5,
    /* sa direction suit la traversée : d'une place à l'autre, sans saut */
    lune = () => { if (!sur()) return LUNE; const i = Math.min(iRoute, Math.floor(pos)), D = [...cieux.slice(0, iRoute), HAUTE()], a = D[i], b = D[Math.min(iRoute, i + 1)], k = lisse(clamp(pos - i)); return unit(a.map((v, n) => mix(v, b[n], k))); },
    brille = () => sur() ? 1 - ss(iRoute + .12, iRoute + .45, pos) : iVille < 0 ? 0 : ss(iVille - .5, iVille - .2, pos), astre = (q = lune()) => cam.P.map((v, i) => v + q[i] * 800);
  pixels.charge();
  /* toucher un étage du minaret y mène */
  let survol = null;
  const etagesT = Array.from({ length: etage.n }, (_, i) => ({ go() { etage.aller(i === etage.i && !minaret.fini ? i + 1 : i); } }));   /* toucher l'étage sorti appelle le suivant ; le dernier rentre */
  const sousMain = (X, Y) => { if (pixels.sous(X, Y)) return pixels; const i = minaret.sous(X, Y); return i < 0 ? dessin.sous(X, Y) : etagesT[i]; };
  const dessine = () => {
    vise(); cam.L = [...lune(), brille()]; if (encre.k > 0 || pixels.ombre > 0) encrer(); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    const reflections=landscape.render(true);
    etages.creuse(); etages.dessine();   /* le Mac et l'iPhone d'abord : le sable qu'ils cachent n'est pas calculé */
    /* sol */
    com(Sb);
    unite(2,landscape.image,Sb.u.water);
    unite(3,noiseMap,Sb.u.noiseMap);
    gl.uniform1f(Sb.u.start,intro);gl.uniform4fv(Sb.u.pointe,pointe);
    gl.uniform3f(Sb.u.screen,cv.width,cv.height,reflections?1:0); gl.uniform1f(Sb.u.Y, cam.Y); gl.uniform1f(Sb.u.Ev, cam.Ev); gl.uniform4fv(Sb.u.N, grave.N); gl.uniform1f(Sb.u.NK, nk); gl.uniform1f(Sb.u.F, fil); gl.uniform1f(Sb.u.P, 1); gl.uniform1f(Sb.u.plie, chemin(.5) - B0[0]); gl.uniform3fv(Sb.u.O, onde);
    const l = new Float32Array(16); let nl = 0; { const st = calme(), f = nom.on * (st ? 1 : ss(.34, .9, intro) + 2.4 * Math.exp(-Math.pow((intro - TOUCHE - .02) * 17, 2))) * (1 - .8 * pixels.chute), h = pixels.F[3], q = lisse(pixels.k); if (f > .02) for (const i of [-1, 1]) l.set([mix(pixels.F[0] + i * h * .25, i * (haut ? 4 : 9), q), mix(1.4, 4, q), mix(h * .17, haut ? 4 : 7, q), f * mix(.30, .15, q)], nl++ * 4); } { const f = dessin.force(), i = Math.round(marche.i); if (f > .02) l.set([...dessin.place, 4.6, f * (.40 - .6 * Math.min(.5, Math.abs(marche.i - i)))], nl++ * 4); } { const f = ss(4, 5, phare.f) * (1 - clamp(Math.abs(pos - iSavoir) * 1.4 - .5)); if (f > .02 && nl < 4) l.set([chemin(-558) + .5, -547, 9, f * .55], nl++ * 4); } if (etages.la() && nl < 4) l.set(etages.lumiere(), nl++ * 4);
    gl.uniform4fv(Sb.u.lu, l); etages.ombres(Sb.u); { const a = encre.k > 0 || pixels.ombre > 0; unite(0, a ? encre.t : tT, Sb.u.tx); gl.uniform2f(Sb.u.nq, a ? encre.k : 1, a ? pixels.ombre : 1); } attr(Sb, bSol, [['g', 2, 0]], 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIx); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0); if (etages.la()) etages.sable.nappe(); fin(Sb);
    landscape.render(false); minaret.render();
    /* ciel, au fond */
    com(Ci); gl.depthFunc(gl.LEQUAL); gl.uniformMatrix4fv(Ci.u.VI, false, cam.VI); { const m = astre(), e = ecran(m), r = .0225 / Math.tan((haut ? 27 : 21) * Math.PI / 180), k = e[2] <= 0 ? 0 : brille(); gl.uniform4f(Ci.u.lune, e[0] / W * 2 - 1, 1 - e[1] / H * 2, W / H, k); gl.uniform4f(Ci.u.V, r, sur() ? 1 : 0, 0, 2.2 / (r * cv.height)); } unite(1, noiseMap, Ci.u.noiseMap); attr(Ci, bQ, [['g', 2, 0]], 2); gl.drawArrays(gl.TRIANGLES, 0, 3); fin(Ci); gl.depthFunc(gl.LESS);
    /* vent, sable qui coule des objets qui se lèvent, sable soulevé par la plume, étoiles */
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    pixels.dessine();
    com(Gr); const grains = (b, mode, n) => { gl.uniform1f(Gr.u.B, mode); attr(Gr, b, [['g', 4, 0]], 4); gl.drawArrays(gl.POINTS, 0, n); };
    if (!calme()) { gl.uniform1f(Gr.u.X, souffle); gl.uniform4f(Gr.u.Z, 1, dpr, 0, 0); grains(bG, 0, nG);
      if (encre.f > .05 && stroke && stroke.moved) { gl.uniform4f(Gr.u.Q, encre.x, encre.z, .5, .9); gl.uniform4f(Gr.u.Z, encre.f * .7, dpr * 1.1, 0, 0); grains(bG, 1, nD >> 2); }
      etages.jet(grains); }
    fin(Gr); dessin.dessine();
if (pont.f > 0 && pont.f < 1) { const p = (k, y) => { const u = mix(-.10, 1, pont.f - k); return surPont(u, 0, tablier(u) + y); }; trainee([...Array(14)].map((_, i) => p((13 - i) * .012, .12)), .20, .9); eclat(p(0, .2), 1.7, .95); }
    etages.lueurs(); minaret.lumieres(performance.now()); traceLueurs(); gl.depthMask(true);
  };
  const grave = { N: [0, .5, 24, 12] }, pointe = [0, 0, 0, 0];
  xt.fillRect(0, 0, 1024, 512); pose(tT, ct);
  /* L'entrée, de 0 à 1 en quatre secondes : le fil arrive ; à .27 il touche le sable ; les grains montent, puis écrivent le nom. */
  const TOUCHE = .27;
  const texte = (now, dt) => {
    pointe[2] = 0;
    if (encre.k > 0) {   /* la lumière suit le doigt ; quinze secondes après le dernier trait, le vent efface tout */
      const k = calme() ? 1 : 1 - Math.exp(-dt * 26); if (stroke) { encre.x = mix(encre.x, stroke.p[0], k); encre.z = mix(encre.z, stroke.p[1], k); encre.at = now; }
      encre.f = calme() ? 0 : mix(encre.f, stroke ? 1 : 0, 1 - Math.exp(-dt * (stroke ? 14 : 5))); if (encre.f < .01) encre.f = 0; pointe[0] = encre.x; pointe[1] = encre.z; pointe[2] = encre.f * .85;
      encre.k = pos > 1.2 ? 0 : 1 - ss(15000, 21000, now - encre.at); if (encre.k <= 0) { encre.k = 0; encre.vide = true; encre.file = []; } }
    grave.N = encre.k > 0 || pixels.ombre > 0 ? encre.N : [0, .5, 24, 12];
  };

  /* Dessiner dans le sable, au pied du portrait : on pose la souris ou le doigt et on trace. Le relief est une image vue de dessus, gardée par la carte graphique : chaque mouvement n'y ajoute
     que son bout de trait. Avant, l'image entière (1024 × 1024) était renvoyée à chaque mouvement, et le trait se cassait en segments. */
  const hero=$('#accueil'), pad=hero.querySelector('.dz-c');
  const PLEIN=[0,-22,96,96], taille=coarse?1024:2048, maxi=gl.getExtension('EXT_blend_minmax');
  const encre={t:null,fb:null,p:null,b:null,N:null,vide:true,file:[],x:0,z:0,f:0,k:0,at:0};   /* k = ce qu'il reste du dessin, at = dernier trait */
  let stroke=null, side=1, trace=false;   /* trace : le clic qui suit un trait n'est pas un toucher */
  const encrePrete=()=>{
    if(encre.t)return;
    encre.p=prog(`attribute vec2 g;attribute vec4 s;attribute vec2 r;uniform vec4 N;varying vec2 w,q;varying vec4 k;void main(){w=g;k=s;q=r;gl_Position=vec4((g-N.xy)/N.zw*2.,0.,1.);}`,
      `precision highp float;varying vec2 w,q;varying vec4 k;void main(){vec2 a=w-k.xy,b=k.zw-k.xy;float d=length(a-b*clamp(dot(a,b)/max(dot(b,b),1e-6),0.,1.));gl_FragColor=vec4(1.-smoothstep(q.y,q.x,d),0.,0.,1.);}`);
    encre.b=gl.createBuffer();encre.fb=gl.createFramebuffer();encre.t=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,encre.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,taille,taille,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
    gl.bindFramebuffer(gl.FRAMEBUFFER,encre.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,encre.t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  };
  /* un bout de trait : du point a au point b, rayon r, cœur plat jusqu'à c */
  const bout=(a,b,r,c)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,ux=dx/l*r,uz=dz/l*r,P=[[a[0]-ux+uz,a[1]-uz-ux],[a[0]-ux-uz,a[1]-uz+ux],[b[0]+ux+uz,b[1]+uz-ux],[b[0]+ux-uz,b[1]+uz+ux]];
    if(!dx&&!dz)P.splice(0,4,[a[0]-r,a[1]-r],[a[0]-r,a[1]+r],[a[0]+r,a[1]-r],[a[0]+r,a[1]+r]);
    for(const n of [0,1,2,2,1,3])encre.file.push(P[n][0],P[n][1],a[0],a[1],b[0],b[1],r,c);
  };
  /* le carré de sable devant le portrait : toute la finesse de l'image sert là où l'on dessine */
  const cadrer=()=>encre.N=[haut?1:1.5,7,46,46];cadrer();
  const encrer=()=>{
    /* le doigt s'est arrêté : le trait rejoint exactement sa position */
    if(stroke&&!stroke.neuf&&stroke.reste){bout(stroke.m,stroke.p,stroke.r,stroke.r*.05);stroke.m=stroke.p;stroke.reste=false;}
    if(stroke)stroke.neuf=false;
    if(!encre.vide&&!encre.file.length)return;
    encrePrete();gl.bindFramebuffer(gl.FRAMEBUFFER,encre.fb);gl.viewport(0,0,taille,taille);gl.disable(gl.DEPTH_TEST);
    if(encre.vide){gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);encre.vide=false;   /* l'ombre des lettres est dans le bleu, les traits du visiteur dans le rouge */
      encre.o??=tex();pose(encre.o,pixels.ombres(encre.N));gl.bindFramebuffer(gl.FRAMEBUFFER,encre.fb);gl.useProgram(Ec.p);unite(0,encre.o,Ec.u.tx);attr(Ec,bQ,[['g',2,0]],2);gl.drawArrays(gl.TRIANGLES,0,3);fin(Ec);}
    if(encre.file.length){
      const n=encre.file.length/8;gl.useProgram(encre.p.p);gl.uniform4fv(encre.p.u.N,encre.N);gl.enable(gl.BLEND);
      if(maxi){gl.blendEquation(maxi.MAX_EXT);gl.blendFunc(gl.ONE,gl.ONE);}else gl.blendFunc(gl.ONE_MINUS_DST_COLOR,gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER,encre.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(encre.file),gl.DYNAMIC_DRAW);encre.file=[];
      attr(encre.p,encre.b,[['g',2,0],['s',4,2],['r',2,6]],8);gl.drawArrays(gl.TRIANGLES,0,n);fin(encre.p);gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,encre.t);gl.generateMipmap(gl.TEXTURE_2D);
  };
  /* le point du sable sous le doigt : le rayon coupe la dune, trouvée par dichotomie */
  function point(X,Y){
    const v=[X/W*2-1,1-Y/H*2,1,1];
    const a=[0,1,2,3].map(i=>v.reduce((s,k,j)=>s+cam.VI[4*j+i]*k,0));
    const ray=cam.P.map((p,i)=>a[i]/a[3]-p);
    let lo=0,hi=1,x,z;
    for(let n=0;n<19;n++){
      const t=(lo+hi)/2;
      x=cam.P[0]+ray[0]*t;z=cam.P[2]+ray[2]*t;
      if(cam.P[1]+ray[1]*t>sol(x,z))lo=t;else hi=t;
    }
    return [x,z];
  }
  /* la dune au-dessus de l'horizon n'est pas du sable que l'on touche : le rayon doit descendre assez */
  const surSable=(X,Y)=>{if(!cam.VI||pos>.3||intro<.8||Y<H*.45)return null;const p=point(X,Y);return encre.N&&Math.abs(p[0]-encre.N[0])<encre.N[2]*.48&&Math.abs(p[1]-encre.N[1])<encre.N[3]*.48?p:null;};
  const commence=(e,p)=>{if(!(encre.k>0))encre.file=[];encre.k=1;encre.at=performance.now();stroke={id:e.pointerId,p,m:p,r:.42,at:e.timeStamp,moved:false,reste:false,neuf:true};encre.x=p[0];encre.z=p[1];vit();};
  /* Au doigt, un geste vertical reste un défilement : on ne trace que si le doigt part sur le côté (touch-action: pan-y). */
  let attente=null;
  pad.addEventListener('pointerdown',e=>{
    attente=null;if(!e.isPrimary||e.button!==0||e.target.closest('button,a,.dz-t'))return;
    if(pixels.sous(e.clientX,e.clientY))return;const p=surSable(e.clientX,e.clientY);if(!p)return;
    if(e.pointerType==='mouse'){pad.setPointerCapture(e.pointerId);commence(e,p);}else attente={id:e.pointerId,x:e.clientX,y:e.clientY,p};
  });
  pad.addEventListener('pointermove',e=>{
    if(attente&&attente.id===e.pointerId&&Math.abs(e.clientX-attente.x)>7&&Math.abs(e.clientX-attente.x)>Math.abs(e.clientY-attente.y)){const a=attente;attente=null;pad.setPointerCapture(e.pointerId);commence(e,a.p);}
    if(!stroke||stroke.id!==e.pointerId)return;
    /* le navigateur regroupe plusieurs positions par image : on les prend toutes, et une courbe passe entre elles */
    const L=e.getCoalescedEvents?e.getCoalescedEvents():[];
    for(const v of L.length?L:[e]){
      const q=point(v.clientX,v.clientY),{p,m}=stroke,d=Math.hypot(q[0]-p[0],q[1]-p[1]);
      if(d<(stroke.moved?.03:.12))continue;
      const f=[(p[0]+q[0])/2,(p[1]+q[1])/2],n=clamp(Math.ceil((Math.hypot(p[0]-m[0],p[1]-m[1])+d/2)/.22),1,24),r0=stroke.r,r1=mix(r0,mix(.46,.36,clamp(d/Math.max(4,v.timeStamp-stroke.at)*18)),.3);let a=m;
      for(let i=1;i<=n;i++){const t=i/n,u=1-t,b=[u*u*m[0]+2*u*t*p[0]+t*t*f[0],u*u*m[1]+2*u*t*p[1]+t*t*f[1]],r=mix(r0,r1,t);bout(a,b,r,r*.05);a=b;}
      stroke.p=q;stroke.m=f;stroke.r=r1;stroke.at=v.timeStamp;stroke.moved=stroke.neuf=stroke.reste=true;
    }
    vit();
  });
  pad.addEventListener('pointerup',e=>{
    if(attente&&attente.id===e.pointerId){const a=attente;attente=null;commence(e,a.p);}
    if(!stroke||stroke.id!==e.pointerId)return;
    trace=stroke.moved;if(stroke.moved)bout(stroke.m,stroke.p,stroke.r,stroke.r*.05);
    else{   /* un simple toucher laisse une empreinte de pas */
      const c=Math.cos(.23*side),k=S(.23*side),[X,Z]=stroke.p,o=(x,y)=>[X+(x*side*c-y*k)/10.67,Z+(x*side*k+y*c)/10.67];
      for(const [x,y,w,h] of [[0,6,4,5],[2,0,2.5,5],[0,-4,5,4],[-3,-10,1.7,1.8],[.3,-10,1.2,1.5],[3,-9,1,1.2],[5,-7,.9,1]]){
        const l=Math.abs(h-w),r=(Math.min(w,h)+.9)/10.67;bout(o(x-(w>h?l:0),y-(h>w?l:0)),o(x+(w>h?l:0),y+(h>w?l:0)),r,Math.max(0,r-.17));
      }
      side*=-1;
    }
    stroke=null;vit();
  });
  pad.addEventListener('pointercancel',()=>{attente=null;});
  pad.addEventListener('lostpointercapture',()=>{if(stroke&&stroke.moved)bout(stroke.m,stroke.p,stroke.r,stroke.r*.05);stroke=null;vit();});

  /* ---------- boucle ---------- */
  let raf = 0, av = 0, vel = 0, repos = performance.now(), plein = true;
  /* La définition suit la puce. 1) Avant de montrer l'image : quelques images chronométrées jusqu'au bout.
     2) Ensuite, si les images arrivent en retard : une réduction, puis huit tours sans dessiner pour savoir
     si c'est vraiment le dessin. Si l'écran reste lent sans lui, c'est l'économie d'énergie : on n'y touche plus. */
  const px = new Uint8Array(4), fini = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), bas0 = coarse ? 1.1 : .7;
  let jauge = calme() ? 0 : 5, couts = [], lent = [], reduit = 0, sonde = 0, bride = false, saut = false, mAv = 0;
  const milieu = l => l.slice(1).map((v, i) => v - l[i]).sort((a, b) => a - b);
  const reduire = k => { const n = Math.max(bas0, dpr * k); if (n < dpr - .01) { ech = n; aMesurer = true; reduit++; } };
  const chrono = () => { const a = performance.now(); if (!couts.length) landscape.chauffe(); dessine(); fini(); couts.push(performance.now() - a); if (--jauge && (couts.length < 3 || couts.at(-1) < 45)) return; jauge = 0; const m = Math.min(...couts.slice(1)); /* la première image prépare la carte graphique : elle ne compte pas */ if (m > 15) { const n = Math.max(coarse ? 1.25 : .85, dpr * Math.sqrt(15 / m)); if (n < dpr) { ech = n; aMesurer = true; } } };
  const surveille = now => {
    lent.push(now); if (lent.length < 46) return; const l = milieu(lent), m = l[l.length >> 1], hz = l[l.length >> 3]; lent = []; mAv = m;
    if (hz < 12 && !saut && l.filter(v => v > hz * 1.5).length > l.length * .12) { saut = true; return; }   /* écran rapide : 60 images régulières valent mieux que 120 irrégulières */
    if (bride || m < 21) return;
    if (m > 90 && reduit > 3) { dur = true; va(); return; }
    if (!reduit) reduire(.84); else if (reduit < 5) sonde = -1;
  };
  const tour = now => {
    raf = 0; if (document.hidden) return; const st = calme();
    if (sonde < 0 && now - lastScroll > 400) { sonde = 9; lent = []; }
    if (sonde > 0) { lent.push(now); if (!--sonde) { const l = milieu(lent); lent = []; if (l[l.length >> 1] > 21) bride = true; else reduire(.8); } raf = requestAnimationFrame(tour); return; }
    if (!st && saut && now - av < 13) { raf = requestAnimationFrame(tour); return; }
    /* personne ne bouge et rien ne s'anime : deux fois moins d'images, le téléphone reste froid */
    const actif = now - repos < 2600 || recul > 0 && recul < 1 || intro < 1 || vent.vif || pixels.enCours || stroke || encre.k > 0 && encre.k < 1 || jauge > 0 || etages.vif || phare.f !== phare.but || pont.at > 0 && light < 1 || ville.vif || minaret.vif || dessin.vif;
    if (!st && !actif) { if (plein) { plein = false; lent = []; } if (now - av < 30) { raf = requestAnimationFrame(tour); return; } } else if (!plein) { plein = true; lent = []; }
    if (aMesurer) mesure();
    const dt = clamp((now - av) / 1000 || .016, 0, .1), c = cible(now);
    av = now; if (pos < 0) pos = c;
    if (st) { pos = c; vel = 0; } else {   /* ressort amorti : départ et arrivée sans à-coup */
      const w = now - voyage < 1700 ? 5.2 : now - lastScroll > 420 ? 6.2 : 14, x = pos - c, k = (vel + w * x) * dt, e = Math.exp(-w * dt); vel = (vel - w * k) * e; pos = c + (x + k) * e; if (Math.abs(pos - c) < .0004 && Math.abs(vel) < .002) { pos = c; vel = 0; } }
    pos = clamp(pos, 0, etapes.length - 1); recul = st ? +menu : clamp(recul + (menu ? dt : -dt) / .7, 0, 1);
    T = st ? 6 : (now - t0) / 1000; ax += (mx - ax) * (1 - Math.exp(-dt * 3)); ay += (my - ay) * (1 - Math.exp(-dt * 3)); souffle += dt * Math.abs(ax) * .5;
    if (jauge) { vise(); chrono(); raf = requestAnimationFrame(tour); return; }
    if(debut===null)debut=now;
    if(st)intro=1;
    else if(intro<1){const i0=intro;intro=Math.min(1,intro+dt/(c>.08?.45:4.2));if(!pixels.pret&&i0<.25&&intro>.24&&(patience+=dt)<5)intro=.24;if(i0<TOUCHE&&intro>=TOUCHE&&c<=.08)onde=[pixels.F[0],.5,T];}   /* 4,2 s ; un défilement l'abrège */
    if((intro>=.87||pos>.05)&&root.classList.contains('arrive'))root.classList.remove('arrive');
    {const s=pixels.k>.5;if(s!==root.classList.contains('sable'))root.classList.toggle('sable',s);}   /* le petit nom s'efface quand le sable l'a écrit en grand */
    texte(now, dt); nk = +(encre.k > 0 || pixels.ombre > 0); const jj = jour() ? 1 : 0; J = st ? jj : Math.abs(jj - J) < .004 ? jj : J + (jj - J) * (1 - Math.exp(-dt * 6));
    fil = st ? -2000 : mix(fil, etapes[clamp(Math.round(pos), 0, etapes.length - 1)] ? cam.P ? iRoute >= 0 && route.pas && Math.abs(pos - iRoute) < .62 ? dessin.racine - 1.2 : cam.P[2] - 95 : 20 : 20, 1 - Math.exp(-dt * (Math.abs(pos - iRoute) < .3 ? 40 : 2.2))); avanceRoute(dt, st); avanceEtage(dt, st);
    captions();avancePont(now,st);ville.bouge(dt,st);minaret.bouge(now,dt,st);dessin.bouge(now,dt,st);poseNom(now,dt,st);pixels.bouge(now,dt);
    const end=etapes[etapes.length-1].e;
    if(end.classList.contains('illumine')!==(pont.f>.96))end.classList.toggle('illumine',pont.f>.96);
    etages.bouge(now, dt); dessine(); etages.etiquettes(); if (!cv.classList.contains('la')) cv.classList.add('la');
    if (!st) { if (plein && now - debut > 900 && document.hasFocus()) surveille(now); if (!dur) raf = requestAnimationFrame(tour); }
  };
  const va = () => { if (!raf) { lent = []; raf = requestAnimationFrame(tour); } }, vit = () => { repos = performance.now(); va(); };
  addEventListener('scroll', () => {lastScroll=performance.now();vit();}, { passive: true }); addEventListener('resize', () => { aMesurer = true; vit(); }, { passive: true }); addEventListener('themechange', vit); document.addEventListener('visibilitychange', va);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (stroke) { vit(); return; } pixels.frole(e.clientX, e.clientY); mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; const q = e.target.closest('a,button,input,textarea,dialog,[role=dialog],pre') ? null : sousMain(e.clientX, e.clientY); if (q !== survol) { survol = q; root.classList.toggle('sur-pierre', !!q); } vit(); }, { passive: true });
  /* un doigt qui passe sur le portrait y souffle aussi ; la page défile comme d'habitude */
  for (const k of ['touchstart', 'touchmove']) hero.addEventListener(k, e => { if (e.touches.length === 1) pixels.frole(e.touches[0].clientX, e.touches[0].clientY, k === 'touchstart'); }, { passive: true });
  /* Faire tourner le minaret : souris ou doigt à l'horizontale ; un doigt qui monte ou descend fait défiler la page. Lâchée, la pierre revient face au visiteur. */
  let lache = -9e9;
  {
    let q = null; const fin_ = () => { if (!q) return; const t = q.o; if (q.la) { t.tenu = false; lache = performance.now(); if (lache - q.t > 90) t.v = 0; root.classList.remove('pierre-tenue'); vit(); } q = null; };
    addEventListener('pointerdown', e => { if (e.button || !e.isPrimary || !e.target.closest || e.target.closest('a,button,input,textarea,select,dialog,[role=dialog]') || e.target.closest('details')) return; const o = e.target.closest('#competences') && minaret.sous(e.clientX, e.clientY) >= 0 ? minaret.tourne : e.target.closest('#parcours') && dessin.sous(e.clientX, e.clientY) ? dessin.tourne : null; if (!o) return; q = { o, sens: o === minaret.tourne ? -1 : 1, x: e.clientX, y: e.clientY, id: e.pointerId, a: o.a, d: e.clientX, t: performance.now(), la: false }; });
    addEventListener('pointermove', e => {
      if (!q || e.pointerId !== q.id) return; const dx = e.clientX - q.x, dy = e.clientY - q.y, t = q.o;
      if (!q.la) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { q = null; return; } if (Math.abs(dx) < 7) return; q.la = t.tenu = true; root.classList.add('pierre-tenue'); }
      const n = performance.now(), k = 2.6 / Math.min(W, 620), h = Math.max(8, n - q.t); t.v = clamp(mix(t.v, q.sens * (e.clientX - q.d) * k / h * 1000, .5), -9, 9); t.a = q.a + q.sens * dx * k; q.d = e.clientX; q.t = n; vit();
    }, { passive: true });
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, fin_); addEventListener('blur', fin_);
  }
  /* toucher le sable : une onde part du doigt */
  const touche = (X, Y) => { if (calme() || !cam.VI) return; const f = z => { const a = [X / W * 2 - 1, 1 - Y / H * 2, z, 1], o = [0, 1, 2, 3].map(r => a.reduce((s, v, c) => s + cam.VI[c * 4 + r] * v, 0)); return o.slice(0, 3).map(v => v / o[3]); }, a = f(-1), b = f(1), d = b.map((v, i) => v - a[i]); if (d[1] >= 0) return; const t = (a[1] - 1) / -d[1]; onde = [a[0] + d[0] * t, a[2] + d[2] * t, T]; vit(); };
  addEventListener('click', e => { if (e.target.closest('a,button,input,textarea,select,label,dialog,[role=dialog],.vr,pre,summary')) return; if (trace) { trace = false; return; } if (performance.now() - lache < 400) return; const pq = sousMain(e.clientX, e.clientY); if (pq) { pq.go(); return; } touche(e.clientX, e.clientY); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; cv.classList.remove('la'); plat(); });
  new ResizeObserver(() => { aMesurer = true; va(); }).observe(document.body); if (document.fonts) document.fonts.ready.then(va);
  /* Faire tourner le Mac ou l'iPhone : souris dans tous les sens, doigt à l'horizontale seulement (le défilement vertical reste au navigateur). */
  {
    let q = null; const LIBRE = '.po-dock,.po-home,input,textarea,select,dialog,.po-x', prenable = e => { const t = e.target; if (!t.closest || t.closest(LIBRE) || !t.closest('.postes') && (!t.closest('[data-k=pile]') || t.closest('a,button'))) return null; return etages.sous(e.clientX, e.clientY); };
    addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; const n = prenable(e); q = n && { n, x: e.clientX, y: e.clientY, id: e.pointerId, la: false }; }, true);
    addEventListener('pointermove', e => {
      if (!q) { if (e.pointerType === 'mouse' && !e.buttons) { const n = etages.la() > .9 && prenable(e); root.classList.toggle('prenable', !!n); etages.survol = n === 'tel'; } return; } if (e.pointerId !== q.id) return; const dx = e.clientX - q.x, dy = e.clientY - q.y, doigt = e.pointerType !== 'mouse';
      if (!q.la) { if (Math.hypot(dx, dy) < 7 || doigt && Math.abs(dx) < Math.abs(dy) * 1.2) return; q.la = true; q.y0 = doigt; root.classList.add('tourne'); etages.prend(q.n, e.clientX, e.clientY); } etages.suit(e.clientX, q.y0 ? q.y : e.clientY);
    }, { passive: true });
    const avale = () => { const non = e => { e.stopPropagation(); e.preventDefault(); }; addEventListener('click', non, true); setTimeout(() => removeEventListener('click', non, true), 60); };
    const fin = e => { if (q && !q.la && e?.type === 'pointerup' && etages.remet(q.n)) avale(); if (q?.la) { etages.lache(); root.classList.remove('tourne'); avale(); } q = null; };
    addEventListener('pointerup', fin, true); addEventListener('pointercancel', fin, true); addEventListener('blur', fin);
    document.querySelector('.postes')?.addEventListener('dragstart', e => { if (!e.target.closest?.('.po-dock [data-p]')) e.preventDefault(); });
  }
  refaire = va; window.DESERT = { ville, minaret, dessin, eclaire: (x, z) => etages.vague(x, z), requete: (k, tel) => etages.requete(k, tel), clavier: (c, t) => etages.clavier(c, t), envole: o => etages.envole(o), get enfoncees() { return etages.enfoncees; }, get tour() { return etages.tour; }, get cadre() { return etages.cadre; }, get tenu() { return etages.tenu; }, get leve() { return etages.leve; }, get sable() { return etages.sable; }, get immobile() { return calme(); }, get pileVue() { return etages.la() > .5; }, get pileOuverte() { return etages.la() > .5 && etages.r > .97; }, apercu(i) { const v = i === null || calme() ? null : clamp(i, 0, etapes.length - 1); menu = true; vit(); if (v === apercu) return; apercu = v; voyage = performance.now(); }, voyage() { apercu = null; menu = false; voyage = performance.now(); vit(); }, vit, touche, get pos() { return pos; }, get echelle() { return dpr; }, get fixe() { return dur; }, get rythme() { return mAv; }, get etat() { return [couts.map(c => c.toFixed(1)).join(' '), reduit, bride ? 'bridé' : '', saut ? 'une sur deux' : ''].join(' | '); } };
  /* les modules communs parlent encore à la lumière de fond : ici, leur onde court dans le sable */
  window.FOND = window.FOND || { onde: (x, y) => touche(x, y), vers() {}, aube() {}, sur() {}, regler() {}, reveil() {}, plein() {} };
  ville.ecrit(A.motVille ? A.motVille() : A.t('cx.t')); mesure(); va();
})();
