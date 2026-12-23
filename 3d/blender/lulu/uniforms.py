"""WHAT THE JOBS WEAR on the new Lulu: one shape a job (its clothes + what it carries), one more size worn over a coat (…C: the things alone, the coat stays the coat), and what sits on her
head (in two sizes: …B over the big & bouncy). A job's jacket takes the colour of her TOP (a navy blazer is navy, her blue blouse makes a blue one) and brings its own shirt, so it fits whatever
she had on: wardrobe.js leaves her own top out. Loaded by pieces.py, whose tools it uses."""
from pieces import *
from pieces import _band
SILVER, STEEL, DARK, RED, BLUE, LEAF = "#c9d2dc", "#aeb4bd", "#1c1a20", "#c8283a", "#1c5fb0", "#1f5a34"
BARE = {}          # what of herself isn't under a shape (pieces.py › one: it would shade it)
UP = np.array([0, 1., 0])


# ── fewer corners ────────────────────────────────────────────────────────────────────────────────
def few(m):          # (a uniform is many small things: each takes as many sides as it is asked for, not six at least)
    def cols(n, even=True): k = max(3, int(round(n * m.q))); return k + (k & 1) if even and n >= 20 else k
    m.cols = cols; m.marks = [1.350, 1.318]
    if m.q < .5: m.rows = lambda n: max(2, int(round(n * .36)))
    return m


def box(m, c, size, axes, cell, slot, w, bevel=.012, uvs=(0, 0, 1, 1), **k):
    """m.box, or a plain one where its soft edges can't be seen: small things, and everything from far away"""
    big = max(size)
    if m.q > .5 and big > (.045 if m.q > .7 else .12): m.box(c, size, axes, cell, slot, w, bevel=bevel, uvs=uvs, **k); return
    if m.q < .5 and big < .05: return
    c = np.asarray(c, float); X, Y, Z = (np.asarray(a, float) * h / 2 for a, h in zip(axes, size)); u = lambda i, j: (uvs[0] + (uvs[2] - uvs[0]) * j, uvs[1] + (uvs[3] - uvs[1]) * i); g = .86 if m.q > .5 else 1; f = lambda a, b, z: c + X * a * (g if z > 0 else 1) + Y * b * (g if z > 0 else 1) + Z * z
    m.sheet([[f(-1, 1, 1), f(1, 1, 1)], [f(-1, -1, 1), f(1, -1, 1)]], u, w, cell, slot, **k); R = [(1, 1), (1, -1), (-1, -1), (-1, 1)]
    for (a, b), (p, q) in zip(R, R[1:] + R[:1]): m.sheet([[f(a, b, 1), f(a, b, -1)], [f(p, q, 1), f(p, q, -1)]], u, w, cell, slot, **k)
    if big > .12: m.sheet([[f(1, 1, -1), f(-1, 1, -1)], [f(1, -1, -1), f(-1, -1, -1)]], u, w, cell, slot, **k)


def button(m, *a, **k):
    if m.q > .5: m.button(*a, **k)          # (nobody sees a button from across the street)


def band_round(m, sh, op, low, prof, slot, tint="#ffffff", cell="rib", rows=6, fuzz=0.0, gloss=0.0, neck=1.366, ys=None, grow=0.0, wide=.45):
    """the edge of an open front, from its lower end up, round the back of her neck and down again, in one piece: prof [(how far from the edge, how far out)]. At her neck it stands on the garment's top"""
    if m.q < .5: prof = [(e, o + (.005 if o > 0 else 0)) for e, o in prof]
    ys = [y for y in (ys if ys is not None else np.linspace(neck, low, m.rows(rows) + 1)) if y < neck - .004]; q = lambda y: max(.10, abs(sh.raw(.5, y)[0]) / .5); A = [PI] + ([2.45, 1.85, 1.35, .95] if m.q > .7 else [2.2, 1.3] if m.q > .5 else [1.6])
    for sg in (1, -1):
        P = [[sh.at(sg * a, neck - e * wide * (.55 + .45 * S(PI, .9, a)), o) for e, o in prof] for a in A if a > op(neck) + .12] + [[sh.at(sg * (op(y) + e * (1 + grow * S(1.05, 1.3, y)) / q(y)), y, o) for e, o in prof] for y in [neck - .010] + list(ys)]; m.sheet(P, lambda i, j: (j / (len(prof) - 1) * .12, i / len(P)), torso_w, cell, slot, tint=tint, fuzz=fuzz, gloss=gloss, flip=sg < 0)


def wrist(m, cell="cotton", slot=TOP, r=.050, y=(.905, .862), bulge=.004, n=12, tint="#ffffff", button=False, bit="all", **k):          # a sleeve's end
    for s, sg in SIDES: x = sg * .221; Y = [(y[0] + .001, r - .004), (y[0] - .004, r + bulge), (y[1], r + bulge * .7), (y[1] + .003, r - .014)]; Y = Y if m.q > .7 else Y[1:] if m.q > .5 else Y[1:3]; m.tube([(x, a, .004) for a, _ in Y], [(b, b * 1.05) for _, b in Y], n, cell, slot, arm_w(s), half=True, v=(.8, 1) if cell != "rib" else (0, .2), tint=tint, **k)


def girdle(m, keys, y, h, off, cell, slot=OUTER, n=24, **k):          # a belt
    K = [(y + h / 2 + .0005, -.004), (y + h / 2, off), (y - h / 2, off), (y - h / 2 - .0005, -.004)]; K = K if m.q > .5 else K[1:3]; K = [(yy, *(curve(keys, yy) + [o, o, 0])) for yy, o in K]; m.ring(K, n, cell, slot, torso_w, ys=[q[0] for q in K], v=(.1, .3), **k)


def leaf(m, sh, kind="point", cell="cotton", slot=TOP, off=.007, tint="#ffffff", size=1.0, top=1.388, bit="all", gloss=0.0, fuzz=0.0):
    """a shirt's collar under a jacket's: it stands a little, falls to two points in front, and lies close at the sides and behind, where the jacket's comes over it"""
    n = 9 if m.q > .7 else 6 if m.q > .5 else 3
    for sg in (1, -1):
        P = []
        for i, t in enumerate((0, .06, .5, 1.0) if m.q > .5 else (0, 1.0)):
            row = []
            for j in range(n + 1):
                f = (j / n) ** 1.35; a = .05 + (PI - .05) * f; k = S(.42, .12, f); lie = .30 + .70 * k
                if kind == "point": d = (.060 + .052 * S(.32, .03, f) - .012 * S(.03, .0, f)) * size; a2 = a + .10 * t * S(.35, .0, f)
                else: d = (.066 + .016 * S(.4, .1, f)) * size * (1 - .62 * S(.12, .0, f) ** 1.5); a2 = a + .05 * t
                y = top - d * t * (.62 + .38 * k); row.append(sh.at(sg * min(PI, a2), y, (.004, off + .008 * lie, off + .005 * lie, off * lie)[i if m.q > .5 else i * 3]))
            P.append(row)
        m.sheet(P, lambda i, j: (.1 + .8 * j / n, .1 + .1 * i), torso_w, cell, slot, tint=tint, gloss=gloss, fuzz=fuzz, flip=sg < 0)


def rever(m, sh, open_, y0, y1, wide=.075, cell="wool", gloss=0, fuzz=0, off=.007, slot=OUTER, tint="#ffffff", collar_w=.075):
    """a jacket's lapels and the collar that meets them with a notch (pieces.py › lapels, for a smaller figure: from far away one piece)"""
    if m.q > .7: lapels(m, sh, open_, y0, y1, wide=wide, cell=cell, gloss=gloss, fuzz=fuzz, off=off, slot=slot, tint=tint, collar_w=collar_w); return
    n = 4 if m.q > .5 else 2
    for sg in (1, -1):
        P = []
        for i in range(n + 1): t = i / n; y = y0 + (y1 - y0) * t; wd = wide * (.30 + .70 * S(0, .22, t)) * (1 - S(.35, 1, t)) ** .8 + .002; a = open_(y); q = max(.09, abs(sh.raw(.5, y)[0]) / .5); L = [(a - .02, y, -.004), (a, y, off + .004), (a + wd / q, y + .014 * (1 - t), off + .001), (a + wd * 1.02 / q, y + .014 * (1 - t), off - .007)]; P.append([sh.at(sg * b, yy, o) for b, yy, o in (L if m.q > .5 else L[1:3])])
        m.sheet(P, lambda i, j: (.1 + .2 * j, .1 + .5 * i / n), torso_w, cell, slot, gloss=gloss, fuzz=fuzz, flip=sg < 0, tint=tint); k = 5 if m.q > .5 else 3; P = []
        for r, t in enumerate((0, .5, 1) if m.q > .5 else (0, 1)): P.append([sh.at(sg * min(PI, open_(y0) * .9 + (PI - open_(y0) * .9) * (j / k) + .12 * t * S(.3, 0, j / k)), y0 + .012 - collar_w * (1 + .25 * S(.35, .0, j / k)) * t, (off + .010, off + .012, off + .001)[r if m.q > .5 else r * 2]) for j in range(k + 1)])
        m.sheet(P, lambda i, j: (.1 + .8 * j / k, .1 + .1 * i), torso_w, cell, slot, gloss=gloss, fuzz=fuzz, flip=sg < 0, tint=tint)


# ── tools ────────────────────────────────────────────────────────────────────────────────────────
def dye(m, i0, slot, tint="#ffffff", frm=OUTER):
    """everything made since corner i0 in slot `frm` becomes somebody else's colour"""
    t = rgb(tint)
    for i in range(i0, len(m.P)):
        if m.K[i][0] == frm: m.K[i] = (slot, *m.K[i][1:]); m.C[i] = tuple(a * b for a, b in zip(m.C[i], t))


def frame(sh, a, y, off=0.0):          # a place on a garment: its middle, and across / up / out there
    Z = sh.normal(a, y); Y = UP - Z * Z[1]; Y /= np.linalg.norm(Y); return np.array(sh.at(a, y, off)), (np.cross(Y, Z), Y, Z)


def turned(F, r): X, Y, Z = F; c, s = math.cos(r), math.sin(r); return X * c + Y * s, Y * c - X * s, Z
def disc(r, n, ry=None, wave=0.0, k=0): return [((r + wave * math.cos(k * a)) * math.cos(a), ((ry or r) + wave * math.cos(k * a)) * math.sin(a)) for a in np.arange(n) * 2 * PI / n]
def rect(w, h, b=.006): w, h = w / 2, h / 2; return [(w, -h + b), (w, h - b), (w - b, h), (-w + b, h), (-w, h - b), (-w, -h + b), (-w + b, -h), (w - b, -h)]
SHIELD = [(0, -1.12), (.62, -.62), (.92, .05), (.84, .62), (.40, .72), (0, .98), (-.40, .72), (-.84, .62), (-.92, .05), (-.62, -.62)]


MID = lambda m: .5 < m.q < .7          # (the level she's seen at from across the street: rims, backs and roundings thinner than a pixel there are left out; near keeps them all)


def plate(m, o, F, line, h, cell="shine", slot=NONE, w=torso_w, tint=GOLD, kind=METAL, gloss=.3, dome=.0, card=None, fuzz=0, back=False, rim=True):
    """a flat thing with a soft edge: a badge, a card, a seal. line = its outline (across, up), against the clock · card (x0, y0, x1, y1) = which part of the printed cards lies on its face"""
    X, Y, Z = F; L = np.array(list(line) + [line[0]], float); e = np.abs(L).max(0); at = lambda k, z: [o + X * x * k + Y * y * k + Z * z for x, y in L]; rows = [at(0, h + dome), at(.93, h), at(1, -.002)]
    if m.q > .7 and e.max() > .020: rows = [rows[0], at(.94, h), at(1, h * .45), rows[2]]
    if dome and m.q > .7 and e.max() > .020: rows.insert(1, at(.6, h + dome * .72))
    if m.q < .5 or not rim: rows = [rows[0], at(1, h)]
    if back: rows.append(at(0, -.002))
    n = len(rows)
    def uv(i, j):
        x, y = (L[j] / e * (0 if np.allclose(rows[i][0], rows[i][1]) else 1)); q = np.array([(x + 1) / 2, (1 - y) / 2])
        return ((card[0] + (card[2] - card[0]) * q[0]) / 64, (card[1] + (card[3] - card[1]) * q[1]) / 80) if card else (.5, .15 + .7 * q[1])
    m.sheet(rows, uv, w, "cards" if card else cell, slot, tint=tint, kind=CLOTH if card else kind, gloss=gloss, fuzz=fuzz, wrap=True)


def lay(m, sh, path, wd, off, cell="plain", slot=NONE, tint="#ffffff", n=10, w=torso_w, up=None, two=False, **k):
    """a flat ribbon laid on a garment along [(angle, height)]"""
    n = max(3, int(round(n * max(.5, m.q)))); Q = curve([(i, *p) for i, p in enumerate(path)], np.linspace(0, len(path) - 1, n + 1)); P = np.array([sh.at(a, y, off) for a, y in Q]); N = np.array([sh.normal(a, y) for a, y in Q]); T = np.gradient(P, axis=0); R = []
    for p, q, t in zip(P, N, T): l = np.cross(q, t / np.linalg.norm(t)); R.append([p + l * wd * e + q * z for e, z in ((-1.1, -.006), (-1, .001), (1, .001), (1.1, -.006))] if m.q > .5 else [p + l * wd * e for e in (-1, 1)])
    m.sheet(R, lambda i, j: (.2 + .2 * j, i / n), w, cell, slot, tint=tint, two=two, **k)


