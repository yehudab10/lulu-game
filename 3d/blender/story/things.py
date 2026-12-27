"""Things for hands: python things.py <out dir>   → things.things (one file, each thing its own piece of it). Metres; the origin is where a hand holds it, up = up."""
import sys, os, json, struct, numpy as np, world as W, cloth as C
from sdf import *
import wear, body
def fromsdf(S, f, lo, hi, step, scale, tile, tint, at=(0, 0, 0), ratio=1.0, R=None):
    import person; X, T = C.solid(f, lo, hi, step); X, T = person.decimated(X, T, ratio) if ratio < 1 else (X, T); T = T[np.unique(np.sort(T, 1), axis=0, return_index=True)[1]]; X = X @ (R if R is not None else np.eye(3)).T * scale + np.array(at); S.mesh(X, T.tolist(), tile, tint, rough=0, smooth=True)
def shoe(S):
    """Luna's: new red-brown calf, cork in the sole"""
    f = lambda p: smin(ell(p, (0, 2.6, 4.2), (3.6, 2.7, 6.0)), ell(p, (0, 3.2, -4.6), (3.0, 3.6, 4.2)), 3.0); g = lambda p: smax(smax(smax(f(p), -(p[:, 1] - .9), .5), -(f(p) + .34), .15) if 0 else smax(f(p), -(p[:, 1] - .9), .5), -ell(p, (0, 6.4, -3.6), (2.35, 3.9, 4.6)), .35); s = lambda p: smax(f(p * v(.97, 1, .97) + v(0, .0, 0)), np.abs(p[:, 1] - .45) - .5, .15)
    fromsdf(S, g, (-5, -1, -10), (5, 8, 12), .35, .0082, 'plaster', '#7d4a33', (0, -.03, 0), .22); fromsdf(S, s, (-5, -1, -10), (5, 2, 12), .35, .0082, 'clay', '#d8ad7c', (0, -.03, 0), .12)
def boot(S):
    """a boot on its way: the sole is sewn half round, the shaft still stands open. For close up (the way in)"""
    foot = lambda p: smin(ell(p, (0, 2.7, 4.6), (3.55, 2.75, 6.6)), ell(p, (0, 3.6, -4.8), (3.0, 4.0, 4.1)), 3.2); leg = lambda p: smax(cap(p, (0, 4., -4.6), (0, 14., -5.4), 3.2, 3.5), p[:, 1] - 10.2 - .25 * p[:, 2] * .3, .3); out = lambda p: smin(foot(p), leg(p), 1.6); ins = lambda p: smin(foot(p) + .32, smin(cap(p, (0, 4., -4.6), (0, 17., -5.6), 2.85, 3.2), ell(p, (0, 3.7, -4.7), (2.45, 3.4, 3.4)), .4), .4)
    slit = lambda p: np.maximum(p[:, 2] + .2, _slit(p)); _slit = lambda p: smax(np.abs(p[:, 0]) - .16 - .16 * np.clip(p[:, 1] - 5.2, 0, 6) * .5, smax(5.0 - p[:, 1], -p[:, 2] - 4.6, .1), .1); up = lambda p: smax(smax(smax(out(p), -(p[:, 1] - .95), .4), -ins(p), .12), -slit(p), .10)
    ol = lambda p: np.hypot(p[:, 0] / 3.75, (p[:, 2] - np.clip(p[:, 2], -4.9, 5.0)) / np.where(p[:, 2] > 0, 6.4, 4.1)) - np.interp(p[:, 2], [-9, -4.9, 0, 5, 12], [1., .92, .80, 1.02, 1.]); sole = lambda p: smax(ol(p) * 3.4, np.abs(p[:, 1] - .45) - .46, .14)
    box_ = ((-5, -1, -10), (5, 11.5, 12.5)); fromsdf(S, up, *box_, .24, .0105, 'plaster', '#7a4a34', (0, -.04, 0), .15); fromsdf(S, sole, (-5, -1, -10), (5, 2, 12.5), .24, .0105, 'clay', '#b98e62', (0, -.04, 0), .10)
    for i, a in enumerate(np.linspace(-1.9, 1.75, 25)):                                          # the stitches along the welt, as far as he's got
        d = np.array([np.sin(a), 0, np.cos(a)]); q = np.linspace(2, 13, 220); P = np.stack([d[0] * q, 0 * q + .95, 1.0 + d[2] * q], -1).astype(np.float32); r = q[np.argmax(ol(P) > -.045)]; c = np.array([d[0] * r, 1.0, 1.0 + d[2] * r]) * .0105 + [0, -.04, 0]; S.cyl(tuple(c), .00072, .0062, 'straw', '#d9c7a0', n=6, turn=(90, float(np.degrees(a)) + 90 + (-1) ** i * 3, 0))
