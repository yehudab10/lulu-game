"""MALKA, THE METER MAID (chapter 3: "That's a hydrant, sweetheart."). The regular game's: a blue shirt, darker blue trousers. Fifty-something, in no hurry; she has heard every excuse there is and isn't unkind about it.
A cap with a white top, so one sees from far who's coming; a ticket pad (left hand, propL) and a pen on a string (right hand, propR). Her shoes come first, past a camera on the ground: black, flat, thick soles, laced."""
from youth import *
SKIN, HAIR_, SHIRT, PANTS = C("#e6ae88"), C("#5d4334"), C("#1565C0"), C("#0D47A1")
J = dict(hips=(0, .815, -.004), spine=(0, .930, -.006), chest=(0, 1.075, -.006), neck=(0, 1.232, .000), head=(0, 1.282, .008), hair=(0, 1.52, -.03), sh=(.164, 1.186, -.004), up=.192, fo=.192, hs=.96, thigh=(.086, .795, 0), shin=(.080, .432, .004), foot=(.077, .084, -.012))
HC = np.array([0, 1.450, .016]); R = (.172, .184, .170); MY = -.106; X = R[0]
SR = [(.800, .196, .176, .188, -.004, .004), (.812, .198, .178, .190, -.004, .004), (.88, .190, .182, .172, -.006, .004), (.96, .180, .180, .158, -.008, .003), (1.04, .184, .190, .152, -.010, 0), (1.10, .182, .182, .148, -.010, 0), (1.160, .164, .148, .138, -.010, 0), (1.206, .124, .106, .114, -.006, 0), (1.232, .084, .076, .084, -.002, 0), (1.252, .062, .058, .064, .002, 0)]
HR = [(.690, .150, .080, .110, -.004, 0), (.745, .182, .140, .168, -.004, 0), (.806, .187, .168, .182, -.004, 0), (.838, .184, .170, .176, -.004, 0)]
def hair(m, F):
    """down to her jaw and turned under; grey where it starts"""
    hd = {"head": 1.}; c = HC; col = lambda v, n: (HAIR_ * (.80 + .30 * S(-.14, .06, v[:, 1] - c[1]))[:, None]) * (1 - (g := (.50 * np.exp(-((np.abs(v[:, 0]) - .15) / .035) ** 2) * S(.02, .09, v[:, 2] - c[2]))[:, None])) + C("#b9b2aa") * g
    cap(m, F, lambda a: np.interp(abs(a), [0, .7, 1.0, 1.3, math.pi], [.100, .090, .040, -.030, -.060]), HAIR_, "all", .008, 20, 3)
    A0 = 1.06; A = np.linspace(A0, 2 * math.pi - A0, 25); rows = [(.090, .180, .168, .176), (.030, .198, .178, .194), (-.030, .206, .182, .203), (-.080, .208, .182, .203), (-.118, .200, .172, .192), (-.140, .178, .154, .168), (-.134, .152, .136, .144)]; P = []
    for i, (y, rx, f, b) in enumerate(rows):
        t = i / (len(rows) - 1); r = []
        for j, a in enumerate(A): k = 1 + .020 * math.cos(j * math.pi / 2.2) * S(.0, .35, t); s, q = math.sin(a), math.cos(a); r.append(c + [s * rx * k, y + .012 * math.cos(j * math.pi / 3 + .6) * S(.4, 1, t), q * (f if q > 0 else b) * k - .010 * S(.2, .8, t)])
        P.append(r)
    st = lambda v: np.arctan2(v[:, 0] - c[0], v[:, 2] - c[2]) * .20; P = np.array(P)
    for Q, k, o in ((P, 1, 1), (P[[0, 3, 6]][:, ::2], .91, -1)):
        V, T = grid(Q, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - c) * [1, 0, 1]).sum() * o > 0 else T[:, ::-1]; V = (V - c) * [k, 1, k] + c; m.add(V, T, col if o > 0 else HAIR_ * .42, hd, "all", .85, kind=HAIR, s=st)
    for g in (1, -1): curl(m, [c + [g * .125, .100, .085], c + [g * .158, .050, .096], c + [g * .172, -.010, .094], c + [g * .178, -.070, .080], c + [g * .170, -.116, .066], c + [g * .146, -.130, .060]], [.010, .021, .025, .026, .024, .010], HAIR_ * 1.05, hd, "all", 7, 8)
