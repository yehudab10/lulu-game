"""PLATZ, 55: small, very upright. A beige raincoat with a great many pockets, buttoned all the way, a checked scarf, sensible shoes, a ruler. No uniform, no cap, no badge. Under the shoes: the socks with the ducks.
Parts (platz.js › platz() puts them together): coat + front0 (the piece with the top button) + front1 (the second one) · lapel1, lapel2 instead of them, when she opens it · vest, vestarms: what she wears under it
scarf · thighs: her trousers down to the knee (under the coat nobody sees them) · ruler (in the top pocket) · shoes, socks · in her hands: rule (right), pen + capon / capoff (right), book / shut (left)."""
from four import *
J = bones_(.735, .89, .90, .95); SKIN = C("#eebc9c"); HC = np.array([0, J["head"][1] + .164, .018]); R = (.166, .176, .164); MY = -.102; HAIR_, COAT, VEST, SHIRT, YEL = C("#7b6a5c"), C("#d3bd93"), C("#66806f"), C("#f2ecdd"), C("#eec76c")
y = lambda q: J["hips"][1] + q * .89
CO = [(.330, .222, .206, .212, 0, .022), (.342, .224, .208, .214, 0, .022), (.50, .210, .196, .200, 0, .014), (.66, .196, .186, .186, 0, .006), (y(.05), .184, .176, .170, 0, 0), (y(.17), .176, .168, .154, 0, 0), (y(.29), .178, .166, .148, 0, 0), (y(.38), .174, .142, .138, 0, 0), (y(.446), .152, .108, .114, 0, 0), (y(.500), .086, .078, .082, 0, 0)]
UN = [(y(-.045), .166, .150, .156, 0, .004), (y(-.02), .170, .154, .158, 0, .004), (y(.06), .160, .150, .146, 0, 0), (y(.17), .152, .144, .132, 0, 0), (y(.29), .156, .142, .126, 0, 0), (y(.38), .152, .118, .118, 0, 0), (y(.440), .124, .086, .096, 0, 0), (y(.485), .066, .062, .068, 0, 0)]
MERGE = {"pk": "coat", "pk0": "front0", "hand_": "book"}
# which parts stand in each other's light
SETS = {"coat": {"coat", "front0", "front1", "scarf", "all"}, "open": {"coat", "vest", "lapel2", "all"}, "none": {"vest", "vestarms", "all", "thighs"}}
def groups(p):
    if p in ("pk", "pk0", "ruler"): return {"coat", "front0", "front1", "all", "pk", p}
    if p in ("coat", "front0", "front1", "scarf"): return SETS["coat"]
    if p == "lapel1": return {"coat", "front1", "all", p}
    if p in ("vest", "lapel2"): return {"vest", "all", p}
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
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0225, .0205, .028), jaw=(.136, .112, .130), cheeks=.050, eye=(.066, .012, .0335, .0345), iris="#5c7a86", brow="#6b5a4c", browth=.0082, blush="#e8907c", lip="#b8625a", old=.40, rest=.24, lid="#d9a68c", w=.032, lo=False, wing=.02, rs=(16, 28), wink=1); neck(b, J, SKIN, .050); ears(b, HC, SKIN, R[0] - .004); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J); B = "#7d6a4c"
    # hair cut to one length, a parting drawn with the ruler, a clip; a little gray
    cap(b, F, lambda a: np.interp(a, [-math.pi, -1.9, -1.16, -1.02, -.90, -.45, .30, .55, .90, 1.02, 1.16, 1.9, math.pi], [-.125, -.130, -.128, -.110, .000, .070, .124, .104, .000, -.110, -.128, -.130, -.125]), HAIR_, "all", .024, 40, 6, top=.012)
    V = b.V[-1]; T = b.T[-1] - (b.n - len(V)); T = T[V[T].mean(1)[:, 1] < HC[1] + .075]; use = np.unique(T); at = np.full(len(V), -1); at[use] = np.arange(len(use)); V = V[use]; b.add(HC + (V - HC) * [.985, 1, .985], at[T][:, ::-1], HAIR_ * .62, hd, "all", .5, kind=HAIR)          # (its inside, where it falls past her cheeks)
    V, T = tube([H(.126, .098, .112), H(.156, .056, .098)], [(.004, .009)] * 2, 5, up=(1, 0, .6)); b.add(V, T, "#3f4e63", hd, "all", .3, kind=GLOSS)
    # ── the raincoat
    shape(b, J, CO, COAT, CLOTH, "coat", n=24, folds=(5, .4)); k = len(CO) - 1
    n0 = len(b.P) - (24 * (len(CO) - 1) * 2 + 24 * 2 * 2); VV = np.concatenate(b.V); TT = np.concatenate(b.T)
    for t in range(n0, n0 + 24 * k * 2):          # (the two pieces of its front that open)
        c = VV[TT[t]].mean(0); a = abs(math.atan2(c[0], c[2]))
        if c[1] > y(.38) and a < .52: b.P[t] = "front0"
        elif c[1] > y(.29) and a < .52 or y(.17) < c[1] <= y(.29) and a < .262: b.P[t] = "front1"
    arm(b, J, [.042, .066, .066, .062, .058, .056], COAT, CLOTH, "coat", to=.95, cuff=(COAT * .92, CLOTH)); s = surfof(CO, (5, .4))
    for part, a_, b_, n in (("coat", .350, y(.17), 7), ("front1", y(.17), y(.38), 4), ("front0", y(.38), y(.455), 3)): sheet(b, s, np.linspace(a_, b_, n), [-.10, -.03, .04, .11], .006, COAT * 1.02, tw, part, mid=(0, .8, 0), kind=CLOTH, thick=False)
    for q in np.linspace(.400, y(.400), 8): p = s(q, .005, .008); button(b, p, nrm(p * [1, 0, 1]), .0120, (B,) * 5, tw(p), "front0" if q > y(.38) else "front1" if q > y(.2) else "coat", 9)
    for g in (1, -1):          # (four big ones, two small ones, and one on each sleeve)
        for yy, a, wd, h in ((y(-.03), .82, .30, .115), (y(-.215), .80, .27, .095), (y(.150), .66, .24, .070), (y(.330), .66, .25, .080)): pocket(b, s, yy, g * a, wd, h, COAT, tw, .010, kind=CLOTH, btn=B, part="pk")
        c = np.array(J["sh"]) + AD * .110; A_ = math.radians(40); X = np.array([math.cos(A_), math.sin(A_), 0]); w = armw(J, "L" if g > 0 else "R", g); P = [[c + AD * dy + (X * math.cos(q) + np.array([0, 0, 1]) * math.sin(q)) * .069 for q in (-.55, -.18, .18, .55)] for dy in (.034, 0, -.034)]; V, T = fix(*grid(P, False), c); V, T = side(V, T, g); b.add(V, T, COAT * .94, w, "pk", .7, kind=CLOTH)
    V, T = tube([s(y(.120), a, .005) for a in np.arange(17) * math.pi / 8], [(.015, .0045)] * 17, 6, up=(0, 1, 0), caps=(False, False)); b.add(V, T, COAT * .90, tw, "coat", .6, kind=CLOTH)
    collar(b, J, CO, (5, .4), COAT * 1.03, y(.365), y(.470), kind=CLOTH, part="lapel1", wd=.030, a0=.12, a1=.62, off=.010); collar(b, J, CO, (5, .4), COAT * 1.03, y(.165), y(.470), kind=CLOTH, part="lapel2", wd=.036, a0=.13, a1=.66, off=.010)
    # ── under it: a knitted waistcoat of a sensible green over a white blouse
    shape(b, J, UN, VEST, WOOL, "vest", n=20, folds=(4, .2)); u = surfof(UN, (4, .2)); arm(b, J, [.036, .054, .050, .046, .043, .042], SHIRT, PLAIN, "vestarms", to=.945, cuff=(SHIRT * .97, PLAIN))
    P = [[u(q, a * (.015 + .42 * max(0, (q - y(.27)) / (y(.485) - y(.27)))), .004) for a in (-1, -.33, .33, 1)] for q in np.linspace(y(.27), y(.485), 6)]; V, T = fix(*grid(P, False), (0, y(.36), -.1)); b.add(V, T, SHIRT, tw, "vest", .8)
    for g in (1, -1): V, T = tube([u(y(.27), .02 * g, .008), u(y(.38), .27 * g, .008), u(y(.480), .50 * g, .010)], [(.004, .009)] * 3, 5, up=(0, .2, 1)); b.add(V, T, VEST * .82, tw, "vest", .5, kind=WOOL); V, T = tube([u(y(.462), .03 * g, .012), u(y(.482), .30 * g, .014), u(y(.500), .9 * g, .012), u(y(.504), 1.7 * g, .008)], [(.005, .010), (.007, .021), (.007, .018), (.006, .014)], 5, up=(0, .5, 1)); b.add(V, T, SHIRT * 1.02, tw, "vest", .6)
    for q in (.215, .135, .055, -.02): p = u(y(q), .004, .004); button(b, p, nrm(p * [1, 0, 1]), .0095, ("#4c5f52",) * 5, tw(p), "vest", 7)
    # ── the scarf: laid, not thrown; its ends tucked in
    P = [[(math.sin(a) * (.080 + .030 * math.cos(t)), y(.508) + .034 * math.sin(t) - .012 * math.cos(a), math.cos(a) * (.076 + .030 * math.cos(t)) + .004) for t in np.arange(9) * math.pi / 4] for a in np.arange(23) * math.pi / 11]; RD, CR, DK = C("#b4503f"), C("#efe0c0"), C("#4b5a4e"); ck = lambda i, j: [[CR, RD], [DK, C("#6e3a34")]][i % 2][j % 2]; tiles(b, P, ck, {"chest": .7, "neck": .3}, "scarf", kind=FLUFF, flip=True)
    P = [[s(q, a, .012 + .014 * math.cos(a * 5.2)) + [0, 0, .010] for a in np.linspace(-.26, .26, 6)] for q in np.linspace(y(.385), y(.500), 6)]; tiles(b, P, ck, {"chest": 1.}, "scarf", kind=FLUFF)
    # ── the ruler, out of the top pocket (her right side)
    p = s(y(.330), -.66, .017); d = nrm([-.10, 1, .02]); X = nrm(np.cross(d, nrm(p * [1, 0, 1]))); Z = np.cross(X, d); ruler_(b, p - d * .05, X, d, Z, .175, {"chest": 1.}, "ruler")
    # ── legs, shoes, and the socks: yellow ducks on light blue
    trousers(b, J, [(-.06, .092, 0), (.20, .092, 0), (.44, .075, .002), (.60, .070, .002)], "#4a4f5e", CLOTH2, "thighs"); trousers(b, J, [(.585, .0695, .002), (.72, .067, .001), (.85, .064, 0), (.955, .062, .004), (.965, .050, .004)], "#4a4f5e", CLOTH2); shoes(b, J, "#6a4a32", "#3a2a20", L=.122, W=.047, H=.058, open_=.10, part="shoes", sock=None, n=16)
    legs(b, J, "#8fc4e6", [(.80, .046, -.003), (.90, .037, -.001), (1.0, .036, .004), (1.04, .034, .008)], "all", n=8, kind=WOOL); o = np.array(J["foot"]) * [1, 0, 1]
    for q, g in (("L", 1), ("R", -1)):
        w = {"foot" + q: 1.}; V, T = tube([o + p_ for p_ in ([0, .050, -.052], [0, .046, -.030], [0, .044, .005], [0, .036, .050], [0, .029, .092], [0, .027, .118])], [(.020, .026), (.034, .034), (.038, .036), (.030, .040), (.025, .041), (.016, .028)], 10, up=(0, 1, 0)); V, T = side(V, T, g); b.add(V, T, "#8fc4e6", w, "socks", .7, kind=WOOL); V, T = ball(o + [0, .028, .106], (.034, .022, .024), 8, 5); V, T = side(V, T, g); b.add(V, T, "#f2efe2", w, "socks", .7, kind=WOOL)
        for z, yy, sx in ((.052, .070, 0.), (.010, .058, .034), (.010, .058, -.034), (.070, .044, .034)):
            c = o + [sx, yy, z]; V, T = ball(c, (.0085 if sx else .015, .0085 if not sx else .012, .016), 7, 4); V, T = side(V, T, g); b.add(V, T, "#ffd23c", w, "socks", .2, kind=PLAIN); V, T = ball(c + [0 if not sx else sx * .10, .010, .013], .0085, 6, 4); V, T = side(V, T, g); b.add(V, T, "#ffd23c", w, "socks", .2); V, T = ball(c + [0 if not sx else sx * .14, .009, .0225], (.0045, .0028, .0055), 5, 3); V, T = side(V, T, g); b.add(V, T, "#f0761e", w, "socks", .2)
    hands(b, J, SKIN, None, fat=.96)
    # ── a wristwatch, on the left, over the cuff, where one can look at it
    wr = np.array(J["sh"]) + AD * (J["up"] + J["fo"]); c = wr - AD * .022; O = -PN; V, T = tube([c + (O * math.cos(a) + TH * math.sin(a) * .92) * .0335 for a in np.arange(13) * math.pi / 6], [(.0085, .0022)] * 13, 4, up=AD, caps=(False, False)); w = {"handL": .5, "foreL": .5}; b.add(V, T, "#4a3428", w, "all", .3)
    V, T = tube([c + O * .030, c + O * .0385], .0165, 10, up=AD); b.add(V, T, "#c9ced6", w, "all", .2, crease=40, kind=GOLD); V, T = tube([c + O * .0385, c + O * .0390], .0135, 10, up=AD); b.add(V, T, "#fbf6e6", w, "all", 0, crease=40)
    for v, l in ((AD * .3 + TH, .010), (AD - TH * .4, .007)): slab(b, c + O * .0394 + nrm(v) * l * .5, nrm(v), np.cross(O, nrm(v)), O, (l * .5, .0009, .0003), "#2a2a30", w, "all", ao=0)
    # ── in her hands
    gR = np.array([-1, 1, 1]); L_ = J["up"] + J["fo"]; hR = (np.array(J["sh"]) + AD * (L_ + .080 * J["hs"])) * gR; hL = np.array(J["sh"]) + AD * (L_ + .080 * J["hs"]); a, p, t = AD * gR, PN * gR, TH; wR, wL = {"propR": 1.}, {"propL": 1.}
    ruler_(b, hR + p * .026 - t * .045, a, t, p, .235, wR, "rule")
    tip, tail = hR + a * .078 + p * .036 + t * .016, hR - a * .032 + p * .022 + t * .068; d = nrm(tail - tip); L = np.linalg.norm(tail - tip)
    V, T = tube([tip, tip + d * .004, tip + d * .015], [.0010, .0018, .0044], 6, up=(1, 0, 0)); b.add(V, T, "#c9ced6", wR, "pen", .2, kind=GOLD); V, T = tube([tip + d * .015, tip + d * .017, tip + d * (L - .004), tip + d * L], [.0045, .0060, .0060, .0040], 7, up=(1, 0, 0)); b.add(V, T, "#2a4a9c", wR, "pen", .3, kind=GLOSS)
    for part, e in (("capon", tip - d * .004), ("capoff", tail - d * .030)):
        q = d if part == "capon" else -d; e = e if part == "capon" else tail + d * .018; V, T = tube([e, e + q * .003, e + q * .044], [.0045, .0078, .0078], 8, up=(1, 0, 0)); b.add(V, T, "#1b2f6c", wR, part, .3, kind=GLOSS); m_ = nrm(np.cross(q, [1, 0, .3])); slab(b, e + q * .026 + m_ * .0092, q, np.cross(q, m_), m_, (.016, .0018, .0012), "#c9ced6", wR, part, GOLD)
    # (the notebook lies in the left palm. Q: along the fingers, out of the palm, to the thumb)
    Q, U, W_ = AD, PN, TH; o = hL + PN * .024 - AD * .012
    slab(b, o, Q, W_, U, (.062, .046, .0055), "#fbf6e6", wL, "shut"); slab(b, o, Q, W_, U, (.0645, .0485, .0014), "#2f4a3c", wL, "shut", GLOSS, at=(0, 0, .0068)); slab(b, o, Q, W_, U, (.0645, .0485, .0014), "#2f4a3c", wL, "shut", GLOSS, at=(0, 0, -.0068)); slab(b, o, Q, W_, U, (.0030, .0490, .0086), "#b4503f", wL, "shut", at=(.045, 0, 0))
    slab(b, o, Q, W_, U, (.0645, .098, .0014), "#2f4a3c", wL, "book", GLOSS, at=(0, .040, -.0030))
    for z, h in ((-.006, .0045), (.088, .0025)): slab(b, o, Q, W_, U, (.061, .045, h), "#fbf6e6", wL, "book", at=(0, z, h - .0014))
    for i in range(7): slab(b, o, Q, W_, U, (.0008, .034 - .010 * (i == 6), .0002), "#8a98b8", wL, "book", ao=0, at=(-.048 + i * .015, -.006, .0078))
    return J, f.done(), b.done(), groups, extras(J, HC, [.066, .012, .0345, .0375, MY], {"coat": 1, "front0": 1, "front1": 1, "scarf": 1, "shoes": 1, "ruler": 1})
# what she can have on (kit.unseen: what never shows in any of them goes); what's in her hands by itself
LOOKS = [{"all", s} | c for s in ("shoes", "socks") for c in ({"coat", "front0", "front1", "scarf", "ruler"}, {"coat", "front1", "lapel1", "vest", "scarf"}, {"coat", "lapel2", "vest", "scarf"}, {"vest", "vestarms", "thighs"})] + [{"pen", "capon"}, {"pen", "capoff"}, {"book"}, {"shut"}, {"rule"}]
