"""THE BUBBY ON THE BENCH ("Mine since 1994"). The regular game's town_mw_bubby: a long grey sheitel with a thick fringe, round horn glasses, a mauve sweater, a pale scarf, a dark skirt, brown shoes.
Her face is long and clever, and it shows less than she knows. A wide yellow umbrella (left hand, propL), a handbag that stands on the other half of the bench (the bone `bag`: its origin is where one takes it).
Nothing on her is red: the only red thing there is the hydrant."""
from youth import *
SKIN, HAIR_, TOP, SKIRT, HOSE, SCARF, HORN, BAG, SUN = C("#efbf9c"), C("#a5a2a8"), C("#94709a"), C("#45444f"), C("#3b3843"), C("#b9cbd3"), C("#7d5424"), C("#b98a52"), C("#f5b516")
J = dict(hips=(0, .735, -.004), spine=(0, .820, -.008), chest=(0, .925, -.010), neck=(0, 1.064, .000), head=(0, 1.108, .012), hair=(0, 1.38, -.05), sh=(.140, 1.006, -.006), up=.176, fo=.172, hs=.88, thigh=(.072, .715, 0), shin=(.067, .398, .006), foot=(.065, .080, -.018))
HC = np.array([0, 1.276, .028]); MY = -.112

# ───────────── her face ─────────────
def face(m):
    c = HC; e = lambda x, y, z, a, b, d, k=.03: ("e", c + [x, y, z], (a, b, d), k)
    H = Head([e(0, .018, -.006, .172, .186, .170), e(0, -.078, .026, .122, .114, .124, .08), e(.086, -.046, .078, .058, .046, .056, .05), e(-.086, -.046, .078, .058, .046, .056, .05), e(0, -.168, .084, .042, .034, .040, .07), e(0, -.186, .040, .070, .040, .058, .11),
              e(0, -.010, .166, .0135, .036, .020, .025), e(0, -.046, .184, .0225, .0225, .030, .020), e(.019, -.053, .172, .0125, .0115, .014, .012), e(-.019, -.053, .172, .0125, .0115, .014, .012)])
    F = Face(H, HC, SKIN, m); F.cheek = (.088, -.052, MY)
    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = np.tile(SKIN, (len(p), 1)); f = S(0, .06, z); b = np.exp(-((x - .094) ** 2 / .032 ** 2 + (y + .056) ** 2 / .025 ** 2)) * f; k = k * (1 - b[:, None] * .58) + C("#e58a84") * b[:, None] * .58
        t = np.exp(-(x ** 2 / .021 ** 2 + (y + .050) ** 2 / .020 ** 2)) * S(.175, .195, z); k = k * (1 - t[:, None] * .38) + C("#e2917c") * t[:, None] * .38
        u = np.exp(-((x - .066) ** 2 / .030 ** 2 + (y + .030) ** 2 / .012 ** 2)) * f; return k * (1 - u[:, None] * np.array([.10, .17, .13]))          # (tired under the eyes)
    F.head((0, -.10, 1.), paint, rings=19, seg=32, back=128)
    F.eyes(.065, .014, .0360, .0385, iris="#5f7c86", r=(.0262, .0290), rest=.33, low=.11, lid="#dba88a", shadow="#c08f7e", tilt=-.12, wing=.06, lashw=.0044, lash="#3a302f", look=(.0105, .010), old=1., slant=1., glad=True, wide=-.02)
    F.brows([(.026, .074), (.052, .084), (.080, .078), (.106, .055)], .0058, "#87828a", up=.017, mad=(-.018, .004), sad=(.017, -.012))
    F.mouth(MY, dict(w=.041, c=.0030, tu=.0046, tl=.0060, bow=.35), lip="#ad6468", inside="#40151a", teeth=.011, smile=dict(w=.054, c=.0195, tu=.0040, tl=.0052, dy=-.002, o=.002), frown=dict(w=.037, c=-.013, dy=.001), open=dict(w=.036, u=.006, l=.026, p=.55, t=.8), oo=dict(w=.018, u=.0060, l=.0080, p=.5, o=.007, tu=.006, tl=.007), ee=dict(w=.046, u=.005, l=.007, c=.006, p=.4), press=dict(w=.034, tu=.0020, tl=.0025, c=-.003, o=-.002), laugh=dict(w=.056, c=.023, u=.004, l=.034, p=.5, dy=.004, t=1.1, o=.005), smirk=dict(w=.044, c=.006, sk=.0085))
    F.line([(.034, -.056), (.058, -.082), (.064, -.116)], .0021, .5, mv={"smile": ((.010, .004), 1.5), "laugh": ((.012, .005), 1.7), "press": ((0, 0), 1.25)})
    F.line([(.044, -.040), (.064, -.046), (.086, -.034)], .0015, .42); F.line([(.046, -.126), (.050, -.140), (.046, -.152)], .0014, .32, mv={"frown": ((0, 0), 1.8), "press": ((0, 0), 1.5)})
    for a, b in ((.026, .038), (.012, .014), (-.002, -.010)): F.line([(.104, a), (.115, (a + b) / 2 + .001), (.127, b)], .0014, .4, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})
    for g in (1, -1): F.line([(g * .009, .056), (g * .008, .068), (g * .010, .078)], .0013, .26, sides=(1,), mv={"mad": ((0, 0), 2.), "sad": ((0, .003), 1.8)})
    return F
