#!/usr/bin/env python3
"""Bakes the maps of Earth for features/space (3d/assets/space/earth-*.webp), all our own work from public-domain Natural Earth coasts, lakes and rivers.

Source: Natural Earth (naturalearthdata.com, public domain), taken from two npm packages that carry it as TopoJSON: world-atlas 2.0.2 (Michael Bostock, ISC license; used: land-50m, no countries)
and sane-topojson 4.0.0 (Etienne Tetreault-Pinard, MIT license; used: lakes and rivers, no countries). Neither package is shipped: only what this script draws from them. Heights, climate, lamps, clouds: earthdata.py and noise.

    mkdir -p /tmp/ne && cd /tmp/ne && npm i world-atlas@2 sane-topojson@4 --ignore-scripts   (Natural Earth as TopoJSON)
    pip install numpy scipy pillow
    python3 scripts/space/earthmaps.py /tmp/ne/node_modules [land|form|light|cloud …] [--look dir]

land   color of the ground (sRGB), the sea's color kept out of it: from latitude, height, dryness and noise. No border, no label.
form   one channel: 0.5 = the shore, under it = the sea by its distance, over it = land, the higher the lighter
light  where people keep a lamp on at night    cloud  how thick the cloud is: storms, fronts, streets, decks, drawn by letting a flow stir them
Every map is a plain longitude × latitude picture, 180° west at the left edge, north up. *-1k = the light version for weak phones.
"""
import json, sys, os, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(__file__))
from earthdata import RANGES, WET, CITIES, SHALLOW
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "../../3d/assets/space")
A = sys.argv[1:]; LOOK = A[A.index("--look") + 1] if "--look" in A else None
NE = A[0]; WHAT = [a for a in A[1:] if a in ("land", "form", "light", "cloud")] or ["land", "form", "light", "cloud"]
W, H = 4096, 2048
smooth = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, k: a + (b - a) * k

# ── the sphere ──
lon = (np.arange(W) + 0.5) / W * 360 - 180; lat = 90 - (np.arange(H) + 0.5) / H * 180
LON, LAT = np.meshgrid(lon.astype(np.float32), lat.astype(np.float32))
_vol = nd.zoom(np.pad(np.random.default_rng(7).random((64, 64, 64), dtype=np.float32), 4, mode="wrap"), 4, order=3)[16:272, 16:272, 16:272]; _vol = (_vol - _vol.mean()) / _vol.std()
def noise(lo, la, f, seed=0, sz=1.0):
    """Smooth noise on the ball (no seam, no pole): mean 0, deviation 1. f = bumps along a radius."""
    a, b = np.radians(lo), np.radians(la); c = np.cos(b); s = seed * 17.31
    p = np.stack([(c * np.cos(a) * f + s) * 4, (np.sin(b) * f * sz + s * 1.7) * 4, (c * np.sin(a) * f - s * 0.6) * 4]); return nd.map_coordinates(_vol, p, order=1, mode="grid-wrap").astype(np.float32)
def fbm(lo, la, f, n=5, seed=0, gain=0.5, ridge=False, sz=1.0):
    o = np.zeros_like(lo); a = 1.0; t = 0
    for i in range(n):
        v = noise(lo, la, f, seed + i, sz); o += a * ((1 - np.abs(v) * 1.1) if ridge else v); t += a * a; a *= gain; f *= 2.03
    return o / math.sqrt(t)

# ── coasts, lakes, rivers ──
def topo(path, name):
    d = json.load(open(path)); sc, tr = d["transform"]["scale"], d["transform"]["translate"]; arcs = []
    for a in d["arcs"]:
        q = np.cumsum(np.array([p[:2] for p in a], dtype=np.float64), axis=0); arcs.append(q * sc + tr)
    def line(ix):
        o = [];
        for i in ix: p = arcs[i] if i >= 0 else arcs[~i][::-1]; o.append(p if not o else p[1:])
        return np.concatenate(o)
    G = d["objects"][name]; gs = G["geometries"] if G["type"] == "GeometryCollection" else [G]; polys, lines = [], []
    for g in gs:
        t, a = g["type"], g.get("arcs")
        if t == "Polygon": polys.append([line(r) for r in a])
        elif t == "MultiPolygon": polys += [[line(r) for r in p] for p in a]
        elif t == "LineString": lines.append(line(a))
        elif t == "MultiLineString": lines += [line(r) for r in a]
    return polys, lines
