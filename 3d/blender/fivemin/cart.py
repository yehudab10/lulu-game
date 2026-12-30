"""THE COIN CART: a grocery cart somebody has made into a coin machine, and mended for sixty years with what was in the house. Stands on y = 0, looks along +z, the handle behind (3d/js/features/fivemin/cartmodel.js puts it on its bones).
Its front was cut out once: a wooden flap on a leather strap, a tin chute under it, a cog and a teaspoon that let one coin through. Wool round the handle, a cookie tin's lid over the hole in the back, a shoelace where wires are missing. Three gray wheels and a red one off a doll's carriage: that's the one.
Parts: body, flap (hinged at its upper edge), cog, and for each wheel its fork (it steers) and its tire (it rolls). The gold is a mesh of its own, one unit wide: the game makes it higher and lower."""
from kit import *
FAR = .26
STEEL, RUST, WOOD, RUBBER, RED, CREAM, BLUE, BRASS, LACE = C("#a9b0b4"), C("#9c5a34"), C("#a8703c"), C("#2c2b2f"), C("#c9372c"), C("#ead9b6"), C("#2a5da6"), C("#dba63a"), C("#c5313c")
HINGE, COG, R = (0, .62, .46), (.262, .505, .300), .09
WH = {"FL": (.19, R, .31), "FR": (-.19, R, .31), "BL": (.19, R, -.31), "BR": (-.19, R, -.31)}
BONES = {"body": (0, 0, 0), "flap": HINGE, "cog": COG, **{"fork" + k: p for k, p in WH.items()}, **{"tire" + k: p for k, p in WH.items()}}
half = lambda y: .22 + .12 * (y - .42); front = lambda y: .37 + .2 * (y - .42); back = lambda y: -.37 - .2 * (y - .42)
rim = lambda z: .92 - .225 * float(S(.245, .455, z))          # (how high its side is, by z: it comes down to the flap's posts)
def old(v, k=1.):
    """steel that has been out in all weathers: rust where wires cross and low down"""
    n = np.sin(v[:, 0] * 41 + v[:, 1] * 23) * np.sin(v[:, 2] * 37 + v[:, 1] * 57 + 1); r = np.clip(S(.35, .95, n) * .8 + .35 * S(.5, .2, v[:, 1]) * (n > 0), 0, 1)[:, None]; return STEEL * (.94 + .1 * np.sin(v[:, :1] * 90)) * (1 - r * k) + RUST * r * k
def wire(m, pts, r=.0055, n=3, part="body", col=None, up=(0, 0, 1), caps=(False, False), kind=GLOSS, ao=.7):
    V, T = tube(pts, r, n, up=up, caps=caps); m.add(V, T, (lambda v, q: old(v)) if col is None else col, {}, part, ao, kind=kind)
def block(m, c, h, col, part="body", R_=None, kind=PLAIN, k2=1.):
    """a piece of board"""
    P = np.array([[(a * h[0], b * h[1], d * h[2]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for d in (-1, 1)]).reshape(-1, 3); P = P if R_ is None else P @ np.asarray(R_).T; V, T = fix(P + np.array(c), np.array([(0, 2, 1), (0, 3, 2), (4, 5, 6), (4, 6, 7), (0, 1, 5), (0, 5, 4), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6), (3, 0, 4), (3, 4, 7)])); k = C(col)
    m.add(V, T, lambda v, n: k * (.92 + .14 * np.sin(v[:, 0] * 61 + v[:, 1] * 17 + c[1] * 90))[:, None], {}, part, .8, crease=30, kind=kind)
def disc(m, c, d, rows, n, cols, part="body", kind=GLOSS, crease=40, ao=.7, turn_=0.):
    """something round about the axis d: rows of (radius, how far along d), a colour for each"""
    d = nrm(d); u = nrm(np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0])); w = np.cross(d, u); a = np.arange(n) * 2 * math.pi / n + turn_; V, T = grid([[np.array(c) + d * h + (u * math.cos(t) + w * math.sin(t)) * r for t in a] for r, h in rows]); V, T = fix(V, T); m.add(V, T, np.repeat([C(q) for q in cols], n, 0), {}, part, ao, crease=crease, kind=kind)
