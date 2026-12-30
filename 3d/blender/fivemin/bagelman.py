"""THE MAN WITH THE UMBRELLA (chapter 6): fifty, narrow, very neat; he sits, and he has time. A blue-gray raincoat done up to the bow tie, a gray hat, round gold glasses, red socks. All of it dry.
He's seen from six metres on: few corners. The umbrella is in his right hand (propR), the hat on a bone of its own (hat), so that he can lift it."""
import men
from tuvia import slope
from wedding import *
SKIN = C("#edbf9f"); J = dict(hips=(0, .845, 0), spine=(0, .985, 0), chest=(0, 1.160, 0), neck=(0, 1.326, .004), head=(0, 1.382, .012), hair=(0, 1.64, -.02), sh=(.170, 1.284, 0), up=.208, fo=.212, hs=1.04, thigh=(.074, .836, 0), shin=(.072, .456, .002), foot=(.070, .080, -.010))
HC = np.array([0, 1.546, .024]); R = (.156, .186, .162); MY = -.108; COAT, HATC, PANTS, HAIRC, RED, GREEN, GOLDC = C("#6d87a6"), C("#6a6f78"), C("#4c4a50"), C("#5a4636"), C("#bf3f33"), C("#2f8a72"), C("#b98f3e"); men.HC = HC; men.J = J
JK = [(.738, .192, .134, .172, 0, .006), (.750, .196, .138, .176, 0, .006), (.81, .194, .150, .174, .002, .004), (.88, .188, .164, .166, .002, .003), (1.00, .182, .166, .156, 0, 0), (1.12, .186, .160, .152, 0, 0), (1.215, .188, .142, .144, 0, 0), (1.286, .176, .116, .126, 0, 0), (1.324, .122, .092, .100, .002, 0), (1.348, .078, .074, .078, .006, 0)]; FJ = (5, .6)
BONES = [("hat", "head", (0, 1.640, .020))]; hw = {"hat": 1.}
def coat(b):
    k = surfof(JK, FJ); tw = torsow(J)
    def w(p):          # (each side goes with its own thigh)
        q = float(S(.880, .775, p[1]))
        if q <= 0: return tw(p) if p[1] > .94 else {"hips": 1 - float(S(.88, 1.0, p[1])), "spine": float(S(.88, 1.0, p[1]))}
        h = float(S(-.75, .55, p[2] / (math.hypot(p[0], p[2]) + 1e-6))); m = q * (.04 + .92 * h); g = float(S(-.085, .085, p[0])); return {"hips": 1 - m, "thighL": m * g, "thighR": m * (1 - g)}
    shape(b, J, JK, COAT, CLOTH, "all", n=20, folds=FJ, w=w, dark=.5)
    V, T = tube([k(y, .045, .004) for y in (.742, .81, .90, 1.02, 1.14, 1.235)], [(.005, .012)] * 6, 4, up=(0, .2, 1)); b.add(V, T, COAT * .84, w, "all", .7, kind=CLOTH)
    for y in (.88, .965, 1.05, 1.135): V, T = ball(k(y, -.09, .006), (.0125, .0125, .006), 6, 3); b.add(V, T, "#33405a", w, "all", .3)
    for g in (1, -1):
        V, T = tube([k(y, g * a, o) for y, a, o in ((1.215, .06, .006), (1.262, .40, .014), (1.312, .86, .016), (1.346, 1.6, .014), (1.362, 3.1416, .009))], [(.004, .010), (.007, .032), (.008, .034), (.008, .027), (.008, .022)], 5, up=(0, .3, 1)); b.add(V, T, COAT * .84, tw, "all", .7, kind=CLOTH)
        V, T = fix(*grid([[k(y, g * a, o) for a in (.62, .86, 1.10)] for y, o in ((.852, .004), (.856, .013), (.896, .013), (.902, .004))], False), (0, .8, 0)); b.add(V, T, COAT * .80, w, "all", .6, kind=CLOTH)
def hat(b):
    ax = rot([1, 0, 0], -.05); o = HC + [0, .088, -.004]; a = np.arange(16) * math.pi / 8; Q = lambda r, y, d=0., w_=0.: [(ax @ np.array([math.sin(t) * r, y + w_ * (abs(math.sin(t)) ** 2 - .35 * math.cos(t)) - d * max(0, math.cos(t)), math.cos(t) * r * 1.09])) + o for t in a]
    V, T = fix(*grid([Q(.160, 0), Q(.232, -.004, 0, .022), Q(.237, .005, 0, .022), Q(.168, .012), Q(.163, .084), Q(.142, .152, .022), Q(.05, .138)], True, False, True), o + [0, .05, 0]); b.add(V, T, HATC, hw, "all", .8, kind=CLOTH); V, T = fix(*grid([Q(.173, .012), Q(.170, .044)]), o); b.add(V, T, "#33323a", hw, "all", .5)
