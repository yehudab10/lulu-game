"""NEW CUTS for Lulu (ci/outfits): trousers of every width, skirts at the knee with their leggings, short sleeves with her own arms in them, a hoodie, jackets. Loaded by pieces.py, whose tools it uses.
Which piece of the shops has which shape, and what each layer hides: features/lulu/wardrobe.js. A pair of trousers brings its own ankles; `leggings` take the place of `legs` under a skirt that ends at the knee or above;
`petti` closes a long coat from below when there is no long skirt in it."""
from pieces import *
from uniforms import SILVER, STEEL, UP, arms, box, button, coat_ys, disc, dye, edge, flap, frame, girdle, lay, plate, rect, rever, turned, wrist, brimline, turns, pole
SLOT, BARE = {}, {}          # (what of herself isn't under it: it would shade it)


def cut_(slot, *bare):
    def f(fn): n = fn.__name__.rstrip("_"); SHAPES[n] = fn; SLOT[n] = slot; BARE[n] = bare; return fn
    return f


PANTS = ("jeans", "widejeans", "trousers", "joggers", "overalls", "jumpsuit", "plisse", "suit")
def soft(n, m, ao):
    """trousers hang easy: no dark fold baked into the middle of them, in front or behind"""
    return np.maximum(ao, [.90 * S(.60, .72, p[1]) * S(.99, .96, p[1]) * S(.13, .06, abs(p[0])) for p in m.P]) if n in PANTS else ao


# ── legs ─────────────────────────────────────────────────────────────────────────────────────────
def pants_w(s, sg):
    """her hips, then the thigh, then the shin; the seam between her legs stays with her hips, or it would gape in a stride"""
    def f(p):
        y = p[1]; k = (1 - S(.715, .875, y)) * (1 if y < .69 else S(.0, .052, sg * p[0]) * S(.79, .70, y) + S(.02, .085, sg * p[0]) * (1 - S(.79, .70, y))); b = 1 - S(.385, .495, y); return {"Hips": 1 - k, "Thigh." + s: k * (1 - b), "Shin." + s: k * b}
    return f


HIP = [(.972, .0, .146, .125, 0), (.925, .0, .157, .137, 0), (.880, .0, .177, .158, -.002), (.835, .010, .182, .164, -.002), (.790, .046, .151, .163, -.002), (.750, .076, .121, .156, -.002), (.715, .088, .110, .149, -.002)]          # (height, how far out its middle is, half width, half depth, its middle front to back)


def pants(m, K, cell, slot=SKIRT, n=18, rows=17, gloss=0.0, fuzz=0.0, shape=None, tint="#ffffff", closed=True, v=(0, 1), bits=True, top=None, pal=None, kind=CLOTH):
    """K: HIP, then on down each leg. Both legs in one: above the crotch each side is half of her, cut off at the middle"""
    ys = [y for y in np.linspace(K[0][0], K[-1][0], m.rows(rows) + 1)]; ys = np.array(sorted({K[0][0], K[-1][0], *[y for y in ys if min(abs(y - .90), abs(y - .52), abs(y - .44), abs(y - .745)) > .014], .90, .52, .44, *([.745] if m.q > .5 else [])} - ({K[0][0]} if 0 else set()), reverse=True)); c = m.cols(n); th = np.linspace(-PI, PI, c + 1); R = curve(K, ys); was = m.bit; ends = []; y0, y1 = ys[0], ys[-1]
    for s, sg in SIDES:
        P0 = np.zeros((len(ys), c + 1, 3))
        for i, y in enumerate(ys): cx, rx, rz, cz = R[i]; g = np.array([shape(a * sg, y, (y0 - y) / (y0 - y1)) for a in th]) if shape else 0; P0[i] = np.stack([sg * cx + (rx + g) * np.sin(th), np.full(c + 1, y), cz + (rz + g) * np.cos(th)], 1); k = S(.640, .800, y); inn = sg * np.sin(th) < 0; P0[i, inn, 2] = cz + rz * np.sign(np.cos(th[inn])) * (np.abs(np.cos(th[inn])) * (1 - k) + k)          # (one flat front and one easy seat, no crease between the two halves)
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
    K = leg((.60, .097, .096, .118, -.002), (.44, .097, .079, .087, .0), (.25, .097, .074, .081, -.004), (.100, .096, .072, .079, -.006)); pants(m, K, "denim"); waistband(m, .976, .934, r=(.147, .126), cell="denim", tint="#eef0f6"); loops(m); fly(m); m.bit = "shin"
    for s, sg in SIDES: m.ring([(.150, .070, .077, -.005), (.149, .0755, .0825, -.005), (.090, .0755, .0825, -.006), (.089, .062, .069, -.006)], 16, "denim", SKIRT, leg_w(s), ys=[0] * 4, x0=sg * .095, v=(.55, .72), tint=(1, 1, 1), half=False, u=(.70, .95))
    m.bit = "all"


WIDE = leg((.60, .106, .102, .120, -.002), (.44, .117, .107, .120, .0), (.25, .127, .113, .128, .004), (.040, .135, .121, .140, .010))          # (their insides a little apart: in a run they don't go through each other)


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
def leggings(m):          # thick, matte: what goes under every skirt that ends at the knee or above. They run up into the skirt, thinner and thinner, and end in it: it is closed inside (skirt_body), and what isn't there can't come through its seat
    for s, sg in SIDES: x = sg * .095; K = [(.725, .012, .014, .004), (.690, .032, .036, .004), (.64, .046, .050, .004), (.58, .058, .064, .003), (.475, .057, .063, .003), (.405, .056, .061, .003), (.34, .055, .063, -.004), (.27, .053, .062, -.006), (.17, .042, .049, -.006), (.10, .036, .041, -.008), (.055, .037, .044, -.004)]; m.ring(K, 12, "tights", TIGHTS, leg_w(s), rows=11, x0=x, gloss=.10, fuzz=.35, half=False)


# ── skirts at the knee ───────────────────────────────────────────────────────────────────────────
KILT = [(.952, .146, .125, 0), (.915, .157, .136, 0), (.86, .183, .160, 0), (.76, .206, .186, 0), (.64, .228, .210, 0), (.482, .256, .238, 0)]


@cut_("skirt")
def kilt(m):          # a plaid kilt: knife pleats behind and at the sides, a flat apron in front, two little buckles
    per = 11; f = pleats(per, .003, .022); pl = (lambda a, y, t: f(a, y, t) * S(.55, .75, abs(a))) if m.q > .7 else None; th = pleat_th(m, per); fold = lambda i, j: (1 - .42 * S(.55, .75, abs(th[j])) * (abs(th[j]) / PI * per % 1 < .02),) * 3; skirt_body(m, KILT, "plaid", inner=("plain", SKIRT), n=26, rows=6, th=th, shape=pl, **({"tint": fold} if m.q > .7 else {})); waistband(m, tint="#d8d4dc"); sh = Shell(KILT)
    if m.q > .5:
        for y in (.925, .885): m.bit = "skirthip"; o, F = frame(sh, -.80, y, .010); m.box(o, (.075, .014, .008), F, "leather", NONE, hip_w, bevel=.002, tint="#2b2329", gloss=.5); m.box(o + F[2] * .005, (.020, .022, .005), F, "shine", NONE, hip_w, bevel=.002, tint=GOLD, kind=METAL)
        m.bit = "skirttop"; m.sheet([[sh.at(-.62 + e, y, o) for e, o in ((-.020, -.003), (-.014, .006), (.0, .007), (.03, -.002))] for y in np.linspace(.93, .486, 6)], lambda i, j: (.3 + .02 * j, i / 5), cloth_w, "plaid", SKIRT, tint="#e6e2ea")
    m.bit = "all"


