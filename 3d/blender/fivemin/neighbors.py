"""NEIGHBORS NOBODY INTRODUCES: one body, put together differently each time (3d/js/features/fivemin/people.js › STREET): what's on the head, what's over the nightclothes, the colours, tall or wide."""
from plain import *
SKIN = C("#eebb99"); J = dict(hips=(0, .800, 0), spine=(0, .945, 0), chest=(0, 1.125, 0), neck=(0, 1.305, .002), head=(0, 1.360, .008), hair=(0, 1.62, -.02), sh=(.190, 1.270, 0), up=.208, fo=.212, hs=1.04, thigh=(.088, .800, 0), shin=(.088, .436, 0), foot=(.088, .078, -.008))
HC = np.array([0, 1.528, .014]); R = (.174, .188, .174); MY = -.108
RB = [(.430, .268, .252, .254, .006, .040), (.444, .272, .256, .258, .006, .040), (.60, .250, .240, .232, .008, .020), (.76, .238, .238, .212, .008, .006), (.92, .222, .220, .180, .006, 0), (1.05, .222, .206, .172, .004, 0), (1.19, .212, .172, .160, 0, 0), (1.262, .188, .134, .134, 0, 0), (1.298, .152, .108, .112, 0, 0), (1.318, .092, .084, .088, 0, 0)]
CT = [(.350, .320, .290, .296, .006, .024), (.364, .324, .294, .300, .006, .024), (.58, .286, .262, .262, .006, .014), (.82, .252, .238, .222, .006, .004), (1.02, .232, .212, .184, .004, 0), (1.18, .218, .180, .166, 0, 0), (1.268, .192, .138, .138, 0, 0), (1.304, .156, .112, .116, 0, 0), (1.322, .100, .090, .094, 0, 0)]
GN = [(.250, .230, .216, .222, 0, .050), (.262, .234, .220, .226, 0, .050), (.44, .214, .202, .206, 0, .026), (.62, .200, .190, .190, 0, .010)]
SH = [(.700, .206, .196, .186, 0, .020), (.712, .208, .198, .188, 0, .020), (.88, .198, .192, .166, .004, .006), (1.05, .200, .180, .156, .004, 0), (1.19, .198, .152, .144, 0, 0), (1.260, .176, .118, .120, 0, 0), (1.294, .138, .096, .100, 0, 0), (1.314, .084, .076, .080, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.026, .023, .029), cheeks=.055, bald=True, brow="#8a7f74", browth=.0085); neck(b, J, SKIN, .052); ears(b, HC, SKIN, R[0] - .002); paws(b, J, SKIN); slippers(b, J, G, L=.130, W=.054, heel=True, kind=CLOTH2)
    H = lambda x, y, z: HC + [x, y, z]
    # over it
    shape(b, J, RB, G, ROBE, "robe", folds=(5, .5)); arm(b, J, [.040, .068, .072, .073, .072], G, ROBE, "robe", to=.92); collar(b, J, RB, (5, .5), G * .74, .98, 1.27, ROBE, "robe", wd=.034); belt(b, J, RB, (5, .5), .915, G * .70, ROBE, "robe")
    shape(b, J, CT, G, CLOTH, "coat", folds=(4, .4)); arm(b, J, [.042, .071, .075, .078, .080], G, CLOTH, "coat", to=.93); s = surfof(CT, (4, .4))
    V, T = tube([np.array([math.sin(a) * .112, 1.326 - .026 * math.cos(a), math.cos(a) * .108 + .004]) for a in np.linspace(.25, 2 * math.pi - .25, 11)], [(.030, .015)] * 11, 5, up=(0, 1, 0)); b.add(V, T, G * .84, {"chest": 1.}, "coat", .7, kind=CLOTH)
    for y in (.72, .90, 1.08): V, T = ball(s(y, .17, .004), (.016, .016, .007), 5, 3); b.add(V, T, G * .30, torsow(J), "coat", .3)
    # under it
    shape(b, J, GN, G, STRIPES, "gown", n=14, folds=(5, .6)); shins(b, J, SKIN * [.98, .94, .93], part="gown", sock=None)
    trousers(b, J, [(-.05, .098, 0), (.20, .100, 0), (.50, .084, .002), (.80, .080, 0), (.96, .088, .006), (1.05, .074, .012)], G, STRIPES, "pajama"); shape(b, J, SH, G, STRIPES, "shirt", folds=(5, .4)); arm(b, J, [.036, .060, .063, .064, .062], G, STRIPES, "shirt", to=.94); s = surfof(SH, (5, .4))
    for y in (.80, .94, 1.08, 1.20): V, T = ball(s(y, .02, .003), (.011, .011, .005), 5, 3); b.add(V, T, "#f4efe2", torsow(J), "shirt", .3)
    # on the head
    cap(b, F, lambda a: .105 - .24 * S(.6, 1.2, abs(a)) - .05 * S(1.8, 2.6, abs(a)), G, "scarf", .016, kind=CLOTH2); tuft(b, H(0, -.105, -.165), (.050, .046, .034), G * .9, "scarf", kind=CLOTH2)
    for g in (1, -1): V, T = tube([H(g * .012, -.110, -.180), H(g * .045, -.190, -.190), H(g * .062, -.270, -.175)], [(.016, .026), (.012, .036), (.006, .030)], 5, up=(0, 0, 1)); b.add(V, T, G * .84, {"head": .75, "chest": .25}, "scarf", .7, kind=CLOTH2)
    puff = lambda a: .098 - .070 * S(.7, 2.0, abs(a)) - .05 * S(1.8, 2.8, abs(a)); cap(b, F, puff, G, "shower", .042, 14, 5, CLOTH2, .012); edge(b, F, puff, G * 1.15, (.024, .032), "shower", .022, 14, CLOTH2)
    lo = lambda a: .125 - .19 * S(.6, 1.15, abs(a)) - .07 * S(1.8, 2.6, abs(a))
    cap(b, F, lo, G * .8, "curls", .010)
    for i, (x, y, z, r) in enumerate([(0, .176, .098, .036), (.074, .160, .092, .034), (-.074, .160, .092, .034), (0, .212, .016, .038), (.088, .190, .006, .036), (-.088, .190, .006, .036), (0, .196, -.076, .038), (.086, .165, -.082, .036), (-.086, .165, -.082, .036), (.162, .098, -.010, .034), (-.162, .098, -.010, .034), (.150, .070, -.085, .034), (-.150, .070, -.085, .034), (0, .110, -.160, .036)]):
        V, T = tube([H(x - r * 1.05 * (abs(z) < .15), y, z), H(x + r * 1.05 * (abs(z) < .15) + .0001, y, z)], r * .72, 6); b.add(V, T, ("#e59ab8", "#f0c6d6")[i % 2], {"head": 1.}, "curls", .6)
    wreath(b, F, G, "bald")
    cap(b, F, lambda a: .146, "#1c1d26", "bald", .008, 12, 2, PLAIN)
    cap(b, F, lo, G, "short", .016, top=.02); [tuft(b, H(*p), r, G, "short") for p, r in (((.050, .150, .125), (.062, .038, .036)), ((-.045, .160, .115), (.055, .040, .036)), ((.02, .215, .01), (.05, .03, .06)))]
    beard(b, F, MY, G, "beard", long=.08)
    for g in (1, -1): V, T = tube([H(g * .068 + math.cos(a) * .040, .008 + math.sin(a) * .036, .182 - .022 * (abs(math.cos(a) * .04 * g + .068) / .1) ** 2) for a in np.arange(11) * math.pi / 5], .0042, 4, up=(0, 0, 1), caps=(False, False)); b.add(V, T, "#2b2422", {"head": 1.}, "specs", 0); V, T = tube([H(g * .106, .014, .164), H(g * .176, .006, .02)], .0042, 4); b.add(V, T, "#2b2422", {"head": 1.}, "specs", 0)
    V, T = tube([H(-.030, .014, .184), H(.030, .014, .184)], .0042, 4); b.add(V, T, "#2b2422", {"head": 1.}, "specs", 0)
    # a newspaper, open, held over the head: a roof with a fold along the middle, its place given in the head's own space
    P = [[H(x, .236 - .075 * abs(x) / .24 * (1.35 if abs(x) > .2 else 1) + .006 * math.sin(z * 30), z) for x in (-.31, -.16, 0, .16, .31)] for z in (-.20, 0, .25)]; V, T = grid(P, False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if q[:, 1].sum() > 0 else T[:, ::-1]; b.add(V, T, "#ece8da", {"head": 1.}, "paper", 0, kind=NEWS); b.add(V - [0, .004, 0], T[:, ::-1], "#c9c5b8", {"head": 1.}, "paper", 0, kind=NEWS)
    return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.068, .012, .036, .043, MY], {"robe": 1, "gown": 1, "scarf": 1})
ALSO = ({"all", "robe", "gown", "scarf"}, {"all", "coat", "gown", "shower"}, {"all", "shirt", "pajama", "bald"})