BW, BH = 8192, 4096
def px(p, w=BW, h=BH): return [((x + 180) / 360 * w, (90 - y) / 180 * h) for x, y in p]
def turns(r):
    """A ring that crosses the date line, laid out in one piece (three times, a turn apart); a ring round a pole is closed over the pole."""
    x = np.degrees(np.unwrap(np.radians(r[:, 0]))); y = r[:, 1]
    if abs(x[-1] - x[0]) > 180: e = -90 if y.mean() < 0 else 90; x = np.concatenate([x, [x[-1], x[0]]]); y = np.concatenate([y, [e, e]])
    return [np.stack([x + k, y], 1) for k in (-360, 0, 360)]
def raster():
    im = Image.new("L", (BW, BH), 0); d = ImageDraw.Draw(im); P, _ = topo(f"{NE}/world-atlas/land-50m.json", "land")
    area = lambda r: abs(np.sum(r[:-1, 0] * r[1:, 1] - r[1:, 0] * r[:-1, 1]))
    for p in sorted(P, key=lambda p: -area(p[0])):
        [d.polygon(px(t), fill=255) for t in turns(p[0])]
        for h in p[1:]: [d.polygon(px(t), fill=0) for t in turns(h)]
    L, _ = topo(f"{NE}/sane-topojson/dist/world_50m.json", "lakes")
    for p in L:
        [d.polygon(px(t), fill=0) for t in turns(p[0])]
        for h in p[1:]: [d.polygon(px(t), fill=255) for t in turns(h)]
    return np.asarray(im) > 127
def rivers(wd):
    im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im); _, R = topo(f"{NE}/sane-topojson/dist/world_50m.json", "rivers")
    for r in R:
        if np.max(np.abs(np.diff(r[:, 0]))) < 90: d.line(px(r, W, H), fill=255, width=wd)
    return np.asarray(im).astype(np.float32) / 255
print("coasts"); big = raster()
def sdf():
    """Pixels of the 2048 map to the shore, + = land."""
    pad = 256; b = np.pad(big, ((0, 0), (pad, pad)), mode="wrap"); i = nd.distance_transform_edt(b).astype(np.float32); o = nd.distance_transform_edt(~b).astype(np.float32)
    s = (i - o)[:, pad:-pad]; s = np.where(s > 0, s - 0.5, s + 0.5); return s.reshape(H, 2, W, 2).mean(axis=(1, 3)) / 4
SD = sdf(); LAND = big.reshape(H, 2, W, 2).mean(axis=(1, 3)).astype(np.float32)
def blob(L, soft=1.0):
    o = np.zeros((H, W), np.float32)
    for a, x, y, rx, ry in L: dx = (LON - x + 540) % 360 - 180; o += a * np.exp(-((dx / rx) ** 2 + ((LAT - y) / ry) ** 2) * soft).astype(np.float32)
    return o
def height():
    lo, la = LON[::4, ::4], LAT[::4, ::4]; h4, w4 = lo.shape; o = np.zeros((h4, w4), np.float32); wx = lo + fbm(lo, la, 9, 4, 40) * 0.8; wy = la + fbm(lo, la, 9, 4, 50) * 0.8; c = np.maximum(0.2, np.cos(np.radians(LAT)))
    for h, w, p in RANGES:
        q = np.array(p, float).reshape(-1, 2); best = np.full((h4, w4), 1e9, np.float32); q = q if len(q) > 1 else np.repeat(q, 2, 0)
        for (x0, y0), (x1, y1) in zip(q[:-1], q[1:]):
            m = max(0.15, math.cos(math.radians((y0 + y1) / 2))); ax, ay = (x1 - x0) * m, y1 - y0; px_, py_ = ((wx - x0 + 540) % 360 - 180) * m, wy - y0; u = np.clip((px_ * ax + py_ * ay) / (ax * ax + ay * ay + 1e-9), 0, 1); best = np.minimum(best, np.hypot(px_ - ax * u, py_ - ay * u))
        o = np.maximum(o, h * np.exp(-(best / w) ** 2 * 1.1))
    o = np.asarray(Image.fromarray(o).resize((W, H), Image.BICUBIC)); r = fbm(LON, LAT, 26, 6, 60, 0.55, ridge=True); r = (r - r.mean()) / r.std(); e = o * np.clip(0.72 + 0.24 * r, 0.12, 1.25) + 0.035 * np.clip(fbm(LON, LAT, 11, 5, 70) + 0.8, 0, 3)
    return np.clip(e, 0, 1) * smooth(0, 6, SD)
