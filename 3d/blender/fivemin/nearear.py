"""BUBBE'S EAR FROM VERY NEAR (chapter 4), and the fingers beside it. Everything in Bubbe's own metres (bubbe.py), so it sits on her head where the small ear does; the game shows it instead of that one.
  nearear    Side: skin, hair, the glasses' temple, her collar · Ear · Earring, Drop, Screw: Mirel's earring, the way it was made in 1962 (a bow round the lobe, a screw behind it)
  nearhand   Pinch: a thumb and a first finger with something tiny between them (her right hand; that thing is in 0, y to the first finger, z where the fingers point, the others at -x) · Palm: her left hand, open (0: the hollow of it, y up out of it, z to the fingertips, x to the thumb)
  nearearlow, nearhandlow: the same for weak phones, a coarser net and none of the finest hairs
Both hands end at the wrist: they sit on her arm, where her small hand is otherwise. All ours. The skin is a sum of soft shapes, cut into triangles by nets()."""
from folk import *
import bubbe as bub
from bubbe import SKIN, GREY, HC, J
THINGS = ("nearear", "nearhand", "nearearlow", "nearhandlow"); LOW = 0; FAR = .14; SOFT = 6; TOGETHER = ("Side", "Ear")
H = .042; A = math.radians(34); LEAN = math.radians(11); Y = np.array([0, 1., 0])
F0, W = np.array([-math.sin(A), 0, math.cos(A)]), np.array([math.cos(A), 0, math.sin(A)]); U, F = Y * math.cos(LEAN) - F0 * math.sin(LEAN), F0 * math.cos(LEAN) + Y * math.sin(LEAN)          # (toward her face, up, out of the ear)
def cell(h, k=1.62): return h * (k if LOW else 1)
def few(n, k=.6, least=5): return max(least, round(n * k)) if LOW else n
def smin(a, b, k): h = np.clip(.5 + .5 * (a - b) / k, 0, 1); return a * (1 - h) + b * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def rod(P, r, n=18):
    """a soft rod along a curve: points and how thick at each"""
    P = np.asarray(P, float); t = np.linspace(0, len(P) - 1, n); P, r = bend(P, n), bend(np.asarray(r, float)[:, None], n)[:, 0]
    def d(p):
        out = None
        for a, b, x, y in zip(P[:-1], P[1:], r[:-1], r[1:]): h = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); e = np.linalg.norm(p - a - h[..., None] * (b - a), axis=-1) - (x + (y - x) * h); out = e if out is None else np.minimum(out, e)
        return out
    return d
def nets(d, lo, hi, h, keep=None):
    """a surface where d = 0: one point a cell, pulled onto it, and its own normals"""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing="ij"), -1); D = np.stack([d(s) for s in G]); ins = D < 0
    c = sum(ins[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k].astype(int) for i in (0, 1) for j in (0, 1) for k in (0, 1)); on = (c > 0) & (c < 8); at = np.full(on.shape, -1); at[on] = np.arange(on.sum()); V = lo + (np.argwhere(on) + .5) * h; P0 = V.copy()
    grad = lambda p, e=2e-4: np.stack([d(p + np.eye(3)[i] * e) - d(p - np.eye(3)[i] * e) for i in range(3)], -1) / (2 * e)
    for _ in range(8): g = grad(V); V = V - (d(V) / np.maximum(.2, (g * g).sum(1)))[:, None] * g * .9; V = P0 + np.clip(V - P0, -.8 * h, .8 * h)
    T = []
    for a in range(3):
        b, c_ = (a + 1) % 3, (a + 2) % 3; s0, s1 = [slice(1, -1)] * 3, [slice(1, -1)] * 3; s0[a], s1[a] = slice(0, -1), slice(1, None); p, q = ins[tuple(s0)], ins[tuple(s1)]
        for flip in (False, True):
            i = np.argwhere((p & ~q) if flip is False else (~p & q)); i[:, b] += 1; i[:, c_] += 1; e = np.eye(3, dtype=int); w = [at[tuple((i - e[b] * u - e[c_] * v).T)] for u, v in ((0, 0), (1, 0), (1, 1), (0, 1))]
            q4 = np.stack(w, 1); q4 = q4 if not flip else q4[:, ::-1]; T.append(q4[(q4 >= 0).all(1)])
    Q4 = np.concatenate(T); L = np.linalg.norm(V[Q4[:, 0]] - V[Q4[:, 2]], axis=1) <= np.linalg.norm(V[Q4[:, 1]] - V[Q4[:, 3]], axis=1); T = np.concatenate([np.where(L[:, None], Q4[:, [0, 1, 2]], Q4[:, [0, 1, 3]]), np.where(L[:, None], Q4[:, [0, 2, 3]], Q4[:, [1, 2, 3]])])
    N = nrm(grad(V)); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = np.where(((f * N[T].sum(1)).sum(1) < 0)[:, None], T[:, ::-1], T)
    if keep is not None: ok = keep(V); T = T[ok[T].all(1)]
    use = np.unique(T); to = np.full(len(V), -1); to[use] = np.arange(len(use)); return V[use], to[T], N[use]

