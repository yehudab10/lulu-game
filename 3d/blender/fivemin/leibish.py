"""LEIBISH, eighty-four, thin and bent, ears like handles: dotted pajamas two sizes too long, a long cardigan, a flat cap, and in front of him a red leash with a collar on it and no dog.
The leash is a rope of eight bones (3d/js/features/fivemin/people.js lets it hang)."""
from plain import *
SKIN = C("#f1c3a0"); J = dict(hips=(0, .770, 0), spine=(0, .905, 0), chest=(0, 1.080, 0), neck=(0, 1.245, .004), head=(0, 1.300, .010), hair=(0, 1.55, -.02), sh=(.160, 1.215, 0), up=.200, fo=.206, hs=1.02, thigh=(.074, .770, 0), shin=(.074, .418, 0), foot=(.074, .075, -.008))
HC = np.array([0, 1.462, .016]); R = (.160, .186, .166); MY = -.112; NL = 8; LEASH = .20
BONES = [(f"le{i}", "root", (.9, .2 + i * .1, 0)) for i in range(NL)]
SR = [(.70, .150, .134, .140, 0, .010), (.80, .148, .132, .136, 0, .005), (.95, .144, .128, .124, 0, 0), (1.09, .152, .126, .122, 0, 0), (1.19, .146, .106, .110, 0, 0), (1.235, .080, .070, .072, 0, 0)]
KR = [(.600, .206, .184, .192, 0, .030), (.612, .208, .186, .194, 0, .030), (.74, .186, .166, .172, 0, .014), (.90, .176, .156, .152, 0, .004), (1.06, .176, .150, .146, 0, 0), (1.17, .170, .126, .130, 0, 0), (1.215, .150, .108, .114, 0, 0), (1.248, .094, .082, .088, 0, 0)]
def leash(m):
    n = 6
    for i in range(NL - 1):
        P = [[(.9 + math.cos(a) * .0085, .2 + k * .1, math.sin(a) * .0085) for a in np.arange(n) * 2 * math.pi / n] for k in (i, i + 1)]; V, T = fix(*grid(P)); m.add(V, T, "#c8452f", lambda p, i=i: {f"le{i if p[1] < .25 + i * .1 else i + 1}": 1.}, "leash", 0)
    e = np.array([.9, .2 + (NL - 1) * .1, 0]); w = {f"le{NL - 1}": 1.}; V, T = tube([e + [0, .062 + math.cos(a) * .062, math.sin(a) * .062] for a in np.arange(13) * math.pi / 6], [(.013, .006)] * 13, 5, up=(1, 0, 0), caps=(False, False)); m.add(V, T, "#c8452f", w, "leash", 0); tuft(m, e + [0, .135, .012], (.004, .016, .014), "#e8c65a", "leash", w=w, kind=GOLD)
    h = np.array(J["sh"]) + AD * (J["up"] + J["fo"] + .068 * J["hs"]) + PN * .018; V, T = tube([h + TH * (.050 * math.sin(a)) + PN * (.016 * math.cos(a)) for a in np.arange(9) * math.pi / 4], .0085, 5, up=AD, caps=(False, False)); m.add(V, T, "#c8452f", {"propL": 1.}, "leash", 0)
