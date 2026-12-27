"""Chapter 1: one room of the row, a stair to the roof, one small lamp (script/1-egypt.md, scene 1). python house.py <out dir> → house.set + its light.
Mud plaster over mud brick, trodden earth, palm trunks with reeds on them. Measures: places/1-egypt/look-room.md (x' z'). Back wall = the street with door and window; the left wall is THE WALL to Meryt; the field's door is at z 5.22. No column, no painted eye, no tomb."""
import sys, os, numpy as np, world as W
from sdf import *
LAMP1 = (-1.97, .960, 4.23); LAMP2 = (-1.37, .10, 1.22); MOON = (.27, .76, -.59)          # the lamp on the bin (scene 1) · the lamp on the floor by the patch (6, 7) · the moon, south-southeast, 48 degrees up
MUD, BRICK, WOOD, EARTH, CLAY, MAT, LINEN, STRAW = 'plaster', 'stone', 'wood', 'cobble', 'clay', 'brick', 'iron', 'straw'          # surfaces_egypt
def sheet(S, X, tile, tint, thick=.012):
    """a mat or a cloth: X[row, column]; both sides and the rim"""
    m, n = X.shape[:2]; P = np.concatenate([X.reshape(-1, 3), X.reshape(-1, 3) - [0, thick, 0]]); k = m * n; f = [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(m - 1) for i in range(n - 1)]; T = f + [[k + a for a in q[::-1]] for q in f]; rim = [j * n for j in range(m)] + [(m - 1) * n + i for i in range(1, n)] + [j * n + n - 1 for j in range(m - 2, -1, -1)] + [i for i in range(n - 2, 0, -1)]; T += [[rim[i], rim[(i + 1) % len(rim)], k + rim[(i + 1) % len(rim)], k + rim[i]][::-1] for i in range(len(rim))]; S.mesh(P, T, tile, tint, rough=.002, smooth=True)
def mat(S, c, w, l, turn=0, tint='#ffffff', y=.018, curl=.03):
    a, b = np.meshgrid(np.linspace(-.5, .5, 13), np.linspace(-.5, .5, 17)); r = np.radians(turn); R = S.rng.uniform(0, 9); h = y + .006 * np.sin(a * 9 + R) * np.cos(b * 7 + R) + curl * np.clip(np.abs(b) - .40, 0, 1) ** 2 * 60 * (.5 + .5 * np.sin(a * 5 + R)) * .16; x, z = a * w, b * l; sheet(S, np.stack([c[0] + x * np.cos(r) + z * np.sin(r), c[1] + h, c[2] - x * np.sin(r) + z * np.cos(r)], -1), MAT, tint)
def blob(S, f, lo, hi, step, tile, tint, at, ratio=.3, scale=.01):
    import things; things.fromsdf(S, f, lo, hi, step, scale, tile, tint, at, ratio)
