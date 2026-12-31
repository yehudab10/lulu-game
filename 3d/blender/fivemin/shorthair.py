"""An old man's short hair (ZAIDY, KAMINER): combed back over the crown and down at the sides, thin strands of grey between darker grey, and an edge one sees: over the ears and at the neck.
(In one sheet with grooves round the head it looked like a bandage from above and behind.)"""
from wedding import *
def flow(d):
    """which way it's combed there: back on top, down at the sides, down behind"""
    f = np.array([0, -.22 - 1.95 * float(S(.88, .15, d[1])), -1.]); return nrm(f - d * (f @ d))
def lock(b, F, c, d, L, w, lift, cols, k, sway=0., n=4, hd={"head": 1.}):
    """a few strands lying together: from their root d along the combing, L long, w wide on each side; lift: how far off his head at the root, in the middle, at the tip; cols: at its left, in its middle, at its right"""
    D = [d]
    for i in range(n - 1): f = flow(D[-1]); f = nrm(f + np.cross(D[-1], f) * sway * (i + .5) / n); D.append(nrm(D[-1] + f * L / .172 / (n - 1)))
    O = F.H.out(c, np.array(D)); t = np.linspace(0, 1, n); up = np.interp(t, [0, .5, 1], lift); W = w * np.interp(t, [0, .3, .7, 1], [.80, 1., .92, .30]); P = []
    for i in range(n): s = nrm(np.cross(D[i], flow(D[i]) if i < n - 1 else O[i] - O[i - 1])); P.append([O[i] + D[i] * (up[i] - .0026) + s * W[i], O[i] + D[i] * (up[i] + .0014), O[i] + D[i] * (up[i] - .0026) - s * W[i]])
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - c)).sum() > 0 else T[:, ::-1]
    K = np.tile(np.array([C(q) for q in cols]), (n, 1)) * np.interp(np.repeat(t, 3), [0, .4, 1], [.90, 1., 1.03])[:, None]; b.add(V, T, K, hd, "all", .95, kind=HAIR, s=lambda v: (np.arange(len(v)) % 3) * w * 1.6 + k)
def shorthair(b, F, c, edge, front, tones, body=.006, w=.0085, L=.070, rows=((0., 27), (.20, 20), (.42, 13), (.66, 5)), cover=(.50, .40), seed=0, nu=36, nv=6):
    """edge(a): how low it goes, `a` round his head from the front (as in cap(), a height) · front(a): the hairline · tones: [(colour, how often), …] · body: how thick it is · cover: how far back his yarmulke sits, how big it is: nothing's drawn under it"""
    R = np.random.default_rng(seed); cols, p = [C(q[0]) for q in tones], np.array([q[1] for q in tones], float); p /= p.sum(); pick = lambda: cols[R.choice(len(cols), p=p)] * (1 + R.normal(0, .03)); ax = rot([1, 0, 0], -cover[0]) @ np.array([0, 1., 0]); under = math.cos(cover[1])
    mean = sum(q * x for q, x in zip(cols, p)); lo = lambda a: float(front(abs(a)) if abs(a) < 1.34 else edge(abs(a))) / .172
    A = np.linspace(-math.pi, math.pi, nu + 1); G = []          # (the mass of it: thin at the edge, streaked the way it's combed)
    for j in range(nv + 1):
        t = j / nv; r = []
        for i, a in enumerate(A): i %= nu; y0 = lo(a) + (.030 * math.sin(i * 2.4) + .022 * math.sin(i * 5.3)) * (abs(a) > 1.5); y = min(.99999, y0 + (1 - y0) * t ** .92 if j < nv else 1); g = math.sqrt(1 - y * y); d = np.array([math.sin(a) * g, y, math.cos(a) * g]); r.append(F.H.out(c, d[None])[0] + d * (-.0015 if j == 0 else (body * (.42 + .58 * float(S(0, .5, t))) + .0022 * float(S(.2, .7, t)))))
        G.append(r)
    V, T = grid(G, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - c)).sum() > 0 else T[:, ::-1]; m = nrm(V[T].mean(1) - c); T = T[m @ ax < math.cos(cover[1] - .13)]; K = np.array([pick() * .55 + mean * .37 for _ in V]); K[:nu + 1] *= .80; K = K.reshape(nv + 1, nu + 1, 3); K[:, -1] = K[:, 0]; b.add(V, T, K.reshape(-1, 3), hd, "all", .95, kind=HAIR, s=lambda v: (np.arange(len(v)) % (nu + 1)) * .038)
    for r, (h, m) in enumerate(rows):          # (from the edge up: what's higher lies over what's lower)
        for i in range(m):
            a = ((i + .5 * (r % 2)) / m * 2 - 1) * math.pi + R.normal(0, .04); y0 = lo(a) + (.22 if abs(a) > 1.34 else .0); y = min(.985, y0 + (.985 - y0) * (h + R.normal(0, .02))); g = math.sqrt(1 - y * y); d = np.array([math.sin(a) * g, y, math.cos(a) * g]); l = L * R.uniform(.80, 1.12); end = nrm(d + flow(d) * l * .5 / .172); col = pick()
            if d @ ax > under and end @ ax > under: continue
            hi = (.0055 + .004 * (r == 0)) * float(S(1.2, .5, abs(a))) * (r < 2); z = body * (.78 + .07 * r); lock(b, F, c, d, l, w * R.uniform(.80, 1.25), (z - .0055, z + .0020 + hi, z + .0006), (col * .84, col, pick() * .84), R.uniform(0, 3), R.normal(0, .16))
