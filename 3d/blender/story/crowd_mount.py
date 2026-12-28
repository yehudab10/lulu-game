"""THE PEOPLE ON HAR HABAYIS (docs/story/facts/people-on-the-mount.md): those of crowd_jerusalem.py, barefoot, and alive: heads tilted back, somebody pointing, two who talk, a father with a child on his shoulders, lulavim, hands clapping, dancers with torches, Levi'im with lyres, pipes and cymbals, Kohanim at work.
python crowd_mount.py <people dir> <out dir>   -> crowd_mount.crowd (the same file as the others, for look/crowd.js). Needs crowd_posed.crowd there (crowd_posed.py)"""
import os, sys, json, struct, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import crowd_jerusalem as J
st = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def turn(P, N, w, o, ax, deg):
    """everything with weight w turned round the line through o along ax (x: forward and back, z: sideways)"""
    a = np.radians(deg) * w; c, s = np.cos(a), np.sin(a); d = P - o; i, j = dict(x=(1, 2), z=(0, 1), y=(2, 0))[ax]; Q, R = d.copy(), N.copy(); Q[:, i], Q[:, j] = d[:, i] * c - d[:, j] * s, d[:, i] * s + d[:, j] * c; R[:, i], R[:, j] = N[:, i] * c - N[:, j] * s, N[:, i] * s + N[:, j] * c; return Q + o, R
def pose(P, N, M, q, look=0, tilt=0, back=0, bow=0, right=None, left=None, twist=0, steps=None):
    """look: the head back (degrees); tilt: to the side; right, left = (forward and up, out to the side, how much the elbow bends)"""
    P, N, M = P.copy(), N.copy(), M.copy(); sh, hip, k = q['arm'][1], q['hip'], q['k']; y0 = P[:, 1].copy(); el = sh - (sh - hip) * .60
    for col, sg, a in ((3, -1, right), (2, 1, left)):
        if a is None: continue
        w = np.clip(M[:, col] * 1.08, 0, 1) * (y0 < sh + 4 * k); j = np.array([sg * (q['arm'][0] - 1 * k), sh - 1.5 * k, q['arm'][2]]); f = w * st(y0, el + 5 * k, el - 3 * k); P, N = turn(P, N, f, np.array([0, el, j[2]]), 'x', -a[2]); P, N = turn(P, N, w, j, 'x', -a[0]); P, N = turn(P, N, w, j, 'z', sg * a[1]); M[:, col] *= .10
    if steps:          # (thigh forward and up, knee bent) for the left leg and the right: the dress goes with the higher one
        lo = st(y0, hip + 4 * k, hip - 6 * k) * (np.maximum(M[:, 2], M[:, 3]) < .3) * (y0 < hip + 6 * k); sd = np.clip(.5 + P[:, 0] / (9 * k), 0, 1); kn = q['knee']; own_ = (M[:, 0] + M[:, 1]) > .1
        for w0, (th, kb) in ((sd, steps[0]), (1 - sd, steps[1])): w = lo * w0; P, N = turn(P, N, w * st(y0, kn + 5 * k, kn - 5 * k), np.array([0, kn, 0]), 'x', kb); P, N = turn(P, N, w, np.array([0, hip, 0]), 'x', -th)
        M[:, :2] = 0
    arm = np.maximum(M[:, 2], M[:, 3]) if right is None and left is None else 0 * y0
    if look or tilt: h = st(y0, sh + 3 * k, sh + 12 * k) * (arm < .3) * (P[:, 1] > sh); P, N = turn(P, N, h, np.array([0, sh + 5 * k, 0]), 'x', -look); P, N = turn(P, N, h, np.array([0, sh + 5 * k, 0]), 'z', tilt)
    if twist: P, N = turn(P, N, st(y0, sh + 3 * k, sh + 12 * k), np.array([0., 0, 0]), 'y', twist)
    if back or bow: P, N = turn(P, N, st(y0, hip, sh), np.array([0, hip, 0]), 'x', bow - back)
    return P, N, M