@cut_("skirt")
def denimskirt(m):          # five pockets, a straight cut, just over the knee, a frayed hem
    K = [(.956, .146, .125, 0), (.92, .157, .136, 0), (.86, .181, .158, 0), (.76, .199, .178, 0), (.60, .213, .196, 0), (.425, .228, .212, 0)]; skirt_body(m, K, "denim", n=26, rows=8, v=(0, .92), inner=("plain", SKIRT)); waistband(m, .976, .934, r=(.147, .126), cell="denim", tint="#eef0f6"); loops(m); fly(m); sh = Shell(K)
    if m.q > .5:
        m.bit = "skirttop"; m.sheet([[sh.at(e, y, o) for e, o in ((-.040, -.002), (-.032, .004), (.032, .004), (.040, -.002))] for y in np.linspace(.932, .43, 7)], lambda i, j: (.62, i / 6), cloth_w, "denim", SKIRT, tint="#e8eaf0", cut=lambda i, j: "skirthip" if i == 0 else "skirttop")
        for y in (.86, .775, .690, .605, .520): m.button(sh, 0, y, .0085, .0045, NONE, "#d8b06a", w=cloth_w, kind=METAL)
    m.bit = "all"


@cut_("outer", "skirt", "legs", "top")
def petti(m):          # what closes a long coat from below when it has no long skirt in it: its lining, drawn across; every bit of it bends with the coat right outside it, the middle too
    closing(m, [(y, a - .012, b - .012, c) for y, a, b, c in COAT[-3:]], ((.428, .045), (.446, .13), (.452, 9)), torso_w)


def closing(m, K, rows, w, tint="#54464e"):
    n = m.cols(22); th = np.linspace(-PI, PI, n + 1); ys = np.linspace(K[0][0], K[-1][0], 6); R = curve(K, ys); P = np.array([[(a * math.sin(t), y, c + b * math.cos(t)) for t in th] for y, (a, b, c) in zip(ys, R)]); U, iw = inside(P, ys, w, rows); m.sheet(U, lambda i, j: (.5, .5), iw, "silk", NONE, tint=tint, wrap=True)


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
        m.bit = "strings"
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
    U = [(y, a + G, b + G, c) for y, a, b, c in [(1.377, .062, .059, -.006), (1.354, .096, .073, -.006), (1.322, .150, .090, -.005), (1.282, .182, .106, -.003), (1.208, .182, .126, .004), (1.128, .166, .142, .012), (1.044, .154, .133, .006), (.985, .158 - G * .5, .139 - G * .5, 0), (.930, .159 - G, .139 - G, 0), (.880, .178 - G, .159 - G, -.002)]]; sh = Shell(U)          # (down into the hips of the trousers: bib, waist and legs are one thing)
    Y = np.append(np.linspace(1.030, .882, m.rows(5) + 1), .880); m.ring([(y, *(curve(U, y) + [o, o, 0])) for y, o in [(1.032, -.012)] + [(y, .003 - .0025 * S(.93, .882, y)) for y in Y[:-1]] + [(Y[-1], -.012)]], 24, "denim", SKIRT, torso_w, ys=[0] * (len(Y) + 1), v=(.62, .78))
    Y = np.linspace(1.208, .985, m.rows(6) + 1); wd = lambda y: .72 + .25 * S(1.12, 1.0, y); X = (-1, -.97, -.6, -.2, .2, .6, .97, 1); m.sheet([[sh.at(x * wd(y), y, -.004 if abs(x) == 1 else .005) for x in X] for y in [1.2085] + list(Y)], lambda i, j: (.58 + .3 * abs(X[j]), .3 + .4 * i / len(Y)), torso_w, "denim", SKIRT)
    if m.q > .5: m.sheet([[sh.at(x * .36, y, -.002 if abs(x) == 1 else .010) for x in (-1, -.95, 0, .95, 1)] for y in (1.168, 1.166, 1.10, 1.070, 1.068)], lambda i, j: (.70 + .1 * abs(j - 2) / 2, .11 + .025 * i), torso_w, "denim", SKIRT, tint="#eceef4")
    for sg in (1, -1):
        lay(m, sh, [(sg * .56, 1.190), (sg * .62, 1.265), (sg * .80, 1.318), (sg * 1.40, 1.350), (sg * 2.15, 1.338), (sg * 2.65, 1.26), (sg * 2.84, 1.13), (sg * 2.88, 1.015)], .0165, .007, "denim", SKIRT, tint="#eef0f6", n=14)
        if m.q > .5: o, F = frame(sh, sg * .56, 1.190, .010); m.box(o, (.036, .030, .008), F, "shine", NONE, torso_w, bevel=.003, tint=GOLD, kind=METAL); m.button(sh, sg * .56, 1.166, .009, .008, NONE, GOLD, kind=METAL)
@cut_("outer", "skirt")
def bib(m): _bib(m, .006)
@cut_("outer", "skirt")
def bibT(m): _bib(m, .015)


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






@cut_("shoes")
def hightops(m):          # canvas to the ankle: a white toe, white laces, a round patch
    st = [(-.088, .047, .100), (-.045, .049, .100), (.0, .048, .092), (.05, .051, .076), (.10, .055, .062), (.15, .054, .052), (.200, .050, .044)]
    def more(s, sg, x, w):
        L = leg_w(s); m.ring([(.158, .038, .044, -.008), (.162, .049, .056, -.008), (.150, .053, .060, -.008), (.11, .050, .058, -.008), (.080, .048, .062, -.004)], 14, "cotton", SHOES, L, rows=4, x0=x, half=False); m.ring([(.160, .038, .044, -.008), (.148, .034, .040, -.008)], 14, "plain", NONE, L, ys=[.160, .148], x0=x, tint="#e8e4ea", th=np.linspace(PI, -PI, m.cols(14) + 1))
        if m.q > .5:
            m.ball((x - sg * .011, .030, .160), (.049, .030, .052), 10, 4, "plain", NONE, w, tint="#f7f4ee")
            for i in range(4): z = .036 + .021 * i; m.box((x, .0925 - .0092 * i, z), (.044, .007, .005), ((1, 0, 0), (0, .35, -.94), (0, .94, .35)), "plain", NONE, w, bevel=.002, tint="#f8f6f2")
            for y in (.135, .112): m.box((x, y, .051), (.040, .007, .006), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "plain", NONE, L, bevel=.002, tint="#f8f6f2")
            m.ball((x + sg * .050, .118, -.008), (.004, .018, .018), 9, 3, "plain", NONE, L, tint="#f7f4ee")
    shoe_(m, "shoe", st, [(-.09, .026), (.0, .024), (.21, .024)], solew=.005, soletint="#f7f4ee", gloss=.1, feet=False, tip=more)


# ── one piece, neck to hem (slot TOP all over; bits as a top's and a skirt's, `belt` = what goes round her middle) ──
def tidy(m, frm=0, name="belt"): m.B[frm:] = [name if b == "all" else b for b in m.B[frm:]]


def stripe(m, K, y0, y1, half=.11, off=.0035, tint="#ffffff", slot=NONE, cell="plain", rows=12):
    """down the outside of each trouser leg"""
    ys = np.linspace(y0, y1, m.rows(rows) + 1); R = curve(K, ys); was = m.bit
    for s, sg in SIDES: A = [PI / 2 + e * half for e in (-1.1, -1, 1, 1.1)]; O = (-.003, off, off, -.003); m.sheet([[(sg * (cx + (rx + o) * math.sin(a)), y, cz + (rz + o) * math.cos(a)) for a, o in zip(A, O)] for y, (cx, rx, rz, cz) in zip(ys, R)], lambda i, j: (.3 + .1 * j, i / len(ys)), pants_w(s, sg), cell, slot, tint=tint, flip=sg < 0, cut=lambda i, j: "skirthip" if ys[i + 1] >= .90 - 1e-6 else "thigh" if ys[i + 1] >= .50 else "shin")
    m.bit = was


JOG = leg((.60, .098, .092, .104, -.002), (.44, .098, .080, .088, .0), (.25, .097, .070, .077, -.004), (.125, .095, .058, .065, -.006))


