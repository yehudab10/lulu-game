"""What stands on the block besides the storefronts: the pizza shop, the kerb cars (the game's own four shapes, same numbers), London
planes, a crook lamp, a hydrant, a mailbox, a bench, crates of fruit, the road with its paint."""
import math
import numpy as np
from kit import Mesh, SIZE
from layout import BANDS, PICS
import store as st
Z = st.Z
# ---- cars (3d/js/features/town/carshape.js › SHAPES: the same sizes, axles and greenhouse; built and painted here) ----
CARS = {
    "sedan": dict(L=2.36, W=.90, R=.335, TW=.22, track=.77, FZ=1.46, RZ=-1.44, sill=.30, noseY=.80, tailY=.90, belt=.96, roof=1.45, zA=.82, zB=.10, zC=-.98, zD=-1.50, tumble=.15),
    "minivan": dict(L=2.50, W=.97, R=.35, TW=.24, track=.83, FZ=1.58, RZ=-1.52, sill=.33, noseY=.94, tailY=1.10, belt=1.12, roof=1.80, zA=1.30, zB=.52, zC=-2.28, zD=-2.44, tumble=.11),
    "suv": dict(L=2.40, W=.96, R=.385, TW=.26, track=.81, FZ=1.48, RZ=-1.42, sill=.42, noseY=1.02, tailY=1.14, belt=1.18, roof=1.78, zA=1.08, zB=.46, zC=-2.18, zD=-2.34, tumble=.09),
    "wagon": dict(L=2.44, W=.92, R=.33, TW=.22, track=.79, FZ=1.50, RZ=-1.42, sill=.30, noseY=.82, tailY=.94, belt=.96, roof=1.43, zA=.88, zB=.22, zC=-2.28, zD=-2.40, tumble=.12)}
