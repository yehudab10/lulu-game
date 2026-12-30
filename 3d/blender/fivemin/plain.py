"""THE PEOPLE OF THE STREET: the same skeleton and the same face as everybody (kit.py, folk.py), at half the corners. They're seen from ten to thirty metres, at night, in the rain: what
counts is the outline and the walk. What a person has on is a list of pieces; fraidy.py, leibish.py, bathrobe.py and neighbors.py put them together."""
from folk import *
G = np.full(3, .62)          # (grey: the game gives it its colour)
def ang(v, k=.2): return np.arctan2(v[:, 0], v[:, 2]) * k

def visage(m, hc, r, skin, my=-.105, nose=(.022, .020, .026), nz=None, jaw=None, cheeks=.056, eye=(.068, .012, .036, .043), iris="#3c2a1c", pupil=(.026, .031), brow="#8d8378", browth=.0075, blush="#f08a86", lip="#b8565a", old=.6, lines=True, rest=.20, lid="#c79a86", w=.030, bald=False, lo=True, wing=.10, back=None, more=(), rs=None, tip="#ea7f6c", wink=0):
    """head, eyes, brows, mouth. r: the skull (x, y, z). lo=False: all the corners, for somebody seen close; rs: how many rings and rows the skull has"""
    r = np.array(r); nz = r[2] * .985 if nz is None else nz; e = lambda x, y, z, a, b, d, k=.05: ("e", hc + [x, y, z], (a, b, d), k); jaw = (r[0] * .84, r[1] * .60, r[2] * .80) if jaw is None else jaw
    H = Head([e(0, .012, -.006, *r), e(0, -.070, .020, *jaw, .09), e(.082, -.058, .080, cheeks, cheeks * .85, cheeks, .08), e(-.082, -.058, .080, cheeks, cheeks * .85, cheeks, .08), e(0, -.040, nz, *nose, .014)] + [e(*q) for q in more]); F = Face(H, hc, skin, m, lo=lo); F.cheek = (.090, -.058, my); s = F.skin
    def paint(p, n): x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; t = np.exp(-(x ** 2 / .018 ** 2 + (y + .042) ** 2 / .016 ** 2)) * S(nz - .02, nz + .005, z); return s * (1 - t[:, None] * .6) + C(tip) * t[:, None] * .6
    F.head((0, -.10, 1.), paint, rings=rs[0] if rs else (13 if bald else 11) + (0 if lo else 8), seg=rs[1] if rs else 20 if lo else 34, back=back or (176 if bald else 138)); x, y, a, b = eye
    F.eyes(x, y, a, b, iris=iris, r=pupil, rest=rest, low=.08, tilt=-.05, wing=wing, lashw=.0050, lash="#33241d", look=(.0095, .0095), bulge=.004, crease=.84, sq=.72, wide=.04, slant=1., old=old, shadow=lid, glad=True, wink=wink)
    F.blush(.104, -.064, .034, .026, blush, .7); F.brows([(.026, .070), (.066, .082), (.112, .062)], browth, brow, up=.016, mad=(-.018, .004), sad=(.016, -.013), lift=.0080, off=.0022)
    F.mouth(my, dict(w=w, c=.003, tu=.0045, tl=.0062, bow=.25), lip=lip, inside="#451218", teeth=.011, smile=dict(w=w * 1.55, c=.0180, tu=.0034, tl=.0046, o=.0015), laugh=dict(w=w * 1.6, c=.0205, u=.005, l=.029, p=.48, tu=.0036, tl=.0048, o=.002), frown=dict(w=w, c=-.0110, dy=.002), open=dict(w=w * .92, u=.004, l=.0250), oo=dict(w=w * .55, u=.006, l=.012, p=.5, o=.007, t=.4),
            ee=dict(w=w * 1.35, c=.005, u=.004, l=.012, p=.4), press=dict(w=w * .95, c=-.002, tu=.0018, tl=.0024), smirk=dict(w=w * 1.12, c=.007, sk=.009))
    if lines: F.line([(.034, -.050), (.060, -.074), (.066, -.104)], .0026, .45, mv={"smile": ((.010, .006), 1.4), "laugh": ((.012, .006), 1.6)})
    return F
