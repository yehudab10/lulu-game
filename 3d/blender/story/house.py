"""Chapter 1: one room of the row, a stair to the roof, one small lamp (script/1-egypt.md, scene 1). python house.py <out dir> → house.set + its light.
Mud plaster over mud brick, trodden earth, palm trunks with reeds on them. The door is at the back on the left: the full moon stands behind it and comes in through the cracks. No column, no painted eye, no tomb."""
import sys, os, numpy as np, world as W
from sdf import *
LAMP1 = (1.02, .905, -1.30); LAMP2 = (-.95, 1.36, -1.86); MOON = (-.30, .62, -.72)
MUD, BRICK, WOOD, EARTH, CLAY, MAT, LINEN, STRAW = 'plaster', 'stone', 'wood', 'cobble', 'clay', 'brick', 'iron', 'straw'          # surfaces_egypt
def sheet(S, X, tile, tint, thick=.012):
    """a mat or a cloth: X[row, column]; both sides and the rim"""
    m, n = X.shape[:2]; P = np.concatenate([X.reshape(-1, 3), X.reshape(-1, 3) - [0, thick, 0]]); k = m * n; f = [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(m - 1) for i in range(n - 1)]; T = f + [[k + a for a in q[::-1]] for q in f]; rim = [j * n for j in range(m)] + [(m - 1) * n + i for i in range(1, n)] + [j * n + n - 1 for j in range(m - 2, -1, -1)] + [i for i in range(n - 2, 0, -1)]; T += [[rim[i], rim[(i + 1) % len(rim)], k + rim[(i + 1) % len(rim)], k + rim[i]][::-1] for i in range(len(rim))]; S.mesh(P, T, tile, tint, rough=.002, smooth=True)
def mat(S, c, w, l, turn=0, tint='#ffffff', y=.018, curl=.03):
    a, b = np.meshgrid(np.linspace(-.5, .5, 13), np.linspace(-.5, .5, 17)); r = np.radians(turn); R = S.rng.uniform(0, 9); h = y + .006 * np.sin(a * 9 + R) * np.cos(b * 7 + R) + curl * np.clip(np.abs(b) - .40, 0, 1) ** 2 * 60 * (.5 + .5 * np.sin(a * 5 + R)) * .16; x, z = a * w, b * l; sheet(S, np.stack([c[0] + x * np.cos(r) + z * np.sin(r), c[1] + h, c[2] - x * np.sin(r) + z * np.cos(r)], -1), MAT, tint)
def blob(S, f, lo, hi, step, tile, tint, at, ratio=.3, scale=.01):
    import things; things.fromsdf(S, f, lo, hi, step, scale, tile, tint, at, ratio)