def uvp(name, u, v): x, y, w, h = PICS[name]; return ((x + 2 + u * (w - 4)) / SIZE, (y + 2 + v * (h - 4)) / SIZE)
PNT = dict(slot=5, tint="#c3c8ce", kind=3); GLS = dict(slot=0, tint="#ffffff", kind=3)
def car(shape, far=False):
    c = CARS[shape]; m = Mesh("car_" + shape + ("_far" if far else "")); L, W, sill, belt = c["L"], c["W"], c["sill"], c["belt"]; Rw = c["R"] + .055
    top = lambda z: belt + (c["noseY"] - belt) * max(0, (z - c["zA"]) / (L - c["zA"])) ** 1.7 if z > c["zA"] else (belt + (c["tailY"] - belt) * max(0, (c["zD"] - z) / max(.01, L + c["zD"])) ** 1.4 if z < c["zD"] else belt)
    wid = lambda z: W * (1 - .10 * max(0, (abs(z) - L * .72) / (L * .28)) ** 2)
    zs = [-L, -L + .10, -L * .80]
    for a in (c["RZ"], c["FZ"]): zs += [a - Rw, a - Rw * .72, a, a + Rw * .72, a + Rw] if not far else [a - Rw, a, a + Rw]
    zs += [0, L * .84, L - .10, L]; zs = sorted(set(round(z, 3) for z in zs if -L <= z <= L)); zs = [z for i, z in enumerate(zs) if i == 0 or z - zs[i - 1] > .04]
    def bot(z):
        for a in (c["RZ"], c["FZ"]):
            if abs(z - a) <= Rw + 1e-3: return max(sill, c["R"] + math.sqrt(max(0, Rw ** 2 - (z - a) ** 2)))
        return sill + .06 * max(0, (abs(z) - L * .85) / (L * .15))
    rings = []
    for z in zs:
        w, t, b = wid(z), top(z), bot(z); mid = min(sill + (belt - sill) * .62, t - .05); rings.append([(w * .955, b, z), (w, max(b + .02, min(mid - .18, t - .1)), z), (w * .995, max(b + .04, mid), z), (w * .93, t - .035, z), (w * .80, t + .012, z), (0, t + .045, z)])
    RN = len(rings[0]); sv = lambda y: min(1, max(0, (belt - y) / (belt - sill))) ** 1.0; bx, by, bw, bh, _, _ = BANDS["paint"]
    nor = [(1, -.25, 0), (1, .05, 0), (.95, .25, 0), (.62, .78, 0), (.12, 1, 0), (0, 1, 0)]
    for i in range(len(rings) - 1):
        A, B = rings[i], rings[i + 1]
        for j in range(RN - 1):
            for s in (1, -1):
                f = lambda p: (p[0] * s, p[1], p[2]); pts = [f(A[j]), f(A[j + 1]), f(B[j + 1]), f(B[j])]
                if j < 3: q = lambda p: uvp("carside", (p[2] + L) / (2 * L), sv(p[1]) * .98)
                else: q = lambda p: ((bx + 60 + 400 * (p[2] + L) / (2 * L)) / SIZE, (by + 20 + 20 * abs(p[0])) / SIZE)
                dz = (B[j][1] - A[j][1]) / max(.05, B[j][2] - A[j][2]); en = lambda p: (.55 if p[2] > 0 else -.55) * max(0, (abs(p[2]) - L * .84) / (L * .16)); N = [(nor[k][0] * s, nor[k][1], en(p) - (dz * .8 if k > 2 else 0)) for k, p in ((j, A[j]), (j + 1, A[j + 1]), (j + 1, B[j + 1]), (j, B[j]))]
                T = [q(p) for p in (A[j], A[j + 1], B[j + 1], B[j])]
                if s < 0: pts, N, T = pts[::-1], N[::-1], T[::-1]
                m.add(pts, T, N, **PNT)
    for R, front in ((rings[-1], True), (rings[0], False)):      # the nose + the tail, a touch rounded, painted
        z = R[0][2]; sg = 1 if front else -1; yb, yt = R[0][1] - .05, R[-1][1]; v = lambda y: (0 if front else .5) + .5 * (1 - (y - yb) / (yt - yb)) * .98 + .005
        P = [(-R[k][0], R[k][1] - (.05 if k == 0 else 0), z) for k in range(RN)] + [(R[k][0], R[k][1] - (.05 if k == 0 else 0), z) for k in range(RN - 2, -1, -1)]; b = [(p[0], p[1], z + sg * .045 * (1 - (abs(p[0]) / W) ** 3)) for p in P]; ctr = (0, (yb + yt) / 2, z + sg * .06)
        pts = [ctr] + b; T = [uvp("carend", .5 + .5 * p[0] / W * sg, v(p[1])) for p in pts]; n = len(pts); tr = [(0, i + 1, i) if front else (0, i, i + 1) for i in range(1, n - 1)] + [(0, 1, n - 1) if front else (0, n - 1, 1)]; m.add(pts, T, [(p[0] * .35, .05, sg) for p in pts], tris=tr, **PNT)
    # the greenhouse: five sections, dark glass with painted pillars, a painted roof
    tb, rf = c["tumble"], c["roof"]; secs = [(c["zA"], belt, 0), (c["zB"], rf - .03, 1), ((c["zB"] + c["zC"]) / 2, rf, 1), (c["zC"], rf - .03, 1), (c["zD"], belt + .01, 0)]
    wb = lambda z: wid(z) * .90; G = []
    for z, y, up in secs: G.append((z, y, (wb(z) - (tb if up else .02))))
    ix, iy, iw, ih, _, _ = BANDS["iron"]; gu = lambda p: ((bx + 80 + 200 * (p[2] + L) / (2 * L)) / SIZE, (by + 34 - 18 * (p[1] - belt)) / SIZE); GT = dict(tint="#4d6678", kind=3, slot=0)
    for s in (1, -1):       # the side glass
        poly = [(wb(c["zA"]) * s, belt - .01, c["zA"]), (wb(c["zD"]) * s, belt - .01, c["zD"]), (G[3][2] * s, G[3][1] - .06, G[3][0]), (G[2][2] * s, G[2][1] - .05, G[2][0]), (G[1][2] * s, G[1][1] - .06, G[1][0])]; n = [(s, .35, 0)] * 5; tr = [(0, 1, 2), (0, 2, 3), (0, 3, 4)] if s > 0 else [(0, 2, 1), (0, 3, 2), (0, 4, 3)]; m.add(poly, [gu(p) for p in poly], n, tris=tr, **GT)
        for z0 in ((-.42, -.53) if shape != "sedan" else (-.40, -.50),) + ((((-1.30, -1.40)),) if shape in ("minivan", "suv", "wagon") else ()):
            y1 = rf - .05; t = lambda z, y: (wb(z) * (1 - (y - belt) / (rf - belt)) + (wb(z) - tb) * (y - belt) / (rf - belt) + .006) * s; q = [(t(z0[1], belt), belt, z0[1]), (t(z0[1], y1), y1, z0[1]), (t(z0[0], y1), y1, z0[0]), (t(z0[0], belt), belt, z0[0])]; q = q if s > 0 else q[::-1]; m.add(q, [gu(p) for p in q], [(s, .3, 0)] * 4, **PNT)
    for (a, b, sg) in ((0, 1, 1), (4, 3, -1)):      # windscreen + rear window
        za, ya, wa = G[a]; zb, yb2, wb2 = G[b]; q = [(-wa * .97, ya, za), (wa * .97, ya, za), (wb2 * .95, yb2 - .04, zb), (-wb2 * .95, yb2 - .04, zb)]; q = q if sg > 0 else q[::-1]; m.add(q, [gu(p) for p in q], [(0, .6, sg)] * 4, **GT)
        for s in (1, -1): p0, p1 = (wa * s, ya, za), (wb2 * s, yb2 - .02, zb); q = [p0, (p0[0] * .93, p0[1], p0[2] + sg * .012), (p1[0] * .90, p1[1], p1[2] + sg * .012), p1]; q = q if s * sg < 0 else q[::-1]; m.add(q, [gu(p) for p in q], [(s * .6, .5, sg * .6)] * 4, **PNT)
    ed = []
    for z, y, w in G[1:4]: ed.append([(w + .012, y - .065, z), (w * .93, y - .005, z), (0, y + .022, z)])
    for i in range(2):
        for j in range(2):
            for s in (1, -1): q = [ed[i][j], ed[i][j + 1], ed[i + 1][j + 1], ed[i + 1][j]]; q = [(p[0] * s, p[1], p[2]) for p in q]; N = [(s * (.9 if k == 0 else .3 if k == 1 else 0), 1, 0) for k in (j, j + 1, j + 1, j)]; q, N = (q[::-1], N[::-1]) if s > 0 else (q, N); m.add(q, [gu(p) for p in q], N, **PNT)
    n = 8 if far else 12
    for zz in (c["FZ"], c["RZ"]):
        for s in (1, -1):
            x1, x0 = s * (c["track"] + c["TW"] / 2 + .02), s * (c["track"] - c["TW"] / 2); C = (x1, c["R"], zz); rim = [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)) for i in range(n)]
            pts = [C] + [(x1 - s * .012, c["R"] + c["R"] * b, zz + c["R"] * a) for a, b in rim]; m.add(pts, [uvp("wheel", .5, .5)] + [uvp("wheel", .5 + .49 * a, .5 - .49 * b) for a, b in rim], [(s, 0, 0)] + [(s, b * .5, a * .5) for a, b in rim], tris=[((0, i + 1, (i + 1) % n + 1) if s < 0 else (0, (i + 1) % n + 1, i + 1)) for i in range(n)])
            for i in range(n):
                a, b = rim[i], rim[(i + 1) % n]; q = [(x1 - s * .012, c["R"] * (1 + a[1]), zz + c["R"] * a[0]), (x1 - s * .012, c["R"] * (1 + b[1]), zz + c["R"] * b[0]), (x0, c["R"] * (1 + b[1]), zz + c["R"] * b[0]), (x0, c["R"] * (1 + a[1]), zz + c["R"] * a[0])]; N = [(0, a[1], a[0]), (0, b[1], b[0]), (0, b[1], b[0]), (0, a[1], a[0])]
                q, N = (q, N) if s > 0 else (q[::-1], N[::-1])
                if not far or i % 1 == 0: m.add(q, [uvp("wheel", .02, .5)] * 4, N)
    for y in (sill + .10,):          # the dark under it (arches, floor) + its soft patch on the road
        q = [(-W * .9, y, -L * .93), (W * .9, y, -L * .93), (W * .9, y, L * .93), (-W * .9, y, L * .93)]; m.add(q, [uvp("wheel", .02, .5)] * 4, [(0, -1, 0)] * 4, tris=[(0, 1, 2), (0, 2, 3)], ao=False)
        for s in (1, -1): q = [(s * W * .86, y - .1, -L * .9), (s * W * .86, y - .1, L * .9), (s * W * .86, belt - .2, L * .9), (s * W * .86, belt - .2, -L * .9)]; q = q if s < 0 else q[::-1]; m.add(q, [uvp("wheel", .02, .5)] * 4, [(s, 0, 0)] * 4, ao=False)
    if not far:
        for s in (1, -1): x = s * (W * .95 + .09); m.block(min(x - .07, x + .07), max(x - .07, x + .07), belt + .02, belt + .15, c["zA"] - .24, c["zA"] - .12, "paint", faces="fblrtu", c=.02, **PNT)
    return m
