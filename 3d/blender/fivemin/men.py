"""THE MEN OF CHAPTER 3, one body put together differently (3d/js/features/fivemin/men.js): the one who holds a spot for his brother-in-law, the accordion player with his accordion, two in the kitchen, four in front of the men's chain.
getz.py takes his clothes from here."""
from wedding import *
JM = dict(hips=(0, .820, 0), spine=(0, .965, 0), chest=(0, 1.150, 0), neck=(0, 1.322, .002), head=(0, 1.376, .008), hair=(0, 1.64, -.02), sh=(.190, 1.284, 0), up=.208, fo=.212, hs=1.08, thigh=(.084, .815, 0), shin=(.080, .445, 0), foot=(.080, .078, -.008))
J = JM; SKIN = C("#eebb99"); HC = np.array([0, 1.542, .014]); R = (.172, .186, .172); MY = -.108; WHITE = C("#faf6ec")
SH = [(.800, .160, .150, .150, 0, 0), (.94, .182, .172, .164, 0, 0), (1.10, .186, .168, .154, 0, 0), (1.21, .184, .148, .144, 0, 0), (1.284, .162, .114, .120, 0, 0), (1.336, .082, .072, .076, 0, 0)]
VE = [(.800, .202, .190, .190, 0, 0), (.812, .205, .193, .193, 0, 0), (.95, .198, .188, .180, 0, 0), (1.10, .200, .182, .168, 0, 0), (1.21, .198, .163, .159, 0, 0), (1.284, .177, .128, .134, 0, 0), (1.332, .096, .085, .089, 0, 0)]
JK = [(.690, .232, .214, .224, 0, .010), (.702, .236, .218, .228, 0, .010), (.90, .206, .190, .192, 0, 0), (1.07, .204, .182, .168, 0, 0), (1.20, .212, .172, .164, 0, 0), (1.280, .192, .130, .136, 0, 0), (1.332, .098, .086, .092, 0, 0)]
def pants(b, j, col, kind=CLOTH2, part="trousers", k=1., waist=None): trousers(b, j, [(-.06, .100 * k, 0), (.20, .102 * k, 0), (.50, .084, .002), (.85, .076, 0), (1.02, .078, .010), (1.05, .070, .012)], col, kind, part, n=8); hy = j["hips"][1]; shape(b, j, [(hy - .050, .170 * k, .160 * k, .164 * k, 0, 0), (hy - .015, .190 * k, .180 * k, .180 * k, 0, 0), (hy + .075, .191 * k, .182 * k, .176 * k, 0, 0), (hy + .090, .176 * k, .166 * k, .160 * k, 0, 0)] if waist is None else waist, col, kind, part, n=14, hem=False)
def bib(b, s, ys, ws, col, tw, part="apron", tie=None, off=.014):
    """an apron: rows of heights and how far round it goes on each side (radians)"""
    P = [[s(y, a * w, off) for a in np.linspace(-1, 1, 9)] for y, w in zip(ys, ws)]; V, T = fix(*grid(P, False), (0, .8, -.2)); b.add(V, T, col, tw, part, .7); b.add(V - [0, 0, .004], T[:, ::-1], C(col) * .8, tw, part, .8)
    if tie: y = tie; q = np.arange(17) * math.pi / 8; V, T = tube([s(y, a, off + .002) for a in q], [(.004, .010)] * 17, 4, up=(0, 1, 0), caps=(False, False)); b.add(V, T, C(col) * .92, tw, part, .6); bow(b, s(y, math.pi, off + .006), (0, 0, -1), C(col) * .95, tw(np.array([0, y, -.1])), part, k=.75, tails=.16)
def fedora(b, col, part="fedora", tilt=-.04, up=0.):
    ax = rot([1, 0, 0], tilt); o = HC + [0, .080 + up, -.004]; a = np.arange(16) * math.pi / 8; Q = lambda r, y, d=0., w=0.: [(ax @ np.array([math.sin(t) * r, y + w * (abs(math.sin(t)) ** 2 - .35 * math.cos(t)) - d * max(0, math.cos(t)), math.cos(t) * r * 1.10])) + o for t in a]
    V, T = fix(*grid([Q(.180, 0), Q(.272, -.004, 0, .028), Q(.278, .006, 0, .028), Q(.188, .014), Q(.186, .080), Q(.158, .148, .026), Q(.06, .130)], True, False, True), o + [0, .06, 0]); b.add(V, T, col, hd, part, .8, kind=CLOTH if np.ndim(col) else PLAIN); V, T = fix(*grid([Q(.194, .014), Q(.193, .046)]), o); b.add(V, T, "#08080a", hd, part, .6, kind=GLOSS)
