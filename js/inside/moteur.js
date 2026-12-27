/* Inside My Code — le moteur 3D. WebGL 2 écrit à la main : de vraies plaques de verre (bords arrondis, épaisseur),
   qui réfractent et floutent ce qui se trouve derrière elles, sous un éclairage de studio. Aucune bibliothèque.
   Il ne connaît aucun projet : il reçoit des composants, des liaisons, une caméra, et rend l'image. */
(() => {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, lisse = x => { x = clamp(x); return x * x * (3 - 2 * x); };

  /* ================= matrices (colonnes d'abord) ================= */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const pose = (x, y, z, ry = 0, rx = 0, s = 1) => { const c = Math.cos(ry), n = Math.sin(ry), C = Math.cos(rx), N = Math.sin(rx); return new Float32Array([c * s, 0, -n * s, 0, n * N * s, C * s, c * N * s, 0, n * C * s, -N * s, c * C * s, 0, x, y, z, 1]); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const vue = (e, c) => { const f = norm(sub(e, c)), r = norm(cross([0, 1, 0], f)), u = cross(f, r); return new Float32Array([r[0], u[0], f[0], 0, r[1], u[1], f[1], 0, r[2], u[2], f[2], 0, -dot(r, e), -dot(u, e), -dot(f, e), 1]); };
  const appl = (m, p) => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w, w]; };

  /* ================= formes ================= */
  /* profil du bord : face avant, arrondi, tranche, arrondi, face arrière. [retrait, z, nx, nz] */
  const profil = (e, b, n = 5) => { const o = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; o.push([b * (1 - Math.sin(a)), e / 2 - b * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)]); } for (let i = 0; i <= n; i++) { const a = Math.PI / 2 * (1 + i / n); o.push([b * (1 - Math.sin(a)), -e / 2 + b * (1 + Math.cos(a)), Math.sin(a), Math.cos(a)]); } return o; };
  const plaque = (w, h, e = .12, r = .16, b = .045) => {   /* rectangle aux coins ronds, extrudé, bords adoucis */
    const P = [], N = [], T = [], I = [], tour = [], seg = 8, X = w / 2, Y = h / 2; r = Math.min(r, X, Y);
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => { for (let i = 0; i <= seg; i++) { const a = (q + i / seg) * Math.PI / 2; tour.push([sx * (X - r), sy * (Y - r), Math.cos(a), Math.sin(a)]); } });
    const pr = profil(e, b), n = tour.length, v = (x, y, z, nx, ny, nz) => { P.push(x, y, z); N.push(nx, ny, nz); T.push(x / w + .5, y / h + .5); };
    pr.forEach(([d, z, nr, nz]) => tour.forEach(([cx, cy, c, s]) => v(cx + c * (r - d), cy + s * (r - d), z, c * nr, s * nr, nz)));
    for (let k = 0; k < pr.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, c = k * n + (i + 1) % n; I.push(a, a + n, c, c, a + n, c + n); }
    [[0, 1], [pr.length - 1, -1]].forEach(([k, s]) => { const c = P.length / 3; v(0, 0, pr[k][1], 0, 0, s); for (let i = 0; i < n; i++) { const a = k * n + i, d = k * n + (i + 1) % n; s > 0 ? I.push(c, a, d) : I.push(c, d, a); } });
    return { P, N, T, I };
  };
  const disque = (R, y0, y1, b = .04, seg = 56) => {   /* cylindre de verre à arêtes douces, axe vertical */
    const P = [], N = [], T = [], I = [], h = y1 - y0, pr = profil(h, b, 4), v = (x, y, z, nx, ny, nz, u, w) => { P.push(x, y, z); N.push(nx, ny, nz); T.push(u, w); };
    pr.forEach(([d, z, nr, nz]) => { for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); v(c * (R - d), (y0 + y1) / 2 + z, s * (R - d), c * nr, nz, s * nr, .5 + c * .5, .5 - s * .5); } });
    const n = seg + 1; for (let k = 0; k < pr.length - 1; k++) for (let i = 0; i < seg; i++) { const a = k * n + i; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
    [[0, 1], [pr.length - 1, -1]].forEach(([k, s]) => { const c = P.length / 3; v(0, (y0 + y1) / 2 + pr[k][1], 0, 0, s, 0, .5, .5); for (let i = 0; i < seg; i++) { const a = k * n + i; s > 0 ? I.push(c, a + 1, a) : I.push(c, a, a + 1); } });
    return { P, N, T, I };
  };
  const joindre = l => { const o = { P: [], N: [], T: [], I: [] }; l.forEach(g => { const b = o.P.length / 3; g.P.forEach(x => o.P.push(x)); g.N.forEach(x => o.N.push(x)); g.T.forEach(x => o.T.push(x)); g.I.forEach(x => o.I.push(x + b)); }); return o; };
  const base = (R, H, n = 3) => { const e = H / n; return joindre(Array.from({ length: n }, (_, i) => disque(R, -H / 2 + i * e + .02, -H / 2 + (i + 1) * e - .02))); };

  /* ================= nuanceurs ================= */
  const TETE = `#version 300 es
precision highp float;`;
  /* l'éclairage de studio : trois panneaux lumineux et un sol sombre, calculés dans la direction du reflet */
  const STUDIO = `
float bande(float x,float a,float b,float f){return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
vec3 studio(vec3 r,float f){
  float haut=bande(r.x,-.75,.55,.10+f)*bande(r.z,-.15,.42,.08+f)*step(0.,r.y);
  float cote=bande(r.y,-.30,.72,.10+f)*bande(r.z,.20,.36,.05+f)*step(r.x,0.);
  float droite=bande(r.y,-.55,.35,.14+f)*bande(r.z,-.10,.20,.07+f)*step(0.,r.x);
  float ob=r.x*.80+r.y*.60,face=step(.25,r.z);float fen=(bande(ob,-.50,-.30,.05+f)+.55*bande(ob,-.225,-.185,.012+f*.4))*face*smoothstep(-.75,.25,r.y);
  return vec3(.86,.92,1.)*fen*.62+vec3(.92,.96,1.)*haut*1.25+vec3(.60,.76,1.)*cote*.80+vec3(.16,.38,.95)*droite*.75+vec3(.012,.016,.028)*(1.+r.y);}`;
  const VS_V = TETE + `
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 t;uniform mat4 VP,M;out vec3 w,N;out vec2 uv;out vec3 L;
void main(){vec4 q=M*vec4(p,1.);w=q.xyz;L=p;N=mat3(M)*n;uv=t;gl_Position=VP*q;}`;
  /* une plaque : ce qui est derrière (réfracté, flouté), le reflet du studio, la gravure, et la lumière de la requête */
  const FS_V = TETE + STUDIO + `
in vec3 w,N;in vec2 uv;in vec3 L;out vec4 o;uniform sampler2D F,G;uniform vec3 E;uniform vec2 R;uniform mat4 V;uniform float A,K,X,O,T,H,Q,Z;uniform vec3 I;
void main(){
  vec3 n=normalize(N),v=normalize(E-w);float nv=clamp(dot(n,v),0.,1.),fr=.035+.965*pow(1.-nv,5.);
  vec2 s=gl_FragCoord.xy/R;vec3 nc=mat3(V)*n;float plat=Z>.5?smoothstep(.90,.999,max(abs(n.y),length(n.xz))):smoothstep(.90,.999,abs(n.z));
  float bord=1.-plat;vec2 d=-nc.xy*vec2(R.y/R.x,1.)*(.012+.075*bord+.030*Z*(1.-abs(n.y)));
  vec3 c;if(Q>.5){float l=mix(2.3,.6,bord);vec2 e=vec2(R.y/R.x,1.)*.0036;c=(textureLod(F,s+d,l).rgb*2.+textureLod(F,s+d+e,l).rgb+textureLod(F,s+d-e,l).rgb+textureLod(F,s+d+vec2(e.x,-e.y),l).rgb+textureLod(F,s+d+vec2(-e.x,e.y),l).rgb)/6.;}else c=texture(F,s+d).rgb;
  c*=vec3(.80,.87,.97)*mix(.90,1.05,bord);                     /* le verre absorbe un peu, surtout le rouge */
  c+=vec3(.010,.014,.024)*(1.+uv.y*1.4);                        /* matière : elle n'est jamais tout à fait vide */
  vec3 r=reflect(-v,n);c+=studio(r,.04)*(fr*1.7+.070);          /* reflets du studio, forts à angle rasant */
  float ar=pow(bord,1.5)*(.15+.50*pow(1.-nv,2.));c+=vec3(.80,.88,1.)*ar*(.52+.48*n.y);
  vec2 g=texture(G,uv).rg;float eteint=1.-K;                    /* gravure : blanc dans R, bleu dans G */
  if(gl_FrontFacing&&(Z<.5||n.y>.6)){c+=vec3(.90,.94,1.)*g.r*(.52+.42*A)*mix(1.,.30,K)*plat;c+=vec3(.24,.52,1.)*g.g*(.70+.75*A)*eteint*plat;}
  vec3 bleu=vec3(.13,.40,1.);float ds=length(w-I);              /* la requête éclaire le verre de l'intérieur, puis une onde s'éloigne du point d'impact */
  c+=bleu*A*eteint*(.050*plat+.85*pow(bord,1.2)+.16*exp(-ds*ds*2.2));
  float on=ds-H*2.6;c+=vec3(.42,.66,1.)*exp(-on*on*95.)*max(0.,1.-H)*(.34*plat+1.1*bord)*step(.001,H)*eteint;
  c+=vec3(.95,.30,.26)*K*(.42*pow(bord,1.4)*(.80+.20*sin(T*5.)));c*=mix(1.,.72,K*plat);
  c+=vec3(.55,.74,1.)*X*(.030*plat+.42*pow(bord,1.3));          /* survol et sélection */
  o=vec4(c*O,O);}`;
  const VS_L = TETE + `
layout(location=0) in vec3 p;layout(location=1) in vec3 q;layout(location=2) in vec2 k;uniform mat4 VP;uniform vec2 R;uniform float E;out vec2 u;
void main(){vec4 a=VP*vec4(p,1.),b=VP*vec4(q,1.);vec2 d=(b.xy/b.w-a.xy/a.w)*vec2(R.x/R.y,1.);float l=length(d);d=l>1e-6?d/l:vec2(1.,0.);vec2 n=vec2(-d.y,d.x)*k.y*E/R.y*2.;n.x*=R.y/R.x;a.xy+=n*a.w*clamp(9./a.w,.55,1.8);u=k;gl_Position=a;}`;
  const FS_L = TETE + `
in vec2 u;out vec4 o;uniform float P,C,V,D,W,X;uniform vec3 B;
void main(){float y=abs(u.y),f=exp(-y*y*170.),h=exp(-y*y*5.5);float vis=smoothstep(C,C-.02,u.x);
  vec3 c=vec3(.46,.60,.86)*f*.40*vis*V*(D>.5?step(.5,fract(u.x*W*3.2)):1.);
  float d=(P-u.x)*W;float tr=d>=0.?exp(-d*1.15):0.;float te=exp(-d*d*42.);
  c+=mix(B,vec3(1.),.55)*f*tr*1.35*X+B*h*(tr*.34+te*.55)*X+vec3(1.)*exp(-y*y*38.)*te*1.7*X;o=vec4(c,0.);}`;
  const VS_P = TETE + `out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
  /* le fond : noir profond, une seule nappe de lumière bleue très douce, et la ligne d'horizon du studio */
  const FS_F = TETE + `