def wheel(m, k):
    c = np.array(WH[k]); red = k == "FL"; f, t = "fork" + k, "tire" + k
    if red:          # (thin, spoked, off its middle and out of true: it goes round like a hat in the wind)
        ax = nrm([1, .10, .05]); o = c + [0, .0025, 0]; disc(m, o, ax, [(.068, -.009), (.085, -.011), (.089, 0), (.085, .011), (.068, .009), (.068, -.009)], 13, [RED, RED, RUBBER, RED, RED, RED * .6], t, crease=50); disc(m, o, ax, [(.002, -.024), (.017, -.020), (.017, .020), (.002, .024)], 6, [CREAM] * 4, t)
        u = nrm(np.cross(ax, [0, 1, 0])); w = np.cross(ax, u)
        for i in range(6): a = i * math.pi / 3 + .2; q = u * math.cos(a) + w * math.sin(a); wire(m, [o + q * .012, o + q * .070], .0055, 3, t, CREAM * (.55 if i == 2 else 1), up=tuple(ax))          # (one spoke is new, or the others are)
    else:
        disc(m, c, (1, 0, 0), [(.002, -.025), (.047, -.018), (.047, -.018), (.081, -.019), (R, 0), (.081, .019), (.047, .018), (.047, .018), (.002, .025)], 11, [STEEL * .9, STEEL * .7, RUBBER * 1.7, RUBBER * 1.5, RUBBER * 1.2, RUBBER * 1.5, RUBBER * 1.7, STEEL * .7, STEEL * .9], t, crease=None)          # (two rows in one place: paint with an edge)
        g = 1 if c[0] > 0 else -1; V = c + np.array([(g * .0207, y, z) for y, z in ((.046, -.007), (.046, .007), (.068, .007), (.068, -.007))]); V, T = fix(V, np.array([(0, 1, 2), (0, 2, 3)]), c); m.add(V, T, RUBBER * 3.6, {}, t, 0)          # (a worn place: one sees it turn)
    w = .030
    for s in (1, -1): V, T = tube([c + [s * w, -.006, 0], c + [s * w * .94, R * .98, 0], c + [0, R * 1.14, 0]], [(.014, .0035), (.017, .0035), (.017, .004)], 4, up=(0, 0, 1), caps=(True, False)); m.add(V, T, lambda v, q: old(v), {}, f, .7, crease=40, kind=GLOSS)
    wire(m, [c + [0, R * 1.05, 0], c + [0, R * 1.36, 0]], .015, 5, f, up=(1, 0, 0))
    if red: V, T = tube([c + [-.036, .070, .004], c + [0, .080, .027], c + [.036, .070, -.004], c + [0, .078, -.026], c + [-.036, .070, .004]], [(.007, .012)] * 5, 4, up=(0, 1, 0), caps=(False, False)); m.add(V, T, "#c98a86", {}, f, .7); wire(m, [c + [.036, .072, .0], c + [.050, .046, .012], c + [.046, .018, .020]], (.012, .009, .003), 3, f, C("#c98a86"), kind=PLAIN)          # (a rag round it. It hasn't helped)