@cut_("skirt", "legs")
def joggers(m):          # soft, roomy, a rib at the ankle, two stripes, a string at the waist
    pants(m, JOG, "cotton", fuzz=.3); stripe(m, JOG, .930, .135); waistband(m, .980, .932, r=(.147, .126), cell="rib", fuzz=.3); m.bit = "shin"
    for s, sg in SIDES: m.ring([(.134, .050, .056, -.007), (.130, .054, .060, -.007), (.085, .049, .055, -.007), (.082, .040, .046, -.007)], 14, "rib", SKIRT, leg_w(s), ys=[0] * 4, x0=sg * .095, v=(0, .2), half=False, fuzz=.3)
    m.bit = "band"; sh = Shell([(1.0, .147, .126, 0), (.9, .160, .139, 0)])
    if m.q > .5: [m.tube([sh.at(sg * a, y, .008) for a, y in ((.03, .955), (.10, .925), (.12, .885))], [(.0045, .0045)] * 3, 5, "plain", NONE, hip_w, tint="#f7f3ea") for sg in (1, -1)]
    m.bit = "all"


TRACK_ = [(1.372, .064, .061, -.006), (1.350, .102, .080, -.006), (1.318, .154, .096, -.005), (1.278, .189, .114, -.003), (1.200, .190, .136, .004), (1.120, .178, .152, .010), (1.040, .172, .147, .006), (.960, .174, .150, .002), (.900, .182, .159, 0), (.868, .184, .161, 0)]


@cut_("top")
def tracktop(m):          # the other half of it: a zip to the chin, a stripe down each arm, ribs
    top_body(m, TRACK_, "cotton", fuzz=.3, rows=10); sh = Shell(TRACK_); prof = [(-.046, .014, .014), (-.036, .042, .042), (-.012, .066, .064), (.03, .073, .071), (.10, .070, .070), (.20, .064, .066), (.30, .061, .064), (.385, .059, .062), (.396, .050, .052)]; sleeves(m, "cotton", prof=prof, fuzz=.3, n=14); cuffs(m, "rib", r=.048, y=(.902, .860), bulge=.004, button=False, fuzz=.3); ribhem(m, .882, .836, TRACK_, off=.004, fuzz=.3)
    necktube(m, [(1.424, .062, .060, -.001), (1.430, .071, .069, -.001), (1.405, .078, .075, -.003), (1.372, .083, .076, -.005), (1.346, .102, .080, -.006)], "rib", TOP, v=(0, .3), fuzz=.3); T = np.linspace(.0, .380, m.rows(8) + 1); R = curve(prof, T); m.bit = "sleeves"
    for s, sg in SIDES: m.sheet([[(sg * (.215 + .006 * S(.15, .4, t) + (r[0] + o) * math.sin(PI / 2 + e)), 1.292 - t, .004 * S(.1, .4, t) + (r[1] + o) * math.cos(PI / 2 + e)) for e, o in ((-.24, -.003), (-.22, .0035), (.22, .0035), (.24, -.003))] for t, r in zip(T, R)], lambda i, j: (.3 + .1 * j, i / len(T)), arm_w(s), "plain", NONE, tint="#ffffff", flip=sg < 0)
    m.bit = "bib"; y = np.linspace(1.418, .840, m.rows(10) + 1); zp = Shell([(1.43, .072, .070, -.001), (1.40, .080, .077, -.003), (1.372, .084, .077, -.005)] + TRACK_[1:]); m.sheet([[zp.at(a, b, o) for a, o in ((-.050, -.003), (-.042, .006), (.042, .006), (.050, -.003))] for b in y], lambda i, j: (.5, .5), torso_w, "shine", NONE, kind=METAL, tint="#c8ced6", cut=lambda i, j: "bib" if y[i] > 1.13 else "belly")
    if m.q > .5: m.box(zp.at(0, 1.372, .012), (.012, .030, .006), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "shine", NONE, torso_w, bevel=.002, kind=METAL, tint="#c8ced6")
    m.bit = "all"


@cut_("top", "skirt", "legs")
def jumpsuit(m):          # a mechanic's, but make it lunch: a pointed collar, a zip, pockets, sleeves rolled to the elbow, a belt of its own cloth
    top_body(m, LOOSE, "crepe", rows=11); sh = Shell(LOOSE); short(m, "crepe", [(-.044, .014, .014), (-.036, .040, .040), (-.014, .064, .062), (.022, .073, .071), (.09, .070, .070), (.16, .068, .069), (.200, .067, .069)], rows=8, hem=.034); skin_arms(m, .165); collar(m, sh, "point", "crepe", size=1.10, off=.008); placket(m, sh, 1.345, .975, half=.020, cell="crepe", buttons=6, btn=GOLD)
    K = leg((.60, .100, .098, .108, -.002), (.44, .103, .090, .098, .0), (.25, .104, .090, .098, .0), (.085, .104, .088, .096, -.002)); pants(m, K, "crepe", slot=TOP); m.bit = "shin"
    for s, sg in SIDES: m.ring([(.128, .088, .096, -.002), (.127, .093, .101, -.002), (.074, .093, .101, -.002), (.073, .076, .084, -.002)], 16, "crepe", TOP, leg_w(s), ys=[0] * 4, x0=sg * .104, half=False, tint="#f2eef0")
    m.bit = "belt"; W = [(1.0, .150, .129, .001), (.92, .158, .138, 0)]; m.ring([(.985, .140, .118, 0), (.984, .156, .135, 0), (.936, .160, .139, 0), (.935, .146, .124, 0)], 24, "crepe", TOP, hip_w, ys=[0] * 4, tint="#e2dcde"); o, F = frame(Shell(W), 0, .960, .010)
    for x, y, a, b in ((0, .022, .058, .008), (0, -.022, .058, .008), (-.027, 0, .008, .052), (.027, 0, .008, .052)): m.box(o + F[0] * x + F[1] * y, (a, b, .008), F, "shine", NONE, hip_w, bevel=.002, tint=GOLD, kind=METAL)
    if m.q > .5: m.bit = "belly"; [flap(m, sh, sg * .62, 1.200, .078, .030, .009, "crepe", TOP) for sg in (1, -1)]; [m.button(sh, sg * .62, 1.176, .0065, .009, NONE, GOLD, kind=METAL) for sg in (1, -1)]
    tidy(m); m.bit = "all"


@cut_("top", "skirt", "legs")
def teedress(m):          # one very long T-shirt, to the knee, a pocket, a stripe round the hem
    K = [(1.377, .056, .053, -.006), (1.354, .092, .069, -.006), (1.322, .146, .086, -.005), (1.282, .183, .105, -.003), (1.208, .185, .127, .004), (1.128, .174, .147, .010), (1.044, .172, .148, .005), (.967, .178, .155, .002), (.90, .188, .166, 0), (.862, .193, .172, 0)]; top_body(m, K, "cotton", rows=9, v=(0, .5)); sh = Shell(K); short(m, "cotton", TEE); skin_arms(m, .115); crew(m, cell="rib")
    B = [(.866, .1925, .1715, 0), (.76, .206, .188, 0), (.60, .222, .206, 0), (.436, .236, .220, 0)]; skirt_body(m, B, "cotton", n=26, rows=6, slot=TOP, inner=("plain", TOP), shape=lambda a, y, t: .006 * S(.2, 1, t) * math.cos(8 * a)); m.bit = "skirttop"
    for y in (.500, .478): m.ring([(y, *(curve(B, y) + [.006, .006, 0])), (y - .011, *(curve(B, y - .011) + [.006, .006, 0]))], 26, "plain", NONE, cloth_w, ys=[y, y - .011], tint="#f7f3ea")
    if m.q > .5: m.bit = "belly"; m.sheet([[sh.at(.62 + x * .20, y, -.003 if abs(x) == 1 else .005) for x in (-1, -.95, 0, .95, 1)] for y in (1.215, 1.213, 1.15, 1.125, 1.122)], lambda i, j: (.1 + .1 * j, .2 + .1 * i), torso_w, "cotton", TOP, tint="#ece8ea")
    tidy(m); m.bit = "all"


