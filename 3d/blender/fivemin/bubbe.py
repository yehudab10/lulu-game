"""BUBBE (Ettie), 84. Round, quick, never without something in her hands. A flowered housecoat, an apron, fluffy slippers, the gold glasses; and the earrings, which aren't hers.
Three things she can have on or hold: house + apron, coat (over the housecoat, still in slippers), and a dish, an umbrella, the telephone."""
from folk import *
SKIN, GREY, ROBE, APRON, PLUM = C("#f0b892"), C("#c3bfc4"), C("#7b4a9c"), C("#f6ead0"), C("#6d2f4a")
J = dict(hips=(0, .610, -.005), spine=(0, .690, -.008), chest=(0, .800, -.008), neck=(0, .945, .004), head=(0, .985, .012), hair=(0, 1.26, -.05), sh=(.150, .880, -.004), up=.165, fo=.160, hs=.90, thigh=(.078, .585, 0), shin=(.072, .325, .008), foot=(.070, .078, -.018))
HC = np.array([0, 1.145, .030]); MY = -.092

def head():
    c = HC; e = lambda x, y, z, a, b, d, k=.03: ("e", c + [x, y, z], (a, b, d), k)
    return Head([e(0, .016, -.004, .186, .182, .176), e(0, -.070, .030, .150, .108, .134, .07), e(.090, -.052, .078, .074, .058, .066, .05), e(-.090, -.052, .078, .074, .058, .066, .05), e(0, -.150, .092, .050, .034, .042, .07), e(0, -.176, .050, .092, .044, .070, .11),
                 e(0, -.036, .184, .027, .0235, .025, .022), e(.021, -.041, .172, .0145, .0125, .015, .012), e(-.021, -.041, .172, .0145, .0125, .015, .012)])
def paint(p, n):
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = np.tile(SKIN, (len(p), 1)); f = S(0, .06, z); b = np.exp(-((x - .098) ** 2 / .036 ** 2 + (y + .054) ** 2 / .029 ** 2)) * f; k = k * (1 - b[:, None] * .72) + C("#ee7a6c") * b[:, None] * .72
    t = np.exp(-(x ** 2 / .024 ** 2 + (y + .036) ** 2 / .022 ** 2)) * S(.17, .19, z); return k * (1 - t[:, None] * .45) + C("#ea8a72") * t[:, None] * .45
def face(m):
    H = head(); F = Face(H, HC, SKIN, m); F.cheek = (.092, -.050, MY)
    F.head((0, -.10, 1.), paint, rings=20, back=140)
    F.near = True
    F.eyes(.067, .018, .0375, .0415, iris="#6b3d1e", r=(.0270, .0300), rest=.13, low=.10, tilt=-.05, wing=.10, lashw=.0050, old=1., look=(.0110, .011))
    F.brows([(.030, .072), (.055, .087), (.082, .085), (.108, .066)], .0062, "#8d8489", up=.018, mad=(-.020, .003), sad=(.017, -.011))
    F.mouth(MY, dict(w=.040, c=.0060, tu=.0055, tl=.0068, bow=.3), lip="#c4525a", teeth=.011, smile=dict(w=.057, c=.0270, tu=.0048, tl=.0060, dy=-.003, o=.0025), frown=dict(w=.036, c=-.013, dy=.001), open=dict(w=.038, u=.007, l=.028, p=.55, t=.8), oo=dict(w=.018, u=.0060, l=.0080, p=.5, o=.007, tu=.007, tl=.008), ee=dict(w=.046, u=.006, l=.007, c=.009, p=.4), press=dict(w=.029, tu=.0024, tl=.0028, c=-.002, o=-.002), laugh=dict(w=.060, c=.027, u=.004, l=.040, p=.5, dy=.004, t=1.2, o=.006), smirk=dict(w=.044, c=.010, sk=.0085))
    F.line([(.040, -.044), (.066, -.068), (.072, -.098)], .0020, .5, mv={"smile": ((.010, .004), 1.5), "laugh": ((.012, .005), 1.7), "press": ((0, 0), 1.25)})
    F.line([(.046, -.040), (.068, -.047), (.092, -.036)], .0015, .35)
    for a, b in ((.024, .036), (.010, .012), (-.004, -.010)): F.line([(.108, a), (.120, (a + b) / 2 + .001), (.133, b)], .0015, .4, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})
    F.line([(-.044, .120), (0, .126), (.044, .120)], .0014, .28, sides=(1,), mv={"browL": ((0, .006), 1.9), "browR": ((0, .006), 1.9), "sad": ((0, .004), 1.6)})
    F.line([(-.017, MY - .040), (-.006, MY - .036), (.004, MY - .041)], .0002, .45, sides=(1,), mv={"chin": ((0, .006), 8.)}); F.line([(.001, MY - .051), (.012, MY - .047), (.021, MY - .053)], .0002, .45, sides=(1,), mv={"chin": ((0, .006), 8.)})
    F.line([(-.030, .104), (-.012, .112), (.002, .108)], .0002, .4, sides=(1, -1), mv={"ache": ((0, .004), 6.)})
    return F