# ---- trees, a lamp, things ----
def ico(n=1):
    t = (1 + 5 ** .5) / 2; V = [np.array(v, float) for v in ((-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1))]; V = [v / np.linalg.norm(v) for v in V]; F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    for _ in range(n):
        c = {}; G = []
        def md(a, b):
            k = (min(a, b), max(a, b))
            if k not in c: v = V[a] + V[b]; V.append(v / np.linalg.norm(v)); c[k] = len(V) - 1
            return c[k]
        for a, b, d in F: x, y, z = md(a, b), md(b, d), md(d, a); G += [(a, x, z), (b, y, x), (d, z, y), (x, y, z)]
        F = G
    return V, F
OCT = ([np.array(v, float) for v in ((0, 1, 0), (1, 0, 0), (0, 0, 1), (-1, 0, 0), (0, 0, -1))], [(0, 2, 1), (0, 3, 2), (0, 4, 3), (0, 1, 4)])      # (half a fruit: nobody sees its underside)
def clump(m, c, r, seed, n=1, tint="#7fb05a", squash=.82):
    V, F = ico(n); rg = np.random.default_rng(seed); X, Y, w, h, _, _ = BANDS["leaves"]; c = np.asarray(c, float); d = [1 + .13 * math.sin(5 * v[0] + seed) * math.cos(4 * v[2] + seed * 2) + rg.uniform(-.05, .05) for v in V]
    for t in F:
        pts = [c + V[i] * r * d[i] * [1, squash, 1] for i in t]; ax = np.argmax(np.abs(V[t[0]] + V[t[1]] + V[t[2]])); o = [k for k in range(3) if k != ax]; ou, ov = rg.random() * .55, 0
        uv = [((X + (ou + .22 * (V[i][o[0]] * .5 + .5)) * w) / SIZE, (Y + 4 + (.5 - V[i][o[1]] * .5) * (h - 8)) / SIZE) for i in t]; m.add(pts, uv, [V[i] * [1, 1, 1] + [0, .25, 0] for i in t], tint=tint, kind=6)