# ── on her head, in her hand (…B = over the big & bouncy, …A = over the Avigail) ─────────────────
def _ballcap(m, B):          # six panels, a curved brim, a J
    pt, (rx, rz) = brimline(B); K = [(.146, -rx), (.143, -.125), (.126, -.058), (.094, -.016), (.050, .005), (.004, .010), (.000, .002)]; K = K if m.q > .5 else [K[0], K[2], K[4], K[5]]
    turns(m, 26, lambda a, y, d, l: pt(a, y, d, l) if d > -rx * .99 else np.array([0, pole(pt, y) + .008, (pt(0, y)[2] + pt(PI, y)[2]) / 2]), K, "cotton", ACC); th = np.linspace(-.98, .98, m.cols(16) + 1); f = lambda a: max(0, math.cos(a / .98 * PI / 2)) ** .5
    P = [[pt(a, .012, .004 + .120 * t * f(a)) + [0, -.030 * t * f(a) - .070 * t * (a / .98) ** 2 * f(a), 0] for a in th] for t in ((0, .35, .7, .96, 1) if m.q > .5 else (0, 1))]; m.sheet(P, lambda i, j: (.1 + .8 * j / len(th), .10 + .15 * i / (len(P) - 1)), on("Head"), "cotton", ACC, two=True, tint="#e8e4e6")
    if m.q > .5:
        o = pt(0, .066, .003); n = np.array([0, .22, 1.]); n /= np.linalg.norm(n); X = np.array([1., 0, 0]); Y = np.cross(n, X); m.tube([o + X * x * 1.15 + Y * y * 1.15 + n * .005 for x, y in ((-.010, .026), (.020, .026), (.010, .026), (.010, -.012), (.002, -.023), (-.010, -.022), (-.017, -.012))], [(.0052, .0052)] * 7, 6, "plain", NONE, on("Head"), front=n, tint="#f7f3ea"); m.ball([0, pole(pt, .146) + .010, (pt(0, .146)[2] + pt(PI, .146)[2]) / 2], (.010, .006, .010), 7, 3, "cotton", ACC, on("Head"))


def _claw(m, k, at):          # a claw clip as big as a sandwich, a twist of hair caught in it
    q = m.q > .5; c = np.array(at); X, Y, Z = np.array([1., 0, 0]), np.array([0, .94, .34]), np.array([0, .34, -.94]); w = on("Head"); m.ball(c + Z * -.004, (.074 * k, .058 * k, .040 * k), 12, 6, "hair", HAIR, w, up=(0, 1, 0), gloss=.45)
    for sg in (1, -1):
        n = 6 if q else 3
        for i in range(n): x = (i / (n - 1) - .5) * .118 * k; m.tube([c + X * x + Y * sg * (.004) * k + Z * .052 * k, c + X * x + Y * sg * .038 * k + Z * .049 * k, c + X * x * 1.04 + Y * sg * .064 * k + Z * .022 * k, c + X * x * 1.04 + Y * sg * .070 * k + Z * -.012 * k], [(.0085 * k, .006), (.0085 * k, .006), (.0065 * k, .005), (.0015, .0015)], 6, "shine", ACC, w, front=X, gloss=.95)
        m.tube([c + X * x * k + Y * sg * .020 * k + Z * .054 * k for x in (-.066, 0, .066)], [(.010, .007)] * 3, 7, "shine", ACC, w, front=Z, gloss=.95, caps=True)
    m.tube([c + X * x * k + Z * .060 * k for x in (-.070, .070)], [(.008, .008)] * 2, 7, "shine", NONE, w, front=Z, tint=GOLD, kind=METAL, caps=True)


def _bow(m, k, at):          # a wide satin bow at the back of her head, two long tails
    c = np.array(at); w = on("Head"); X, Y, Z = np.array([1., 0, 0]), np.array([0, .97, .24]), np.array([0, .24, -.97]); m.ball(c + Z * .020, (.022 * k, .026 * k, .018), 9, 5, "satin", ACC, w, gloss=.6)
    for sg in (1, -1):
        L = [(.010, .0, .016, .014, .010), (.050, .016, .024, .034, .020), (.095, .018, .016, .044, .024), (.122, .004, .004, .036, .020), (.098, -.018, .004, .028, .014), (.045, -.012, .010, .016, .010), (.010, -.002, .010, .010, .008)]; m.tube([c + X * sg * x * k + Y * y * k + Z * z for x, y, z, a, b in L], [(b * k, a * k) for x, y, z, a, b in L], 9, "satin", ACC, w, front=Y, gloss=.6, caps=True)
        m.sheet([[c + X * (sg * x + e * wd) * k + np.array([0, -y * k, 0]) + Z * z for e in (-1, 0, 1)] for x, y, z, wd in ((.010, .010, .014, .012), (.026, .075, .024, .021), (.040, .150, .026, .027), (.048, .205 + .012 * sg, .020, .028))], lambda i, j: (.2 + .3 * j, i / 3), lambda p: head_w(p), "satin", ACC, gloss=.6, two=True)


BACK, BACKB, BACKA = (0, HC[1] + .055, -.212), (0, HC[1] + .055, -.272), (0, HC[1] + .005, -.292)
for _n, _f in {"ballcap": lambda m: _ballcap(m, False), "ballcapB": lambda m: _ballcap(m, True), "claw": lambda m: _claw(m, 1.0, BACK), "clawB": lambda m: _claw(m, 1.1, BACKB), "clawA": lambda m: _claw(m, 1.0, BACKA), "hairbow": lambda m: _bow(m, 1.0, BACK), "hairbowB": lambda m: _bow(m, 1.1, BACKB), "hairbowA": lambda m: _bow(m, 1.0, BACKA)}.items(): SHAPES[_n] = _f; BARE[_n] = ()


@cut_("acc")
def tote(m):          # canvas, two long handles, a challah and something green looking out of it
    w = on("HangL"); o = np.array([.236, .590, .004]); X, Y, Z = np.array([0, 0, -1.]), UP, np.array([1., 0, 0]); m.box(o, (.270, .270, .070), (X, Y, Z), "wool", ACC, w, bevel=.018, uvs=(0, 0, .8, .8)); m.box(o + Y * -.105, (.276, .062, .076), (X, Y, Z), "leather", NONE, w, bevel=.012, tint="#8a5a3a", gloss=.4)
    for z in (.028, -.028): m.tube([o + X * x + Y * y + Z * z * k for x, y, k in ((-.070, .070, 1.3), (-.066, .135, 1), (-.040, .195, .6), (0, .226, .3), (.040, .195, .6), (.066, .135, 1), (.070, .070, 1.3))], [(.011, .004)] * 7, 6, "leather", NONE, w, front=Z, tint="#8a5a3a", gloss=.4)
    if m.q > .5:
        for i, (x, y) in enumerate(((-.075, .150), (-.050, .178), (-.022, .162))): m.ball(o + X * x + Y * y, (.024, .026, .022), 8, 5, "plain", NONE, w, tint=("#c9803a", "#d8944a", "#b86f2e")[i], gloss=.5)
        for x, h in ((.045, .075), (.062, .100), (.082, .070)): m.tube([o + X * x + Y * .12, o + X * (x + .006) + Y * (.12 + h * .6), o + X * (x + .016) + Y * (.12 + h)], [(.007, .007), (.010, .006), (.001, .001)], 5, "plain", NONE, w, front=Z, tint="#6fae4e")
        m.box(o + Z * .036 + Y * .020, (.110, .080, .003), (X, Y, Z), "plain", NONE, w, bevel=.001, tint="#f7f3ea"); plate(m, o + Z * .0375 + Y * .020, (X, Y, Z), disc(.027, 14), .002, "plain", NONE, w, "#e0574f", CLOTH)