def hair(m):
    hd = {"head": 1.}; c = HC + [0, .018, -.014]; R3 = np.array([.202, .198, .194]); lon = np.arange(24) * 2 * math.pi / 24
    def low(b): b = abs(math.atan2(math.sin(b), math.cos(b))); return math.radians(np.interp(math.degrees(b), [0, 30, 56, 76, 92, 180], [47, 44, 30, -10, -30, -50]))
    top = nrm([0, .80, -.60]); P = []          # (combed back to the bun, in soft waves)
    for t, k in ((.0, 1), (.2, 1.0), (.42, 1.02), (.64, 1.035), (.84, 1.045), (.97, 1.03), (1.0, .95)):
        r = []
        for i, b in enumerate(lon): e = low(b); q = np.array([math.cos(e) * math.sin(b), math.sin(e), math.cos(e) * math.cos(b)]); d = nrm(top * (1 - t) + q * t) if t < 1 else q; w = 1 + .020 * math.cos(i * math.pi / 2 + 1.) * S(.1, .7, t); r.append(c + R3 * k * w * d)
        P.append(r)
    V, T = fix(*grid(P, True, True), c); m.add(V, T, lambda v, n: GREY * (.80 + .28 * S(-.2, .9, n[:, 1]))[:, None], hd, "hair", 1., kind=HAIR, s=lambda v: np.arctan2((v - c)[:, 0], (v - c)[:, 1] + (v - c)[:, 2] * .8) * .24)
    o = c + top * [.0, .215, .215]; X = np.array([1., 0, 0]); Y = nrm(np.cross(top, X)); P = []          # (the bun: a coil)
    for q, h in ((.080, -.030), (.096, .006), (.093, .040), (.068, .066), (.040, .072), (.012, .062)): P.append([o + top * h + (X * math.cos(a) + Y * math.sin(a)) * q * (1 + .035 * math.cos(3 * a + h * 40)) for a in np.arange(14) * 2 * math.pi / 14])
    V, T = fix(*grid(P, True, False, True), o); m.add(V, T, GREY * 1.02, {"head": .55, "hair": .45}, "hair", 1., kind=HAIR, s=lambda v: np.linalg.norm(v - o - np.outer((v - o) @ top, top), axis=1) * 1.6 + np.arctan2((v - o) @ Y, (v - o) @ X) * .012 + (v - o) @ top)
    V, T = tube([o + top * .012 + X * .125 + Y * .02, o + top * .036, o + top * .058 - X * .125 - Y * .02], .0062, 6); m.add(V, T, "#7a4a24", {"head": .55, "hair": .45}, "hair", .6, kind=GLOSS)          # (a pencil in it)
