"""WHAT BELONGS TO COMMISSIONER PLATZ: each a thing by itself, its foot at 0. blanket (folded edge to edge) · kettle (its cord wound up) · plant · belt (the seat belt round the plant) · glass with a toothbrush · notebook with the pen on it · screwdriver · lunch: half a sandwich (egg; the cut side to +x) · signs (a stack of them, from the trunk) · coat (the raincoat, hanging on a hook) · fold (the same over an arm: the arm goes through 0 along x) · and the pigeon: legs, body and head apart, so it can nod."""
from platz import *
import platz
THINGS = ("platzblanket", "platzkettle", "platzplant", "platzbelt", "platzglass", "platzbook", "platzdriver", "platzlunch", "platzsigns", "platzcoat", "platzfold", "pigeonlegs", "pigeonbody", "pigeonhead"); FAR = .16; DK_ = C("#2d2e35")
def add(m, V, T, col, kind=PLAIN, ao=1., crease=None, s=None): m.add(V, T, col, {}, "all", ao, crease=crease, kind=kind, s=s)
def box(m, c, s, col, R=None, kind=PLAIN, ao=1.):
    P = np.array([[(u * s[0], v * s[1], z * s[2]) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z in (-1, 1)], float); P = P if R is None else P @ np.asarray(R).T; V, T = fix(*grid(P + np.asarray(c, float), True, True, True)); add(m, V, T, col, kind, ao, 20)
def pil(m, c, r, col, R=None, n=(14, 8), e=.42, kind=PLAIN, ao=1.):
    sq = lambda v: np.sign(v) * np.abs(v) ** e; P = np.array([[(sq(math.sin(t)) * sq(math.sin(a)) * r[0], sq(math.cos(t)) * r[1], sq(math.sin(t)) * sq(math.cos(a)) * r[2]) for a in np.arange(n[0]) * 2 * math.pi / n[0] + math.pi / n[0]] for t in np.linspace(0, math.pi, n[1] + 1)]); P = P if R is None else P @ np.asarray(R).T; V, T = fix(*grid(P + np.asarray(c, float))); add(m, V, T, col, kind, ao)
def lathe(m, rows, col, n=20, kind=PLAIN, c=(0, 0, 0), ao=1., crease=40, cap=(True, True)):
    c = np.asarray(c, float); V, T = grid([[c + [math.sin(a) * r, y_, math.cos(a) * r] for a in np.arange(n) * 2 * math.pi / n] for y_, r in rows], True, *cap); V, T = fix(V, T); add(m, V, T, col, kind, ao, crease)
def wire(m, p, r, col, n=6, kind=PLAIN, up=(0, 1, 0), caps=(True, True), ao=.8): V, T = tube(p, r, n, up=up, caps=caps); add(m, V, T, col, kind, ao)
def up_(V, T): return T if np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])[:, 1].sum() > 0 else T[:, ::-1]
def blanket():
    m = Mesh(); cs = [C("#5f7fa6"), C("#6c8cb2")]
    for i in range(4): pil(m, (0, .017 + i * .033, 0), (.18, .0175, .15), cs[i % 2], n=(20, 6), e=.22, kind=FLUFF)
    for i in range(4): wire(m, [(-.17, .017 + i * .033, .150), (.17, .017 + i * .033, .150)], .0155, cs[i % 2] * 1.05, 6, FLUFF)
    box(m, (0, .066, .1535), (.030, .0675, .0135), "#e8dcc0", kind=FLUFF); return m.done()
