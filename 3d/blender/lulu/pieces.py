"""EVERY SHAPE LULU WEARS, one function each (metres, her rest pose), and the body under it. Which piece of the shops has which shape: features/lulu/wardrobe.js.
    python3 3d/blender/lulu/pieces.py [--only cable,puffer]      -> 3d/assets/lulu/<shape>.bin (two levels: middle, far) + <shape>.near.bin (close up: the closet, a mirror, a face to talk to) + base.glb (her skeleton and clips)
Needs: numpy, Pillow, bpy (its ray caster, for the soft shade between things)."""
import math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from body import *
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "assets", "lulu")); SIDES = (("L", 1), ("R", -1)); GOLD, CREAM, WHITE, INK = "#f2c14e", "#f5ecd8", "#ffffff", "#2b2329"
TORSO = [(1.377, .056, .053, -.006), (1.354, .090, .067, -.006), (1.324, .141, .083, -.005), (1.282, .176, .100, -.003), (1.208, .173, .117, .004), (1.128, .149, .130, .014), (1.044, .134, .115, .006), (.967, .138, .118, 0), (.902, .160, .137, 0), (.838, .183, .160, 0)]
IN = TORSO[:6] + [(1.044, .137, .118, .006), (.985, .147, .126, .002), (.952, .138, .117, 0), (.925, .134, .113, 0), (.850, .140, .120, 0)]          # tucked: a little blouse over the waistband, then in, and a hand further down inside the skirt (it is pulled out of there when she bends: no gap at her back)
SKIRT_A = [(.952, .144, .122, 0), (.925, .152, .130, 0), (.86, .182, .158, 0), (.75, .199, .178, 0), (.60, .218, .200, 0), (.44, .243, .224, 0), (.27, .272, .251, 0)]
HC, HR = np.array([0, 1.594, .0066]), np.array([.209, .218, .2024])
SHAPES = {}
def shape(f): SHAPES[f.__name__.rstrip("_")] = f; return f


# ── tops ─────────────────────────────────────────────────────────────────────────────────────────
def top_body(m, keys, cell, gloss=0, fuzz=0, rows=11, n=24, **k):
    """a top's body in bits: `bib` (seen in a coat's neck), `belly`, `back` (what a closed coat hides)"""
    ys = np.linspace(keys[0][0], keys[-1][0], m.rows(rows) + 1) if keys[-1][0] > .855 else np.append(np.linspace(keys[0][0], .925, m.rows(rows) + 1), .850); c = m.cols(n); th = np.linspace(-PI, PI, c + 1)
    m.ring(keys, n, cell, TOP, torso_w, ys=ys, th=th, gloss=gloss, fuzz=fuzz, cut=lambda i, j: "bib" if ys[i] > 1.255 else "back" if abs(th[j] + th[j + 1]) / 2 > 1.05 else "bib" if ys[i] > 1.13 else "belly", **k)


def sleeves(m, cell, slot=TOP, prof=None, gloss=0, fuzz=0, n=12, rows=11, bit="sleeves", end=.868, shape=None, sup=1, v=(0, 1), grow=0.0, **k):
    """prof: [(metres down from the shoulder, half width, half depth)]"""
    prof = prof or [(-.040, .014, .014), (-.034, .036, .036), (-.014, .058, .057), (.022, .068, .067), (.09, .066, .066), (.16, .058, .060), (.22, .055, .057), (.30, .052, .054), (.39, .046, .049), (.424, .045, .048)]; prof = [(a, b + (grow if i else 0), c + (grow if i else 0)) for i, (a, b, c) in enumerate(prof)]
    r = m.rows(rows); q = np.unique(np.concatenate([[prof[0][0], prof[1][0], prof[2][0]], np.linspace(prof[2][0], prof[-1][0], r)]))
    for s, sg in SIDES:
        R = curve(prof, q); R = np.array([[a + (shape(t) if shape else 0), b + (shape(t) if shape else 0)] for (a, b), t in zip(R, q)]); path = [(sg * (.215 - .024 * S(.05, -.045, t) + .006 * S(.15, .40, t)), 1.292 - t, .004 * S(.1, .4, t)) for t in q]; was = m.bit; m.bit = bit; m.tube(path, R, n, cell, slot, arm_w(s), half=True, gloss=gloss, fuzz=fuzz, v=v, **k); m.bit = was


def cuffs(m, cell="cotton", slot=TOP, r=.050, y=(.905, .862), bulge=.004, bit="cuffs", n=12, button=True, tint="#ffffff", **k):
    was = m.bit; m.bit = bit
    for s, sg in SIDES:
        x = sg * .221; Y = [y[0] + .002, y[0], (y[0] + y[1]) / 2, y[1], y[1] + .004]; R = [r - .008, r + bulge * .6, r + bulge, r + bulge * .7, r - .012]; m.tube([(x, a, .004) for a in Y], [(a, a * 1.05) for a in R], n, cell, slot, arm_w(s), half=True, v=(.8, 1), tint=tint, **k)
        if button and m.q > .7: m.ball((x + sg * (r + bulge), (y[0] + y[1]) / 2, .012), (.006, .003, .006), 6, 2, "shine", NONE, arm_w(s), up=(sg, 0, 0), tint=CREAM)
    m.bit = was


def collar(m, sh, kind="point", cell="cotton", slot=TOP, off=.007, tint="#ffffff", bit="collar", gloss=0, fuzz=0, size=1.0, top=1.372):
    """a turned-down collar: a leaf each side from the front of her neck to the back, falling over the shoulders"""
    was = m.bit; m.bit = bit; n = 8 if m.q > .7 else 5
    for sg in (1, -1):
        P = []
        for i, t in enumerate((0, .10, .55, .93, 1.0)):
            row = []
            for j in range(n + 1):
                f = j / n; a = .05 + (PI - .05) * f ** 1.15
                if kind == "point": d = (.052 + .050 * S(.38, .02, f) - .012 * S(.03, .0, f)) * size; a2 = a + .10 * t * S(.35, .0, f)
                elif kind == "round": d = (.060 + .012 * S(.4, .1, f)) * size * (1 - .62 * S(.12, .0, f) ** 1.5); a2 = a + .05 * t
                else: d = (.080 + .045 * S(.45, .06, f)) * size; a2 = a + .20 * t * S(.35, .0, f)
                y = top - d * t; o = (.000 if i == 0 else off + (.010 if i == 1 else .006 if i == 2 else .0025 if i == 3 else -.002)); row.append(sh.at(sg * min(PI, a2), y, o))
            P.append(row)
        m.sheet(P, lambda i, j: (.1 + .8 * j / n, .1 + .3 * i / 4), torso_w, cell, slot, tint=tint, gloss=gloss, fuzz=fuzz, flip=sg < 0)
    m.bit = was


def placket(m, sh, y0, y1, half=.017, off=.0045, cell="cotton", slot=TOP, buttons=6, first=.03, bit="bib", low="belly", tint="#ffffff", btn=CREAM, r=.0066, x=0.0, gloss=0, fuzz=0, bslot=NONE, bcell="shine", mid=1.13):
    """the strip down the front with its buttons"""
    n = m.rows(8); ys = np.linspace(y0, y1, n + 1); P = []
    for y in ys: q = max(.05, np.linalg.norm(sh.raw(.01, y)[[0]]) / .01); P.append([sh.at((x + e * half) / q, y, o) for e, o in ((-1.02, -.004), (-1, off), (0, off * 1.25), (1, off), (1.02, -.004))])
    m.sheet(P, lambda i, j: (.02 + .10 * j / 4, i / n), torso_w, cell, slot, tint=tint, gloss=gloss, fuzz=fuzz, cut=lambda i, j: bit if ys[i] > mid else low)
    if m.q > .5:
        for y in np.linspace(y0 - first, y1 + .02, buttons): m.bit = bit if y > mid else low; q = np.linalg.norm(sh.raw(.01, y)[[0]]) / .01; m.button(sh, x / max(.05, q), y, r, off * 1.25, bslot, btn, bcell)
        m.bit = "all"


def necktube(m, keys, cell, slot, n=16, bit="collar", rows=5, **k): was = m.bit; m.bit = bit; m.ring(keys, n, cell, slot, lambda p: band(p[1], [(1.41, "Neck"), (1.34, "Neck"), (1.30, "Chest")]), rows=rows, u=(0, 1), **k); m.bit = was


def ribhem(m, y0, y1, keys, cell="rib", slot=TOP, bit="hem", off=.004, n=24, **k):
    sh = Shell(keys); K = [(y0, *(curve(keys, y0) + [off * .3, off * .3, 0])), (y0 - .006, *(curve(keys, y0) + [off, off, 0])), ((y0 + y1) / 2, *(curve(keys, (y0 + y1) / 2) + [off, off, 0])), (y1, *(curve(keys, y1) + [off * .2, off * .2, 0])), (y1 + .002, *(curve(keys, y1) - [.02, .02, 0]))]; was = m.bit; m.bit = bit; m.ring(K, n, cell, slot, torso_w, ys=[k_[0] for k_ in K], v=(.0, .25), **k); m.bit = was


@shape
def blouse(m):          # her own: puffed shoulders, a small round collar, tucked in
    top_body(m, IN, "cotton"); sh = Shell(IN); puff = [(-.056, .014, .014), (-.050, .040, .040), (-.026, .073, .070), (.012, .086, .082), (.050, .081, .078), (.085, .062, .062), (.12, .056, .058), (.20, .054, .056), (.30, .055, .057), (.375, .058, .060), (.395, .050, .052), (.402, .046, .048)]
    sleeves(m, "cotton", prof=puff, rows=14, n=14); cuffs(m, r=.045, y=(.897, .866)); collar(m, sh, "round"); placket(m, sh, 1.345, .95, buttons=5)


@shape
def buttondown(m):          # crisp: a stand, a pointed collar, a pocket, a straight sleeve with a deep cuff
    top_body(m, IN, "cotton"); sh = Shell(IN); sleeves(m, "cotton"); cuffs(m, r=.049, y=(.922, .860), bulge=.005); collar(m, sh, "point", size=1.08); placket(m, sh, 1.350, .95, half=.019, buttons=6)
    P = [[(a, y, o) for a, o in ((.42, -.003), (.44, .004), (.78, .004), (.80, -.003))] for y in (1.205, 1.20, 1.13, 1.118)]; m.bit = "belly"; m.on_surface(sh, P, 0, "cotton", TOP); m.bit = "all"


@shape
def silk(m):          # the hand-ironed one: silk with a light in it, a long soft bow at the neck, covered buttons
    top_body(m, IN, "silk", gloss=.62, rows=12); sh = Shell(IN); full = [(-.056, .014, .014), (-.046, .046, .046), (-.014, .070, .068), (.03, .073, .072), (.12, .064, .066), (.24, .062, .066), (.34, .066, .072), (.385, .064, .070), (.405, .048, .050), (.41, .044, .046)]
    sleeves(m, "silk", prof=full, gloss=.62, rows=13, n=14); cuffs(m, "silk", r=.043, y=(.890, .860), gloss=.62); necktube(m, [(1.392, .057, .055, -.004), (1.388, .066, .064, -.004), (1.360, .074, .068, -.005), (1.342, .086, .068, -.005)], "silk", TOP, gloss=.62)
    m.bit = "collar"; c = sh.at(0, 1.318, .020); m.ball(c, (.017, .020, .014), 8, 4, "silk", TOP, torso_w, gloss=.62)
    for sg in (1, -1):
        L = [(c + [sg * x, y, z], (w, d)) for x, y, z, w, d in ((.008, .000, .0, .008, .008), (.040, .020, .004, .024, .013), (.074, .014, -.004, .027, .014), (.086, -.004, -.010, .012, .010), (.066, -.022, -.004, .020, .009), (.030, -.012, .002, .012, .006), (.008, -.002, .0, .006, .005))]; m.tube([p for p, _ in L], [r for _, r in L], 8, "silk", TOP, torso_w, front=(0, .3, 1), gloss=.62, caps=True)
        P = [[sh.at(sg * (x + e * w) / .15, y, o + .004 * abs(e)) for e in (-1, 0, 1)] for x, y, w, o in ((.006, 1.312, .010, .020), (.020, 1.25, .020, .014), (.030, 1.17, .027, .009), (.034, 1.125, .030, .012), (.036, 1.105 - .012 * sg, .031, .012))]; m.sheet(P, lambda i, j: (.2 + .3 * j / 2, i / 4), torso_w, "silk", TOP, gloss=.62, flip=sg < 0, two=m.q > .5)
    m.bit = "all"; placket(m, sh, 1.29, .95, cell="silk", buttons=6, bslot=TOP, bcell="silk", gloss=.62)


JUMPER = [(1.372, .062, .059, -.006), (1.352, .096, .073, -.006), (1.322, .148, .090, -.005), (1.282, .184, .108, -.003), (1.208, .184, .128, .004), (1.128, .168, .144, .012), (1.044, .160, .137, .006), (.967, .163, .140, 0), (.902, .176, .152, 0), (.862, .186, .163, 0)]


