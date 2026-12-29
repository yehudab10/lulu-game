"""FRAIDY, thirteen, on roller skates (old: fraidy.py). The same round face and pink cheeks, the lilac with the flowers, and over her hair the checked red cloth, tied under her chin: a corner of the one
she'll run out with. The skates are the pair from the nail by her door (3d/js/features/fivemin/doors.js): she stands on them, so her feet begin at 0.085. Braids and the corner behind hang on springs."""
from youth import *
SKIN, HAIR_, LILAC, SOCK = C("#f5c8a8"), "#7a4a2a", C("#a78fc4"), "#f7f0e2"; UP = .085
J = dict(hips=(0, .735, 0), spine=(0, .825, 0), chest=(0, .935, 0), neck=(0, 1.062, .003), head=(0, 1.106, .010), hair=(0, 1.35, -.02), sh=(.128, 1.022, 0), up=.158, fo=.158, hs=.82, thigh=(.062, .715, 0), shin=(.058, .435, .004), foot=(.056, .072 + UP, -.012))
HC = np.array([0, 1.268, .016]); R = (.180, .184, .173); MY = -.102
LOCKS = {"kB": [(0, 1.120, -.160), (0, 1.010, -.190), (0, .900, -.200)], "bL": [(.120, 1.150, .080), (.142, 1.045, .115), (.140, .930, .110)], "bR": [(-.120, 1.150, .080), (-.142, 1.045, .115), (-.140, .930, .110)]}
BONES = bones(LOCKS)
ROWS = [(.500, .236, .218, .226, 0, .070), (.510, .240, .222, .230, 0, .072), (.58, .214, .200, .208, 0, .052), (.65, .186, .176, .184, 0, .034), (.72, .158, .152, .158, 0, .016), (.78, .136, .134, .134, 0, .004), (.835, .124, .124, .118, 0, 0), (.89, .130, .130, .118, 0, 0), (.95, .138, .134, .120, 0, 0), (1.005, .134, .112, .112, 0, 0), (1.040, .108, .086, .092, 0, 0), (1.066, .070, .060, .066, .001, 0)]
def skate(m, j, part):
    """a brown-red boot on a plate and four wheels, 0.25 long: as on the nail"""
    red, cream, iron, wood = C("#8f3b32"), "#e9e0cc", "#a8a29a", "#c9b48a"
    for s, g in (("L", 1), ("R", -1)):
        w = {"foot" + s: 1.}; o = np.array(j["foot"]) * [1, 0, 1] + [0, UP, .030]; p = part + s
        for z in (.08, -.08):
            for x in (.045, -.045): V, T = tube([o + [x - .013, .030 - UP, z], o + [x - .010, .030 - UP, z], o + [x + .010, .030 - UP, z], o + [x + .013, .030 - UP, z]], [.025, .030, .030, .025], 8, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, wood, w, p, .6); V, T = tube([o + [x - .0145, .030 - UP, z], o + [x + .0145, .030 - UP, z]], .008, 5, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, iron, w, p, .4)
            V, T = tube([o + [-.036, .030 - UP, z], o + [.036, .030 - UP, z]], .007, 5, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, iron, w, p, .6); V, T = tube([o + [0, .034 - UP, z], o + [0, .070 - UP, z]], [(.012, .022), (.018, .034)], 6, up=(0, 0, 1)); V, T = side(V, T, g); m.add(V, T, iron, w, p, .6)
        a = np.arange(12) * math.pi / 6; ring = lambda k, y: [o + [math.sin(t) * .043 * k, y, math.cos(t) * .122 * k] for t in a]; V, T = fix(*grid([ring(1, -.016), ring(1, .0)], True, True, True), o + [0, -.008, 0]); V, T = side(V, T, g); m.add(V, T, iron, w, p, .5, crease=40, kind=GLOSS)
        V, T = fix(*grid([ring(.93, -.001), ring(1.0, .003), ring(1.0, .010), ring(.96, .012)], True, False, True), o + [0, .005, 0]); V, T = side(V, T, g); m.add(V, T, "#4a2a22", w, p, .5)
        # the boot: from the toe back, up over the ankle
        q = lambda y, x, f, b: [o + [math.sin(t) * x * (1 + .10 * math.cos(t)), y - (.018 * S(.2, 1, math.cos(t)) if y > .05 else 0), (math.cos(t) * (f + b) + f - b) / 2] for t in a]
        V, T = fix(*grid([q(.010, .040, .116, .104), q(.030, .043, .118, .106), q(.052, .040, .104, .104), q(.078, .035, .062, .100), q(.105, .036, .030, .100), q(.140, .040, .024, .102), q(.160, .043, .026, .104), q(.158, .037, .020, .098)], True, False, False), o + [0, .06, -.02]); V, T = side(V, T, g); m.add(V, T, lambda v, n: np.outer(.85 + .3 * S(0, 1, n[:, 1]), red), w, p, .7, kind=GLOSS)
        V, T = tube([o + [0, .054, .092], o + [0, .078, .058], o + [0, .108, .030], o + [0, .160, .026]], [(.004, .010), (.007, .015), (.007, .016), (.005, .019)], 6, up=(0, 1, 1)); V, T = side(V, T, g); m.add(V, T, cream, w, p, .4)
        for y, z in ((.068, .078), (.086, .058), (.108, .040), (.130, .034)): V, T = tube([o + [-.020, y, z], o + [0, y + .004, z + .008], o + [.020, y, z]], .0036, 4, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, cream, w, p, .3)
        V, T = ball(o + [0, .022, .100], (.041, .026, .026), 7, 4); V, T = side(V, T, g); m.add(V, T, red * .72, w, p, .5, kind=GLOSS)
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.021, .018, .022), cheeks=.060, eye=(.068, .012, .038, .045), iris="#5a7342", pupil=(.0285, .0325), brow="#6a4024", browth=.0070, blush="#f47c80", lip="#cc5866", old=0., lines=False, rest=.10, lid="#e9b496", lo=False, wing=.14); neck(b, J, SKIN, .042); hd = {"head": 1.}
    for x, y in ((.078, -.030), (.094, -.040), (.108, -.030), (.022, -.028), (.090, -.022)):          # (freckles)
        for g in (1, -1): f_ = np.arange(6) * math.pi / 3; F.flat([np.stack([g * x + np.cos(f_) * .0032 * k, y + np.sin(f_) * .0030 * k], -1) for k in (.05, 1.)], .0016 + .0008, "#d08a62", True, ao=0, skin=True, kind=SKINNY)
    tw = torsow(J); fo = (8, .4); robe = lambda v, k: LILAC * (.92 + .12 * S(.5, 1.0, v[:, 1]))[:, None]; V, T = fix(*grid(shell(ROWS, 24, fo))); b.add(V, T, robe, tw, "all", kind=FLOWERS); hem_in(b, ROWS, fo, LILAC * .45, tw, n=24); s = surfof(ROWS, fo)
    sleeves(b, J, robe, [.044, .062, .062, .056, .046, .040], "all", to=.62, n=10, cuff=(.024, .006, C("#efe6f6")), kind=FLOWERS, ck2=PLAIN, lining="#6b5a86"); sleeves(b, J, SKIN, [.038, .038, .036, .033, .027, .020], "all", to=1.02, start=J["up"] * .95, rings=5, n=8, kind=SKINNY, lining=SKIN, ao=.25)
    q = np.linspace(-math.pi, math.pi, 21)[:-1]; V, T = fix(*grid([[s(y, z, o) for z in q] for y, o in ((.818, .003), (.821, .010), (.850, .010), (.853, .003))]), (0, .835, 0)); b.add(V, T, "#efe6f6", tw, "all", .7)
    legs(b, J, SKIN * [.99, .95, .93], [(.05, .066, 0), (.30, .054, 0), (.46, .0415, .003), (.54, .040, .004), (.62, .040, -.002), (.74, .036, -.005)], start=.28, n=9, kind=SKINNY)
    legs(b, J, lambda v, n: np.where((np.abs(v[:, 1] - .355) < .010)[:, None], C("#b8322d"), C(SOCK)), [(.655, .0445, -.003), (.685, .0455, -.004), (.70, .0415, -.005), (.75, .0405, -.006), (.86, .034, -.003), (.96, .031, 0), (1.02, .032, 0)], start=.6, n=9)
    p = np.array([.058, .452, .046]); V, T = ball(p, (.017, .012, .005), 8, 4, rot([0, 0, 1], .5)); b.add(V, T, "#e8c9a0", {"thighL": .4, "shinL": .6}, "all", .3)          # (a plaster: she's quick)
    skate(b, J, "skate"); hands(b, J, SKIN, None, fat=1.10)
    # the hair in front of the cloth, two braids out from under it, a red bow on each
    ft = lambda x, y, o=.010: F.H.front(HC[0] + x, HC[1] + y, o, HC[2] + .34)
    for i, x in enumerate((-.086, -.050, -.016, .018, .050, .080)):
        x2 = x + .012 + x * .10; V, T = tube(bend([ft(x * .8, .150) + [0, .012, 0], ft(x * .95, .128, .014), ft(x2, .098, .010), ft(x2 + .004, .076 - abs(x) * .20, .004)], 6), [(.010, .024), (.013, .028), (.012, .028), (.009, .023), (.006, .015), (.002, .004)], 7, up=(0, .2, 1)); b.add(V, T, C(HAIR_) * (1 + .08 * (i % 2)), hd, "all", .8, kind=HAIR, s=lambda v, i=i: v[:, 0] * 1.1 + i)
    for n in ("bL", "bR"):
        A, B, D = (np.array(z) for z in LOCKS[n]); g = 1 if n == "bL" else -1; w = hangs(n, A, B, D); P = bend([A + [-g * .006, .050, -.030], A, (A + B) / 2 + [g * .004, 0, .006], B, (B + D) / 2, D], 14); r = .0285
        for i in range(0, 11): c = P[i + 1]; d = nrm(P[i + 2] - P[i]); V, T = ball(c + np.array([.012 * (1 if i % 2 else -1), 0, .004]), (r * .86, r * .80, r * .74), 6, 3, rot([0, 0, 1], (1 if i % 2 else -1) * .5)); b.add(V, T, C(HAIR_) * (.98 + .10 * (i % 2)), w(c), "all", .7, kind=HAIR, s=lambda v, i=i: v[:, 0] * (1 if i % 2 else -1) + v[:, 1])
        for q_ in (1, -1): V, T = ball(D + [q_ * .026, .002, .014], (.027, .017, .010), 6, 4, rot([0, 0, 1], q_ * .35)); b.add(V, T, "#c8362f", w(D), "all", .5); V, T = tube([D + [q_ * .004, 0, .014], D + [q_ * .018, -.036, .016]], [(.004, .007), (.002, .010)], 5, up=(0, 0, 1)); b.add(V, T, "#b8322d", w(D), "all", .5)
        curl(b, [D + [0, .004, 0], D + [0, -.030, .002], D + [g * .006, -.062, .006]], [.014, .021, .004], HAIR_, w(D), "all", 6, 5)
    # the cloth: over her head, down over her ears, tied under her chin; one corner behind
    c = HC; lo = lambda a: np.interp(abs(a), [0, .55, .95, 1.25, 1.6, 2.2, math.pi], [.128, .104, .030, -.070, -.108, -.120, -.126]); crown = R[1] + .012; n = 22; P, U = [], []
    for i in range(6):
        r = []
        for a in np.arange(n) * 2 * math.pi / n - math.pi:
            tl = math.acos(np.clip(lo(a) / (crown * 1.02), -.999, .999)); t = tl * i / 5; d = np.array([[math.sin(a) * math.sin(t), math.cos(t), math.cos(a) * math.sin(t)]]); o = F.H.out(c, d)[0] + d[0] * (.021 + .006 * math.cos(a * 5 + 1) * (i / 5) - (.006 if i == 5 else 0)); r.append(o)
        P.append(r)
    V, T = fix(*grid(P, True), c); kd = "all"; UVs = lambda v: v[:, 0] * 1.05 + v[:, 2] * .30; at = b.add(V, T, G, hd, kd, .7, kind=CHECKS, s=UVs); wv = lambda v: CHECKS + np.clip((v[:, 1] * 1.0 - v[:, 2] * .62 - 1.0) / 1.9, -.42, .42); b.S[-1][:, 1] = wv(V)
    for g in (1, -1):          # (the two ends that go down to the knot)
        L = [F.H.out(c, nrm(np.array([[g * math.sin(a), y, math.cos(a)]])))[0] + nrm([g * math.sin(a), y, math.cos(a)]) * .016 for a, y in ((1.45, -.42), (1.05, -.72), (.62, -1.05), (.18, -1.45))] + [c + [g * .004, -.184, .092]]; V, T = tube(bend(L, 9), [(.006, .030), (.007, .030), (.007, .029), (.007, .027), (.007, .025), (.007, .023), (.007, .021), (.008, .018), (.009, .014)], 6, up=(0, -.4, 1)); b.add(V, T, G, hd, kd, .7, kind=CHECKS, s=UVs); b.S[-1][:, 1] = wv(V)
        e = c + [0, -.186, .102]; V, T = grid([[e + np.array([g * x, y, z]) for x, y, z in r] for r in (((.004, .008, .008), (.006, -.006, .010)), ((.034, -.004, .018), (.024, -.034, .020)), ((.074, -.022, .020), (.036, -.074, .022)))], False); V, T = fix(V, T, (0, 1.0, 0)); b.add(V, T, G, {"head": .5, "chest": .5}, kd, .5, kind=CHECKS, s=UVs); b.S[-1][:, 1] = wv(V); b.add(V - [0, 0, .003], T[:, ::-1], G * .7, {"head": .5, "chest": .5}, kd, .5, kind=CHECKS, s=UVs); b.S[-1][:, 1] = wv(V)
    tuft(b, c + [0, -.186, .104], (.017, .015, .013), "#b8322d", kd, 7, 4, kind=PLAIN)
    A, B, D = (np.array(z) for z in LOCKS["kB"]); w = hangs("kB", A, B, D); Q = [[A + [x, .055, .012 - abs(x) * .20 * 1.6 * abs(x) / .1 * .5] for x in np.linspace(-.120, .120, 7)], [A + [x, 0, -.010 + abs(x) ** 2 * 3.0] for x in np.linspace(-.118, .118, 7)], [(A + B) / 2 + [x, 0, -.004 + abs(x) ** 2 * 2.] for x in np.linspace(-.094, .094, 7)], [B + [x, 0, abs(x) ** 2 * 2.] for x in np.linspace(-.064, .064, 7)], [(B + D) / 2 + [x, 0, 0] for x in np.linspace(-.034, .034, 7)], [D + [x, 0, 0] for x in np.linspace(-.004, .004, 7)]]
    V, T = fix(*grid(Q, False), (0, 1., .5)); b.add(V, T, G, w, kd, .6, kind=CHECKS, s=UVs); b.S[-1][:, 1] = wv(V); b.add(V + [0, 0, .004], T[:, ::-1], G * .55, w, kd, .4, kind=CHECKS, s=UVs); b.S[-1][:, 1] = wv(V)
    return J, f.done(), b.done(), lambda p: {"all", "skateL", "skateR"}, extras(J, HC, [.068, .012, .038, .045, MY], {"skateL": 1, "skateR": 1}, locks=plainlocks(LOCKS))