def kettle():
    m = Mesh(); st = C("#aab3bb"); lathe(m, [(0, .080), (.004, .088), (.014, .092), (.050, .090), (.095, .080), (.128, .066), (.140, .054), (.143, .050)], st, 24, GOLD); lathe(m, [(.142, .052), (.150, .048), (.157, .026), (.158, .010)], st * .95, 24, GOLD); pil(m, (0, .172, 0), (.014, .014, .014), DK_, n=(10, 7), e=1., kind=GLOSS)
    wire(m, bend([(-.066, .120, 0), (-.072, .185, 0), (-.045, .226, 0), (.045, .226, 0), (.072, .185, 0), (.066, .120, 0)], 13), [(.0075, .010)] * 13, DK_, 7, GLOSS, up=(0, 0, 1)); wire(m, bend([(.066, .062, 0), (.108, .080, 0), (.126, .118, 0), (.140, .130, 0)], 8), np.linspace(.019, .0105, 8), st, 9, GOLD, up=(0, 0, 1))
    for i in range(4): wire(m, [(-.030 + i * .001 + math.cos(a) * (.034 - i * .001), .046 + math.sin(a) * (.034 - i * .001), .094 + i * .0085) for a in np.arange(17) * math.pi / 8], .0044, DK_ * 1.3, 5, caps=(False, False))
    box(m, (-.030, .046, .108), (.0065, .042, .020), "#e4cf9a"); box(m, (.004, .020, .112), (.011, .008, .012), DK_, kind=GLOSS); return m.done()
def plant():
    m = Mesh(); lathe(m, [(0, .062), (.004, .068), (.118, .088), (.120, .097), (.150, .099), (.152, .092), (.136, .086)], "#c56a42", 20, cap=(True, False)); lathe(m, [(.134, .088), (.140, .040), (.141, .001)], "#4a3526", 16, kind=WOOL, cap=(False, True)); gr = [C("#4f9a50"), C("#63ad58"), C("#3d8246")]
    for i in range(16):          # (a plain rubber plant: thick leaves, dusted)
        a = i * 2.39996; h = .20 + i * .019; r = .115 - .0045 * i; o = np.array([math.sin(a) * .018, h - .05, math.cos(a) * .018]); d = nrm([math.sin(a), .35 + i * .055, math.cos(a)]); X = nrm(np.cross([0, 1, 0], d)); N = np.cross(d, X); L = r * 1.5; P = []
        for t in np.linspace(0, 1, 6): w = .038 * math.sin(math.pi * min(1, t * .93 + .05)) ** .75 * (1 - .25 * i / 16); dn = -.35 * L * t * t; P.append([o + d * L * t + np.array([0, dn, 0]) + X * w * u + N * (.010 * (abs(u) - .5)) for u in (-1, -.5, 0, .5, 1)])
        V, T = grid(P, False); k = gr[i % 3]; T = T if (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) @ N).sum() > 0 else T[:, ::-1]; add(m, V, T, lambda v, n, k=k: np.outer(.80 + .32 * S(-.4, 1, n[:, 1]), k), GLOSS); add(m, V - N * .0012, T[:, ::-1], k * .72)
        wire(m, [np.array([0, .13 + .01 * i, 0]), o, o + d * L * .75 + np.array([0, -.35 * L * .56, 0]) + N * -.004], [.0045, .0035, .0018], "#6f9a4a", 4)
    wire(m, [(0, .13, 0), (.004, .30, 0), (0, .47, 0)], [.0085, .007, .004], "#5b7a3e", 6); return m.done()
def belt():
    """on the back seat: from the side of the car over the pot to the buckle. The pot stands at 0, the seat's back behind it"""
    m = Mesh(); W = C("#3e444c"); wire(m, [(-.24, .43, -.19), (-.125, .165, .045), (-.075, .100, .078), (.0, .085, .092), (.075, .082, .078), (.125, .030, .02), (.145, -.01, -.05)], [(.020, .0018)] * 7, W, 6, CLOTH2, up=(.2, 1, .2)); wire(m, [(-.150, .0, -.05), (-.118, .040, .030), (-.075, .066, .075), (0, .060, .090), (.075, .066, .078)], [(.020, .0018)] * 5, W * .9, 6, CLOTH2); box(m, (.112, .055, .052), (.021, .015, .007), "#b8382c", R=rot([0, 1, 0], .75), kind=GLOSS); return m.done()
def toothglass():
    m = Mesh(); lathe(m, [(0, .026), (.003, .028), (.080, .032), (.081, .030), (.006, .026)], "#cfe3ea", 18, GLOSS, ao=.3); q = rot([0, 0, 1], -.22); wire(m, [(-.012, .008, 0), (.010, .105, .002), (.018, .140, .003), (.024, .168, .004)], [(.0040, .0055), (.0036, .0052), (.0030, .0050), (.0030, .0056)], "#d8503f", 6, GLOSS); box(m, (.0285, .152, .0035), (.006, .0135, .0048), "#fbfbf6", R=q); return m.done()
