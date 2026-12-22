"""The storefronts of Avenue J: three fronts on one plan (the game's town_mw_store: 10 x 13 m, front wall at z 6.5, the door at
x 2.45..3.55, the window x -4.3..1.7, the sign 8.4 x 0.9 m at y 4.05) + a light far version of each."""
from kit import Mesh
import math
Z = 6.5
STONE, WOOD, TRIM, AWN, WALL = dict(slot=0), dict(slot=4, tint="#2f6f5e"), dict(slot=3, tint="#efe4cf"), dict(slot=2, tint="#c0392b"), dict(slot=1, tint="#b5573f")

def pier(m, x0, x1):
    m.block(x0 - .04, x1 + .04, 0, .34, Z - .1, Z + .40, "stone", c=.03)
    m.block(x0, x1, .34, 2.72, Z - .1, Z + .32, "stone", faces="flr", c=.035, cut=1.2)
    m.mould(x0 - .05, x1 + .05, [(Z - .1, 2.70), (Z + .36, 2.72), (Z + .42, 2.80), (Z + .42, 2.92), (Z + .30, 2.98), (Z - .1, 2.98)], "stone", v=(.52, .98), cut=9)

def shopwindow(m, x0, x1, y0, y1, room=0, goods=0, bars=(-2.3, -.3)):
    zg = Z + .08
    # the glass: uv = metres in the shop's room (0,0 = the window's middle at the room's floor); tint carries which room + goods
    n = 3; cx = (x0 + x1) / 2
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        m.add([(a, y0, zg), (b, y0, zg), (b, y1, zg), (a, y1, zg)], [((a - cx) / 8 + .5, (y0) / 8), ((b - cx) / 8 + .5, (y0) / 8), ((b - cx) / 8 + .5, y1 / 8), ((a - cx) / 8 + .5, y1 / 8)], tint=(room / 16 + .001, goods / 16 + .001, 0), kind=2, ao=False)
    for x in bars: m.block(x - .035, x + .035, y0, y1, zg, Z + .155, "paint", faces="flr", **WOOD)
    m.block(x0, x1, 2.12, 2.19, zg, Z + .15, "paint", faces="ftu", cut=9, **WOOD)
    m.block(x0, x1, y1, y1 + .16, zg, Z + .16, "paint", faces="fu", cut=3, **WOOD)
    for a, b in ((x0 - .10, x0), (x1, x1 + .10)): m.block(a, b, y0, y1 + .16, zg - .1, Z + .16, "paint", faces="flr", cut=1.4, **WOOD)

def groundfloor(m, awning="slope"):
    pier(m, -4.98, -4.44); pier(m, 4.44, 4.98)
    # the bulkhead under the glass, its sill, the kick
    m.fitrect_run = None
    m.block(-4.42, 1.82, .05, .38, Z, Z + .22, "panel", faces="f", cut=1.1, **WOOD) if False else None
    for i in range(6):
        a = -4.42 + i * 1.04; m.fitrect((a, .07, Z + .20), (1.04, 0, 0), (0, .31, 0), "panel", u0=0, **WOOD)
    m.rect((-4.42, 0, Z + .23), (6.24, 0, 0), (0, .07, 0), "stone", cut=3)
    m.mould(-4.44, 1.84, [(Z + .20, .36), (Z + .29, .38), (Z + .29, .42), (Z + .08, .45)], "paint", cut=2.1, caps=False, **WOOD)
    shopwindow(m, -4.32, 1.72, .43, 2.62)
    # the door's frame, its transom light, the step; the panelled wall beside it
    m.block(1.82, 2.40, 0, 2.78, Z - .1, Z + .22, "panel", faces="fr", cut=1.4, **WOOD)
    m.block(3.60, 4.46, 0, 2.78, Z - .1, Z + .22, "panel", faces="fl", cut=1.4, **WOOD)
    m.block(2.40, 3.60, 2.30, 2.38, Z - .1, Z + .20, "paint", faces="fu", cut=9, **WOOD)
    m.pic((2.40, 2.38, Z + .10), (1.2, 0, 0), (0, .34, 0), "win1", sub=(.14, .30, .86, .42), kind=1)
    m.block(2.36, 3.64, 0, .06, Z, Z + .62, "stone", faces="flrt", c=.02, cut=2)
    m.rect((2.40, 0, Z), (0, 0, .22), (0, 2.3, 0), "paint", cut=2, **WOOD); m.rect((3.60, 0, Z + .22), (0, 0, -.22), (0, 2.3, 0), "paint", cut=2, **WOOD)
    m.rect((2.38, 0, Z + .004), (1.24, 0, 0), (0, 2.36, 0), "paint", cut=2, tint="#2b211d")          # (the dark behind the door's edges)
    # the lintel over it all, behind the awning
    m.rect((-4.46, 2.78, Z + .16), (8.92, 0, 0), (0, .64, 0), "paint", cut=2.3, sv=.35, **WOOD)

