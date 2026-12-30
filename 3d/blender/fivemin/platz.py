"""PLATZ, 55: small, very upright. A beige raincoat with a great many pockets, buttoned all the way, a checked scarf, sensible shoes, a ruler. No uniform. Under the shoes: the socks with the ducks."""
from four import *
J = bones_(.735, .89, .90, .95); SKIN = C("#eebc9c"); HC = np.array([0, J["head"][1] + .164, .018]); R = (.166, .176, .164); MY = -.102; HAIR_, COAT = C("#7b6a5c"), C("#d3bd93")
y = lambda q: J["hips"][1] + q * .89
CO = [(.330, .222, .206, .212, 0, .022), (.342, .224, .208, .214, 0, .022), (.50, .210, .196, .200, 0, .014), (.66, .196, .186, .186, 0, .006), (y(.05), .184, .176, .170, 0, 0), (y(.17), .176, .168, .154, 0, 0), (y(.29), .178, .166, .148, 0, 0), (y(.38), .174, .142, .138, 0, 0), (y(.446), .152, .108, .114, 0, 0), (y(.500), .086, .078, .082, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0225, .0205, .028), jaw=(.136, .112, .130), cheeks=.050, eye=(.066, .012, .0335, .0345), iris="#5c7a86", brow="#6b5a4c", browth=.0082, blush="#e8907c", lip="#b8625a", old=.40, rest=.24, lid="#c99e88", w=.032, lo=False, wing=.02, rs=(16, 28)); neck(b, J, SKIN, .050); ears(b, HC, SKIN, R[0] - .004); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    # hair cut to one length, a parting drawn with the ruler, a clip; a little gray
    cap(b, F, lambda a: np.interp(a, [-math.pi, -1.9, -1.16, -1.02, -.90, -.45, .30, .55, .90, 1.02, 1.16, 1.9, math.pi], [-.125, -.130, -.128, -.110, .000, .070, .124, .104, .000, -.110, -.128, -.130, -.125]), HAIR_, "all", .024, 40, 6, top=.012)
    V, T = tube([H(.126, .098, .112), H(.156, .056, .098)], [(.004, .009)] * 2, 5, up=(1, 0, .6)); b.add(V, T, "#3f4e63", hd, "all", .3, kind=GLOSS)
    shape(b, J, CO, COAT, CLOTH, n=24, folds=(5, .4)); arm(b, J, [.042, .066, .066, .062, .058, .056], COAT, CLOTH, to=.95, cuff=(COAT * .92, CLOTH)); s = surfof(CO, (5, .4)); B = "#7d6a4c"
    sheet(b, s, np.linspace(.350, y(.455), 9), [-.10, -.03, .04, .11], .006, COAT * 1.02, tw, "all", mid=(0, .8, 0), kind=CLOTH)
    for q in np.linspace(.400, y(.400), 8): p = s(q, .005, .008); button(b, p, nrm(p * [1, 0, 1]), .0120, (B,) * 5, tw(p), "all", 9)
    for g in (1, -1):          # (four big ones, two small ones, and one on the sleeve)
        for yy, a, wd, h in ((y(-.03), .82, .30, .115), (y(-.215), .80, .27, .095), (y(.150), .66, .24, .070), (y(.330), .66, .25, .080)): pocket(b, s, yy, g * a, wd, h, COAT, tw, .010, kind=CLOTH, btn=B)
        c = np.array(J["sh"]) + AD * .110; X = np.array([math.cos(A_), math.sin(A_), 0]) if (A_ := math.radians(40)) else 0; w = armw(J, "L" if g > 0 else "R", g); P = [[c + AD * dy + (X * math.cos(q) + np.array([0, 0, 1]) * math.sin(q)) * .069 for q in (-.55, -.18, .18, .55)] for dy in (.034, 0, -.034)]; V, T = fix(*grid(P, False), c); V, T = side(V, T, g); b.add(V, T, COAT * .94, w, "all", .7, kind=CLOTH)
    V, T = tube([s(y(.120), a, .005) for a in np.arange(17) * math.pi / 8], [(.015, .0045)] * 17, 6, up=(0, 1, 0), caps=(False, False)); b.add(V, T, COAT * .90, tw, "all", .6, kind=CLOTH)
    # the scarf: laid, not thrown; its ends tucked in
    CH = "#ffffff"; P = [[(math.sin(a) * (.080 + .030 * math.cos(t)), y(.508) + .034 * math.sin(t) - .012 * math.cos(a), math.cos(a) * (.076 + .030 * math.cos(t)) + .004) for t in np.arange(9) * math.pi / 4] for a in np.arange(23) * math.pi / 11]; RD, CR, DK = C("#b4503f"), C("#efe0c0"), C("#4b5a4e"); ck = lambda i, j: [[CR, RD], [DK, C("#6e3a34")]][i % 2][j % 2]; tiles(b, P, ck, {"chest": .7, "neck": .3}, kind=FLUFF, flip=True)
    P = [[s(q, a, .012 + .014 * math.cos(a * 5.2)) + [0, 0, .010] for a in np.linspace(-.26, .26, 6)] for q in np.linspace(y(.385), y(.500), 6)]; tiles(b, P, ck, {"chest": 1.}, kind=FLUFF)
    # the ruler, out of the top pocket (her right side)
    p = s(y(.330), -.66, .016); d = nrm([-.10, 1, .02]); X = nrm(np.cross(d, nrm(p * [1, 0, 1]))); Z = np.cross(X, d); q0 = lambda t, u, w_: p + d * t + X * u + Z * w_; V, T = fix(*grid([[q0(t, u, w_) for u, w_ in ((-.0145, -.002), (.0145, -.002), (.0145, .002), (-.0145, .002))] for t in (-.05, .125)], True, True, True), p + d * .04); b.add(V, T, "#e9c46a", {"chest": 1.}, "ruler", .4, crease=30, kind=GLOSS)
    for i in range(12): V, T = fix(*grid([[q0(-.03 + i * .0127 + e, u, .0026) for u in (-.0145, -.0145 + (.013 if i % 4 == 0 else .008))] for e in (-.0011, .0011)], False), p); b.add(V, T, "#3a2a18", {"chest": 1.}, "ruler", 0)
    trousers(b, J, [(-.06, .092, 0), (.20, .092, 0), (.50, .072, .002), (.85, .064, 0), (.955, .062, .004), (.965, .050, .004)], "#4a4f5e", CLOTH2)
    shoes(b, J, "#6a4a32", "#3a2a20", L=.122, W=.047, H=.058, open_=.10, part="shoes", sock=None, n=16)
    # the socks: yellow ducks on light blue
    legs(b, J, "#8fc4e6", [(.80, .046, -.003), (.90, .037, -.001), (1.0, .036, .004), (1.04, .034, .008)], "all", n=8, kind=WOOL); o = np.array(J["foot"]) * [1, 0, 1]
    for q, g in (("L", 1), ("R", -1)):
        w = {"foot" + q: 1.}; V, T = tube([o + p_ for p_ in ([0, .050, -.052], [0, .046, -.030], [0, .044, .005], [0, .036, .050], [0, .029, .092], [0, .027, .118])], [(.020, .026), (.034, .034), (.038, .036), (.030, .040), (.025, .041), (.016, .028)], 10, up=(0, 1, 0)); V, T = side(V, T, g); b.add(V, T, "#8fc4e6", w, "socks", .7, kind=WOOL); V, T = ball(o + [0, .028, .106], (.034, .022, .024), 8, 5); V, T = side(V, T, g); b.add(V, T, "#f2efe2", w, "socks", .7, kind=WOOL)
        for z, yy, sx in ((.052, .070, 0.), (.010, .058, .034), (.010, .058, -.034), (.070, .044, .034)):
            c = o + [sx, yy, z]; V, T = ball(c, (.0085 if sx else .015, .0085 if not sx else .012, .016), 7, 4); V, T = side(V, T, g); b.add(V, T, "#ffd23c", w, "socks", .2, kind=PLAIN); V, T = ball(c + [0 if not sx else sx * .10, .010, .013], .0085, 6, 4); V, T = side(V, T, g); b.add(V, T, "#ffd23c", w, "socks", .2); V, T = ball(c + [0 if not sx else sx * .14, .009, .0225], (.0045, .0028, .0055), 5, 3); V, T = side(V, T, g); b.add(V, T, "#f0761e", w, "socks", .2)
    hands(b, J, SKIN, None, fat=.96); return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.066, .012, .0345, .0375, MY], {"shoes": 1, "ruler": 1})
ALSO = ({"all", "shoes", "ruler"}, {"all", "socks", "ruler"})
