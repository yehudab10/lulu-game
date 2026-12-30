"""THE WIFE ON THE COUCH (season 2, chapter 1): past sixty, round, a yellow dress with flowers, a short cloud of gray hair, pearls. She sits down on things to see if they bounce."""
from four import *
J = bones_(.690, .92, 1.10, 1.); SKIN = C("#a56c49"); HC = np.array([0, J["head"][1] + .160, .020]); R = (.178, .176, .172); MY = -.103; HAIR_, DRESS = C("#a29d99"), C("#f4b93c")
y = lambda q: J["hips"][1] + q * .92
DR = [(.300, .286, .268, .288, 0, .030), (.314, .290, .272, .292, 0, .030), (.46, .272, .256, .274, 0, .020), (.60, .256, .244, .254, 0, .012), (y(.02), .238, .234, .222, .002, .004), (y(.14), .216, .222, .190, .004, 0), (y(.25), .212, .218, .172, .008, 0), (y(.34), .204, .196, .160, .005, 0), (y(.43), .172, .128, .130, 0, 0), (y(.492), .090, .080, .084, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0250, .0215, .027), jaw=(.154, .112, .140), cheeks=.066, eye=(.068, .012, .0365, .0400), iris="#2c1a10", brow="#4a3a33", browth=.0074, blush="#c4604a", tip="#8a5236", lip="#b5394a", old=.6, rest=.12, lid="#8c573a", w=.038, lo=False, wing=.14, rs=(16, 28)); neck(b, J, SKIN, .056); ears(b, HC, SKIN, R[0] - .002); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    for g in (1, -1): V, T = ball(H(g * (R[0] + .012), -.062, .010), .0145, 7, 5); b.add(V, T, "#fbf4e6", hd, "all", .2, kind=GLOSS)
    P = []; A = np.arange(30) * math.pi / 15; lo = lambda a: np.interp(abs(math.atan2(math.sin(a), math.cos(a))), [0, .5, .95, 1.22, 1.45, 1.9, math.pi], [.112, .098, .046, -.060, -.070, -.104, -.118])          # (short, soft, all her own: one cloud, no curls to count)
    for i, t in enumerate(np.linspace(0, 1, 11)):
        row = []
        for a in A: h = .232 + (lo(a) - .232) * (1 - math.cos(t * math.pi * .5)) if t < 1 else lo(a); q = math.sqrt(max(0, 1 - min(1, abs(h - .030) / .205) ** 2.3)); e = .006 * math.sin(a * 9 + i * 1.9) + .005 * math.sin(a * 14 - i * 2.7) + .004 * math.sin(i * 2.4 + a * 3); k = (.206 + e) * (1 if t < 1 else .90); row.append(HC + [math.sin(a) * q * k, h + e * .8, math.cos(a) * q * k * 1.0 - .012])
        P.append(row)
    V, T = fix(*grid(P, True, True), HC + [0, .05, 0]); b.add(V, T, lambda v, n: np.outer(.86 + .20 * S(-.3, .9, n[:, 1]), HAIR_), hd, "all", .8, kind=WOOL)
    shape(b, J, DR, DRESS, PLAIN, n=24, folds=(7, .4)); arm(b, J, [.048, .078, .078, .074, .070], DRESS, PLAIN, to=.56, rings=6); sleeves(b, J, SKIN, [.052, .052, .047, .040, .033], "all", to=1.02, start=J["up"] * 1.02, rings=6, n=8, kind=SKINNY, lining=SKIN, ao=.25); s = surfof(DR, (7, .4)); round_collar(b, J, "#fff6e4", y(.470), (.062, .078, .106, .124), tip=.42, drop=.036)
    at = []          # (white daisies, one by one, none too near another: from a hook one sees them well)
    for i in range(900):
        a, q = (h01(i, 1) - .5) * 6.28, .345 + h01(i, 2) * (y(.40) - .345); p = s(q, a)
        if abs(q - y(.165)) < .045 or min([9.] + [np.linalg.norm(p - o) for o in at]) < .098: continue
        at.append(p); disc(b, s, q, a, .0185, "#fffaf0", tw, .0030, n=8); disc(b, s, q, a, .0075, "#e2653a", tw, .0048, n=5)
    sash(b, s, y(.165), .020, "#e2653a", tw, "all", n=18, off=.008); string(b, [s(y(.455) - .040 * max(0, math.cos(a)) ** 1.4, a, .024) for a in np.arange(18) * math.pi / 9], .0110, "#fbf4e6", tw, n=5)
    shins(b, J, SKIN * [.98, .95, .93], (.054, .050, .038, .032)); slippers(b, J, "#e2653a", "#8a3a1e", L=.116, W=.046, H=.050, heel=True, kind=GLOSS); hands(b, J, SKIN, "#e2653a", fat=1.06)
    V, T = tube([np.array(J["sh"]) * [-1, 1, 1] + AD * [-1, 1, 1] * (J["up"] + J["fo"] * .93) + (TH * math.cos(z) + PN * [-1, 1, 1] * math.sin(z)) * .037 for z in np.arange(10) * 2 * math.pi / 9], .0060, 5, up=AD * [-1, 1, 1], caps=(False, False)); b.add(V, T, "#e8b53c", {"handR": .4, "foreR": .6}, "all", .4, kind=GOLD)
    return J, f.done(), b.done(), lambda p: {"all"}, extras(J, HC, [.068, .012, .0365, .0400, MY], {})