def glasses(m, F):
    """round ones, of horn, a size too big"""
    w = {"head": 1.}; X, Y, R_ = .069, .010, .0555; a = np.append(np.arange(18), 0) * math.pi / 9; z0 = F.at([X], [Y])[0][2] + .021
    for g in (1, -1):
        L = np.array([[g * (X + R_ * math.sin(t)), HC[1] + Y + R_ * .97 * math.cos(t), z0 - .55 * max(0, abs(X + R_ * math.sin(t)) - .05) ** 1.35] for t in a]); k = np.array([g * X, HC[1] + Y, z0]); d = nrm(np.gradient(np.vstack([L[-2:-1], L, L[1:2]]), axis=0))[1:-1]; P = []
        for p, q in zip(L[:-1], d[:-1]): u = nrm(np.cross(q, [0, 0, 1])); P.append([p + u * math.cos(b) * .0072 + np.array([0, 0, 1]) * math.sin(b) * .0062 for b in np.arange(5) * 2 * math.pi / 5])
        V, T = grid(np.array(P + [P[0]])); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); mid = V[T].mean(1); r = nrm((mid - k) * [1, 1, 0]) * R_ + k; T = T[:, ::-1] if (f * (mid - r)).sum() < 0 else T; m.add(V, T, lambda v, n: HORN * (.80 + .5 * S(-.05, .05, v[:, 1] - k[1]))[:, None], w, "all", .25, kind=GLOSS)
        s = L[int(np.argmax(L[:, 0] * g))]; V, T = tube([s + [0, .008, -.002], s + [g * .028, .010, -.050], [g * .178, HC[1] + .016, .035]], [(.0062, .0048)] * 3, 5); m.add(V, T, HORN, w, "all", .4, kind=GLOSS)
    V, T = tube(bend([(-.014, HC[1] + .018, z0 + .001), (0, HC[1] + .026, z0 + .006), (.014, HC[1] + .018, z0 + .001)], 5), .0062, 6, up=(0, 1, 0)); m.add(V, T, HORN, w, "all", .25, kind=GLOSS)
