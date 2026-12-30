"""Story Mode's people (3d/js/features/fivemin/people.js): the tools they are made with. A person = ONE skeleton, a FACE mesh (head, eyes, lids, brows, mouth; its expressions are
morph targets) and a BODY mesh (everything else, painted in vertex colours; named PARTS, so a coat, an apron, a dish or an umbrella is switched by choosing triangles: still one draw).
Metres, y up, she looks along +z, +x is her left. Rest pose: arms 40 degrees out. All ours, no outside files."""
import json, math, struct
import numpy as np

def lin(h):
    h = h.lstrip("#"); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def C(x): return lin(x) if isinstance(x, str) else np.asarray(x, float)
def mix(a, b, k): return C(a) * (1 - k) + C(b) * k
def S(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def nrm(v): v = np.asarray(v, float); return v / np.maximum(1e-12, np.linalg.norm(v, axis=-1, keepdims=True))
def rot(axis, a):
    x, y, z = nrm(axis); c, s = math.cos(a), math.sin(a); q = 1 - c; return np.array([[c + x * x * q, x * y * q - z * s, x * z * q + y * s], [y * x * q + z * s, c + y * y * q, y * z * q - x * s], [z * x * q - y * s, z * y * q + x * s, c + z * z * q]])
def h01(i, k=0): x = math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - math.floor(x)

# what a thing is made of (features/fivemin/acting.js paints it): the second number of each vertex' uv; the first runs along the hair
PLAIN, HAIR, WOOL, FLOWERS, FLUFF, GOLD, GLOSS, EYE, SHINE, FOIL, SKINNY = range(11)
KNIT, RIB, OWN = 19, 20, 9.          # (stitches; ribs across `s`, in metres; s = OWN on PLAIN and SKINNY: no shadow falls on it but the painted one)
ROBE, CLOTH, PRINT, CHECKS, CLOTH2, NEWS = 12, 13, 14, 15, 16, 17          # (drawn in a grey of .62, the game gives them their colour: terry cloth `a`, cloth `a`, PRINT: dots, a check or small flowers of `c` on `b`, never stripes, a tablecloth `a` on `b`, cloth `d`)

# ───────────── the skeleton ─────────────
def skeleton(j, more=()):
    """j: hips spine chest neck head (points), sh el(len) wr(len) finger data … -> ordered [(name, parent, pos)]"""
    B = [("root", None, (0, 0, 0)), ("hips", "root", j["hips"]), ("spine", "hips", j["spine"]), ("chest", "spine", j["chest"]), ("neck", "chest", j["neck"]), ("head", "neck", j["head"]), ("hair", "head", j["hair"])]
    for s, g in (("L", 1), ("R", -1)):
        f = np.array([g, 1, 1.]); sh = np.array(j["sh"]); d = AD
        el = sh + d * j["up"]; wr = el + d * j["fo"]; B += [("arm" + s, "chest", sh * f), ("fore" + s, "arm" + s, el * f), ("hand" + s, "fore" + s, wr * f)]
        for n, (a, b) in FING(j).items(): B += [(n + s + "1", "hand" + s, (wr + a) * f), (n + s + "2", n + s + "1", (wr + b) * f)]
        B += [("thigh" + s, "hips", np.array(j["thigh"]) * f), ("shin" + s, "thigh" + s, np.array(j["shin"]) * f), ("foot" + s, "shin" + s, np.array(j["foot"]) * f)]
    hx, hy, hz = j["hips"]; ky = j["shin"][1]
    for n in "FB": z = .05 if n == "F" else -.05; B += [("sk" + n + "1", "hips", (0, j["thigh"][1], z)), ("sk" + n + "2", "sk" + n + "1", (0, ky, z))]
    B += [("bag", "root", (0, 0, 0)), ("propL", "handL", tuple((np.array(j["sh"]) + AD * (j["up"] + j["fo"] + .06 * j["hs"])) * [1, 1, 1])), ("propR", "handR", tuple((np.array(j["sh"]) + AD * (j["up"] + j["fo"] + .06 * j["hs"])) * [-1, 1, 1]))]
    return [(n, p, np.asarray(x, float)) for n, p, x in B + list(more)]
A = math.radians(40); AD = np.array([math.sin(A), -math.cos(A), 0]); PN = np.array([-math.cos(A), -math.sin(A), 0]); TH = np.array([0, 0, 1.])          # along the arm, out of the palm (toward her), toward the thumb
def FING(j):
    k = j["hs"]; return {"th": (k * (AD * .018 + TH * .024 + PN * .006), k * (AD * .046 + TH * .043 + PN * .012)), "ix": (k * (AD * .070 + TH * .021), k * (AD * .098 + TH * .022)), "fg": (k * (AD * .070 - TH * .012), k * (AD * .098 - TH * .012))}

# ───────────── the mesh ─────────────
class Mesh:
    def __init__(s): s.V, s.N, s.K, s.W, s.T, s.P, s.AO, s.S, s.M, s.n = [], [], [], [], [], [], [], [], {}, 0
    def add(self, V, T, col, w, part="all", ao=1.0, N=None, morphs=None, crease=None, kind=0, s=None):
        """V (n,3), T triangles, col: one colour or (n,3) or f(V, N); w: {bone: k} or f(p) -> {bone: k}"""
        V = np.asarray(V, float); T = np.asarray(T, int).reshape(-1, 3)
        if crease is not None:          # (split where two faces meet at more than `crease` degrees)
            V, T, back = split(V, T, crease)
            if not isinstance(col, str) and not callable(col) and np.ndim(col) == 2: col = np.asarray(col)[back]
        if N is None: N = normals(V, T)
        k = col(V, N) if callable(col) else C(col); k = np.array(np.broadcast_to(k, V.shape))
        self.V.append(V); self.N.append(N); self.K.append(k); self.AO.append(np.full(len(V), ao)); self.W += [w(p) for p in V] if callable(w) else [w] * len(V); self.T.append(T + self.n); self.P += [part] * len(T)
        for n, d in (morphs or {}).items(): self.M.setdefault(n, []).append((self.n, np.asarray(d, float)))
        self.S.append(np.stack([np.zeros(len(V)) if s is None else np.asarray(s(V), float), np.full(len(V), float(kind))], 1)); self.n += len(V); return self.n - len(V)
    def done(s): s.S, s.V, s.N, s.K, s.AO, s.T = np.concatenate(s.S), np.concatenate(s.V), np.concatenate(s.N), np.concatenate(s.K), np.concatenate(s.AO), np.concatenate(s.T); s.P = np.array(s.P); return s
def normals(V, T):
    q = np.round(V * 2e4).astype(np.int64); _, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel(); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); n = np.zeros((inv.max() + 1, 3))
    for i in range(3): np.add.at(n, inv[T[:, i]], f)
    return nrm(n)[inv]