# ── JFK: Maison de Gelt ──────────────────────────────────────────────────────────────────────────
@cut_("top", "skirt", "legs")
def plisse(m):          # liquid metal in a hundred little pleats: a bell of a tunic over trousers that move like water
    per = 18; pl = lambda d: (lambda a, y, t: d * (S(.0, .25, t) if d > .004 else 1) * (((abs(a) / PI * per) % 1) - .5)); th = np.linspace(-PI, PI, per * 4 + 1) if m.q > .7 else None; K = [(1.420, .062, .060, -.001), (1.400, .072, .069, -.003), (1.366, .086, .075, -.006), (1.340, .128, .086, -.006), (1.306, .176, .102, -.004), (1.250, .188, .122, .000), (1.150, .184, .148, .008), (1.040, .186, .160, .006), (.930, .206, .182, 0), (.800, .240, .218, 0)]; ys = np.linspace(1.420, .800, m.rows(12) + 1)
    m.ring(K, 24, "satin", TOP, torso_w, ys=ys, th=th, shape=pl(.012) if th is not None else None, kind=METAL, gloss=.4, cut=lambda i, j: "collar" if ys[i] > 1.365 else "bib" if ys[i] > 1.13 else "belly"); P = m.bit; m.bit = "belly"; m.ring([(.800, .238, .216, 0), (.815, .20, .18, 0), (.835, .15, .13, 0)], 24, "plain", TOP, torso_w, ys=[0] * 3, tint="#7a7078")
    bell = [(-.052, .014, .014), (-.042, .042, .042), (-.012, .066, .064), (.03, .070, .069), (.12, .066, .068), (.22, .074, .080), (.32, .094, .104), (.395, .112, .124)]; sleeves(m, "satin", prof=bell, n=26, rows=10, kind=METAL, gloss=.4, shape=None); m.bit = "sleeves"
    for s, sg in SIDES: at = lambda q: (sg * .221, 1.292 - q, .004); m.tube([at(.395), at(.380), at(.350)], [(.112, .124), (.090, .100), (.030, .032)], 16, "plain", TOP, arm_w(s), half=True, tint="#7a7078", flip=True)
    skin_arms(m, .33); W = leg((.60, .106, .106, .116, -.002), (.44, .114, .114, .124, .0), (.25, .122, .124, .134, .004), (.040, .128, .136, .146, .010)); pants(m, W, "satin", slot=TOP, n=28 if m.q > .7 else 18, gloss=.4, kind=METAL, shape=(lambda a, y, t: .007 * S(.2, .5, t) * math.cos(14 * a)) if m.q > .7 else None); tidy(m); m.bit = "all"


@cut_("top", "skirt", "legs")
def suit(m):          # shoulders that enter the room first, a nipped waist, two rows of gold, trousers you could cut a kugel on
    import uniforms as U; i0 = len(m.B); K = [(1.374, .084, .080, -.006), (1.352, .140, .102, -.006), (1.330, .196, .112, -.005), (1.290, .214, .126, -.003), (1.205, .200, .144, .005), (1.125, .178, .153, .011), (1.030, .160, .139, .006), (.960, .172, .150, .002), (.88, .200, .180, 0), (.785, .224, .204, 0)]; U.jacket(m, TOP, v=1.10, wide=.118, cell="crepe", gloss=.30, pad=.034, buttons=(1.052, .985, .915), two=.24, K=K, rows=10, collar_w=.092, lap_cell="satin", lap_gloss=.7); m.marks = None; tidy(m, i0, "jack"); i1 = len(m.B); m.bit = "collar"; U.shirt(m, 1.10, "bow", "#fdf6ea", gloss=.6, cuff=False, buttons=0); m.B[i1:] = ["bib"] * (len(m.B) - i1)
    crease = lambda a, y, t: .014 * S(.86, .70, y) * (max(0, 1 - abs(a) / .30) + .8 * max(0, 1 - (PI - abs(a)) / .30)); pants(m, WIDE, "crepe", slot=TOP, n=24, gloss=.30, shape=crease); m.bit = "all"


@cut_("top", "skirt", "legs")
def gown(m):          # for a gala: sleeves like two clouds, a high neck, a small waist, a skirt that needs its own chair
    K = [(1.377, .058, .055, -.006), (1.354, .092, .069, -.006), (1.324, .143, .085, -.005), (1.282, .178, .102, -.003), (1.208, .175, .119, .004), (1.128, .152, .133, .013), (1.044, .139, .120, .006), (.985, .146, .125, .002), (.955, .150, .129, 0)]; top_body(m, K, "satin", gloss=.7, rows=10); sh = Shell(K); m.bit = "sleeves"
    puff = [(-.110, .016, .016), (-.098, .062, .058), (-.060, .118, .108), (.000, .156, .142), (.060, .162, .148), (.120, .142, .130), (.165, .096, .092), (.195, .060, .062), (.215, .050, .052)]; T = np.array([p[0] for p in puff]) if m.q < .7 else np.linspace(-.110, .215, 15); R = curve(puff, T)
    for s, sg in SIDES:
        n = m.cols(26); th = np.linspace(-PI, PI, n + 1); aw = arm_w(s); m.sheet([[(sg * (.236 + .030 * S(.20, -.02, t)) + sg * (r[0] * (1 + .055 * math.cos(9 * a) * S(.24, .06, abs(t - .04)))) * math.sin(a) * sg, 1.292 - t, (r[1] * (1 + .055 * math.cos(9 * a) * S(.24, .06, abs(t - .04)))) * math.cos(a)) for a in th] for t, r in zip(T, R)], lambda i, j: (abs(th[j]) / PI, i / (len(T) - 1)), aw, "satin", TOP, gloss=.7, wrap=True)
        q = [(.205, .049, .051), (.26, .050, .053), (.34, .046, .049), (.420, .040, .043), (.428, .034, .037)]; m.tube([(sg * .221, 1.292 - t, .004) for t, _, _ in q], [(a, b) for _, a, b in q], 12, "satin", TOP, aw, half=True, gloss=.7)
        if m.q > .5: [m.ball((sg * .221, 1.292 - t, -.050 + .004 * i), (.007, .007, .006), 6, 3, "shine", NONE, aw, tint="#fdf6ea", gloss=.9) for i, t in enumerate((.30, .335, .37, .405))]
    necktube(m, [(1.420, .062, .060, -.002), (1.424, .069, .067, -.002), (1.396, .075, .072, -.004), (1.362, .087, .077, -.006), (1.346, .104, .080, -.006)], "satin", TOP, gloss=.7)
    B = [(.960, .149, .128, 0), (.92, .164, .144, 0), (.86, .194, .174, 0), (.72, .222, .206, 0), (.55, .256, .242, 0), (.36, .298, .286, 0), (.105, .352, .342, 0)]; skirt_body(m, B, "satin", n=44, rows=12, slot=TOP, gloss=.7, shape=lambda a, y, t: .030 * S(.10, 1, t) * math.cos(9 * a + .8 * math.sin(2 * t))); m.bit = "belt"; m.ring([(.985, .140, .119, 0), (.984, .152, .131, 0), (.945, .156, .135, 0), (.944, .140, .118, 0)], 24, "velour", NONE, hip_w, ys=[0] * 4, tint="#2a1626", fuzz=.6); tidy(m); m.bit = "all"


