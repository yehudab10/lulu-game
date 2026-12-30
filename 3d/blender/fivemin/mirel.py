"""MIREL, 83. Red set curls ("it comes in a natural bottle"), a mustard coat with big buttons and its collar up, the handbag, a chin that isn't sorry; and her ankles, which she shows."""
from folk import *
SKIN, RED, COAT, VELVET, SHOE, HOSE = C("#eab592"), "#cf3a1c", C("#d79a22"), C("#a8701a"), "#8c1c2c", C("#d49b74")
J = dict(hips=(0, .715, -.005), spine=(0, .80, -.01), chest=(0, .905, -.012), neck=(0, 1.040, -.002), head=(0, 1.085, .012), hair=(0, 1.33, .02), sh=(.128, .985, -.006), up=.178, fo=.172, hs=.86, thigh=(.066, .690, 0), shin=(.060, .375, .008), foot=(.058, .098, -.022))
HC = np.array([0, 1.245, .035])

def head():
    c = HC; e = lambda x, y, z, a, b, d, k=.03: ("e", c + [x, y, z], (a, b, d), k)
    return Head([e(0, .012, -.004, .176, .180, .170), e(0, -.070, .036, .118, .112, .124, .07), e(.080, -.044, .084, .062, .048, .054, .085), e(-.080, -.044, .084, .062, .048, .054, .085), e(0, -.152, .096, .042, .038, .040, .075),
                 e(.070, -.118, .066, .044, .046, .050, .09), e(-.070, -.118, .066, .044, .046, .050, .09), e(0, -.108, .124, .050, .036, .034, .07),
                 ("c", c + [0, .020, .158], c + [0, -.036, .196], .0125, .0150, .022), e(0, -.046, .200, .0175, .0140, .0175, .012), e(.017, -.052, .182, .0125, .0095, .013, .010), e(-.017, -.052, .182, .0125, .0095, .013, .010)])
def face(m):
    H = head(); F = Face(H, HC, SKIN, m); F.cheek = (.094, -.046, -.112)
    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = np.tile(SKIN, (len(p), 1)); f = S(0, .06, z)
        b = np.exp(-((x - .098) ** 2 / .030 ** 2 + (y + .046) ** 2 / .022 ** 2)) * f; k = k * (1 - b[:, None] * .75) + C("#e2614f") * b[:, None] * .75          # (rouge, on purpose)
        t = np.exp(-(x ** 2 / .016 ** 2 + (y + .044) ** 2 / .014 ** 2)) * S(.17, .19, z); k = k * (1 - t[:, None] * .35) + C("#dd7a5e") * t[:, None] * .35
        q = np.exp(-((x - .066) ** 2 / .050 ** 2 + (y - .052) ** 2 / .022 ** 2)) * f; return k * (1 - q[:, None] * np.array([.10, .16, .16]))
    F.head((0, -.12, 1.), paint, rings=20, seg=34)
    F.near = True
    F.eyes(.066, .014, .0385, .040, iris="#3f6b3a", r=(.0265, .0290), rest=.27, low=.05, lid="#d99a78", shadow="#3e8f8a", tilt=.10, wing=.30, lashw=.0062, old=1., look=(.0115, .010))
    F.brows([(.024, .068), (.050, .090), (.082, .094), (.112, .070)], .0042, "#8f2512", up=.020, mad=(-.020, .003), sad=(.016, -.012))
    F.mouth(-.112, dict(w=.035, c=.0005, tu=.0068, tl=.0078, bow=.45), lip="#b3202c", teeth=.011, smile=dict(w=.050, c=.0205, tu=.0055, tl=.0066, dy=-.002, o=.0015), frown=dict(w=.031, c=-.012, tl=.0085, dy=.001), open=dict(w=.034, u=.007, l=.026, p=.55, t=.8), oo=dict(w=.017, u=.0055, l=.0075, p=.5, o=.007, tu=.008, tl=.009), ee=dict(w=.040, u=.006, l=.006, c=.003, p=.4), press=dict(w=.027, tu=.0028, tl=.0032, c=-.003, o=-.002), laugh=dict(w=.053, c=.021, u=.004, l=.034, p=.5, dy=.002, t=1.2, o=.004), smirk=dict(w=.039, c=.006, sk=.0090))
    F.line([(.030, -.050), (.052, -.078), (.056, -.108)], .0020, .55, mv={"smile": ((.010, .004), 1.5), "laugh": ((.012, .005), 1.7), "press": ((0, 0), 1.25)})
    F.line([(.046, -.122), (.053, -.136), (.050, -.150)], .0016, .4, mv={"frown": ((.001, -.002), 1.9), "smile": ((0, 0), .2)})
    F.line([(.044, -.043), (.066, -.051), (.090, -.041)], .0016, .4)
    F.line([(.107, .020), (.120, .026), (.131, .034)], .0015, .4, mv={"smile": ((0, 0), 1.7), "laugh": ((0, 0), 2)}); F.line([(.108, .008), (.121, .008), (.132, .010)], .0015, .4, mv={"smile": ((0, 0), 1.7), "laugh": ((0, 0), 2)})
    F.line([(-.034, .124), (0, .128), (.034, .124)], .0014, .28, sides=(1,), mv={"browL": ((0, .006), 1.9), "browR": ((0, .006), 1.9)}); F.line([(-.026, .110), (0, .113), (.026, .110)], .0012, .22, sides=(1,), mv={"browL": ((0, .005), 1.9), "browR": ((0, .005), 1.9)})
    F.line([(-.017, -.112 - .040), (-.006, -.112 - .036), (.004, -.112 - .041)], .0002, .45, sides=(1,), mv={"chin": ((0, .006), 8.)}); F.line([(.001, -.112 - .051), (.012, -.112 - .047), (.021, -.112 - .053)], .0002, .45, sides=(1,), mv={"chin": ((0, .006), 8.)})
    F.line([(-.030, .108), (-.012, .116), (.002, .112)], .0002, .4, sides=(1, -1), mv={"ache": ((0, .004), 6.)})
    return F
