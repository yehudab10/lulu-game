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
def _smooth(r, th, k, seed): q = np.random.default_rng(seed); return sum(q.normal() * np.cos(i * th + q.uniform(0, 6.28)) / i for i in range(1, k)) * r
def matzah(S, seed=1, R=.118):
    """round as a hand makes it, a finger's breadth thin, pressed flat with the fingers, blistered and spotted by the fire (painted in PAINT). The origin is the middle of its underside"""
    r = np.random.default_rng(seed); nt = 48; th = np.linspace(0, 2 * np.pi, nt, endpoint=False); edge = R * (1 + _smooth(.035, th, 7, seed)); P = [(r.uniform(0, 6.28), R * .92 * np.sqrt(r.uniform()), r.uniform(.006, .016), r.choice([-.0016, .0024, .0030, -.0012])) for _ in range(46)]
    def top(x, z, e): h = .0072 + .0011 * np.sin(x * 60 + seed) * np.cos(z * 52); h = h + sum(a * np.exp(-((x - d * np.cos(t)) ** 2 + (z - d * np.sin(t)) ** 2) / (2 * (w * .6) ** 2)) for t, d, w, a in P); return h * np.sqrt(np.clip(1 - e ** 7, .02, 1))
    bend = lambda x, z: .20 * (x * np.cos(seed) + z * np.sin(seed)) ** 2 + .0010 * np.sin(np.arctan2(z, x) * 3 + seed) * np.hypot(x, z) / R; X, F_ = [], []
    from scipy.spatial import Delaunay
    m = 430; i = np.arange(m); e = np.concatenate([.965 * np.sqrt((i + .5) / m), np.ones(nt)]); t = np.concatenate([i * 2.399963, th]); rr = np.interp(t % (2 * np.pi), np.r_[th, 2 * np.pi], np.r_[edge, edge[0]]) * e; x, z = rr * np.cos(t), rr * np.sin(t); D = Delaunay(np.stack([x, z], -1)).simplices; c = (x[D[:, 1]] - x[D[:, 0]]) * (z[D[:, 2]] - z[D[:, 0]]) - (z[D[:, 1]] - z[D[:, 0]]) * (x[D[:, 2]] - x[D[:, 0]]); D = np.where((c > 0)[:, None], D[:, ::-1], D); low = np.r_[m:m + nt]          # corners as a sunflower has them: no rings, no spokes
    X = list(zip(x, bend(x, z) + np.array([top(p, q_, w) for p, q_, w in zip(x, z, e)]), z)) + list(zip(x[low] * .985, bend(x[low], z[low]) + .0006, z[low])) + [(0, .0, 0)]; F_ = D.tolist() + [[m + j, m + nt + j, m + nt + (j + 1) % nt, m + (j + 1) % nt][::-1] for j in range(nt)] + [[m + 2 * nt, m + nt + j, m + nt + (j + 1) % nt] for j in range(nt)]; S.mesh(np.array(X), F_, 'iron', '#e9c792', rough=0, smooth=True)
def matzah2(S): matzah(S, 5, .108)
def matzahbit(S):
    """a piece broken off, for a hand"""
    r = np.random.default_rng(4); th = np.array([0, .55, 1.1, 1.7, 2.3, 2.9, 3.5, 4.1, 4.8, 5.5]); e = np.array([.042, .040, .044, .038, .027, .033, .024, .030, .026, .036]); x, z = e * np.cos(th), e * np.sin(th); n = len(th); X = [(0, .0085, 0)] + [(a * .55, .0095 + r.uniform(-.001, .001), b * .55) for a, b in zip(x, z)] + [(a, .0062, b) for a, b in zip(x, z)] + [(a * .97, .0005, b * .97) for a, b in zip(x, z)] + [(0, 0, 0)]; F_ = [[0, 1 + (j + 1) % n, 1 + j] for j in range(n)]
    for a in (1, 1 + n): F_ += [[a + j, a + (j + 1) % n, a + n + (j + 1) % n, a + n + j] for j in range(n)]
    F_ += [[1 + 3 * n, 1 + 2 * n + j, 1 + 2 * n + (j + 1) % n] for j in range(n)]; S.mesh(np.array(X), F_, 'iron', '#e9c792', rough=0, smooth=True)
