"""The bench's little yard: stone below, plaster and timber above, a gallery, a stair, a well. Segovia by its materials, no real house."""
import sys, os, numpy as np, world as W
LAMP1 = (-1.35, 1.42, -3.62); LAMP2 = (1.55, 1.75, -4.75)
def build(S):
    b, c = S.box, S.cyl; PL, PL2, ST, WD, WD2 = '#e9dcc3', '#dfcaa6', '#cfc4b0', '#8a6e55', '#6d5442'
    b((0, -.15, 0), (12, .3, 11), 'cobble', '#cfc6b6', rough=.03, bevel=0)
    # the house across: stone below, plaster above, a jutting timber floor
    w = b((0, 1.35, -4.3), (10.4, 2.75, .7), 'stone', ST, rough=.03)
    S.cut(w, S.arch((-1.35, 1.02, -4.3), .95, 1.12, 2, rise=.35)); S.cut(w, S.arch((1.55, 0, -4.3), 1.12, 2.15, 2, rise=.9)); S.cut(w, S.arch((-3.7, 1.35, -4.3), .5, .6, 2, rise=.2))
    b((0, 4.1, -4.45), (10.4, 2.75, .5), 'plaster', PL, rough=.03)
    for x in np.arange(-4.9, 5, .82): b((x + S.rng.uniform(-.04, .04), 2.78, -3.8), (.17, .19, 1.5), 'wood', WD, turn=(0, 90 * 0, 0), rough=.02)                   # joists
    b((0, 2.93, -3.62), (10.4, .11, 1.5), 'wood', WD, rough=.014)
    b((0, 2.70, -3.14), (10.4, .20, .18), 'wood', WD2, rough=.02)
    for x in (-4.6, -2.35, .05, 2.4, 4.7): b((x, 1.30, -3.12), (.19, 2.6, .19), 'wood', WD2, rough=.02, bevel=.02); b((x, .10, -3.12), (.36, .22, .36), 'stone', ST); b((x, 3.95, -3.0), (.13, 2.0, .13), 'wood', WD2, rough=.02); b((x, 2.45, -3.12), (.62, .15, .2), 'wood', WD2, rough=.02, bevel=.03)
    b((0, 3.85, -2.98), (10.4, .09, .12), 'wood', WD, rough=.02); b((0, 3.10, -2.98), (10.4, .08, .10), 'wood', WD, rough=.02); b((0, 4.98, -3.0), (10.4, .17, .16), 'wood', WD2, rough=.02)
    for x in np.arange(-5.1, 5.2, .19): b((x + S.rng.uniform(-.01, .01), 3.47, -2.98), (.045, .72, .045), 'wood', WD, rough=.008, bevel=0)
    for x in np.arange(-5.0, 5.2, .7): b((x, 5.10, -3.3), (.12, .13, 2.6), 'wood', WD2, turn=(-17, 0, 0), rough=.02, bevel=0)
    S.tiles((-5.35, 5.02, -2.16), (1, 0, 0), (0, .3, -1), 53, 8, '#d9b79b')                                                          # (rows go up; the lower ends are here)
    b((0, 5.35, -3.5), (10.6, .05, 2.9), 'wood', WD2, turn=(-17, 0, 0), bevel=0)
    for x in (-3.1, .9, 3.4): b((x, 3.95, -4.22), (.86, 1.75, .10), 'wood', '#4e3b2f', rough=.01)
    # left wing: plaster, a low door, a small window
    w = b((-4.75, 1.9, -.4), (.6, 3.9, 7.4), 'plaster', PL2, rough=.035); S.cut(w, S.arch((-4.75, 0, .35), .95, 1.85, 2, axis='x', rise=.3)); S.cut(w, S.arch((-4.75, 2.35, -1.4), .5, .62, 2, axis='x', rise=.2)); b((-4.58, .32, -.4), (.42, .72, 7.4), 'stone', ST, rough=.03)
    S.cut(S.o[-1], S.arch((-4.6, -.1, .35), .95, 1.9, 2, axis='x', rise=.3)); b((-4.86, .92, .35), (.07, 1.85, .98), 'wood', '#6a5140', rough=.01); S.tiles((-4.18, 3.86, 3.4), (0, 0, -1), (-1, .32, 0), 37, 6, '#d2ae92')
    # right: a garden wall with an arch to the lane
    w = b((4.75, 1.45, -.6), (.5, 2.9, 7.0), 'stone', ST, rough=.045); S.cut(w, S.arch((4.75, 0, .3), 1.5, 2.35, 2, axis='x', rise=1.0)); S.tiles((4.38, 2.90, 2.9), (0, 0, -1), (1, .25, 0), 35, 2, '#cfa98c')
    b((7.4, 2.2, .2), (.5, 4.6, 7), 'plaster', '#c9b08d', rough=.03)
    # the stair up to the gallery, along the right half of the house
    for i in range(9): b((4.18 - i * .285, .15 + i * .325, -2.45), (.33 + (0 if i else .1), .34 + 0, 1.02), 'stone', '#d6cbb8', rough=.02, bevel=.025); b((4.18 - i * .285, (i * .325) / 2 - .02, -2.45), (.30, i * .325 + .02, .96), 'stone', ST, rough=.012, bevel=0)
    # the well, bench, pots, jars, logs, a trough
    S.lathe((2.0, 0, .2), [(.62, 0), (.60, .72), (.66, .76), (.66, .86), (.46, .88), (.45, .1), (.0, .1)], 'stone', '#d9cfbd', n=20, rough=.02); b((1.42, 1.15, .2), (.10, 1.55, .10), 'wood', WD2, rough=.02); b((2.58, 1.15, .2), (.10, 1.55, .10), 'wood', WD2, rough=.02); c((2.0, 1.86, .2), .055, 1.36, 'wood', WD, turn=(0, 0, 90), n=8); S.lathe((2.28, .87, .46), [(.10, 0), (.13, .2), (.135, .21), (.12, .21), (.09, .02), (0, .02)], 'wood', '#7a5f49', n=12)
    b((-2.45, .44, -3.55), (1.5, .07, .36), 'wood', WD, rough=.01); [b((x, .21, -3.55), (.08, .42, .3), 'wood', WD2) for x in (-3.05, -1.85)]
    jar = [(.10, 0), (.21, .16), (.245, .34), (.20, .52), (.11, .60), (.10, .66), (.14, .70), (.12, .70), (.085, .65), (.09, .58), (0, .5)]
    for x, z, k, t in ((-3.95, -3.35, 1.25, '#dcb193'), (-3.45, -3.62, .8, '#c99a7a'), (-4.1, 1.9, 1.0, '#d3a585'), (3.9, -1.5, .7, '#cf9f80')): S.lathe((x, 0, z), jar, 'clay', t, sc=k)
    for i, (x, y) in enumerate(((-4.15, .09), (-3.95, .09), (-3.76, .09), (-4.05, .25), (-3.86, .25), (-3.95, .40))): c((x, y, -1.5 + S.rng.uniform(-.05, .05)), .092, .95, 'wood', '#9b7f64', turn=(90, 0, 0), n=9, rough=.012)
    b((3.7, .28, 1.9), (.55, .5, 1.3), 'stone', ST, rough=.03, bevel=.05)
    # inside the lit window + door: a bit of room to look into
    b((-.1, 1.4, -6.6), (6.2, 2.9, .2), 'plaster', '#e2cda8', rough=.02); b((-3.2, 1.4, -5.6), (.2, 2.9, 2.2), 'plaster', '#e2cda8'); b((3.0, 1.4, -5.6), (.2, 2.9, 2.2), 'plaster', '#e2cda8'); b((-.1, 2.86, -5.6), (6.3, .1, 2.4), 'wood', WD2); b((-.1, -.02, -5.6), (6.2, .1, 2.2), 'clay', '#b98d6e'); b((-1.35, 1.02, -4.02), (1.12, .07, .30), 'stone', '#d6cbb8', rough=.01); b((-1.3, .8, -5.9), (1.3, .07, .6), 'wood', WD)
    [b((x, .4, -5.9), (.07, .8, .07), 'wood', WD2) for x in (-1.85, -.75)]; b((2.12, 1.02, -4.0), (.08, 2.0, .95), 'wood', '#5f4a3b', turn=(0, 12, 0), rough=.012)
    S.lathe((LAMP1[0], 1.055, LAMP1[2] - .42), [(.05, 0), (.03, .02), (.018, .08), (.03, .12), (.065, .15), (.07, .175), (.05, .17), (0, .155)], 'clay', '#b98463', n=12)
if __name__ == '__main__':
    out = sys.argv[1]; style = sys.argv[2] if len(sys.argv) > 2 else 'film'; what = sys.argv[3] if len(sys.argv) > 3 else 'set,surf'; os.makedirs(out, exist_ok=True)
    if 'surf' in what: W.save_surfaces(out + '/surf', *W.surfaces(512, style))
    if 'set' in what:
        S = W.Set(3); build(S); n = S.gather(); S.probe_grid((-4, .25, -3.4), (4, 2.05, 3.6), (9, 3, 8)); L = S.bake(dict(sky=dict(sky=1), glow=dict(glow=(-.9, .30, .5), k=6, pow=8), lamp1=dict(lamp=(LAMP1[0], LAMP1[1], LAMP1[2] - .36), r=.05), lamp2=dict(lamp=LAMP2, r=.05)), 1024, int(os.environ.get('SPP', 24))); W.save_set(out + '/court', S, L, ['sky', 'glow', 'lamp1', 'lamp2'], dict(lamps=[[LAMP1[0], LAMP1[1], LAMP1[2] - .36], list(LAMP2)]))