def cord(m, sh, path, r, off, n=14, sides=6, cell="plain", slot=NONE, tint=DARK, w=torso_w, **k): n = max(4, int(round(n * max(.45, m.q)))); Q = curve([(i, *p) for i, p in enumerate(path)], np.linspace(0, len(path) - 1, n + 1)); m.tube([sh.at(a, y, off) for a, y in Q], [(r, r)] * (n + 1), sides, cell, slot, w, front=(.3, .4, 1), tint=tint, **k)


# ── the shirt a jacket brings ────────────────────────────────────────────────────────────────────
WHO = [(y, a + .003, b + .003, c) for y, a, b, c in TORSO[:6]] + [(1.044, .137, .118, .006), (.985, .144, .123, .002), (.952, .137, .115, 0), (.925, .133, .112, 0), (.850, .138, .118, 0)]          # (tucked in, below)


def shirt(m, v, kind="point", tint=WHITE, slot=NONE, cuff=True, gloss=0.0, buttons=5):
    """what is seen of it: its front down to v, its neck, its cuffs"""
    i0 = len(m.P); e, a = (0, 1.25) if m.q > .7 else (.003, 1.0) if m.q > .5 else (.011, .85); keys = [(y, p - e, q - e, z) for y, p, q, z in WHO]; sh = Shell(WHO); cell = "silk" if kind == "bow" else "cotton"; th = np.linspace(-a, a, m.cols(12) + 1); m.ring(keys, 12, cell, TOP, torso_w, ys=np.linspace(1.377, v - .05, m.rows(6) + 1), th=th, gloss=gloss)
    if kind in ("point", "round"): leaf(m, sh, kind, size=.92 if kind == "point" else .86, off=.004, bit="all")
    if kind == "crew": necktube(m, [(1.386, .057, .055, -.005), (1.386, .066, .063, -.005), (1.366, .080, .070, -.006), (1.346, .094, .072, -.006)], "rib", TOP, v=(0, .15), bit="all")
    if kind == "bow": necktube(m, [(1.392, .057, .055, -.004), (1.388, .066, .064, -.004), (1.360, .074, .068, -.005), (1.342, .086, .068, -.005)], "silk", TOP, gloss=gloss, bit="all"); bow(m, sh, 1.316, .92, "silk", TOP, gloss=gloss)
    if buttons and m.q > .5 and kind != "crew": placket(m, sh, 1.335, max(v - .04, .960), half=.015, off=.003, buttons=buttons, bit="all", low="all", cell=cell, gloss=gloss)
    if cuff: wrist(m, cell, r=.046, y=(.884, .858), bulge=.004, button=False, bit="all", gloss=gloss)
    dye(m, i0, slot, tint, TOP); return sh


def bow(m, sh, y, k, cell, slot, gloss=0.0, tint="#ffffff", tails=True):
    if m.q < .5: o, F = frame(sh, 0, y, .012); plate(m, o, F, [(0, -.010 * k), (.066 * k, -.026 * k), (.066 * k, .022 * k), (0, .010 * k), (-.066 * k, .022 * k), (-.066 * k, -.026 * k)], .012, cell, slot, tint=tint, kind=CLOTH, gloss=gloss); return
    c = np.array(sh.at(0, y, .018)); m.ball(c, (.015 * k, .018 * k, .013 * k), 8, 4, cell, slot, torso_w, gloss=gloss, tint=tint)
    for sg in (1, -1):
        L = [(c + np.array([sg * x, yy, z]) * k, (a * k, b * k)) for x, yy, z, a, b in ((.008, .0, .0, .008, .008), (.042, .018, .003, .024, .013), (.072, .006, -.005, .027, .013), (.066, -.020, -.004, .019, .009), (.030, -.012, .002, .012, .006), (.008, -.002, 0, .006, .005))]; m.tube([p for p, _ in L], [r for _, r in L], 7, cell, slot, torso_w, front=(0, .3, 1), gloss=gloss, tint=tint, caps=True)
        if tails: P = [[sh.at(sg * (x + e * b) / .15, y - d, o) for e in (-1, 0, 1)] for x, d, b, o in ((.006, .004, .010, .018), (.018, .060, .018, .013), (.026, .120 + .012 * sg, .024, .011))]; m.sheet(P, lambda i, j: (.2 + .3 * j / 2, i / 3), torso_w, cell, slot, gloss=gloss, tint=tint, flip=sg < 0)


def necktie(m, sh, v, tint, wd=.020, y=1.330):
    m.ball(sh.at(0, y, .012), (.017, .017, .011), 7, 3, "silk", NONE, torso_w, tint=tint, gloss=.4); q = lambda yy: max(.10, abs(sh.raw(.5, yy)[0]) / .5)
    m.sheet([[sh.at(e * b / q(yy), yy, .011 + .004 * (1 - abs(e))) for e in (-1, -.5, 0, .5, 1)] for yy, b in ((y - .010, .010), (y - .05, wd * .7), ((y + v) / 2 - .02, wd * .85), (v - .03, wd))], lambda i, j: (.1 + .2 * j, .2 + .2 * i), torso_w, "silk", NONE, tint=tint, gloss=.4)


# ── the jacket ───────────────────────────────────────────────────────────────────────────────────
BLAZ = [(1.374, .084, .080, -.006), (1.350, .124, .098, -.006), (1.318, .166, .107, -.005), (1.278, .190, .121, -.002), (1.205, .189, .137, .005), (1.125, .171, .148, .012), (1.044, .158, .136, .006), (.985, .161, .139, .002), (.90, .184, .163, 0), (.795, .207, .187, 0)]


def arms(m, cell, gloss=0.0, fuzz=0.0, pad=0.0, slot=OUTER, end=.408, n=13, wide=0.0): sleeves(m, cell, slot, prof=[(-.050 - pad * .5, .002, .002), (-.042 - pad * .5, .050 + pad, .047), (-.014, .073 + pad, .068), (.03, .077 + pad * .6, .074), (.10, .069 + wide * .3, .069 + wide * .3), (.20, .062 + wide * .6, .064 + wide * .6), (.30, .058 + wide, .062 + wide), (end - .012, .056 + wide, .060 + wide), (end, .055 + wide, .059 + wide), (end + .002, .046 + wide, .049 + wide)], gloss=gloss, fuzz=fuzz, n=n, rows=10, bit="all")


def edge(m, sh, K, rows, v, a=.13, cell="crepe", gloss=.1, fuzz=0.0, slot=OUTER, tint="#ffffff", low=None): ys = [v] + ys_of(m, K, rows, v); m.sheet([[sh.at(x, y, o) for x, o in ((-.02, .001), (a * .85, .005), (a, .005), (a + .012, -.004))] for y in ys], lambda i, j: (j / 3 * .15, i / len(ys)), torso_w, cell, slot, gloss=gloss, fuzz=fuzz, tint=tint)


def jacket(m, slot=TOP, tint="#ffffff", v=1.10, wide=.085, cell="crepe", gloss=.12, fuzz=0.0, pad=0.0, buttons=(1.052, .975), two=0.0, btn=GOLD, metal=True, K=BLAZ, rows=9, pockets=True, collar_w=.082, lap=None, lap_gloss=None, lap_cell=None, round_=False):
    i0 = len(m.P); sh = Shell(K); op = vee(1.36, v, .52); m.marks = [1.350, 1.318, v]; coat_body(m, K, cell, op, gloss=gloss, fuzz=fuzz, rows=rows, n=24, lining="#3c333c"); arms(m, cell, gloss, fuzz, pad)
    if wide: rever(m, sh, op, 1.358, v - .012, wide=wide, cell=lap_cell or cell, gloss=gloss if lap_gloss is None else lap_gloss, fuzz=fuzz, collar_w=collar_w, tint=lap or "#ffffff")
    if m.q > .5: edge(m, sh, K, rows, v - .015, .12 if not two else .30, cell, gloss, fuzz)
    if pockets and m.q > .5: [flap(m, sh, sg * .86, .905, .098, .030, .007, cell, gloss=gloss, fuzz=fuzz) for sg in (1, -1)]
    dye(m, i0, slot, tint)
    for y in buttons: [button(m, sh, a, y, .0118, .008, NONE, btn, w=torso_w, kind=METAL if metal else CLOTH, gloss=.6) for a in ((-two, two) if two else (.05,))]
    return sh


def hanky(m, sh, tint, a=.56, y=1.215):          # a folded square in the breast pocket
    if m.q < .5: return
    o, F = frame(sh, a, y, .009); X, Y, Z = F; plate(m, o + Y * .008, F, [(.024, -.008), (.021, .014), (.011, .006), (.002, .021), (-.008, .007), (-.019, .015), (-.024, -.008)], .004, "silk", NONE, tint=tint, kind=CLOTH); box(m, o - Y * .002, (.056, .012, .012), F, "crepe", TOP, torso_w, bevel=.002, tint="#d9d6d6")


# ── what hangs, pins and is carried ──────────────────────────────────────────────────────────────
def lanyard(m, sh, tint, off=.008, y=1.095, wd=.0065, clip=True, slot=NONE):
    for sg in (1, -1): lay(m, sh, [(sg * 2.5, 1.350), (sg * 1.75, 1.354), (sg * 1.12, 1.348), (sg * .72, 1.310), (sg * .42, 1.25), (sg * .17, 1.165), (sg * .015, y)], wd, off, "rib", slot, tint, n=11)
    if clip and m.q > .5: o, F = frame(sh, 0, y - .004, off + .002); box(m, o, (.013, .024, .008), F, "shine", NONE, torso_w, bevel=.002, tint=STEEL, kind=METAL)


PHOTO, SIGNED, PRESS, HELLO, NAME = (0, 39.6, 28, 78), (28.6, 40, 63.4, 79), (0, .4, 64, 15.8), (0, 16.2, 64, 37.4), (0, 66.8, 28, 77.6)
def badge(m, sh, a, y, wd, ht, off, band=None, r=0.0, card=PHOTO, slot=NONE, back="#fffdf6", drop=.0):
    o, F = frame(sh, a, y, off); F = turned(F, r); o = o - F[1] * ht * drop; plate(m, o, F, rect(wd, ht), .0045, "plain", NONE, tint=back, kind=CLOTH, card=card, gloss=.5)
    if band: box(m, o + F[1] * (ht / 2 + .004), (wd * 1.03, .016, .009), F, "plain", slot, torso_w, bevel=.003, tint=band, gloss=.4)


HAND = np.array([.228, .80, .004]); SIDEWAYS = (np.array([0, 0, -1.]), UP, np.array([1., 0, 0]))
def clipboard(m, tint="#8a5f3c", clip=SILVER, paper="#fffdf6", fancy=False):
    """in her left hand by its long edge: it hangs from her palm (features/lulu/cloth.js)"""
    w = on("HangL"); o = HAND + [-.002, -.100, .0]; X, Y, Z = SIDEWAYS; box(m, o, (.300, .222, .011), SIDEWAYS, "leather", NONE, w, bevel=.004, tint=tint, gloss=.45, uvs=(.12, .12, .88, .88)); T = (UP, -X, Z)          # (the sheet reads along the board: its top is at the clip)
    for s in (1, -1): F = (T[0] * s, T[1], Z * s); plate(m, o + X * .012 + Z * s * .0055, F, rect(.190, .250, .004), .003, w=w, card=SIGNED, tint=paper) if s > 0 or m.q > .7 else None
    c = o - X * .132; box(m, c + Z * .010, (.026, .110, .012), SIDEWAYS, "shine", NONE, w, bevel=.004, tint=clip, kind=METAL); m.tube([c - X * .004 + Y * q + Z * .017 for q in (-.045, .045)], [(.007, .007)] * 2, 6, "shine", NONE, w, tint=clip, kind=METAL, caps=True, front=(1, 0, 0)) if m.q > .5 else None
    if fancy: p = o + X * .150 + Z * .008; m.tube([p + Y * q for q in (-.075, .070, .086)], [(.0052, .0052), (.0052, .0052), (.001, .001)], 6, "plain", NONE, w, tint=fancy, front=(1, 0, 0), caps=True, gloss=.5)


def case(m, size, slot, tint, cell="leather", lid=0.0, gold=True, gloss=.5, seam=True):
    """a case that hangs from her left hand by its handle"""
    w = on("HangL"); L, H, D = size; o = HAND + [.006, -.052 - H / 2, 0]; X, Y, Z = SIDEWAYS; box(m, o, (L, H, D), SIDEWAYS, cell, slot, w, bevel=.014, tint=tint, gloss=gloss, uvs=(0, 0, 1, 1) if seam else (.2, .2, .8, .8))
    if m.q > .5: m.tube([o + X * x + Y * (H / 2 + y) for x, y in ((-.052, -.004), (-.050, .024), (-.036, .042), (0, .048), (.036, .042), (.050, .024), (.052, -.004))], [(.0065, .0065)] * 7, 6, "leather", slot, w, tint=tuple(c * .8 for c in rgb(tint)), front=Z, gloss=gloss)
    else: box(m, o + Y * (H / 2 + .040), (.090, .012, .012), SIDEWAYS, "leather", slot, w, bevel=.004, tint=tuple(c * .8 for c in rgb(tint)))
    return o, w


# ── on her head: B = over the big & bouncy ───────────────────────────────────────────────────────
def brimline(B):
    """the line a hat sits on, round her hair: over the roll of her fringe in front, lower behind → pt(angle, metres up, metres out)"""
    rx, rz, cz, k, y0, H = (.263, .266, -.026, .06, .145, 1.5) if B else (.219, .226, .011, .17, .133, 1.0)
    return (lambda a, y, d=0.0, lift=0.0: np.array([(rx + d) * math.sin(a), HC[1] + y0 + y * H + lift + k * (cz + (rz + d) * math.cos(a)), cz + (rz + d) * math.cos(a)])), (rx, rz)


def pole(pt, y): return (pt(0, y)[1] + pt(PI, y)[1]) / 2          # (the middle of a hat's top)