def bitter(S):
    """a bunch of wild lettuce and chicory, long toothed leaves with a pale rib, lying as it was put down; the stalks at the origin, the leaves toward +z"""
    r = np.random.default_rng(12)
    for i in range(17):
        a, L, w, h = r.normal(0, .34), r.uniform(.13, .21), r.uniform(.014, .024), r.uniform(.004, .034); m = 11; t = np.linspace(0, 1, m); d = np.array([np.sin(a), 0, np.cos(a)]); sd = np.array([np.cos(a), 0, -np.sin(a)]); roll = r.normal(0, .5); up = np.array([0, 1., 0]); s2 = sd * np.cos(roll) + up * np.sin(roll); n2 = np.cross(d, s2); n2 *= np.sign(n2[1]); mid = np.outer(t * L, d) + np.outer(h * np.sin(t * 2.6) + .004 + .012 * np.sin(t * 7 + i) * t, up) + np.outer(.016 * np.sin(t * 3 + i) * t, sd) + r.uniform(-.012, .012) * sd
        wd = w * (np.sin(np.clip(t * 1.04, 0, 1) * np.pi) ** .55 * (.35 + .75 * t) * (1 + .30 * (np.arange(m) % 2 * 2 - 1) * (t > .15)) + .10); X = np.concatenate([mid - s2 * wd[:, None] + n2 * wd[:, None] * .35, mid - s2 * .0016, mid + n2 * .0012, mid + s2 * .0016, mid + s2 * wd[:, None] + n2 * wd[:, None] * .35]); X[:, 1] = np.maximum(X[:, 1], .002); g = lambda c, j: c * m + j
        for cs, tint in (((0, 3), ('#7f9a55', '#6d8a4b', '#93a862')[i % 3]), ((1, 2), '#dfe0b4')): F_ = [[g(c, j), g(c, j + 1), g(c + 1, j + 1), g(c + 1, j)] for c in cs for j in range(m - 1)]; S.mesh(X, F_ + [], 'iron', tint, rough=0, smooth=True)
def board(S):
    """what they eat on: three old planks on two bars, a hand and a half above the floor. The top at 25 cm, 92 × 68, the origin on the floor under its middle"""
    r = np.random.default_rng(6); x0 = -.34
    for i, w in enumerate((.225, .242, .213)):
        n, m = 13, 5; u = np.linspace(-.5, .5, n); L = (.90, .93, .905)[i]; X = []
        for face in (0, 1):
            for b in np.linspace(0, 1, m):
                z = u * L; zz = x0 + .002 + (w - .004) * b + .004 * np.sin(u * 5 + i * 2) * (b - .5) * (1 if 0 < i < 2 else .4); rnd = .012 * np.maximum(0, np.abs(u) * 2 - .93) / .07 * (abs(b - .5) * 2) ** 4; y = (.25 + .0016 * np.sin(z * 23 + i * 3 + b * 4) + .0012 * np.sin(z * 61 + b * 9) - (.0035 if b in (0, 1) else 0) - (.003 if True else 0) * (np.abs(u) > .49)) if face == 0 else 0 * z + .222; X.append(np.stack([z * (1 - rnd), y, zz], -1))
        X = np.concatenate(X); g = lambda f, b, j: (f * m + b) * n + j; F_ = [[g(0, b, j), g(0, b + 1, j), g(0, b + 1, j + 1), g(0, b, j + 1)] for b in range(m - 1) for j in range(n - 1)] + [[g(1, b, j), g(1, b, j + 1), g(1, b + 1, j + 1), g(1, b + 1, j)] for b in range(m - 1) for j in range(n - 1)]
        for b in (0, m - 1): F_ += [[g(0, b, j), g(0, b, j + 1), g(1, b, j + 1), g(1, b, j)][:: 1 if b == 0 else -1] for j in range(n - 1)]
        for j in (0, n - 1): F_ += [[g(0, b, j), g(0, b + 1, j), g(1, b + 1, j), g(1, b, j)][:: -1 if j == 0 else 1] for b in range(m - 1)]
        S.mesh(X, F_, 'wood', ('#c9ab86', '#b99a76', '#d0b38f')[i], rough=0, smooth=False); x0 += w
    for x in (-.30, .30): S.box((x, .205, 0), (.055, .034, .60), 'wood', '#77583a', bevel=.004); [tube(S, [(x + r.uniform(-.004, .004), .19, z), (x * 1.02, .10, z * 1.03), (x * 1.05, 0, z * 1.07)], [.021, .023, .020], 'plaster', '#7d6044', 8) for z in (-.23, .23)]