def notebook():
    m = Mesh(); box(m, (0, .0086, 0), (.0475, .0060, .062), "#fbf6e6"); [box(m, (0, h, 0), (.0490, .0014, .0645), "#2f4a3c", kind=GLOSS) for h in (.0014, .0158)]; box(m, (-.049, .0086, 0), (.0016, .0080, .0645), "#2f4a3c", kind=GLOSS); box(m, (0, .0086, .045), (.0500, .0088, .0030), "#b4503f")
    wire(m, [(.028, .0235, -.055), (.028, .0235, .018)], .0060, "#2a4a9c", 8, GLOSS, up=(1, 0, 0)); wire(m, [(.028, .0235, .016), (.028, .0235, .058)], .0078, "#1b2f6c", 8, GLOSS, up=(1, 0, 0)); box(m, (.028, .0318, .036), (.0018, .0012, .016), "#c9ced6", kind=GOLD); return m.done()
def driver_():
    m = Mesh(); lathe(m, [(0, .011), (.004, .0145), (.030, .0150), (.070, .0125), (.080, .0085), (.082, .006)], "#c8452f", 10, GLOSS); lathe(m, [(.080, .0036), (.178, .0036)], "#c9ced6", 8, GOLD); box(m, (0, .186, 0), (.0052, .010, .0012), "#c9ced6", kind=GOLD); return m.done()
def lunch():
    """half a sandwich, 6 by 11 by 5 cm: bread, egg, lettuce. The cut side (+x) shows what's in it"""
    m = Mesh(); L = lambda y0, y1, x0, x1, z, col, e=.25: pil(m, ((x0 + x1) / 2, (y0 + y1) / 2, 0), ((x1 - x0) / 2, (y1 - y0) / 2, z), col, n=(16, 6), e=e)
    for h in (0, .034): L(h, h + .018, -.064, 0, .058, "#c39a68"); box(m, (-.0310, h + .009, 0), (.0315, .0076, .0545), "#f6e4bd", ao=.5)
    L(.0165, .0285, -.061, .0004, .055, "#ffd94e", .4); [pil(m, (-.004, .0225, z), (.0055, .0048, .012), "#fffaf0", n=(8, 6), e=.8, ao=.3) for z in (-.030, .002, .033)]
    P = [[(x, .0310 + .0022 * math.sin(z * 170 + x * 90) - (.004 if abs(z) > .055 or x < -.062 else 0), z) for z in np.linspace(-.063, .063, 15)] for x in (-.069, -.050, -.02, .003)]; V, T = grid(P, False); T = up_(V, T); add(m, V, T, "#7fbf57"); add(m, V - [0, .0016, 0], T[:, ::-1], "#6aa948"); return m.done()
def signs():
    m = Mesh()
    for i in range(13):
        a = .05 * math.sin(i * 4.1); R_ = rot([0, 1, 0], a); c = np.array([.006 * math.sin(i * 2.3), .005 + i * .0085, .006 * math.cos(i * 1.7)]); box(m, c, (.150, .0028, .115), [C("#f6f3ea"), C("#e9ece9")][i % 2], R=R_, kind=GLOSS); box(m, c - [0, .0002, 0], (.1515, .0020, .1165), "#c0392b", R=R_, kind=GLOSS, ao=.5)
    top = c + [0, .0031, 0]; wire(m, [top + R_ @ np.array([-.075 + math.sin(t) * .044, 0, math.cos(t) * .044]) for t in np.arange(21) * math.pi / 10], [(.0007, .007)] * 21, "#c0392b", 4, caps=(False, False), ao=0); box(m, top + R_ @ np.array([-.075, .0004, 0]), (.046, .0006, .0065), "#c0392b", R=R_ @ rot([0, 1, 0], .785), ao=0); [box(m, top + R_ @ np.array([.055, .0004, z]), (l, .0005, .008), "#c0392b", R=R_, ao=0) for z, l in ((-.045, .060), (-.010, .060), (.025, .045))]; [box(m, top + R_ @ np.array([x, .0008, z]), (.006, .0009, .006), "#8a9097", R=R_, kind=GOLD, ao=0) for x in (-.138, .138) for z in (-.100, .100)]; return m.done()
