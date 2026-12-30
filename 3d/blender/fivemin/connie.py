"""CONNIE CARUSO, 70: big, cheerful, big earrings, reading glasses on a chain."""
from four import *
J = bones_(.780, .96, 1.24, 1.02); SKIN = C("#ebb690"); HC = np.array([0, J["head"][1] + .162, .020]); R = (.182, .180, .174); MY = -.104; HAIR_, TURQ = C("#8a3f22"), C("#19a6a8")
y = lambda q: J["hips"][1] + q * .96
BL = [(y(-.115), .262, .256, .250, 0, .030), (y(-.100), .264, .258, .252, 0, .030), (y(.02), .252, .250, .228, .004, .016), (y(.13), .240, .242, .204, .006, .006), (y(.24), .234, .246, .184, .010, 0), (y(.33), .222, .216, .170, .006, 0), (y(.425), .186, .138, .138, 0, 0), (y(.490), .096, .084, .086, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0245, .0225, .028), jaw=(.156, .114, .142), cheeks=.066, eye=(.069, .012, .0370, .0405), iris="#5a3a1a", brow="#6a3018", browth=.0080, blush="#ee7a6a", lip="#d23a4a", old=.7, rest=.14, lid="#58a7a4", w=.040, lo=False, wing=.18, rs=(16, 28)); neck(b, J, SKIN, .060); ears(b, HC, SKIN, R[0] - .002); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    for g in (1, -1): V, T = tube([H(g * (R[0] + .012), -.098 + math.cos(t) * .040, .010 + math.sin(t) * .040) for t in np.arange(15) * math.pi / 7], .0085, 6, up=(1, 0, 0), caps=(False, False)); b.add(V, T, TURQ, hd, "all", .2, kind=GLOSS); V, T = ball(H(g * (R[0] + .010), -.050, .010), .012, 6, 4); b.add(V, T, "#e8b53c", hd, "all", .2, kind=GOLD)
    cap(b, F, lambda a: np.interp(abs(a), [0, .5, .95, 1.25, 1.9, math.pi], [.108, .094, .040, -.040, -.096, -.110]), HAIR_ * .9, "all", .022, 18, 4, top=.05)
    P = []          # (set in the morning, round her whole head)
    for r, h, m, sz in ((.150, .085, 9, .062), (.120, .165, 8, .064), (.055, .222, 5, .060)): P += [(H(math.sin(a) * r * 1.05, h + .012 * math.cos(3 * a), math.cos(a) * r - .012), (sz, sz * .82, sz)) for a in (np.arange(m) + .5 * (m == 8)) * 2 * math.pi / m]
    P += [(H(g * .172, -.010, -.030), (.044, .058, .058)) for g in (1, -1)] + [(H(g * .150, -.080, -.075), (.052, .056, .058)) for g in (1, -1)] + [(H(g * .065, -.085, -.140), (.066, .058, .050)) for g in (1, -1)]; puffs(b, P, HAIR_, n=8, k=5)
    shape(b, J, BL, "#f6eadc", FLOWERS, n=22, folds=(7, .4)); arm(b, J, [.050, .080, .080, .076, .070], "#f6eadc", FLOWERS, to=.68, rings=6); sleeves(b, J, SKIN, [.054, .054, .050, .042, .034], "all", to=1.02, start=J["up"] * 1.2, rings=5, n=8, kind=SKINNY, lining=SKIN, ao=.25); s = surfof(BL, (7, .4)); round_collar(b, J, "#e2567a", y(.470), (.066, .084, .116, .136), tip=.42, drop=.040)
    # the reading glasses, on their chain
    c = s(y(.245), 0, .020); string(b, [s(y(.462) - .118 * max(0, math.cos(a)) ** 1.2 * (y(1) - y(0)) / 1., a, .016) for a in np.arange(18) * math.pi / 9], .0034, "#b3252f", tw, n=4, kind=GLOSS)
    for g in (1, -1): V, T = tube([s(y(.302), g * .155 + math.cos(t) * .125, .020) + [0, math.sin(t) * .026, 0] for t in np.arange(13) * math.pi / 6], .0044, 5, up=(0, 0, 1), caps=(False, False)); b.add(V, T, "#b3252f", tw, "all", .2, kind=GLOSS)
    trousers(b, J, [(-.06, .118, 0), (.20, .116, 0), (.50, .092, .002), (.85, .082, 0), (1.0, .080, .008), (1.02, .070, .010)], "#30496f", CLOTH2); shins(b, J, SKIN); slippers(b, J, TURQ, L=.126, W=.056, H=.064, pom="#fbe3a8"); hands(b, J, SKIN, "#d23a4a", fat=1.12)
    for q, g in (("L", 1),): p = np.array(J["sh"]) + AD * (J["up"] + J["fo"] * .96); V, T = tube([p + (TH * math.cos(z) + PN * math.sin(z)) * .036 for z in np.arange(10) * 2 * math.pi / 9], .0075, 5, up=AD, caps=(False, False)); V, T = side(V, T, g); b.add(V, T, TURQ if g > 0 else "#e2567a", {"hand" + q: .4, "fore" + q: .6}, "all", .4, kind=GLOSS)
    return J, f.done(), b.done(), lambda p: {"all"}, extras(J, HC, [.069, .012, .0370, .0405, MY], {})
LOOKS = [{"all"}]          # (kit.unseen: what nobody ever sees of her goes)