def wisps(m):
    hd = {"head": 1.}
    for g in (1, -1): V, T = tube(bend([(g * .172, 1.215, .070), (g * .196, 1.165, .066), (g * .190, 1.120, .072), (g * .199, 1.095, .060)], 7), [.014, .015, .013, .011, .009, .007, .004], 6); m.add(V, T, GREY * .98, hd, "hair", .9, kind=HAIR, s=lambda v: v[:, 0] * 2)
def glasses(m, F):
    w = {"head": 1.}; gold = C("#e2ae3a"); a = np.arange(18) * 2 * math.pi / 18; z0 = F.at([.067], [.018])[0][2] + .020
    for g in (1, -1):
        L = np.array([[g * (.069 + .056 * math.sin(t)), HC[1] + .014 + .053 * math.cos(t), z0 - .55 * max(0, abs(.069 + .056 * math.sin(t)) - .05) ** 1.35] for t in np.append(a, 0)]); d = nrm(np.gradient(L, axis=0)); P = []
        for p, q in zip(L[:-1], d[:-1]): u = nrm(np.cross(q, [0, 0, 1])); P.append([p + (u * math.cos(b) + np.array([0, 0, 1]) * math.sin(b)) * .0048 for b in np.arange(5) * 2 * math.pi / 5])
        V, T = grid(np.array(P + [P[0]])); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = np.array([g * .069, HC[1] + .014, z0]); o = V[T].mean(1) - k; r = nrm(o * [1, 1, 0]) * .0545 + k; T = T[:, ::-1] if (f * (V[T].mean(1) - r)).sum() < 0 else T; m.add(V, T, gold, w, "all", .25, kind=GOLD)
        s = L[int(np.argmax(L[:, 0] * g))]; V, T = tube([s + [0, .006, -.002], s + [g * .034, .008, -.050], [g * .192, HC[1] + .016, .035]], .0042, 5); m.add(V, T, gold, w, "all", .4, kind=GOLD)
    V, T = tube(bend([(-.016, HC[1] + .020, z0 + .001), (0, HC[1] + .028, z0 + .006), (.016, HC[1] + .020, z0 + .001)], 5), .0045, 5, up=(0, 1, 0)); m.add(V, T, gold, w, "all", .25, kind=GOLD)
def ears(m):
    for g in (1, -1): V, T = ball(HC + [g * .190, -.022, .006], (.017, .036, .024), 8, 6); m.add(V, T, SKIN * [.99, .88, .85], {"head": 1.}, "ears", kind=SKINNY); earring(m, HC + [g * .204, -.058, .016], g, part="earringL" if g > 0 else "ears")
def earring(m, o, g, k=1., drop=None, part="all"):
    """a gold flower and a red drop at the point o. (Mirel's. mirel62.py has the same ones.) k: how big, drop: the bone the drop hangs on"""
    w = {"head": 1.}; d = w if drop is None else {drop: 1.}; V, T = ball(o, np.array([.0095, .0155, .0155]) * k, 8, 5); m.add(V, T, "#f0bc45", w, part, .3, kind=GOLD); V, T = ball(o + np.array([g * .008, 0, .002]) * k, .0065 * k, 6, 4); m.add(V, T, "#d5142c", w, part, .2, kind=GLOSS)
    V, T = tube([o + np.array([g * .003, -.012, 0]) * k, o + np.array([g * .004, -.024, 0]) * k], .0032 * k, 5); m.add(V, T, "#f0bc45", d, part, .3, kind=GOLD); V, T = ball(o + np.array([g * .004, -.042, 0]) * k, np.array([.0125, .0195, .0125]) * k, 8, 6, warp=lambda p: p * np.stack([1 - .35 * (p[..., 1] / (.0195 * k)), np.ones_like(p[..., 1]), 1 - .35 * (p[..., 1] / (.0195 * k))], -1)); m.add(V, T, "#d5142c", d, part, .2, kind=GLOSS)
