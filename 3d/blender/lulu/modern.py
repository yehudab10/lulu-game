"""NEW CUTS for Lulu (ci/outfits): trousers of every width, skirts at the knee with their leggings, short sleeves with her own arms in them, a hoodie, jackets. Loaded by pieces.py, whose tools it uses.
Which piece of the shops has which shape, and what each layer hides: features/lulu/wardrobe.js. A pair of trousers brings its own ankles; `leggings` take the place of `legs` under a skirt that ends at the knee or above;
`petti` closes a long coat from below when there is no long skirt in it."""
from pieces import *
from uniforms import SILVER, STEEL, UP, arms, box, button, coat_ys, disc, dye, edge, flap, frame, girdle, lay, plate, rect, rever, turned, wrist, brimline, turns, pole
SLOT, BARE = {}, {}          # (what of herself isn't under it: it would shade it)


def cut_(slot, *bare):
    def f(fn): n = fn.__name__.rstrip("_"); SHAPES[n] = fn; SLOT[n] = slot; BARE[n] = bare; return fn
    return f


# ── legs ─────────────────────────────────────────────────────────────────────────────────────────
def pants_w(s, sg):
    """her hips, then the thigh, then the shin; the seam between her legs stays with her hips, or it would gape in a stride"""
    def f(p):
        y = p[1]; k = (1 - S(.715, .875, y)) * (1 if y < .69 else S(.0, .052, sg * p[0]) * S(.79, .70, y) + S(.02, .085, sg * p[0]) * (1 - S(.79, .70, y))); b = 1 - S(.385, .495, y); return {"Hips": 1 - k, "Thigh." + s: k * (1 - b), "Shin." + s: k * b}
    return f


HIP = [(.972, .0, .146, .125, 0), (.925, .0, .157, .137, 0), (.880, .0, .175, .154, -.002), (.835, .010, .178, .164, -.002), (.790, .046, .147, .158, -.002), (.750, .078, .114, .145, -.002), (.715, .092, .100, .130, -.002)]          # (height, how far out its middle is, half width, half depth, its middle front to back)


def pants(m, K, cell, slot=SKIRT, n=18, rows=17, gloss=0.0, fuzz=0.0, shape=None, tint="#ffffff", closed=True, v=(0, 1), bits=True, top=None, pal=None, kind=CLOTH):
    """K: HIP, then on down each leg. Both legs in one: above the crotch each side is half of her, cut off at the middle"""
    ys = [y for y in np.linspace(K[0][0], K[-1][0], m.rows(rows) + 1)]; ys = np.array(sorted({K[0][0], K[-1][0], *[y for y in ys if min(abs(y - .90), abs(y - .52), abs(y - .44)) > .012], .90, .52, .44, *([.745] if m.q > .5 else [])} - ({K[0][0]} if 0 else set()), reverse=True)); c = m.cols(n); th = np.linspace(-PI, PI, c + 1); R = curve(K, ys); was = m.bit; ends = []; y0, y1 = ys[0], ys[-1]
    for s, sg in SIDES:
        P0 = np.zeros((len(ys), c + 1, 3))
        for i, y in enumerate(ys): cx, rx, rz, cz = R[i]; g = np.array([shape(a * sg, y, (y0 - y) / (y0 - y1)) for a in th]) if shape else 0; P0[i] = np.stack([sg * cx + (rx + g) * np.sin(th), np.full(c + 1, y), cz + (rz + g) * np.cos(th)], 1); k = S(.735, .80, y); inn = sg * np.sin(th) < 0; P0[i, inn, 2] = cz + rz * np.sign(np.cos(th[inn])) * (np.abs(np.cos(th[inn])) * (1 - k) + k)          # (one flat front and one easy seat, no crease between the two halves)
        di = np.gradient(P0, axis=0); dj = np.zeros_like(P0); dj[:, 1:-1] = P0[:, 2:] - P0[:, :-2]; dj[:, 0] = dj[:, -1] = P0[:, 1] - P0[:, -2]; N = np.cross(di, dj); N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-9); P = P0.copy(); P[..., 0] = np.where(sg * P[..., 0] < 0, 0, P[..., 0])
        cut = lambda i, j: None if ys[i + 1] > .80 and max(abs(P[a, b, 0]) for a in (i, i + 1) for b in (j, j + 1)) < 1e-9 else ("skirthip" if ys[i + 1] >= .90 - 1e-6 else "thigh" if ys[i + 1] >= .52 - 1e-6 else "shin") if bits else m.bit
        w = pants_w(s, sg); m.sheet(P, lambda i, j: (abs(th[j]) / PI, v[0] + (v[1] - v[0]) * (y0 - ys[i]) / (y0 - y1)), w, cell, slot, gloss=gloss, fuzz=fuzz, cut=cut, N=N, tint=tint, kind=kind); m.bit = "shin" if bits else was; ends.append(P)
        if closed:          # turned in at the hem, up to her ankle: nobody looks up a trouser leg
            cx, rx, rz, cz = R[-1]; H = P[-1]; mid = np.array([sg * .095, 0, -.007]); U = [H] + [np.stack([mid[0] + (H[:, 0] - mid[0]) * f, np.full(c + 1, y1 + d), mid[2] + (H[:, 2] - mid[2]) * f], 1) for f, d in ((.90, .004), (.80, .030), (.30, .050))]; m.sheet(U, lambda i, j: (.6, .9), w, "plain", slot, wrap=True, tint="#8f8a94")
            if m.q > .5 or rx < .06: K2 = [(min(.20, y1 + .10), .040, .046, -.006), (.10, .036, .041, -.008), (.055, .037, .044, -.004)]; m.ring(K2, 9, "tights", TIGHTS, leg_w(s), rows=3, x0=sg * .095, gloss=.25, fuzz=.35, half=False)
    m.bit = was; return Shell([(y, rx, rz, cz) for y, cx, rx, rz, cz in K if cx < .001]), ends