def dish(S):
    """clay, with its lid on: nobody has to see what's in it"""
    S.lathe((0, 0, 0), [(.0, .004), (.052, .0), (.056, .006), (.098, .038), (.112, .066), (.116, .072), (.111, .074), (.104, .066), (.0, .060)], 'clay', '#8f7560', n=26, rough=0); S.lathe((0, .071, 0), [(.106, .0), (.110, .004), (.098, .016), (.062, .031), (.024, .038), (.018, .043), (.021, .052), (.016, .058), (0, .060)], 'clay', '#846b57', n=26, rough=0)
def saucer(S): S.lathe((0, 0, 0), [(0, .003), (.050, 0), (.058, .004), (.092, .022), (.099, .027), (.094, .029), (.056, .011), (0, .009)], 'clay', '#a58d76', n=24, rough=0)
def silvercup(S): S.lathe((0, 0, 0), [(0, .002), (.017, 0), (.020, .003), (.024, .020), (.031, .052), (.036, .084), (.0375, .096), (.0355, .097), (.029, .056), (.020, .020), (0, .014)], 'iron', '#d5dade', n=30, rough=0)
def staff(S, seed=2, L=1.34):
    """a walking stick cut from a tree by the canal: not straight, three knots, the bark worn off where the hand is. It stands on the origin"""
    r = np.random.default_rng(seed); y = np.linspace(0, L, 24); u = y / L; a, b = r.uniform(0, 6.28, 2); kn = np.array([.27, .52, .81]) + r.uniform(-.05, .05, 3); R = .0125 + .0022 * u + sum(.0034 * np.exp(-((u - q) / .012) ** 2) for q in kn) + .003 * np.exp(-((u - 1) / .03) ** 2); R[0] *= .75; tube(S, np.stack([.011 * np.sin(u * 5.2 + a) - .011 * np.sin(a), y, .010 * np.sin(u * 4.1 + b) - .010 * np.sin(b)], -1), R, 'plaster', '#8d6f4d' if seed == 2 else '#775c42', 8); [tube(S, [(.008 * np.cos(q * 40), q * L - .004, .008 * np.sin(q * 40)), (.021 * np.cos(q * 40), q * L + .010, .021 * np.sin(q * 40))], [.0062, .0046], 'plaster', '#c9ab80', 6) for q in kn[:2]]
def staff2(S): staff(S, 9, 1.25)
def hyssop(S):
    """a handful of hyssop, bound with a stalk; the hand is at the origin, the leaves above"""
    r = np.random.default_rng(21); n = 15; stalk, leaf = [], []
    for i in range(n):
        a, q = i * 2.4, np.sqrt((i + .5) / n); b = np.array([.009 * q * np.cos(a), -.05 - .02 * r.uniform(), .009 * q * np.sin(a)]); m = np.array([.010 * q * np.cos(a), .02, .010 * q * np.sin(a)]); e = np.array([.052 * q * np.cos(a), .20 - .05 * q + r.uniform(-.02, .02), .052 * q * np.sin(a)]); c = (m + e) / 2 + [0, .012, 0]; tube(S, [b, m, c, e], [.0016, .0016, .0013, .0008], 'straw', '#a08f5c', 4)
        for j in range(15): t = .12 + .88 * j / 14; p = m * (1 - t) ** 2 + 2 * c * t * (1 - t) + e * t * t; w = r.uniform(0, 6.28); d = np.array([np.cos(w), .75, np.sin(w)]); d /= np.linalg.norm(d); s_ = np.cross(d, [0, 1, 0]); s_ /= np.linalg.norm(s_); L = r.uniform(.013, .021) * (1.15 - .4 * t); leaf += [(p, p + d * L * .5 + s_ * L * .24, p + d * L, p + d * L * .5 - s_ * L * .24)]
    X = np.array(leaf).reshape(-1, 3); k = len(leaf)
    for c, tint in enumerate(('#7d9160', '#93a377', '#6b8052')): f = [[4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3] for i in range(c, k, 3)]; ix = np.array(f).ravel(); S.mesh(X[ix], np.arange(len(ix)).reshape(-1, 4).tolist(), 'iron', tint, rough=0, smooth=False)
    q = np.linspace(0, 3 * 2 * np.pi, 34); tube(S, np.stack([.0125 * np.cos(q), .022 + .0016 * q / 2, .0125 * np.sin(q)], -1), .0016, 'straw', '#cdb880', 4)