def turns(m, n, pt, rows, cell, slot, v=(0, 1), **k):          # rows round her head from the top down: [(up, out) or (up, out, lift(angle))]
    th = np.linspace(-PI, PI, m.cols(n) + 1); R = len(rows) - 1; m.sheet([[pt(a, r[0], r[1], r[2](a) if len(r) > 2 else 0) for a in th] for r in rows], lambda i, j: (abs(th[j]) / PI, v[0] + (v[1] - v[0]) * i / R), on("Head"), cell, slot, wrap=True, **k)


def _capcop(m, B):          # peaked: a stiff crown that rises in front, a black band with a gold cord, a patent peak, the shield
    pt, (rx, rz) = brimline(B); up = lambda k: (lambda a: k * max(0, math.cos(a)) ** 1.5); K = [(.122, -rx * 1.0), (.123, -.10, up(.022)), (.118, .010, up(.036)), (.104, .042, up(.034)), (.090, .046, up(.026)), (.064, .022, up(.008)), (.042, .004)]
    if m.q < .5: K = [K[0], K[2], K[3], K[5], K[6]]
    turns(m, 26, lambda a, y, d, l: pt(a, y, d, l) if d > -rx * .99 else np.array([0, pole(pt, y) + .016, (pt(0, y)[2] + pt(PI, y)[2]) / 2]), K, "wool", ACC, fuzz=.2)
    turns(m, 26, pt, [(.044, .003), (.041, .006), (.003, .006), (-.002, -.002), (.010, -.040), (.030, -.080)] if m.q > .7 else [(.044, .003), (.041, .006), (.002, .006), (.020, -.070)] if m.q > .5 else [(.042, .006), (.0, .006), (.020, -.070)], "rib", NONE, tint="#15151b", v=(0, .3)); th = np.linspace(-1.12, 1.12, m.cols(16) + 1); f = lambda a: max(0, math.cos(a / 1.12 * PI / 2)) ** .62
    P = [[pt(a, .006, .004 + (.082 * t) * f(a)) + [0, (-.030 * t - .016 * t * t) * f(a), 0] for a in th] for t in ((0, .5, .93, 1) if m.q > .5 else (0, 1))]; m.sheet(P, lambda i, j: (.5, .10 + .18 * i / (len(P) - 1)), on("Head"), "shine", NONE, tint="#17171d", gloss=1.0, two=True)
    if m.q > .5: m.tube([pt(a, .013, .010) for a in np.linspace(-1.25, 1.25, m.cols(16) + 1)], [(.0048, .0048)] * (m.cols(16) + 1), 5 if m.q > .7 else 4, "shine", NONE, on("Head"), front=(0, 1, 0), tint=GOLD, kind=METAL); [m.ball(pt(s * 1.25, .013, .010), (.009, .009, .009), 6, 3, "shine", NONE, on("Head"), tint=GOLD, kind=METAL) for s in (1, -1)]
    o = pt(0, .066, .026, .010); n = np.array([0, .22, 1.]); n /= np.linalg.norm(n); F = (np.array([1., 0, 0]), np.cross(n, [1., 0, 0]), n); plate(m, o, F, [(x * .034, y * .034) for x, y in SHIELD], .007, w=on("Head"), dome=.006)
    if m.q > .5: plate(m, o + n * .011, F, disc(.014, 8), .003, "plain", NONE, on("Head"), BLUE, CLOTH, .8, .003)


def _strawhat(m, B):          # plaited straw: a wide brim that dips at the sides, a pinched crown, a red band, a daisy somebody stuck in it
    pt, (rx, rz) = brimline(B); w = .150; wave = lambda t: (lambda a: t * (-.020 * abs(math.sin(a)) ** 2 + .012 * math.cos(a) + .006 * math.sin(3 * a + .6))); top = [(.119, -rx), (.117, -.13), (.108, -.060), (.088, -.028), (.050, -.012), (.006, .002)]
    if m.q < .5: top = [top[0], top[2], top[4], top[5]]
    turns(m, 26, lambda a, y, d, l: pt(a, y, d, l) if d > -rx * .99 else np.array([0, pole(pt, y), (pt(0, y, 0)[2] + pt(PI, y, 0)[2]) / 2]), top, "rib", ACC, v=(0, .45)); rim = [(.008, -.004), (.004, w * .35, wave(.4)), (-.002, w * .75, wave(.8)), (.0, w, wave(1.1)), (-.006, w + .003, wave(1.1)), (-.008, w * .6, wave(.7)), (-.006, .0), (.012, -.030), (.030, -.075)]
    if m.q < .5: rim = [rim[0], rim[3], rim[6], rim[8]]
    turns(m, 28, pt, rim, "rib", ACC, v=(.4, 1), tint="#f6ead0"); turns(m, 26, pt, [(.052, -.012), (.050, -.004), (.012, .008), (.008, .004)], "rib", NONE, tint="#b9343c", v=(0, .25))
    if m.q > .5:
        o = pt(.95, .036, .004); n = np.array([math.sin(.95), .25, math.cos(.95)]); n /= np.linalg.norm(n); Y = UP - n * n[1]; Y /= np.linalg.norm(Y); F = (np.cross(Y, n), Y, n); plate(m, o, F, disc(.026, 14, wave=.008, k=7), .006, "plain", NONE, on("Head"), "#fffaf0", CLOTH, .1, -.002); m.ball(o + n * .008, (.011, .011, .008), 7, 3, "plain", NONE, on("Head"), tint="#f6b93b")


def _visor(m, B):          # the arcade's: a padded band, a see-through-yellow brim, a ticket on it
    p0, _ = brimline(B)
    def pt(a, y, d=0.0, lift=0.0):          # (over her fringe in front, then close on her hair and into it behind)
        p = p0(a, y, d, lift); k = S(.95, 1.45, abs(a)) if not B else 0; h = hr(max(-.2, (p[1] - HC[1]) / 1.12)); o = .006 + d - .014 * S(2.2, 2.9, abs(a)); return p * [1 - k, 1, 1 - k] + np.array([(h[0] * 1.12 + o) * math.sin(a), 0, HC[2] + (h[1] * 1.12 + o) * math.cos(a)]) * k
    turns(m, 24, pt, [(.042, -.004), (.046, .003), (.038, .010), (.010, .010), (.000, .003), (.002, -.004)] if m.q > .5 else [(.044, .0), (.022, .010), (.0, .0)], "velour", ACC, fuzz=.4, gloss=.2); th = np.linspace(-1.05, 1.05, m.cols(16) + 1); f = lambda a: max(0, math.cos(a / 1.05 * PI / 2)) ** .55
    P = [[pt(a, .008, .004 + .105 * t * f(a)) + [0, (-.034 * t - .034 * t * t) * f(a), 0] for a in th] for t in ((0, .5, .94, 1) if m.q > .5 else (0, 1))]; m.sheet(P, lambda i, j: (.5, .10 + .15 * i / (len(P) - 1)), on("Head"), "shine", ACC, gloss=.9, two=True, tint=lambda i, j: (1, .93, .80) if i >= len(P) - 2 else (1, 1, 1))
    o = pt(0, .025, .011); n = np.array([0, .20, 1.]); n /= np.linalg.norm(n); F = turned((np.array([1., 0, 0]), np.cross(n, [1., 0, 0]), n), .12); plate(m, o, F, [(.046, -.018), (.046, -.006), (.039, 0), (.046, .006), (.046, .018), (-.046, .018), (-.046, .006), (-.039, 0), (-.046, -.006), (-.046, -.018)], .006, "plain", NONE, on("Head"), "#ff8a1c", CLOTH, .4)
    if m.q > .5: plate(m, o + n * .006, F, disc(.012, 10, wave=.004, k=5), .002, "plain", NONE, on("Head"), "#fff6d8", CLOTH, .3); [box(m, o + n * .007 + F[0] * s * .027, (.003, .026, .002), F, "plain", NONE, on("Head"), bevel=.0008, tint="#fff6d8") for s in (1, -1)]


_ARC = {}
def over_hair(style, tl, ends, n, off):
    """a band pulled tight over a salon hairdo, tl radians forward of straight up, from one ear to the other → its points: the outline of the hair in that plane, straight across every dip between two curls"""
    if (style, tl) not in _ARC:
        import bpy; from mathutils import Vector; from mathutils.bvhtree import BVHTree
        h = Piece(1.0); SHAPES[style](h); T = [t for t, bit in zip(h.I, h.B) if bit != "tower"]; tree = BVHTree.FromPolygons([tuple(p) for p in h.P], T); Q = []
        for a in np.linspace(-2.1, 2.1, 121):
            d = Vector((math.sin(a), math.cos(a) * math.cos(tl), math.cos(a) * math.sin(tl))); hit = tree.ray_cast(Vector(HC) + d * .9, -d); r = (Vector(HC) - hit[0]).length if hit[0] else .2; Q.append((r * math.sin(a), r * math.cos(a)))
        H = []          # (the outline's hull: x across, y up in the band's plane)
        for q in Q:
            while len(H) > 1 and (H[-1][0] - H[-2][0]) * (q[1] - H[-2][1]) - (H[-1][1] - H[-2][1]) * (q[0] - H[-2][0]) >= 0: H.pop()
            H.append(q)
        _ARC[style, tl] = np.array(H)
    H = _ARC[style, tl]; A = np.arctan2(H[:, 0], H[:, 1]); out = []
    for a in np.linspace(-ends, ends, n + 1): i = min(len(A) - 2, max(0, int(np.searchsorted(A, a)) - 1)); p, e, u = H[i], H[i + 1] - H[i], np.array([math.sin(a), math.cos(a)]); t = (p[0] * e[1] - p[1] * e[0]) / (u[0] * e[1] - u[1] * e[0]); q = u * (t + off); out.append(HC + [q[0], q[1] * math.cos(tl), q[1] * math.sin(tl)])
    return out


def _headset(m, style):          # a thin band over her hair, a soft cup, a boom round to her mouth
    n = m.cols(18); path, r = [], []; tl = .12
    if style == "sheitel":
        for a in np.linspace(-1.72, 1.72, n + 1): d = np.array([math.sin(a), math.cos(a) * math.cos(tl), math.cos(a) * math.sin(tl)]); k = 1.10 + .04 * max(0, math.cos(a * .9)) ** .7; e = d / np.sqrt(((d / (HR * [k, 1.13, k])) ** 2).sum()); path.append(HC + e + d * .006)
    else: path = over_hair(style, .10 if style == "bouncy" else .42, 1.66, n, .007)
    for a in np.linspace(-1.72, 1.72, n + 1): f = max(0, math.cos(a * .9)) ** .7; r.append((.011 + .005 * f, .006 + .004 * f))
    m.sheet(*_band(path, r, m.cols(8), HC), wrap=True, cell="plain", slot=ACC, gloss=.6); far = style != "sheitel"
    for sg, k in ((1, 1), (-1, .7)): c = path[-1 if sg > 0 else 0] + [sg * .010, -.012, .010]; m.ball(c, (.024, .042 * k, .040 * k), 10, 4, "leather", ACC, on("Head"), gloss=.5); m.ball(c + [sg * .016, 0, 0], (.014, .026 * k, .025 * k), 8, 3, "shine", NONE, on("Head"), tint="#38c6b4", gloss=.8)
    c = path[-1]; X = c[0] + .012; K = [(0, X, c[1] - .020, c[2] + .02), (1, X + .004, 1.560, .100), (2, X - .040, 1.515, .190), (3, .120, 1.497, .240), (4, .060, 1.492, .252)] if not far else [(0, X + .006, c[1] - .020, c[2] + .02), (1, X + .006, 1.548, .130), (2, X - .040, 1.508, .222), (3, .150, 1.492, .272), (4, .062, 1.490, .262)]
    P = curve(K, np.linspace(0, 4, m.rows(9) + 1)); m.tube(P, [(.0046, .0046)] * len(P), 5, "plain", ACC, on("Head"), front=UP, gloss=.6); m.ball(P[-1] + [-.008, 0, 0], (.022, .017, .017), 8, 4, "velour", NONE, on("Head"), tint="#1a1a1e", fuzz=.5)


for _n, _s in (("headset", "sheitel"), ("headsetB", "bouncy"), ("headsetA", "avigail")): SHAPES[_n] = (lambda s: lambda m: _headset(few(m), s))(_s)          # (it lies on her hair, so each hairdo has its own)
for _n, _f in (("capcop", _capcop), ("strawhat", _strawhat), ("visor", _visor)):
    SHAPES[_n] = (lambda f: lambda m: f(few(m), False))(_f); SHAPES[_n + "B"] = (lambda f: lambda m: f(few(m), True))(_f)


# ── the jobs (over = the things alone, on a coat) ────────────────────────────────────────────────
LOW = [(y, a + .018, b + .020, c) for y, a, b, c in COAT]; LAID = Shell(LOW)          # (clear of the puffer's rows, a finger off a slimmer coat)
WAIST = (("slim", LOW), ("puff", [(y, a + .003, b + .003, c) for y, a, b, c in PUFF]))          # (a belt is cut to the coat: one for the puffer, one for the rest; wardrobe.js leaves one out)


def dutybelt(m, K, off):          # black leather, a gold buckle, three pouches
    sh = Shell(K)
    girdle(m, K, .982, .044, off + .010, "leather", slot=NONE, tint="#1d1b22", gloss=.6, n=22); o, F = frame(sh, 0, .982, off + .014); box(m, o, (.054, .044, .009), F, "shine", NONE, torso_w, bevel=.004, tint=GOLD, kind=METAL)
    for a, wd, ht, d in ((-.80, .058, .072, .034), (.92, .050, .084, .034), (1.45, .058, .060, .030)): o, F = frame(sh, a, .966, off + .022); box(m, o, (wd, ht, d), F, "leather", NONE, torso_w, bevel=.010, tint="#24222a", gloss=.55); box(m, o + F[1] * ht * .30 + F[2] * .003, (wd * 1.05, ht * .42, d), F, "leather", NONE, torso_w, bevel=.010, tint="#2e2b35", gloss=.55) if m.q > .5 else None; m.ball(o + F[1] * ht * .14 + F[2] * (d / 2 + .003), (.0055, .0055, .004), 6, 2, "shine", NONE, torso_w, tint=GOLD, kind=METAL) if m.q > .5 else None


