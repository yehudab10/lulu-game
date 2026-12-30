"""ZAIDY (Mendel), 84 (chapter 6). He drove the last car, and said five minutes. He was a big young man; his cardigan still is. White hair that won't lie down, the front of it as it was at twenty; brows darker than it; Lulu's eyes.
The cardigan's sleeve, his skin and his hair are the ones over the back of the chair in 4.8 (bubbes.js). One of its buttons is off Bubbe's coat. Parts: kippah, lock (it casts no shadow: zaidy.js)."""
import men
from wedding import *
SKIN = C("#f0b892"); J = dict(hips=(0, .765, 0), spine=(0, .900, 0), chest=(0, 1.060, 0), neck=(0, 1.222, .012), head=(0, 1.272, .024), hair=(0, 1.53, -.02), sh=(.170, 1.180, .002), up=.196, fo=.198, hs=1.08, thigh=(.078, .752, 0), shin=(.075, .415, .002), foot=(.073, .078, -.010))
HC = np.array([0, 1.434, .036]); R = (.168, .186, .168); MY = -.104; WHITE, SNOW, BROWN, PANTS = C("#f5efe0"), C("#efeff2"), C("#7a5a3c"), C("#4c4a50"); hd_ = {"head": 1.}
SH = [(.740, .172, .172, .158, 0, .003), (.86, .176, .186, .158, .006, 0), (.98, .174, .180, .150, .004, 0), (1.09, .176, .152, .144, 0, 0), (1.160, .160, .120, .126, 0, 0), (1.206, .094, .078, .086, .004, 0), (1.238, .068, .062, .066, .010, 0)]
KR = [(.586, .204, .196, .186, 0, .012), (.640, .208, .202, .190, 0, .012), (.672, .222, .219, .206, .003, .016), (.74, .218, .220, .204, .005, .012), (.86, .206, .216, .188, .006, .005), (.98, .202, .206, .178, .003, .003), (1.09, .206, .176, .168, 0, 0), (1.150, .203, .144, .150, 0, 0), (1.184, .186, .122, .130, 0, 0), (1.206, .158, .108, .114, .002, 0), (1.224, .122, .096, .100, .005, 0), (1.240, .086, .080, .088, .009, 0)]
VN = lambda y: float(np.interp(y, [.58, .90, .99, 1.05, 1.11, 1.16, 1.200, 1.224, 1.240], [.25, .235, .26, .335, .47, .66, .95, 1.35, 1.95]))          # (how far its edge is from the middle, by height: straight up, then a V to the sides of his neck)
def lock(b, F, P, r, col, k=0., off=.010, flat=.42, n=8, part="all"):
    """a strand of hair lying on his head: points (x, y, z, how far off it)"""
    Q = [F.H.out(HC, nrm(np.array([[x, y, z]])))[0] + nrm([x, y, z]) * (off + o) for x, y, z, o in P]; t = np.linspace(0, 1, n); w = r * (np.sin(np.clip(t * .94 + .05, 0, 1) * math.pi) ** .55 * .92 + .08) * (1 - .25 * t)
    V, T = tube(bend(Q, n), [(q * flat, q) for q in w], 6, up=nrm(np.array(P[len(P) // 2][:3]))); b.add(V, T, C(col), hd_, part, .75, kind=HAIR, s=lambda v: (np.arange(len(v)) % 6) * .021 + k)
def swept(b, F):
    """all of it combed back with his hand: one sheet from the edge of his forehead over the crown to the nape, in waves, strands that end where they like"""
    n, m = 51, 12; P = []; U = np.linspace(-1, 1, n)
    for j in range(m):
        t = j / (m - 1); r = []
        for i, u in enumerate(U):
            a = u * 1.30; y0 = np.interp(abs(a), [0, .40, .78, 1.04, 1.30], [.134, .129, .114, .080, .036]); d0 = nrm([math.sin(a) * .160, y0, math.cos(a) * .160]); q = math.pi - abs(u) * .98; w = 1 + math.sin(i * 1.7) * .035 + math.sin(i * .61 + 1) * .030; d1 = nrm([math.sin(q) * np.sign(u) * .16, -.088 + .010 * abs(u), math.cos(q) * .16])
            o = math.acos(float(np.clip(d0 @ d1, -1, 1))); tt = t * (1 + (w - 1) * t); d = nrm((math.sin((1 - tt) * o) * d0 + math.sin(tt * o) * d1) / math.sin(o) + np.array([0, .30, 0]) * math.sin(t * math.pi) * (1 - u * u))
            ph = u * 8.5 * math.pi + (.8 - .7 * abs(u)) * math.sin(t * 5.2 + u * 1.5) + .5 * math.sin(u * 9); clump = .5 + .5 * math.cos(ph); up = S(0, .16, t) * (1 - .80 * S(.72, 1, t)); soft = .55 + .45 * math.sin(u * 5.3 + 1.1); r.append(F.H.out(HC, d[None])[0] + d * (.0025 + up * (.0062 + .0034 * clump * soft) + .0065 * math.exp(-((t - .16) / .13) ** 2) * (1 - .5 * u * u)))
        P.append(r)
    V, T = grid(P, False); c = HC + [0, 0, -.01]; f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - c)).sum() > 0 else T[:, ::-1]
    k = np.tile(np.linspace(0, 1, n), m); b.add(V, T, lambda v, q: SNOW * (.92 + .16 * S(-.1, .9, q[:, 1]))[:, None], hd_, "all", 1., kind=HAIR, s=lambda v: k * 1.7)
def ribbed(b, P, half, col, part="all", w=None, thick=.0065, up=(0, .3, 1), long=False):
    """a band of ribs along P, `half` wide each side. long: the ribs run along it (a front band, a collar), else across (a cuff, a hem)"""
    n = 6; V, T = tube(P, [(thick, half)] * len(P), n, up=up); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.asarray(P), axis=0), axis=1))]); x = np.sin(np.arange(n) * 2 * math.pi / n) * half
    b.add(V, T, col, w, part, .75, kind=RIB, s=lambda v: np.append(np.tile(x, len(P)) if long else np.repeat(L, n), [0, 0])[:len(v)])
