"""KAMINER, sixty (season 2), the super of the Parkway Arms, eleven years: long, a little bent from looking into boilers. The blue-gray work jacket he has on in the regular game too, dark trousers, gray hair, brows darker than it; shaved, this morning or yesterday. In his pockets the receipts, a pen, a screwdriver; at his side the keys, all of them.
He talks more than anybody else in the house: nothing covers his mouth, and his brows are the thickest there are."""
import men
from judge import yarmulke
from tuvia import slope
from wedding import *
SKIN = C("#e9b896"); J = dict(hips=(0, .845, 0), spine=(0, .985, 0), chest=(0, 1.160, 0), neck=(0, 1.324, .010), head=(0, 1.374, .024), hair=(0, 1.64, -.02), sh=(.184, 1.282, 0), up=.214, fo=.216, hs=1.10, thigh=(.078, .836, 0), shin=(.076, .456, .002), foot=(.074, .080, -.010))
HC = np.array([0, 1.540, .038]); R = (.158, .190, .166); MY = -.109; COAT, PANTS, GRAY, KNITC, SHIRT = C("#5f7480"), C("#403d3b"), C("#bdb8b0"), C("#4d4a50"), C("#c3ccd0"); men.HC = HC; men.J = J
SH = [(.800, .164, .152, .150, 0, 0), (.95, .170, .158, .148, 0, 0), (1.08, .176, .158, .146, 0, 0), (1.20, .180, .136, .136, 0, 0), (1.284, .166, .110, .118, 0, 0), (1.322, .100, .084, .092, .004, 0), (1.346, .070, .066, .070, .008, 0)]
JK = [(.706, .212, .197, .196, 0, .008), (.718, .216, .201, .200, 0, .008), (.79, .210, .196, .188, .002, .005), (.88, .200, .188, .176, .003, .003), (1.00, .196, .182, .166, .002, 0), (1.12, .200, .172, .162, 0, 0), (1.215, .203, .150, .152, 0, 0), (1.284, .194, .124, .134, 0, 0), (1.322, .140, .102, .110, .002, 0), (1.346, .096, .088, .092, .006, 0)]; FJ = (5, .7)
GAP = lambda y: float(np.interp(y, [.70, .78, .86, .92, 1.10, 1.16, 1.23, 1.29, 1.322, 1.346], [.30, .16, .05, .0, .0, .12, .33, .66, 1.05, 1.62]))
def combed(b, F):
    """short, combed back wet at six in the morning: high at the temples, a little to his right on top, close to his head at the sides"""
    n, m = 45, 9; P = []; U = np.linspace(-1, 1, n)
    for j in range(m):
        t = j / (m - 1); r = []
        for i, u in enumerate(U):
            a = u * 1.42; y0 = np.interp(abs(a), [0, .22, .46, .66, .84, 1.02, 1.16, 1.30, 1.42], [.146, .147, .155, .150, .126, .090, .058, .040, .036]) + .003 * math.sin(i * 2.3); d0 = nrm([math.sin(a) * .160, y0, math.cos(a) * .160]); q = math.pi - abs(u) * 1.02; d1 = nrm([math.sin(q) * (1 if u > 0 else -1) * .16, -.072 + .005 * math.sin(i * 1.9), math.cos(q) * .16])
            o = math.acos(float(np.clip(d0 @ d1, -1, 1))); d = nrm((math.sin((1 - t) * o) * d0 + math.sin(t * o) * d1) / math.sin(o) + np.array([-.10 * math.exp(-(u / .5) ** 2), .22, 0]) * math.sin(t * math.pi) * (1 - u * u))
            up = S(0, .34, t) * (1 - .75 * S(.75, 1, t)); clump = .5 + .5 * math.cos(u * 10.5 * math.pi + 1.4 * math.sin(t * 4.2 + u * 2.)); r.append(F.H.out(HC, d[None])[0] + d * (.0006 + up * (.0075 + .0030 * clump) + .0030 * math.exp(-((t - .14) / .12) ** 2) * (1 - u * u)))
        P.append(r)
    V, T = grid(P, False); c = HC + [0, 0, -.01]; f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - c)).sum() > 0 else T[:, ::-1]
    for g in (1, -1):          # (in front of his ears, a finger wide)
        Q = [F.H.out(HC, nrm(np.array([[g * math.sin(a) * .16, y, math.cos(a) * .16]])))[0] + np.array([g * o_, 0, 0]) for a, y, o_ in ((1.40, .070, -.001), (1.40, .044, .0005), (1.41, .018, .0005), (1.42, -.008, -.001))]; V_, T_ = tube(Q, [(.0025, .026), (.0030, .022), (.0028, .017), (.0012, .012)], 6, up=(1, 0, 0)); b.add(V_, T_, GRAY * .94, hd, "all", .6, kind=HAIR, s=lambda v: v[:, 2] * 1.6)
    k = np.tile(np.linspace(0, 1, n), m); b.add(V, T, GRAY, hd, "all", .9, kind=HAIR, s=lambda v: k * 1.7)
