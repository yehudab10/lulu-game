"""What all of them have in common: a face that can do something, hands with four fingers, sleeves, legs, skirts that sit down. The people themselves: mirel.py, bubbe.py, …"""
import math
import numpy as np
from kit import *

# ───────────── the face ─────────────
class Face:
    """near: set it before eyes(), brows() and mouth() for whoever is seen from very near when it matters: four more expressions, all small. ache (the lids and brows of somebody who won't cry), well (her eyes stand in water; nothing runs down), chin (it goes up and puckers), half (a smile on her right side only)
    H: the head (kit.Head), c: its middle. Everything is drawn from the front in metres round c: (u to HER left, v up)."""
    def __init__(s, H, c, skin, m, lo=False):
        """lo: half the corners (the people of the street: one sees them from ten metres)"""
        s.near = False; s.lo = lo; s.H, s.c, s.skin, s.m = H, np.asarray(c, float), C(skin), m; s.w = {"head": 1.0}; s.defs = {}
    def at(s, u, v, off=0.): return s.H.front(s.c[0] + np.asarray(u, float), s.c[1] + np.asarray(v, float), off, s.c[2] + .34)
    def move(s, name, p):
        """how the skin itself moves with an expression"""
        p = np.asarray(p, float); q = p - s.c; d = np.zeros_like(p); x, y = q[:, 0], q[:, 1]; f = S(-.02, .08, q[:, 2]); a, b, ym = s.cheek
        g = np.exp(-((np.abs(x) - a) ** 2 / .036 ** 2 + (y - b) ** 2 / .036 ** 2)) * f
        if name == "smile": d += np.stack([np.sign(x) * g * .007, g * .012, g * .011], 1)
        if name == "laugh": d += np.stack([np.sign(x) * g * .008, g * .015, g * .013], 1)
        if name in ("open", "laugh"): k = S(ym + .012, ym - .045, y) * f; d[:, 1] -= k * (.016 if name == "open" else .019)
        if name == "oo": d -= np.stack([np.sign(x) * g * .008, g * 0, g * .006], 1)
        if name == "half": d += np.stack([np.sign(x) * g * .005, g * .010, g * .009], 1) * (x < 0)[:, None]
        if name == "chin": k = np.exp(-(x ** 2 / .034 ** 2 + (y - ym + .046) ** 2 / .022 ** 2)) * f; d[:, 1] += k * .009; d[:, 2] += k * .006
        if name == "frown": k = np.exp(-(x ** 2 / .035 ** 2 + (y - ym + .045) ** 2 / .02 ** 2)) * f; d[:, 1] += k * .005; d[:, 2] += k * .006
        return d
    def skinmorphs(s, V): return {n: s.move(n, V) for n in ("smile", "laugh", "open", "oo", "frown") + (("chin", "half") if s.near else ())}
    def head(s, tip, paint=None, rings=21, seg=36, back=122):
        """the head as rings round the tip of the nose: fine in the face, nothing under the hair"""
        d0 = nrm(np.asarray(tip) - 0); X = nrm(np.cross([0, 1, 0], d0)); Y = np.cross(d0, X); P = []
        for i in range(rings + 1):
            t = math.radians(back) * (i / rings) ** 1.18
            for j in range(seg): a = 2 * math.pi * j / seg; P.append(d0 * math.cos(t) + (X * math.cos(a) + Y * math.sin(a)) * math.sin(t))
        V = s.H.out(s.c, nrm(np.array(P))); V, T = grid(V.reshape(rings + 1, seg, 3)); V, T = fix(V, T, s.c); N = s.H.n(V)
        s.m.add(V, T, (lambda v, n: paint(v - s.c, n)) if paint else s.skin, s.w, "all", .58, N, s.skinmorphs(V), kind=SKINNY)
    def flat(s, rows, off, col, closed=False, morphs=None, ao=.25, skin=False, kind=PLAIN):
        """a patch drawn on the face: rows of (u, v), rows of heights above the skin; morphs {name: (rows, off)}"""
        def pts(r, o): r = np.asarray(r, float); o = np.broadcast_to(np.asarray(o, float), r.shape[:2]); return s.at(r[..., 0], r[..., 1], o)
        P = pts(rows, off); n = P.shape[1]; V, T = grid(P, closed); V = P.reshape(-1, 3); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = np.where((f[:, 2] < 0)[:, None], T[:, ::-1], T); N = s.H.n(V); k = np.asarray(col, float) if np.ndim(col) == 3 else np.broadcast_to(C(col) if isinstance(col, str) else np.asarray(col, float), P.shape); D = {q: pts(*r).reshape(-1, 3) - V for q, r in (morphs or {}).items()}
        if skin:
            for q, d in s.skinmorphs(V).items(): D[q] = D.get(q, 0) + d
        return s.m.add(V, T, k.reshape(-1, 3), s.w, "ink", ao, N, D, kind=kind)
    # one eye: white, iris, two lids, lashes. x is outward, so both sides are one drawing
    def eyes(s, x, y, w, h, iris="#4a2a18", r=(.028, .031), rest=.12, low=.03, lid=None, shadow=None, lash="#2a1712", white="#f4efe6", tilt=.0, bulge=.004, look=(.013, .012), wing=.10, lashw=.0055, crease=.82, old=0., sq=.42, wide=-.14, slant=0., glad=False, wink=0):
        """wink: 1 or -1, the eye (her left, her right) that can also shut by itself; glad: also the shape of eyes that laugh, shut into arcs from below"""
        lid = s.skin * .93 if lid is None else C(lid); n = 7 if s.lo else 11; M = 10 if s.lo else 18; ct, st = math.cos(tilt), math.sin(tilt)
        for g in (1, -1):
            loc = lambda a, b: np.stack([g * (x + np.asarray(a) * ct - np.asarray(b) * st), y + np.asarray(a) * st + np.asarray(b) * ct], -1); bul = lambda a, b: bulge * np.clip(1 - (np.asarray(a) / w) ** 2 - (np.asarray(b) / h) ** 2, 0, 1)
            an = np.arange(M) * 2 * math.pi / M; rows, off, col = [], [], []
            for k in ((0., .8, 1.03) if s.lo else (0., .55, .86, 1.03)): a, b = np.cos(an) * w * k, np.sin(an) * h * k; rows.append(loc(a, b)); off.append(.0012 + bul(a, b) - (.0012 if k > 1 else 0)); col.append([mix(white, "#a9a6b8", .55 * S(.15, .95, q / h)) for q in b])
            s.flat(rows, off, np.array(col), True, ao=.12, kind=EYE)
            def ir(dx, dy):
                R, O = [], []
                for k in ((0., .48, .54, 1.) if s.lo else (0., .46, .52, .84, .93, 1.)): a, b = np.cos(an) * r[0] * k + g * dx, np.sin(an) * r[1] * k + dy; R.append(loc(a, b)); O.append(.0042 + bul(a, b))
                return R, O
            I = C(iris); cr = [np.tile(C("#0b0708"), (M, 1)), np.tile(C("#0b0708"), (M, 1)), np.array([I * (.75 + .5 * S(.3, -1, math.sin(q))) for q in an]), np.array([np.clip(I * (1.0 + 1.5 * S(.2, -1, math.sin(q))), 0, 1) for q in an]), np.tile(I * .3, (M, 1)), np.tile(I * .22, (M, 1))]
            mv = {"lookX": ir(look[0], 0), "lookY": ir(0, look[1])}; s.flat(*ir(0, 0), np.array(cr[:4] if s.lo else cr), True, mv, ao=0, kind=EYE)
            for (sx, sy, sr) in ((-.34, .36, .30), (.34, -.40, .13))[:1 if s.lo else 2]:
                q8 = np.arange(6 if s.lo else 9) * 2 * math.pi / (6 if s.lo else 9)
                def sh(dx, dy): return [loc(g * (r[0] * sx + np.cos(q8) * r[0] * sr * k + dx), r[1] * sy + np.sin(q8) * r[1] * sr * k + dy) for k in (0., 1.)], .0050 + float(bul(g * r[0] * sx + dx, r[1] * sy + dy))
                s.flat(*sh(0, 0), "#ffffff", True, {"lookX": sh(look[0], 0), "lookY": sh(0, look[1])}, ao=0, kind=SHINE)
            q = np.linspace(-1, 1, n); cv = (1 - np.abs(q) ** 2.2) ** (1 / 2.2); X_ = q * w * 1.08; ks = np.array([0, .4, 1.] if s.lo else [0, .16, .4, .7, 1.])
            tl_ = {"": 0 * q, "sad": slant * h * (.10 * S(-.1, -1, q) - .34 * S(-.3, 1, q)), "mad": slant * h * (-.34 * S(.3, -1, q) + .05 * S(.1, 1, q)), "ache": h * (.20 * S(.1, -1, q) - .52 * S(-.45, 1, q))}          # (sad: the outer corner of the lid sinks; cross: the inner one)
            ga = h * (.34 * (1 - q ** 2) - .16)
            def upper(t, m=""):
                top = h * (crease + .42) * cv + h * .05; e = (h * 1.03 * (1 - t) - h * 1.02 * t) * cv + tl_[m] * cv if m != "glad" else ga; R, O = [], []
                for k in ks: b = top + (e - top) * k; R.append(loc(X_, b)); O.append((-.0012 if k == 0 else .0100 if k > .3 else .0080) + bul(X_, b) * (k > 0) - .003 * np.abs(q) ** 6)
                return R, O
            sha = C(shadow) if shadow else lid * .93; kc = [np.tile(s.skin, (n, 1)), np.tile(s.skin * [.80, .70, .66], (n, 1)), np.tile(mix(lid, sha, .45), (n, 1)), np.tile(sha, (n, 1)), np.tile(sha * .92, (n, 1))]
            s.flat(*upper(rest), np.array(kc[::2] if s.lo else kc), False, {"blink": upper(1.), "wide": upper(wide), "heavy": upper(.5), **({"wink": upper(1.)} if g == wink else {}), **({"glad": upper(1., "glad")} if glad else {}), **({"sad": upper(rest, "sad"), "mad": upper(rest, "mad")} if slant else {}), **({"ache": upper(rest + .04, "ache")} if s.near else {})}, kind=SKINNY)
            def lash_(t, m=""):
                e = (h * 1.03 * (1 - t) - h * 1.02 * t) * cv + tl_[m] * np.maximum(cv, .55) if m != "glad" else ga; th = lashw * (.35 + .65 * S(-1, .6, q)); xx = X_ + np.where(q > .9, w * wing, 0); up = np.where(q > .9, h * wing * (1.1 - t * 1.6), 0); return [loc(xx, e - th * .25 + up), loc(xx, e + th + up)], np.stack([.0112 + bul(X_, e), .0118 + bul(X_, e)])
            s.flat(*lash_(rest), C(lash), False, {"blink": lash_(1.), "wide": lash_(wide), "heavy": lash_(.5), **({"wink": lash_(1.)} if g == wink else {}), **({"glad": lash_(1., "glad")} if glad else {}), **({"sad": lash_(rest, "sad"), "mad": lash_(rest, "mad")} if slant else {}), **({"ache": lash_(rest + .04, "ache")} if s.near else {})}, ao=0)
            def lower(t, m=""):
                bot = -h * 1.22 * cv - h * .04; e = (-h * 1.03 * (1 - t) + h * .55 * t) * cv if m != "glad" else ga; R, O = [], []
                for k in ((0, .5, 1.) if s.lo else (0, .3, .72, 1.)): b = bot + (e - bot) * k; R.append(loc(X_, b)); O.append((-.0012 if k == 0 else .0062 + .013 * max(0, t - .2)) + bul(X_, b) * (k > 0) - .003 * np.abs(q) ** 6)
                return R, O
            s.flat(*lower(low), np.array([np.tile(s.skin * (1 - old * .12), (n, 1)), np.tile(s.skin * [.95, .88, .86], (n, 1)), np.tile(s.skin * [.97, .90, .88], (n, 1)), np.tile(s.skin * [.62, .42, .38], (n, 1))][-3 if s.lo else 0:]), False, {"squint": lower(sq), **({"wink": lower(.05)} if g == wink else {}), **({"glad": lower(.35, "glad")} if glad else {}), **({"ache": lower(low + .05)} if s.near else {})}, kind=SKINNY)
            if s.near:          # (water along the lower lid: behind it until `well`)
                q0 = q; q = np.linspace(-1, 1, 7); m_ = 7; q_ = q * .70; X2 = q_ * w * 1.08; c2 = (1 - np.abs(q_) ** 2.2) ** (1 / 2.2); fat = (1 - np.abs(q) ** 2.4) * (1 + .10 * np.cos(q * 5 + 1))
                def wet(t, k):
                    e = (-h * 1.03 * (1 - t) + h * .55 * t) * c2; up = h * .25 * fat * k; b = bul(X2, e); return [loc(X2, e - h * .05), loc(X2, e + up * .80), loc(X2, e + up)], np.stack([.0066 * k - .0030 * (1 - k) + b, .0084 * k - .0030 * (1 - k) + b, .0060 * k - .0030 * (1 - k) + b])
                r0, o0 = wet(low, 0); r1, o1 = wet(sq, 0); s.flat(r0, o0, np.array([np.tile(C("#d3cfd6"), (m_, 1)), np.tile(C("#dfe3ec"), (m_, 1)), np.tile(C("#ffffff"), (m_, 1))]), False, {"well": wet(low, 1), "squint": (r1, o1 + .013 * max(0, sq - .2) + .0010), "ache": wet(low + .05, 0)}, ao=0, kind=EYE); q = q0
                for a_, sz in ((-.34, 1.), (.30, .62)):
                    q8 = np.arange(6) * math.pi / 3; e = lambda t: float((-h * 1.03 * (1 - t) + h * .55 * t) * (1 - abs(a_) ** 2.2) ** (1 / 2.2) + h * .075)
                    def spot(t, k): return [loc(a_ * w + np.cos(q8) * .0040 * sz * z, e(t) + np.sin(q8) * .0019 * sz * z) for z in (0., 1.)], (.0094 if k else -.0030) + float(bul(a_ * w, e(t)))
                    s.flat(*spot(low, 0), "#ffffff", True, {"well": spot(low, 1), "squint": (spot(sq, 0)[0], spot(sq, 0)[1] + .013 * max(0, sq - .2) + .0012), "ache": spot(low + .05, 0)}, ao=0, kind=SHINE)
        s.eye = (x, y, w, h)
    def blush(s, x, y, a, b, col, k=.85):
        """a round pink cheek that goes up with a smile"""
        B = 10 if s.lo else 16; Q = (0, .70, 1.) if s.lo else (0, .55, .78, 1.); an = np.arange(B) * 2 * math.pi / B
        for g in (1, -1): s.flat([np.stack([g * (x + np.cos(an) * a * q), y + np.sin(an) * b * q], -1) for q in Q], np.array([[.0022], [.0020], [.0001]] if s.lo else [[.0022], [.0022], [.0016], [.0001]]) + 0 * an, np.array([np.tile(mix(s.skin, col, k * z), (B, 1)) for z in ((1, .7, 0) if s.lo else (1, .96, .55, 0))]), True, ao=0, skin=True, kind=SKINNY)
    def brows(s, pts, th, col, up=.017, mad=(-.018, .004), sad=(.015, -.012), n=9, lift=.0065, off=.0025, kind=PLAIN):
        """pts: inner, …, outer (outward x, v)"""
        n = 5 if s.lo else n; col = C(col); L = bend(pts, n); k = np.linspace(0, 1, n); w = np.interp(k, [0, .25, .75, 1], [.75, 1, .7, .12]) * th
        for g, nm in ((1, "L"), (-1, "R")):
            def rows(dy=0., dx=0.): x, y = L[:, 0] + dx, L[:, 1] + dy; return [np.stack([g * x, y + w * q], -1) for q in (-1, -.35, .35, 1)], np.array([[off - .001] * n, [lift] * n, [lift] * n, [off - .001] * n])
            s.flat(*rows(), np.array([np.tile(col * .7, (n, 1)), np.tile(col, (n, 1)), np.tile(col * 1.15, (n, 1)), np.tile(col * .9, (n, 1))]), False, {"brow" + nm: rows(up * (1 - .35 * k)), "mad": rows(mad[0] * (1 - k) ** 1.3 + mad[1] * k, -.007 * (1 - k)), "sad": rows(sad[0] * (1 - k) ** 1.5 + sad[1] * k), **({"ache": rows(.033 * (1 - k) ** 1.6 - .020 * k, -.0075 * (1 - k))} if s.near else {})}, ao=0, kind=kind)
    def mouth(s, y, base, lip="#b8323c", inside="#3a0d12", teeth=.010, gap=None, **exp):
        if s.near and "chin" not in exp: exp["chin"] = dict(c=base.get("c", 0) - .0050, tl=base.get("tl", .007) * .80, tu=base.get("tu", .006) * .92, w=base.get("w", .036) * .90, dy=.0030, o=.0015)
        if s.near and "ache" not in exp: exp["ache"] = dict(c=base.get("c", 0) - .0085, w=base.get("w", .036) * 1.04, tl=base.get("tl", .007) * .94, dy=.0010)
        if s.near and "half" not in exp: exp["half"] = dict(c=base.get("c", 0) + .0015, one=.0175, w=base.get("w", .036) * 1.10, tl=base.get("tl", .007) * .92)
        """base and every expression: w (half), c (corners up), u / l (how far it opens up / down), tu / tl (lips), p (corner shape), o (pushed out), dy, sk (one side higher). gap: (from, to): a tooth that's out"""
        n = 9 if s.lo else 15; x = -np.cos(np.linspace(0, math.pi, n)); lip = C(lip); B = dict(w=.036, c=.0, u=.0, l=.0, tu=.006, tl=.007, p=.6, o=0., dy=0., sk=0., one=0., bow=.35, t=1.); B.update(base)
        def sh(e):
            q = dict(B); q.update(e); r = 1 - x * x; b = y + q["dy"] + q["c"] * np.abs(x) ** 1.8 + q["sk"] * x + q["one"] * np.maximum(0, -x - .10) ** 1.7; U, L = b + (q["u"] + .0004) * r ** q["p"], b - (q["l"] + .0004) * r ** q["p"]; OU = U + (q["tu"] * r ** .55) * (1 - q["bow"] * np.exp(-(x / .17) ** 2)) + .0006; OL = L - q["tl"] * r ** .5 - .0006; X_ = x * q["w"]; o = q["o"]; xo = X_ * 1.012; P = lambda a, b: np.stack([a, b], -1); up_ = (.0042 if s.near and q["l"] < .02 and (q["c"] > .012 or q["one"]) else 0.) * np.abs(x) ** 3 * (np.where(x < 0, 1., .15) if q["one"] else 1.); gap = U - L; te = np.minimum(teeth * q["t"], gap * .5); tg = np.minimum(.012, gap * .45)
            return {"up": ([P(xo, OU), P(X_, U * .45 + OU * .55), P(X_ * .98, U)], np.stack([.0006 + up_, .0085 + o + up_, .0062 + o * .9 + up_])), "lo": ([P(X_ * .98, L), P(X_, L * .5 + OL * .5), P(xo, OL)], np.stack([.0062 + o * .9 + up_, .0092 + o + up_, .0006 + up_])),
                    "in": ([P(X_ * .99, U), P(X_ * .985, U * .5 + L * .5), P(X_ * .99, L)], .0030 + o * .5), "te": ([P(X_ * .95, U - .0002), P(X_ * .93, U - te)], .0026 + .0032 * min(1., gap.max() / .008) + o * .6), "to": ([P(X_ * .80, L + .0002), P(X_ * .74, L + tg * (1 - .8 * x ** 4))], .0044 + o * .55)}
        b0 = sh({}); ex = {k: sh(v) for k, v in exp.items()}; col = {"up": [lip * .8, lip, lip * .5], "lo": [lip * .55, np.minimum(1, lip * 1.22 + .02), lip * .72], "in": [C(inside), C(inside) * 1.2, C(inside) * 1.6], "te": [C("#d9d2c4"), C("#fbf6ea")], "to": [C("#8e2f3a"), C("#c4545c")]}
        def paint(k):
            c = np.array([np.tile(q, (n, 1)) for q in col[k]])
            if k == "te" and gap: c[:, gap[0]:gap[1]] = C(inside) * 1.1
            return c
        for k in ("in", "to", "te", "up", "lo"): s.flat(*b0[k], paint(k), False, {e: ex[e][k] for e in ex}, ao=.1 if k in ("up", "lo") else 0, kind=GLOSS if k in ("up", "lo", "te") else PLAIN)
    def line(s, pts, th, dark=.5, n=7, sides=(1, -1), mv=None, off=.0014):
        """a wrinkle: one stroke of the pen"""
        n = 5 if s.lo else n; L = bend(pts, n); k = np.linspace(0, 1, n); w = np.sin(np.pi * (k * .9 + .05)) ** .7 * th; d = np.gradient(L, axis=0); q = np.stack([-d[:, 1], d[:, 0]], 1); q /= np.linalg.norm(q, axis=1, keepdims=True)
        for g in sides:
            G = np.array([g, 1]); rows = [(L + q * w[:, None] * e) * G for e in (-1, 1)]; s.flat(rows, off, mix(s.skin, s.skin * [.45, .22, .18], dark), False, {a: ([(L + q * (w * z)[:, None] * e + np.array(m)) * G for e in (-1, 1)], off) for a, (m, z) in (mv or {}).items()}, ao=0, skin=True, kind=SKINNY)

