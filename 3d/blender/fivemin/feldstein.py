"""OLD FELDSTEIN, eighty-one (chapter 6), of Feldstein Paving & Sons: short, broad, hands like shovels. The brown work jacket he has on in his office too, a mustard sweater, boots with tar on them, the orange hard hat he's had since the first road; a folding ruler in his pocket, a tape measure on his belt.
Parts: hat, kippah (under it, and there when he takes the hat off)."""
import men
from judge import yarmulke
from wedding import *
SKIN = C("#e6a680"); J = dict(hips=(0, .720, 0), spine=(0, .855, 0), chest=(0, 1.025, 0), neck=(0, 1.190, .010), head=(0, 1.236, .020), hair=(0, 1.50, -.02), sh=(.212, 1.148, 0), up=.186, fo=.188, hs=1.22, thigh=(.096, .712, 0), shin=(.092, .396, .002), foot=(.090, .080, -.008))
HC = np.array([0, 1.398, .034]); R = (.180, .180, .174); MY = -.106; GREY, BROWN, PANTS, MUST, ORANGE = C("#b9b4ad"), C("#6b4835"), C("#443129"), C("#c98f2f"), C("#ee7a1c"); men.HC = HC; men.J = J
SH = [(.690, .200, .196, .186, 0, .003), (.80, .216, .226, .186, .006, 0), (.90, .218, .232, .178, .008, 0), (1.01, .212, .206, .168, .004, 0), (1.09, .200, .164, .154, .002, 0), (1.150, .172, .122, .130, 0, 0), (1.196, .096, .082, .090, .004, 0), (1.228, .078, .072, .076, .008, 0)]
JK = [(.560, .252, .248, .232, .004, .014), (.574, .257, .253, .237, .004, .014), (.68, .252, .256, .226, .006, .010), (.80, .246, .260, .212, .008, .004), (.92, .246, .256, .204, .008, 0), (1.02, .246, .228, .194, .004, 0), (1.09, .238, .186, .178, .002, 0), (1.146, .210, .142, .150, 0, 0), (1.186, .146, .112, .118, .002, 0), (1.214, .104, .094, .098, .006, 0)]; FJ = (5, .7)
GAP = lambda y: float(np.interp(y, [.56, .80, .95, 1.05, 1.12, 1.17, 1.214], [.42, .30, .34, .46, .66, .95, 1.55]))
def hardhat(b):
    ax = rot([0, 0, 1], .035) @ rot([1, 0, 0], -.09); o = HC + [0, .094, -.006]; n = 22; a = np.arange(n) * 2 * math.pi / n; P = lambda x, y, z: o + ax @ np.array([x, y, z])
    ring = lambda k, y, br=0.: [P(math.sin(t) * R[0] * k * .95, y - .010 * br * max(0, math.cos(t)), math.cos(t) * R[2] * k * 1.05 + br * .052 * max(0, math.cos(t)) ** 2) for t in a]
    def worn(v, q):          # (sixty years of ceilings)
        h = np.sin(v[:, 0] * 61 + v[:, 2] * 23) * np.sin(v[:, 1] * 47 - v[:, 2] * 31); return ORANGE * (1 - .16 * np.clip(h, 0, 1))[:, None]
    V, T = fix(*grid([ring(1.08, .002), ring(1.23, -.004, 1), ring(1.245, .004, 1), ring(1.15, .016, .25), ring(1.14, .052), ring(1.04, .096), ring(.80, .130), ring(.44, .150), ring(.04, .156)], True, False, True), o + [0, .05, 0]); b.add(V, T, worn, hd, "hat", .8, kind=GLOSS)
    V, T = grid([ring(.62, .040), ring(.96, .014), ring(1.22, -.005, 1)]); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); b.add(V, T if q[:, 1].sum() < 0 else T[:, ::-1], ORANGE * .5, hd, "hat", .6)
    KY = ((1.14, .052), (1.04, .096), (.80, .130), (.44, .150), (.04, .156)); top = lambda k: float(np.interp(k, [q[0] for q in KY[::-1]], [q[1] for q in KY[::-1]]))
    for x, r, e in ((0, .012, 1.07), (.050, .007, .96), (-.050, .007, .96)): V, T = tube([(lambda k: P(x, top(k) + .003, z * R[2] * 1.05))(math.hypot(x / R[0] / .95, z)) for z in np.sin(np.linspace(-1, 1, 11) * math.pi / 2) * e], [(.008 * q, r * q) for q in (.2, .55, .85, 1, 1, 1, 1, 1, .85, .55, .2)], 6, up=(0, 1, .01)); b.add(V, T, ORANGE * 1.06, hd, "hat", .5, kind=GLOSS)          # (its ribs)
    c = P(.121, .058, .133); D = nrm(c - P(0, .03, 0)); X = nrm(np.cross([0, 1, 0], D)); Y = np.cross(D, X)          # (a dent, and what they mended it with)
    for q in (.7, -.75): V, T = tube([c + (X * math.cos(q) + Y * math.sin(q)) * s_ + D * (.006 - abs(s_) * .12) for s_ in (-.026, 0, .026)], [(.0025, .0085)] * 3, 4, up=D); b.add(V, T, "#cbbfa4", hd, "hat", .3)
