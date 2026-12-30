"""MIREL'S COAT, without Mirel: the same mustard wool, velvet collar and four big buttons as hers (mirel.py).
  coatseat   on the passenger seat of the car, buckled in, collar up, its sleeves in its lap: nearly as if somebody were in it
  coatflat   the same after a cake tower has stood on it: squashed, one sleeve over the side
  coatheld   hanging from two hands, for Lulu to carry
Seat (measured in the game's car, from where Mirel's .obj stands in it): its top at y .330 up to z .295, its back from z -.225 at y .36 to z -.312 at y .76, the floor at .180."""
from mirel import *
THINGS = ("coatseat", "coatflat", "coatheld"); FAR = .22
LINING, WEB = C("#5a2130"), C("#3a3d46")
cloth = lambda v, n: COAT * (.90 + .13 * S(-.2, .9, n[:, 1]))[:, None]
def button_(m, p, d, r=.030): button(m, np.asarray(p), nrm(d), r, ("#5e1f16", "#8c3020", "#a8432c", "#6e2418", "#7c2a1c"), {}, "all", 9)
def sheet_(m, P, col, th=.007, kind=WOOL, under=LINING):
    """a piece of cloth: rows of points, the outside where the rows turn counter-clockwise; the lining th under it"""
    P = np.asarray(P, float); V, T = grid(P, False); m.add(V, T, col, {}, kind=kind); N = normals(V, T); m.add(V - N * th, T[:, ::-1], under, {}, ao=.9)
    n, k = P.shape[:2]; rim = [i * k for i in range(n)] + [(n - 1) * k + j for j in range(1, k)] + [i * k + k - 1 for i in range(n - 2, -1, -1)] + [j for j in range(k - 2, 0, -1)]; V2, T2 = grid(np.stack([V[rim], (V - N * th)[rim]])); f = np.cross(V2[T2[:, 1]] - V2[T2[:, 0]], V2[T2[:, 2]] - V2[T2[:, 0]]); T2 = T2 if (f * (V2[T2].mean(1) - V.mean(0))).sum() > 0 else T2[:, ::-1]; m.add(V2, T2, C(under) * 1.1 if kind != WOOL else COAT * .8, {}, kind=kind)
    return V, N
def sleeve(m, path, r, up=(0, 1, 0), n=10):
    """an empty sleeve: flat, a cuff of velvet, and one can see that nobody's in it"""
    path = bend(path, 10); r = [tuple(np.interp(i / 9, np.linspace(0, 1, len(r)), [q[k] for q in r]) * (1 + (.09 * math.cos(i * 2.7) if k == 0 else .03 * math.cos(i * 1.9))) for k in (0, 1)) for i in range(10)]
    V, T = tube(path, r, n, up=up, caps=(True, False)); m.add(V, T, cloth, {}, kind=WOOL); d = nrm(path[-1] - path[-2]); a, b = r[-1]; e = path[-1]
    V, T = tube([e - d * .058, e - d * .056, e - d * .004, e], [(a, b), (a + .011, b + .010), (a + .012, b + .012), (a + .004, b + .004)], n, up=up, caps=(False, False)); m.add(V, T, VELVET, {}, crease=50, kind=WOOL)
    V, T = tube([e, e - d * .030, e - d * .055], [(a + .004, b + .004), (a * .9, b * .92), (a * .5, b * .7)], n, up=up, caps=(False, True)); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1]; m.add(V, T, "#2a1016", {}, ao=1)
def body(m, rows, n=26, open_=True):
    """rows: (middle, the way to its front, to its left, half width, how far out in front, behind, folds) from the hem to the neck; hollow, with its lining"""
    A_ = np.arange(n) * 2 * math.pi / n; P = []
    for i, (c, f, l, w, a, b, fd) in enumerate(rows):
        c, f, l = np.asarray(c, float), nrm(f), nrm(l); P.append([c + l * math.sin(t) * w * (1 + fd * .5 * math.cos(t * 5 + i * .3)) + f * math.cos(t) * (a if math.cos(t) > 0 else b) * (1 + fd * (math.cos(t * 7 + .5 + i * .15) + .6 * math.cos(t * 11 + 2 + i * .4))) for t in A_])
    P = np.array(P); V, T = grid(P); mid = P.mean(1); k = np.repeat(mid, n, 0); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - k[T].mean(1))).sum() > 0 else T[:, ::-1]; m.add(V, T, cloth, {}, kind=WOOL); m.add(k + (V - k) * .90, T[:, ::-1], LINING * .8, {}, ao=1); return P