# ───────────── hands ─────────────
def side(V, T, g): return (V, T) if g > 0 else (V * [-1, 1, 1], T[:, ::-1])
def hands(m, j, skin, nails=None, part="all", curl=.012, fat=1.0):
    k = j["hs"]; wr = np.array(j["sh"]) + AD * (j["up"] + j["fo"]); skin = C(skin); F = FING(j)
    both = part
    for s, g in (("L", 1), ("R", -1)):
        part = both + s if both == "hand" else both          # ("hand": each a part of its own)
        P = lambda a, t, p=0.: wr + k * (AD * a + TH * t + PN * p)
        V, T = tube([P(-.045, 0), P(-.01, 0), P(.018, .003, .000), P(.045, .004, .001), P(.066, .003, .002), P(.080, .002, .004)], [(.019 * k, .021 * k), (.0195 * k, .023 * k), (.0205 * k * fat, .031 * k), (.0195 * k * fat, .036 * k), (.0165 * k * fat, .035 * k), (.010 * k, .027 * k)], 9, up=PN); V, T = side(V, T, g)
        m.add(V, T, lambda v, n: skin * (1 - .06 * (h01(1) + 0 * v[:, :1])), lambda p, s=s: {"hand" + s: 1.}, part, .35, kind=SKINNY)
        for nm, t0, t1, L, r in (("ix", .023, .028, .060, .0118), ("fg", .0015, .0015, .066, .0122), ("fg", -.020, -.024, .054, .0112)):
            a = np.linspace(.060, .070 + L, 5); c = curl * ((a - .06) / .07) ** 2; path = [P(q, t0 + (t1 - t0) * i / 4, .002 + w) for i, (q, w) in enumerate(zip(a, c))]; r = r * k * fat; V, T = tube(path, [r * .92, r, r * .98, r * .98, r * .86], 6, up=PN, round_=.9)
            j1, j2 = .070, .098
            def w(p, s=s, nm=nm, g=g): q = ((p * [g, 1, 1] - wr) @ AD) / k; a_, b_ = float(S(j1 - .010, j1 + .010, q)), float(S(j2 - .009, j2 + .009, q)); return {"hand" + s: 1 - a_, nm + s + "1": a_ * (1 - b_), nm + s + "2": a_ * b_}
            V, T = side(V, T, g); m.add(V, T, skin, w, part, kind=SKINNY)
            if nails:
                e = path[-1]; V, T = ball(e - PN * r * .82 + AD * .002, (r * .74, r * .30, r * 1.05), 5, 3, np.stack([TH, -PN, AD], 1)); V, T = side(V, T, g); V, T = fix(V, T); m.add(V, T, nails, {nm + s + "2": 1.}, part, .4, kind=GLOSS)
        path = bend([P(.006, .014, .004), P(.024, .032, .008), P(.050, .050, .012), P(.070, .058, .014)], 5); r = .0135 * k * fat; V, T = tube(path, [r * 1.15, r * 1.08, r, r * .98, r * .85], 6, up=PN, round_=.9); V, T = side(V, T, g)
        def wt(p, s=s, g=g): q = ((p * [g, 1, 1] - wr) @ nrm(AD * .046 + TH * .043)) / k; a_, b_ = float(S(.020, .040, q)), float(S(.052, .070, q)); return {"hand" + s: 1 - a_, "th" + s + "1": a_ * (1 - b_), "th" + s + "2": a_ * b_}
        m.add(V, T, skin, wt, part, kind=SKINNY)
        if nails: e = path[-1]; V, T = ball(e - PN * r * .8 + AD * .002, (r * .74, r * .30, r * 1.05), 5, 3, np.stack([TH, -PN, AD], 1)); V, T = side(V, T, g); V, T = fix(V, T); m.add(V, T, nails, {"th" + s + "2": 1.}, part, .4, kind=GLOSS)