def jacket(b):
    k = surfof(JK, FJ); tw = torsow(J); ys = [.560, .62, .70, .80, .90, .99, 1.07, 1.125, 1.165, 1.192, 1.214]; n = 25; P = [[k(y, a, 0) for a in np.linspace(GAP(y), 2 * math.pi - GAP(y), n)] for y in ys]
    def w(p):          # (each side goes with its own thigh)
        q = float(S(.740, .580, p[1]))
        if q <= 0: return tw(p) if p[1] > .80 else {"hips": 1 - float(S(.77, .90, p[1])), "spine": float(S(.77, .90, p[1]))}
        h = float(S(-.75, .55, p[2] / (math.hypot(p[0], p[2]) + 1e-6))); m = q * (.12 + .60 * h); g = float(S(-.085, .085, p[0])); return {"hips": 1 - m, "thighL": m * g, "thighR": m * (1 - g)}
    V, T = grid(P, False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (q * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T; b.add(V, T, BROWN, w, "all", kind=CLOTH); c_ = np.arange(len(T)) // 2 % (n - 1); r_ = np.arange(len(T)) // 2 // (n - 1); b.add(V, T[((c_ < 4) | (c_ > n - 6) | (r_ < 2)) & (r_ < 8)][:, ::-1], BROWN * .5, w, "all", .5)
    for g in (1, -1):
        V, T = tube([k(y, g * GAP(y), .004) for y in (.562, .70, .86, 1.00, 1.09)], [(.006, .015)] * 5, 5, up=(0, .2, 1)); b.add(V, T, BROWN * .82, w, "all", .7, kind=CLOTH)
        V, T = tube([k(y, g * a, o) for y, a, o in ((1.020, .47, .008), (1.095, .60, .012), (1.160, .92, .014), (1.206, 1.50, .016), (1.226, 2.3, .012), (1.232, 3.1416, .010))], [(.006, .012), (.009, .034), (.010, .038), (.011, .032), (.011, .028), (.011, .026)], 6, up=(0, .3, 1)); b.add(V, T, BROWN * .50, tw, "all", .7, kind=RIB, s=lambda v: v[:, 1])          # (a corduroy collar)
        V, T = fix(*grid([[k(y, g * a, o) for a in (.62, .80, .98, 1.16)] for y, o in ((.622, .003), (.630, .011), (.742, .012), (.748, .003))], False), (0, .7, 0)); b.add(V, T, BROWN * .88, w, "all", .6, kind=CLOTH); V, T = fix(*grid([[k(y, g * a, o) for a in (.60, .80, .98, 1.18)] for y, o in ((.712, .013), (.716, .018), (.756, .018), (.762, .003))], False), (0, .7, 0)); b.add(V, T, BROWN * .74, w, "all", .6, kind=CLOTH)
    for y in (.68, .80, .92): V, T = ball(k(y, GAP(y) + .012, .010), (.0135, .0135, .006), 8, 3); b.add(V, T, "#d3a34a", w, "all", .3, kind=GOLD)
    c = k(1.000, .80, .006); X = nrm(np.array([.78, 0, -.62])); D = nrm(np.array([.62, .1, .78]))          # (the breast pocket; the ruler)
    for x0, w_, h0, h1, o, col in ((.014, .011, -.030, .058, .008, "#e9bf3a"), (-.010, .011, -.030, .046, .006, "#d9ae30"), (0, .042, -.062, .014, .015, BROWN * .88)): V, T = fix(*grid([[c + X * (x0 + x) + np.array([0, y, 0]) + D * z for x, z in ((-w_, o), (w_, o), (w_, o - .007), (-w_, o - .007))] for y in (h0, h1)], True, True, True), c); b.add(V, T, col, tw, "all", .5, crease=40)
    sleeves(b, J, BROWN, [.020, .054, .071, .070, .068, .066], "all", to=.955, start=-.024, n=11, rings=9, kind=CLOTH, lining=BROWN * .5, wrinkle=.0050, drop=.006, cuff=(.036, .006, BROWN * .72))
def build():
    f, b = Mesh(), Mesh(); tw = torsow(J); H = lambda x, y, z: HC + [x, y, z]
    F = visage(f, HC, R, SKIN, MY, nose=(.0330, .0300, .040), jaw=(.162, .126, .146), cheeks=.060, eye=(.068, .012, .0335, .0375), iris="#3d2817", pupil=(.0250, .0285), brow="#77706a", browth=.0150, blush="#d97e62", lip="#a8604f", w=.036, lo=False, wing=0., old=1., rest=.22, lid="#c08a6a", bald=True, back=179, rs=(17, 28), more=[(0, -.140, .080, .062, .040, .050, .05)])
    F.line([(-.060, .108), (0, .115), (.060, .107)], .0019, .30, sides=(1,), mv={"browL": ((0, .005), 1.8), "browR": ((0, .005), 1.8)})
    for a, c in ((.022, .034), (.009, .011), (-.004, -.012)): F.line([(.108, a), (.121, (a + c) / 2 + .001), (.136, c)], .0018, .36, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})          # (from looking into the sun)
    neck(b, J, SKIN, .066); ears(b, HC, SKIN, R[0] - .001, 1.25); paws(b, J, SKIN, fat=1.16); wrists(b, J, SKIN, 1.10)
    wreath(b, F, GREY, r=.031, y=(.020, -.006), a0=1.56); yarmulke(b, F, "#2b2a33", .52, .46, -.004)
    for g in (1, -1): V, T = tube(bend([H(g * .004, -.070, .206), H(g * .034, -.076, .202), H(g * .070, -.096, .180), H(g * .098, -.118, .146)], 7), [(.010, .013), (.014, .019), (.016, .021), (.014, .019), (.011, .015), (.007, .010), (.002, .003)], 7, up=(0, .3, 1)); b.add(V, T, GREY * 1.10, hd, "all", .6, kind=HAIR, s=lambda v: v[:, 0] * 1.4 + v[:, 1])          # (a mustache one can hang a coat on)
    men.pants(b, J, PANTS, CLOTH, "all", 1.10, [(.660, .184, .176, .176, 0, 0), (.700, .206, .204, .192, 0, 0), (.775, .214, .222, .190, .004, 0), (.790, .200, .206, .178, .004, 0)]); shape(b, J, SH, MUST, KNIT, "all", n=18, hem=False); s = surfof(SH, (6, .4))
    V, T = tube([(0, 1.186, .012), (0, 1.206, .013), (0, 1.232, .015), (0, 1.238, .015), (0, 1.226, .015)], [.082, .090, .088, .080, .066], 14, up=(0, 0, 1), caps=(False, False)); b.add(V, T, MUST * .82, {"neck": .7, "chest": .3}, "all", .7, kind=RIB, s=lambda v: np.tile(np.arange(14) * .045, 5)[:len(v)])
    V, T = tube([s(.735, a, .014) for a in np.linspace(0, 2 * math.pi, 17)], [(.004, .017)] * 17, 4, up=(0, 1, 0), caps=(False, False)); b.add(V, T, "#2a1c14", tw, "all", .6); V, T = fix(*grid([[s(.735 + y, x, o) for x, y in ((-.10, -.022), (.10, -.022), (.10, .022), (-.10, .022))] for o in (.016, .024)], True, False, True), s(.735, 0, .01)); b.add(V, T, "#c89a3c", tw, "all", .4, crease=40, kind=GOLD)
    c = s(.722, -.36, .030); V, T = ball(c, (.026, .028, .020), 8, 5); b.add(V, T, "#f0c230", tw, "all", .4, kind=GLOSS)          # (the tape measure)
    # boots
    for q, g in (("L", 1), ("R", -1)):
        o = np.array(J["foot"]) * [1, 0, 1]; ft = np.array(J["foot"]); w = {"foot" + q: 1.}; n = 13; a = np.arange(n) * 2 * math.pi / n; L, back, W = .142, .070, .058; zc, zl = (L - back) / 2, (L + back) / 2; ring = lambda k, y, z=0., u=0.: [o + [math.sin(t) * W * k * (1 + .12 * math.cos(t)), y - u * S(0, 1, math.cos(t)), zc + z + math.cos(t) * zl * k] for t in a]
        V, T = fix(*grid([ring(.96, 0), ring(1.06, .005), ring(1.06, .026), ring(1.0, .029)], True, True), o + [0, .012, zc]); V, T = side(V, T, g); b.add(V, T, "#2b2523", w, "all", .7)
        tar = lambda v, q_: np.where((v[:, 1] < .040 + .016 * np.sin(v[:, 2] * 70 + v[:, 0] * 50))[:, None], C("#241f1f"), C("#8a5d33")); V, T = fix(*grid([ring(.99, .027), ring(1.0, .056), ring(.90, .086, -.006, .014), ring(.62, .108, -.028, .026)], True, False, True), o + [0, .04, zc]); V, T = side(V, T, g); b.add(V, T, tar, w, "all", .8)
        wb = lambda p, q=q: {"shin" + q: float(S(.10, .15, p[1])), "foot" + q: 1 - float(S(.10, .15, p[1]))}; V, T = tube([ft + [0, -.010, .004], ft + [0, .040, 0], ft + [0, .092, 0], ft + [0, .096, 0], ft + [0, .080, 0]], [.050, .050, .054, .049, .040], 9, up=(0, 0, 1), caps=(False, False)); V, T = side(V, T, g); b.add(V, T, "#8a5d33", wb, "all", .7)
        for y, z in ((.078, .056), (.094, .038), (.110, .030)): V, T = tube([o + [-.026, y - .006, z], o + [0, y + .006, z + .010], o + [.026, y - .006, z]], [.0036, .0050, .0036], 4, up=(0, 1, 0)); V, T = side(V, T, g); b.add(V, T, "#e4c98a", w, "all", .4)
    jacket(b); hardhat(b)
    return J, f.done(), b.done(), lambda p: {"all", "hat"} if p == "hat" else {"all", "kippah"}, extras(J, HC, [.068, .012, .0335, .0375, MY], {"hat": 1, "kippah": 0})
ALSO = ({"all", "kippah"}, {"all", "hat"})
