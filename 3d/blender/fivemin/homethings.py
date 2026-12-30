"""WHAT THE NEIGHBORS HAVE WITH THEM (season 2), each a mesh of its own in one file, seen from near, each on y = 0: Trolley, the shopping cart Mrs. Adler takes to the avenue (she stands behind it at -z, its bar .90 high at z -.17);
Broom, her broom, standing on its bristles; Chair, her own chair, with its cushion (looks along +z, its seat .455 high); Leg, one leg of a couch (the man from six's; it stands on its foot, .62 high, the bolt on top); Trumpet (the man in the bathrobe's: its bell looks along +z,
its valves up, y = 0 is the bottom of them, its mouthpiece ends at (0, .090, -.232)); Ladder and Slider, the two halves of a ladder that slides together, and a Screwdriver (standing on its tip): the man's who puts up a sign."""
from kit import *
from cart import wire, block
from folk import side
FAR = .24
def turned(m, o, rows, col, n=12, ax=None, kind=GLOSS, ao=.8, crease=60, s=None):
    ax = np.array([0, 1., 0]) if ax is None else nrm(ax); o = np.asarray(o, float); V, T = tube([o + ax * y for _, y in rows], [r for r, _ in rows], n, up=(0, 0, 1) if abs(ax[1]) > .7 else (0, 1, 0)); m.add(V, T, col, {}, "all", ao, crease=crease, kind=kind, s=s)