def paws(m, j, skin, part="all", curl=.012, fat=1.0):
    """hands for the street: a palm, the first finger, the others in one, a thumb"""
    k = j["hs"]; wr = np.array(j["sh"]) + AD * (j["up"] + j["fo"]); skin = C(skin); P = lambda a, t, p=0.: wr + k * (AD * a + TH * t + PN * p)
    for s, g in (("L", 1), ("R", -1)):
        V, T = tube([P(-.045, 0), P(.018, .003), P(.050, .004, .001), P(.078, .002, .004)], [(.019 * k, .021 * k), (.0205 * k * fat, .031 * k), (.0195 * k * fat, .036 * k), (.012 * k, .029 * k)], 7, up=PN); V, T = side(V, T, g); m.add(V, T, skin, {"hand" + s: 1.}, part, .35, kind=SKINNY)
        for nm, t, L, r, wd in (("ix", .024, .062, .0125, 1.), ("fg", -.010, .062, .0120, 1.75)):
            path = [P(q, t, .002 + curl * z) for q, z in ((.060, 0), (.098, .3), (.070 + L, 1))]; V, T = tube(path, [(r * k, r * k * wd), (r * k, r * k * wd), (r * k * .75, r * k * wd * .75)], 5, up=PN)
            def w(p, s=s, nm=nm, g=g): q = ((p * [g, 1, 1] - wr) @ AD) / k; a, b = float(S(.060, .080, q)), float(S(.089, .107, q)); return {"hand" + s: 1 - a, nm + s + "1": a * (1 - b), nm + s + "2": a * b}
            V, T = side(V, T, g); m.add(V, T, skin, w, part, kind=SKINNY)
        V, T = tube([P(.006, .014, .004), P(.034, .040, .009), P(.070, .058, .014)], [.0155 * k * fat, .0145 * k * fat, .010 * k * fat], 5, up=PN); V, T = side(V, T, g)
        def wt(p, s=s, g=g): q = ((p * [g, 1, 1] - wr) @ nrm(AD * .046 + TH * .043)) / k; a, b = float(S(.020, .040, q)), float(S(.052, .070, q)); return {"hand" + s: 1 - a, "th" + s + "1": a * (1 - b), "th" + s + "2": a * b}
        m.add(V, T, skin, wt, part, kind=SKINNY)