ROWS = [(.215, .236, .222, .220, -.006, .014), (.226, .240, .226, .224, -.006, .015), (.32, .232, .222, .220, -.004, .010), (.42, .228, .224, .216, -.002, .005), (.52, .226, .230, .210, .000, .002), (.60, .220, .226, .202, .000, 0), (.67, .206, .208, .188, -.002, 0), (.74, .196, .200, .176, -.004, 0), (.80, .194, .204, .168, -.004, 0), (.86, .180, .178, .156, -.006, 0), (.905, .152, .128, .132, -.006, 0), (.935, .106, .086, .096, -.002, 0), (.955, .074, .062, .068, .002, 0)]
ROWS = ROWS[:2] + [(y,) + tuple(float(np.interp(y, [q[0] for q in ROWS], [q[i] for q in ROWS])) for i in range(1, 6)) for y in (.262, .30, .34, .385)] + ROWS[3:]          # (close together where it bends over her knees)
def house(m):
    tw = torsow(J); n = 26; fo = (6, .9); robe = lambda v, k: ROBE * (.88 + .14 * S(.2, .9, v[:, 1]))[:, None]; V, T = fix(*grid(shell(ROWS, n, fo))); m.add(V, T, robe, tw, "house", kind=FLOWERS); s = surfof(ROWS, fo)
    V, T = fix(*grid(shell([(.215, .236, .222, .220, -.006, .014), (.217, .220, .206, .204, -.006, .014), (.33, .205, .196, .194, -.004, .01)], n, fo))); m.add(V, T[:, ::-1], ROBE * .45, tw, "house")
    sleeves(m, J, robe, [.060, .072, .066, .062, .066, .068], "puff*", to=.70, n=13, cuff=(.030, .008, C("#ecd9ee")), kind=FLOWERS, ck2=PLAIN, lining="#57336f")
    # a white collar with round ends
    for g in (1, -1): P = [[(lambda r, y, a: np.array([math.sin(a) * r * 1.12, y, .0 + math.cos(a) * r]))(r, y - .020 * S(1.2, 0, a), g * a) for r, y in ((.062, .955), (.074, .972), (.104, .950), (.118, .930))] for a in (.10, .35, .8, 1.4, 2.0, 2.6, math.pi)]; V, T = fix(*grid(P, False), (0, .90, 0)); m.add(V, T, "#f3e6f2", {"chest": .8, "neck": .2}, "collar")
    # the apron: a bib, a skirt with a ruffle, a pocket, a bow behind
    ys = [.262, .30, .34, .385, .42, .52, .60, .655]; sheet(m, s, ys, [[a * (1.02 - .10 * i / 7) for a in (-1.12, -.8, -.4, 0, .4, .8, 1.12)] for i in range(8)], .021, lambda v, k: APRON * (.93 + .09 * S(.2, .8, v[:, 1]))[:, None], tw, "apron")
    a = np.linspace(-1.16, 1.16, 27); P = [[s(y, q, o + .009 * math.cos(i * math.pi) * k) for i, q in enumerate(a)] for y, o, k in ((.268, .020, .1), (.246, .020, .6), (.222, .026, 1.0))]; V, T = fix(*grid(P, False), (0, .3, -.1)); m.add(V, T, lambda v, k: C("#fffaf0") * .98, tw, "apron", .8)
    sheet(m, s, [.645, .72, .80, .862], [[-.86, -.4, 0, .4, .86], [-.74, -.36, 0, .36, .74], [-.62, -.3, 0, .3, .62], [-.56, -.28, 0, .28, .56]], .015, APRON, tw, "apron")
    q = np.linspace(-math.pi, math.pi, 25)[:-1]; P = [[s(y, z, o) for z in q] for y, o in ((.625, .008), (.628, .021), (.662, .021), (.666, .008))]; V, T = fix(*grid(P), (0, .645, 0)); m.add(V, T, C("#d8577c"), tw, "apron", .8)
    sheet(m, s, [.42, .46, .515, .522], [-.36, -.18, 0, .18, .36], .029, C("#fffaf0") * .97, tw, "apron")
    for g in (1, -1):
        V, T = tube(bend([s(.862, g * .54, .012), s(.915, g * .62, .012), np.array([g * .070, .962, -.030]), np.array([0, .965, -.075])], 7), [(.004, .013)] * 7, 6, up=(0, 1, .4)); m.add(V, T, C("#d8577c"), {"chest": 1.}, "apron", .8)
        b = s(.645, math.pi, .018); V, T = ball(b + [g * .048, .006, -.008], (.046, .024, .013), 8, 5, rot([0, 0, 1], g * .3)); m.add(V, T, C("#d8577c"), {"hips": .5, "spine": .5}, "apron", .9)
        V, T = tube([b, b + [g * .020, -.07, -.004], b + [g * .036, -.15, -.006]], [(.004, .010), (.004, .017), (.003, .020)], 6, up=(0, 0, 1)); m.add(V, T, C("#d8577c") * .92, {"hips": .6, "skB1": .4}, "apron", .9)