def basket(m):
    for g in (1, -1):
        for i, z in enumerate((-.34, -.25, -.16, -.07, .02, .11, .20, .28, .36)):
            top = rim(z * 1.2); a = [np.array([g * half(y), y, z * (1 + .27 * (y - .42) / .5)]) for y in (.42, top)]
            if g > 0 and i == 3: a[0] = a[0] + [.030, .06, .020]          # (one has come loose below)
            wire(m, a, .0056)
        for y in (.56, .74): wire(m, [np.array([g * (half(y) + .005), y + .004 * math.sin(z * 9 + g), z]) for z in np.linspace(back(y), .455 if y < .7 else .385, 4)], .0062)
    for i in range(9):          # (its back)
        x = (i / 4 - 1) * .90
        if i in (5, 6): continue          # (two are missing)
        wire(m, [(x * half(y), y, back(y)) for y in (.42, .92)], .0056)
    for y in (.53, .80): wire(m, [(x, y, back(y) - .006) for x in (-half(y), 0, half(y))], .0064)
    for x in np.linspace(-.18, .18, 5): wire(m, [(x, .42, -.37), (x, .414, .37)], .0052, up=(1, 0, 0))          # (its floor)
    wire(m, [(-.22, .414, 0), (.22, .414, 0)], .0062)
    # the rims: the upper one comes down in front to what somebody has built there
    Q = [np.array([half(rim(z)), rim(z), z]) for z in (.455, .385, .32, .245, 0, -.44)] + [np.array([.235, .922, -.472])]; wire(m, Q + [p * [-1, 1, 1] for p in Q[::-1]], .0125, 5, up=(0, 1, 0))
    wire(m, [(-.22, .42, .36), (-.22, .42, -.35), (-.19, .42, -.372), (.19, .42, -.372), (.22, .42, -.35), (.22, .42, .36)], .0095, 4, up=(0, 1, 0))
def frame(m):
    for g in (1, -1):
        wire(m, [(0, .205, .345), (g * .165, .205, .345), (g * .19, .205, .315), (g * .19, .205, -.29), (g * .196, .25, -.385), (g * .234, .77, -.480), (g * .243, .93, -.520), (g * .247, .975, -.590), (g * .247, .98, -.655)], .0125, 5, up=(0, 1, .01), caps=(False, True)); wire(m, [(g * .19, .205, .24), (g * .205, .415, .31)], .0105, 4, up=(1, 0, 0)); wire(m, [(g * .19, .205, -.08), (g * .205, .415, -.24)], .0085, 3, up=(1, 0, 0))
        wire(m, [(g * .187, .212, -.28), (g * .152, .194, -.690)], .0115, 4, up=(1, 0, 0))          # (what the bar in the back is on)
    wire(m, [(-.19, .205, -.29), (.19, .205, -.29)], .0095, 4, up=(0, 1, 0))
    for x in (-.12, -.04, .04, .12): wire(m, [(x, .208, .34), (x, .208, -.29)], .0055, up=(1, 0, 0))
    V, T = tube([(-.185, .197, -.690), (-.09, .195, -.690), (.09, .195, -.690), (.185, .197, -.690)], [(.0140, .034)] * 4, 6, up=(0, 1, 0), caps=(True, True)); m.add(V, T, lambda v, q: STEEL * np.where(np.abs(v[:, :1]) < .1, 1.35, .85), {}, "body", .5, kind=GLOSS)          # (stood on until it shone)
    X, Y = (-.115, -.055, .010, .060, .115), (.198, .238, .280); V, T = fix(*grid([[(x, y, -.392 - .010 * math.cos(x * 9) + (.018 if i == 2 and j == 1 else 0)) for i, x in enumerate(X)] for j, y in enumerate(Y)], False), (0, .24, 0)); m.add(V, T, lambda v, q: np.where(np.exp(-((v[:, :1] - .01) / .062) ** 2 - ((v[:, 1:2] - .238) / .03) ** 2) > .45, STEEL * 1.2, mix("#d98a2b", RUST, .25)), {}, "body", .5, crease=24, kind=GLOSS); m.add(V + [0, 0, .003], T[:, ::-1], STEEL * .5, {}, "body")          # (a plate where shoes go. It has a dent, and no paint left there)