# ───────────── sleeves, legs, skirts ─────────────
def armw(j, s, g):
    sh = np.array(j["sh"]); up = j["up"]
    def w(p): q = (p * [g, 1, 1] - sh) @ AD; e = float(S(up - .05, up + .05, q)); c = .85 * (1 - float(S(-.055, .045, q))); return {"chest": c, "arm" + s: (1 - c) * (1 - e), "fore" + s: (1 - c) * e}
    return w
def sleeves(m, j, col, R, part, to=1.0, n=10, cuff=None, start=-.05, rings=10, kind=PLAIN, ck2=None, ao=1., drop=.004, wrinkle=.0022, lining=None):
    """R: radii from the shoulder to the end; to: how far along the arm (1 = the wrist); cuff: (from, how much wider, colour)"""
    L = (j["up"] + j["fo"]); sh = np.array(j["sh"]); t = np.linspace(start, L * to, rings); el = j["up"]; both = part
    for s, g in (("L", 1), ("R", -1)):
        part = both[:-1] + s if both.endswith("*") else both          # ("sleeve*": each a part of its own)
        r = np.interp(np.linspace(0, 1, rings), np.linspace(0, 1, len(R)), R); r = r + wrinkle * np.cos(np.arange(rings) * 2.6) * np.exp(-((t - el) / .07) ** 2) * 1.6; path = [sh + AD * q - np.array([0, 1, 0]) * drop * math.sin(math.pi * max(0, q) / L) + (np.array([-.012, .004, 0]) if i == 0 else 0) for i, q in enumerate(t)]
        P = np.array(path); V, T = tube(path, [(a, a * 1.04) for a in r], n, up=(0, 0, 1), caps=(True, False)); V, T = side(V, T, g); m.add(V, T, col, armw(j, s, g), part, ao, kind=kind, s=lambda v: np.ones(len(v)))
        a = r[-1]; e = P[-1]; q = [e, e - AD * .006, e - AD * (.03 if lining is None else .055)]; V, T = grid([[o + (TH * math.cos(z) + PN * math.sin(z)) * b for z in np.arange(n) * 2 * math.pi / n] for o, b in zip(q, (a, a * .86, a * (.80 if lining is None else .62)))]); V, T = side(V, T, g); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = (e - AD * .015) * [g, 1, 1]; T = T[:, ::-1] if (f * (k - V[T].mean(1))).sum() < 0 else T; m.add(V, T, C("#3a2418" if lining is None else lining), armw(j, s, g), part, ao)
        if cuff:
            c0, wide, ck = cuff; z = L * to; o = [z - c0 + .004, z - c0, z - c0 + .004, z - .006, z + .001, z - .004]; b = [a, a + wide * .75, a + wide, a + wide * 1.15, a + wide * .7, a * .9]; V, T = tube([sh + AD * q for q in o[1:5]], [(b[1] * .94, b[1] * .98), (b[2], b[2] * 1.04), (b[3], b[3] * 1.04), (b[4], b[4] * 1.04)], n, up=(0, 0, 1), caps=(True, True)); V, T = side(V, T, g); m.add(V, T, ck, armw(j, s, g), part, crease=50, kind=kind if ck2 is None else ck2)