@shape
def cable(m):          # thick wool: a crew neck, cables down the front and the arms, deep ribs, the two stripes of the club at the neck, cuffs and hem
    top_body(m, JUMPER, "knit", fuzz=.30, rows=10); sh = Shell(JUMPER); sleeves(m, "knit", fuzz=.30, grow=.010, n=14); ribhem(m, .885, .835, JUMPER, off=.007, fuzz=.3)
    for s, sg in SIDES: m.bit = "cuffs"; m.tube([(sg * .221, y, .004) for y in (.926, .918, .890, .862, .866)], [(.052, .054), (.057, .059), (.056, .058), (.055, .057), (.040, .042)], 14, "rib", TOP, arm_w(s), half=True, v=(0, .25), fuzz=.3)
    necktube(m, [(1.392, .058, .056, -.005), (1.394, .066, .064, -.005), (1.378, .078, .072, -.005), (1.352, .100, .080, -.006), (1.346, .098, .076, -.006)], "rib", TOP, v=(0, .22), fuzz=.3); m.bit = "all"
    if m.q > .5:          # (navy + red, the tennis club's)
        for y0, y1, c in ((1.336, 1.328, "#27356b"), (1.323, 1.317, "#c23b46")): m.bit = "bib"; m.ring([(y, *(curve(JUMPER, y) + [o, o, 0])) for y, o in ((y0, -.001), (y0 - .001, .0045), (y1 + .001, .0045), (y1, -.001))], 24, "plain", NONE, torso_w, ys=[y0, y0 - .001, y1 + .001, y1], tint=c)
        for y0, c in ((.868, "#27356b"), (.856, "#c23b46")): m.bit = "hem"; m.ring([(y, *(curve(JUMPER, y0) + [o, o, 0])) for y, o in ((y0, .004), (y0 - .001, .010), (y0 - .006, .010), (y0 - .007, .004))], 24, "plain", NONE, torso_w, ys=[y0, y0 - .001, y0 - .006, y0 - .007], tint=c)
        m.bit = "all"


SLIM = TORSO[:6] + [(1.044, .138, .119, .006), (.967, .150, .130, 0), (.902, .174, .151, 0), (.838, .198, .175, 0)]


@shape
def turtle(m):          # fine ribs, close, a tall soft neck folded over
    top_body(m, SLIM, "rib", fuzz=.35); sleeves(m, "rib", fuzz=.35, n=13); cuffs(m, "rib", r=.047, y=(.900, .858), bulge=.004, button=False, fuzz=.35); ribhem(m, .872, .838, SLIM, fuzz=.35)
    necktube(m, [(1.444, .060, .058, .000), (1.448, .071, .069, .000), (1.438, .080, .077, -.001), (1.405, .083, .080, -.003), (1.376, .082, .078, -.004), (1.370, .070, .066, -.005), (1.350, .086, .068, -.006)], "rib", TOP, n=18, rows=7, v=(0, .4), fuzz=.35)


# ── skirts ───────────────────────────────────────────────────────────────────────────────────────
def inside(P, ys, w, rows):
    """what closes a garment below, seen from under it: rows [(height, how far in from the cloth)], each lying along the cloth's own rows, place and weights both: it bends exactly where the cloth bends, so it can never come through it"""
    ys = np.asarray(ys); out, W = [], {}
    for y, off in rows:
        i = int(np.clip(np.searchsorted(-ys, -y) - 1, 0, len(ys) - 2)); k = (ys[i] - y) / (ys[i] - ys[i + 1]); R = P[i] * (1 - k) + P[i + 1] * k; r = np.hypot(R[:, 0], R[:, 2]); f = np.maximum(0, 1 - off / np.maximum(r, 1e-6)); Q = np.stack([R[:, 0] * f, np.full(len(R), y), R[:, 2] * f], 1)
        for q, a, b in zip(Q, P[i], P[i + 1]):
            A, B = w(a), w(b); W[tuple(np.round(q, 7))] = {n: A.get(n, 0) * (1 - k) + B.get(n, 0) * k for n in {*A, *B}}
        out.append(Q)
    return out, lambda p: W[tuple(np.round(np.asarray(p, float), 7))]


def skirt_body(m, keys, cell, n=28, rows=8, shape=None, gloss=0, fuzz=0, th=None, slot=SKIRT, bit="skirt", w=cloth_w, inner=None, **k):
    """a skirt, and its closed inside: a hand above the hem, in its own cloth, the legs come through it (there is nothing to look up into)"""
    was = m.bit; m.bit = bit; ys = np.linspace(keys[0][0], keys[-1][0], m.rows(rows) + 1)
    if keys[-1][0] < .385: ys[np.abs(ys - .397).argmin()] = .397
    P = m.ring(keys, n, cell, slot, w, ys=ys, shape=shape, gloss=gloss, fuzz=fuzz, th=th, cut=lambda i, j: bit if ys[i] < .40 else bit + "hip" if ys[i] > .90 else bit + "top", **k); hem = P[-1]; y1 = keys[-1][0]; c = np.array([0, 0, 0.])
    U, iw = inside(P, ys, w, ((y1, 0), (y1 + .060, .034), (y1 + .105, .115), (y1 + .115, 9))); m.sheet(U, lambda i, j: (abs(j / (len(hem) - 1) * 2 - 1), .95 - .1 * i), iw, *(inner or (cell, slot)), wrap=True, flip=False, tint="#8c868e" if inner else "#a8a0a8", gloss=0, fuzz=0, kind=CLOTH); m.bit = was; return P


def hip_w(p): return {"Hips": 1}          # (a waistband goes with the skirt, not with her back)


def waistband(m, y0=.976, y1=.936, r=(.147, .125), cell="crepe", slot=SKIRT, off=.004, bit="band", gloss=0, fuzz=0, tint="#ffffff"):
    was = m.bit; m.bit = bit; m.ring([(y0, r[0] - .010, r[1] - .010, 0), (y0, r[0] + off, r[1] + off, 0), (y1, r[0] + off + .004, r[1] + off + .004, 0), (y1 - .001, r[0] - .004, r[1] - .004, 0)], 24, cell, slot, hip_w, ys=[y0 + .001, y0, y1, y1 - .001], v=(0, .2), gloss=gloss, fuzz=fuzz, tint=tint); m.bit = was


def pleat_th(m, per): return np.array(sorted({round(s * PI * (i + d) / per, 6) for s in (1, -1) for i in range(per) for d in (0, .88)} | {-PI, PI})) if m.q > .7 else None


def pleats(per, a0, a1): return lambda th, y, t: (a0 + (a1 - a0) * S(.0, .6, t)) * (((abs(th) / PI * per) % 1 / .88) if ((abs(th) / PI * per) % 1) <= .881 else 0) - .004 * t


@shape
def aline(m):          # her own: long, navy, soft folds that open toward the hem
    skirt_body(m, SKIRT_A, "cotton", n=36, shape=lambda a, y, t: .013 * S(.15, 1, t) * math.cos(10 * a + 1.2 * math.sin(2.2 * t + 3 * abs(a) / PI))); waistband(m)


@shape
def tennis(m):          # knife pleats all the way round, two stripes above the hem, a club band
    skirt_body(m, [(.950, .147, .126, 0), (.915, .158, .137, 0), (.86, .180, .158, 0), (.72, .203, .183, 0), (.55, .228, .209, 0), (.40, .254, .235, 0), (.285, .276, .256, 0)], "pleat", n=26, rows=6, th=pleat_th(m, 11), shape=pleats(11, .003, .024) if m.q > .7 else None); waistband(m, tint="#27356b", slot=NONE)
    if m.q > .5:
        for y0, c in ((.345, "#27356b"), (.328, "#c23b46")): K = [(.950, .147, .126, 0), (.915, .158, .137, 0), (.86, .180, .158, 0), (.72, .203, .183, 0), (.55, .228, .209, 0), (.40, .254, .235, 0), (.285, .276, .256, 0)]; f = pleats(11, .003, .024) if m.q > .7 else (lambda *_: 0); h = .011; ys = [y0, y0 - h]; th = pleat_th(m, 11); m.bit = "skirt"; m.ring([(y, *(curve(K, y) + [.0022, .0022, 0])) for y in ys], 26, "plain", NONE, cloth_w, ys=ys, th=th, shape=lambda a, y, t: f(a, y, (.95 - y) / .665), tint=c)
        m.bit = "all"


@shape
def navypleat(m):          # deeper box pleats, a stitched yoke over the hips, a buttoned band
    K = [(.950, .147, .126, 0), (.915, .157, .136, 0), (.84, .184, .161, 0), (.72, .204, .184, 0), (.55, .230, .211, 0), (.40, .256, .237, 0), (.262, .284, .263, 0)]; per = 7; th = np.array(sorted({round(s * PI * (i + d) / per, 6) for s in (1, -1) for i in range(per) for d in (0, .10, .5, .90)} | {-PI, PI})) if m.q > .7 else None
    bx = lambda a, y, t: (.030 * S(.14, .75, t)) * (S(.0, .12, min((abs(a) / PI * per) % 1, 1 - (abs(a) / PI * per) % 1)) - .55); skirt_body(m, K, "crepe", n=24, rows=7, th=th, shape=bx if m.q > .7 else None, tint=(lambda i, j: (.62,) * 3 if i > 1 and min(abs(th[j]) / PI * per % 1, 1 - abs(th[j]) / PI * per % 1) < .02 else (1, 1, 1)) if m.q > .7 else "#f0f0f0"); waistband(m)
    if m.q > .7: m.bit = "band"; sh = Shell([(1.0, .151, .129, 0), (.9, .153, .131, 0)]); [m.button(sh, a, .956, .008, .004, NONE, GOLD, w=hip_w, kind=METAL) for a in (.16, .34)]; m.bit = "all"


@shape
def satin(m):          # bias-cut: close at the hip, liquid at the hem
    K = [(.952, .142, .121, 0), (.91, .153, .132, 0), (.84, .180, .156, 0), (.72, .193, .172, 0), (.58, .206, .188, 0), (.42, .238, .220, 0), (.27, .282, .262, 0)]
    skirt_body(m, K, "satin", n=40, rows=9, gloss=.75, shape=lambda a, y, t: .022 * S(.35, 1, t) ** 1.2 * math.cos(10 * a + 1.2 * math.sin(2.2 * t + 3 * abs(a) / PI))); waistband(m, .974, .946, r=(.145, .124), cell="silk", gloss=.7)


@shape
def straight(m):          # a column with a turned hem, a seam down the back, a dart each side
    K = [(.952, .143, .122, 0), (.91, .157, .136, 0), (.84, .183, .159, 0), (.72, .197, .177, 0), (.58, .203, .186, 0), (.42, .211, .197, 0), (.255, .220, .206, 0)]; skirt_body(m, K, "crepe", n=26, rows=8); waistband(m); sh = Shell(K)
    if m.q > .5:
        m.bit = "skirt"; m.ring([(y, *(curve(K, y) + [o, o, 0])) for y, o in ((.290, -.001), (.289, .003), (.257, .0035), (.255, -.001))], 26, "crepe", SKIRT, cloth_w, ys=[.290, .289, .257, .255])
        m.sheet([[sh.at(PI + e, y, o) for e, o in ((-.03, -.002), (-.02, .003), (.02, .003), (.03, -.002))] for y in (.93, .75, .5, .29)], lambda i, j: (.5, i / 3), cloth_w, "crepe", SKIRT); m.bit = "all"


@shape
def couture(m):          # eight gores, sculpted at the hip, a trumpet hem, a gold belt with the house's clasp
    K = [(.956, .140, .119, 0), (.92, .150, .129, 0), (.85, .184, .158, 0), (.74, .200, .179, 0), (.60, .202, .184, 0), (.46, .214, .198, 0), (.36, .246, .229, 0), (.262, .298, .277, 0)]
    skirt_body(m, K, "silk", n=40, rows=11, gloss=.55, fuzz=.25, shape=lambda a, y, t: .026 * S(.55, 1, t) * (abs(math.cos(4 * a)) - .5) + .004 * abs(math.cos(4 * a))); waistband(m, .982, .944, r=(.142, .121), cell="leather", gloss=.6)
    m.bit = "band"; m.ring([(.971, .148, .127, 0), (.970, .1505, .1295, 0), (.963, .1505, .1295, 0), (.962, .148, .127, 0)], 24, "shine", NONE, hip_w, ys=[.971, .970, .963, .962], tint=GOLD, kind=METAL); m.box((0, .963, .133), (.044, .034, .010), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "shine", NONE, hip_w, bevel=.004, tint=GOLD, kind=METAL); m.bit = "all"


# ── legs and shoes ───────────────────────────────────────────────────────────────────────────────
@shape
def legs(m):
    for s, sg in SIDES:
        x = sg * .095; K = [(.475, .034, .038, .006), (.435, .049, .053, .004), (.405, .055, .060, .003), (.34, .055, .063, -.004), (.27, .053, .062, -.006), (.17, .042, .049, -.006), (.10, .036, .041, -.008), (.055, .037, .044, -.004)]; m.ring(K, 11, "tights", TIGHTS, leg_w(s), rows=6, x0=x, gloss=.25, fuzz=.35, half=False)


def foot(m, s, sg, hide=False):          # her foot in its stocking, seen in a low shoe
    st = [(-.079, .010, .034), (-.066, .030, .050), (-.045, .036, .060), (-.01, .038, .068), (.035, .038, .058), (.075, .042, .045), (.110, .044, .034)]; x = sg * .095; P = [[(x + w * math.sin(a), .010 + (h - .010) * max(0, math.cos(a)) ** .8, z) for a in np.linspace(-PI / 2, PI / 2, m.cols(8) + 1)] for z, w, h in st]; m.sheet(P, lambda i, j: (j / 8, .5), on("Foot." + s), "tights", TIGHTS, gloss=.25, fuzz=.35)