def coat(m):
    tw = torsow(J); fo = (6, .9); rows = [(max(.300, y) if i < 2 else y, a + .016, f + .016, b + .016, z, fd) for i, (y, a, f, b, z, fd) in enumerate(ROWS)]; rows[0] = (.300, .250, .240, .236, -.005, .024); rows[1] = (.310, .254, .244, .240, -.005, .026); rows[2] = (.36, .250, .240, .236, -.004, .020); rows = rows[:3] + [(y,) + tuple(float(np.interp(y, [q[0] for q in rows], [q[i] for q in rows])) for i in range(1, 6)) for y in (.40, .44, .48, .515, .55, .585, .62)] + rows[-6:]; rows[-1] = (.962, .084, .072, .080, .002, 0); rows[-2] = (.938, .120, .100, .110, -.002, 0); s = surfof(rows, fo); col = lambda v, k: PLUM * (.86 + .16 * S(.2, .9, v[:, 1]))[:, None]
    V, T = fix(*grid(shell(rows, 26, fo))); m.add(V, T, col, tw, "coat", kind=WOOL); sleeves(m, J, col, [.064, .076, .070, .066, .066, .064, .066], "sleeve*", to=.99, cuff=(.040, .010, PLUM * .8), kind=WOOL)
    ys = np.linspace(.304, .885, 8); E = [[s(y, a, o) for a, o in ((.24, -.003), (.225, .009), (.16, .011), (.05, .009), (-.10, .003))] for y in ys]; V, T = fix(*grid(E, False), (0, .6, -.3)); m.add(V, T, lambda v, k: col(v, k) * 1.06, tw, "coat", kind=WOOL)
    for y in (.835, .715, .595, .475): p = s(y, .06, .013); button(m, p, nrm(p * [1, 0, 1]), .024, ("#2a1016", "#4a1c28", "#6a2c3a", "#381420", "#42182a"), tw(p), "coat", 9)
    for g in (1, -1): sheet(m, s, [.500, .508, .560, .568], [g * q for q in (.60, .75, .93, 1.08)], .014, PLUM * .8, tw, "coat", kind=WOOL)
    P = []          # (a round collar, a little fur on it)
    for a in np.linspace(-2.7, 2.7, 17): a += math.pi; x, z = math.sin(a), math.cos(a); f = S(-.2, 1, z); P.append([np.array([x * r * 1.12, y - .030 * f, .002 + z * r * (1 + .1 * f)]) for r, y in ((.074, .952), (.082, .990), (.100, 1.000), (.122, .984), (.134, .955), (.126, .932), (.104, .930))])
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; m.add(V, T, "#4b3a35", {"chest": .8, "neck": .2}, "coat", kind=FLUFF)
def rest(m):
    V, T = tube([(0, .93, .0), (0, .97, .006), (0, 1.02, .014), (0, 1.06, .02)], [.060, .058, .064, .075], 10, caps=(False, False)); m.add(V, T, SKIN * .95, lambda p: {"neck": 1 - float(S(.95, 1.02, p[1])), "head": float(S(.95, 1.02, p[1]))}, "neck", kind=SKINNY)
    sleeves(m, J, SKIN, [.044, .044, .043, .042, .040, .036, .028, .020], "puff*", to=1.02, start=J["up"] * .7, rings=7, n=8, kind=SKINNY, lining=SKIN, ao=.25)
    hose = C("#c99872"); legs(m, J, lambda v, n: np.where((v[:, 1] > .20)[:, None], SKIN * .97, hose), [(.30, .064, 0), (.52, .056, 0), (.60, .057, -.006), (.68, .058, -.008), (.735, .054, -.006), (.75, .061, -.006), (.775, .062, -.006), (.79, .052, -.005), (.88, .042, -.002), (.96, .036, 0), (1.03, .036, .002)], start=.3, n=9)
    pink = C("#f08fb0")
    for s, g in (("L", 1), ("R", -1)):
        w = {"foot" + s: 1.}; o = np.array(J["foot"]) * [1, 0, 1]; V, T = tube([o + [0, .078, 0], o + [0, .052, .020], o + [0, .040, .070]], [(.036, .034), (.034, .034), (.024, .032)], 8, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, hose, w, "all")
        a = np.arange(14) * 2 * math.pi / 14; P = [[o + [math.sin(t) * .047 * k * (1 + .12 * math.cos(t)), y, .040 + math.cos(t) * .098 * k] for t in a] for k, y in ((.93, .0), (1.0, .006), (1.0, .018), (.95, .022))]; V, T = fix(*grid(P, True, True, True), o + [0, .012, .04]); V, T = side(V, T, g); m.add(V, T, "#b9566f", w, "all", .7)
        V, T = ball(o + [0, .026, .082], (.052, .046, .066), 12, 8, warp=lambda p: np.where(p[..., 1:2] < -.008, p * [1, 0, 1] + [0, -.008, 0], p) * (1 + .05 * np.sin(p[..., :1] * 190) * np.sin(p[..., 2:] * 170 + 1))); V, T = side(V, T, g); m.add(V, T, pink, w, "all", .8, kind=FLUFF)
        V, T = ball(o + [0, .074, .090], .025, 8, 6, warp=lambda p: p * (1 + .10 * np.sin(p[..., :1] * 420) * np.cos(p[..., 1:2] * 390))); V, T = side(V, T, g); m.add(V, T, "#fff2f5", w, "all", .8, kind=FLUFF)