# ───────────── her ear ─────────────
SKULL = Head(bub.head().sh + [("c", (0, .900, -.004), (0, 1.060, .012), .060, .074, .035)])
def onto(p):          # (the skin nearest to p)
    p = np.asarray(p, float)[None]
    for _ in range(30): p = p - SKULL.n(p) * SKULL.d(p)[:, None]
    return p[0]
O = onto(HC + [.186, -.022, .016]) - F * .30 * H + W * .20 * H
loc = lambda p: np.stack([(p - O) @ F, (p - O) @ U, (p - O) @ W], -1) / H
out_ = lambda f, u, w: O + (F * f + U * u + W * w) * H
TW = math.radians(14); F1, W1 = nrm(F0 * math.cos(TW) - W * math.sin(TW)), nrm(W * math.cos(TW) + F0 * math.sin(TW))          # (the lobe hangs free: it's turned out a little more than the rest)
LOBE = np.array([.05, -.90, .12]); LO = out_(*LOBE); HANG = LO - Y * .05 * H          # (HANG: where the earring sits)
RIM = bend([(.02, -.10, -.05), (.32, .04, .09), (.51, .42, .15), (.43, .78, .11), (.13, 1.0, .07), (-.26, .95, .04), (-.55, .66, .05), (-.66, .24, .07), (-.61, -.18, .09), (-.47, -.52, .10), (-.27, -.80, .11)], 26)
RIMR = np.interp(np.linspace(0, 1, 26), [0, .1, .25, .5, .75, .9, 1], [.030, .085, .124, .134, .126, .125, .13])
ANTI = bend([(.17, -.43, .07), (-.06, -.41, .10), (-.28, -.18, .14), (-.33, .14, .15), (-.27, .42, .10), (-.12, .64, .04)], 13); FORK = bend([(-.30, .30, .12), (-.06, .42, .09), (.22, .46, .05)], 7)
def egg(q, c, r): q = q - np.asarray(c); r = np.asarray(r); a, b = np.linalg.norm(q / r, axis=-1), np.linalg.norm(q / r ** 2, axis=-1); return a * (a - 1) / np.maximum(b, 1e-9)
def lobe_(p): return np.stack([(p - LO) @ F1, (p - LO) @ Y, (p - LO) @ W1], -1) / H
def ear(p):
    """an old ear, all of one piece: a full rim that runs into a long soft lobe, and behind it the back of it, closed, down to her head"""
    q = loc(p); E = lambda c, r: egg(q, c, r)
    d = smin(E((-.09, .22, .00), (.60, .80, .13)), E((-.08, -.42, .04), (.46, .50, .13)), .14)          # (the leaf of it)
    d = smin(d, E((-.06, .16, -.22), (.52, .70, .34)), .16)          # (the back of it)
    d = smin(d, E((.36, .10, -.16), (.17, .52, .24)), .14)          # (where it grows out of her cheek)
    d = smax(d, -E((.10, -.05, .29), (.33, .36, .36)), .10)          # (the bowl)
    d = smin(d, rod(RIM, RIMR, 52)(q), .10); d = smin(d, rod(ANTI, np.interp(np.linspace(0, 1, 13), [0, .2, .5, .8, 1], [.075, .105, .115, .095, .050]))(q), .13); d = smin(d, rod(FORK, np.linspace(.08, .03, 7), 9)(q), .10)
    d = smin(d, E((.41, -.17, .11), (.115, .20, .125)), .12)          # (the little gate in front)
    d = smin(d, E((-.28, -.46, .08), (.26, .26, .13)), .18)          # (no step between the rim and the lobe)
    l = lobe_(p); return smin(d, egg(l, (0, 0, 0), (.37, .43, .165)), .20) * H