def fascia(m, lamps=(-2.9, 0, 2.9)):
    """the sign board: a frame, the painted sign itself (kind 5: the runtime sheet), a crown, the gooseneck lamps"""
    m.block(-4.98, 4.98, 3.42, 4.62, Z, Z + .12, "paint", faces="flr", cut=2.5, **WOOD)
    x0, x1, y0, y1, z = -4.2, 4.2, 3.60, 4.50, Z + .19
    m.add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1), (1, 1), (1, 0), (0, 0)], kind=5, ao=False)
    for a, b, c, d in ((x0 - .10, x1 + .10, y1, y1 + .09), (x0 - .10, x1 + .10, y0 - .09, y0)): m.block(a, b, c, d, Z + .1, Z + .25, "paint", faces="ftu", c=0, cut=4.4, **TRIM)
    for a in (x0 - .10, x1): m.block(a, a + .10, y0, y1, Z + .1, Z + .25, "paint", faces="flr", **TRIM)
    m.mould(-5.0, 5.0, [(Z + .12, 4.60), (Z + .20, 4.66), (Z + .34, 4.70), (Z + .40, 4.80), (Z + .40, 4.86), (Z, 4.92)], "cornice", v=(.6, 1), cut=2.5, **TRIM)
    for x in lamps:
        P = [(x, 4.74, Z + .30), (x, 5.00, Z + .52), (x, 5.02, Z + .72), (x, 4.90, Z + .84)]
        for a, b in zip(P, P[1:]): m.tube(a, b, .022, n=4, band="iron", tint="#2c2a30")
        m.lathe((x, 4.68, Z + .86), [(.17, 0), (.15, .06), (.06, .20), (.03, .24)], n=8, band="paint", tint="#2f6f5e", slot=4)
        m.add([(x - .10, 4.70, Z + .76), (x + .10, 4.70, Z + .76), (x + .10, 4.70, Z + .96), (x - .10, 4.70, Z + .96)], [(.1, .82)] * 4, [(0, -1, 0)] * 4, tint="#fff1cf", kind=4, ao=False)

