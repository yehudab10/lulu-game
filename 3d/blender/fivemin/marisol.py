"""MARISOL (season 2): thirty-five, runs the crane on the roof, and right now she's eating. Coveralls with the sleeves rolled up, an orange vest (vest), a yellow hard hat (hat), a black braid over her shoulder, boots.
In her right hand (propR), its upper end toward her thumb: a sandwich as long as her arm (sub), or what's left of it (rest)."""
import men
from four import *
J = bones_(.785, .95, 1.02, 1.); SKIN = C("#cc9268"); HC = np.array([0, J["head"][1] + .160, .018]); R = (.172, .180, .170); MY = -.104; HAIR_, BLUE, OR, SILV, YEL = C("#3f2b23"), C("#4f6f94"), C("#f47a20"), C("#dfe6e4"), C("#f5c22e"); men.HC = HC; men.J = J
y = lambda q: J["hips"][1] + q * .95
CO = [(y(.01), .160, .148, .156, 0, 0), (y(.06), .168, .158, .160, 0, 0), (y(.13), .164, .154, .146, 0, 0), (y(.24), .172, .166, .142, .004, 0), (y(.34), .174, .154, .140, .004, 0), (y(.43), .154, .114, .118, 0, 0), (y(.500), .080, .070, .074, 0, 0)]
VE = [(y(.03), .206, .194, .198, 0, .006), (y(.045), .208, .196, .200, 0, .006), (y(.14), .196, .186, .176, 0, .004), (y(.24), .198, .192, .168, .004, 0), (y(.34), .196, .176, .162, .004, 0), (y(.425), .172, .134, .136, 0, 0), (y(.470), .120, .100, .106, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0225, .0215, .027), jaw=(.140, .116, .136), cheeks=.056, eye=(.067, .013, .0360, .0400), iris="#3a2114", brow="#2a1c18", browth=.0084, blush="#e07a5c", tip="#d3785a", lip="#b8503f", old=.1, lines=False, rest=.26, lid="#b87c58", w=.034, lo=False, wing=.12, rs=(16, 28)); neck(b, J, SKIN, .052); ears(b, HC, SKIN, R[0] - .002); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    for g in (1, -1): V, T = ball(H(g * (R[0] + .010), -.056, .010), .0085, 6, 4); b.add(V, T, "#e8b53c", hd, "all", .2, kind=GOLD)
    cap(b, F, lambda a: np.interp(abs(a), [0, .5, .95, 1.25, 1.9, math.pi], [.112, .096, .040, -.040, -.096, -.116]), HAIR_, "all", .016, 20, 5, top=.010)
    # the braid: from the back over her left shoulder
    P = bend([H(.10, -.075, -.128), H(.165, -.150, -.090), H(.184, -.225, .020), H(.158, -.300, .122), H(.132, -.390, .164), H(.124, -.470, .176)], 19); bw = lambda p: (lambda k: {"head": k, "chest": 1 - k})(float(S(HC[1] - .24, HC[1] - .10, p[1])))
    for i, p in enumerate(P[:-1]): d = nrm(P[i + 1] - P[i]); sd = nrm(np.cross(d, [0, .2, 1])); k = 1 - .35 * i / 18; V, T = ball(p + sd * (.010 if i % 2 else -.010) * k, (.034 * k, .030 * k, .027 * k), 8, 4, rot([0, 0, 1], .7 if i % 2 else -.7)); b.add(V, T, HAIR_ * (1.05 + .12 * (i % 2)), bw, "all", .7, kind=HAIR, s=lambda v, i=i: (v[:, 0] + v[:, 1]) * 1.2 + i)
    V, T = ball(P[-1], (.019, .012, .019), 7, 4); b.add(V, T, OR, bw, "all", .4); V, T = tube([P[-1], P[-1] + [0, -.030, .004], P[-1] + [0, -.062, .004]], [.014, .019, .004], 6); b.add(V, T, HAIR_ * 1.1, bw, "all", .5, kind=HAIR, s=lambda v: v[:, 0] * 2)
    shape(b, J, CO, BLUE, CLOTH, n=18, hem=False); s = surfof(CO, (6, .4)); arm(b, J, [.042, .066, .066, .064, .062], BLUE, CLOTH, to=.60, rings=6, cuff=(BLUE * 1.18, CLOTH)); sleeves(b, J, SKIN, [.047, .047, .043, .036, .031], "all", to=1.02, start=J["up"] * 1.10, rings=5, n=8, kind=SKINNY, lining=SKIN, ao=.25)
    vee(b, s, ((y(.490), 1.4), (y(.476), .55), (y(.415), .10)), BLUE * 1.14, tw, (.006, .028), off=.012, kind=CLOTH); V, T = tube([s(q, 0, .003) for q in np.linspace(y(.02), y(.41), 6)], .0042, 4, up=(1, 0, 0)); b.add(V, T, "#d9c79a", tw, "all", .3, kind=GOLD)
    shape(b, J, VE, OR, CLOTH2, "vest", n=22, gap=.34, folds=(5, .4), dark=.6); v = surfof(VE, (5, .4)); A = np.linspace(.36, 2 * math.pi - .36, 19)
    for q in (.10, .225): sheet(b, v, [y(q - .020), y(q + .020)], A, .004, SILV, tw, "vest", mid=(0, y(.2), 0), kind=GLOSS, thick=False)
    for g in (1, -1): V, T = tube([v(y(q), g * a, .005) for q, a in ((.045, .60), (.14, .60), (.24, .60), (.34, .72), (.425, 1.0))], [(.003, .019)] * 5, 4, up=(0, .2, 1)); b.add(V, T, SILV, tw, "vest", .4, kind=GLOSS)
    men.pants(b, J, BLUE, CLOTH, "all", 1.02, [(J["hips"][1] - .05, .164, .154, .162, 0, 0), (J["hips"][1] - .015, .182, .172, .180, 0, 0), (J["hips"][1] + .050, .176, .164, .168, 0, 0)]); sash(b, surfof([(J["hips"][1] - .015, .182, .172, .180, 0, 0), (J["hips"][1] + .050, .176, .164, .168, 0, 0)], (6, .4)), J["hips"][1] + .040, .016, BLUE * .72, tw, "all", n=18, off=.004, kind=CLOTH)
    for q, g in (("L", 1), ("R", -1)): o = np.array(J["foot"]) * [1, 0, 1]; V, T = tube([o + [0, .055, .0], o + [0, .098, -.003]], [.052, .050], 9, caps=(False, True)); V, T = side(V, T, g); b.add(V, T, "#8a5a30", {"foot" + q: 1.}, "all", .7)
    slippers(b, J, "#9a6634", "#3a2a1c", L=.140, W=.056, H=.074, heel=True, kind=PLAIN); hands(b, J, SKIN, None, fat=1.02)
    # the hard hat
    ax = rot([1, 0, 0], -.10); a = np.arange(24) * math.pi / 12; o = HC + [0, .074, -.004]; Q = lambda r, h, br=0.: [o + ax @ np.array([math.sin(t) * (r + br * .12), h - .004 * math.cos(t), math.cos(t) * r * 1.08 + br * max(0, math.cos(t)) ** 1.5]) for t in a]
    V, T = fix(*grid([Q(.182, 0), Q(.200, -.004, .045), Q(.202, .004, .047), Q(.192, .010, .006), Q(.186, .060), Q(.158, .112), Q(.100, .146), Q(.004, .158)], True, False, True), o + [0, .05, 0]); b.add(V, T, YEL, hd, "hat", .7, kind=GLOSS); V, T = tube([o + ax @ np.array([0, .010 + .160 * math.sin(t) * 1.0, math.cos(t) * .196]) for t in np.linspace(.15, math.pi - .15, 11)], [(.012, .022)] * 11, 5, up=(1, 0, 0)); b.add(V, T, YEL * 1.02, hd, "hat", .4, kind=GLOSS); V, T = ball(o + ax @ np.array([0, .050, .202]), (.026, .022, .006), 9, 4); b.add(V, T, "#f6f1e4", hd, "hat", .3, kind=GLOSS)
    # the sandwich, along her thumb: a long roll, all sorts of things looking out, paper round the lower half
    g3 = np.array([-1, 1, 1]); X, Y, Z = AD * g3, PN * g3, np.asarray(TH, float); h = np.array(J["sh"]) * g3 + AD * g3 * (J["up"] + J["fo"] + .070 * J["hs"]) + Y * .046; w = {"propR": 1.}; Q = lambda p: h + X * p[0] + Y * p[1] + Z * p[2]
    for part, z1 in (("sub", .285), ("rest", .100)):
        z0 = -.225; L = z1 - z0; bite = lambda zz, k: 1.
        def roll(sgn, col, kind):
            P = [];
            for t in np.linspace(0, 1, 13):
                z = z0 + L * t; e = min(1, t / .10) ** .5 * (min(1, (1 - t) / .10) ** .5 if part == "sub" else 1); P.append([Q((math.cos(q) * .046 * e, sgn * (.010 + math.sin(q) * .040 * e), z)) for q in np.linspace(0, math.pi, 8)] + [Q((-.040 * e, sgn * .008, z)), Q((.040 * e, sgn * .008, z))])
            V, T = fix(*grid(P, True, True, True), Q((0, sgn * .02, z0 + L / 2))); b.add(V, T, lambda v, n: np.outer(.82 + .22 * S(-.4, .8, (n @ Y) * sgn), col), w, part, .5, kind=kind)
        roll(1, C("#c98a3e"), PLAIN); roll(-1, C("#d79a4c"), PLAIN); k = 11 if part == "sub" else 7
        for i in range(k):
            z = z0 + .03 + (L - .05) * i / (k - 1)
            for g in (1, -1): V, T = ball(Q((g * .046, .001, z)), (.013, .008, .026), 6, 3, np.stack([X, Y, Z], 1)); b.add(V, T, ("#5fae4a", "#d8402f", "#f3d06a", "#5fae4a", "#e9a59a")[(i + (g > 0) * 2) % 5], w, part, .3, kind=GLOSS if i % 2 else PLAIN)
        if part == "rest":          # (where she bit)
            for i in range(5): V, T = ball(Q((-.034 + .017 * i, (.012 if i % 2 else -.012), z1)), (.013, .016, .010), 6, 3, np.stack([X, Y, Z], 1)); b.add(V, T, "#f6e3b8" if i % 2 == 0 else "#5fae4a", w, part, .3)
        pz = [(-.232, .030), (-.226, .054), (-.12, .058), (-.02, .060), (.010, .066)]; V, T = grid([[Q((math.cos(q) * r * 1.0, math.sin(q) * r, z + (.012 * math.cos(q * 5) if i == 4 else 0))) for q in np.arange(14) * math.pi / 7] for i, (z, r) in enumerate(pz)], True, True, False); V, T = fix(V, T, Q((0, 0, -.1))); b.add(V, T, "#f7f3e8", w, part, .5); b.add(V[14:], np.array([t - 14 for t in T if t.min() >= 14 and t.max() < 70])[:, ::-1], "#d9d2c0", w, part, .5)
    return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.067, .013, .0360, .0400, MY], {"vest": 1, "hat": 1, "sub": 1})
ALSO = ({"all"}, {"all", "vest", "rest"})
LOOKS = [{"all", "vest", "hat"}, {"all", "vest"}, {"all", "hat"}, {"all"}]          # (kit.unseen: what she can have on. The sandwich stays whole: one looks into its paper)