def sheitel(m, F):
    """down to her shoulders, turned under, and a fringe one could rest a book on"""
    hd = {"head": 1.}; c = HC; cap(m, F, lambda a: np.interp(abs(a), [0, .7, 1.0, 1.3, math.pi], [.110, .098, .050, -.020, -.040]), HAIR_, "hair", .022, 26, 5, top=.014)
    A0 = 1.02; A = np.linspace(A0, 2 * math.pi - A0, 29); rows = [(.100, .176, .172, .172), (.030, .201, .190, .196), (-.030, .209, .192, .206), (-.090, .214, .192, .210), (-.145, .214, .188, .206), (-.190, .203, .176, .190), (-.216, .180, .156, .164), (-.212, .156, .138, .142)]; P = []
    for i, (y, rx, f, b) in enumerate(rows):
        t = i / (len(rows) - 1); r = []
        for j, a in enumerate(A): k = 1 + .017 * math.cos(j * math.pi / 2) * S(.0, .35, t) + .008 * math.cos(j * 1.3 + 1); s, q = math.sin(a), math.cos(a); r.append(c + [s * rx * k, y + .010 * math.cos(j * math.pi / 4 + .6) * S(.4, 1, t), q * (f if q > 0 else b) * k - .012 * S(.2, .8, t)])
        P.append(r)
    V, T = grid(np.array(P), False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); mid = (V[T].mean(1) - c) * [1, 0, 1]; T = T if (f * mid).sum() > 0 else T[:, ::-1]; st = lambda v: np.arctan2(v[:, 0] - c[0], v[:, 2] - c[2]) * .20
    m.add(V, T, lambda v, n: HAIR_ * (.82 + .24 * S(-.21, .02, v[:, 1] - c[1]) + .10 * S(.2, 1, n[:, 1]))[:, None], hd, "hair", 1., kind=HAIR, s=st); V, T = grid(np.array(P)[[0, 2, 4, 7]][:, ::2], False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - c) * [1, 0, 1]).sum() > 0 else T[:, ::-1]; V2 = (V - c) * [.90, 1, .90] + c; m.add(V2, T[:, ::-1], HAIR_ * .42, hd, "hair", .8, kind=HAIR, s=st)
    for g in (1, -1):          # (the soft roll that frames her face, down to her jaw)
        curl(m, [c + [g * .118, .142, .070], c + [g * .160, .085, .098], c + [g * .175, .030, .104], c + [g * .180, -.040, .098], c + [g * .183, -.120, .082], c + [g * .170, -.186, .070], c + [g * .148, -.212, .060]], [.010, .020, .025, .027, .028, .025, .010], HAIR_ * 1.04, hd, "hair", 7, 10)
    top = lambda x, y, z, o: F.H.out(c, nrm(np.array([[x, y, z]])))[0] + nrm([x, y, z]) * o          # (the fringe: from the crown forward, over, and under)
    for i, (x0, x1) in enumerate(((.075, .150), (.060, .098), (.040, .046), (.020, -.008), (.000, -.062), (-.030, -.112), (-.058, -.146))):          # (brushed a little to her right, each strand over the next)
        q = min(1, abs(x1) / .152); y = -.030 * q ** 2.2; P = [top(x0, .170, .045, .010), top(x0 * .5 + x1 * .5, .160, .100, .026), top(x1 * .86, .122 + y * .5, .140, .034), top(x1 * .97, .092 + y, .150 - .035 * q, .032), top(x1, .070 + y, .150 - .040 * q, .019), top(x1 * .98, .068 + y, .150 - .040 * q, .002)]
        V, T = tube(bend(P, 8), [(.005, .022), (.011, .032), (.015, .036), (.016, .037), (.016, .036), (.014, .033), (.009, .027), (.003, .014)], 7, up=(0, .5, 1)); m.add(V, T, HAIR_ * (1.05 + .035 * (i % 2)), hd, "hair", .7, kind=HAIR, s=lambda v, i=i: v[:, 0] * 1.0 + i * .02)