def trolley():
    """a wire one with four wheels, two big, two small: it has gone up and down the avenue since they came with a hook for the umbrella"""
    m = Mesh(); C1, C2, RUB, HUB = C("#6b7fa6"), C("#54658a"), C("#2b2a30"), C("#d8d2c4"); X, Y0, Y1, Z0, Z1 = .165, .175, .640, -.105, .185
    P = lambda x, y, z: np.array([x * (1 + .12 * (y - Y0)), y, z * (1 + .25 * (y - Y0)) + .015 * (y - Y0)])
    for g in (1, -1):          # (its frame: one long tube a side, from the wheel to the bar)
        wire(m, bend([P(g * X, .100, Z0), P(g * X, .40, Z0), P(g * X, Y1, Z0), (g * .172, .800, -.150), (g * .150, .900, -.172), (g * .10, .902, -.172)], 11), .0072, 6, col=C2, caps=(True, True)); wire(m, [P(g * X, .062, Z1 - .012), P(g * X, Y0, Z1), P(g * X, Y1, Z1)], .0060, 5, col=C2, caps=(True, True))
    V, T = tube([(-.116, .902, -.172), (0, .904, -.172), (.116, .902, -.172)], [.0125] * 3, 8, up=(0, 1, 0)); m.add(V, T, "#7d3b57", {}, "all", .6, kind=WOOL)
    loop = lambda y: [P(a, y, b) for a, b in ((X, Z0), (X, Z1), (-X, Z1), (-X, Z0), (X, Z0))]
    for y, r in ((Y0, .0058), (.33, .0034), (.485, .0034), (Y1, .0062)):
        for a, b in zip(loop(y)[:-1], loop(y)[1:]): wire(m, [a, b], r, 4, col=C1, up=(0, 1, 0))
    for x in np.linspace(-X, X, 8)[1:-1]:
        for z in (Z0, Z1): wire(m, [P(x, Y0, z), P(x, Y1, z)], .0026, 3, col=C1)
        wire(m, [P(x, Y0, Z0), P(x, Y0, Z1)], .0026, 3, col=C1, up=(0, 1, 0))
    for z in np.linspace(Z0, Z1, 7)[1:-1]:
        for g in (1, -1): wire(m, [P(g * X, Y0, z), P(g * X, Y1, z)], .0026, 3, col=C1)
    for g in (1, -1):
        for z, r, w_ in ((Z0, .100, .013), (Z1 - .012, .048, .011)):
            c = P(g * (X + .022), r, z); c[1] = r; A = np.arange(16) * math.pi / 8; ring = lambda q, d: [c + [g * d, math.sin(a) * q, math.cos(a) * q] for a in A]; V, T = fix(*grid([ring(r * .80, -w_ * .7), ring(r * .97, -w_), ring(r, 0), ring(r * .97, w_), ring(r * .80, w_ * .7)], True), c); m.add(V, T, RUB, {}, "all", .8, kind=PLAIN); V, T = tube([c - [g * w_ * .5, 0, 0], c + [g * w_ * .5, 0, 0]], r * .82, 16, up=(0, 1, 0)); m.add(V, T, HUB, {}, "all", .8, crease=40, kind=GLOSS); V, T = ball(c + [g * w_ * .5, 0, 0], (.008, r * .24, r * .24), 8, 4); m.add(V, T, C2, {}, "all", .4, kind=GLOSS)
    wire(m, [(-X - .02, .100, Z0), (X + .02, .100, Z0)], .0055, 5, col=C2, up=(0, 1, 0))
    # what one brings home: two brown bags, celery, a box of eggs on top, oranges in a net
    for x, z, w_, d, h, a, t in ((-.078, .030, .062, .100, .52, .05, .4), (.080, .055, .058, .078, .47, -.06, 1.7)):
        R_ = rot([0, 1, 0], a); q = []; A = np.arange(20) * 2 * math.pi / 20
        for y, k in ((Y0 + .006, .96), (Y0 + .20, 1.), (Y0 + h - .015, 1.03), (Y0 + h, 1.05)): q.append([np.array([x, y + (.012 * math.sin(3 * b + t) if y > Y0 + .3 else 0), z]) + R_ @ np.array([math.copysign(abs(math.sin(b)) ** .4, math.sin(b)) * w_ * k + .004 * math.sin(5 * b + y * 30), 0, math.copysign(abs(math.cos(b)) ** .4, math.cos(b)) * d * k]) for b in A])
        V, T = fix(*grid(q, True, True), (x, .4, z)); m.add(V, T, lambda v, n: C("#bd8f5c") * (.93 + .07 * np.sin(v[:, 0] * 31 + v[:, 1] * 19 + v[:, 2] * 27))[:, None], {}, "all", .30, crease=50); inn = np.array(q[-1]); c = inn.mean(0) - [0, .07, 0]; V, T = grid([inn, (inn - c) * [.9, 0, .9] + c], True, False, True); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = c + [0, .04, 0]; T = T if (f * (k - V[T].mean(1))).sum() > 0 else T[:, ::-1]; m.add(V, T, C("#8d6538"), {}, "all", .7)
    for i in range(5): a = i * 1.26; V, T = tube(bend([(-.085 + .014 * math.cos(a), .60, .055 + .014 * math.sin(a)), (-.090 + .020 * math.cos(a), .72, .060 + .020 * math.sin(a)), (-.097 + .034 * math.cos(a), .80 + .012 * i % 3 * .01, .070 + .034 * math.sin(a))], 4), [(.009, .013), (.008, .011), (.006, .008), (.005, .006)], 5); m.add(V, T, lambda v, n: C("#b7cf7a") * (1 - S(.70, .80, v[:, 1]))[:, None] + C("#5f9a3e") * S(.70, .80, v[:, 1])[:, None], {}, "all", .7); V, T = ball((-.098 + .036 * math.cos(a), .812, .070 + .036 * math.sin(a)), (.022, .026, .022), 6, 4); m.add(V, T, C("#4f8f36") * (.9 + .1 * (i % 2)), {}, "all", .7)
    block(m, (.078, .672, .055), (.052, .030, .074), "#d9cdb8", "all", rot([0, 1, 0], .22) @ rot([1, 0, 0], .08)); V, T = ball((-.060, .652, -.034), (.036, .034, .036), 9, 6); m.add(V, T, "#e98a2c", {}, "all", .8); V, T = ball((-.108, .648, -.026), (.034, .034, .034), 9, 6); m.add(V, T, "#ee9a35", {}, "all", .8)
    return m.done()