@cut_("outer", "skirt")
def cape(m):          # a coat that is also a sculpture: a collar like a folded page, a panel that falls from her shoulders behind, one gold clasp
    K = [(1.372, .072, .068, -.006), (1.350, .116, .088, -.006), (1.318, .170, .106, -.005), (1.278, .200, .124, -.002), (1.205, .202, .144, .004), (1.125, .186, .158, .010), (1.044, .176, .151, .006), (.985, .180, .155, .002), (.90, .206, .182, 0), (.80, .232, .210, 0), (.65, .262, .242, 0), (.50, .282, .262, 0), (.365, .280, .260, 0)]; op = vee(1.36, 1.26, .22); sh = Shell(K); coat_body(m, K, "crepe", op, gloss=.35, rows=13, lining="#c9a227"); sleeves(m, "crepe", OUTER, grow=.016, gloss=.35, n=14); cuffs(m, "satin", OUTER, r=.072, y=(.965, .858), bulge=.010, button=False, bit="all", gloss=.8, n=14)
    m.sheet([[sh.at(a, y, o) for a, o in ((.0, .001), (.16, .006), (.20, .006), (.21, -.004))] for y in [1.19] + ys_of(m, K, 13, 1.19)], lambda i, j: (j / 3, i / 12), torso_w, "crepe", OUTER, gloss=.35); n = 14 if m.q > .7 else 8 if m.q > .5 else 5
    for sg in (1, -1):          # (a low stand at her neck: her hair falls over the sides of it)
        P = [[sh.at(sg * a, y, o) for a in np.linspace(.24, PI, n + 1)] for y, o in ((1.392, .004), (1.394, .012), (1.352, .014), (1.340, -.002))]; m.sheet(P, lambda i, j: (j / n, .1 + .1 * i), torso_w, "satin", OUTER, gloss=.8, flip=sg < 0, two=True)
    Y = [y for y in np.linspace(1.330, .930, m.rows(9) + 1)]; L = lambda y: np.interp(y, [.93, 1.06, 1.20, 1.33], [.62, .02, -.42, -.80]); R = lambda y: np.interp(y, [.93, 1.06, 1.20, 1.33], [.72, .86, .96, .92]); X = (0, .04, .35, .7, .95, 1)          # (one enormous fold, from one shoulder across to the other hip, like the corner of a page)
    m.sheet([[sh.at(L(y) + (R(y) - L(y)) * x, y, (.004, .044, .034, .022, .014, -.002)[k] * (.35 + .65 * S(.93, 1.05, y)) + .004) for k, x in enumerate(X)] for y in Y], lambda i, j: (.1 + .8 * j / 5, i / len(Y)), torso_w, "satin", OUTER, gloss=.85, tint="#efe6da"); m.sheet([[sh.at(L(y) + d, y, .046 * (.35 + .65 * S(.93, 1.05, y)) + o) for d, o in ((-.012, -.006), (.000, .003), (.030, .002))] for y in Y], lambda i, j: (.5, .5), torso_w, "shine", NONE, tint=GOLD, kind=METAL)
    th = np.linspace(-1.30, 1.30, m.cols(16) + 1); Y = [1.335] + ys_of(m, K, 13, 1.335); fold = lambda a, t: .012 * S(.05, .6, t) * math.cos(9 * a); m.sheet([[sh.at(PI + a * (1 - .10 * S(.9, .0, (1.335 - y) / .95)), y, .012 + .050 * S(1.33, 1.0, y) + fold(a, (1.335 - y) / .95)) for a in th] for y in Y], lambda i, j: (j / (len(th) - 1), i / (len(Y) - 1)), torso_w, "satin", OUTER, gloss=.8, two=True, tint="#f2eaf0")
    o, F = frame(sh, .66, .955, .020); plate(m, o, F, disc(.030, 14), .008, tint=GOLD, kind=METAL, dome=.010)


@cut_("outer")
def sequins(m):          # a blazer made of light, a size too big, worn over anything
    K = [(y, a - .004, b - .004, c) for y, a, b, c in BIG[:9]] + [(.815, .212, .190, 0)]; sh = Shell(K); op = vee(1.36, 1.06, .46); m.marks = [1.350, 1.318, 1.06]; coat_body(m, K, "sequin", op, gloss=.95, rows=10, n=26, lining="#2a1626"); arms(m, "sequin", gloss=.95, pad=.014, wide=.004); rever(m, sh, op, 1.358, 1.05, wide=.092, cell="satin", gloss=.8, collar_w=.080, tint="#5a4a5e"); edge(m, sh, K, 10, 1.045, .12, "satin", .8, 0, tint="#5a4a5e"); m.marks = None


def _sculpt(m):          # glasses by an architect: one circle, one square, gold, and no two people agree why
    q = m.q > .5; k = m.cols(20); X = .080; z = lambda x: .0066 + .2024 + .024 - 1.05 * x * x; w = on("Head")
    for sg, (W, H, e, up), tint in ((1, (.078, .078, 1.0, .006), (.95, .52, .70)), (-1, (.066, .062, .34, .0), (.38, .72, .78))):
        sq = lambda a: math.copysign(abs(a) ** e, a); th = np.linspace(-PI, PI, k + 1); pt = lambda f, t, d: np.array([sg * X + f * W * sq(math.sin(t)), HC[1] + up + f * H * sq(math.cos(t)), z(sg * X + f * W * sq(math.sin(t))) + d])
        m.sheet([[pt(f, t, d) for t in th] for f, d in ((0, .012), (.55, .009), (.88, .003))], lambda i, j: (.5, .5), w, "plain", NONE, tint=lambda i, j: tuple(c * (.72 - .22 * i / 2 * math.cos(th[j])) for c in tint), gloss=1.0, wrap=True, flip=True); m.sheet([[pt(f, t, d) for t in th] for f, d in ((.86, .001), (.88, .014), (1.05, .016), (1.10, .002), (1.05, -.012))], lambda i, j: (j / k, i / 4), w, "shine", ACC, kind=METAL, gloss=.9, wrap=True, flip=True)
        R = [np.array([sg * (X + W * 1.0), HC[1] + .017, z(X + W) - .002])] + [np.array([sg * math.sin(a) * r_, HC[1] + .017, .0066 + math.cos(a) * r_]) for a, r_ in ((.88, .240), (1.10, .238), (1.38, .214))]; m.tube(R, [(.0052, .012)] * 4, 5, "shine", ACC, w, front=(0, 1, 0), kind=METAL)
    m.tube([(x, HC[1] + .022 + y, z(0) + .008) for x, y in ((-.022, 0), (-.008, .010), (.008, .010), (.022, 0))], [(.006, .006)] * 4, 5, "shine", ACC, w, front=(0, 1, 0), kind=METAL)
SHAPES["sculpt"] = _sculpt; BARE["sculpt"] = ()


@cut_("shoes")
def geltboots(m):          # to the knee, patent; each heel is a stack of chocolate money
    st = [(-.082, .046, .108), (-.040, .047, .106), (.0, .046, .096), (.05, .046, .080), (.10, .048, .068), (.15, .044, .058), (.205, .032, .050)]
    def more(s, sg, x, w):
        L = leg_w(s); m.ring([(.372, .046, .053, -.004), (.376, .062, .069, -.004), (.366, .065, .072, -.004), (.30, .064, .071, -.005), (.20, .054, .060, -.008), (.13, .046, .053, -.008), (.085, .046, .060, -.004)], 16, "leather", SHOES, L, rows=8, x0=x, half=False, gloss=.95, u=(.2, .8), v=(.2, .8)); m.ring([(.373, .047, .054, -.004), (.350, .040, .046, -.004)], 16, "plain", NONE, L, ys=[.373, .350], x0=x, tint="#b98a1e", th=np.linspace(PI, -PI, m.cols(16) + 1))
        for i in range(4 if m.q > .5 else 2): h = .0125 if m.q > .5 else .025; y = h * i; r = .046 + .003 * (i % 2); m.tube([(x + .003 * (-1) ** i, y + d, -.050 - .002 * (i % 2)) for d in (.0004, .0008, h - .0012, h - .0008)], [(.002, .002), (r, r), (r, r), (.002, .002)][::1], 14, "shine", NONE, w, front=(0, 0, 1), tint=GOLD, kind=METAL)
    shoe_(m, "shoe", st, [(-.09, .052), (-.02, .050), (.02, .030), (.06, .016), (.21, .014)], solew=.003, soletint="#1a1418", gloss=.95, feet=False, tip=more, toe=.085)