def leg(*rows): return HIP + [(y, cx, rx, rz, cz) for y, cx, rx, rz, cz in rows]


def loops(m, y=.956, r=(.147, .125), slot=SKIRT, tint="#dfe2ea"):          # what a belt goes through
    if m.q < .7: return
    sh = Shell([(1.0, *r, 0), (.9, r[0] + .006, r[1] + .006, 0)]); m.bit = "band"
    for a in (.42, -.42, 1.35, -1.35, 2.5, -2.5): o, F = frame(sh, a, y, .008); m.box(o, (.012, .042, .007), F, "plain", slot, hip_w, bevel=.002, tint=tint)


def fly(m, y=.956, r=(.147, .125), tint=GOLD, kind=METAL):
    m.bit = "band"; sh = Shell([(1.0, *r, 0), (.9, r[0] + .006, r[1] + .006, 0)]); m.button(sh, 0, y, .0105, .006, NONE, tint, w=hip_w, kind=kind) if m.q > .5 else None


@cut_("skirt", "legs")
def jeans(m):          # straight, high in the waist, a turned-up hem
    K = leg((.60, .096, .092, .104, -.002), (.44, .097, .079, .087, .0), (.25, .097, .074, .081, -.004), (.100, .096, .072, .079, -.006)); pants(m, K, "denim"); waistband(m, .976, .934, r=(.147, .126), cell="denim", tint="#eef0f6"); loops(m); fly(m); m.bit = "shin"
    for s, sg in SIDES: m.ring([(.150, .070, .077, -.005), (.149, .0755, .0825, -.005), (.090, .0755, .0825, -.006), (.089, .062, .069, -.006)], 16, "denim", SKIRT, leg_w(s), ys=[0] * 4, x0=sg * .095, v=(.55, .72), tint=(1, 1, 1), half=False, u=(.70, .95))
    m.bit = "all"


WIDE = leg((.60, .104, .102, .112, -.002), (.44, .112, .108, .118, .0), (.25, .119, .118, .129, .004), (.040, .124, .130, .142, .010))