def awning(m, kind="slope", x0=-4.94, x1=4.94):
    if kind == "slope": pr = [(Z + 1.34, 2.80), (Z + .10, 3.40)]
    else: pr = [(Z + 1.12, 2.80)] + [(Z + .10 + 1.02 * math.cos(a), 2.80 + .60 * math.sin(a)) for a in (math.pi * k / 8 for k in (1, 2, 3, 4))]
    ln = sum(math.dist(pr[i], pr[i + 1]) for i in range(len(pr) - 1)); n = 25; w = (x1 - x0) / n; acc = 0
    from layout import BANDS, SIZE
    X, Y, W, H, _, _ = BANDS["awning"]; V = lambda t: (Y + 2 + t * (H * .80 - 2)) / SIZE; edge = pr[0]
    for i in range(len(pr) - 1):
        L = math.dist(pr[i], pr[i + 1]); t0, t1 = 1 - acc / ln, 1 - (acc + L) / ln; acc += L; nn = []
        for q in (i, i + 1):
            a, b = pr[max(0, q - 1)], pr[min(len(pr) - 1, q + 1)]; dz, dy = b[0] - a[0], b[1] - a[1]; nn.append((0, -dz, dy))
        nn = [(0, abs(v[1]), abs(v[2])) for v in nn]
        for j in range(0, n, 5):          # (five stripes = 2 m of the painted cloth, stretched to fit)
            jj = min(n, j + 5); xa, xb = x0 + j * w, x0 + jj * w; ua = (j % 10) / 10; ub = ua + (jj - j) / 10
            m.add([(xa, pr[i][1], pr[i][0]), (xb, pr[i][1], pr[i][0]), (xb, pr[i + 1][1], pr[i + 1][0]), (xa, pr[i + 1][1], pr[i + 1][0])], [((X + ua * W) / SIZE, V(t0)), ((X + ub * W) / SIZE, V(t0)), ((X + ub * W) / SIZE, V(t1)), ((X + ua * W) / SIZE, V(t1))], [nn[0], nn[0], nn[1], nn[1]], **AWN)
    # the scalloped valance: one tongue a stripe
    z, y = edge
    for j in range(n):
        xa, xb = x0 + j * w, x0 + (j + 1) * w; ua, ub = ((j % 10) + .03) / 10, ((j % 10) + .97) / 10; pts = [(0, 0), (0, -.17), (.2, -.235), (.5, -.26), (.8, -.235), (1, -.17), (1, 0)]
        m.add([(xa + p * w, y + q, z + .012) for p, q in pts], [((X + (ua + (ub - ua) * p) * W) / SIZE, (Y + H * .80 - q * H * .7) / SIZE) for p, q in pts], [(0, .15, 1)] * 7, tris=[(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5), (0, 5, 6)], **AWN)
    # its cheeks + the dark underside
    for x, sg in ((x0, -1), (x1, 1)):
        pts = [(x, y0_, z0_) for z0_, y0_ in pr] + [(x, 2.80, Z + .10)]; k = len(pts); u = (X + 40) / SIZE
        m.add(pts, [(u, V(.5))] * k, [(sg, 0, 0)] * k, tris=[(0, i + 1, i) if sg < 0 else (0, i, i + 1) for i in range(1, k - 1)], **AWN)
    for j in range(3):
        xa, xb = x0 + (x1 - x0) * j / 3, x0 + (x1 - x0) * (j + 1) / 3
        m.add([(xa, 3.36, Z + .12), (xb, 3.36, Z + .12), (xb, y + .01, z - .02), (xa, y + .01, z - .02)], [((X + 40) / SIZE, V(.4))] * 4, [(0, -.8, -.3)] * 4, tint="#8d2f26", slot=2)