def hammer(S): S.cyl((0, .05, 0), .011, .24, 'wood', '#7a5434', n=8); S.lathe((0, .17, 0), [(.0, -.035), (.019, -.033), (.017, .0), (.012, .02), (.009, .045), (0, .046)], 'iron', '#a29d96', n=10, turn=(90, 0, 0))
def awl(S): S.lathe((0, -.03, 0), [(.0, -.03), (.012, -.028), (.015, -.01), (.010, .02), (.006, .034), (0, .035)], 'wood', '#6b3f26', n=9); S.cyl((0, .035, 0), .0022, .07, 'iron', '#c2beb8', r2=.0006, n=5)
def candil(S): S.lathe((0, -.02, 0), [(.018, 0), (.050, .012), (.062, .034), (.054, .034), (.0, .012)], 'iron', '#7a6d60', n=14); S.box((0, .05, -.052), (.010, .13, .006), 'iron', '#6d655e', bevel=0); S.box((0, .112, -.030), (.008, .006, .05), 'iron', '#6d655e', bevel=0); S.lathe((0, .012, .052), [(.004, 0), (.004, .012), (0, .013)], 'straw', '#33291f', n=5)
def jug(S): S.lathe((0, -.16, 0), [(.055, 0), (.10, .07), (.115, .14), (.095, .22), (.045, .27), (.040, .30), (.055, .325), (.046, .325), (.034, .29), (.036, .25), (0, .2)], 'clay', '#d9cdb6', n=16); [S.cyl((0, .10 + .035 * np.sin(a), -.085 - .035 * np.cos(a)), .009, .035, 'clay', '#cdbfa6', n=6, turn=(90 - np.degrees(a), 0, 0)) for a in (-1.1, -.4, .3, 1.0)]
def basket(S):
    for i in range(9): r = .135 + .055 * np.sin(i / 8 * 1.6); S.lathe((0, -.12 + i * .021, 0), [(r - .010, 0), (r + .004, .004), (r + .006, .012), (r + .002, .021), (r - .012, .02)], 'straw', '#c9a873' if i % 2 else '#b89560', n=22, rough=.004)
    S.cyl((0, -.118, 0), .135, .01, 'straw', '#a98754', n=18); n = 13; a = np.linspace(0, np.pi, n); P = np.stack([np.cos(a) * .185, .06 + np.sin(a) * .17, 0 * a], -1)
    for p, q in zip(P[:-1], P[1:]): m = (p + q) / 2; d = q - p; S.cyl(tuple(m), .010, np.linalg.norm(d) * 1.15, 'straw', '#b08c58', n=6, turn=(0, 0, np.degrees(np.arctan2(-d[0], d[1]))))
def bundle(S):
    f = lambda p: smin(ell(p, (0, 0, 0), (17, 12, 15)) + .7 * np.sin(p[:, 0] * .35 + p[:, 1] * .22) * np.cos(p[:, 2] * .33) + .45 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 9 + p[:, 1] * .15) * step(2, 11, p[:, 1]), smin(cap(p, (0, 11, 0), (3, 17, 1), 2.6, 1.5), cap(p, (0, 11, 0), (-5, 15.5, 3), 2.4, 1.2), 2), 5); fromsdf(S, f, (-20, -14, -18), (20, 20, 18), 1.0, .01, 'plaster', '#b3a68e', (0, -.02, 0), .25)