def skin(p, up=0.): return smin(SKULL.d(p) - up, ear(p), .30 * H)
PEACH = SKIN * [1.0, .90, .86]
def tint(p, n):
    k = bub.paint(p - HC, n); q = loc(p); near = S(.26, .0, ear(p) / H); k = k * (1 - near[:, None]) + PEACH * near[:, None]
    deep = np.exp(-(((q[:, 0] - .24) / .17) ** 2 + ((q[:, 1] + .06) / .20) ** 2)) * S(.16, -.02, q[:, 2]) * near; k = k * (1 - deep[:, None] * [.50, .62, .64])          # (where it goes in)
    l = lobe_(p); lob = np.exp(-((l[:, 0] / .36) ** 2 + (l[:, 1] / .40) ** 2)) * near; k = k * (1 + lob[:, None] * [.035, .02, .01])          # (soft and a little lighter: nothing's sore here)
    line = np.exp(-((l[:, 0] - (-.04 + .50 * l[:, 1])) / .045) ** 2) * S(.42, .28, l[:, 1]) * S(-.30, -.12, l[:, 1]) * S(0, .08, l[:, 2]) * near; k = k * (1 - .08 * line[:, None])          # (the fold old lobes have)
    for x, y, z, r in ((.120, 1.070, -.02, .0042), (.142, 1.085, .040, .0030), (.10, 1.035, -.045, .0034)): s = np.exp(-((p - onto((x, y, z))) ** 2).sum(1) / r ** 2); k = k * (1 - .13 * s[:, None] * [.8, 1, 1.1])
    return k
def side_(m, e):
    V, T, N = nets(SKULL.d, (.012, .925, -.165), (.215, 1.275, .205), cell(.0082, 2.1), keep=lambda v: (v[:, 1] < 1.262) & (v[:, 0] > .02) & ((v[:, 2] < .130) | (v[:, 1] < 1.016))); T = T[~(ear(V)[T].max(1) < -.004)]; V = V + N * .0007; m.add(V, T, tint, {}, "all", .8, N, kind=SKINNY)
    lo, hi = [np.min([out_(a, b, c) for a in (-1.0, .90) for b in (-1.55, 1.40) for c in (-.80, .50)], 0), np.max([out_(a, b, c) for a in (-1.0, .90) for b in (-1.55, 1.40) for c in (-.80, .50)], 0)]
    V, T, N = nets(lambda p: skin(p, .0011), lo, hi, cell(.0019), keep=lambda v: ear(v) < .32 * H);     e.add(V, T, tint, {}, "all", .75, N, kind=SKINNY)

# ───────────── her hair: combed back, tucked behind the ear ─────────────
HO = HC + [0, .018, -.014]; R3 = np.array([.202, .198, .194]); TOP = nrm([0, .80, -.60])
def low(b): b = np.abs(np.arctan2(np.sin(b), np.cos(b))); return np.radians(np.interp(np.degrees(b), [0, 30, 50, 62, 72, 86, 94, 100, 108, 180], [47, 43, 30, 14, 4, -2, -14, -34, -48, -55]))
def comb(b, t, up=0., edge=None):
    """the hair at the angle b round her head, t: 0 at the bun … 1 at its edge"""
    b, t, up = np.broadcast_arrays(np.asarray(b, float), np.asarray(t, float), np.asarray(up, float)); e = low(b if edge is None else edge); q = np.stack([np.cos(e) * np.sin(b), np.sin(e), np.cos(e) * np.cos(b)], -1); d = nrm(TOP * (1 - t)[..., None] + q * t[..., None]); k = np.interp(t, [0, .3, .6, .8, .9, 1], [1, 1.01, 1.03, 1.02, .985, .935]); w = 1 + .016 * np.cos(b * 6 + 1.) * S(.1, .7, t) * S(1., .8, t); return HO + R3 * (k * w)[..., None] * d + d * up[..., None]