def shoe_(m, cell, st, sole, slot=SHOES, opening=None, soletint=None, solew=.004, gloss=.3, fuzz=0, soleslot=NONE, feet=True, wave=0, tint="#ffffff", tip=None, toe=.062, back=.050):
    """st: [(z, half width, how high)] heel to toe, without its round ends · sole: [(z, thickness)] · opening(z): how far down from the top it is cut open (radians), 0 = closed"""
    n = m.cols(12); A = np.linspace(-PI / 2, PI / 2, n + 1); z0, z1 = st[0][0], st[-1][0]; mid = lambda z: (z0 + z1) / 2 - (z1 - z0) / 2 * math.cos(PI * z); end = lambda d, L: math.sqrt(max(0, 1 - max(0, 1 - max(0, d) / L) ** 2.3)); th = lambda z: float(curve(sole, z)[0])
    for s, sg in SIDES:
        x = sg * .095; w = on("Foot." + s); cx = lambda z: x - sg * .010 * S(.05, .18, z); zz = [mid(t) for t in np.linspace(0, 1, m.rows(12) + 1)]; wide = lambda z, e=0: (curve(st, z)[0] + e) * end(z - z0 + e, back) * end(z1 + e - z, toe)
        P = []
        for z in zz: h = th(z) + (curve(st, z)[1] - th(z)) * (.12 + .88 * end(z1 - z, toe * .9) ** 1.2); a = wide(z); P.append([(cx(z) + a * math.copysign(abs(math.sin(t)) ** .8, t), th(z) + (h - th(z)) * max(0, math.cos(t)) ** .62, z) for t in A])
        m.sheet(P, lambda i, j: (i / (len(zz) - 1) * (.35 if cell == "velour" else 1), (1 - math.cos(A[j]) * .98) * (.30 if cell == "velour" else 1)), w, cell, slot, gloss=gloss, fuzz=fuzz, tint=tint, cut=(lambda i, j: None if opening and abs(A[j] + A[j + 1]) / 2 < opening((zz[i] + zz[i + 1]) / 2) else m.bit))
        k = m.cols(26) // 2; zs = [mid(t) for t in np.linspace(0, 1, k + 1)]; e = lambda z: z + solew * (2 * (z - z0) / (z1 - z0) - 1); ring = lambda f, g: [(cx(z) + wide(z, solew) * f, e(z) * 1.0, g(z)) for z in zs] + [(cx(z) - wide(z, solew) * f, e(z), g(z)) for z in zs[::-1]] + [(cx(zs[0]) + wide(zs[0], solew) * f, e(zs[0]), g(zs[0]))]          # (the sole: its top edge, its side, its bottom)
        R = [ring(0, lambda z: th(z) + .001), ring(1, lambda z: th(z) + .001 + wave * math.sin(z * 90)), ring(1.02, lambda z: th(z) * .5), ring(.97, lambda z: .001), ring(0, lambda z: .001)]; m.sheet([[(px, y, pz) for px, pz, y in r] for r in R], lambda i, j: (j / (2 * k + 2), (.02, .06, .5, .95, .95)[i]), w, "sole", soleslot, tint=soletint or INK, wrap=True, flip=True)
        if feet: foot(m, s, sg)
        if tip: tip(s, sg, x, w)


FLAT = [(-.080, .042, .052), (-.035, .044, .053), (.02, .044, .046), (.07, .048, .043), (.115, .050, .038), (.155, .047, .032), (.190, .044, .026)]


@shape
def flats(m):          # soft ballet flats: a low cut, a tiny bow
    def bow(s, sg, x, w):
        if m.q < .7: return
        for e in (1, -1): m.tube([(x - sg * .006 + e * q, .040 - .002 * i, .094) for i, q in enumerate((.001, .009, .015, .016))], [(.002, .002), (.006, .004), (.007, .004), (.001, .001)], 6, "plain", SHOES, w, front=(0, 1, 0), tint="#e6dfe2", gloss=.4)
    shoe_(m, "shoe", FLAT, [(-.09, .007), (.19, .005)], opening=lambda z: 1.10 if z < .078 else 0, tip=bow, gloss=.45)


@shape
def sneakers(m):          # the chunky ones: a thick wavy sole, a tongue, laces, a padded collar
    st = [(-.092, .052, .086), (-.045, .053, .088), (.0, .052, .080), (.05, .055, .070), (.10, .059, .060), (.15, .058, .053), (.202, .055, .046)]
    def more(s, sg, x, w):
        m.tube([(x + .046 * math.sin(a), .082 + .010 * math.cos(a), -.018 + .052 * math.cos(a)) for a in np.linspace(0, 2 * PI, m.cols(12) + 1)], [(.011, .011)] * (m.cols(12) + 1), 6, "plain", SHOES, w, front=(0, 1, 0), tint="#dfe3ea")
        if m.q > .5:
            m.box((x, .094, .040), (.044, .034, .010), ((1, 0, 0), (0, .80, -.60), (0, .60, .80)), "plain", SHOES, w, bevel=.004, tint="#eef0f5")
            for i in range(4): z = .050 + .020 * i; m.box((x, .0795 - .0078 * i, z), (.050 - .002 * i, .007, .005), ((1, 0, 0), (0, .35, -.94), (0, .94, .35)), "plain", NONE, w, bevel=.002, tint="#f8f6f2")
            m.box((x, .058, -.092), (.022, .040, .006), ((-1, 0, 0), (0, 1, 0), (0, 0, -1)), "plain", NONE, w, bevel=.002, tint="#4f7fc0")
    shoe_(m, "sneaker", st, [(-.10, .034), (.0, .028), (.12, .027), (.21, .030)], solew=.008, soletint="#f4f1ea", wave=.0022, gloss=.25, feet=False, tip=more)


def heel(m, s, x, h=.020, slot=NONE, tint=INK, d=(.062, .046), w=None): m.box((x, h / 2 + .0008, -.052), (d[0], h, d[1]), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "sole", slot, w or on("Foot." + s), bevel=.004, tint=tint)


@shape
def sensible(m):          # leather lace-ups with a proper sole
    st = [(-.084, .045, .078), (-.035, .047, .075), (.02, .047, .066), (.07, .050, .056), (.12, .052, .048), (.16, .049, .042), (.196, .046, .036)]
    def more(s, sg, x, w):
        heel(m, s, x, .020)
        if m.q > .5:
            m.box((x, .072, .034), (.034, .050, .006), ((1, 0, 0), (0, .30, -.95), (0, .95, .30)), "leather", SHOES, w, bevel=.003, tint="#d8d0cc", gloss=.4)
            for i in range(3): z = .020 + .017 * i; m.box((x, .0775 - .0055 * i, z), (.040, .006, .005), ((1, 0, 0), (0, .3, -.95), (0, .95, .3)), "plain", NONE, w, bevel=.002, tint="#40342e")
            m.sheet([[(x - sg * .005 + math.sin(a) * r, .0, .0) for a in (0, 1)] for r in (0, 1)], lambda i, j: (.5, .5), w, "plain", NONE) if 0 else None
    shoe_(m, "shoe", st, [(-.09, .022), (-.03, .018), (.02, .011), (.20, .011)], solew=.006, gloss=.55, tip=more)


@shape
def loafers(m):          # velvet, a satin edge, a gold bar across, a small heel
    st = [(-.080, .043, .058), (-.035, .045, .061), (.02, .045, .056), (.07, .049, .052), (.115, .051, .044), (.155, .048, .037), (.192, .045, .030)]
    def more(s, sg, x, w):
        heel(m, s, x, .016, tint="#e8c766")
        m.box((x, .0535, .066), (.074, .022, .006), ((1, 0, 0), (0, .22, -.97), (0, .97, .22)), "velour", SHOES, w, bevel=.003, fuzz=.6, tint="#c9c2cf"); m.box((x, .0585, .066), (.046, .007, .006), ((1, 0, 0), (0, .22, -.97), (0, .97, .22)), "shine", NONE, w, bevel=.002, tint=GOLD, kind=METAL)
        if m.q > .5: [m.ball((x + e * .024, .0585, .066), (.008, .006, .008), 7, 4, "shine", NONE, w, tint=GOLD, kind=METAL) for e in (1, -1)]
    shoe_(m, "velour", st, [(-.09, .018), (-.03, .014), (.02, .007), (.20, .006)], opening=lambda z: 1.0 if z < .040 else 0, gloss=.15, fuzz=.8, soletint="#3a2f2a", tip=more)


# ── coats ────────────────────────────────────────────────────────────────────────────────────────
def coat_ys(m, keys, rows):          # (a row where the skirt under it begins: wardrobe.js › HIDES)
    ys = np.linspace(keys[0][0], keys[-1][0], m.rows(rows) + 1)
    if ys[-1] < .385: ys[1 + np.abs(ys[1:-1] - .397).argmin()] = .397
    M = getattr(m, "marks", None)          # (uniforms.py: rows it must have, however few: the shoulders keep their round, the opening ends where it ends)
    if M: ys = np.array(sorted({*ys[np.abs(ys[:, None] - M).min(1) > .012], ys[0], ys[-1], *M}, reverse=True))
    return ys


def ys_of(m, keys, rows, top, low=0): return [y for y in coat_ys(m, keys, rows) if low - 1e-9 <= y < top - .012]          # (what lies on a coat bends where the coat bends, or the coat comes through it)


def coat_body(m, keys, cell, open_=lambda y: 0, n=26, rows=13, gloss=0, fuzz=0, shape=None, slot=OUTER, lining="#54464e", hem=True, v=(0, 1)):
    """open_(y): half the gap in front (radians). Below: closed by its lining, like a skirt"""
    ys = coat_ys(m, keys, rows); c = m.cols(n); K = curve(keys, ys); P = np.zeros((len(ys), c + 1, 3)); T = np.zeros((len(ys), c + 1))
    for i, y in enumerate(ys): a = open_(y); T[i] = np.linspace(a, 2 * PI - a, c + 1); g = np.array([shape(q, y, (ys[0] - y) / (ys[0] - ys[-1])) for q in T[i]]) if shape else 0; P[i] = np.stack([(K[i, 0] + g) * np.sin(T[i]), np.full(c + 1, y), K[i, 2] + (K[i, 1] + g) * np.cos(T[i])], 1)
    m.sheet(P, lambda i, j: (min(T[i, j], 2 * PI - T[i, j]) / PI, v[0] + (v[1] - v[0]) * i / (len(ys) - 1)), torso_w, cell, slot, gloss=gloss, fuzz=fuzz, wrap=open_(ys[-1]) < 1e-6 and open_(ys[0]) < 1e-6)
    if hem: y1 = keys[-1][0]; U, iw = inside(P, ys, torso_w, ((y1, 0), (y1 + .040, .022), (y1 + .075, .075))); m.sheet(U, lambda i, j: (.5, .5), iw, "silk", NONE, tint=lining, gloss=.3)
    return P


def lapels(m, sh, open_, y0, y1, wide=.075, cell="wool", gloss=0, fuzz=0, off=.007, notch=True, slot=OUTER, tint="#ffffff", back=True, collar_w=.075):
    """the coat's front edge turned back on her chest, and the collar that meets it with a notch"""
    n = 7 if m.q > .7 else 4
    for sg in (1, -1):
        P = []
        for i in range(n + 1): t = i / n; y = y0 + (y1 - y0) * t; wd = wide * (.30 + .70 * S(0, .22, t)) * (1 - S(.35, 1, t)) ** .8 + .002; a = open_(y); q = max(.09, abs(sh.raw(.5, y)[0]) / .5); P.append([sh.at(sg * (a - .02), y, -.004), sh.at(sg * a, y, off + .004), sh.at(sg * (a + wd * .55 / q), y + .006 * t, off + .003), sh.at(sg * (a + wd / q), y + .014 * (1 - t), off - .001), sh.at(sg * (a + wd * 1.01 / q), y + .014 * (1 - t), off - .007)])
        m.sheet(P, lambda i, j: (.1 + .2 * j, .1 + .5 * i / n), torso_w, cell, slot, gloss=gloss, fuzz=fuzz, flip=sg < 0, tint=tint)
        k = 8 if m.q > .7 else 5; P = []
        for r, t in enumerate((0, .12, .6, .95, 1)):
            row = []
            for j in range(k + 1): f = j / k; a0 = open_(y0) * .9 + (PI - open_(y0) * .9) * f; d = collar_w * (1 + .25 * S(.35, .0, f)); y = y0 + .012 - d * t; row.append(sh.at(sg * min(PI, a0 + .12 * t * S(.3, 0, f)), y, (.0, off + .014, off + .011, off + .006, off - .002)[r]))
            P.append(row)
        m.sheet(P, lambda i, j: (.1 + .8 * j / k, .1 + .1 * i), torso_w, cell, slot, gloss=gloss, fuzz=fuzz, flip=sg < 0, tint=tint, two=True)


def flap(m, sh, th, y, wd, ht, off, cell, slot=OUTER, w=None, tilt=0.0, **k):          # a pocket's flap, a strap
    q = max(.05, np.linalg.norm(np.array(sh.at(th + .05, y)) - np.array(sh.at(th - .05, y))) / .1); X = (-.5, -.46, 0, .46, .5); P = [[sh.at(th + e * wd / q, y - ht * t + tilt * e * wd, (-.004 if abs(e) > .49 or t == 0 else off) if t < 1 else -.003) for e in X] for t in (0, .04, .5, .97, 1)]; m.sheet(P, lambda i, j: (.1 + .2 * j, .1 + .2 * i), w or torso_w, cell, slot, **k)