def tree(name="tree", seed=1, n=1):
    m = Mesh(name); rg = np.random.default_rng(seed); m.pic((-.62, .064, .62), (1.24, 0, 0), (0, 0, -1.24), "misc", sub=(0, .67, 1, .98), kind=7)
    P = [np.array(p, float) for p in ((0, .03, 0), (.03, .9, .01), (-.02, 1.8, .03), (.05, 2.7, 0))]; R = [.155, .125, .115, .10]
    for i in range(3): m.tube(P[i], P[i + 1], R[i], R[i + 1], n=7 if n else 5, band="bark")
    for d, L in (((.55, .8, .15), 1.15), ((-.5, .85, .25), 1.1), ((.05, .8, -.6), 1.05)): q = P[3] + np.array(d) * L; m.tube(P[3] - [0, .1, 0], q, .075, .04, n=5 if n else 4, band="bark")
    for i, (c, r) in enumerate((((0, 4.3, 0), 1.35), ((.95, 3.9, .2), .98), ((-.92, 4.0, .35), 1.02), ((.12, 3.85, -.95), .98), ((.1, 5.2, .05), .92), ((-.35, 3.7, .95), .80))[:6 if n else 4]): clump(m, c, r, seed * 7 + i, n if i < 6 else 0, ["#86b85e", "#79ab55", "#94c267"][i % 3])
    return m
def lamp():          # the Bishop's Crook, its lantern where the town's own lamp head hangs (0, 6.2, 2.05 toward the road)
    m = Mesh("lamp"); I = dict(band="iron", tint="#2f5a4a"); m.lathe((0, .03, 0), [(.26, 0), (.27, .10), (.20, .16), (.21, .55), (.15, .66), (.17, .72), (.10, .85), (.075, 1.4), (.085, 1.46), (.065, 1.52), (.055, 5.6), (.08, 5.66), (.05, 5.75)], n=8, cap=False, **I)
    pts = [(0, 5.7 + .95 * math.sin(a) * 1.0, 1.02 - 1.02 * math.cos(a)) for a in (math.pi * k / 7 for k in range(8))]
    for a, b in zip(pts, pts[1:]): m.tube(a, b, .042, n=5, **I)
    m.tube((0, 5.75, .05), (0, 6.25, .62), .022, n=3, **I); m.lathe((0, 5.98, 2.04), [(.045, .02), (.30, -.06), (.27, -.16), (.0, -.17)][::-1], n=10, **I); m.lathe((0, 5.98, 2.04), [(0, -.44), (.13, -.40), (.19, -.28), (.17, -.16)], n=8, tint="#fff0cc", kind=4); return m