def doughcloth(S):
    """the kneading bowl's dough, tied in a cloth, for a shoulder: heavy, it hangs a little. The origin is where it lies on her; the knot is on top"""
    def f(p):
        x, y, z = p[:, 0], p[:, 1], p[:, 2]; d = np.sqrt((x / 13.5) ** 2 + ((y - 8.2 + .012 * x * x) / 8.6) ** 2 + (z / 11.) ** 2) - 1; a = np.arctan2(z, x); h = np.clip((y - 6) / 12, 0, 1); d = d * 9 + .55 * np.sin(a * 9 + np.sin(a * 3) * 2) * h * h; nk = np.sqrt(x ** 2 + z ** 2) - (1.9 + .5 * np.sin(a * 7)) + .25 * np.abs(y - 17.8); nk = np.maximum(nk, np.maximum(y - 19.6, 15 - y)); ear = lambda s: np.sqrt(((x - s * (y - 17) * 1.15) / 2.0) ** 2 + (z / (.9 + .4 * np.sin(y)) ) ** 2 + ((y - 21.5) / 4.6) ** 2) * 1.2 - 1.2; e = np.minimum(ear(1), ear(-1)); k = 1.6; m = np.minimum(nk, e); q = np.clip(.5 + .5 * (m - d) / k, 0, 1); return (m * (1 - q) + d * q - k * q * (1 - q)).astype(np.float32)
    fromsdf(S, f, (-16, -3, -13), (16, 28, 13), .75, .01, 'iron', '#cdbf9e', ratio=.22)
    S.lathe((0, .164, 0), [(.021, 0), (.027, .003), (.027, .009), (.021, .012)], 'iron', '#b9a985', n=14, rough=0)
# ---------- for the mount (facts/people-on-the-mount.md): the jug with the oil, a torch, what the Levi'im play
def _handle(S, a, b, out, r, tint, tile='clay', n=7):
    """from a to b, standing out: a clay handle is a rope of clay, pressed on at both ends"""
    a, b, out = [np.array(q, float) for q in (a, b, out)]; t = np.linspace(0, 1, 9)[:, None]; tube(S, a * (1 - t) + b * t + out * 4 * t * (1 - t) * np.array([1.]), [r * 1.35, r * 1.1] + [r] * 5 + [r * 1.1, r * 1.35], tile, tint, n)
def oiljug(S):
    """thirty log, some ten litres: pot-bellied, two handles at the neck; the outside dark with oil below the lip. Its middle is the origin"""
    S.lathe((0, -.19, 0), [(0, 0), (.050, .001), (.062, .008), (.085, .032), (.108, .063), (.126, .096), (.138, .130), (.1445, .160), (.1455, .186), (.140, .213), (.128, .238), (.110, .262), (.088, .283), (.066, .298), (.052, .311), (.0465, .325), (.045, .345), (.056, .366), (.066, .374), (.064, .382), (.050, .378), (.037, .352), (.036, .318)], 'clay', '#b89a78', n=36)
    S.lathe((0, .152, 0), [(.0385, 0), (.0, .0012)], 'clay', '#3a2a12', n=16)
    for g in (1, -1): _handle(S, (g * .049, .150, 0), (g * .112, .062, 0), (g * .052, .018, 0), .0105, '#b49674')