def belt(m, keys, y, h, off, cell, slot=OUTER, n=24, **k): K = [(yy, *(curve(keys, yy) + [o, o, 0])) for yy, o in ((y + h / 2, -.004), (y + h / 2 - .001, off), (y, off + .002), (y - h / 2 + .001, off), (y - h / 2, -.004))]; m.ring(K, n, cell, slot, torso_w, ys=[q[0] for q in K], v=(.1, .3), **k)


COAT = [(1.372, .070, .066, -.006), (1.350, .112, .086, -.006), (1.318, .164, .104, -.005), (1.278, .192, .120, -.002), (1.205, .194, .138, .004), (1.125, .180, .152, .010), (1.044, .171, .146, .006), (.985, .172, .147, .002), (.90, .196, .172, 0), (.80, .214, .192, 0), (.65, .238, .218, 0), (.50, .266, .246, 0), (.365, .296, .275, 0)]
vee = lambda y0, y1, w, base=0.0: (lambda y: base + w * S(y1, y0, y) ** .9)


@shape
def camel(m):          # the long wrap coat: wide lapels, a tied belt, deep cuffs
    op = vee(1.36, 1.10, .62); f = lambda a, y, t: .012 * S(.45, 1, t) * math.cos(6 * a); coat_body(m, COAT, "wool", op, fuzz=.55, shape=f); sh = Shell(COAT); lapels(m, sh, op, 1.355, 1.085, wide=.105, fuzz=.55, collar_w=.092)
    m.sheet([[sh.at(a, y, o) for a, o in ((.0, .001), (.20, .006), (.24, .006), (.25, -.004))] for y in [1.085] + ys_of(m, COAT, 13, 1.085)], lambda i, j: (j / 3, i / 12), torso_w, "wool", OUTER, fuzz=.55); sleeves(m, "wool", OUTER, grow=.015, fuzz=.55, n=14); cuffs(m, "wool", OUTER, r=.064, y=(.950, .858), bulge=.004, button=False, fuzz=.55, bit="all", n=14); belt(m, COAT, 1.000, .046, .009, "wool", fuzz=.4, tint="#cfc2b0")
    c = sh.at(.10, 1.000, .014); m.box(c, (.036, .052, .022), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "wool", OUTER, torso_w, bevel=.010, fuzz=.4, tint="#cfc2b0")
    for a, y1, d in ((.13, .70, .016), (.02, .76, .021)): P = [sh.at(a + .05 * t, 1.0 + (y1 - 1.0) * t, d) for t in (0, .25, .5, .75, 1)]; m.tube(P, [(.020, .0045)] * 5, 8, "wool", OUTER, torso_w, caps=True, fuzz=.4, tint="#cfc2b0")
    if m.q > .5: [flap(m, sh, sg * .80, .865, .115, .040, .008, "wool", fuzz=.5) for sg in (1, -1)]


@shape
def wool(m):          # the navy one that lasts twenty years: a round collar, big horn buttons, flap pockets, a half belt behind
    op = vee(1.365, 1.27, .34); K = COAT; sh = Shell(K); coat_body(m, K, "wool", op, fuzz=.35, shape=lambda a, y, t: .008 * S(.5, 1, t) * math.cos(6 * a)); collar(m, sh, "wide", "wool", OUTER, off=.010, bit="all", fuzz=.35, size=1.15, top=1.368); sleeves(m, "wool", OUTER, grow=.014, fuzz=.35, n=14); cuffs(m, "wool", OUTER, r=.061, y=(.925, .858), bulge=.004, button=False, fuzz=.35, bit="all", n=14)
    m.sheet([[sh.at(a, y, o) for a, o in ((-.17, -.004), (-.16, .005), (.0, .006), (.16, .005), (.17, -.004))] for y in [1.275] + ys_of(m, COAT, 13, 1.275)], lambda i, j: (j / 4, i / 14), torso_w, "wool", OUTER, fuzz=.35)
    for y in (1.235, 1.135, 1.035, .925, .810, .695): m.button(sh, .06, y, .0135, .008, NONE, "#6b4a35", gloss=.6)
    if m.q > .5:
        for sg in (1, -1): flap(m, sh, sg * .78, .870, .115, .046, .009, "wool", fuzz=.35)
        m.sheet([[sh.at(PI + e, y, o) for e, o in ((-.62, -.003), (-.60, .007), (0, .008), (.60, .007), (.62, -.003))] for y in (1.022, 1.020, .980, .978)], lambda i, j: (.1 + .2 * j, .2 + .1 * i), torso_w, "wool", OUTER, fuzz=.35); [m.button(sh, PI + e, 1.0, .011, .008, NONE, "#6b4a35", gloss=.6) for e in (-.5, .5)]


@shape
def trench(m):          # double-breasted, ten gold buttons, a storm flap, straps on the shoulders and the cuffs, a buckled belt, a silk check inside the collar
    op = vee(1.36, 1.16, .50); K = COAT; sh = Shell(K); coat_body(m, K, "crepe", op, gloss=.22, lining="#8e1b3a", rows=14, n=28, shape=lambda a, y, t: .014 * S(.45, 1, t) * math.cos(7 * a)); lapels(m, sh, op, 1.358, 1.145, wide=.095, cell="crepe", gloss=.22, collar_w=.098); sleeves(m, "crepe", OUTER, grow=.015, gloss=.22, n=14)
    m.sheet([[sh.at(a, y, o if y < 1.129 else -.005) for a, o in ((-.43, -.004), (-.42, .005), (-.35, .005), (-.34, -.004))] for y in [1.135, 1.125] + ys_of(m, COAT, 14, 1.115)], lambda i, j: (.2 + .05 * j, i / 16), torso_w, "crepe", OUTER, gloss=.22)          # (the edge that laps over)
    for y in (1.105, 1.055, .925, .850, .775): [m.button(sh, a, y, .0115, .008, NONE, GOLD, kind=METAL) for a in (-.27, .27)]
    belt(m, K, .992, .040, .014, "crepe", gloss=.22, tint="#e9dfcf"); c = np.array(sh.at(0, .992, .018))
    for x, y, a, b in ((0, .021, .052, .007), (0, -.021, .052, .007), (-.025, 0, .007, .048), (.025, 0, .007, .048), (0, 0, .006, .040)): m.box(c + [x, y, .002], (a, b, .007), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "shine", NONE, torso_w, bevel=.002, tint=GOLD, kind=METAL)
    for s, sg in SIDES:
        if m.q > .5:
            m.sheet([[np.array([sg * (.100 + .105 * t), 1.352 - .058 * t ** 1.8 + o, .0 + e]) for e, o in ((-.021, -.006), (-.019, .008), (.019, .008), (.021, -.006))] for t in (0, .33, .66, 1)], lambda i, j: (.2 + .2 * j, .2 + .2 * i), arm_w(s) if 0 else (lambda p: {"Chest": 1 - .6 * S(.14, .21, abs(p[0])), "UpperArm." + s: .6 * S(.14, .21, abs(p[0]))}), "crepe", OUTER, flip=sg > 0, gloss=.22); m.ball((sg * .122, 1.352, 0), (.008, .005, .008), 7, 2, "shine", NONE, on("Chest"), tint=GOLD, kind=METAL)
            flap(m, sh, sg * .85, .880, .105, .034, .009, "crepe", gloss=.22, tilt=sg * .25); m.button(sh, sg * .85, .862, .007, .010, NONE, GOLD, kind=METAL)
        x = sg * .221; m.tube([(x, y, .004) for y in (.929, .927, .915, .903, .901)], [(.058, .060), (.069, .071), (.070, .072), (.069, .071), (.058, .060)], 14, "crepe", OUTER, arm_w(s), half=True, v=(.1, .3), gloss=.22, tint="#e9dfcf"); m.box((x + sg * .070, .915, .012), (.018, .022, .005), ((0, 0, -sg), (0, 1, 0), (sg, 0, 0)), "shine", NONE, arm_w(s), bevel=.002, tint=GOLD, kind=METAL)
    if m.q > .5:          # the storm flap over her right shoulder, the cape behind
        m.sheet([[sh.at(PI + e, y - .035 * (1 - (e / 1.1) ** 2) * t, o + .008) for e, o in ((-1.12, -.011), (-1.08, 0), (-.5, .002), (0, .003), (.5, .002), (1.08, 0), (1.12, -.011))] for t, y in ((0, 1.31), (.5, 1.24), (.97, 1.165), (1, 1.160))], lambda i, j: (.1 + .13 * j, .1 + .1 * i), torso_w, "crepe", OUTER, gloss=.22)


PUFF = [(1.372, .072, .070, -.004), (1.345, .124, .098, -.004), (1.300, .186, .130, -.002), (1.22, .205, .162, .004), (1.12, .205, .174, .008), (1.02, .204, .174, .006), (.92, .210, .184, 0), (.835, .212, .188, 0)]


@shape
def puffer(m):          # down in fat rows, a collar to hide in, a shiny shell, a zip
    row = lambda y, n=6: abs(math.sin(PI * n * (1.345 - y) / .51)) if y < 1.345 else 1; q = m.q > .5; ys = np.unique(np.round(np.concatenate([[1.372], np.linspace(1.345, .835, (6 * (3 if m.q > .7 else 2)) + 1)]), 5))[::-1]
    g = lambda y: .024 * (row(y) ** .45 - 1) if q else 0; th = np.linspace(-PI, PI, m.cols(20) + 1); m.ring(PUFF, 20, "quilt", OUTER, torso_w, ys=ys, th=th, shape=lambda a, y, t: g(y), gloss=.42, v=(0, 2 * .9999) if 0 else (0, 1)); h = .835
    m.ring([(h + .012, .205, .181, 0), (h + .004, .212, .188, 0), (h - .016, .210, .186, 0), (h - .020, .195, .171, 0), (h + .03, .15, .13, 0)], 20, "rib", OUTER, torso_w, ys=[0] * 5, v=(0, .2), tint="#d9d6d6")
    n = 7; sl = [(-.056, .018, .018), (-.044, .056, .054), (-.012, .080, .078), (.04, .086, .084), (.12, .080, .080), (.24, .074, .076), (.36, .070, .072), (.405, .066, .068)]; tt = np.unique(np.concatenate([[-.056, -.044], np.linspace(-.012, .405, n * (3 if m.q > .7 else 2 if q else 1) + 1)]))
    for s, sg in SIDES:
        R = curve(sl, tt); R = [(a + d, b + d) for (a, b), d in zip(R, [(.016 * (abs(math.sin(PI * n * (t + .012) / .417)) ** .45 - 1) if q and t > -.012 else 0) for t in tt])]; m.tube([(sg * (.222 + .008 * S(.1, .4, t)), 1.292 - t, .004) for t in tt], R, 11, "quilt", OUTER, arm_w(s), half=True, gloss=.42)
        m.tube([(sg * .230, y, .004) for y in (.888, .884, .866, .860)], [(.052, .054), (.058, .060), (.057, .059), (.044, .046)], 12, "rib", OUTER, arm_w(s), half=True, v=(0, .2), tint="#d9d6d6")
    w = lambda p: band(p[1], [(1.45, "Neck"), (1.36, "Neck"), (1.31, "Chest")]); m.ring([(1.462, .074, .076, .000), (1.470, .094, .096, .000), (1.455, .112, .112, .001), (1.425, .114, .113, .000), (1.412, .104, .103, -.001), (1.398, .118, .112, -.002), (1.372, .124, .112, -.003), (1.352, .118, .098, -.004)], 20, "quilt", OUTER, w, ys=[0] * 8, v=(0, .67), gloss=.42)
    m.ring([(1.462, .074, .076, 0), (1.452, .070, .072, 0), (1.40, .066, .066, 0)], 16, "quilt", OUTER, w, ys=[1.40, 1.452, 1.462], v=(.1, .2), tint="#b9b4ba")
    sh = Shell(PUFF); P = [[sh.at(a, y, (g(y) if y < 1.345 else 0) + o) for a, o in ((-.075, -.004), (-.062, .007), (.062, .007), (.075, -.004))] for y in ys]; m.sheet(P, lambda i, j: (j / 3, .5), torso_w, "plain", OUTER, gloss=.42, tint="#e6e3e6")
    if q: m.sheet([[sh.at(a, y, g(y) + .009) for a in (-.016, .016)] for y in ys], lambda i, j: (.5, .5), torso_w, "shine", NONE, kind=METAL, tint="#aeb4bd"); m.box(sh.at(0, 1.318, .012), (.012, .030, .006), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "shine", NONE, torso_w, bevel=.002, kind=METAL, tint="#aeb4bd")


CARDI_ = [(1.366, .072, .068, -.006), (1.348, .108, .082, -.006), (1.318, .156, .098, -.005), (1.280, .186, .114, -.003), (1.205, .187, .133, .004), (1.125, .172, .147, .011), (1.044, .163, .140, .006), (.967, .167, .144, 0), (.905, .180, .157, 0), (.845, .197, .174, 0)]