@cut_("skirt", "legs")
def widejeans(m):          # wide from the hip, long over her shoes, a raw hem
    pants(m, WIDE, "denim", n=20, shape=lambda a, y, t: .005 * S(.35, 1, t) * math.cos(5 * a)); waistband(m, .976, .934, r=(.147, .126), cell="denim", tint="#eef0f6"); loops(m); fly(m); m.bit = "all"


@cut_("skirt", "legs")
def trousers(m):          # wide and pressed: a crease down each leg, two pleats at the waist, a covered button
    crease = lambda a, y, t: .013 * S(.86, .70, y) * (max(0, 1 - abs(abs(a) / .30)) + .8 * max(0, 1 - abs((PI - abs(a)) / .30))); pants(m, WIDE, "crepe", n=24, gloss=.10, shape=crease); waistband(m, .978, .936, r=(.146, .125), cell="crepe", tint="#e6e2e6"); fly(m, tint="#efe6d2", kind=CLOTH)
    sh = Shell([(y, a, b, c) for y, x, a, b, c in HIP[:4]])
    if m.q > .5: m.bit = "skirthip"; [m.sheet([[sh.at(sg * a, y, o) for a, o in ((.40 + d, -.002), (.42 + d, .0045), (.50 + d, .0005))] for y in (.934, .905, .880)], lambda i, j: (.2 + .1 * j, .2 + .1 * i), hip_w, "crepe", SKIRT, gloss=.1, flip=sg < 0) for sg in (1, -1) for d in (0, .26)]
    m.bit = "all"


@cut_("legs")
def leggings(m):          # thick, matte, all the way up: what goes under every skirt that ends at the knee or above
    K = [(.90, .0, .142, .122, 0), (.835, .010, .146, .124, 0), (.790, .046, .112, .116, 0), (.750, .076, .084, .102, 0), (.715, .088, .074, .090, 0), (.60, .092, .066, .073, 0), (.475, .095, .058, .064, .003), (.405, .095, .056, .061, .003), (.34, .095, .055, .063, -.004), (.27, .095, .053, .062, -.006), (.17, .095, .042, .049, -.006), (.10, .095, .036, .041, -.008), (.055, .095, .037, .044, -.004)]; pants(m, K, "tights", TIGHTS, n=12, rows=13, gloss=.10, fuzz=.35, closed=False, bits=False)


# ── skirts at the knee ───────────────────────────────────────────────────────────────────────────
KILT = [(.952, .146, .125, 0), (.915, .157, .136, 0), (.86, .183, .160, 0), (.76, .206, .186, 0), (.64, .228, .210, 0), (.482, .256, .238, 0)]


@cut_("skirt")
def kilt(m):          # a plaid kilt: knife pleats behind and at the sides, a flat apron in front, two little buckles
    per = 11; f = pleats(per, .003, .022); pl = (lambda a, y, t: f(a, y, t) * S(.55, .75, abs(a))) if m.q > .7 else None; th = pleat_th(m, per); fold = lambda i, j: (1 - .42 * S(.55, .75, abs(th[j])) * (abs(th[j]) / PI * per % 1 < .02),) * 3; skirt_body(m, KILT, "plaid", inner=("tights", TIGHTS), n=26, rows=6, th=th, shape=pl, **({"tint": fold} if m.q > .7 else {})); waistband(m, tint="#d8d4dc"); sh = Shell(KILT)
    if m.q > .5:
        for y in (.925, .885): m.bit = "skirthip"; o, F = frame(sh, -.80, y, .010); m.box(o, (.075, .014, .008), F, "leather", NONE, hip_w, bevel=.002, tint="#2b2329", gloss=.5); m.box(o + F[2] * .005, (.020, .022, .005), F, "shine", NONE, hip_w, bevel=.002, tint=GOLD, kind=METAL)
        m.bit = "skirttop"; m.sheet([[sh.at(-.62 + e, y, o) for e, o in ((-.020, -.003), (-.014, .006), (.0, .007), (.03, -.002))] for y in np.linspace(.93, .486, 6)], lambda i, j: (.3 + .02 * j, i / 5), cloth_w, "plaid", SKIRT, tint="#e6e2ea")
    m.bit = "all"


