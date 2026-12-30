"""TWO KIDS in pajamas with rockets on them, a rough one: one body, two heads of hair (parts mop, tails). They aren't supposed to be up."""
import men
from four import *
J = bones_(.470, .62, .70, .84); SKIN = C("#f3c4a4"); HC = np.array([0, J["head"][1] + .150, .016]); R = (.166, .160, .158); MY = -.092; men.HC = HC; men.J = J; SKY = C("#6fa6d6")
y = lambda q: J["hips"][1] + q * .62
PJ = [(y(-.16), .142, .146, .140, 0, .008), (y(-.13), .144, .148, .142, 0, .008), (y(.05), .136, .142, .128, .002, .004), (y(.22), .130, .130, .116, .002, 0), (y(.36), .120, .104, .104, 0, 0), (y(.44), .102, .078, .086, 0, 0), (y(.50), .060, .054, .058, 0, 0)]
def rocket(b, s, q, a, k, w, up=.5):
    """a rocket, flat: a body, a nose, two fins, a flame"""
    def pt(u, v): c, d = math.cos(up), math.sin(up); return s(y(q) + (v * c + u * d) * k, a + (u * c - v * d) * k / .135, .0040)
    for P, c in (([(-.011, -.018), (.011, -.018), (.011, .014), (-.011, .014)], "#fdf7e8"), ([(-.011, .014), (.011, .014), (0, .034)], "#e2503e"), ([(-.011, -.018), (-.011, -.002), (-.023, -.022)], "#e2503e"), ([(.011, -.018), (.023, -.022), (.011, -.002)], "#e2503e"), ([(-.007, -.019), (0, -.036), (.007, -.019)], "#f7c23e")):
        V = np.array([pt(u, v) for u, v in P]); T = np.array([[0, i, i + 1] for i in range(1, len(P) - 1)]); V, T = fix(V, T, V.mean(0) * [0, 1, 0]); b.add(V, T, c, w, "all", 0)
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0175, .0165, .022), jaw=(.142, .098, .130), cheeks=.060, eye=(.064, .010, .0385, .0445), iris="#4a3222", brow="#6b4a30", browth=.0062, blush="#f28a80", lip="#c8605a", old=0., lines=False, rest=.25, w=.032, bald=True, rs=(14, 24)); neck(b, J, SKIN, .042); ears(b, HC, SKIN, R[0] - .002, .92); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    men.shorthair(b, F, "mop", "#6b4a30", .014); puffs(b, [(H(.040, .138, .080), (.070, .032, .052)), (H(-.050, .142, .070), (.070, .034, .054)), (H(0, .158, -.020), (.100, .032, .080)), (H(.03, .180, -.04), (.022, .036, .022))], "#6b4a30", "mop", n=8, k=5)
    cap(b, F, lambda a: np.interp(abs(a), [0, .5, .95, 1.25, 1.9, math.pi], [.092, .084, .040, -.020, -.070, -.084]), "#8a4a26", "tails", .016, 18, 4, top=.012); puffs(b, [(H(g * .180, .030, -.050), (.050, .060, .050)) for g in (1, -1)] + [(H(g * .200, -.040, -.050), (.034, .050, .034)) for g in (1, -1)], "#8a4a26", "tails", n=8, k=6)
    for g in (1, -1): V, T = ball(H(g * .168, .066, -.044), (.018, .018, .018), 6, 4); b.add(V, T, "#e2503e", hd, "tails", .3)
    shape(b, J, PJ, SKY, WOOL, n=16, folds=(4, .3)); arm(b, J, [.034, .050, .050, .046, .040], SKY, WOOL, to=.94, cuff=("#fdf7e8", WOOL)); s = surfof(PJ, (4, .3)); round_collar(b, J, "#fdf7e8", y(.470), (.044, .058, .078, .092), tip=.30, drop=.026)
    for q, a, k, u in ((.24, .55, 1.25, .5), (.26, -.62, 1.15, -.4), (.02, .05, 1.35, .25), (-.03, .95, 1.1, -.5), (.0, -.95, 1.15, .6)): rocket(b, s, q, a, k, tw, u)
    trousers(b, J, [(-.06, .078, 0), (.20, .078, 0), (.50, .064, .002), (.90, .058, 0), (1.0, .050, .004)], SKY, WOOL); shins(b, J, SKIN); slippers(b, J, "#fdf7e8", L=.098, W=.044, H=.050); hands(b, J, SKIN, None, fat=.94)
    return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.064, .010, .0385, .0445, MY], {"tails": 0})
ALSO = ({"all", "mop"}, {"all", "tails"})
