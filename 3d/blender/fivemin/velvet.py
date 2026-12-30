"""THE GREEN VELVET COUCH from the sidewalk (season 2): as long as a car (3.3 m), a buttoned back with a wave in its top, rolled arms, gold cord, three seat cushions, six turned legs. Somebody's grandmother's, and somebody loved it.
velvetcouch: all of it in one draw, its feet at 0, front to +z, the seat 0.50 high (3d/js/features/fivemin/velvet.js gives it the velvet, and dents where somebody sits). velvetslings: two straps under it and up to a ring at (0, 2.70, 0), for the hook."""
from platzthings import *
THINGS = ("velvetcouch", "velvetslings"); FAR = .30
VELVET = 28; GREEN, CORD, WOOD, BRASS = C("#1f7d4c"), C("#d8a93a"), C("#6d3f22"), C("#e0b04a")
def cushion(m, c, r, n=5., per=(7, 5), crown=.0, col=GREEN, tops=(0, .3, .58, .82, 1.), sides=(.45, -.2, -.8), tilt=None, ny=2.6):
    """a stuffed box: square rings round the middle of its top, then down its sides"""
    a, b = per; E = [(-1 + 2 * i / a, -1) for i in range(a)] + [(1, -1 + 2 * i / b) for i in range(b)] + [(1 - 2 * i / a, 1) for i in range(a)] + [(-1, 1 - 2 * i / b) for i in range(b)]; P = []
    for k, y in [(k, 1.) for k in tops] + [(1., y) for y in sides]:
        row = []
        for x, z in E: q = np.array([x * max(k, .001), y, z * max(k, .001)]); q = q / (abs(q[0]) ** n + abs(q[2]) ** n + 1e-9) ** (1 / n) if y < 1 else q; w = (abs(q[0]) ** n + abs(q[2]) ** n) ** (1 / n); f = (w ** ny + abs(y) ** ny) ** (1 / ny) if w > 0 else 1.; p = np.array([q[0] / f, y / f, q[2] / f]) * r; p[1] += crown * (1 - min(1, abs(x * k)) ** 2) * (1 - min(1, abs(z * k)) ** 2) * (y > 0); row.append(p)
        P.append(row)
    P = np.array(P); P = P if tilt is None else P @ tilt.T; V, T = fix(*grid(P + np.asarray(c, float))); add(m, V, T, col, VELVET); return P[len(tops) - 1] + np.asarray(c, float)
BX, BY, TOP = .285, .185, lambda x: .915 + .085 * math.cos(min(1, abs(x) / 1.40) * math.pi) + .02          # (its back: the buttons' spacing, the wave)
def dents(x, y):
    """how deep the buttons pull it in, and the folds from one to the next"""
    y0 = .60; i = np.round((y - y0) / BY); d = 0.
    for j in (i - 1, i, i + 1):
        if j not in (0, 1): continue
        o = .5 * BX * (j % 2); q = x - (np.round((x - o) / BX) * BX + o); d = max(d, math.exp(-((q / .058) ** 2 + ((y - y0 - j * BY) / .052) ** 2)))
    u, v = x / BX, (y - y0) / BY; f = min(abs(((u + v / 2) + .0) % 1 - round((u + v / 2) % 1)), abs(((u - v / 2)) % 1 - round((u - v / 2) % 1))); return .050 * d + .020 * math.exp(-(f / .085) ** 2) * S(-.75, -.2, v) * S(1.75, 1.2, v)