def jacket(b):
    k = surfof(JK, FJ); tw = torsow(J); ys = [.706, .745, .79, .86, .92, 1.01, 1.10, 1.16, 1.215, 1.262, 1.296, 1.322, 1.346]; n = 25; P = [[k(y, a, 0) for a in np.linspace(GAP(y), 2 * math.pi - GAP(y), n)] for y in ys]
    def w(p):          # (each side goes with its own thigh)
        q = float(S(.850, .765, p[1]))
        if q <= 0: return tw(p) if p[1] > .92 else {"hips": 1 - float(S(.88, 1.0, p[1])), "spine": float(S(.88, 1.0, p[1]))}
        h = float(S(-.75, .55, p[2] / (math.hypot(p[0], p[2]) + 1e-6))); m = q * (.04 + .92 * h); g = float(S(-.085, .085, p[0])); return {"hips": 1 - m, "thighL": m * g, "thighR": m * (1 - g)}
    V, T = grid(P, False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (q * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T; b.add(V, T, COAT, w, "all", kind=CLOTH); c_ = np.arange(len(T)) // 2 % (n - 1); r_ = np.arange(len(T)) // 2 // (n - 1); b.add(V, T[((c_ < 3) | (c_ > n - 5) | (r_ < 1)) & ((r_ < 3) | (r_ > 6))][:, ::-1], COAT * .5, w, "all", .5)
    V, T = tube([k(y, max(GAP(y), .0) + .010, .004) for y in (.708, .78, .86, .92, 1.01, 1.10, 1.145)], [(.005, .013)] * 7, 5, up=(0, .2, 1)); b.add(V, T, COAT * .86, w, "all", .7, kind=CLOTH)
    for y in (.83, .92, 1.01, 1.10): V, T = ball(k(y, GAP(y) + .012, .009), (.0105, .0105, .005), 7, 3); b.add(V, T, "#2c3338", w, "all", .3)
    for g in (1, -1):
        V, T = tube([k(y, g * a, o) for y, a, o in ((1.130, .03, .004), (1.190, .20, .009), (1.250, .44, .013), (1.306, .84, .014), (1.340, 1.5, .013), (1.358, 2.3, .009), (1.362, 3.1416, .008))], [(.004, .008), (.006, .026), (.007, .032), (.008, .030), (.008, .025), (.008, .022), (.008, .021)], 6, up=(0, .3, 1)); b.add(V, T, COAT * .80, tw, "all", .7, kind=CLOTH)
        for y0, y1, o, f0 in ((.744, .838, .012, .88), (.822, .848, .018, .76)): V, T = fix(*grid([[k(y, g * a, o_) for a in (.52, .72, .92, 1.12)] for y, o_ in ((y0 - .006, .003), (y0, o), (y1, o), (y1 + .006, .003))], False), (0, .8, 0)); b.add(V, T, COAT * f0, w, "all", .6, kind=CLOTH)
    c = k(1.150, .72, .004); X = nrm(np.array([.80, 0, -.60])); D = nrm(np.array([.60, .1, .80]))          # (his breast pocket: the receipts, one's sticking out; the pen)
    for x0, w_, h0, h1, o, col in ((-.004, .027, -.030, .044, .006, "#f1ead6"), (.020, .0045, -.030, .050, .011, "#22262b"), (0, .038, -.060, .016, .014, COAT * .86)): V, T = fix(*grid([[c + X * (x0 + x) + np.array([0, y + (.005 if x > 0 and w_ > .02 and h1 > .03 else 0) * (y > 0), 0]) + D * z for x, z in ((-w_, o), (w_, o), (w_, o - .007), (-w_, o - .007))] for y in (h0, h1)], True, True, True), c); b.add(V, T, col, tw, "all", .5, crease=40)
    e = k(.844, .86, .012); V, T = tube([e + [0, -.02, 0], e + [.001, .010, .002], e + [.002, .014, .002], e + [.004, .062, .004]], [.0085, .0085, .0125, .0115], 7); b.add(V, T, "#b8392f", w, "all", .5, kind=GLOSS)          # (the screwdriver, on his left)
    keys(b, k(.872, -1.02, .023), {"hips": .8, "spine": .2})
def keys(b, o, w):
    """the whole house on one ring: from a hook at his right side"""
    r = .030; a = np.arange(11) * 2 * math.pi / 10; D = nrm(np.array([-.82, 0, .57])); X = np.cross([0, 1, 0], D); c = o + np.array([0, -.040, 0]) + D * .004
    V, T = tube([o + [0, .016, 0], o + [0, .004, 0] + D * .006, o + [0, -.010, 0] + D * .003], [.004, .0055, .004], 5); b.add(V, T, "#8d9298", w, "all", .4, kind=GOLD); V, T = tube([c + X * math.cos(t) * r + np.array([0, math.sin(t) * r, 0]) for t in a], .0032, 4, up=D, caps=(False, False)); b.add(V, T, "#9aa0a6", w, "all", .4, kind=GOLD)
    for i, t in enumerate(np.linspace(-2.55, -.60, 8)):
        q = nrm(X * math.cos(t) * .62 + np.array([0, -1., 0]) + D * (.10 - .05 * (i % 3))); p = c + X * math.cos(t) * r + np.array([0, math.sin(t) * r, 0]) + D * (.004 * (i % 2)); L = .052 + .010 * (i * 5 % 3); col = ("#c9a13f", "#b9bdc2", "#d3a94a", "#a9793a")[i % 4]; n_ = np.cross(q, D)
        V, T = tube([p, p + q * .006, p + q * .016, p + q * .022], [(.002, .004), (.002, .010), (.002, .010), (.002, .004)], 6, up=D); b.add(V, T, col, w, "all", .4, kind=GOLD); V, T = tube([p + q * .020, p + q * L], [(.0018, .0042), (.0018, .0042)], 4, up=D); b.add(V, T, col, w, "all", .4, kind=GOLD)
        V, T = tube([p + q * (L - .010) + n_ * .003, p + q * (L - .010) + n_ * .011], [(.0018, .005)] * 2, 4, up=D); b.add(V, T, col, w, "all", .4, kind=GOLD)
def build():
    f, b = Mesh(), Mesh(); tw = torsow(J); H = lambda x, y, z: HC + [x, y, z]
    F = visage(f, HC, R, SKIN, MY, nose=(.0250, .0260, .0340), jaw=(.130, .126, .132), cheeks=.044, eye=(.064, .010, .0335, .0370), iris="#5b4a38", pupil=(.0245, .0280), brow="#66625f", browth=.0160, blush="#dd9a83", lip="#bd7c69", w=.037, lo=False, wing=0., old=1., rest=.31, lid="#c4917a", bald=True, back=165, rs=(19, 30))
    F.line([(-.056, .106), (0, .113), (.056, .105)], .0019, .30, sides=(1,), mv={"browL": ((0, .006), 1.9), "browR": ((0, .006), 1.9)}); F.line([(-.040, .126), (0, .131), (.042, .125)], .0016, .20, sides=(1,), mv={"browL": ((0, .004), 1.8), "browR": ((0, .004), 1.8)})
    F.line([(.034, -.030), (.052, -.041), (.076, -.040)], .0017, .30); F.line([(.006, .058), (.009, .074), (.007, .088)], .0015, .20, mv={"mad": ((0, 0), 2.2)})          # (he sleeps when it stops banging)
    for a, c in ((.018, .028), (.004, .002)): F.line([(.101, a), (.113, (a + c) / 2 + .001), (.124, c)], .0015, .26, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})
    p = f.V[0] - HC; e = S(-.048, -.100, p[:, 1]) * S(.0, .06, p[:, 2]); f.K[0] = f.K[0] * (1 - .20 * e[:, None]) + C("#8f8a86") * .20 * e[:, None]          # (shaved: yesterday)
    neck(b, J, SKIN, .050); ears(b, HC, SKIN, R[0] + .001, 1.18); paws(b, J, SKIN, fat=1.0); wrists(b, J, SKIN, .96)
    combed(b, F); yarmulke(b, F, "#1d1e26", .50, .44, .0045)
    trousers(b, J, [(-.06, .088, 0), (.10, .092, 0), (.30, .084, 0), (.50, .075, .002), (.75, .068, 0), (.94, .067, .002), (1.00, .070, .008), (1.03, .062, .010)], PANTS, CLOTH, "all", n=10); shoes(b, J, "#4a3528", "#221c19", L=.140, W=.051, H=.062, open_=.1, back=.060, n=12, sock="#55525a", kind=PLAIN)
    shape(b, J, SH[2:], KNITC, KNIT, "all", n=16, hem=False); s = surfof(SH, (6, .4)); V, T = tube([(0, 1.318, .010), (0, 1.334, .012), (0, 1.338, .012), (0, 1.322, .012)], [.078, .076, .069, .060], 14, up=(0, 0, 1), caps=(False, False)); b.add(V, T, KNITC * .84, {"neck": .5, "chest": .5}, "all", .7, kind=RIB, s=lambda v: np.tile(np.arange(14) * .045, 4)[:len(v)])
    for g in (1, -1): V, T = tube([s(y, g * a, o) for y, a, o in ((1.356, 1.7, .010), (1.350, .75, .012), (1.322, .16, .016), (1.286, .26, .012))], [(.005, .016), (.006, .020), (.006, .019), (.003, .005)], 5, up=(0, .3, 1)); b.add(V, T, SHIRT, tw, "all", .6)
    slope(b, J, [(-.028, .028, .020), (-.004, .049, .019), (.045, .059, .012), (.13, .064, .004), (.195, .063, 0), (.235, .063, 0), (.32, .058, 0), (.411, .055, 0)], COAT, CLOTH, cuff=(.036, COAT * .84)); jacket(b)
    return J, f.done(), b.done(), lambda p: {"all", "kippah"}, extras(J, HC, [.064, .010, .0335, .0370, MY], {"kippah": 1})
