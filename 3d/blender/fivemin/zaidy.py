"""ZAIDY (Mendel), 84 (chapter 6). He drove the last car, and said five minutes. He was a big young man; his cardigan still is. White hair that won't lie down, the front of it as it was at twenty; brows darker than it; Lulu's eyes.
The cardigan's sleeve, his skin and his hair are the ones over the back of the chair in 4.8 (bubbes.js). One of its buttons is off Bubbe's coat. Parts: kippah."""
import men
from wedding import *
SKIN = C("#e8b592"); J = dict(hips=(0, .765, 0), spine=(0, .900, 0), chest=(0, 1.060, 0), neck=(0, 1.222, .012), head=(0, 1.272, .024), hair=(0, 1.53, -.02), sh=(.170, 1.180, .002), up=.196, fo=.198, hs=1.08, thigh=(.078, .752, 0), shin=(.075, .415, .002), foot=(.073, .078, -.010))
HC = np.array([0, 1.434, .036]); R = (.168, .186, .168); MY = -.104; WHITE, SNOW, BROWN, PANTS = C("#f5efe0"), C("#efeff2"), C("#7a5a3c"), C("#4c4a50"); hd_ = {"head": 1.}
SH = [(.740, .172, .172, .158, 0, .003), (.86, .176, .186, .158, .006, 0), (.98, .174, .180, .150, .004, 0), (1.09, .176, .152, .144, 0, 0), (1.160, .160, .120, .126, 0, 0), (1.206, .094, .078, .086, .004, 0), (1.238, .068, .062, .066, .010, 0)]
KR = [(.590, .220, .216, .206, 0, .016), (.604, .224, .220, .210, 0, .016), (.72, .210, .216, .196, .003, .008), (.86, .200, .212, .182, .006, .002), (.98, .200, .206, .176, .003, 0), (1.09, .206, .176, .168, 0, 0), (1.156, .188, .140, .148, 0, 0), (1.196, .122, .100, .108, .004, 0), (1.218, .088, .080, .088, .008, 0)]
def lock(b, F, P, r, col, k=0., off=.010, flat=.42, n=8):
    """a strand of hair lying on his head: points (x, y, z, how far off it)"""
    Q = [F.H.out(HC, nrm(np.array([[x, y, z]])))[0] + nrm([x, y, z]) * (off + o) for x, y, z, o in P]; t = np.linspace(0, 1, n); w = r * (np.sin(np.clip(t * .94 + .05, 0, 1) * math.pi) ** .55 * .92 + .08) * (1 - .25 * t)
    V, T = tube(bend(Q, n), [(q * flat, q) for q in w], 6, up=nrm(np.array(P[len(P) // 2][:3]))); b.add(V, T, C(col), hd_, "all", .75, kind=HAIR, s=lambda v: (np.arange(len(v)) % 6) * .021 + k)
def swept(b, F):
    """all of it combed back with his hand: one sheet from the edge of his forehead over the crown to the nape, in waves, thirteen strands that end where they like"""
    n, m = 61, 13; P = []; U = np.linspace(-1, 1, n)
    for j in range(m):
        t = j / (m - 1); r = []
        for i, u in enumerate(U):
            a = u * 1.30; y0 = np.interp(abs(a), [0, .40, .78, 1.04, 1.30], [.132, .126, .110, .076, .034]); d0 = nrm([math.sin(a) * .160, y0, math.cos(a) * .160]); q = math.pi - abs(u) * .98; w = 1 + math.sin(i * 1.7) * .035 + math.sin(i * .61 + 1) * .030; d1 = nrm([math.sin(q) * np.sign(u) * .16, -.088 + .010 * abs(u), math.cos(q) * .16])
            o = math.acos(float(np.clip(d0 @ d1, -1, 1))); tt = t * (1 + (w - 1) * t); d = nrm((math.sin((1 - tt) * o) * d0 + math.sin(tt * o) * d1) / math.sin(o) + np.array([0, .30, 0]) * math.sin(t * math.pi) * (1 - u * u))
            ph = u * 5.5 * math.pi + (.8 - .7 * abs(u)) * math.sin(t * 5.2 + u * 1.5) + .5 * math.sin(u * 9); clump = 1 - (1 - abs(math.cos(ph)) ** .8) * (1 - .55 * u * u); up = S(0, .10, t) * (1 - .82 * S(.72, 1, t)); quiff = .026 * math.exp(-((t - .13) / .11) ** 2) * (1 - .45 * abs(u) ** 2); r.append(F.H.out(HC, d[None])[0] + d * (.002 + up * (.008 + .013 * clump) + quiff * (.55 + .45 * clump) + .004 * math.sin(t * 17 + u * 5) * up))
        P.append(r)
    V, T = grid(P, False); c = HC + [0, 0, -.01]; f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - c)).sum() > 0 else T[:, ::-1]
    k = np.tile(np.linspace(0, 1, n), m); b.add(V, T, lambda v, q: SNOW * (.92 + .16 * S(-.1, .9, q[:, 1]))[:, None], hd_, "all", 1., kind=HAIR, s=lambda v: k * 1.7)
def face(f):
    F = visage(f, HC, R, SKIN, MY, nose=(.0262, .0268, .034), jaw=(.146, .124, .134), cheeks=.055, eye=(.066, .012, .0355, .0405), iris="#371b0e", pupil=(.0272, .0312), brow="#8f8983", browth=.0132, blush="#e08f7a", lip="#bd7667", w=.036, lo=False, wing=0., old=1., rest=.17, lid="#cd9a80", bald=True, back=165, rs=(19, 32),
               more=[(g * .076, -.110, .078, .040, .034, .038, .06) for g in (1, -1)] + [(0, -.146, .086, .050, .032, .044, .05)])
    # (sixty years of laughing, and under it one of not saying something)
    F.line([(-.062, .114), (-.020, .121), (.022, .119), (.060, .111)], .0017, .24, sides=(1,), mv={"browL": ((0, .005), 1.8), "browR": ((0, .005), 1.8), "sad": ((0, .003), 1.6)}); F.line([(-.040, .134), (0, .138), (.044, .133)], .0015, .16, sides=(1,), mv={"browL": ((0, .004), 1.8), "browR": ((0, .004), 1.8)})
    for a, c in ((.022, .034), (.009, .011), (-.004, -.012)): F.line([(.106, a), (.119, (a + c) / 2 + .001), (.133, c)], .0017, .32, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})
    F.line([(.042, -.040), (.064, -.049), (.092, -.038)], .0018, .30); F.line([(.052, -.128), (.057, -.142), (.054, -.154)], .0018, .22); F.line([(-.016, -.134), (0, -.137), (.016, -.134)], .0017, .22, sides=(1,))
    return F
def build():
    men.HC = HC; men.J = J; f, b = Mesh(), Mesh(); tw = torsow(J); F = face(f); neck(b, J, SKIN, .054); hands(b, J, SKIN, None, fat=1.08)
    for g in (1, -1): Q = rot([0, 1, 0], -g * .34); V, T = ball(HC + [g * (R[0] + .006), -.024, .000], (.0135, .048, .034), 8, 5, Q); b.add(V, T, SKIN * [1, .89, .84], hd_, "all", .9, kind=SKINNY); V, T = ball(HC + [g * (R[0] + .012), -.020, .007], (.0115, .031, .020), 6, 4, Q); b.add(V, T, SKIN * [.92, .70, .62], hd_, "all", .8, kind=SKINNY)
    # his hair: all of it's still there
    lo = lambda a: np.interp(abs(a), [0, .40, .78, 1.04, 1.22, 1.36, 1.72, 1.95, 2.3, math.pi], [.128, .122, .104, .062, .026, .030, .040, -.030, -.080, -.096]); cap(b, F, lo, SNOW * .84, "all", .006, 26, 4, top=.004); swept(b, F)
    for P, q, c, k in (([(-.014, .150, .104, .005), (-.036, .149, .126, .030), (-.062, .131, .140, .032), (-.082, .103, .148, .016), (-.080, .080, .148, .010)], .0215, 1.05, .4), ([(-.036, .147, .096, .005), (-.062, .141, .119, .028), (-.090, .114, .130, .022), (-.104, .084, .130, .009)], .0185, .98, .9)): lock(b, F, P, q, SNOW * c, k, flat=.30, n=10)          # (what has always come down in front)
    ax = rot([1, 0, 0], -.50); a = np.arange(20) * math.pi / 10; D = lambda t, e: nrm(ax @ np.array([math.sin(t) * math.sin(e), math.cos(e), math.cos(t) * math.sin(e)])); V, T = fix(*grid([[F.H.out(HC, D(t, e)[None])[0] + D(t, e) * o for t in a] for e, o in ((.46, .008), (.45, .025), (.35, .031), (.20, .033), (.02, .033))], True, False, True), HC); b.add(V, T, "#2a3348", hd_, "kippah", .7)
    # a shirt without a tie, the top button open; the cardigan, bought for somebody larger
    shape(b, J, SH, WHITE, PLAIN, "all", n=18, hem=False); s = surfof(SH, (6, .4))
    for g in (1, -1): P = [[np.array([g * x, y, z]) for x, y, z in q] for q in (((.012, 1.206, .096), (.016, 1.172, .128), (.040, 1.122, .170)), ((.044, 1.240, .080), (.060, 1.204, .114), (.076, 1.146, .162)), ((.076, 1.246, .010), (.094, 1.216, .018), (.106, 1.184, .038)))]; V, T = fix(*grid(P, False), (0, 1.12, -.05)); b.add(V, T, WHITE * 1.05, {"chest": .8, "neck": .2}, "all", .7)
    for y in (1.10, 1.02, .94): V, T = ball(s(y, 0, .003), (.0080, .0080, .004), 7, 3); b.add(V, T, "#d8cdb4", tw, "all", .3)
    zero = lambda v: np.zeros(len(v)); shape(b, J, KR, BROWN, WOOL, "all", gap=.27, folds=(6, .9), n=24, s=zero, dark=.50); k = surfof(KR, (6, .9)); sleeves(b, J, BROWN, [.028, .063, .067, .064, .062, .060, .061], "all", to=1.00, start=-.030, n=14, cuff=(.050, .010, BROWN * .80), kind=WOOL, lining=BROWN * .45, wrinkle=.0050)
    ys, e, w = (.596, .72, .86, .98, 1.075, 1.140, 1.190, 1.222), (.27, .26, .26, .28, .40, .66, 1.12, 1.9), (.017, .017, .018, .024, .034, .038, .036, .032)
    for g in (1, -1): V, T = tube([k(y, g * a, .006 + .006 * (q > .03)) for y, a, q in zip(ys, e, w)] + [k(1.216, g * 2.45, .016), k(1.212, g * 3.12, .016)], [(.008, q) for q in w] + [(.011, .034), (.011, .034)], 7, up=(0, .3, 1)); b.add(V, T, BROWN * .80, tw, "all", .7, kind=WOOL)          # (one long collar, right round)
    for i, y in enumerate((.66, .76, .86, .96)): V, T = ball(k(y, .265, .016), (.0145, .0145, .007), 8, 3); b.add(V, T, "#6a2c3a" if i == 2 else "#3a2414", tw, "all", .3, kind=GLOSS)
    for g in (1, -1): V, T = fix(*grid([[k(y, g * a, o) for a in (.52, .68, .86, 1.02)] for y, o in ((.625, .004), (.636, .012), (.724, .016), (.736, .020), (.742, .003))], False), (0, .7, 0)); b.add(V, T, BROWN * .90, tw, "all", .7, kind=WOOL)
    trousers(b, J, [(-.06, .100, 0), (.10, .104, 0), (.30, .096, 0), (.50, .086, .002), (.75, .080, 0), (.93, .080, .004), (1.00, .084, .010), (1.03, .078, .012)], PANTS, CLOTH, "all", n=11); slippers(b, J, "#8a4a3c", "#d9c39c", L=.142, W=.055, H=.066, back=.050, heel=False, kind=FLUFF, n=12)
    return J, f.done(), b.done(), lambda p: {"all", "kippah"}, extras(J, HC, [.066, .012, .0355, .0405, MY], {"kippah": 1})
ALSO = ({"all"},)