def handle(m):
    c = lambda x: np.array([x, .980 - .006 * math.exp(-(x / .10) ** 2), -.660])
    for xs, k in (((-.262, -.20, -.12, -.052), "#d19a2c"), ((-.052, .052), "#7c3d5b"), ((.052, .12, .20, .262), "#5d8a50")): V, T = tube([c(x) for x in xs], [.0190 + .0014 * math.sin(i * 2.2 + xs[0] * 30) for i in range(len(xs))], 7, up=(0, 1, 0), caps=(xs[0] < -.2, xs[-1] > .2)); m.add(V, T, k, {}, "body", .7, kind=RIB, s=lambda v: v[:, 0] * .62)          # (what was left of three sweaters)
    wire(m, [c(.052) + [0, -.014, -.012], c(.052) + [.004, -.050, -.016], c(.052) + [-.006, -.085, -.010]], .0042, 3, col=C("#5d8a50"), kind=PLAIN)          # (an end nobody has sewn in)
    o = c(.078) + [0, .020, .006]; d = nrm([0, .95, -.32]); disc(m, o, d, [(.012, -.008), (.030, .003), (.0305, .008), (.022, .024), (.001, .030)], 9, [STEEL * .7] + ["#e2b44a"] * 4, kind=GOLD, crease=60); block(m, o + [-.036, .002, -.010], (.012, .0035, .008), STEEL, kind=GLOSS)          # (its bell)
def works(m):
    # in front: two posts, a sill, a rail, and the tin the coins slide down
    G = C("#5f8f86"); worn = lambda k: mix(WOOD, G, k)
    for g in (1, -1): block(m, (g * .222, .520, .447), (.019, .172, .017), worn(.62 if g > 0 else .8))
    block(m, (0, .655, .449), (.206, .019, .015), worn(.7), R_=rot([0, 0, 1], .012)); block(m, (0, .357, .440), (.206, .013, .013), WOOD * .8)
    for x in (-.13, .02, .13): wire(m, [(x, .672, .452), (x * 1.02, .690, .447), (x * 1.02, .686, .434)], .0055, 3, up=(1, 0, 0), caps=(False, True))          # (the wires that were cut, bent over)
    P = [[(x * w, y + (.024 if abs(x) > .187 else 0), z) for x in (-.19, -.186, .186, .19)] for y, z, w in ((.408, .355, 1), (.366, .485, .93), (.360, .522, .86))]
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; m.add(V, T, lambda v, q: mix(STEEL * 1.1, BRASS, .30) * (.8 + .35 * S(.40, .52, v[:, 2]))[:, None], {}, "body", .6, crease=40, kind=GLOSS); m.add(V - [0, .003, 0], T[:, ::-1], STEEL * .6, {}, "body")
    # the flap: an old plank and a newer one, a coin somebody has painted on it, a strap from a belt to hang by
    f = lambda x, y, z=0.: np.array(HINGE) + [x, y, z]
    block(m, f(0, -.058), (.198, .055, .012), WOOD * .92, "flap"); block(m, f(.001, -.177), (.196, .061, .0125), mix(WOOD, "#e2b577", .55), "flap", R_=rot([0, 0, 1], -.010))
    for x in (.135, -.135):
        V, T = fix(np.array([f(x + a * k, y, z) for y, z, k in ((.036, .004, 1), (.010, .018, 1), (-.076, .016, 1), (-.090, .0142, .4)) for a in (-.017, .017)]), np.array([(0, 2, 1), (1, 2, 3), (2, 4, 3), (3, 4, 5), (4, 6, 5), (5, 6, 7)]), f(x, -.03, -.1)); m.add(V, T, "#5a3524", {}, "flap", .4)
        for y in (-.034, -.064): V, T = ball(f(x, y, .0165), (.0055, .0055, .004), 5, 2, rot([1, 0, 0], math.pi / 2), hi=.5); m.add(V, T, BRASS, {}, "flap", 0, kind=GOLD)
    a = np.arange(16) * math.pi / 8
    for r0, r1, z, k in ((.052, .064, .0150, "#e6b23c"), (0, .046, .0150, "#e6b23c")): V, T = grid([[f(math.cos(t) * r * (1 + .03 * math.sin(t * 3)), -.122 + math.sin(t) * r, z) for t in a] for r in (r0, r1)]); V, T = fix(V, T, f(0, -.122, -1)); m.add(V, T, lambda v, q: C(k) * (.80 + .22 * np.sin(v[:, :1] * 70 + v[:, 1:2] * 45)), {}, "flap", .2)
    disc(m, f(0, -.216, .012), (0, 0, 1), [(.006, 0), (.013, .014), (.011, .023), (.001, .025)], 7, [BRASS * .7] + [BRASS] * 3, "flap", kind=GOLD)
    # the cog, turned by a chain from the red wheel, and a teaspoon that rides on its teeth
    c = np.array(COG); n = 20; q = [(.054 if i % 4 < 2 else .040) for i in range(n)]; an = np.arange(n) * 2 * math.pi / n; ring = lambda x: [c + [x, math.cos(t) * r, math.sin(t) * r] for t, r in zip(an, q)]
    V, T = fix(*grid([ring(-.005), ring(.005)], True, False, True), c); m.add(V, T, "#b4622c", {}, "cog", .6, crease=30, kind=GOLD)
    for t in (.6, 2.7, 4.8): d = c + [.0062, math.cos(t) * .025, math.sin(t) * .025]; V, T = fix(np.array([d + [0, .009 * math.cos(z), .009 * math.sin(z)] for z in np.arange(5) * 1.2566]), np.array([(0, 1, 2), (0, 2, 3), (0, 3, 4)]), c); m.add(V, T, "#3a1d10", {}, "cog", 0)
    block(m, c + [-.028, 0, 0], (.027, .012, .030), WOOD * .7)
    for g in (1, -1): V, T = tube(bend([c + [-.004, 0, g * .040], c + [-.018, -.12, g * .030], c + [-.045, -.285, .010 + g * .016]], 8), [(.0065, .004) if i % 2 else (.0042, .003) for i in range(8)], 3, up=(0, 0, 1), caps=(False, False)); m.add(V, T, np.repeat([STEEL * (1.05 if i % 2 else .45) for i in range(8)], 3, 0), {}, "body", .5, kind=GLOSS)
    V, T = tube([(.243, .640, .470), (.258, .628, .430), (.264, .572, .348), (.263, .558, .322), (.262, .557, .300), (.262, .560, .284)], [(.0034, .006), (.0034, .006), (.003, .005), (.003, .013), (.004, .014), (.002, .004)], 4, up=(0, 1, .4)); m.add(V, T, STEEL * 1.25, {}, "body", .4, kind=GLOSS)