def skw(j, top, blend=.07):
    ty, ky = j["thigh"][1], j["shin"][1]
    def w(p):
        h = float(S(ty + .02, ty - blend, p[1])); k = float(S(ky + .06, ky - .06, p[1])); r = math.hypot(p[0], p[2]) + 1e-6; f = float(S(-.75, .75, p[2] / r)); u = float(S(top - .02, top + .10, p[1])); return {"spine": u * (1 - h), "hips": (1 - h) * (1 - u), "skF1": h * f * (1 - k), "skF2": h * f * k, "skB1": h * (1 - f) * (1 - k), "skB2": h * (1 - f) * k}
    return w
def torsow(j):
    a, b, c, ty, ky = j["spine"][1], j["chest"][1], j["neck"][1], j["thigh"][1], j["shin"][1]; sk = skw(j, a)
    def w(p):
        if p[1] < ty + .02: return sk(p)
        y = p[1]; s = float(S(a - .06, a + .06, y)); q = float(S(b - .06, b + .06, y)); n = float(S(c - .015, c + .035, y)); return {"hips": 1 - s, "spine": s * (1 - q), "chest": s * q * (1 - n), "neck": s * q * n}
    return w
def shell(rows, n=30, folds=(0, 0), seed=0, back=None):
    """a coat / a skirt / a body: rows of (y, half width, front, back, zc, fold depth). The first row is the hem"""
    P = []
    for y, rx, f, b, zc, fd in rows:
        r = []
        for i in range(n): a = 2 * math.pi * i / n; x, z = math.sin(a), math.cos(a); k = 1 + fd * (math.cos(a * folds[0] + folds[1]) * .7 + math.cos(a * (folds[0] * 2 + 1) + 1.3) * .3); r.append([x * rx * k, y, zc + z * (f if z > 0 else b) * k])
        P.append(r)
    return np.array(P)