# ───────────── what she has on ─────────────
FO = (7, .5)
SK = [(.292, .232, .216, .222, 0, .034), (.304, .236, .220, .226, 0, .034), (.345, .232, .216, .222, 0, .032), (.390, .228, .212, .218, 0, .030), (.435, .224, .209, .214, 0, .027), (.52, .216, .203, .206, 0, .022), (.60, .208, .196, .198, -.002, .014), (.68, .200, .188, .190, -.004, .008), (.76, .184, .170, .176, -.006, .003), (.83, .166, .152, .156, -.008, 0)]
TR = [(.688, .204, .192, .196, -.004, .006), (.698, .212, .200, .204, -.004, .006), (.728, .211, .199, .203, -.005, .005), (.740, .202, .190, .194, -.005, .008), (.80, .188, .180, .176, -.007, .010), (.86, .182, .184, .164, -.008, .005), (.915, .184, .186, .156, -.010, 0), (.965, .176, .164, .148, -.010, 0), (1.005, .156, .130, .134, -.010, 0), (1.038, .122, .100, .110, -.006, 0), (1.062, .088, .076, .086, -.002, 0), (1.078, .066, .060, .066, .002, 0)]
def clothes(m):
    tw = torsow(J); V, T = fix(*grid(shell(SK, 26, FO))); m.add(V, T, lambda v, n: SKIRT * (.86 + .18 * S(.28, .8, v[:, 1]))[:, None], tw, "all"); hem_in(m, SK, FO, SKIRT * .5, tw, n=26)
    col = lambda v, n: TOP * (.88 + .14 * S(.66, 1.0, v[:, 1]))[:, None]; f2 = (6, .8); V, T = fix(*grid(shell(TR, 24, f2))); m.add(V, T, col, tw, "all", kind=WOOL); s = surfof(TR, f2)
    sleeves(m, J, col, [.036, .062, .064, .059, .056, .054, .052, .048], "all", to=.97, n=10, start=-.040, cuff=(.034, .006, TOP * .84), kind=WOOL, lining="#4a3350")
    for i in range(9): a = (i - 4) * .185; V, T = ball(s(1.000 - .050 * math.cos(a * 1.6), a, .006), .0108, 6, 4); m.add(V, T, "#f3ede2", {"chest": 1.}, "all", .4, kind=GLOSS)          # (pearls; from Zabar's, she says)
    n = 16; V, T = tube([(math.sin(a) * .086, 1.078 + .010 * math.cos(a * 3) - .012 * max(0, math.cos(a)), .004 + math.cos(a) * .082) for a in np.arange(n + 1) * 2 * math.pi / n], [(.021 + .003 * math.cos(i * 2.1), .026) for i in range(n)] + [(.024, .026)], 6, up=(0, 1, 0), caps=(False, False)); cw = {"chest": .65, "neck": .35}; m.add(V, T, SCARF, cw, "all", .9, kind=PLAIN)
    k = np.array([.052, 1.052, .088]); V, T = ball(k, (.024, .022, .018), 8, 5); m.add(V, T, SCARF * 1.03, cw, "all", .8)
    for dx, L in ((.026, .135), (-.012, .105)): p = [k + [0, -.008, -.004], s(1.000, .36 + dx * 3, .011), s(1.052 - L, .34 + dx * 5, .008)]; V, T = tube(bend(p, 5), [(.008, .012), (.007, .021), (.006, .026), (.005, .029), (.003, .030)], 6, up=(0, 0, 1)); m.add(V, T, SCARF * .97, {"chest": 1.}, "all", .8)
    legs(m, J, HOSE, [(.36, .056, 0), (.50, .050, .002), (.60, .051, -.006), (.70, .051, -.008), (.82, .042, -.005), (.92, .034, -.001), (1.03, .034, .002)], n=8); shoes(m, J, "#6a4630", "#3a261b", L=.122, W=.048, H=.060, open_=.22, back=.054, n=13)
    for g, q in ((1, "L"), (-1, "R")):          # (laced up; flat, she has walked enough)
        o = np.array(J["foot"]) * [1, 0, 1]
        for y, z in ((.057, .052), (.062, .034)): V, T = tube([o + [-.018, y - .003, z], o + [0, y + .003, z + .003], o + [.018, y - .003, z]], .0034, 4, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, "#c9ab86", {"foot" + q: 1.}, "all", .3)

