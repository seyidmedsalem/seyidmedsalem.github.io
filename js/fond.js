/* Accueil : la lumière liquide, derrière toute la page.
   C'est la matière du terminal (trois rideaux de lumière, voir « fond » plus bas), sortie de sa fenêtre et étendue à l'écran entier.
   Une seule toile fixe, une seule boucle. verre.js redessine la même fonction, avec les mêmes réglages, à travers sa plaque de verre :
   la vague qui passe derrière la fenêtre est donc exactement celle de la page.
   Chaque section donne des repères (force, côté du texte à garder sombre, centre, pente) ; on glisse de l'un à l'autre avec le défilement. */
(() => {
  const A = window.APP, root = document.documentElement, cv = document.getElementById('fond'); if (!A || !cv) return;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, doux = x => x * x * (3 - 2 * x);
  const calme = matchMedia('(prefers-reduced-motion:reduce)'), live = () => A.motion() && !calme.matches, petit = () => innerWidth <= 860, rtl = () => document.dir === 'rtl', clair = () => root.dataset.theme === 'lunar';

  /* ================= la matière, partagée avec verre.js =================
     p : position dans la fenêtre du navigateur, en pixels CSS ; s : flou (0 net, 1 vu à travers le verre).
     Z : sept rangées de l'écran, de haut en bas (force, reflets, ombre à gauche, ombre à droite) ; E : les bords de ces ombres. */
  const LIGNES = 7, GLSL = `uniform vec2 S;uniform float T,L;uniform vec4 Z[${LIGNES}],E[${LIGNES}],G,Od[2];uniform vec2 F;
  float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec3 fond(vec2 p,float s){
    /* les ondes : un anneau de verre liquide qui s'élargit. Il courbe ce qui est derrière lui, et sa crête prend la lumière (Od : centre, rayon, force) */
    float on=0.,oc=0.;for(int i=0;i<2;i++)if(Od[i].w>.002){vec2 k=p-Od[i].xy;float r=length(k)+.5,d=(r-Od[i].z)/(26.+Od[i].z*.07),a=Od[i].w*exp(-d*d);p-=k/r*a*d*(54.+Od[i].z*.10);on+=a*(.55-.45*d);oc+=Od[i].w*exp(-pow(d-.42,2.)*mix(46.,12.,s));}
    float y=clamp(p.y/S.y,0.,1.)*${LIGNES - 1}.;vec4 z=vec4(0.),e=vec4(0.);
    for(int i=0;i<${LIGNES};i++){float w=max(0.,1.-abs(y-float(i)));w*=w*(3.-2.*w);z+=Z[i]*w;e+=E[i]*w;}
    float x=p.x/S.x,I=z.x*mix(1.,smoothstep(e.x,e.y,x),z.z)*mix(1.,1.-smoothstep(e.z,e.w,x),z.w);
    vec2 u=(p-G.xy)/clamp(min(S.y,S.x*1.35),300.,760.);float ca=cos(G.z),sa=sin(G.z);u=vec2(ca*u.x+sa*u.y,ca*u.y-sa*u.x);
    /* la matière n'est pas plane : une lente lente la creuse et la gonfle */
    u+=.050*G.w*vec2(sin(u.y*2.3+T*.113+1.1),sin(u.x*1.9-T*.087)+.5*sin(u.x*4.1+u.y*2.+T*.141));
    float b=0.,c=0.,h=u.x+F.x;
    /* trois rideaux à trois profondeurs : longue houle (30 à 37 s), ondulation (18 à 23 s), reflets (9 à 13 s) */
    for(int i=0;i<3;i++){float f=float(i),r=1.-f*.24;
      float d=u.y-((f-1.)*.30+.05+G.w*(.20*sin(h*(1.25+.3*f)+f*2.2+T*.021+.85*sin(T*(.170+.019*f)+f*1.7))+.085*sin(h*2.7+f*4.1-T*.030+.70*sin(T*(.272+.036*f)+f*2.9))));
      float w=mix(.15,.27,s)+.05*sin(h*1.9+f*1.3+T*.312),bas=d>0.?w*1.9:w*.62;
      b+=exp(-d*d/(bas*bas))*(.55+.45*sin(h*1.15+f*2.6+.9*sin(T*.193+f)))*r*.62;
      float k=mix(.010,.055,s)*(1.+f*.7);c+=exp(-d*d/(k*k))*(.35+.65*pow(max(sin(h*1.45+f*2.+1.1*sin(T*(.500+.09*f)+f)),0.),3.))*r*mix(1.,.42,s);
      /* l'épaisseur du verre : une seconde arête, plus faible, juste sous la première */
      float g=d-.034-.012*f;c+=exp(-g*g/(k*k*3.2))*.20*(.5+.5*sin(h*1.45+f*2.6-T*.21))*r*mix(1.,.3,s);}
    float v=length(u*vec2(.62,1.));b*=1.-.42*smoothstep(.45,1.15,v)-.50*smoothstep(1.,2.1,v);c*=z.y*(1.-.85*smoothstep(.7,1.8,v));
    vec3 n=mix(vec3(.0196),vec3(.014,.019,.036),min(I*1.6,1.))+I*(vec3(.030,.155,.62)*b+vec3(.10,.30,.52)*b*b*.42+vec3(.80,.90,1.)*c*.50);
    /* là où il y a du texte (reflets < 1), la clarté est bornée en douceur : un reflet peut passer sous un mot sans le gêner */
    float l=dot(n*n,vec3(.2126,.7152,.0722)),m=mix(.027,.60,smoothstep(.90,1.,z.y));n*=sqrt(m*(1.-exp(-l/m))/max(l,1e-5));
    n+=vec3(.020,.105,.42)*max(on,0.)+vec3(.62,.80,1.)*oc*.42;
    float J=min(I*(1.+1.05*max(1.-I,0.)),1.15);
    vec3 j=mix(mix(vec3(1.),vec3(.948,.963,.988),min(J*1.3,1.)),vec3(.545,.735,.985),clamp(b*.80*J,0.,1.));j=mix(j,vec3(1.),clamp(c*.85,0.,1.)*min(J*1.6,1.));
    j-=vec3(.30,.19,.045)*max(on,0.)+vec3(.46,.26,.02)*oc*.55;
    return mix(n,max(j,0.),L);}`;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', FS = `precision highp float;uniform float D;${GLSL}
  void main(){vec2 p=gl_FragCoord.xy/D;p.y=S.y-p.y;gl_FragColor=vec4(fond(p,0.)+(ha(gl_FragCoord.xy*.013+fract(T))-.5)/190.,1.);}`;
  const NOMS = ['S', 'T', 'L', 'Z', 'E', 'G', 'F', 'Od'];
  const programme = (g, vs, fs, noms) => { const p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); }); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || 'contexte perdu'); g.useProgram(p); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); const u = {}; [...NOMS, ...noms].forEach(k => { u[k] = g.getUniformLocation(p, k); }); return u; };
  const Z = new Float32Array(LIGNES * 4), E = new Float32Array(LIGNES * 4), G = new Float32Array(4), F2 = new Float32Array(2), O = new Float32Array(8);
  const regler = (g, u) => { g.uniform2f(u.S, W, H); g.uniform1f(u.T, T); g.uniform1f(u.L, clair() ? 1 : 0); g.uniform4fv(u.Z, Z); g.uniform4fv(u.E, E); g.uniform4fv(u.G, G); g.uniform2fv(u.F, F2); g.uniform4fv(u.Od, O); };

  /* ================= la partition : ce que devient la lumière, du haut au bas de la page =================
     Un repère = [y, force, reflets, ombre g., ombre d., bord g. 0, 1, bord d. 0, 1, centre x, centre y, pente, ampleur] ; y en pixels du document. */
  /* Safari sur iPhone et iPad coupe toute couche fixe au bord de ses barres : la lumière s'y éteint en douceur, sans ligne visible */
  const IOS = !!(window.CSS && CSS.supports('-webkit-touch-callout', 'none'));
  let W = innerWidth, H = innerHeight, R = [], zones = {}, long = 1;
  const rep = (y, i, o = {}) => [y, i, o.r ?? .8, o.g ?? 0, o.d ?? 0, ...(o.bg || [.26, .58]), ...(o.bd || [.42, .74]), o.x ?? .5, o.y ?? .5, o.a ?? 0, o.m ?? 1];
  const boite = e => { if (typeof e === 'string') e = $(e); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left / W, y: r.top + scrollY, w: r.width / W, h: r.height, d: r.right / W, b: r.bottom + scrollY } : null; };
  /* le côté où se trouve le texte reste sombre ; la lumière commence où il finit */
  const cote = (r, k = .9, av = .13, ap = .12) => { if (!r || petit() || r.w > .8) return {}; return r.x + r.w / 2 < .5 ? { g: k, bg: [r.d - av, r.d + ap] } : { d: k, bd: [r.x - ap, r.x + av] }; };
  const lire = () => {
    W = root.clientWidth || innerWidth; H = innerHeight; R = []; const p = petit(), s = rtl() ? -1 : 1, X = x => rtl() ? 1 - x : x, T0 = (e, f = 0) => { const r = boite(e); return r ? r.y + r.h * f : null; }, m = (y, i, o) => { if (y != null) R.push(rep(y, i, o)); };
    /* accueil : la vague passe derrière la sphère ; au téléphone, elle reste au-dessus du nom */
    const o = boite('#accueil'), sp = boite('#sph'), sx = sp && sp.w > .1 ? sp.x + sp.w / 2 : p ? .5 : X(.735);
    if (o) if (p) { const sy = sp ? (sp.y + sp.h / 2 - o.y) / H : .24, t = (boite('#nom-h') || { y: o.y + H * .47 }).y; m(o.y, .40, { x: .5, y: sy, a: -.30 * s, m: .8, r: 1 }); m(t - 60, .40, { x: .5, y: sy, a: -.30 * s, m: .8, r: 1 }); m(t + 110, .10, { x: .5, y: sy + .06, a: -.26 * s, m: .8, r: .4 }); m(o.b - 30, .09, { x: .5, y: .5, a: -.1 * s, r: .4 }); }
      else { const c = { ...cote(boite('.ouv .lead'), .94, .10, .24), x: sx, y: .52, a: -.34 * s, m: 1.1, r: 1 }; m(o.y, .64, c); m(o.y + o.h * .72, .64, c); m(o.b, .50, { ...c, g: c.g ? .55 : 0, d: c.d ? .55 : 0, x: .5, y: .5 }); }
    /* à propos : une lueur basse sous la carte */
    const ap = boite('#about'), ca = boite('#carte'); if (ap && ca) { const c = { ...cote(boite('.ap-in'), .9), x: ca.x + ca.w / 2, y: .5, a: .55 * s, m: .8, r: .7 }; if (p) { m(ap.y + ap.h * .1, .07, { ...c, r: .3 }); m(ca.y + ca.h * .5, .24, c); m(ca.b, .15, c); } else { m(ca.y + ca.h * .3, .25, c); m(ca.y + ca.h * .75, .23, c); } }
    /* projets : un peu plus présente du côté de l'aperçu */
    const pi = boite('.pi-g'), pv = boite('.pi-v'); if (pi) { const c = pv ? { ...cote(boite('.pi-l'), .86, .08, .10), x: pv.x + pv.w / 2, y: .46, a: -.42 * s, m: 1.05, r: .9 } : { g: 0, x: .7, y: .4, a: -.3 * s, r: .35 }; m(pi.y - 90, pv ? .30 : .16, c); m(pi.y + pi.h * .5, pv ? .42 : .13, c); m(pi.b, pv ? .30 : .13, c); }
    $$('.pj').forEach((e, n) => { const r = boite(e), t = boite(e.querySelector('.pj-t')), v = boite(e.querySelector('.pj-v')); if (!r) return; const c = { ...cote(t, .85), x: v && v.w < .8 ? v.x + v.w / 2 : .5, y: .5, a: (n % 2 ? .34 : -.30) * s, m: 1, r: .9 }; m(p && v ? v.y + v.h * .5 : r.y + r.h * .5, p ? .24 : .32, c); if (p && t) m(t.y + t.h * .4, .11, { ...c, r: .3 }); });
    /* expertises, compétences : ondulations fines */
    const xs = boite('.sav-s'), xe = boite('#expertises'); if (xs && xe) { const c = { ...cote(boite('.sav-l'), .88), x: xs.x + xs.w / 2, y: .52, a: .26 * s, m: 1.2, r: .9 }; m(xs.y + xs.h * .15, .31, c); m(xs.y + xs.h * .85, .31, c); if (p) m((boite('.sav-l') || xe).y + 60, .11, { ...c, r: .3 }); }
    const sk = boite('#systeme'); if (sk) { const c = { x: X(.60), y: .5, a: -.22 * s, m: 1.25, r: .8 }; m(sk.y + sk.h * .2, p ? .14 : .20, c); m(sk.y + sk.h * .8, p ? .14 : .21, c); }
    /* parcours : on respire, presque noir */
    const ci = boite('.cir') || boite('#his'); if (ci) { const c = { x: X(.74), y: .55, a: .75 * s, m: .55, r: .35 }; m(ci.y + ci.h * .12, .10, c); m(ci.y + ci.h * .85, .09, c); }
    /* laboratoire : la lumière monte jusqu'au terminal, où elle est entière */
    const lb = boite('#lab'), fr = boite('.lab-s'), li = boite('.lab-l'); if (lb && fr) { const g = !p && li && li.w < .5, c = { ...(g ? (rtl() ? { d: .97, bd: [fr.x + fr.w - .10, li.x + .11] } : { g: .97, bg: [li.d - .11, fr.x + .10] }) : {}), x: fr.x + fr.w / 2, y: .5, a: 0, m: 1, r: 1 }; m(lb.y, .20, { ...c, a: .2 * s, r: .6 }); m(fr.y - (p ? 30 : 10), .85, c); m(fr.y + fr.h * .28, 1.18, c); m(fr.y + fr.h * .80, 1.18, c); m(fr.b + 80, .55, c); m(lb.b, .18, { ...c, a: -.15 * s, g: 0, d: 0, r: .6 }); zones.lab = c; }
    /* empreintes : la lumière passe sous la plaque de verre */
    const vg = boite('.vc-g'); if (vg) { const c = { x: X(.36), y: .46, a: .16 * s, m: 1.1, r: 1 }; m(vg.y - (p ? 120 : 160), .16, { ...c, r: .5 }); m(vg.y + vg.h * .18, p ? .46 : .60, c); m(vg.y + vg.h * .75, p ? .22 : .42, c); m(vg.b + 70, .20, { ...c, a: -.12 * s, r: .5 }); }
    /* contact : une dernière grande vague sous le formulaire, puis le noir du début */
    const cx = boite('#contact'), si = boite('#signature') || boite('footer'); if (cx) { const c = { x: X(.70), y: .62, a: -.34 * s, m: 1.1, r: .9 }; m(cx.y + cx.h * .25, .13, { ...c, r: .5 }); const fo = boite('#form'), fb = fo ? fo.b : cx.b - 80; m(fb - 150, p ? .13 : .17, c); m(Math.max(fb + 50, cx.b - 10), p ? .34 : .50, c); if (si) m(si.y + si.h * .45, .16, c); }
    long = document.documentElement.scrollHeight; m(long - 40, .015, { x: X(.70), y: .7, a: -.34 * s, r: .2 });
    R.sort((a, b) => a[0] - b[0]); if (!R.length) R = [rep(0, .2)];
    zones.projets = [boite('.pi'), pv]; zones.expertises = [xe]; zones.competences = [boite('#competences')];
  };
  const tampon = new Float32Array(13), en = y => { let i = 0; while (i < R.length - 1 && R[i + 1][0] <= y) i++; const a = R[i], b = R[Math.min(R.length - 1, i + 1)], k = b[0] > a[0] ? doux(clamp((y - a[0]) / (b[0] - a[0]))) : 0; for (let n = 1; n < 13; n++) tampon[n] = mix(a[n], b[n], k); return tampon; };

  /* ce que le visiteur choisit (projet, domaine, technologie) déplace un peu la lumière de cette section */
  const envie = { projets: [0, 0, 0], expertises: [0, 0, 0], competences: [0, 0, 0] }, va = [0, 0, 0];
  const vers = (z, dx = 0, dy = 0, da = 0) => { if (envie[z]) { envie[z] = [dx, dy, da]; vif = performance.now(); reveil(); } };
  const poids = (z, y) => { const r = zones[z] && zones[z][0]; return r ? clamp((y - r.y + H * .25) / (H * .3)) * clamp((r.b + H * .1 - y) / (H * .3)) : 0; };

  /* ================= la boucle, la seule ================= */
  let gl = null, U = null, D = 1, q = 1, T = 40, raf = 0, last = 0, ys = scrollY, vif = 0, saut = false, lent = 0, tx = 0, ty = 0, px = 0, py = 0, plein = 0, pleinT = 0, force = 0; const abonnes = [];
  /* une onde part d'un point de l'écran ; deux au plus à la fois. La plus ancienne cède sa place */
  const ondes = [null, null], onde = (x, y, f = .3, d = 1500, r = 0) => { if (!live()) return; const i = !ondes[0] ? 0 : !ondes[1] ? 1 : ondes[0].n < ondes[1].n ? 0 : 1; ondes[i] = { x, y, f, d, n: performance.now(), r: r || Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.12 }; vif = performance.now(); reveil(); };
  const avancer = n => ondes.forEach((o, i) => { const k = o ? (n - o.n) / o.d : 1; if (k >= 1) { ondes[i] = null; O[i * 4 + 3] = 0; return; } vif = n; O[i * 4] = o.x; O[i * 4 + 1] = o.y; O[i * 4 + 2] = o.r * (1 - Math.pow(1 - k, 1.7)); O[i * 4 + 3] = o.f * clamp(k * 9) * Math.pow(1 - k, 1.25); });
  let aube = 1;   /* l'introduction part du noir (du blanc en clair) et laisse la lumière monter */
  const composer = dt => {
    const a = live(), but = scrollY; ys = a && Math.abs(but - ys) < H * 3 ? ys + (but - ys) * (1 - Math.exp(-dt * 14)) : but; if (Math.abs(but - ys) < .3) ys = but;
    plein += (pleinT - plein) * (a ? 1 - Math.exp(-dt * 9) : 1);
    for (let i = 0; i < LIGNES; i++) { const e = en(ys + H * i / (LIGNES - 1)); Z[i * 4] = mix(e[1] * (IOS && (!i || i === LIGNES - 1) ? 0 : 1) * aube, 1, plein); Z[i * 4 + 1] = mix(e[2], 1, plein); Z[i * 4 + 2] = e[3] * (1 - plein); Z[i * 4 + 3] = e[4] * (1 - plein); for (let n = 0; n < 4; n++) E[i * 4 + n] = e[5 + n]; }
    const yc = ys + H * .5, c = en(yc); force = c[1]; let gx = c[9], gy = c[10], ga = c[11], gm = c[12];
    if (!a) { gx = mix(.6, c[9], .35); gy = .5; ga = -.12; gm = 1; }   /* animations réduites : la lumière change de force, jamais de place */
    else { let ex = 0, ey = 0, ea = 0; for (const z in envie) { const w = poids(z, yc); ex += envie[z][0] * w; ey += envie[z][1] * w; ea += envie[z][2] * w; } const k = 1 - Math.exp(-dt * 2.1); va[0] += (ex - va[0]) * k; va[1] += (ey - va[1]) * k; va[2] += (ea - va[2]) * k; gx += va[0]; gy += va[1]; ga += va[2]; px += (tx - px) * (1 - Math.exp(-dt * 2.6)); py += (ty - py) * (1 - Math.exp(-dt * 2.6)); }
    G[0] = mix(gx, .5, plein) * W + px * 16; G[1] = mix(gy, .5, plein) * H + py * 11; G[2] = mix(ga, 0, plein); G[3] = gm; F2[0] = a ? ys * .00042 : 0;
  };
  const taille = () => { const r = petit() || A.quality === 'eco' ? .55 : A.quality === 'high' ? .80 : .66; D = r * q; const w = Math.max(2, Math.round(W * D)), h = Math.max(2, Math.round(H * D)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  const dessiner = () => { if (!gl || pleinT && plein > .995) return; gl.viewport(0, 0, cv.width, cv.height); regler(gl, U); gl.uniform1f(U.D, cv.height / H); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const boucle = n => {
    raf = 0; if (document.hidden) return; const ms = n - last; last = n; const dt = Math.min(.05, ms / 1000), a = live(); if (a) T += dt;
    const bouge = Math.abs(scrollY - ys) > .5 || n - vif < 900 || Math.abs(plein - pleinT) > .002; saut = !saut; avancer(n); const oui = bouge || saut || !a; composer(dt);
    if (oui && !root.classList.contains('mx-on')) dessiner(); else if (!gl) cv.style.opacity = clamp(force * 2.2, .12, 1).toFixed(2);
    let encore = false; for (const f of abonnes) encore = f(n, dt, oui) || encore;
    /* trop lent plusieurs images de suite pendant un mouvement : définition plus basse, jamais moins de la moitié */
    if (bouge && a && ms > 25 && ms < 180) { if (++lent > 40 && q > .5) { lent = 0; q *= .78; taille(); } } else lent = Math.max(0, lent - .4);
    if (a || encore || Math.abs(plein - pleinT) > .002) raf = requestAnimationFrame(boucle);
  };
  const reveil = () => { if (!raf && !document.hidden) { last = performance.now() - 16; raf = requestAnimationFrame(boucle); } };
  const allumer = () => { try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!gl) throw 0; U = programme(gl, VS, FS, ['D']); root.classList.remove('fond-css'); cv.style.opacity = ''; } catch (e) { if (e) console.warn('fond : repli sans WebGL', e.message || ''); gl = null; root.classList.add('fond-css'); } };
  let mt = 0; const relire = () => { clearTimeout(mt); mt = setTimeout(() => { lire(); taille(); composer(.016); dessiner(); dispatchEvent(new Event('fond:plan')); reveil(); }, 60); };

  addEventListener('scroll', () => { vif = performance.now(); reveil(); }, { passive: true });
  addEventListener('resize', () => { W = root.clientWidth || innerWidth; H = innerHeight; taille(); composer(.016); dessiner(); relire(); }, { passive: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  /* le thème change avec le reste de la page, dans la même image ; le temps continue, rien ne repart de zéro */
  addEventListener('themechange', () => { dessiner(); for (const f of abonnes) f(performance.now(), 0, true); reveil(); }); document.addEventListener('visibilitychange', reveil);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; root.classList.add('fond-css'); }); cv.addEventListener('webglcontextrestored', () => { allumer(); taille(); dessiner(); });
  /* la page change de hauteur (détail ouvert, langue, polices) : on relit les places, une fois, hors de la boucle */
  new ResizeObserver(relire).observe($('#main')); A.onLang(relire); addEventListener('load', () => { relire(); setTimeout(relire, 900); }); if (calme.addEventListener) calme.addEventListener('change', reveil);

  window.FOND = { GLSL, onde, aube: v => { aube = v; vif = performance.now(); reveil(); }, programme, regler, vers, sur: f => { abonnes.push(f); }, reveil, plein: on => { pleinT = on ? 1 : 0; reveil(); }, get T() { return T; }, set T(v) { T = v; }, get gl() { return !!gl; }, get qualite() { return q; }, get plan() { return R; }, get etat() { return { force, Z: [...Z], G: [...G] }; } };
  lire(); allumer(); taille(); composer(.016); dessiner(); reveil();
})();
