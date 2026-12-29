"""THE BRIDE, twenty-two, loud and happy: white, lace to the wrists and up to the chin, a skirt that swings, pink sneakers under it, her hair up, a short veil at the back only."""
from wedding import *
J = dict(J0); SKIN, HAIR_, W_, CREAM, LACE = C("#f7caa9"), C("#4a2c1d"), C("#fdfaf4"), C("#efdcb4"), C("#f0e8da"); HC = np.array([0, 1.512, .014]); R = (.172, .186, .173); MY = -.110
DR = [(.200, .392, .372, .398, 0, .062), (.214, .396, .376, .402, 0, .062), (.34, .366, .348, .370, 0, .050), (.48, .318, .302, .320, 0, .040), (.66, .258, .246, .258, 0, .028), (.82, .192, .184, .192, 0, .012), (.92, .148, .142, .142, 0, 0), (.965, .138, .134, .130, 0, 0), (1.07, .154, .154, .132, 0, 0), (1.17, .164, .148, .128, 0, 0), (1.250, .148, .110, .110, 0, 0), (1.292, .084, .074, .078, 0, 0)]
LOCKS = {n: [HC + [g * .055, .075, -.190], HC + [g * .095, -.150, -.255], HC + [g * .125, -.400, -.285]] for n, g in (("vlL", 1), ("vlR", -1))}; BONES = bones(LOCKS)
def veil(m):
    """gathered at a comb under the knot, wider and wider, round at the bottom. Both sides of it"""
    P = []; n = 9; wl, wr = (hangs(k, *LOCKS[k], more=-.02) for k in ("vlL", "vlR"))
    for i, t in enumerate((0, .15, .40, .66, .87, 1.)):
        r = []
        for j in range(n): u = j / (n - 1) * 2 - 1; hw = .060 + .200 * t ** .8; k = 1 - .16 * u * u * t; f = math.cos(j * math.pi) * .013 * (.4 + t); r.append(HC + [u * hw, .098 - .520 * t * k, -.190 - .115 * t ** .7 + .070 * u * u * (1 - .2 * t) + f])
        P.append(r)
    def w(p): k = float(S(-.09, .09, p[0])); a, b = wl(p), wr(p); q = {n: v * k for n, v in a.items()}; [q.__setitem__(n, q.get(n, 0) + v * (1 - k)) for n, v in b.items()]; return q
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 2].sum() < 0 else T[:, ::-1]; m.add(V, T, "#fbfaf7", w, "veil", .35, kind=TULLE); m.add(V + [0, 0, .003], T[:, ::-1], "#eef0f2", w, "veil", .35, kind=TULLE)
    e = [q + np.array([0, 0, 0]) for q in [P[i][0] for i in range(1, 6)] + P[5][1:-1] + [P[i][-1] for i in range(5, 0, -1)]]; V, T = tube(e, [(.0036, .0065)] * len(e), 3, up=(0, 0, 1)); m.add(V, T, "#ffffff", w, "veil", .3)          # (a satin edge)