def hair(m):
    lon = np.concatenate([np.radians(np.linspace(8, 172, 46)), np.radians(np.linspace(180, 360, 13))]); ts = np.array([0, .2, .4, .6, .75, .87, .95, 1.]); P = [comb(lon, np.full(len(lon), t), -.0015) for t in ts]; V, T = fix(*grid(P, True, True), HO)
    m.add(V, T, lambda v, n: GREY * (.80 + .28 * S(-.2, .9, n[:, 1]))[:, None], {}, "hair", .9, kind=HAIR, s=lambda v: np.arctan2(v[:, 0] - HO[0], (v - HO)[:, 1] + (v - HO)[:, 2] * .8) * .24)
    i = 0; bs = np.concatenate([np.radians(np.linspace(24, 100, 36)), np.radians(np.linspace(100, 176, 32)), np.radians(np.linspace(28, 150, 20))])
    for j, b in enumerate(bs):          # (locks: each its own way)
        r = lambda k: h01(j, k); long = j < 68; t0, t1 = (1.004 - .02 * r(1), .30 + .25 * r(2)) if long else (.80 - .2 * r(1), .10 + .1 * r(2)); n = 5 if LOW else 10; q = np.linspace(0, 1, n) ** 1.25; t = t0 + (t1 - t0) * q; sway = np.radians(3.2 * (r(3) - .5) * np.sin(q * 3.1) + 2.2 * (r(4) - .5) * np.sin(q * 7 + r(5) * 6)); P = comb(b + sway, t, .0010 + .0022 * r(6) * np.sin(q * math.pi), np.full(n, b)); wd = np.interp(q, [0, .08, .3, .8, 1], [.0012, .0034, .0058, .0062, .0010]) * (.75 + .6 * r(7)); th = np.minimum(wd, .0028) * (.8 + .5 * r(8)); g = .96 + .26 * r(9)
        V, T = [], []; n_ = nrm(P - HO); d_ = nrm(np.gradient(P, axis=0)); x_ = np.cross(d_, n_); a = np.array([-1.45, -.5, .5, 1.45]); ring = [[P[k] + x_[k] * math.sin(z) * wd[k] + n_[k] * (math.cos(z) * th[k] - .0008) for z in a] for k in range(n)]; V, T = fix(*grid(ring, False), HO); s = np.tile(np.sin(a) * .0065, n) + j * .173
        m.add(V, T, lambda v, nn, g=g: GREY * g * (.80 + .26 * S(-.3, .8, nn[:, 1]))[:, None], {}, "hair", .8, kind=HAIR, s=lambda v, s=s: s)
    def thin(P, r0, r1, c=1.05, sides=3):
        if LOW: P = P[::2] if len(P) % 2 else np.concatenate([P[:-1:2], P[-1:]]); r1 = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(r1)), r1) if np.ndim(r1) else r1
        V, T = tube(P, np.linspace(r0, r1, len(P)) if np.ndim(r1) == 0 else r1, sides); m.add(V, T, GREY * c, {}, "hair", .0, nrm(V - HO), kind=HAIR, s=lambda v: v[:, 0] * 2)
    for j in range(few(46, .25)):          # (short ones that never stay where they're put)
        r = lambda k: h01(j, k + 20); b = np.radians(42 + 76 * r(1)); p = comb(b, .985, .001); n_ = nrm(p - HO); dn = nrm(-Y * (.5 + .4 * r(2)) + n_ * (.25 + .5 * r(3)) + np.array([0, 0, 1 if b < 1.4 else -1]) * (.2 + .5 * r(4))); L = .008 + .016 * r(5); c = nrm(np.cross(n_, Y)) * (r(6) - .5); thin(bend([p - n_ * .001, p + dn * L * .5 + c * L * .10, p + dn * L + c * L * .55 - n_ * L * .18], 6), .00042, .00012)
    for j in range(few(84, .2)):          # (where it grows: fine, one at a time)
        r = lambda k: h01(j, k + 200); b = np.radians(36 + 72 * (j + r(1)) / 84); q = np.linspace(0, 1, 7); t = 1.012 - .022 * r(2) - (.10 + .10 * r(3)) * q; thin(comb(b + np.radians(5 * (r(4) - .5)) * q, t, np.interp(q, [0, .5, 1], [.0004, .0022, -.0024]), np.full(7, b)), 0, np.interp(q, [0, .4, 1], [.0003, .0008, .0004]) * (.7 + .6 * r(5)), .74 + .24 * r(6))
    for j in range(5):          # (and a few that won't, light as breath)
        r = lambda k: h01(j, k + 90); p = onto((.168 + .006 * r(1), 1.200 - .012 * r(2), .098 - .016 * r(3))); n_ = SKULL.n(p[None])[0]; L = .030 + .022 * r(4); thin(bend([p - n_ * .001, p + n_ * .004 + [0, -L * .4, -.004], p + n_ * .005 + [0, -L * .8, -.004 - .010 * r(5)], p + n_ * .003 + [0, -L, -.012 - .012 * r(6)]], 12), .00045, .00012)
    # the bun, a coil of it
    o = HC + [0, .018, -.014] + TOP * [.0, .215, .215]; X = np.array([1., 0, 0]); Z = nrm(np.cross(TOP, X)); P = []
    for q, h in ((.080, -.030), (.092, -.010), (.096, .006), (.095, .024), (.093, .040), (.084, .055), (.068, .066), (.040, .072), (.012, .062)): P.append([o + TOP * h + (X * math.cos(a) + Z * math.sin(a)) * q * (1 + .035 * math.cos(3 * a + h * 40)) for a in np.arange(20) * 2 * math.pi / 20])
    V, T = fix(*grid(P, True, False, True), o); m.add(V, T, GREY * .95, {}, "hair", 1., kind=HAIR, s=lambda v: np.linalg.norm(v - o - np.outer((v - o) @ TOP, TOP), axis=1) * 1.6 + np.arctan2((v - o) @ Z, (v - o) @ X) * .012 + (v - o) @ TOP)
    V, T = tube([o + TOP * .012 + X * .125 + Z * .02, o + TOP * .036, o + TOP * .058 - X * .125 - Z * .02], .0062, 6); m.add(V, T, "#7a4a24", {}, "hair", .6, kind=GLOSS)