def upwindow(m, cx, y0, w, h, pic, style="flat", ac=False):
    x0, x1, y1 = cx - w / 2, cx + w / 2, y0 + h; zi = Z - .14
    m.pic((x0, y0, zi), (w, 0, 0), (0, h, 0), pic, kind=1)
    for o, a in (((x0, y0, Z), (0, 0, zi - Z)), ((x1, y0, zi), (0, 0, Z - zi))): m.rect(o, a, (0, h, 0), "brick", cut=2, **WALL)
    m.rect((x0, y1, zi), (w, 0, 0), (0, 0, Z - zi), "stone", cut=2)
    m.block(x0 - .10, x1 + .10, y0 - .13, y0, zi, Z + .12, "stone", faces="flrtu", c=.02, cut=2)
    if style == "flat":
        m.block(x0 - .14, x1 + .14, y1, y1 + .24, Z - .02, Z + .07, "stone", faces="flru", c=.015, cut=2)
        m.block(cx - .10, cx + .10, y1 - .02, y1 + .30, Z, Z + .12, "stone", faces="flrtu", c=.02)
    if style == "arch":
        n = 7; r0, rise = w / 2, .16
        P = lambda t, k: (cx + (r0 + k) * math.cos(math.pi * (1 - t)) * (1 if k == 0 else 1.0), y1 + (rise + k) * math.sin(math.pi * t) ** .8)
        for i in range(n):
            a, b = i / n, (i + 1) / n; o = .05 if i == n // 2 else 0; q = [P(a, 0), P(b, 0), P(b, .22 + o), P(a, .22 + o)]
            m.add([(x, y, Z + .05 + o) for x, y in q], [((300 + (i % 2) * 200 + 170 * u) / 2048, (1150 - 60 * v) / 2048) for u, v in ((0, 0), (1, 0), (1, 1), (0, 1))], tint="#ffffff" if i % 2 else "#efe6d8")
        m.add([(x0, y1, Z + .02)] + [(P(i / n, 0)[0], P(i / n, 0)[1], Z + .02) for i in range(1, n)][::1] + [(x1, y1, Z + .02)], [(500 / 2048, 1120 / 2048)] * (n + 1), [(0, 0, 1)] * (n + 1), tris=[(0, i + 1, i) for i in range(1, n)])
    if ac:
        a, b = cx - .34, cx + .34; g = dict(tint="#d8d3c6"); m.block(a, b, y0 - .02, y0 + .42, Z - .1, Z + .44, "paint", faces="lrtu", cut=2, **g); m.rect((a, y0 - .02, Z + .44), (.68, 0, 0), (0, .44, 0), "shutter", sv=.95, **g)
        for s in (-1, 1): m.tube((cx + s * .26, y0 - .28, Z + .02), (cx + s * .26, y0 - .03, Z + .40), .018, n=3, band="iron", tint="#3a3840")

def upper(m, wins, y0=4.90, top=7.02, cut=1.3):
    """brick round the openings (wins = [(cx, sill, w, h)], left to right)"""
    xs = [-5.0]
    for cx, a, w, h in wins: xs += [cx - w / 2, cx + w / 2]
    xs.append(5.0)
    for i in range(0, len(xs), 2): m.rect((xs[i], y0, Z), (xs[i + 1] - xs[i], 0, 0), (0, top - y0, 0), "brick", u0=xs[i] + 5, v0=0, cut=cut, **WALL)
    for cx, a, w, h in wins:
        if a > y0: m.rect((cx - w / 2, y0, Z), (w, 0, 0), (0, a - y0, 0), "brick", u0=cx - w / 2 + 5, cut=1.4, **WALL)
        m.rect((cx - w / 2, a + h, Z), (w, 0, 0), (0, top - a - h, 0), "brick", u0=cx - w / 2 + 5, v0=a + h - y0, cut=1.4, **WALL)

def apron(m, z1=13.37):
    """the pavement in front, wall to kerb, carrying the building's occlusion and its lamps' light"""
    m.rect((-5.1, .058, z1), (10.2, 0, 0), (0, 0, 6.55 - z1), "paving", cut=1.02, kind=7)
def shell(m, top, cut=6):
    apron(m)
    for x, z0, dz in ((-5.0, -6.5, 13.0), (5.0, 6.5, -13.0)): m.rect((x, 0, z0), (0, 0, dz), (0, top, 0), "brick", cut=cut, **WALL)
    m.rect((5.0, 0, -6.5), (-10, 0, 0), (0, top, 0), "brick", cut=cut, **WALL)
    m.rect((-5, top - .35, 6.3), (10, 0, 0), (0, 0, -12.8), "roof", cut=20, sv=.02, tint="#cfc6c4", ao=False)

def tin_cornice(m, y=7.02, x0=-5.0, x1=5.0):
    m.mould(x0, x1, [(Z, y), (Z + .10, y + .02), (Z + .12, y + .16), (Z + .22, y + .30), (Z + .26, y + .38), (Z + .52, y + .46), (Z + .56, y + .56), (Z + .50, y + .64), (Z - .2, y + .70)], "cornice", cut=2.5, v=(1, 0), **TRIM)
    for i in range(6):
        x = x0 + .32 + i * (x1 - x0 - .64) / 5; m.block(x - .09, x + .09, y + .04, y + .44, Z, Z + .40, "paint", faces="flru", c=.02, **TRIM)