def spindle(S): S.cyl((0, 0, 0), .0045, .26, 'wood', '#a97e4f', r2=.0032, n=7); S.lathe((0, -.105, 0), [(.004, 0), (.015, .001), (.0172, .008), (.015, .016), (.004, .017)], 'stone', '#dcd3c0', n=16); S.lathe((0, -.085, 0), [(.005, 0), (.017, .02), (.020, .045), (.012, .075), (.004, .085)], 'straw', '#d9d2c2', n=12)
def wax(S): S.lathe((0, -.022, 0), [(0, 0), (.018, .006), (.024, .022), (.018, .039), (0, .044)], 'clay', '#2a2320', n=10)
def cloth(S):
    """a kitchen cloth, gathered in the hand that holds it"""
    n, m = 15, 14; X = []
    for j in range(m):
        v_ = j / (m - 1); w = .035 + .15 * v_ ** .7
        for i in range(n): u = i / (n - 1) - .5; X.append((u * w * 1.3 + .012 * np.sin(v_ * 5 + u * 3), .03 - .27 * v_ - .035 * abs(u) * v_ + .012 * np.sin(u * 14), (.010 + .032 * v_) * np.sin(u * 19 + 1.2 * np.sin(v_ * 3)) * (1 - .3 * v_)))
    T = [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]; S.mesh(np.array(X), T, 'plaster', '#cfc3aa', rough=0, smooth=True)
def sandals(S):
    """a pair of coiled grass, thirty years old and never worn, 29 cm (facts/1-egypt-town.md, 4): coils laid round and round and sewn, one strap from the heel's two sides over the instep, a thin one from its middle down through a slit between the toes. One strap has been chewed: dark, wet, shorter"""
    import house; from scipy.interpolate import CubicSpline
    for sd, (dx, dy, dz, ry) in ((1, (.056, 0, 0, -6)), (-1, (-.056, .005, .014, 8))):
        c_, s_ = np.cos(np.radians(ry)), np.sin(np.radians(ry)); put = lambda P: np.stack([P[..., 0] * c_ + P[..., 2] * s_ + dx, P[..., 1] + dy, -P[..., 0] * s_ + P[..., 2] * c_ + dz], -1); wet = sd < 0
        half = lambda z: np.interp(z, [-1, -.96, -.85, -.6, -.2, .25, .6, .84, .95, 1], [.0, .36, .62, .74, .66, .84, 1.0, .80, .46, .0]) * .054; mid = lambda z: -sd * .007 * np.cos(z * 1.7); up = lambda z: .016 * np.clip(z - .5, 0, 1) ** 2 * 4; t = np.linspace(-1, 1, 9); zz = -np.cos(np.linspace(0, np.pi, 19)); a, z = np.meshgrid(t, zz); X = np.stack([a * half(z) * .97 + mid(z), up(z), z * .143], -1); house.sheet(S, put(X), 'straw', '#a98d62', .008)
        def rope(Q, r, tint, k=16, n=5, flat=1.):
            """a cord along these points; one tube, no gaps"""
            Q = np.array(Q, float); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; P = put(CubicSpline(u, Q)(np.linspace(0, u[-1], k))); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; B = np.cross(T, [0, 1, 0]); B /= np.linalg.norm(B, axis=1)[:, None] + 1e-9; N = np.cross(B, T); th = np.linspace(0, 2 * np.pi, n, endpoint=False); V = P[:, None] + r * (np.cos(th)[None, :, None] * B[:, None] * flat + np.sin(th)[None, :, None] * N[:, None]); F_ = [[i * n + q, (i + 1) * n + q, (i + 1) * n + (q + 1) % n, i * n + (q + 1) % n] for i in range(k - 1) for q in range(n)] + [list(range(n)), [(k - 1) * n + q for q in range(n)][::-1]]; S.mesh(V.reshape(-1, 3), F_, 'straw', tint, rough=0, smooth=True)
        for q, tn in zip((1.0, .80, .60, .40, .20), ('#b0925f', '#c2a574', '#b59a69', '#c6aa79', '#b89d6c')):                                  # the coils
            ph = np.linspace(0, 2 * np.pi, 29); z = np.cos(ph) * (1 - (1 - q) * .40); sg = np.sign(np.sin(ph)); r = np.abs(np.sin(ph)) ** .0; w = half(np.clip(z / (1 - (1 - q) * .40), -1, 1)) * q; rope(np.stack([sg * w + mid(z), up(z) + .0012, z * .143], -1), .0062 if q == 1 else .0056, tn, 44, 5)
        tn = '#6f5334' if wet else '#a5824f'; h = .030 if wet else .043; tip = (mid(.62) - sd * .012, .004, .092); top = (mid(.1), h, .012)
        rope([(mid(-.3) + .036, .000, -.052), (mid(-.2) + .040, .016, -.034), (mid(0) + .026, h * .86, -.006), top, (mid(0) - .026, h * .86, -.006), (mid(-.2) - .040, .016, -.034), (mid(-.3) - .036, .000, -.052)], .0036, tn, 22, 5, 2.0)
        rope([top, (mid(.3), h * .82, .046), (mid(.55) - sd * .008, .020, .080), tip], .0026, '#5d4429' if wet else '#96754a', 10, 5)