def hangs(tw):
    """the cardigan's weights: from the waist down each side goes with its own thigh, in front more than behind, and the more the lower it is (hung from the skirt's bones, as a coat is, a hem this short tears)"""
    def w(p):
        q = float(S(.775, .600, p[1]))
        if q <= 0: return tw(p)
        f = float(S(-.75, .55, p[2] / (math.hypot(p[0], p[2]) + 1e-6))); k = q * (.14 + .64 * f); a = float(S(-.085, .085, p[0])); y = float(S(.84, .96, p[1])); return {"hips": (1 - k) * (1 - y), "spine": (1 - k) * y, "thighL": k * a, "thighR": k * (1 - a)}
    return w
def cardigan(b, k, tw):
    """knitted, and older than some marriages: no lapels, one plain band of ribs down the front and round his neck, shoulders that have come down a little, the elbows worn"""
    ys = [.632, .672, .74, .80, .86, .92, .98, 1.035, 1.09, 1.125, 1.155, 1.184, 1.206, 1.224, 1.240]; n = 27; edge = lambda y, o: [k(y, a, o) for a in np.linspace(VN(y), 2 * math.pi - VN(y), n)]
    P = [edge(y, 0) for y in ys]; V, T = grid(P, False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (q * (V[T].mean(1) - [0, 1.0, 0]) * [1, .3, 1]).sum() < 0 else T
    b.add(V, T, lambda v, q: BROWN * (1 + .05 * np.sin(v[:, 1] * 31 + v[:, 0] * 9))[:, None], tw, "all", kind=KNIT); c_ = np.arange(len(T)) // 2 % (n - 1); r_ = np.arange(len(T)) // 2 // (n - 1); T_ = T[(c_ < 4) | (c_ > n - 6) | ((r_ < 6) & ((c_ < 9) | (c_ > n - 11))) | (r_ >= len(ys) - 5)] if len(T) == (len(ys) - 1) * (n - 1) * 2 else T; b.add(V, T_[:, ::-1], BROWN * .45, tw, "all", .5)          # (the inside: only where it hangs open)
    A = np.linspace(VN(.6), 2 * math.pi - VN(.6), 29); H = [[k(y, a, o) for a in A] for y, o in ((.584, -.004), (.586, .005), (.636, .006), (.644, .000))]; V, T = grid(H, False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (q * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T; b.add(V, T, BROWN * .86, tw, "all", .8, kind=RIB, s=lambda v: np.tile(A * .20, len(H))); c_ = np.arange(len(T)) // 2 % (len(A) - 1); T_ = T[(c_ < 9) | (c_ > len(A) - 11)]; b.add(V, T_[:, ::-1], BROWN * .45, tw, "all", .5)          # (the hem)
    Y = [.586, .68, .78, .88, .97, 1.04, 1.10, 1.150, 1.190, 1.216, 1.234]; E = [k(y, VN(y), .006) for y in Y] + [k(1.244, a, .008) for a in (2.25, 2.7)]; ribbed(b, E + [k(1.246, math.pi, .008)] + [p * [-1, 1, 1] for p in E[::-1]], .0185, BROWN * .86, w=tw, long=True)
    def worn(v, q):          # (thin at the elbows, and lighter)
        e = np.array(J["sh"]) + AD * (J["up"] + .008) + np.array([0, 0, -.060]); d = np.linalg.norm((v * np.array([1, 1, 1]) - e * np.array([1, 1, 1])) * np.array([1, .8, .9]) if v[:, 0].mean() > 0 else v * [-1, 1, 1] - e, axis=1); m = np.exp(-(d / .046) ** 2)[:, None]; return BROWN * (1 - m) + C("#b8875c") * m
    sleeves(b, J, worn, [.022, .048, .060, .063, .064, .064, .062, .056], "all", to=.93, start=-.012, n=12, rings=11, kind=KNIT, lining=BROWN * .45, wrinkle=.0060, drop=.010); L = J["up"] + J["fo"]; sh = np.array(J["sh"])
    for s_, g in (("L", 1), ("R", -1)):
        m = 14; V, T = tube([sh + AD * q for q in (L * .905, L * .915, L * 1.005, L * .975)], [.050, .0545, .0500, .040], m, up=(0, 0, 1), caps=(False, False)); V, T = side(V, T, g); b.add(V[-2 * m:] * [1, 1, 1], T[T.min(1) >= 2 * m][:, ::-1] - 2 * m, BROWN * .40, armw(J, s_, g), "all", .5); b.add(V, T, BROWN * .86, armw(J, s_, g), "all", .8, kind=RIB, s=lambda v: np.tile(np.abs(np.arange(m) - m / 2) * .0195, 4)[:len(v)])
    for i, y in enumerate((.66, .755, .85, .945)): V, T = ball(k(y, VN(y), .0145), (.0125, .0125, .006), 8, 3); b.add(V, T, "#6a2c3a" if i == 2 else "#3a2414", tw, "all", .3, kind=GLOSS)
    for g in (1, -1):          # (pockets, from sixty winters of hands)
        a = (.50, .60, .74, .88, .98); V, T = fix(*grid([[k(y - .008 * (1 - abs(i - 2) / 2) * (y > .75), g * q, o) for i, q in enumerate(a)] for y, o in ((.668, .002), (.676, .009), (.752, .013))], False), (0, .7, 0)); b.add(V, T, BROWN * .97, tw, "all", .7, kind=KNIT); V, T = fix(*grid([[k(y - .008 * (1 - abs(i - 2) / 2), g * q, o) for i, q in enumerate(a)] for y, o in ((.750, .012), (.754, .017), (.774, .018), (.779, .004))], False), (0, .7, 0)); b.add(V, T, BROWN * .86, tw, "all", .7, kind=RIB, s=lambda v: np.tile(np.array(a) * .20, 4))
def face(f):
    F = visage(f, HC, R, SKIN, MY, nose=(.0262, .0268, .034), jaw=(.146, .124, .134), cheeks=.055, eye=(.066, .012, .0355, .0405), iris="#371b0e", pupil=(.0272, .0312), brow="#8f8983", browth=.0132, blush="#e08f7a", lip="#bd7667", w=.036, lo=False, wing=0., old=1., rest=.17, lid="#cd9a80", bald=True, back=165, rs=(19, 32),
               more=[(g * .076, -.110, .078, .040, .034, .038, .06) for g in (1, -1)] + [(0, -.146, .086, .050, .032, .044, .05)])
    # (sixty years of laughing, and under it one of not saying something)
    F.line([(-.062, .114), (-.020, .121), (.022, .119), (.060, .111)], .0017, .24, sides=(1,), mv={"browL": ((0, .005), 1.8), "browR": ((0, .005), 1.8), "sad": ((0, .003), 1.6)}); F.line([(-.040, .134), (0, .138), (.044, .133)], .0015, .16, sides=(1,), mv={"browL": ((0, .004), 1.8), "browR": ((0, .004), 1.8)})
    for a, c in ((.022, .034), (.009, .011), (-.004, -.012)): F.line([(.106, a), (.119, (a + c) / 2 + .001), (.133, c)], .0017, .32, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})
    F.line([(.042, -.040), (.064, -.049), (.092, -.038)], .0018, .30); F.line([(.052, -.128), (.057, -.142), (.054, -.154)], .0018, .22); F.line([(-.016, -.134), (0, -.137), (.016, -.134)], .0017, .22, sides=(1,))
    return F
def build():
    men.HC = HC; men.J = J; f, b = Mesh(), Mesh(); tw = torsow(J); F = face(f); neck(b, J, SKIN, .054, s=lambda v: np.full(len(v), OWN)); hands(b, J, SKIN, None, fat=1.08)
    for g in (1, -1): Q = rot([0, 1, 0], -g * .34); V, T = ball(HC + [g * (R[0] + .006), -.024, .000], (.0135, .048, .034), 8, 5, Q); b.add(V, T, SKIN * [1, .89, .84], hd_, "all", .9, kind=SKINNY); V, T = ball(HC + [g * (R[0] + .012), -.020, .007], (.0115, .031, .020), 6, 4, Q); b.add(V, T, SKIN * [.92, .70, .62], hd_, "all", .8, kind=SKINNY)
    # his hair: all of it's still there
    lo = lambda a: np.interp(abs(a), [0, .40, .78, 1.04, 1.22, 1.36, 1.72, 1.95, 2.3, math.pi], [.142, .137, .122, .088, .060, .048, .042, -.026, -.070, -.084]); cap(b, F, lo, SNOW * .84, "all", .001, 24, 4, top=.0); swept(b, F)
    for P, q, c, k in (([(-.014, .150, .100, -.004), (-.036, .149, .124, .008), (-.062, .131, .140, .017), (-.082, .103, .148, .012), (-.080, .080, .148, .006)], .0215, 1.05, .4), ([(-.036, .147, .092, -.004), (-.062, .141, .117, .007), (-.090, .114, .130, .013), (-.104, .084, .130, .006)], .0185, .98, .9)): lock(b, F, P, q, SNOW * c, k, flat=.24, n=10, part="lock")          # (what has always come down in front)
    ax = rot([1, 0, 0], -.50); a = np.arange(20) * math.pi / 10; D = lambda t, e: nrm(ax @ np.array([math.sin(t) * math.sin(e), math.cos(e), math.cos(t) * math.sin(e)])); V, T = fix(*grid([[F.H.out(HC, D(t, e)[None])[0] + D(t, e) * o for t in a] for e, o in ((.47, .004), (.462, .0165), (.35, .0190), (.20, .0195), (.02, .0195))], True, False, True), HC); b.add(V, T, "#2a3348", hd_, "kippah", .7)
    # a shirt without a tie, the top button open; the cardigan, bought for somebody larger
    shape(b, J, SH, WHITE, PLAIN, "all", n=18, hem=False); b.S[-1][b.V[-1][:, 1] > 1.13, 0] = OWN; s = surfof(SH, (6, .4))
    for g in (1, -1): P = [[np.array([g * x, y, z]) for x, y, z in q] for q in (((.012, 1.206, .096), (.016, 1.172, .128), (.040, 1.122, .170)), ((.044, 1.240, .080), (.060, 1.204, .114), (.076, 1.146, .162)), ((.076, 1.246, .010), (.094, 1.216, .018), (.106, 1.184, .038)))]; V, T = fix(*grid(P, False), (0, 1.12, -.05)); b.add(V, T, WHITE * 1.05, {"chest": .8, "neck": .2}, "all", .9, s=lambda v: np.full(len(v), OWN))
    for y in (1.10, 1.02, .94): V, T = ball(s(y, 0, .003), (.0080, .0080, .004), 7, 3); b.add(V, T, "#d8cdb4", tw, "all", .3)
    cardigan(b, surfof(KR, (6, .9)), hangs(tw))
    trousers(b, J, [(-.06, .100, 0), (.10, .104, 0), (.30, .096, 0), (.50, .086, .002), (.75, .080, 0), (.93, .080, .004), (1.00, .084, .010), (1.03, .078, .012)], PANTS, CLOTH, "all", n=11); slippers(b, J, "#8a4a3c", "#d9c39c", L=.142, W=.055, H=.066, back=.050, heel=False, kind=FLUFF, n=12)
    return J, f.done(), b.done(), lambda p: {"all", "kippah", "lock"}, extras(J, HC, [.066, .012, .0355, .0405, MY], {"kippah": 1, "lock": 1})
ALSO = ({"all"},)