in vec2 u;out vec4 o;uniform vec2 R,C;uniform float T,I;uniform mat4 J;uniform vec3 E;
float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 a=vec2(R.x/R.y,1.),p=(u-C)*a;vec4 f=J*vec4(u*2.-1.,1.,1.);vec3 d=normalize(f.xyz/f.w-E);
  vec3 c=vec3(.0118,.0125,.0165);
  float n=length(p*vec2(.72,1.15));c+=vec3(.012,.046,.150)*exp(-n*n*3.1)*(.80+.10*sin(T*.21))*I;
  float y=p.y+.10*sin(p.x*1.7+T*.16)+.045*sin(p.x*3.9-T*.11)+.16;c+=vec3(.020,.085,.30)*exp(-y*y*34.)*exp(-p.x*p.x*.55)*.42*I;c+=vec3(.55,.70,1.)*exp(-y*y*2600.)*exp(-p.x*p.x*1.1)*.045*I;
  if(d.y<0.){float t=(-2.05-E.y)/d.y;vec3 s=E+d*t;float z=length((s-vec3(0.,0.,-4.2))*vec3(.23,1.,.155));c+=vec3(.030,.052,.105)*exp(-z*z*1.5)*exp(-t*.045)*I;}
  o=vec4(c+(ha(gl_FragCoord.xy+T)-.5)/255.,1.);}`;
  const FS_C = TETE + `