def split(V, T, deg):
    f = nrm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])); c = math.cos(math.radians(deg)); q = np.round(V * 2e4).astype(np.int64); _, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel(); at = {}
    nv, nt, back, seen = [], [], [], {}
    for t, tri in enumerate(T):
        r = []
        for v in tri:
            groups = at.setdefault(inv[v], [])
            for g in groups:
                if g[0] @ f[t] > c * np.linalg.norm(g[0]): break
            else: g = [np.zeros(3), len(groups)]; groups.append(g)
            g[0] = g[0] + f[t]; key = (inv[v], g[1])
            if key not in seen: seen[key] = len(nv); nv.append(V[v]); back.append(v)
            r.append(seen[key])
        nt.append(r)
    return np.array(nv), np.array(nt), np.array(back)
def grid(P, closed=True, capA=False, capB=False, flip=False):
    """rows of points -> (V, T); outward when the rows go round counter-clockwise seen from the last row's side"""
    P = np.asarray(P, float); R, n = P.shape[:2]; V = P.reshape(-1, 3); T = []
    for i in range(R - 1):
        for j in range(n if closed else n - 1):
            a, b, c, d = i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j; T += [(a, b, c), (a, c, d)]
    V = list(V)
    for on, i, o in ((capA, 0, 1), (capB, R - 1, 0)):
        if on:
            m = len(V); V.append(P[i].mean(0))
            for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; T.append((m, b, a) if o else (m, a, b))
    T = np.array(T); V = np.array(V); A_ = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); T = T[A_ > 1e-10]
    return V, T[:, ::-1] if flip else T
def fix(V, T, c=None):
    """turn the triangles outward (seen from the middle, or from c)"""
    c = V.mean(0) if c is None else np.asarray(c); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m = V[T].mean(1) - c; return V, (T[:, ::-1] if (f * m).sum() < 0 else T)
def ball(c, r, nu=12, nv=8, R=None, warp=None, lo=0., hi=1.):
    """a ball / an egg: poles along its own y"""
    r = np.broadcast_to(np.asarray(r, float), 3); P = []
    for i in range(nv + 1):
        t = math.pi * (lo + (hi - lo) * i / nv); P.append([[math.sin(t) * math.sin(2 * math.pi * j / nu) * r[0], math.cos(t) * r[1], math.sin(t) * math.cos(2 * math.pi * j / nu) * r[2]] for j in range(nu)])
    P = np.array(P); P = P if warp is None else warp(P); P = P if R is None else P @ np.asarray(R).T; V, T = grid(P + np.asarray(c)); return fix(V, T)