def broom():
    """a straw broom that has swept little and said a lot: the end of its stick is quite flat"""
    m = Mesh(); W = C("#c48a4a"); V, T = tube([(0, .30, 0), (0, .80, 0), (0, 1.530, 0), (0, 1.540, 0)], [.0125, .0120, .0120, .0095], 9); m.add(V, T, lambda v, n: W * (.88 + .16 * S(.4, 1.5, v[:, 1]))[:, None], {}, "all", .8, crease=50, kind=GLOSS)
    P = []; n = 22; A = np.arange(n) * 2 * math.pi / n
    for y, a, b in ((0, .158, .040), (.012, .160, .042), (.12, .128, .036), (.21, .088, .030), (.275, .044, .027), (.315, .020, .020), (.33, .014, .014)): P.append([(math.sin(t) * a, y + (.010 * math.sin(i * 2.4) if y < .02 else 0), math.cos(t) * b * (1 + .07 * (i % 2))) for i, t in enumerate(A)])
    V, T = fix(*grid(P, True, True, True), (0, .15, 0)); m.add(V, T, lambda v, q: C("#dcb766") * (.80 + .22 * S(0, .3, v[:, 1]) + .10 * np.sin(np.arctan2(v[:, 0], v[:, 2] * 3) * 24))[:, None], {}, "all", 1., kind=HAIR, s=lambda v: np.arctan2(v[:, 0], v[:, 2] * 3) * .30)
    for y, a, b in ((.135, .1245, .0385), (.170, .107, .0365), (.262, .0540, .0310)): V, T = tube([(math.sin(t) * a, y, math.cos(t) * b) for t in np.append(A[::2], 0)], .0038, 4, up=(0, 1, 0), caps=(False, False)); m.add(V, T, "#b5405e", {}, "all", .5)
    return m.done()
def chair():
    """bentwood, forty years old, sat in by nobody else. A cushion of the same purple as everything she likes"""
    m = Mesh(); W, D = C("#8a5230"), C("#6f3f24"); c = np.array([0, .425, .0]); n = 20; A = np.arange(n) * 2 * math.pi / n; ring = lambda y, k: [c + [math.sin(a) * .196 * k, y, math.cos(a) * .192 * k] for a in A]
    V, T = fix(*grid([ring(-.016, .95), ring(-.012, 1), ring(.010, 1), ring(.016, .96)], True, True, True), c); m.add(V, T, W, {}, "all", .9, crease=40, kind=GLOSS)
    for g in (1, -1):
        wire(m, bend([(g * .150, .415, .130), (g * .158, .22, .150), (g * .172, .003, .172)], 5), [.0155, .015, .014, .0125, .0115], 7, "all", W, caps=(True, True))
        wire(m, bend([(g * .186, .003, -.206), (g * .168, .24, -.172), (g * .158, .430, -.152), (g * .164, .64, -.182), (g * .128, .800, -.206), (g * .050, .848, -.212), (0, .852, -.212)], 13), .0140, 7, "all", W, caps=(True, False))
        wire(m, bend([(g * .066, .430, -.168), (g * .092, .60, -.182), (g * .070, .730, -.198), (0, .765, -.203)], 8), .0095, 6, "all", D, caps=(True, False))
    r = np.append(A[::2], 0); wire(m, [c + [math.sin(a) * .160, -.170, math.cos(a) * .160] for a in r], .0085, 5, "all", D, up=(0, 1, 0))
    V, T = ball(c + [0, .030, .004], (.176, .030, .172), 20, 6, warp=None); m.add(V, T, lambda v, q: C("#8a6bb8") * (.86 + .14 * S(.43, .49, v[:, 1]))[:, None], {}, "all", 1., kind=WOOL); V, T = ball(c + [0, .058, .004], (.013, .007, .013), 7, 4); m.add(V, T, "#e9c46a", {}, "all", .4, kind=GLOSS)
    for g in (1, -1): V, T = tube(bend([(g * .150, .455, -.130), (g * .168, .462, -.150), (g * .180, .420, -.160), (g * .172, .360, -.176)], 6), .0052, 4); m.add(V, T, "#6d4f98", {}, "all", .6)
    return m.done()
