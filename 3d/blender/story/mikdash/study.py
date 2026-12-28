"""A STUDY of the front of the Heichal in morning sun, to find the stone and the gold (docs/story/2-jerusalem-round-two.md). Measures: Middos 3 and 4 (places/2-jerusalem/measures.md), 1 amah = 0.48 m, every measure x 0.975.
python study.py <out dir> [plain|pillars]  -> front_<version>.bin   x = toward whoever looks (east), y up, z south. Origin: middle of the Ulam's threshold, on the floor before the steps."""
import sys, os, json, struct, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from light import bake
SPARE = 1           # (4: a quarter of the leaves, twice as large: for whoever stands far off)
FINE = 1.          # (a bigger number cuts everything coarser)
A = .48 * .975; rng = np.random.default_rng(5)
MAT = dict(white=0, blue=1, green=2, pave=3, gold=4, cedar=5, iron=6, cloth=7, plaster=8, dark=9, copper=10, goldplate=11, lime=12, willow=13, wood=14, red=15)
ALB = {0: (.80, .77, .71), 1: (.66, .70, .73), 2: (.66, .71, .63), 3: (.70, .64, .54), 4: (.85, .60, .24), 5: (.34, .20, .11), 6: (.08, .08, .08), 7: (.16, .08, .16), 8: (.80, .74, .64), 9: (.03, .025, .02), 10: (.6, .4, .25), 11: (.85, .60, .24), 12: (.80, .77, .71), 13: (.22, .30, .10), 14: (.22, .14, .08), 15: (.35, .06, .04)}
SUN = [.55, .52, .655]          # low and from the side, so that the relief throws long shadows (ours: at that hour the real one stands higher)
class M:
    def __init__(s): s.P, s.N, s.U, s.K, s.T, s.n = [], [], [], [], [], 0
    def add(s, P, N, U, k, T): P = np.asarray(P, float); n = len(P); s.P.append(P); s.N.append(np.broadcast_to(N, (n, 3)).astype(float)); s.U.append(np.asarray(U, float)); s.K.append(np.broadcast_to(k, (n, 2)).astype(float)); s.T.append(np.asarray(T, int) + s.n); s.n += n
    def quad(s, o, u, v, mat, step=1.6, uv0=(0, 0), seed=None, N=None):
        """a flat piece: corner o, edges u and v (seen from outside u goes right, v up), cut fine enough to hold light"""
        o, u, v = (np.asarray(q, float) for q in (o, u, v)); lu, lv = np.linalg.norm(u), np.linalg.norm(v); step = step * FINE
        if lu < 1e-6 or lv < 1e-6: return
        a, b = max(1, int(np.ceil(lu / step))), max(1, int(np.ceil(lv / step))); i, j = np.meshgrid(np.linspace(0, 1, a + 1), np.linspace(0, 1, b + 1)); i, j = i.ravel(), j.ravel(); n = np.cross(u, v); n /= np.linalg.norm(n); r = np.arange(a * b); y, x = r // a, r % a; p = y * (a + 1) + x
        s.add(o + i[:, None] * u + j[:, None] * v, n if N is None else N, np.stack([uv0[0] + i * lu, uv0[1] + j * lv], 1), (mat, rng.random() if seed is None else seed), np.concatenate([np.stack([p, p + 1, p + a + 2], 1), np.stack([p, p + a + 2, p + a + 1], 1)]))
    def box(s, x0, x1, y0, y1, z0, z1, mat, faces='eswnt', step=1.6, seed=None, uv0=None):
        q = lambda f, *a, uv: f in faces and s.quad(*a, mat, step, uv, seed); d = rng.random() if seed is None else seed; seed = d
        q('e', (x1, y0, z1), (0, 0, z0 - z1), (0, y1 - y0, 0), uv=(-z1, y0)); q('w', (x0, y0, z0), (0, 0, z1 - z0), (0, y1 - y0, 0), uv=(z0, y0)); q('s', (x0, y0, z1), (x1 - x0, 0, 0), (0, y1 - y0, 0), uv=(x0, y0)); q('n', (x1, y0, z0), (x0 - x1, 0, 0), (0, y1 - y0, 0), uv=(-x1, y0)); q('t', (x0, y1, z1), (x1 - x0, 0, 0), (0, 0, z0 - z1), uv=(x0, -z1)); q('b', (x0, y0, z0), (x1 - x0, 0, 0), (0, 0, z1 - z0), uv=(x0, z0))
    def turned(s, c, prof, mat, seg=28, a0=-90, a1=90, flute=0, uvk=1.):
        """a pillar or a pot: profile [(radius, height)], from angle a0 to a1 (0 = toward the viewer)"""
        prof = np.asarray(prof, float); a = np.radians(np.linspace(a0, a1, seg + 1)); m = len(prof); R = prof[:, 0][:, None] * np.ones(seg + 1); 
        if flute: R = R * (1 - flute * np.abs(np.sin(a * 12)) ** .7 * np.ones((m, 1)))
        P = np.stack([c[0] + np.cos(a) * R, c[1] + prof[:, 1][:, None] + 0 * R, c[2] - np.sin(a) * R], -1); d = np.gradient(prof, axis=0); nr = np.stack([d[:, 1], -d[:, 0]], 1); nr /= np.linalg.norm(nr, axis=1)[:, None] + 1e-9; N = np.stack([np.cos(a) * nr[:, 0][:, None], nr[:, 1][:, None] + 0 * R, -np.sin(a) * nr[:, 0][:, None]], -1); L = np.r_[0, np.cumsum(np.hypot(*np.diff(prof, axis=0).T))]; U = np.stack([a[None] * prof[:, 0].max() * uvk + 0 * R, L[:, None] + 0 * R], -1); i, j = np.meshgrid(np.arange(m - 1), np.arange(seg), indexing='ij'); p = (i * (seg + 1) + j).ravel(); w = seg + 1; s.add(P.reshape(-1, 3), N.reshape(-1, 3), U.reshape(-1, 2), (mat, rng.random()), np.concatenate([np.stack([p, p + 1, p + w + 1], 1), np.stack([p, p + w + 1, p + w], 1)]))