def hung():
    """the raincoat on a hook: the loop at 0, everything below it. Her own coat (platz.py), its sleeves down, nobody in it"""
    J_, f, b, _, _ = platz.build(); keep = np.isin(b.P, ["coat", "pk", "front0", "front1", "ruler"]); T = b.T[keep]; use = np.unique(T); at = np.full(len(b.V), -1); at[use] = np.arange(len(use)); V = b.V[use].copy(); W = [b.W[i] for i in use]; sh = np.array(J_["sh"])
    for i, w in enumerate(W):
        for s_, g in (("L", 1), ("R", -1)):
            k = w.get("arm" + s_, 0) + w.get("fore" + s_, 0) + w.get("hand" + s_, 0)
            if k: q = V[i] - sh * [g, 1, 1]; V[i] = V[i] * (1 - k) + (sh * [g * 1.12, .985, 1] + rot([0, 0, 1], -g * .54) @ q * [.92, 1, .72] + [0, 0, .030]) * k
        p = V[i]; k = float(S(y(.52), y(.30), p[1])); V[i] = [p[0] * (.55 + .42 * k), p[1] - .035 * (abs(p[0]) / .16) ** 1.5 * float(S(y(.2), y(.45), p[1])), p[2] * (.52 + .10 * float(S(y(0), .33, p[1]))) * (1 + .10 * math.cos(math.atan2(p[0], p[2]) * 7) * float(S(y(.1), .33, p[1])))]
    V -= [0, y(.520), -.085]; m = Mesh(); K = b.K[use]; kd_ = b.S[use][:, 1]
    for kd in np.unique(kd_): t = at[T[kd_[at[T[:, 0]]] == kd]]; u = np.unique(t); a2 = np.full(len(V), -1); a2[u] = np.arange(len(u)); add(m, V[u], a2[t], K[u], int(kd), .35)
    wire(m, [(-.022, -.022, 0), (-.012, .004, 0), (.012, .004, 0), (.022, -.022, 0)], .0035, "#8a7550", 5, up=(0, 0, 1)); return m.done()
def fold():
    """folded in half, the lining inside, two pockets showing"""
    m = Mesh(); X, Y, Z = np.eye(3); P = []; r_ = .054
    for i, v in enumerate((-.36, -.27, -.17, -.06)): P.append([X * (u * (.105 + .005 * math.sin(i * 2 + u * 3))) + Y * v + Z * (r_ + .008 * math.cos(u * 5 + i) * (i < 3)) for u in np.linspace(-1, 1, 8)])
    for t in np.linspace(.25, math.pi - .25, 6): P.append([X * (u * .102) + Y * (r_ * math.sin(t)) + Z * (r_ * math.cos(t)) for u in np.linspace(-1, 1, 8)])
    for i, v in enumerate((-.06, -.15, -.24, -.31)): P.append([X * (u * (.100 + .005 * math.cos(i * 2 + u * 3))) + Y * v - Z * (r_ - .012 * i + .006 * math.cos(u * 4 + i)) for u in np.linspace(-1, 1, 8)])
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) * [0, 0, 1] + [0, .01, 0])).sum() > 0 else T[:, ::-1]; add(m, V, T, COAT, CLOTH); add(m, V - normals(V, T) * .013, T[:, ::-1], COAT * .5, CLOTH)
    V, T = grid([[np.array([u * .1055, -.335 + .004 * math.cos(q * 6.28), r_ - .004 + math.sin(q * 6.28) * .016]) for q in np.arange(6) / 6] for u in np.linspace(-1, 1, 8)], True, True, True); V, T = fix(V, T); add(m, V - [0, .018, 0], T, COAT * .94, CLOTH)
    for x, h in ((-.045, -.20), (.050, -.215)): box(m, (x, h, r_ + .007), (.036, .040, .006), COAT * .965, kind=CLOTH); box(m, (x, h + .026, r_ + .0125), (.039, .017, .005), COAT * 1.03, kind=CLOTH); button(m, np.array([x, h + .018, r_ + .018]), Z, .0085, ("#7d6a4c",) * 5, {}, "all", 8)
    return m.done()
