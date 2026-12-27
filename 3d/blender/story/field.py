"""Chapter 1, behind the row at sunrise: seven back doors, the path, the stubble, the bank, Meryt's black strip (script/1-egypt.md, scene 2; places/1-egypt/plan.py). python field.py <out dir> → field.set + its light.
The file's middle stands at x 2, z -20 of the row's plan (AT). The stalks themselves aren't in here: look/field.js grows them where one looks. Poor people's houses, no two alike; nothing grand, no temple, nothing on the horizon that isn't mud or a tree."""
import sys, os, numpy as np, world as W
from sdf import *
AT = (2., -20.); SUN = np.array([14, 3.2, -1.2]) / np.linalg.norm([14, 3.2, -1.2]); LAMP = (-2.6 - AT[0], .9, -6.2 - AT[1])          # due east, 13 degrees up · a lamp somebody left burning inside Atara's
MUD, BRICK, WOOD, EARTH, CLAY, MAT, LINEN, STRAW = 'plaster', 'stone', 'wood', 'cobble', 'clay', 'brick', 'iron', 'straw'          # surfaces_egypt
HOUSES = [(-21.6, -21.1, 0, 1), (-16.8, -17.6, .10, 0), (-12.0, -11.4, -.06, 1), (-7.2, -7.8, .05, 0), (-2.4, -3.3, 0, 2), (2.4, 3.3, .07, 2), (7.2, 7.8, -.08, 0)]          # middle, back door, a little higher or lower, door: 0 shut 1 ajar 2 open
hexv = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.
def nz(x, z, f, sd): return np.sin(x * f + sd) * np.cos(z * f * 1.13 + sd * 2) + .5 * np.sin(x * f * 2.3 + z * f * 1.7 + sd * 3)
def tone(x, z):
    """what lies on the ground here, as a tint: path, stubble, black strip, the trodden places by the doors"""
    st = lambda a, b, q: np.clip((q - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((q - a) / (b - a), 0, 1)); w = .35 * nz(x, z, .9, 1) + .15 * nz(x, z, 2.7, 4)
    path = st(-12.6, -11.4, z + w) + 0 * x; east = st(10.4, 11.4, x + w) * st(-14.5, -12.5, z + w); tr = np.exp(-(((x - (-12 + (z + 30) * .33 + 1.1 * np.sin(z * .4))) / .55) ** 2)) * (z < -11) * (z > -32); p = np.clip(path + east + .75 * tr, 0, 1)
    strip = st(1.75, 2.3, x + .4 * w) * st(15.2, 14.4, x + w) * st(-30.4, -29.7, z + w) * st(-12.9, -13.6, z + w); c = lambda h: hexv(h)[None]
    a = c('#e9cf98') * (1 + .07 * nz(x, z, .35, 7) + .05 * nz(x, z, 1.9, 2))[:, None]; a = a + (c('#dcc4a0') - a) * p[:, None]; a = a + (c('#4a3b2e') * (1 + .16 * nz(x, z, 1.5, 9))[:, None] - a) * (.92 * strip)[:, None]; return np.clip(a, 0, 1), p, strip
def build(S):
    R = S.rng; b = lambda c, s, *a, **k: S.box((c[0] - AT[0], c[1], c[2] - AT[1]), s, *a, **k); c = lambda q, *a, **k: S.cyl((q[0] - AT[0], q[1], q[2] - AT[1]), *a, **k); arch = lambda q, *a, **k: S.arch((q[0] - AT[0], q[1], q[2] - AT[1]), *a, **k); lathe = lambda q, *a, **k: S.lathe((q[0] - AT[0], q[1], q[2] - AT[1]), *a, **{**dict(n=13), **k})
    # ---- the ground: flat where people walk, a hand up and down where the barley stood
    gx, gz = np.arange(-30.6, 34.6, .92), np.arange(-43, 5.4, .92); X, Z = np.meshgrid(gx, gz); x, z = X.ravel(), Z.ravel(); _, p, _s = tone(x, z); y = -.02 - .022 * (1 - p) * (1 + nz(x, z, 1.4, 3)) * .8; m, n = X.shape
    S.mesh(np.stack([x - AT[0], y, z - AT[1]], -1), [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(m - 1) for i in range(n - 1)], EARTH, '#ffffff', rough=0, smooth=True)
    # ---- the bank: a low ridge of earth, crumbling, higher and lower; the hail stopped here
    def ridge(x0, z0, x1, z1, h, w, k, tint):
        t = np.linspace(0, 1, k); u = np.linspace(-1, 1, 9); L = np.hypot(x1 - x0, z1 - z0); d = np.array([(x1 - x0) / L, (z1 - z0) / L]); T, V = np.meshgrid(t, u, indexing='ij'); s = T * L; hh = h * (1 + .22 * np.sin(s * .9 + 1) + .16 * np.sin(s * 2.3) + .10 * np.sin(s * 6.1 + V * 2)) * np.clip(np.minimum(T, 1 - T) * L / .8, 0, 1) ** .6; pr = np.clip(1 - np.abs(V) ** 1.7, 0, 1); off = V * w * .5 * (1 + .12 * np.sin(s * 1.7)) + .10 * np.sin(s * .7)
        P = np.stack([x0 + d[0] * s - d[1] * off - AT[0], hh * pr + .035 * np.sin(s * 9 + V * 7) * pr - .05 * (1 - pr), z0 + d[1] * s + d[0] * off - AT[1]], -1).reshape(-1, 3); q = 9; S.mesh(P, [[i * q + j, i * q + j + 1, (i + 1) * q + j + 1, (i + 1) * q + j] for i in range(k - 1) for j in range(q - 1)], EARTH, tint, rough=.02, smooth=True)
    ridge(1.5, -30.3, 1.5, -12.95, .40, 1.15, 90, '#d9bf92')
    for a in ((-29.2, 4, -29.2, -42.4), (-29.4, -42.2, 33.2, -42.2), (33.0, -42.4, 33.0, 5)): ridge(*a, .85, 2.2, 54, '#cdb488')
    for i in range(46): t = R.uniform(-30, -13.2); sd = R.choice([-1, 1]); r = R.uniform(.03, .085); b((1.5 + sd * R.uniform(.45, .85), r * .5, t), (r * 2, r * 1.3, r * 1.7), EARTH, '#d2b98e', turn=(R.uniform(0, 40), R.uniform(0, 90), R.uniform(0, 40)), rough=.012, bevel=0)          # clods that rolled off
    # ---- the row from behind
    M = ('#eadabc', '#e2cda8', '#ddc8a8', '#e6d4b2', '#e9d9bb', '#dfcaa9', '#d9c5a4')
    def boards(x0, z0, w, h, ajar=0, tint=0, bv=.008):
        e = -w / 2; a = np.radians(ajar); hx = x0 - w / 2
        for i, k in enumerate((.21, .18, .23, .19, .19)): k = k * w; q = e + w / 2 + k / 2; b((hx + q * np.cos(a), h / 2, z0 + q * np.sin(a)), (k - .012, h - R.uniform(.01, .05), .035), WOOD, ('#b69c7c', '#a88d6c', '#bfa684', '#a58a69', '#b2977a')[(i + tint) % 5], turn=(0, -ajar, R.uniform(-.4, .4)), rough=.010, bevel=bv); e += k
        [b((hx + w / 2 * np.cos(a) + .035 * np.sin(a), y, z0 + w / 2 * np.sin(a) - .035 * np.cos(a)), (w - .06, .08, .03), WOOD, '#9d8363', turn=(0, -ajar, t), rough=.01, bevel=bv) for y, t in ((.42, 1.2), (1.40, -1))]
    for i, (x, dx, up, op) in enumerate(HOUSES):
        h = 2.55 + up; zb = -7.8 + R.uniform(-.03, .05); w = b((x, h / 2 - .1, zb / 2 - .05), (4.86, h + .2, -zb - .1), MUD, M[i], rough=.055, bevel=.05, segs=2)
        S.cut(w, arch((dx, -.06, zb + .1), 1.0 if op == 2 else .9, 1.94, 2.6 if op else .42, rise=.03)); S.cut(w, arch((x, -.06, .02 - .18), .92, 1.9, .5, rise=.03))
        for sx, y in ((-1.35, 1.78), (1.45, 1.86)) if i % 2 else ((1.1, 1.82),):          # holes for the smoke, a hand wide
            if abs(x + sx - dx) > .8: S.cut(w, arch((x + sx, y, zb + .1), .24, .24, .7, rise=.3))
        [b((dx + s * ((1.0 if op == 2 else .9) / 2 + .03), .97, zb - .01), (.11, 1.95, .17), WOOD, '#a88f70', turn=(0, 0, s * .7), rough=.014, bevel=.012) for s in (-1, 1)]; b((dx, 1.97, zb - .015), (1.30, .12, .19), WOOD, '#a0866a', turn=(0, 0, R.uniform(-1, 1)), rough=.014, bevel=.012)
        if op == 0: boards(dx, zb + .13, .88, 1.86, tint=i)
        elif op == 1: boards(dx, zb + .16, .88, 1.86, ajar=58, tint=i)
        else: boards(dx, zb + .20, .96, 1.86, ajar=84, tint=i)
        boards(x, -.30, .9, 1.84, tint=i + 2, bv=0)                                                          # the street side, shut
        for q in np.arange(-2.05, 2.1, .52): c((x + q + R.uniform(-.06, .06), h - .30 + R.uniform(-.03, .03), zb + .02), R.uniform(.045, .065), .56 + R.uniform(-.08, .12), WOOD, '#9b7f5f', turn=(90, 0, 0), n=7, rough=.014, bevel=0)          # the roof beams look out
        ps = [(x, zb + .11, 4.8, .20, 1.), (x - 2.32, zb / 2, .18, -zb - .3, .8), (x + 2.32, zb / 2, .18, -zb - .3, .85), (x, -.12, 4.8, .20, .9)]          # the edge of the roof, put up by hand
        for px, pz, pw, pd, k in ps: hh = (.34 + R.uniform(-.06, .10)) * k; b((px, h + hh / 2 - .05, pz), (pw, hh + .1, pd), MUD, M[(i + 1) % 7], rough=.06, bevel=.05)
        b((x + 1.55 * (-1) ** i, h - .02, zb - .20), (.13, .07, .62), WOOD, '#8f7455', turn=(-9, 0, 0), rough=.012)          # the spout
    # on the roofs: reeds in bundles, a mat on two sticks, jars, a ladder's end
    def bundle(q, l, r, turn, tile=STRAW, tint='#ffffff'): c(q, r, l, tile, tint, turn=(90, turn, 0), r2=r * 1.15, n=11, rough=.05)
    for q, l, r, t in (((-22.6, 2.85, -6.3), 1.5, .17, 82), ((-22.3, 2.85, -5.9), 1.4, .16, 95), ((-13.0, 2.78, -6.6), 1.7, .18, 12), ((-12.6, 2.78, -6.5), 1.6, .16, 20), ((-12.8, 3.05, -6.55), 1.6, .16, 15), ((6.1, 2.75, -6.4), 1.3, .15, 70), ((1.2, 2.88, -6.0), 1.5, .17, 60)): bundle(q, l, r, t)
    jar = [(.09, 0), (.18, .14), (.215, .30), (.18, .46), (.10, .54), (.09, .59), (.125, .63), (.11, .63), (.075, .58), (.08, .52), (0, .45)]
    for q, k, t in (((-17.9, 2.62, -6.9), .8, '#caa182'), ((-7.9, 2.58, -7.0), 1.0, '#d3a585'), ((-7.4, 2.58, -6.8), .7, '#b98d6e'), ((-6.0, 2.58, -7.05), .85, '#cf9f80'), ((8.3, 2.45, -7.0), .8, '#c99a7a')): lathe(q, jar, CLAY, t, sc=k)
    for px, pz in ((-17.6, -4.2), (-15.9, -4.2), (-17.6, -6.4), (-15.9, -6.4)): c((px, 3.25, pz), .03, 1.35, WOOD, '#a48b6a', turn=(R.uniform(-3, 3), 0, R.uniform(-3, 3)), n=7)
    b((-16.75, 3.90, -5.3), (2.1, .035, 2.6), MAT, '#e6d2a6', turn=(2, 1, -3), rough=.05)
    for s in (-.20, .20): c((-14.75 + s, 1.55, -8.22), .026, 3.35, WOOD, '#ab9270', turn=(-13, 0, 0), n=7, rough=.02)
    for k in range(9): y = .28 + k * .34; c((-14.75, y, -8.22 - (1.55 - y) * .231), .017, .50, WOOD, '#a48a68', turn=(0, 0, 90), n=6, rough=.01)
    # against the walls, never in the way: jars, a mud bench, the potter's sherds, sticks, a mortar
    for q, k, t in (((-8.75, 0, -8.03), 1.15, '#d0a080'), ((-9.15, 0, -8.10), .8, '#bf9070'), ((-5.55, 0, -8.02), .95, '#d8ad8b'), ((-19.6, 0, -8.05), 1.0, '#c79a79'), ((5.3, 0, -8.05), 1.05, '#c99c7c')): lathe(q, jar, CLAY, t, sc=k)
    for i in range(15): r = R.uniform(.05, .11); b((-6.2 + R.uniform(-.55, .5), .015, -8.05 + R.uniform(-.18, .16)), (r * 1.6, .016, r), CLAY, '#c4906c', turn=(R.uniform(-14, 14), R.uniform(0, 180), R.uniform(-14, 14)), rough=.006, bevel=0)
    for q, w_ in ((-1.35, 1.5), (-22.8, 1.3), (6.1, 1.2)): b((q, .17, -8.02), (w_, .36, .38), MUD, '#dcc8a6', rough=.035, bevel=.05, segs=2)
    for i in range(9): c((-13.55 + R.uniform(-.1, .1), .75 + R.uniform(-.1, .1), -7.98 + R.uniform(-.05, .02)), R.uniform(.010, .02), R.uniform(1.3, 1.7), WOOD, '#a48b69', turn=(-7 + R.uniform(-3, 3), 0, R.uniform(-9, 9)), n=5, rough=.03)
    lathe((1.1, 0, -8.1), [(.17, 0), (.20, .05), (.22, .30), (.20, .34), (.15, .33), (.10, .14), (0, .12)], BRICK, '#d3c3a6', n=16, rough=.012); c((1.13, .42, -8.06), .032, .72, WOOD, '#a98f70', turn=(14, 20, 6), n=8, rough=.006)
    # ---- the street in front, only what one sees coming round the corner
    b((-7.1, .38, 4.9), (34.4, .86, .36), MUD, '#d8c4a1', rough=.06, bevel=.05, segs=2); lathe((7.6, 0, 4.2), [(.50, 0), (.53, .4), (.46, .82), (.34, .92), (.30, .90), (.40, .78), (.42, .1), (0, .08)], CLAY, '#c49878', n=20, rough=.02)
    # ---- straw somebody has gathered: loose heaps
    for x, z, k in ((-19, -23, 1.), (-19, -36, 1.2), (22, -19, 1.1)):
        a, t = np.meshgrid(np.linspace(0, 2 * np.pi, 22, endpoint=False), np.linspace(0, 1, 8)); r = (1 - t) ** .62 * .62 * k * (1 + .10 * np.sin(a * 3 + x) + .06 * np.sin(a * 7)); y = t ** .8 * .62 * k * (1 + .07 * np.sin(a * 5)); P = np.stack([x + r * np.cos(a) - AT[0], y, z + r * np.sin(a) - AT[1]], -1).reshape(-1, 3); S.mesh(P, [[j * 22 + i, j * 22 + (i + 1) % 22, (j + 1) * 22 + (i + 1) % 22, (j + 1) * 22 + i][::-1] for j in range(7) for i in range(22)], STRAW, '#fff2d0', rough=.03, smooth=True)
        for i in range(80): a = R.uniform(0, 2 * np.pi); t = R.uniform(0, .95); r = (1 - t) ** .62 * .64 * k; c((x + r * np.cos(a), t ** .8 * .62 * k + .015, z + r * np.sin(a)), .0055, R.uniform(.25, .5), STRAW, '#fff0c8', turn=(90 + R.uniform(-35, 35), np.degrees(-a) + R.uniform(-60, 60), 0), n=3, rough=0, bevel=0, smooth=False)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); S = W.Set(11); build(S); S.o = [o for o in S.o if o]; S.gather(); up = S.N[:, :, 1].min(1) if S.N.ndim == 3 else S.N[:, 1]; lo = S.P[:, :, 1].max(1); S.flat = (S.K == W.TILES.index(EARTH)) & (up > .9) & (lo < .02); C3 = np.repeat(S.C[:, None], 3, 1); q = S.P[S.flat].reshape(-1, 3); C3[S.flat] = tone(q[:, 0] + AT[0], q[:, 2] + AT[1])[0].reshape(-1, 3, 3); S.C = C3; print('triangles', len(S.P), 'open ground', int(S.flat.sum()))
    S.probe_grid((-26, .2, -20.5), (20, 1.9, 12.0), (17, 3, 14)); L = S.bake(dict(sky=dict(sky=1), glow=dict(glow=(.95, .22, -.1), k=5, pow=5), sun=dict(sun=tuple(SUN), soft=.012), lamp2=dict(lamp=LAMP, r=.05)), 1024, int(os.environ.get('SPP', 24))); W.save_set(out + '/field', S, L, ['sky', 'glow', 'sun', 'lamp2'], dict(lamps=[[0, 99, 0], list(LAMP)], sun=1, at=[AT[0], 0, AT[1]]))
