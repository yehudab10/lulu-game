"""The tools the new Lulu is modelled with (pieces.py): grids laid round her body in HER rest pose (lulu_rig's: arms straight down), weighted to her own bones, each corner
knowing its slot (whose colour it takes), its cloth's gloss and fuzz, and its BIT (a coat leaves out the bits of the blouse it hides)."""
import json, math, os, struct, sys, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(1, os.path.join(HERE, "..", "artblock"))
from lulupaint import CELL
JOINTS = ["Hips", "Spine", "Chest", "Neck", "Head", "UpperArm.L", "ForeArm.L", "UpperArm.R", "ForeArm.R", "Thigh.L", "Shin.L", "Foot.L", "Thigh.R", "Shin.R", "Foot.R", "SkF1", "SkF2", "SkB1", "SkB2", "HangL", "HangR"]
JI = {n: i for i, n in enumerate(JOINTS)}
NONE, SKIN, HAIR, TOP, SKIRT, TIGHTS, SHOES, OUTER, ACC = range(9)          # whose colour
CLOTH, EYES, MOUTH, METAL = range(4)          # what the shader does with it
PI = math.pi


def S(a, b, x): x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)


def curve(keys, t):
    """a smooth line through rows of numbers (no overshoot): keys [(at, a, b, …)], `at` rising or falling"""
    K = np.asarray(keys, float); x = K[:, 0]; Y = K[:, 1:]
    if x[0] > x[-1]: x = -x; t = -np.asarray(t, float)
    t = np.clip(np.asarray(t, float), x[0], x[-1]); h = np.diff(x)[:, None]; d = np.diff(Y, axis=0) / h; m = np.zeros_like(Y); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(x) - 1): m[i] = np.where(d[i - 1] * d[i] > 0, 2 * d[i - 1] * d[i] / np.where(np.abs(d[i - 1] + d[i]) < 1e-9, 1, d[i - 1] + d[i]), 0)
    i = np.clip(np.searchsorted(x, t, side="right") - 1, 0, len(x) - 2); hh = (x[i + 1] - x[i]); s = ((t - x[i]) / hh); s = s[..., None] if np.ndim(t) else s; hh = hh[..., None] if np.ndim(t) else hh
    return (2 * s ** 3 - 3 * s ** 2 + 1) * Y[i] + (s ** 3 - 2 * s ** 2 + s) * hh * m[i] + (-2 * s ** 3 + 3 * s ** 2) * Y[i + 1] + (s ** 3 - s ** 2) * hh * m[i + 1]


def band(y, stops):
    for (y0, b0), (y1, b1) in zip(stops, stops[1:]):
        if y >= y0: return {b0: 1}
        if y > y1 and b0 == b1: return {b0: 1}          # (one key twice kept only `t`: a point right at y0 had no bone at all, and stood still while she ran)
        if y > y1: t = S(0, 1, (y0 - y) / (y0 - y1)); return {b0: 1 - t, b1: t}
    return {stops[-1][1]: 1}


def cloth_w(p):          # a skirt: the hips above, then its front and its back, each in two halves at the knee (features/lulu/cloth.js turns them)
    y = p[1]; up = 1 - S(.745, .8625, y); low = 1 - S(.372, .505, y); f = S(-.80, .80, p[2] / max(1e-6, math.hypot(p[0], p[2]))); return {"Hips": 1 - up, "SkF1": up * (1 - low) * f, "SkB1": up * (1 - low) * (1 - f), "SkF2": up * low * f, "SkB2": up * low * (1 - f)}


def torso_w(p):
    w = band(p[1], [(1.385, "Neck"), (1.30, "Chest"), (1.13, "Chest"), (.99, "Spine"), (.93, "Spine"), (.85, "Hips")])
    if p[1] < .88: c = cloth_w(p); k = c.pop("Hips"); w = {b: v * k for b, v in w.items()}; w.update({b: w.get(b, 0) + v for b, v in c.items()})
    return w


