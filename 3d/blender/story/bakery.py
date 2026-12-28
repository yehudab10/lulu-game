"""Chapter 2: the baker's house (script/2-jerusalem.md, scenes 1, 3, 4, 5, 7, 9, 10): shop, back room, courtyard with its stairs, a stretch of the lane, Shimon's room.
python bakery.py <out dir> good|shut  → bakery_good.set / bakery_shut.set + their light. Needs world.py, sdf.py, things.py, paint.py beside it (ci/story-look). First once: python bakery.py surf <folder of the books>.
The measures are the table's (3d/assets/story/jerusalem/town.json, piece `home`), so what the stage knows of walls and places stays true. Same mesh in both halves; what differs is what is open, and so the light.
Limestone, thin white lime plaster inside, beaten earth; the oven sunk in the floor, open on top (places/2-jerusalem/house.md). No sign, no letter, no ornament."""
import sys, os, numpy as np
OVEN = (1.35, .02, -3.45); LAMP = (9.95, .17, -3.45); HILL = (.66, .17, -.73)          # the embers · the clay lamp on the paving · where the light from the hill comes from: northeast, over the low outer wall
LIME, STONE, WOOD, EARTH, CLAY, SLABS, LINEN, STRAW = 'plaster', 'stone', 'wood', 'cobble', 'clay', 'brick', 'iron', 'straw'          # the book `jerusalem`
def surf(folder):
    """the book of surfaces, out of the two that are there: the yard's stone and wood, Egypt's earth, clay, linen and straw; the plaster and the slabs are made here"""
    from PIL import Image; from scipy.ndimage import gaussian_filter as G
    L = lambda f, m='RGB': np.asarray(Image.open(f'{folder}/{f}.webp').convert(m), np.float32) / 255; n = 512; A = {k: {q: L(f'{k}_{q}', 'RGB' if len(q) == 1 else 'L') for q in ('c', 'ca', 'n', 'na')} for k in ('surf', 'egypt')}; lay = lambda k, i: [A[k][q][i * n:(i + 1) * n].copy() for q in ('c', 'ca', 'n', 'na')]; rng = np.random.default_rng(11)
    def noise(s): a = G(rng.normal(size=(n, n)), s, mode='wrap'); return a / a.std()
    def tone(c, to, k=.6): g = c.mean(-1, keepdims=True); m = g.mean(); return np.clip((g / m * (1 - k) + c / c.mean((0, 1)) * k) * np.array(to), 0, 1)
    def bump(h, scale): gy, gx = [(np.roll(h, -1, a) - np.roll(h, 1, a)) * scale for a in (0, 1)]; v = np.stack([-gx, gy, np.ones_like(h)], -1); v /= np.linalg.norm(v, axis=-1, keepdims=True); return v * .5 + .5
    B = []
    # lime plaster: white, thin, the trowel's long strokes, hair cracks, here and there the stone comes through
    c, ca, nn, na = lay('egypt', 0); h = noise(40) * .5 + noise(11) * .25 + .10 * noise(3); thin = np.clip(noise(26) + .5 * noise(7) - 1.7, 0, 1)[..., None]; c = np.array([.86, .82, .73]) * (1 + .035 * noise(50) + .02 * noise(6))[..., None] * (1 + .5 * (tone(c, (1, 1, 1), .2) - 1).clip(-.3, .3)); c = c * (1 - .7 * thin) + np.array([.66, .58, .46]) * .7 * thin
    crack = np.clip(1 - np.abs(noise(34) + .25 * noise(5)) / .018, 0, 1) * (noise(60) > .6); c *= (1 - .30 * crack)[..., None]; B.append([c.clip(0, 1), np.clip(.55 + .16 * h - .3 * crack, 0, 1), bump(h, 1.5), np.full((n, n), .16, np.float32)])
    c, ca, nn, na = lay('surf', 1); B.append([tone(c, (.72, .655, .53), .30), ca, nn, na * .7]); c, ca, nn, na = lay('egypt', 2); B.append([tone(c, (.47, .34, .235), .5), ca, nn, na]); c, ca, nn, na = lay('egypt', 3); B.append([tone(c, (.58, .49, .37), .6), ca, nn, na]); B.append(lay('egypt', 4))
    # slabs: big limestone paving, worn round at the edges, polished by feet; earth between
    y, x = np.meshgrid(np.arange(n) / n, np.arange(n) / n, indexing='ij'); H = np.zeros((n, n)); T = np.zeros((n, n)); rows = [0, .27, .52, .78, 1.0]; wx = x + .0022 * noise(30); wy = y + .0022 * noise(30)
    for r in range(4):
        cuts = np.sort((np.arange(3) + rng.uniform(-.17, .17, 3)) / 3); m = (wy >= rows[r]) & (wy < rows[r + 1]); j = np.searchsorted(cuts, wx % 1) % 3; a = cuts[(j - 1) % 3]; w = (cuts[j] - a) % 1; f = ((wx - a) % 1); d = np.minimum(np.minimum(f, w - f), np.minimum(wy - rows[r], rows[r + 1] - wy)); H[m] = np.clip(d[m] / .022, 0, 1) ** .6; T[m] = np.array([rng.normal(0, 1) for _ in range(3)])[j[m]]
    c = np.array([.70, .635, .52]) * (1 + .055 * T + .04 * noise(20) + .02 * noise(3))[..., None]; g = (1 - H)[..., None]; c = c * (1 - .62 * g) + np.array([.40, .33, .24]) * .62 * g; B.append([c.clip(0, 1), np.clip(.30 + .42 * H + .05 * noise(6), 0, 1), bump(H * 1.6 + .12 * noise(14), 3.2), np.clip(.30 * H, 0, 1)])
    B.append(lay('egypt', 6)); B.append(lay('egypt', 7))
    q = lambda k: np.concatenate([b[k] for b in B]); w = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
    for k, f, qu in ((0, 'c', 86), (1, 'ca', 78), (2, 'n', 86), (3, 'na', 78)): w(q(k)).save(f'{folder}/jerusalem_{f}.webp', quality=qu, method=5)