def edge(m, P, j=(3, 0), first=0):
    """the front edge that lies over the other one, from the hem to the neck"""
    n = P.shape[1]; c = P.mean(1); Q = []
    for i in range(first, len(P)):
        r = []
        for k, o in ((j[0], .000), (j[0] - .15, .010), (j[0] - 1.1, .011), (j[1], .009), (j[1] - .6, .002)): q = k % n; a = int(q); p = P[i, a] * (1 - q + a) + P[i, (a + 1) % n] * (q - a); r.append(p + nrm(p - c[i]) * o)
        Q.append(r)
    V, T = grid(Q, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = np.repeat(c[first:], 5, 0); T = T if (f * (V[T].mean(1) - k[T].mean(1))).sum() > 0 else T[:, ::-1]; m.add(V, T, lambda v, n: cloth(v, n) * 1.05, {}, kind=WOOL)
    return lambda t, q=1.2: (lambda i, u: (lambda p, o: (p + nrm(p - o) * .017, (p - o) * [.35, 1, 1]))(P[i, 1] * (1 - u) + P[i + 1, 1] * u, c[i] * (1 - u) + c[i + 1] * u))(int(t), t - int(t))
def collar(m, o, up, f, l, rx=1., rz=1., high=.085, sag=0., n=17):
    """up, as she wears it: velvet outside and in, open in front"""
    o, up, f, l = np.asarray(o, float), nrm(up), nrm(f), nrm(l); P = []
    for a in np.linspace(.42, 2 * math.pi - .42, n):
        s, c = math.sin(a), math.cos(a); b = S(1, -.8, c); h = high * (.50 + .50 * b) * (1 - sag * S(.2, 1, s)); B = lambda r, y: o + l * s * r * rx + f * (c * r * rz) + up * y
        P.append([B(.082, -.022), B(.078, h * .55), B(.088, h), B(.098, h * 1.02), B(.118, h * .55), B(.130 - .01 * b, -.004 + .012 * b), B(.122, -.026)])
    V, T = grid(np.array(P), False); f_ = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); mid = V[T].mean(1); out = (f_ * (mid - o)).sum(1); k = np.arange(len(T)) // 2 % 6 >= 3; T = T if out[k].sum() > 0 else T[:, ::-1]; m.add(V, T, VELVET * 1.08, {}, kind=WOOL)