def _cop(m, over):          # a pressed tunic over a pale shirt and a black tie, gold buttons, shoulder straps, the shield, a radio with its curly wire, the duty belt
    if not over:
        shirt(m, 1.235, tint="#dfe8f5", buttons=0); necktie(m, Shell(WHO), 1.235, "#15151b"); sh = jacket(m, ACC, v=1.235, wide=.062, cell="wool", gloss=.10, fuzz=.12, buttons=(1.190, 1.115, 1.045, .915), pockets=False, collar_w=.070); K = BLAZ
        for s, sg in SIDES:
            i0 = len(m.P)
            if m.q > .5:
                flap(m, sh, sg * .62, 1.195, .078, .026, .009, "wool", fuzz=.12); m.on_surface(sh, [[(sg * a, y, o) for a, o in ((.42, -.003), (.44, .004), (.80, .004), (.82, -.003))] for y in (1.186, 1.182, 1.118, 1.112)], 0, "wool", OUTER, fuzz=.12, flip=sg < 0)
                m.sheet([[np.array([sg * (.105 + .110 * t), 1.362 - .052 * t ** 1.8 + o, .0 + e]) for e, o in ((-.022, -.006), (-.020, .008), (.020, .008), (.022, -.006))] for t in (0, .33, .66, 1)], lambda i, j: (.2 + .2 * j, .2 + .2 * i), (lambda p, s=s: {"Chest": 1 - .6 * S(.14, .21, abs(p[0])), "UpperArm." + s: .6 * S(.14, .21, abs(p[0]))}), "wool", OUTER, flip=sg > 0, tint="#c8c8d2"); m.ball((sg * .126, 1.363, 0), (.008, .005, .008), 7, 2, "shine", NONE, on("Chest"), tint=GOLD, kind=METAL); button(m, sh, sg * .62, 1.180, .0068, .012, NONE, GOLD, kind=METAL)
            dye(m, i0, ACC); x = sg * .221
            for y in ((.930, .912) if m.q > .5 else (.921,)): m.tube([(x, y + d, .004) for d in ((.005, .004, -.004, -.005) if m.q > .7 else (.005, -.005))], [(.050, .054), (.0585, .0625), (.0585, .0625), (.050, .054)] if m.q > .7 else [(.0585, .0625)] * 2, 13, "shine", NONE, arm_w(s), half=True, v=(.1, .3), tint=GOLD, kind=METAL)
        off = .006
    else: sh, K, off = LAID, LOW, .0
    for size, B in WAIST if over else (("all", K),): m.bit = size; dutybelt(m, B, off)
    m.bit = "all"
    o, F = frame(sh, .60, 1.232, off + .006); plate(m, o, F, [(x * .036, y * .036) for x, y in SHIELD], .007, dome=.007)
    if m.q > .5: plate(m, o + F[2] * .013, F, disc(.0135, 8), .002, "plain", NONE, torso_w, BLUE, CLOTH, .8, .003)
    o, F = frame(sh, -.50, 1.216, off + .006); box(m, o, (.066, .015, .006), F, "shine", NONE, torso_w, bevel=.002, tint=SILVER, kind=METAL)
    o, F = frame(sh, -.86, 1.278, off + .018); F = turned(F, .14); box(m, o, (.046, .074, .030), F, "plain", NONE, torso_w, bevel=.008, tint="#24242b", gloss=.4); m.tube([o + F[1] * y - F[0] * .013 for y in (.034, .074, .078)], [(.0048, .0048), (.0040, .0040), (.0005, .0005)], 5, "plain", NONE, torso_w, tint="#24242b")
    if m.q > .5:
        for y in (.016, .006, -.004): box(m, o + F[1] * y + F[2] * .015, (.028, .004, .003), F, "shine", NONE, torso_w, bevel=.001, tint=STEEL, kind=METAL)
        m.ball(o + F[1] * .030 + F[0] * .012 + F[2] * .010, (.005, .005, .005), 6, 3, "plain", NONE, torso_w, tint="#ff4b3e", gloss=1.0); n = 44 if m.q > .7 else 14; Q = curve([(0, -.90, 1.245), (1, -1.08, 1.17), (2, -1.20, 1.09), (3, -1.12, 1.00)], np.linspace(0, 3, n)); P = [np.array(sh.at(a, y, off + .012)) + np.array([.006 * math.sin(i * (.9 if m.q > .7 else 2.2)), 0, .006 * math.cos(i * (.9 if m.q > .7 else 2.2))]) for i, (a, y) in enumerate(Q)]; m.tube(P, [(.0032, .0032)] * n, 3 if m.q < .7 else 4, "plain", NONE, torso_w, front=(0, .2, 1), tint="#24242b")


TUNIC = [(1.372, .072, .068, -.006), (1.350, .108, .084, -.006), (1.318, .158, .099, -.005), (1.278, .186, .114, -.003), (1.205, .187, .134, .005), (1.125, .174, .149, .012), (1.044, .170, .147, .006), (.967, .175, .152, 0), (.90, .189, .168, 0), (.79, .213, .195, 0)]


HEART = [(-.034 * math.sin(t) ** 3, .0021 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) + .004) for t in np.linspace(0, 2 * PI, 25)[:-1]]          # (a heart on the first-aid bag, not a cross)


def _nurse(m, over):          # scrubs: a crossed neck with a white edge, short wide sleeves over long white ones, three pockets · stethoscope, badge on a reel, pen, watch · the red bag with a heart
    if not over:
        shirt(m, 1.17, "crew", "#f7f9fb", cuff=False); i0 = len(m.P); sleeves(m, "cotton", TOP, prof=[(.13, .054, .056), (.20, .054, .056), (.24, .053, .055), (.36, .050, .053), (.400, .049, .052)], n=12, rows=6, bit="all"); wrist(m, "rib", r=.047, y=(.900, .860), button=False, bit="all"); dye(m, i0, NONE, "#f7f9fb", TOP)
        i0 = len(m.P); K = TUNIC; sh = Shell(K); op = vee(1.358, 1.185, .50); m.marks = [1.350, 1.318, 1.185]; coat_body(m, K, "cotton", op, rows=10, n=24, lining="#3b6c68", shape=lambda a, y, t: .007 * S(.45, 1, t) * math.cos(5 * a)); fl = [(-.056, .002, .002), (-.048, .052, .050), (-.016, .078, .074), (.03, .083, .080), (.12, .081, .080), (.205, .086, .087), (.214, .087, .088), (.216, .062, .064)]; sleeves(m, "cotton", OUTER, prof=fl, n=14, rows=8, bit="all")
        for s, sg in SIDES: m.tube([(sg * .2115, y, .001) for y in ((1.098, 1.079) if MID(m) else (1.098, 1.097, 1.080, 1.079))], [(.0885, .0895), (.0890, .0900)] if MID(m) else [(.080, .080), (.0885, .0895), (.0890, .0900), (.080, .080)], 14, "cotton", NONE, arm_w(s), half=True, v=(.1, .2), tint="#eaf6f4")
        ys = np.linspace(1.360, 1.180, m.rows(6) + 1)
        band_round(m, sh, op, 1.180, ((-.007, -.006), (-.004, .007), (.013, .008), (.015, .0)), NONE, "#f2faf8", "cotton", ys=ys)
        if m.q > .5:
            m.on_surface(sh, [[(a, y, o) for a, o in ((.40, -.003), (.42, .005), (.84, .005), (.86, -.003))] for y in (1.196, 1.191, 1.110, 1.102)], 0, "cotton", OUTER)
            for sg in (1, -1): m.on_surface(sh, [[(sg * a, y, o) for a, o in ((.36, -.003), (.38, .008), (.62, .012), (.86, .008), (.88, -.003))] for y in (.930, .925, .85, .812, .806)], 0, "cotton", OUTER, flip=sg < 0); lay(m, sh, [(sg * .38, .922), (sg * .62, .922), (sg * .86, .922)], .005, .013, "cotton", tint="#f2faf8", n=5)
        dye(m, i0, TOP); off = .010
    else: sh, off = LAID, .010
    # the stethoscope: round her neck, both ends down her front, joined at the chest piece
    P = [(2.7, 1.352), (1.75, 1.350), (1.02, 1.338), (.60, 1.285), (.40, 1.21), (.30, 1.15)]; cord(m, sh, P, .0078, off, 12, tint="#27303c", gloss=.6); cord(m, sh, [(-a, y) for a, y in P[:-1]] + [(-.42, 1.17), (-.37, 1.085)], .0078, off, 13, tint="#27303c", gloss=.6)
    o, F = frame(sh, -.37, 1.062, off + .002); plate(m, o, F, disc(.026, 9 if MID(m) else 12), .012, tint=SILVER, dome=.002); plate(m, o + F[2] * .012, F, disc(.018, 8 if MID(m) else 10), .002, "plain", NONE, torso_w, "#f4f7fa", CLOTH, .8); a = np.array(sh.at(.30, 1.15, off))
    for s in (1, -1): b, G = frame(sh, .30 + s * .13, 1.075, off + .004); m.tube([a, (a + b) / 2 + G[0] * s * .006, b, b + G[1] * -.010 - G[0] * s * .010], [(.0042, .0042)] * 4, 5, "shine", NONE, torso_w, tint=SILVER, kind=METAL) if m.q > .5 else None; m.ball(b + G[1] * -.012 - G[0] * s * .012, (.0075, .0085, .0075), 6, 3, "plain", NONE, torso_w, tint="#27303c") if m.q > .5 else None
    badge(m, sh, .80, 1.218, .050, .068, off + .001, "#1e88e5"); o, F = frame(sh, .80, 1.262, off + .002); plate(m, o, F, disc(.013, 6 if MID(m) else 9), .006, "plain", NONE, torso_w, "#1e88e5", CLOTH, .7, .002)
    if m.q > .5 and not over: o, F = frame(sh, .50, 1.196, .010); m.tube([o + F[1] * y for y in (-.030, .020, .024)], [(.0055, .0055), (.0055, .0055), (.0005, .0005)], 6, "plain", NONE, torso_w, tint="#1565c0", gloss=.5); box(m, o + F[2] * .007 + F[1] * .002, (.003, .030, .003), F, "shine", NONE, torso_w, bevel=.001, tint=GOLD, kind=METAL)
    o, w = case(m, (.250, .165, .094), ACC, "#ffffff", gloss=.45); X, Y, Z = SIDEWAYS; box(m, o + Y * .052, (.256, .010, .099), SIDEWAYS, "shine", NONE, w, bevel=.003, tint=STEEL, kind=METAL)
    for s in ((1, -1) if m.q > .5 else (1,)): F = (X * s, Y, Z * s); q = .016; plate(m, o + Z * s * .047 - Y * .014, F, disc(.046, 12 if MID(m) else 14), .003, "plain", NONE, w, "#ffffff", CLOTH, .4, rim=not MID(m)); plate(m, o + Z * s * .050 - Y * .014, F, HEART if m.q > .7 else HEART[::2] if m.q > .5 else HEART[::3], .003, "plain", ACC, w, "#ffffff", CLOTH, .4, rim=not MID(m))


DENIM = "#46699b"
def bib(m, sh, A):          # its panel with a pocket, two straps that cross her shoulders, brass buttons, what she keeps in it: seeds
    m.sheet([[sh.at(e * A(y), y, o + (.003 if abs(e) < .97 else 0)) for e, o in ((-1.03, -.005), (-1, .003), (-.5, .003), (0, .003), (.5, .003), (1, .003), (1.03, -.005))] for y in (1.222, 1.218, 1.16, 1.08, 1.02, .97)], lambda i, j: (abs(j - 3) / 6, i / 5 * .5), torso_w, "wool", OUTER)
    for sg in (1, -1): lay(m, sh, [(sg * .47, 1.195), (sg * .55, 1.262), (sg * .82, 1.322), (sg * 1.45, 1.342), (sg * 2.15, 1.316), (sg * 2.62, 1.22), (sg * 2.85, 1.10), (sg * 2.92, .975)], .017, .008, "wool", OUTER, n=16); button(m, sh, sg * .47, 1.196, .0135, .013, NONE, "#e8c766", kind=METAL)
    if m.q > .5:
        m.on_surface(sh, [[(a, y, o) for a, o in ((-.32, .001), (-.30, .010), (.30, .010), (.32, .001))] for y in (1.150, 1.146, 1.075, 1.050)], 0, "wool", OUTER, tint="#e6e9f2"); lay(m, sh, [(-.30, 1.140), (0, 1.140), (.30, 1.140)], .003, .0115, "plain", NONE, "#e9c987", n=5)
        o, F = frame(sh, .10, 1.156, .008); plate(m, o, turned(F, -.12), rect(.040, .046), .004, "plain", NONE, torso_w, "#f6efd9", CLOTH, .2); plate(m, o + F[2] * .004, turned(F, -.12), disc(.010, 8), .002, "plain", NONE, torso_w, "#e4572e", CLOTH, .2)