def rest(m):
    # the temple of her glasses, over the root of the ear and down behind it
    P = bend([(.1925, HC[1] + .016, .043), O + (F * .50 + U * .86 - W * .02) * H, O + (F * .22 + U * 1.02 - W * .16) * H, O + (-F * .12 + U * .93 - W * .34) * H, O + (-F * .32 + U * .58 - W * .50) * H, O + (-F * .36 + U * .22 - W * .56) * H], 22); V, T = tube(P, np.interp(np.arange(22) / 21, [0, .5, .6, .9, 1], [.0042, .0036, .0040, .0042, .0034]), 8, round_=.9); k = np.repeat(np.minimum(1, np.arange(len(V) // 8 + 1) / 21), 8)[:len(V)]; m.add(V, T, mix("#e2ae3a", "#a4683a", 0) * 1. + (C("#a4683a") - C("#e2ae3a")) * (k > .56)[:, None], {}, "all", .4, kind=GLOSS)
    # her collar: round ends, a stitched edge
    for g in (1, -1):
        a = np.linspace(.10, math.pi, 24); R = lambda r, y: [np.array([math.sin(g * q) * r * 1.12, y - .020 * float(S(1.2, 0, q)), math.cos(q) * r]) for q in a]; P = [R(*q) for q in ((.066, .938), (.064, .955), (.068, .968), (.075, .973), (.084, .969), (.095, .960), (.107, .948), (.117, .934), (.1215, .927), (.1220, .923), (.1195, .921))]
        V, T = fix(*grid(P, False), (0, .90, 0)); m.add(V, T, "#f3e6f2", {}, "all", .8); a = np.linspace(.13, math.pi, 46)[:36 if g > 0 else 0]
        for i in range(len(a) - 1): q = (a[i], a[i] * .45 + a[i + 1] * .55); e = [np.array([math.sin(g * z) * .1115 * 1.12, .9425 - .020 * float(S(1.2, 0, z)), math.cos(z) * .1115]) for z in q]; V, T = tube(e, .0007, 4); m.add(V, T, "#c79ac6", {}, "all", .3)

# ───────────── Mirel's earring. 0: the middle of the lobe; x to the back of her head, y up, z out of the ear ─────────────
GOLDY, RED = C("#f2bd48"), C("#c01228")
def ring_(m, c, r, th, ax, n=18, k=8, col=GOLDY, a0=0., a1=2 * math.pi):
    n, k = few(n, .7), few(k, .6)
    ax = nrm(ax); u = nrm(np.cross(ax, [0, 1, 0] if abs(ax[1]) < .9 else [1, 0, 0])); v = np.cross(ax, u); P = [np.asarray(c) + (u * math.cos(t) + v * math.sin(t)) * r for t in np.linspace(a0, a1, n)]; V, T = tube(P, th, k, up=ax, caps=(False, False)); m.add(V, T, col, {}, "all", .5, kind=GOLD)
def lathe(m, P, n, col, kind=GOLD, o=(0, 0, 0), ax=2, wave=None, ao=.6, crease=None):
    """turned: (radius, along) round z (ax 2) or y (ax 1)"""
    n = few(n, .6 if n < 40 else 1)
    a = np.arange(n) * 2 * math.pi / n; Q = []
    for r, h in P: Q.append([(lambda x, y: [x, y, h] if ax == 2 else [x, h, y])(math.cos(t) * r * (1 if wave is None else wave(t, h)), math.sin(t) * r * (1 if wave is None else wave(t, h))) for t in a])
    V, T = grid(np.array(Q), True); V = V + np.asarray(o); c = np.array([0, 0, 0.]) + o; f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - (V.min(0) + V.max(0)) / 2)).sum() > 0 else T[:, ::-1]; m.add(V, T, col, {}, "all", ao, crease=crease, kind=kind)
def earring():
    m, d, s = Mesh(), Mesh(), Mesh()
    for i in range(6):          # (six petals, a red stone, four claws)
        a = i * math.pi / 3 + .52; e = np.array([math.cos(a), math.sin(a), 0]); t = np.array([-math.sin(a), math.cos(a), 0]); R = np.stack([e, t, [0, 0, 1.]], 1); V, T = ball(e * .0098 + [0, 0, .0090], (.0072, .0060, .0030), few(12, .7), few(8), R, warp=lambda p: p + np.stack([0 * p[..., 0], 0 * p[..., 0], -.0016 * np.exp(-(p[..., 1] / .0013) ** 2) * (p[..., 2] > 0) + .10 * p[..., 0]], -1)); m.add(V, T, lambda v, n: GOLDY * (.80 + .24 * S(.004, .015, np.linalg.norm(v[:, :2], axis=1)))[:, None], {}, "all", .9, kind=GOLD)
    V, T = ball([0, 0, .0115], (.0056, .0056, .0040), few(14), few(8), rot([1, 0, 0], math.pi / 2)); m.add(V, T, RED, {}, "all", .5, kind=GLOSS); ring_(m, [0, 0, .0112], .0058, .0010, [0, 0, 1], 25, 6)
    for i in range(4): a = i * math.pi / 2 + .3; V, T = ball([math.cos(a) * .0050, math.sin(a) * .0050, .0138], .0011, 6, 4); m.add(V, T, GOLDY, {}, "all", .3, kind=GOLD)
    b = -(.38 * H + .0022); P = bend([(0, -.004, .0072), (0, -.0105, .0078), (0, b * .92, .0058), (0, b, 0), (0, b * .92, -.0068), (0, -.0090, -.0104), (0, -.0020, -.0110)], 22); V, T = tube(P, [(.0008, .0015)] * 22, few(8), up=(0, 0, 1)); m.add(V, T, GOLDY, {}, "all", .5, kind=GOLD)          # (the bow)
    lathe(m, [(.0014, -.0128), (.0029, -.0128), (.0033, -.0123), (.0033, -.0096), (.0029, -.0091), (.0014, -.0091)], 16, GOLDY)          # (what the screw runs in)
    ring_(m, [0, -.0158, .0092], .0021, .00065, [1, 0, .2], 15, 6)
    # the drop hangs by itself: 0 is the little ring
    ring_(d, [0, -.0034, 0], .0021, .00065, [0, 0, 1], 15, 6); lathe(d, [(.0004, -.0052), (.0016, -.0056), (.0021, -.0070), (.0046, -.0092), (.0060, -.0114), (.0063, -.0124), (.0056, -.0126)], 20, GOLDY, ax=1, wave=lambda t, h: 1 + .06 * math.cos(6 * t) * (h < -.011)); t = np.linspace(0, 1, 13); lathe(d, [(.0118 * math.sin(math.pi * q ** .62) ** .80 * (.62 + .38 * q) * 1.10 + .0002, -.0112 - .0300 * q) for q in t], 24, lambda v, n: RED * (.55 + .75 * S(-.016, -.040, v[:, 1]))[:, None] * (1 + .5 * S(.35, .9, n[:, 0] * .45 + n[:, 1] * .5 + n[:, 2] * .74)[:, None]), kind=GLOSS, ax=1)
    # the screw: a soft little pad on the lobe, the thread, a head with a rim one can hold. It turns round z; 0 is the pad
    lathe(s, [(.0002, .0014), (.0036, .0011), (.0043, .0002), (.0040, -.0006), (.0014, -.0010), (.0013, -.0016)], 16, GOLDY); th = [(.0013 + .00035 * (i % 2), -.0016 - i * .00055) for i in range(26)][::2 if LOW else 1]; lathe(s, th, 10, GOLDY * .92)
    lathe(s, [(.0012, -.0156), (.0040, -.0158), (.0056, -.0165), (.0059, -.0171), (.0059, -.0206), (.0056, -.0212), (.0040, -.0219), (.0014, -.0218), (.0002, -.0216)], 40, GOLDY, wave=lambda t, h: 1 + (.075 * (1 if math.cos(20 * t) > 0 else -1) if -.0208 < h < -.0169 else 0), crease=40)
    return {"Earring": m.done(), "Drop": d.done(), "Screw": s.done()}

# ───────────── fingers ─────────────
from lulu import SKIN as LSKIN
def nail(m, tip, up, along, k=1.): x = nrm(np.cross(up, along)); up = nrm(up); along = nrm(along); V, T = ball(np.asarray(tip) + up * .0062 * k - along * .0036, np.array([.0068, .0031, .0088]) * k, 12, 8, np.stack([x, up, along], 1)); m.add(V, T, lambda v, n: C("#f7a898") + (C("#fff3ea") - C("#f7a898")) * S(.0040 * k, .0058 * k, (v - np.asarray(tip)) @ along + .0036)[:, None], {}, "all", .0, kind=SKINNY)
def flesh(k0=LSKIN * [.99, .93, .90], tips=(), folds=()):
    """folds: (joint, the finger's direction there, up, how long): the skin goes together in a few fine lines over a knuckle, and it's a little pinker there"""
    def f(v, n):
        k = np.tile(k0, (len(v), 1))
        for t in tips: z = np.exp(-((v - np.asarray(t)) ** 2).sum(1) / .013 ** 2)[:, None]; k = k * (1 - z * [0, .08, .09])
        for c, a, u, L in folds:
            a, u = nrm(np.asarray(a, float)), nrm(np.asarray(u, float)); q = v - np.asarray(c); z = q @ a; near = np.exp(-(np.linalg.norm(q, axis=1) / (L * 1.9)) ** 4); up = S(.05, .55, n @ u); x = np.abs(q @ np.cross(a, u)); k = k * (1 - (near * up * .7)[:, None] * [0, .055, .065])
            for o, d in ((-.0034, .13), (0, .20), (.0031, .14)): k = k * (1 - (d * near * up * S(L, L * .5, x) * np.exp(-((z - o - 14 * x * x * (1 if o > 0 else -1 if o < 0 else 0)) / .00085) ** 2))[:, None] * [.75, 1, 1])
        return k
    return f
def pinch():
    """each finger has its joints: thicker there, slimmer between them, and it bends there and nowhere else"""
    m = Mesh(); fr, ri = .0050, .0100
    ix = [(0, fr + ri * .92 - .0022, .0035), (.0004, .0170, -.009), (.0008, .0222, -.0205), (.0020, .0310, -.0305), (.0034, .0390, -.0410), (.0070, .0375, -.0575), (.0120, .0280, -.0740)]; th = [(0, -fr - ri * 1.0 + .0012, .0035), (-.0014, -.0205, -.0090), (-.0024, -.0275, -.0220), (-.0008, -.0285, -.0360), (.0020, -.0265, -.0500), (.0110, -.0190, -.0660), (.0200, -.0100, -.0840)]
    fm = [(.0255, .0040, -.030), (.0275, .0230, -.026), (.0300, .0385, -.046), (.0320, .0200, -.076)]; fl = [(.0460, -.0050, -.044), (.0490, .0130, -.039), (.0520, .0290, -.058), (.0500, .0120, -.082)]
    G = [rod(ix, [ri * .95, ri * 1.02, ri * 1.10, ri * 1.07, ri * 1.18, ri * 1.12, ri * 1.32], 30), rod(th, [ri * 1.02, ri * 1.20, ri * 1.34, ri * 1.10, ri * 1.34, ri * 1.5, ri * 1.8], 30), rod(fm, [ri * .92, ri * .98, ri * 1.10, ri * 1.18]), rod(fl, [ri * .86, ri * .92, ri * 1.02, ri * 1.10])]; B = Head([("e", (.026, .001, -.098), (.031, .0215, .034)), ("c", (.025, -.004, -.118), (.0268, -.009, -.150), .0215, .0220, .02)])
    def d(p):
        q = G[0](p)
        for g in G[1:]: q = smin(q, g(p), .0020)
        q = smin(q, B.d(p), .013); return smax(q, -(np.linalg.norm(p[..., 1:], axis=-1) - fr) * 1. - 0, .0015)          # (a hollow where the thing between them is)
    V, T, N = nets(d, (-.030, -.055, -.168), (.075, .064, .014), cell(.0033, 1.9)); m.add(V, T, flesh(tips=(ix[0], th[0], ix[4]), folds=((ix[2], (0, .70, -.71), (0, .71, .70), .0098), (ix[4], (0, .15, -1), (0, 1, .15), .0120), (th[2], (0, -.35, -.94), (0, -.94, .35), .0115), (fm[2], (0, .10, -1), (0, 1, .1), .0110))), {}, "all", .8, N, kind=SKINNY)
    nail(m, ix[0], (0, .93, .36), (0, -.36, .93), 1.16); nail(m, th[0], (0, -.93, .36), (0, .36, .93), 1.30); m.done(); m.V, m.N, m.T = m.V * [-1, 1, 1], m.N * [-1, 1, 1], m.T[:, ::-1]; return m          # (made as a left one)
def palm():
    """her left hand, open: 0 is the hollow; y up out of it, z to the fingertips, x to the thumb. `close`: the fingers come up round what's in it"""
    m = Mesh(); r = .0105; K = [[(.030, -.004, .030), (.033, -.002, .066), (.034, .004, .094), (.033, .012, .112)], [(.006, -.005, .034), (.006, -.003, .074), (.006, .004, .104), (.005, .013, .124)], [(-.018, -.004, .030), (-.021, -.001, .064), (-.023, .006, .090), (-.023, .015, .107)]]; tb = [(.030, -.006, -.040), (.052, .000, -.014), (.066, .009, .012), (.071, .017, .032)]
    G = [rod(k, [r * 1.16, r * 1.08, r * 1.0, r * .92]) for k in K] + [rod(tb, [r * 1.7, r * 1.35, r * 1.18, r * 1.0])]; B = Head([("e", (.006, -.012, -.004), (.045, .0165, .050)), ("e", (.030, -.006, -.030), (.024, .017, .030), .012), ("e", (-.022, -.007, -.024), (.018, .015, .034), .012), ("c", (.006, -.010, -.050), (.006, -.0115, -.086), .0235, .0222, .022)])
    def d(p):
        q = G[0](p)
        for g in G[1:]: q = smin(q, g(p), .0018)
        q = smin(q, B.d(p), .012); c = np.linalg.norm((p - np.array([.004, .058, .006])) * [1, 1, .9], axis=-1) - .0560; return smax(q, -c, .012)
    V, T, N = nets(d, (-.050, -.045, -.112), (.092, .036, .142), cell(.0043, 1.5))
    def move(v, a):          # (each finger bends at its three joints, the thumb leans over)
        own = np.stack([g(v) for g in G], 1); w = np.exp(-np.maximum(own, 0) / .0035); w = w / np.maximum(1e-9, w.sum(1, keepdims=True)); on = [S(.024, .044, v[:, 2])] * 3 + [S(.040, .056, v[:, 0])]; o = v.copy()
        for f, k in enumerate(K):
            p = v.copy(); 
            for j, (c, amt) in reversed(list(enumerate(zip(k[:3], (.62, .85, .75))))): z = S(c[2] - .010, c[2] + .010, v[:, 2]); q = p - c; ang = -a * amt * z; y_, z_ = q[:, 1] * np.cos(ang) - q[:, 2] * np.sin(ang), q[:, 1] * np.sin(ang) + q[:, 2] * np.cos(ang); p = np.stack([p[:, 0], c[1] + y_, c[2] + z_], 1)
            o += (p - v) * (w[:, f] * on[f])[:, None]
        c = np.array(tb[0]); R = rot(nrm([-.35, .25, .9]), a * .62); o += ((v - c) @ R.T + c - v) * (w[:, 3] * on[3])[:, None]; return o
    lines = [bend(q, 24) for q in ([(.040, 0, .020), (.020, 0, .010), (.012, 0, -.018), (.018, 0, -.050)], [(.036, 0, .022), (.010, 0, .012), (-.018, 0, -.006)], [(-.034, 0, .012), (-.010, 0, .022), (.018, 0, .036)])]
    def col(v, n):
        k = flesh(tips=[q[-1] for q in K] + [tb[-1]])(v, n); up = S(.1, .6, n[:, 1])
        for L in lines: e = np.min(np.linalg.norm(v[:, None, [0, 2]] - L[None][:, :, [0, 2]], axis=2), 1); k = k * (1 - (.17 * np.exp(-(e / .0016) ** 2) * up)[:, None] * [.8, 1, 1])
        for q in K:
            for c in q[1:3]: e = np.abs(v[:, 2] - c[2]) + (np.abs(v[:, 0] - c[0]) > .012) * 1.; k = k * (1 - (.13 * np.exp(-(e / .0014) ** 2) * up)[:, None] * [.8, 1, 1])
        return k
    m.add(V, T, col, {}, "all", .8, N, morphs={"close": move(V, 1.) - V}, kind=SKINNY); return m.done()
def after(k, q):
    """where the ear goes over into her neck both are the same colour, to the last bit"""
    if not k.startswith("nearear"): return
    a, b = q["Ear"], q["Side"]; z = loc(a.V); z = S(-.30, -.46, z[:, 1]) * S(0, .06, z[:, 2]); soft = np.median(a.K[z > .9], 0); a.K[:] = np.where((z > 0)[:, None], np.maximum(a.K, soft * (.62 + .34 * z)[:, None]), a.K)          # (the lobe and what's over it: no spots)
    e = ear(a.V) / H; on = np.nonzero(e > .10)[0]; near = ear(b.V) / H; use = np.nonzero((b.S[:, 1] == SKINNY) & (near < 1.2) & (near > .02))[0]
    for i in on: d = ((b.V[use] - a.V[i]) ** 2).sum(1); j = np.argsort(d)[:5]; w = 1 / (d[j] + 1e-7); a.K[i] += ((b.K[use[j]] * w[:, None]).sum(0) / w.sum() - a.K[i]) * float(S(.10, .27, e[i]))
def build():
    global LOW
    got = {}
    for LOW in (0, 1): m, e = Mesh(), Mesh(); side_(m, e); hair(m); rest(m); got["nearear" + "low" * LOW] = {"Side": m.done(), "Ear": e.done(), **earring()}; got["nearhand" + "low" * LOW] = {"Pinch": pinch(), "Palm": palm()}
    LOW = 0; return got
EX = {k: {"lobe": HANG.tolist(), "face": F1.tolist(), "out": W1.tolist(), "ear": O.tolist()} for k in ("nearear", "nearearlow")}
