"""TUVIA, forty-nine (chapter 6), of Tuvia's Towing: tall, broad, never in a hurry; whatever it is, he has had it on the hook. The yellow shirt and the slate trousers he always has on, the sleeves rolled up, a cap, a short red-brown beard, rubber boots, work gloves in his belt."""
import men
from wedding import *
SKIN = C("#e4a47f"); J = dict(hips=(0, .850, 0), spine=(0, .995, 0), chest=(0, 1.182, 0), neck=(0, 1.356, .006), head=(0, 1.410, .014), hair=(0, 1.68, -.02), sh=(.216, 1.310, 0), up=.218, fo=.220, hs=1.20, thigh=(.094, .842, 0), shin=(.090, .460, .002), foot=(.088, .084, -.008))
HC = np.array([0, 1.574, .024]); R = (.176, .186, .174); MY = -.108; YEL, SLATE, HAIRC, TEE = C("#f0a326"), C("#414f57"), C("#7a4426"), C("#4a4f55"); men.HC = HC; men.J = J
SH = [(.815, .186, .174, .170, 0, 0), (.90, .200, .198, .176, .004, 0), (1.00, .204, .202, .172, .005, 0), (1.12, .216, .194, .172, .002, 0), (1.23, .220, .170, .164, 0, 0), (1.316, .204, .130, .138, 0, 0), (1.354, .136, .096, .104, .004, 0), (1.376, .084, .076, .082, .006, 0)]
def slope(m, j, Z, col, kind=PLAIN, part="all", n=10, cuff=None, dark=.45):
    """a sleeve that goes on from the shoulder in one line instead of sitting on it like a ball. Z: [(how far down the arm, radius, how much lower than the arm's middle)], from inside the shoulder to its end; cuff: (how long, colour)"""
    sh = np.array(j["sh"]); at = lambda t, d=0.: sh + AD * t - np.array([0, d, 0]); e, r = Z[-1][0], Z[-1][1]
    for q, g in (("L", 1), ("R", -1)):
        w = armw(j, q, g); V, T = tube([at(t, d) for t, _, d in Z], [(a, a * 1.08) for _, a, _ in Z], n, up=(0, 0, 1), caps=(True, False)); V, T = side(V, T, g); m.add(V, T, col, w, part, kind=kind, s=lambda v: np.tile(np.cos(np.arange(n) * 2 * math.pi / n) * .06, 40)[:len(v)])
        V, T = grid([[at(t) + (TH * math.cos(z) + PN * math.sin(z)) * a for z in np.arange(n) * 2 * math.pi / n] for t, a in ((e, r * 1.03), (e - .055, r * .66))]); V, T = side(V, T, g); c = at(e - .028) * [g, 1, 1]; f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m.add(V, T if (f * (c - V[T].mean(1))).sum() > 0 else T[:, ::-1], C(col) * dark, w, part, .5)
        if cuff: V, T = tube([at(e - cuff[0]), at(e - cuff[0] + .004), at(e - .002), at(e + .002)], [(r * k, r * k * 1.08) for k in (1.01, 1.09, 1.12, 1.02)], n, up=(0, 0, 1), caps=(True, True)); V, T = side(V, T, g); m.add(V, T, cuff[1], w, part, .8, crease=50, kind=kind)
def cap_(b):
    ax = rot([1, 0, 0], -.13); o = HC + [0, .082, -.008]; P = lambda x, y, z: o + ax @ np.array([x, y, z])
    ring = lambda k, y, a: [P(math.sin(t) * R[0] * k, y, math.cos(t) * R[2] * k * 1.05) for t in a]
    for a, col in ((np.linspace(-.80, .80, 8), YEL * 1.02), (np.linspace(.80, 2 * math.pi - .80, 15), SLATE * .92)):          # (yellow in front, over the bill)
        V, T = fix(*grid([ring(k, y, a) for k, y in ((1.055, -.004), (1.085, .002), (1.09, .030), (1.03, .072), (.84, .108), (.50, .132), (.04, .142))], False), o + [0, .02, 0]); b.add(V, T, col, hd, "all", .7, kind=CLOTH)
    V, T = ball(P(0, .143, 0), (.012, .007, .012), 7, 3); b.add(V, T, SLATE, hd, "all", .3)
    A = np.linspace(-1.05, 1.05, 11); r = lambda k, y, d: [P(math.sin(t) * R[0] * k, y - .020 * (1 - math.cos(t)) * d - .016 * d * math.cos(t), math.cos(t) * R[2] * 1.05 + .010 + d * .088 * max(0, math.cos(t)) ** .6) for t in A]
    V, T = fix(*grid([r(1.05, -.006, 0), r(1.07, -.007, 1), r(1.08, .001, 1.02), r(1.08, .008, 0)], False), o + [0, 0, .20]); b.add(V, T, SLATE * .92, hd, "all", .6, kind=CLOTH)
