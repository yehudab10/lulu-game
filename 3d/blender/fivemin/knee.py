"""THE WOMAN WITH THE KNEE, sixty-two: a navy suit with gold buttons, two rows of pearls, a white blouse, silver hair that was set this morning. Says no, and then dances best of all."""
from wedding import *
J = dict(J0, hips=(0, .780, 0), spine=(0, .918, 0), chest=(0, 1.090, 0), neck=(0, 1.246, .002), head=(0, 1.296, .008), hair=(0, 1.55, -.02), sh=(.166, 1.212, 0), up=.194, fo=.196, thigh=(.080, .775, 0), shin=(.076, .426, 0), foot=(.072, .078, -.008), hs=.98)
SKIN, HAIR_, NAVY = C("#f3c3a2"), C("#c9c6c9"), C("#263a72"); HC = np.array([0, 1.458, .014]); R = (.168, .180, .168); MY = -.104
SK = [(.330, .250, .238, .254, 0, .034), (.344, .254, .242, .258, 0, .034), (.52, .226, .214, .226, 0, .020), (.68, .206, .194, .204, 0, .008), (.80, .186, .176, .184, 0, 0), (.90, .160, .152, .150, 0, 0)]
JK = [(.720, .222, .206, .216, 0, .006), (.732, .226, .210, .220, 0, .006), (.84, .194, .184, .188, 0, 0), (.925, .172, .168, .160, 0, 0), (1.03, .180, .180, .152, 0, 0), (1.13, .184, .164, .146, 0, 0), (1.206, .164, .120, .122, 0, 0), (1.250, .094, .084, .088, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0225, .0230, .031), jaw=(.138, .112, .134), cheeks=.055, eye=(.065, .012, .0355, .0375), iris="#5c87b5", pupil=(.0255, .0280), brow="#8d8788", browth=.0066, blush="#ec8d88", lip="#cf4a4a", old=.85, rest=.22, lid="#d6a491", w=.032, lo=False, wing=.07, back=138, rs=(16, 28)); neck(b, J, SKIN, .050); ears(b, HC, SKIN, R[0] - .002); earpearl(b, HC, R[0] + .008, r=.0135)
    H = lambda x, y, z: HC + [x, y, z]; c = HAIR_; hs = lambda v: v[:, 1] * 1.3
    # set this morning: up from the forehead in one wave, round at the sides, turned under at the back
    cap(b, F, lambda a: np.interp(abs(a), [0, .50, .90, 1.25, 1.8, math.pi], [.118, .100, .050, -.030, -.085, -.098]), c * .95, "all", .030, 18, 4, top=.030)
    A = np.linspace(1.12, 2 * math.pi - 1.12, 12); P = np.array([F.H.out(HC + [0, -.066, 0], np.array([[math.sin(a), 0, math.cos(a)]]))[0] + np.array([math.sin(a), 0, math.cos(a)]) * .030 + [0, .010 * math.cos(i * 1.9), 0] for i, a in enumerate(A)]); V, T = tube(P, [(.044 * (.6 if i in (0, 11) else 1), .034 * (.6 if i in (0, 11) else 1)) for i in range(12)], 6, up=(0, 1, 0)); b.add(V, T, c, hd, "all", .8, kind=HAIR, s=hs)
    for i, (P, r) in enumerate((([H(.108, .118, .100), H(.052, .176, .118), H(-.030, .190, .112), H(-.104, .150, .096)], (.022, .036)), ([H(-.096, .140, .106), H(-.150, .090, .086), H(-.176, .020, .066), H(-.172, -.040, .056)], (.024, .032)), ([H(.100, .130, .106), H(.150, .086, .086), H(.176, .020, .066), H(.172, -.040, .056)], (.024, .032)), ([H(.09, .206, .02), H(0, .226, .03), H(-.09, .206, .02)], (.024, .050)), ([H(.10, .180, -.07), H(0, .200, -.08), H(-.10, .180, -.07)], (.026, .050)))):
        V, T = tube(bend(P, 6), [(r[0] * k, r[1] * k) for k in (.55, .95, 1.05, 1.05, .95, .55)], 6, up=(0, .5, 1)); b.add(V, T, c * (1.03 + .06 * (i % 2)), hd, "all", .75, kind=HAIR, s=hs)
    tw = torsow(J); fo = (5, .4); shape(b, J, SK, NAVY, WOOL, n=20, folds=fo, dark=.5); shape(b, J, JK, NAVY, WOOL, n=20, folds=(4, .4), hem=False); k = surfof(JK, (4, .4)); V, T = fix(*grid(shell([(.720, .222, .206, .216, 0, .006), (.80, .196, .184, .190, 0, .004)], 20, (4, .4)))); b.add(V, T[:, ::-1], NAVY * .4, tw, "all", .7)
    arm(b, J, [.038, .062, .060, .052, .048], NAVY, WOOL, to=.92, n=8, rings=8); arm_ = J["up"] + J["fo"]
    for q, g in (("L", 1), ("R", -1)): p = np.array(J["sh"]) + AD * arm_ * .945; V, T = tube([p - AD * .012, p, p + AD * .008], [.040, .040, .034], 8, up=(0, 0, 1), caps=(True, True)); V, T = side(V, T, g); b.add(V, T, "#fbf7ee", armw(J, q, g), "all", .6)
    sheet(b, k, [1.232, 1.17, 1.10, 1.045], [[-.62, -.3, 0, .3, .62], [-.36, -.18, 0, .18, .36], [-.18, -.09, 0, .09, .18], [-.02, -.01, 0, .01, .02]], .009, "#fbf7ee", tw, "all", mid=(0, 1.1, 0), thick=False)
    for g in (1, -1): V, T = tube([k(y, g * a, .007) for y, a in ((1.030, .0), (1.10, .20), (1.17, .40), (1.232, .78), (1.246, 1.5))], [(.005, .010), (.007, .026), (.007, .032), (.007, .024), (.006, .014)], 5, up=(0, .2, 1)); b.add(V, T, NAVY * 1.25, tw, "all", .7, kind=WOOL)
    V, T = tube([k(y, .0, .003) for y in (1.03, .92, .82, .735)], [(.0025, .0035)] * 4, 4, up=(0, 0, 1)); b.add(V, T, NAVY * .45, tw, "all", .5)
    for y in (1.005, .925, .845): V, T = ball(k(y, .13, .004), (.0135, .0135, .006), 7, 3); b.add(V, T, "#e8b53c", tw, "all", .3, kind=GOLD)
    neckband(b, J, 1.232, 1.276, .056, "#fbf7ee")
    for y, d, n in ((1.262, .046, 24), (1.258, .092, 26)): string(b, [k(y - d * max(0, math.cos(a)) ** 1.4, a, .018) for a in np.arange(n) * 2 * math.pi / n], .0125, "#f8f1e4", tw)
    shins(b, J, C("#e3b596")); pumps(b, J, "#1c2b58", "#111a36"); paws(b, J, SKIN)
    return J, f.done(), b.done(), lambda p: {"all"}, extras(J, HC, [.065, .012, .0355, .0375, MY], {})