def step_parapet(m, y=7.02):
    for a, b, h in ((-5, -2.2, .28), (-2.2, 2.2, .85), (2.2, 5, .28)):
        m.rect((a, y, Z), (b - a, 0, 0), (0, h, 0), "brick", u0=a + 5, v0=y - 4.9, cut=1.4, **WALL); m.block(a - .05, b + .05, y + h, y + h + .13, Z - .3, Z + .12, "stone", faces="fblrtu", c=.025, cut=2.4)
    for s in (-1, 1): m.rect((s * 2.2, y, Z - (.3 if s > 0 else 0)) if s < 0 else (2.2, y, Z), (0, 0, -.3), (0, .85, 0), "brick", cut=2, **WALL)
    m.block(-.55, .55, y + .22, y + .66, Z, Z + .06, "stone", faces="flrtu", c=.02)
def corbel(m, y=7.02):
    for k, (d, h) in enumerate(((.07, .10), (.14, .10), (.21, .10))): m.block(-5, 5, y + k * .10, y + (k + 1) * .10, Z, Z + d, "brick", faces="flru", v0=k * .125, cut=2.5, **WALL)
    for i in range(20): x = -4.75 + i * .5; m.block(x - .12, x + .12, y - .14, y, Z, Z + .07, "brick", faces="flru", **WALL)
    m.block(-5.05, 5.05, y + .30, y + .46, Z - .25, Z + .30, "stone", faces="flrtu", c=.03, cut=2.6)

def fire_escape(m, x0=-1.7, x1=1.7, y=4.98, d=.95):
    I = dict(band="iron", tint="#5b7570"); z0, z1 = Z + .02, Z + d
    for i in range(7): zz = z0 + .10 + i * (d - .15) / 6; m.block(x0, x1, y - .03, y, zz - .035, zz + .035, faces="ftu", cut=9, **I)
    for x in (x0, x1): m.block(x - .025, x + .025, y - .08, y, z0, z1, faces="lru", cut=9, **I)
    for h in (.42, .84):
        m.block(x0, x1, y + h - .02, y + h + .02, z1 - .02, z1 + .02, faces="ftu", cut=9, **I)
        for x in (x0, x1): m.block(x - .02, x + .02, y + h - .02, y + h + .02, z0, z1, faces="lrt", cut=9, **I)
    for i in range(13): x = x0 + i * (x1 - x0) / 12; m.block(x - .012, x + .012, y, y + .84, z1 - .012, z1 + .012, faces="flr", cut=9, **I)
    for s in (x0, x1): m.tube((s, y - .55, Z), (s, y - .05, z1 - .1), .02, n=3, **I)
    for x in (x1 - .62, x1 - .22): m.block(x - .02, x + .02, y - .55, y + .9, z1 + .04, z1 + .08, faces="flr", cut=9, **I)
    for i in range(5): m.block(x1 - .62, x1 - .22, y - .45 + i * .25, y - .42 + i * .25, z1 + .045, z1 + .075, faces="ftu", cut=9, **I)
    # what the neighbour keeps on it: two pots, a broom
    for x, c in ((x0 + .35, "#c65d3b"), (x0 + .72, "#d98b4a")): m.lathe((x, y, z1 - .25), [(.10, 0), (.14, .22), (.14, .25), (0.0, .24)], n=7, tint=c); m.lathe((x, y + .2, z1 - .25), [(.10, 0), (.20, .14), (.15, .30), (0, .38)], n=6, band="leaves", tint="#6fae57", kind=6)