def leaf(m, c, d, up, l, w, mat, curl=.35):
    """a small leaf, bent; seen from both sides"""
    d, up = np.asarray(d, float), np.asarray(up, float); d /= np.linalg.norm(d); s = np.cross(d, up); s /= np.linalg.norm(s) + 1e-9; up = np.cross(s, d); K = 5 if l < 1 else 9; T = np.linspace(0, 1, K); W = np.interp(T, (0, .25, .5, .75, 1), (.25, .9, 1., .62, .02)) * w * (1 if K == 5 else 1 + .16 * np.cos(np.arange(K) * np.pi)); P, N = [], []
    for t, q in zip(T, W): p = c + d * l * t + up * l * curl * (t - t * t * 1.6); n = up - d * curl * (1 - 3.2 * t); n /= np.linalg.norm(n); P += [p - s * q - up * q * .22, p + s * q - up * q * .22]; N += [n - s * .35, n + s * .35]
    N = np.array(N); N /= np.linalg.norm(N, axis=1)[:, None]; T_ = [[2 * i, 2 * i + 1, 2 * i + 3] for i in range(K - 1)] + [[2 * i, 2 * i + 3, 2 * i + 2] for i in range(K - 1)]; m.add(P, N, np.zeros((2 * K, 2)), (mat, rng.random()), T_)
def ball(m, c, r, mat, n=6, k=4): a = np.linspace(0, np.pi, k + 1); m.turned(np.asarray(c) - [0, 0, 0], np.stack([np.sin(a) * r, -np.cos(a) * r], 1), mat, n, -180, 180)
def altar(m, willows=True, stones=True):
    """Middos 3:1, 3:3-4, 5:2: 32 square at the foot, 10 high with its horns, whitewashed fresh for the festival, a red line round the middle, the way up from the south; 22 from the Ulam, 48 from the northern wall. Willows eleven amos long round it, their tops bent over it (Sukkah 45a)"""
    a = A; cx, cz = 38 * a, -3.5 * a; L = MAT['lime']
    if stones: _altar(m, a, cx, cz, L)
    if willows: _willows(m, a, cx, cz)