@shape
def cardigan(m):          # over everything, always: fine knit, a band with pearl buttons, two little pockets, open on the blouse
    e = 0 if m.q > .7 else .007; CARDI = [(y, a + e, b + e, c) for y, a, b, c in CARDI_]          # (fewer sides cut inside: a little roomier)
    op = vee(1.36, 1.22, .42, .13); coat_body(m, CARDI, "rib", op, fuzz=.35, hem=False, rows=11); sh = Shell(CARDI); sleeves(m, "rib", OUTER, grow=.010, fuzz=.35, n=13); cuffs(m, "rib", OUTER, r=.055, y=(.912, .855), bulge=.005, button=False, fuzz=.35, bit="all", n=13)
    ys = np.linspace(1.362, .845, m.rows(11) + 1)
    for sg in (1, -1):
        P = [[sh.at(sg * (op(y) + e / max(.06, .9 * abs(sh.raw(.5, y)[0]) / .5)), y, o) for e, o in ((-.004, -.004), (-.002, .006), (.011, .008), (.024, .006), (.026, -.002))] for y in ys]; m.sheet(P, lambda i, j: (j / 4 * .1, i / len(ys)), torso_w, "rib", OUTER, fuzz=.35, flip=sg < 0, tint="#d4d0dc")
    m.ring([(1.374, .066, .062, -.008), (1.372, .080, .072, -.008), (1.352, .104, .084, -.007)], 20, "rib", OUTER, torso_w, th=np.concatenate([np.linspace(.55, 2 * PI - .55, m.cols(14) + 1)]), ys=[1.374, 1.368, 1.350], v=(0, .1), fuzz=.35, tint="#d4d0dc") if m.q > .5 else None
    for y in (1.19, 1.12, 1.05, .98, .91): m.button(sh, op(y) + .075, y, .0078, .008, NONE, "#f7f1e6", gloss=.8)
    if m.q > .5: [flap(m, sh, sg * .68, .945, .070, .052, .006, "rib", fuzz=.35) for sg in (1, -1)]
    K = CARDI; m.ring([(y, *(curve(K, yy) + [o, o, 0])) for y, yy, o in ((.876, .876, .000), (.872, .872, .006), (.838, .845, .006), (.835, .845, -.012))], 26, "rib", OUTER, torso_w, ys=[.876, .872, .838, .835], th=np.linspace(.15, 2 * PI - .15, m.cols(26) + 1), v=(0, .15), fuzz=.35)


ROBE = [(1.372, .070, .066, -.006), (1.350, .110, .084, -.006), (1.318, .160, .101, -.005), (1.278, .190, .118, -.002), (1.205, .190, .137, .006), (1.125, .178, .152, .012), (1.03, .174, .150, .006), (.92, .194, .172, 0), (.78, .218, .198, 0), (.60, .244, .226, 0), (.40, .272, .256, 0), (.22, .300, .286, 0), (.105, .318, .306, 0)]


@shape
def robe(m):          # floor-length velour: folds from the yoke, satin bands down the front, at the collar and the wide cuffs, a gold zip
    f = lambda a, y, t: .017 * S(.25, 1, t) * math.cos(9 * a); sh = Shell(ROBE); skirt = lambda p: torso_w(p); P = m.ring(ROBE, 36, "velour", OUTER, skirt, ys=coat_ys(m, ROBE, 16), shape=f, fuzz=1.0, gloss=.10); h = P[-1]; U = [h * [.988, 1, .988] + [0, .002, 0]] + [np.stack([h[:, 0] * k, np.full(len(h), .105 + d), h[:, 2] * k], 1) for k, d in ((.88, .045), (.5, .085), (0, .09))]; m.sheet(U, lambda i, j: (.5, .5), cloth_w, "silk", OUTER, wrap=True, tint="#a08a96")
    wide = [(-.056, .018, .018), (-.044, .050, .048), (-.012, .072, .070), (.04, .078, .076), (.14, .070, .072), (.26, .070, .074), (.36, .078, .084), (.395, .082, .088)]; sleeves(m, "velour", OUTER, prof=wide, fuzz=1.0, gloss=.10, n=14); lite = "#e8cd9c"
    for s, sg in SIDES: m.tube([(sg * .221, y, .004) for y in (.918, .914, .884, .868, .872)], [(.074, .080), (.086, .092), (.090, .096), (.088, .094), (.060, .064)], 14, "silk", NONE, arm_w(s), half=True, v=(.6, .9), gloss=.6, tint=lite)
    necktube(m, [(1.418, .064, .062, -.003), (1.424, .074, .072, -.003), (1.40, .080, .077, -.004), (1.372, .088, .080, -.005), (1.350, .110, .086, -.006)], "silk", NONE, bit="all", gloss=.6, tint=lite, v=(.3, .5)); ys = [1.36] + ys_of(m, ROBE, 16, 1.36)
    for sg in (1, -1): m.sheet([[sh.at(sg * a, y, f(0, y, (1.372 - y) / 1.267) + o) for a, o in ((.007 / .16, .005), (.012 / .16, .011), (.052 / .16 * (1 + .25 * S(1, .1, y)), .011), (.056 / .16 * (1 + .25 * S(1, .1, y)), -.004))] for y in ys], lambda i, j: (.2 + .1 * j, i / len(ys)), torso_w, "silk", NONE, flip=sg < 0, gloss=.6, tint=lite)
    m.sheet([[sh.at(a, y, f(0, y, (1.372 - y) / 1.267) + .0095) for a in (-.045, .045)] for y in ys], lambda i, j: (.5, .5), torso_w, "shine", NONE, tint=GOLD, kind=METAL); m.ball(sh.at(0, 1.318, .018), (.009, .016, .006), 7, 4, "shine", NONE, torso_w, tint=GOLD, kind=METAL)


# ── extras (…C = the same worn over a coat) ──────────────────────────────────────────────────────
OVER = [(y, a + .020, b + .020, c) for y, a, b, c in COAT]


def strap(m, sh, bag, sg=-1, wd=.007, chain=False, tint="#ffffff", slot=ACC, off=.007):
    """across her: from the bag at her hip over the other shoulder and round the back"""
    P = []; N = 12 if m.q > .7 else 8
    for (a0, a1, y0, y1) in ((-sg * -1.05, -sg * .0, 0, 0),): pass
    front = [(sg * .98, .955), (sg * .80, 1.00), (sg * .50, 1.08), (sg * .10, 1.17), (-sg * .30, 1.25), (-sg * .72, 1.315), (-sg * 1.30, 1.342)]; back = [(-sg * 1.95, 1.338), (-sg * 2.45, 1.29), (-sg * 2.85, 1.20), (sg * 2.75, 1.10), (sg * 2.15, 1.02), (sg * 1.60, .965), (sg * 1.20, .945)]; pts = [np.array(sh.at(a, y, off)) for a, y in front + back]; t = np.linspace(0, len(pts) - 1, (3 if m.q > .7 else 1) * (len(pts) - 1) + 1); path = curve([(i, *p) for i, p in enumerate(pts)], t)
    n = [np.array([p[0], .0, p[2]]) if p[1] < 1.31 else np.array([p[0] * .3, 1, p[2] * .3]) for p in path]; n = [q / np.linalg.norm(q) for q in n]; T = np.gradient(path, axis=0); rows = [[p + np.cross(q, t_ / np.linalg.norm(t_)) * e * wd + q * o for e, o in ((-1.15, -.004), (-1, .002), (1, .002), (1.15, -.004))] for p, q, t_ in zip(path, n, T)]; m.sheet(rows, lambda i, j: (.3 + .1 * j, i / len(rows)), torso_w, "shine" if chain else "leather", NONE if chain else slot, tint=GOLD if chain else tint, kind=METAL if chain else CLOTH, gloss=.3)


def _bag(m, over):
    sh = Shell(OVER if over else JUMPER); strap(m, sh, None, wd=.0075); o = np.array(sh.at(-1.02, .925, .044)); w = lambda p: {"Hips": .8, "Spine": .2}; Y = np.array([0, 1., 0]); Z = np.array([-math.sin(1.02), 0, math.cos(1.02)]); X = np.cross(Y, Z)
    m.box(o + Y * -.040, (.180, .120, .060), (X, Y, Z), "leather", ACC, w, bevel=.016, gloss=.45); m.box(o + Y * -.012 + Z * .010, (.186, .070, .056), (X, Y, Z), "leather", ACC, w, bevel=.018, gloss=.45, tint="#f0e8e4"); m.box(o + Y * -.047 + Z * .041, (.030, .020, .008), (X, Y, Z), "shine", NONE, w, bevel=.003, tint=GOLD, kind=METAL)
    if m.q > .5: [m.box(o + X * e * .078 + Y * .030, (.012, .020, .014), (X, Y, Z), "shine", NONE, w, bevel=.003, tint=GOLD, kind=METAL) for e in (1, -1)]


def _kugel(m, over):          # Le Sac Kugel: a sculpted dome in red patent, quilted, a gold frame, a kugel-shaped clasp, a chain
    sh = Shell(OVER if over else JUMPER); strap(m, sh, None, wd=.0058, chain=True); o = np.array(sh.at(-1.02, .915, .052)); w = lambda p: {"Hips": .8, "Spine": .2}; Y = np.array([0, 1., 0]); Z = np.array([-math.sin(1.02), 0, math.cos(1.02)]); X = np.cross(Y, Z); q = m.q > .5
    pr = [(.052, .070, .022), (.046, .092, .030), (.010, .108, .040), (-.045, .120, .046), (-.088, .122, .046), (-.100, .114, .040)]; n = m.cols(20); th = np.linspace(-PI, PI, n + 1); sq = lambda a: math.copysign(abs(a) ** .55, a); P = [[o + X * a * sq(math.sin(t)) + Z * b * sq(math.cos(t)) + Y * y for t in th] for y, a, b in ([(y, *curve(pr, y)) for y in np.linspace(.052, -.100, 9)] if q else pr)]; m.sheet(P, lambda i, j: (abs(th[j]) / PI, i / (len(P) - 1)), w, "leather", ACC, gloss=.95, wrap=True); m.sheet([P[-1], [o + Y * -.100] * (n + 1)], lambda i, j: (.5, .5), w, "leather", ACC, tint="#8a7a7a", wrap=True)
    m.tube([o + Y * (.054 if abs(math.cos(t)) < 2 else 0) + X * .072 * math.sin(t) + Z * .024 * math.cos(t) for t in th], [(.006, .006)] * (n + 1), 6, "shine", NONE, w, front=(0, 1, 0), tint=GOLD, kind=METAL); m.ball(o + Y * .030 + Z * .038, (.017, .015, .012), 10, 6, "shine", NONE, w, tint=GOLD, kind=METAL)
    m.tube([o + X * x + Y * y for x, y in ((-.050, .054), (-.048, .085), (-.030, .112), (0, .122), (.030, .112), (.048, .085), (.050, .054))], [(.0065, .0065)] * 7, 6, "leather", ACC, w, front=(1, 0, 0) if 0 else (0, 0, 1), gloss=.9)
    if q: [m.ball(o + X * x + Y * -.102 + Z * z, (.006, .005, .006), 6, 3, "shine", NONE, w, tint=GOLD, kind=METAL) for x in (-.08, .08) for z in (-.025, .025)]


def _pearls(m, over):          # one string, on the collar (or on the coat's), a little bigger toward the front
    sh = Shell([(y, a + .014, b + .014, c) for y, a, b, c in COAT] if over else [(y, a + .016, b + .016, c) for y, a, b, c in TORSO]); y = lambda a: 1.362 - .098 * max(0, math.cos(a / 2)) ** 5; n = 30
    A = np.linspace(-PI, PI, 400); P = np.array([sh.at(a, y(a), .008) for a in A]); D = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); mid = D[200]; k = m.cols(20)          # (bead beside bead along the string, not degree by degree; under her hair behind, only the string)
    m.tube([sh.at(a, y(a), .006) for a in np.linspace(-PI, PI, k + 1)], [(.006, .006)] * (k + 1), 4, "shine", ACC, torso_w, front=(0, 1, 0), gloss=.8)
    for sg in (1, -1):
        d = 0 if sg > 0 else -.0225
        while abs(d) < .30 and m.q > .5: i = int(np.argmin(np.abs(D - mid - d))); r = .0112 * (1 - .9 * abs(d)); m.ball(P[i], (r, r, r), 6 if m.q > .7 else 8, 3 if m.q > .7 else 3, "shine", ACC, torso_w, gloss=.95); d += sg * r * 2.02


def _wrap(m, over):          # the cashmere travel wrap: twice round, one long end down the front, one down the back, a fringe
    g = .014 if over else 0; w = lambda p: band(p[1], [(1.42, "Neck"), (1.35, "Chest")]) if p[1] > 1.13 else torso_w(p); sh = Shell(OVER if over else [(y, a + .012, b + .012, c) for y, a, b, c in COAT]); n = m.cols(20); th = np.linspace(-PI, PI, n + 1)
    for y0, r, t, dip, ph in ((1.352, .116 + g, .036, .030, .3), (1.392, .098 + g * .6, .032, .016, 2.0)): m.tube([(r * 1.12 * math.sin(a), y0 - dip * math.cos(a) + .006 * math.sin(3 * a + ph), -.004 + r * 1.02 * math.cos(a)) for a in th], [(t * (1 + .10 * math.sin(4 * a + ph)), t * .72) for a in th], 9, "shawl", ACC, w, front=(0, 1, 0), fuzz=.5, v=(0, 3) if 0 else (0, .85))
    def end(a0, top, bot, wd, d):
        R = []; Y = np.linspace(top, bot, m.rows(7) + 1)
        for i, y in enumerate(Y): t = i / (len(Y) - 1); hw = wd * (.55 + .45 * S(0, .35, t)); q = max(.10, abs(sh.raw(.5, y)[0]) / .5); R.append([sh.at(a0 + e * hw / q, y, d * (1 - .5 * t) + .010 + .006 * math.cos(e * 3.2 + 1)) for e in (-1, -.55, 0, .55, 1)])
        m.sheet(R, lambda i, j: (.05 + .9 * j / 4, i / (len(Y) - 1)), torso_w, "shawl", ACC, fuzz=.5, two=True)
    end(.42, 1.330, .84, .075, .030); end(PI - .35, 1.330, .92, .075, .026)