def glasses(b, F):
    X, Y, r_ = eye[0], eye[1], .047; z0 = F.at([X], [Y])[0][2] + .020; a = np.append(np.arange(12), 0) * math.pi / 6
    for g in (1, -1):
        L = [np.array([g * (X + r_ * math.sin(t)), HC[1] + Y + r_ * math.cos(t), z0 - .55 * max(0, abs(X + r_ * math.sin(t)) - .05) ** 1.35]) for t in a]; V, T = tube(L, .0042, 4, up=(0, 0, 1), caps=(False, False)); b.add(V, T, GOLDC, hd, "all", .25, kind=GOLD)
        V, T = tube([L[3], HC + [g * (R[0] - .002), Y + .004, .055], HC + [g * (R[0] + .004), Y - .004, .0]], .0040, 4, up=(0, 1, 0)); b.add(V, T, GOLDC, hd, "all", .3, kind=GOLD)
    V, T = tube([(-(X - r_), HC[1] + Y + .006, z0), (0, HC[1] + Y + .014, z0 + .006), (X - r_, HC[1] + Y + .006, z0)], .0042, 4, up=(0, 1, 0)); b.add(V, T, GOLDC, hd, "all", .3, kind=GOLD)
def umbrella(b):
    """a good one, open. The stick runs along his thumb, the crook hangs out of his fist"""
    m = np.array([-1, 1, 1]); X, Y, U = AD * m, PN * m, np.array([0, 0, 1.]); h = np.array(J["sh"]) * m + X * (J["up"] + J["fo"] + .075 * J["hs"]) + Y * .020; w = {"propR": 1.}; Q = lambda x, y, z: h + X * x + Y * y + U * z; a = np.arange(16) * math.pi / 8
    V, T = tube([Q(0, 0, z) for z in (-.10, .40, .955)], .0070, 5, up=(1, 0, 0)); b.add(V, T, "#33323a", w, "umbrella", .4, kind=GLOSS); V, T = ball(Q(0, 0, .965), (.008, .008, .030), 5, 3); b.add(V, T, "#33323a", w, "umbrella", .4)
    V, T = tube(bend([Q(0, 0, .055), Q(0, 0, -.12), Q(.012, 0, -.165), Q(.042, 0, -.175), Q(.064, 0, -.145)], 8), .0125, 6, up=(0, 1, 0)); b.add(V, T, "#9a6432", w, "umbrella", .4, kind=GLOSS); P = []
    for r, z in ((.015, .930), (.20, .905), (.39, .835), (.58, .690)): P.append([Q(math.cos(t) * r * k, math.sin(t) * r * k, z + q) for i, t in enumerate(a) for k, q in [((1, 0) if i % 2 == 0 else (.94 if r > .3 else .985, .016 * (r / .58) ** 2))]])
    V, T = grid(P, True, True); T = fix(V, T, Q(0, 0, .3))[1]; V2 = V[T].reshape(-1, 3); T2 = np.arange(len(V2)).reshape(-1, 3); mid = V[T].mean(1); p = np.floor(np.arctan2((mid - h) @ Y, (mid - h) @ X) / (2 * math.pi) * 8 + 8.001).astype(int) % 2; k = np.repeat(np.where((p == 0)[:, None], GREEN, GREEN * .86), 3, 0)
    b.add(V2, T2, k, w, "umbrella", .3, crease=12); b.add(V2, T2[:, ::-1], k * .72, w, "umbrella", 0, crease=12, kind=EYE)          # (the light comes through)
    for t in a[::2]: V, T = tube([Q(math.cos(t) * r, math.sin(t) * r, z - .006) for r, z in ((.02, .925), (.39, .832), (.58, .690))], .0030, 3, caps=(False, False)); b.add(V, T, "#c9ced2", w, "umbrella", .3)
eye = (.062, .010, .0330, .0365)
def build():
    f, b = Mesh(), Mesh()
    F = visage(f, HC, R, SKIN, MY, nose=(.0215, .0240, .0350), jaw=(.122, .124, .128), cheeks=.044, eye=eye, iris="#4c6a80", pupil=(.0240, .0275), brow="#4a392c", browth=.0095, blush="#e39a84", lip="#b8695a", w=.032, wing=0., old=.45, rest=.24, lid="#c99a80", bald=True, back=165)
    neck(b, J, SKIN, .054); ears(b, HC, SKIN, R[0] - .001, 1.05); paws(b, J, SKIN, fat=.98); men.shorthair(b, F, "all", HAIRC, .009); glasses(b, F); hat(b)
    trousers(b, J, [(-.06, .086, 0), (.16, .088, 0), (.46, .074, .002), (.72, .066, 0), (.90, .064, .002), (.905, .052, .002)], PANTS, CLOTH, "all", n=8); shoes(b, J, "#6b3f28", "#2a1d17", L=.138, W=.047, H=.056, open_=.1, back=.058, n=10, sock=RED, sockh=.13)
    V, T = tube([(0, 1.322, .008), (0, 1.352, .010), (0, 1.366, .010), (0, 1.350, .010)], [.066, .064, .061, .052], 10, up=(0, 0, 1), caps=(False, False)); b.add(V, T, "#f7f3ea", {"neck": .6, "chest": .4}, "all", .6)
    bow(b, (0, 1.330, .088), (0, .15, 1), RED, {"chest": .6, "neck": .4}, "all", k=.55, tails=0)
    coat(b); slope(b, J, [(-.026, .026, .020), (-.004, .046, .019), (.045, .056, .012), (.14, .060, .004), (.205, .060, 0), (.31, .056, 0), (.402, .054, 0)], COAT, CLOTH, n=9, cuff=(.040, COAT * .84)); umbrella(b)
    return J, f.done(), b.done(), lambda p: {p} if p == "umbrella" else {"all"}, extras(J, HC, [*eye, MY], {"umbrella": 1})