out_of = lambda el, lo: abs(lo) < 60 or abs(lo) < 95 and el < 10          # (what looks out from under a bakery bag)
def curls(m):
    """wash and set: big rollers, row by row; each is one fat roll with the strands going round it"""
    hd = {"head": 1.}; c = HC + [0, .020, -.016]; red = C(RED); R3 = np.array([.196, .194, .188]); lon = np.arange(18) * 2 * math.pi / 18
    def low(b): b = abs(math.atan2(math.sin(b), math.cos(b))); return math.radians(np.interp(math.degrees(b), [0, 34, 58, 74, 92, 180], [44, 41, 24, -18, -38, -46]))
    P = [[c + R3 * k * [math.cos(e) * math.sin(b), math.sin(e), math.cos(e) * math.cos(b)] for b in lon for e in [math.pi / 2 - (math.pi / 2 - low(b)) * t]] for t, k in ((.02, 1), (.25, 1), (.5, 1), (.75, 1), (.95, .985), (1.0, .93))]; V, T = fix(*grid(P, True, True), c); m.add(V, T, red * .55, hd, "all", 1., kind=HAIR, s=lambda v: np.arctan2(v[:, 0], v[:, 2]) * .2)
    rows = [(50, [-56, -19, 19, 56], .056, .062, .0), (78, [-100, 0, 100], .055, .062, -.004), (62, [-140, 180, 140], .056, .062, .0), (24, [-79, 79], .054, .058, .004), (30, [-117, -153, 171, 135, 99], .055, .056, .0), (-4, [-86, 86], .050, .052, .006), (-3, [-122, -158, 166, 130], .054, .056, .0), (-31, [-92, 92], .042, .044, .004), (-32, [-128, -164, 160, 124], .046, .050, -.004)]; i = 0
    for el, lons, r, L, out in rows:
        for lo in lons:
            i += 1; ns = 8 if out_of(el, lo) else 7; a, b = math.radians(el + (h01(i) - .5) * 8), math.radians(lo + (h01(i, 1) - .5) * 9); d = np.array([math.cos(a) * math.sin(b), math.sin(a), math.cos(a) * math.cos(b)]); o = c + d * (R3 + r * .28 + out); ax = nrm(np.cross([0, 1, 0], d) if abs(d[1]) < .95 else [1, 0, 0]); ax = rot(d, (h01(i, 2) - .5) * .8) @ ax; r_ = r * (.92 + .18 * h01(i, 3)); tone = .88 + .24 * h01(i, 4)
            path = [o + ax * L * z - d * .012 * z * z for z in (-.97, -.72, 0, .72, .97)]; F = nrm(np.cross(ax, d)); P = [[p + (d * math.cos(t) + F * math.sin(t)) * r_ * k for t in np.arange(ns) * 2 * math.pi / ns] for p, k in zip(path, (.60, 1., 1.06, 1., .60))]; V, T = fix(*grid(P, True, True, True), o)
            def col(v, n, o=o, ax=ax, L=L, tone=tone, d=d): z = np.abs((v - o) @ ax / L); k = np.outer(np.where(z > .85, .62, 1.) * tone, red) + np.outer(S(.35, 1, n @ d) * (z < .85), C("#ff9a55")) * .16; return k
            m.add(V, T, col, {"head": .72, "hair": .28} if el > 40 else hd, "hair" if out_of(el, lo) else "hairB", .85, kind=HAIR, s=lambda v, o=o, ax=ax, i=i: (v - o) @ ax + i)