def _belly(m, over):          # the money belt: a flat pouch on a webbing belt, worn in front
    K = OVER if over else [(y, a + .004, b + .004, c) for y, a, b, c in JUMPER]; sh = Shell(K); belt(m, K, .945, .026, .008, "rib", slot=ACC, tint="#b8aca4"); w = torso_w; a = -.42; o = np.array(sh.at(a, .935, .026)); Z = np.array([math.sin(a), 0, math.cos(a)]); Y = np.array([0, 1., 0]); X = np.cross(Y, Z); m.box(o, (.170, .095, .042), (X, Y, Z), "leather", ACC, w, bevel=.018, gloss=.3)
    m.box(o + Y * .022 + Z * .021, (.130, .006, .005), (X, Y, Z), "shine", NONE, w, bevel=.002, kind=METAL, tint="#aeb4bd"); m.box(o + Y * -.018 + Z * .020, (.120, .045, .008), (X, Y, Z), "leather", ACC, w, bevel=.004, tint="#e8ded8", gloss=.3); m.box(o + X * .068 + Y * .010 + Z * .024, (.006, .024, .006), (X, Y, Z), "shine", NONE, w, bevel=.002, kind=METAL, tint="#aeb4bd")


def _zipbag(m, over):          # three zips and a clasp: a rounded crossbody that says no
    sh = Shell(OVER if over else JUMPER); strap(m, sh, None, wd=.011, tint="#d8d8d8"); o = np.array(sh.at(-1.02, .915, .038)); w = lambda p: {"Hips": .8, "Spine": .2}; Y = np.array([0, 1., 0]); Z = np.array([-math.sin(1.02), 0, math.cos(1.02)]); X = np.cross(Y, Z); m.box(o, (.180, .140, .056), (X, Y, Z), "rib", ACC, w, bevel=.024, uvs=(.1, .1, .5, .4)); m.box(o + Y * -.022 + Z * .026, (.150, .070, .018), (X, Y, Z), "rib", ACC, w, bevel=.008, tint="#dcdcdc", uvs=(.1, .1, .4, .3))
    for y, z, l in ((.044, .029, .150), (.018, .029, .150), (-.004, .036, .130)): m.box(o + Y * y + Z * z, (l, .0065, .004), (X, Y, Z), "shine", NONE, w, bevel=.0015, kind=METAL, tint="#c3cad2"); m.box(o + X * (l / 2 - .008) + Y * (y - .010) + Z * (z + .001), (.006, .018, .004), (X, Y, Z), "shine", NONE, w, bevel=.0015, kind=METAL, tint="#c3cad2")


def _backpack(m, over):          # the claw-machine backpack: a clear dome with prizes in it, a little claw on the zip, two straps over her shoulders
    sh = Shell(OVER if over else JUMPER); w = lambda p: band(p[1], [(1.28, "Chest"), (1.12, "Chest"), (.98, "Spine")]); o = np.array(sh.at(PI, 1.115, .070)); X, Y, Z = np.array([-1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, -1.]); m.box(o, (.230, .280, .110), (X, Y, Z), "plain", ACC, w, bevel=.040, gloss=.5); m.box(o + Y * .028 + Z * .052, (.170, .150, .022), (X, Y, Z), "plain", NONE, w, bevel=.018, tint="#5b3a8e", gloss=.9); m.box(o + Y * -.098 + Z * .050, (.180, .056, .026), (X, Y, Z), "plain", NONE, w, bevel=.012, tint="#ff4f9a", gloss=.4)
    if m.q > .5:
        for x, y, r, c in ((-.050, -.022, .024, "#ffd23f"), (.004, -.026, .026, "#ff7a59"), (.052, -.020, .023, "#7be0a6"), (-.024, .006, .020, "#f5f0ff")): m.ball(o + X * x + Y * y + Z * .066, (r, r, r * .6), 8, 5, "plain", NONE, w, tint=c, gloss=.6)
        m.tube([o + Y * y + Z * .070 for y in (.095, .062)], [(.004, .004)] * 2, 5, "shine", NONE, w, kind=METAL, tint="#dfe5ec"); [m.tube([o + X * x + Y * y + Z * .070 for x, y in ((0, .064), (e * .020, .050), (e * .016, .030))], [(.0045, .0045)] * 3, 5, "shine", NONE, w, kind=METAL, tint="#dfe5ec") for e in (-1, 1)]
    for sg in (1, -1):
        A = [(sg * 2.55, 1.255), (sg * 2.20, 1.322), (sg * 1.45, 1.335), (sg * .86, 1.290), (sg * .74, 1.20), (sg * .95, 1.10), (sg * 1.45, 1.03), (sg * 2.1, 1.00), (sg * 2.6, 1.00)]; P = curve([(i, *sh.at(a, y, .008)) for i, (a, y) in enumerate(A)], np.linspace(0, 8, 17 if m.q > .7 else 9)); T = np.gradient(P, axis=0); R = []
        for p, t in zip(P, T): n = np.array([p[0], 0, p[2]]) if p[1] < 1.31 else np.array([p[0] * .4, 1, p[2] * .4]); n = n / np.linalg.norm(n); l = np.cross(n, t / np.linalg.norm(t)); R.append([p + l * e * .015 + n * d for e, d in ((-1.1, -.005), (-1, .004), (1, .004), (1.1, -.005))])
        m.sheet(R, lambda i, j: (.3, .3), torso_w, "plain", ACC, tint="#d0d8e4", flip=sg < 0)


@shape
def pocketbook(m):          # the big one, in the crook of her hand: soft leather, two handles, a clasp: it hangs straight whatever her arm does
    w = on("HangL"); o = np.array([.236, .640, .004]); X, Y, Z = np.array([0, 0, -1.]), np.array([0, 1., 0]), np.array([1., 0, 0]); th = np.linspace(-PI, PI, m.cols(20) + 1); sq = lambda a: math.copysign(abs(a) ** .6, a); pr = [(.085, .112, .010), (.075, .118, .026), (.02, .134, .048), (-.06, .146, .056), (-.105, .142, .054), (-.118, .128, .046)]; Q = [(y, *curve(pr, y)) for y in np.linspace(.085, -.118, m.rows(8) + 1)]
    P = [[o + X * a * sq(math.sin(t)) + Z * b * sq(math.cos(t)) + Y * y for t in th] for y, a, b in Q]; m.sheet(P, lambda i, j: (abs(th[j]) / PI, i / (len(P) - 1)), w, "leather", ACC, gloss=.4, wrap=True); m.sheet([P[-1], [o + Y * -.118] * len(th)], lambda i, j: (.5, .5), w, "leather", ACC, tint="#8a7a7a", wrap=True); m.box(o + Y * .072 + Z * .030, (.040, .026, .010), (X, Y, Z), "shine", NONE, w, bevel=.004, tint=GOLD, kind=METAL)
    for z in (.020, -.020): m.tube([o + X * x + Y * y + Z * z * k for x, y, k in ((-.064, .060, 1.1), (-.062, .100, 1), (-.044, .150, .6), (0, .176, .3), (.044, .150, .6), (.062, .100, 1), (.064, .060, 1.1))], [(.0065, .0065)] * 7, 6, "leather", ACC, w, front=(1, 0, 0), tint="#d8ccc4", gloss=.4)


@shape
def crown(m):          # cardboard, gold foil, felt jewels: the Purim one
    c = HC + [0, .150, -.012]; t = -.10; n = m.cols(28); th = np.linspace(-PI, PI, n + 1); r = lambda y: .222 + .10 * y; up = lambda j: .062 + .058 * abs(math.cos(th[j] * 3.5)); pt = lambda a, y, d=0: c + [(r(y) + d) * math.sin(a), y * math.cos(t) - (r(y) + d) * math.cos(a) * math.sin(t) * -1 * -1, (r(y) + d) * math.cos(a)]
    m.sheet([[pt(a, y if i < 2 else up(j)) for j, a in enumerate(th)] for i, y in enumerate((-.004 if 0 else .0, .030, None))][::-1], lambda i, j: (.5, .2 + .3 * i), on("Head"), "shine", ACC, kind=METAL, two=True, wrap=True); K = 7
    for i in range(K): a = 2 * PI * i / K; m.ball(pt(a, .030, .004), (.013, .015, .008), 7, 4, "plain", NONE, on("Head"), tint=("#d7263d", "#2e86de", "#2fa866")[i % 3], gloss=.9)


@shape
def lanes(m):          # the bowling shirt: cream panels, a wide collar, her name on the pocket (spelled wrong)
    top_body(m, SLIM, "bowling"); sh = Shell(SLIM); sleeves(m, "cotton", n=13, grow=.004); cuffs(m, r=.050, y=(.905, .862), slot=NONE, tint=CREAM); collar(m, sh, "wide", slot=NONE, tint=CREAM, size=.92); placket(m, sh, 1.33, .86, buttons=6, btn="#ffffff"); ribhem(m, .866, .838, SLIM, cell="cotton")
    if m.q > .5: m.bit = "belly"; P = [[(a, y, 0) for a in (.36, .50, .66, .80)] for y in (1.205, 1.165)]; m.on_surface(sh, P, .005, "label", NONE, uv=lambda i, j: (j / 3, i * .5)); m.bit = "back"; m.on_surface(sh, [[(PI + e, y, 0) for e in np.linspace(-.85, .85, 7)] for y in (1.21, 1.16, 1.11, 1.06)], .005, "label", NONE, uv=lambda i, j: (j / 6, .5 + .5 * i / 3)); m.bit = "all"


@shape
def crewtop(m):          # the D & B crew's: raglan sleeves in the other colour, neon letters
    top_body(m, SLIM, "cotton"); sh = Shell(SLIM); sleeves(m, "cotton", slot=NONE, n=13, grow=.003, tint="#ff4fa0") if 0 else sleeves(m, "cotton", n=13, grow=.003); cuffs(m, "rib", r=.048, y=(.900, .860), button=False, slot=NONE, tint="#ff4f9a"); ribhem(m, .870, .838, SLIM); necktube(m, [(1.386, .057, .055, -.005), (1.386, .066, .063, -.005), (1.366, .080, .070, -.006), (1.346, .096, .074, -.006)], "rib", NONE, tint="#ff4f9a", v=(0, .15))
    m.bit = "belly"; m.on_surface(sh, [[(a, y, 0) for a in np.linspace(-.62, .62, 7)] for y in (1.225, 1.17, 1.12, 1.07)], .0045, "neon", NONE, uv=lambda i, j: (j / 6, i / 3), gloss=.3); m.bit = "all"


@shape
def lightup(m):          # the sneakers whose soles flash pink
    sneakers(m); m.K = [(a, 4, .0, .0) if a == NONE and b == CLOTH and abs(m.P[i][1] - .018) < .0195 and m.T[i][0] * 1024 > 958 and m.T[i][1] * 1024 > 318 else (a, b, g, f) for i, (a, b, g, f) in enumerate(m.K)]; m.C = [(1.0, .36, .66) if k[1] == 4 else c for k, c in zip(m.K, m.C)]


for _n, _f in (("money", _belly), ("zipbag", _zipbag), ("backpack", _backpack), ("bag", _bag), ("kugel", _kugel), ("pearls", _pearls), ("wrap", _wrap)):
    SHAPES[_n] = (lambda f: lambda m: f(m, False))(_f); SHAPES[_n + "C"] = (lambda f: lambda m: f(m, True))(_f)


@shape
def headband(m): _headband(m)
@shape
def headbandB(m): _headband(m, 1.085)          # (over the big & bouncy)


def _headband(m, big=1.0):          # padded velvet, high at the crown, thin behind the ears
    n = m.cols(20); path, r, k = [], [], 1.135; tl = .30
    for a in np.linspace(-1.80, 1.80, n + 1): d = np.array([math.sin(a), math.cos(a) * math.cos(tl), math.cos(a) * math.sin(tl)]); f = max(0, math.cos(a * .87)) ** .7; k = 1.03 + .10 * S(1.80, 1.30, abs(a)); e = d / np.sqrt(((d / (HR * [k * big, 1.13 * big, k * big])) ** 2).sum()); path.append(HC + e + d * .012 * f); r.append((.010 + .022 * f, .007 + .017 * f))
    m.tube(path, [(a, b) for a, b in r], 9, "velour", ACC, on("Head"), front=(0, .3, 1) if 0 else (0, 1, .3), fuzz=.9, caps=True) if 0 else m.sheet(*_band(path, r, m.cols(9), HC), wrap=True, cell="velour", slot=ACC, fuzz=.9)