def boots(b):
    for q, g in (("L", 1), ("R", -1)):          # (to the middle of the shin; the trousers are in them)
        o = np.array(J["foot"]) * [1, 0, 1]; ft = np.array(J["foot"]); w = {"foot" + q: 1.}; n = 12; a = np.arange(n) * 2 * math.pi / n; L, back, W = .148, .072, .058; zc, zl = (L - back) / 2, (L + back) / 2; ring = lambda k, y, z=0., u=0.: [o + [math.sin(t) * W * k * (1 + .12 * math.cos(t)), y - u * S(0, 1, math.cos(t)), zc + z + math.cos(t) * zl * k] for t in a]
        V, T = fix(*grid([ring(.97, 0), ring(1.07, .005), ring(1.07, .028), ring(1.0, .031)], True, True), o + [0, .014, zc]); V, T = side(V, T, g); b.add(V, T, "#1c1d20", w, "all", .7)
        V, T = fix(*grid([ring(.99, .029), ring(1.0, .060), ring(.90, .092, -.006, .014), ring(.62, .118, -.028, .026)], True, False, True), o + [0, .04, zc]); V, T = side(V, T, g); b.add(V, T, "#30343a", w, "all", .8, kind=GLOSS)
        wb = lambda p, q=q: {"shin" + q: float(S(.10, .16, p[1])), "foot" + q: 1 - float(S(.10, .16, p[1]))}; V, T = tube([ft + [0, y, z] for y, z in ((-.010, .004), (.050, .000), (.120, .000), (.205, .002), (.212, .002), (.226, .002), (.222, .002), (.170, .002))], [.052, .055, .064, .080, .086, .085, .077, .064], 11, up=(0, 0, 1), caps=(False, False)); V, T = side(V, T, g); b.add(V, T, lambda v, _: np.where((v[:, 1] > .292)[:, None], C("#c98a1e"), C("#30343a")), wb, "all", .7, kind=GLOSS)