def surfof(rows, folds):
    """a point on such a shell: height, angle (0 = the front), how far off"""
    R = sorted(rows, key=lambda r: r[0])
    def surf(y, a, off=0.):
        r = [np.interp(y, [z[0] for z in R], [z[i] for z in R]) for i in range(1, 6)]; k = 1 + r[4] * (math.cos(a * folds[0] + folds[1]) * .7 + math.cos(a * (folds[0] * 2 + 1) + 1.3) * .3); x, z = math.sin(a), math.cos(a); p = np.array([x * r[0] * k, y, r[3] + z * (r[1] if z > 0 else r[2]) * k]); return p + nrm([x * r[1], .12, z * r[0]]) * off
    return surf
def sheet(m, surf, ys, angs, off, col, w, part, mid=(0, .6, -.2), ao=.9, kind=PLAIN, thick=True):
    """something flat sewn on: rows ys, angles angs (one list, or one a row), off: how far it stands off (its rim lies down)"""
    n, k = len(ys), len(angs[0]) if np.ndim(angs[0]) else len(angs); P = [[surf(y, (angs[i] if np.ndim(angs[0]) else angs)[j], off * (.62 if thick and (i in (0, n - 1) or j in (0, k - 1)) else 1)) for j in range(k)] for i, y in enumerate(ys)]; V, T = fix(*grid(P, False), mid); m.add(V, T, col, w, part, ao, kind=kind)