# ── LAKEWOOD: Simcha's ───────────────────────────────────────────────────────────────────────────
@cut_("top")
def vest(m):          # a cable sweater vest over a white blouse: the collar out, the cuffs out
    K = [(y, a + .002, b + .002, c) for y, a, b, c in JUMPER]; i0 = len(m.P); top_body(m, [(y, a - .012, b - .012, c) for y, a, b, c in K[:5]], "cotton", rows=5); full = [(-.052, .014, .014), (-.044, .040, .040), (-.014, .066, .064), (.03, .070, .069), (.12, .062, .064), (.24, .060, .064), (.34, .063, .068), (.392, .050, .053)]; sleeves(m, "cotton", prof=full, n=14, rows=10); cuffs(m, r=.045, y=(.900, .862)); collar(m, Shell(K), "round", off=.012, size=1.08, top=1.378); dye(m, i0, NONE, "#fbfaf6", TOP)
    op = vee(1.36, 1.235, .30); ys = np.linspace(1.345, .862, m.rows(10) + 1); th = lambda y: np.linspace(op(y), 2 * PI - op(y), m.cols(24) + 1); sh = Shell(K); P = [[np.array(sh.at(a, y, 0)) * [1 - .10 * S(1.27, 1.33, y), 1, 1] for a in th(y)] for y in ys]; m.sheet(P, lambda i, j: (min(th(ys[i])[j], 2 * PI - th(ys[i])[j]) / PI, i / (len(ys) - 1)), torso_w, "knit", TOP, fuzz=.3, cut=lambda i, j: "back" if abs(j / m.cols(24) - .5) < .30 else "bib" if ys[i] > 1.13 else "belly")
    m.bit = "bib"; E = [y for y in ys if y > 1.236] + [1.234]
    for sg in (1, -1): m.sheet([[np.array(sh.at(sg * (op(y) + e / max(.09, abs(sh.raw(.5, y)[0]) / .5)), y, o)) * [1 - .10 * S(1.27, 1.33, y), 1, 1] for e, o in ((-.004, -.004), (-.002, .006), (.012, .007), (.015, -.002))] for y in E], lambda i, j: (.1 * j / 3, i / len(E)), torso_w, "rib", TOP, flip=sg < 0, fuzz=.3, tint="#e6e2e8")
    ribhem(m, .885, .835, K, off=.011, fuzz=.3); m.bit = "all"


@cut_("top")
def peplum(m):          # a wide lace collar, a sleeve that gathers at the wrist, a soft flounce over the waistband
    K = IN[:7] + [(.985, .148, .127, .002), (.962, .150, .129, 0)]; top_body(m, K, "crepe", rows=10); sh = Shell(K); full = [(-.054, .014, .014), (-.046, .044, .044), (-.018, .072, .070), (.02, .077, .075), (.10, .064, .066), (.22, .060, .064), (.32, .068, .074), (.375, .070, .076), (.396, .050, .052)]; sleeves(m, "crepe", prof=full, n=14, rows=11); cuffs(m, "crepe", r=.043, y=(.896, .860)); collar(m, sh, "wide", "cotton", NONE, off=.009, tint="#fdfbf5", size=1.12)
    if m.q > .5:          # (its scalloped edge)
        for sg in (1, -1):
            for i in range(9): f = (i + .5) / 9; a = sg * (.14 + 2.9 * f); y = 1.372 - (.080 + .045 * S(.45, .06, f)) * 1.12; m.ball(sh.at(a, y - .002, .013), (.017, .012, .004), 7, 3, "plain", NONE, torso_w, up=UP, tint="#fdfbf5")
    f = lambda a, y, t: .020 * S(.05, 1, t) * math.cos(9 * a); m.bit = "hem"; B = [(.968, .149, .128, 0), (.93, .172, .151, 0), (.88, .204, .184, 0), (.808, .236, .218, 0)]; P = m.ring(B, 36, "crepe", TOP, torso_w, rows=5, shape=f); H = P[-1]; m.sheet([H, H * [.90, 1, .90] + [0, .020, 0], H * [.70, 1, .70] + [0, .060, 0]], lambda i, j: (.5, .5), torso_w, "plain", TOP, wrap=True, tint="#8f8a94")
    m.bit = "belt"; m.ring([(.984, .140, .119, 0), (.983, .157, .136, 0), (.946, .163, .142, 0), (.945, .142, .121, 0)], 24, "satin", TOP, torso_w, ys=[0] * 4, gloss=.5, tint="#d8d2da"); m.bit = "all"


@cut_("skirt")
def tiered(m):          # three tiers, each gathered into the next, a line of lace at every seam
    K = [(.952, .146, .125, 0), (.915, .162, .141, 0), (.86, .186, .163, 0), (.74, .204, .184, 0), (.55, .232, .214, 0), (.40, .256, .238, 0), (.215, .286, .266, 0)]; R = 12; g = lambda a, y, t: (lambda k: .020 * k + .008 * k * math.cos(16 * a + 5 * math.floor(min(.999, t) * 3)))((t * 3) ** 2.2 if t < .333 else (t * 3) % 1 if t < .999 else 1); skirt_body(m, K, "cotton", n=48 if m.q > .7 else 30, rows=R, shape=g); waistband(m); m.bit = "skirttop"
    if m.q > .5:
        for t in (1 / 3, 2 / 3, 1): y = .952 - .737 * t; q = lambda a, yy, _: g(a, yy, min(t - .002, (.952 - yy) / .737)); m.bit = "skirt" if y < .40 else "skirttop"; m.ring([(yy, *(curve(K, yy) + [o, o, 0])) for yy, o in ((y + .016, .001), (y + .015, .0035), (y + .003, .0035), (y + .002, .000))], 48, "cotton", NONE, cloth_w, ys=[0] * 4, shape=q, tint="#fdfbf5")
    m.bit = "all"


@cut_("top", "skirt")
def shirtdress(m):          # long sleeves, a proper collar, buttons all the way down, a belt, well below the knee
    K = TORSO[:6] + [(1.044, .142, .122, .006), (.985, .150, .129, .002), (.955, .152, .131, 0)]; top_body(m, K, "cotton", rows=10); sh = Shell(K); sleeves(m, "cotton", grow=.004); cuffs(m, r=.050, y=(.922, .860), bulge=.005); collar(m, sh, "point", size=1.10); placket(m, sh, 1.350, .985, half=.019, buttons=5)
    B = [(.960, .151, .130, 0), (.92, .162, .141, 0), (.86, .186, .164, 0), (.75, .204, .184, 0), (.60, .226, .208, 0), (.44, .252, .234, 0), (.240, .284, .266, 0)]; f = lambda a, y, t: .013 * S(.12, 1, t) * math.cos(9 * a); skirt_body(m, B, "cotton", n=36, slot=TOP, shape=f); sk = Shell(B); ys = np.array([.935, .86, .76, .66, .56, .46, .397, .32, .245]); m.sheet([[sk.at(e / max(.05, abs(sk.raw(.1, y)[0]) / .1), y, o + f(0, y, (.96 - y) / .72)) for e, o in ((-.022, -.003), (-.020, .005), (.020, .005), (.022, -.003))] for y in ys], lambda i, j: (.1 + .1 * j, i / 8), cloth_w, "cotton", TOP, tint="#eeeaec", cut=lambda i, j: "skirt" if ys[i] < .40 else "skirthip" if ys[i] > .90 else "skirttop")
    if m.q > .5:
        for y in (.87, .78, .69, .60, .51, .42, .33): m.bit = "skirt" if y < .40 else "skirttop"; m.button(sk, 0, y, .0075, .006 + f(0, y, (.96 - y) / .72), NONE, CREAM, w=cloth_w)
    m.bit = "belt"; m.ring([(.985, .140, .119, 0), (.984, .154, .133, 0), (.944, .158, .137, 0), (.943, .142, .120, 0)], 24, "leather", NONE, hip_w, ys=[0] * 4, tint="#8a5a3a", gloss=.45, v=(.3, .6)); o, F = frame(Shell([(1.0, .150, .129, 0), (.92, .158, .137, 0)]), 0, .964, .008); plate(m, o, F, disc(.026, 14), .007, tint=GOLD, kind=METAL); tidy(m); m.bit = "all"


