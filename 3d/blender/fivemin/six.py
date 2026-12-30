"""THE MAN FROM SIX, a rough one: fifty, friendly, out of breath, a checked shirt with the sleeves rolled up. (His couch is still coming.)"""
import men
from four import *
J = bones_(.800, .96, 1.10, 1.06); SKIN = C("#efbd98"); HC = np.array([0, J["head"][1] + .160, .020]); R = (.176, .176, .170); MY = -.104; HAIR_, BLUE = C("#5a3a26"), C("#c9604a"); men.HC = HC; men.J = J
y = lambda q: J["hips"][1] + q * .96
SH = [(y(-.115), .206, .206, .200, 0, .010), (y(-.095), .210, .212, .204, 0, .010), (y(.02), .206, .220, .186, .003, .006), (y(.13), .206, .218, .176, .004, 0), (y(.25), .204, .194, .164, .004, 0), (y(.36), .194, .158, .152, 0, 0), (y(.440), .166, .118, .124, 0, 0), (y(.496), .086, .078, .082, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0250, .0230, .029), jaw=(.150, .110, .138), cheeks=.060, eye=(.067, .012, .0355, .0400), iris="#4d6a8a", brow="#4a3020", browth=.0105, blush="#ee7f6c", lip="#b85f52", old=.45, rest=.10, w=.034, bald=True); neck(b, J, SKIN, .060); ears(b, HC, SKIN, R[0] - .002, 1.05); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    men.shorthair(b, F, "all", HAIR_, .014); puffs(b, [(H(.050, .150, .080), (.080, .034, .060)), (H(-.050, .154, .070), (.080, .034, .060)), (H(0, .172, -.010), (.110, .034, .090))], HAIR_, n=8, k=5)
    shape(b, J, SH, BLUE, CHECKS, n=18, folds=(5, .3)); arm(b, J, [.048, .074, .074, .070, .066], BLUE, CHECKS, to=.56, cuff=(C("#f4ead6"), PLAIN)); sleeves(b, J, SKIN, [.052, .052, .048, .040, .034], "all", to=1.02, start=J["up"] * 1.05, rings=5, n=8, kind=SKINNY, lining=SKIN, ao=.25); s = surfof(SH, (5, .3)); vee(b, s, ((y(.490), 1.4), (y(.476), .55), (y(.425), .12)), C("#f4ead6"), tw, (.006, .026), off=.012)
    for q in (.36, .26, .16, .06): V, T = ball(s(y(q), 0, .003), (.0085, .0085, .004), 5, 3); b.add(V, T, "#fbf6e8", tw, "all", .3)
    men.pants(b, J, "#6a7a52", CLOTH, "all", 1.04); slippers(b, J, "#b5763a", L=.136, W=.054, H=.064, heel=True, kind=CHECKS); hands(b, J, SKIN, None, fat=1.08)
    return J, f.done(), b.done(), lambda p: {"all"}, extras(J, HC, [.067, .012, .0355, .0400, MY], {})