def things(m):
    """a dish (on the bone `bag`, its middle at the bottom), an umbrella (right hand), the telephone (left hand)"""
    w = {"bag": 1.}; P = []
    for y, a, b in ((.0, .150, .100), (.006, .158, .108), (.052, .176, .126), (.062, .188, .138), (.070, .186, .136), (.076, .165, .115), (.088, .090, .060)):
        P.append([[math.copysign(abs(math.sin(t)) ** .5, math.sin(t)) * a * (1 + .012 * math.sin(i * 7.)), y + (.004 * math.sin(i * 5.3) if y > .06 else 0), math.copysign(abs(math.cos(t)) ** .5, math.cos(t)) * b * (1 + .012 * math.sin(i * 7.))] for i, t in enumerate(np.arange(24) * math.pi / 12)])
    V, T = fix(*grid(P, True, True, True), (0, .04, 0)); m.add(V, T, C("#c9ced6"), w, "dish", .8, crease=28, kind=FOIL)
    h = np.array(J["sh"]) * [-1, 1, 1] + AD * [-1, 1, 1] * (J["up"] + J["fo"] + .075 * J["hs"]) - PN * [-1, 1, 1] * -.020; w = {"propR": 1.}; up = np.array([0, 0, 1.]); a = np.arange(16) * math.pi / 8; X, Y = AD * [-1, 1, 1], PN * [-1, 1, 1]; Q = lambda x, y, z: h + X * x + Y * y + up * z          # (along the thumb: the stick)
    V, T = tube([Q(0, 0, z) for z in (-.10, .30, .62)], .0065, 6, up=(1, 0, 0)); m.add(V, T, "#3a3a40", w, "umbrella", .5, kind=GLOSS); V, T = tube(bend([Q(0, 0, -.02), Q(0, 0, -.11), Q(.012, 0, -.150), Q(.040, 0, -.158), Q(.058, 0, -.130)], 8), .0125, 7, up=(0, 1, 0)); m.add(V, T, "#8a5a2c", w, "umbrella", .5, kind=GLOSS)
    R = []
    for r, z in ((.03, .60), (.20, .565), (.36, .495), (.49, .385)): R.append([Q(math.cos(t) * r * (1 if i % 2 == 0 else .93 if r > .3 else .98), math.sin(t) * r * (1 if i % 2 == 0 else .93 if r > .3 else .98), z + (0 if i % 2 == 0 else .010 if r > .3 else 0)) for i, t in enumerate(a)])
    V, T = grid(R, True, True); T = fix(V, T, Q(0, 0, .2))[1]; pan = lambda v, n: np.where((np.floor((np.arctan2((v - h) @ Y, (v - h) @ X) / (2 * math.pi) * 8 + 8.01)).astype(int) % 2 == 0)[:, None], C("#b8252f"), C("#efe2c6"))
    V2 = V[T].reshape(-1, 3); T2 = np.arange(len(V2)).reshape(-1, 3); mid = V[T].mean(1); k = np.repeat(pan(mid, None), 3, 0); m.add(V2, T2, k, w, "umbrella", .6); m.add(V2, T2[:, ::-1], k * .55, w, "umbrella", .3); V, T = ball(Q(0, 0, .625), (.008, .008, .022), 6, 4); m.add(V, T, "#3a3a40", w, "umbrella")
    h = np.array(J["sh"]) + AD * (J["up"] + J["fo"] + .070 * J["hs"]) + PN * .022; w = {"propL": 1.}; Q = lambda x, y, z: h + AD * x + PN * y + up * z; V, T = tube([Q(0, .004, -.075), Q(0, .010, -.055), Q(0, 0, -.03), Q(0, -.002, .03), Q(0, .010, .055), Q(0, .004, .075)], [(.010, .024), (.019, .026), (.012, .020), (.012, .020), (.019, .026), (.010, .024)], 8, up=PN); m.add(V, T, "#e9d9b2", w, "phone", .7, kind=GLOSS)
