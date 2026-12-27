/* Le logo SAC en verre optique, tracé à partir du vrai fichier (assets/brand/logo-mono.svg) : mêmes courbes, mêmes proportions.
   Aucune bibliothèque, aucun modèle 3D : les traits du logo deviennent un champ de distances (une petite texture), et un shader y lance un rayon par pixel.
   Le rayon entre dans la matière, se courbe, ressort de l'autre côté : c'est ce qui donne l'épaisseur, les biseaux et les reflets.
   LOGO3D.creer(toile) renvoie un moteur, ou null si l'appareil ne sait pas le faire (l'appelant garde alors son repli). */
(() => {
  const NB = 160, ETENDUE = 1.12, TAU = Math.PI * 2, F = 1 / Math.tan(19 * Math.PI / 180), CAM = 5.2;   /* même caméra que signal.js : les deux images se superposent */
  let champ = null;
  /* pour chaque point du plan : distance au trait le plus proche et place le long de ce trait. Rouge, vert : les lettres ; bleu, alpha : l'orbite */
  const lire = () => champ || (champ = (async () => {
    const d = new DOMParser().parseFromString(await (await fetch('/assets/brand/logo-mono.svg')).text(), 'image/svg+xml'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), seg = [[], []], lettres = [];
    d.querySelectorAll('path').forEach(e => { const w = +(e.closest('[stroke-width]')?.getAttribute('stroke-width') || 2), o = w < 3; if (!o) lettres.push(e); e.getAttribute('d').split(/(?=M)/).forEach((s, k) => {
      p.setAttribute('d', s); const T = p.getTotalLength(); if (!T) return; const n = Math.max(6, Math.ceil(T / (o ? 1.9 : 1.05))), i = lettres.length - 1, u0 = o ? 0 : i * .27 + k * .16, du = o ? 1 : k ? .16 : .42; let q = null;
      for (let j = 0; j <= n; j++) { const c = p.getPointAtLength(T * j / n), z = [(c.x - 32) / 30, (32 - c.y) / 30, u0 + du * j / n]; if (q) seg[+o].push([...q, ...z]); q = z; } }); });
    const t = new Float32Array(NB * NB * 4);
    for (let y = 0; y < NB; y++) for (let x = 0; x < NB; x++) { const X = ((x + .5) / NB * 2 - 1) * ETENDUE, Y = ((y + .5) / NB * 2 - 1) * ETENDUE, i = (y * NB + x) * 4; for (let k = 0; k < 2; k++) { let m = 9, u = 0; for (const s of seg[k]) { const dx = s[3] - s[0], dy = s[4] - s[1], h = Math.min(1, Math.max(0, ((X - s[0]) * dx + (Y - s[1]) * dy) / (dx * dx + dy * dy))), a = X - s[0] - dx * h, b = Y - s[1] - dy * h, r = a * a + b * b; if (r < m) { m = r; u = s[2] + (s[5] - s[2]) * h; } } t[i + k * 2] = Math.sqrt(m); t[i + k * 2 + 1] = u; } }
    return t;
  })().catch(() => null));

  const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', FS = `#version 300 es
  precision highp float;out vec4 o;uniform sampler2D X;uniform vec2 S,C;uniform float U,L,T,Z,Gl,Go,Gd,K,Pu,Pi,Pt,Al;uniform mat3 R;
  const float WL=.0767,WO=.0317;const vec3 BO=vec3(.84,.527,0.);
  float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
  float zo(vec2 p){return dot(p,vec2(-.16,.30));}   /* l'orbite est inclinée : elle passe devant les lettres en bas, derrière en haut */
  vec4 lu(vec2 p){return texture(X,p/${(2 * ETENDUE).toFixed(2)}+.5);}
  float pousse(float g,float u,float k){float x=clamp((g*(1.+1./k)-u)*k,0.,1.);return x*x*(3.-2.*x);}
  /* la matière : lettres extrudées et biseautées, anneau torique, bille */
  float ma(vec3 p){vec4 x=lu(p.xy);float g=pousse(Gl,x.g,4.),h=pousse(Go,x.a,9.);
    vec2 w=vec2(x.r-WL*g+.034,abs(p.z)-.098*g+.034);float a=min(max(w.x,w.y),0.)+length(max(w,0.))-.034*g;if(g<.02)a=max(a,.03);
    float b=length(vec2(x.b,p.z-zo(p.xy)))-WO*h;if(h<.02)b=max(b,.03);
    float c=length(p-vec3(BO.xy,zo(BO.xy)))-.14*Gd;float k=max(.030-abs(a-b),0.);return min(min(a,b)-k*k*8.3,Gd>.01?c:9.);}
  vec3 no3(vec3 p){vec2 e=vec2(.0045,-.0045);return normalize(e.xyy*ma(p+e.xyy)+e.yyx*ma(p+e.yyx)+e.yxy*ma(p+e.yxy)+e.xxx*ma(p+e.xxx));}
  /* le studio : une grande boîte à lumière froide en haut à gauche, un fin néon blanc à droite, un fond bleu derrière. En clair, l'inverse : tout est lumière, les arêtes sont sombres */
  vec3 st(vec3 d){
    float k=smoothstep(.34,.12,abs(d.x+.42+.25*d.y))*smoothstep(.15,.45,d.y)*smoothstep(1.,.80,d.y),n=smoothstep(.055,.0,abs(d.x-.63+.12*d.y))*smoothstep(-.7,-.2,d.y)*smoothstep(.75,.3,d.y),b=pow(max(dot(d,normalize(vec3(.35,-.55,-.65))),0.),3.),v=smoothstep(.045,.0,abs(d.x+.16*sin(T*.7)+.30))*smoothstep(.2,-.5,d.z),h=smoothstep(.05,0.,abs(d.y+.10))*smoothstep(0.,-.6,d.z);
    vec3 nuit=vec3(.004,.007,.016)+vec3(1.,1.03,1.08)*k*1.7+vec3(.90,.96,1.)*n*2.2+vec3(.05,.19,.78)*b*b*.55+vec3(.62,.80,1.)*v*1.15+vec3(.20,.42,1.)*h*1.0+vec3(.008,.022,.070)*(1.-abs(d.y));
    vec3 jour=mix(vec3(.985,.99,1.),vec3(.70,.82,.985),smoothstep(.5,-.9,d.y))-vec3(.72,.60,.34)*(b*.62+n*.9)-vec3(.60,.46,.22)*v*.55-vec3(.42,.32,.14)*h*.5+k*.25;
    return mix(nuit,max(jour,vec3(.02,.05,.16)),L);}
  void main(){
    vec2 q=(gl_FragCoord.xy-S*.5)/U+C;   /* U : pixels par unité à la distance ${CAM} */
    vec3 r0=vec3(0.,0.,${CAM}),rd=normalize(vec3(q,-${CAM}));mat3 I=transpose(R);r0=I*r0/Z;rd=I*rd;vec4 c=vec4(0.);
    float tz=(.46-r0.z)/rd.z,fin=(-.46-r0.z)/rd.z,t=min(tz,fin),e=max(tz,fin),m=9.,tm=t,px=1.15/(U*Z);bool ok=false;
    for(int i=0;i<64;i++){vec3 p=r0+rd*t;if(abs(p.x)>1.1||abs(p.y)>1.1){t+=.05;if(t>e)break;continue;}float d=ma(p);if(d<m){m=d;tm=t;}if(d<.0011){ok=true;break;}t+=max(d*.86,.0018);if(t>e)break;}
    float a=ok?1.:clamp(1.-m/px,0.,1.);if(!ok)t=tm;
    if(a>.01&&Gl+Go+Gd>.01){
      vec3 p=r0+rd*t,n=no3(p),v=-rd,x3=normalize(refract(rd,n,1./1.46));float f=.045+.955*pow(1.-clamp(dot(n,v),0.,1.),5.);vec4 x=lu(p.xy);bool bo=length(p-vec3(BO.xy,zo(BO.xy)))<.155&&Gd>.01;
      vec3 rf=st(R*reflect(rd,n));
      /* traversée : on cherche la sortie, puis le rayon reprend sa route, dévié */
      float l=.012;vec3 pi=p-n*.006;for(int i=0;i<18;i++){float d=-ma(pi+x3*l);if(d<.0012&&i>1)break;l+=max(d*.9,.006);if(l>.7)break;}
      vec3 p2=pi+x3*l,n2=-no3(p2),s=refract(x3,n2,1.46);if(dot(s,s)<.01)s=reflect(x3,n2);
      vec3 tr=vec3(st(R*normalize(s+vec3(.012,0,0))).r,st(R*s).g,st(R*normalize(s-vec3(.016,0,0))).b),ab=bo?mix(vec3(7.,2.6,.10),vec3(5.2,2.1,.2),L):mix(vec3(1.9,.95,.30),vec3(1.7,.80,.20),L);
      vec3 g=tr*exp(-ab*l)*(1.-f)+rf*(f*1.35+.07);
      float bi=1.-abs(dot(n,v));g+=mix(vec3(.34,.52,.86),vec3(-.34,-.24,-.07),L)*pow(bi,2.6)*.62+mix(vec3(.55,.68,.92),vec3(-.10,-.08,-.03),L)*smoothstep(.10,.55,bi)*pow(max(dot(n,normalize(vec3(-.45,.8,.35))),0.),2.)*.55;
      if(bo)g=mix(g,mix(vec3(.10,.36,1.),vec3(.12,.36,.95),L)*(.55+.55*max(dot(n,normalize(vec3(-.4,.7,.6))),0.))+pow(max(dot(reflect(rd,n),normalize(vec3(-.4,.7,.6))),0.),40.),.62);
      /* une impulsion parcourt les traits, à l'intérieur du verre */
      float im=exp(-pow((x.g-Pu)*7.5,2.))*step(x.r,.11)+exp(-pow((x.a-Pu*1.04+.02)*9.,2.))*step(x.b,.05);g+=mix(vec3(.16,.48,1.25),vec3(-.62,-.34,.10),L)*im*Pi;
      g+=mix(vec3(.18,.42,1.),vec3(-.05,.04,.18),L)*Pt;
      /* le verre redevient lumière, par petites plages */
      float z=no(p.xy*46.+7.)*.45+no(p.xy*95.)*.25+.30*fract(x.g*.9+.05),k=K*1.10-.05,q2=smoothstep(k-.03,k+.03,z);g+=mix(vec3(.45,.72,1.3),vec3(-.55,-.30,.05),L)*smoothstep(.16,0.,z-k)*step(.001,K);a*=mix(1.,q2,step(.001,K));
      g=mix(g/(1.+max(g-.85,vec3(0.))*.55),clamp(g,0.,1.),L);c=vec4(clamp(g,0.,1.),1.)*a;}
    o=c*Al;}`;

  const creer = async (cv, o = {}) => {
    const t = await lire(); if (!t) return null; let g = null, u = {}, tex = null;
    try {
      g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) return null;
      const p = g.createProgram(); [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(([k, s]) => { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); g.deleteShader(h); }); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getAttachedShaders(p).map(h => g.getShaderInfoLog(h)).join(' ') || g.getProgramInfoLog(p)); g.useProgram(p);
      const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, NB, NB, 0, g.RGBA, g.FLOAT, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v));
      const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = g.getActiveUniform(p, i).name; u[k] = g.getUniformLocation(p, k); }
    } catch (e) { console.warn('logo en verre : repli', e.message || ''); return null; }
    let mort = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); mort = true; });
    /* e : lacet, tangage, échelle, croissance des lettres (l), de l'orbite (o), de la bille (d), impulsion (pu, pi), éclat (pt), dissolution (k), opacité (al) ; H : hauteur, en pixels CSS, de la scène dont la toile montre une partie */
    const dessiner = (e, H) => {
      if (mort) return; const w = cv.width, h = cv.height, ech = w / (o.w ? o.w() : cv.clientWidth), cy = Math.cos(e.lacet || 0), sy = Math.sin(e.lacet || 0), cx = Math.cos(e.tangage || 0), sx = Math.sin(e.tangage || 0);
      g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(u.S, w, h); g.uniform1f(u.U, H / 2 * F / CAM * ech); g.uniform2f(u.C, e.x || 0, e.y || 0);
      g.uniformMatrix3fv(u.R, false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
      g.uniform1f(u.L, e.clair ? 1 : 0); g.uniform1f(u.T, e.t || 0); g.uniform1f(u.Z, e.z || 1); g.uniform1f(u.Gl, e.l ?? 1); g.uniform1f(u.Go, e.o ?? 1); g.uniform1f(u.Gd, e.d ?? 1); g.uniform1f(u.K, e.k || 0); g.uniform1f(u.Pu, e.pu ?? -1); g.uniform1f(u.Pi, e.pi || 0); g.uniform1f(u.Pt, e.pt || 0); g.uniform1f(u.Al, e.al ?? 1);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    return { dessiner, get ok() { return !mort; }, fin() { if (mort) return; mort = true; g.deleteTexture(tex); const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
  };
  window.LOGO3D = { creer, lire, F, CAM };
})();