def claylamp(S): S.lathe((0, -.02, 0), [(.018, 0), (.042, .006), (.052, .020), (.056, .030), (.050, .029), (.030, .014), (0, .011)], 'clay', '#c9a27c', n=16)
def pebble(S): S.lathe((0, -.004, 0), [(0, 0), (.009, .0008), (.0125, .004), (.0095, .0078), (0, .0086)], 'plaster', '#fff4dc', n=16)
def tube(S, P, r, tile, tint, n=6, smooth=True):
    P = np.array(P, float); k = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = np.array([0, 0, 1.]) if abs(T[0][2]) < .9 else np.array([0, 1., 0]); B = np.cross(T, u); B /= np.linalg.norm(B, axis=1)[:, None]; N = np.cross(B, T); th = np.linspace(0, 2 * np.pi, n, endpoint=False); R = np.broadcast_to(np.asarray(r, float), (k,)); V = P[:, None] + R[:, None, None] * (np.cos(th)[None, :, None] * B[:, None] + np.sin(th)[None, :, None] * N[:, None]); F_ = [[i * n + q, (i + 1) * n + q, (i + 1) * n + (q + 1) % n, i * n + (q + 1) % n] for i in range(k - 1) for q in range(n)] + [list(range(n)), [(k - 1) * n + q for q in range(n)][::-1]]; S.mesh(V.reshape(-1, 3), F_, tile, tint, rough=0, smooth=smooth)
def drillstick(S):
    """27 cm, whittled, dark where the string runs; a flint point let into it and bound. The origin is the point"""
    y = np.linspace(.026, .268, 13); tube(S, np.stack([.0006 * np.sin(y * 40), y, .0006 * np.cos(y * 33)], -1), np.interp(y, [.026, .04, .10, .15, .20, .262, .268], [.0052, .0064, .0066, .0060, .0066, .0060, .0040]), 'wood', '#a98a62', 9); tube(S, [(0, .128, 0), (0, .150, 0), (0, .172, 0)], .0067, 'wood', '#5f4a34', 9)
    fromsdf(S, lambda p: np.maximum(np.maximum.reduce([p @ np.array([np.cos(a), .30, np.sin(a)]) - (.42 + .05 * i) for i, a in enumerate((.2, 1.5, 2.5, 3.9, 5.2))] + [p[:, 1] * 1. - 2.6]), -(p[:, 1] + 1.4)).astype(np.float32), (-1.2, -1.6, -1.2), (1.2, 2.8, 1.2), .12, .010, 'clay', '#4d4a48', (0, .0140, 0), .6); [S.lathe((0, .029 + i * .0032, 0), [(.0062, 0), (.0076, .0010), (.0076, .0022), (.0062, .0032)], 'straw', '#a58a5c', n=9) for i in range(4)]
