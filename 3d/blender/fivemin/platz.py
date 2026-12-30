"""PLATZ, 55: small, very upright. A beige raincoat with a great many pockets, buttoned all the way, a checked scarf, sensible shoes, a ruler. No uniform, no cap, no badge. Under the shoes: the socks with the ducks.
Parts (platz.js › platz() puts them together): coat + front0 (the piece with the top button) + front1 (the second one) · lapel1, lapel2 instead of them, when she opens it · vest, vestarms: what she wears under it
scarf · thighs: her trousers down to the knee (under the coat nobody sees them) · ruler (in the top pocket) · shoes, socks · in her hands: rule (right), pen + capon / capoff (right), book / shut (left)."""
from four import *
J = bones_(.735, .89, .90, .95); SKIN = C("#eebc9c"); HC = np.array([0, J["head"][1] + .164, .018]); R = (.166, .176, .164); MY = -.102; HAIR_, GRAY, COAT, VEST, SHIRT, YEL = C("#75645a"), C("#b9b2ab"), C("#d0b88c"), C("#66806f"), C("#f2ecdd"), C("#eec76c")
y = lambda q: J["hips"][1] + q * .89
CO = [(.330, .216, .202, .208, 0, .026), (.342, .218, .204, .210, 0, .026), (.50, .203, .191, .195, 0, .016), (.66, .190, .182, .182, 0, .006), (y(.05), .178, .172, .166, 0, 0), (y(.145), .168, .163, .150, 0, 0), (y(.29), .174, .164, .147, 0, 0), (y(.38), .172, .143, .138, 0, 0), (y(.446), .154, .110, .114, 0, 0), (y(.500), .086, .078, .082, 0, 0)]
UN = [(y(-.045), .166, .150, .156, 0, .004), (y(-.02), .170, .154, .158, 0, .004), (y(.06), .160, .150, .146, 0, 0), (y(.17), .152, .144, .132, 0, 0), (y(.29), .156, .142, .126, 0, 0), (y(.38), .152, .118, .118, 0, 0), (y(.440), .124, .086, .096, 0, 0), (y(.485), .066, .062, .068, 0, 0)]
MERGE = {"vb": "vest", "pk": "coat", "pk0": "front0", "hand_": "book"}
# which parts stand in each other's light
SETS = {"coat": {"coat", "front0", "front1", "scarf", "all"}, "open": {"coat", "vest", "lapel2", "all"}, "none": {"vest", "vestarms", "all", "thighs"}}
def groups(p):
    if p in ("pk", "pk0", "ruler"): return {"coat", "front0", "front1", "all", "pk", p}
    if p in ("coat", "front0", "front1", "scarf"): return SETS["coat"]
    if p == "lapel1": return {"coat", "front1", "all", p}
    if p in ("vest", "lapel2", "vb"): return {"vest", "all", p}
    if p == "vestarms": return SETS["none"] | {p}
    if p in ("all", "shoes", "socks", "thighs"): return {"all", p}
    return {p}