def mended(m):
    # the lid of a cookie tin over the hole in its back, wired on, not quite straight
    y0 = .672; o = np.array([.018, y0, back(y0) - .016]); d = nrm([.03, -.19, -1]); g_ = C("#e9c25a"); disc(m, o, d, [(.094, -.006), (.098, .002), (.084, .010), (.078, .004), (.002, .006)], 15, [BLUE * .7, g_, g_, BLUE, BLUE * 1.15], kind=GLOSS, crease=70); u = nrm(np.cross(d, [0, 1, 0])); w = np.cross(u, d)
    flat = lambda p, r, n, col, a0=0.: (lambda Q: m.add(*fix(Q, np.array([(0, i, i + 1) for i in range(1, n - 1)]), o - d), col, {}, "body", 0, kind=GLOSS))(np.array([p + (u * math.cos(a0 + z) + w * math.sin(a0 + z)) * r for z in np.arange(n) * 2 * math.pi / n]))
    for i in range(6): a = i * math.pi / 3 + .3; flat(o + d * .009 + (u * math.cos(a) + w * math.sin(a)) * .022, .0145, 6, "#f6e9c8", a)          # (a flower on it, white once)
    flat(o + d * .011, .0125, 7, g_)
    for a in (.9, 2.5, 4.1, 5.5): q = nrm(u * math.cos(a) + w * math.sin(a)); p = o + q * .086; wire(m, [p + d * .012 - q * .010, p + d * .014 + q * .010, p + q * .024 - d * .006], .0036, 3, col=STEEL * .55)
    # a shoelace, over and under, where the wires on this side are gone: it ends in a bow
    Z = [(-.148, .600), (-.088, .625), (-.150, .655), (-.090, .685), (-.152, .715), (-.092, .745), (-.150, .772)]; wire(m, [(x, y, back(y) - .009 - .004 * (i % 2)) for i, (x, y) in enumerate(Z)], .0052, 3, col=LACE, kind=PLAIN); e = np.array([-.150, .776, back(.776) - .012])
    for g in (1, -1): wire(m, [e, e + [g * .028, .018, -.010], e + [g * .034, -.004, -.012], e], .0050, 3, col=LACE, kind=PLAIN); wire(m, [e, e + [g * .012, -.030, -.010], e + [g * .020, -.058, -.004]], .0048, 3, col=LACE, kind=PLAIN)
    # its right side: a board off an orange crate, and what was left of the next one
    for y, c_, a in ((.520, mix(WOOD, "#e8c48a", .5), .02), (.585, mix(WOOD, "#d9803c", .45), -.025)): block(m, (-half(y) - .013, y, -.115), (.007, .029, .165), c_, R_=rot([1, 0, 0], a) @ rot([0, 0, 1], -.12))
    for z in (-.25, .02): wire(m, [(-half(.60) - .017, .600, z), (-half(.55) - .026, .552, z + .006), (-half(.50) - .017, .506, z)], .0036, 3, col=STEEL * .55)
    # the oil can. It's always along
    o = np.array([.085, .214, -.175]); disc(m, o, (0, 1, 0), [(.048, 0), (.049, .030), (.040, .046), (.012, .080), (.001, .084)], 9, ["#3f7d5a"] * 2 + ["#e9d9a8", "#3f7d5a", BRASS], crease=50); wire(m, [o + [0, .076, 0], o + [-.004, .112, -.014], o + [-.012, .142, -.052]], .0050, 3, col=BRASS, kind=GOLD); wire(m, [o + [.046, .008, .010], o + [.070, .030, .014], o + [.038, .046, .010]], .0044, 3, col=C("#3f7d5a"))