def neck(m, j, skin, r=.056, s=None):
    y0, y1 = j["neck"][1] - .02, j["head"][1] + .09; w = lambda p: (lambda k, q: {"chest": 1 - q, "neck": q * (1 - k), "head": q * k})(float(S(j["head"][1] - .02, j["head"][1] + .05, p[1])), float(S(y0, y0 + .05, p[1]))); V, T = tube([(0, y0, -.004), (0, (y0 + y1) / 2, .0), (0, y1, .008)], [r * 1.12, r, r * 1.15], 8, caps=(False, False)); m.add(V, T, C(skin) * [.94, .90, .87], w, "all", kind=SKINNY, s=s)
def ears(m, hc, skin, x, k=1., y=-.022):
    for g in (1, -1): V, T = ball(hc + [g * x, y, .0], (.014 * k, .036 * k, .026 * k), 6, 4); m.add(V, T, C(skin) * [1, .87, .83], {"head": 1.}, "all", kind=SKINNY)
def shape(m, j, R, col, kind=PLAIN, part="all", n=16, folds=(6, .4), hem=True, w=None, gap=0., s=ang, dark=.38):
    """round the body, from the hem (the first row) up. gap: how far it stands open in front (radians each side)"""
    w = torsow(j) if w is None else w; s = s if kind in (HAIR, PRINT, CHECKS) else None
    if gap:
        A = np.linspace(gap, 2 * math.pi - gap, n); f = surfof(R, folds); V, T = grid([[f(r[0], a) for a in A] for r in R], False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (q * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T; m.add(V, T, col, w, part, kind=kind, s=s); m.add(V, T[:, ::-1], C(col) * dark, w, part, .5, kind=PLAIN if kind < 12 else kind, s=s); return
    V, T = fix(*grid(shell(R, n, folds))); m.add(V, T, col, w, part, kind=kind, s=s)
    if hem: y, a, b, c, z, d = R[0]; V, T = fix(*grid(shell([R[0], (y + .012, a * .93, b * .93, c * .93, z, d), (y + .13, a * .84, b * .84, c * .84, z, d * .5)], n, folds))); m.add(V, T[:, ::-1], C(col) * dark, w, part, .6, kind=kind, s=s)
def arm(m, j, R, col, kind=PLAIN, part="all", to=.96, n=8, rings=7, cuff=None, dark=.35):
    L = j["up"] + j["fo"]; sh = np.array(j["sh"]); r1 = R[1]; t = np.concatenate([[-r1 * .34, -r1 * .12], np.linspace(r1 * .35, L * to, rings - 2)]); r = np.concatenate([[r1 * .42, r1 * .82], np.interp(np.linspace(0, 1, rings - 2), np.linspace(0, 1, len(R) - 1), R[1:])])
    for q, g in (("L", 1), ("R", -1)):
        path = np.array([sh + AD * z for z in t]); e = path[-1]; path = np.concatenate([path, [e - AD * .004, e - AD * .05]]); V, T = tube(path[:rings], [(a, a * 1.05) for a in r], n, up=(0, 0, 1), caps=(True, False)); V, T = side(V, T, g); m.add(V, T, col, armw(j, q, g), part, kind=kind, s=lambda v: np.tile(np.cos(np.arange(n) * 2 * math.pi / n) * .06, 40)[:len(v)])
        V, T = grid([[o + (TH * math.cos(z) + PN * math.sin(z)) * b for z in np.arange(n) * 2 * math.pi / n] for o, b in ((e, r[-1]), (e - AD * .05, r[-1] * .7))]); V, T = side(V, T, g); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = (e - AD * .025) * [g, 1, 1]; T = T[:, ::-1] if (f * (k - V[T].mean(1))).sum() < 0 else T; m.add(V, T, C(col) * dark, armw(j, q, g), part, .6, kind=kind)
        if cuff: V, T = tube([sh + AD * (L * to - .035), sh + AD * (L * to - .032), sh + AD * (L * to + .002)], [r[-1] * 1.02, r[-1] * 1.14, r[-1] * 1.16], n, up=(0, 0, 1), caps=(True, True)); V, T = side(V, T, g); m.add(V, T, cuff[0], armw(j, q, g), part, crease=50, kind=cuff[1])
def wrists(m, j, skin, fat=1.0, part="all"):
    """a bit of forearm in the sleeve: for whoever bends the wrist far (a hand on a rope), else one sees where the hand ends"""
    k = j["hs"]; sleeves(m, j, skin, [.0215 * k * fat, .0215 * k * fat, .0205 * k], part, to=1.015, start=j["up"] + j["fo"] * .66, rings=4, n=7, kind=SKINNY, lining=skin, ao=.5, drop=0, wrinkle=0)
def trousers(m, j, R, col, kind=PLAIN, part="all", n=9, puddle=0., only="LR"):
    """R: [(how far down 0..1, radius, z)]; puddle: too long, they lie on the shoes"""
    th, sn, ft = (np.array(j[q]) for q in ("thigh", "shin", "foot")); K = (th[1] - sn[1]) / (th[1] - ft[1])
    for q, g in (("L", 1), ("R", -1)):
        if q not in only: continue
        P = [th + (sn - th) * (t / K) + [0, 0, z] if t < K else sn + (ft - sn) * ((t - K) / (1 - K)) + [0, 0, z] for t, _, z in R]; V, T = tube(P, [(a * 1.04, a) for _, a, _ in R], n, up=(0, 0, 1), caps=(False, True))
        def w(p, q=q): k = float(S(sn[1] + .05, sn[1] - .05, p[1])); f = float(S(ft[1] + .03, ft[1] - .02, p[1])) * .8; return {"thigh" + q: 1 - k, "shin" + q: k * (1 - f), "foot" + q: k * f}
        V, T = side(V, T, g); m.add(V, T, col, w, part, kind=kind, s=lambda v: np.tile(np.cos(np.arange(n) * 2 * math.pi / n) * .09, 40)[:len(v)])
def shins(m, j, col, r=(.052, .046, .034, .030), part="all", kind=SKINNY, sock=None):
    legs(m, j, col, [(.42, r[0], 0), (.58, r[0] * .94, .002), (.76, r[1], -.006), (.92, r[2], 0), (1.02, r[3], 0)], part, n=7, kind=kind)
    if sock: legs(m, j, sock, [(.68, r[1] * 1.22, -.004), (.78, r[1] * 1.14, -.005), (.90, r[2] * 1.26, -.001), (1.02, r[3] * 1.25, 0)], part, n=7, kind=PLAIN)
def slippers(m, j, col, sole="#d8cbb0", L=.125, W=.052, H=.066, back=.060, pom=None, heel=False, part="all", kind=FLUFF, n=10):
    for q, g in (("L", 1), ("R", -1)):
        o = np.array(j["foot"]) * [1, 0, 1]; w = {"foot" + q: 1.}; a = np.arange(n) * 2 * math.pi / n; zc, zl = (L - back) / 2, (L + back) / 2; ring = lambda k, y, z=0.: [o + [math.sin(t) * W * k * (1 + .14 * math.cos(t)), y, zc + z + math.cos(t) * zl * k] for t in a]
        V, T = fix(*grid([ring(.92, 0), ring(1.04, .006), ring(1.0, .022)], True, True, True), o + [0, .012, zc]); V, T = side(V, T, g); m.add(V, T, sole, w, part, .8)
        V, T = ball(o + [0, .020, zc + zl * .42], (W * .98, H * .92, zl * .62), 8, 4, lo=0., hi=.56); V, T = side(V, T, g); m.add(V, T, col, w, part, .8, kind=kind)          # (the toe cap)
        if heel: V, T = ball(o + [0, .018, -back * .35], (W * .86, H * .74, back * .75), 7, 3, lo=0., hi=.55); V, T = side(V, T, g); m.add(V, T, C(col) * .9, w, part, .8, kind=kind)
        else: V, T = ball(o + [0, .022, -.006], (.034, .034, .040), 6, 4); V, T = side(V, T, g); m.add(V, T, "#e2b596", w, part, .6, kind=SKINNY)
        if pom: V, T = ball(o + [0, H * .98, zc + zl * .50], .026, 6, 4); V, T = side(V, T, g); m.add(V, T, pom, w, part, .4, kind=FLUFF)
def cap(m, F, lo, col, part="all", off=.014, n=16, rows=4, kind=HAIR, top=0., w={"head": 1.}):
    """close to the head from the crown down to lo(angle) (its height); off: how far from the skin, top: how much it stands up"""
    c, H = F.c, F.H; crown = H.out(c, np.array([[0, 1., 0]]))[0][1] - c[1]; P = []
    for a in np.arange(n) * 2 * math.pi / n:
        e = min(.999, lo(math.atan2(math.sin(a), math.cos(a))) / crown); tl = math.acos(max(-1, e)); d = np.array([[math.sin(a) * math.sin(tl * i / rows), math.cos(tl * i / rows), math.cos(a) * math.sin(tl * i / rows)] for i in range(rows + 1)]); q = H.out(c, d) + d * off; q[:, 1] += top * np.maximum(0, d[:, 1]) ** 2; P.append(q)
    V, T = fix(*grid(np.array(P).transpose(1, 0, 2), True), c); m.add(V, T, col, w, part, kind=kind, s=lambda v: np.arctan2(v[:, 0] - c[0], v[:, 2] - c[2]) * .2)
def edge(m, F, lo, col, r, part, off=.012, n=16, kind=PLAIN):
    """a band along the edge of a cap"""
    A = math.pi + np.arange(n + 1) * 2 * math.pi / n; c = F.c; d = np.array([[math.sin(a), 0, math.cos(a)] for a in A]); P = np.array([F.H.out(c + [0, lo(math.atan2(math.sin(a), math.cos(a))), 0], q[None])[0] + q * off + [0, .006 * (i % 2), 0] for i, (a, q) in enumerate(zip(A, d))]); V, T = tube(P, [r] * len(P), 4, up=(0, 1, 0), caps=(False, False)); m.add(V, T, col, {"head": 1.}, part, .8, kind=kind)
def wreath(m, F, col, part="all", r=.036, y=(.045, .005), a0=1.42, n=11):
    """what's left of his hair, from ear to ear round the back"""
    c, H = F.c, F.H; A = np.linspace(a0, 2 * math.pi - a0, n); d = nrm(np.array([[math.sin(a), 0, math.cos(a)] for a in A])); P = H.out(c + [0, .02, 0], d); P[:, 1] += np.array([y[0] + (y[1] - y[0]) * math.sin(math.pi * i / (n - 1)) + .006 * (i % 2) for i in range(n)]) - .02;  R = [(r * (.7 if i in (0, n - 1) else 1.75 if i % 2 else 1.5), r * (.25 if i in (0, n - 1) else .75 if i % 2 else .55)) for i in range(n)]
    V, T = tube(P, R, 6, up=(0, 1, 0)); m.add(V, T, col, {"head": 1.}, part, .8, kind=HAIR, s=lambda v: v[:, 1] * 1.3)
def tuft(m, c, r, col, part="all", n=6, k=4, w={"head": 1.}, kind=HAIR, R=None):
    c = np.asarray(c, float); V, T = ball(c, r, n, k, R); m.add(V, T, col, w, part, .8, kind=kind, s=lambda v: (v[:, 0] + v[:, 1] * 1.3) * 1.2)
def beard(m, F, my, col, part="all", long=.09, n=11, off=.014):
    """from ear to ear, under the mouth, down to a soft point. Its edge leaves room for the widest laugh (below its lower lip, in a round curve): where it crossed the lip, the lip's corners came through it like two teeth"""
    c, H = F.c, F.H; P = []; A = np.linspace(-1, 1, n); A = np.sort(np.concatenate([A, [g * k for k in (.045, .09, .135, .18) for g in (1, -1) if np.abs(A - g * k).min() > .025]])); e0 = math.atan2(my - .026, .19); D = lambda a, e: np.array([math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)]); at = lambda a, e: H.out(c, D(a, e)[None])[0] - c
    def top(k):
        a = k * 1.62; e = e0 + (-.02 - e0) * abs(k) ** 1.5; x, y, _ = at(a, e); q = (x / .058) ** 2
        if q >= 1: return e
        lip = my + .013 * q ** .9 - .043 * (1 - q) ** .48; lo, hi = e - .6, e
        if lip >= y: return e
        for _ in range(24): mid = (lo + hi) / 2; lo, hi = (mid, hi) if at(a, mid)[1] < lip else (lo, mid)
        return lo
    E = [top(k) for k in A]
    for t in (0, .22, .5, .78, 1.):
        q = []
        for k, e1 in zip(A, E): a = k * 1.62; e = e1 * (1 - t) + (-1.22 + .25 * abs(k)) * t; d = D(a, e)[None]; o = H.out(c, d)[0] + d[0] * off * (.4 if t == 0 else 1.3 if t < 1 else .3); g = max(0, math.cos(k * 1.5)) ** 1.4 * math.sin(math.pi * min(1, t * .86)) ; q.append(o + [0, -long * g, long * .30 * g])
        P.append(q)
    V, T = grid(np.array(P), False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - c)).sum() > 0 else T[:, ::-1]; m.add(V, T, col, {"head": 1.}, part, .7, kind=HAIR, s=lambda v: v[:, 0] * 1.4)