# ───────────── what she has with her ─────────────
BH = .262          # (from where one takes it down to where it stands)
def handbag(m):
    """tan leather, a gold clasp, two handles that stand up by themselves. Older than most of the street"""
    w = {"bag": 1.}; P = []
    for y, x, z in ((0, .116, .046), (.006, .124, .053), (.060, .127, .055), (.115, .118, .044), (.150, .106, .026), (.158, .102, .018)): P.append([(math.copysign(abs(math.sin(t)) ** .45, math.sin(t)) * x, y - BH, math.copysign(abs(math.cos(t)) ** .6, math.cos(t)) * z) for t in np.arange(16) * math.pi / 8])
    V, T = grid(P, True, True, True); V, T = fix(V, T, (0, .08 - BH, 0)); m.add(V, T, lambda v, n: BAG * (.82 + .26 * S(0, .15, v[:, 1] + BH))[:, None], w, "bag", .7, kind=GLOSS)
    V, T = tube([(-.106, .158 - BH, 0), (0, .163 - BH, 0), (.106, .158 - BH, 0)], [(.007, .015)] * 3, 8, up=(0, 1, 0)); m.add(V, T, "#d9b45a", w, "bag", .5, kind=GOLD)
    for g in (1, -1):
        V, T = ball((g * .010, .174 - BH, .004 * g), .0105, 6, 5); m.add(V, T, "#d9b45a", w, "bag", .4, kind=GOLD); z = g * .012; V, T = tube(bend([(-.062, .140 - BH, z * 2), (-.060, .195 - BH, z * 1.6), (-.036, .250 - BH, z), (0, BH - BH, z * .8), (.036, .250 - BH, z), (.060, .195 - BH, z * 1.6), (.062, .140 - BH, z * 2)], 9), .0068, 5, up=(0, 0, 1)); m.add(V, T, BAG * .62, w, "bag", .5, kind=GLOSS)
def umbrella(m):
    """against the sun: wide, warm yellow, eight ribs. One finds the bench by it"""
    h = np.array(J["sh"]) + AD * (J["up"] + J["fo"] + .075 * J["hs"]) + PN * .020; w = {"propL": 1.}; up = np.array([0, 0, 1.]); Q = lambda x, y, z: h + AD * x + PN * y + up * z; a = np.arange(16) * math.pi / 8
    V, T = tube([Q(0, 0, z) for z in (-.10, .35, .80)], .0070, 6, up=(1, 0, 0)); m.add(V, T, "#e8dcc0", w, "umbrella", .5, kind=GLOSS); V, T = tube([Q(0, 0, z) for z in (-.17, -.165, -.08, .05, .06)], [.008, .0135, .0125, .0125, .008], 8, up=(1, 0, 0)); m.add(V, T, "#8a5a2c", w, "umbrella", .5, kind=GLOSS); V, T = ball(Q(0, 0, .820), (.009, .009, .030), 6, 4); m.add(V, T, "#8a5a2c", w, "umbrella", kind=GLOSS); R = []
    for r, z in ((.015, .795), (.17, .778), (.34, .725), (.48, .640), (.585, .530)): R.append([Q(math.cos(t) * r * k, math.sin(t) * r * k, z + q) for i, t in enumerate(a) for k, q in [((1, 0) if i % 2 == 0 else (.945 if r > .3 else .985, .014 * (r / .585) ** 2))]])
    V, T = grid(R, True, True); T = fix(V, T, Q(0, 0, .2))[1]; V2 = V[T].reshape(-1, 3); T2 = np.arange(len(V2)).reshape(-1, 3); mid = V[T].mean(1); p = np.floor(np.arctan2((mid - h) @ PN, (mid - h) @ AD) / (2 * math.pi) * 8 + 8.001).astype(int) % 2; k = np.repeat(np.where((p == 0)[:, None], SUN, SUN * [1., .90, .80]), 3, 0)
    m.add(V2, T2, k, w, "umbrella", .3, crease=12); m.add(V2, T2[:, ::-1], np.minimum(1, k * [1.05, 1.02, 1.0]), w, "umbrella", 0, crease=12, kind=EYE)          # (the sun comes through)
def build():
    f, b = Mesh(), Mesh(); F = face(f); neck(b, J, SKIN, .046); ears(b, HC, SKIN, .172); glasses(b, F); sheitel(b, F); clothes(b); hands(b, J, SKIN, None, fat=1.0); handbag(b); umbrella(b)
    return J, f.done(), b.done(), lambda p: {p} if p in ("bag", "umbrella") else {"all", "hair"}, extras(J, HC, [float(q) for q in F.eye] + [MY], {"hair": 1, "bag": 1, "umbrella": 1})