def velvetcouch():
    m = Mesh(); X_ = np.linspace(-1.44, 1.44, 13); V, T = fix(*grid([[(x, h, z) for x in X_] for z, h in ((-.28, .345), (.20, .345), (.42, .350), (.468, .340), (.488, .310), (.492, .250), (.488, .195), (.478, .165), (-.44, .165))], False), (0, .28, 0)); add(m, V, T, GREEN * .97, VELVET)
    for i in (-1, 0, 1):
        R = cushion(m, (i * .930, .405, .078), (.462, .098, .405), 6., (8, 7), .016, GREEN * 1.03); wire(m, np.concatenate([R, R[:1]]) * [1, 1, 1] - [0, .012, 0], .0085, CORD, 5, GOLD, caps=(False, False), ao=.4)
    # the back: up its front, over the top, down behind
    X = np.concatenate([[-1.43], np.linspace(-1.40, 1.40, 45), [1.43]]); P = []
    for k, (h, z, on) in enumerate([(.36, -.255, 0), (.47, -.262, 0), (.535, -.268, 1), (.575, -.271, 1), (.62, -.275, 1), (.665, -.279, 1), (.71, -.283, 1), (.755, -.287, 1), (.80, -.291, 1), (.86, -.296, 1)]): P.append([(x, h if h < .72 else .72 + (h - .72) * (TOP(x) - .072 - .72) / .14, z - (dents(x, h) if on else 0) + .020 * math.sin(math.pi * min(1, (h - .36) / .5))) for x in X])
    for a in np.linspace(-.25, math.pi * 1.0, 8): P.append([(x, TOP(x) - .058 + .066 * math.sin(a), -.352 + .070 * math.cos(a)) for x in X])
    P += [[(x, .55, -.440) for x in X], [(x, .17, -.462) for x in X]]; V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - np.array([0, .6, -.36])) * [0, 1, 1]).sum() > 0 else T[:, ::-1]; add(m, V, T, GREEN * .98, VELVET)
    for j, g in ((-1, 1), (0, -1)):          # (its two ends)
        E = np.array([row[j] for row in P]); lo = np.stack([E[:, 0], np.maximum(.17, np.minimum(E[:, 1], .5) * 0 + .17), np.linspace(E[0, 2], E[-1, 2], len(E))], 1); V, T = grid([E, np.concatenate([[E[0] * .5 + E[-1] * .5 + [0, .30, 0]] * len(E)])], False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ok = np.abs(f).sum(1) > 1e-9; T = T[ok]; f = f[ok]; T = np.where((f[:, 0] * g < 0)[:, None], T[:, ::-1], T); add(m, V, T, GREEN * .95, VELVET)
    wire(m, [(x, TOP(x) - .052, -.281) for x in np.linspace(-1.43, 1.43, 29)], .0085, CORD, 5, GOLD, ao=.3)
    for j in (0, 1):
        for i in range(-5, 6):
            x = i * BX + .5 * BX * (j % 2)
            if abs(x) < 1.40: y = .60 + j * BY; V, T = ball((x, y, -.270 - (y - .53) * .085 - .036 + .020 * math.sin(math.pi * min(1, (y - .36) / .5))), (.017, .017, .012), 7, 4); add(m, V, T, GREEN * 1.10, VELVET, .4)
    # the arms: up inside, round the roll, down outside
    for g in (1, -1):
        c = np.array([1.520, .605]); L = [(1.436, .165), (1.415, .33), (1.412, .47)] + [tuple(c + .118 * np.array([-math.cos(a), math.sin(a)])) for a in np.linspace(-.12, math.pi * 1.22, 11)] + [(1.575, .47), (1.580, .30), (1.572, .165)]; L = np.array(L); mid = np.array([1.50, .45]); P = []
        for z, k in ((-.44, 1.), (-.15, 1.), (.15, 1.), (.420, 1.), (.462, .965), (.480, .88)): P.append([(g * (mid[0] + (x - mid[0]) * k), y if k == 1 else y + (c[1] - y) * (1 - k) * (y > .47), z) for x, y in L])
        V, T = grid(np.array(P), False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - np.array([g * 1.5, .5, 0]))).sum() > 0 else T[:, ::-1]; add(m, V, T, GREEN, VELVET)
        B_ = np.array(P[0]); V, T = grid(np.array([[B_[3], B_[2], B_[1], B_[0]], [B_[13], B_[14], B_[15], B_[16]]]), False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = np.where((f[:, 2] > 0)[:, None], T[:, ::-1], T); add(m, V, T, GREEN * .97, VELVET, .10); V = np.concatenate([B_[3:14], [[g * c[0], c[1], -.44]]]); T = np.array([[i, (i + 1) % 11, 11] for i in range(11)]); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = np.where((f[:, 2] > 0)[:, None], T[:, ::-1], T); add(m, V, T, GREEN * .97, VELVET, .10)
        E = np.array(P[-1]); n = len(E); hub = np.array([g * c[0], c[1], .492]); ring = E[3:14]; V = np.concatenate([ring, [hub]]); T = np.array([[i, i + 1, len(ring)] for i in range(len(ring) - 1)] + [[len(ring) - 1, 0, len(ring)]]); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = np.where((f[:, 2] < 0)[:, None], T[:, ::-1], T); add(m, V, T, GREEN * .97, VELVET, .10)
        Q = np.array([[E[3], E[2], E[1], E[0]], [E[13], E[14], E[15], E[16]]]); V, T = grid(Q, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = np.where((f[:, 2] < 0)[:, None], T[:, ::-1], T); add(m, V, T, GREEN * .97, VELVET, .10)
        wire(m, [(x, y, .484) for x, y, _ in E], .0085, CORD, 5, GOLD, up=(0, 0, 1), ao=.3); wire(m, [(g * c[0] + math.sin(a) * (.092 - .0105 * a) * g, c[1] + math.cos(a) * (.092 - .0105 * a), .492) for a in np.linspace(0, 7.6, 18)], .0055, CORD, 4, GOLD, up=(0, 0, 1), ao=.2); V, T = ball((g * c[0], c[1], .494), (.022, .022, .012), 8, 4); add(m, V, T, CORD, GOLD, .3)
    # a gold braid along the front and the sides, and the legs
    wire(m, [(x, .180, .494) for x in np.linspace(-1.44, 1.44, 9)], [(.014, .006)] * 9, CORD, 5, GOLD, ao=.4)
    for x in (-1.44, 0, 1.44):
        for z in (.385, -.385): lathe(m, [(0, .020), (.030, .024), (.034, .032), (.060, .020), (.090, .036), (.125, .044), (.150, .030), (.165, .046)], WOOD, 10, GLOSS, (x, 0, z), cap=(True, False)); lathe(m, [(0, .021), (.030, .025), (.031, .020)], BRASS, 10, GOLD, (x, 0, z), cap=(True, False))
    return m.done()
def velvetslings():
    """two orange straps, from the ring down in front, under the couch, up behind"""
    m = Mesh(); OR = C("#f08a24"); ring = np.array([0, 2.70, 0])
    for g in (1, -1):
        x = g * 1.12; L = [ring + [g * .02, -.05, .02], (x * .985, .33, .515), (x, .16, .500), (x, .148, .40), (x, .148, -.40), (x, .16, -.480), (x * .985, .60, -.480), (x * .93, .90, -.440), ring + [g * .02, -.05, -.02]]; L = np.array(L, float); P = []
        for i, p in enumerate(L): d = nrm(L[min(i + 1, len(L) - 1)] - L[max(i - 1, 0)]); w = np.array([1, 0, 0]) - d * d[0]; w = nrm(w) * (.034 if 0 < i < len(L) - 1 else .016); P.append([p - w, p + w])
        V, T = grid(P, False); N = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (N * (V[T].mean(1) - [0, .5, 0])).sum() > 0 else T[:, ::-1]; add(m, V, T, OR, CLOTH2, crease=60); add(m, V * [1, 1, 1] - 0, T[:, ::-1], OR * .62, CLOTH2, crease=60)
    wire(m, [ring + [math.sin(a) * .055, math.cos(a) * .055, 0] for a in np.arange(13) * math.pi / 6], .013, "#c9ced4", 7, GOLD, up=(0, 0, 1), caps=(False, False)); return m.done()
def build(): return {"velvetcouch": velvetcouch(), "velvetslings": velvetslings()}
