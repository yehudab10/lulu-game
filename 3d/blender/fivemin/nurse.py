"""THE NURSE (season 2, 4.2): forty-five, comes home at twenty to seven every evening and can barely keep her eyes open. Pale green tunic and trousers, a long lilac cardigan that she has buttoned up wrong by one, thick white shoes, a knot of dark hair that has slid to one side over the shift.
No cap, no cross, nothing written on her, no stripes, no fringes. Parts: mask (a sleep mask, pushed up on her forehead), bag (over her left shoulder)."""
import men
from four import *
J = bones_(.735, .94, 1.00, 1.); SKIN = C("#d9a27c"); HC = np.array([0, J["head"][1] + .160, .018]); R = (.172, .176, .168); MY = -.104; HAIR_, MINT, LILAC, WHITE, CORAL, ROSE = C("#3a2722"), C("#a9cfba"), C("#9c8fb8"), C("#fbfaf6"), C("#d9694f"), C("#e58fa0"); men.HC = HC; men.J = J
y = lambda q: J["hips"][1] + q * .94
TU = [(y(-.10), .178, .164, .176, 0, .006), (y(.02), .172, .160, .168, 0, .003), (y(.13), .162, .154, .146, 0, 0), (y(.24), .170, .166, .142, .004, 0), (y(.34), .172, .154, .140, .004, 0), (y(.43), .152, .112, .116, 0, 0), (y(.497), .080, .070, .074, 0, 0)]
CA = [(y(-.175), .214, .200, .212, 0, .010), (y(-.160), .217, .203, .215, 0, .010), (y(-.04), .206, .194, .202, 0, .006), (y(.08), .196, .188, .182, 0, .004), (y(.20), .198, .194, .172, .004, 0), (y(.32), .198, .180, .166, .004, 0), (y(.415), .178, .140, .140, 0, 0), (y(.468), .118, .098, .104, 0, 0), (y(.486), .094, .084, .090, 0, 0)]
def outward(V, T):
    n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return V, (T[:, ::-1] if (n * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T)
def build():
    f, b = Mesh(), Mesh(); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    F = visage(f, HC, R, SKIN, MY, nose=(.0235, .0220, .027), jaw=(.146, .114, .138), cheeks=.062, eye=(.067, .010, .0365, .0400), iris="#3a2114", brow="#33221c", browth=.0080, blush="#dc7a62", tip="#dd8a72", lip="#b8584c", old=.45, lines=False, rest=.40, lid="#bd8568", w=.034, lo=False, wing=.06, rs=(16, 28))
    F.line([(.040, -.036), (.066, -.045), (.092, -.036)], .0017, .30); neck(b, J, SKIN, .053); ears(b, HC, SKIN, R[0] - .002)          # (what a night leaves under one's eyes)
    for g in (1, -1): V, T = ball(H(g * (R[0] + .010), -.056, .010), .0080, 6, 4); b.add(V, T, "#e8b53c", hd, "all", .2, kind=GOLD)
    # her hair: pulled back in the morning, by now it does what it likes. The knot has slid over her right ear
    cap(b, F, lambda a: np.interp(abs(a), [0, .5, .95, 1.25, 1.9, math.pi], [.118, .100, .040, -.044, -.100, -.120]), HAIR_, "all", .016, 22, 6, top=.012)
    K = H(-.078, .150, -.104); puffs(b, [(K, (.066, .058, .062)), (K + [-.030, -.020, .014], (.040, .036, .040)), (K + [.032, .016, -.006], (.038, .034, .040))], HAIR_, n=11, k=7)
    d = nrm(K - HC); u = nrm(np.cross(d, [0, 0, 1])); v_ = np.cross(d, u); V, T = tube([K - d * .042 + (u * math.cos(t) + v_ * math.sin(t)) * .050 for t in np.linspace(0, 2 * math.pi, 13)], [.011] * 13, 6, up=d, caps=(False, False)); b.add(V, T, CORAL, hd, "all", .5, kind=WOOL)
    for Q, r in (([(.030, .172, .080), (.078, .128, .146), (.112, .046, .138), (.120, -.022, .118)], .0085), ([(-.050, .172, .072), (-.104, .110, .124), (-.150, .010, .094), (-.146, -.062, .080)], .0090), ([(-.132, .160, -.120), (-.176, .118, -.134), (-.190, .050, -.112), (-.176, .000, -.100)], .0075), ([(.060, -.060, -.156), (.084, -.130, -.126), (.074, -.180, -.106)], .0080)):
        P = bend([H(*q) for q in Q], 9); V, T = tube(P, [(r * .5 * q, r * q) for q in (.6, .9, 1, 1, .95, .85, .7, .5, .2)], 6, up=(0, .3, 1)); b.add(V, T, HAIR_ * 1.12, hd, "all", .5, kind=HAIR, s=lambda v: v[:, 1] * 1.6)
    # tunic, trousers
    shape(b, J, TU, MINT, CLOTH, n=20, hem=False); s = surfof(TU, (6, .4)); vee(b, s, ((y(.490), 1.4), (y(.470), .60), (y(.372), .04)), MINT * 1.10, tw, (.006, .024), off=.010, kind=CLOTH)
    hy = J["hips"][1]; men.pants(b, J, MINT * .94, CLOTH, "all", .98, [(hy - .05, .160, .150, .158, 0, 0), (hy - .015, .172, .162, .170, 0, 0), (hy + .050, .164, .152, .158, 0, 0)])
    # the cardigan: open at the neck, one side a button lower than the other
    c = surfof(CA, (7, .4)); gap = lambda h: float(np.interp(h, [y(-.175), y(.24), y(.33), y(.42), y(.486)], [-.06, -.06, .16, .62, 1.10])); YS = [y(k) for k in (-.175, -.160, -.10, -.03, .05, .13, .20, .26, .32, .37, .415, .450, .486)]
    skew = lambda h, a: h + (.020 if a > 0 else -.022) * math.exp(-abs(a) / .75) * float(S(y(.40), y(.18), h)); turn = lambda a: a if a <= math.pi else a - 2 * math.pi
    V, T = outward(*grid([[c(skew(h, 1e-6 + g * abs(a)) if abs(a) > .07 else skew(h, g * .07), a, .004 if g > 0 else 0) for a, g in [(turn(q), 1 if i < 13 else -1) for i, q in enumerate(np.linspace(gap(h), 2 * math.pi - gap(h), 25))]] for h in YS], False)); b.add(V, T, LILAC, tw, "all", kind=WOOL)
    for g in (1, -1): V, T = tube([c(skew(h, g * .07), g * gap(h), .009 if g > 0 else .005) for h in YS], [(.005, .017)] * len(YS), 5, up=(0, .2, 1)); b.add(V, T, LILAC * .84, tw, "all", .6, kind=WOOL)
    for h in (-.13, -.045, .040, .125, .21): p = c(y(h), .02, .020); button(b, p, nrm(p * [1, 0, 1]), .0125, ("#f3ead6",) * 5, tw(p), "all", 9)
    V, T = tube([c(skew(y(-.170), turn(a)), a, .004) for a in np.linspace(.05, 2 * math.pi - .05, 23)], [(.019, .008)] * 23, 5, up=(0, 1, 0)); b.add(V, T, LILAC * .84, tw, "all", .7, kind=WOOL)
    for g in (1, -1): pocket(b, c, y(-.005), g * .82, .28, .080, LILAC * .93, tw, off=.013, flap=False, kind=WOOL)
    arm(b, J, [.044, .070, .070, .066, .060], LILAC, WOOL, to=.93, rings=8, cuff=(LILAC * .84, WOOL)); sleeves(b, J, SKIN, [.040, .040, .038, .034, .031], "all", to=1.02, start=J["up"] + J["fo"] * .55, rings=3, n=8, kind=SKINNY, lining=SKIN, ao=.25)
    slippers(b, J, WHITE, "#e9e6de", L=.130, W=.051, H=.064, heel=True, kind=PLAIN); hands(b, J, SKIN, None, fat=1.02)
    # the mask: two soft lobes on her forehead, a band round her head
    m = lambda a, h, off: F.at([math.sin(a) * .128], [.104 + h + .008 * math.sin(a * 1.5)])[0] + np.array([0, 0, off]); rows = [[m(a, k * (.034 - .012 * math.exp(-(a / .20) ** 2) * (1 if k < 0 else .3)) * max(.25, math.cos(a * .86)) ** .5, e) for a in np.linspace(-1.35, 1.35, 15)] for k, e in ((-1, .010), (-.9, .024), (0, .031), (.9, .034), (1, .022))]
    V, T = grid(rows, False); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if n[:, 2].sum() < 0 else T; b.add(V, T, ROSE, hd, "mask", .3, kind=GLOSS)
    for g in (1, -1): V, T = tube([m(g * (.34 + .20 * math.cos(t)), -.002 - .009 * math.sin(t), .0335) for t in np.linspace(.2, math.pi - .2, 7)], .0024, 4); b.add(V, T, "#7a3547", hd, "mask", .2)          # (two sleeping eyes are sewn on it)
    V, T = tube([HC + [math.sin(a) * r_ * (R[0] + .026), h_, math.cos(a) * r_ * (R[2] + .026)] for a, h_ in [(a, .098 - .050 * max(0, -math.cos(a))) for a in np.linspace(.80, 2 * math.pi - .80, 21)] for r_ in [math.sqrt(1 - (h_ / (R[1] + .024)) ** 2)]], [(.004, .011)] * 21, 5, up=(0, 1, 0)); b.add(V, T, ROSE * .72, hd, "mask", .5)
    # the bag: soft, big, everything's in it
    o = np.array([.262, y(-.02), -.030]); w = {"chest": .55, "spine": .45}; P = [[o + [math.cos(t) * a, h + .012 * math.cos(t * 2) * (k == 5), math.sin(t) * d_] for t in np.arange(16) * math.pi / 8] for k, (h, a, d_) in enumerate(((-.150, .010, .040), (-.150, .050, .092), (-.120, .066, .122), (-.04, .066, .124), (.05, .050, .116), (.105, .034, .108), (.100, .022, .096), (.02, .018, .086)))]
    V, T = fix(*grid(P, True, True, False), o + [0, -.06, 0]); b.add(V, T, CORAL, w, "bag", .7, kind=CLOTH)
    for g in (1, -1): V, T = tube(bend([o + [-.030, .085, .070], [.226, y(.18), .098], [.186, y(.33), .128], [.150, y(.425), .092], [.130, y(.482), .010]] if g > 0 else [o + [-.030, .085, -.060], [.232, y(.22), -.092], [.190, y(.38), -.104], [.150, y(.46), -.060], [.130, y(.482), -.002]], 13), [(.005, .012)] * 13, 5, up=(1, .4, 0)); b.add(V, T, CORAL * .74, lambda p: {"chest": 1.} if p[1] > y(.25) else w, "bag", .5)
    V, T = tube([o + [.010, .070, .030], o + [.014, .150, .036]], [.021, .020], 8); b.add(V, T, "#c9dfe6", w, "bag", .3, kind=GLOSS); V, T = ball(o + [.0145, .160, .036], (.022, .014, .022), 8, 4); b.add(V, T, "#3f5b73", w, "bag", .3)          # (her flask looks out)
    return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.067, .010, .0365, .0400, MY], {"mask": 1, "bag": 1})
LOOKS = [{"all"}, {"all", "mask"}, {"all", "bag"}, {"all", "mask", "bag"}]