def _farmer(m, over):          # a denim pinafore over whatever top she has: a bib with a pocket, straps with brass buttons, a full skirt · a red kerchief · work gloves with a leather palm
    if not over:
        i0 = len(m.P); K = [(.975, .166, .145, .002), (.94, .168, .147, 0), (.90, .189, .167, 0), (.86, .199, .177, 0), (.75, .212, .191, 0), (.60, .229, .210, 0), (.44, .250, .231, 0), (.265, .279, .258, 0)]; skirt_body(m, K, "wool", n=30, rows=8, slot=OUTER, bit="all", shape=lambda a, y, t: .010 * S(.12, 1, t) * math.cos(9 * a), w=torso_w)
        sk = Shell(K); A = lambda y: .60 + .12 * S(1.21, 1.0, y); m.ring([(.988, .160, .139, .002), (.987, .172, .151, .002), (.946, .174, .153, 0), (.945, .166, .145, 0)], 24, "wool", OUTER, torso_w, ys=[.988, .987, .946, .945], tint="#d8dbe6", v=(.1, .3))
        for size, J in (("slim", [(y, a + .011, b + .011, c) for y, a, b, c in TORSO]), ("thick", [(y, a + .006, b + .006, c) for y, a, b, c in JUMPER])):          # (the bib and its straps, close on a tucked blouse or over a thick sweater: wardrobe.js leaves one out)
            m.bit = size; sh = Shell(J); bib(m, sh, A)
        m.bit = "all"
        if m.q > .5:
            for sg in (1, -1): ys = [y for y in np.linspace(K[0][0], K[-1][0], m.rows(8) + 1) if .66 < y < .90]; m.sheet([[sk.at(sg * a, y, .012 + o) for a, o in ((.50, -.012), (.53, .0), (.78, .004), (1.03, .0), (1.06, -.012))] for y in ys], lambda i, j: (.1 + .1 * j, .1 + .1 * i), torso_w, "wool", OUTER, flip=sg < 0, tint="#e6e9f2")
        dye(m, i0, NONE, DENIM)
        off, KN = .0, Shell([(y, a + .008, b + .008, c) for y, a, b, c in JUMPER])
    else: off, KN = .0, LAID
    # the kerchief: a soft roll round her neck, its knot, its two ends
    n = m.cols(18); th = np.linspace(-PI, PI, n + 1); g = .020 if over else 0; roll = [(( .098 + g) * math.sin(a), 1.366 - .026 * math.cos(a) + .003 * math.sin(4 * a), -.004 + (.090 + g) * math.cos(a)) for a in th]; m.tube(roll, [(.021 + .003 * math.sin(3 * a), .014) for a in th], 7, "cotton", NONE, lambda p: band(p[1], [(1.42, "Neck"), (1.34, "Chest")]), front=UP, tint="#c02f3a", v=(0, .5)); c = np.array([0, 1.334, .104 + g * 1.2]); m.ball(c, (.017, .016, .014), 7, 4, "cotton", NONE, torso_w, tint="#b32934")
    for sg in (1, -1): m.sheet([[c + np.array([sg * (x + e * b), -d, z]) for e in (-1, 0, 1)] for x, d, b, z in ((.006, .004, .006, .008), (.026, .040, .020, .020), (.040, .072 + .008 * sg, .003, .024))], lambda i, j: (.2 + .1 * j, .1 + .2 * i), torso_w, "cotton", NONE, tint="#c02f3a", two=True, flip=sg < 0)
    for s, sg in SIDES:          # the gloves: her own hands, a size up, with a cuff
        w = on("ForeArm." + s); o = np.array([sg * .221, .8645, .004]); dn = lambda t, x=0, z=0: o + [sg * -x, -t, z]; Y = "#d9a441"; e = .0055
        m.tube([dn(-.052), dn(-.050), dn(-.020), dn(.0), dn(.012), dn(.040), dn(.066), dn(.090)], [(.052, .055), (.066, .070), (.060, .064), (.042, .046), (.036, .042), (.033, .049), (.032, .051), (.029, .049)], 11, "leather", NONE, w, half=True, tint=Y, gloss=.2, v=(.2, .8), u=(.2, .8)); m.tube([dn(-.049), dn(-.044), dn(-.038), dn(-.033)], [(.060, .064), (.068, .072), (.067, .071), (.058, .062)], 11, "rib", NONE, w, tint="#8a5a2b", v=(0, .1)) if m.q > .5 else None
        if m.q > .7:
            for i in range(4): z = .034 - .0225 * i; L = (.060, .068, .064, .050)[i]; m.tube([dn(.066, .000, z), dn(.086, .002, z), dn(.086 + L * .5, .007, z * .97), dn(.086 + L * .88, .015, z * .94), dn(.090 + L, .019, z * .94)], [(.0165, .0140), (.0172, .0150), (.0168, .0148), (.0150, .0132), (.0004, .0004)], 7, "leather", NONE, w, tint=Y, gloss=.2, u=(.3, .7), v=(.3, .7))
        else: m.tube([dn(.066), dn(.10, .003), dn(.130, .010), dn(.152, .016), dn(.158, .016)], [(.030, .049), (.027, .047), (.024, .041), (.015, .028), (.0005, .0005)], 8, "leather", NONE, w, tint=Y, gloss=.2, u=(.3, .7), v=(.3, .7))
        m.tube([dn(.010, .006, .022), dn(.030, .010, .046), dn(.056, .015, .061), dn(.080, .020, .063), dn(.089, .021, .063)], [(.018, .018), (.0190, .0180), (.0175, .0168), (.0140, .0140), (.0004, .0004)], 7, "leather", NONE, w, tint=Y, gloss=.2, u=(.3, .7), v=(.3, .7))


def _clerk(m, over):          # the office cardigan: brown knit, elbow patches, a cream blouse with a round collar and a ribbon · lanyard, badge, the pencil behind her ear
    if not over:
        shirt(m, 1.02, "round", "#fbf3df", cuff=False, buttons=6); i0 = len(m.P); K = BLAZ[:-2] + [(.905, .184, .162, 0), (.848, .197, .176, 0)]; sh = Shell(K); op = vee(1.36, 1.17, .40, .10); m.marks = [1.350, 1.318, 1.17]; coat_body(m, K, "rib", op, fuzz=.35, hem=False, rows=9, n=24); arms(m, "rib", fuzz=.35); wrist(m, "rib", OUTER, r=.055, y=(.915, .858), fuzz=.35, tint="#dcd3cc"); band_round(m, sh, op, .845, ((-.006, -.006), (-.003, .006), (.011, .009), (.026, .006), (.028, -.003)), OUTER, "#dcd3cc", "rib", rows=9, fuzz=.35, wide=.8)
        hK = [(y, *(curve(K, max(y, .848)) + [o, o, 0])) for y, o in ((.876, .000), (.872, .006), (.836, .006), (.833, -.012))]; m.ring(hK, 26, "rib", OUTER, torso_w, ys=[k[0] for k in hK], th=np.linspace(.12, 2 * PI - .12, m.cols(26) + 1), v=(0, .15), fuzz=.35, tint="#dcd3cc")
        for y in (1.155, 1.085, 1.015, .945, .880): button(m, sh, op(y) + .10, y, .0085, .009, NONE, "#e9dcc0", gloss=.7)
        if m.q > .5: [flap(m, sh, sg * .72, .950, .078, .056, .007, "rib", fuzz=.35, tint="#e6ded8") for sg in (1, -1)]
        dye(m, i0, TOP); bow(m, Shell(WHO), 1.322, .62, "silk", NONE, .4, "#7a1f2b", tails=False)
        for s, sg in SIDES: m.sheet([[(sg * (.221 + .070 * math.sin(a) * k), 1.062 + .052 * k2, .002 - .0705 * math.cos(a) * 1.0) for a in np.linspace(-.72, .72, 5)] for k, k2 in ((.35, 1), (.92, .72), (1.0, 0), (.92, -.72), (.35, -1))], lambda i, j: (.1 + .2 * j, .1 + .2 * i), arm_w(s), "leather", NONE, tint="#5d3a24", flip=sg > 0, gloss=.2)
    else: sh = LAID
    lanyard(m, sh, WHITE, .012, 1.085, slot=ACC); badge(m, sh, 0, 1.030, .070, .094, .016, "#1565c0"); w = on("Head"); X = .247; P = [np.array([X + .006, 1.662, -.030]), np.array([X, 1.640, .150]), np.array([X - .004, 1.634, .196]), np.array([X - .006, 1.631, .222])]
    m.tube([P[0] + (P[0] - P[1]) * .10, P[0]], [(.0085, .0085), (.0085, .0085)], 6, "plain", NONE, w, front=UP, tint="#f08a9a", caps=True); m.tube(P[:3], [(.0088, .0088)] * 3, 6, "plain", NONE, w, front=UP, tint="#fbbf2d", gloss=.5); m.tube(P[2:], [(.0088, .0088), (.0008, .0008)], 6, "plain", NONE, w, front=UP, tint="#e8c9a0"); m.ball(P[3] - [0, 0, .003], (.0028, .0028, .0050), 5, 2, "plain", NONE, w, tint="#2b2329")


def tokens(m, K, off):          # the arcade's apron on its belt, gold tokens looking out of its pockets
    sh = Shell(K)
    girdle(m, K, .958, .026, off + .006, "rib", slot=NONE, tint="#ffd21f"); q = .20; T = [(-.78, -.006), (-.76, .008), (-.26, .012), (-.24, .009), (.24, .009), (.26, .012), (.76, .008), (.78, -.006)]          # (the token apron, on the belt)
    m.sheet([[sh.at(a, y, off + .004 + o * k) for a, o in T] for y, k in ((.950, .9), (.944, 1), (.90, 1.5), (.862, 1.2), (.852, .4))], lambda i, j: (j / 7, i / 4), torso_w, "cotton", NONE, tint="#5a45d6")
    if m.q > .5:
        for a in (-.51, 0, .51): lay(m, sh, [(a - .22, .936), (a, .931), (a + .22, .936)], .0045, off + .020, "plain", tint="#ffd21f", n=5)
        for a, y in ((-.56, .944), (-.46, .948), (.04, .946), (.50, .947)): o, F = frame(sh, a, y, off + .010); plate(m, o, F, disc(.014, 10), .006, dome=.001)


def _attendant(m, over):          # the arcade's vest: pink with yellow piping, a yellow bow tie, deep blue sleeves, a name tag, an apron with three pockets of tokens
    if not over:
        shirt(m, 1.13, "point", "#fff7e2", cuff=False, buttons=3); i0 = len(m.P); arms(m, "cotton", pad=-.004); wrist(m, "rib", OUTER, r=.050, y=(.900, .858), button=False, bit="all"); dye(m, i0, NONE, "#3a2a9e"); bow(m, Shell(WHO), 1.318, .82, "silk", NONE, .5, "#ffd21f", tails=False)
        K = BLAZ[:-1] + [(.835, .199, .178, 0)]; sh = Shell(K); op = vee(1.36, 1.12, .56); m.marks = [1.350, 1.318, 1.12]; i0 = len(m.P); coat_body(m, K, "crepe", op, gloss=.15, rows=9, n=24, lining="#4a1030"); edge(m, sh, K, 9, 1.11, .11, gloss=.15) if m.q > .5 else None; dye(m, i0, TOP); ys = np.linspace(1.358, 1.112, m.rows(6) + 1)
        band_round(m, sh, op, 1.112, ((-.006, -.006), (-.003, .006), (.010, .007), (.012, .0)), NONE, "#ffd21f", "plain", ys=ys, gloss=.3)
        for y in (1.075, 1.015, .895): button(m, sh, .045, y, .012, .008, NONE, "#ffd21f", gloss=.7)
        off, KB = .006, K
    else: sh, off, KB = LAID, .004, LOW
    for size, B in WAIST if over else (("all", KB),): m.bit = size; tokens(m, B, off)
    m.bit = "all"
    o, F = frame(sh, .60, 1.215, off + .004); F = turned(F, -.05); plate(m, o, F, rect(.082, .050), .005, "plain", NONE, tint="#fffdf6", kind=CLOTH, gloss=.4); box(m, o + F[1] * .017, (.083, .017, .0125), F, "plain", NONE, torso_w, bevel=.002, tint="#e0217b", gloss=.4); plate(m, o - F[1] * .008, F, rect(.060, .024, .002), .006, card=NAME, tint="#ffffff")


def _lawyer(m, over):          # court: a navy suit jacket with peaked lapels, a white shirt with a crisp collar, a thin dark tie, a gold pin · the brown briefcase
    if not over: shirt(m, 1.10); necktie(m, Shell(WHO), 1.10, "#7a1f33", .017); sh = jacket(m, v=1.095, wide=.100, cell="wool", gloss=.10, fuzz=.10, pad=.004, buttons=(1.055, .980), btn="#c9a24a", collar_w=.086); hanky(m, sh, WHITE); off = .012; m.ball(sh.at(-.50, 1.262, .016), (.010, .010, .006), 8, 3, "shine", NONE, torso_w, tint=GOLD, kind=METAL)
    else: sh = LAID; i0 = len(m.P); leaf(m, Shell([(y, a + .014, b + .014, c) for y, a, b, c in COAT]), "point", slot=TOP, bit="all", size=1.05, top=1.380); dye(m, i0, NONE, WHITE, TOP); m.ball(sh.at(.50, 1.24, .010), (.012, .012, .007), 8, 3, "shine", NONE, torso_w, tint=GOLD, kind=METAL)
    o, w = case(m, (.330, .222, .076), ACC, "#ffffff", gloss=.55); X, Y, Z = SIDEWAYS; box(m, o + Y * .060 + Z * .001, (.336, .112, .083), SIDEWAYS, "leather", ACC, w, bevel=.014, tint="#d6c8bf", gloss=.55)
    for x in (.095, -.095):
        box(m, o + X * x + Y * -.012 + Z * .030, (.030, .150, .030), SIDEWAYS, "leather", ACC, w, bevel=.004, tint="#b39a8c", gloss=.5) if m.q > .5 else None
        for s in ((1, -1) if m.q > .7 else (1,)): box(m, o + X * x + Y * .010 + Z * s * .043, (.034, .030, .012), SIDEWAYS if s > 0 else (-X, Y, -Z), "shine", NONE, w, bevel=.004, tint=GOLD, kind=METAL)