def hydrant(): m = Mesh("hydrant"); k = dict(band="paint", tint="#d8433a", kind=3); m.lathe((0, .05, 0), [(.17, 0), (.17, .05), (.115, .08), (.115, .46), (.15, .48), (.15, .53), (.12, .60), (.06, .67), (.045, .74), (0, .75)], n=9, **k); [m.tube((s * .08, .40, 0), (s * .20, .40, 0), .055, n=6, caps="1", band="paint", tint="#f2c14e", kind=3) for s in (-1, 1)]; m.tube((0, .36, .08), (0, .36, .20), .075, n=7, caps="1", band="paint", tint="#f2c14e", kind=3); return m
def mailbox():
    m = Mesh("mailbox"); k = dict(tint="#2b5fa8", kind=3); [m.block(x - .03, x + .03, .05, .30, z - .03, z + .03, "paint", faces="fblr", tint="#1f3f70") for x in (-.22, .22) for z in (-.18, .18)]; m.block(-.28, .28, .28, .98, -.24, .24, "paint", faces="fblru", c=.03, cut=9, **k); n = 6
    P = [(.24 * math.cos(math.pi * i / n), .98 + .26 * math.sin(math.pi * i / n)) for i in range(n + 1)]; X, Y, w, h, _, _ = BANDS["paint"]
    for (z0, y0), (z1, y1) in zip(P, P[1:]): m.add([(-.28, y0, z0), (.28, y0, z0), (.28, y1, z1), (-.28, y1, z1)], [((X + 40) / SIZE, (Y + 30) / SIZE)] * 4, [(0, y0 - .98, z0), (0, y0 - .98, z0), (0, y1 - .98, z1), (0, y1 - .98, z1)], **k)
    for s in (-1, 1): pts = [(s * .28, y, z) for z, y in P]; m.add(pts, [((X + 40) / SIZE, (Y + 30) / SIZE)] * len(pts), [(s, 0, 0)] * len(pts), tris=[(0, i, i + 1) if s < 0 else (0, i + 1, i) for i in range(1, len(pts) - 1)], **k)
    m.block(-.20, .20, .98, 1.02, .20, .27, "paint", faces="flrtu", tint="#d9dee6"); m.block(-.15, .15, .60, .82, .24, .25, "paint", faces="f", tint="#f4f1e8"); return m
def bench():
    m = Mesh("bench"); w = dict(tint="#8a5a35", slot=0); [m.block(-.85, .85, .46 + .0 * i, .50, -.18 + i * .13, -.08 + i * .13, "panel", faces="ftblr", cut=9, **w) for i in range(4)]; [m.block(-.85, .85, .60 + i * .15, .70 + i * .15, -.25 - i * .03, -.21 - i * .03, "panel", faces="ftblr", cut=9, **w) for i in range(2)]
    for x in (-.70, .70): m.block(x - .035, x + .035, .05, .46, -.16, -.10, "iron", faces="fblr", tint="#3a4644"); m.block(x - .035, x + .035, .05, .46, .22, .28, "iron", faces="fblr", tint="#3a4644"); m.block(x - .035, x + .035, .46, .88, -.30, -.25, "iron", faces="fblr", tint="#3a4644")
    return m
def basket():
    m = Mesh("basket"); m.lathe((0, .05, 0), [(.20, 0), (.27, .80), (.29, .82), (.27, .84), (.25, .78), (.0, .70)], n=10, band="iron", tint="#45615a"); [m.lathe((x, .72, z), [(0, .16), (.10, .10), (.12, 0)][::-1], n=5, tint=c) for x, z, c in ((.08, .05, "#f4efe2"), (-.10, .0, "#d9a441"), (.02, -.11, "#e4572e"))]; return m
def crates():        # what a shop puts out front, against its wall: fruit on a stepped stand
    m = Mesh("crates"); rg = np.random.default_rng(4)
    for r in range(2):
        y, z = .30 + r * .30, .30 - r * .34
        for i in range(3):
            x = -.74 + i * .74; m.block(x - .35, x + .35, y - .22, y, z - .17, z + .17, "panel", faces="flr", cut=9, tint="#c49a5c"); c = [("#e4572e", "#e76b3c"), ("#f3a712", "#f6b93b"), ("#8cb369", "#a6c96a"), ("#d64550", "#c9313e"), ("#f6d55c", "#f2c14e"), ("#7b4b94", "#8d5aa8")][r * 3 + i]
            for a in range(4):
                for b in range(2): V, F = OCT; o = np.array([x - .24 + a * .16 + rg.uniform(-.02, .02), y + .02 + rg.uniform(0, .03), z - .075 + b * .15]); X, Y, w, h, _, _ = BANDS["paint"]; m.add([o + v * .095 for v in V], [((X + 300) / SIZE, (Y + 28 - 14 * v[1]) / SIZE) for v in V], V, tint=c[(a + b) % 2], tris=F, kind=3)
    m.block(-1.12, 1.12, .05, .10, -.24, .48, "panel", faces="ft", cut=9, tint="#8a5a35"); [m.block(x - .03, x + .03, .05, .40, -.16, .40, "panel", faces="flr", cut=9, tint="#8a5a35") for x in (-1.10, 1.10)]; return m