def coat(m):
    n = 24; tw = torsow(J)
    rows = [(.290, .222, .200, .205, -.012, .050), (.300, .226, .204, .209, -.012, .052), (.40, .206, .186, .194, -.012, .040), (.50, .188, .170, .180, -.012, .026), (.60, .172, .156, .168, -.012, .014), (.69, .159, .146, .156, -.012, .006), (.77, .148, .139, .144, -.013, 0), (.85, .144, .139, .139, -.014, 0), (.92, .144, .134, .136, -.016, 0), (.975, .136, .115, .126, -.016, 0), (1.012, .112, .088, .102, -.012, 0), (1.040, .082, .066, .078, -.006, 0), (1.062, .062, .054, .058, .000, 0)]
    def cloth(v, k): return COAT * ((.90 + .13 * S(.3, 1.0, v[:, 1])))[:, None]
    P = shell(rows, n, (7, .5)); V, T = fix(*grid(P)); m.add(V, T, cloth, tw, "coat", kind=WOOL)
    q = shell([(.290, .222, .200, .205, -.012, .050), (.292, .207, .186, .191, -.012, .050), (.42, .186, .168, .176, -.012, .036)], n, (7, .5)); V, T = fix(*grid(q)); m.add(V, T[:, ::-1], "#5a2130", tw, "coat")
    sleeves(m, J, cloth, [.052, .061, .057, .053, .055, .053, .055], "coat", to=.985, cuff=(.058, .013, VELVET), kind=WOOL)
    def surf(y, a, off=0.):          # (a point on the coat's front: height, angle)
        r = [np.interp(y, [z[0] for z in rows], [z[i] for z in rows]) for i in range(1, 6)]; k = 1 + r[4] * (math.cos(a * 7 + .5) * .7 + math.cos(a * 15 + 1.3) * .3); x, z = math.sin(a), math.cos(a); p = np.array([x * r[0] * k, y, r[3] + z * (r[1] if z > 0 else r[2]) * k]); return p + nrm([x * r[1], .12, z * r[0]]) * off
    # the front edge, four big buttons, two pockets with a flap
    ys = np.linspace(.292, .955, 7); E = [[surf(y, -.02 - .22 * (y - .29) * 0 + a, o) for a, o in ((.30, -.003), (.285, .009), (.22, .011), (.10, .008), (-.05, .003))] for y in ys]; V, T = grid(E, False); V, T = fix(V, T, (0, .6, -.3)); m.add(V, T, lambda v, k: cloth(v, k) * 1.04, tw, "coat", kind=WOOL)
    for y in (.905, .775, .645, .515):
        p = surf(y, .10, .015); d = nrm(p * [1, 0, 1] + [0, .01, .02]); X = nrm(np.cross([0, 1, 0], d)); R = np.stack([X, d, np.cross(X, d)], 1); a = np.arange(9) * math.pi / 4.5; rr = [(.0305, -.006), (.0315, .004), (.0245, .0080), (.0195, .0045)]; V, T = grid([[p + X * math.cos(z) * r + np.cross(d, X) * math.sin(z) * r + d * h for z in a] for r, h in rr], True, False, True); V, T = fix(V, T, p - d * .02); k = np.concatenate([np.repeat([C("#5e1f16"), C("#8c3020"), C("#a8432c"), C("#6e2418")], 9, 0), [C("#7c2a1c")]]); m.add(V, T, k, tw(p), "coat", .6, kind=GLOSS)
    for g in (1, -1):
        Q = [[surf(y, g * a, o) for a in (.62, .80, .98, 1.16)] for y, o in ((.655, .002), (.652, .012), (.600, .015), (.594, .003))]; V, T = grid(Q, False); V, T = fix(V, T, (0, .6, -.1)); m.add(V, T, VELVET, tw, "coat", .8, kind=WOOL)
    # the collar: up at the back, folded over, open in front
    A_ = np.linspace(-2.62, 2.62, 14); P = []
    for a in A_:
        a = a + math.pi; f = abs(math.atan2(math.sin(a), math.cos(a))) / math.pi; f = 1 - f; x, z = math.sin(a), math.cos(a); up = 1 - .55 * f ** 1.5; o = np.array([0, 0, -.006]); B = lambda r, y: o + [x * r * 1.06, y, z * r * (.98 + .20 * f)]; dy = -.020 * f; P.append([B(.066, 1.030 + dy), B(.082, 1.030 + .058 * up + dy), B(.094, 1.030 + .070 * up + dy), B(.108, 1.030 + .060 * up + dy), B(.126 + .012 * f, 1.030 + .004 * up + dy - .018 * f), B(.130 + .014 * f, 1.022 - .016 * up + dy - .030 * f), B(.112 + .010 * f, 1.016 - .010 + dy - .024 * f)])
    P = np.array(P); V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); mid = V[T].mean(1); s_ = f[:, 1].sum(); T = T if s_ > 0 else T[:, ::-1]; m.add(V, np.concatenate([T, T[:, ::-1]]) if False else T, VELVET * 1.08, lambda p: {"chest": .75, "neck": .25}, "coat", kind=WOOL)
    # a green silk scarf in it
    V, T = tube([[math.sin(a) * .062, 1.052 + .010 * math.cos(a) * 0, .004 + math.cos(a) * .056] for a in np.linspace(0, 2 * math.pi, 11)], .021, 5, up=(0, 1, 0), caps=(False, False)); m.add(V, T, lambda v, k: np.array([mix("#1f7a63", "#e9dcae", 0.) for q in v]), {"neck": .6, "chest": .4}, "scarf")
    V, T = ball((.004, 1.030, .070), (.020, .017, .015), 8, 6); m.add(V, T, "#1f7a63", {"chest": .8, "neck": .2}, "scarf")
    for g in (1, -1): V, T = tube([(.004 + g * .010, 1.028, .074), (.004 + g * .030, 1.012, .088), (.004 + g * .046, .985, .102)], [(.006, .009), (.007, .019), (.004, .024)], 6, up=(0, 0, 1)); m.add(V, T, lambda v, k: np.array([mix("#1f7a63", "#e9dcae", .8 if q[1] < .99 else 0) for q in v]), {"chest": 1.}, "scarf")