ALSO = ({"all", "shoes"}, {"all", "socks"}, SETS["none"], SETS["open"])
def slab(b, o, X, Y, Z, s, col, w, part, kind=PLAIN, ao=.4, at=(0, 0, 0)):
    """a flat box: half sizes s along X, Y, Z round o + at"""
    o = o + X * at[0] + Y * at[1] + Z * at[2]; V, T = fix(*grid([[o + X * (u * s[0]) + Y * (v * s[1]) + Z * (z * s[2]) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z in (-1, 1)], True, True, True), o); b.add(V, T, col, w, part, ao, crease=20, kind=kind)
def ruler_(b, o, X, Y, Z, L, w, part, wd=.0150, th=.0020):
    """yellow, with the lines on both sides and a brass edge. o: its lower end, Y the way up, X across, Z out of its face"""
    slab(b, o, X, Y, Z, (wd, L / 2, th), YEL, w, part, GLOSS, at=(0, L / 2, 0)); slab(b, o, X, Y, Z, (.0014, L / 2, th * 1.12), "#b98a3c", w, part, GOLD, 0, at=(wd, L / 2, 0)); n = int(L / .0118)
    for i in range(1, n):
        for g in (1, -1): l = .0095 if i % 4 == 0 else .0055; c = o + Y * (L * i / n) - X * (wd - l * .5 - .0012) + Z * (g * (th + .0006)); V, T = fix(*grid([[c + X * (u * l * .5) + Y * (v * .0012) for u in (-1, 1)] for v in (-1, 1)], False), c - Z * g); b.add(V, T, "#3a2a18", w, part, 0)
def sewn(b, s, ys, A, off, col, w, part, kind=CLOTH):
    """something sewn on: its rim goes into the cloth it's on, all round (without that one looks in behind it from the side). A: angles, one list or one a row"""
    ys = list(ys); A = [list(q) for q in A] if np.ndim(A[0]) else [list(A)] * len(ys); n, k = len(ys), len(A[0]); P = [[s(ys[min(max(i, 0), n - 1)], A[min(max(i, 0), n - 1)][min(max(j, 0), k - 1)], -.004 if i in (-1, n) or j in (-1, k) else off) for j in range(-1, k + 1)] for i in range(-1, n + 1)]
    V, T = fix(*grid(P, False), (0, ys[0], 0)); b.add(V, T, col, w, part, .55, crease=50, kind=kind)
def knob(b, p, d, r, col, w, part, n=8, h=.24):
    """a button: a rim, a dip"""
    X = nrm(np.cross([0, 1, 0], d)); Y = np.cross(d, X); V, T = grid([[p + (X * math.cos(z) + Y * math.sin(z)) * r * q + d * r * u for z in np.arange(n) * 2 * math.pi / n] for q, u in ((1, -.4), (1, h * .5), (.74, h), (0, h * .55))]); V, T = fix(V, T, p - d * r); b.add(V, T, np.repeat([C(col) * q for q in (.8, 1.15, 1.25, .62)], n, 0), w, part, .5, kind=GLOSS)
def bag(b, s, yy, a, wd, h, col, w, part="pk", btn="#7d6a4c", off=.009):
    """a pocket with a flap and a button"""
    A = [a - wd, a, a + wd]; sewn(b, s, [yy - h, yy - h * .30], A, off, col * .965, w, part); sewn(b, s, [yy - h * .40, yy + .008], [a - wd * 1.08, a, a + wd * 1.08], off + .006, col * 1.03, w, part); p = s(yy - h * .23, a, off + .006); knob(b, p, nrm(p * [1, 0, 1]), .0085, btn, w(p), part, 6)
def sleeves2(b, j, col, cuff, part, lining):
    """a sleeve set in at the shoulder: it starts round, a little below the seam, and has a crease where the elbow bends"""
    L = j["up"] + j["fo"]; sh = np.array(j["sh"]); t = [-.022, -.004, .018, .050, .095, .140, .178, .216, .262, L * .925]; r = [.022, .043, .0555, .0615, .0600, .0580, .0590, .0535, .0465, .0390]; n = 10; low = [.020, .014, .007] + [0] * 7
    for q, g in (("L", 1), ("R", -1)):
        w = armw(j, q, g); P = [sh + AD * z - np.array([.012 * (d > 0), d, 0]) for z, d in zip(t, low)]; V, T = tube(P, [(a, a * 1.04) for a in r], n, up=TH, caps=(True, False)); V, T = side(V, T, g); b.add(V, T, col, w, part, kind=CLOTH)
        e = P[-1]; O = lambda o, a: [o + (TH * math.cos(z) + PN * math.sin(z)) * a for z in np.arange(n) * 2 * math.pi / n]
        V, T = grid([O(e - AD * .036, .0385), O(e - AD * .034, .0455), O(e + AD * .006, .0415), O(e + AD * .008, .0365)]); V, T = fix(V, T, e - AD * .016); V, T = side(V, T, g); b.add(V, T, cuff, w, part, .9, crease=50, kind=CLOTH)
        V, T = grid([O(e + AD * .007, .0368), O(e - AD * .004, .0320), O(e - AD * .014, .0150), O(e - AD * .015, .0004)]); V, T = fix(V, T, e - AD * .004); V, T = side(V, T[:, ::-1], g); b.add(V, T, lining, w, part, .35)          # (shallow: the wrist fills it; a deep one is a black hole with a stick in it)
        c = e - AD * .016; X = nrm(PN * -.35 + TH * -.9)          # (a tab with a button, on the outside)
        p = c + X * .0440; V, T = ball(p, (.0085, .0085, .0040), 6, 3, np.stack([AD, nrm(np.cross(X, AD)), X], 1)); V, T = side(V, T, g); b.add(V, T, "#7d6a4c", w, part, .4, kind=GLOSS)
def head_():
    """a head of her own: round like everybody's in the street, and a chin, a nose with a bridge, and cheeks that have begun to come down"""
    e = lambda x, y_, z, a, b_, d, k=.05: ("e", HC + [x, y_, z], (a, b_, d), k)
    return Head([e(0, .012, -.006, *R), e(0, -.066, .020, .134, .108, .128, .09), e(.080, -.060, .080, .049, .043, .050, .08), e(-.080, -.060, .080, .049, .043, .050, .08), e(.066, -.112, .062, .046, .040, .050, .08), e(-.066, -.112, .062, .046, .040, .050, .08), e(0, -.140, .092, .042, .034, .038, .075),
                 ("c", HC + [0, .010, .150], HC + [0, -.032, .170], .0110, .0140, .026), e(0, -.040, .170, .0205, .0175, .0215, .015), e(.0165, -.046, .164, .0115, .0088, .0125, .010), e(-.0165, -.046, .164, .0115, .0088, .0125, .010)])
def face_(m):
    F = Face(head_(), HC, SKIN, m); F.cheek = (.090, -.056, MY); F.near = True
    def paint(p, n):
        x, y_, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; f = S(0, .06, z); k = np.tile(SKIN, (len(p), 1)); t = lambda X, Y, a, b_: np.exp(-((x - X) ** 2 / a ** 2 + (y_ - Y) ** 2 / b_ ** 2)) * f
        for q, c, h in ((t(.094, -.060, .034, .026), "#e8907c", .62), (t(0, -.040, .017, .015), "#e88f76", .45), (t(0, -.146, .030, .016), "#e8a288", .30), (t(.066, -.018, .040, .012), "#c98e78", .28)): k = k * (1 - q[:, None] * h) + C(c) * q[:, None] * h
        return k
    F.head((0, -.10, 1.), paint, rings=17, seg=30, back=138)
    F.eyes(.066, .012, .0325, .0325, iris="#587784", r=(.0238, .0268), rest=.27, low=.09, tilt=-.04, wing=.03, lashw=.0044, lash="#33241d", look=(.0098, .0095), bulge=.004, crease=.84, sq=.66, wide=.02, slant=1., old=.9, shadow="#d3a088", lid="#dfae93", glad=True, wink=1)
    F.brows([(.027, .0640), (.066, .0750), (.110, .0590)], .0068, "#6d5d51", up=.0165, mad=(-.0125, .003), sad=(.014, -.012), lift=.0072, off=.0022)
    w = .0305; F.mouth(MY, dict(w=w, c=.0022, tu=.0048, tl=.0064, bow=.30), lip="#b4665a", inside="#451218", teeth=.011, smile=dict(w=w * 1.42, c=.0150, tu=.0040, tl=.0054, o=.0015), laugh=dict(w=w * 1.55, c=.0190, u=.005, l=.026, p=.48, tu=.0036, tl=.0048, o=.002), frown=dict(w=w, c=-.0085, dy=.0015), open=dict(w=w * .92, u=.004, l=.0235), oo=dict(w=w * .55, u=.006, l=.012, p=.5, o=.007, t=.4),
        ee=dict(w=w * 1.35, c=.005, u=.004, l=.012, p=.4), press=dict(w=w * .98, c=-.0012, tu=.0020, tl=.0026), smirk=dict(w=w * 1.10, c=.0045, sk=.0080), half=dict(w=w * 1.12, c=.0040, one=.0150, tu=.0046, tl=.0060))
    # (55, and not one of these is a groove: from the nose down, beside the eyes, under them, one across the forehead that comes with the brows, one between them that comes when something isn't straight)
    F.line([(.036, -.054), (.055, -.074), (.059, -.098)], .0017, .30, mv={"smile": ((.008, .005), 1.7), "laugh": ((.011, .006), 1.9), "press": ((0, 0), 1.2)})
    for a, z in (((.1035, .014), (.1150, .020)), ((.1040, .004), (.1160, .003))): F.line([a, ((a[0] + z[0]) / 2, (a[1] + z[1]) / 2 + .001), z], .0011, .30, n=5, mv={"smile": ((-.001, 0), 1.8), "laugh": ((-.001, 0), 2.1), "squint": ((-.001, 0), 1.5)})
    F.line([(.046, -.036), (.064, -.042), (.084, -.034)], .0012, .26, n=5)
    F.line([(-.004, .0935), (.020, .0975), (.046, .0935)], .0009, .22, n=5, sides=(1,), mv={"browL": ((0, .005), 2.0), "browR": ((0, .005), 2.0)}); F.line([(.0085, .054), (.0075, .064), (.0100, .074)], .0004, .42, n=5, sides=(1,), mv={"mad": ((-.001, 0), 4.0)})
    return F
def hands_(b, j):
    """small, square, looked after: a palm with a heel, fingers that get thinner, short nails without polish"""
    k = j["hs"]; wr = np.array(j["sh"]) + AD * (j["up"] + j["fo"]); NAIL = C("#f3cdb9"); KN = SKIN * [1, .90, .87]
    for s, g in (("L", 1), ("R", -1)):
        P = lambda a, t, p=0.: wr + k * (AD * a + TH * t + PN * p); H1 = {"hand" + s: 1.}
        V, T = tube([P(-.048, 0), P(-.012, 0), P(.012, .003, .001), P(.036, .005, .002), P(.060, .003, .002), P(.076, .002, .003)], [(.0180 * k, .0200 * k), (.0180 * k, .0215 * k), (.0205 * k, .0290 * k), (.0195 * k, .0345 * k), (.0160 * k, .0345 * k), (.0105 * k, .0285 * k)], 10, up=PN); V, T = side(V, T, g); b.add(V, T, SKIN, H1, "all", .35, kind=SKINNY)
        for nm, t0, t1, L, r in (("ix", .0225, .0265, .058, .0116), ("fg", .0010, .0010, .066, .0119), ("fg", -.0205, -.0240, .053, .0108)):
            a = np.array([.056, .072, .086, .099, .070 + L]); c = .014 * ((a - .056) / .07) ** 2; R_ = np.array([1.0, 1.06, .97, 1.03, .84]) * r * k; path = [P(q, t0 + (t1 - t0) * i / 4, .002 + w) for i, (q, w) in enumerate(zip(a, c))]; V, T = tube(path, R_, 7, up=PN, round_=.9)
            def w(p, s=s, nm=nm, g=g): q = ((p * [g, 1, 1] - wr) @ AD) / k; a_, b_ = float(S(.060, .080, q)), float(S(.089, .107, q)); return {"hand" + s: 1 - a_, nm + s + "1": a_ * (1 - b_), nm + s + "2": a_ * b_}
            V, T = side(V, T, g); b.add(V, T, lambda v, n, g=g, c_=path[1]: mix(SKIN, SKIN, 0) + (KN - SKIN) * np.exp(-(np.linalg.norm(v * [g, 1, 1] - (c_ - PN * r * k), axis=1) / .010) ** 2)[:, None], w, "all", kind=SKINNY)
            e = path[-1]; V, T = ball(e - PN * r * k * .66 + AD * .001, (r * k * .66, r * k * .30, r * k * .92), 6, 3, np.stack([TH, -PN, AD], 1), lo=0., hi=1.); V, T = side(V, T, g); V, T = fix(V, T); b.add(V, T, NAIL, {nm + s + "2": 1.}, "all", .3, kind=SKINNY)
        path = bend([P(.002, .012, .005), P(.024, .032, .008), P(.050, .049, .012), P(.071, .057, .014)], 5); r = .0128 * k; V, T = tube(path, [r * 1.25, r * 1.18, r * .98, r * 1.03, r * .86], 7, up=PN, round_=.9); V, T = side(V, T, g)
        def wt(p, s=s, g=g): q = ((p * [g, 1, 1] - wr) @ nrm(AD * .046 + TH * .043)) / k; a_, b_ = float(S(.020, .040, q)), float(S(.052, .070, q)); return {"hand" + s: 1 - a_, "th" + s + "1": a_ * (1 - b_), "th" + s + "2": a_ * b_}
        b.add(V, T, SKIN, wt, "all", kind=SKINNY); e = path[-1]; d = nrm(path[-1] - path[-2]); X = nrm(np.cross(d, -PN)); V, T = ball(e - PN * r * .66 + d * .001, (r * .68, r * .30, r * .95), 6, 3, np.stack([X, np.cross(d, X), d], 1)); V, T = side(V, T, g); V, T = fix(V, T); b.add(V, T, NAIL, {"th" + s + "2": 1.}, "all", .3, kind=SKINNY)
def build():
    f, b = Mesh(), Mesh(); F = face_(f); neck(b, J, SKIN, .050); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J); B = "#7d6a4c"
    # hair cut to one length, a parting drawn with the ruler, a clip; a little gray
    cap(b, F, lambda a: np.interp(a, [-math.pi, -1.9, -1.16, -1.02, -.90, -.45, .30, .55, .90, 1.02, 1.16, 1.9, math.pi], [-.125, -.130, -.128, -.110, .000, .070, .124, .104, .000, -.110, -.128, -.130, -.125]), HAIR_, "all", .024, 40, 6, top=.012)
    def gray(v):
        a = np.arctan2(v[:, 0] - HC[0], v[:, 2] - HC[2]); q = .88 * np.exp(-((a - .72) / .15) ** 2) + .55 * np.exp(-((a + 1.08) / .10) ** 2) + .35 * np.exp(-((a - 1.35) / .07) ** 2) + .16 * np.array([h01(round(x * 6.4)) for x in a]); return HAIR_ + (GRAY - HAIR_) * np.clip(q, 0, 1)[:, None]
    b.K[-1] = gray(b.V[-1])
    V = b.V[-1]; T = b.T[-1] - (b.n - len(V)); T = T[V[T].mean(1)[:, 1] < HC[1] + .075]; use = np.unique(T); at = np.full(len(V), -1); at[use] = np.arange(len(use)); V = V[use]; b.add(HC + (V - HC) * [.985, 1, .985], at[T][:, ::-1], HAIR_ * .62, hd, "all", .5, kind=HAIR)          # (its inside, where it falls past her cheeks)
    V, T = tube([H(.126, .098, .112), H(.156, .056, .098)], [(.004, .009)] * 2, 5, up=(1, 0, .6)); b.add(V, T, "#3f4e63", hd, "all", .3, kind=GLOSS)
    P = [F.H.out(HC, nrm(np.array([[math.sin(.30) * math.sin(t), math.cos(t), math.cos(.30) * math.sin(t)]])))[0] for t in np.linspace(.10, .73, 7)]; P = [p + nrm(p - HC) * .0225 + [0, .012 * max(0, nrm(p - HC)[1]) ** 2, 0] for p in P]; V, T = tube(P, [(.0010, .0016)] * 7, 4, up=nrm(P[3] - HC)); b.add(V, T, SKIN * .72, hd, "all", .2)          # (the parting)
    # ── the raincoat
    shape(b, J, CO, COAT, CLOTH, "coat", n=24, folds=(5, .4)); b.AO[-2] = b.AO[-2] * .6; k = len(CO) - 1
    n0 = len(b.P) - (24 * (len(CO) - 1) * 2 + 24 * 2 * 2); VV = np.concatenate(b.V); TT = np.concatenate(b.T)
    for t in range(n0, n0 + 24 * k * 2):          # (the two pieces of its front that open)
        c = VV[TT[t]].mean(0); a = abs(math.atan2(c[0], c[2]))
        if c[1] > y(.38) and a < .52: b.P[t] = "front0"
        elif c[1] > y(.29) and a < .52 or y(.17) < c[1] <= y(.29) and a < .262: b.P[t] = "front1"
    sleeves2(b, J, COAT, COAT * 1.03, "coat", COAT * .58); s = surfof(CO, (5, .4))
    for part, a_, b_, n in (("coat", .336, y(.17), 7), ("front1", y(.17), y(.38), 4), ("front0", y(.38), y(.462), 3)): sewn(b, s, np.linspace(a_, b_, n), [-.13, .13], .006, COAT * 1.03, tw, part)
    for q in np.linspace(.400, y(.400), 8): p = s(q, .005, .006); knob(b, p, nrm(p * [1, 0, 1]), .0118, B, tw(p), "front0" if q > y(.38) else "front1" if q > y(.2) else "coat")
    sewn(b, s, np.linspace(.336, y(-.04), 4), [math.pi - .07, math.pi, math.pi + .07], .005, COAT * .97, tw, "coat"); sewn(b, s, [y(.16), y(.30), y(.44)], [math.pi - .035, math.pi + .035], .0030, COAT * .96, tw, "coat")          # (the fold at the back she can walk with, and the seam above it)
    # its collar, turned down; two points in front. With the top button open it's lapel1, with the second lapel2
    A_ = np.concatenate([np.linspace(.13, .62, 5), np.linspace(.95, 2 * math.pi - .95, 11), np.linspace(2 * math.pi - .62, 2 * math.pi - .13, 5)]); d0 = lambda a: min(a, 2 * math.pi - a); low = lambda a: y(.432) - .046 * math.exp(-((d0(a) - .36) / .17) ** 2) + .012 * math.exp(-(d0(a) / .16) ** 2)
    P = [[s(y(.505), a, .004) for a in A_], [s(y(.492), a, .016) for a in A_]] + [[s(y(.492) + (low(a) - y(.492)) * k, a, o) for a in A_] for k, o in ((.55, .017), (1., .013), (.97, -.002))]; V, T = fix(*grid(P, False), (0, y(.46), 0)); b.add(V, T, COAT * 1.05, {"chest": 1.}, "front0", .9, crease=60, kind=CLOTH)
    for g in (1, -1):          # (four big ones and two small ones)
        for yy, a, wd, h in ((y(-.03), .82, .30, .115), (y(-.215), .80, .27, .095), (y(.150), .66, .24, .070), (y(.330), .66, .25, .080)): bag(b, s, yy, g * a, wd * .92, h, COAT, tw)
    V, T = tube([s(y(.128), a, .004) for a in np.arange(21) * math.pi / 10], [(.0165, .0050)] * 21, 6, up=(0, 1, 0), caps=(False, False)); b.add(V, T, COAT * .93, tw, "coat", .6, kind=CLOTH)
    for a in (1.25, -1.25, 2.55, -2.55): sewn(b, s, [y(.128) - .021, y(.128) + .021], [a - .035, a + .035], .0105, COAT * 1.02, tw, "coat")
    c = s(y(.128), -.02, .0105); Z = nrm(c * [1, 0, 1]); X = np.cross([0, 1., 0], Z); Y = np.array([0, 1., 0])          # (the buckle, and the end of the belt, tucked in)
    for o, h in ((X * .024, (.0030, .021, .0030)), (X * -.024, (.0030, .021, .0030)), (Y * .0195, (.0245, .0030, .0030)), (Y * -.0195, (.0245, .0030, .0030)), (X * .010, (.0165, .0018, .0022))): slab(b, c, X, Y, Z, h, "#6a4a32", tw(c), "coat", GLOSS, at=(o @ X, o @ Y, 0))
    collar(b, J, CO, (5, .4), COAT * 1.03, y(.365), y(.470), kind=CLOTH, part="lapel1", wd=.030, a0=.12, a1=.62, off=.010); collar(b, J, CO, (5, .4), COAT * 1.03, y(.165), y(.470), kind=CLOTH, part="lapel2", wd=.036, a0=.13, a1=.66, off=.010)
    # ── under it: a knitted waistcoat of a sensible green over a white blouse
    shape(b, J, UN, VEST, WOOL, "vest", n=20, folds=(4, .2)); u = surfof(UN, (4, .2)); arm(b, J, [.036, .054, .050, .046, .043, .042], SHIRT, PLAIN, "vestarms", to=.945, cuff=(SHIRT * .97, PLAIN))
    P = [[u(q, a * (.015 + .42 * max(0, (q - y(.27)) / (y(.485) - y(.27)))), .004) for a in (-1, -.33, .33, 1)] for q in np.linspace(y(.27), y(.485), 6)]; V, T = fix(*grid(P, False), (0, y(.36), -.1)); b.add(V, T, SHIRT, tw, "vest", .8)
    for g in (1, -1): V, T = tube([u(y(.27), .02 * g, .008), u(y(.38), .27 * g, .008), u(y(.480), .50 * g, .010)], [(.004, .009)] * 3, 5, up=(0, .2, 1)); b.add(V, T, VEST * .82, tw, "vest", .5, kind=WOOL); V, T = tube([u(y(.462), .03 * g, .012), u(y(.482), .30 * g, .014), u(y(.500), .9 * g, .012), u(y(.504), 1.7 * g, .008)], [(.005, .010), (.007, .021), (.007, .018), (.006, .014)], 5, up=(0, .5, 1)); b.add(V, T, SHIRT * 1.02, tw, "vest", .6)
    for q in (.215, .135, .055, -.02): p = u(y(q), .004, .004); knob(b, p, nrm(p * [1, 0, 1]), .0095, "#4c5f52", tw(p), "vb", 6)
    # ── the scarf: laid, not thrown; its ends tucked in
    P = [[(math.sin(a) * (.080 + .030 * math.cos(t)), y(.508) + .034 * math.sin(t) - .012 * math.cos(a), math.cos(a) * (.076 + .030 * math.cos(t)) + .004) for t in np.arange(9) * math.pi / 4] for a in np.arange(23) * math.pi / 11]; RD, CR, DK = C("#b4503f"), C("#efe0c0"), C("#4b5a4e"); ck = lambda i, j: [[CR, RD], [DK, C("#6e3a34")]][i % 2][j % 2]; tiles(b, P, ck, {"chest": .7, "neck": .3}, "scarf", kind=FLUFF, flip=True)
    P = [[s(q, a, .012 + .014 * math.cos(a * 5.2)) + [0, 0, .010] for a in np.linspace(-.26, .26, 6)] for q in np.linspace(y(.385), y(.500), 6)]; tiles(b, P, ck, {"chest": 1.}, "scarf", kind=FLUFF)
    # ── the ruler, out of the top pocket (her right side)
    p = s(y(.330), -.66, .017); d = nrm([-.10, 1, .02]); X = nrm(np.cross(d, nrm(p * [1, 0, 1]))); Z = np.cross(X, d); ruler_(b, p - d * .05, X, d, Z, .175, {"chest": 1.}, "ruler")
    # ── legs, shoes, and the socks: yellow ducks on light blue
    trousers(b, J, [(-.06, .092, 0), (.20, .092, 0), (.44, .075, .002), (.60, .070, .002)], "#4a4f5e", CLOTH2, "thighs"); trousers(b, J, [(.585, .0695, .002), (.72, .067, .001), (.85, .064, 0), (.955, .062, .004), (.965, .050, .004)], "#4a4f5e", CLOTH2); shoes(b, J, "#6a4a32", "#3a2a20", L=.122, W=.047, H=.058, open_=.10, part="shoes", sock=None, n=16)
    legs(b, J, "#8fc4e6", [(.80, .046, -.003), (.90, .037, -.001), (1.0, .036, .004), (1.04, .034, .008)], "all", n=8, kind=WOOL); o = np.array(J["foot"]) * [1, 0, 1]
    for q, g in (("L", 1), ("R", -1)):
        w = {"foot" + q: 1.}; V, T = tube([o + p_ for p_ in ([0, .050, -.052], [0, .046, -.030], [0, .044, .005], [0, .036, .050], [0, .029, .092], [0, .027, .118])], [(.020, .026), (.034, .034), (.038, .036), (.030, .040), (.025, .041), (.016, .028)], 8, up=(0, 1, 0)); V, T = side(V, T, g); b.add(V, T, "#8fc4e6", w, "socks", .7, kind=WOOL); V, T = ball(o + [0, .028, .106], (.034, .022, .024), 8, 5); V, T = side(V, T, g); b.add(V, T, "#f2efe2", w, "socks", .7, kind=WOOL)
        for z, yy, sx in ((.052, .070, 0.), (.010, .058, .034), (.010, .058, -.034), (.070, .044, .034)):
            c = o + [sx, yy, z]; V, T = ball(c, (.0085 if sx else .015, .0085 if not sx else .012, .016), 6, 3); V, T = side(V, T, g); b.add(V, T, "#ffd23c", w, "socks", .2, kind=PLAIN); V, T = ball(c + [0 if not sx else sx * .10, .010, .013], .0088, 5, 3); V, T = side(V, T, g); b.add(V, T, "#ffd23c", w, "socks", .2); V, T = ball(c + [0 if not sx else sx * .14, .009, .0225], (.0050, .0032, .0062), 4, 2); V, T = side(V, T, g); b.add(V, T, "#f0761e", w, "socks", .2)
    hands_(b, J); wrists(b, J, SKIN, 1.10)
    # ── a wristwatch, on the left, over the cuff, where one can look at it
    wr = np.array(J["sh"]) + AD * (J["up"] + J["fo"]); c = wr - AD * .022; O = -PN; V, T = tube([c + (O * math.cos(a) + TH * math.sin(a) * .92) * .0335 for a in np.arange(11) * math.pi / 5], [(.0085, .0022)] * 11, 4, up=AD, caps=(False, False)); w = {"handL": .5, "foreL": .5}; b.add(V, T, "#4a3428", w, "all", .3)
    V, T = tube([c + O * .030, c + O * .0385], .0165, 10, up=AD); b.add(V, T, "#c9ced6", w, "all", .2, crease=40, kind=GOLD); V, T = tube([c + O * .0385, c + O * .0390], .0135, 10, up=AD); b.add(V, T, "#fbf6e6", w, "all", 0, crease=40)
    for v, l in ((AD * .3 + TH, .010), (AD - TH * .4, .007)): slab(b, c + O * .0394 + nrm(v) * l * .5, nrm(v), np.cross(O, nrm(v)), O, (l * .5, .0009, .0003), "#2a2a30", w, "all", ao=0)
    # ── in her hands
    gR = np.array([-1, 1, 1]); L_ = J["up"] + J["fo"]; hR = (np.array(J["sh"]) + AD * (L_ + .080 * J["hs"])) * gR; hL = np.array(J["sh"]) + AD * (L_ + .080 * J["hs"]); a, p, t = AD * gR, PN * gR, TH; wR, wL = {"propR": 1.}, {"propL": 1.}
    ruler_(b, hR + p * .026 - t * .045, a, t, p, .235, wR, "rule")
    o, d = hR + a * -.0027 + p * .0417 + t * .0169, -(a * .9041 + p * .1212 - t * .4098); L = .124; tip, tail = o - d * .040, o + d * (L - .040)          # (fitted to her grip, platz.js › PEN: thumb, first and middle finger touch it, and it lies in the web)
    V, T = tube([tip, tip + d * .004, tip + d * .015], [.0010, .0018, .0044], 6, up=(1, 0, 0)); b.add(V, T, "#c9ced6", wR, "pen", .2, kind=GOLD); V, T = tube([tip + d * .015, tip + d * .017, tip + d * (L - .004), tip + d * L], [.0045, .0060, .0060, .0040], 7, up=(1, 0, 0)); b.add(V, T, "#2a4a9c", wR, "pen", .3, kind=GLOSS)
    for part, e in (("capon", tip - d * .004), ("capoff", tail - d * .030)):
        q = d if part == "capon" else -d; e = e if part == "capon" else tail + d * .018; V, T = tube([e, e + q * .003, e + q * .044], [.0045, .0078, .0078], 8, up=(1, 0, 0)); b.add(V, T, "#1b2f6c", wR, part, .3, kind=GLOSS); m_ = nrm(np.cross(q, [1, 0, .3])); slab(b, e + q * .026 + m_ * .0092, q, np.cross(q, m_), m_, (.016, .0018, .0012), "#c9ced6", wR, part, GOLD)
    # (the notebook lies in the left palm. Q: along the fingers, out of the palm, to the thumb)
    Q, U, W_ = AD, PN, TH; o = hL + PN * .0345 - AD * .012
    slab(b, o, Q, W_, U, (.062, .046, .0055), "#fbf6e6", wL, "shut"); slab(b, o, Q, W_, U, (.0645, .0485, .0014), "#2f4a3c", wL, "shut", GLOSS, at=(0, 0, .0068)); slab(b, o, Q, W_, U, (.0645, .0485, .0014), "#2f4a3c", wL, "shut", GLOSS, at=(0, 0, -.0068)); slab(b, o, Q, W_, U, (.0030, .0490, .0086), "#b4503f", wL, "shut", at=(.045, 0, 0))
    o = o - U * .003; slab(b, o, Q, W_, U, (.0645, .098, .0014), "#2f4a3c", wL, "book", GLOSS, at=(0, .040, -.0030))
    for z, h in ((-.006, .0045), (.088, .0025)): slab(b, o, Q, W_, U, (.061, .045, h), "#fbf6e6", wL, "book", at=(0, z, h - .0014))
    for i in range(6): slab(b, o, Q, W_, U, (.050 - .017 * (i == 0), .0007, .0002), "#8a98b8", wL, "book", ao=0, at=(-.017 * (i == 0), -.038 + i * .0125, .0078))          # (a pad that opens upward: the lines run across, as she stands)
    return J, f.done(), b.done(), groups, extras(J, HC, [.066, .012, .0325, .0345, MY], {"coat": 1, "front0": 1, "front1": 1, "scarf": 1, "shoes": 1, "ruler": 1})
# what she can have on (kit.unseen: what never shows in any of them goes); what's in her hands by itself
LOOKS = [{"all", s} | c for s in ("shoes", "socks") for c in ({"coat", "front0", "front1", "scarf", "ruler"}, {"coat", "front1", "lapel1", "vest", "scarf"}, {"coat", "lapel2", "vest", "scarf"}, {"vest", "vestarms", "thighs"})] + [{"pen", "capon"}, {"pen", "capoff"}, {"book"}, {"shut"}, {"rule"}]