def leg():
    """walnut, turned: one of four, the only one that's upstairs. A felt pad under it, the bolt on top; he has rubbed the middle of it bright"""
    m = Mesh(); W = C("#7a4526"); rows = [(.0240, .006), (.0290, .016), (.0300, .034), (.0240, .046), (.0210, .054), (.0265, .064), (.0270, .072), (.0205, .084), (.0250, .160), (.0350, .260), (.0395, .330), (.0360, .372), (.0265, .398), (.0375, .412), (.0385, .424), (.0280, .438), (.0270, .446), (.0385, .458), (.0400, .464)]
    turned(m, (0, 0, 0), rows, lambda v, q: W * (.84 + .30 * np.exp(-((v[:, 1] - .27) / .11) ** 2) + .05 * np.sin(v[:, 0] * 160 + v[:, 1] * 22))[:, None], 14, s=None); block(m, (0, .530, 0), (.040, .068, .040), W * .92, "all", kind=GLOSS); turned(m, (0, 0, 0), [(.0245, 0), (.0250, .008)], "#3d5a45", 14, kind=PLAIN); turned(m, (0, 0, 0), [(.0165, .597), (.0165, .601)], "#9aa0a4", 6, crease=20); turned(m, (0, 0, 0), [(.0068, .600), (.0068, .626), (.0050, .630)], "#b4b9bd", 7, crease=30)
    return m.done()
def trumpet():
    """brass, older than he is. It has been polished where he holds it, and dropped once: that's the dent"""
    m = Mesh(); B, D, N = C("#e0a93a"), C("#b57f26"), C("#d5d9dc"); gold = lambda v, q: B * (.86 + .14 * S(0, .10, v[:, 1]))[:, None]
    def pipe(P, r, n=8, caps=(True, True), col=gold, k=None): P = bend(P, k) if k else np.asarray(P, float); V, T = tube(P, r if np.ndim(r) else [r] * len(P), n, up=(1, 0, 0), caps=caps); m.add(V, T, col, {}, "all", .7, kind=GOLD)
    Y, y0, x = .090, .026, .0135
    pipe([(0, Y, -.232), (0, Y, -.228), (0, Y, -.219), (0, Y, -.204), (0, Y, -.180), (0, Y, -.160)], [.0125, .0135, .0120, .0058, .0062, .0070], 10, col=N)          # (the mouthpiece)
    pipe([(0, Y, -.172), (x * .6, Y, -.10), (x * 1.5, Y, -.03), (x * 1.5, Y, .10), (x * 1.5, Y - .002, .150), (x * 1.5, Y - .016, .172), (x * 1.5, (Y + y0) / 2, .180), (x * 1.5, y0 + .016, .172), (x * 1.5, y0 + .002, .150), (x * 1.5, y0, .10), (x * 1.0, y0, .036)], .0066, 7, k=15)          # (to the slide, and back to the first valve)
    pipe([(-x, y0, -.030), (-x * 1.5, y0, -.08), (-x * 1.5, y0 + .003, -.126), (-x * 1.5, y0 + .018, -.150), (-x * 1.5, (Y + y0) / 2, -.158), (-x * 1.5, Y - .018, -.150), (-x * 1.5, Y - .003, -.126), (-x * 1.5, Y, -.08), (-x * 1.5, Y, .10)], .0074, 7, k=13)
    a = np.arange(18) * math.pi / 9; c = lambda z: np.array([-x * 1.5 * (1 - S(.08, .24, z)), Y, z]); P = [[c(z) + [math.sin(t) * r, math.cos(t) * r, 0] for t in a] for z, r in ((.08, .0078), (.14, .0098), (.19, .0130), (.225, .0190), (.250, .0280), (.268, .0420), (.279, .0600), (.284, .0720), (.2875, .0735), (.2865, .0710))]; V, T = grid(P, True); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f[:, :2] * (V[T].mean(1) - c(.2))[:, :2]).sum() > 0 else T[:, ::-1]; q = V[:, 2] > .2; d = np.exp(-((V[:, 0] - .045) ** 2 + (V[:, 1] - Y - .035) ** 2) / .014 ** 2) * q; V = V - np.array([.004, .003, -.004]) * d[:, None]; m.add(V, T, gold, {}, "all", .8, kind=GOLD)
    P = [[c(z) + [math.sin(t) * r, math.cos(t) * r, 0] for t in a] for z, r in ((.2865, .0710), (.281, .0590), (.270, .0410), (.252, .0265), (.222, .0165), (.18, .010))]; V, T = grid(P, True, False, True); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f[:, 2]).sum() > 0 else T[:, ::-1]; m.add(V, T, lambda v, _: D * (.45 + .55 * S(.18, .285, v[:, 2]))[:, None], {}, "all", .8, kind=GOLD)
    for i, z in enumerate((-.030, 0, .030)):
        turned(m, (0, 0, z), [(.0118, -.006), (.0140, -.003), (.0140, .004), (.0128, .006), (.0128, .098), (.0142, .100), (.0142, .108), (.0100, .112)], gold, 10, kind=GOLD); turned(m, (0, 0, z), [(.0052, .108), (.0052, .130)], N, 6, kind=GOLD); turned(m, (0, 0, z), [(.0095, .124), (.0112, .127), (.0112, .133), (.0090, .137)], "#f3ead2", 9, kind=GLOSS)
        s_ = 1 if i != 1 else -1; pipe([(s_ * .008, .066, z), (s_ * .030, .066, z), (s_ * .038, .058, z), (s_ * .038, .050, z), (s_ * .030, .042, z), (s_ * .008, .042, z)], .0046, 6)
    for z in (.075, -.105): pipe([(x * 1.5 * (z > 0) + x * .4 * (z < 0), Y, z), (-x * 1.5, Y, z)], .0032, 5, col=D)
    pipe([(x * 1.5, Y + .004, .052), (x * 1.5, Y + .022, .058), (x * 1.5, Y + .026, .070), (x * 1.5, Y + .014, .076)], .0026, 5, col=D)          # (for his little finger)
    return m.done()