def _band(path, r, n, c):          # a padded strip lying on her head: wide along it, thick away from it
    path = np.array(path); T = np.gradient(path, axis=0); P = []
    for p, t, (w, h) in zip(path, T, r): t = t / np.linalg.norm(t); up = p - c; up = up - t * (up @ t); up /= np.linalg.norm(up); l = np.cross(up, t); P.append([p + l * w * math.sin(a) + up * h * math.cos(a) for a in np.linspace(-PI, PI, n + 1)])
    return np.array(P), (lambda i, j: (i / (len(P) - 1), j / n)), on("Head")


def specs(m, gold, big):
    """big dark glasses on her nose: round-cornered rims, a bridge, arms over the ears"""
    q = m.q > .5; k = m.cols(16); W, H = (.071, .062) if big else (.064, .054); X = .077; front = lambda x, y: float(HR[2] * math.sqrt(max(.05, 1 - (x / HR[0]) ** 2 - (y / HR[1]) ** 2))) ; z = lambda x, y: .0066 + .2024 + .022 - 1.15 * x * x
    for sg in (1, -1):
        sq = lambda a: math.copysign(abs(a) ** .82, a); th = np.linspace(-PI, PI, k + 1); pt = lambda f, t, d: np.array([sg * X + f * W * sq(math.sin(t)), HC[1] + .003 + f * H * sq(math.cos(t)) * (1.0 if math.cos(t) > 0 else .95), 0]) + [0, 0, z(sg * X + f * W * sq(math.sin(t)), 0) + d]
        m.sheet([[pt(f, t, d) for t in th] for f, d in ((0, .010), (.55, .0075), (.86, .002))], lambda i, j: (.5, .5), on("Head"), "plain", NONE, tint=lambda i, j: tuple(c * (1 - .28 * i / 2 * math.cos(th[j])) for c in (.30, .23, .32)), gloss=1.0, wrap=True, flip=True); m.sheet([[pt(f, t, d) for t in th] for f, d in ((.84, .001), (.86, .008), (.99, .009), (1.03, .001), (.99, -.010))], lambda i, j: (j / k, i / 4), on("Head"), "leather", ACC, gloss=.9, wrap=True, flip=True)
        R = [np.array([sg * (X + W * .92), HC[1] + .017, z(X + W * .92, 0) - .002])] + [np.array([sg * math.sin(a) * r_, HC[1] + .017, .0066 + math.cos(a) * r_]) for a, r_ in (((.80, .236), (1.02, .236), (1.22, .230), (1.40, .212)) if q else ((.9, .236), (1.35, .215)))]; m.tube(R, [(.0042, .010)] * len(R), 5, "plain", ACC, on("Head"), front=(0, 1, 0), gloss=.9); m.ball(R[0] + [sg * .004, 0, .004], (.006, .010, .005), 6, 4, "shine", NONE, on("Head"), tint=GOLD, kind=METAL) if gold else None
        if gold and q: m.sheet([[pt(f, t, .0105) for t in th] for f in (.90, .945)], lambda i, j: (j / k, .1 + .3 * i), on("Head"), "shine", NONE, tint=GOLD, kind=METAL, wrap=True, flip=True)
    m.tube([(x, HC[1] + .015 + y, z(0, 0) + .006) for x, y in ((-.020, 0), (-.008, .006), (.008, .006), (.020, 0))], [(.004, .005)] * 4, 5, "plain", ACC if not gold else NONE, on("Head"), front=(0, 1, 0), tint=GOLD if gold else "#ffffff", kind=METAL if gold else CLOTH)


@shape
def shades(m): specs(m, False, False)
@shape
def enormes(m): specs(m, True, True)


@shape
def coffee(m):          # iced, in her right hand
    x, y, z = -.232, .800, .070; w = on("ForeArm.R"); m.ring([(y + .070, .036, .036, 0), (y + .02, .034, .034, 0), (y - .055, .028, .028, 0), (y - .070, .027, .027, 0)], 12, "shine", ACC, w, rows=3, x0=x, half=False, gloss=.8, v=(0, .4)) if 0 else m.tube([(x, y + d, z) for d in (.070, .03, -.03, -.070, -.0701)], [(.038, .038), (.036, .036), (.032, .032), (.030, .030), (.0005, .0005)], 12, "cotton", ACC, w, gloss=.8); m.tube([(x, y + d, z) for d in (.030, .029, -.012, -.013)], [(.036, .036), (.0385, .0385), (.0365, .0365), (.032, .032)], 12, "crepe", NONE, w, tint="#efe3cf")
    m.tube([(x, y + d, z) for d in (.104, .103, .092, .078, .072, .068, .067)], [(.0005, .0005), (.012, .012), (.030, .030), (.038, .038), (.042, .042), (.042, .042), (.036, .036)], 12, "shine", NONE, w, tint="#f4f8fa", gloss=1.0); m.tube([(x + .012 * t, y + .09 + .085 * t, z + .012 * t) for t in (0, .5, 1)], [(.0045, .0045)] * 3, 6, "plain", NONE, w, tint="#58b368")


# ── herself ──────────────────────────────────────────────────────────────────────────────────────
def hr(dy): v = min(1, abs(dy) / HR[1]); r = math.sqrt(max(0, 1 - v ** 2.25)); return HR[0] * r, HR[2] * r


@shape
def head(m):
    """her head: the eyes and the mouth are laid over the skin by the shader (two rectangles of the front), so a face costs no cut-outs and no second draw"""
    fine = m.q > .7; EY, MO = (.0975, .0975 - .185 * 96 / 112, .1353), (-.065, -.165, .074); Y = [.218, .206, .182, .150, EY[0], .075, .035, -.005, EY[1], MO[0], -.112, MO[1], -.180, -.195, -.211, -.218] if fine else [.218, .18, EY[0], .035, EY[1], MO[0], MO[1], -.19, -.218]; X = [0, .074, .106, .1353] if fine else [0, .074, .1353]; side = [.80, 1.05, 1.35, 1.7, 2.05, 2.4, 2.75, PI] if fine else [1.0, 1.5, 2.1, PI]
    P = []
    for y in Y: rx, rz = hr(y); k = min(1, rx / .172); f = [math.asin(min(.999, x * k / max(rx, 1e-6))) if rx > 1e-6 else x / .2 for x in X]; h = f + [max(s, f[-1] + .05) for s in side]; P.append([(a, y) for a in [-q for q in h[::-1]][:-1] + h])
    C = len(P[0]); mid = len(P[0]) // 2; pt = lambda a, y: HC + [hr(y)[0] * math.sin(a), y, hr(y)[1] * math.cos(a)]; ip = lambda i: P[i]; e0, e1, m0, m1 = (Y.index(q) for q in (EY[0], EY[1], MO[0], MO[1])); xi = X.index(.1353); xm = 1; made = {}
    face = lambda a: .5 + (.42 * math.sin(a) if abs(a) < PI / 2 else math.copysign(.42 + .08 * (abs(a) - PI / 2) / (PI / 2), a))
    def corner(i, j, kind):
        key = (i, j, kind)
        if key not in made:
            a, y = P[i][j]; n = np.array([math.sin(a) / HR[0], y / HR[1] ** 2 * 1.0, math.cos(a) / HR[2]]) if abs(y) < .2179 else np.array([0, y, 0]); n[1] = y / HR[1] / HR[1] * HR[1] / max(.25, hr(y)[0] / HR[0]) if abs(y) < .2179 else y; n /= np.linalg.norm(n); c = (1, 1, 1); d = j - mid; x = math.copysign(X[min(abs(d), len(X) - 1)], d) if d else 0
            if kind == EYES: c = ((x / EY[2] * .39 + .5), (EY[0] - y) / .185, 0)
            if kind == MOUTH: c = ((x / MO[2] * .44 + .5), .13 + .74 * (MO[0] - y) / (MO[0] - MO[1]), 0)
            made[key] = m.corner(pt(a, y), n, uv_at("head", face(a), (.218 - y) / .436), c, (SKIN, kind, .10, .30), {"Head": 1})
        return made[key]
    for i in range(len(Y) - 1):
        for j in range(C - 1):
            d = (abs(j - mid) if j >= mid else abs(j + 1 - mid)); kind = EYES if e0 <= i < e1 and d < xi else MOUTH if m0 <= i < m1 and d < xm else CLOTH; q = [corner(a, b, kind) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
            for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                a, e, f = (np.array(m.P[k]) for k in t)
                if np.linalg.norm(np.cross(e - a, f - a)) > 1e-9: m.I.append(t); m.B.append("head")
    m.bit = "head"; m.ball(HC + [0, -.032, hr(-.032)[1] + .001], (.019, .017, .019), 9, 6, "skin", SKIN, on("Head"), tint="#fff0ea", fuzz=.3)
    m.ring([(1.445, .062, .062, .0), (1.40, .060, .060, -.003), (1.36, .064, .061, -.006), (1.325, .086, .066, -.006)], 12, "skin", SKIN, lambda p: band(p[1], [(1.43, "Head"), (1.375, "Neck"), (1.32, "Chest")]), rows=4, tint="#f4dfd8"); m.bit = "all"
    for s, sg in SIDES:          # her hands: a palm, four soft fingers that curl, a thumb
        w = on("ForeArm." + s); o = np.array([sg * .221, .8645, .004]); m.bit = "hands"; dn = lambda t, x=0, z=0: o + [sg * -x, -t, z]
        m.tube([dn(-.030), dn(.012), dn(.040), dn(.066), dn(.084)], [(.029, .031), (.029, .034), (.026, .043), (.025, .045), (.021, .042)], 10, "skin", SKIN, w, fuzz=.3)
        if m.q > .7:
            for i in range(4): z = .0315 - .0205 * i; L = (.058, .066, .062, .048)[i]; m.tube([dn(.066, .000, z), dn(.084, .002, z), dn(.084 + L * .5, .007, z * .96), dn(.084 + L * .88, .015, z * .92), dn(.084 + L, .019, z * .92)], [(.0125, .0110), (.0130, .0112), (.0125, .0108), (.0110, .0098), (.0004, .0004)], 7, "skin", SKIN, w, fuzz=.3)
        else: m.tube([dn(.070), dn(.10, .003), dn(.130, .010), dn(.150, .016), dn(.152, .016)], [(.022, .041), (.021, .040), (.018, .034), (.010, .022), (.0005, .0005)], 7, "skin", SKIN, w, fuzz=.3)
        m.tube([dn(.012, .006, .024), dn(.030, .010, .044), dn(.056, .015, .058), dn(.078, .020, .060), dn(.084, .021, .060)], [(.013, .013), (.0145, .0135), (.0130, .0125), (.0100, .0100), (.0004, .0004)], 7, "skin", SKIN, w, fuzz=.3)
    m.bit = "all"


def old_hair(m, part, roll=.74):
    """a wig of the new people's (artblock/people.py), on her head"""
    import people as PP, luluskin as LS; PP.ROLL = roll; b = PP.Body("hair", {1.0: 1.35, .6: .8, .38: .5}.get(m.q, m.q)); PP.hair(b); names = list(PP.B); at = {}; keep = PP.PT[part]
    for t in b.I:
        if b.X[t[0]][0] != keep: continue
        for v in t:
            if v in at: continue
            W = {names[j]: w for j, w in zip(b.JJ[v], b.W[v]) if w > 0}; p = LS.fit(np.asarray(b.P[v], float), W); u, y = b.T[v]; W2 = {}
            for k, w in W.items(): W2[LS.TO[k]] = W2.get(LS.TO[k], 0) + w
            at[v] = m.corner(p, b.N[v], (u, (384 + (y * 1024 - 384) * 160 / 128) / 1024), (1, 1, 1), (HAIR, CLOTH, .45, .0), W2)
        m.I.append(tuple(at[v] for v in t)); m.B.append("hair")


@shape
def sheitel(m):
    """hers: full and long, a soft roll of fringe, two thick front locks that end on her shoulders"""
    n, k = m.cols(26), 1.12; rows = m.rows(13); th = np.linspace(-PI, PI, n + 1); top = HR[1] * k; q90 = top * PI / 2; fr = lambda a: abs(a) / PI; P = []
    lo = lambda a: .088 - .455 * S(.27, .37, fr(a)) + .040 * S(.50, .34, fr(a)) * S(.27, .34, fr(a)) + .010 * math.sin(a * 8)
    grow = lambda a, y: .036 * S(.02, -.15, y) + .010 * math.sin(y * 33 + .6 * math.cos(3 * a)) * S(-.1, -.2, y) - .026 * S(-.27, -.40, y)
    for i in range(rows + 1):
        r = []
        for a in th:
            f = lo(a); d = i / rows * (math.acos(min(1, f / top)) * top if f >= 0 else q90 - f); y = top * math.cos(d / top) if d < q90 else q90 - d; rx, rz = hr(max(min(HR[1] * .9999, y / k), -HR[1] * .55)); g = grow(a, y); tuck_ = .055 * S(-.15, -.30, y) * S(1.75, 1.0, abs(a)); r.append(HC + [(rx * k + g) * math.sin(a) * (1 - .10 * tuck_ / .055), y, (rz * k + g) * math.cos(a) - tuck_] if i else HC + [0, top, 0])
        P.append(r)
    m.sheet(P, lambda i, j: (j / n, .02 + .96 * i / rows), head_w, "hair", HAIR, gloss=.45, wrap=True, cut=lambda i, j: "hair")
    m.bit = "hair"; F, R = [], []; c = 14 if m.q > .7 else 8
    for i in range(c + 1): a = (i / c - .5) * 2; t = a * 1.17; g = max(.05, (1 - abs(a) ** 2.8) ** .6); F.append(HC + [math.sin(t) * .211, .127 - .036 * a * a + .011 * a, math.cos(t) * .205]); R.append((.043 * g, .040 * g))
    P = []
    for p, (h, d) in zip(F, R): o = p - HC; o[1] = 0; o /= np.linalg.norm(o); P.append([p + np.array([0, 1, 0]) * h * math.cos(q) + o * d * math.sin(q) for q in np.linspace(-PI, PI, m.cols(12) + 1)])
    m.sheet(P, lambda i, j: (.1 + .55 * i / c, .06 + .40 * (1 - math.cos((j / m.cols(12) * 2 - 1) * PI)) / 2), head_w, "hair", HAIR, gloss=.45, wrap=True, flip=True)
    L = [(.170, .120, .110, .012), (.190, .085, .112, .026), (.206, .020, .106, .034), (.214, -.060, .098, .040), (.212, -.140, .096, .044), (.198, -.215, .106, .046), (.194, -.275, .120, .042), (.202, -.330, .122, .032), (.206, -.372, .112, .016), (.206, -.388, .106, .001)]; t = np.linspace(0, len(L) - 1, m.rows(14) + 1); L = curve([(i, *l) for i, l in enumerate(L)], t); k = m.cols(14); q = np.linspace(-PI, PI, k + 1)
    for sg in (1, -1):          # (a ribbon of strands, wide from her face to her ear, with a wave in it)
        P = [[HC + [sg * x + r * .74 * (1 + .12 * math.cos(5 * a + 2 * y)) * math.sin(a), y, z + r * 1.30 * (1 + .12 * math.cos(5 * a + 2 * y)) * math.cos(a)] for a in q] for x, y, z, r in L]; m.sheet(P, lambda i, j: (.08 + .30 * j / k, .16 + .80 * i / (len(L) - 1)), head_w, "hair", HAIR, gloss=.45, wrap=True)
    m.bit = "topshades"; topshades(m); m.bit = "all"


def salon_hair(m, file, tris):
    """Fabio's two styles as he makes them (today's rigs), on her new head: the same curls, with a third of the corners"""
    import bpy
    b = open(os.path.join(HERE, "..", "..", "assets", file), "rb").read(); l = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + l]); D = b[28 + l:]
    def rd(i): a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]; t = {5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]; n = 3 if a["type"] == "VEC3" else 1; assert not v.get("byteStride") or v["byteStride"] == 12; return np.frombuffer(D, t, a["count"] * n, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, n)
    pr = next(p for me in J["meshes"] for p in me["primitives"] if J["materials"][p["material"]]["name"] == "Hair"); P = rd(pr["attributes"]["POSITION"]).astype(float); I = rd(pr["indices"]).reshape(-1, 3).astype(int); P = np.stack([P[:, 0] * 1.09, 1.594 + (P[:, 1] - 1.562) * 1.10, P[:, 2] * 1.11 + .006], 1)
    me = bpy.data.meshes.new("h"); me.from_pydata([tuple(p) for p in P], [], [tuple(int(i) for i in t) for t in I]); o = bpy.data.objects.new("h", me); bpy.context.scene.collection.objects.link(o); w = o.modifiers.new("w", "WELD"); w.merge_threshold = .0004; d = o.modifiers.new("d", "DECIMATE"); d.ratio = min(1, tris / len(I)); dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).to_mesh(); e.calc_loop_triangles(); V = np.array([v.co for v in e.vertices]); N = np.array([v.normal for v in e.vertices]); T = [tuple(t.vertices) for t in e.loop_triangles]; bpy.data.objects.remove(o)
    at = {}
    for t in T:
        if np.linalg.norm(np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]])) < 1e-10: continue
        A = [math.atan2(V[v][0], V[v][2]) / PI for v in t]; back = max(A) - min(A) > 1          # (the picture's two ends meet behind her)
        q = []
        for v, a in zip(t, A):
            a = a + 2 if back and a < 0 else a; key = (v, round(a, 4))
            if key not in at: at[key] = m.corner(V[v], N[v], uv_at("hair", (a + 1) / 3, np.clip((1.88 - V[v][1]) / .80, 0, 1)), (1, 1, 1), (HAIR, CLOTH, .45, 0), head_w(V[v]))
            q.append(at[key])
        m.I.append(tuple(q)); m.B.append("tower" if max(V[v][1] for v in t) > 1.775 and file.endswith("avigail.glb") else "hair")          # (what goes up under a hat: wardrobe.js)
    n = m.cols(18); th = np.linspace(-PI, PI, n + 1); k = 1.045; top = HR[1] * k; R = m.rows(6); P = []          # (her own hair under it, close to the head)
    for i in range(R + 1):
        r = []
        for a in th: f = (.125 - .175 * S(.28, .46, abs(a) / PI)) * 1.1; d = i / R * (math.acos(min(1, f / top)) * top if f >= 0 else top * PI / 2 - f); y = top * math.cos(d / top) if d < top * PI / 2 else top * PI / 2 - d; h = hr(max(min(HR[1] * .9999, y / k), -HR[1] * .55)); r.append(HC + [h[0] * k * math.sin(a), y, h[1] * k * math.cos(a)] if i else HC + [0, top, 0])
        P.append(r)
    m.sheet(P, lambda i, j: (j / n, .1 + .6 * i / R), on("Head"), "hair", HAIR, gloss=.45, wrap=True, cut=lambda i, j: "hair")