def hat(m):
    """a peaked cap: a dark band, a shiny peak, a white top that stands out all round; a small shield without a word on it"""
    w = {"head": 1.}; ax = rot([1, 0, 0], -.10); o = HC + [0, .094, -.006]; Q = lambda p: (ax @ np.asarray(p, float).T).T + o; n = 24; A = np.arange(n) * 2 * math.pi / n; ring = lambda r, y, lift=0.: [Q([math.sin(a) * r * 1.02, y + lift * math.cos(a), math.cos(a) * r]) for a in A]
    V, T = fix(*grid([ring(.186, -.006), ring(.192, -.004), ring(.194, .036), ring(.192, .042)]), Q([0, .02, 0])); m.add(V, T, "#0a2c66", w, "cap", .6, kind=WOOL)
    V, T = fix(*grid([ring(.192, .040), ring(.214, .058, .010), ring(.230, .080, .016), ring(.230, .092, .016), ring(.210, .106, .014), ring(.140, .122, .008), ring(.006, .124)], True, False, True), Q([0, .05, 0])); m.add(V, T, "#f1efe8", w, "cap", .4)
    V, T = tube(np.array(ring(.1955, .008) + [ring(.1955, .008)[0]])[[*range(17, 24), *range(0, 8)]], .0055, 5, up=(0, 1, 0)); m.add(V, T, "#d9b45a", w, "cap", .3, kind=GOLD)
    P = [[Q([math.sin(a) * (.190 + d) * (1.02 - .10 * d / .07), .000 - .32 * d - 5.0 * d * d - .012 * (a / 1.1) ** 2 * (1 + d * 6), math.cos(a) * (.190 + d * 1.05)]) for a in np.linspace(-1.12, 1.12, 17)] for d in (0, .030, .056, .066)]
    k = [1 - (abs(a) / 1.12) ** 4 for a in np.linspace(-1.12, 1.12, 17)]; P = np.array([[P[0][j] + (P[i][j] - P[0][j]) * k[j] for j in range(17)] for i in range(4)]); V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; m.add(V, T, "#15171c", w, "cap", .3, kind=GLOSS); m.add(V - [0, .004, 0], T[:, ::-1], "#2b2d33", w, "cap", .8)
    p = Q([0, .034, .197]); V, T = ball(p, (.019, .023, .008), 10, 6); V[:, 0] = p[0] + (V[:, 0] - p[0]) * (1 - .5 * S(.004, -.023, V[:, 1] - p[1])); m.add(V, T, "#dcb75e", w, "cap", .3, kind=GOLD); V, T = ball(p + [0, .002, .0065], (.0085, .0095, .005), 7, 4); m.add(V, T, "#1c5aa8", w, "cap", .3, kind=GLOSS)