def hair(m, F):
    H = lambda x, y, z: HC + [x, y, z]; c = HAIR_
    cap(m, F, lambda a: np.interp(abs(a), [0, .5, .95, 1.25, 1.7, 2.3, math.pi], [.120, .098, .040, -.020, -.060, -.085, -.090]), c * .95, "all", .017, 18, 4, top=.012)
    V, T = ball(H(0, .150, -.128), (.082, .070, .074), 9, 5); m.add(V, T, c, hd, "all", .85, kind=HAIR, s=lambda v: (v[:, 0] + v[:, 1]) * .9)
    a = np.linspace(.3, 2 * math.pi + .1, 10); V, T = tube([H(math.sin(t) * .086, .135 + math.cos(t) * .030, -.128 + math.cos(t) * .070) for t in a], [(.030 * (.5 if i in (0, 9) else 1), .026 * (.5 if i in (0, 9) else 1)) for i in range(10)], 6, up=(0, 1, 0)); m.add(V, T, c * 1.10, hd, "all", .85, kind=HAIR, s=lambda v: v[:, 1] * 2.)          # (a plait round it)
    fr = lambda x, y, o=.014: F.H.front(HC[0] + x, HC[1] + y, o, HC[2] + .34)
    for i, (P, w) in enumerate((([(-.040, .152), (.020, .136), (.075, .104), (.122, .060)], .030), ([(-.040, .150), (-.078, .122), (-.112, .080), (-.134, .036)], .026), ([(-.052, .160), (.000, .152), (.062, .128), (.112, .092)], .026))):
        V, T = tube(bend([fr(*q, .016 - .003 * j) for j, q in enumerate(P)], 6), [(q, w * k) for q, k in ((.008, .7), (.013, 1), (.014, 1.05), (.012, .95), (.008, .6), (.003, .2))], 5, up=(0, .3, 1)); m.add(V, T, c * (1.04 + .06 * (i % 2)), hd, "all", .8, kind=HAIR, s=lambda v, i=i: v[:, 1] * .9 + v[:, 0] * .5 + i)
    for g in (1, -1): curl(m, [H(g * .160, .050, .068), H(g * .184, -.010, .070), H(g * .176, -.070, .072), H(g * .188, -.116, .058)], [.009, .012, .010, .003], c * 1.05, hd, "all", 5, 6)
    # a band of pearls, from ear to ear over the top; the comb the veil hangs from
    P = [F.H.out(HC, nrm(np.array([[math.sin(t), math.cos(t), .30 * math.cos(t) + .05]])))[0] for t in np.linspace(-1.32, 1.32, 23)]; P = [p + nrm(p - HC) * .030 for p in P]; V, T = tube(P, [.0115 if i % 2 else .0055 for i in range(23)], 4, up=(0, 0, 1)); m.add(V, T, "#fffaf0", hd, "all", .3, kind=GLOSS)
    V, T = tube([H(x, .098 - x * x * 3, -.196 + x * x * 5) for x in (-.066, -.03, 0, .03, .066)], [(.010, .012)] * 5, 5, up=(0, 1, 0)); m.add(V, T, "#fffaf0", hd, "veil", .3, kind=GLOSS)
def dress(m):
    tw = torsow(J); fo = (9, .4); s = surfof(DR, fo); i = 7; V, T = fix(*grid(shell(DR[:i + 1], 28, fo))); m.add(V, T, lambda v, n: np.outer(.93 + .07 * S(.1, .7, v[:, 1]), W_), tw, "all", .30); V, T = fix(*grid(shell(DR[i:], 16, fo))); m.add(V, T, LACE, tw, "all", .6, kind=FLOWERS); hem_in(m, DR, fo, W_ * .62, tw, n=28, up=.20)
    ruffle(m, s, .345, .095, W_, tw, off=.016); ruffle(m, s, .53, .075, LACE, tw, off=.012, kind=FLOWERS)
    sash(m, s, .952, .024, CREAM, tw, kind=GLOSS); bow(m, s(.952, math.pi, .012), (0, .05, -1), CREAM, tw(np.array([0, .952, -.1])), k=1.25, tails=.20, kind=GLOSS)
    arm(m, J, [.036, .062, .062, .050, .041, .038], LACE, FLOWERS, to=.97, n=8, rings=8, cuff=(W_, PLAIN), dark=.8); neckband(m, J, 1.282, 1.352, .058, LACE, kind=FLOWERS); V, T = tube([np.array([math.sin(a) * .060, 1.352, math.cos(a) * .060 + .003]) for a in np.arange(13) * math.pi / 6], .0058, 4, up=(0, 1, 0), caps=(False, False)); m.add(V, T, "#fffaf0", {"neck": 1.}, "all", .5)
    for y in (1.04, 1.10, 1.16, 1.22): V, T = ball(s(y, 0, .003), (.0085, .0085, .005), 6, 3); m.add(V, T, "#fffaf0", tw(np.array([0, y, .1])), "all", .4, kind=GLOSS)
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0215, .0200, .026), cheeks=.057, eye=(.067, .014, .0385, .0445), iris="#4f7f3c", pupil=(.0285, .0325), brow="#3d2417", browth=.0070, blush="#f4748a", lip="#d3405f", old=0., lines=False, rest=.08, lid="#e3a58f", w=.036, lo=False, wing=.15, back=165, rs=(16, 28)); neck(b, J, SKIN, .050); ears(b, HC, SKIN, R[0] - .002); earpearl(b, HC, R[0] + .006); hair(b, F); veil(b); dress(b)
    shins(b, J, C("#f2dcc8")); sneakers(b, J, "#ff4d86"); paws(b, J, SKIN)
    return J, f.done(), b.done(), lambda p: {"all", "veil"}, extras(J, HC, [.067, .014, .0385, .0445, MY], {"veil": 1}, locks=plainlocks(LOCKS))