# ───────────── without her coat ─────────────
KNIT, BLACK = C("#5f8f7a"), C("#27242c")
def sweater(m):
    """Bubbe knitted it. A size too big, it was going to be somebody else's; under it a black skirt"""
    tw = torsow(J); fo = (6, .8); SK = [(.292, .204, .186, .191, -.011, .040), (.304, .207, .189, .194, -.011, .040), (.40, .192, .174, .182, -.012, .034), (.50, .177, .161, .170, -.012, .024), (.60, .162, .150, .159, -.012, .012), (.68, .150, .141, .150, -.012, .004)]
    V, T = fix(*grid(shell(SK, 20, fo))); m.add(V, T, lambda v, n: BLACK * (.86 + .24 * S(.28, .7, v[:, 1]))[:, None], tw, "sweater"); q = shell([(.292, .204, .186, .191, -.011, .040), (.295, .190, .172, .178, -.011, .040), (.40, .172, .154, .162, -.012, .030)], 20, fo); V, T = fix(*grid(q)); m.add(V, T[:, ::-1], BLACK * .5, tw, "sweater")
    TR = [(.622, .152, .143, .152, -.012, .004), (.630, .166, .157, .166, -.012, .004), (.668, .168, .160, .167, -.012, .004), (.682, .159, .152, .158, -.012, .006), (.74, .160, .156, .156, -.013, .012), (.80, .154, .154, .150, -.014, .008), (.86, .150, .151, .144, -.015, .004), (.92, .148, .142, .138, -.016, 0), (.975, .139, .120, .128, -.016, 0), (1.012, .114, .091, .104, -.012, 0), (1.040, .084, .068, .080, -.006, 0), (1.060, .064, .056, .060, 0, 0)]
    rib = lambda v: 1 - .20 * (np.cos(np.arctan2(v[:, 0], v[:, 2]) * 17) > .1) * S(.690, .680, v[:, 1])
    V, T = fix(*grid(shell(TR, 34, fo))); m.add(V, T, lambda v, n: KNIT * (.88 + .16 * S(.64, 1.0, v[:, 1]))[:, None] * rib(v)[:, None], tw, "sweater", kind=WOOL)
    sleeves(m, J, KNIT * .98, [.022, .050, .057, .055, .051, .054, .050, .047, .044], "sweater", to=.97, n=11, start=-.056, rings=11, cuff=(.046, .004, KNIT * .84), kind=WOOL, lining="#274238")
    n = 20; a = np.arange(n + 1) * 2 * math.pi / n; V, T = tube([(math.sin(q) * .070, 1.052 + .004 * math.cos(q) * -1, .004 + math.cos(q) * .063) for q in a], [(.026, .0135)] * (n + 1), 6, up=(0, 1, 0), caps=(False, False)); m.add(V, T, lambda v, k: KNIT * (.86 + .14 * (np.cos(np.arctan2(v[:, 0], v[:, 2] - .004) * 10) > 0))[:, None], {"neck": .5, "chest": .5}, "sweater", .9, kind=WOOL)