def rot(v, w): return v
class Add(J.Shape):
    pass
def join(A, B): P, S, C, M, T, N = A; p, s, c, m, t, n = B; return np.concatenate([P, p]), np.concatenate([S, s]), np.concatenate([C, c]), np.concatenate([M, m]), np.concatenate([T, t + len(P)]), np.concatenate([N, n])
def hand(A, q, sg):
    """where the fist is: the farthest skin of that arm (before M was weakened it's found by side)"""
    P, S = A[0], A[1]; k = q['k']; m = (S == 0) & (A['side'] if isinstance(A, dict) else np.ones(len(P), bool)); return P[m].mean(0)
def tube(o, a, b, r0, r1, col, n=6, slot=7, W=(0, 0, 0, 0)):
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; d /= np.linalg.norm(d); s = np.cross(d, (0, 0, 1.) if abs(d[2]) < .8 else (1., 0, 0)); s /= np.linalg.norm(s); t = np.cross(d, s); an = np.arange(n) / n * 2 * np.pi; ring = lambda c, r: c + (np.cos(an)[:, None] * s + np.sin(an)[:, None] * t) * r; X, T = J.grid(np.stack([ring(a, r0), ring(b, r1)])); T = T[:, ::-1] if np.cross(s, t) @ d > 0 and False else T; o.add(X, slot, col, W, T)
GOLDEN, WOOD, REED, BRONZE = [.62, .43, .17, 1], [.46, .31, .18, 1], [.66, .56, .36, 1], [.80, .56, .24, 1]
def lyre(o, c, k, big):
    """as on the coins of the years 132 to 135: a round box, two bent arms, a bar, strings"""
    f = 1.25 if big else 1.; n = 12; an = np.linspace(0, 2 * np.pi, n + 1)[:-1]; r = 9.5 * f * k; X = [np.stack([c[0] + np.sin(an) * r * e, c[1] + np.cos(an) * r * (.95 if big else .74) * e, np.full(n, c[2] + z * k)], -1) for z, e in ((-2.4, .9), (-2.8, 1.), (2.6, 1.), (2.9, .82), (2.9, .02))]; P, T = J.grid(np.stack(X)); o.add(P, 7, WOOD, [0, 0, 0, 0], T[:, ::-1]); o.add(P, 7, WOOD, [0, 0, 0, 0], T)
    for sg in (1, -1): p = [c + np.array([sg * x * f * k, y * f * k, 0]) for x, y in ((6.5, 5), (10, 13), (9, 22), (11.5, 29))]; [tube(o, a, b, 1.25 * k, 1.05 * k, WOOD, 5) for a, b in zip(p, p[1:])]
    tube(o, c + [-13 * f * k, 28 * f * k, 0], c + [13 * f * k, 28 * f * k, 0], .8 * k, .8 * k, GOLDEN, 5)
    for i in range(6): x = (i - 2.5) * 2.1 * f * k; a, b = c + [x * .7, -2 * k, 3.1 * k], c + [x * 1.25, 28 * f * k, .9 * k]; o.add([a - [.16 * k, 0, 0], a + [.16 * k, 0, 0], b + [.16 * k, 0, 0], b - [.16 * k, 0, 0]], 7, [.86, .80, .62, 1], [0, 0, 0, 0], [[0, 1, 2], [0, 2, 3]])