def road(x0, x1, z0=239.40, z1=250.60):
    """the carriageway between the two crossings, kerb to kerb (town-local x, z): asphalt, worn paint, patches, a manhole"""
    m = Mesh("road"); y = .046; m.rect((x0, y, z1), (x1 - x0, 0, 0), (0, 0, z0 - z1), "asphalt", cut=2.0, kind=7); c = (z0 + z1) / 2
    X, Y, w, h, _, _ = BANDS["paint"]
    def line(xa, xb, z, wd, tint, dash=0):
        n = max(1, round((xb - xa) / 4)); L = (xb - xa) / n
        for i in range(n): a = xa + i * L; b = a + L - dash; m.add([(a, y + .004, z + wd / 2), (b, y + .004, z + wd / 2), (b, y + .004, z - wd / 2), (a, y + .004, z - wd / 2)], [((X + 20) / SIZE, (Y + 50) / SIZE), ((X + 900) / SIZE, (Y + 50) / SIZE), ((X + 900) / SIZE, (Y + 14) / SIZE), ((X + 20) / SIZE, (Y + 14) / SIZE)], tint=tint, kind=7)
    for d in (-.14, .14): line(x0 + 3, x1 - 3, c + d, .10, "#e0ae33")
    for s in (-1, 1): line(x0 + 3, x1 - 3, c + s * 3.5, .09, "#d9d6cf")
    AX, AY, AW, AH, _, _ = BANDS["asphalt"]
    for px, pz, a, b in ((-52, 243.1, 2.6, 1.5), (-20, 247.4, 1.9, 2.4), (-9, 242.6, 3.2, 1.1)): m.add([(px, y + .003, pz + b), (px + a, y + .003, pz + b), (px + a, y + .003, pz), (px, y + .003, pz)], [((AX + 30) / SIZE, (AY + 200) / SIZE), ((AX + 230) / SIZE, (AY + 200) / SIZE), ((AX + 230) / SIZE, (AY + 40) / SIZE), ((AX + 30) / SIZE, (AY + 40) / SIZE)], tint="#ffffff", kind=7, normals=[(0, 1, 0)] * 4)
    for px, pz in ((-44.5, 246.6), (-13.5, 243.4)):
        k = 10; pts = [(px + .42 * math.cos(2 * math.pi * i / k), y + .005, pz + .42 * math.sin(2 * math.pi * i / k)) for i in range(k)]; m.add(pts, [uvp("misc", .5 + .49 * math.cos(2 * math.pi * i / k), (.5 + .49 * math.sin(2 * math.pi * i / k)) * .667) for i in range(k)], [(0, 1, 0)] * k, tris=[(0, i + 1, i) for i in range(1, k - 1)], kind=7)
    return m
def kerb(L=10.0): m = Mesh("kerb"); m.block(0, L, 0, .135, -.13, .10, "stone", faces="ft", c=.03, cut=2.01); return m
def gap():           # between two buildings: a metre of pavement + a brick infill, squeezed to the gap's own width
    m = Mesh("gap"); m.rect((0, .058, 13.37), (1, 0, 0), (0, 0, -6.95), "paving", cut=1.02, kind=7); m.rect((0, 0, 6.3), (1, 0, 0), (0, 5.0, 0), "brick", cut=2.6, tint="#8a5a48"); return m
def walks():         # the pavement past the shops' own aprons, out to the crossings (south side)
    out = []
    for n, x0, x1 in (("walkW", -70.9, -57.7), ("walkE", -13.7, -.6)): m = Mesh(n); m.rect((x0, .056, 239.35), (x1 - x0, 0, 0), (0, 0, -2.95), "paving", cut=1.51, kind=7); out.append(m)
    return out