def frames(path, up=(0, 0, 1)):
    path = np.asarray(path, float); d = nrm(np.gradient(path, axis=0)); out = []; u = np.asarray(up, float)
    for t in d: u = nrm(u - t * (u @ t)); out.append((t, u, np.cross(t, u)))
    return out
def tube(path, r, n=8, up=(0, 0, 1), caps=(True, True), shape=None, round_=0):
    """r: a number, a list, or a list of (along `up`, across)"""
    path = np.asarray(path, float); r = [(q, q) if np.isscalar(q) else q for q in (np.broadcast_to(r, len(path)) if np.isscalar(r) else r)]; P = []; F = frames(path, up)
    if round_:          # (a rounded end: two extra rings)
        a, b = path[0], path[-1]; ta, tb = F[0][0], F[-1][0]; ra, rb = r[0], r[-1]
        path = np.concatenate([path, [b + tb * max(rb) * round_ * .62, b + tb * max(rb) * round_ * .95]]); r = list(r) + [(rb[0] * .78, rb[1] * .78), (rb[0] * .32, rb[1] * .32)]; F = F + [F[-1], F[-1]]
    for (t, u, v), p, (a, b) in zip(F, path, r):
        P.append([p + u * math.cos(q) * a * (1 if shape is None else shape(q)) + v * math.sin(q) * b * (1 if shape is None else shape(q)) for q in np.arange(n) * 2 * math.pi / n])
    V, T = grid(P, True, *caps); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = path[np.argmin(((V[T].mean(1)[:, None] - path[None]) ** 2).sum(2), 1)]; return V, (T[:, ::-1] if (f * (V[T].mean(1) - k)).sum() < 0 else T)
def bend(pts, n):
    """a smooth curve through the points, n of them"""
    p = np.asarray(pts, float); t = np.linspace(0, len(p) - 1, n); i = np.clip(t.astype(int), 0, len(p) - 2); f = (t - i)[:, None]; q = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]); a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)

# ───────────── the head: a sum of soft shapes ─────────────
class Head:
    def __init__(s, shapes, k=.03): s.sh, s.k = shapes, k          # shapes: ("e", centre, radii[, k]) or ("c", a, b, ra, rb[, k])
    def d(s, p):
        p = np.asarray(p, float); out = None
        for q in s.sh:
            if q[0] == "e": c, r = np.asarray(q[1]), np.asarray(q[2]); k = q[3] if len(q) > 3 else s.k; a = np.linalg.norm((p - c) / r, axis=-1); b = np.linalg.norm((p - c) / r ** 2, axis=-1); e = a * (a - 1) / np.maximum(b, 1e-9)
            else: a, b, ra, rb = np.asarray(q[1]), np.asarray(q[2]), q[3], q[4]; k = q[5] if len(q) > 5 else s.k; h = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); e = np.linalg.norm(p - a - h[..., None] * (b - a), axis=-1) - (ra + (rb - ra) * h)
            if out is None: out = e
            else: h = np.clip(.5 + .5 * (out - e) / k, 0, 1); out = out * (1 - h) + e * h - k * h * (1 - h)
        return out
    def n(s, p): e = 1e-4; p = np.asarray(p, float); return nrm(np.stack([s.d(p + np.eye(3)[i] * e) - s.d(p - np.eye(3)[i] * e) for i in range(3)], -1))
    def out(s, o, dirs, far=.34):
        lo = np.zeros(len(dirs)); hi = np.full(len(dirs), far)          # (from inside: where it ends, seen from o)
        t = np.linspace(0, far, 90); ins = np.stack([s.d(o + dirs * q) < 0 for q in t]); hi = t[np.minimum(89, 90 - np.argmax(ins[::-1], 0))]; lo = np.maximum(0, hi - 2 * far / 89)
        for _ in range(22): m = (lo + hi) / 2; i = s.d(o + dirs * m[:, None]) < 0; lo = np.where(i, m, lo); hi = np.where(i, hi, m)
        return o + dirs * lo[:, None]
    def front(s, u, v, off=0., z0=.4):
        """the skin at (u, v) seen from the front, `off` above it"""
        u, v, off = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float), np.asarray(off, float)); p = np.stack([u, v, np.full(u.shape, z0)], -1)
        for _ in range(60): p[..., 2] -= np.maximum(0, s.d(p)) * .85
        return p + s.n(p) * off[..., None]