def logs(S):
    """split wood for two arms, held before the breast: six pieces, bark on the outside. They lie across (x); the arms go under them at the origin"""
    r = np.random.default_rng(8)
    for i, (y, z) in enumerate([(.045, -.050), (.043, .035), (.050, .118), (.118, -.008), (.122, .075), (.188, .035)]):
        n = 7; a = np.sort(r.uniform(0, 2 * np.pi, n) * .25 + np.arange(n) / n * 2 * np.pi); rad = .043 + r.uniform(-.008, .008, n); L = r.uniform(.25, .30); o = r.uniform(-.03, .03); V = []
        for x in (-L, -L * .3, L * .35, L): b = r.uniform(-.006, .006, 2); V += [(x + o, y + b[0] + rad[j] * np.sin(a[j]) * r.uniform(.95, 1.05), z + b[1] + rad[j] * np.cos(a[j]) * r.uniform(.95, 1.05)) for j in range(n)]
        Q = [[c * n + j, c * n + (j + 1) % n, (c + 1) * n + (j + 1) % n, (c + 1) * n + j] for c in range(3) for j in range(n)]; V = np.array(V); S.mesh(V, [q[::-1] for q in Q if (q[0] % n) < 4], 'plaster', '#6f5640', rough=0, smooth=False); S.mesh(V, [q[::-1] for q in Q if (q[0] % n) >= 4], 'plaster', '#c29a68', rough=0, smooth=False); S.mesh(V, [list(range(n)), [3 * n + j for j in range(n)][::-1]], 'plaster', '#d2ad7c', rough=0, smooth=False)
def torch(S):
    """a stick as long as a forearm and a half, its head wound with flax and pitch; the hand is at the origin, the fire (the place's own) begins at y = .40"""
    S.cyl((0, .10, 0), .0135, .50, 'plaster', '#8a6742', r2=.0165, n=9); S.lathe((0, .30, 0), [(.0165, 0), (.026, .010), (.031, .030), (.033, .062), (.030, .092), (.020, .108), (0, .112)], 'straw', '#2a211b', n=14); q = np.linspace(0, 4.5 * 2 * np.pi, 46); tube(S, np.stack([(.0275 + .006 * np.sin(q / 9)) * np.cos(q), .308 + .0033 * q, (.0275 + .006 * np.sin(q / 9)) * np.sin(q)], -1), .0026, 'straw', '#4a3826', 5)
def _lyre(S, box, arms, bar, strings, tint, gut='#e6dcc0'):
    """a sound box, two arms, a crossbar, strings from the foot over a bridge to the bar"""
    f, lo, hi = box; fromsdf(S, f, lo, hi, .8, .01, 'plaster', tint, ratio=.30)
    for g in (1, -1): P = np.array(arms) * [g, 1, 1]; t = np.linspace(0, 1, 14); k = np.linspace(0, 1, len(P)); from scipy.interpolate import PchipInterpolator; tube(S, PchipInterpolator(k, P, axis=0)(t), np.linspace(.0165, .0105, 14), 'plaster', tint, 8)
    w, y, z = bar; S.cyl((0, y, z), .0105, 2 * w, 'plaster', '#5d3f28', n=9, turn=(0, 0, 90)); n, w0, w1, y0, yb, zf = strings; S.cyl((0, y0, zf - .003), .0045, 2 * w0 + .02, 'plaster', '#5d3f28', n=6, turn=(0, 0, 90)); S.cyl((0, yb, zf + .002), .0050, 2 * w0 + .03, 'plaster', '#5d3f28', n=6, turn=(0, 0, 90))
    for i in range(n):
        u = -1 + 2 * i / (n - 1); tube(S, np.array([[u * w0, y0, zf + .002], [u * (w0 + .1 * (w1 - w0)), yb, zf + .008], [u * w1, y, z + .0105]]), .0011, 'straw', gut, 3); S.cyl((u * w1, y, z), .0142, .0075, 'clay', '#3f2b1e', n=7, turn=(0, 0, 90))
def kinnor(S):
    """the smaller lyre: ten strings. A flat box with round shoulders, the arms go up and out a little. Its middle is the origin, the strings look ahead (+z)"""
    f = lambda p: np.maximum(np.sqrt(np.maximum(np.abs(p[:, 0]) - 8.5 - .05 * (p[:, 1] + 11), 0) ** 2 + np.maximum(np.abs(p[:, 1] + 11) - 4.5, 0) ** 2) - 4.5, np.abs(p[:, 2]) - 2.7 + .012 * (p[:, 0] ** 2) * .35); _lyre(S, (f, (-18, -22, -5), (18, 1, 5)), [(.105, -.055, 0), (.128, .04, .002), (.142, .14, .004), (.150, .235, .002)], (.185, .225, .004), (10, .046, .105, -.165, -.115, .030), '#9a6a3e')