TUCK = (-.150, .440, .200); BONES = [("tuck", "skF1", TUCK)]
def tucked(m):
    """where her right hand can take hold of the coat and lift it (the bone `tuck`; at rest it changes nothing): the cloth round that point comes along, less and less, and hangs from it"""
    for i in np.unique(m.T[np.isin(m.P, ("coat", "house"))]):
        d = m.V[i] - np.array(TUCK); k = .94 * math.exp(-(d[0] / .125) ** 2 - (d[2] / .16) ** 2) * float(S(.70, .47, m.V[i][1]))
        if k > .02: m.W[i] = {**{n: q * (1 - k) for n, q in m.W[i].items()}, "tuck": k}
    return m
def build():
    f, b = Mesh(), Mesh(); F = face(f); hair(b); wisps(b); glasses(b, F); ears(b); rest(b); house(b); coat(b); hands(b, J, SKIN, None, fat=1.12); things(b)
    up = {"all", "hair", "neck", "ears", "earringL"}; in_, out_ = up | {"house", "puffL", "puffR", "collar", "apron"}, up | {"coat", "sleeveL", "sleeveR", "house"}
    return J, f.done(), tucked(b.done()), lambda p: out_ if p in ("coat", "sleeveL", "sleeveR") else {p} if p in ("dish", "umbrella", "phone") else in_, {"wear": {"hair": 1, "neck": 1, "ears": 1, "earringL": 1, "collar": 1, "house": 1, "puffL": 1, "puffR": 1, "indoors": 1, "apron": 1}, "up": J["up"], "fo": J["fo"], "hs": J["hs"], "headc": HC.tolist(), "face": [float(q) for q in F.eye] + [MY]}