def build(S, shut):
    from sdf import ell, smin, cap; import things
    b, c, R = S.box, S.cyl, S.rng; W1, W2, W3 = '#f3ead8', '#ebdfca', '#e2d4ba'; ST, ST2 = '#ded3bd', '#cfc2a8'; OAK, OAK2, DARK = '#b99a74', '#a6875f', '#8d7150'; CHALK = '#fffaf0'
    def wall(x0, x1, z0, z1, h, tile, tint, holes=(), y=0, rough=.022):
        o = b(((x0 + x1) / 2, y + h / 2, (z0 + z1) / 2), (x1 - x0, h, z1 - z0), tile, tint, rough=rough, bevel=.02); ax = 'z' if x1 - x0 > z1 - z0 else 'x'
        for (m, s, w, hh) in holes: S.cut(o, S.arch((m, s, (z0 + z1) / 2) if ax == 'z' else ((x0 + x1) / 2, s, m), w, hh, 2, axis=ax, rise=.02))
        return o
    def jamb(m, w, h, z, ax='z', t=.10):          # a wooden frame round an opening
        for s in (-1, 1): p = (m + s * (w / 2 - .035), h / 2, z); b(p if ax == 'z' else (p[2], p[1], p[0]), (.075, h, t) if ax == 'z' else (t, h, .075), WOOD, OAK2, rough=.006, bevel=.008)
        p = (m, h - .035, z); b(p if ax == 'z' else (p[2], p[1], p[0]), (w, .08, t + .01) if ax == 'z' else (t + .01, .08, w), WOOD, OAK2, rough=.006, bevel=.008)
    def leaf(x, z, w, h, turn=0, y=.02):          # old boards and two cross pieces; x, z = the hinge; it points along +x when turn = 0
        r = np.radians(turn); dx, dz = np.cos(r), -np.sin(r); e = 0; k = max(3, round(w / .19)); ws = R.uniform(.9, 1.1, k); ws *= w / ws.sum()
        for i, wd in enumerate(ws): m = e + wd / 2; b((x + dx * m, y + h / 2, z + dz * m), (wd - .008, h - .02 + R.uniform(-.01, .01), .035), WOOD, (OAK, OAK2, '#b08f68', '#c2a47d')[i % 4], turn=(0, turn, R.uniform(-.2, .2)), rough=.007, bevel=.007); e += wd
        for yy in (.24, .76): b((x + dx * w / 2 - dz * .032, y + h * yy, z + dz * w / 2 + dx * .032), (w - .04, .085, .03), WOOD, DARK, turn=(0, turn, 0), rough=.006)
    pot = lambda at, prof, tint, sc=1, n=20, tile=CLAY: S.lathe(at, [(a * sc, h * sc) for a, h in prof], tile, tint, n=n, rough=.006)
    BOWL = [(.03, 0), (.06, .004), (.10, .035), (.125, .075), (.118, .078), (.092, .042), (.05, .016), (0, .013)]; JAR = [(.05, 0), (.12, .08), (.17, .22), (.165, .34), (.12, .44), (.075, .49), (.07, .53), (.09, .555), (.08, .56), (.058, .53), (.055, .46), (0, .44)]; MUG = [(.045, 0), (.052, .004), (.052, .12), (.044, .122), (.042, .02), (0, .016)]
    # ---- floors: beaten earth inside, slabs outside
    f = b((3.7, -.25, -4.55), (7.4, .5, 9.1), EARTH, '#e6d6b8', rough=.02, bevel=0); S.cut(f, S.cyl((OVEN[0], -.05, OVEN[2]), .40, 1.2, n=28, bevel=0, rough=0)); b((10.1, -.10, -4.55), (5.4, .2, 9.1), SLABS, '#efe4cd', rough=.012, bevel=0); b((6.0, -.10, 1.8), (25, .2, 3.6), SLABS, '#efe4cd', rough=.012, bevel=0); b((3.7, -.10, 6.1), (5.4, .2, 5.0), EARTH, '#e0cfae', rough=.02, bevel=0)
    # ---- the shop: stone outside, plaster inside
    H = 3.2; Hs = [(1.5, 0, 1.0, 2.1), (4.3, 1.0, 2.6, 1.2)]; wall(0, 7.4, -.5, -.24, H, LIME, W1, Hs); wall(-.02, 7.42, -.25, 0, 4.05, STONE, ST, Hs, rough=.03); wall(0, 7.4, -9.1, -8.6, H, LIME, W2); wall(0, .5, -9.1, 0, H, LIME, W2); wall(.5, 6.9, -5.8, -5.3, H, LIME, W1, [(4.1, 0, 1.0, 2.05)]); wall(6.9, 7.4, -9.1, -.02, 4.05, LIME, W1, [(-4.0, 0, 1.0, 2.05)])
    jamb(1.5, 1.0, 2.1, -.30); jamb(-4.0, 1.0, 2.05, 7.18, 'x'); jamb(4.1, 1.0, 2.05, -5.55); b((4.3, .985, -.26), (2.7, .05, .56), WOOD, OAK2, rough=.006); b((4.3, 2.225, -.26), (2.75, .09, .54), WOOD, DARK, rough=.01)
    # ---- the ceiling: beams from wall to wall, branches and plaster over them
    b((3.7, 3.16, -4.55), (6.6, .10, 8.4), STRAW, '#a8926c', rough=.02, bevel=0); [c((3.7, 3.04 + R.uniform(-.015, .015), z), .072 + R.uniform(-.008, .01), 6.7, WOOD, DARK if i % 3 else OAK2, turn=(0, 0, 90 + R.uniform(-.3, .3)), n=9, rough=.018) for i, z in enumerate(np.arange(-8.35, -.5, .68))]; b((3.7, 3.28, -4.55), (6.9, .14, 8.8), EARTH, '#d8c8a8', rough=.02, bevel=0)
    # ---- the oven: a clay ring sunk in the floor, open on top; at its bottom the embers lie (they're a thing of the stage's)
    S.lathe((OVEN[0], 0, OVEN[2]), [(.53, -.03), (.525, .06), (.515, .20), (.485, .31), (.42, .335), (.365, .315), (.345, .24), (.355, .10), (.375, -.20), (.385, -.55)], CLAY, '#d2a27c', n=40, rough=.010); c((OVEN[0], -.56, OVEN[2]), .40, .04, CLAY, '#5a4238', n=24, rough=.01)
    b((.76, .012, -4.43), (.42, .05, .40), STONE, '#c9bca2', turn=(0, 4, 0), rough=.008, bevel=.012)                    # the loose stone, behind the oven
    # ---- the counter under the shutter, the bowl for the salt; the table; the hand mill
    b((4.3, .44, -1.025), (2.56, .88, .50), LIME, W2, rough=.02, bevel=.03, segs=2); b((4.3, .915, -1.025), (2.66, .07, .58), WOOD, OAK, rough=.007, bevel=.012); pot((5.35, .95, -1.02), BOWL, CHALK, .95, 26, STONE)
    for i, x in enumerate((3.33, 3.67, 4.0, 4.33, 4.67)): b((x, .705, -3.05), (.328, .06, .90 + R.uniform(-.02, .02)), WOOD, (OAK, '#c9ab82', OAK2)[i % 3], turn=(0, 90 * 0, R.uniform(-.3, .3)), rough=.005, bevel=.008)
    [b((x, .34, z), (.09, .68, .09), WOOD, OAK2, turn=(R.uniform(-1, 1), 0, R.uniform(-1, 1)), rough=.01) for x in (3.15, 4.85) for z in (-3.38, -2.72)]; b((4.0, .60, -3.40), (1.66, .10, .05), WOOD, DARK, rough=.006); b((4.0, .60, -2.70), (1.66, .10, .05), WOOD, DARK, rough=.006)
    S.lathe((5.8, 0, -2.7), [(.31, 0), (.33, .03), (.32, .085), (.26, .10), (0, .105)], STONE, '#b9ae9b', n=28, rough=.012); S.lathe((5.8, .105, -2.7), [(.24, 0), (.25, .02), (.245, .08), (.06, .095), (.045, .06), (0, .06)], STONE, '#a89d8b', n=28, rough=.012); c((5.98, .24, -2.62), .017, .16, WOOD, OAK2, n=8)
    # ---- on the walls: two shelves with what a baker has; the peel; sacks by the counter
    for y in (1.35, 1.75): b((.62, y, -1.55), (.24, .04, 1.35), WOOD, OAK2, rough=.006); [b((.60, y - .07, z), (.20, .10, .04), WOOD, DARK, rough=.005) for z in (-2.05, -1.05)]
    for x, y, z, p, t, s in ((.63, 1.37, -2.0, BOWL, '#d8b08a', 1.0), (.63, 1.37, -1.70, BOWL, '#cfa07a', .85), (.62, 1.37, -1.38, MUG, CHALK, 1.0), (.64, 1.37, -1.20, MUG, CHALK, 1.0), (.62, 1.77, -1.95, JAR, '#c99a76', .42), (.62, 1.77, -1.62, JAR, '#d6ac86', .36), (.63, 1.77, -1.30, BOWL, CHALK, 1.0)): pot((x, y, z), p, t, s, 20, STONE if t == CHALK else CLAY)
    c((.60, 1.05, -2.72), .016, 1.75, WOOD, OAK, turn=(4, 0, 2.2), n=8, rough=.004); b((.63, 1.98, -2.66), (.03, .42, .26), WOOD, OAK, turn=(4, 0, 2.2), rough=.004, bevel=.01)
    def sack(at, k, t, tint, flat=1.0): things.fromsdf(S, lambda p: smin(ell(p, (0, 21 * flat, 0), (25, 23 * flat, 22)) + .9 * np.sin(p[:, 0] * .30 + k) * np.cos(p[:, 1] * .22 + k) + .5 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 7 + k) * np.clip(p[:, 1] / 40, 0, 1), cap(p, (0, 36 * flat, 0), (2, 52 * flat, 1), 6, 4.2), 5), (-30, -4, -28), (30, 58, 28), 2.2, .01, LINEN, tint, at, .30)
    sack((6.45, 0, -.98), 1, 0, '#cbb892'); sack((6.42, 0, -1.58), 4, 0, '#bfa983')
    # ---- the back room: mats, a chest, a jar, a niche for the lamp
    def mat(x, z, w, d, turn, tint):
        r = np.radians(turn); q, p = np.meshgrid(np.linspace(-.5, .5, 13), np.linspace(-.5, .5, 9)); k = R.uniform(0, 9); y = .020 + .006 * np.sin(q * 11 + k) * np.cos(p * 7 + k) + .035 * np.clip(np.abs(q) - .44, 0, 1) * 6 * (.5 + .5 * np.sin(p * 5 + k)); X = np.stack([x + q * w * np.cos(r) + p * d * np.sin(r), y, z - q * w * np.sin(r) + p * d * np.cos(r)], -1); m, n = X.shape[:2]; P = np.concatenate([X.reshape(-1, 3), X.reshape(-1, 3) - [0, .014, 0]]); k = m * n; f = [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(m - 1) for i in range(n - 1)]; rim = [j * n for j in range(m)] + [(m - 1) * n + i for i in range(1, n)] + [j * n + n - 1 for j in range(m - 2, -1, -1)] + [i for i in range(n - 2, 0, -1)]; S.mesh(P, f + [[k + a for a in t[::-1]] for t in f] + [[a, a + k, e + k, e] for a, e in zip(rim, rim[1:] + rim[:1])], STRAW, tint, smooth=True, rough=0)
    mat(1.5, -7.11, 1.62, .74, 2, '#fff0cf'); mat(3.3, -7.11, 1.60, .72, -3, '#f6e4be'); mat(1.5, -8.06, 1.60, .74, -1, '#fbeac6')
    b((5.9, .26, -8.28), (1.1, .50, .52), WOOD, OAK2, rough=.010, bevel=.012); b((5.9, .535, -8.28), (1.16, .06, .58), WOOD, OAK, turn=(0, 1, 0), rough=.008); pot((6.50, 0, -7.5), JAR, '#d2a681', 1.15, 26); pot((6.42, 0, -6.75), JAR, '#c4926c', .95, 24)
    # ---- the courtyard: the outer wall is low, that is how the light comes over it; stairs along the shop's wall; the cistern's stone ring
    wall(7.4, 12.8, -.4, 0, 2.3, STONE, ST2, [(11.5, 0, 1.0, 2.05)], rough=.03); jamb(11.5, 1.0, 2.05, -.2); leaf(11.02, -.20, .96, 2.0, 0); wall(12.4, 12.8, -9.1, 0, 1.9, STONE, ST2, rough=.03); wall(7.4, 12.8, -9.1, -8.7, 2.6, STONE, ST2, rough=.03)
    for i in range(12): z = -4.76 - (i + .5) * .2705; h = (i + 1) * 3.2 / 12; b((7.825, h / 2, z), (.85, h, .285), STONE, ST if i % 2 else '#d6cab2', rough=.012, bevel=.018, segs=2)
    b((7.825, .10, -4.50), (.76, .20, .36), STONE, ST, rough=.012, bevel=.02, segs=2)
    S.lathe((9.7, 0, -1.55), [(.60, 0), (.62, .06), (.60, .60), (.575, .70), (.50, .715), (.44, .68), (.43, .30), (.43, -.3)], STONE, '#e2d8c4', n=30, rough=.016); c((9.7, -.22, -1.55), .44, .02, CLAY, '#1d1c1c', n=20)
    S.lathe((10.45, 0, -1.15), [(.11, 0), (.135, .03), (.15, .22), (.14, .222), (.125, .04), (0, .03)], WOOD, OAK, n=18, rough=.006)                    # the bucket
    for i, (x, z, t) in enumerate(((11.5, -5.9, 0), (11.75, -6.7, 0), (11.35, -7.4, 0))): sack((x, 0, z), i * 2.3, t, ('#cdbb96', '#c1ac86', '#d3c29e')[i], .42 if shut else .92)
    pot((12.1, 0, -.95), JAR, '#c99a76', 1.05, 24)
    # ---- the neighbors: a lower roof to the east, others to the north and along the lane
    b((15.5, .65, -4.55), (5.4, 1.3, 9.1), LIME, W3, rough=.03); b((-.35, 1.45, -11.1), (11.7, 2.9, 4.0), STONE, ST2, rough=.03); b((11.85, .8, -11.1), (12.7, 1.6, 4.0), LIME, W3, rough=.03); b((-3.1, 1.8, -4.55), (6.1, 3.6, 9.1), STONE, ST2, rough=.04); b((-2.6, 1.75, 6.1), (7.2, 3.5, 5.0), STONE, ST2, rough=.04); b((12.3, 1.3, 6.1), (11.8, 2.6, 5.0), STONE, ST, rough=.04); b((18.35, .25, 1.8), (.3, .5, 3.6), STONE, ST2, rough=.02); b((-6.35, .6, 1.8), (.3, 1.2, 3.6), STONE, ST2, rough=.02)
    # ---- across the lane: Shimon's one room, his shutter, his table, the lid in the floor, a bed of straw
    Hz = [(2.1, 0, 1.0, 2.05), (4.15, 1.0, 1.5, 1.1)]; wall(1.0, 6.4, 3.6, 3.86, 3.3, STONE, ST, Hz, rough=.03); wall(1.0, 6.4, 3.85, 4.1, 3.0, LIME, W2, Hz); wall(1.0, 1.5, 3.62, 8.6, 3.0, LIME, W3); wall(5.9, 6.4, 3.62, 8.6, 3.0, LIME, W3); wall(1.0, 6.4, 8.2, 8.6, 3.0, LIME, W3); jamb(2.1, 1.0, 2.05, 3.86); b((4.15, .985, 3.85), (1.6, .05, .56), WOOD, OAK2, rough=.006)
    b((3.7, 3.02, 6.1), (5.4, .10, 5.0), STRAW, '#a08a66', rough=.02, bevel=0); [c((3.7, 2.90, z), .066, 5.0, WOOD, DARK, turn=(0, 0, 90), n=8, rough=.02) for z in np.arange(4.4, 8.2, .72)]
    for i, z in enumerate((5.63, 5.90, 6.17)): b((3.45, .69, z), (1.1, .055, .262), WOOD, (OAK2, OAK, '#ae8f69')[i], rough=.006, bevel=.008)
    [b((x, .33, z), (.075, .66, .075), WOOD, DARK, rough=.01) for x in (3.0, 3.9) for z in (5.6, 6.2)]; b((4.9, .028, 7.3), (.8, .055, .8), WOOD, OAK2, turn=(0, 1.5, 0), rough=.006); mat(2.3, 7.75, 1.5, .70, 3, '#e9d6ae'); b((1.66, 1.4, 5.2), (.28, .04, .9), WOOD, OAK2, rough=.006); pot((1.66, 1.42, 5.0), BOWL, '#c99a76', 1); pot((1.66, 1.42, 5.35), MUG, CHALK, 1, 20, STONE)
    S.lathe((3.62, .72, 6.0), [(.018, 0), (.042, .006), (.052, .020), (.056, .030), (.050, .029), (.030, .014), (0, .011)], CLAY, '#c9a27c', n=16, rough=.002); c((3.62, .745, 5.965), .0035, .03, LINEN, '#4a3a2a', n=5, rough=0, turn=(-38, 0, 0))
    # ---- what is open and what is shut
    if shut:
        leaf(1.03, -.33, .86, 2.05, 0); b((4.3, 1.60, -.10), (2.58, 1.18, .05), WOOD, OAK, rough=.01); [b((4.3, y, -.14), (2.5, .09, .035), WOOD, DARK, rough=.006) for y in (1.25, 1.95)]; b((4.15, 1.54, 3.70), (1.48, 1.06, .05), WOOD, OAK2, rough=.01)
    else:
        leaf(1.06, -.52, .92, 2.05, 97); b((4.3, 1.005, .26), (2.58, .045, .50), WOOD, OAK, rough=.008, bevel=.01); [c((x, .80, .24), .014, .52, WOOD, DARK, turn=(38, 0, 0), n=6) for x in (3.15, 5.45)]; b((4.15, 1.005, 3.36), (1.48, .045, .48), WOOD, OAK2, rough=.008, bevel=.01)
if __name__ == '__main__':
    if sys.argv[1] == 'surf': surf(sys.argv[2]); sys.exit()
    import world as W; out, kind = sys.argv[1:3]; os.makedirs(out, exist_ok=True); S = W.Set(23); build(S, kind == 'shut'); S.o = [o for o in S.o if o]; print('triangles', S.gather()); S.probe_grid((.7, .15, -8.4), (12.2, 2.6, 7.9), (12, 4, 15))
    L = S.bake(dict(sky=dict(sky=1), glow=dict(sun=HILL, soft=.16), lamp1=dict(lamp=OVEN, r=.24), lamp2=dict(lamp=LAMP, r=.03)), int(os.environ.get('SIZE', 1536)), int(os.environ.get('SPP', 24))); W.save_set(f'{out}/bakery_{kind}', S, L, ['sky', 'glow', 'lamp1', 'lamp2'], dict(lamps=[list(OVEN), list(LAMP)]))