def arm_w(s):
    def f(p):
        t = 1.292 - p[1]
        if t < .06: k = min(1, max(0, (t + .05) / .11)); return {"UpperArm." + s: .35 + .65 * k, "Chest": .65 * (1 - k)}
        k = S(-.05, .05, 1.09 - p[1]); return {"UpperArm." + s: 1 - k, "ForeArm." + s: k}
    return f


def leg_w(s): return lambda p: band(p[1], [(.80, "Thigh." + s), (.49, "Thigh." + s), (.39, "Shin." + s), (.12, "Shin." + s), (.07, "Foot." + s)])


def on(bone): return lambda p: {bone: 1}


def head_w(p): k = S(1.42, 1.22, p[1]) * .75; return {"Head": 1 - k, "Chest": k} if k > 0 else {"Head": 1}          # (hair past her shoulders lies on them)


def uv_at(cell, u, v):
    x, y, w, h = CELL[cell]; return ((x + 1.5 + min(1, max(0, u)) * (w - 3)) / 1024, (y + 1.5 + min(1, max(0, v)) * (h - 3)) / 1024)


def rgb(h):
    if isinstance(h, str): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return tuple(h)


class Piece:
    """q = how fine (1 near, .6 middle, .38 far)"""
    def __init__(s, q=1.0): s.q = q; s.P, s.N, s.T, s.C, s.K, s.W, s.I, s.B = [], [], [], [], [], [], [], []; s.bit = "all"; s.noao = set()
    def cols(s, n, even=True): k = max(5, int(round(n * s.q))); return k + (k & 1) if even else k
    def rows(s, n): return max(2, int(round(n * max(.45, s.q))))
    def corner(s, p, n, uv, c, k, w):
        s.P.append(tuple(p)); s.N.append(tuple(n)); s.T.append(uv); s.C.append(c); s.K.append(k); it = sorted(((v, b) for b, v in w.items() if v > 1e-4), reverse=True)[:4]; t = sum(v for v, _ in it); assert it, ("a point without a bone", p); s.W.append([(b, v / t) for v, b in it]); return len(s.P) - 1
    def sheet(s, P, uv, w, cell="plain", slot=NONE, tint="#ffffff", gloss=0.0, fuzz=0.0, kind=CLOTH, wrap=False, flip=False, two=False, cut=None, N=None):
        """P[rows][cols]: rows run down, columns run from her front to her left (seen from outside that is outward). uv(i, j) in the cell; w(p) -> weights; cut(i, j) -> the bit of a square, None = left out"""
        P = np.asarray(P, float); R, C = P.shape[:2]; di = np.zeros_like(P); di[1:-1] = P[2:] - P[:-2]; di[0] = P[1] - P[0]; di[-1] = P[-1] - P[-2]; dj = np.zeros_like(P); dj[:, 1:-1] = P[:, 2:] - P[:, :-2]
        if wrap: dj[:, 0] = dj[:, -1] = P[:, 1] - P[:, -2]
        else: dj[:, 0] = P[:, 1] - P[:, 0]; dj[:, -1] = P[:, -1] - P[:, -2]
        if N is None:
            N = np.cross(di, dj); L = np.linalg.norm(N, axis=2)
            for i, j in zip(*np.nonzero(L < 1e-9)):          # (a pole: the way its ring looks)
                a = P[i].mean(0); b = P[1 if i == 0 else -2 if i == R - 1 else i].mean(0); d = a - b; d = d if np.linalg.norm(d) > 1e-9 else np.array([0, 1., 0]); N[i, j] = -d if flip else d
            N = N / np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-9)
        if flip: N = -N
        for side in ((1, -1) if two else (1,)):
            at = np.empty((R, C), int); c = tint if callable(tint) else rgb(tint)
            for i in range(R):
                for j in range(C): cc = c(i, j) if callable(c) else c; at[i, j] = s.corner(P[i, j], N[i, j] * side, uv_at(cell, *uv(i, j)), cc, (slot, kind, gloss, fuzz), w(P[i, j]))
            for i in range(R - 1):
                for j in range(C - 1):
                    b = cut(i, j) if cut else s.bit
                    if b is None: continue
                    q = (at[i, j], at[i + 1, j], at[i + 1, j + 1], at[i, j + 1]); T = [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
                    for t in T:
                        a, e, f = (np.array(s.P[k]) for k in t)
                        if np.linalg.norm(np.cross(e - a, f - a)) < 1e-10: continue
                        s.I.append(t if (side > 0) != flip else (t[0], t[2], t[1])); s.B.append(b)
    def ring(s, keys, n, cell, slot, w, rows=6, ys=None, u=(0, 1), v=(0, 1), half=True, shape=None, th=None, x0=0.0, sup=1.0, **k):
        """round an upright axis: keys [(y, half width, half depth, z)] from the top down. half: both halves of her share the cell (u 0 = the front, 1 = the back). shape(th, y, t) -> metres in or out"""
        k0 = np.asarray(keys, float); down = np.all(np.diff(k0[:, 0]) < -1e-9)
        if ys is not None and len(ys) == len(k0): ys, K = k0[:, 0], k0[:, 1:]          # (the rows just as they are given)
        elif down: ys = np.linspace(k0[0, 0], k0[-1, 0], s.rows(rows) + 1) if ys is None else np.asarray(ys, float); K = curve(k0, ys)
        else: K = curve([(i, *r) for i, r in enumerate(k0)], np.linspace(0, len(k0) - 1, max(3 if s.q < .5 else 4, s.rows(rows)) + 1)); ys, K = K[:, 0], K[:, 1:]          # (a fold: down and up again)
        th = np.linspace(-PI, PI, s.cols(n) + 1) if th is None else np.asarray(th, float); P = np.zeros((len(ys), len(th), 3)); sp = lambda a: np.sign(a) * np.abs(a) ** sup
        for i, y in enumerate(ys):
            rx, rz, cz = K[i]; t = (ys[0] - y) / max(1e-9, ys[0] - ys[-1]); g = np.array([shape(a, y, t) for a in th]) if shape else 0; P[i] = np.stack([x0 + (rx + g) * sp(np.sin(th)), np.full(len(th), y), cz + (rz + g) * sp(np.cos(th))], 1)
        full = abs(th[-1] - th[0] - 2 * PI) < 1e-6; uu = lambda j: (abs(th[j]) / PI if half else (th[j] + PI) / 2 / PI); s.sheet(P, lambda i, j: (u[0] + (u[1] - u[0]) * uu(j), v[0] + (v[1] - v[0]) * i / (len(ys) - 1)), w, cell, slot, wrap=full, **k); return P
    def tube(s, path, r, n, cell, slot, w, front=(0, 0, 1), u=(0, 1), v=(0, 1), half=False, caps=False, **k):
        """round a line: path [points], r [(half width across, half depth to `front`)]"""
        path = np.asarray(path, float); m = len(path); n = s.cols(n); th = np.linspace(-PI, PI, n + 1); P = np.zeros((m, n + 1, 3)); T = np.gradient(path, axis=0)
        for i in range(m):
            t = T[i] / max(1e-9, np.linalg.norm(T[i])); f = np.asarray(front, float); f = f - t * (f @ t); f /= max(1e-9, np.linalg.norm(f)); l = np.cross(f, t); a, b = r[i] if np.ndim(r[i]) else (r[i], r[i]); P[i] = path[i] + np.outer(np.sin(th), l * a) + np.outer(np.cos(th), f * b)
        if caps: P = np.concatenate([np.repeat(path[:1, None], n + 1, 1), P, np.repeat(path[-1:, None], n + 1, 1)]); m += 2
        s.sheet(P, lambda i, j: (u[0] + (u[1] - u[0]) * (abs(th[j]) / PI if half else (th[j] + PI) / 2 / PI), v[0] + (v[1] - v[0]) * i / (m - 1)), w, cell, slot, wrap=True, **k); return P
    def ball(s, c, r, n, m, cell, slot, w, up=(0, 1, 0), **k):
        c = np.asarray(c, float); up = np.asarray(up, float); up /= np.linalg.norm(up); f = np.array([0, 0, 1.]) if abs(up[2]) < .9 else np.array([0, 1., 0]); f = f - up * (f @ up); f /= np.linalg.norm(f); l = np.cross(up, f); m = s.rows(m); n = s.cols(n); th = np.linspace(-PI, PI, n + 1)
        P = np.array([[c + up * r[1] * math.cos(q) + l * r[0] * math.sin(q) * math.sin(a) + f * r[2] * math.sin(q) * math.cos(a) for a in th] for q in np.linspace(0, PI, m + 1)]); s.sheet(P, lambda i, j: (j / n, i / m), w, cell, slot, wrap=True, **k)
    def box(s, c, size, axes, cell, slot, w, bevel=.012, uvs=(0, 0, 1, 1), **k):
        """a soft-edged box; axes = (across, up, out)"""
        c = np.asarray(c, float); X, Y, Z = (np.asarray(a, float) for a in axes); h = np.array(size, float) / 2; b = min(bevel, *(h * .9)); A = [(-1, 0), (-1, .5), (0, 1), (1, .5), (1, 0)]          # (its outline, run up from the back to the front)
        x = [-h[0], -h[0] + b, h[0] - b, h[0]]; y = [h[1], h[1] - b, -h[1] + b, -h[1]]
        for sg in (1, -1):
            P = [[c + X * x[j] * sg + Y * y[i] + Z * sg * (h[2] - (b if i in (0, 3) or j in (0, 3) else 0)) for j in range(4)] for i in range(4)]; s.sheet(P, lambda i, j: (uvs[0] + (uvs[2] - uvs[0]) * (x[j] + h[0]) / 2 / h[0], uvs[1] + (uvs[3] - uvs[1]) * (h[1] - y[i]) / 2 / h[1]), w, cell, slot, **k)
        rim = [(x[1], h[1]), (x[2], h[1]), (x[3], y[1]), (x[3], y[2]), (x[2], -h[1]), (x[1], -h[1]), (x[0], y[2]), (x[0], y[1]), (x[1], h[1])]
        P = [[c + X * px + Y * py + Z * z for px, py in rim] for z in (h[2] - b, -h[2] + b)]; P = np.array(P)[:, ::-1]; s.sheet(P, lambda i, j: (.1 + .8 * i, .1 + .8 * j / 8), w, cell, slot, wrap=True, **k)
    def on_surface(s, shell, pts, off, cell, slot, w=None, **k):
        """a flat bit of cloth lying on a shell: pts[rows][cols] = (angle, height, extra metres out)"""
        P = [[shell.at(a, y, off + o) for a, y, o in r] for r in pts]; R, C = len(pts), len(pts[0]); s.sheet(P, k.pop("uv", lambda i, j: (j / (C - 1), i / (R - 1))), w or torso_w, cell, slot, **k)
    def button(s, shell, th, y, r, off, slot, tint="#ffffff", cell="shine", w=None, **k):
        p, n = np.array(shell.at(th, y, off)), shell.normal(th, y); s.ball(p, (r, r * .5, r), 8, 2 if s.q > .7 else 2, cell, slot, w or torso_w, up=n, tint=tint, **k)


class Shell:
    """a garment's own surface, to lay collars, plackets, pockets and buttons on. top/bottom keys as Piece.ring"""
    def __init__(s, keys, sup=1.0): s.keys, s.sup = keys, sup
    def raw(s, th, y): rx, rz, cz = curve(s.keys, y); f = lambda a: math.copysign(abs(a) ** s.sup, a); return np.array([rx * f(math.sin(th)), y, cz + rz * f(math.cos(th))])
    def normal(s, th, y): e = 1e-3; a = s.raw(th + e, y) - s.raw(th - e, y); b = s.raw(th, y - e) - s.raw(th, y + e); n = np.cross(b, a); return n / max(1e-12, np.linalg.norm(n))
    def at(s, th, y, off=0.0): return s.raw(th, y) + s.normal(th, y) * off


def occlusion(m, base, rays=56, reach=.30, floor=.34):
    import bpy          # (it brings mathutils)
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    V, T = [], []
    for q in [m] + base: b = len(V); V += q.P; T += [tuple(b + i for i in t) for t in q.I]
    bvh = BVHTree.FromPolygons(V, T); u = (np.arange(rays) + .5) / rays; ph = np.arange(rays) * 2.399963; rr = np.sqrt(u); H = np.stack([rr * np.cos(ph), rr * np.sin(ph), np.sqrt(1 - u)], 1); out = np.ones(len(m.P)); seen = {}
    for i, (p, n) in enumerate(zip(m.P, m.N)):
        n = np.array(n); p = np.array(p) + n * .007; key = tuple(np.round(p, 4))
        if key not in seen:
            e = np.cross(n, (0, 1, 0) if abs(n[1]) < .9 else (1, 0, 0)); e /= np.linalg.norm(e); f = np.cross(n, e); o = 0
            for h in H:
                hit = bvh.ray_cast(Vector(p), Vector(e * h[0] + f * h[1] + n * h[2]), reach)
                if hit[0] is not None: o += (1 - hit[3] / reach) ** .7
            seen[key] = max(floor, 1 - .92 * o / rays)
        out[i] = seen[key]
    return out


def write(path, name, lods, aos):
    """deflated: [u32 the header's length] [json] then per level: position i16 x 3 (over 2.5 m) + pad, normal i8 x 4, uv u16 x 2, colour u8 x 4 (tint, light), kind u8 x 4 (slot, kind, gloss, fuzz), joints u8 x 4, weights u8 x 4; then its corners' numbers u16, bit by bit"""
    head = {"name": name, "joints": JOINTS, "lods": []}; body = bytearray()
    for m, ao in zip(lods, aos):
        n = len(m.P); bits = list(dict.fromkeys(m.B)); idx = []; tab = {}
        for b in bits: t = [k for tri, q in zip(m.I, m.B) if q == b for k in tri]; tab[b] = [len(idx), len(t)]; idx += t
        W = np.zeros((n, 4)); J = np.zeros((n, 4), np.uint8)
        for i, w in enumerate(m.W):
            for c, (b, k) in enumerate(w): J[i, c] = JI[b]; W[i, c] = k
        W = np.round(W * 255).astype(int); W[np.arange(n), W.argmax(1)] += 255 - W.sum(1); C = np.concatenate([np.array(m.C, float).reshape(n, 3), np.asarray(ao).reshape(n, 1)], 1); K = np.array([(a, b, round(g * 255), round(f * 255)) for a, b, g, f in m.K])
        P = np.concatenate([np.array(m.P) / 2.5 * 32767, np.zeros((n, 1))], 1).round().astype("<i2"); N = np.concatenate([np.array(m.N) * 127, np.zeros((n, 1))], 1).round().astype("i1")
        while len(body) % 4: body.append(0)
        head["lods"].append({"at": len(body), "n": n, "i": len(idx), "bits": tab}); body += P.tobytes() + N.tobytes() + (np.clip(np.array(m.T), 0, 1) * 65535).round().astype("<u2").tobytes() + (np.clip(C, 0, 1) * 255).round().astype("u1").tobytes() + np.clip(K, 0, 255).astype("u1").tobytes() + J.tobytes() + W.astype("u1").tobytes() + np.array(idx, "<u2").tobytes()
    js = json.dumps(head, separators=(",", ":")).encode(); js += b" " * (-(4 + len(js)) % 4); open(path, "wb").write(zlib.compress(struct.pack("<I", len(js)) + js + bytes(body), 9)[2:-4]); return os.path.getsize(path)