@cut_("outer", "skirt", "top")
def shawl(m):          # the plain long wrap that hangs on a hook by the door for whoever wants it: loose, soft, closed, its two ends laid over her shoulders
    K = [(y, a, b, c) for y, a, b, c in COAT[:-2]] + [(.50, .262, .243, 0), (.36, .286, .267, 0), (.262, .300, .280, 0)]; sh = Shell(K); coat_body(m, K, "crepe", vee(1.362, 1.30, .22), fuzz=.35, lining="#6d7a90", rows=15, shape=lambda a, y, t: .012 * S(.3, 1, t) * math.cos(7 * a)); wide = [(-.054, .016, .016), (-.044, .050, .048), (-.012, .074, .072), (.04, .080, .078), (.14, .074, .076), (.26, .074, .078), (.36, .078, .084), (.402, .080, .086), (.404, .060, .064)]; sleeves(m, "crepe", OUTER, prof=wide, fuzz=.35, n=14, bit="all")
    closing(m, [(y, a - .004, b - .004, c) for y, a, b, c in K[-3:]], ((.337, .070), (.352, .14), (.358, 9)), torso_w, "#6d7a90")          # (it needs no petti)
    w = lambda p: band(p[1], [(1.42, "Neck"), (1.35, "Chest")]) if p[1] > 1.13 else torso_w(p); n = m.cols(20); th = np.linspace(-PI, PI, n + 1); m.tube([(.122 * math.sin(a), 1.360 - .026 * math.cos(a), -.004 + .110 * math.cos(a)) for a in th], [(.034, .024)] * (n + 1), 9, "crepe", OUTER, w, front=(0, 1, 0), fuzz=.5, tint="#eef1f6")
    for sg in (1, -1): Y = [y for y in [1.335, 1.27] + ys_of(m, K, 15, 1.24) if y > .93]; m.sheet([[sh.at(sg * (.34 + e * .30), y, .010 + .008 * math.cos(e * 5)) for e in (-1, -.5, 0, .5, 1)] for y in Y], lambda i, j: (.1 + .2 * j, i / len(Y)), torso_w, "crepe", OUTER, fuzz=.5, two=True, tint="#eef1f6", flip=sg < 0)


@cut_("skirt")
def printmidi(m):          # flowers all over, loose folds, well below the knee
    K = [(.952, .145, .124, 0), (.91, .160, .139, 0), (.84, .186, .163, 0), (.72, .206, .187, 0), (.56, .228, .210, 0), (.40, .250, .232, 0), (.235, .272, .254, 0)]; skirt_body(m, K, "floral", n=40, rows=9, shape=lambda a, y, t: .012 * S(.15, 1, t) * math.cos(9 * a + math.sin(2 * t))); waistband(m)


@cut_("top", "skirt")
def sundress(m):          # a summer dress: short full sleeves, a square of buttons, a tied waist, flowers to the middle of her shins
    K = TORSO[:6] + [(1.044, .142, .122, .006), (.985, .150, .129, .002), (.955, .152, .131, 0)]; top_body(m, K, "floral", rows=10); sh = Shell(K); short(m, "floral", [(-.052, .014, .014), (-.044, .044, .044), (-.014, .074, .072), (.030, .086, .084), (.085, .084, .083), (.128, .066, .068), (.140, .058, .060)], rows=8, v=(0, .4)); skin_arms(m, .110); crew(m, cell="cotton")
    if m.q > .5: m.bit = "bib"; [m.button(sh, 0, y, .0075, .003, NONE, CREAM) for y in (1.31, 1.265, 1.22, 1.175)]
    B = [(.960, .151, .130, 0), (.92, .164, .143, 0), (.86, .190, .168, 0), (.74, .212, .192, 0), (.58, .238, .220, 0), (.42, .264, .246, 0), (.250, .292, .274, 0)]; skirt_body(m, B, "floral", n=40, rows=9, slot=TOP, shape=lambda a, y, t: .016 * S(.10, 1, t) * math.cos(10 * a)); m.bit = "belt"; m.ring([(.985, .140, .119, 0), (.984, .155, .134, 0), (.940, .159, .138, 0), (.939, .142, .120, 0)], 24, "cotton", TOP, hip_w, ys=[0] * 4, tint="#d9d2d8"); tidy(m); m.bit = "all"


MUST = [(1.372, .086, .080, -.006), (1.350, .134, .102, -.006), (1.318, .186, .118, -.005), (1.278, .212, .132, -.002), (1.205, .212, .149, .004), (1.125, .204, .164, .009), (1.044, .202, .165, .006), (.985, .205, .168, .002), (.90, .216, .184, 0), (.80, .230, .202, 0), (.65, .254, .230, 0), (.50, .282, .259, 0), (.365, .312, .291, 0)]
@cut_("outer", "top")
def mustard(m):          # somebody else's, handed over: an old lady's mustard coat, wide, in thick wool; velvet collar turned up, velvet flaps and cuffs, four big dark red buttons, a wine-colored lining. A size too big for her: its sleeves reach over half her hands. wardrobe.js: as `wool`
    K, VEL = MUST, "#a8701a"; sh = Shell(K); op = vee(1.365, 1.255, .42); m.marks = [1.350, 1.318, 1.255] + ([.88, .80, .72, .64, .57, .50, .44] if m.q > .5 else []); P = coat_body(m, K, "wool", op, fuzz=.45, rows=11, n=26 if m.q > .7 else 22 / m.q if m.q > .5 else 24, hem=False, shape=lambda a, y, t: .010 * S(.45, 1, t) * math.cos(7 * a)); g = .018
    U, iw = inside(P, coat_ys(m, K, 11), torso_w, ((.365, 0), (.384, .024), (.392, .080))); m.sheet(U, lambda i, j: (.5, .5), iw, "silk", NONE, tint="#5a2130", gloss=.3)          # (flatter than the others' lining: she sits down on the kerb in it)
    sleeves(m, "wool", OUTER, prof=[(-.044, .014, .014), (-.036, .040, .038), (-.014, .064, .062), (.022, .074, .071), (.09, .070, .069), (.16, .064, .065), (.24, .061, .063), (.32, .060, .062), (.45, .060, .062)], grow=g - .010, fuzz=.45, n=12, rows=9, bit="all")
    for s, sg in SIDES:          # (deep, turned back; one looks into them a little)
        Y = [(.870, .062), (.867, .074), (.832, .077), (.790, .077), (.785, .070), (.812, .056)]; Y = Y if m.q > .7 else Y[1:]; m.tube([(sg * .221, y, .004) for y, _ in Y], [(r, r * 1.03) for _, r in Y], 13, "velour", NONE, arm_w(s), half=True, v=(.1, .4), tint=lambda i, j, n=len(Y): rgb("#5a2130") if i == n - 1 else rgb(VEL), fuzz=.5)
    ys = [1.262] + ys_of(m, K, 11, 1.250); m.sheet([[sh.at(a, y, o) for a, o in ((-.06, .001), (.00, .006), (.20, .007), (.215, -.004))] for y in ys], lambda i, j: (j / 3, i / 12), torso_w, "wool", OUTER, fuzz=.45)          # (the front that lies over the other one)
    for y in (1.205, 1.055, .905, .755):
        p, n = np.array(sh.at(.085, y, .009)), sh.normal(.085, y); m.ball(p, (.0285, .010, .0285), 10 if m.q > .7 else 18, 3 if m.q > .7 else 4, "shine", NONE, torso_w, up=n, tint="#8c3020", gloss=.5)
        if m.q > .5: m.ball(p + n * .0080, (.0190, .0032, .0190), 8 / m.q, 2, "shine", NONE, torso_w, up=n, tint="#5e1f16", gloss=.4)
    for sg in (1, -1): flap(m, sh, sg * .74, .862, .128, .058, .011, "velour", slot=NONE, tint=VEL, fuzz=.5)
    k = m.cols(18); A = np.linspace(.40, 2 * PI - .40, k + 1); w = lambda p: band(p[1], [(1.42, "Neck"), (1.35, "Chest")]) if p[1] > 1.30 else torso_w(p); P = []          # (up, folded over; open at her throat, lower behind, where her hair is)
    for r, up, out in ((.090, .000, 0), (.098, .62, 0), (.110, 1.0, 0), (.124, 1.02, 0), (.140, .50, .004), (.158, -.34, .010), (.150, -.52, .006)):
        P.append([np.array([math.sin(a) * (r + out) * 1.10, 1.347 + up * (.040 + .014 * S(-.2, .5, -abs(math.cos(a)) + .5)) - .030 * S(.2, 1, math.cos(a)) - .006 * S(-.4, -1, math.cos(a)), -.006 + math.cos(a) * (r + out) * (.92 + .18 * S(0, 1, math.cos(a)))]) for a in A])
    m.sheet(P, lambda i, j: (.1 + .8 * abs(j / k * 2 - 1), .1 + .06 * i), w, "velour", NONE, tint=lambda i, j: rgb("#5a2130") if i == 0 else rgb(VEL), fuzz=.5)