def _judge(m, over):          # Night Court: a long black robe with deep pleats from the yoke and bell sleeves, a white collar, two tiers of lace, white cuffs · half-moon glasses on a gold chain
    N = "#2b2933"
    if not over:
        i0 = len(m.P); K = ROBE[:6] + [(1.03, .172, .148, .006), (.92, .181, .160, 0), (.78, .199, .181, 0), (.60, .230, .213, 0), (.40, .267, .251, 0), (.22, .300, .286, 0), (.105, .320, .308, 0)]; f = lambda a, y, t: .016 * S(.10, .5, t) * (abs(math.cos(7 * a)) - .35); sh = Shell(K); n = 36; th = np.linspace(-PI, PI, m.cols(n) + 1); P = m.ring(K, n, "crepe", OUTER, torso_w, ys=coat_ys(m, K, 13), shape=f, gloss=.18, fuzz=.35, th=th); h = P[-1]; U = [h * [.988, 1, .988] + [0, .002, 0]] + [np.stack([h[:, 0] * k, np.full(len(h), .105 + d), h[:, 2] * k], 1) for k, d in ((.88, .045), (.5, .085), (0, .09))]; m.sheet(U, lambda i, j: (.5, .5), cloth_w, "crepe", OUTER, wrap=True, tint="#8a8a90")
        bell = [(-.056, .002, .002), (-.048, .054, .052), (-.014, .080, .078), (.03, .085, .084), (.12, .078, .080), (.24, .076, .088), (.33, .080, .106), (.385, .084, .120)]; sleeves(m, "crepe", OUTER, prof=bell, n=16, rows=10, bit="all", gloss=.18, fuzz=.35, shape=None)
        for s, sg in SIDES: m.tube([(sg * .222, y, .004) for y in (.950, .912, .907)], [(.044, .048), (.076, .110), (.0835, .1195)], 16, "crepe", NONE, arm_w(s), flip=True, tint="#0e0d12"); m.tube([(sg * .221, y, .004) for y in (.940, .936, .905, .868, .860)], [(.040, .042), (.050, .053), (.052, .055), (.054, .057), (.040, .042)], 12, "cotton", NONE, arm_w(s), half=True, v=(.7, 1), tint="#ffffff")
        dye(m, i0, NONE, N); ys = [1.30] + ys_of(m, K, 13, 1.30); f0 = lambda y: f(0, y, (K[0][0] - y) / (K[0][0] - K[-1][0]))
        for sg in (1, -1): m.sheet([[sh.at(sg * a, y, f0(y) + o) for a, o in ((-.004, .002), (.004, .009), (.150 + .05 * S(1.3, .3, y), .009), (.160 + .05 * S(1.3, .3, y), -.006))] for y in ys], lambda i, j: (.2 + .1 * j, i / len(ys)), torso_w, "silk", NONE, tint="#3a3844", gloss=.65, flip=sg < 0)          # (satin facings, as a judge's are)
        off = .010
    else: sh, off = LAID, .006; L = [(y, a + .012, b + .012, c) for y, a, b, c in COAT]
    i0 = len(m.P); leaf(m, Shell([(y, a + (.010 if not over else 0), b + (.010 if not over else 0), c) for y, a, b, c in (ROBE if not over else L)]), "round", slot=ACC, bit="all", size=.98, top=1.380, off=.006); necktube(m, [(1.398, .058, .056, -.004), (1.400, .070, .067, -.004), (1.384, .078, .073, -.005), (1.366, .086, .078, -.005)], "cotton", ACC, bit="all")
    # the jabot: two gathered tiers of lace that ripple and end in scallops
    c = 17 if m.q > .7 else 9 if m.q > .5 else 4; E = np.linspace(-1, 1, c); T5 = (0, .35, .72, .93, 1) if m.q > .7 else (0, .5, .93, 1) if m.q > .5 else (0, 1)
    for y0, y1, a0, a1, z0 in ((1.262, 1.120, .10, .50, .012), (1.336, 1.222, .09, .43, .026)): m.sheet([[sh.at(e * (a0 + (a1 - a0) * t), y0 + (y1 - y0) * t + (.012 * math.cos(e * 9.4) * t + .020 * e * e * t if m.q > .5 else 0), off + z0 + .004 + .011 * t * math.cos(e * 12.5 + .4) * (1 if m.q > .5 else 0)) for e in E] for t in T5], lambda i, j: (.1 + .8 * j / (c - 1), .1 + .2 * i), torso_w, "cotton", ACC, two=m.q > .7, tint=lambda i, j: (1, 1, 1) if i != len(T5) - 2 or i == 0 else (.86, .86, .90))
    m.ball(sh.at(0, 1.338, off + .036), (.017, .015, .010), 8, 4, "shine", NONE, torso_w, tint=GOLD, kind=METAL)
    halfmoons(m)


def halfmoons(m):          # low on her nose: she looks over them
    w = on("Head"); z = lambda x: .0066 + .2024 + .024 - 1.15 * x * x; X, y0, R = .074, -.044, .047; k = 14 if m.q > .7 else 8 if m.q > .5 else 4
    for sg in (1, -1):
        L = [(X + R * 1.05 * math.cos(a), y0 - R * .98 * math.sin(a)) for a in np.linspace(0, PI, k)] + [(X - R * .5, y0 + .002), (X + R * .5, y0 + .002), (X + R * 1.05, y0)]; m.tube([(sg * x, HC[1] + y, z(x) - .10 * (y0 - y)) for x, y in L], [(.0042, .0042)] * len(L), 5 if m.q > .7 else 4, "shine", NONE, w, front=(0, 0, 1), tint=GOLD, kind=METAL)
        x = X + R * 1.05; T = [np.array([sg * x, HC[1] + y0, z(x)])] + [np.array([sg * math.sin(a) * r, HC[1] + y0 + .006, .0066 + math.cos(a) * r]) for a, r in (((.86, .222), (1.15, .222), (1.45, .212)) if m.q > .5 else ((1.1, .222),))]; m.tube(T, [(.0034, .0034)] * len(T), 4, "shine", NONE, w, front=UP, tint=GOLD, kind=METAL)
        if m.q > .5: P = curve([(0, *T[1]), (1, sg * .150, 1.440, .150), (2, sg * .120, 1.365, .125), (3, sg * .085, 1.345, .060)], np.linspace(0, 3, 9 if m.q > .7 else 5)); m.tube(P, [(.0026, .0026)] * len(P), 4, "shine", NONE, lambda p: (lambda t: {"Head": t, "Chest": 1 - t})(S(1.37, 1.54, p[1])), front=(0, 0, 1), tint=GOLD, kind=METAL)
    m.tube([(x, HC[1] + y0 + y, z(.02) + q) for x, y, q in ((-.027, 0, 0), (-.012, .008, .004), (.012, .008, .004), (.027, 0, 0))], [(.0036, .0036)] * 4, 4, "shine", NONE, w, front=UP, tint=GOLD, kind=METAL)


def along(prof, t, a, o):          # a place on the outside of a sleeve: `a` round it (0 = the front, + = outward), `o` out
    r = curve(prof, t); return np.array([.215 - .024 * S(.05, -.045, t) + .006 * S(.15, .40, t) + (r[0] + o) * math.sin(a), 1.292 - t, .004 * S(.1, .4, t) + (r[1] + o) * math.cos(a)])


def _bt(m, over):          # a teal polo with a soft collar and pale edges · lanyard + badge, the clipboard with its pen on a string, a yellow toy bag with a block, a bubble wand and stacking rings looking out
    if not over:
        i0 = len(m.P); K = SLIM; sh = Shell(K); m.ring(K, 24, "cotton", TOP, torso_w, rows=10); prof = [(-.050, .002, .002), (-.043, .046, .046), (-.014, .066, .064), (.022, .070, .068), (.12, .060, .061), (.24, .056, .058), (.36, .053, .056), (.402, .051, .054)]; sleeves(m, "cotton", TOP, prof=prof, n=13, rows=10, bit="all"); leaf(m, sh, "point", size=1.12, off=.007, bit="all"); placket(m, sh, 1.345, 1.175, half=.018, buttons=3, bit="all", low="all"); ribhem(m, .868, .836, K, bit="all")
        wrist(m, "rib", TOP, r=.050, y=(.902, .858), button=False, bit="all"); lite = "#d9fff8"
        if m.q > .5:          # (two pale lines on the collar's edge, the cuffs and the hem)
            for s, sg in SIDES: m.tube([(sg * .221, y, .004) for y in (.892, .891, .882, .881)], [(.050, .053), (.0555, .058), (.0555, .058), (.050, .053)], 12, "plain", NONE, arm_w(s), half=True, tint=lite)
            sh0 = Shell(K); m.ring([(y, *(curve(K, y) + [o, o, 0])) for y, o in ((.857, .002), (.856, .0062), (.848, .0062), (.847, .002))], 24, "plain", NONE, torso_w, ys=[.857, .856, .848, .847], tint=lite)
        off, KB = .006, Shell([(y, a + .010, b + .010, c) for y, a, b, c in SLIM])
    else: sh, off, KB = LAID, .006, LAID
    lanyard(m, sh, "#00897b", off + .004, 1.090, slot=NONE); badge(m, sh, 0, 1.036, .070, .094, off + .008, "#00a08f")
    strap(m, KB, None, wd=.0105, tint="#d8d0c4"); Z = np.array([-math.sin(1.02), 0, math.cos(1.02)]); Y = UP; X = np.cross(Y, Z); F = (X, Y, Z); o = np.array(KB.at(-1.02, .875, .056)); w = lambda p: {"Hips": .8, "Spine": .2}
    # (the bag: a soft tub with a rolled top, a pocket, what looks out of it)
    n = m.cols(18); th = np.linspace(-PI, PI, n + 1); sq = lambda a: math.copysign(abs(a) ** .62, a); pr = [(.066, .084, .034), (.072, .092, .042), (.060, .096, .046), (.0, .100, .050), (-.060, .098, .049), (-.082, .088, .040)] if m.q > .5 else [(.072, .090, .042), (.0, .100, .050), (-.082, .090, .042)]; P = [[o + X * a * sq(math.sin(t)) + Z * b * sq(math.cos(t)) + Y * y for t in th] for y, a, b in pr]; m.sheet(P, lambda i, j: (abs(th[j]) / PI, i / (len(P) - 1)), w, "crepe", ACC, wrap=True, gloss=.2); m.sheet([P[-1], [o - Y * .084] * (n + 1)], lambda i, j: (.5, .5), w, "crepe", ACC, wrap=True, tint="#8a7a7a"); m.sheet([[o + Y * .058] * (n + 1), P[0]], lambda i, j: (.5, .5), w, "crepe", ACC, wrap=True, tint="#7a5c2a")
    box(m, o + Y * -.022 + Z * .048, (.110, .070, .016), F, "crepe", NONE, w, bevel=.007, tint="#2bb3a3"); box(m, o + X * -.046 + Y * .082 + Z * .006, (.050, .050, .050), (X * .93 + Y * .36, Y * .93 - X * .36, Z), "plain", NONE, w, bevel=.007, tint="#e63946", gloss=.5)
    if m.q > .5:
        plate(m, o + Y * -.022 + Z * .056, F, [(.024 * q * math.cos(a), .024 * q * math.sin(a)) for a, q in ((PI / 2 + i * PI / 5, 1 if i % 2 == 0 else .48) for i in range(10))], .003, "plain", NONE, w, "#ffd84d", CLOTH, .4); b = o + X * .034 + Y * .070 + Z * .004; m.tube([b, b + Y * .070], [(.0045, .0045)] * 2, 5, "plain", NONE, w, tint="#f06aa6", gloss=.6); m.tube([b + Y * .094 + X * .024 * math.sin(a) + Y * .024 * math.cos(a) for a in np.linspace(0, 2 * PI, m.cols(12) + 1)], [(.0042, .0042)] * (m.cols(12) + 1), 5, "plain", NONE, w, front=Z, tint="#f06aa6", gloss=.6)
        for i, (c, r) in enumerate((("#3aa0ff", .026), ("#53c272", .021))): m.ball(o + X * .066 + Y * (.068 + .018 * i) - Z * .006, (r, .010, r), 9, 4, "plain", NONE, w, tint=c, gloss=.6)
    clipboard(m, "#9a6b43", fancy="#2a6fdb")