print("height"); HGT = height().astype(np.float32)
def save(name, a, q, mode="RGB", small=None, sizes=((2048, ""), (1024, "-1k"))):
    """a: 0..1; every map in its sizes. `small` = the quality of the light one."""
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8), mode); os.makedirs(OUT, exist_ok=True); skip = {"form": "-15k", "light": "-1k"}.get(name)
    for w, s in sizes:
        if s and s == skip: continue
        k = small or q if w < 1600 and name != "land" else q - 6 if w > 2048 else q
        f = os.path.join(OUT, f"earth-{name}{s}.webp"); im.resize((w, w // 2), Image.LANCZOS).save(f, "WEBP", quality=k, method=6); print(f"  {os.path.basename(f)} {os.path.getsize(f) / 1024:.0f} KB")
    if LOOK: im.resize((2048, 1024), Image.LANCZOS).save(os.path.join(LOOK, name + ".jpg"), quality=90)
BIG = ((3072, "-3k"), (2048, ""), (1536, "-15k"), (1024, "-1k"))
hexc = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)

if "form" in WHAT:
    bank = np.clip(blob(SHALLOW), 0, 1) * smooth(-1.1, 0.7, fbm(LON, LAT, 30, 5, 180)); sea = 0.5 - 0.10 * smooth(0, 1.0, -SD) - 0.36 * bank * np.exp(np.minimum(0, SD) * 0.11) * smooth(0.0, 0.7, -SD); land = 0.5 + 0.2 * (1 - np.exp(-np.maximum(0, SD) * 0.2)) + 0.3 * HGT; save("form", np.where(SD > 0, land, sea), 88, "L", 86, BIG)

if "land" in WHAT:
    print("land"); n1, n2, n3 = fbm(LON, LAT, 5, 6, 1), fbm(LON, LAT, 16, 6, 11, 0.6), fbm(LON, LAT, 60, 4, 21, 0.6); al = np.abs(LAT + n1 * 1.6)
    base = np.interp(al, [0, 8, 14, 20, 27, 34, 42, 52, 62, 70], [0.95, 0.85, 0.52, 0.34, 0.28, 0.42, 0.56, 0.68, 0.66, 0.5]).astype(np.float32); wet = base + blob(WET) * 0.62 + n1 * 0.05 + n2 * 0.075; wet += np.clip(HGT - 0.1, 0, 0.35) * 0.35 * (base > 0.3); riv = nd.gaussian_filter(rivers(2), 0.8, mode=("nearest", "wrap")); wet = np.maximum(wet, np.clip(riv * 2.4, 0, 1) * 0.42 * (wet < 0.3)); wet = np.clip(wet, 0, 1)
    cold = al + HGT * 34 + n2 * 1.8; stops = [(0.0, "#D7AE79"), (0.12, "#CBA06A"), (0.24, "#B79560"), (0.36, "#9A8B55"), (0.48, "#76803F"), (0.6, "#4F6A32"), (0.74, "#335528"), (1.0, "#1E4220")]; xs = [s for s, _ in stops]
    c = np.stack([np.interp(wet, xs, [hexc(h)[i] for _, h in stops]) for i in range(3)], -1).astype(np.float32)
    # the big deserts are not one color: red sand, pale pans, black rock, long dune fields
    dry = smooth(0.32, 0.08, wet); red = np.clip(blob([(1, 134, -25, 14, 9), (0.9, 122, -25, 9, 7), (0.45, 18, -24, 6, 6), (0.5, 48, 21, 7, 5), (0.35, 5, 27, 14, 5), (0.35, -110, 36, 4, 4)]), 0, 1); c = mix(c, hexc("#B5653A"), (dry * red * 0.8)[..., None]); dune = fbm(LON + LAT * 0.6, LAT * 2.6, 30, 4, 31); c = mix(c, hexc("#E8CB97"), (dry * smooth(0.2, 1.6, dune + n1 * 0.7) * 0.5 * (1 - red * 0.6))[..., None]); c = mix(c, hexc("#6E5540"), (dry * smooth(0.75, 1.9, n2 + HGT * 3.0) * 0.6)[..., None])
    # fields and woods, then the north, bare rock and snow
    farm = np.clip(blob([(1, -96, 42, 10, 7), (1, 12, 50, 22, 6), (0.8, 40, 51, 18, 4), (0.8, 116, 35, 6, 5), (0.7, 79, 27, 8, 4), (0.7, -60, -34, 6, 5), (0.5, 146, -35, 5, 3), (0.5, -50, -20, 6, 6), (0.6, -88, 34, 9, 5)]), 0, 1); c = mix(c, hexc("#8F9450"), (farm * smooth(-0.6, 1.3, n3 + n2) * 0.5 * (1 - dry))[..., None])
    c = mix(c, hexc("#4A5A3A"), (smooth(47, 56, cold) * (1 - dry) * 0.75)[..., None]); c = mix(c, hexc("#8C8468"), (smooth(61, 69, cold) * 0.85)[..., None]); c = mix(c, hexc("#87725A"), (smooth(0.3, 0.62, HGT) * 0.6)[..., None])
    snow = np.maximum(smooth(68, 75, cold + n3 * 1.6), smooth(56, 64, LAT + n1 * 3 + n2 * 1.6 + 3 * blob([(1, 95, 62, 40, 10), (0.8, -90, 60, 25, 10), (-3.5, 5, 60, 25, 12)])) * 0.78); ice = np.clip(blob([(1.6, -41, 73, 14, 11), (2, 0, -90, 9999, 22)]), 0, 1); snow = np.maximum(snow, smooth(0.25, 0.5, ice)); snow = np.maximum(snow, smooth(0.62, 0.95, HGT + n3 * 0.09) * 0.8)
    # soft light on the slopes, from the north-west: only a breath of it, the shader does the rest with the real sun
    g = nd.gaussian_filter(HGT, 0.8); gx = np.roll(g, -1, 1) - np.roll(g, 1, 1); gy = np.roll(g, -1, 0) - np.roll(g, 1, 0); rel = np.clip((gx + gy) * 4.0, -0.4, 0.4) * smooth(82, 55, np.abs(LAT)); c = c * (1 + n3 * 0.035 + n2 * 0.045)[..., None]; c = mix(c, np.array([0.95, 0.965, 0.98], np.float32) * (1 + 0.03 * n2)[..., None], snow[..., None]); c = c * (1 + rel * 0.75)[..., None]
    # the sea holds the color of the nearest land (no dark fringe at the shore when the map is squeezed)
    idx = nd.distance_transform_edt(LAND < 0.5, return_distances=False, return_indices=True); c = c[idx[0], idx[1]]; far = smooth(6, 40, -SD); blur = np.stack([nd.gaussian_filter(c[..., i], 12, mode=("nearest", "wrap")) for i in range(3)], -1); c = mix(c, blur, far[..., None]); save("land", c, 78, "RGB", 74, ((1536, ""), (1024, "-1k")))

if "light" in WHAT:
    print("light"); rng = np.random.default_rng(3); C = [tuple(map(float, s.split())) for s in CITIES.replace("\n", "").split(";") if s.strip()]; pts = np.array(C); L = np.zeros((H, W), np.float32); D = np.zeros((H // 4, W // 4), np.float32); n3 = fbm(LON, LAT, 90, 4, 81, 0.6); n4 = fbm(LON, LAT, 240, 2, 85, 0.7); web = fbm(LON, LAT, 34, 5, 88, 0.55, ridge=True); web = (web - web.mean()) / web.std()
    for x, y, s in C:
        i, j = int((x + 180) / 360 * W // 4) % (W // 4), int((90 - y) / 180 * H // 4); D[j, i] += s
    near = sum(nd.gaussian_filter(D, (r, r * 1.25), mode=("nearest", "wrap")) * r * k for r, k in ((3, 2.0), (8, 6.0), (18, 14.0))); near = np.asarray(Image.fromarray(near).resize((W, H), Image.BICUBIC)); near = near / (near + 1.6)
    def dot(x, y, s, r): # one town: a hot middle, ragged arms
        cx, cy = (x + 180) / 360 * W, (90 - y) / 180 * H; m = 1 / max(0.25, math.cos(math.radians(y))); R = int(r * 7 + 3); ix = np.arange(int(cx - R * m), int(cx + R * m) + 1); iy = np.clip(np.arange(int(cy) - R, int(cy) + R + 1), 0, H - 1); X, Y = np.meshgrid(ix, iy); d = np.hypot((X + 0.5 - cx) / m, Y + 0.5 - cy) / r; k = X % W; d *= np.clip(1 - 0.28 * web[Y, k] - 0.12 * n4[Y, k], 0.35, 2.2); L[Y, k] = np.maximum(L[Y, k], s * (np.exp(-d * d * 1.6) + 0.22 * np.exp(-d * 0.95)))
    for x, y, s in C: dot(x, y, min(1, 0.5 + s * 0.7), 0.6 + 2.5 * s)
    # small towns: more of them where people are, along the shore and the rivers
    rv = nd.gaussian_filter(rivers(3), 3) * 3; coast = np.exp(-np.maximum(0, SD) * 0.16); prob = near * (0.45 + 1.7 * coast + 1.2 * np.clip(rv, 0, 1) + 0.25 * np.clip(web, -1, 2)) * (LAND > 0.6) * np.cos(np.radians(LAT)) * (1 - smooth(0.2, 0.5, HGT) * 0.85) * np.where(np.abs(LAT) > 68, 0.1, 1); prob = np.clip(prob, 0, None) ** 1.7; cum = np.cumsum(prob.ravel()); pick = np.searchsorted(cum, rng.random(17000) * cum[-1])
    for p in pick: j, i = divmod(int(p), W); s = rng.random() ** 3; dot(i / W * 360 - 180 + 0.04, 90 - j / H * 180 - 0.04, 0.18 + 0.5 * s, 0.38 + 0.5 * s)
    # the roads between towns that are close: thin threads
    im = Image.new("L", (W * 2, H * 2), 0); d = ImageDraw.Draw(im)
    for i, (x, y, s) in enumerate(C):
        dx = (pts[:, 0] - x) * math.cos(math.radians(y)); dy = pts[:, 1] - y; r = np.hypot(dx, dy); r[i] = 99
        for j in np.argsort(r)[:4]:
            if r[j] > 5.5 or s < 0.1: continue
            n = 10; t = np.linspace(0, 1, n + 1); w = rng.normal(0, 0.05 * r[j], n + 1) * np.sin(t * math.pi); q = [((mix(x, pts[j, 0], a) + 180 + b * dy[j] / r[j]) / 360 * W * 2, (90 - mix(y, pts[j, 1], a) + b * dx[j] / r[j]) / 180 * H * 2) for a, b in zip(t, w)]; d.line(q, fill=int(70 + 110 * min(1, s)), width=2)
    road = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255; L = np.maximum(L, road * 0.42 * (0.55 + 0.45 * np.clip(n4, -1, 1)) * smooth(0.12, 0.4, near)); L *= smooth(-0.7, 0.6, SD) * np.clip(0.88 + 0.16 * n4, 0.4, 1.2); L += near ** 2 * 0.05 * (LAND > 0.5); L = np.maximum(L, near ** 1.3 * 0.42 * np.exp(-((SD - 1.3) / 0.9) ** 2) * smooth(0.0, 1.4, n4 + 0.7 * n3)); save("light", np.clip(L, 0, 1) ** 0.8, 74, "L", 70, BIG)

if "cloud" in WHAT:
    print("cloud"); rng = np.random.default_rng(12); r0 = math.radians
    # storms of the middle latitudes (low pressure) and the quiet highs between them; + = turns the way storms turn up north
    lows = []
    for hemi, row in ((1, 47), (1, 60), (-1, -46), (-1, -57)):
        n = 5 if abs(row) < 50 else 4; off = rng.random() * 50
        for i in range(n): lows.append((off + i * 360 / n + rng.normal(0, 13) - 180, row + rng.normal(0, 5), rng.uniform(4.5, 11), hemi * rng.uniform(0.55, 1.15)))
    for x, y in ((-60, 19), (138, 17), (72, -15), (163, -16)): lows.append((x, y, 3.0, math.copysign(1.5, y)))
    highs = [(x + rng.normal(0, 6), y + rng.normal(0, 3), rng.uniform(13, 19), -math.copysign(0.42, y)) for y in (29, -29) for x in (-150, -40, 60, 150, -95, 10)]
    w, h = W // 4, H // 4; lo, la = LON[::4, ::4].copy(), LAT[::4, ::4].copy(); c = np.maximum(0.12, np.cos(np.radians(la)))
    def arc(x, y): return ((lo - x + 540) % 360 - 180) * np.maximum(0.12, np.cos(np.radians((la + y) / 2)))
    u = 7.5 * np.exp(-((np.abs(la) - 46) / 13) ** 2) - 4.2 * np.exp(-((la - 3) / 14) ** 2); v = np.zeros_like(u); fine = fbm(lo, la, 3.2, 3, 90) * 2.4 + fbm(lo, la, 10, 2, 95) * 0.62
    v -= 1.0 * np.sin(np.radians(np.clip(la, -28, 28) / 28 * 180)) * 0.55
    gy, gx = np.gradient(fine); dg = 360 / w; u += gy / dg * 5.2 / 3; v += gx / dg / c * 5.2 / 3
    for x, y, r, k in lows + highs:
        dx, dy = arc(x, y), la - y; d = np.hypot(dx, dy) / r; sp = k * 13 * d * np.exp(0.5 - 0.5 * d * d * 1.3) / 1.0; hyp = np.hypot(dx, dy) + 1e-3; u += -sp * dy / hyp - 0.17 * abs(sp) * dx / hyp * (k > 0 if y > 0 else k < 0); v += sp * dx / hyp - 0.17 * abs(sp) * dy / hyp * (k > 0 if y > 0 else k < 0)
    # every point asks: where was this air a few days ago?
    U, V = (nd.zoom(np.pad(a, 1, mode="wrap"), 1, order=1)[1:-1, 1:-1] for a in (u, v))
    def back(days, n):
        X, Y = LON.copy(), LAT.copy(); dt = days / n
        for _ in range(n):
            i = (X + 180) / 360 * w - 0.5; j = (90 - Y) / 180 * h - 0.5; q = np.stack([j, i]); X = X - nd.map_coordinates(U, q, order=1, mode="grid-wrap") * dt / np.maximum(0.12, np.cos(np.radians(Y))); Y = np.clip(Y - nd.map_coordinates(V, q, order=1, mode="nearest") * dt, -89.9, 89.9); X = (X + 540) % 360 - 180
        return X, Y
    print("  stir"); X1, Y1 = back(1.1, 18); X2, Y2 = back(3.4, 48)
    A2 = np.abs(Y2); band = 1.15 * np.exp(-((Y2 - 5) / 6.5) ** 2) + 1.25 * np.exp(-((A2 - 51) / 9) ** 2) - 0.75 * np.exp(-((A2 - 27) / 9) ** 2) + 0.35 * np.exp(-((A2 - 68) / 9) ** 2)
    big_ = fbm(X2, Y2, 4.5, 6, 110, 0.56); mid = fbm(X1, Y1, 14, 6, 120, 0.6); thread = fbm(X2, Y2, 24, 4, 130, 0.62); tex = fbm(X1, Y1, 60, 4, 140, 0.62)
    m = band + big_ * 0.62 + mid * 0.30; veil = smooth(0.15, 1.4, m + thread * 0.25) * 0.5; thick = smooth(0.80, 2.0, m + tex * 0.26 + thread * 0.12)
    # each low: an eye of thick cloud and its comma, a clear slot behind it
    swirl = np.zeros((H, W), np.float32); slot = np.zeros((H, W), np.float32)
    for x, y, r, k in lows:
        dx = ((LON - x + 540) % 360 - 180) * np.maximum(0.12, np.cos(np.radians((LAT + y) / 2))); dy = LAT - y; d = np.hypot(dx, dy) / r; a = np.arctan2(dy, dx) * (1 if y > 0 else -1); small = r < 4; ph = a + (2.6 if small else 2.0) * np.log(d + 0.12) * 1.25 + noise(np.float32([[x]]), np.float32([[y]]), 9)[0, 0]
        n = 2 if small else 1; arm = (0.5 + 0.5 * np.cos(ph * n)) ** (1.6 if small else 2.6); fall = np.exp(-(d / (1.7 if small else 1.75)) ** 2.2); core = np.exp(-(d / 0.55) ** 2) * (1 - (np.exp(-(d / 0.10) ** 2) if small else 0)); swirl = np.maximum(swirl, np.clip(arm * fall * 1.05 + core, 0, 1.2)); slot = np.maximum(slot, (1 - arm) * fall * (d > 0.3) * 0.75)
    s2 = np.clip(swirl + mid * 0.24 * (swirl > 0.02) + tex * 0.16 * (swirl > 0.02) + thread * 0.12 * (swirl > 0.02), 0, 1.2); thick = thick * (1 - slot * 0.85); veil = veil * (1 - slot * 0.7); thick = np.maximum(thick, smooth(0.28, 0.95, s2)); veil = np.maximum(veil, smooth(0.1, 0.6, s2) * 0.6)
    # the hot belt: towers with frayed tops
    itc = np.exp(-((LAT - 5 - 3 * np.sin(np.radians(LON * 2 + 40))) / 6) ** 2); tw = smooth(0.75, 1.9, fbm(X1, Y1, 20, 5, 150, 0.6) + 0.55 * noise(LON, LAT, 5, 158)); thick = np.maximum(thick, tw * itc); veil = np.maximum(veil, smooth(0.2, 1.5, fbm(X1, Y1, 13, 5, 150, 0.55) + 0.5 * noise(LON, LAT, 5, 158)) * itc * 0.42)
    # decks of low cloud west of the dry coasts, broken in cells; and streets of little ones in the trade winds
    deck = np.clip(blob([(1, -84, -19, 10, 9), (1, 3, -16, 10, 9), (0.95, -128, 28, 10, 8), (0.8, 103, -28, 9, 7), (0.7, -24, 25, 8, 6), (0.7, -160, -52, 40, 7), (0.6, 60, -50, 40, 6)]), 0, 1); warp = [LON + mid * 0.5, LAT + tex * 0.35]; cell = 1 - np.abs(noise(warp[0], warp[1], 56, 160)) * 1.0; cell2 = 1 - np.abs(noise(warp[0], warp[1], 100, 163)); dk = smooth(0.30, 0.95, deck + 0.22 * mid) * smooth(-0.1, 0.75, cell * 0.65 + cell2 * 0.35 + deck * 0.35) * 0.72 * (SD < 0); thick = np.maximum(thick, dk)
    st = fbm(LON + LAT * 0.55, LAT * 1.0, 115, 3, 170, 0.75) + 0.7 * noise(LON + mid * 1.2, LAT + big_ * 1.5, 44, 175) + 0.45 * noise(LON, LAT, 7, 178); tr = np.exp(-((np.abs(LAT) - 17) / 17) ** 2) * (1 - 0.25 * (SD > 0)); thick = np.maximum(thick, smooth(0.72, 1.9, st) * tr * 0.86)
    thick *= 1 - 0.75 * np.clip(blob([(1, 12, 23, 24, 8), (1, 45, 23, 12, 8), (0.8, 133, -25, 13, 7), (0.6, -112, 32, 7, 6), (0.7, 75, 27, 9, 6), (0.7, 22, -24, 7, 6)]), 0, 1); veil *= 1 - 0.5 * np.clip(blob([(1, 15, 23, 24, 8), (1, 45, 23, 12, 8)]), 0, 1)
    k = np.clip(1 - (1 - thick * (0.80 + 0.10 * np.clip(tex, -2, 2))) * (1 - veil * (0.75 + 0.22 * thread)), 0, 1); print(f"  covered {np.mean(k * np.cos(np.radians(LAT))) / np.mean(np.cos(np.radians(LAT))):.2f}"); save("cloud", k, 36, "L", 50)