def button(m, p, d, r, cols, w, part, n=10):
    X = nrm(np.cross([0, 1, 0], d)); a = np.arange(n) * 2 * math.pi / n; V, T = grid([[p + X * math.cos(z) * r * q + np.cross(d, X) * math.sin(z) * r * q + d * h * r for z in a] for q, h in ((1, -.2), (1.03, .10), (.83, .26), (.67, .15), (.06, .15))]); V, T = fix(V, T, p - d * r * .7); m.add(V, T, np.repeat([C(q) for q in cols], n, 0), w, part, .6, kind=GLOSS)
def legs(m, j, col, R, part="all", start=0., n=10, kind=PLAIN):
    """R: [(how far down 0..1, radius, z)] hip -> ankle"""
    th, sn, ft = (np.array(j[q]) for q in ("thigh", "shin", "foot")); K = (th[1] - sn[1]) / (th[1] - ft[1])
    for s, g in (("L", 1), ("R", -1)):
        P, r = [], []
        for t, a, z in R:
            if t < start: continue
            p = th + (sn - th) * (t / K) if t < K else sn + (ft - sn) * ((t - K) / (1 - K)); P.append(p + [0, 0, z]); r.append(a if not np.isscalar(a) else (a, a))
        V, T = tube(P, r, n, up=(0, 0, 1), caps=(False, False)); V, T = side(V, T, g)
        def w(p, s=s): k = float(S(sn[1] + .035, sn[1] - .035, p[1])); f = float(S(ft[1] + .02, ft[1] - .015, p[1])); return {"thigh" + s: 1 - k, "shin" + s: k * (1 - f), "foot" + s: k * f}
        m.add(V, T, col, w, part, kind=kind)