def nevel(S):
    """the larger one: twelve thicker strings, deeper in tone; the box is round like a jar"""
    f = lambda p: np.maximum(np.sqrt((p[:, 0] / (15.5 + .22 * (p[:, 1] + 16))) ** 2 + ((p[:, 1] + 14.5) / 14.) ** 2) * 14. - 14., np.sqrt((p[:, 2] / 6.2) ** 2 + ((p[:, 1] + 14.5) / 17.) ** 2) * 6. - 6.) ; _lyre(S, (f, (-22, -32, -9), (22, 3, 9)), [(.115, -.060, 0), (.168, .05, .004), (.176, .19, .006), (.158, .335, .002)], (.205, .325, .004), (12, .060, .120, -.235, -.160, .060), '#7d4f2e', '#d8c9a2')
def chalil(S):
    """two pipes of reed, a hand on each: the mouth is at the origin, they go away from it (−y) and a little apart"""
    for g in (1, -1):
        d = np.array([g * .13, -1., .0]); d /= np.linalg.norm(d); a = np.array([g * .006, 0, 0]); P = a + d * np.linspace(0, .36, 9)[:, None]; tube(S, P, [.0030, .0042, .0062] + [.0072] * 6, 'plaster', '#c2a262', 9)
        for q in (.07, .20): c = a + d * q; tube(S, np.stack([c - d * .004, c + d * .004]), .0086, 'straw', '#6d5230', 9)
        for j in range(5): c = a + d * (.15 + .032 * j) + np.array([0, 0, .0066]); S.cyl(tuple(c), .0026, .0022, 'straw', '#2a1d10', n=6, turn=(90, 0, 0))
def cymbal(S):
    """one of two: bronze, broad, a boss in the middle, a loop of leather for the hand behind it. The hand is at the origin, it strikes toward +y"""
    S.lathe((0, .012, 0), [(0, .018), (.022, .017), (.034, .010), (.046, .003), (.092, .008), (.128, .020), (.131, .019), (.128, .017), (.092, .005), (.046, 0), (.034, .006), (.022, .013), (0, .014)], 'iron', '#c89a4a', n=36, rough=0); q = np.linspace(0, np.pi, 10); tube(S, np.stack([.030 * np.cos(q), .018 - .034 * np.sin(q), 0 * q], -1), .0034, 'clay', '#5a3a24', 6)
def trumpet(S):
    """silver, straight, a narrow tube that opens at the end (Bamidbar 10:2 has the silver). The mouth is at the origin, it goes ahead (+z)"""
    S.lathe((0, 0, 0), [(.0105, 0), (.0105, .004), (.0065, .010), (.0068, .30), (.0085, .40), (.0135, .455), (.026, .495), (.042, .520), (.043, .522), (.040, .519), (.024, .492), (.010, .44), (.005, .30)], 'iron', '#d5d8da', n=18, turn=(90, 0, 0), rough=0)
def _spots(P, C, seed=0):
    """what the fire did to it: brown where it stood up, darker spots, pale where the fingers were"""
    r = np.random.default_rng(31); n = lambda f, a, b: np.sin(P[:, 0] * f + a + 2.1 * np.sin(P[:, 2] * f * .7 + b)) * np.cos(P[:, 2] * f * 1.1 + b + 1.7 * np.sin(P[:, 0] * f * .6 + a)); v_ = n(95, 1, 2) * .5 + n(210, 4, 1) * .5; h = P[:, 1] * 100; t = np.clip((v_ - .28) / .42, 0, 1) * np.clip((h - .35) / .5, .25, 1); d = np.clip((n(150, 2.2, 5) - .62) / .25, 0, 1) * np.clip((h - .45) / .35, 0, 1); C = C * (1 - .10 * np.clip(-v_, 0, 1)[:, None]); C = C * (1 - t[:, None] * .55) + np.array([.52, .27, .09]) * t[:, None] * .55; rim = np.clip((np.hypot(P[:, 0], P[:, 2]) - .100) / .016, 0, 1) * (P[:, 1] < .0068); C = C * (1 - .38 * rim[:, None]); return C * (1 - d[:, None] * .72) + np.array([.16, .075, .035]) * d[:, None] * .72
