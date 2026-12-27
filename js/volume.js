/* Appareils en vrai volume : un téléphone et une montre modelés ici, éclairés comme en studio, en WebGL et sans bibliothèque.
   Les écrans sont les vraies captures des applications. Le contexte graphique est créé à l'arrivée à l'écran et rendu à la sortie. */
(() => {
  const PI = Math.PI, TAU = PI * 2, H = 1399 / 640, D = 1900;
  /* ---------- géométrie : l'écran mesure 1 de large ---------- */
  const rr = (w, h, r, n = 11) => { const o = []; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], q) => { for (let i = 0; i <= n; i++) { const a = (q + i / n) * PI / 2, c = Math.cos(a), s = Math.sin(a); o.push([sx * (w / 2 - r) + c * r, sy * (h / 2 - r) + s * r, c, s]); } }); return o; };
  const maker = () => {
    const V = [], id = (x, y, z) => [x, y, z];
    const put = (p, n, u, m, M, N) => { V.push(...M(...p), ...N(...n), u[0], u[1], m); };
    /* tranche : contour × profil [retrait, z, normale radiale, normale z] */
    const wall = (o, pr, m, M = id, N = M === id ? id : M.n) => { for (let j = 0; j < pr.length - 1; j++) for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length], q = (c, f) => [[c[0] - c[2] * f[0], c[1] - c[3] * f[0], f[1]], [c[2] * f[2], c[3] * f[2], f[3]], [c[1], c[0]]], P = [q(a, pr[j]), q(b, pr[j]), q(b, pr[j + 1]), q(a, pr[j + 1])]; [0, 1, 2, 0, 2, 3].forEach(k => put(...P[k], m, M, N)); } };
    /* face plate */
    const face = (o, inset, z, s, m, uv = (x, y) => [x, y], M = id, N = M === id ? id : M.n, c = [0, 0]) => { for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; [[c[0], c[1]], [a[0] - a[2] * inset, a[1] - a[3] * inset], [b[0] - b[2] * inset, b[1] - b[3] * inset]].forEach(p => put([p[0], p[1], z], [0, 0, s], uv(p[0], p[1]), m, M, N)); } };
    return { V, wall, face };
  };
  const bevel = (t, e, n = 4) => { const p = []; for (let i = 0; i <= n; i++) { const a = PI / 2 * (1 - i / n); p.push([e * (1 - Math.cos(a)), t / 2 - e + e * Math.sin(a), Math.cos(a), Math.sin(a)]); } for (let i = 0; i <= n; i++) { const a = -PI / 2 * i / n; p.push([e * (1 - Math.cos(a)), -t / 2 + e + e * Math.sin(a), Math.cos(a), Math.sin(a)]); } return p; };
  const move = (x, y, z) => { const f = (a, b, c) => [a + x, b + y, c + z]; f.n = (a, b, c) => [a, b, c]; return f; };
  const side = (s, x, y, z = 0) => { const f = (a, b, c) => [s * (x + c), b + y, a + z]; f.n = (a, b, c) => [s * c, b, a]; return f; };   /* posé sur la tranche */
  const back = (x, y, z) => { const f = (a, b, c) => [a + x, b + y, z - c]; f.n = (a, b, c) => [a, b, -c]; return f; };
  const phone = () => {
    const g = maker(), b = .036, t = .118, w = 1 + 2 * b, h = H + 2 * b, o = rr(w, h, .182), e = .017;
    g.wall(o, bevel(t, e), 0); g.face(o, e, t / 2, 1, 1); g.face(o, e, -t / 2, -1, 3);
    g.face(rr(1, H, .15), 0, t / 2 + .002, 1, 2, (x, y) => [x + .5, .5 - y / H]);
    [[-1, H * .30, .085], [-1, H * .205, .15], [-1, H * .115, .15], [1, H * .19, .25]].forEach(([s, y, l]) => { const m = side(s, w / 2, y), q = rr(.046, l, .022, 5); g.wall(q, [[.004, .013, .5, .86], [0, .009, 1, 0], [0, -.004, 1, 0]], 0, m); g.face(q, .004, .013, 1, 0, undefined, m); });
    /* dos : plateau et trois objectifs */
    const pl = back(.0, h / 2 - .29, -t / 2), po = rr(w - .1, .45, .15); g.wall(po, [[.02, .038, 0, 1], [.006, .032, .7, .7], [0, .018, 1, 0], [0, -.01, 1, 0]], 3, pl); g.face(po, .02, .038, 1, 3, undefined, pl);
    [[.3, .1], [.3, -.1], [.12, 0]].forEach(([x, y]) => { const m = back(x, h / 2 - .29 + y, -t / 2 - .038), c = rr(.186, .186, .093, 9); g.wall(c, [[.012, .034, 0, 1], [.003, .03, .7, .7], [0, .022, 1, 0], [0, -.005, 1, 0]], 0, m); g.face(c, .012, .031, 1, 4, (a, d) => [a / .081, d / .081], m); });
    /* l'île se dessine en dernier : une capture qui montre la vraie Dynamic Island en direct s'en passe */
    const n = g.V.length / 9;
    g.face(rr(.275, .08, .04), 0, t / 2 + .004, 1, 1, undefined, move(0, H / 2 - .077, 0), undefined);
    const f = new Float32Array(g.V); f.nu = n; return f;
  };
  const watch = () => {
    const g = maker(), b = .06, t = .3, a = .83, h = 1 / a, w = 1 + 2 * b, bh = h + 2 * b, o = rr(w, bh, .34, 14), e = .1;
    g.wall(o, bevel(t, e, 7), 0); g.face(o, e, t / 2, 1, 1); g.face(o, .06, t / 2 - .012, 1, 1); g.face(o, e, -t / 2, -1, 3);
    g.face(rr(1, h, .27, 14), .035, t / 2 + .004, 1, 2, (x, y) => [x / .93 + .5, .5 - y / (h - .07)]);
    const cr = side(1, w / 2, .2), cc = rr(.2, .2, .1, 9); g.wall(cc, [[.012, .07, .3, .95], [0, .058, 1, 0], [0, -.02, 1, 0]], 0, cr); g.face(cc, .012, .07, 1, 0, undefined, cr);
    const sb = side(1, w / 2, -.2), so = rr(.075, .3, .036, 5); g.wall(so, [[.006, .02, .5, .86], [0, .014, 1, 0], [0, -.01, 1, 0]], 0, sb); g.face(so, .006, .02, 1, 0, undefined, sb);
    /* bracelet : une section arrondie qui suit une courbe vers l'arrière */
    [1, -1].forEach(s => { const N = 16, ring = []; for (let i = 0; i <= N; i++) { const k = i / N, an = k * 1.62, R = .62, y = bh / 2 - .05 + Math.sin(an) * R, z = -.02 - (1 - Math.cos(an)) * R, wd = .86 - k * .14; ring.push(rr(wd, .085, .04, 4).map(c => [[c[0], s * (y + c[1] * Math.sin(an)), z + c[1] * Math.cos(an)], [c[2], s * c[3] * Math.sin(an), c[3] * Math.cos(an)], [k, 0]])); } for (let i = 0; i < N; i++) for (let j = 0; j < ring[0].length; j++) { const n = (j + 1) % ring[0].length, P = [ring[i][j], ring[i][n], ring[i + 1][n], ring[i + 1][j]]; [0, 1, 2, 0, 2, 3].forEach(k => g.V.push(...P[k][0], ...P[k][1], ...P[k][2], 5)); } });
    return new Float32Array(g.V);
  };
  let MESH; const mesh = () => MESH || (MESH = { phone: phone(), watch: watch() });

  /* ---------- lumière : deux grandes boîtes verticales, une au-dessus ---------- */
  const TR = `uniform mat3 R;uniform vec3 T;uniform float S;uniform vec2 V;const float D=${D}.,A=${D - 1100}.,B=${D + 1500}.;vec4 cam(vec3 p){float d=D-p.z;return vec4(p.x*2.*D/V.x,p.y*2.*D/V.y,(B+A)/(B-A)*d-2.*A*B/(B-A),d);}`;
  const VS = `attribute vec3 p,q;attribute vec2 a;attribute float b;varying vec3 n,e;varying vec2 u;varying float m;${TR}void main(){vec3 w=R*(p*S)+T;n=R*q;e=vec3(0.,0.,D)-w;u=a;m=b;gl_Position=cam(w);}`;
  const FS = `precision highp float;varying vec3 n,e;varying vec2 u;varying float m;uniform sampler2D t;uniform vec2 l;uniform float K;
  float st(float x,float c,float w){float d=(x-c)/w;return exp(-d*d);}
  float env(vec3 r,float s){float x=r.x+l.x*.22,y=r.y-l.y*.18;return .09+.10*y+.05*r.z+1.3*st(x,-.6,.15+s)*smoothstep(-.9-s,.2,y+.2)+.95*st(x,.84,.11+s)*smoothstep(-.9-s,.3,y+.25)+.95*smoothstep(.5-s,1.,y);}
  void main(){vec3 N=normalize(n),E=normalize(e),R=reflect(-E,N),c;float f=pow(1.-max(dot(N,E),0.),5.),v;
    if(m<.5){v=env(R,.09);c=vec3(.79,.80,.83)*(v*.95+.085)+f*.22;float y=abs(abs(u.x)-.9);c*=mix(.62,1.,smoothstep(.004,.008,y));}
    else if(m<1.5){c=vec3(.008)+env(R,.02)*(.03+.55*f);}
    else if(m<2.5){c=texture2D(t,u).rgb;c=c*(1.-.35*f)+env(R,.05)*(.045+.5*f);}
    else if(m<3.5){v=env(R,.42);c=vec3(.37,.375,.39)*(v*.62+.30*max(dot(N,normalize(vec3(-.35,.6,.7))),0.)+.10)+f*.12;}
    else if(m<4.5){float r=length(u);c=vec3(.012)+env(R,.03)*.10+vec3(.12,.15,.20)*st(r,.66,.05)+vec3(.10,.12,.17)*smoothstep(.46,.1,r)+.5*st(length(u-vec2(-.26,.28)),0.,.10);}
    else{v=env(R,.5);c=vec3(.125,.127,.135)*(.45+v)*(1.-.55*u.x)+f*.05;}
    gl_FragColor=vec4(c*K,K);}`;
  const VO = `attribute vec2 p;varying vec2 u;uniform vec2 Z;${TR}void main(){u=p*Z;gl_Position=cam(R*vec3(u*S,0.)+T);}`;
  const FO = `precision highp float;varying vec2 u;uniform vec2 Y;uniform float K;void main(){vec2 d=abs(u)-Y+.2;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-.2,a=smoothstep(.42,-.16,s);gl_FragColor=vec4(0.,0.,0.,a*a*K);}`;
  const ok = (() => { try { const c = document.createElement('canvas'), g = c.getContext('webgl'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); return true; } catch (e) { return false; } })();

  const rot = (x, y, z) => { const cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(z), sz = Math.sin(z), a = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]], r = [a[0].map((v, i) => cz * v - sz * a[1][i]), a[0].map((v, i) => sz * v + cz * a[1][i]), a[2]]; return new Float32Array([r[0][0], r[1][0], r[2][0], r[0][1], r[1][1], r[2][1], r[0][2], r[1][2], r[2][2]]); };

  /* items : { kind, img, paint?(ctx,w,h,img), el, at() → {x,y,w,rx,ry,rz,z} en pixels depuis le centre du canvas } */
  const stage = (host, items, o = {}) => {
    let cv, gl, P, Q, buf, tex, sig = '';
    const build = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; };
    const vbo = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return { b, n: d.length / 9, nu: d.nu }; };
    const load = (it, i) => { const go = () => { if (!gl) return; const big = it.el.clientWidth * Math.min(devicePixelRatio, 2) > 400, w = big ? 1024 : 512, h = it.kind === 'watch' ? w : w * 2, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; it.paint ? it.paint(x, w, h, it.img) : x.drawImage(it.img, 0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); sig = ''; o.ready && o.ready(); };
      gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([12, 12, 13])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      if (it.img.complete && it.img.naturalWidth) go(); else { it.img.loading = 'eager'; it.img.addEventListener('load', go, { once: true }); } };
    const open = () => { if (gl || !ok) return !!gl; cv = document.createElement('canvas'); cv.className = 'vol-c'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
      try { gl = cv.getContext('webgl', { alpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); P = build(VS, FS); Q = build(VO, FO); const M = mesh(); buf = { phone: vbo(M.phone), watch: vbo(M.watch), q: vbo(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])) }; tex = items.map(() => gl.createTexture()); } catch (e) { close(); host.classList.remove('vol'); return false; }
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (gl) { gl = null; cv.remove(); host.classList.remove('vol'); } }); host.classList.add('vol'); items.forEach(load); sig = ''; return true; };
    const close = () => { if (!gl) { cv && cv.remove(); cv = null; return; } const g = gl; gl = null; if (buf) Object.values(buf).forEach(b => g.deleteBuffer(b.b)); tex && tex.forEach(x => g.deleteTexture(x)); P && g.deleteProgram(P.p); Q && g.deleteProgram(Q.p); const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); cv.remove(); cv = null; };
    const draw = (lx = 0, ly = 0, pale = false) => {
      if (!gl) return; const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      const box = cv.getBoundingClientRect(), list = items.map((it, i) => { const r = it.el.getBoundingClientRect(), a = it.at({ x: r.left + r.width / 2 - box.left - w / 2, y: h / 2 - (r.top + r.height / 2 - box.top), w: it.el.offsetWidth, r, box }); return { ...a, i, it }; }).filter(a => a.w > 0).sort((a, b) => (a.z || 0) - (b.z || 0));
      const s = [w, h, d, pale, lx.toFixed(2), ly.toFixed(2), ...list.map(a => [a.x, a.y, a.w, a.z || 0].map(v => v.toFixed(1)) + [a.rx, a.ry, a.rz || 0].map(v => v.toFixed(3)))].join(); if (s === sig) return; sig = s;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      list.forEach(a => {
        const M = rot(a.rx, a.ry, a.rz || 0), wt = a.it.kind === 'watch', common = q => { gl.useProgram(q.p); gl.uniformMatrix3fv(q.u.R, false, M); gl.uniform2f(q.u.V, w, h); gl.uniform1f(q.u.S, a.w); };
        common(Q); gl.uniform3f(Q.u.T, a.x + a.w * .03, a.y - a.w * .1, (a.z || 0) - a.w * .16); gl.uniform2f(Q.u.Z, 1.25, wt ? 1.4 : H / 2 + .7); gl.uniform2f(Q.u.Y, .53, wt ? .66 : H / 2 + .03); gl.uniform1f(Q.u.K, pale ? .34 : .62);
        gl.depthMask(false); gl.bindBuffer(gl.ARRAY_BUFFER, buf.q.b); gl.enableVertexAttribArray(Q.a.p); gl.vertexAttribPointer(Q.a.p, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
        common(P); gl.uniform3f(P.u.T, a.x, a.y, a.z || 0); gl.uniform2f(P.u.l, lx, ly); gl.uniform1f(P.u.K, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[a.i]); gl.uniform1i(P.u.t, 0);
        const g = buf[a.it.kind]; gl.bindBuffer(gl.ARRAY_BUFFER, g.b); [['p', 3, 0], ['q', 3, 12], ['a', 2, 24], ['b', 1, 32]].forEach(([k, n, f]) => { gl.enableVertexAttribArray(P.a[k]); gl.vertexAttribPointer(P.a[k], n, gl.FLOAT, false, 36, f); }); gl.drawArrays(gl.TRIANGLES, 0, a.it.ile ? g.nu : g.n);
      });
    };
    return { open, close, draw, reset: () => { sig = ''; }, get on() { return !!gl; } };
  };

  /* faire tourner un appareil : glisser à l'horizontale ; un geste vif fait un tour complet ; le clic reste un clic */
  const turn = (el, can) => {
    const s = { d: 0, v: 0, goal: 0, held: false }; let id = null, x0 = 0, lx = 0, lt = 0, moved = 0;
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('pointerdown', e => { if (!can() || e.button) return; id = e.pointerId; x0 = lx = e.clientX; lt = e.timeStamp; moved = 0; });
    addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - lx; moved = Math.max(moved, Math.abs(e.clientX - x0)); if (moved < 6) return; if (!s.held) { s.held = true; el.classList.add('held'); } const dt = Math.max(1, e.timeStamp - lt) / 1000; s.d += dx * .011; s.v = s.v * .6 + dx * .011 / dt * .4; lx = e.clientX; lt = e.timeStamp; }, { passive: true });
    const end = e => { if (e.pointerId !== id) return; id = null; if (s.held) { s.held = false; el.classList.remove('held'); s.v = Math.max(-16, Math.min(16, s.v)); s.goal = Math.round((s.d + s.v * .32) / TAU) * TAU; } };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);
    s.step = dt => { if (s.held || !dt) return s.d; s.v += ((s.goal - s.d) * 22 - s.v * 6.2) * dt; s.d += s.v * dt; if (Math.abs(s.goal - s.d) < .0008 && Math.abs(s.v) < .002) { s.d = s.goal = 0; s.v = 0; } return s.d; };
    return s;
  };
  window.VOL = { ok, stage, turn, H, FS, mesh, geo: { maker, rr, bevel } };   /* desert.js plante les mêmes appareils dans le sable */
})();