def seated(flat):
    m = Mesh(); X = [1., 0, 0]; k = 1 - .45 * flat          # (k: how much air is still in it)
    lean = nrm([0, .97, -.21]); fr = nrm([0, .21, .97]); t = .05 * flat          # (along the seat's back, and out of it)
    at = lambda h, o, x=0.: np.array([x, .335, -.205]) + lean * h + fr * o
    # from the hem on the floor side over the front edge of the seat, along it, up its back
    rows = [((0, .205, .352), (0, .10, 1), X, .196, .030 * k + .012, .014, .10), ((.0, .262, .348), (0, .25, 1), X, .190, .030 * k + .012, .016, .10), ((0, .325, .322), (0, .75, .75), X, .184, .034 * k + .012, .016, .08), ((0, .352, .250), (0, 1, .22), X, .176, .046 * k + .010, .014, .07), ((0, .356, .150), (0, 1, .10), X, .170, .058 * k + .008, .016, .05), ((0, .360, .040), (0, 1, .16), X, .164, .072 * k + .008, .018, .04), ((0, .372, -.060), (0, .92, .42), X, .158, .092 * k + .008, .022, .03),
            (at(.105, .062), (0, .62, .80), X, .152, .094 * k + .010, .040, .02), (at(.185, .054), (0, .30, .96), X, .148, .092 * k + .012, .040, .015), (at(.262, .052 - .01 * flat), fr, X, .147, .088 * k + .012, .038, .01), (at(.330 - t * .4, .050 - .014 * flat), fr, X, .143, .074 * k + .014, .036, .006), (at(.380 - t, .048 - .016 * flat), fr, X, .126, .060 * k + .014, .034, 0), (at(.412 - t * 1.4, .048 - .016 * flat), fr, X, .096, .050 * k + .014, .032, 0), (at(.430 - t * 1.6, .048 - .014 * flat), fr, X, .074, .046 * k + .012, .030, 0)]
    P = body(m, rows); e = edge(m, P)
    for q in (10.2, 8.7, 6.9, 4.6): p, d = e(q); button_(m, p, d)
    c = at(.438 - t * 1.7, .050 - .012 * flat); collar(m, c, lean + fr * (.10 + .5 * flat), fr, X, 1., .80 - .16 * flat, .092 - .010 * flat, .35 * flat)
    # two pockets
    for g in (1, -1): p = np.array([g * .100, .350 + .072 * k + .012, .060]); V, T = fix(*grid([[p + [x, y - .10 * abs(x) , z] for x in (-.040, -.013, .013, .040)] for z, y in ((-.034, .004), (-.030, .012), (.030, .012), (.036, .002))], False), p - [0, .1, 0]); m.add(V, T, VELVET, {}, ao=.8, kind=WOOL)
    # the sleeves: from the shoulders down its sides, and in its lap one over the other
    up = lambda g: [at(.372 - t, .045, g * .118), at(.300 - t, .062, g * .176), at(.190, .078, g * .192), at(.100, .125, g * .180)]
    fat = [(.030, .052), (.034 * k + .006, .058), (.030 * k + .004, .056), (.026 * k + .004, .054), (.024 * k + .004, .052)]; y = .352 + .072 * k + .026
    sleeve(m, up(1) + [np.array([.130, y + .010, .010]), np.array([.050, y + .012, .062]), np.array([-.045, y + .010, .078])], fat, up=(.3, 1, .1))
    if not flat: sleeve(m, up(-1) + [np.array([-.130, y + .014, .020]), np.array([-.060, y + .040, .080]), np.array([.036, y + .046, .106])], fat, up=(-.3, 1, .1))
    else: sleeve(m, [at(.300, .040, -.118), at(.262, .070, -.176), at(.205, .110, -.236), at(.180, .150, -.296), np.array([-.340, .470, -.010]), np.array([-.374, .385, .030]), np.array([-.384, .300, .052])], fat, up=(-1, .3, 0))          # (over the side of the seat; it has flapped all the way)
    # the belt: from behind its shoulder across, and over its lap; the buckle by the middle of the car
    h = .072 * k + .030
    for path, n in (([at(.470, -.015, -.150), at(.400 - t, .070 * k + .070, -.108), at(.300, .092 * k + .080, -.040), at(.200, .098 * k + .080, .040), at(.120, .100 * k + .105, .112), [.182, .388, -.020], [.200, .345, -.060]], 16), ([[.200, .345, -.060], [.160, .378 + h * .55, -.010], [.080, .362 + h, .006], [0, .364 + h, .010], [-.080, .362 + h, .006], [-.160, .378 + h * .55, -.010], [-.200, .345, -.060]], 13)):
        p = bend(path, n); V, T = tube(p, [(.0030, .021)] * n, 4, up=nrm([0, .30, .95] if n == 16 else [0, .80, .60]), shape=lambda q: 1.); m.add(V, T, WEB, {}, crease=30, ao=.6)
    for q, s_, k_ in (([.186, .386, -.026], (.016, .020, .028), "#22242a"), ([.190, .400, -.020], (.0165, .010, .012), "#a63a34")): V, T = ball(q, s_, 8, 5, warp=lambda P: np.sign(P) * np.abs(P)); m.add(V, T, k_, {}, kind=GLOSS)
    return m.done()
def held():
    """its origin is the middle between the two hands that have it by the shoulders (0.13 m to each side); it hangs down 0.78 m, its front to +z"""
    m = Mesh(); X = [1., 0, 0]; F = [0, 0, 1.]; rows = []
    for y, w, a, b, fd in ((-.780, .200, .052, .050, .26), (-.770, .202, .054, .052, .26), (-.66, .188, .050, .048, .24), (-.54, .174, .046, .044, .20), (-.42, .162, .044, .042, .15), (-.30, .152, .044, .040, .10), (-.18, .148, .044, .038, .06), (-.09, .150, .040, .034, .03), (-.030, .152, .030, .026, 0), (-.004, .128, .024, .022, 0), (-.018, .086, .030, .024, 0)): rows.append(((0, y, .012 * math.sin(y * 5)), F, X, w, a, b, fd))
    P = body(m, rows); e = edge(m, P)
    for q in (8.0, 6.3, 5.0, 3.8): p, d = e(q); button_(m, p, d)
    collar(m, (0, -.020, .004), (0, 1, .22), F, X, 1.0, .42, .080, .25)
    for g in (1, -1): sleeve(m, [[g * .112, -.022, .002], [g * .152, -.066, .004], [g * .170, -.20, .010], [g * .176, -.33, .016], [g * .176, -.455, .030]], [(.034, .044), (.030, .056), (.026, .054), (.024, .053), (.023, .052)], up=(1, 0, 0)); p = np.array([g * .098, -.520, .036]); V, T = fix(*grid([[p + [x, y, z - 1.2 * x * x] for x in (-.040, -.013, .013, .040)] for y, z in ((.030, .004), (.027, .014), (-.025, .016), (-.031, .004))], False), p - [0, 0, .1]); m.add(V, T, VELVET, {}, ao=.8, kind=WOOL)
    return m.done()
def build(): return {"coatseat": seated(0.), "coatflat": seated(1.), "coatheld": held()}