def things(m):
    """the pad: a stiff cover folded back, slips, a clip. The pen"""
    g = [1, 1, 1]; h = np.array(J["sh"]) + AD * (J["up"] + J["fo"] + .080 * J["hs"]); w = {"propL": 1.}; Q = lambda x, y, z: h + AD * x + TH * y + PN * z
    def slab(x0, x1, y, z0, z1, col, kind=PLAIN, part="pad", ao=.4): V, T = grid([[Q(x, b, z) for x, b in ((x0, -y), (x1, -y), (x1, y), (x0, y))] for z in (z0, z1)], True, True, True); V, T = fix(V, T, Q((x0 + x1) / 2, 0, (z0 + z1) / 2)); m.add(V, T, col, w, part, ao, crease=20, kind=kind)
    slab(-.075, .095, .052, .016, .021, "#23324f"); slab(-.070, .090, .048, .0205, .031, "#f6f3e8"); slab(-.080, -.052, .054, .015, .035, "#8b2f2a", GLOSS); slab(-.040, .070, .036, .0310, .0316, "#f3d5d0")
    for i, (x, a, b) in enumerate(((-.030, -.030, .030), (-.012, -.030, .012), (.004, -.030, .026), (.020, -.030, .002), (.052, -.004, .030))): slab(x, x + .0035, (b - a) / 2, .0314, .0320, "#59657d")
    g = np.array([-1, 1, 1]); h = np.array(J["sh"]) * g + AD * g * (J["up"] + J["fo"] + .080 * J["hs"]); a, p, t = AD * g, PN * g, np.asarray(TH) * [-1, 1, 1] if abs(TH[0]) > 1e-6 else np.asarray(TH); tip, tail = h + a * .080 + p * .036 + t * .016, h - a * .030 + p * .022 + t * .066; w = {"propR": 1.}; d = nrm(tail - tip); L = np.linalg.norm(tail - tip)
    V, T = tube([tip, tip + d * .004, tip + d * .016], [.0010, .0018, .0045], 6, up=(1, 0, 0)); m.add(V, T, "#c9ced6", w, "pen", .2, kind=GOLD); V, T = tube([tip + d * .016, tip + d * .018, tip + d * (L - .004), tip + d * L], [.0045, .0058, .0058, .0035], 7, up=(1, 0, 0)); m.add(V, T, "#c4302b", w, "pen", .3, kind=GLOSS)
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0255, .0230, .031), jaw=(.150, .118, .138), cheeks=.060, eye=(.066, .010, .0350, .0385), iris="#5b4028", pupil=(.0262, .0290), brow="#4d382c", browth=.0072, blush="#e2846e", lip="#a4544c", w=.034, lo=False, old=.8, rest=.30, lid="#c98f70", back=150, wing=.05); hd = {"head": 1.}; tw = torsow(J)
    for a_, b_ in ((.024, .034), (.010, .012), (-.004, -.010)): F.line([(.104, a_), (.114, (a_ + b_) / 2 + .001), (.125, b_)], .0014, .36, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})
    neck(b, J, SKIN, .050); ears(b, HC, SKIN, X - .002, .9); hair(b, F); hat(b)
    for g in (1, -1): V, T = ball(HC + [g * (X + .010), -.060, .012], .0085, 6, 4); b.add(V, T, "#dcb75e", hd, "all", .3, kind=GOLD)
    # the shirt: a collar, a row of buttons, two pockets, a shield; tucked in
    shape(b, J, SR, SHIRT, PLAIN, folds=(5, .6), n=24, hem=False); s = surfof(SR, (5, .6)); sleeves(b, J, SHIRT, [.034, .060, .058, .053, .053, .051, .050, .046], "all", to=.94, start=-.036, n=11, cuff=(.040, .005, SHIRT * .82), lining=SHIRT * .4)
    for g in (1, -1):
        V, T = fix(*grid([[np.array([g * x, y, z]) for x, y, z in r] for r in (((.004, 1.264, .066), (.004, 1.246, .080), (.022, 1.196, .108)), ((.034, 1.272, .054), (.044, 1.244, .074), (.058, 1.192, .100)), ((.064, 1.276, -.004), (.080, 1.250, .006), (.098, 1.222, .020)), ((.034, 1.282, -.060), (.044, 1.254, -.078), (.052, 1.226, -.096)), ((0, 1.284, -.068), (0, 1.256, -.088), (0, 1.228, -.108)))], False), (0, 1.16, -.01)); b.add(V, T, SHIRT * 1.12, {"chest": .8, "neck": .2}, "all", .7)
        V, T = fix(*grid([[s(y, g * a, .007) for a in (.34, .50, .66, .80)] for y in (1.012, 1.016, 1.084, 1.088)], False), (0, 1.05, 0)); b.add(V, T, SHIRT * .90, tw, "all", .6); V, T = fix(*grid([[s(y - (.012 if i in (1, 2) else 0) * k, g * a, .011) for i, a in enumerate((.32, .49, .67, .82))] for k, y in ((0, 1.092), (0, 1.088), (1, 1.070))], False), (0, 1.05, 0)); b.add(V, T, SHIRT * .80, tw, "all", .5)
        P = [np.array(J["sh"]) * [g, 1, 1] + [g * x, y, z] for x, y, z in ((-.080, .034, .0), (-.020, .036, .002))]; V, T = tube(P, [(.006, .024)] * 2, 6, up=(0, 1, 0)); b.add(V, T, PANTS * .8, {"chest": 1.}, "all", .5)
    V, T = tube([s(y, 0, .003) for y in (1.225, 1.16, 1.08, 1.00, .92, .845)], [(.004, .015)] * 6, 5, up=(0, 0, 1)); b.add(V, T, SHIRT * 1.06, tw, "all", .7)
    for y in (1.185, 1.125, 1.060, .995, .930, .870): V, T = ball(s(y, 0, .008), (.0068, .0068, .004), 7, 4); b.add(V, T, "#dfe7f2", tw, "all", .3, kind=GLOSS)
    p = s(1.120, .52, .012); V, T = ball(p, (.021, .025, .009), 10, 6, rot([0, 1, 0], .5)); V[:, 0] = p[0] + (V[:, 0] - p[0]) * (1 - .5 * S(.004, -.025, V[:, 1] - p[1])); b.add(V, T, "#dcb75e", {"chest": 1.}, "all", .3, kind=GOLD)
    # belt, radio
    shape(b, J, HR, PANTS, WOOL, folds=(5, 0), n=20, hem=False); h = surfof(HR, (5, 0)); q = np.arange(20) * math.pi / 10; V, T = fix(*grid([[h(y, a, o) for a in q] for y, o in ((.796, .010), (.800, .017), (.830, .017), (.834, .010))]), (0, .815, 0)); b.add(V, T, "#1b1c21", {"hips": 1.}, "all", .6, kind=GLOSS); V, T = ball(h(.815, 0, .020), (.022, .017, .006), 8, 5); b.add(V, T, "#dcb75e", {"hips": 1.}, "all", .3, kind=GOLD)
    p = h(.800, -1.45, .034); V, T = tube([p + [0, -.062, 0], p + [0, -.058, 0], p + [0, .050, 0], p + [0, .054, 0]], [(.012, .022), (.017, .027), (.017, .027), (.012, .022)], 8, up=(1, 0, 0)); b.add(V, T, "#22242a", {"hips": 1.}, "all", .5, kind=GLOSS); V, T = tube([p + [0, .05, -.014], p + [0, .135, -.014]], .0045, 5, up=(1, 0, 0)); b.add(V, T, "#22242a", {"hips": 1.}, "all", .4)
    trousers(b, J, [(-.07, .096, 0), (.08, .100, 0), (.28, .090, 0), (.48, .076, .002), (.72, .069, 0), (.90, .070, .002), (.97, .071, .006), (.995, .068, .008)], PANTS, WOOL, n=14)
    shoes(b, J, "#1d1c20", "#3a3431", L=.140, W=.050, H=.064, open_=.12, back=.060, n=16, sock="#12172a")
    for g, q in ((1, "L"), (-1, "R")):          # (a thick sole with a heel, a toe cap, three rows of laces and the bow)
        o = np.array(J["foot"]) * [1, 0, 1]; w = {"foot" + q: 1.}
        for y, z in ((.071, .050), (.066, .068), (.059, .086)): V, T = tube([o + [-.021, y - .005, z], o + [0, y + .003, z + .002], o + [.021, y - .005, z]], .0034, 4, up=(0, 1, 0)); V, T = side(V, T, g); b.add(V, T, "#cfcac0", w, "all", .3)
        for k in (1, -1): V, T = tube(bend([o + [0, .076, .046], o + [k * .018, .082, .050], o + [k * .030, .074, .054], o + [k * .018, .071, .052], o + [0, .075, .047]], 7), .0027, 4); V, T = side(V, T, g); b.add(V, T, "#cfcac0", w, "all", .3); V, T = tube(bend([o + [0, .075, .048], o + [k * .012, .074, .064], o + [k * .024, .062, .072]], 5), .0025, 4); V, T = side(V, T, g); b.add(V, T, "#cfcac0", w, "all", .3)
    hands(b, J, SKIN, None, fat=1.02); things(b)
    return J, f.done(), b.done(), lambda p: {p} if p in ("pad", "pen") else {"all", "cap"}, extras(J, HC, [.066, .010, .0350, .0385, MY], {"cap": 1, "pad": 1, "pen": 1})