def heap():
    """gold, one unit wide and high (the game: 0.26 × 0.54 × 0.42 m when it's full): it fills the basket and stands up over its rim. The pieces inside it are drawn (cartmodel.js), those on top are there"""
    g = Mesh(); K = np.array([.26, .54, .42]); L = C("#ffd95a"); rnd = np.random.RandomState(11); n = 16; Y = ((0, .80), (.30, .87), (.56, .92), (.70, .86), (.82, .70), (.92, .46), (.985, .20), (1.0, .0))
    e = lambda t: np.sign(t) * abs(t) ** .55; hill = lambda a, k: 1 + .05 * math.sin(a * 3 + 1 + k * 4) * (.2 < k < .9)
    surf = lambda t, a: (lambda y, k: np.array([e(math.sin(a)) * k * hill(a, k), y * (1 + .03 * math.sin(a * 2 + k * 5) * (0 < y < .99)), e(math.cos(a)) * k * hill(a, k)]))(*(np.interp(t, np.linspace(0, 1, len(Y)), [q[i] for q in Y]) for i in (0, 1)))
    V, T = fix(*grid([[surf(i / (len(Y) - 1), a) for a in np.arange(n) * 2 * math.pi / n] for i in range(len(Y))]), (0, .4, 0)); g.add(V, T, lambda v, q: L * (.62 + .30 * S(.1, .8, v[:, 1]))[:, None], {}, "all", 0.)
    def coin(p, nn, r_, c, i, rim):
        """rim: with the raised edge (those on top); without it the pattern does that (cartmodel.js)"""
        nn = nrm(nn); X = nrm(np.cross(nn, [.3, .1, 1])); Z = np.cross(nn, X); m_ = 8; an = np.arange(m_) * 2 * math.pi / m_ + rnd.rand(); ring = lambda k, z: [p + (X * math.cos(t) + Z * math.sin(t)) * r_ * k + nn * z for t in an]; Q = np.array(ring(1, -.005) + ring(1, .009) + (ring(.72, .0075) if rim else [])); top = 2 * m_ if rim else m_; j1 = lambda j: (j + 1) % m_
        T = [t for j in range(m_) for t in ((j, j1(j), m_ + j1(j)), (j, m_ + j1(j), m_ + j)) + (((m_ + j, m_ + j1(j), 2 * m_ + j1(j)), (m_ + j, 2 * m_ + j1(j), 2 * m_ + j)) if rim else ())] + [(top, top + j, top + j + 1) for j in range(1, m_ - 1)]; T = np.array(T); f = np.cross(Q[T[-1, 1]] - Q[T[-1, 0]], Q[T[-1, 2]] - Q[T[-1, 0]]); T = T if f @ nn > 0 else T[:, ::-1]
        g.add(Q / K, T, np.concatenate([np.tile(c * k, (m_, 1)) for k in ((.70, 1.06, .84) if rim else (.70, 1.02))]), {}, "all", 0., s=lambda v: np.full(len(v), (i + 1) / 26.))
    def out(t, a): p = surf(t, a) * K; f = [surf(min(1, max(0, t + x)), a + y) * K for x, y in ((.03, 0), (-.03, 0), (0, .1), (0, -.1))]; nn = nrm(np.cross(f[0] - f[1], f[2] - f[3]) + 1e-9); return p, nn if nn @ (p - [0, .2, 0]) > 0 else -nn
    for i in range(8): p, nn = out(.62 + .37 * (i + .5) / 8, i * 2.39996 + rnd.rand() * .5); coin(p, nn + (rnd.rand(3) - .5) * .75 + [0, .30, 0], .046 + .006 * rnd.rand(), L * (.84 + .22 * rnd.rand()), i, True)
    # at its edge, so that it isn't one smooth thing seen from above: some half out of it, some on their rims; and in the basket's four corners those that rolled off
    for i, (a, t, o, up, tw) in enumerate(((.30, .50, .020, .9, .6), (1.10, .58, .026, 1.3, -.7), (1.75, .47, .022, .5, .8), (2.55, .56, .024, 1.2, -.5), (3.45, .50, .024, .8, .7), (4.20, .60, .022, 1.4, -.6), (4.95, .48, .026, .6, -.8), (5.75, .55, .022, 1.0, .5))):
        p, nn = out(t, a); side = nrm(np.cross(nn, [0, 1, 0])); coin(p + nrm(nn * [1, .2, 1]) * o, nn * .6 + [0, up, 0] + side * tw, .049 + .005 * rnd.rand(), L * (.80 + .24 * rnd.rand()), 8 + i, False)
    for i, (x, z, y, q) in enumerate(((.225, .345, .405, .5), (-.222, .350, .420, -.4), (.226, -.352, .400, -.6), (-.224, -.345, .415, .4), (.205, .372, .350, 1.4), (-.210, -.375, .355, -1.3))): coin(np.array([x, y, z]), np.array([-np.sign(x) * .35 + q * .3, 1, -np.sign(z) * .30]), .047, L * (.78 + .22 * rnd.rand()), 16 + i, False)
    return g.done()