def _silver(P, C):
    """silver shows the room: dark and light standing beside each other, as a painter puts it"""
    a = np.arctan2(P[:, 2], P[:, 0]); l = .5 + .5 * np.cos(a * 2 + 1.1); l = np.clip((l - .30) / .5, 0, 1); l = l * l * (3 - 2 * l); r = np.hypot(P[:, 0], P[:, 2]); C = C * (.34 + .66 * l)[:, None] * np.where(l > .5, 1., 1)[:, None]; rim = np.clip((P[:, 1] - .090) / .004, 0, 1)[:, None]; return C * (1 - rim) + np.array([.93, .94, .95]) * rim
def _metal(P, C):
    """polished bronze or silver out of doors: bands of dark and light across it"""
    a = np.arctan2(P[:, 2], P[:, 0]) + P[:, 1] * 9; l = .5 + .5 * np.cos(a * 3 + .7); l = l * l * (3 - 2 * l); m = (C[:, 0] > .3)[:, None]; return np.where(m, np.clip(C * (.50 + .75 * l)[:, None], 0, 1), C)
PAINT = dict(cymbal=_metal, silvercup=_silver, matzah=_spots, matzah2=_spots, matzahbit=_spots)
EGYPT = ('matzah', 'matzah2', 'matzahbit', 'bitter', 'board', 'dish', 'saucer', 'silvercup', 'staff', 'staff2', 'hyssop', 'doughcloth', 'armful', 'bunch', 'heap', 'whistle', 'sandals', 'claylamp', 'pebble', 'drillstick', 'capstone', 'bow', 'cord', 'coil', 'hole')
MOUNT = ('oiljug', 'logs', 'torch', 'kinnor', 'nevel', 'chalil', 'cymbal', 'trumpet')
ALL = dict(oiljug=oiljug, logs=logs, torch=torch, kinnor=kinnor, nevel=nevel, chalil=chalil, cymbal=cymbal, trumpet=trumpet, cloth=cloth, shoe=shoe, boot=boot, hammer=hammer, awl=awl, candil=candil, jug=jug, basket=basket, bundle=bundle, spindle=spindle, wax=wax, sandals=sandals, claylamp=claylamp, pebble=pebble, drillstick=drillstick, capstone=capstone, bow=bow, cord=cord, coil=coil, hole=hole, armful=armful, bunch=bunch, heap=heap, whistle=whistle, matzah=matzah, matzah2=matzah2, matzahbit=matzahbit, bitter=bitter, board=board, dish=dish, saucer=saucer, silvercup=silvercup, staff=staff, staff2=staff2, hyssop=hyssop, doughcloth=doughcloth)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); parts = []; meta = dict(tiles=W.TILES, things={})
    def put(A): o = sum(map(len, parts)); b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4)); return [o, int(A.size), A.dtype.name]
    only = list(EGYPT) if sys.argv[3:] == ['egypt'] else list(MOUNT) if sys.argv[3:] == ['mount'] else sys.argv[3:]                                                                  # (the boot has a file of its own: python things.py <wayin dir> boot.things boot; Egypt too: <things dir> egypt.things egypt)
    for name, fn in ALL.items():
        if (only and name not in only) or (not only and name in ('boot',) + EGYPT + MOUNT): continue
        S = W.Set(2); fn(S); 
        for o in S.o: o['rough'] = min(o['rough'], .0015); o['bevel'] = min(o['bevel'], .002)
        S.gather(); C_ = np.repeat(S.C, 3, 0); C_ = PAINT[name](S.P.reshape(-1, 3), C_) if name in PAINT else C_; a = np.concatenate([np.round(S.P.reshape(-1, 3) * 10000), np.round(S.N.reshape(-1, 3) * 127), np.repeat(S.K, 3)[:, None], np.round(np.clip(C_, 0, 1) * 255)], 1).astype(np.int64); u, inv = np.unique(a, axis=0, return_inverse=True); p4 = np.zeros((len(u), 4), np.int16); p4[:, :3] = u[:, :3]; p4[:, 3] = u[:, 6]; n4 = np.zeros((len(u), 4), np.int8); n4[:, :3] = u[:, 3:6]; c4 = np.zeros((len(u), 4), np.uint8); c4[:, :3] = u[:, 7:10]; meta['things'][name] = dict(pos=put(p4), nrm=put(n4), col=put(c4), idx=put(inv.astype(np.uint16).ravel())); print(name, len(u), len(inv) // 3)
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(out + '/' + (sys.argv[2] if len(sys.argv) > 2 else 'things.things'), 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts))