def _bcba(m, over):          # the supervisor's long purple cardigan, open on a cream blouse, a pen in each pocket · three badges fanned on her lanyard, the good clipboard
    if not over:
        shirt(m, .945, "point", "#fff6e6", cuff=False, buttons=7); i0 = len(m.P); K = BLAZ[:7] + [(.985, .164, .142, .002), (.90, .186, .165, 0), (.80, .206, .186, 0), (.70, .223, .203, 0)]; sh = Shell(K); op = lambda y: .17 + .36 * S(1.10, 1.36, y); coat_body(m, K, "rib", op, fuzz=.35, hem=False, rows=11, n=24); arms(m, "rib", fuzz=.35); wrist(m, "rib", OUTER, r=.054, y=(.915, .858), button=False, bit="all", fuzz=.35, tint="#cfc6e4"); ys = coat_ys(m, K, 11)
        band_round(m, sh, op, .70, ((-.008, -.006), (-.004, .007), (.014, .013), (.034, .010), (.038, -.003)), OUTER, "#cfc6e4", "rib", ys=ys, fuzz=.35, grow=.35, wide=.9)
        for sg in (1, -1): m.on_surface(sh, [[(sg * a, y, o) for a, o in ((.44, -.003), (.46, .008), (.70, .012), (.95, .008), (.97, -.003))] for y in (.880, .874, .80, .775, .769)], 0, "rib", OUTER, flip=sg < 0, fuzz=.35, tint="#e6e0f2")
        if m.q > .5:
            for a, c in ((.56, "#e63946"), (.64, "#1d77d3"), (-.62, "#2b2329")): o, F = frame(sh, a, .882, .010); m.tube([o + F[1] * y for y in (-.02, .022, .026)], [(.0055, .0055), (.0055, .0055), (.0005, .0005)], 6, "plain", NONE, torso_w, tint=c, gloss=.6)
        dye(m, i0, TOP); off = .012
    else: sh, off = LAID, .006
    lanyard(m, sh, WHITE, off, 1.095, slot=ACC)
    for k, (c, x, r) in enumerate((("#b3e5fc", -.17, .30), ("#ffe082", .17, -.30), ("#fffdf6", 0, 0))): badge(m, sh, x, 1.040, .066, .090, off + .004 + .005 * k, None if k < 2 else WHITE, r, back=c, slot=ACC) if k == 2 or m.q > .5 else None
    clipboard(m, "#6e4326", SILVER, fancy="#7e57c2")


TRACK = [(1.374, .074, .070, -.006), (1.350, .114, .088, -.006), (1.318, .162, .103, -.005), (1.278, .189, .118, -.002), (1.205, .188, .134, .005), (1.125, .174, .149, .012), (1.044, .167, .143, .006), (.967, .170, .147, 0), (.90, .186, .163, 0), (.862, .192, .170, 0)]


def _mafia(m, over):          # purple velour, zipped to exactly here: a stand collar, white stripes down the sleeves, a white tee · the gold chain with its herring · dark glasses with a gold bridge
    if not over:
        shirt(m, 1.20, "crew", "#fbfbfb", cuff=False); i0 = len(m.P); K = TRACK; sh = Shell(K); op = vee(1.372, 1.225, .44); m.marks = [1.350, 1.318, 1.225]; coat_body(m, K, "velour", op, fuzz=.9, gloss=.12, hem=False, rows=9, n=24); prof = [(-.052, .002, .002), (-.044, .052, .050), (-.014, .074, .070), (.03, .079, .076), (.12, .070, .070), (.24, .065, .067), (.35, .062, .065), (.395, .060, .063)]; sleeves(m, "velour", OUTER, prof=prof, fuzz=.9, gloss=.12, n=14, rows=10, bit="all")
        wrist(m, "rib", OUTER, r=.050, y=(.905, .858), button=False, bit="all", tint="#e6dcf0", bulge=.006); ribhem(m, .876, .832, K, slot=OUTER, bit="all", off=.007, tint="#e6dcf0"); w = lambda p: band(p[1], [(1.43, "Neck"), (1.36, "Chest")]); a0 = .50
        m.ring([(1.352, .108, .088, -.006), (1.385, .094, .086, -.004), (1.418, .092, .086, -.002), (1.424, .087, .081, -.002), (1.40, .080, .075, -.003)][::-1], 20, "velour", OUTER, w, ys=[1.40, 1.424, 1.418, 1.385, 1.352], th=np.linspace(a0, 2 * PI - a0, m.cols(20) + 1), fuzz=.9, gloss=.12, v=(0, .2)); dye(m, i0, ACC)
        for s, sg in SIDES:
            T = np.linspace(.004, .385, m.rows(9) + 1)
            for a in ((1.36, 1.78) if m.q > .5 else (1.57,)): e = .10 if m.q > .5 else .22; P = [[along(prof, t, a + q, o) * [sg, 1, 1] for q, o in ((-e, .001), (-e * .9, .006), (e * .9, .006), (e, .001))] for t in T]; m.sheet(P, lambda i, j: (.5, .5), arm_w(s), "plain", NONE, tint="#fbfbfb", flip=sg < 0, gloss=.3)
        ys = [1.226] + ys_of(m, K, 9, 1.226)
        for sg in (1, -1): L = np.linspace(1.366, 1.226, m.rows(5) + 1); m.sheet([[sh.at(sg * (op(y) + e / .19), y, o) for e, o in ((-.008, .002), (.003, .006))] for y in L], lambda i, j: (.5, .1 + .3 * j), torso_w, "shine", NONE, flip=sg < 0, tint=GOLD, kind=METAL)
        m.sheet([[sh.at(a, y, o) for a, o in ((-.065, -.003), (-.055, .005), (.055, .005), (.065, -.003))] for y in ys], lambda i, j: (.2, i / len(ys)), torso_w, "velour", ACC, fuzz=.9, tint="#cbbfd4"); m.sheet([[sh.at(a, y, .0075) for a in (-.026, .026)] for y in ys], lambda i, j: (.5, .15), torso_w, "shine", NONE, tint=GOLD, kind=METAL); o, F = frame(sh, 0, 1.208, .012); box(m, o, (.011, .030, .006), F, "shine", NONE, torso_w, bevel=.002, tint=GOLD, kind=METAL)
        off = .010
    else: sh, off = LAID, .008
    for sg in (1, -1): cord(m, sh, [(sg * 2.3, 1.340), (sg * 1.40, 1.338), (sg * .82, 1.300), (sg * .42, 1.225), (sg * .12, 1.165), (0, 1.158)], .0082, off, 14, 6, "shine", kind=METAL, tint=GOLD)
    o, F = frame(sh, 0, 1.134, off + .003); F = turned(F, .10); fish = [(.050, .0), (.040, .012), (.018, .018), (-.010, .014), (-.030, .004), (-.050, .018), (-.044, .0), (-.050, -.018), (-.030, -.004), (-.010, -.014), (.018, -.018), (.040, -.012)][::1]; plate(m, o, F, fish, .007, dome=.003)
    if m.q > .5: m.ball(o + F[0] * .034 + F[1] * .004 + F[2] * .008, (.003, .003, .002), 5, 2, "plain", NONE, torso_w, tint=DARK); m.tube([o + F[1] * (.014 + .012 * math.cos(a)) + F[2] * .012 * math.sin(a) + F[2] * .002 for a in np.linspace(0, 2 * PI, 8)], [(.0028, .0028)] * 8, 4, "shine", NONE, torso_w, front=F[0], tint=GOLD, kind=METAL)
    i0 = len(m.P); specs(m, True, False); dye(m, i0, NONE, "#1d1a22", ACC)


def _guru(m, over):          # the Method's blazer: teal, big shoulders, a hot orange square, one gold button, a white tee · the tag that says how she is
    if not over: shirt(m, 1.02, "crew", "#fdfdfb"); sh = jacket(m, v=1.03, wide=.092, cell="crepe", gloss=.40, pad=.016, buttons=(.985,), collar_w=.074, lap="#d2f4ee"); hanky(m, sh, "#ff7a1a", -.60); off = .010
    else: sh, off = LAID, .006
    o, F = frame(sh, .64, 1.205, off); F = turned(F, -.06); plate(m, o, F, rect(.108, .062), .005, "plain", NONE, tint="#fffdf6", kind=CLOTH, gloss=.4); plate(m, o, F, rect(.102, .056, .003), .0062, card=HELLO, tint="#ff4a3d")


def _advisor(m, over):          # City Hall: a double-breasted navy blazer with gold buttons, a pale blue shirt, a patterned scarf, the town's seal on her lapel · the red folder with too much in it
    if not over: shirt(m, 1.14, "point", "#e6f0fb", buttons=0); bow(m, Shell(WHO), 1.318, .95, "silk", NONE, .6, "#e9b44c"); sh = jacket(m, v=1.135, wide=.092, cell="crepe", gloss=.15, two=.20, buttons=(1.095, 1.025, .955), collar_w=.084); off = .012
    else: sh, off = LAID, .006
    o, F = frame(sh, -.52 if not over else -.55, 1.245, off + .002); plate(m, o, F, disc(.023, 14), .006); m.ball(o + F[2] * .007, (.013, .009, .006), 9, 3, "plain", NONE, torso_w, tint="#8a5a35", gloss=.4)
    w = on("HangL"); o = HAND + [-.002, -.098, 0]; X, Y, Z = SIDEWAYS; box(m, o, (.300, .215, .019), SIDEWAYS, "crepe", ACC, w, bevel=.006, gloss=.35)          # (red card, papers that don't fit, a gold band)
    for k, (d, c, r) in enumerate(((.010, "#fffdf6", .05), (-.002, "#f3ead4", -.035), (.004, "#dbeafc", .09))[: 3 if m.q > .5 else 1]): c_, s_ = math.cos(r), math.sin(r); box(m, o + X * (.014 + .010 * k) + Y * (.012 - .004 * k) + Z * (.005 - .005 * k), (.302, .200, .003), (X * c_ + Y * s_, Y * c_ - X * s_, Z), "plain", NONE, w, bevel=.001, tint=c)
    for s in ((1, -1) if m.q > .7 else (1,)): F = (X * s, Y, Z * s); plate(m, o + Z * s * .009 + Y * .020, F, rect(.170, .046, .004), .003, "shine", NONE, w, GOLD); [box(m, o + Z * s * .013 + Y * (.020 + q) , (.118 - 40 * abs(q) * .0 - (.03 if q < 0 else 0), .006, .002), F, "plain", NONE, w, bevel=.001, tint="#8e1b22") for q in (.008, -.008)] if m.q > .5 else None
    m.tube([o + X * -.10 + Y * y + Z * z for y, z in ((.108, .0), (.104, .0105), (0, .0115), (-.104, .0105), (-.108, 0))], [(.004, .002)] * 5, 5, "plain", NONE, w, front=Z, tint="#7d1119") if m.q > .5 else None


def _reporter(m, over):          # a many-pocketed vest over a cream shirt with rolled cuffs, two pens, a notebook · PRESS on her chest, the camera round her neck
    if not over:
        shirt(m, 1.12, "point", "#fbf4e4", cuff=False, buttons=4); i0 = len(m.P); arms(m, "cotton", pad=-.004); wrist(m, "cotton", OUTER, r=.053, y=(.930, .866), button=False, bit="all"); dye(m, i0, NONE, "#fbf4e4"); K = BLAZ[:-1] + [(.815, .203, .183, 0)]; sh = Shell(K); op = vee(1.36, 1.11, .52); m.marks = [1.350, 1.318, 1.11]; i0 = len(m.P); coat_body(m, K, "wool", op, rows=9, n=24, lining="#3e3029"); edge(m, sh, K, 9, 1.10, .10, "wool"); rever(m, sh, op, 1.356, 1.105, wide=.050, cell="wool", collar_w=.060) if m.q > .5 else None
        for sg in (1, -1):
            m.on_surface(sh, [[(sg * a, y, o) for a, o in ((.34, -.003), (.36, .012), (.60, .017), (.84, .012), (.86, -.003))] for y in (.955, .950, .89, .845, .838)], 0, "wool", OUTER, flip=sg < 0, tint="#ece4de"); flap(m, sh, sg * .60, .962, .108, .034, .021, "wool", tint="#d8cdc6")
            if sg < 0 and m.q > .5: m.on_surface(sh, [[(sg * a, y, o) for a, o in ((.42, -.003), (.44, .010), (.62, .013), (.82, .010), (.84, -.003))] for y in (1.196, 1.192, 1.14, 1.112, 1.106)], 0, "wool", OUTER, flip=True, tint="#ece4de")
        dye(m, i0, TOP)
        if m.q > .5:
            [button(m, sh, sg * .60, .940, .0075, .024, NONE, "#d8b56a", kind=METAL) for sg in (1, -1)]; [button(m, sh, .04, y, .010, .007, NONE, "#4a372c", gloss=.6) for y in (1.055, .905)]
            for a, c in ((-.54, "#c62828"), (-.68, "#1d4fa0")): o, F = frame(sh, a, 1.196, .010); m.tube([o + F[1] * y for y in (-.02, .024, .028)], [(.0055, .0055), (.0055, .0055), (.0005, .0005)], 6, "plain", NONE, torso_w, tint=c, gloss=.6); box(m, o + F[1] * .008 + F[2] * .007, (.003, .022, .003), F, "shine", NONE, torso_w, bevel=.001, tint=SILVER, kind=METAL)
            o, F = frame(sh, .60, .965, .016); box(m, o, (.066, .050, .012), turned(F, -.10), "plain", NONE, torso_w, bevel=.003, tint="#f4e9c8"); box(m, o + F[1] * .024, (.070, .010, .015), turned(F, -.10), "plain", NONE, torso_w, bevel=.003, tint="#2f3b46")
        off = .008
    else: sh, off = LAID, .002
    # the camera: silver top, black leather, a proper lens, the flash
    for sg in (1, -1): lay(m, sh, [(sg * 2.5, 1.350), (sg * 1.75, 1.354), (sg * 1.12, 1.346), (sg * .70, 1.302), (sg * .46, 1.225), (sg * .39, 1.15), (sg * .40, 1.105)], .0085, off + .010, "leather", tint="#23242a", gloss=.5, n=12)
    o, F = frame(sh, 0, 1.075, off + .040); w = lambda p: {"Chest": .55, "Spine": .45}; X, Y, Z = F; F = (np.array([1., 0, 0]), UP, np.array([0, 0, 1.])); X, Y, Z = F; box(m, o, (.146, .078, .052), F, "leather", NONE, w, bevel=.010, tint="#25262d", gloss=.35, uvs=(.2, .2, .8, .8)); box(m, o + Y * .044, (.142, .022, .046), F, "shine", NONE, w, bevel=.006, tint=SILVER, kind=METAL); box(m, o + Y * .060 + Z * .002, (.046, .022, .040), F, "shine", NONE, w, bevel=.006, tint=SILVER, kind=METAL)
    L = [(.020, .040), (.030, .041), (.032, .036), (.050, .036), (.052, .039), (.062, .039), (.064, .033)] if m.q > .7 else [(.020, .040), (.031, .041), (.032, .036), (.062, .039), (.064, .033)] if m.q > .5 else [(.020, .040), (.062, .038)]; m.tube([o + Z * z - Y * .004 for z, _ in L], [(r, r) for _, r in L], 16, "plain", NONE, w, front=UP, tint="#1b1c22", gloss=.7); m.sheet([[o + Z * z - Y * .004 + (X * math.cos(a) + Y * math.sin(a)) * r for a in np.linspace(0, 2 * PI, m.cols(14) + 1)] for z, r in ((.061, 0), (.060, .018), (.057, .031), (.063, .034))], lambda i, j: (.5, .5), w, "plain", NONE, gloss=1.0, wrap=True, tint=lambda i, j: ((.62, .80, 1.0), (.30, .45, .82), (.10, .12, .24), (.10, .10, .12))[i])
    if m.q > .5: m.ball(o + X * -.012 + Y * .009 + Z * .064, (.007, .007, .002), 7, 2, "plain", NONE, w, up=Z, tint=WHITE); box(m, o + X * .048 + Y * .034 + Z * .024, (.034, .020, .006), F, "shine", NONE, w, bevel=.002, tint="#f4f8ff", kind=METAL); m.ball(o + X * -.050 + Y * .058, (.010, .006, .010), 8, 3, "shine", NONE, w, tint="#d8483c", gloss=.8); m.ball(o + X * .050 + Y * .058, (.012, .006, .012), 8, 3, "shine", NONE, w, tint=STEEL, kind=METAL); box(m, o + X * -.052 + Y * .010 + Z * .027, (.022, .012, .004), F, "plain", ACC, w, bevel=.002, gloss=.5)
    o, F = frame(sh, .80, 1.212, off + .004); F = turned(F, -.05); plate(m, o, F, rect(.104, .062), .005, "plain", NONE, tint="#fffdf6", kind=CLOTH, gloss=.4); plate(m, o - F[1] * .008, F, rect(.098, .034, .002), .0062, card=PRESS, tint=WHITE); box(m, o + F[1] * .022, (.105, .015, .0125), F, "plain", ACC, torso_w, bevel=.002, gloss=.4)