def storeA():
    m = Mesh("storeA"); groundfloor(m); awning(m, "slope"); fascia(m); W = [(-3, 5.12, 1.2, 1.5), (0, 5.12, 1.2, 1.5), (3, 5.12, 1.2, 1.5)]; upper(m, W)
    for i, (a, b, c, d) in enumerate(W): upwindow(m, a, b, c, d, "win%d" % (i * 1 % 4), "flat", ac=i == 2)
    shell(m, 7.6); tin_cornice(m); return m
def storeB():
    m = Mesh("storeB"); groundfloor(m); awning(m, "round"); fascia(m, (-2.2, 2.2)); W = [(-3.05, 5.1, 1.25, 1.35), (-1.45, 5.1, 1.25, 1.35), (1.45, 5.1, 1.25, 1.35), (3.05, 5.1, 1.25, 1.35)]; upper(m, W)
    for i, (a, b, c, d) in enumerate(W): upwindow(m, a, b, c, d, "win%d" % [2, 0, 3, 1][i], "flat", ac=i == 1)
    shell(m, 7.3); step_parapet(m); return m
def storeC():
    m = Mesh("storeC"); groundfloor(m); awning(m, "slope"); fascia(m); W = [(-3.2, 5.12, 1.2, 1.4), (0, 5.02, 1.25, 1.62), (3.2, 5.12, 1.2, 1.4)]; upper(m, W)
    for i, (a, b, c, d) in enumerate(W): upwindow(m, a, b, c, d, "win%d" % [3, 1, 2][i], "arch" if i != 1 else "arch", ac=i == 0)
    fire_escape(m); shell(m, 7.35); corbel(m); return m
def roller():
    """the window's roll-down shutter, all the way down (the game rolls it: block.js › rollShutters)"""
    m = Mesh("roller"); x0, x1, y0, y1, n = -4.34, 1.74, .44, 2.64, 5
    for i in range(n): h = (y1 - y0) / n; m.rect((x0, y0 + i * h, Z + .178), (x1 - x0, 0, 0), (0, h - 1e-4, 0), "shutter", cut=3.1, sv=.419 / h, tint="#c4c9cc", slot=0)
    m.rect((x0, y0 - .02, Z + .19), (x1 - x0, 0, 0), (0, .07, 0), "iron", cut=3.1, tint="#7e858a"); return m
def papered():
    """COMING SOON: brown paper and notices over the whole window"""
    m = Mesh("papered"); x0, x1, y0, y1 = -4.30, 1.70, .44, 2.12
    for i in range(4): a = x0 + (x1 - x0) * i / 4; m.pic((a, y0, Z + .10), ((x1 - x0) / 4, 0, 0), (0, y1 - y0, 0), "posters", sub=[(0, 0, 1, .98), (0, .02, 1, 1)][i % 2])
    return m
def leaf(k=0):
    """the door's leaf in the game's own door box (unit cube): drawn with the town's door matrices, so it opens as today's"""
    m = Mesh("door%d" % k); m.pic((-.5, -.5, .52), (1, 0, 0), (0, 1, 0), "door%d" % k, kind=1); m.pic((.5, -.5, -.52), (-1, 0, 0), (0, 1, 0), "door%d" % k, kind=1); m.fitrect((-.5, -.5, -.52), (0, 0, 1.04), (0, 1, 0), "paint", **WOOD); m.fitrect((.5, -.5, .52), (0, 0, -1.04), (0, 1, 0), "paint", **WOOD); return m

# after dark: the goosenecks over the sign, the window's own light on its frame, the sill and the underside of the awning
_goose = lambda xs: [(x, 4.66, Z + .86, .85, .85) for x in xs]
_win = [(-3.2, 1.7, Z + .55, .5, 0), (-1.3, 1.7, Z + .55, .5, 0), (.6, 1.7, Z + .55, .5, 0), (3.0, 2.6, Z + .7, .35, .3)]
LAMPS = {"storeA": _goose((-2.9, 0, 2.9)) + _win, "storeB": _goose((-2.2, 2.2)) + _win, "storeC": _goose((-2.9, 0, 2.9)) + _win}
