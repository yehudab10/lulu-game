"""The corner: a stretch of the quarter's main street and the shoemaker's shop behind it, door and hatch open. Measures and things from places/3-spain/2-inside.md.
z = 0 is the front of the house, the street is in front (+z), the shop behind. No shoes stand about (the brief, rule 8): what he works on is in his hands."""
import sys, os, numpy as np, world as W
LAMP1 = (.52, 1.50, -.42); LAMP2 = (-3.3, 3.75, 4.55)
def build(S):
    b, c = S.box, S.cyl; PL, PLO, ST, WD, WD2, EA = '#eadcc0', '#d9c19a', '#cdc2ae', '#8d7058', '#5f4a3c', '#9a7b5c'; R = S.rng
    # ---- the street and what's across
    b((0, -.16, 2.5), (18, .3, 5.3), 'cobble', '#cbbfa9', rough=.05, bevel=0); b((0, -.10, 1.95), (18, .22, .34), 'cobble', '#a89c88', rough=.04, bevel=0)
    w = b((-4.3, 3.2, 4.45), (5.4, 6.6, .6), 'plaster', PLO, rough=.05); S.cut(w, S.arch((-5.2, -.05, 4.45), 1.05, 2.05, 2, rise=.5)); S.cut(w, S.arch((-3.3, 3.2, 4.45), .8, 1.0, 2, rise=.15)); S.cut(w, S.arch((-5.4, 3.3, 4.45), .7, .9, 2, rise=.15)); b((-4.4, .55, 4.16), (5.3, 1.25, .16), 'stone', ST, rough=.03); S.cut(S.o[-1], S.arch((-5.2, -.2, 4.2), 1.1, 2.2, 2, rise=.5))
    w = b((1.0, 3.0, 4.6), (5.4, 6.2, .6), 'brick', '#e6cdb4', rough=.05); S.cut(w, S.arch((.2, -.05, 4.6), 1.1, 2.1, 2, rise=.9)); S.cut(w, S.arch((2.0, 1.0, 4.6), .8, .9, 2, rise=.2)); S.cut(w, S.arch((1.7, 3.6, 4.6), .8, 1.0, 2, rise=.15)); [b((1.0, y, 4.24), (5.5, .18, .16), 'wood', WD2, rough=.03) for y in (2.75, 5.3)]; [b((x, 4.0, 4.27), (.17, 2.4, .13), 'wood', WD2, rough=.03) for x in (-1.6, .5, 3.6)]
    w = b((6.27, 2.7, 4.4), (5.5, 5.6, .6), 'plaster', '#cdb491', rough=.05); S.cut(w, S.arch((5.6, -.05, 4.4), 1.0, 2.0, 2, rise=.3)); S.cut(w, S.arch((7.0, 3.0, 4.4), .7, .9, 2, rise=.15))
    for x0, y, n in ((-7.0, 6.35, 24), (-1.7, 5.95, 25), (3.8, 5.35, 24)): S.tiles((x0, y, 3.75), (1, 0, 0), (0, .32, 1), n, 4, '#cfa98e'); [b((x0 + i * .55, y - .10, 4.0), (.10, .12, 1.0), 'wood', WD2, turn=(17, 0, 0), bevel=0) for i in range(10)]
    b((-5.2, .95, 4.72), (1.05, 2.0, .07), 'wood', '#6b5341', rough=.012); b((.2, .98, 4.86), (1.1, 2.05, .07), 'wood', '#57473b', rough=.012); b((5.6, .95, 4.68), (1.0, 2.0, .07), 'wood', '#74604c', rough=.012); b((2.0, 1.45, 4.82), (.8, .92, .06), 'wood', '#5d4a3c'); b((1.7, 4.1, 4.82), (.8, 1.0, .06), 'wood', '#5d4a3c'); b((-5.4, 3.75, 4.7), (.7, .9, .06), 'wood', '#5d4a3c'); b((7.0, 3.45, 4.62), (.7, .9, .06), 'wood', '#5d4a3c'); b((-3.3, 3.8, 5.2), (1.6, 1.8, .1), 'plaster', '#e9c98f')
    b((-9.3, 3, 2.1), (.5, 6.6, 5.2), 'plaster', '#bfa582', rough=.04); b((9.3, 3, 2.1), (.5, 6.6, 5.2), 'stone', ST, rough=.04)
    # ---- his house and the neighbors, from the street
    w = b((0, 1.4, -.02), (5.62, 2.86, .46), 'stone', ST, rough=.035); S.cut(w, S.arch((-1.15, -.06, 0), 1.06, 2.1, 2, rise=.45)); S.cut(w, S.arch((1.12, .84, 0), 1.75, 1.18, 2, rise=.16))
    b((0, 4.25, .08), (5.66, 2.7, .36), 'plaster', PL, rough=.04); S.cut(S.o[-1], S.arch((1.1, 3.6, 0), .85, 1.05, 2, rise=.1)); S.cut(S.o[-1], S.arch((-1.3, 3.6, 0), .85, 1.05, 2, rise=.1)); [b((x, 4.05, -.12), (.86, 1.0, .06), 'wood', '#5d4a3c') for x in (1.1, -1.3)]
    [b((x, 4.2, .29), (.16, 2.7, .10), 'wood', WD2, rough=.03) for x in (-2.7, -.1, 2.7)]; b((0, 2.90, .20), (5.7, .22, .34), 'wood', WD2, rough=.03); b((0, 5.55, .29), (5.7, .16, .12), 'wood', WD2, rough=.03); S.tiles((-2.95, 5.62, .85), (1, 0, 0), (0, .32, -1), 29, 4, '#cfa98e')
    w = b((-5.35, 2.8, -.05), (5.2, 5.7, .5), 'plaster', '#d6bd98', rough=.05); S.cut(w, S.arch((-4.2, -.06, 0), 1.0, 2.0, 2, rise=.3)); S.cut(w, S.arch((-6.6, 1.1, 0), .7, .8, 2, rise=.2)); b((-4.2, .95, -.18), (1.0, 2.0, .07), 'wood', '#6a5441'); b((-6.6, 1.5, -.18), (.7, .8, .06), 'wood', '#5d4a3c'); b((-5.4, .4, .24), (5.1, .85, .12), 'stone', ST, rough=.03); S.cut(S.o[-1], S.arch((-4.2, -.2, .24), 1.04, 2.1, 2, rise=.3)); S.tiles((-8.0, 5.55, .75), (1, 0, 0), (0, .32, -1), 26, 4, '#c99f83')
    w = b((5.5, 2.6, -.05), (5.4, 5.3, .5), 'brick', '#dcc3a9', rough=.05); S.cut(w, S.arch((4.3, -.06, 0), 1.1, 2.1, 2, rise=.9)); b((4.3, 1, -.18), (1.1, 2.1, .07), 'wood', '#54463b'); S.tiles((2.85, 5.15, .75), (1, 0, 0), (0, .32, -1), 27, 4, '#d2ae95')
    b((-2.52, .24, .62), (1.25, .10, .36), 'stone', '#d3c7b3', rough=.02, bevel=.03); [b((x, .10, .62), (.18, .24, .3), 'stone', ST) for x in (-2.95, -2.1)]                                                           # the bench by the door where Vellida sits
    # ---- the shop
    b((0, -.07, -3.55), (4.9, .14, 7.2), 'plaster', '#8d7053', rough=.05, bevel=0); b((-1.15, -.02, -.75), (1.5, .06, 1.2), 'cobble', '#b8ab97', rough=.03, bevel=.02)
    for x in (-2.55, 2.55): b((x, 1.38, -3.6), (.3, 2.9, 7.3), 'plaster', '#d9c7a8', rough=.045)
    w = b((0, 1.38, -.30), (4.98, 2.9, .12), 'plaster', '#dccaab', rough=.03); S.cut(w, S.arch((-1.15, -.06, -.3), 1.10, 2.12, 2, rise=.45)); S.cut(w, S.arch((1.12, .82, -.3), 1.80, 1.22, 2, rise=.16))
    b((0, 1.38, -7.2), (5.2, 2.9, .3), 'plaster', '#d2bf9f', rough=.045); S.cut(S.o[-1], S.arch((1.2, -.05, -7.2), .92, 1.9, 2, rise=.2)); b((1.2, .92, -7.12), (.92, 1.88, .06), 'wood', '#5e4a3a', rough=.012)
    b((0, 2.78, -3.6), (5.0, .05, 7.2), 'wood', '#6a5443', rough=.012, bevel=0)
    for z in np.arange(-6.9, -.2, .62): c((0, 2.68 + R.uniform(-.012, .012), z), .075 + R.uniform(-.006, .008), 5.0, 'wood', '#7a604b', turn=(0, 0, 90 + R.uniform(-.6, .6)), n=9, rough=.016)
    # the bench, a plank with a rim, under the hatch; two stools
    b((1.12, .72, -.72), (1.86, .055, .62), 'wood', '#a5866a', rough=.012, bevel=.01); b((1.12, .765, -1.02), (1.86, .035, .03), 'wood', '#9b7c61', rough=.006, bevel=.006); [b((x, .35, z), (.085, .70, .085), 'wood', WD2, turn=(t, 0, u), rough=.01) for x, u in ((.30, 3), (1.94, -3)) for z, t in ((-.96, 3), (-.50, -3))]
    for x, z in ((1.18, -1.52), (.02, -1.78)): c((x, .43, z), .185, .05, 'wood', '#9a7b61', n=14, rough=.006, bevel=.01); [c((x + .12 * np.cos(a), .205, z + .12 * np.sin(a)), .022, .43, 'wood', WD2, turn=(6 * np.sin(a), 0, -6 * np.cos(a)), n=7, rough=.004) for a in (.5, 2.6, 4.7)]
    S.lathe((1.72, .748, -.66), [(.07, 0), (.125, .045), (.135, .06), (.12, .055), (.06, .015), (0, .014)], 'clay', '#b98a6c', n=16); c((.72, .775, -.60), .028, .045, 'iron', '#5b4a3a', n=10, rough=.004)                    # water, the wax
    b((1.30, .757, -.56), (.24, .012, .20), 'plaster', '#7d4a31', turn=(0, 18, 0), rough=.004, bevel=0); b((1.02, .758, -.80), (.16, .014, .05), 'iron', '#8d8a86', turn=(0, -24, 0), rough=.002, bevel=0); c((.90, .770, -.80), .013, .10, 'wood', '#6b4a30', turn=(90, 66, 0), n=7, rough=.002)
    # the board with his tools, the sack of lasts (tied), cork like bread, half hides over a pole, the barrel
    b((2.37, 1.52, -2.1), (.04, .62, 1.5), 'wood', '#84694f', rough=.01)
    for i, z in enumerate(np.linspace(-2.7, -1.5, 8)):
        l = (.13, .16, .12, .2, .11, .15, .12, .18)[i]; b((2.335, 1.66 - l * .3, z), (.012, l, .024 if i % 3 else .06), 'iron', '#8b8782', rough=.002, bevel=0); c((2.33, 1.66 + .045, z), .014, .09, 'wood', '#6b4a30', n=7, rough=.002)
    for z, t in ((-2.35, '#e6d7b6'), (-1.85, '#cdb892')): S.lathe((2.32, 1.18, z), [(.005, 0), (.035, .03), (.04, .10), (.03, .17), (.006, .21)], 'straw', t, n=9)
    S.lathe((2.06, 0, -2.35), [(.17, 0), (.235, .10), (.24, .25), (.19, .37), (.075, .44), (.06, .465), (.11, .53), (.13, .55), (.05, .52), (0, .51)], 'straw', '#a8946e', n=16, rough=.03)
    for i in range(5): b((1.98 + R.uniform(-.03, .03), .05 + i * .085, -4.1 + R.uniform(-.03, .03)), (.52, .08, .34), 'clay', '#c29268', turn=(0, R.uniform(-9, 9), 0), rough=.014, bevel=.02)
    c((1.35, 1.72, -5.7), .035, 2.0, 'wood', WD, turn=(0, 0, 90), n=8, rough=.01)
    for x, t, l, ph in ((.75, '#8a4a30', .95, 0), (1.35, '#9b5a3b', 1.12, 2), (1.95, '#7b4630', .88, 4)):
        n, m = 9, 12; X, T = [], []
        for j in range(m):
            v = (j / (m - 1) - .42) * l * 1.5; y = 1.755 - abs(v) + (.05 * v * v); z = -5.7 + np.sign(v) * min(abs(v) * .16 + .035, .13)
            for i in range(n): u = (i / (n - 1) - .5); wd = .56 * (1 - .28 * abs(v) + .10 * np.sin(v * 9 + ph + (3 if u > 0 else 0))); X.append((x + u * wd, y - .05 * np.cos(u * 7 + ph) * abs(v), z + .035 * np.sin(u * 11 + ph) * abs(v) * 2))
        T = [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]; S.mesh(np.array(X), T, 'plaster', t, rough=.01, smooth=True); S.mesh(np.array(X) + [0, -.004, 0], [q[::-1] for q in T], 'plaster', '#c9a384', rough=.01, smooth=True)
    S.lathe((-.3, 0, -6.35), [(.27, 0), (.33, .22), (.345, .42), (.33, .62), (.28, .84), (.25, .84), (.29, .55), (.28, .12), (0, .1)], 'wood', '#7c614a', n=18, rough=.008); [S.lathe((-.3, y, -6.35), [(r, 0), (r + .008, .012), (r + .008, .035), (r, .045)], 'iron', '#5a5552', n=18) for y, r in ((.14, .318), (.62, .328))]
    # the stair, steep as a ladder, along the left wall
    for i in range(11): b((-2.05, .125 + i * .243, -2.95 - i * .235), (.72, .05, .26), 'wood', '#94775d', rough=.01, bevel=.012)
    for x in (-2.40, -1.70): b((x, 1.40, -4.22), (.055, 3.62, .20), 'wood', WD2, turn=(-44, 0, 0), rough=.01)
    b((-1.72, .98, .30 - .62), (.06, 1.94, .98), 'wood', '#6d5543', turn=(0, -4, 0), rough=.01)                                                                                                                             # the door leaf, open inward
    for x, t in ((.22, -9), (2.02, 9)): b((x, 1.42, .27), (.05, 1.12, .80) if 0 else (.80, 1.12, .045), 'wood', '#735b48', turn=(0, t * 11.5, 0), rough=.01) if 0 else None
    b((1.12, .80, .34), (1.8, .05, .46), 'wood', '#7d634e', turn=(4, 0, 0), rough=.012); [b((x, .62, .36), (.05, .42, .05), 'wood', WD2, turn=(38, 0, 0)) for x in (.45, 1.8)]                                                 # the hatch's lower board, let down for a counter
    b((1.12, 2.12, .56), (1.8, .045, .62), 'wood', '#7d634e', turn=(-14, 0, 0), rough=.012)
    b((LAMP1[0], 1.86, -.27), (.03, .03, .10), 'iron', '#55504c', bevel=0); c((LAMP1[0], 1.70, LAMP1[2] + .10), .006, .34, 'iron', '#55504c', n=5, rough=0, bevel=0, turn=(12, 0, 0)); S.lathe((LAMP1[0], LAMP1[1] - .085, LAMP1[2] + .03), [(.02, 0), (.055, .012), (.068, .035), (.058, .034), (.0, .012)], 'iron', '#6a5d50', n=12)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); S = W.Set(5); build(S); S.o = [o for o in S.o if o]; S.gather()
    S.probe_grid((-2.2, .3, -6.8), (2.2, 2.0, 3.6), (7, 3, 13)); L = S.bake(dict(sky=dict(sky=1), glow=dict(glow=(-.95, .22, .25), k=6, pow=8), lamp1=dict(lamp=(LAMP1[0], LAMP1[1] + .02, LAMP1[2]), r=.04), lamp2=dict(lamp=LAMP2, r=.05)), 1024, int(os.environ.get('SPP', 24)), tris_hidden=None); W.save_set(out + '/shop', S, L, ['sky', 'glow', 'lamp1', 'lamp2'], dict(lamps=[list(LAMP1), list(LAMP2)]))