@shape
def bouncy(m): salon_hair(m, "lulu_rig_bouncy.glb", {1.0: 1900, .6: 800}.get(m.q, 380))
@shape
def avigail(m): salon_hair(m, "lulu_rig_avigail.glb", {1.0: 3000, .6: 1100}.get(m.q, 420))


def topshades(m):          # pushed up into her hair, as she always has them
    k = m.cols(14); up, out = np.array([0, .60, -.80]), np.array([0, .80, .60])
    for sg in (1, -1):
        c = HC + [sg * .073, .222, .128]; side = np.array([sg, 0, -.22]); side /= np.linalg.norm(side); th = np.linspace(-PI, PI, k + 1); pt = lambda f, t, d: c + side * sg * f * .062 * math.sin(t) + up * f * .044 * math.cos(t) + out * d
        m.sheet([[pt(f, t, d) for t in th] for f, d in ((0, .016), (.6, .013), (.88, .007))], lambda i, j: (.5, .5), on("Head"), "plain", NONE, tint=lambda i, j: tuple(c * (1 - .28 * i / 2 * math.cos(th[j])) for c in (.32, .24, .32)), gloss=1.0, wrap=True, flip=True); m.sheet([[pt(f, t, d) for t in th] for f, d in ((.86, .006), (.90, .012), (1.02, .010), (1.03, -.012))], lambda i, j: (j / k, .5), on("Head"), "plain", NONE, tint="#2a2028", gloss=.9, wrap=True, flip=True)
        q = lambda th_, y, o: (lambda r: HC + [sg * math.sin(th_) * (r[0] * 1.125 + o), y, math.cos(th_) * (r[1] * 1.125 + o)])(hr(y / 1.125)); m.tube([c + side * .060 + out * .002, q(1.02, .185, .008), q(1.25, .160, .004), q(1.50, .132, -.004), q(1.65, .110, -.016)], [(.004, .007)] * 5, 5, "plain", NONE, on("Head"), front=(0, 1, 0), tint="#2a2028", gloss=.9)
    m.tube([HC + [x, .226 + y, .140] for x, y in ((-.020, 0), (0, .005), (.020, 0))], [(.004, .005)] * 3, 5, "plain", NONE, on("Head"), front=(0, 1, 0), tint="#2a2028", gloss=.9)


# ── what the jobs wear: uniforms.py (it uses everything above) ──
sys.modules.setdefault("pieces", sys.modules[__name__]); import uniforms, modern


# ── out ──────────────────────────────────────────────────────────────────────────────────────────
SLOT = {**{k: "top" for k in ("lanes", "crewtop", "flannel", "blouse", "buttondown", "silk", "cable", "turtle")}, **{k: "skirt" for k in ("aline", "tennis", "navypleat", "satin", "straight", "couture")}, **{k: "shoes" for k in ("lightup", "flats", "sneakers", "sensible", "loafers")}, "legs": "legs", "head": "head", "sheitel": "hair", "bouncy": "hair", "avigail": "hair", **{k: "outer" for k in ("camel", "wool", "trench", "puffer", "cardigan", "robe")}, **modern.SLOT}
STAND = {"head": "head", "hair": "sheitel", "top": "blouse", "skirt": "aline", "legs": "legs", "shoes": "flats"}          # (what shades a piece: herself in her own clothes)


def base():
    """her skeleton with the cloth's bones and her three clips, and one unseen triangle so the loader makes the skin"""
    f = os.path.join(HERE, "..", "..", "assets", "lulu_rig.glb"); b = open(f, "rb").read(); l = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + l]); D = b[28 + l:]; N = J["nodes"]; hips = next(i for i, n in enumerate(N) if n["name"] == "Hips"); at = {n["name"]: i for i, n in enumerate(N)}
    for k in ("SkF1", "SkF2", "SkB1", "SkB2", "HangL", "HangR", "Lap"): N.append({"name": k}); N[hips].setdefault("children", []).append(len(N) - 1); at[k] = len(N) - 1
    sk = J["skins"][0]; old = [N[i]["name"] for i in sk["joints"]]; ib = J["accessors"][sk["inverseBindMatrices"]]; v = J["bufferViews"][ib["bufferView"]]; IB = np.frombuffer(D, "<f4", ib["count"] * 16, v.get("byteOffset", 0) + ib.get("byteOffset", 0)).reshape(-1, 16); buf, views, acc = bytearray(), [], []
    def put(a, ct, ty, **k):
        while len(buf) % 4: buf.append(0)
        views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": a.nbytes}); buf.extend(a.tobytes()); acc.append({"bufferView": len(views) - 1, "componentType": ct, "count": len(a), "type": ty, **k}); return len(acc) - 1
    hang = {"HangL": (.221, .80), "HangR": (-.221, .80)}; rows = []
    for j in JOINTS: M = IB[old.index(j if j in old else "Hips")].copy(); rows.append(M)
    prim = {"attributes": {"POSITION": put(np.array([[0, 1, 0]] * 3, "<f4"), 5126, "VEC3", min=[0, 1, 0], max=[0, 1, 0]), "JOINTS_0": put(np.zeros((3, 4), "u1"), 5121, "VEC4"), "WEIGHTS_0": put(np.array([[1, 0, 0, 0]] * 3, "<f4"), 5126, "VEC4")}, "indices": put(np.array([0, 1, 2], "<u2"), 5123, "SCALAR"), "material": 0}; ibm = put(np.array(rows, "<f4"), 5126, "MAT4"); seen = {}
    def copy(i):
        if i not in seen: a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0); n = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[a["type"]]; assert a["componentType"] == 5126 and not v.get("byteStride"); seen[i] = put(np.frombuffer(D, "<f4", a["count"] * n, o).reshape(a["count"], n).copy(), 5126, a["type"], **{k: a[k] for k in ("min", "max") if k in a})
        return seen[i]
    for a in J["animations"]:
        for q in a["samplers"]: q["input"] = copy(q["input"]); q["output"] = copy(q["output"])
    while len(buf) % 4: buf.append(0)
    g = {**{k: J[k] for k in ("scene", "scenes") if k in J}, "asset": {"version": "2.0", "generator": "Lulu pieces"}, "nodes": N, "meshes": [{"name": "LuluBody", "primitives": [prim]}], "materials": [{"name": "Lulu"}], "skins": [{**sk, "joints": [at[j] for j in JOINTS], "inverseBindMatrices": ibm}], "animations": J["animations"], "accessors": acc, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}; js = json.dumps(g, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); f = os.path.join(OUT, "base.glb"); open(f, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(buf)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(buf), 0x004E4942) + bytes(buf)); print("base.glb %d KB" % (os.path.getsize(f) // 1024))


def build(name, q): m = Piece(q); SHAPES[name](m); return m


STOOD = {}
def _stand(s): STOOD.update(s)
def one(n):
    L = [build(n, q) for q in (1.0, .6, .38)]; sl = SLOT.get(n, "acc"); over = [v for k, v in STOOD.items() if k != sl and not (sl == "outer" and k == "top") and not (n == "robe" and k in ("skirt", "legs")) and k not in uniforms.BARE.get(n, modern.BARE.get(n, ()))]; aos = [modern.soft(n, m, occlusion(m, over, rays=48 if i == 0 else 32)) for i, m in enumerate(L)]; b = write(os.path.join(OUT, n + ".bin"), n, L[1:], aos[1:]) + write(os.path.join(OUT, n + ".near.bin"), n, L[:1], aos[:1]); return "%-11s %5d %5d %5d tris  %4d KB" % (n, *(len(m.I) for m in L), b // 1024), b


def main():
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else list(SHAPES); os.makedirs(OUT, exist_ok=True); stand = {k: build(v, .6) for k, v in STAND.items()}; total = 0
    if "--only" not in sys.argv or "base" in only: base()
    from multiprocessing import Pool
    with Pool(min(8, os.cpu_count() or 1), _stand, (stand,)) as p:
        for line, b in p.imap(one, [n for n in only if n in SHAPES]): total += b; print(line, flush=True)
    print("all: %d KB" % (total // 1024))


if __name__ == "__main__": main()