def lighter(A, k, cell, bands=False):
    """the same body for ten metres and more: corners that lie in one small box and have one color become one"""
    P, S, C, M, T, N = A
    if bands: T = T[~(S[T] == 2).all(1)]          # (two narrow stripes would only become rags)
    sl = np.where(np.isin(S, (0, 5)), 0, S); c = np.array([cell, cell * 1.25, cell]) * k; head = P[:, 1] > P[:, 1].max() - 30 * k; key = np.concatenate([np.floor(P / np.where(head[:, None], c * .62, np.where((sl == 0)[:, None], c * [.75, 1, .75] * min(1, 8.5 / cell), c)) + [.5, .5, .5]), sl[:, None], (N[:, 2:] > 0) * 1, head[:, None] * 1], 1).astype(int); _, first, inv, cnt = np.unique(key, axis=0, return_index=True, return_inverse=True, return_counts=True); inv = inv.ravel(); mean = lambda X: np.stack([np.bincount(inv, X[:, i]) for i in range(X.shape[1])], 1) / cnt[:, None]; T2 = inv[T]; T2 = T2[(T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 0] != T2[:, 2])]; T2 = np.array(list({tuple(sorted(t)): tuple(t) for t in T2}.values())); P2 = mean(P); ar = np.linalg.norm(np.cross(P2[T2[:, 1]] - P2[T2[:, 0]], P2[T2[:, 2]] - P2[T2[:, 0]]), axis=1); T2 = T2[ar > 3.5 * k * k]; use = np.unique(T2); re = np.zeros(len(P2), int); re[use] = np.arange(len(use)); n = mean(N); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; return P2[use], S[first][use], mean(C)[use], mean(M)[use], re[T2], n[use]