def _altar(m, a, cx, cz, L):
    sq = lambda h, y0, y1: m.box(cx - h * a, cx + h * a, y0 * a, y1 * a, cz - h * a, cz + h * a, L, 'eswnt', .9)
    sq(16, 0, 1); sq(15, 1, 6); sq(14, 6, 9); m.box(cx - 15 * a - .012, cx + 15 * a + .012, 4.85 * a, 5.15 * a, cz - 15 * a - .012, cz + 15 * a + .012, MAT['red'], 'eswn', .9, .77)
    for i in (1, -1):
        for j in (1, -1): x0, x1 = sorted((cx + i * 14 * a, cx + i * 13 * a)); z0, z1 = sorted((cz + j * 14 * a, cz + j * 13 * a)); m.box(x0, x1, 9 * a, 10 * a, z0, z1, L, 'eswnt', .9)
    zt, ze, h, w = cz + 14 * a, cz + 46 * a, 9 * a, 8 * a; n = np.array([0, ze - zt, h]); n /= np.linalg.norm(n); m.quad((cx - w, 0, ze), (2 * w, 0, 0), (0, h, zt - ze), L, .9)
    for sg in (1, -1):          # the sides of the ramp
        k = 24; T = np.linspace(0, 1, k + 1); P = np.concatenate([np.stack([cx + sg * w + 0 * T, 0 * T, ze + (zt - ze) * T], 1), np.stack([cx + sg * w + 0 * T, h * T, ze + (zt - ze) * T], 1)]); m.add(P, (sg, 0, 0), np.stack([P[:, 2], P[:, 1]], 1), (L, .3), [[i, i + 1, i + k + 2] for i in range(k)] + [[i, i + k + 2, i + k + 1] for i in range(k)])
    for q in range(26): an = rng.random() * 3.14; o = rng.normal(0, 1.5, 2); d = np.array([np.cos(an), 0, np.sin(an)]) * 1.5; s = np.cross(d, (0, 1, 0)); s /= np.linalg.norm(s); y = 9 * a + .12 + .13 * (q // 5); c = np.array([cx + o[0], y, cz + o[1]]); m.quad(c - d - s * .1, d * 2, s * .2, MAT['wood'], 1.) ; m.quad(c - d - s * .1 - [0, .14, 0], d * 2, (0, .14, 0), MAT['wood'], 1.); m.quad(c + d + s * .1 - [0, .14, 0], -d * 2, (0, .14, 0), MAT['wood'], 1.)
def _willows(m, a, cx, cz):
    for side in range(4):          # the willows
        for q in np.arange(-14.4, 14.5, .72):
            if side == 1 and abs(q) < 9: continue
            q += rng.normal(0, .15); o = np.array([[1, 0], [0, 1], [-1, 0], [0, -1]][side], float); t = np.array([-o[1], o[0]]); b = np.array([cx, 0, cz]) + a * np.array([o[0] * 15.7 + t[0] * q, 1, o[1] * 15.7 + t[1] * q]); H = (10.4 + rng.normal(0, .5)) * a; inn = -np.array([o[0], 0, o[1]]); tt = np.array([t[0], 0, t[1]]); sw = rng.normal(0, .12); pt = lambda u: b + np.array([0, 1, 0]) * H * (u - .16 * u ** 4) + inn * (.55 * u + 1.35 * u ** 5) + tt * sw * u * 3
            for u in np.linspace(0, .8, 5): p0, p1 = pt(u), pt(u + .2); m.add([p0 - tt * .012, p0 + tt * .012, p1 + tt * .009, p1 - tt * .009], (o[0], .2, o[1]), np.zeros((4, 2)), (MAT['wood'], .5), [[0, 1, 2], [0, 2, 3]])
            for k in range(42 // SPARE): u = .12 + .88 * (k + rng.random()) / (42 // SPARE); p = pt(u); d = np.array([rng.normal(0, .5), .25 - 1.3 * u + rng.normal(0, .25), rng.normal(0, .5)]) + np.array([o[0], 0, o[1]]) * .25; d /= np.linalg.norm(d); s = np.cross(d, (o[0] + .1, .3, o[1])); s /= np.linalg.norm(s) + 1e-9; l = (.36 + .14 * rng.random()) * SPARE ** .5; nn = np.cross(s, d); m.add([p, p + d * l * .5 + s * .037 * SPARE ** .5, p + d * l, p + d * l * .5 - s * .037 * SPARE ** .5], nn * np.sign(nn[1] + .01), np.zeros((4, 2)), (MAT['willow'], rng.random()), [[0, 1, 2], [0, 2, 3]])
def gate(m, XI, XG, fl):
    """the step up between Israel's strip and the Kohanim's court with the Levi'im's platform (Middos 2:6: one amah and three times half of one), and the dark gateway of Nikanor, 10 wide and 20 high, its copper doors standing open (Middos 2:3)"""
    a = A; Z = 67.5 * a; W_ = MAT['white']; m.box(XI - .5, XI + 1.6 * a, fl, fl + 1.5 * a, -Z, Z, W_, 'et', 1.6)
    for i in range(3): m.box(XI - .5, XI + (1.0 - i * .5) * a, fl + (1. + i * .5) * a, fl + (1.5 + i * .5) * a, -Z, Z, W_, 'et', 1.6)
    dz, h, dp = 5 * a, 20 * a, 17 * a; top = fl + h
    for sg in (1, -1): m.quad((XG + dp, fl, dz) if sg > 0 else (XG, fl, -dz), (-dp if sg > 0 else dp, 0, 0), (0, h, 0), W_, .9, (0, 0), .31); z0, z1 = sorted((sg * dz, sg * Z)); m.box(XG, XG + 2, fl, 20.5 * a, z0, z1, W_, 'ewt', 1.6)
    m.quad((XG, top, -dz), (dp, 0, 0), (0, 0, 2 * dz), MAT['cedar'], .9); m.quad((XG, top, -dz), (0, 0, 2 * dz), (0, 20.5 * a - top, 0), W_, 1.5)
    doors(m, XG, fl)
def doors(m, XG, fl, x0=None, a=A, dz=None, h=None, L_=None):
    """the two leaves of Nikanor's gate, folded back: panels with flowers (cut in the shader: copper with seed > .9 has its uv from the middle of the panel), frames of round bars and nails between them"""
    dz = dz or 5 * a; h = h or 20 * a; L_ = L_ or 4.7 * a; x0 = XG + .55 if x0 is None else x0; top = fl + h; C = MAT['copper']; nr, ph = 6, (h - .45) / 6; pw = (L_ - .24) / 2
    for sg in (1, -1):
        z = sg * (dz - .16); m.box(x0, x0 + L_, fl + .03, top - .12, *sorted((z, sg * dz)), C, 'ew', .8, .3)
        for r in range(nr):
            for j in (0, 1):
                c = np.array([x0 + .12 + (j + .5) * pw, fl + .2 + (r + .5) * ph, z]); u = np.array([-sg * pw, 0, 0]); q = 3; I, J = np.meshgrid(np.linspace(-.5, .5, q + 1), np.linspace(-.5, .5, q + 1)); I, J = I.ravel(), J.ravel(); P = c + I[:, None] * u + J[:, None] * np.array([0, ph, 0]); k = np.array([b * (q + 1) + a_ for b in range(q) for a_ in range(q)])
                m.add(P, (0, 0, -sg), np.stack([I * pw, J * ph], 1), (C, .95), np.concatenate([np.stack([k, k + 1, k + q + 2], 1), np.stack([k, k + q + 2, k + q + 1], 1)]))
        for r in range(nr + 1): y = fl + .2 + r * ph; m.box(x0, x0 + L_, y - .07, y + .07, *sorted((z + sg * .02, z - sg * .06)), C, 'ewsntb', .9, .3)
        for j in range(3): x = x0 + .12 + j * pw; m.box(x - .07, x + .07, fl + .05, top - .15, *sorted((z + sg * .02, z - sg * .055)), C, 'ewsn', .9, .3)
def vine(m, a, H0):
    # ---- the golden vine on its poles over the door (Middos 3:8): leaves, and bunches as tall as a man (War V.5.4)
    bx = -16 * a; dh = H0 + 20 * a; vx = bx + 1.5; py = [dh + 2.2, dh + 5.6]
    for z in (-3.6, 0, 3.6): m.turned((vx - .35, H0 * 0 + dh + .9, z), [(.12, 0), (.12, 6.2)], MAT['gold'], 8, -180, 180)
    for y in py: m.add(*(lambda t: (np.array([[vx - .35 + .07 * np.cos(q), y + .07 * np.sin(q), z] for z in (-5.2, 5.2) for q in t]), np.array([[np.cos(q), np.sin(q), 0] for _ in (0, 1) for q in t]), np.zeros((16, 2)), (MAT['gold'], .5), [[k, (k + 1) % 8, 8 + (k + 1) % 8] for k in range(8)] + [[k, 8 + (k + 1) % 8, 8 + k] for k in range(8)]))(np.arange(8) / 8 * 2 * np.pi))
    for s_ in range(460 // SPARE):
        t = rng.random(); row = s_ % 2; z = -5.4 + 10.8 * t; y = py[row] + .55 * np.sin(z * 1.3 + row * 2) + rng.normal(0, .34); d = np.array([.5 + .5 * rng.random(), rng.normal(-.25, .5), rng.normal(0, .8)]); leaf(m, np.array([vx + .1 + .35 * rng.random(), y, z]), d, (1, .25, 0), (.42 + .26 * rng.random()) * SPARE ** .5, (.21 + .09 * rng.random()) * SPARE ** .5, MAT['gold'])
    for z, y, k in ((-4.1, py[0], 1.), (-2.0, py[1], .9), (.2, py[0] + .1, 1.15), (2.2, py[1], .95), (4.2, py[0], 1.)):
        for q in range(34 // SPARE): h = (q * SPARE / 34) ** .8; r = .34 * (1 - h) ** .7 * k; an = q * 2.4; ball(m, (vx + .35 + np.cos(an) * r, y - .35 - h * 1.5 * k, z + np.sin(an) * r), .12 * k * SPARE ** .5, MAT['gold'], 5, 3)
    # ---- the lamp that Queen Helene gave, over the door: sparks came off it at sunrise (Yoma 37b)
    m.turned((bx + .5, dh + 1.05, 0), [(.02, -.22), (.30, -.16), (.42, -.02), (.44, .05), (.36, .10), (.05, .14)], MAT['gold'], 18, -180, 180)
    return m
def build(pillars, only=None, at=(17.5, 44), steps=True):
    """only: 'front' (stones, pillars, what one sees in the opening), 'vine'"""
    m = M(); a = A; W, H0, H1, Hp = 50 * a, 6 * a, 96 * a, 99 * a; oz, oy = 10 * a, 46 * a; crs = 5 * a; top = 84 * a if pillars else H1; wave = [0, 1, 0, 2]
    if only == 'vine': return vine(m, a, H0)
    # ---- the front: one row out, one row in (Bava Basra 4a), white with a breath of blue and green; the opening of the Ulam, 20 x 40, no doors
    ys = np.arange(H0, H1 + .01, crs)
    for i, y in enumerate(ys[:-1]):
        y1 = min(y + crs, H1); out = .15 if i % 2 == 0 else 0.; ch = .045 if out else 0.; mt = MAT['white'] if out else [MAT['blue'], MAT['green']][(i // 2) % 2]; rim = 11 * a if y < oy - .01 else 0.
        for z0, z1 in ([(-W, -oz), (oz, W)] if y < oy - .01 else [(-W, W)]): m.quad((out, y + ch, z1), (0, 0, z0 - z1), (0, y1 - y - 2 * ch, 0), mt, 1.2, (-z1 + i * 1.37, ch), i * .137 % 1)
        if out:          # the row that stands out has an edge above and below, and turns into the reveal
            for z0, z1 in ([(-W, -oz), (oz, W)] if y < oy - .01 else [(-W, W)]): m.quad((0, y1, z1), (out - ch, 0, 0), (0, 0, z0 - z1), MAT['white'], 1.2); m.quad((0, y, z0), (out - ch, 0, 0), (0, 0, z1 - z0), MAT['white'], 1.2); m.quad((out, y1 - ch, z1), (0, 0, z0 - z1), (-ch, ch, 0), MAT['white'], 1.2, (-z1, 0), .4); m.quad((out - ch, y, z1), (0, 0, z0 - z1), (ch, ch, 0), MAT['white'], 1.2, (-z1, 0), .4)          # (a soft edge, that catches a line of light)
        if rim:
            for sg in (1, -1): d = out; o = (d, y, oz) if sg > 0 else (-5 * a, y, -oz); m.quad(o if sg < 0 else (d, y, oz), (-(5 * a + d), 0, 0) if sg > 0 else (5 * a + d, 0, 0), (0, y1 - y, 0), mt, 1.2, (i * 1.37, 0), i * .137 % 1)
        for sg in (1, -1): m.quad((-11 * a, y, W) if sg > 0 else (out, y, -W), (11 * a + out, 0, 0) if sg > 0 else (-11 * a - out, 0, 0), (0, y1 - y, 0), mt, 2., (i * 1.37, 0), i * .137 % 1)
    # ---- the five beams over the opening, each an amah longer on both sides, a row of stone between them (Middos 3:7)
    for i in range(5): y, h = oy + 2 * i * a, (11 + i) * a; m.box(-.2, .34 + .05 * i, y, y + a, -h, h, MAT['cedar'], 'esntb', 1.2)
    # ---- edge of the roof: a rail of 3 amos, on it iron points against birds (Middos 4:6, War V.5.6)
    def ledge(y, o, h, mat='white'): m.box(-.3, o, y, y + h, -W - o * .7, W + o * .7, MAT[mat], 'esntb', 2.2)
    if not pillars:
        for y, o, h in ((H1 - 1.0, .22, .35), (H1 - .55, .45, .30), (H1 - .2, .72, .34)): ledge(y, o, h)
    m.box(-.7, .05, H1, Hp, -W, W, MAT['white'], 'ewsnt', 2.); m.box(-.8, .22, Hp, Hp + .22, -W - .15, W + .15, MAT['white'], 'ewsntb', 2.2)
    for z in np.arange(-W + .3, W, .62): c = np.array([-.3, Hp + .2, z]); m.add([c + [-.05, 0, .05], c + [.05, 0, .05], c + [.05, 0, -.05], c + [-.05, 0, -.05], c + [0, .52, 0]], (1, .2, 0), np.zeros((5, 2)), (MAT['iron'], .5), [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]])
    # ---- the base, 6 amos, and the twelve steps up (Middos 3:6)
    sw = 17 * a
    for z0, z1 in ((-W - .25, -sw), (sw, W + .25)): m.quad((.25, 0, z1), (0, 0, z0 - z1), (0, H0 - .28, 0), MAT['white'], 1.5, (-z1, 0), .3); m.box(0, .42, H0 - .28, H0, z0, z1, MAT['white'], 'esntb', 2.)
    if not only: 
     for i in range(12): y = (i + .5) * a * 0 + i * a * .5; x = (12 - i) * a; m.quad((x, y, sw), (0, 0, -2 * sw), (0, a * .5 - .05, 0), MAT['white'], 1.4, (0, y), i * .21 % 1); m.box(x - .3, x + .05, y + a * .5 - .05, y + a * .5, -sw, sw, MAT['white'], 'eb', 1.4, .4); m.quad((x - a, y + a * .5, sw), (a + .05, 0, 0), (0, 0, -2 * sw), MAT['white'], 1.4, (0, 0), i * .33 % 1)
    if not only: 
     for sg in (1, -1): z0, z1 = sorted((sg * sw, sg * (sw + 1.3))); m.box(0, 12.6 * a, 0, H0 * .52, z0, z1, MAT['white'], 'esnt', 1.4); m.box(0, 5.5 * a, H0 * .52, H0 + .02, z0, z1, MAT['white'], 'esnt', 1.4)
    # ---- inside the Ulam: 11 deep; its far wall is covered with gold (War V.5.4), the door of the Heichal 20 x 10 with a great curtain before it, so nobody sees in
    bx, dz, dh = -16 * a, 5 * a, H0 + 20 * a; Z = 24 * a; g = MAT['goldplate']; iy = 90 * a
    m.quad((bx, H0, Z), (0, 0, dz - Z), (0, iy - H0, 0), g, 1.2, (-Z, 0)); m.quad((bx, H0, -dz), (0, 0, dz - Z), (0, iy - H0, 0), g, 1.2, (dz, 0)); m.quad((bx, dh, dz), (0, 0, -2 * dz), (0, iy - dh, 0), g, 1.2, (-dz, dh)); m.quad((bx, H0, Z), (-bx - 5 * a, 0, 0), (0, 0, -2 * Z), MAT['white'], 1.4)
    for sg in (1, -1): m.quad((bx, H0, sg * Z) if sg < 0 else (-5 * a, H0, Z), (-bx - 5 * a, 0, 0) if sg < 0 else (bx + 5 * a, 0, 0), (0, iy - H0, 0), MAT['plaster'], 2.)
    m.quad((-5 * a, H0, -Z), (0, 0, Z - oz), (0, iy - H0, 0), MAT['plaster'], 2.); m.quad((-5 * a, H0, oz), (0, 0, Z - oz), (0, iy - H0, 0), MAT['plaster'], 2.); m.quad((-5 * a, oy, -oz), (0, 0, 2 * oz), (0, iy - oy, 0), MAT['plaster'], 2.); m.quad((bx, iy, -Z), (-bx - 5 * a, 0, 0), (0, 0, 2 * Z), MAT['plaster'], 2.); m.quad((-5 * a, oy, oz), (0, 0, -2 * oz), (5 * a + .1, 0, 0), MAT['white'], 1.4, N=(0, -1, 0)) if 0 else m.quad((-5 * a, oy, -oz), (5 * a + .1, 0, 0), (0, 0, 2 * oz), MAT['white'], 1.4)
    for o, w in ((.0, .34), (.42, .2)):          # the frame of the door
        for sg in (1, -1): z0, z1 = sorted((sg * (dz + o), sg * (dz + o + w))); m.box(bx - .1, bx + .42 - o * .4, H0, dh + o + w, z0, z1, MAT['gold'], 'esnt', 1.2)
        m.box(bx - .1, bx + .42 - o * .4, dh + o, dh + o + w, -dz - o - w, dz + o + w, MAT['gold'], 'esntb', 1.2)
    nf = 46; zz = np.linspace(dz + .02, -dz - .02, nf + 1); yy = np.linspace(H0 + .05, dh, 8); fx = lambda i, y: bx + .16 + .085 * np.sin(i * 1.71 + .5 * np.sin(y * .7)) + .03 * np.sin(i * .6); P = np.array([[[fx(i, y), y, z] for i, z in enumerate(zz)] for y in yy]); Nn = np.zeros_like(P); dz_ = np.gradient(P[..., 0], axis=1) / np.gradient(zz)[None]; Nn[..., 0] = 1; Nn[..., 2] = -dz_; Nn /= np.linalg.norm(Nn, axis=-1)[..., None]; i, j = np.meshgrid(np.arange(7), np.arange(nf), indexing='ij'); p = (i * (nf + 1) + j).ravel(); w = nf + 1; m.add(P.reshape(-1, 3), Nn.reshape(-1, 3), np.stack([np.repeat(zz[None], 8, 0), np.repeat(yy[:, None] - H0, nf + 1, 1)], -1).reshape(-1, 2), (MAT['cloth'], .5), np.concatenate([np.stack([p, p + 1, p + w + 1], 1), np.stack([p, p + w + 1, p + w], 1)]))
    if not only: vine(m, a, H0)
    if pillars:          # four half pillars, as on the coins of Bar Kochba; over them a beam of stone, a frieze, a ledge
        cz = [-at[1] * a, -at[0] * a, at[0] * a, at[1] * a]; r = 3.1 * a; b0 = H0; sh = 78 * a
        for z in cz:
            m.box(-.1, r + .55, b0, b0 + .55, z - r - .5, z + r + .5, MAT['white'], 'esnt', 1.4); m.turned((0, b0 + .55, z), [(r + .42, 0), (r + .46, .16), (r + .40, .34), (r + .16, .42), (r + .12, .55), (r + .28, .66), (r + .26, .84), (r + .04, .98)], MAT['white'], 26)
            m.turned((0, b0 + 1.5, z), [(r * (1 - .13 * t ** 1.6), t * (sh - b0 - 1.5)) for t in np.linspace(0, 1, 9)], MAT['white'], 30); y = sh
            m.turned((0, y - .25, z), [(r * .90, 0), (r * .98, .10), (r * .90, .22)], MAT['gold'], 26); m.turned((0, y, z), [(r * .86, 0), (r * .90, .45), (r * .94, .95), (r * 1.0, 1.5), (r * 1.10, 1.98), (r * 1.26, 2.38), (r * 1.36, 2.6)], MAT['gold'], 30); m.K[-1][:, 1] = .97; m.U[-1] = np.stack([np.tile(np.linspace(-6.5, 6.5, 31), 7), np.repeat([0, .45, .95, 1.5, 1.98, 2.38, 2.6], 31)], 1)          # (its leaves are cut in the shader: gold with seed > .95, u counts leaves)
            for row, (h, k_) in enumerate(((.92, .95), (1.72, 1.06))):          # the tips of the leaves curl out of it
                for q in range(-6, 7): an = np.radians((q + .5 * row) * 180 / 13); o = np.array([np.cos(an), 0, -np.sin(an)]); c_ = np.array([0, y + h, z]) + o * r * k_; leaf(m, c_, o * .75 + np.array([0, .55, 0]), o * -.4 + np.array([0, 1., 0]), .56, .21, MAT['gold'], -.60)
            m.box(-.1, r * 1.38, y + 2.6, y + 3.0, z - r * 1.38, z + r * 1.38, MAT['white'], 'esntb', 1.4)
        y = sh + 3.0
        for h, o, t in ((.9, r * .92, 'white'), (.9, r * .99, 'white'), (.28, r * 1.16, 'gold'), (1.55, r * .95, 'blue'), (.3, r * 1.12, 'white')): m.box(-.1, o, y, y + h, -W - o * .25, W + o * .25, MAT[t], 'esntb', 1.5); y += h
        for z in np.arange(-W, W + .1, .78): m.box(r * .9, r * 1.34, y, y + .42, z - .19, z + .19, MAT['white'], 'esnb', 1.)
        y += .42
        for h, o in ((.34, r * 1.62), (.30, r * 1.78)): m.box(-.1, o, y, y + h, -W - o * .55, W + o * .55, MAT['white'], 'esntb', 1.6); y += h
    if only: return m
    # ---- the court before it, its walls on both sides (25 amos inside: War V.5.2), and halls in front of them
    XI = 65 * a; XG = 76 * a; fl = -2.5 * a; m.quad((0, 0, 75), (XI, 0, 0), (0, 0, -150), MAT['pave'], 1.6); m.quad((XI, fl, 75), (60, 0, 0), (0, 0, -150), MAT['pave'], 2.2); altar(m); gate(m, XI, XG, fl)
    h = 25 * a; ZZ = 67.5 * a
    for sg in (1, -1):
        zz = sg * ZZ; m.quad((60, 0, -ZZ) if sg < 0 else (-26, 0, ZZ), (-86, 0, 0) if sg < 0 else (86, 0, 0), (0, h, 0), MAT['white'], 2.5) if 0 else m.quad((-26, 0, zz) if sg < 0 else (XG, 0, zz), (XG + 26, 0, 0) if sg < 0 else (-XG - 26, 0, 0), (0, h, 0), MAT['white'], 2.5); z0, z1 = sorted((zz, zz - sg * 4.2)); m.box(-26, XG, 7.0, 7.7, z0, z1, MAT['white'], 'esnt', 2.4); m.quad((-26, 7.0, z0), (XG + 26, 0, 0), (0, 0, z1 - z0), MAT['cedar'], 2.4)
        for x in np.arange(-24, XG, 4.6): c = (x, 0, zz - sg * 3.7); m.turned(c, [(.52, 0), (.55, .16), (.44, .3), (.38, .42), (.36, 3.2), (.325, 6.1), (.40, 6.2), (.36, 6.3), (.56, 6.8)], MAT['white'], 14, -180, 180); m.box(x - .62, x + .62, 6.8, 7.0, c[2] - .62, c[2] + .62, MAT['white'], 'ewsnb', 2.)
    # ---- the House behind, narrower (70 wide), going back
    m.box(-95 * a, -11 * a, 0, H1, -35 * a, 35 * a, MAT['white'], 'snt', 3.); return m
if __name__ == '__main__':
    out = sys.argv[1]; ver = sys.argv[2] if len(sys.argv) > 2 else 'plain'; m = build(ver == 'pillars'); P, N, U, K, T = (np.concatenate(q) for q in (m.P, m.N, m.U, m.K, m.T)); print(ver, 'triangles', len(T), 'corners', len(P)); mat = K[:, 0].astype(int); alb = np.array([ALB[i] for i in mat[T[:, 0]]])
    sun = dict(dir=SUN, color=[3.9, 3.05, 2.05], up=[.12, .25, .62], low=[.66, .74, .84]); t = __import__('time').time(); L = bake(P, N, T, alb, sun['dir'], sun['color'], sun['up'], sun['low'], int(os.environ.get('RAYS', 96))); print('light', round(__import__('time').time() - t, 1), 's', L.mean(0).round(3), L.max().round(2))
    buf = [P.astype(np.float32), N.astype(np.float32), U.astype(np.float32), K.astype(np.float32), L.astype(np.float32), T.astype(np.uint32)]; h = json.dumps(dict(n=len(P), t=len(T), sun=sun, mats=MAT)).encode(); h += b' ' * (-len(h) % 4); open(f'{out}/front_{ver}.bin', 'wb').write(struct.pack('<I', len(h)) + h + b''.join(b.tobytes() for b in buf))