def kippah(b, F, col="#17181f", part="kippah"): cap(b, F, lambda a: .138, col, part, .020, 14, 3, PLAIN, .018)
def shorthair(b, F, part="short", col=G, off=.013):
    cap(b, F, lambda a: np.interp(abs(a), [0, .50, .88, 1.10, 1.26, 1.38, 1.75, 1.95, 2.3, math.pi], [.128, .116, .080, -.002, -.030, .046, .044, -.046, -.076, -.084]), col, part, off, 24, 4, top=.012)
ACC = dict(R=np.array([-.125, 1.080, .270]), L=np.array([.095, 1.080, .270]))          # (where its two halves are when it's shut)
def accordion(b, part="accordion"):
    """red, a white keyboard under his right hand, buttons under his left; the bellows between, eleven folds. Two bones: acR (on his chest), acL (goes where his left hand pulls)"""
    H, D = .175, .085; RED = C("#b3202e")
    def box(c, w, sx, bone, face):
        n = [(-1, -.86), (-.86, -1), (.86, -1), (1, -.86), (1, .86), (.86, 1), (-.86, 1), (-1, .86)]; V, T = grid([[c + [x, H * v * k, D * u * k] for u, v in n] for x, k in ((-w, .96), (-w * .8, 1), (w * .8, 1), (w, .96))], True, True, True); V, T = fix(V, T, c); b.add(V, T, RED, {bone: 1.}, part, .5, crease=40, kind=GLOSS)
        V, T = fix(*grid([[c + [x, H * 1.015 * v, D * 1.02 * u] for u, v in n] for x in (-w * .35, w * .35)], True), c); b.add(V, T, "#e4b64a", {bone: 1.}, part, .4, kind=GOLD)
    box(ACC["R"], .042, -1, "acR", 0); box(ACC["L"], .040, 1, "acL", 0)
    c = ACC["R"] + [-.050, 0, .060]; k = lambda x0, x1, y0, y1, z0, z1, col, kind=GLOSS: b.add(*fix(*grid([[c + q for q in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))] for z in (z0, z1)], True, False, True), c), col, {"acR": 1.}, part, .4, crease=30, kind=kind)
    k(-.034, .010, -.150, .150, .000, .034, "#fbf8ee")
    for i in range(9): y = -.132 + i * .033; (k(-.034, -.006, y - .0065, y + .0065, .034, .043, "#15151a") if i % 7 not in (2, 6) else None); k(-.0345, .0105, y + .0155, y + .0168, .0335, .0346, "#8a857a", PLAIN)
    for i in range(4):
        for j in range(2): V, T = ball(ACC["L"] + [.042, -.090 + i * .060, -.030 + j * .050], (.006, .009, .009), 5, 3); b.add(V, T, "#fbf8ee", {"acL": 1.}, part, .3, kind=GLOSS)
    n = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; x0, x1 = ACC["R"][0] + .038, ACC["L"][0] - .036; m = 23; rows = []
    for i in range(m): t = i / (m - 1); f = .97 if i % 2 else .86; rows.append([np.array([x0 + (x1 - x0) * t, ACC["R"][1] + H * v * f, ACC["R"][2] + D * u * f]) for u, v in n])
    V, T = fix(*grid(rows, True), ACC["R"] + [.1, 0, 0]); w = lambda p: (lambda t: {"acR": 1 - t, "acL": t})(float(np.clip((p[0] - x0) / (x1 - x0), 0, 1))); b.add(V, T, lambda v, q: np.where((np.abs(np.abs(v[:, 1] - ACC["R"][1]) - H * .97) < .004)[:, None], C("#e9d9b0"), C("#2a1a1d")), w, part, .3, crease=20)
    for g in (1, -1): V, T = tube(bend([ACC["R"] + [.02 if g < 0 else .20, .150, -.075], np.array([g * .105, 1.300, .130]), np.array([g * .125, 1.338, .000]), np.array([g * .110, 1.240, -.150])], 7), [(.004, .017)] * 7, 4, up=(1, 0, 0)); b.add(V, T, "#241a18", {"chest": 1.}, part, .6)