EX = {}
def after(k, q):
    """whose bone each point is: the points one bone after the other"""
    m = q["Cart"]; own = np.empty(len(m.V), object); own[m.T.ravel()] = np.repeat(m.P, 3); names = list(BONES); at = np.array([names.index(p) for p in own]); o = np.argsort(at, kind="stable"); inv = np.empty(len(o), int); inv[o] = np.arange(len(o)); m.T = inv[m.T]
    for a in ("V", "N", "K", "S"): setattr(m, a, getattr(m, a)[o])
    EX[k] = {"bones": [[n, [round(float(x), 4) for x in BONES[n]], int((at == i).sum())] for i, n in enumerate(names)]}
def crooked(V):
    """sixty years of kerbs: it leans a little to its right, and one corner in front hangs. Not where hands and feet go"""
    y = S(.42, .92, V[:, 1]) * S(-.62, -.40, V[:, 2]); D = np.zeros_like(V); D[:, 0] = -.010 * y; D[:, 1] = -.012 * S(.05, -.25, V[:, 0]) * S(-.1, .4, V[:, 2]) * S(.30, .42, V[:, 1]); return V + D
def build():
    m = Mesh(); frame(m); basket(m); handle(m); works(m); mended(m); [wheel(m, k) for k in WH]; m.done(); own = np.empty(len(m.V), object); own[m.T.ravel()] = np.repeat(m.P, 3); b = own == "body"; m.V[b] = crooked(m.V[b]); return {"cart": {"Cart": m, "Gold": heap()}}
