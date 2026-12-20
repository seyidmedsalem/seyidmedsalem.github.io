"""Fabrique les textures de la Terre à partir des contours Natural Earth (domaine public, via world-atlas, ISC)."""
import json, sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src, out = sys.argv[1], sys.argv[2]
topo = json.load(open(src))
sx, sy = topo['transform']['scale']; tx, ty = topo['transform']['translate']
arcs = []
for a in topo['arcs']:
    x = y = 0; pts = []
    for dx, dy in a:
        x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
    arcs.append(pts)
def ring(ids):
    pts = []
    for i in ids:
        seg = arcs[i] if i >= 0 else arcs[~i][::-1]
        pts.extend(seg if not pts else seg[1:])
    return pts
geo = topo['objects']['land']
polys = []
for g in geo['geometries']:
    if g['type'] == 'Polygon': polys.append(g['arcs'])
    else: polys.extend(g['arcs'])
def mask(W, H, ss=2):
    w, h = W * ss, H * ss
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
    P = lambda p: ((p[0] + 180) / 360 * w, (90 - p[1]) / 180 * h)
    for poly in polys:
        for k, r in enumerate(poly):
            pts = ring(r); un = [pts[0]]
            for q in pts[1:]:
                lon = q[0]
                while lon - un[-1][0] > 180: lon -= 360
                while lon - un[-1][0] < -180: lon += 360
                un.append((lon, q[1]))
            for off in (-360, 0, 360):
                d.polygon([P((x + off, y)) for x, y in un], fill=255 if k == 0 else 0)
    return m.resize((W, H), Image.LANCZOS)
random.seed(7)
def noise(W, H, scales=((8, .5), (32, .3), (128, .2))):
    acc = Image.new('L', (W, H), 128)
    for s, wgt in scales:
        n = Image.effect_noise((max(2, W // s), max(2, H // s)), 64).resize((W, H), Image.BICUBIC)
        acc = Image.blend(acc, n, wgt)
    return acc
for W in (4096, 2048):
    H = W // 2
    land = mask(W, H)
    # océans : dégradé selon la latitude, plus clair près des côtes
    ocean = Image.new('RGB', (W, H))
    po = ocean.load()
    for y in range(H):
        lat = 90 - y / H * 180; f = abs(lat) / 90
        c = (int(8 + 10 * (1 - f)), int(34 + 30 * (1 - f)), int(78 + 46 * (1 - f)))
        for x in range(W): po[x, y] = c
    shelf = land.filter(ImageFilter.GaussianBlur(W / 400))
    ocean = Image.composite(Image.new('RGB', (W, H), (28, 96, 140)), ocean, shelf.point(lambda v: int(v * .55)))
    # terres : climat approximatif, transitions douces
    import numpy as np
    lat = 90 - (np.arange(H) + .5) / H * 180; lon = (np.arange(W) + .5) / W * 360 - 180
    LON, LAT = np.meshgrid(lon, lat); A = np.abs(LAT)
    ar = Image.new('L', (W, H), 0); da = ImageDraw.Draw(ar)
    E = lambda lo1, la1, lo2, la2, v=255: da.ellipse([(lo1 + 180) / 360 * W, (90 - la2) / 180 * H, (lo2 + 180) / 360 * W, (90 - la1) / 180 * H], fill=v)
    E(-17, 14, 34, 33); E(30, 13, 60, 32); E(48, 24, 72, 38, 200); E(56, 36, 112, 48, 190); E(75, 25, 76, 30, 0)
    E(113, -32, 140, -18); E(12, -30, 26, -16, 210); E(-74, -30, -66, -14, 220); E(-117, 22, -102, 36, 180); E(-70, -50, -64, -36, 160)
    arid = np.asarray(ar.filter(ImageFilter.GaussianBlur(W / 90)), float) / 255
    nz = np.asarray(noise(W, H), float) / 255 - .5
    arid = np.clip(arid * 1.25 + nz * .35, 0, 1)
    def mix(a, b, t): return a + (b - a) * t[..., None]
    trop = np.array([40, 98, 48.]); temp = np.array([84, 118, 62.]); bore = np.array([64, 92, 58.]); tund = np.array([120, 118, 100.]); sand = np.array([204, 168, 112.]); ice = np.array([232, 238, 244.])
    sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
    c = mix(np.broadcast_to(trop, (H, W, 3)), np.broadcast_to(temp, (H, W, 3)), sm(10, 26, A))
    c = mix(c, np.broadcast_to(bore, (H, W, 3)), sm(42, 56, A)); c = mix(c, np.broadcast_to(tund, (H, W, 3)), sm(60, 68, A))
    c = mix(c, np.broadcast_to(sand, (H, W, 3)), arid)
    icew = np.maximum(sm(64, 74, A), ((LON > -56) & (LON < -18) & (LAT > 60)).astype(float) * sm(59, 66, LAT))
    c = mix(c, np.broadcast_to(ice, (H, W, 3)), np.clip(icew + nz * .2 * icew, 0, 1))
    shade = 1 + nz[..., None] * .28
    ground = Image.fromarray(np.clip(c * shade, 0, 255).astype('uint8'))
    earth = Image.composite(ground, ocean, land)
    # antarctique et banquise
    earth.save(f'{out}/earth-{W}.jpg', quality=86, optimize=True, progressive=True)
    # nuages procéduraux discrets (décoratifs)
    c = noise(W, H, ((4, .45), (16, .35), (64, .2))).point(lambda v: max(0, min(255, (v - 138) * 5)))
    c = c.filter(ImageFilter.GaussianBlur(W / 1200))
    c.save(f'{out}/clouds-{W}.png', optimize=True)
    land.point(lambda v: 255 - v).save(f'{out}/spec-{W}.png', optimize=True)
    print(W, 'ok')
