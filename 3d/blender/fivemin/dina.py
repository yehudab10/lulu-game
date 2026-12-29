"""DINA, five, Lulu's little sister. The regular game's Dina (straight fringe, ponytail with a pink tie, pink top with short puffed sleeves, purple skirt, white shoes, a head too big for the rest
of her) with the family's eyes, a tooth missing, and hands for the kugel dish and the telephone. Only for Story Mode."""
from folk import *
SKIN, HAIR_, PINK, PURPLE = C("#ffd2b0"), C("#71503f"), C("#f48fb1"), C("#7e57c2")
J = dict(hips=(0, .553, 0), spine=(0, .650, 0), chest=(0, .775, 0), neck=(0, .905, .002), head=(0, .945, .006), hair=(0, 1.16, -.10), sh=(.140, .880, 0), up=.150, fo=.148, hs=.80, thigh=(.064, .553, 0), shin=(.064, .312, 0), foot=(.064, .066, -.010))
HC = np.array([0, 1.098, .008]); HR = np.array([.186, .184, .176]); MY = -.094
TIE = HC + np.array([0, .062, -.186]); LOCKS = {"hP": [TIE + [0, 0, -.012], TIE + [0, -.082, -.076], TIE + [0, -.215, -.082]]}
BONES = [("hP1", "head", LOCKS["hP"][0]), ("hP2", "hP1", LOCKS["hP"][1])]

def head():
    e = lambda x, y, z, a, b, d, k=.04: ("e", HC + [x, y, z], (a, b, d), k)
    return Head([e(0, .012, -.006, *(HR * [.97, .96, .96])), e(0, -.054, .024, .158, .108, .140, .09), e(.082, -.060, .078, .066, .052, .058, .07), e(-.082, -.060, .078, .066, .052, .058, .07), e(0, -.128, .076, .056, .036, .050, .08), e(0, -.036, .181, .0165, .0145, .0185, .012)])
def face(m):
    F = Face(head(), HC, SKIN, m); F.cheek = (.088, -.054, MY)
    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = np.tile(SKIN, (len(p), 1)); t = np.exp(-(x ** 2 / .014 ** 2 + (y + .037) ** 2 / .012 ** 2)) * S(.165, .185, z); return k * (1 - t[:, None] * .6) + C("#f28c78") * t[:, None] * .6
    F.head((0, -.10, 1.), paint, rings=20, seg=34, back=138)
    F.eyes(.070, .004, .0410, .0500, iris="#3a1f10", r=(.0385, .0465), rest=.10, low=.02, tilt=-.03, wing=.12, lashw=.0050, lash="#24140f", look=(.0080, .0095), bulge=.005, crease=.78, sq=.72, wide=.0, slant=1., glad=True)
    F.blush(.103, -.060, .035, .026, "#f77488", .9)
    F.brows([(.030, .066), (.060, .076), (.090, .072), (.110, .061)], .0046, "#5b3d30", up=.013, mad=(-.017, .004), sad=(.014, -.011), lift=.0058, off=.0022)
    F.mouth(MY, dict(w=.0270, c=.0050, tu=.0045, tl=.0062, bow=.30), lip="#dc5568", inside="#4a0f1a", teeth=.012, gap=(8, 11),
            smile=dict(w=.046, c=.0190, u=.0015, l=.0100, p=.7, tu=.0034, tl=.0046, o=.0015), laugh=dict(w=.049, c=.0215, u=.005, l=.036, p=.75, tu=.0034, tl=.0046, o=.0025), frown=dict(w=.0270, c=-.0130, dy=.003, tl=.0060), open=dict(w=.0260, u=.004, l=.0280, tu=.0040, tl=.0052), oo=dict(w=.0140, u=.0060, l=.0120, p=.5, tu=.0060, tl=.0070, o=.009, t=.3),
            ee=dict(w=.0400, c=.0050, u=.0050, l=.0130, p=.4, tu=.0036, tl=.0048), press=dict(w=.0240, c=-.0030, tu=.0020, tl=.0085, dy=.003, o=.003), smirk=dict(w=.0310, c=.0085, sk=.0095))
    return F