if __name__ == '__main__':
    src, out = sys.argv[1:3]; _, K = J.load(src + '/crowd_egypt.crowd'); [J.eyes(q) for q in K.values()]; base = {}; made = {}
    def body(kind, lulav=False):
        if (kind, lulav) not in base: who, hem, over = J.KINDS[kind]; base[kind, lulav] = make(who, hem, over, K, lulav)
        return base[kind, lulav]
    make = J.make
    def fist(P0, A, q, sg):          # where that hand is now: the lowest skin of the arm in the hanging body
        P, S, M = P0[0], P0[1], P0[3]; m = (S == 0) & (M[:, 3 if sg < 0 else 2] > .5); y = P[m][:, 1]; far = np.where(m)[0][y < np.percentile(y, 30)]; return A[far].mean(0)
    def do(name, kind, extra=None, lulav=False, **a):
        B = body(kind, lulav); P, S, C, M, T, N, q = B; P1, N1, M1 = pose(P, N, M, q, **a); A = (P1, S, C, M1, T, N1); q = dict(q)
        if extra: o = J.Shape(); extra(o, P1, B, q); A = join(A, o.done())
        made[name] = (A, q, kind)
    R = lambda B, P1, q: fist(B, P1, q, -1); L = lambda B, P1, q: fist(B, P1, q, 1)
    # who looks up, who points, who talks
    for kd in ('man_cloth_mantle', 'man_cloth', 'oldman_mantle', 'woman', 'woman_cloak', 'girl', 'boy', 'youth'): do(kd + '_up', kd, look=30, back=4, tilt=3)
    do('man_point', 'man_cloth_mantle', look=20, right=(128, 14, 4)); do('girl_point', 'girl', look=24, right=(120, 10, 0)); do('woman_point', 'woman', look=16, right=(108, 12, 8))
    do('man_talk', 'man_cloth', twist=16, tilt=-4, right=(26, 8, 74), left=(6, 4, 22)); do('man_talk2', 'man_cloth_mantle', twist=-20, bow=5, right=(18, 6, 88)); do('woman_talk', 'woman', twist=18, tilt=5, right=(24, 5, 82), left=(20, 4, 80)); do('oldman_talk', 'oldman_cloth', bow=8, twist=-12, right=(20, 6, 84)); do('man_clap', 'man_cloth', look=6, right=(48, -14, 52), left=(48, -14, 52)); do('woman_clap', 'woman', look=4, right=(46, -14, 56), left=(46, -14, 56))
    do('man_lulav', 'man_cloth_mantle', lulav=True, look=10)
    # a father with a child on his shoulders
    def child(kid):
        def f(o, P1, B, q): p, s, c, m, t, n, z = body(kid); p, n, m = J.seated(p, n, m, z); p, n, _ = pose(p, n, m * 0, z, look=0); sh = q['arm'][1]; k = z['k']; low = 13 * k; p = p * .92; p[:, 1] += sh + 3.5 * q['k'] - low * .92; p[:, 2] += -5.5 * q['k'] - 0 * k; o.add(p, s, c, m * 0, t, n)
        return f
    do('father_boy', 'man_cloth', child('boy'), look=0, right=(62, -4, 96), left=(62, -4, 96)); do('father_girl', 'man_cloth', child('girl'), look=0, right=(62, -4, 96), left=(62, -4, 96))
    # by night: dancers, the torch in the right hand (its flame: `torch` in the table, from the ground up)
    def torch(o, P1, B, q): h = R(B, P1, q); k = q['k']; e = h + np.array([-3, 34, 5.]) * k; tube(o, h - np.array([-1.2, 13, 2.]) * k, e, 1.3 * k, 2.0 * k, WOOD, 6); tube(o, e, e + np.array([-.6, 7, 1]) * k, 3.0 * k, 3.4 * k, [.16, .10, .06, 1], 6); q['torch'] = [round(float(v) / 100, 3) for v in e + np.array([-.6, 8, 1]) * k]
    do('dancer', 'oldman_cloth', torch, look=16, back=5, right=(150, 16, 14), left=(72, 40, 40)); do('dancer2', 'man_cloth', torch, look=10, back=2, tilt=8, right=(136, 26, 20), left=(34, 48, 60)); do('dancer3', 'oldman_cloth', torch, look=22, bow=6, right=(158, 6, 6), left=(150, 20, 16))
    def jug(o, P1, B, q): k = q['k']; c = np.array([13.5 * k, q['arm'][1] + 13 * k, 1. * k]); n = 9; an = np.arange(n) / n * 2 * np.pi; X, T = J.grid(np.stack([np.stack([c[0] + np.sin(an) * r * k, np.full(n, c[1] + y * k), c[2] + np.cos(an) * r * k], -1) for y, r in ((-16, 5), (-6, 13.5), (4, 13), (12, 6), (17, 5.2), (20, 7))])); o.add(X, 7, [.55, .33, .20, 1], [0, 0, 0, 0], T)
    do('youth_climb', 'youth', jug, look=20, right=(128, -4, 22), left=(96, 26, 96), steps=((62, 74), (8, 14)))
    # the Levi'im
    def harp(big):
        def f(o, P1, B, q): k = q['k']; sh = q['arm'][1]; lyre(o, np.array([5 * k, sh - 34 * k, 21 * k]), k, big)
        return f
    do('levi_lyre', 'man_cloth', harp(False), right=(30, -10, 82), left=(38, -6, 78), tilt=6); do('levi_harp', 'oldman_cloth', harp(True), right=(34, -12, 76), left=(46, -8, 80), look=-6)
    def pipes(o, P1, B, q): k = q['k']; a = np.array([0, q['arm'][1] + 12.5 * k, 12.5 * k]); [tube(o, a + [s * .8 * k, 0, 0], h + np.array([0, -4, 4.]) * k, .55 * k, .75 * k, REED, 5) for s, h in ((-1, R(B, P1, q)), (1, L(B, P1, q)))]
    do('levi_pipe', 'youth', pipes, right=(52, -12, 70), left=(52, -12, 70), look=-2)
    def plates(o, P1, B, q):
        k = q['k']
        for s, h in ((-1, R(B, P1, q)), (1, L(B, P1, q))): n = 12; an = np.arange(n) / n * 2 * np.pi; c = h + np.array([-s * 2.5, 0, 1]) * k; X = np.stack([np.stack([np.full(n, c[0] - s * d * k), c[1] + np.cos(an) * r * k, c[2] + np.sin(an) * r * k], -1) for d, r in ((0, 11.5), (.8, 11.), (1.0, 5.), (-.9, 4.), (-1.6, .1))]); p, t = J.grid(X); o.add(p, 7, BRONZE, [0, 0, 0, 0], t); o.add(p, 7, BRONZE, [0, 0, 0, 0], t[:, ::-1])
    do('levi_cymbal', 'man_cloth', plates, right=(52, 14, 58), left=(52, 14, 58), look=6)
    # the Kohanim: a tunic to the heels, sleeves to the wrist, the sash wound high and broad, white with flowers of scarlet, blue and purple, its ends to the ankles or, at work, over the left shoulder (Rambam, Klei HaMikdash 8 and 10; Antiquities III.7)
    def robe(work):
        def f(o, P1, B, q):
            P0, S0, C0, M0, T0, N0, _ = B; k = q['k']; hip, sh = q['hip'], q['arm'][1]; n = 24; an = np.arange(n) / n * 2 * np.pi; low = sh - 40 * k; hi = sh - 21 * k; slab = lambda y: P1[(S0 == 1) & (np.abs(P1[:, 1] - y) < 9 * k) & (M0[:, 2:].max(1) < .1)]
            R_ = []; 
            for y in np.linspace(low, hi, 4): e = slab(y); rx, rz = np.percentile(np.abs(e[:, 0]), 96) + 1.3 * k, np.percentile(np.abs(e[:, 2]), 96) + 1.2 * k; R_.append(np.stack([np.sin(an) * rx, np.full(n, y), np.cos(an) * rz - .4 * k], -1))
            X, T = J.grid(np.stack(R_)); fl = np.array([[.80, .77, .70], [.60, .16, .14], [.80, .77, .70], [.17, .22, .48], [.80, .77, .70], [.38, .16, .36]]); col = fl[(np.tile(np.arange(n), 4) + np.repeat(np.arange(4), n) * 3) % 6]; o.add(X, 7, np.concatenate([col, np.full((len(X), 1), .9)], 1), [0, 0, 0, 0], T)
            def band(p, w): p = np.array(p, float) * k; Xb = np.stack([p - [w * k, 0, 0], p + [w * k, 0, 0]], 1); X2, T2 = J.grid(Xb, False); c2 = fl[np.repeat(np.arange(len(p)), 2) % 6]; o.add(X2, 7, np.concatenate([c2, np.full((len(X2), 1), .9)], 1), [0, 0, 0, 0], T2); o.add(X2, 7, np.concatenate([c2, np.full((len(X2), 1), .9)], 1), [0, 0, 0, 0], T2[:, ::-1])
            z = R_[0][:, 2].max() / k; zs = R_[-1][:, 2].max() / k; yl, yh, ys_ = low / k, hi / k, sh / k
            if work: band([[2, yl + 4, z + 1], [5, yh, zs + 1], [8, ys_ - 6, zs - 1], [9.5, ys_ + 4.5, 2], [9.5, ys_ - 2, -11], [9, ys_ - 22, -15.5]], 3.)
            else: [band([[x, y, z + 1.2 + .5 * np.sin(y * .2 + x)] for y in np.linspace(yl + 4, 12, 8)], 2.6) for x in (-3.4, 3.4)]
            # sleeves to the wrist
            for sg in (1, -1):
                m = (S0 == 0) & (M0[:, 2 if sg > 0 else 3] > .5); y = P0[m][:, 1]; I = np.where(m)[0]; top, bot = I[y > np.percentile(y, 72)], I[y < np.percentile(y, 45)]; a, b = P1[top].mean(0), P1[bot].mean(0); tube(o, a + (a - b) * .5, b + (a - b) * .10, 6.0 * k, 4.6 * k, [.80, .80, .80, .85], 8, slot=1)
        return f
    do('kohen', 'kohen', robe(False)); do('kohen_carry', 'kohen', robe(True), right=(34, -6, 70), left=(34, -6, 70)); do('kohen_up', 'kohen', robe(True), look=8, right=(112, 10, 20), left=(28, 4, 60)); do('kohen_bend', 'kohen', robe(True), bow=34, right=(46, 0, 20), left=(40, 0, 24))
    for kd in ('man_cloth_mantle', 'man_cloth', 'oldman_mantle', 'woman', 'woman_cloak', 'oldwoman', 'girl', 'boy', 'youth'): do(kd, kd)
    import crowd_posed; crowd_posed.into(made, J, src)          # (whoever holds something is melted down from the real bodies in the middle of the act: the hands are on the strings)
    for n in list(made): A, q, kind = made[n]; b = J.KINDS[kind][2] is None and kind != 'kohen'; made[n + '~'] = (lighter(A, q['k'], 8.5, b), q, kind); made[n + '~~'] = (lighter(A, q['k'], 14.5, b), q, kind)
    for n, src_, w in (('man', 'man_cloth', 0), ('mantle', 'man_cloth_mantle', 1), ('woman', 'woman', 2), ('cloak', 'woman_cloak', 3), ('child', 'girl', 4), ('robe', 'kohen', 5), ('man_lift', 'man_cloth', 0), ('mantle_lift', 'man_cloth_mantle', 1), ('woman_lift', 'woman', 2), ('child_lift', 'girl', 4)):          # those a hundred metres off: a dress, shoulders, a head
        q = made[src_][1]; k = q['k']; sh, hem = q['arm'][1], (3 if w in (2, 3) else 5 if w == 5 else 12 if w == 4 else 39) * k; o = J.Shape(); m = 6; an = np.arange(m) / m * 2 * np.pi + .52; H = sh + 31 * k; ring = lambda y, rx, rz, z=0: np.stack([np.sin(an) * rx * k, np.full(m, y), np.cos(an) * rz * k + z * k], -1); mid = q['hip'] + 12 * k
        cloth = lambda n_: np.concatenate([np.repeat((.70 + .14 * (np.arange(n_) % 2))[:, None], 3, 1), np.full((n_, 1), .75)], 1)          # (every other corner a little darker: folds)
        X, T = J.grid(np.stack([ring(hem, 20, 14.5), ring(mid, 15.5, 11), ring(sh - 5 * k, 19.5, 11.5), ring(sh + 4.5 * k, 6.5, 6)])); side = [.78, .78, .78, .8]; o.add(X, 1, cloth(len(X)), [0, 0, 0, 0], T)
        if w not in (1, 3): X, T = J.grid(np.stack([ring(mid - 2 * k, 16.6, 12), ring(mid + 3 * k, 16.4, 11.8)])); o.add(X, 2 if w in (2, 4) else 7, side if w in (2, 4) else [.42, .33, .25, .8] if w == 0 else [.55, .22, .25, .9], [0, 0, 0, 0], T)
        if w in (1, 3): X, T = J.grid(np.stack([ring((58 if w == 1 else 28) * k, 22.5, 16.5), ring(sh - 6 * k, 22, 13.5), ring(sh + 5.5 * k, 8, 7)])); T = T[np.arange(len(T)) % 12 < 8]; o.add(X, 2, cloth(len(X)), [0, 0, 0, 0], T)
        for sg in (1, -1):          # the arms: hanging, or lifted
            a_ = np.array([sg * 17.5 * k, sh - 1 * k, 0]); up_ = n.endswith('_lift'); e_, h_ = (np.array([sg * 22 * k, sh - 6 * k, 15 * k]), np.array([sg * 12 * k, sh + 14 * k, 24 * k])) if up_ and (sg < 0 or w != 2) else (np.array([sg * 23.5 * k, sh - 27 * k, 1.5 * k]), np.array([sg * 23 * k, sh - 47 * k, 7 * k])); tube(o, a_, e_, 6.2 * k, 6.4 * k, [.74, .74, .74, .8], 3, slot=2 if w == 3 else 1); tube(o, e_, h_, 3.0 * k, 2.4 * k, [.8, .8, .8, .9], 3, slot=0 if w != 5 else 1)
        X, T = J.grid(np.stack([ring(sh + 3 * k, 4.6, 4.8), ring(sh + 10 * k, 6.4, 7.6, 1), ring(sh + 17.5 * k, 6.9, 8.2, .5), ring(sh + 17.5 * k, 7.7, 9.0), ring(H - 2 * k, 4.8, 5.8, -1)])); T = T[(T // m).min(1) != 2] if len(X) == 5 * m else T; hair_ = np.arange(len(X)) // (len(X) // 5) > 2; front_ = np.repeat(np.cos(an)[None] > (-.2 if w not in (2, 3) else .3), 5, 0).ravel(); o.add(X, np.where(front_ & ~hair_, 0, np.where(hair_ | np.isin(w, (2, 3)), 5 if w == 4 else 3, 5)), side, [0, 0, 0, 0], T)
        if w < 2: X, T = J.grid(np.stack([ring(1, 11, 7), ring(hem + 2 * k, 13, 8)])); o.add(X, 0, [.62, .62, .62, .7], [0, 0, 0, 0], T)
        made['far_' + n] = (o.done(), q, src_)
        o = J.Shape(); m = 4; an = np.arange(m) / m * 2 * np.pi + .785; X, T = J.grid(np.stack([ring((3 if w in (2, 3, 5) else 14) * k, 20, 15), ring(sh - 6 * k, 23, 14), ring(sh + 6 * k, 7, 6)])); o.add(X, 2 if w in (1, 3) else 1, side, [0, 0, 0, 0], T); X, T = J.grid(np.stack([ring(sh + 5 * k, 7, 8), ring(H - 5 * k, 7, 9), ring(H, 1, 1)])); o.add(X, np.where(np.repeat(np.cos(an)[None] > 0, 3, 0).ravel() & (X[:, 1] < sh + 9 * k), 0, 3 if w != 4 else 5), side, [0, 0, 0, 0], T[:12]); made['far_' + n + '_'] = (o.done(), q, src_)
    # the far ones' faces, arms and feet have the skin of the near ones (gray skin looks like a doll's by firelight), and their headcloth is a little darker than linen in the sun
    for n in made:
        if n.startswith('far_'): (P, S_, C, *_), _, src_ = made[n]; A = made[src_][0]; tone = np.median(np.asarray(A[2])[(np.asarray(A[1]) == 0) & (np.asarray(A[0])[:, 1] > 60)][:, :3], 0); C[S_ == 0, :3] = 1.42 * tone * (C[S_ == 0, :3] / .78); C[S_ == 3, :3] *= .84; print(n, 'skin', np.round(tone, 2)) if n in ('far_man', 'far_robe') else None
    parts, meta = [], dict(kinds={}, buf={}, rim=.12, cloth=J.CLOTH['men'], hair=['#1f1611', '#2a1d15', '#3a281c', '#4d3524', '#241a14', '#6a4a30', '#33251b', '#8a8078'])
    def put(name, A): meta['buf'][name] = [sum(map(len, parts)), int(A.size), A.dtype.name]; b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4))
    for name, ((P, S, C, M, T, N), q, kind) in made.items():
        p4 = np.zeros((len(P), 4), np.int16); p4[:, :3] = np.round(P * 100); p4[:, 3] = S; n4 = np.zeros((len(P), 4), np.int8); n4[:, :3] = np.round(N * 127); u8 = lambda A: np.round(np.clip(A, 0, 1) * 255).astype(np.uint8); put(name + '_p', p4); put(name + '_n', n4); put(name + '_c', u8(C)); put(name + '_m', u8(M)); put(name + '_i', T.astype(np.uint16)); who, hem, over = J.KINDS[kind]; w = who in ('woman', 'oldwoman', 'girl'); meta['kinds'][name] = dict(n=len(P), t=len(T), **q, main=['#f6f2e8'] if kind == 'kohen' else J.CLOTH['women' if w else 'men'], second=J.CLOTH['cloak' if over == 'cloak' else 'mantle' if over else 'bands'])
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(out + '/crowd_mount.crowd', 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts)); print('KB', os.path.getsize(out + '/crowd_mount.crowd') // 1024, {n: len(a[0][4]) for n, a in made.items()})