def build():
    f, b = Mesh(), Mesh(); tw = torsow(J); H = lambda x, y, z: HC + [x, y, z]
    F = visage(f, HC, R, SKIN, MY, nose=(.0290, .0270, .037), jaw=(.154, .126, .142), cheeks=.056, eye=(.066, .012, .0340, .0380), iris="#4a5a38", pupil=(.0250, .0285), brow="#5c3018", browth=.0135, blush="#d9775c", lip="#a9574a", w=.036, lo=False, wing=0., old=.55, rest=.27, lid="#bf8363", bald=True, back=165, rs=(17, 28))
    F.line([(-.046, .100), (0, .106), (.048, .099)], .0017, .24, sides=(1,), mv={"browL": ((0, .005), 1.9), "browR": ((0, .005), 1.9)})
    for q, c in ((.020, .030), (.006, .004)): F.line([(.106, q), (.119, (q + c) / 2 + .001), (.131, c)], .0016, .30, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})
    neck(b, J, SKIN, .066); ears(b, HC, SKIN, R[0] - .001, 1.15); paws(b, J, SKIN, fat=1.14)
    men.shorthair(b, F, "all", HAIRC, .012); beard(b, F, MY, HAIRC * 1.06, long=.034, n=13, off=.013)
    for g in (1, -1): V, T = tube(bend([H(g * .005, -.074, .194), H(g * .036, -.082, .187), H(g * .066, -.106, .162)], 5), [(.007, .011), (.010, .015), (.009, .013), (.006, .009), (.002, .003)], 6, up=(0, .3, 1)); b.add(V, T, HAIRC * 1.18, hd, "all", .6, kind=HAIR, s=lambda v: v[:, 0] * 1.4)
    trousers(b, J, [(-.06, .104, 0), (.20, .106, 0), (.46, .092, .002), (.62, .086, 0), (.70, .076, 0), (.80, .060, 0)], SLATE, CLOTH, "all", n=10); shape(b, J, [(.780, .178, .170, .170, 0, 0), (.815, .199, .189, .186, 0, 0), (.876, .206, .204, .182, .004, 0), (.888, .196, .194, .172, .004, 0)], SLATE, CLOTH, "all", n=16, hem=False); boots(b)
    # the shirt: open at the neck, the grey one under it
    s = surfof(SH, (6, .4)); shape(b, J, [(1.17, .200, .172, .158, 0, 0), (1.25, .200, .156, .152, 0, 0), (1.312, .176, .116, .124, 0, 0), (1.350, .106, .086, .092, .004, 0), (1.372, .078, .073, .076, .006, 0)], TEE, PLAIN, "all", n=16, hem=False)
    gap = lambda y: float(np.interp(y, [1.19, 1.24, 1.30, 1.35, 1.376], [.0, .16, .40, .80, 1.15])); n = 22; ys = [.880, .93, 1.02, 1.11, 1.19, 1.24, 1.295, 1.335, 1.360, 1.376]
    V, T = grid([[s(y, x, 0) for x in np.linspace(gap(y), 2 * math.pi - gap(y), n)] for y in ys], False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (q * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T; b.add(V, T, YEL, tw, "all", kind=CLOTH)
    V, T = tube([s(y, .012, .004) for y in (.890, 1.00, 1.10, 1.195)], [(.004, .012)] * 4, 4, up=(0, .2, 1)); b.add(V, T, YEL * .86, tw, "all", .6)
    for y in (.95, 1.04, 1.13): V, T = ball(s(y, .012, .009), (.008, .008, .004), 6, 3); b.add(V, T, "#f6e6c0", tw, "all", .3)
    for g in (1, -1): V, T = tube([s(y, g * a, o) for y, a, o in ((1.205, .05, .004), (1.262, .30, .010), (1.318, .62, .014), (1.366, 1.25, .014), (1.388, 2.2, .010), (1.392, 3.1416, .008))], [(.004, .008), (.006, .026), (.007, .032), (.008, .026), (.008, .022), (.008, .020)], 6, up=(0, .3, 1)); b.add(V, T, YEL * .90, tw, "all", .7, kind=CLOTH)
    c = s(1.165, .62, .004); X = nrm(np.array([.84, 0, -.54])); D = nrm(np.array([.54, .1, .84]))          # (a pocket on his left, his name on the right: a white oval, nobody can read it)
    for h0, h1, o, w_, col in ((-.060, .020, .008, .036, YEL * .90), (.006, .026, .012, .038, YEL * .78)): V, T = fix(*grid([[c + X * x + np.array([0, y, 0]) + D * z for x, z in ((-w_, o), (w_, o), (w_, o - .007), (-w_, o - .007))] for y in (h0, h1)], True, True, True), c); b.add(V, T, col, tw, "all", .5, crease=40)
    c = s(1.172, -.60, .006); X = nrm(np.array([.84, 0, .54])); D = nrm(np.array([-.54, .1, .84])); Y = np.cross(D, X)
    for k, o, col in ((1, .002, "#b5342c"), (.80, .004, "#f7efdf")): P = [c + X * math.cos(t) * .038 * k + Y * math.sin(t) * .021 * (k if k == 1 else .72) + D * o for t in np.arange(12) * math.pi / 6]; V = np.array(P + [c + D * (o + .001)]); T = np.array([[i, (i + 1) % 12, 12] for i in range(12)]); e = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) @ D; b.add(V, T if e.sum() > 0 else T[:, ::-1], col, tw, "all", 0)
    slope(b, J, [(-.030, .030, .022), (-.004, .054, .021), (.045, .069, .013), (.13, .076, .004), (.20, .078, 0), (.236, .077, 0)], YEL, CLOTH, cuff=(.036, YEL * .86)); sleeves(b, J, SKIN, [.055, .054, .050, .041, .034], "all", to=1.02, start=J["up"] * .90, rings=5, n=9, kind=SKINNY, lining=SKIN, ao=.25)
    V, T = tube([s(.884, a, .014) for a in np.linspace(0, 2 * math.pi, 19)], [(.019, .005)] * 19, 4, up=(0, 1, 0), caps=(False, False)); b.add(V, T, "#241c18", tw, "all", .6); V, T = fix(*grid([[s(.884 + y, x, o) for x, y in ((-.11, -.023), (.11, -.023), (.11, .023), (-.11, .023))] for o in (.014, .023)], True, False, True), s(.888, 0, .01)); b.add(V, T, "#aab0b6", tw, "all", .4, crease=40, kind=GOLD)
    hw = {"hips": .55, "thighR": .45}          # (the gloves, over his belt on the right)
    for d, col in ((0, C("#c58a4b")), (.030, C("#b0763b"))):
        a = -1.25 - d * 3; P = [s(.905, a, .012 + d * .3), s(.900, a, .026 + d * .3), s(.860, a, .030 + d * .3) + [-.004, 0, 0], s(.830, a, .032 + d * .3) + [-.012, -.030 + d, 0]]; V, T = tube(P, [(.008, .024), (.010, .030), (.012, .036), (.010, .030)], 6, up=(1, 0, 0)); b.add(V, T, col, hw, "all", .6)
        for k in (-1, 0, 1): e = P[-1]; V, T = tube([e + [0, .008, k * .018], e + [-.004, -.045 - .006 * (k == 0), k * .022]], [(.008, .010), (.006, .008)], 5); b.add(V, T, col * .96, hw, "all", .5)
    cap_(b)
    return J, f.done(), b.done(), lambda p: {"all"}, extras(J, HC, [.066, .012, .0340, .0380, MY], {})