# ───────────── a bakery bag, against the rain ─────────────
PAPER, PRINT = C("#f3efe4"), C("#2f5fae")
def bakery(m):
    """white paper, pulled down over a wash and set and tied under the chin; its two corners stick out, that's how one knows it's a bag"""
    hd = {"head": 1.}; c = HC + [0, .018, -.018]; ax = nrm([0, .72, -.69]); X = np.array([1., 0, 0]); Y = np.cross(ax, X); Y = Y if Y[1] > 0 else -Y; cor = [nrm([g * .68, .73, -.10]) for g in (1, -1)]; no = np.array([[h01(i, k) - .5 for k in range(3)] for i in range(40)])
    def R(d):          # (how far out the paper is in that direction)
        r = 1 / math.sqrt((d[0] / .228) ** 2 + (d[1] / .236) ** 2 + (d[2] / .236) ** 2) + .040 * float(S(.50, .72, d @ nrm([0, .80, .60])))
        for q in cor: w = math.acos(max(-1, min(1, float(d @ q)))); r += .085 * max(0, 1 - w / .44) ** 1.2
        side = abs(d[0]); r += .012 * math.exp(-((d[1] - .62 + .25 * d[2] * 0) / .10) ** 2) * S(.75, .3, side)          # (the fold between the corners)
        return r + .0085 * math.sin(d[0] * 13 + d[1] * 9 + 1) * math.sin(d[2] * 15 - d[1] * 6) - .008 * math.exp(-((d @ nrm([0, .05, 1.]) - .10) / .06) ** 2)
    n, K = 28, 7; a = np.arange(n) * 2 * math.pi / n; lim = lambda f: math.radians(np.interp(abs(math.degrees(math.atan2(math.sin(f), math.cos(f)))), [0, 30, 55, 90, 130, 180], [91, 87, 88, 94, 95, 82]))          # (f = 0: over her forehead; 180: her nape)
    D = lambda f, t: nrm(ax * math.cos(t) + (Y * math.cos(f) + X * math.sin(f)) * math.sin(t))
    P = [[c + D(f, lim(f) * (k / K) ** .92) * (R(D(f, lim(f) * (k / K) ** .92)) + (.010 * (i % 2) if k == K else 0)) for i, f in enumerate(a)] for k in range(1, K + 1)]; V, T = fix(*grid(P, True, True), c)
    m.add(V, T, lambda v, k: PAPER * (.93 + .10 * S(-.4, .8, k[:, 1]))[:, None], hd, "bakery", .7, crease=13); q = (np.array(P[-3:]) - c) * .975 + c; V, T = fix(*grid(q), c); m.add(V, T[:, ::-1], PAPER * [.66, .64, .62], hd, "bakery", .6)
    def on(u, w, base, o=.0016): e = nrm(base); A = nrm(np.cross([0, 1, 0], e)); B = np.cross(e, A); d = nrm(e + A * u + B * w); return c + d * (R(d) + o)          # (the print: a loaf in an oval, and two lines nobody can read)
    for base in ([.0, .52, -.85],):
        t = np.arange(11) * 2 * math.pi / 10; V, T = fix(*grid([[on(math.cos(z) * .27 * k, math.sin(z) * .155 * k, base) for z in t] for k in (1, .88)], False), c); m.add(V, T, PRINT, hd, "bakery", .2)
        V, T = fix(*grid([[on(x, y * (1 - (x / .16) ** 4 * .6) + .02, base) for x in np.linspace(-.15, .15, 5)] for y in (-.045, .045)], False), c); m.add(V, T, PRINT, hd, "bakery", .2)
        for y, L in ((-.215, .20), (-.270, .13)): V, T = fix(*grid([[on(x, y + .014 * math.sin(x * 60) + e, base) for x in np.linspace(-L, L, 7)] for e in (-.011, .011)], False), c); m.add(V, T, PRINT, hd, "bakery", .2)
    # the string: over the bag, down past her ears, a bow under the chin
    top = [nrm([math.sin(f), math.cos(f), .10]) for f in np.linspace(-1.80, 1.80, 19)]; chin = HC + [0, -.206, .108]; L = [chin + [-.004, 0, 0], HC + [-.060, -.186, .088], HC + [-.122, -.146, .062]] + [c + d * (R(d) + .009) for d in top] + [HC + [.122, -.146, .062], HC + [.060, -.186, .088], chin + [.004, 0, 0]]
    st = lambda v, k: np.where((np.arange(len(v)) // 4 % 2 == 0)[:, None], C("#efe6d2"), C("#5b83c4")); V, T = tube(bend(L, 31), .0050, 4, up=(0, 0, 1)); m.add(V, T, st, hd, "bakery", .4)
    V, T = ball(chin, (.010, .009, .009), 6, 4); m.add(V, T, "#efe6d2", hd, "bakery", .4)
    for g in (1, -1):
        V, T = tube(bend([chin, chin + [g * .030, .012, .012], chin + [g * .056, .004, .012], chin + [g * .046, -.014, .012], chin + [g * .014, -.006, .008]], 7), .0038, 4, up=(0, 0, 1)); m.add(V, T, st, hd, "bakery", .4); V, T = tube(bend([chin, chin + [g * .016, -.024, .010], chin + [g * .026, -.056, .008]], 4), .0038, 4, up=(0, 0, 1)); m.add(V, T, st, hd, "bakery", .4)
def neck(m, F):
    V, T = tube([(0, 1.02, -.004), (0, 1.07, .004), (0, 1.13, .018), (0, 1.17, .024)], [.048, .046, .050, .058], 10, caps=(False, False)); m.add(V, T, SKIN * .94, lambda p: {"neck": 1 - float(S(1.05, 1.12, p[1])), "head": float(S(1.05, 1.12, p[1]))}, "all", kind=SKINNY)
    for g in (1, -1): V, T = ball(HC + [g * .174, -.020, .010], (.016, .034, .022), 8, 6); m.add(V, T, lambda v, k: SKIN * [.98, .88, .85], {"head": 1.}, "all", kind=SKINNY)
def shoes(m, only=False):
    """her legs, the pumps, and (when they're off: people.js, wear({ shoes: false })) a heel and toes in a stocking. only: the pumps by themselves, empty"""
    ft = np.array(J["foot"])
    if not only: legs(m, J, lambda v, n: HOSE * (.90 + .16 * S(-.02, .03, v[:, 2] - .0))[:, None], [(.0, .056, 0), (.25, .052, 0), (.48, .040, .002), (.555, .037, .003), (.62, .0385, -.005), (.70, .0400, -.010), (.78, .0350, -.007), (.86, .0270, -.003), (.93, .0215, 0), (.98, .0220, 0), (1.0, .0245, .001), (1.03, .025, .004)], start=.44, n=8)
    for s, g in (("L", 1), ("R", -1)):
        w = {"foot" + s: 1.}; o = ft * [1, 0, 1]; sk = [o + q for q in ([0, .100, -.004], [0, .078, .012], [0, .056, .040], [0, .036, .072], [0, .026, .100])]; V, T = tube(sk, [(.024, .0225), (.027, .0235), (.021, .0265), (.015, .0290), (.010, .024)], 8, up=(0, 1, 0)); V, T = side(V, T, g)
        if not only: m.add(V, T, HOSE, w, "shoes")
        w = {} if only else w; P, a = [], np.arange(12) * 2 * math.pi / 12          # the pump: round the sole, up to the opening
        out = lambda t: (math.sin(t) * (.0305 + .004 * math.cos(t)), (.034 + (.090 if math.cos(t) > 0 else .040) * math.cos(t)))
        def heel(z): return .050 * float(S(.060, -.012, z))          # (how high the foot stands there)
        for k, up, inn in ((.92, .0, 0), (1.03, .006, 0), (.98, .022, 0), (.85, .032, 0), (.72, .027, 0)):
            r = []
            for t in a: x, z = out(t); zz = .034 + (z - .034) * (k if math.cos(t) < 0 or k > .9 else k ** 1.6); u = up * (1.35 if math.cos(t) < -.2 else .86); r.append(o + [x * k, .004 + heel(zz) + u, zz])
            P.append(r)
        V, T = grid(P, True, True, False); V, T = fix(V, T, o + [0, .03, .03]); V, T = side(V, T, g); m.add(V, T, lambda v, n: C(SHOE) * (.8 + .5 * S(.2, 1, n[:, 1]))[:, None], w, "shoes", .7, kind=GLOSS)
        V, T = tube([o + [0, .056, -.004], o + [0, .030, -.002], o + [0, .006, .002], o + [0, .0, .002]], [(.018, .0215), (.0115, .0125), (.0105, .0115), (.0115, .0125)], 9, up=(0, 0, 1)); V, T = side(V, T, g); m.add(V, T, C(SHOE) * .7, w, "shoes")
        dn = np.array([0, .010, -.008]) * only; V, T = tube([o + [-.020, .046, .082] - dn, o + [0, .050, .084] - dn, o + [.020, .046, .082] - dn], [(.004, .007), (.006, .005), (.004, .007)], 6, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, "#d9a93f", w, "shoes", .5, kind=GOLD)
        if only:          # (inside: the lining, and the sole she has stood on since the morning)
            r = P[-1]; mid = np.mean(r, 0); In = [r, [mid + (np.array(p) - mid) * [.90, 1, .93] - [0, .013, 0] for p in r], [mid + (np.array(p) - mid) * [.45, 1, .5] - [0, .021, 0] for p in r]]; V, T = grid(In, True, False, True); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; V, T = side(V, T, g); m.add(V, T, "#c79a74", {}, "all", .9); continue
        sk = [o + q for q in ([0, .070, -.040], [0, .066, -.032], [0, .062, -.012], [0, .061, .012], [0, .049, .046], [0, .036, .080], [0, .028, .106], [0, .025, .121])]; V, T = tube(sk, [(.010, .012), (.0185, .023), (.0225, .030), (.0235, .031), (.0265, .0235), (.0315, .0165), (.0285, .0120), (.0150, .0070)], 9, up=(0, 1, 0)); V, T = side(V, T, g)
        m.add(V, T, lambda v, n, o=o: HOSE * (1 - .36 * np.maximum(S(.078, .092, v[:, 2] - o[2]), S(-.012, -.024, v[:, 2] - o[2])))[:, None], w, "bare")          # (a stocking: darker at the heel and at the toes)
        V, T = ball(o + [0, .092, -.004], (.0262, .028, .0275), 9, 6); V, T = side(V, T, g); m.add(V, T, HOSE, w, "bare")
def bag(m):
    """its bone sits where the handle is held; it hangs below"""
    w = {"bag": 1.}; L = C("#5b1524"); o = np.array([0, -.205, 0]); P = []
    for y, a, b in ((-.080, .108, .044), (-.084, .114, .050), (-.055, .121, .056), (.0, .114, .050), (.050, .100, .034), (.062, .094, .022)): P.append([[math.copysign(abs(math.sin(t)) ** .45, math.sin(t)) * a, o[1] + y, math.copysign(abs(math.cos(t)) ** .6, math.cos(t)) * b] for t in np.arange(16) * math.pi / 8])
    V, T = grid(P, True, True, True); V, T = fix(V, T, o); m.add(V, T, lambda v, n: L * (.8 + .6 * S(0, 1, n[:, 1]) + .25 * S(-.27, -.16, v[:, 1]))[:, None], w, "bag", .7, kind=GLOSS)
    gold = C("#e0ac3c"); V, T = tube([(-.100, o[1] + .062, 0), (0, o[1] + .067, 0), (.100, o[1] + .062, 0)], [(.007, .016), (.007, .018), (.007, .016)], 8, up=(0, 1, 0)); m.add(V, T, gold, w, "bag", .5, kind=GOLD)
    for g in (1, -1): V, T = ball((g * .011, o[1] + .080, .004 * g), .012, 6, 5); m.add(V, T, gold * 1.05, w, "bag", .4, kind=GOLD)
    V, T = tube(bend([(-.078, o[1] + .055, 0), (-.074, o[1] + .120, 0), (-.045, o[1] + .185, 0), (0, o[1] + .205, 0), (.045, o[1] + .185, 0), (.074, o[1] + .120, 0), (.078, o[1] + .055, 0)], 10), .0085, 6, up=(0, 0, 1)); m.add(V, T, L * .8, w, "bag", .5, kind=GLOSS)
    for g in (1, -1): V, T = ball((g * .078, o[1] + .062, 0), (.012, .014, .012), 7, 5); m.add(V, T, gold, w, "bag", .4, kind=GOLD)
ALSO = ({"all", "hair", "sweater", "bakery"},)
def build():
    f, b = Mesh(), Mesh(); F = face(f); neck(b, F); curls(b); coat(b); sweater(b); bakery(b); hands(b, J, SKIN, "#a81626"); shoes(b); bag(b)
    return J, f.done(), b.done(), lambda p: {"bag"} if p == "bag" else {"all", "hair", "bakery", "sweater"} if p == "bakery" else {"all", "hair", "hairB", "sweater"} if p == "sweater" else {"all", "shoes"} if p == "shoes" else {"all", "bare"} if p == "bare" else {"all", "hair", "hairB", "coat", "scarf"}, {"wear": {"coat": 1, "scarf": 1, "bag": 1, "shoes": 1, "hair": 1, "hairB": 1}, "up": J["up"], "fo": J["fo"], "hs": J["hs"], "headc": HC.tolist(), "face": [float(q) for q in F.eye] + [-.112]}