# ───────────── a look at what stands in whose light ─────────────
def shade(meshes, groups, rays=110, far=.32, also=(), soft=0):
    """painted-in shadow where things meet. groups: part -> which parts stand there together with it; also: other sets of parts somebody can be seen in (another hairdo): what shows in one of them stays"""
    from mathutils.bvhtree import BVHTree
    rnd = np.random.RandomState(5); u, v = rnd.rand(rays), rnd.rand(rays); r = np.sqrt(u); D = np.stack([r * np.cos(6.2832 * v), r * np.sin(6.2832 * v), np.sqrt(1 - u)], 1)
    V = np.concatenate([m.V for m in meshes]); o = 0; T, P = [], []
    for m in meshes: solid = ~np.isin(m.P, ["ink"]); T.append(m.T[solid] + o); P.append(m.P[solid]); o += len(m.V)
    T, P = np.concatenate(T), np.concatenate(P); trees = {}
    for m in meshes:
        part = np.empty(len(m.V), object); part[m.T.ravel()] = np.repeat(m.P, 3); m.occ = np.ones(len(m.V)); m.vis = np.full(len(m.V), 99)
        for g in {p for p in part if p}:
            with_ = tuple(sorted(groups("all" if g == "ink" else g)))
            if with_ not in trees: trees[with_] = BVHTree.FromPolygons(V.tolist(), T[np.isin(P, with_)].tolist())
            tr = trees[with_]
            for i in np.nonzero(part == g)[0]:
                n = m.N[i]; a = nrm(np.cross(n, [0, 1, 0] if abs(n[1]) < .9 else [1, 0, 0])); b = np.cross(n, a); q = m.V[i] + n * (.010 if g == "ink" else .004); s = 0; free = 0
                for d in D:
                    w = a * d[0] + b * d[1] + n * d[2]; h = tr.ray_cast(q, w, 2.)[3]
                    if h is None: free += 1
                    elif h < far: s += 1 - .75 * h / far
                m.occ[i] = 1 - s / rays; m.vis[i] = free
        for with_ in also:
            tr = BVHTree.FromPolygons(V.tolist(), T[np.isin(P, list(with_))].tolist())
            for i in np.nonzero(np.isin(part.astype(str), list(with_)) & (m.vis <= 1))[0]:
                n = m.N[i]; a = nrm(np.cross(n, [0, 1, 0] if abs(n[1]) < .9 else [1, 0, 0])); b = np.cross(n, a); q = m.V[i] + n * .004; m.vis[i] = sum(tr.ray_cast(q, a * d[0] + b * d[1] + n * d[2], 2.)[3] is None for d in D)
        for _ in range(soft):          # (from very near: no spots)
            e = np.concatenate([m.T[:, [0, 1]], m.T[:, [1, 2]], m.T[:, [2, 0]]]); q, c = m.occ.copy(), np.ones(len(m.occ)); np.add.at(q, e[:, 0], m.occ[e[:, 1]]); np.add.at(q, e[:, 1], m.occ[e[:, 0]]); np.add.at(c, e.ravel(), 1); m.occ = q / c
        a = np.clip(1 - (1 - m.occ) * 1.12 * m.AO, .12, 1)[:, None]; sky = (.86 + .14 * S(-1, .5, m.N[:, 1]))[:, None]; m.K = np.clip(m.K * a ** np.array([.78, 1.02, 1.0]) * (1 - (1 - sky) * m.AO[:, None]), 0, 1)

def lean(m, parts, but=(), see=1, ring=False):
    """what nobody can ever see (under the hair, inside a curl) goes; ring: only where the triangles beside it are hidden too (between curls one sees the middle of a triangle whose corners are all covered)"""
    vis = m.vis
    if ring: q = vis[m.T].max(1); vis = np.array(vis); np.maximum.at(vis, m.T.ravel(), np.repeat(q, 3))
    k = m.S[m.T[:, 0], 1]; t = np.isin(m.P, parts) & ~np.isin(k, but) & (vis[m.T].max(1) <= see); T, P = m.T[~t], m.P[~t]; use = np.unique(T); at = np.full(len(m.V), -1); at[use] = np.arange(len(use)); m.T, m.P = at[T], P
    for q in ("V", "N", "K", "S", "vis"): setattr(m, q, getattr(m, q)[use])
    m.W = [m.W[i] for i in use]; M = {}
    for n, L in m.M.items():
        d = np.zeros((len(at), 3))
        for o, q in L: d[o:o + len(q)] += q
        M[n] = [(0, d[use])]
    m.M = M; return int(t.sum())

def bent(m, bones, pose, W=None):
    """the points of m when bones are turned: pose {bone: (x, y, z) in radians, in that order, round where it sits}"""
    at = {n: p for n, _, p in bones}; M = {}
    for n, up, p in bones:
        a = pose.get(n, (0, 0, 0)); R = rot([0, 1, 0], a[1]) @ rot([0, 0, 1], a[2]) @ rot([1, 0, 0], a[0]) if any(a) else np.eye(3); q = np.eye(4); q[:3, :3] = R; q[:3, 3] = p - R @ p; M[n] = M[up] @ q if up else q
    names = [b[0] for b in bones]; A_ = np.stack([M[n] for n in names])
    if W is None: W = weights(m, names)
    V = np.concatenate([m.V, np.ones((len(m.V), 1))], 1); return np.einsum("vb,bij,vj->vi", W, A_, V, optimize=True)[:, :3]