# ---- the pizza shop (the town's town_pizza: 12 x 13 m, 5 m tall, the slice on its roof) ----
def pizza():
    m = Mesh("pizza"); W = dict(slot=0); RED = dict(tint="#c8372d", slot=0); CR = dict(tint="#fff3dc", slot=0)
    for a, b in ((-5.98, -5.36), (5.36, 5.98)): st.pier(m, a, b)
    X, Y, w, h, _, _ = BANDS["paint"]; n = 28
    for i in range(n):           # a checked tile band under the glass
        for r in range(2): a = -5.34 + i * 8.0 / n; m.add([(a, .04 + r * .17, Z + .2), (a + 8.0 / n, .04 + r * .17, Z + .2), (a + 8.0 / n, .21 + r * .17, Z + .2), (a, .21 + r * .17, Z + .2)], [((X + 50) / SIZE, (Y + 50) / SIZE), ((X + 90) / SIZE, (Y + 50) / SIZE), ((X + 90) / SIZE, (Y + 12) / SIZE), ((X + 50) / SIZE, (Y + 12) / SIZE)], tint="#c8372d" if (i + r) % 2 else "#fff3dc", kind=3)
    m.mould(-5.36, 2.72, [(Z + .20, .38), (Z + .30, .40), (Z + .30, .45), (Z + .08, .48)], "paint", cut=2.8, caps=False, **RED); zg = Z + .08
    x0, x1, y0, y1 = -5.20, 2.32, .46, 2.72; k = 4; cx = (x0 + x1) / 2; f = 6.0 / (x1 - x0)
    for i in range(k): a, b = x0 + (x1 - x0) * i / k, x0 + (x1 - x0) * (i + 1) / k; m.add([(a, y0, zg), (b, y0, zg), (b, y1, zg), (a, y1, zg)], [((q - cx) * f / 8 + .5, yy / 8) for q, yy in ((a, y0), (b, y0), (b, y1), (a, y1))], tint=(4 / 16 + .001, 15 / 16 + .001, 0), kind=2, ao=False)
    for x in (-2.7, -.2): m.block(x - .035, x + .035, y0, y1, zg, Z + .155, "paint", faces="flr", **RED)
    m.block(x0, x1, y1, y1 + .14, zg, Z + .17, "paint", faces="fu", cut=3, **RED)
    for a, b in ((x0 - .16, x0), (x1, x1 + .42)): m.block(a, b, .04, y1 + .14, zg - .1, Z + .17, "paint", faces="flr", cut=1.4, **RED)
    m.block(2.72, 3.24, 0, 2.86, Z - .1, Z + .20, "panel", faces="fr", cut=1.4, **RED); m.block(4.44, 5.36, 0, 2.86, Z - .1, Z + .20, "panel", faces="fl", cut=1.4, **RED); m.block(3.24, 4.44, 2.32, 2.86, Z - .1, Z + .18, "paint", faces="fu", cut=9, **RED); m.rect((3.22, 0, Z + .004), (1.24, 0, 0), (0, 2.4, 0), "paint", cut=2, tint="#2b211d"); m.block(3.20, 4.48, 0, .06, Z, Z + .6, "stone", faces="flrt", c=.02, cut=2)
    m.rect((-5.4, 2.86, Z + .10), (10.8, 0, 0), (0, .7, 0), "paint", cut=2.7, sv=.34, **CR)
    st.awning(m, "round", -5.92, 5.92); m.block(-5.98, 5.98, 3.50, 4.86, Z, Z + .12, "paint", faces="flr", cut=3, **RED); a, b, c, d = -5.15, 5.15, 3.62, 4.70
    m.add([(a, c, Z + .19), (b, c, Z + .19), (b, d, Z + .19), (a, d, Z + .19)], [(0, 1), (1, 1), (1, 0), (0, 0)], kind=5, ao=False)
    for e in range(26):          # bulbs round the sign
        t = e / 26 * 2 * (b - a + d - c + .4); L1, L2 = b - a + .2, d - c + .2; p = (a - .1 + t, d + .1) if t < L1 else (b + .1, d + .1 - (t - L1)) if t < L1 + L2 else (b + .1 - (t - L1 - L2), c - .1) if t < 2 * L1 + L2 else (a - .1, c - .1 + (t - 2 * L1 - L2)); m.add([(p[0] - .05, p[1] - .05, Z + .20), (p[0] + .05, p[1] - .05, Z + .20), (p[0] + .05, p[1] + .05, Z + .20), (p[0] - .05, p[1] + .05, Z + .20)], [(.1, .82)] * 4, tint="#ffe2a0", kind=4, ao=False)
    m.mould(-6.0, 6.0, [(Z, 4.86), (Z + .14, 4.90), (Z + .18, 5.02), (Z + .34, 5.10), (Z + .38, 5.24), (Z - .2, 5.32)], "cornice", v=(1, 0), cut=3, **CR)
    for x, z0, dz in ((-6.0, -6.5, 13.0), (6.0, 6.5, -13.0)): m.rect((x, 0, z0), (0, 0, dz), (0, 5.25, 0), "brick", cut=6, tint="#d8a684", slot=0)
    m.rect((6.0, 0, -6.5), (-12, 0, 0), (0, 5.25, 0), "brick", cut=6, tint="#d8a684", slot=0); m.rect((-6, 4.95, 6.3), (12, 0, 0), (0, 0, -12.8), "roof", cut=20, sv=.02, tint="#cfc6c4", ao=False)
    # the slice: the same place and size as the town's, with a proper crust, a drip and thick pepperoni
    zz, th = -1.1, .22; T = [(0, 5.30), (-2.62, 10.25), (2.62, 10.25)]; P = [(0, 5.30), (.55, 6.2), (1.0, 7.2), (1.62, 8.25), (2.15, 9.35), (2.62, 10.25), (-2.62, 10.25), (-2.15, 9.3), (-1.55, 8.3), (-1.08, 7.1), (-.5, 6.25)]
    for sg in (1, -1): pts = [(0, 8.3, zz + sg * (th + .07))] + [(x, y, zz + sg * th) for x, y in P]; N = len(pts); m.add(pts, [((X + 200 + 60 * p[0]) / SIZE, (Y + 6 + (10.3 - p[1]) * 9) / SIZE) for p in pts], [(0, 0, sg)] + [(p[0] * .1, 0, sg) for p in pts[1:]], tris=[(0, i, i % (N - 1) + 1) if sg > 0 else (0, i % (N - 1) + 1, i) for i in range(1, N)], tint="#ffcf4a", kind=3)
    for (xa, ya), (xb, yb) in zip(P, P[1:] + P[:1]):
        if min(ya, yb) < 10: q = [(xa, ya, zz + th), (xa, ya, zz - th), (xb, yb, zz - th), (xb, yb, zz + th)]; n2 = np.array([yb - ya, xa - xb, 0]); m.add(q, [((X + 200) / SIZE, (Y + 40) / SIZE)] * 4, [n2] * 4, tint="#e0a040")
    for x, L in ((-1.3, .5), (-.35, .8), (.5, .45), (1.25, .7)): m.tube((x, 9.9 - abs(x) * .1, zz + th + .03), (x, 9.9 - L, zz + th + .04), .13, .10, n=6, caps="1", tint="#ffe07a", kind=3)
    pr = [(-2.95, 10.35), (-1.5, 10.55), (0, 10.62), (1.5, 10.55), (2.95, 10.35)]
    for (xa, ya), (xb, yb) in zip(pr, pr[1:]): m.tube((xa, ya, zz), (xb, yb, zz), .34, n=9, caps="01" if abs(xa) > 2.9 or abs(xb) > 2.9 else "", tint="#c98a45", band="panel")
    for x, y, r in ((-.95, 9.0, .42), (.85, 9.35, .42), (.25, 8.0, .42), (-.35, 7.1, .34), (.98, 8.35, .30)):
        for sg in (1, -1): V = 9; c0 = np.array([x, y, zz + sg * (th + .12)]); rg = [c0 + [r * math.cos(2 * math.pi * i / V), r * math.sin(2 * math.pi * i / V), -sg * .05] for i in range(V)]; m.add([c0] + rg, [((X + 420) / SIZE, (Y + 30) / SIZE)] * (V + 1), [(0, 0, sg)] + [(math.cos(2 * math.pi * i / V) * .8, math.sin(2 * math.pi * i / V) * .8, sg) for i in range(V)], tris=[(0, i, i % V + 1) if sg > 0 else (0, i % V + 1, i) for i in range(1, V + 1)], tint="#b8322a", kind=3)
    for s in (-1, 1): m.tube((s * .5, 4.9, zz), (s * .25, 6.0, zz), .05, n=5, band="iron", tint="#4a5654")
    st.apron(m); m.rect((-6.1, .058, 13.37), (1.0, 0, 0), (0, 0, -6.82), "paving", cut=1.1, kind=7); m.rect((5.1, .058, 13.37), (1.0, 0, 0), (0, 0, -6.82), "paving", cut=1.1, kind=7); return m
PLAMPS = [(-1.2, 7.2, 1.6, 9, 0), (1.2, 9.2, 1.6, 9, 0), (-3.6, 4.0, Z + .9, .6, 0), (0, 4.0, Z + .9, .6, 0), (3.6, 4.0, Z + .9, .6, 0), (-3.6, 1.7, Z + .55, .6, 0), (-1.2, 1.7, Z + .55, .6, 0), (1.2, 1.7, Z + .55, .6, 0), (3.8, 2.7, Z + .7, .4, .3)]