@cut_("skirt")
def denimskirt(m):          # five pockets, a straight cut, just over the knee, a frayed hem
    K = [(.956, .146, .125, 0), (.92, .157, .136, 0), (.86, .181, .158, 0), (.76, .199, .178, 0), (.60, .213, .196, 0), (.425, .228, .212, 0)]; skirt_body(m, K, "denim", n=26, rows=8, v=(0, .92), inner=("tights", TIGHTS)); waistband(m, .976, .934, r=(.147, .126), cell="denim", tint="#eef0f6"); loops(m); fly(m); sh = Shell(K)
    if m.q > .5:
        m.bit = "skirttop"; m.sheet([[sh.at(e, y, o) for e, o in ((-.040, -.002), (-.032, .004), (.032, .004), (.040, -.002))] for y in np.linspace(.932, .43, 7)], lambda i, j: (.62, i / 6), cloth_w, "denim", SKIRT, tint="#e8eaf0", cut=lambda i, j: "skirthip" if i == 0 else "skirttop")
        for y in (.86, .775, .690, .605, .520): m.button(sh, 0, y, .0085, .0045, NONE, "#d8b06a", w=cloth_w, kind=METAL)
    m.bit = "all"


@cut_("outer", "skirt", "legs", "top")
def petti(m):          # what closes a long coat from below when it has no long skirt in it: its lining, drawn across
    n = m.cols(20); th = np.linspace(-PI, PI, n + 1); L = [(.440, .222, .204), (.452, .15, .14), (.456, .0, .0)]; m.sheet([[(a * math.sin(t), y, b * math.cos(t)) for t in th] for y, a, b in L], lambda i, j: (.5, .5), cloth_w, "silk", NONE, tint="#54464e", wrap=True)


# ── tops ─────────────────────────────────────────────────────────────────────────────────────────
def skin_arms(m, t0):
    """her own arms, from t0 metres under the shoulder down to her hands"""
    prof = [(.02, .044, .046), (.10, .0435, .046), (.17, .038, .041), (.205, .0365, .039), (.26, .0375, .040), (.33, .033, .036), (.40, .0275, .0305), (.418, .0275, .0305)]; T = np.unique(np.concatenate([np.linspace(t0, .418, m.rows(8) + 1), [.205] if t0 < .19 else []])); R = curve(prof, T); was = m.bit; m.bit = "arms"
    for s, sg in SIDES: m.tube([(sg * (.215 + .006 * S(.15, .40, t)), 1.292 - t, .004 * S(.1, .4, t)) for t in T], R, 10, "skin", SKIN, arm_w(s), half=True, fuzz=.3)
    m.bit = was


def short(m, cell, prof, slot=TOP, gloss=0.0, fuzz=0.0, n=14, rows=6, bit="sleeves", hem=.016, tint="#ffffff", v=(0, .5), **k):
    """a sleeve that stops above her wrist: turned under, and closed round her arm inside"""
    sleeves(m, cell, slot, prof=prof, gloss=gloss, fuzz=fuzz, n=n, rows=rows, bit=bit, v=v, **k); t, a, b = prof[-1]; was = m.bit; m.bit = bit
    for s, sg in SIDES:
        at = lambda q: (sg * (.215 + .006 * S(.15, .40, q)), 1.292 - q, .004 * S(.1, .4, q))
        if hem and m.q > .5: m.tube([at(q) for q in (t - hem - .001, t - hem, t + .001, t + .002)], [(a - .001, b - .001), (a + .0035, b + .0035), (a + .0035, b + .0035), (a - .004, b - .004)], n, cell, slot, arm_w(s), half=True, v=(.5, .58), tint="#f0eef0", gloss=gloss, fuzz=fuzz)
        m.tube([at(q) for q in (t + .0015, t - .012, t - .030)], [(a, b), (a - .008, b - .008), (.030, .032)], n, "plain", slot, arm_w(s), half=True, tint="#8f8a94", flip=True)
    m.bit = was