def pigeonbody():
    """it tips at (0, .06, 0)"""
    m = Mesh(); g1, g2, gn = C("#8f9aaa"), C("#6f7b90"), C("#5f9a86"); col = lambda v, n: np.where(((v[:, 1] > .118) & (v[:, 2] > .02))[:, None], mix(g1, gn, .75)[None] * (.85 + .3 * S(-.2, 1, n[:, 0:1])), np.outer(.86 + .22 * S(-.6, .8, n[:, 1]), g1))
    P = [((0, .070, -.150), (.010, .020)), ((0, .076, -.115), (.016, .032)), ((0, .083, -.070), (.040, .048)), ((0, .088, -.025), (.058, .062)), ((0, .092, .020), (.062, .062)), ((0, .104, .050), (.052, .050)), ((0, .128, .066), (.036, .034)), ((0, .150, .070), (.027, .026)), ((0, .160, .070), (.020, .020))]; V, T = tube([p for p, _ in P], [r for _, r in P], 14, up=(0, 1, 0)); add(m, V, T, col)
    for g in (1, -1):
        Q = [[np.array([g * (.030 + .034 * math.sin(math.pi * min(1, t * .8 + .22)) * math.cos(u * 1.25) + .004), .098 + .040 * math.sin(u * 1.25) * (1 - t * .65) - .020 * t, .040 - t * .185]) for u in (-1, -.5, 0, .5, 1)] for t in np.linspace(0, 1, 7)]; V, T = fix(*grid(Q, False), (0, .09, -.03)); add(m, V, T, lambda v, n: np.where(((np.abs(v[:, 2] + .040) < .012) | (np.abs(v[:, 2] + .082) < .011))[:, None], g2 * .45, g2))
    return m.done()
def pigeonlegs():
    m = Mesh()
    for g in (1, -1):
        wire(m, [(g * .022, .066, .002), (g * .025, .018, .010), (g * .026, .005, .008)], [.0058, .0036, .0036], "#d8604c", 6)
        for a in (-.45, 0, .45, math.pi): l = .030 if a < 3 else .020; wire(m, [(g * .026, .005, .008), (g * .026 + math.sin(a) * l, .003, .008 + math.cos(a) * l)], [.0032, .0016], "#d8604c", 4)
    return m.done()
def pigeonhead():
    """its joint at 0 (body: 0, .152, .068)"""
    m = Mesh(); sl, gn = C("#66748a"), C("#5f9a86"); V, T = tube([(0, -.018, -.004), (0, .004, .0), (0, .020, .004)], [(.024, .026), (.023, .023), (.022, .022)], 12, up=(0, 0, 1)); add(m, V, T, gn); V, T = ball((0, .034, .010), (.0275, .0265, .032), 14, 9); add(m, V, T, lambda v, n: sl[None] * (.86 + .22 * S(-.6, .8, n[:, 1:2])))
    wire(m, [(0, .032, .036), (0, .029, .050), (0, .024, .060)], [(.0060, .0068), (.0048, .0052), (.0016, .0020)], "#3f4048", 6, GLOSS); V, T = ball((0, .0385, .042), (.0058, .0040, .0062), 7, 5); add(m, V, T, "#f1ece2")
    for g in (1, -1): V, T = ball((g * .0245, .040, .020), (.0048, .0078, .0078), 9, 6); add(m, V, T, "#e8792c", EYE, ao=0); V, T = ball((g * .0282, .040, .0208), (.0022, .0042, .0042), 7, 5); add(m, V, T, "#17120f", EYE, ao=0); V, T = ball((g * .0302, .0418, .0222), (.0006, .0013, .0013), 5, 3); add(m, V, T, "#ffffff", SHINE, ao=0)
    return m.done()
def build(): return dict(zip(THINGS, (f() for f in (blanket, kettle, plant, belt, toothglass, notebook, driver_, lunch, signs, hung, fold, pigeonlegs, pigeonbody, pigeonhead))))