def capstone(S): S.lathe((0, -.004, 0), [(.0, .012), (.007, .009), (.010, .002), (.015, 0), (.030, .003), (.0365, .013), (.034, .025), (.022, .034), (0, .037)], 'plaster', '#d8d0c0', n=22)          # a hollow stone for the palm, 7 cm
def bow(S):
    """a bent stick, 49 cm: its near end is straight, for the hand (z −5…5 cm), and the string goes from in front of the hand to the far end"""
    z = np.concatenate([[-.052, -.045, -.02, .01, .04], np.linspace(.062, .44, 13)]); u = np.clip((z - .046) / .394, 0, 1); tube(S, np.stack([-.062 * np.sin(u * np.pi) ** 1.15, .003 * np.sin(z * 14), z], -1), np.interp(z, [-.052, -.045, .03, .2, .42, .44], [.0050, .0076, .0080, .0072, .0058, .0036]), 'wood', '#9d7d55', 8); [tube(S, [(dx + r_ * np.cos(q), r_ * np.sin(q), z) for q in np.linspace(0, 6.3, 9)], .0014, 'straw', '#c9b486', 4) for z, dx, r_ in ((.060, -.005, .0095), (.0635, -.006, .0095), (.0665, -.006, .0095), (.418, -.009, .0085), (.422, -.007, .0078))]
def cord(S): S.cyl((0, .5, 0), .0012, 1.0, 'straw', '#cbb78a', n=5, rough=0, bevel=0)                                                                           # one unit long: stretched between two points
def coil(S): q = np.linspace(0, 2.4 * 2 * np.pi, 34); tube(S, np.stack([.0080 * np.cos(q), (q / q[-1] - .5) * .0085, .0080 * np.sin(q)], -1), .0012, 'straw', '#cbb78a', 5)
def hole(S): S.lathe((0, 0, 0), [(.0092, 0), (.0074, .0005), (.0054, .0013), (.0041, .0009), (.0036, .0003), (0, .0003)], 'plaster', '#fffaf0', n=18); S.lathe((0, .0003, 0), [(.0036, 0), (0, .0002)], 'iron', '#1b1613', n=18)
def stalks(S, A, B, w, tints, bow=.0, seed=1):
    """stalks of barley from A to B, each three narrow strips round its middle, broken off at the ends, a little bent; one after the other, so a part of them can be shown"""
    r = np.random.default_rng(seed); X, T, G = [], [], {}
    for i, (a, b) in enumerate(zip(np.asarray(A, float), np.asarray(B, float))):
        d = b - a; L = np.linalg.norm(d); d /= L; u = np.cross(d, r.normal(size=3)); u /= np.linalg.norm(u); q = np.cross(d, u); m = (a + b) / 2 + u * bow * L * r.uniform(-1, 1); k = len(X); wi = w * r.uniform(.75, 1.2)
        for p, e in ((a, 1.), (m, 1.1), (b, .55)): X += [p + wi * e * (u * np.cos(t) + q * np.sin(t)) for t in (0, 2.094, 4.189)]
        T += [[k + 3 * j + c, k + 3 * j + (c + 1) % 3, k + 3 * j + 3 + (c + 1) % 3, k + 3 * j + 3 + c] for j in (0, 1) for c in (0, 1, 2)]
    S.mesh(np.array(X), T, 'straw', tints, rough=0, smooth=True)
def armful(S):
    """as much as she can hardly see over: across both arms, 95 cm wide. Built from the middle outwards: draw the first part of it and it's less"""
    r = np.random.default_rng(5); n = 250; R = .185 * np.sqrt((np.arange(n) + .5) / n); a = np.arange(n) * 2.4; c = np.stack([r.normal(0, .06, n), .055 + R * np.sin(a) * .86, R * np.cos(a)], -1); d = np.stack([np.ones(n), r.normal(0, .13, n), r.normal(0, .16, n)], -1); L = r.uniform(.24, .47, n)[:, None]; stalks(S, c - d * L, c + d * L, .0034, '#ffdc98', .04, 3)