def crew(m, wide=0.0, cell="rib", slot=TOP, tint="#ffffff", fuzz=0.0): necktube(m, [(1.384, .058 + wide, .056 + wide, -.005), (1.385, .067 + wide, .064 + wide, -.005), (1.367, .081 + wide, .071 + wide, -.006), (1.347, .098 + wide, .076 + wide, -.006)], cell, slot, v=(0, .15), tint=tint, fuzz=fuzz)


LOOSE = [(1.377, .056, .053, -.006), (1.354, .092, .069, -.006), (1.322, .146, .086, -.005), (1.282, .183, .105, -.003), (1.208, .184, .126, .004), (1.128, .168, .143, .012), (1.044, .160, .137, .006), (.990, .163, .140, .002), (.958, .150, .128, 0), (.935, .137, .116, 0), (.850, .140, .120, 0)]          # (a roomy one, tucked in)
def printed(m, sh, cell, y0, y1, a=.60, off=.0045, slot=TOP, bit="belly", n=6): was = m.bit; m.bit = bit; m.on_surface(sh, [[(x, y, 0 if 0 < i < n - 1 else -.001) for x in np.linspace(-a, a, 8)] for i, y in enumerate(np.linspace(y0, y1, n))], off, cell, slot, uv=lambda i, j: (j / 7, i / (n - 1))); m.bit = was


TEE = [(-.044, .014, .014), (-.036, .038, .038), (-.014, .061, .060), (.022, .073, .072), (.08, .076, .076), (.150, .078, .079)]


@cut_("top")
def tee(m):          # a boxy T-shirt, half tucked in, the Brooklyn Bagel Club's own
    top_body(m, LOOSE, "cotton", rows=12); sh = Shell(LOOSE); short(m, "cotton", TEE); skin_arms(m, .115); crew(m); printed(m, sh, "print", 1.235, 1.030, .66); m.bit = "all"


@cut_("top")
def elbow(m):          # fine ribs to the elbow, a round neck, close but easy
    K = IN; top_body(m, [(y, a + .003, b + .003, c) for y, a, b, c in K], "rib", fuzz=.25); short(m, "rib", [(-.044, .014, .014), (-.036, .036, .036), (-.014, .058, .057), (.022, .066, .065), (.09, .061, .062), (.16, .055, .057), (.205, .055, .057)], fuzz=.25, rows=8); skin_arms(m, .175); crew(m, .004, fuzz=.25); m.bit = "all"


HOOD = [(1.372, .064, .061, -.006), (1.350, .104, .082, -.006), (1.318, .160, .101, -.005), (1.278, .196, .121, -.003), (1.200, .199, .145, .004), (1.120, .190, .162, .010), (1.040, .187, .160, .006), (.960, .190, .164, .002), (.900, .196, .171, 0), (.862, .196, .172, 0)]