def cake(m, at, w, part="box", a=.142, h=.128):
    """a bakery's cake box, tied with string, the bow on top. `at`: the middle of its bottom"""
    at = np.array(at, float); ring = lambda q, y, c=.010: [at + [sx * x, y, sz * z] for sx, sz, turn in ((1, 1, 0), (1, -1, 1), (-1, -1, 0), (-1, 1, 1)) for x, z in (((q - c, q), (q, q - c)) if not turn else ((q, q - c), (q - c, q)))]
    V, T = fix(*grid([ring(a - .003, 0), ring(a, .004), ring(a, h * .70)], True, True), at + [0, h / 2, 0]); m.add(V, T, "#efe7d6", w, part, .7, crease=28); V, T = fix(*grid([ring(a - .002, h * .60), ring(a + .005, h * .60), ring(a + .005, h - .004), ring(a + .001, h), ring(a * .4, h - .003)], True, False, True), at + [0, h / 2, 0]); m.add(V, T, "#f8f2e4", w, part, .7, crease=28)
    r = .0034; o = a + .008
    for d, e in (((1, 0, 0), (0, 0, 1)), ((0, 0, 1), (1, 0, 0))): d, e = np.array(d, float), np.array(e, float); V, T = tube([at + d * x + e * .008 + [0, y, 0] for x, y in ((-o + .010, .001), (-o, h * .55), (-o, h - .006), (-a, h + .003), (0, h + .002), (a, h + .003), (o, h - .006), (o, h * .55), (o - .010, .001))], r, 5, up=e, caps=(False, False)); m.add(V, T, "#c23b3b", w, part, .3)
    c = at + [0, h + .006, .008]
    for g in (1, -1):
        V, T = tube(bend([c, c + [g * .020, .016, .010], c + [g * .042, .014, .016], c + [g * .040, .004, .004], c], 8), .0030, 4, up=(0, 1, 0), caps=(False, False)); m.add(V, T, "#c23b3b", w, part, .3); V, T = tube([c, c + [g * .018, .002, -.022], c + [g * .036, -.001, -.034]], .0028, 4, up=(0, 1, 0)); m.add(V, T, "#c23b3b", w, part, .3)
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.029, .026, .036), jaw=(.120, .112, .122), cheeks=.046, eye=(.060, .014, .033, .040), iris="#5c7f96", brow="#f2f0ea", browth=.0105, blush="#f08a80", lip="#b06058", w=.032, bald=True); neck(b, J, SKIN, .046); ears(b, HC, SKIN, R[0] + .006, 1.35)
    shape(b, J, SR, G, PRINT, folds=(5, .3)); trousers(b, J, [(-.06, .088, 0), (.20, .092, 0), (.50, .078, .002), (.80, .076, 0), (.97, .084, .006), (1.06, .070, .012)], G, PRINT); arm(b, J, [.034, .058, .060, .058, .056], "#6f8a5e", WOOL, to=.95, cuff=("#5d764e", WOOL))
    shape(b, J, KR, "#6f8a5e", WOOL, gap=.34, folds=(5, .8), n=17, s=lambda v: np.zeros(len(v))); s = surfof(KR, (5, .8))
    for g in (1, -1): V, T = tube([s(y, g * a, .004) for y, a in ((.606, .34), (.76, .34), (.95, .34), (1.10, .37), (1.20, .55), (1.240, 1.0))], (.006, .017), 5, up=(0, .2, 1)); m_ = b.add(V, T, "#5d764e", torsow(J), "all", .7, kind=WOOL)
    for y in (.78, .92): V, T = ball(s(y, .40, .010), (.015, .015, .007), 6, 3); b.add(V, T, "#5b3a22", torsow(J), "all", .3)
    slippers(b, J, "#8a5a2c", L=.130, W=.048, heel=True, kind=PLAIN); paws(b, J, SKIN, fat=.92); wrists(b, J, SKIN); H = lambda x, y, z: HC + [x, y, z]
    wreath(b, F, "#f4f3ee", r=.034, y=(.040, .010))
    for g in (1, -1):
        V, T = tube([H(g * x, y, z) for x, y, z in ((.004, MY + .026, .168), (.034, MY + .020, .160), (.066, MY + .002, .138))], [(.008, .013), (.009, .013), (.003, .004)], 5, up=(0, 0, 1)); b.add(V, T, "#f4f3ee", {"head": 1.}, "all", .5, kind=HAIR, s=lambda v: v[:, 1])          # (a moustache)
    a = np.arange(16) * 2 * math.pi / 16; ring = lambda k, y, z, q=0.: [H(math.sin(t) * R[0] * k, y - q * math.cos(t), z + math.cos(t) * R[2] * k) for t in a]; V, T = fix(*grid([ring(1.03, .072, -.004, -.012), ring(1.19, .108, .006, .004), ring(1.16, .150, .008, .010), ring(.72, .192, 0, .012), ring(.10, .204, -.01)], True, False, True), H(0, .1, 0)); b.add(V, T, "#6d6456", {"head": 1.}, "cap", .8, kind=WOOL)
    V, T = fix(*grid([[H(math.sin(t) * R[0] * k * .92, y, .004 + math.cos(t) * R[2] * z) for t in np.linspace(-1.05, 1.05, 8)] for k, y, z in ((1.0, .078, 1.0), (1.06, .066, 1.42), (1.0, .092, 1.05))], False), H(0, .08, .15)); b.add(V, T, "#5c5448", {"head": 1.}, "cap", .5, kind=WOOL)
    leash(b); cake(b, (0, 0, 0), {"bag": 1.}); return J, f.done(), b.done(), lambda p: {p} if p in ("leash", "box") else {"all", "cap"}, extras(J, HC, [.060, .014, .033, .040, MY], {"leash": 1, "cap": 1}, leash=NL)