def collar(m, j, R, folds, col, y0, y1, kind=FLUFF, part="all", wd=.034, a0=.10, a1=.52, off=.012):
    """a shawl collar: round the neck and down both fronts, crossing at y0"""
    f = surfof(R, folds); L = [f(y0, -.04, off)] + [f(y0 + (y1 - y0) * t, a0 + (a1 - a0) * t, off) for t in (.35, .75, 1.)]; ny = j["neck"][1]; back = [(.080, ny + .022, .018), (.066, ny + .034, -.045), (0, ny + .038, -.074)]
    path = L + [np.array(b) for b in back]; path = path + [q * [-1, 1, 1] for q in path[-2::-1]]; V, T = tube(path, [(.012, wd * .7)] + [(.014, wd)] * (len(path) - 2) + [(.012, wd * .7)], 6, up=(0, .25, 1)); m.add(V, T, col, lambda p: {"chest": float(S(j["spine"][1], j["chest"][1], p[1])), "spine": 1 - float(S(j["spine"][1], j["chest"][1], p[1]))}, part, .8, kind=kind)
def belt(m, j, R, folds, y, col, kind=FLUFF, part="all", r=.013, ends=(.22, .17)):
    f = surfof(R, folds); V, T = tube([f(y - .010 * math.cos(a), a, r * .5) for a in np.arange(13) * math.pi / 6], r, 5, up=(0, 1, 0), caps=(False, False)); tw = torsow(j); m.add(V, T, col, tw, part, .6, kind=kind); tuft(m, f(y - .010, .02, r), (.026, .022, .018), col, part, w=tw(f(y, 0)), kind=kind)
    for g, L in zip((1, -1), ends):
        P = [f(y - .01, .05 * g, r * 1.4), f(y - L * .5, .09 * g, r * 1.2), f(y - L, .12 * g, r)]; V, T = tube(P, [r * .8, r * .7, r * .7], 5); m.add(V, T, col, tw, part, .6, kind=kind); tuft(m, P[-1], (.017, .030, .017), col, part, 5, 3, tw(P[-1]), kind)