@cut_("top")
def hoodie(m):          # thick and big: dropped shoulders, a pouch, two strings, a hood that lies on her back
    top_body(m, HOOD, "cotton", fuzz=.35, rows=10); sh = Shell(HOOD); prof = [(-.046, .014, .014), (-.036, .046, .046), (-.010, .072, .070), (.03, .080, .078), (.10, .077, .077), (.20, .073, .075), (.30, .071, .074), (.375, .069, .072), (.392, .056, .058)]; sleeves(m, "cotton", prof=prof, fuzz=.35, n=14); cuffs(m, "rib", r=.050, y=(.906, .858), bulge=.004, button=False, fuzz=.35, n=13); ribhem(m, .878, .826, HOOD, off=.004, fuzz=.35)
    m.bit = "collar"; n = m.cols(20); th = np.linspace(-PI, PI, n + 1); f = lambda a: .5 - .5 * math.cos(a)          # (f: 0 in front, 1 behind)
    P = [[(( .076 + d + .030 * f(a)) * math.sin(a), 1.378 - .040 * (1 - f(a)) ** 2 + y + .012 * f(a), -.006 + (.070 + d) * math.cos(a) - (.050 + d * .5) * f(a) ** 2) for a in th] for y, d in ((-.020, -.010), (.016, -.004), (.030, .010), (.022, .028), (-.006, .040), (-.034, .034), (-.044, .014))]; w = lambda p: band(p[1], [(1.43, "Neck"), (1.33, "Chest")]); m.sheet(P, lambda i, j: (abs(th[j]) / PI, .1 + .1 * i), w, "cotton", TOP, wrap=True, fuzz=.35)
    if m.q > .5:
        B = [[sh.at(PI + e * wd, y, o * (1 - .75 * abs(e) ** 2.2)) for e in np.linspace(-1, 1, 8)] for y, wd, o in ((1.368, .70, .030), (1.345, .95, .050), (1.300, .92, .062), (1.245, .80, .052), (1.200, .55, .030), (1.180, .30, .002))]; m.sheet(B, lambda i, j: (.1 + .1 * j, .1 + .12 * i), on("Chest"), "cotton", TOP, fuzz=.35, tint="#f0ecee")
        for sg in (1, -1): m.tube([sh.at(sg * (.17 + .02 * i), y, .012 if i else .030) for i, y in enumerate((1.342, 1.300, 1.245, 1.190 + .012 * sg))], [(.0042, .0042)] * 4, 5, "plain", NONE, torso_w, tint="#f7f3ea"); m.ball(sh.at(sg * .23, 1.186 + .012 * sg, .012), (.006, .011, .006), 6, 3, "shine", NONE, torso_w, tint=STEEL, kind=METAL)
        m.bit = "belly"; E = [(1.040, .42), (1.034, .45), (.985, .62), (.930, .80), (.888, .82)]; m.sheet([[sh.at(x * a, y, -.003 if abs(x) == 1 or i == 0 else .011) for x in (-1, -.97, -.5, 0, .5, .97, 1)] for i, (y, a) in enumerate(E)], lambda i, j: (.1 + .1 * j, .3 + .1 * i), torso_w, "cotton", TOP, fuzz=.35, tint="#f4f0f2")
    printed(m, sh, "print2", 1.225, 1.065, .58, off=.005); m.bit = "all"


# ── jackets ──────────────────────────────────────────────────────────────────────────────────────
BIG = [(1.374, .088, .084, -.006), (1.350, .136, .106, -.006), (1.320, .186, .121, -.005), (1.278, .211, .137, -.002), (1.205, .208, .157, .005), (1.125, .200, .172, .010), (1.044, .196, .168, .006), (.985, .199, .172, .002), (.90, .208, .184, 0), (.80, .219, .198, 0), (.725, .224, .205, 0)]


@cut_("outer")
def blazer(m):          # somebody's father's, on purpose: big shoulders, a long roll of lapel, one button, sleeves pushed up a hand
    K = BIG; sh = Shell(K); op = vee(1.36, 1.02, .50); m.marks = [1.350, 1.318, 1.02]; coat_body(m, K, "wool", op, fuzz=.12, rows=11, n=26, lining="#efe3cf"); arms(m, "wool", fuzz=.12, pad=.018, end=.398, wide=.008); rever(m, sh, op, 1.358, 1.010, wide=.100, cell="wool", fuzz=.12, collar_w=.085)
    edge(m, sh, K, 11, 1.005, .13, "wool", .0, .12); button(m, sh, .05, .985, .0135, .008, NONE, "#3a2a24", w=torso_w, gloss=.6)
    if m.q > .5: [flap(m, sh, sg * .86, .880, .115, .036, .008, "wool", fuzz=.12) for sg in (1, -1)]; flap(m, sh, .62, 1.205, .070, .014, .007, "wool", fuzz=.12, tilt=.12)
    m.marks = None


CROP = [(1.374, .080, .076, -.006), (1.350, .122, .096, -.006), (1.318, .172, .112, -.005), (1.278, .202, .130, -.002), (1.205, .203, .152, .005), (1.125, .196, .168, .010), (1.050, .190, .163, .006), (.990, .186, .160, .002), (.952, .178, .154, 0)]