def shoes(m, j, col, sole, L=.105, W=.047, H=.052, open_=.55, part="all", kind=GLOSS, back=.055, n=16, sock=None, sockh=.05):
    """a shoe on each foot: L how far it goes in front of the ankle, W half its width, H how high; open_: how much of its top is open (0: laced up)"""
    for s, g in (("L", 1), ("R", -1)):
        o = np.array(j["foot"]) * [1, 0, 1]; w = {"foot" + s: 1.}; a = np.arange(n) * 2 * math.pi / n; zc, zl = (L - back) / 2, (L + back) / 2
        ring = lambda k, y, up=0.: [o + [math.sin(t) * W * k * (1 + .10 * math.cos(t)) + .004 * math.cos(t), y + up * S(.3, 1, math.cos(t)), zc + math.cos(t) * zl * k] for t in a]
        V, T = fix(*grid([ring(.95, 0), ring(1.03, .004), ring(1.03, .014), ring(.98, .016)], True, True, False), o + [0, .03, zc]); V, T = side(V, T, g); m.add(V, T, sole, w, part, .7, kind=PLAIN)
        top = lambda k, y, f, z: [o + [math.sin(t) * W * k * (1 + .10 * math.cos(t)) + .004 * math.cos(t), y - f * S(-.1, 1, math.cos(t)), zc + z + math.cos(t) * zl * k] for t in a]
        V, T = fix(*grid([ring(.98, .014), top(1.0, H * .55, H * .06, 0), top(.93, H * .90, H * .34, -.002), top(.76, H * 1.06, H * .50 * open_, -.012 * open_), top(.60, H * 1.02, H * .52 * open_, -.020 * open_)], True, False, open_ < .3), o + [0, .03, zc]); V, T = side(V, T, g); m.add(V, T, col, w, part, .8, kind=kind)
        if sock is not None:
            f = np.array(j["foot"]); V, T = tube([f + [0, -.030, .035], f + [0, -.018, .012], f + [0, .004, .0], f + [0, sockh * .7, 0], f + [0, sockh, 0], f + [0, sockh * .82, 0]], [(.024, .030), (.031, .031), (.032, .031), (.034, .034), (.040, .040), (.043, .043)], 10, up=(0, 0, 1), caps=(True, False)); V, T = side(V, T, g); m.add(V, T, sock, lambda p, s=s: (lambda k: {"foot" + s: 1 - k, "shin" + s: k})(float(S(.0, .035, p[1] - f[1]))), part, .8)