def bunch(S):
    """a handful that slipped out on the path"""
    r = np.random.default_rng(8); n = 34; a = r.normal(0, .20, n); c = np.stack([r.normal(0, .035, n), .006 + .022 * r.uniform(0, 1, n), r.normal(0, .06, n)], -1); d = np.stack([np.sin(a), r.normal(0, .025, n), np.cos(a)], -1); L = r.uniform(.14, .30, n)[:, None]; stalks(S, np.maximum(c - d * L, [-9, .004, -9]), np.maximum(c + d * L, [-9, .004, -9]), .0032, '#ffdc98', .05, 4)
def heap(S):
    """what's left of it, put down at Meryt's door"""
    r = np.random.default_rng(9); n = 210; q = np.sqrt(r.uniform(0, 1, n)); a = r.normal(0, .34, n) + .1; h = .20 * (1 - q ** 1.6) * r.uniform(.15, 1, n); t = r.uniform(0, 6.28, n); c = np.stack([q * .30 * np.cos(t), .008 + h, q * .20 * np.sin(t)], -1); d = np.stack([np.cos(a), r.normal(0, .10, n) - .12 * q, np.sin(a)], -1); L = r.uniform(.16, .36, n)[:, None]; stalks(S, np.maximum(c - d * L, [-9, .004, -9]), np.maximum(c + d * L, [-9, .004, -9]), .0034, '#ffdc98', .05, 6)
def whistle(S): S.cyl((0, 0, .035), .0021, .085, 'straw', '#ffdc98', turn=(90, 0, 0), n=6, rough=0, bevel=0)          # one stalk, the fifth
EGYPT = ('armful', 'bunch', 'heap', 'whistle', 'sandals', 'claylamp', 'pebble', 'drillstick', 'capstone', 'bow', 'cord', 'coil', 'hole')
ALL = dict(cloth=cloth, shoe=shoe, boot=boot, hammer=hammer, awl=awl, candil=candil, jug=jug, basket=basket, bundle=bundle, spindle=spindle, wax=wax, sandals=sandals, claylamp=claylamp, pebble=pebble, drillstick=drillstick, capstone=capstone, bow=bow, cord=cord, coil=coil, hole=hole, armful=armful, bunch=bunch, heap=heap, whistle=whistle)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); parts = []; meta = dict(tiles=W.TILES, things={})
    def put(A): o = sum(map(len, parts)); b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4)); return [o, int(A.size), A.dtype.name]
    only = list(EGYPT) if sys.argv[3:] == ['egypt'] else sys.argv[3:]                                                                  # (the boot has a file of its own: python things.py <wayin dir> boot.things boot; Egypt too: <things dir> egypt.things egypt)
    for name, fn in ALL.items():
        if (only and name not in only) or (not only and name in ('boot',) + EGYPT): continue
        S = W.Set(2); fn(S); 
        for o in S.o: o['rough'] = min(o['rough'], .0015); o['bevel'] = min(o['bevel'], .002)
        S.gather(); a = np.concatenate([np.round(S.P.reshape(-1, 3) * 10000), np.round(S.N.reshape(-1, 3) * 127), np.repeat(S.K, 3)[:, None], np.round(np.clip(np.repeat(S.C, 3, 0), 0, 1) * 255)], 1).astype(np.int64); u, inv = np.unique(a, axis=0, return_inverse=True); p4 = np.zeros((len(u), 4), np.int16); p4[:, :3] = u[:, :3]; p4[:, 3] = u[:, 6]; n4 = np.zeros((len(u), 4), np.int8); n4[:, :3] = u[:, 3:6]; c4 = np.zeros((len(u), 4), np.uint8); c4[:, :3] = u[:, 7:10]; meta['things'][name] = dict(pos=put(p4), nrm=put(n4), col=put(c4), idx=put(inv.astype(np.uint16).ravel())); print(name, len(u), len(inv) // 3)
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(out + '/' + (sys.argv[2] if len(sys.argv) > 2 else 'things.things'), 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts))