@cut_("outer")
def denimjacket(m):          # short, worn open: a pointed collar, two pockets, a band at the waist, copper buttons
    K = CROP; sh = Shell(K); op = lambda y: .20 + .30 * S(1.12, 1.36, y); m.marks = [1.350, 1.318]; coat_body(m, K, "denim", op, rows=9, n=24, lining="#e9e2d6", v=(.45, .85)); prof = [(-.048, .012, .012), (-.038, .046, .045), (-.012, .073, .070), (.03, .080, .078), (.10, .074, .075), (.20, .067, .070), (.30, .063, .067), (.372, .062, .066)]; sleeves(m, "denim", OUTER, prof=prof, n=14, bit="all", v=(.40, .95)); cuffs(m, "denim", OUTER, r=.056, y=(.924, .866), bulge=.004, button=False, bit="all", n=13, tint="#eceef4")
    collar(m, sh, "point", "denim", OUTER, off=.010, bit="all", size=1.12, top=1.374, tint="#eef0f6"); m.marks = None
    y = np.linspace(1.345, .952, m.rows(8) + 1); q = lambda yy: max(.10, abs(sh.raw(.5, yy)[0]) / .5)
    for sg in (1, -1): m.sheet([[sh.at(sg * (op(b) + e / q(b)), b, o) for e, o in ((-.003, -.005), (-.001, .005), (.030, .005), (.033, -.002))] for b in y], lambda i, j: (.62, i / len(y)), torso_w, "denim", OUTER, flip=sg < 0, tint="#e6e9f0")
    th = np.linspace(.20, 2 * PI - .20, m.cols(24) + 1); m.ring([(.985, .183, .158, 0), (.984, .190, .165, 0), (.944, .186, .162, 0), (.942, .160, .136, 0)], 24, "denim", OUTER, torso_w, ys=[0] * 4, th=th, v=(.62, .72), tint="#e6e9f0")
    if m.q > .5:
        for sg in (1, -1):
            flap(m, sh, sg * .80, 1.205, .085, .034, .010, "denim", tint="#e6e9f0"); m.button(sh, sg * .80, 1.180, .0068, .010, NONE, "#c98a4a", kind=METAL)
            for yy in (1.17, 1.09, 1.01): m.button(sh, sg * (op(yy) + .015 / q(yy)), yy, .0072, .006, NONE, "#c98a4a", kind=METAL)


# ── overalls ─────────────────────────────────────────────────────────────────────────────────────
@cut_("skirt", "legs")
def overalls(m):          # wide denim legs, a bib with a pocket, straps with brass clips; the bib in the size of what is under it
    K = leg((.60, .098, .096, .105, -.002), (.44, .102, .092, .100, .0), (.25, .104, .092, .100, .0), (.080, .104, .092, .100, .0)); pants(m, K, "denim", n=18); m.bit = "shin"
    for s, sg in SIDES: m.ring([(.140, .092, .100, 0), (.139, .097, .105, 0), (.072, .097, .105, 0), (.071, .080, .088, 0)], 16, "denim", SKIRT, leg_w(s), ys=[0] * 4, x0=sg * .104, v=(.55, .72), half=False, u=(.70, .95))
    m.bit = "all"