def hair(m):
    hd = {"head": 1.}; c = HC + [0, .010, -.006]; ax = nrm(TIE - c); R3 = HR * 1.045; lon = np.arange(30) * 2 * math.pi / 30
    # combed back tight to the tie: rows from there to the hairline
    def low(b): return math.radians(np.interp(math.degrees(abs(math.atan2(math.sin(b), math.cos(b)))), [0, 40, 62, 82, 100, 180], [40, 36, 12, -22, -40, -46]))
    P = []
    for t, k in ((0, .98), (.16, 1.0), (.36, 1.015), (.58, 1.03), (.80, 1.045), (.95, 1.04), (1.0, .955)):
        r = []
        for i, b in enumerate(lon): e = low(b); q = np.array([math.cos(e) * math.sin(b), math.sin(e), math.cos(e) * math.cos(b)]); d = nrm(ax * (1 - t) + q * t) if t < 1 else q; r.append(c + R3 * k * (1 + .012 * math.cos(i * 2.1) * S(.1, .7, t)) * d)
        P.append(r)
    X = np.array([1., 0, 0]); Y = nrm(np.cross(ax, X)); V, T = fix(*grid(P, True, True), c); m.add(V, T, lambda v, n: HAIR_ * (.80 + .28 * S(-.2, .9, n[:, 1]))[:, None], hd, "hair", 1., kind=HAIR, s=lambda v: np.arctan2((v - c) @ Y, (v - c) @ X) * .20)
    # the fringe: straight across, thick, a little too short (somebody at home cut it)
    nc, per = 8, 4; n = nc * per; ts = [0, .2, .45, .68, .86, .97, 1.]; P, K = [], []; sk = lambda y: math.sqrt(max(0, 1 - min(1, abs(y) / .200) ** 2.2))
    for t in ts:
        r = []
        for j in range(n + 1):
            u = j / n * 2 - 1; cl = min(nc - 1, j // per); f = 1. if j % per == 0 else abs((j / per % 1) - .5) * 2; end = .073 + .006 * math.sin(cl * 2.7) - .034 * S(.72, 1., abs(u)); y0 = .176 - .05 * u * u; y = y0 + (end - y0) * t + .010 * f ** 2 * S(.6, 1, t); a = u * (.62 + .46 * t ** .7); q = sk(y); o = .004 + .024 * math.sin(math.pi * min(1, t * .8 + .08)) - .007 * f ** 2 * S(.1, .7, t) - .008 * S(.9, 1, t); r.append(HC + [math.sin(a) * (HR[0] * 1.03 * q + o), y, math.cos(a) * (HR[2] * 1.03 * q + o)]); K.append((1.10 - .28 * f ** 2 * S(.1, .8, t)) * (1 - .10 * S(.8, 1, t)))
        P.append(r)
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (f * (V[T].mean(1) - HC)).sum() < 0 else T; SV = np.tile(np.linspace(0, .42, n + 1), len(ts)); m.add(V, T, np.array(K)[:, None] * HAIR_, hd, "hair", 1., kind=HAIR, s=lambda v: SV)
    Vi = np.array([(np.array(P[i][j]) - HC) * ([.93, 1, .93] if i == 3 else [1, 1, 1]) + HC for i in (3, 6) for j in range(n + 1)]); Vi, Ti = grid(Vi.reshape(2, -1, 3), False); f = np.cross(Vi[Ti[:, 1]] - Vi[Ti[:, 0]], Vi[Ti[:, 2]] - Vi[Ti[:, 0]]); Ti = Ti[:, ::-1] if (f * (Vi[Ti].mean(1) - HC)).sum() > 0 else Ti; m.add(Vi, Ti, HAIR_ * .45, hd, "hair", .4, kind=HAIR, s=lambda v: v[:, 0])
    # two wisps that never stay in
    for g in (1, -1): V, T = tube(bend([HC + [g * x, y, z] for x, y, z in ((.166, .055, .075), (.181, .000, .080), (.178, -.050, .088), (.166, -.086, .100))], 7), [(.006, .013), (.008, .016), (.008, .016), (.007, .013), (.006, .010), (.004, .007), (.002, .003)], 6, up=(1, 0, 0)); m.add(V, T, HAIR_ * .98, hd, "hair", .9, kind=HAIR, s=lambda v: v[:, 2] * 2)
    # the tie, the tail
    for q, r in ((.026, .0135), (.031, .0125)): o = TIE + ax * (.0 if q < .03 else .012); V, T = tube([o + (X * math.cos(a) + Y * math.sin(a)) * q * (1 + .09 * math.cos(a * 5)) for a in np.arange(17) * math.pi / 8], r, 6, up=ax, caps=(False, False)); m.add(V, T, "#ff4081", {"head": .7, "hP1": .3}, "hair", .6, kind=FLUFF)
    A_, B_, C_ = LOCKS["hP"]; path = bend([TIE - ax * .01, A_, (A_ + B_) / 2 + [0, .022, -.014], B_, (B_ + C_) / 2 + [0, 0, -.012], C_, C_ + [0, -.030, .026]], 13); W_ = lambda p: (lambda a, b: {"head": 1 - a, "hP1": a * (1 - b), "hP2": a * b})(float(S(.0, .035, np.linalg.norm(p - TIE) - .01)), float(S(B_[1] + .040, B_[1] - .050, p[1])))
    R = np.interp(np.linspace(0, 1, 13), [0, .08, .25, .5, .72, .9, 1], [.018, .023, .044, .054, .046, .026, .004]); V, T = tube(path, [(a * .92, a * 1.05) for a in R], 12, up=(1, 0, 0), shape=lambda q: 1 + .07 * math.cos(q * 4 + .6)); S0 = np.concatenate([np.tile(np.arange(12) * 2 * math.pi / 12 * .05, 13), [0, 0]]); m.add(V, T, lambda v, n: HAIR_ * (.84 + .24 * S(-.6, .8, n[:, 1] - n[:, 2] * .4))[:, None], W_, "hair", 1., kind=HAIR, s=lambda v: S0[:len(v)])
    for g in (1, -1): V, T = ball(HC + [g * .180, -.024, -.004], (.015, .033, .024), 7, 6); m.add(V, T, SKIN * [.99, .88, .85], hd, "all", kind=SKINNY)
TR = [(.655, .122, .112, .104, 0, .004), (.675, .126, .118, .106, 0, .004), (.74, .128, .126, .104, 0, .003), (.80, .130, .124, .102, 0, 0), (.85, .124, .106, .096, 0, 0), (.882, .102, .084, .082, 0, 0), (.902, .072, .066, .064, 0, 0)]
SR = [(.256, .206, .200, .200, 0, .035), (.264, .210, .204, .204, 0, .035), (.300, .203, .197, .197, 0, .032), (.345, .194, .187, .187, 0, .028), (.42, .178, .170, .170, 0, .020), (.52, .156, .146, .148, 0, .011), (.61, .134, .124, .124, 0, .004), (.655, .112, .103, .096, 0, 0), (.690, .108, .098, .092, 0, 0), (.697, .100, .092, .086, 0, 0)]
def clothes(m):
    tw = torsow(J); V, T = fix(*grid(shell(SR, 26, (7, .9)))); m.add(V, T, lambda v, n: PURPLE * (.86 + .16 * S(.25, .65, v[:, 1]))[:, None], tw, "all")
    V, T = fix(*grid(shell([SR[0], (.258, .194, .188, .188, 0, .035), (.36, .175, .17, .17, 0, .02)], 26, (7, .9)))); m.add(V, T[:, ::-1], PURPLE * .45, tw, "all")
    col = lambda v, n: PINK * (.90 + .12 * S(.66, .86, v[:, 1]))[:, None]; V, T = fix(*grid(shell(TR, 22, (6, .8)))); m.add(V, T, col, tw, "all")
    V, T = tube([(math.sin(a) * .068, .902 - .008 * max(0, math.cos(a)), .002 + math.cos(a) * .062) for a in np.arange(19) * math.pi / 9], .0070, 6, up=(0, 1, 0), caps=(False, False)); m.add(V, T, "#ffe3ec", {"chest": .8, "neck": .2}, "all")
    sleeves(m, J, col, [.026, .054, .064, .066, .060, .046], "all", to=.36, start=-.056, rings=7, n=11, cuff=(.018, .003, C("#ffe3ec")), lining="#8a3a55", wrinkle=0)
    sleeves(m, J, SKIN, [.034, .035, .036, .034, .030, .024, .020], "all", to=1.02, start=.070, rings=8, n=9, kind=SKINNY, lining=SKIN, ao=.3, wrinkle=0)
    V, T = tube([(0, .885, 0), (0, .925, .003), (0, .965, .008), (0, 1.0, .012)], [.062, .057, .057, .062], 10, caps=(False, False)); m.add(V, T, SKIN * [.98, .93, .90], lambda p: {"neck": 1 - float(S(.92, .98, p[1])), "head": float(S(.92, .98, p[1]))}, "all", kind=SKINNY)
    legs(m, J, SKIN * .985, [(.45, .044, 0), (.52, .043, .002), (.58, .040, .001), (.68, .040, -.005), (.80, .036, -.005), (.92, .029, -.001), (1.0, .028, 0)], n=9, kind=SKINNY)
    shoes(m, J, "#f4f2ee", "#d9d4cc", L=.096, W=.041, H=.054, open_=.2, back=.050, sock="#ffffff", sockh=.060)
    for s, g in (("L", 1), ("R", -1)):
        o = np.array(J["foot"]) * [1, 0, 1]
        for z, y in ((.042, .0535), (.056, .0475)): V, T = tube([o + [x, y - 2.2 * x * x * 4, z] for x in (-.020, 0, .020)], .0036, 5, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, "#ff8ab0", {"foot" + s: 1.}, "all", .3)
def things(m):
    """the kugel dish (the same one as Bubbe's: `bag`), full, or empty and washed; the telephone with the map on it (right hand): the road is a ring"""
    import bubbe; q = Mesh(); bubbe.things(q); a = q.T[0]; m.add(q.V[0], a, C("#c9ced6"), {"bag": 1.}, "dish", .8, N=q.N[0], kind=FOIL)
    G = C("#cfe3e6"); w = {"bag": 1.}; ring = lambda y, a, b: [[math.copysign(abs(math.sin(t)) ** .5, math.sin(t)) * a, y, math.copysign(abs(math.cos(t)) ** .5, math.cos(t)) * b] for t in np.arange(24) * math.pi / 12]
    V, T = fix(*grid([ring(0, .150, .100), ring(.006, .158, .108), ring(.056, .177, .127), ring(.060, .190, .140), ring(.066, .190, .140), ring(.067, .172, .122)], True, True, False), (0, .035, 0)); m.add(V, T, lambda v, n: G * (.80 + .22 * S(.0, .06, v[:, 1]))[:, None], w, "empty", .5, crease=30, kind=GLOSS)
    V, T = grid([ring(.067, .172, .122), ring(.012, .150, .100)], True, False, True); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; m.add(V, T, G * .86, w, "empty", .6, crease=30, kind=GLOSS)
    for i in range(5): V, T = ball((.10 * math.sin(i * 2.4 + 1), .0135, .06 * math.cos(i * 2.4 + 1)), (.008, .004, .006), 5, 3); m.add(V, T, "#b87a34", w, "empty", .3)
    h = np.array(J["sh"]) * [-1, 1, 1] + AD * [-1, 1, 1] * (J["up"] + J["fo"] + .070 * J["hs"]) + PN * [-1, 1, 1] * .017; X, Y, up = AD * [-1, 1, 1], PN * [-1, 1, 1], np.array([0, 0, 1.]); o = h + X * .050 + Y * .013; up, X = X, up; w = {"propR": 1.}          # (its back in her palm, the screen looks where the palm looks)
    def slab(a, b, c0, c1, col, kind, k=.86): V, T = fix(*grid([[o + X * math.copysign(abs(math.cos(t)) ** .35, math.cos(t)) * a * z + up * math.copysign(abs(math.sin(t)) ** .35, math.sin(t)) * b * z + Y * y for t in np.arange(16) * math.pi / 8] for z, y in ((k, c0), (1, c0 + .002), (1, c1 - .002), (k, c1))], True, True, True), o + Y * (c0 + c1) / 2); m.add(V, T, col, w, "phone", .4, crease=40, kind=kind)
    slab(.043, .082, -.005, .005, "#2a2a32", GLOSS); slab(.038, .074, .0045, .0062, "#4f9a6c", EYE, .97)
    a = np.arange(21) * math.pi / 10; pt = lambda r, t, y: o + X * math.cos(t) * r + up * math.sin(t) * r * 1.25 + Y * y
    for r0, r1, y, k in ((.017, .034, .0068, "#8a4c12"), (.0195, .0315, .0074, "#f0a63c")): V, T = grid([[pt(r0, t, y) for t in a], [pt(r1, t, y) for t in a]], False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m.add(V, T if (f @ Y).sum() > 0 else T[:, ::-1], k, w, "phone", 0, kind=EYE)
    V, T = ball(pt(.0255, -.9, .0085), .0062, 7, 4); m.add(V, T, "#e91e63", w, "phone", 0, kind=EYE)
def build():
    f, b = Mesh(), Mesh(); face(f); hair(b); clothes(b); hands(b, J, SKIN, None, "all", fat=1.05); things(b)
    base = {"all", "hair"}
    return J, f.done(), b.done(), lambda p: {p} if p in ("dish", "empty", "phone") else base, {"wear": {"hair": 1}, "up": J["up"], "fo": J["fo"], "hs": J["hs"], "headc": HC.tolist(), "face": [.070, .004, .041, .050, MY], "locks": {n: [np.round(p, 4).tolist() for p in q] for n, q in LOCKS.items()}}