in vec2 u;out vec4 o;uniform sampler2D F,B;uniform vec2 R;uniform float G,T,Q;
float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 c=texture(F,u).rgb;if(Q>.5){vec3 b=max(textureLod(B,u,2.5).rgb-.30,0.)*.55+max(textureLod(B,u,4.).rgb-.16,0.)*.50;c+=b*G;}
  vec2 p=u-.5;c*=1.-.34*smoothstep(.30,.95,length(p*vec2(1.05,1.)));c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.86)*.55);o=vec4(c+(ha(gl_FragCoord.xy+fract(T)*61.)-.5)/200.,1.);}`;

  /* ================= la scène ================= */
  const creer = (cv, sc) => {
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) return null;
    const prog = (vs, fs) => { const p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); g.deleteShader(o); }); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } return { p, u }; };
    const PV = prog(VS_V, FS_V), PL = prog(VS_L, FS_L), PF = prog(VS_P, FS_F), PC = prog(VS_P, FS_C), vide = g.createVertexArray(), jetables = [];
    const maille = m => { const a = g.createVertexArray(); g.bindVertexArray(a); [m.P, m.N, m.T].forEach((d, i) => { const b = g.createBuffer(); jetables.push(['Buffer', b]); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, i < 2 ? 3 : 2, g.FLOAT, false, 0, 0); }); const b = g.createBuffer(); jetables.push(['Buffer', b], ['VertexArray', a]); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.I), g.STATIC_DRAW); return { a, n: m.I.length }; };
    /* les mêmes formes partagent la même géométrie */
    const formes = {}, forme = n => { const c = n.f === 'base' ? `b${n.w}/${n.h}` : `p${n.w}/${n.h}/${n.r || ''}`; return formes[c] || (formes[c] = maille(n.f === 'base' ? base(n.w / 2, n.h) : plaque(n.w, n.h, n.e || .15, n.r || .16))); };
    const N = {}, ordre = [];
    Object.entries(sc.noeuds).forEach(([k, d]) => { const t = g.createTexture(); jetables.push(['Texture', t]); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); N[k] = { k, d, m: forme(d), t, a: 0, av: 0, ko: 0, kov: 0, x: 0, xv: 0, h: 0, f: 1, fv: 1, i: [...d.p], o: d.f0 ? 1 : 0, p: [...d.p], M: pose(...d.p) }; ordre.push(N[k]); });
    const graver = (k, c) => { const n = N[k]; if (!n) return; g.bindTexture(g.TEXTURE_2D, n.t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b)); const x = g.getExtension('EXT_texture_filter_anisotropic'); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); sale = true; };

    /* liaisons : des rubans tournés vers l'œil, le long d'une courbe douce */
    const L = {}, courbe = (a, b, c) => { const o = [], n = 56, m = c || [mix(a[0], b[0], .5), mix(a[1], b[1], .5), mix(a[2], b[2], .5)], c1 = c ? m : [a[0], a[1], mix(a[2], b[2], .55)], c2 = c ? m : [b[0], b[1], mix(a[2], b[2], .45)]; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([0, 1, 2].map(j => u * u * u * a[j] + 3 * u * u * t * c1[j] + 3 * u * t * t * c2[j] + t * t * t * b[j])); } return o; };
    const relier = (k, d) => { const pts = courbe(d.a, d.b, d.c), P = [], Q = [], K = [], I = []; let lg = 0; const s = pts.map((p, i) => (lg += i ? Math.hypot(...sub(p, pts[i - 1])) : 0)); pts.forEach((p, i) => { const q = pts[i + 1] || [2 * p[0] - pts[i - 1][0], 2 * p[1] - pts[i - 1][1], 2 * p[2] - pts[i - 1][2]]; [-1, 1].forEach(e => { P.push(...p); Q.push(...q); K.push(s[i] / lg, e); }); if (i < pts.length - 1) { const v = i * 2; I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); } }); const o = L[k] || { a: g.createVertexArray(), b: [g.createBuffer(), g.createBuffer(), g.createBuffer(), g.createBuffer()], c: 0, x: 0, f: 1, P: -1 }; if (!L[k]) { jetables.push(['VertexArray', o.a]); o.b.forEach(b => jetables.push(['Buffer', b])); } Object.assign(o, { k, d, pts, lg, n: I.length, z: (d.a[2] + d.b[2]) / 2 }); g.bindVertexArray(o.a); [P, Q, K].forEach((v, i) => { g.bindBuffer(g.ARRAY_BUFFER, o.b[i]); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, i < 2 ? 3 : 2, g.FLOAT, false, 0, 0); }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, o.b[3]); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW); L[k] = o; };
    Object.entries(sc.liens).forEach(([k, d]) => relier(k, d));
    const sur = (k, t, inv) => { const o = L[k], i = clamp(inv ? 1 - t : t) * (o.pts.length - 1), a = Math.floor(i), b = Math.min(o.pts.length - 1, a + 1); return [0, 1, 2].map(j => mix(o.pts[a][j], o.pts[b][j], i - a)); };

    /* ================= tampons : image multi-échantillonnée, copie nette, copie floue ================= */
    let W = 1, H = 1, D = 1, w = 0, h = 0, q = 1, luxe = true, sale = true, MS = null, rb = [], fT, tT, fB, tB, bw, bh;
    const tex = (a, b, mips) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, mips, g.RGBA8, a, b); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mips > 1 ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; };
    const cadre = t => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return f; };
    const vider = () => { [MS, fT, fB].forEach(f => f && g.deleteFramebuffer(f)); rb.forEach(r => g.deleteRenderbuffer(r)); [tT, tB].forEach(t => t && g.deleteTexture(t)); MS = fT = fB = tT = tB = null; rb = []; };
    const taille = (a, b, dpr) => {
      W = a; H = b; D = dpr * q; const nw = Math.max(2, Math.round(a * D)), nh = Math.max(2, Math.round(b * D)); sale = true; if (nw === w && nh === h && MS) return; w = cv.width = nw; h = cv.height = nh; vider();
      const n = Math.min(4, g.getParameter(g.MAX_SAMPLES)), r = (f, at) => { const x = g.createRenderbuffer(); rb.push(x); g.bindRenderbuffer(g.RENDERBUFFER, x); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, f, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, at, g.RENDERBUFFER, x); };
      MS = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, MS); r(g.RGBA8, g.COLOR_ATTACHMENT0); r(g.DEPTH_COMPONENT24, g.DEPTH_ATTACHMENT);
      tT = tex(w, h, 1); fT = cadre(tT); bw = Math.max(1, w >> 1); bh = Math.max(1, h >> 1); tB = tex(bw, bh, Math.min(7, Math.floor(Math.log2(Math.max(bw, bh))) + 1)); fB = cadre(tB);
    };
    const copier = flou => { g.bindFramebuffer(g.READ_FRAMEBUFFER, MS); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, fT); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST); if (flou) { g.bindFramebuffer(g.READ_FRAMEBUFFER, fT); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, fB); g.blitFramebuffer(0, 0, w, h, 0, 0, bw, bh, g.COLOR_BUFFER_BIT, g.LINEAR); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tB); g.generateMipmap(g.TEXTURE_2D); } g.bindFramebuffer(g.FRAMEBUFFER, MS); };

    /* ================= caméra : position lissée, recentrage par décalage d'objectif ================= */
    const FOV = 27 * Math.PI / 180, cam = { t: [0, 0, 0], d: 9, y: 0, p: 0, sx: 0, sy: 0 }, but = { t: [0, 0, 0], d: 9, y: 0, p: 0, sx: 0, sy: 0 }; let VP = new Float32Array(16), VM = VP, INV = VP, oeil = [0, 0, 9], T = 0;
    const matrices = (c, dy = 0, dp = 0) => { const y = c.y + dy, p = c.p + dp, e = [c.t[0] + Math.sin(y) * Math.cos(p) * c.d, c.t[1] + Math.sin(p) * c.d, c.t[2] + Math.cos(y) * Math.cos(p) * c.d], v = vue(e, c.t), P = persp(FOV, W / H, .5, 60); P[8] = -c.sx; P[9] = -c.sy; return { e, v, vp: mul(P, v) }; };
    const invert = m => { /* élimination de Gauss : simple et sûre pour une matrice 4×4 */ const a = Array.from({ length: 4 }, (_, r) => [0, 1, 2, 3].map(c => m[c * 4 + r]).concat([0, 1, 2, 3].map(c => +(c === r)))); for (let i = 0; i < 4; i++) { let k = i; for (let r = i + 1; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[k][i])) k = r; [a[i], a[k]] = [a[k], a[i]]; const d = a[i][i] || 1e-9; for (let c = 0; c < 8; c++) a[i][c] /= d; for (let r = 0; r < 4; r++) if (r !== i) { const f = a[r][i]; for (let c = 0; c < 8; c++) a[r][c] -= f * a[i][c]; } } const o = new Float32Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][c + 4]; return o; };
    const coins = n => { const a = n.d.w / 2, b = n.d.h / 2, z = n.d.f === 'base' ? a : .06, p = n.d.p; return [[-a, -b, z], [a, -b, z], [a, b, z], [-a, b, z], ...(n.d.f === 'base' ? [[-a, b, -z], [a, b, -z]] : [])].map(c => [c[0] + p[0], c[1] + p[1], c[2] + p[2]]); };
    /* la plus petite distance qui fait tenir ces composants dans ce rectangle de l'écran (pixels) */
    const cadrer = (ids, y, p, r, marge = 1) => {
      const pts = ids.flatMap(k => coins(N[k])), c = { t: [0, 1, 2].map(j => (Math.min(...pts.map(q => q[j])) + Math.max(...pts.map(q => q[j]))) / 2), d: 10, y, p, sx: 0, sy: 0 }, etendue = () => { const m = matrices(c).vp, q = pts.map(x => appl(m, x)); return [Math.min(...q.map(x => x[0])), Math.max(...q.map(x => x[0])), Math.min(...q.map(x => x[1])), Math.max(...q.map(x => x[1]))]; };
      const rw = 2 * r.w / W, rh = 2 * r.h / H; let a = 2.2, b = 60; for (let i = 0; i < 26; i++) { c.d = (a + b) / 2; const e = etendue(); (e[1] - e[0]) * marge > rw || (e[3] - e[2]) * marge > rh ? a = c.d : b = c.d; } c.d = b; const e = etendue(); c.sx = (r.x + r.w / 2) / W * 2 - 1 - (e[0] + e[1]) / 2; c.sy = 1 - (r.y + r.h / 2) / H * 2 - (e[2] + e[3]) / 2; return c;
    };
    const viser = (c, net) => { Object.assign(but, c, { t: [...c.t] }); if (net) Object.assign(cam, c, { t: [...c.t] }); sale = true; };

    /* ================= état des composants ================= */
    let eclat = 0, eclatV = 0, ouvert = 0, rot = [0, 0], rotV = [0, 0], par = [0, 0], parV = [0, 0], zoom = 1, zoomV = 1, calme = false, lumiere = .56;
    const place = n => { const e = lisse(clamp((ouvert - (n.d.r0 || 0) * .055) / (1 - .055 * 8))), z0 = -.02 - (n.d.r0 || 0) * .03, d = n.d.p; return n.d.f0 ? d : [mix(0, d[0], e), mix(0, d[1], e), mix(z0, d[2], e)]; };
    const suivre = (a, b, dt, k) => calme ? b : mix(a, b, 1 - Math.exp(-dt * k));
    const avancer = dt => {
      let bouge = false; const s = (o, k, v, f) => { const n = suivre(o[k], v, dt, f); if (Math.abs(n - o[k]) > 2e-5) bouge = true; o[k] = n; }; T += dt;
      ['d', 'y', 'p', 'sx', 'sy'].forEach(k => s(cam, k, but[k], 2.5)); [0, 1, 2].forEach(k => s(cam.t, k, but.t[k], 2.5)); [0, 1].forEach(k => { s(rot, k, rotV[k], 7); s(par, k, parV[k], 2.4); }); { const z = suivre(zoom, zoomV, dt, 7); if (Math.abs(z - zoom) > 1e-5) bouge = true; zoom = z; }
      const o = calme ? eclatV : ouvert + clamp(eclatV - ouvert, -dt / 1.5, dt / 2.5); if (o !== ouvert) bouge = true; ouvert = o; eclat = lisse(ouvert);
      ordre.forEach(n => { s(n, 'a', n.av, n.av > n.a ? 5.5 : 1.7); s(n, 'ko', n.kov, 4); s(n, 'x', n.xv, 9); s(n, 'f', n.fv, 3.2); if (n.h) { n.h += dt * .62; if (n.h >= 1) n.h = 0; bouge = true; } n.p = place(n); n.o = (n.d.f0 ? 1 : lisse((ouvert - (n.d.r0 || 0) * .055) * 5)) * n.f; const fl = calme || n.d.f0 ? 0 : Math.sin(T * .55 + (n.d.r0 || 0) * 1.3) * .022 * eclat; n.M = pose(n.p[0], n.p[1] + fl, n.p[2]); });
      Object.values(L).forEach(l => { const v = l.c, but2 = ouvert > .55 ? 1 : 0; l.c = calme ? but2 : v + clamp(but2 - v, -dt * 2, dt * .75); if (l.c !== v) bouge = true; s(l, 'x', l.xv ?? 0, 7); s(l, 'f', l.fv ?? 1, 3.2); if (l.x > .01) bouge = true; });
      return bouge;
    };
    const verre = n => {
      const u = PV.u; g.uniformMatrix4fv(u.M, false, n.M); g.uniform1f(u.A, n.a); g.uniform1f(u.K, n.ko); g.uniform1f(u.X, n.x); g.uniform1f(u.O, n.o); g.uniform1f(u.H, n.h); g.uniform1f(u.Z, n.d.f === 'base' ? 1 : 0); g.uniform3fv(u.I, n.i); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, n.t); g.bindVertexArray(n.m.a); g.drawElements(g.TRIANGLES, n.m.n, g.UNSIGNED_SHORT, 0);
    };
    const dessiner = () => {
      const m = matrices({ ...cam, d: cam.d * zoom }, rot[0] + par[0], clamp(cam.p + rot[1] + par[1], -.10, 1.25) - cam.p); VP = m.vp; VM = m.v; oeil = m.e; INV = invert(VP); sale = false;
      g.bindFramebuffer(g.FRAMEBUFFER, MS); g.viewport(0, 0, w, h); g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.depthMask(true); g.clearDepth(1); g.clear(g.DEPTH_BUFFER_BIT); g.depthMask(false);
      g.useProgram(PF.p); g.bindVertexArray(vide); g.uniform2f(PF.u.R, w, h); g.uniform2f(PF.u.C, .5 + cam.sx * .5, .52 + cam.sy * .5); g.uniform1f(PF.u.T, calme ? 4 : T); g.uniform1f(PF.u.I, lumiere); g.uniformMatrix4fv(PF.u.J, false, INV); g.uniform3fv(PF.u.E, oeil); g.drawArrays(g.TRIANGLES, 0, 3);
      /* du plus loin au plus proche : chaque rangée de verre voit, à travers elle, tout ce qui est derrière */
      const f = VM, prof = p => f[2] * p[0] + f[6] * p[1] + f[10] * p[2] + f[14], vis = ordre.filter(n => n.o > .004).map(n => ({ n, z: prof(n.p) })), rang = {}; vis.forEach(v => { const k = v.n.d.c; (rang[k] || (rang[k] = { z: 0, l: [] })).l.push(v); rang[k].z += v.z; });
      const R = Object.values(rang).map(r => ({ z: r.z / r.l.length, l: r.l.sort((a, b) => a.z - b.z) })), liens = Object.values(L).filter(l => l.c > .001).map(l => ({ l, z: prof(l.pts[l.pts.length >> 1]) })), tout = [...R, ...liens].sort((a, b) => a.z - b.z); let prog0 = null, copies = 0;
      g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
      tout.forEach(o => {
        if (o.l.pts) { if (prog0 !== PL) { g.useProgram(PL.p); prog0 = PL; g.uniformMatrix4fv(PL.u.VP, false, VP); g.uniform2f(PL.u.R, w, h); g.uniform1f(PL.u.E, 26 * D * clamp(H / 900, .8, 1.3)); } const l = o.l; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.depthMask(false); g.disable(g.CULL_FACE); g.uniform1f(PL.u.P, l.P); g.uniform1f(PL.u.C, l.c * 1.03); g.uniform1f(PL.u.V, (l.d.s ? .62 : 1) * l.f); g.uniform1f(PL.u.D, l.d.s ? 1 : 0); g.uniform1f(PL.u.W, l.lg); g.uniform1f(PL.u.X, l.x); g.uniform3fv(PL.u.B, l.ko ? [.95, .30, .26] : [.16, .44, 1]); g.bindVertexArray(l.a); g.drawElements(g.TRIANGLES, l.n, g.UNSIGNED_SHORT, 0); return; }
        copier(luxe); copies++; g.useProgram(PV.p); prog0 = PV; const u = PV.u; g.uniformMatrix4fv(u.VP, false, VP); g.uniformMatrix4fv(u.V, false, VM); g.uniform3fv(u.E, oeil); g.uniform2f(u.R, w, h); g.uniform1f(u.T, calme ? 0 : T); g.uniform1i(u.F, 0); g.uniform1i(u.G, 1); g.uniform1f(u.Q, luxe ? 1 : 0); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, luxe ? tB : tT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(true); g.enable(g.CULL_FACE); g.cullFace(g.BACK); o.l.forEach(v => verre(v.n));
      });
      copier(true); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.useProgram(PC.p); g.bindVertexArray(vide); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tT); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tB); g.uniform1i(PC.u.F, 0); g.uniform1i(PC.u.B, 1); g.uniform1f(PC.u.G, 1); g.uniform1f(PC.u.T, calme ? 0 : T); g.uniform1f(PC.u.Q, 1); g.uniform2f(PC.u.R, w, h); g.drawArrays(g.TRIANGLES, 0, 3); stats.copies = copies;
    };

    const stats = { copies: 0 }, ecran = p => { const a = appl(VP, p); return { x: (a[0] + 1) / 2 * W, y: (1 - a[1]) / 2 * H, z: a[3], ok: a[3] > .5 }; };
    const coin = (k, x, y, z = .07) => { const n = N[k]; return ecran([n.M[12] + x * n.d.w / 2, n.M[13] + y * n.d.h / 2, n.M[14] + (n.d.f === 'base' ? 0 : z)]); };
    /* la matrice CSS qui pose un bloc HTML de lw × lh pixels exactement sur la face avant d'une plaque */
    const css = (k, lw, lh) => { const n = N[k], s = n.d.w / lw, l = new Float32Array([s, 0, 0, 0, 0, -s, 0, 0, 0, 0, s, 0, -n.d.w / 2, lh * s / 2, .066, 1]), m = mul(VP, mul(n.M, l)), S = new Float32Array([W / 2, 0, 0, 0, 0, -H / 2, 0, 0, 0, 0, 0, 0, W / 2, H / 2, 0, 1]), r = mul(S, m); return `matrix3d(${Array.from(r).map((v, i) => i % 4 === 2 ? (i === 10 ? 1 : 0) : +v.toPrecision(8)).join(',')})`; };
    const toucher = (x, y) => { const a = appl(INV, [x / W * 2 - 1, 1 - y / H * 2, -1]), b = appl(INV, [x / W * 2 - 1, 1 - y / H * 2, 1]), d = sub(b, a); let best = null, bt = 1e9; ordre.forEach(n => { if (n.o < .5) return; const z = n.M[14] + (n.d.f === 'base' ? 0 : .06), t = (z - a[2]) / d[2]; if (t <= 0 || t > bt) return; const px = a[0] + d[0] * t - n.M[12], py = a[1] + d[1] * t - n.M[13]; if (Math.abs(px) < n.d.w / 2 + .04 && Math.abs(py) < n.d.h / 2 + (n.d.f === 'base' ? .14 : .04)) { best = n.k; bt = t; } }); return best; };
    let mort = false;
    return {
      g, N, L, cam, stats, taille, avancer, dessiner, cadrer, viser, graver, coin, css, toucher, sur, relier,
      eclater: (v, net) => { eclatV = v; if (net) ouvert = v; sale = true; }, get ouvert() { return ouvert; },
      actif: (k, v = 1) => { ordre.forEach(n => { n.av = n.k === k ? v : 0; }); sale = true; }, allumer: (k, v) => { if (N[k]) { N[k].av = v; sale = true; } }, impact: (k, p) => { const n = N[k]; if (!n) return; n.i = p || [...n.p]; n.h = calme ? 0 : .002; n.av = 1; sale = true; },
      /* v(k) entre 0 (effacé) et 1 : appliqué aux plaques et aux liaisons qui y touchent */
      voiler: v => { ordre.forEach(n => n.fv = v(n.k)); Object.values(L).forEach(l => { const [a, b] = l.k.split('-'); l.fv = Math.min(N[a] ? N[a].fv : 1, N[b] ? N[b].fv : 1); }); sale = true; },
      panne: (k, v) => { if (N[k]) { N[k].kov = v ? 1 : 0; sale = true; } }, survol: k => { ordre.forEach(n => { const v = n.k === k ? 1 : 0; if (n.xv !== v) { n.xv = v; sale = true; } }); },
      impulsion: (k, t, inv, ko) => { Object.values(L).forEach(l => { const m = l.k === k; l.xv = m ? 1 : 0; if (m) { l.P = inv ? 1 - t : t; l.ko = !!ko; if (inv !== l.inv) { l.inv = inv; } } }); sale = true; },
      tourner: (a, b) => { rotV = [clamp(a, -.95, .95), clamp(b, -.55, .65)]; sale = true; }, get rot() { return rotV; }, zoomer: z => { zoomV = clamp(z, .5, 1.7); sale = true; }, get zoom() { return zoomV; }, parallaxe: (a, b) => { parV = [a, b]; }, calme: v => { calme = v; sale = true; }, luxe: v => { luxe = v; sale = true; }, get estLuxe() { return luxe; }, qualite: v => { q = v; }, get q() { return q; },
      get sale() { return sale; }, set sale(v) { sale = v; }, get dims() { return [w, h, D]; }, get T() { return T; },
      liberer: () => { if (mort) return; mort = true; vider(); jetables.forEach(([t, o]) => g['delete' + t](o)); [PV, PL, PF, PC].forEach(p => g.deleteProgram(p.p)); g.deleteVertexArray(vide); const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.width = cv.height = 1; }, get mort() { return mort; }
    };
  };
  window.MOTEUR = { creer, clamp, mix, lisse };
})();
