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
  const go = $('#dzGo'), etat = $('#dzS'), NOMS = ['Gateway', 'Eureka', 'Config', 'Orders', 'Customers', 'Products'], RANG = [0, 1, 3, 4, 5, 3, 0]; let blocs = [], enCours = 0;
  const allume = (i, v) => { if (blocs[i]) blocs[i].on = v; };
  if (go) go.addEventListener('click', async () => {
    const moi = ++enCours, pause = ms => new Promise(f => setTimeout(f, calme() ? ms * .5 : ms)); blocs.forEach((b, i) => allume(i, .16));
    for (const i of RANG) { if (moi !== enCours) return; allume(i, 1); etat.textContent = A.t('dz.sv', { s: NOMS[i] }); if (window.DESERT) DESERT.vit(); await pause(720); if (moi !== enCours) return; allume(i, .30); }
    blocs.forEach((b, i) => allume(i, .75)); etat.textContent = A.t('dz.sok'); await pause(2600); if (moi === enCours) blocs.forEach((b, i) => allume(i, 0));
  });
  A.onLang && A.onLang(() => { enCours++; blocs.forEach((b, i) => allume(i, 0)); if (etat) etat.textContent = ''; });
  const champ = $('#cMsg'); if (champ) champ.addEventListener('input', () => { if (window.DESERT) DESERT.graver(champ.value); });
  const gl = window.VOL && VOL.ok && cv.getContext('webgl', { alpha: false, antialias: true, depth: true, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('OES_element_index_uint')) return plat();

  /* ---------- le relief : la même fonction ici (caméra, objets) et dans les nuanceurs (image) ---------- */
  const fr = x => x - Math.floor(x), S = Math.sin, ss = (a, b, x) => lisse(clamp((x - a) / (b - a)));
  const chemin = z => 7 * S(z * .019) + 3 * S(z * .043 + 1), cote = z => -62 + 13 * S(z * .012 + .6) + 5 * S(z * .033);
  const dn = (u, r) => { const t = fr(u); return t < r ? Math.pow(t / r, 1.7) : Math.pow((1 - t) / (1 - r), 1.5); };
  const sol = (x, z) => {
    const u = (x * .8 + z * .42) / 52 + S(z * .021 + 1.3) * .3 + S(z * .053 + x * .017) * .12, a = .55 + .45 * S(Math.floor(u) * 2.7 + z * .017 + .5), v = (x * .35 - z * .94) / 21 + .35 * S(x * .06 + 1) + .2 * S(z * .08);
    const c = x - cote(z); let h = 7.5 * a * dn(u, .72) + 1.5 * (.5 + .5 * S(Math.floor(v) * 1.9 + x * .05)) * dn(v, .68); h *= mix(.2, 1, ss(3, 28, Math.abs(x - chemin(z)))); return h * ss(4, 44, c) + clamp(c * .06, -2, 1.6);
  };
  const REL = `
  float chemin(float z){return 7.*sin(z*.019)+3.*sin(z*.043+1.);}
  float cote(float z){return -62.+13.*sin(z*.012+.6)+5.*sin(z*.033);}
  float dn(float u,float r){float t=fract(u);return t<r?pow(max(t/r,1e-4),1.7):pow(max((1.-t)/(1.-r),1e-4),1.5);}
  float sol(vec2 p){float x=p.x,z=p.y,u=(x*.8+z*.42)/52.+sin(z*.021+1.3)*.3+sin(z*.053+x*.017)*.12,a=.55+.45*sin(floor(u)*2.7+z*.017+.5),v=(x*.35-z*.94)/21.+.35*sin(x*.06+1.)+.2*sin(z*.08),c=x-cote(z);
    float h=7.5*a*dn(u,.72)+1.5*(.5+.5*sin(floor(v)*1.9+x*.05))*dn(v,.68);h*=mix(.2,1.,smoothstep(3.,28.,abs(x-chemin(z))));return h*smoothstep(4.,44.,c)+clamp(c*.06,-2.,1.6);}`;
  const LUM = [-.60, .27, -.75], NO = 8;   /* la lune : basse, devant, du côté de l'océan */
  const COM = `precision highp float;uniform float T,J;uniform vec3 C;
  const vec3 L=vec3(${LUM.map(v => (v / Math.hypot(...LUM)).toFixed(4)).join()});
  float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
  vec3 ciel(vec3 d){float y=max(d.y,0.),m=max(dot(normalize(vec3(d.x,d.y*1.6,d.z)),L),0.);
    vec3 n=mix(vec3(.030,.066,.175),vec3(.003,.005,.013),pow(y,.42))+vec3(.10,.19,.46)*pow(m,5.)*.55+vec3(.62,.76,1.)*pow(m,60.)*.34+vec3(.9,.95,1.)*pow(m,420.)*.45;
    vec3 j=mix(vec3(.93,.955,1.),vec3(.66,.78,.98),pow(y,.6))+vec3(.10)*pow(m,10.);return mix(n,j,J);}`;

  /* ---------- nuanceurs ---------- */
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; };
  const SV = `${COM}${REL}attribute vec2 g;uniform mat4 VP;uniform float Y;varying vec3 w;varying float om0;void main(){vec2 p=C.xz+vec2(sin(Y+g.x),-cos(Y+g.x))*g.y;float h=sol(p);w=vec3(p.x,max(h,0.),p.y);float o=1.,t=.9;for(int i=0;i<9;i++){vec3 q=vec3(p.x,h+.25,p.y)+L*t;o=min(o,1.+(q.y-sol(q.xz))*3.2/t);t*=1.55;}om0=smoothstep(.0,1.,o);gl_Position=VP*vec4(w,1.);}`;
  const SF = `${COM}${REL}varying vec3 w;varying float om0;uniform sampler2D tx;uniform vec4 N;uniform float NK,F,P;uniform vec3 O;uniform vec4 ob[${NO}],oc[${NO}],lu[4];
  float txt(vec2 p){vec2 q0=(p-N.xy)/N.zw+.5,q=clamp(q0,0.,1.);vec2 bd=step(abs(q0-.5),vec2(.495));float k=ha(floor(p*9.))*.35+.65*fract(sin(q.x*3.1+q.y*1.7)*.5+.5);return texture2D(tx,q).r*bd.x*bd.y*smoothstep(0.,.22,NK*1.22-k);}
  float pas(vec2 p){float d=p.x-chemin(p.y)-2.4;if(abs(d)>1.3)return 0.;float i=floor(p.y/1.35),s=mod(i,2.)*2.-1.;vec2 q=vec2(d-s*.34,fract(p.y/1.35)*1.35-.67);q.x*=2.5+.6*step(0.,q.y);float e=length(q*vec2(1.,1.5));return 1.-smoothstep(.34,.52,e);}
  float haut(vec2 p,float n){float h=sol(p);h-=.42*txt(p)*n;h-=.13*pas(p)*n*P;float r=length(p-O.xy),q=r-(T-O.z)*17.;h+=.55*exp(-q*q*.12)*exp(-(T-O.z)*1.1)*step(O.z,T)*n;return h;}
  void main(){vec2 p=w.xz;vec3 E=C-w;float d=length(E);E/=d;float hc=sol(p);vec3 c,S=ciel(vec3(-E.x,max(-E.y,0.)*.0,-E.z));
    if(hc<.02){ /* l'océan */
      float n1=sin(p.x*.9+T*.9+sin(p.y*.35)*2.)*.5+sin(p.y*1.3-T*1.2+p.x*.4)*.5,n2=sin(p.x*3.1-T*1.7+p.y*1.9)*.5+sin(p.y*4.3+T*2.1)*.5,f=1./(1.+d*.012);
      vec3 N3=normalize(vec3(n1*.09+n2*.07*f,1.,n1*.06-n2*.06*f)),R=reflect(-E,N3);float sp=pow(max(dot(R,L),0.),90.),fr=.04+.96*pow(1.-max(dot(E,N3),0.),5.);
      c=mix(mix(vec3(.004,.010,.030),vec3(.10,.30,.78),J),ciel(R),fr*.85)+mix(vec3(.75,.86,1.),vec3(1.),J)*(sp*1.7+pow(max(dot(R,L),0.),14.)*smoothstep(.45,1.,sin(p.x*3.7+sin(p.y*2.3+T)*2.)*sin(p.y*4.9-T*1.3+sin(p.x*1.7)*2.))*.55*f);
      float e=smoothstep(-.50,.02,hc),m=sin(hc*22.+T*1.1+sin(p.y*.22)*1.6);c+=mix(vec3(.42,.52,.72),vec3(.55),J)*e*smoothstep(.35,1.,m)*(.7+.3*n2);
    }else{
      float e=mix(.035,.6,clamp(d/160.,0.,1.)),near=1.-smoothstep(8.,46.,d),nn=1.-smoothstep(60.,130.,d);
      float a=haut(p-vec2(e,0.),nn),b=haut(p+vec2(e,0.),nn),q=haut(p-vec2(0.,e),nn),r=haut(p+vec2(0.,e),nn);vec3 n=vec3(a-b,2.*e,q-r);
      float rp=sin((p.x*.93+p.y*.37+.5*sin(p.y*.55)+.3*sin(p.x*.8+p.y*.3))*8.);n.xz+=vec2(.93,.37)*rp*e*.20*near;
      vec2 c1=floor(mod(p,64.)*150.),c2=floor(mod(p,64.)*46.);float gp=smoothstep(5.,13.,d),g=mix(ha(c1),ha(c2),gp),g2=mix(ha(c1+7.),ha(c2+7.),gp);n.xz+=(vec2(g,g2)-.5)*e*mix(.42,.55,gp)*(1.-smoothstep(3.,26.,d));n=normalize(n);
      float df=max(dot(n,L),0.),om=om0;
      for(int i=0;i<${NO};i++){vec4 o=ob[i],k=oc[i];if(o.w<=0.)continue;vec2 v=o.xy-p,m=vec2(-k.y,k.x);float D=dot(L.xz,m),t=dot(v,m)/D;if(t<=0.)continue;vec2 h=p+L.xz*t;float x=abs(dot(h-o.xy,k.xy)),y=w.y+L.y*t-k.z,s=.05+t*.035;om*=1.-(1.-smoothstep(o.z-s,o.z+s,x))*(1.-smoothstep(o.w-s,o.w+s,y))*.93;}
      float rim=pow(1.-max(dot(n,E),0.),3.);
      float lu2=pow(df,1.12)*om;vec3 nuit=vec3(.0075,.0125,.031)*(.55+1.1*n.y)+mix(vec3(.74,.90,1.35),vec3(1.30,1.36,1.46),lu2)*lu2*1.02+vec3(.05,.10,.26)*rim*.6;nuit=nuit/(1.+nuit*.32);
      vec3 clair=mix(vec3(.60,.665,.80),vec3(.985,.988,1.),clamp(pow(df,.62)*1.25,0.,1.)*mix(.35,1.,om));c=mix(nuit,clair,J);
      c*=.93+.14*g*(1.-smoothstep(6.,40.,d));float et=step(.9972,ha(floor(p*34.)))*(1.-smoothstep(4.,30.,d));c+=et*df*om*mix(vec3(.8,.9,1.2),vec3(.2),J)*(.5+.5*sin(T*2.+g*40.));
      for(int i=0;i<4;i++){vec4 l=lu[i];if(l.w<=0.)continue;vec2 v=l.xy-p;float r2=dot(v,v);c+=vec3(.42,.55,1.)*l.w*(.55+.45*g2)/(1.+r2/(l.z*l.z)*3.2)*max(n.y,0.)*mix(1.,.10,J);}
      /* le fil bleu : il s'écrit devant le visiteur */
      float x=abs(p.x-chemin(p.y)),wd=.045+d*.0016,on=smoothstep(F-1.,F+1.5,p.y)*smoothstep(26.,8.,p.y),im=exp(-pow(fract((p.y+T*13.)/46.)*46.-23.,2.)*.05);
      c+=on*(vec3(.10,.30,.95)*(exp(-x*x/(wd*wd))*(1.2+2.2*im)+.10*exp(-x*.8)*(.5+2.*im)))*mix(1.,.55,J);if(J>.5)c=mix(c,vec3(.12,.36,.93),on*exp(-x*x/(wd*wd*1.6)));
    }
    float fg=1.-exp(-pow(d*.0062,1.35));c=mix(c,S,fg);c+=(ha(gl_FragCoord.xy+fract(T))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
  const CV = `attribute vec2 g;varying vec2 u;void main(){u=g;gl_Position=vec4(g,.9999,1.);}`;
  const CF = `${COM}varying vec2 u;uniform mat4 VI;uniform sampler2D vi;uniform vec4 V;void main(){vec4 a=VI*vec4(u,1.,1.);vec3 d=normalize(a.xyz/a.w-C);vec3 c=ciel(d);
    /* Rabat, au bout : une ligne de lumières sur l'horizon */
    if(V.w>0.&&d.z<0.){vec2 q=vec2((d.x/-d.z-V.x)/V.y+.5,1.-(d.y/length(d.xz)+.004)/V.z);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(vi,q);c=mix(c,mix(vec3(.004,.008,.02),vec3(.52,.62,.80),J),t.b*V.w);c+=mix(vec3(1.25,1.30,1.40),vec3(-.25,-.2,.0),J)*t.r*V.w*(.75+.25*sin(T*1.7+q.x*300.));}}
    c+=(ha(gl_FragCoord.xy+fract(T))-.5)*.014;gl_FragColor=vec4(c,1.);}`;
  const GV = `${COM}${REL}attribute vec4 g;uniform mat4 VP;uniform float X,B;uniform vec4 Q,Z;varying float al;void main(){vec3 w;
    if(B<.5){vec2 b=vec2(74.,74.),s=g.xy*b+vec2(-6.2,3.1)*(T*(.55+g.z*.8)+X);vec2 p=C.xz+mod(s-C.xz,b)-b*.5;p.y-=26.;float h=sol(p);float k=fract(g.w+T*.12);w=vec3(p.x,max(h,0.)+.05+g.z*g.z*2.6*sin(k*3.14159),p.y);al=step(.03,h)*sin(k*3.14159)*(.16+.5*g.z*g.z);}
    else{float k=fract(g.w+T*(.25+.3*g.x)),a=g.y*6.2832;vec2 o=vec2(cos(a),sin(a))*Q.z*(.25+.95*g.x);w=vec3(Q.x+o.x,0.,Q.y+o.y);w.y=sol(w.xz)+Q.w*(1.-k*k)*g.z;w.xz+=vec2(-1.6,.8)*k*g.x;al=Z.x*(1.-k)*.9;}
    gl_Position=VP*vec4(w,1.);gl_PointSize=min(Z.y*(1.+g.z)*26./gl_Position.w,Z.y*4.);}`;
  const GF = `precision highp float;uniform float J;varying float al;void main(){vec2 q=gl_PointCoord-.5;float a=al*smoothstep(.5,.1,length(q));gl_FragColor=vec4(mix(vec3(.72,.82,1.),vec3(.42,.50,.66),J)*a,a*J);}`;
  /* appareils et blocs : même maillage et même lumière que js/volume.js */
  const OV = `attribute vec3 p,q;attribute vec2 a;attribute float b;varying vec3 n,e;varying vec2 u;varying float m;varying float hy;uniform mat4 VP;uniform mat3 R,W;uniform vec3 T,C;uniform float S;void main(){vec3 w=R*(p*S)+T;n=W*(R*q);e=W*(C-w);u=a;m=b;hy=w.y;gl_Position=VP*vec4(w,1.);}`;
  const OF = VOL.FS.replace('varying float m;', 'varying float m;varying float hy;uniform float G,Hs,Jr;').replace('gl_FragColor=vec4(c*K,K);', 'if(m>1.5&&m<2.5)c=texture2D(t,u).rgb*mix(.90,1.,Jr)*Hs+c*.10;c+=vec3(.12,.34,1.)*G*(m<.5?.95:m>2.5?.22:.10);gl_FragColor=vec4(c,1.);');
  const PV = `${COM}attribute vec3 p,n,b;attribute vec3 k;uniform mat4 VP;uniform vec3 D;uniform float G,SC;varying vec3 nn,ww;varying vec3 kk;void main(){float s=smoothstep(k.x,k.x+.24,G);vec3 q=b+(p-b)*s;float y=q.y;q.x+=sin(T*.9+y*.6)*.035*y*y*.12;q.z+=sin(T*.7+y*.5+1.)*.02*y;ww=D+q*SC;nn=n;kk=k;gl_Position=VP*vec4(ww,1.);}`;
  const PF = `${COM}varying vec3 nn,ww;varying vec3 kk;uniform float G;void main(){vec3 E=normalize(C-ww),N=normalize(nn);if(dot(N,E)<0.)N=-N;float l=max(dot(N,L),0.),tr=max(dot(-N,L),0.),r=pow(1.-max(dot(N,E),0.),3.);
    float ne=kk.z>.5?1.-smoothstep(.0,.055,abs(kk.y)):0.;vec3 c=mix(vec3(.05,.07,.12)+vec3(.60,.70,.92)*(l*.8+tr*.75)+vec3(.25,.36,.75)*r*.6,vec3(.30,.36,.46)+vec3(.55,.58,.62)*(l*.8+tr*.6),J);
    float pu=kk.z>.5?ne*.5:1.;c+=vec3(.12,.36,1.)*pu*exp(-pow(fract(kk.x*1.1-T*.32)*3.-1.5,2.)*5.)*1.5*step(.02,G);gl_FragColor=vec4(c,1.);}`;

  let Sb, Ci, Gr, Ob, Pl;
  try { Sb = prog(SV, SF); Ci = prog(CV, CF); Gr = prog(GV, GF); Ob = prog(OV, OF); Pl = prog(PV, PF); } catch (e) { console.warn('desert', e.message); return plat(); }
  const vbo = (d, k = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, d, gl.STATIC_DRAW); return b; };

  /* ---------- maillages ---------- */
  const nA = coarse ? 170 : 300, nR = coarse ? 230 : 380, gr = new Float32Array((nA + 1) * (nR + 1) * 2), ix = new Uint32Array(nA * nR * 6);
  { let o = 0, q = 0; for (let j = 0; j <= nR; j++) { const r = .3 * Math.pow(1500, j / nR); for (let i = 0; i <= nA; i++) { gr[o++] = (i / nA * 2 - 1) * 1.18; gr[o++] = r; } } for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) { const a = j * (nA + 1) + i, b = a + nA + 1; ix.set([a, a + 1, b, b, a + 1, b + 1], q); q += 6; } }
  const bSol = vbo(gr), bIx = vbo(ix, gl.ELEMENT_ARRAY_BUFFER), bQ = vbo(new Float32Array([-1, -1, 3, -1, -1, 3])), nG = coarse ? 2200 : 6500, nD = coarse ? 420 : 900;
  let gs = 11; const al = () => { gs = gs * 16807 % 2147483647; return gs / 2147483647; }; const bG = vbo(new Float32Array(Array.from({ length: nG * 4 }, al)));
  const M = VOL.mesh(), { maker, rr, bevel } = VOL.geo;
  const bloc = (() => { const g = maker(), o = rr(1, 1.5, .10), e = .02, t = .34; g.wall(o, bevel(t, e), 3); g.face(o, e, t / 2, 1, 2, (x, y) => [x + .5, .5 - y / 1.5]); g.face(o, e, -t / 2, -1, 3); return new Float32Array(g.V); })();
  const mail = { phone: { b: vbo(M.phone), n: M.phone.length / 9, nu: M.phone.nu }, watch: { b: vbo(M.watch), n: M.watch.length / 9 }, bloc: { b: vbo(bloc), n: bloc.length / 9 } };
  /* la plante : une tige et douze feuilles, avec pour chaque point le moment où il pousse */
  const plante = (() => {
    const V = [], tige = u => [.35 * S(u * 2.6), u * 5.4, .22 * S(u * 3.3 + .6)], tri = (a, b, c) => { [a, b, c].forEach(v => V.push(...v)); };
    const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
    const nU = 40, nV = 8; for (let i = 0; i < nU; i++) for (let j = 0; j < nV; j++) { const P = (u, v) => { const c = tige(u), a = v / nV * TAU, r = .085 * (1 - u * .72), n = [Math.cos(a), 0, S(a)]; return [c[0] + n[0] * r, c[1], c[2] + n[2] * r, ...n, ...c, u * .62, 0, 0]; }; const a = P(i / nU, j), b = P((i + 1) / nU, j), c = P((i + 1) / nU, j + 1), d = P(i / nU, j + 1); tri(a, b, c); tri(a, c, d); }
    const nF = 17; for (let f = 0; f < nF; f++) {
      const u0 = .2 + .8 * f / (nF - 1), o = tige(u0), an = f * 2.4 + .5, haut = f === nF - 1, len = haut ? 1.3 : 2.75 * (1 - .52 * u0) * (f ? 1 : .8), la = len * .40, mo = haut ? 1.3 : .75 - u0 * .1, di = [Math.cos(an), 0, S(an)], la3 = [-di[2], 0, di[0]];
      const P = (s, t) => { const w = la * Math.pow(S(Math.PI * Math.pow(s, .78)), .9) * t, x = s * len, y = x * mo - s * s * len * (haut ? .1 : .66), cr2 = Math.abs(t) * .20 * la; return [0, 1, 2].map(k => o[k] + di[k] * x + la3[k] * w + (k === 1 ? y + cr2 : 0)); }, a = 9, b = 4;
      const N = (s, t) => { const e = .01, p = P(s, t), q = P(Math.min(1, s + e), t), r = P(s, t + e); return un(cr(q.map((v, k) => v - p[k]), r.map((v, k) => v - p[k]))); };
      for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const Q = (s, t) => [...P(s, t), ...N(clamp(s, .02, .98), t), ...o, u0 * .62 + .05, t, 1], s0 = i / a, s1 = (i + 1) / a, t0 = j / b * 2 - 1, t1 = (j + 1) / b * 2 - 1, A1 = Q(s0, t0), B1 = Q(s1, t0), C1 = Q(s1, t1), D1 = Q(s0, t1); tri(A1, B1, C1); tri(A1, C1, D1); }
    }
    const f = new Float32Array(V); return { b: vbo(f), n: f.length / 12 };
  })();

  /* ---------- textures : captures réelles, noms des services, texte gravé, lumières de la ville ---------- */
  let refaire = () => {};   /* une capture arrive : l'image fixe (animations réduites) doit être redessinée */
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([6, 7, 10])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
  const pose = (t, c) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
  const photo = (src, coupe) => { const t = tex(), i = new Image(); i.decoding = 'async'; i.onload = () => { const [c, x] = toile(coupe ? 512 : coarse ? 512 : 1024, coupe ? 512 : coarse ? 1024 : 2048); coupe ? x.drawImage(i, 0, 0, i.naturalHeight * coupe, i.naturalHeight, 0, 0, c.width, c.height) : x.drawImage(i, 0, 0, c.width, c.height); pose(t, c); refaire(); }; t.va = () => { if (!i.src) i.src = src; }; return t; };
  const nomme = (n, i) => { const t = tex(), [c, x] = toile(256, 512); const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#15181f'); g.addColorStop(1, '#07080b'); x.fillStyle = g; x.fillRect(0, 0, 256, 512); x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '600 34px Geist,Inter,sans-serif'; x.fillText(n, 24, 62); x.fillStyle = '#60A5FA'; x.fillRect(24, 88, 26, 4); pose(t, c); return t; };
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
  E.services = nomsS.map((n, i) => { const r = i / 5, a = -1.05 + r * 2.1; return obj('bloc', nomme(n), chemin(Z1) + S(a) * 10.6, Z1 - Math.cos(a) * 9 + 6, 3.3 + (i % 2) * .7, { ry: -a * .62, rz: (i % 2 ? 1 : -1) * .035, rx: -.04, bas: .16, et: 'services', d: i * .07 }); });
  blocs = E.services;
  E.exam = [['cours', 0, 0, 5.3, 0], ['qcm', -7.4, -5, 4.1, .34], ['cartes', 7.4, -6, 4.1, -.34]].map(([n, dx, dz, s, ry], i) => obj('phone', photo(PX + 'exam-ai/' + n + '.webp'), chemin(Z2) + dx, Z2 + dz, s, { ry, rz: [.03, -.05, .06][i], rx: -.05, et: 'exam', d: i * .12 }));
  E.odeurs = [obj('phone', photo(PX + 'bibliotheque-odeurs/ios-accueil.webp'), chemin(Z3) + 2.2, Z3 - 2, 5, { ry: -.2, rz: -.05, rx: -.05, et: 'odeurs', ile: true }), obj('watch', photo(PX + 'bibliotheque-odeurs/watch.webp', .83), chemin(Z3) - 4.4, Z3 + 4, 4.1, { ry: .34, rx: -.32, rz: .16, bas: .02, et: 'odeurs', d: .14, h: 1.3 })];
  E.plante = { x: chemin(Z4), z: Z4, G: 0, et: 'plante' };
  /* caméra : [x, y, z] et cible [x, y, z] ; s : place de l'objet à l'écran, à droite (+) ou à gauche (−) */
  const K = {
    nom: { p: [2, 16.5, 25], c: [0, .2, 1.2], s: 0, g: 1 }, cote: { p: [-30, 15, -50], c: [-78, -4, -112], s: 0 },
    services: { p: [chemin(Z1) + 1, 5.6, Z1 + 32], c: [chemin(Z1), 3.8, Z1], s: .37 }, exam: { p: [chemin(Z2) - 2, 4.2, Z2 + 26], c: [chemin(Z2), 4.6, Z2], s: .36 },
    odeurs: { p: [chemin(Z3) + 3, 4, Z3 + 24], c: [chemin(Z3) - .6, 4.6, Z3], s: -.36 }, plante: { p: [chemin(Z4) - 1.5, 2.9, Z4 + 17.5], c: [chemin(Z4), 4, Z4], s: .32 },
    large: { p: [22, 30, -452], c: [-30, 2, -560], s: 0 }, savoir: { p: [chemin(-520) + 5, 6.2, -520], c: [chemin(-566), 2.5, -572], s: 0 }, route: { p: [chemin(-590) + 7, 8.5, -590], c: [chemin(-640), 0, -640], s: .2 },
    term: { p: [chemin(-660) + 3, 5, -660], c: [chemin(-720) - 6, 5, -730], s: 0 }, trace: { p: [chemin(-742) + .5, 14.5, -722], c: [chemin(-742), 0, -741.5], s: 0, g: 1 }, rabat: { p: [-22, 10, -800], c: [-52, 5.5, -930], s: 0, v: 1 }
  };
  const etapes = secs.map(e => ({ e, k: e.dataset.k, ...K[e.dataset.k] })).filter(e => e.p); if (!etapes.length) return plat();

  /* ---------- mesure et caméra ---------- */
  let W = 0, H = 0, dpr = 1, ech = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.5), haut = false, mx = 0, my = 0, ax = 0, ay = 0, souffle = 0, onde = [0, 0, -99], pos = -1, J = jour() ? 1 : 0, nk = 0, fil = 20, t0 = performance.now(), T = 0;
  const mesure = () => { W = innerWidth; H = cv.clientHeight || innerHeight; haut = W / H < .82; dpr = ech; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); etapes.forEach(e => { const r = e.e.getBoundingClientRect(); e.y0 = r.top + scrollY; e.h = r.height; e.y = e.y0 + (r.height - H) / 2; }); O.forEach((o, i) => { const c = chemin(o.z0), sv = o.et === 'services'; o.x = haut ? c + (o.x0 - c) * (sv ? .50 : .56) : o.x0; o.z = haut ? o.z0 + (sv ? (i % 2 ? -4.5 : 3) : o.k === 'watch' ? 1.5 : 0) : o.z0; o.s = o.s0 * (haut && sv ? .84 : haut && o.k === 'watch' ? .8 : 1); }); etapes[0].y = 0; const fin = root.scrollHeight - H; etapes.forEach(e => { e.y = Math.min(e.y, fin); }); };
  const cible = () => { const y = scrollY; let i = 0; while (i < etapes.length - 1 && etapes[i + 1].y <= y) i++; if (i >= etapes.length - 1) return etapes.length - 1; const a = etapes[i], b = etapes[i + 1], t = clamp((y - a.y) / Math.max(1, b.y - a.y)); return i + (calme() ? Math.round(t) : lisse(clamp((t - .10) / .80))); };
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const inv = m => { const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m, b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32, d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    return new Float32Array([(a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d, (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d, (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d, (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d]); };
  const R3 = (x, y, z) => { const cy = Math.cos(y), sy = S(y), cx = Math.cos(x), sx = S(x), cz = Math.cos(z), sz = S(z), a = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]], r = [a[0].map((v, i) => cz * v - sz * a[1][i]), a[0].map((v, i) => sz * v + cz * a[1][i]), a[2]]; return new Float32Array([r[0][0], r[1][0], r[2][0], r[0][1], r[1][1], r[2][1], r[0][2], r[1][2], r[2][2]]); };
  const cam = {};
  const vise = () => {
    const i = Math.min(Math.floor(pos), etapes.length - 1), a = etapes[i], b = etapes[Math.min(i + 1, etapes.length - 1)], k = pos - i, rec = haut ? 1.34 : W / H < 1.25 ? 1.14 : 1, q = e => { const p = e.p, c = e.c; return p.map((v, n) => c[n] + (v - c[n]) * (e.g || e.v || e.k === 'cote' || e.k === 'large' ? (haut && e.g ? 1.55 : 1) : rec)); };
    const pa = q(a), pb = q(b), P = pa.map((v, n) => mix(v, pb[n], k)), c = a.c.map((v, n) => mix(v, b.c[n], k)), st = calme() ? 0 : 1; P[0] += ax * .9 * st; P[1] += -ay * .55 * st + S(T * .35) * .10 * st; P[1] = Math.max(P[1], sol(P[0], P[2]) + 1.7, 1.5);
    const f = [c[0] - P[0], c[1] - P[1], c[2] - P[2]], l = Math.hypot(...f), F = f.map(v => v / l), r = [-F[2], 0, F[0]], rl = Math.hypot(...r), Rr = r.map(v => v / rl), U = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
    const V = new Float32Array([Rr[0], U[0], -F[0], 0, Rr[1], U[1], -F[1], 0, Rr[2], U[2], -F[2], 0, -(Rr[0] * P[0] + Rr[1] * P[1] + Rr[2] * P[2]), -(U[0] * P[0] + U[1] * P[1] + U[2] * P[2]), F[0] * P[0] + F[1] * P[1] + F[2] * P[2], 1]);
    const fov = (haut ? 54 : 42) * Math.PI / 180, fo = 1 / Math.tan(fov / 2), n = .25, z = 900, rt = root.dir === 'rtl' ? -1 : 1, sx = haut ? 0 : mix(a.s || 0, b.s || 0, k) * rt, h = e => haut ? (e.g ? .22 : e.s ? .30 : 0) : 0, sy = mix(h(a), h(b), k);
    const PR = new Float32Array([fo * H / W, 0, 0, 0, 0, fo, 0, 0, -sx, -sy, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
    cam.P = P; cam.VP = mul(PR, V); cam.VI = inv(cam.VP); cam.W = new Float32Array([V[0], V[1], V[2], V[4], V[5], V[6], V[8], V[9], V[10]]); cam.Y = Math.atan2(F[0], -F[2]); cam.bas = F[1];
  };
  const leve = (et, d = 0) => { const i = etapes.findIndex(e => e.k === et); return i < 0 ? 0 : calme() ? (pos > i - .6 ? 1 : 0) : lisse(clamp((pos - (i - .72) - d) / .5)); };

  /* ---------- image ---------- */
  const com = p => { gl.useProgram(p.p); if (p.u.T && p !== Ob) gl.uniform1f(p.u.T, T); if (p.u.J) gl.uniform1f(p.u.J, J); if (p.u.C) gl.uniform3fv(p.u.C, cam.P); if (p.u.VP) gl.uniformMatrix4fv(p.u.VP, false, cam.VP); };
  const attr = (p, b, L, st) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); L.forEach(([k, n, o]) => { if (p.a[k] === undefined) return; gl.enableVertexAttribArray(p.a[k]); gl.vertexAttribPointer(p.a[k], n, gl.FLOAT, false, st * 4, o * 4); }); }, fin = p => Object.values(p.a).forEach(i => gl.disableVertexAttribArray(i));
  const unite = (n, t, u) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
  const HT = { phone: VOL.H + .07, watch: 1.5, bloc: 1.5 };
  const dessine = () => {
    vise(); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    const vu = O.map(o => { const k = leve(o.et, o.d || 0), y = sol(o.x, o.z), ht = HT[o.k] * o.s; o.m = k; return { o, k, y: y + ht * (.5 - o.bas) - (1 - k) * ht * 1.02, ht, d: o.z - cam.P[2] }; }).filter(v => v.k > .002 && v.d < 14 && v.d > -190);
    /* sol */
    com(Sb); gl.uniform1f(Sb.u.Y, cam.Y); gl.uniform4fv(Sb.u.N, grave.N); gl.uniform1f(Sb.u.NK, nk); gl.uniform1f(Sb.u.F, fil); gl.uniform1f(Sb.u.P, 1); gl.uniform3fv(Sb.u.O, onde);
    const a = new Float32Array(NO * 4), b = new Float32Array(NO * 4), l = new Float32Array(16); let nl = 0; vu.slice(0, NO).forEach((v, i) => { const o = v.o, ha = v.ht * (1 - o.bas) * v.k; a.set([o.x, o.z, (o.k === 'phone' ? .53 : o.k === 'watch' ? .42 : .5) * o.s, ha], i * 4); b.set([Math.cos(o.ry), -S(o.ry), sol(o.x, o.z), 0], i * 4); if (o.k !== 'bloc' && nl < 4) l.set([o.x + S(o.ry) * o.s * .75, o.z + Math.cos(o.ry) * o.s * .75, o.s * 1.25, v.k * (o.k === 'phone' ? .62 : .10)], nl++ * 4); else if (o.G > .02 && nl < 4) l.set([o.x + S(o.ry) * 2, o.z + 2, 4, o.G * .9], nl++ * 4); });
    gl.uniform4fv(Sb.u.ob, a); gl.uniform4fv(Sb.u.oc, b); gl.uniform4fv(Sb.u.lu, l); unite(0, tT, Sb.u.tx); attr(Sb, bSol, [['g', 2, 0]], 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIx); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0); fin(Sb);
    /* appareils et blocs */
    if (vu.length) { gl.useProgram(Ob.p); gl.uniformMatrix4fv(Ob.u.VP, false, cam.VP); gl.uniformMatrix3fv(Ob.u.W, false, cam.W); gl.uniform3fv(Ob.u.C, cam.P); gl.uniform2f(Ob.u.l, ax * .6, ay * .6); if (Ob.u.K) gl.uniform1f(Ob.u.K, 1); gl.uniform1f(Ob.u.Jr, J);
      vu.forEach(v => { const o = v.o, me = mail[o.k]; o.t.va && o.t.va(); gl.uniformMatrix3fv(Ob.u.R, false, R3(o.rx, o.ry + (calme() ? 0 : ax * .05), o.rz)); gl.uniform3f(Ob.u.T, o.x, v.y, o.z); gl.uniform1f(Ob.u.S, o.s); gl.uniform1f(Ob.u.G, o.G); gl.uniform1f(Ob.u.Hs, o.k === 'bloc' ? 1 + o.G * 1.4 : 1); unite(0, o.t, Ob.u.t); attr(Ob, me.b, [['p', 3, 0], ['q', 3, 3], ['a', 2, 6], ['b', 1, 8]], 9); gl.drawArrays(gl.TRIANGLES, 0, o.ile ? me.nu : me.n); }); fin(Ob); }
    /* plante */
    const pl = E.plante, dp = pl.z - cam.P[2]; pl.G = leve('plante', .05); if (pl.G > .003 && dp < 12 && dp > -170) { com(Pl); gl.uniform1f(Pl.u.G, pl.G * 1.26); gl.uniform1f(Pl.u.SC, 1.08); gl.uniform3f(Pl.u.D, pl.x, sol(pl.x, pl.z) - .06, pl.z); attr(Pl, plante.b, [['p', 3, 0], ['n', 3, 3], ['b', 3, 6], ['k', 3, 9]], 12); gl.drawArrays(gl.TRIANGLES, 0, plante.n); fin(Pl); }
    /* ciel, au fond */
    com(Ci); gl.depthFunc(gl.LEQUAL); gl.uniformMatrix4fv(Ci.u.VI, false, cam.VI); const ir = etapes.findIndex(e => e.v), kv = ir < 0 ? 0 : clamp((pos - ir + 1.9) / 1.4); gl.uniform4f(Ci.u.V, haut ? -.20 : .02, haut ? .80 : 1.15, haut ? .085 : .125, kv); unite(1, tV, Ci.u.vi); attr(Ci, bQ, [['g', 2, 0]], 2); gl.drawArrays(gl.TRIANGLES, 0, 3); fin(Ci); gl.depthFunc(gl.LESS);
    /* vent, et sable qui coule des objets qui se lèvent */
    if (!calme()) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); com(Gr); gl.uniform1f(Gr.u.X, souffle); gl.uniform4f(Gr.u.Z, 1, dpr, 0, 0); gl.uniform1f(Gr.u.B, 0); attr(Gr, bG, [['g', 4, 0]], 4); gl.drawArrays(gl.POINTS, 0, nG);
      gl.uniform1f(Gr.u.B, 1); vu.forEach(v => { const q = v.k * (1 - v.k) * 4; if (q < .02) return; gl.uniform4f(Gr.u.Q, v.o.x, v.o.z, v.o.s * .6, v.ht * v.k * .9); gl.uniform4f(Gr.u.Z, q, dpr * 1.3, 0, 0); gl.drawArrays(gl.POINTS, 0, nD); }); fin(Gr); gl.depthMask(true); }
  };

  /* ---------- texte gravé : le nom à l'arrivée, le message du visiteur plus loin ---------- */
  const grave = { N: [0, 0, 1, 1], ou: '' }; let mot = '';
  const texte = () => { const i = Math.round(pos), e = etapes[clamp(i, 0, etapes.length - 1)], ou = e.k === 'trace' ? 'trace' : i <= 1 ? 'nom' : ''; if (ou && ou !== grave.ou) { grave.ou = ou; nk = 0; } if (grave.ou === 'nom') { grave.N = haut ? [.3, .5, 21, 10.5] : [-.6, .5, 34, 17]; graver('SEYID'); } else if (grave.ou === 'trace') { grave.N = haut ? [chemin(-742) - .3, -742, 20, 10] : [chemin(-742) - .4, -742, 32, 16]; graver(mot || (window.APP.t('tr.ex')), 200); } return ou === grave.ou ? 1 : 0; };

  /* ---------- boucle ---------- */
  let raf = 0, av = 0, lent = [], calé = 0, mAv = 0; const net = ech, depart = performance.now(); let repos = performance.now();
  const tour = now => {
    raf = 0; if (document.hidden) return; const reel = Math.min(.4, (now - av) / 1000 || .016), dt = Math.min(.05, reel), c = cible(), st = calme();
    if (!st && now - repos > 9000 && now - av < 30) { raf = requestAnimationFrame(tour); return; }   /* personne ne bouge : deux fois moins d'images */
    av = now; if (pos < 0) pos = c; const vx = c - pos; pos = st ? c : Math.abs(vx) < .0004 ? c : pos + vx * (1 - Math.exp(-dt * 7)); T = st ? 6 : (now - t0) / 1000; ax += (mx - ax) * (1 - Math.exp(-dt * 3)); ay += (my - ay) * (1 - Math.exp(-dt * 3)); souffle += dt * Math.abs(ax) * .5;
    const v = texte(); nk = st ? 1 : clamp(nk + reel * (v ? .62 : -1.2)); const jj = jour() ? 1 : 0; J = st ? jj : Math.abs(jj - J) < .004 ? jj : J + (jj - J) * (1 - Math.exp(-dt * 6));
    fil = st ? -2000 : mix(fil, etapes[clamp(Math.round(pos), 0, etapes.length - 1)] ? cam.P ? cam.P[2] - 95 : 20 : 20, 1 - Math.exp(-dt * 2.2)); O.forEach(o => { o.G += ((o.on || 0) - o.G) * (1 - Math.exp(-dt * 9)); });
    dessine(); if (!cv.classList.contains('la')) cv.classList.add('la');
    if (!st) { if (now - depart > 900) lent.push(now); const nb = lent.length - 1, du = now - lent[0]; if (nb >= 50 || (nb >= 5 && du > 900)) { const m = lent.slice(1).map((v, i) => v - lent[i]).sort((a, b) => a - b)[nb >> 1]; lent = [];   /* médiane : un à-coup de chargement ne compte pas */
      if (m > 21 && calé < 9 && document.hasFocus() && now - repos < 8000) {
        if (mAv && m < 45 && m > mAv * .92) { ech = net; calé = 9; mesure(); }   /* réduire n'a rien changé : l'écran est bridé (économie d'énergie), on rend la netteté */
        else if (calé < 4 && ech > .62) { calé++; mAv = m; ech *= m > 60 ? .7 : .84; mesure(); } else if (m > 90) { dur = true; va(); return; } } } raf = requestAnimationFrame(tour); }
  };
  const va = () => { if (!raf) { lent = []; raf = requestAnimationFrame(tour); } }, vit = () => { repos = performance.now(); va(); };
  addEventListener('scroll', vit, { passive: true }); addEventListener('resize', () => { mesure(); vit(); }, { passive: true }); addEventListener('themechange', vit); document.addEventListener('visibilitychange', va);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; vit(); }, { passive: true });
  /* toucher le sable : une onde part du doigt */
  const touche = (X, Y) => { if (calme() || !cam.VI) return; const f = z => { const a = [X / W * 2 - 1, 1 - Y / H * 2, z, 1], o = [0, 1, 2, 3].map(r => a.reduce((s, v, c) => s + cam.VI[c * 4 + r] * v, 0)); return o.slice(0, 3).map(v => v / o[3]); }, a = f(-1), b = f(1), d = b.map((v, i) => v - a[i]); if (d[1] >= 0) return; const t = (a[1] - 1) / -d[1]; onde = [a[0] + d[0] * t, a[2] + d[2] * t, T]; vit(); };
  addEventListener('click', e => { if (!e.target.closest('a,button,input,textarea,select,label,dialog,[role=dialog],.vr')) touche(e.clientX, e.clientY); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; cv.classList.remove('la'); plat(); });
  new ResizeObserver(() => { mesure(); va(); }).observe(document.body); if (document.fonts) document.fonts.ready.then(() => { dit = null; nomsS.forEach((n, i) => { E.services[i].t = nomme(n); }); va(); });
  refaire = va; window.DESERT = { graver: s => { mot = (s || '').trim(); if (!calme()) onde = [chemin(-742), -742, T]; vit(); }, blocs: E.services, vit, touche, get pos() { return pos; }, get echelle() { return ech; }, get fixe() { return dur; }, get rythme() { return mAv; } };
  /* les modules communs parlent encore à la lumière de fond : ici, leur onde court dans le sable */
  window.FOND = window.FOND || { onde: (x, y) => touche(x, y), vers() {}, aube() {}, sur() {}, regler() {}, reveil() {}, plein() {} };
  mesure(); va();
})();