def build(S):
    b, c = S.box, S.cyl; R = S.rng; M1, M2, M3 = '#e9d9bd', '#dcc7a6', '#cdb793'; Z0, Z1, X1 = -1.88, 5.22, 2.28; zm, zl = (Z0 + Z1) / 2, Z1 - Z0
    b((0, -.10, zm), (5.2, .2, zl + .7), EARTH, '#d6c3a2', rough=.03, bevel=0)
    def leaf(cx, z, dz, w=.96, h=1.86):          # five old boards, light in the gaps, two cross pieces on the inside
        e = cx - w / 2
        for i, (wd, gp) in enumerate(((.182, .016), (.205, .010), (.160, .022), (.190, .013), (.150, 0))): b((e + wd / 2, h / 2 - .005 + R.uniform(-.01, .012), z), (wd, h - .02, .035), WOOD, ('#b69c7c', '#a88d6c', '#bfa684', '#a58a69', '#b2977a')[i], turn=(0, R.uniform(-1.5, 1.5), R.uniform(-.3, .3)), rough=.010, bevel=.008); e += wd + gp
        [b((cx, y, z + dz), (w - .05, .085, .035), WOOD, '#9d8363', turn=(0, 0, t), rough=.01) for y, t in ((.45, 1), (1.42, -1.5))]
    def frame(cx, z, w=1.0, h=1.9): [b((cx + s * (w / 2 + .03), h / 2, z), (.12, h + .06, .16), WOOD, '#a88f70', turn=(0, 0, s * .6), rough=.014, bevel=.012) for s in (-1, 1)]; b((cx, h + .06, z), (w + .30, .12, .17), WOOD, '#a0866a', turn=(0, 0, .8), rough=.014, bevel=.012)
    # ---- the walls. The back wall is the street's: the front door right, the window left of it
    w = b((0, 1.25, Z0 - .17), (5.0, 2.75, .34), MUD, M1, rough=.045); S.cut(w, S.arch((1.03, -.06, Z0 - .17), 1.0, 1.96, 2, rise=.02)); S.cut(w, S.arch((-.67, 1.0, Z0 - .17), .7, .7, 2, rise=.02)); frame(1.03, Z0 - .05); leaf(1.03, Z0 - .10, .035)
    for i in range(5): b((-.67 - .30 + .15 * i, 1.35, Z0 - .12), (.128, .69, .028), WOOD, '#a98f70', turn=(0, R.uniform(-3, 3), R.uniform(-.6, .6)), rough=.008, bevel=.005)
    b((-.67, 1.35, Z0 - .085), (.70, .06, .03), WOOD, '#97805f', rough=.008)
    # ---- the wall to the field: the back door; through its cracks the gray comes first
    w = b((0, 1.25, Z1 + .17), (5.0, 2.75, .34), MUD, M1, rough=.045); S.cut(w, S.arch((.93, -.06, Z1 + .17), 1.0, 1.96, 2, rise=.02)); frame(.93, Z1 + .05); leaf(.93, Z1 + .10, -.035); S.cut(w, S.arch((.02, 1.20, Z1 - .05), .24, .27, .24, rise=.8))
    # ---- THE WALL, one brick thick, and in it the round place that never dried like the rest
    b((-X1 - .09, 1.25, zm), (.18, 2.75, zl + .6), MUD, M2, rough=.045); n = 26; th = np.linspace(0, 2 * np.pi, n, endpoint=False); q = np.stack([0 * th - X1 + .010 + .006 * np.sin(th * 3), .37 + .29 * np.sin(th) * R.uniform(.95, 1.05, n), 1.37 + .29 * np.cos(th) * R.uniform(.95, 1.05, n)], -1); q2 = q * [1, 1, 1] + np.stack([0 * th + .012, -.03 * np.sin(th), -.03 * np.cos(th)], -1); S.mesh(np.concatenate([q, q2, [[-X1 + .026, .37, 1.37]]]), [[i, (i + 1) % n, n + (i + 1) % n, n + i][::-1] for i in range(n)] + [[n + i, n + (i + 1) % n, 2 * n][::-1] for i in range(n)], MUD, '#a8906e', rough=.002, smooth=True)
    b((X1 + .17, 1.25, zm), (.34, 2.75, zl + .6), MUD, M2, rough=.05)
    # ---- the roof: palm trunks from wall to wall, reeds, mud
    b((0, 2.46, zm), (5.0, .05, zl + .5), MAT, '#b7a27c', rough=.03, bevel=0); [c((0, 2.37 + R.uniform(-.015, .015), z), .068 + R.uniform(-.008, .010), 4.7, WOOD, '#b79a76', turn=(0, 0, 90 + R.uniform(-.5, .5)), n=9, rough=.022) for z in np.arange(Z0 + .35, Z1, .64)]
    # ---- outside: the lane and the wall across; the field
    b((0, -.08, Z0 - 2.4), (11, .2, 4.2), EARTH, '#e9dcc0', rough=.02, bevel=0); b((0, 1.4, Z0 - 4.6), (11, 3, .3), MUD, '#fff3dc', rough=.03); b((0, -.08, Z1 + 3.2), (12, .2, 5.8), EARTH, '#d9c79c', rough=.03, bevel=0)
    # ---- the stair of mud, eleven steps, its foot toward the street
    for i in range(11): b((1.90, .115 + i * .115, 1.17 + (i + .5) * 3 / 11), (.76, .23 + i * .23, .285), MUD, M2 if i % 2 else M1, rough=.028, bevel=.035, segs=2)
    # ---- Grandpa's bench and his mat; the bin for grain with the lamp on it, in the corner beyond the bundle
    b((-1.27, .165, 4.86), (1.80, .35, .70), MUD, M1, rough=.030, bevel=.05, segs=3); mat(S, (-1.27, .335, 4.86), 1.72, .66, 0, '#f2e2bd', curl=0)
    S.lathe((-2.00, 0, 4.24), [(.225, 0), (.240, .12), (.236, .45), (.226, .72), (.218, .83), (.195, .845), (.10, .848), (0, .848)], MUD, '#e3cfac', n=30, rough=.03); S.lathe((LAMP1[0], .845, LAMP1[2] + .03), [(.07, 0), (.095, .006), (.094, .016), (0, .022)], CLAY, '#d9b48c', n=16)
    S.lathe((LAMP1[0], .868, LAMP1[2] + .030), [(.018, 0), (.042, .006), (.052, .020), (.056, .030), (.050, .029), (.030, .014), (0, .011)], CLAY, '#c9a27c', n=16, rough=.002); c((LAMP1[0], .893, LAMP1[2] - .006), .0035, .03, LINEN, '#4a3a2a', n=5, rough=0, turn=(-38, 0, 0))
    blob(S, lambda p: smin(ell(p, (0, 0, 0), (23, 17, 22)) + .9 * np.sin(p[:, 0] * .28 + p[:, 1] * .2) * np.cos(p[:, 2] * .26) + .6 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 8 + p[:, 1] * .15) * step(2, 15, p[:, 1]), smin(cap(p, (0, 15, 0), (4, 23, 1), 3.2, 1.9), cap(p, (0, 15, 0), (-6, 21, 3), 3.0, 1.6), 2), 6), (-27, -19, -26), (27, 27, 26), 1.5, LINEN, '#c9bb9c', (-1.92, .18, 3.67), .22)                    # the bundle: thirty years old, her chair
    # ---- the water jar in its ring, behind the stair
    jar = [(.03, 0), (.10, .10), (.150, .24), (.158, .36), (.128, .47), (.082, .53), (.076, .565), (.094, .585), (.084, .59), (.066, .57), (.06, .50), (0, .5)]; ring = [(.10, 0), (.135, .03), (.125, .07), (.095, .085), (.085, .05), (.09, .01)]
    S.lathe((1.88, 0, 4.72), [(a * 1.2, h) for a, h in ring], CLAY, '#c2ae8c', n=20); S.lathe((1.88, .04, 4.72), [(a * 1.22, h * 1.2) for a, h in jar], CLAY, '#cfc0a2', n=26, rough=.008)
    # ---- the nail for the brick mold, on the stair's wall near the street; the mold hangs there
    Y0, zz = 1.42, -.93; [b((X1 - .045, Y0 + y, zz + x), s_, WOOD, '#a8967c', rough=.004, bevel=.004) for x, y, s_ in ((-.105, 0, (.085, .40, .022)), (.105, 0, (.085, .40, .022)), (0, .19, (.085, .022, .21)), (0, -.19, (.085, .022, .21)))]; c((X1 - .045, Y0 - .28, zz + .118), .013, .26, WOOD, '#b7a486', n=8, rough=.003); c((X1 - .03, Y0 + .23, zz), .006, .08, WOOD, '#6d573f', turn=(0, 0, 80), n=6)
    # ---- on the floor: mats, her mat with the lamb's straw at its foot, the hearth, the bowl with its cloth, the grinding stone
    mat(S, (-1.17, 0, -.93), 1.5, 1.2, 3, '#f4e6c6'); mat(S, (.93, .0, 3.32), .65, 1.25, -2, '#e6d2a6'); mat(S, (-.95, .003, 3.95), 1.25, .80, 4, '#f0dfb8')
    for i in range(60): a, r_ = R.uniform(0, 2 * np.pi), .40 * np.sqrt(R.uniform(0, 1)); c((.83 + r_ * np.cos(a), .012 + .022 * R.uniform(0, 1), 2.17 + r_ * np.sin(a)), .004, R.uniform(.16, .34), STRAW, '#fff0c8', turn=(90 + R.uniform(-7, 7), R.uniform(0, 360), 0), n=4, rough=0, bevel=0, smooth=False)
    S.lathe((-1.02, 0, 2.92), [(.30, 0), (.30, .05), (.27, .08), (.235, .075), (.21, .02), (0, .012)], CLAY, '#a58d74', n=22, rough=.02); [b((-1.02 + .10 * np.cos(a), .035, 2.92 + .10 * np.sin(a)), (.15, .035, .13), MUD, '#7f7466', turn=(R.uniform(-6, 6), R.uniform(0, 90), 0), rough=.012, bevel=.015) for a in (.3, 2.4, 4.4)]
    S.lathe((-.17, 0, .47), [(.13, 0), (.20, .02), (.285, .095), (.335, .180), (.322, .190), (.275, .115), (.19, .045), (0, .038)], WOOD, '#d8b88e', n=26, rough=.006); a, h = np.meshgrid(np.linspace(-1, 1, 17), np.linspace(-1, 1, 17)); r_ = np.hypot(a, h); X = np.stack([-.17 + a * .27 + .02 * np.sin(h * 6), .195 - .06 * np.exp(-r_ * r_ * 1.2) - .10 * np.clip(r_ - .95, 0, 1) + .012 * np.sin(a * 8 + h * 3) + .010 * np.sin(h * 11), .47 + h * .25], -1); sheet(S, X, LINEN, '#efe3ca', .005)
    b((-1.95, .15, -1.51), (.50, .30, .56), BRICK, '#cfc0a4', rough=.02, bevel=.03, segs=2); b((-1.95, .325, -1.51), (.40, .07, .50), MUD, '#b9b2a4', turn=(5, 0, 0), rough=.012, bevel=.02); blob(S, lambda p: ell(p, (0, 0, 0), (9, 3, 4)), (-10, -4, -5), (10, 4, 5), .8, MUD, '#c4bcae', (-1.95, .385, -1.50), .5)
    # ---- straw in bundles, by the street door
    for x, y, z, t in ((1.98, .15, -1.55, 82), (1.96, .15, -1.22, 98), (1.98, .40, -1.40, 90)): c((x, y, z), .125, .56, STRAW, '#ffffff', turn=(90, t, 0), r2=.145, n=11, rough=.04)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); S = W.Set(7); build(S); S.o = [o for o in S.o if o]; S.gather(); S.probe_grid((-2.0, .15, -1.65), (2.0, 1.9, 5.0), (7, 4, 11))
    L = S.bake(dict(sky=dict(sky=1), glow=dict(sun=MOON, soft=.02), lamp1=dict(lamp=LAMP1, r=.025), lamp2=dict(lamp=LAMP2, r=.03)), 1024, int(os.environ.get('SPP', 24))); W.save_set(out + '/house', S, L, ['sky', 'glow', 'lamp1', 'lamp2'], dict(lamps=[list(LAMP1), list(LAMP2)]))