def _candidate(m, over):          # the campaign: a royal blue blazer edged in white, an ivory blouse with a bow · a rosette in three rings with two tails · the petition
    if not over: shirt(m, 1.10, "bow", "#fff8ea", gloss=.5, buttons=4); sh = jacket(m, v=1.095, wide=.092, cell="crepe", gloss=.18, buttons=(1.050, .975), btn="#f7f3ea", metal=False, collar_w=.080); off = .016
    else: sh, off = LAID, .008
    o, F = frame(sh, .56, 1.228, off); k = 15 if m.q > .7 else 12 if m.q > .5 else 8; X, Y, Z = F
    for s, c in ((-1, RED), (1, BLUE)): P = [[o + X * (s * (.010 + .30 * d) + e * (.013 + .06 * d)) - Y * (d - (.012 if e == 0 and d > .1 else 0)) + Z * (.004 + .003 * math.cos(d * 60)) for e in (-1, 0, 1)] for d in ((.03, .07, .105, .125) if m.q > .5 else (.03, .125))]; m.sheet(P, lambda i, j: (.3 + .1 * j, .1 + .15 * i), torso_w, "silk", NONE, tint=c, gloss=.5)
    for i, (r, c, h) in enumerate(((.060, BLUE, .010), (.043, "#fdfbf5", .016), (.027, RED, .022))): plate(m, o, F, disc(r, k * (2 if m.q > .5 and i < 2 else 1), wave=.0030 if m.q > .5 and i < 2 else 0, k=k), h, "silk", NONE, tint=c, kind=CLOTH, gloss=.45, dome=.002)
    plate(m, o + Z * .022, F, disc(.016, 8), .003, dome=.002) if m.q > .5 else None
    clipboard(m, "#8a5f3c", SILVER, fancy="#1565c0")


def _mayor(m, over):          # the mayor's suit: charcoal, a satin collar, an ivory silk bow · the chain of office: gold links and blue enamel over her shoulders, the seal (it's a kugel)
    if not over: shirt(m, 1.10, "bow", "#fbf2dc", gloss=.6, buttons=4); sh = jacket(m, v=1.095, wide=.096, cell="wool", gloss=.12, fuzz=.12, pad=.005, buttons=(1.050, .975), btn="#e0b84a", collar_w=.082, lap="#c9ccd4", lap_cell="silk", lap_gloss=.55); off = .016
    else: sh, off = LAID, .010
    A = np.linspace(0, 1, 300); Q = curve([(0, 2.75, 1.318), (.18, 2.0, 1.340), (.36, 1.42, 1.338), (.55, .98, 1.300), (.75, .58, 1.215), (.90, .22, 1.140), (1, .0, 1.118)], A)
    for sg in (1, -1):
        P = np.array([sh.at(sg * a, y, off) for a, y in Q]); D = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); cord(m, sh, [(sg * a, y) for a, y in Q[::60]] + [(0, 1.118)], .004, off - .002, 12, 4, "shine", kind=METAL, tint="#ffffff", slot=ACC); d = D[-1] - .030; i = 0; step = .034 if m.q > .7 else .039 if m.q > .5 else .075
        while d > (.02 if m.q > .7 else .10):
            j = int(np.argmin(np.abs(D - d))); a, y = Q[j]; n = sh.normal(sg * a, y); t = P[min(299, j + 3)] - P[max(0, j - 3)]; t /= np.linalg.norm(t); F = (t, np.cross(n, t), n); big = i % 2 == 0
            plate(m, P[j], F, disc(.0185 if big else .0125, 9 if m.q > .7 else 6 if m.q > .5 else 5, .0165 if big else .0125), .006, "shine", ACC, tint=WHITE, dome=.001, rim=not MID(m))
            if big and m.q > .5: m.ball(P[j] + n * .007, (.009, .008, .004), 7, 2, "plain", NONE, torso_w, up=n, tint=BLUE if (i // 2) % 2 == 0 else RED, gloss=1.0)
            d -= step; i += 1
    o, F = frame(sh, 0, 1.066, off + .004); plate(m, o, F, disc(.052, 32 if m.q > .7 else 20 if m.q > .5 else 8, wave=.0022 if m.q > .5 else 0, k=16 if m.q > .7 else 10), .009, "shine", ACC, tint=WHITE); plate(m, o + F[2] * .009, F, disc(.040, 12 if MID(m) else 16), .003, "plain", NONE, torso_w, BLUE, CLOTH, 1.0, .002)
    if m.q > .5: K = [(-.026, -.012), (.026, -.012), (.027, .002), (.018, .014), (-.018, .014), (-.027, .002)]; plate(m, o + F[2] * .013 - F[1] * .002, F, K, .008, "plain", NONE, torso_w, "#b9793f", CLOTH, .5, .002); [box(m, o + F[2] * .023 + F[0] * x + F[1] * .001, (.003, .024, .003), F, "plain", NONE, torso_w, bevel=.001, tint="#f0cf8a") for x in (-.010, 0, .010)]; plate(m, o + F[2] * .012 - F[1] * .018, F, disc(.032, 10, .004), .004, "shine", ACC, tint=WHITE)


def _fin(m, over):          # Gelt Street: a green floor jacket with gold bands on the sleeves, a striped tie, a white shirt · lanyard + the firm's badge · a roll of ticker tape that has something to say
    if not over:
        shirt(m, 1.09); necktie(m, Shell(WHO), 1.09, "#c9a646", .019); sh = jacket(m, v=1.085, wide=.080, cell="crepe", gloss=.16, buttons=(1.045, .970, .895), btn="#c9a646", collar_w=.076); off = .010; hanky(m, sh, "#fbf3dc", -.60)
        for s, sg in SIDES:
            for y in ((.935, .918) if m.q > .5 else (.926,)): m.tube([(sg * .221, y + d, .004) for d in ((.006, .005, -.005, -.006) if m.q > .7 else (.006, -.006))], [(.050, .054), (.0590, .0630), (.0590, .0630), (.050, .054)] if m.q > .7 else [(.0590, .0630)] * 2, 13, "silk", NONE, arm_w(s), half=True, v=(.3, .4), tint="#d9b64f", gloss=.5)
    else: sh, off = LAID, .006
    lanyard(m, sh, "#2e7d32", off + .002, 1.070); badge(m, sh, 0, 1.012, .070, .094, off + .008, WHITE, slot=ACC); w = on("HangL"); o = HAND + [0, -.078, .004]; X, Y, Z = SIDEWAYS; k = m.cols(18); th = np.linspace(0, 2 * PI, k + 1); r = .060; ring = lambda q, z: [o + (X * math.cos(a) + Y * math.sin(a)) * q + Z * z for a in th]          # (the roll, held by its rim; its end runs down in curls)
    m.sheet([ring(.016, .019), ring(.040, .0195), ring(r, .018), ring(r, -.018), ring(.040, -.0195), ring(.016, -.019), ring(.016, .019)], lambda i, j: (.5, .5), w, "plain", NONE, wrap=True, tint=lambda i, j: ((.80, .72, .52), (1, .95, .82), (1, .98, .92), (1, .98, .92), (1, .95, .82), (.80, .72, .52), (.5, .42, .3))[i], gloss=.2)
    L = 26 if m.q > .7 else 15 if m.q > .5 else 7; T = np.linspace(0, 1, L); c = [o - X * (r * math.cos(t * 1.6)) * 1 - Y * (.02 + .30 * t) + X * (.020 + .030 * math.sin(t * 13) * t) + Z * (.010 * math.sin(t * 7)) for t in T]; m.sheet([[p + Z * e * (.017 + .0 * t) + X * .0 for e in (1, -1)] for p, t in zip(c, T)], lambda i, j: (.5, .5), w, "plain", NONE, two=True, tint=lambda i, j: (1, .98, .92) if i % 2 or m.q < .7 else (.93, .90, .80))
    if m.q > .5:
        for i in range(2, L - 1, 3): p = (np.array(c[i]) + np.array(c[i + 1])) / 2 if i + 1 < L else c[i]; t = np.array(c[i + 1]) - np.array(c[i]); t /= np.linalg.norm(t); n = np.cross(t, Z); [m.sheet([[p + n * s * .0012 + t * u + Z * e for e in ((-.010, .008) if s > 0 else (.008, -.010))] for u in (-.0035, .0035)], lambda i_, j: (.5, .5), w, "plain", NONE, tint="#1f7a3a" if i % 2 else "#c8283a", two=True) for s in (1, -1)]


def _corp(m, over):          # the office: a navy blazer with one button and a soft shawl collar, a pale blouse · a navy lanyard + the badge that opens the supply closet · the leather portfolio
    if not over: shirt(m, 1.03, "round", "#f7f4ff", buttons=5); sh = jacket(m, v=1.03, wide=.070, cell="crepe", gloss=.14, buttons=(.985,), btn="#c8ccd6", collar_w=.052); off = .010
    else: sh, off = LAID, .006
    lanyard(m, sh, "#31589c", off + .002, 1.070); badge(m, sh, 0, 1.012, .072, .098, off + .008, WHITE, slot=ACC); w = on("HangL"); o = HAND + [-.002, -.105, 0]; X, Y, Z = SIDEWAYS; box(m, o, (.315, .230, .019), SIDEWAYS, "leather", NONE, w, bevel=.012, tint="#6b4030", gloss=.6); box(m, o + X * .02, (.300, .236, .012), SIDEWAYS, "shine", NONE, w, bevel=.004, tint="#b98a3a", kind=METAL) if m.q > .5 else None
    for s in ((1, -1) if m.q > .7 else (1,)):
        F = (X * s, Y, Z * s); [plate(m, o + X * x * .134 + Y * y * .092 + Z * s * .0085, F, [(p * x * s, q * y) for p, q in ((-.022, .020), (.020, -.022), (.022, .022))][:: (1 if x * s * y > 0 else -1)], .0035, "shine", ACC, w, WHITE) for x in (1, -1) for y in (1, -1)] if m.q > .5 else None; box(m, o + Z * s * .010 + Y * .012, (.076, .022, .004), F, "shine", ACC, w, bevel=.0015, kind=METAL)


JOBS = {"cop": _cop, "nurse": _nurse, "farmer": _farmer, "clerk": _clerk, "attendant": _attendant, "lawyer": _lawyer, "judge": _judge, "bt": _bt, "bcba": _bcba, "mafia": _mafia, "guru": _guru, "advisor": _advisor, "reporter": _reporter, "candidate": _candidate, "mayor": _mayor, "fin": _fin, "corp": _corp}
for _n, _f in JOBS.items(): SHAPES[_n] = (lambda f: lambda m: f(few(m), False))(_f); SHAPES[_n + "C"] = (lambda f: lambda m: f(few(m), True))(_f); BARE[_n] = ("skirt",) if _n == "farmer" else ("top", "skirt", "legs") if _n == "judge" else ("top",)


@shape
def flannel(m):          # the farm's shirt: red plaid, a soft collar, a pocket, cuffs she could roll and doesn't
    top_body(m, IN, "shawl", fuzz=.25, v=(.02, .88)); sh = Shell(IN); sleeves(m, "shawl", fuzz=.25, v=(.02, .88)); cuffs(m, "shawl", r=.050, y=(.918, .860), bulge=.005, fuzz=.25); collar(m, sh, "point", "shawl", size=1.12, fuzz=.25); placket(m, sh, 1.350, .95, half=.019, buttons=6, cell="cotton", tint="#d8c8c8")