def weights(m, names):
    ix = {n: i for i, n in enumerate(names)}; W = np.zeros((len(m.V), len(names)))
    for i, w in enumerate(m.W):
        for n, k in w.items(): W[i, ix[n]] = k
    return W / W.sum(1, keepdims=True)
_b = lambda n, a: {n + "L": a, n + "R": (a[0], -a[1], -a[2])}
_sit = {**_b("thigh", (-1.50, 0, 0)), **_b("shin", (1.45, 0, 0)), "skF1": (-1.45, 0, 0), "skF2": (1.35, 0, 0), "skB1": (-1.0, 0, 0), "skB2": (.7, 0, 0)}
_fist = {q + s + n: ((0, 0, -.75 * g)) for q in ("ix", "fg") for n in "12" for s, g in (("L", 1), ("R", -1))}
MOVES = [{}, {**_b("arm", (0, 0, -.60)), **_b("fore", (0, 0, -.05))}, _b("arm", (0, 0, 1.7)), {**_b("arm", (0, 0, 2.2)), **_b("fore", (0, 0, .6))}, {**_b("arm", (-1.3, 0, -.4)), "neck": (.15, .5, 0), "head": (.15, .5, .1)}, {**_b("arm", (-.5, 0, -.45)), **_b("fore", (-1.5, 0, -.5)), "neck": (.2, 0, .1), "head": (.25, 0, .15), **_fist},
    {**_b("arm", (-1.2, .5, -.3)), **_b("fore", (-1.7, 0, -.9)), "head": (-.35, 0, -.2), "neck": (-.15, 0, -.1)}, {**_b("arm", (.6, 0, -.4)), **_b("fore", (-.3, 0, -.3)), "neck": (0, -.5, 0), "head": (-.1, -.5, -.1)}, {**_sit, **_b("arm", (-.45, 0, -.5)), **_b("fore", (-.7, 0, -.4))}, {**_sit, "spine": (.30, 0, 0), "chest": (.25, .2, 0), "head": (-.4, .3, 0), **_b("arm", (-1.0, 0, -.2)), **_b("fore", (-.6, 0, -.6)), **_fist},
    {"hips": (.35, 0, 0), "spine": (.45, 0, 0), "chest": (.35, 0, .1), "head": (.3, 0, 0), **_b("arm", (-.9, 0, -.4)), "thighL": (-.35, 0, 0), "thighR": (-.35, 0, 0)}, {"spine": (-.22, 0, .12), "chest": (-.18, .3, .12), "head": (-.35, 0, .2), "armL": (0, 0, 1.2), "armR": (.3, 0, .55)}, {"thighL": (-.7, 0, .1), "shinL": (.5, 0, 0), "thighR": (.5, 0, -.1), "shinR": (.6, 0, 0), "footL": (.4, .3, 0), "footR": (-.4, -.3, 0), "skF1": (-.5, 0, 0), "skB1": (.4, 0, 0), "armL": (.5, 0, -.5), "armR": (-.5, 0, .5), "hair": (.15, 0, .15)},
    # (her hands bent at the wrist, every way: the stump of a hand up a sleeve looks out)
    *({**_b("arm", (-.8, 0, -.3)), **_b("fore", (-.9, 0, -.3)), **_b("hand", h), "hips": (.3 * i, 0, 0), "spine": (.3 * i, 0, 0), "chest": (.25 * i, 0, 0), "neck": (.35 * i, 0, 0), "head": (.35 * i, 0, 0)} for i, h in ((0, (1.0, 0, 0)), (0, (-1.0, 0, 0)), (1, (0, 1.2, 0)), (1, (0, -1.2, 0)), (0, (0, 0, 1.1)), (0, (0, 0, -1.1)), (0, (.8, .8, .8)), (0, (-.8, -.8, -.8))))]
