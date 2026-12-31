"""THE SMALL MAN WITH THE CLOCKS (season 2, chapter 5): in his sixties, small and slight, very neat. A blue shop coat done up to the tie, gray hair round a bald head, a trimmed mustache, round glasses; and round his neck the napkin he had on when it all began (part "napkin")."""
import men
from four import *
J = bones_(.660, .84, .94, .98); SKIN = C("#edc0a0"); HC = np.array([0, J["head"][1] + .156, .018]); R = (.164, .176, .164); MY = -.106; GREY, BLUE, SHIRT, WHITE_ = C("#9a958f"), C("#4a74a0"), C("#f3efe4"), C("#fdfaf2"); men.HC = HC; men.J = J
y = lambda q: J["hips"][1] + q * .84
SH = [(y(-.02), .148, .144, .140, 0, 0), (y(.12), .158, .156, .146, 0, 0), (y(.25), .162, .148, .138, 0, 0), (y(.36), .158, .130, .130, 0, 0), (y(.440), .138, .102, .108, 0, 0), (y(.500), .072, .066, .070, 0, 0)]
CO = [(y(-.300), .206, .196, .200, 0, .020), (y(-.285), .210, .200, .204, 0, .020), (y(-.10), .192, .184, .186, 0, .012), (y(.05), .178, .176, .168, 0, .004), (y(.14), .176, .176, .162, 0, 0), (y(.25), .180, .168, .154, 0, 0), (y(.36), .176, .146, .146, 0, 0), (y(.442), .152, .114, .120, 0, 0), (y(.492), .084, .078, .084, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0215, .0205, .027), jaw=(.134, .104, .132), cheeks=.055, eye=(.064, .012, .0345, .0400), iris="#4a6a86", brow="#8b8680", browth=.0088, blush="#ee8f78", lip="#bd6a5c", old=.75, rest=.12, lid="#c4967e", w=.030, lo=False, wing=0., bald=True, back=179, rs=(17, 28)); neck(b, J, SKIN, .052); ears(b, HC, SKIN, R[0] - .002, 1.04); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    # hair: a neat band from ear to ear, combed; nothing on top. A mustache, trimmed straight
    wreath(b, F, GREY, r=.034, y=(.040, -.020), a0=1.36, n=13)
    for k, zz in enumerate((.052, .022, -.010)): V, T = tube([HC + np.array([0, .012, -.006]) + nrm([x, math.sqrt(1 - x * x - (zz / .164) ** 2), zz / .164 + .10 * x]) * R * 1.004 for x in np.linspace(-.62, .60, 9)], [(.0022, .0035)] + [(.0036, .0062)] * 7 + [(.0014, .0020)], 5, up=(0, 1, 0)); b.add(V, T, GREY, hd, "all", .15, kind=HAIR, s=lambda v: v[:, 0] * .8)          # (three strands, combed across)
    for g in (1, -1): V, T = tube([F.at(g * x, MY + v, .007) for x, v in ((.002, .034), (.018, .036), (.034, .032), (.046, .027))], [(.0075, .008), (.0088, .0085), (.0070, .007), (.003, .003)], 6, up=(0, 1, 0)); b.add(V, T, GREY * 1.08, hd, "all", .4, kind=HAIR, s=lambda v: v[:, 0] * .8)
    glasses(b, lambda x, y_, z: H(max(-.168, min(.168, x)), y_, z), "#8a6a34", z=.176, y=.010, r=(.046, .046))
    # shirt, a small dark red tie, the coat done up, a pencil and a little screwdriver in its breast pocket
    shape(b, J, SH, SHIRT, PLAIN, n=16, hem=False); s = surfof(SH, (6, .4)); vee(b, s, ((y(.494), 1.4), (y(.482), .55), (y(.436), .12)), WHITE_, tw, (.006, .024), off=.012)
    V, T = ball(s(y(.462), 0, .012), (.013, .012, .008), 7, 5); b.add(V, T, "#8c3038", tw, "all", .4); V, T = tube([s(y(q), 0, .006) for q in (.455, .40, .33)], [(.009, .003), (.015, .003), (.018, .003)], 4, up=(0, .2, 1)); b.add(V, T, "#8c3038", tw, "all", .5, kind=CLOTH2)
    shape(b, J, CO, BLUE, CLOTH2, gap=0., folds=(5, .4), n=22, dark=.55); arm(b, J, [.042, .062, .062, .056, .052, .050], BLUE, CLOTH2, to=.96, cuff=(BLUE * .86, CLOTH2)); c = surfof(CO, (5, .4))
    for g in (1, -1): V, T = tube([c(y(q), g * a, .006) for q, a in ((.20, .10), (.27, .24), (.36, .42), (.440, .72), (.478, 1.5))], [(.005, .010), (.007, .024), (.007, .026), (.006, .022), (.005, .016)], 5, up=(0, .2, 1)); b.add(V, T, BLUE * 1.10, tw, "all", .7, kind=CLOTH2)
    for q in (-.10, -.01, .08, .17): p = c(y(q), .05, .006); button(b, p, nrm(p * [1, 0, 1]), .0100, ("#27405c",) * 5, tw(p), "all", 9)
    for g in (1, -1): pocket(b, c, y(-.035), g * .72, .24, .085, BLUE, tw, .007, False, kind=CLOTH2)
    pocket(b, c, y(.285), .62, .17, .052, BLUE, tw, .007, False, kind=CLOTH2)
    for a, col, tip in ((.56, "#e8b02c", "#e8cfa0"), (.69, "#c43c34", "#c9ced4")): p = c(y(.285), a, .010); V, T = tube([p, p + [0, .034, .002]], [.0048, .0048], 6); b.add(V, T, col, tw, "all", .4, kind=GLOSS); V, T = tube([p + [0, .034, .002], p + [0, .042, .002]], [.0046, .0014], 6); b.add(V, T, tip, tw, "all", .4)
    # the napkin: plain white, a corner down his front, and tied behind with two short ears. (Round his neck, not over his shoulders)
    ys, ws = [y(q) for q in (.185, .235, .29, .345, .40, .450, .486)], (.05, .22, .38, .54, .72, .96, 1.30); V, T = grid([[c(v, k * w, .031 + .005 * math.cos(k * 5 + i * .7)) for k in np.linspace(-1, 1, 11)] for i, (v, w) in enumerate(zip(ys, ws))], False); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if n[:, 2].sum() > 0 else T[:, ::-1]
    b.add(V, T, WHITE_, tw, "napkin", .75); b.add(V - nrm(V * [1, 0, 1]) * .003, T[:, ::-1], WHITE_ * .86, tw, "napkin", .5); ny = J["neck"][1]; Z = {"chest": .6, "neck": .4}
    V, T = tube([c(y(.476), a, .020) for a in (1.0, 1.35, 1.75, 2.15, 2.60, math.pi, 3.68, 4.13, 4.53, 4.93, 5.28)], [(.012, .017)] * 11, 6, up=(0, 1, 0)); b.add(V, T, WHITE_, tw, "napkin", .6); k = c(y(.476), math.pi, .020); V, T = ball(k, (.018, .016, .013), 8, 5); b.add(V, T, WHITE_, tw, "napkin", .5)
    for g in (1, -1): V, T = tube([k, k + [g * .030, .010, -.012], k + [g * .056, -.014, -.016]], [(.006, .007), (.007, .018), (.003, .014)], 5, up=(0, .2, 1)); b.add(V, T, WHITE_, tw, "napkin", .5)
    men.pants(b, J, "#565c66", CLOTH, "all", .90, [(J["hips"][1] - .05, .148, .142, .142, 0, 0), (J["hips"][1] - .015, .160, .154, .152, 0, 0), (J["hips"][1] + .06, .156, .154, .146, 0, 0)]); slippers(b, J, "#4a2e20", "#2a1a12", L=.122, W=.046, H=.054, heel=True, kind=GLOSS); hands(b, J, SKIN, None, fat=.98)
    return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.064, .012, .0345, .0400, MY], {"glasses": 1, "napkin": 1})