RUNG, WIDE = .28, .19
def ladder(top=False):
    """aluminum, one half. Rungs every .28; the upper one (top) runs in front of the lower one (+z), and has two rubber caps that lean on things"""
    m = Mesh(); A, D = C("#b9c0c4"), C("#8b9398"); H, x, z = 1.56, WIDE - (.020 if top else 0), .034 if top else 0
    for g in (1, -1):
        P = [[(g * x + a * .013, y, z + b * .024) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for y in (0 if top else .02, H)]; V, T = fix(*grid(P, True, True, True), (g * x, H / 2, z)); m.add(V, T, A * (.94 if top else 1), {}, "all", .9, crease=30, kind=GLOSS)
        block(m, (g * x, H if top else .016, z), (.018, .022, .031) if top else (.022, .018, .034), "#26282c", "all", kind=PLAIN)
        if not top: block(m, (g * x, 1.44, .030), (.017, .030, .046), "#d8662a", "all", kind=PLAIN)          # (what holds the two together)
    for i in range(1, 6): wire(m, [(-x, i * RUNG, z), (x, i * RUNG, z)], .0125, 8, col=D, up=(0, 1, 0))
    return m.done()
def screwdriver():
    m = Mesh(); turned(m, (0, 0, 0), [(.0012, 0), (.0034, .006), (.0034, .118)], "#c3c8cc", 7, crease=40, kind=GOLD); turned(m, (0, 0, 0), [(.0080, .112), (.0115, .118), (.0100, .132), (.0135, .160), (.0140, .196), (.0120, .212), (.0060, .218)], "#d8542a", 9, kind=GLOSS); return m.done()
def build(): return {"homethings": {"Trolley": trolley(), "Broom": broom(), "Chair": chair(), "Leg": leg(), "Trumpet": trumpet(), "Ladder": ladder(), "Slider": ladder(True), "Screwdriver": screwdriver()}}