def _bib(m, G):          # their front, in the size of what is under it (wardrobe.js: `bib` over a blouse, `bibT` over a T-shirt or something thick)
    U = [(y, a + G, b + G, c) for y, a, b, c in [(1.377, .062, .059, -.006), (1.354, .096, .073, -.006), (1.322, .150, .090, -.005), (1.282, .182, .106, -.003), (1.208, .182, .126, .004), (1.128, .166, .142, .012), (1.044, .158, .136, .006), (.975, .155, .134, 0), (.925, .160 - G * .7, .140 - G * .7, 0)]]; sh = Shell(U)
    Y = np.append(np.linspace(1.010, .925, m.rows(3) + 1), .922); m.ring([(y, *(curve(U, y) + [o, o, 0])) for y, o in [(1.012, -.012)] + [(y, .003) for y in Y[:-1]] + [(Y[-1], -.014)]], 24, "denim", SKIRT, torso_w, ys=[0] * (len(Y) + 1), v=(.55, .75), tint="#eef0f6")
    Y = np.linspace(1.208, .985, m.rows(6) + 1); wd = lambda y: .72 + .25 * S(1.12, 1.0, y); X = (-1, -.97, -.6, -.2, .2, .6, .97, 1); m.sheet([[sh.at(x * wd(y), y, -.004 if abs(x) == 1 else .005) for x in X] for y in [1.2085] + list(Y)], lambda i, j: (.58 + .3 * abs(X[j]), .3 + .4 * i / len(Y)), torso_w, "denim", SKIRT)
    if m.q > .5: m.sheet([[sh.at(x * .36, y, -.002 if abs(x) == 1 else .010) for x in (-1, -.95, 0, .95, 1)] for y in (1.168, 1.166, 1.10, 1.070, 1.068)], lambda i, j: (.70 + .1 * abs(j - 2) / 2, .11 + .025 * i), torso_w, "denim", SKIRT, tint="#eceef4")
    for sg in (1, -1):
        lay(m, sh, [(sg * .56, 1.190), (sg * .62, 1.265), (sg * .80, 1.318), (sg * 1.40, 1.350), (sg * 2.15, 1.338), (sg * 2.65, 1.26), (sg * 2.85, 1.13), (sg * 2.90, 1.00)], .0165, .007, "denim", SKIRT, tint="#eef0f6", n=14)
        if m.q > .5: o, F = frame(sh, sg * .56, 1.190, .010); m.box(o, (.036, .030, .008), F, "shine", NONE, torso_w, bevel=.003, tint=GOLD, kind=METAL); m.button(sh, sg * .56, 1.166, .009, .008, NONE, GOLD, kind=METAL)
@cut_("outer", "skirt")
def bib(m): _bib(m, .006)
@cut_("outer", "skirt")
def bibT(m): _bib(m, .026)


# ── boots ────────────────────────────────────────────────────────────────────────────────────────
@cut_("shoes")
def platforms(m):          # laced boots on a tall ridged sole, a loop behind, a yellow thread
    st = [(-.090, .050, .110), (-.045, .052, .110), (.0, .051, .100), (.05, .053, .086), (.10, .057, .076), (.15, .056, .068), (.200, .052, .058)]
    def more(s, sg, x, w):
        L = leg_w(s); m.ring([(.262, .040, .046, -.008), (.266, .054, .061, -.008), (.255, .058, .065, -.008), (.20, .054, .061, -.008), (.14, .049, .056, -.008), (.085, .050, .064, -.004)], 14, "leather", SHOES, L, rows=6, x0=x, half=False, gloss=.5, u=(.1, .9), v=(.12, .85), tint="#f4eeee"); m.ring([(.262, .041, .047, -.008), (.245, .034, .040, -.008)], 14, "plain", NONE, L, ys=[.262, .245], x0=x, tint="#2a2230", th=np.linspace(PI, -PI, m.cols(14) + 1))
        if m.q > .5:
            sh = Shell([(.27, .058, .065, -.008), (.20, .054, .061, -.008), (.14, .049, .056, -.008), (.08, .050, .064, -.004)])
            for i, y in enumerate((.230, .200, .170, .142)): p = sh.at(0, y, .003); m.box((x, y, p[2]), (.046, .0065, .006), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "plain", NONE, L, bevel=.002, tint="#f2ead6"); [m.ball((x + e * .024, y, sh.raw(.44, y)[2] + .002), (.0045, .0045, .003), 5, 2, "shine", NONE, L, tint=GOLD, kind=METAL) for e in (1, -1)]
            for i in range(3): z = .045 + .020 * i; m.box((x, .0985 - .0068 * i, z), (.050, .007, .005), ((1, 0, 0), (0, .35, -.94), (0, .94, .35)), "plain", NONE, w, bevel=.002, tint="#f2ead6")
            m.box((x, .275, -.072), (.014, .034, .005), ((-1, 0, 0), (0, 1, 0), (0, 0, -1)), "rib", NONE, L, bevel=.002, tint="#e9b949")
    shoe_(m, "shoe", st, [(-.10, .054), (.0, .046), (.12, .044), (.21, .050)], solew=.009, soletint="#2d2730", wave=.0018, gloss=.55, feet=False, tip=more)