def extras(j, hc, face, wear, **k): return {"wear": wear, "up": j["up"], "fo": j["fo"], "hs": j["hs"], "headc": np.asarray(hc).tolist(), "face": face, **k}
def dishtowel(m, P, w, part="towel", deep=.010, seed=0):
    """a dish towel thrown over a shoulder: `P` rows of points from the front hem over the shoulder to the back hem. Small checks all over in one colour (the game's `a` and `b`: kit.py › CHECKS), crumpled, its hems crooked.
    No bands, no stripes, no fringes, never white: a pale cloth with a stripe on a shoulder is a prayer shawl to whoever knows one"""
    P = np.asarray(P, float); R, n = P.shape[:2]; o = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); o = nrm(o.reshape(-1, 3)).reshape(R, n, 3); mid = P.mean((0, 1)); o = o * np.sign((o * (P - mid)).sum() or 1)
    i, j = np.meshgrid(np.linspace(0, 1, R), np.linspace(0, 1, n), indexing="ij"); end = np.abs(i - .5) * 2; c = P.mean(1, keepdims=True); k = (.74 + .26 * end ** 1.5)[..., None]          # (gathered where it lies on the shoulder)
    fold = .5 + .5 * np.sin(j * 11 + 2.2 * np.sin(i * 7 + seed) + seed) + .35 * np.sin(i * 19 + j * 5 + seed * 2); Q = c + (P - c) * k + o * (deep * np.clip(fold, 0, 1.3) * (.55 + .45 * end))[..., None]
    Q[0, :, 1] += .016 * np.sin(np.linspace(0, 3.4, n) + seed); Q[-1, :, 1] += .018 * np.cos(np.linspace(0, 2.6, n) + seed)
    V, T = grid(Q, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * o.reshape(-1, 3)[T[:, 0]]).sum() > 0 else T[:, ::-1]
    al = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P.mean(1), axis=0), axis=1))]); ac = np.linalg.norm(P[:, -1] - P[:, 0], axis=1).mean(); q = min(4.6, 2.10 / (al[-1] + .02)); u = (j * ac * q).ravel(); v = np.repeat((al - al[-1] / 2) * q / 2.6, n); assert np.abs(v).max() < .42          # (beyond that the checks would run out into stripes)
    for A, B, K, ao in ((V, T, .62, .75), (V - o.reshape(-1, 3) * .004, T[:, ::-1], .42, .5)): m.add(A, B, np.full(3, K), w, part, ao, kind=CHECKS, s=lambda q: u); m.S[-1][:, 1] = CHECKS + v