def unseen(face, body, bones, looks, rays=56):
    """what nobody can ever see of a body goes: under her hair, up her sleeves, in her shoes. Not only as she stands there: also with her arms up, sitting, bent over, her head turned (MOVES), in everything she can have on (looks: sets of parts). Called after shade(): it needs .vis"""
    from mathutils.bvhtree import BVHTree
    names = [b[0] for b in bones]; F, W, WF = np.concatenate([body.T, face.T + len(body.V)]), weights(body, names), weights(face, names); P = np.concatenate([body.P, face.P]); ok = P != "ink"; n = len(body.T)
    rnd = np.random.RandomState(9); u, v = rnd.rand(rays), rnd.rand(rays); r = np.sqrt(u); D = np.stack([r * np.cos(6.2832 * v), r * np.sin(6.2832 * v), np.sqrt(1 - u)], 1); B = np.array([[1, 1, 1], [2.7, .15, .15], [.15, 2.7, .15], [.15, .15, 2.7], [1.45, 1.45, .1], [.1, 1.45, 1.45], [1.45, .1, 1.45]]) / 3
    left = set(np.nonzero(np.array([body.vis[t].max() <= 6 for t in body.T]) & np.isin(body.P, [p for L in looks for p in L]))[0].tolist())
    for pose in MOVES:
        V = np.concatenate([bent(body, bones, pose, W), bent(face, bones, pose, WF)]); N = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = N / np.maximum(1e-12, np.linalg.norm(N, axis=1, keepdims=True))
        for L in looks:
            on = np.isin(P, list(L)); tr = BVHTree.FromPolygons(V.tolist(), F[on & ok].tolist())
            for t in [t for t in left if on[t]]:
                k = N[t]; a = nrm(np.cross(k, [0, 1, 0] if abs(k[1]) < .9 else [1, 0, 0])); b = np.cross(k, a); R = D @ np.stack([a, b, k])
                if any(tr.ray_cast(q, w, 2.)[3] is None for q in B @ V[F[t]] + k * .0015 for w in R): left.discard(t)
    keep_ = np.ones(n, bool); keep_[list(left)] = False; T, P_ = body.T[keep_], body.P[keep_]; use = np.unique(T); at = np.full(len(body.V), -1); at[use] = np.arange(len(use)); body.T, body.P = at[T], P_
    for q in ("V", "N", "K", "S", "vis"): setattr(body, q, getattr(body, q)[use])
    body.W = [body.W[i] for i in use]; return n - len(T)