def build(S):
    b, c = S.box, S.cyl; R = S.rng; M1, M2, M3 = '#e9d9bd', '#dcc7a6', '#cdb793'
    b((0, -.10, -.1), (5.2, .2, 4.6), EARTH, '#d6c3a2', rough=.03, bevel=0)
    # ---- the walls. Where the plaster came off, the bricks show
    w = b((0, 1.25, -2.05), (5.0, 2.75, .34), MUD, M1, rough=.045); S.cut(w, S.arch((-1.42, -.06, -2.05), .84, 1.80, 2, rise=.10)); S.cut(w, S.arch((-.62, 1.24, -1.80), .24, .27, .24, rise=.8)); S.cut(w, S.arch((.98, 1.52, -1.80), .22, .24, .24, rise=.8))
    for x, y, w_, h_ in ((-.86, .30, .40, .62), (1.55, 1.98, 1.0, .74)): n = 15; th = np.linspace(0, 2 * np.pi, n, endpoint=False); q = np.stack([x + w_ / 2 * np.cos(th) * R.uniform(.7, 1.15, n), y + h_ / 2 * np.sin(th) * R.uniform(.7, 1.15, n), 0 * th - 1.872], -1); S.mesh(np.concatenate([q, [[x, y, -1.868]]]), [[i, (i + 1) % n, n] for i in range(n)], BRICK, '#e6d3b4', rough=0)
    b((-2.32, 1.25, -.1), (.34, 2.75, 4.6), BRICK, '#e8d6b8', rough=.05); b((2.40, 1.25, -.1), (.34, 2.75, 4.6), MUD, M2, rough=.05); b((0, 1.25, 2.30), (5.0, 2.75, .3), MUD, M2, rough=.04)
    # ---- the roof: palm trunks, reeds, mud
    b((0, 2.60, -.1), (5.0, .05, 4.6), MAT, '#b7a27c', rough=.03, bevel=0); [c((-2.0 + i * .62, 2.49 + R.uniform(-.02, .02), -.1), .068 + R.uniform(-.008, .010), 4.5, WOOD, '#b79a76', turn=(90, 0, R.uniform(-.5, .5)), n=9, rough=.022) for i in range(7)]
    # ---- the door: five old boards, two cross pieces; the moon stands behind it. Outside: the street wall opposite, white with it
    e = -1.85
    for i, (wd, gp) in enumerate(((.150, .020), (.175, .013), (.135, .030), (.160, .016), (.150, .012))): b((e + wd / 2, .885 + R.uniform(-.01, .012), -2.02), (wd, 1.79, .035), WOOD, ('#b69c7c', '#a88d6c', '#bfa684', '#a58a69', '#b2977a')[i], turn=(0, R.uniform(-1.5, 1.5), R.uniform(-.35, .35)), rough=.010, bevel=.008); e += wd + gp
    [b((-1.42, y, -1.985), (.80, .085, .035), WOOD, '#9d8363', turn=(0, 0, t), rough=.01) for y, t in ((.45, 1), (1.42, -1.5))]
    b((-1.6, -.08, -4.4), (9, .2, 4.4), EARTH, '#e9dcc0', rough=.02, bevel=0); b((-1.6, 1.4, -6.6), (9, 3, .3), MUD, '#fff3dc', rough=.03)
    # ---- the bench of mud brick along the back wall, a mat on it; the bin for grain, the lamp stands on it
    b((.18, .175, -1.66), (1.16, .37, .50), MUD, M1, rough=.030, bevel=.05, segs=3); mat(S, (.20, .355, -1.65), 1.06, .50, 0, '#f2e2bd', curl=0)
    S.lathe((1.05, 0, -1.40), [(.245, 0), (.262, .12), (.258, .45), (.246, .72), (.238, .83), (.215, .845), (.10, .848), (0, .848)], MUD, '#e3cfac', n=22, rough=.03); S.lathe((1.05, .845, -1.36), [(.10, 0), (.13, .008), (.128, .020), (0, .026)], CLAY, '#d9b48c', n=16)
    S.lathe((LAMP1[0], .868, LAMP1[2] - .012), [(.018, 0), (.042, .006), (.052, .020), (.056, .030), (.050, .029), (.030, .014), (0, .011)], CLAY, '#c9a27c', n=16, rough=.002); c((LAMP1[0], .892, LAMP1[2] + .012), .0035, .03, LINEN, '#4a3a2a', n=5, rough=0, turn=(38, 0, 0))
    # ---- the stair to the roof, brick with worn plaster, on the right
    for i in range(7): b((1.90, .135 + i * .135, .55 - i * .29), (.68, .29 + i * .27, .32), MUD, M2 if i % 2 else M1, rough=.030, bevel=.035, segs=2)
    # ---- by the door: the water jar in its ring, a cup over its mouth; a peg with the carrying cloth
    S.lathe((-.42, 0, -1.70), [(.10, 0), (.135, .03), (.125, .07), (.095, .085), (.085, .05), (.09, .01)], CLAY, '#d6ad84', n=18); S.lathe((-.42, .04, -1.70), [(.03, 0), (.10, .10), (.150, .24), (.158, .36), (.128, .47), (.082, .53), (.076, .565), (.094, .585), (.084, .59), (.066, .57), (.06, .50), (0, .5)], CLAY, '#e6c29a', n=22, rough=.008)
    c((.42, 1.66, -1.83), .013, .13, WOOD, '#8d7050', turn=(82, 0, 0), n=7, rough=.004); 
    a, h = np.meshgrid(np.linspace(-1, 1, 23), np.linspace(0, 1, 19)); wd = .035 + .135 * h ** .6; X = np.stack([.42 + a * wd + .012 * np.sin(h * 6 + a), 1.655 - .60 * h - .04 * a * a * h + .02 * np.sin(a * 7), -1.80 - .035 + (.018 + .022 * h) * np.sin(a * 10 + 1.5 * np.sin(h * 2.6)) * (1 - .25 * h) + .03 * (1 - h)], -1); sheet(S, X, LINEN, '#e6dac0', .004)
    # ---- the brick mold on its nail: a frame without a bottom, a handle, the wood gray with mud
    X0, Y0 = -.10, 1.60; [b((X0 + x, Y0 + y, -1.845), s_, WOOD, '#a8967c', rough=.004, bevel=.004) for x, y, s_ in ((-.105, 0, (.022, .40, .085)), (.105, 0, (.022, .40, .085)), (0, .19, (.21, .022, .085)), (0, -.19, (.21, .022, .085)))]; c((X0 + .118, Y0 - .28, -1.845), .013, .26, WOOD, '#b7a486', n=8, rough=.003); c((X0, Y0 + .23, -1.86), .006, .08, WOOD, '#6d573f', turn=(80, 0, 0), n=6)
    # ---- the floor: mats, the dough bowl with its cloth, straw in the corner, a grindstone
    mat(S, (-.15, 0, -.62), 1.55, .92, 5, '#f4e6c6'); mat(S, (.55, .004, .72), .80, 1.70, -76, '#e6d2a6')
    S.lathe((1.02, 0, -.62), [(.13, 0), (.20, .02), (.285, .085), (.325, .150), (.312, .158), (.270, .100), (.19, .045), (0, .038)], WOOD, '#d8b88e', n=26, rough=.006)
    a, h = np.meshgrid(np.linspace(-1, 1, 17), np.linspace(-1, 1, 17)); r = np.hypot(a, h); X = np.stack([1.02 + a * .27 + .02 * np.sin(h * 6), .165 - .055 * np.exp(-r * r * 1.2) - .10 * np.clip(r - .95, 0, 1) + .012 * np.sin(a * 8 + h * 3) + .010 * np.sin(h * 11), -.62 + h * .25], -1); sheet(S, X, LINEN, '#efe3ca', .005)
    for i in range(3):
        x, z, t = [(-1.95, -1.35, 8), (-1.90, -1.02, -14), (-1.99, -.72, 20)][i]
        c((x, .15, z), .135, .95, STRAW, '#ffffff', turn=(90, 90 + t, 0) if 0 else (0, t, 84), r2=.155, n=11, rough=.05); 
    c((-1.93, .40, -1.12), .13, .90, STRAW, '#f4e4bd', turn=(0, 6, 96), r2=.15, n=11, rough=.05)
    b((-1.30, .045, .30), (.46, .09, .26), BRICK, '#cfc0a4', turn=(0, 24, 0), rough=.02, bevel=.03, segs=2); blob(S, lambda p: ell(p, (0, 0, 0), (9, 3, 4)), (-10, -4, -5), (10, 4, 5), .8, MUD, '#b9b2a4', (-1.28, .115, .30), .5)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); S = W.Set(7); build(S); S.o = [o for o in S.o if o]; S.gather(); S.probe_grid((-2.0, .15, -1.75), (2.0, 1.9, 1.9), (7, 4, 7))
    L = S.bake(dict(sky=dict(sky=1), glow=dict(sun=MOON, soft=.02), lamp1=dict(lamp=LAMP1, r=.025), lamp2=dict(lamp=LAMP2, r=.03)), 1024, int(os.environ.get('SPP', 24))); W.save_set(out + '/house', S, L, ['sky', 'glow', 'lamp1', 'lamp2'], dict(lamps=[list(LAMP1), list(LAMP2)]))