BONES = [("acR", "chest", tuple(ACC["R"])), ("acL", "chest", tuple(ACC["L"]))]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0265, .0250, .032), jaw=(.148, .116, .138), cheeks=.056, eye=(.067, .012, .0355, .0390), brow="#4a3729", browth=.0098, old=.35, rest=.16, lip="#b1604f", blush="#e58a78", w=.034, wing=0., bald=True); neck(b, J, SKIN, .058); ears(b, HC, SKIN, R[0] - .002, 1.1); paws(b, J, SKIN, fat=1.1); tw = torsow(J)
    pants(b, J, G); slippers(b, J, "#1e1b1d", "#0f0e10", L=.134, W=.053, H=.060, heel=True, kind=GLOSS, part="laced", n=8)
    shape(b, J, SH, WHITE, PLAIN, "shirt", n=14, hem=False); arm(b, J, [.040, .066, .064, .054, .048, .046], WHITE, PLAIN, "shirt", to=.97, n=8, rings=8); arm(b, J, [.040, .066, .066, .064], WHITE, PLAIN, "rolled", to=.55, rings=5, cuff=(WHITE * .95, PLAIN)); shape(b, J, SH, WHITE, PLAIN, "rolled", n=14, hem=False); sleeves(b, J, SKIN, [.046, .046, .042, .036, .030], "rolled", to=1.02, start=J["up"] * .92, rings=4, n=7, kind=SKINNY, lining=SKIN, ao=.25)
    s = surfof(SH, (6, .4)); collarV = [(1.330, 1.5), (1.322, .55), (1.285, .10)]
    for g in (1, -1): V, T = tube([s(y, g * a, .008) for y, a in collarV], [(.006, .020), (.007, .026), (.004, .010)], 4, up=(0, .3, 1)); b.add(V, T, WHITE * 1.02, tw, "collar", .6)
    for y in (1.22, 1.14, 1.06): V, T = ball(s(y, 0, .003), (.007, .007, .004), 5, 3); b.add(V, T, "#d9d2c2", tw, "collar", .3)
    shape(b, J, VE, G, CLOTH, "vest", n=16, gap=.10, dark=.6); v = surfof(VE, (6, .4))
    for y in (.90, .98, 1.06): V, T = ball(v(y, .17, .003), (.010, .010, .005), 6, 3); b.add(V, T, G * .35, tw, "vest", .3)
    shape(b, J, JK, G, CLOTH, "jacket", gap=.26, folds=(4, .4), n=17, dark=.6); arm(b, J, [.044, .073, .072, .066, .062], G, CLOTH, "jacket", to=.94, rings=7); k = surfof(JK, (4, .4))
    for g in (1, -1): V, T = tube([k(y, g * a, .005) for y, a in ((.94, .25), (1.08, .30), (1.22, .54), (1.315, 1.1))], [(.005, .012), (.006, .030), (.006, .030), (.006, .018)], 5, up=(0, .2, 1)); b.add(V, T, G * .84, tw, "jacket", .7, kind=CLOTH)
    bow(b, s(1.300, 0, .020), (0, 0, 1), "#c4263a", {"chest": 1.}, "bowtie", k=.72, tails=0, kind=GLOSS)
    V, T = tube([s(1.300, 0, .012), s(1.27, 0, .014), s(1.15, 0, .010), s(.98, 0, .010)], [(.011, .015), (.008, .012), (.005, .024), (.004, .024)], 5, up=(0, 0, 1)); b.add(V, T, "#2b3f63", tw, "tie", .6)
    bib(b, surfof([(.40, .230, .216, .200, 0, 0), (.62, .214, .204, .190, 0, 0)] + [(y, a + .016, f_ + .022, c + .012, z, 0) for y, a, f_, c, z, _ in SH], (6, .4)), (.44, .62, .80, .945, .96, 1.18), (1.15, 1.15, 1.15, 1.1, .62, .50), "#fbf8f0", tw, tie=.95)
    shorthair(b, F); kippah(b, F); fedora(b, C("#15161c")); beard(b, F, MY, G, "beard", long=.055, n=11); beard(b, F, MY, G, "long", long=.120, n=11, off=.018); accordion(b)
    return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.067, .012, .0355, .0390, MY], {"shirt": 1, "collar": 1, "trousers": 1, "laced": 1, "short": 1, "kippah": 1})
ALSO = ({"all", "shirt", "collar", "vest", "trousers", "short", "kippah", "beard"}, {"all", "shirt", "collar", "jacket", "tie", "trousers", "short", "fedora", "beard"}, {"all", "rolled", "collar", "apron", "trousers", "short", "kippah"}, {"all", "shirt", "accordion", "vest", "bowtie", "fedora", "long"})