# ───────────── writing it down ─────────────
def write(path, name, bones, face, body, extras):
    """face: one, or several that fit the same head (Face, Face1, Face2 …: whoever wears this body shows one of them)"""
    faces = face if isinstance(face, list) else [face]; face = faces[0]
    names = [b[0] for b in bones]; bi = {n: i for i, n in enumerate(names)}; buf = bytearray(); views, acc = [], []
    def view(b, target=None):
        while len(buf) % 4: buf.append(0)
        views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": len(b), **({"target": target} if target else {})}); buf.extend(b); return len(views) - 1
    def acc_(a, ct, ty, norm=False, target=None, mm=False, stride=0):
        v = view(a.tobytes(), target); q = {"bufferView": v, "componentType": ct, "count": len(a), "type": ty}
        if stride: views[v]["byteStride"] = stride
        if norm: q["normalized"] = True
        if mm: q["min"], q["max"] = a.min(0).tolist(), a.max(0).tolist()
        acc.append(q); return len(acc) - 1
    def prim(m):
        J, W = np.zeros((len(m.V), 4), np.uint8), np.zeros((len(m.V), 4), np.uint8)
        for i, w in enumerate(m.W):
            it = sorted(((k, bi[n]) for n, k in w.items() if k > .004), reverse=True)[:4]; t = sum(k for k, _ in it); q = [int(round(k / t * 255)) for k, _ in it]; q[0] += 255 - sum(q)
            for a, (k, b) in enumerate(it): J[i, a], W[i, a] = b, q[a]
        n8 = np.zeros((len(m.V), 4), np.int8); n8[:, :3] = np.round(m.N * 127); c16 = np.full((len(m.V), 4), 65535, np.uint16); c16[:, :3] = np.round(np.clip(m.K, 0, 1) * 65535)
        return {"attributes": {"POSITION": acc_(m.V.astype(np.float32), 5126, "VEC3", target=34962, mm=True), "NORMAL": acc_(n8, 5120, "VEC3", True, 34962, stride=4), "COLOR_0": acc_(c16, 5123, "VEC4", True, 34962), "TEXCOORD_0": acc_(m.S.astype(np.float32), 5126, "VEC2", target=34962), "JOINTS_0": acc_(J, 5121, "VEC4", target=34962), "WEIGHTS_0": acc_(W, 5121, "VEC4", True, 34962)}, "indices": acc_(m.T.astype(np.uint16).ravel(), 5123, "SCALAR", target=34963), "material": 0}
    P2 = prim(body); tn = sorted(face.M); FP = []
    for face in faces:
      P1 = prim(face); P1["targets"] = []; FP.append(P1); assert sorted(face.M) == tn, "every face has the same expressions"
      for n in tn:
        d = np.zeros((len(face.V), 3))
        for o, q in face.M[n]: d[o:o + len(q)] += q
        ix = np.nonzero(np.abs(d).max(1) > 2e-5)[0]; q = np.round(d[ix] * 32767).astype(np.int16); assert np.abs(d).max() < 1; mn, mx = np.minimum(0, d.min(0)), np.maximum(0, d.max(0))
        a = view(ix.astype(np.uint16).tobytes()); b = view(q.tobytes()); acc.append({"componentType": 5122, "normalized": True, "count": len(face.V), "type": "VEC3", "min": np.round(mn * 32767).tolist(), "max": np.round(mx * 32767).tolist(), "sparse": {"count": len(ix), "indices": {"bufferView": a, "componentType": 5123}, "values": {"bufferView": b}}}); P1["targets"].append({"POSITION": len(acc) - 1})
    ib = np.tile(np.eye(4, dtype=np.float32), (len(bones), 1, 1)); ib[:, 3, :3] = -np.array([b[2] for b in bones]); ibm = acc_(ib.reshape(-1, 16), 5126, "MAT4"); pos = {b[0]: b[2] for b in bones}
    nodes = [{"name": n, "translation": [round(float(x), 5) for x in (p - (pos[q] if q else 0))]} for n, q, p in bones]
    for i, (n, q, p) in enumerate(bones):
        if q: nodes[bi[q]].setdefault("children", []).append(i)
    k = len(nodes); F_ = len(faces); fn = ["Face" + (str(i) if i else "") for i in range(F_)]; nodes += [{"name": q, "mesh": i, "skin": 0} for i, q in enumerate(fn)] + [{"name": "Body", "mesh": F_, "skin": 0}, {"name": name, "children": [0] + list(range(k, k + F_ + 1)), "extras": extras}]
    g = {"asset": {"version": "2.0", "generator": "3d/blender/fivemin"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"], "scene": 0, "scenes": [{"nodes": [k + F_ + 1]}], "nodes": nodes, "skins": [{"joints": list(range(len(bones))), "inverseBindMatrices": ibm, "skeleton": 0}], "materials": [{"name": "Folk", "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": .78}}],
         "meshes": [*({"name": q, "primitives": [p], "weights": [0] * len(tn), "extras": {"targetNames": tn}} for q, p in zip(fn, FP)), {"name": "Body", "primitives": [P2]}], "accessors": acc, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}
    while len(buf) % 4: buf.append(0)
    g["buffers"][0]["byteLength"] = len(buf); j = json.dumps(g, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    with open(path, "wb") as f: f.write(struct.pack("<III", 0x46546C67, 2, 20 + len(j) + 8 + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + buf)
    print(f"{path}: {len(j) + len(buf) + 28} bytes, face {" / ".join(f"{len(q.V)} v {len(q.T)} t" for q in faces)}, body {len(body.V)} v {len(body.T)} t, {len(bones)} bones, {len(tn)} expressions")
def still(path, name, m, extras=None):
    """a thing without bones: one mesh, or several by name ({"Side": …}: each its own, side by side), with their morphs"""
    buf = bytearray(); views, acc, nodes, meshes = [], [], [], []; many = m if isinstance(m, dict) else {name: m}
    def put(a, ct, ty, target, norm=False, stride=0, mm=False):
        while len(buf) % 4: buf.append(0)
        b = a.tobytes(); views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": len(b), "target": target, **({"byteStride": stride} if stride else {})}); buf.extend(b); acc.append({"bufferView": len(views) - 1, "componentType": ct, "count": len(a), "type": ty, **({"normalized": True} if norm else {}), **({"min": a.min(0).tolist(), "max": a.max(0).tolist()} if mm else {})}); return len(acc) - 1
    for k, m in many.items():
        n8 = np.zeros((len(m.V), 4), np.int8); n8[:, :3] = np.round(m.N * 127); c16 = np.full((len(m.V), 4), 65535, np.uint16); c16[:, :3] = np.round(np.clip(m.K, 0, 1) * 65535)
        at = {"POSITION": put(m.V.astype(np.float32), 5126, "VEC3", 34962, mm=True), "NORMAL": put(n8, 5120, "VEC3", 34962, True, 4), "COLOR_0": put(c16, 5123, "VEC4", 34962, True), "TEXCOORD_0": put(m.S.astype(np.float32), 5126, "VEC2", 34962)}; ix = put(m.T.astype(np.uint16).ravel(), 5123, "SCALAR", 34963); p = {"attributes": at, "indices": ix, "material": 0}; tn = sorted(m.M)
        for n in tn:
            d = np.zeros((len(m.V), 3))
            for o, q in m.M[n]: d[o:o + len(q)] += q
            n1 = normals(m.V + d, m.T) - normals(m.V, m.T); p.setdefault("targets", []).append({"POSITION": put(d.astype(np.float32), 5126, "VEC3", 34962, mm=True), **({"NORMAL": put(n1.astype(np.float32), 5126, "VEC3", 34962)} if np.abs(n1).max() > .6 else {})})
        nodes.append({"name": k, "mesh": len(meshes)}); meshes.append({"name": k, "primitives": [p], **({"weights": [0] * len(tn), "extras": {"targetNames": tn}} if tn else {})})
    if extras: nodes[0]["extras"] = extras
    while len(buf) % 4: buf.append(0)
    g = {"asset": {"version": "2.0", "generator": "3d/blender/fivemin"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"], "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "materials": [{"name": "Folk", "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": .4}}], "meshes": meshes, "accessors": acc, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}
    j = json.dumps(g, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    with open(path, "wb") as f: f.write(struct.pack("<III", 0x46546C67, 2, 20 + len(j) + 8 + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + buf)
    print(f"{path}: {len(j) + len(buf) + 28} bytes, " + ", ".join(f"{k} {len(q.V)} v {len(q.T)} t" for k, q in many.items()))
def jointed(path, name, bones, meshes, extras):
    """a thing with parts that move (a car: doors, wheels …): {mesh name: Mesh} on one skeleton of stiff parts, one draw each. bones as skeleton() returns them"""
    names = [b[0] for b in bones]; bi = {n: i for i, n in enumerate(names)}; pos = {b[0]: b[2] for b in bones}; buf = bytearray(); views, acc = [], []
    def put(a, ct, ty, target=None, norm=False, stride=0, mm=False):
        while len(buf) % 4: buf.append(0)
        b = a.tobytes(); views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": len(b), **({"target": target} if target else {}), **({"byteStride": stride} if stride else {})}); buf.extend(b); acc.append({"bufferView": len(views) - 1, "componentType": ct, "count": len(a), "type": ty, **({"normalized": True} if norm else {}), **({"min": a.min(0).tolist(), "max": a.max(0).tolist()} if mm else {})}); return len(acc) - 1
    prims = []
    for m in meshes.values():
        J, W = np.zeros((len(m.V), 4), np.uint8), np.zeros((len(m.V), 4), np.uint8); W[:, 0] = 255; J[:, 0] = [bi[max(w, key=w.get)] for w in m.W]; n8 = np.zeros((len(m.V), 4), np.int8); n8[:, :3] = np.round(m.N * 127); c16 = np.full((len(m.V), 4), 65535, np.uint16); c16[:, :3] = np.round(np.clip(m.K, 0, 1) * 65535)
        prims.append({"attributes": {"POSITION": put(m.V.astype(np.float32), 5126, "VEC3", 34962, mm=True), "NORMAL": put(n8, 5120, "VEC3", 34962, True, 4), "COLOR_0": put(c16, 5123, "VEC4", 34962, True), "TEXCOORD_0": put(m.S.astype(np.float32), 5126, "VEC2", 34962), "JOINTS_0": put(J, 5121, "VEC4", 34962), "WEIGHTS_0": put(W, 5121, "VEC4", 34962, True)}, "indices": put(m.T.astype(np.uint16).ravel(), 5123, "SCALAR", 34963), "material": 0})
    ib = np.tile(np.eye(4, dtype=np.float32), (len(bones), 1, 1)); ib[:, 3, :3] = -np.array([b[2] for b in bones]); ibm = put(ib.reshape(-1, 16), 5126, "MAT4"); nodes = [{"name": n, "translation": [round(float(x), 5) for x in (np.asarray(p) - (pos[q] if q else 0))]} for n, q, p in bones]
    for i, (n, q, p) in enumerate(bones):
        if q: nodes[bi[q]].setdefault("children", []).append(i)
    k = len(nodes); nodes += [{"name": n, "mesh": i, "skin": 0} for i, n in enumerate(meshes)] + [{"name": name, "children": [0] + list(range(k, k + len(meshes))), "extras": extras}]
    while len(buf) % 4: buf.append(0)
    g = {"asset": {"version": "2.0", "generator": "3d/blender/fivemin"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"], "scene": 0, "scenes": [{"nodes": [len(nodes) - 1]}], "nodes": nodes, "skins": [{"joints": list(range(len(bones))), "inverseBindMatrices": ibm, "skeleton": 0}], "materials": [{"name": "Folk", "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": .5}}], "meshes": [{"name": n, "primitives": [p]} for n, p in zip(meshes, prims)], "accessors": acc, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}
    j = json.dumps(g, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    with open(path, "wb") as f: f.write(struct.pack("<III", 0x46546C67, 2, 20 + len(j) + 8 + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + buf)
    print(f"{path}: {len(j) + len(buf) + 28} bytes, " + ", ".join(f"{n} {len(m.V)} v {len(m.T)} t" for n, m in meshes.items()) + f", {len(bones)} parts")
