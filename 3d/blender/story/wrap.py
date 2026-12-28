"""WHAT GOES OVER EVERYTHING ELSE: a man's mantle (facts/2-jerusalem-clothes.md, 2), a woman's cloak (3). python wrap.py <mantle|cloak> <state.json> <pose> <out.npz>
state.json = somebody as the game has him in that pose, skin, dress and robe (look/dump). The cloth is laid round him the way it's worn, then let go."""
import sys, os, json, numpy as np, bpy, cloth as C
from sdf import *
from scipy.ndimage import gaussian_filter, distance_transform_edt, binary_fill_holes, map_coordinates
from scipy.interpolate import PchipInterpolator
def state(p):
    d = json.load(open(p)); V = np.array(d['V']).reshape(-1, 3) * 100; T = np.array(d['T']).reshape(-1, 3); part = d['part']; drop = np.zeros(len(V), bool); gone = ['kerchief', 'ktail', 'ktail2', 'lashes'] + (['skirt', 'apron'] if d.get('robe') else [])
    for q in gone:
        if q in part: drop[part[q][0]:part[q][0] + part[q][1]] = True
    T = T[~drop[T].any(1)]; M = {b: np.array(m).reshape(4, 4).T for b, m in d['M'].items()}
    for m in M.values(): m[:3, 3] *= 100
    return d, V, T, M
def field(V, T, step=1.0, fat=1.0):
    """how far from the dressed body, as a function: samples of its surface, filled, a little fatter, small gaps closed"""
    r = np.random.default_rng(1); a = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) / 2; n = np.ceil(a * 5).astype(int) + 2; i = np.repeat(np.arange(len(T)), n); w = r.dirichlet((1, 1, 1), len(i)); P0 = np.einsum('ij,ijk->ik', w, V[T[i]])
    lo = P0.min(0) - 22; hi = P0.max(0) + 22; sh = np.ceil((hi - lo) / step).astype(int); G = np.zeros(sh, bool); q = ((P0 - lo) / step).astype(int); G[tuple(q.T)] = True; near = distance_transform_edt(~G) * step; S0 = binary_fill_holes(near < 2.6); D = np.where(S0, -distance_transform_edt(S0), distance_transform_edt(~S0)) * step + 2.6 - fat; D = gaussian_filter(D, 1.1)
    return lambda p: map_coordinates(D, ((np.asarray(p) - lo) / step).T, order=1, mode='nearest').astype(np.float32)
def along(us, pts): us = np.array(us, float); pts = np.array(pts, float); return PchipInterpolator(us, pts, axis=0)
def out_of(f, X, d, n=40, both=None):
    sh = X.shape; q = X.reshape(-1, 3).astype(F); d = np.broadcast_to(d, sh[:-1]).ravel()
    for _ in range(n): v_ = f(q); g = np.stack([f(q + e) - f(q - e) for e in np.eye(3) * .8], -1); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-6; q = q + g * (np.clip(d - v_, 0, 2.) + (0 if both is None else np.broadcast_to(both, sh[:-1]).ravel() * np.clip(d - v_, -1.5, 0)))[:, None]
    return q.reshape(sh)
def mantle(st, pose, nu=132, nv=54, frames=60):
    """a rectangle of wool: one end hangs in front from the left shoulder, it goes over it, across the back, under the right arm, across the breast, and over the left shoulder again"""
    d, V, T, M = st; k = d['k']; f = field(V, T); ch = lambda p: (M['chest'] @ np.append(np.array(p, float) * k, 1))[:3]; sit = pose != 'stand'; gr = lambda x, z, y=1.2: np.array([x * k, y, z * k]); lowr = (lambda x, z, xs, ys, zs: gr(x, z)) if sit else (lambda x, z, xs, ys, zs: np.array([xs, ys, zs]) * k)
    top = [(0, (8, 98, 19)), (30, (7, 124, 15)), (47, (8, 139, 4)), (58, (8, 139, -9)), (76, (3, 130, -15)), (98, (-13, 118, -14)), (118, (-21, 112, -1)), (138, (-11, 116, 14)), (158, (2, 126, 15)), (172, (7, 137, 9)), (184, (8, 141, -6)), (200, (9, 126, -17)), (232, (9, 97, -21))]
    lo_ = [(0, (30, 96, 17)), (30, (27, 121, 12)), (47, (24, 135, 3)), (58, (25, 132, -8))]; Pt = along([a for a, _ in top], [ch(p) for _, p in top])
    B_ = [(a, ch(p)) for a, p in lo_] + [(72, lowr(24, -26, 24, 62, -20)), (92, lowr(-8, -40, -4, 48, -24)), (114, lowr(-36, -14, -30, 46, -8)), (132, lowr(-32, 30, -24, 46, 18)), (150, lowr(2, 52, 6, 50, 26)), (162, ch((26, 92, 26)) if not sit else gr(27, 34, 26)), (174, ch((28, 124, 9))), (184, ch((27, 134, -4))), (200, ch((28, 122, -15))), (232, ch((30, 94, -18)))]
    Pb = along([a for a, _ in B_], [p for _, p in B_]); u = np.linspace(0, 232, nu); v_ = np.linspace(0, 1, nv)[:, None, None]; a, b = Pt(u)[None], Pb(u)[None]; X = a + (b - a) * v_; over = np.maximum(np.exp(-((u - 51) / 13.) ** 4), np.exp(-((u - 180) / 13.) ** 4)); X = X + np.array([.25, 1, 0]) * (over[None, :, None] * 6.75 * v_ ** 2 * (1 - v_) * 9.5 * k)          # (over the shoulder it's laid on from above)
    lay = np.interp(u, [0, 40, 60, 110, 150, 175, 186, 200, 232], [.9, 1.4, 1.5, 1.3, 1.8, 3.0, 3.5, 3.1, 2.8]); X = out_of(f, X, lay[None], 60, over[None])
    # folds that run along it, deep where it's gathered
    wide = np.linalg.norm(np.diff(X, axis=0), axis=-1).sum(0); full = np.clip(1.9 - wide / 80., 0, 1); vv = v_[..., 0]; ph = 2 * np.pi * (vv ** .85 * (3.4 + .8 * np.sin(u / 60.)) + .10 * np.sin(u / 17.) + .08 * np.sin(u / 31. + 2)); n = np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-6; s_ = np.sign((n * np.stack([f(X.reshape(-1, 3) + n.reshape(-1, 3)) - f(X.reshape(-1, 3))], -1).reshape(nv, nu, 1)).sum(-1, keepdims=True)); n = n * np.where(s_ == 0, 1, s_)
    X = X + n * ((.5 + .5 * np.sin(ph)) * (.22 + 2.1 * full) * np.minimum(1, np.minimum(vv, 1 - vv) * 9 + .3))[..., None]; X = out_of(f, X, lay[None], 20); X[..., 1] = np.maximum(X[..., 1], .8)
    # the cut: as long as it lies, a little more across, so it may sag
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=-1).mean(0))]); W_ = np.concatenate([np.zeros((1, nu)), np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=-1), 0)]) * 1.05; rest = np.stack([np.broadcast_to(L, W_.shape), 200 - W_, 0 * W_], -1)
    pins = np.zeros((nv, nu)); pins[:, (u > 44) & (u < 60)] = .9; pins[:, (u > 170) & (u < 190)] = 1; pins[0:3, (u > 108) & (u < 126)] = .8
    C.reset(); col = C.solid(f, V.min(0) - 6, V.max(0) + 6, 1.7); fl = (np.array([[-200, .4, -200], [200, .4, -200], [200, .4, 200], [-200, .4, 200]], float), np.array([[3, 2, 1, 0]])); Y = C.drape(rest.reshape(-1, 3), X.reshape(-1, 3), C.grid(nu, nv, False), pins.ravel(), [col, fl], frames=frames, mass=.42, stiff=22, bend=9., thick=.5, air=3., fromstart=True).reshape(nv, nu, 3)
    Y = np.stack([gaussian_filter(Y[..., c], (1.1, 1.3), mode='nearest') for c in range(3)], -1); Y = out_of(f, Y, lay[None], 16); Y[..., 1] = np.maximum(Y[..., 1], .5); return X, Y
def cloak(st, pose, nu=132, nv=66, L=127., frames=70):
    """a woman's cloak: over both shoulders, its two front edges held together at the breast by the clasp, open below; no fringe, no tassel, nothing at the corners, so nobody takes it for his"""
    d, V, T, M = st; k = d['k']; f = field(V, T, fat=.6); nk = (M['chest'] @ np.array([0, 133.5 * k, -2.2 * k, 1]))[:3]; th = np.linspace(-np.pi + .20, np.pi - .20, nu); s = np.linspace(0, 1, nv)[:, None] * L * k; fold = 1 + .07 * np.sin(11 * th + 1.5 * np.sin(2 * th)) * np.minimum(1, s / (30 * k))
    a_ = 21. * k; on = np.minimum(s, a_); down = np.maximum(s - a_, 0); r = (7.0 * k + on * .80 + down * .17) * fold; dep = np.interp(s, [0, a_, 60 * k, L * k], [.92, .74, .84, .95]); X = np.stack([np.sin(th) * r * 1.02, nk[1] + (7.5 * k - on * .42 - down * .97) + 0 * th - 5. * k * np.maximum(0, -np.cos(th)) * np.exp(-s / (16. * k)), nk[2] + 1.5 * k - np.cos(th) * r * dep], -1)          # (th = 0: her back. First out over the shoulders, then down)
    lay = 1.2 + 0 * s; X = out_of(f, X, np.broadcast_to(lay, X.shape[:2]), 60, step(24. * k, 17. * k, s)); q = np.array([[0, nk[1] - 11.5 * k, 60.]]); z = 60.
    while f(np.array([[0, q[0, 1], z]]))[0] > 1.6: z -= .5
    at = np.array([0, q[0, 1], z]); i = int(np.argmin(np.abs(s[:, 0] - 13.5 * k))); far = np.exp(-((np.arange(nv) - i) / 7.) ** 2)[:, None] * np.maximum(np.exp(-((np.arange(nu)) / 9.) ** 2), np.exp(-((nu - 1 - np.arange(nu)) / 9.) ** 2))[None]
    aim = np.where(np.arange(nu)[None, :, None] < nu / 2, at + [-1.0, 0, 0], at + [1.0, 0, .5]); X = X + (aim - X) * far[..., None] * .92; X = out_of(f, X, np.broadcast_to(lay, X.shape[:2]), 12)
    Ls = np.concatenate([np.zeros((nv, 1)), np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=-1), 1)], 1); mid = Ls[:, -1:] / 2; rest = np.stack([Ls - mid, np.broadcast_to(200 - s, Ls.shape), 0 * Ls], -1); pins = np.zeros((nv, nu)); pins[0] = .9; pins[i - 1:i + 2, :2] = 1; pins[i - 1:i + 2, -2:] = 1
    C.reset(); col = C.solid(f, V.min(0) - 6, V.max(0) + 6, 1.7); fl = (np.array([[-200, .4, -200], [200, .4, -200], [200, .4, 200], [-200, .4, 200]], float), np.array([[3, 2, 1, 0]])); Y = C.drape(rest.reshape(-1, 3), X.reshape(-1, 3), C.grid(nu, nv, False), pins.ravel(), [col, fl], frames=frames, mass=.42, stiff=20, bend=6., thick=.5, air=2.5, fromstart=True).reshape(nv, nu, 3)
    Y = np.stack([gaussian_filter(Y[..., c], (1., 1.1), mode='nearest') for c in range(3)], -1); Y = out_of(f, Y, np.broadcast_to(lay, Y.shape[:2]), 12); d['clasp'] = ((Y[i, 0] + Y[i, -1]) / 2).tolist(); return X, Y
def cloak_clasp(Y, f, k):
    """a bronze ring, open at one place, and the pin through it (O: facts, 3)"""
    nv, nu = Y.shape[:2]; i = int(round(13.5 / 127. * (nv - 1))); p = (Y[i, 0] + Y[i, -1]) / 2; g = np.stack([f((p + e)[None])[0] - f((p - e)[None])[0] for e in np.eye(3)]); g /= np.linalg.norm(g) + 1e-6; r = np.cross([0, 1., 0], g); r /= np.linalg.norm(r); u = np.cross(g, r); p = p + g * 1.1; X, T = [], []
    def tube(c, R):
        n0 = sum(map(len, X)); m = 6; t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; a = np.cross(t, g + .01); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(t, a); an = np.arange(m) * 2 * np.pi / m; X.append((c[:, None] + (np.cos(an)[None, :, None] * a[:, None] + np.sin(an)[None, :, None] * b[:, None]) * R[:, None, None]).reshape(-1, 3)); T.extend([q_ for j in range(len(c) - 1) for q in range(m) for q_ in ([n0 + j * m + q, n0 + j * m + (q + 1) % m, n0 + (j + 1) * m + q], [n0 + j * m + (q + 1) % m, n0 + (j + 1) * m + (q + 1) % m, n0 + (j + 1) * m + q])])
    a = np.linspace(.35, 2 * np.pi - .35, 26) - np.pi / 2; w = np.linspace(-1, 1, 26); tube(p + (np.cos(a)[:, None] * r + np.sin(a)[:, None] * u) * 2.3 * k, (.26 + .16 * np.abs(w) ** 12) * k); q = np.linspace(-1, 1, 7)[:, None]; tube(p + (r * .55 + u * .83) * q * 3.1 * k + g * (.45 - .5 * q ** 2), np.linspace(.20, .07, 7) * k)
    X = np.concatenate(X); T = np.array(T); N = np.zeros_like(X); n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); [np.add.at(N, T[:, i], n) for i in range(3)]; return X, N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9), T, np.full(len(X), 4)
def tassel(f, p, k, seed=0, L=11.):
    """at a corner, 4.5 cm in from both edges: the upper third wound, with some blue in it, the rest loose; it hangs, or lies where it falls. Small: nobody can count here. → X, N, T, slot"""
    r = np.random.default_rng(seed); g_ = lambda q: (lambda G: G / (np.linalg.norm(G) + 1e-6))(np.stack([f((q + e)[None])[0] - f((q - e)[None])[0] for e in np.eye(3) * .8])); q = np.array(p, float); path = [q.copy()]
    for _ in range(11): q = q + [0, -L / 11 * k, 0]; q = q + g_(q) * max(0., .55 - float(f(q[None])[0])); q[1] = max(q[1], .5); path.append(q.copy())
    A = np.array(path); X, T, S_ = [], [], []
    def rope(C_, R, slots):
        n0 = sum(map(len, X)); m = 5; t = np.gradient(C_, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-6; a = np.cross(t, [.31, .2, .93]); a /= np.linalg.norm(a, axis=1)[:, None] + 1e-6; b = np.cross(t, a); an = np.arange(m) * 2 * np.pi / m
        for i in range(len(C_) - 1):          # (every ring its own corners: one ring blue, the next white)
            for j in (i, i + 1): X.append(C_[j] + (np.cos(an)[:, None] * a[j] + np.sin(an)[:, None] * b[j]) * R[j])
            s0 = n0 + i * 2 * m; S_.extend([slots[i]] * 2 * m); T.extend([q_ for c in range(m) for q_ in ([s0 + c, s0 + (c + 1) % m, s0 + m + c], [s0 + (c + 1) % m, s0 + m + (c + 1) % m, s0 + m + c])])
    rope(A[:5], np.array([.30, .34, .33, .34, .30]) * k, [4, 3, 4, 3]); side = np.cross(A[-1] - A[4], [.2, .1, 1.]); side /= np.linalg.norm(side) + 1e-6
    for i, (o_, s_) in enumerate(((-.9, 3), (-.25, 3), (.3, 4), (.95, 3))): w = np.linspace(0, 1, 8)[:, None]; rope(A[4:] + side * o_ * k * (w ** .8 + .10 * np.sin(w * 5 + i)) + r.normal(0, .10, (8, 3)) * w, np.full(8, .13 * k), [s_] * 7)
    X = np.concatenate(X); T = np.array(T); N = np.zeros_like(X); n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); [np.add.at(N, T[:, i], n) for i in range(3)]; return X, N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9), T, np.array(S_)
def pack(who, name, poses, people, tassels=False, clasp=None, rect='apron', tile=(3.2, 2.0)):
    """poses = {pose: (sheet, state)} → people/laps/<who>_<name>.laps, tied to the wearer's own bones as they stand in that pose"""
    import person as P, shade as SH, lap as L; meta, _ = SH.read(f'{people}/{who}_m.person'); order = [b[0] for b in meta['bones']]; ix = {b: i for i, b in enumerate(order)}
    for tail, su, sv in (('_c', 2, 1), ('', 3, 2)):
        m = dict(q=P.Q, buf={}, poses={}, over=1); acc = {q: [] for q in ('pos', 'nrm', 'uv', 'bi', 'bw', 'hz', 'open', 'idx')}; n0 = i0 = 0
        for pose, (Y, st) in poses.items():
            d, V, T_, M = st; k = d['k']; f = field(V, T_); at_ = {b: np.array(c) for b, _, c in meta['bones']}; B_ = {b: np.array(q).reshape(4, 4).T for b, q in d['B'].items()}; at = lambda b: B_[b][:3, 3] * 100
            X, N, uv, T = P.sheet(Y, False, su, sv); g = np.stack([f(X + e) - f(X - e) for e in np.eye(3) * 1.2], -1); s_ = np.sign((g * N).sum()); N = N * s_; n_ = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); T = T[:, ::-1] if (n_ * N[T[:, 0]]).sum() < 0 else T; slot = np.full(len(X), 2); tri = lambda x: 1 - np.abs((x % 2) - 1); UV = np.stack([.08 + .84 * tri(uv[:, 0] * tile[0]), .08 + .84 * tri(uv[:, 1] * tile[1])], -1)
            more = []
            if tassels:
                nv, nu = Y.shape[:2]; dv = max(1, int(round(4.5 / (np.linalg.norm(np.diff(Y, axis=0), axis=-1).sum(0).mean() / nv)))); du = max(1, int(round(4.5 / (np.linalg.norm(np.diff(Y, axis=1), axis=-1).sum(1).mean() / nu)))); more += [tassel(f, Y[i, j] + [0, .2, 0], k, 7 * a) for a, (i, j) in enumerate(((dv, du), (nv - 1 - dv, du), (dv, nu - 1 - du), (nv - 1 - dv, nu - 1 - du)))]
            if clasp is not None: more.append(clasp(Y, f, k))
            for Xa, Na, Ta, sa in more: T = np.concatenate([T, Ta + len(X)]); X = np.concatenate([X, Xa]); N = np.concatenate([N, Na]); slot = np.r_[slot, sa]; UV = np.concatenate([UV, np.full((len(Xa), 2), .5)])
            ao, hz = L.shaded(X, N, T, (np.concatenate([V, [[-300, 0, -300], [300, 0, -300], [300, 0, 300], [-300, 0, 300]]]), np.concatenate([T_, np.array([[0, 2, 1], [0, 3, 2]]) + len(V)]))); ao = .38 + .62 * ao; hz = (hz * .8).astype(np.uint8)          # (a deep fold of wool is dark, not a hole)
            seg = lambda a, b: np.linalg.norm(X - (a + np.clip(((X - a) @ (b - a)) / ((b - a) @ (b - a) + 1e-9), 0, 1)[:, None] * (b - a)), axis=1)
            if pose == 'stand':          # below the hips it goes with the skirt's own runners
                y = X[:, 1] / k; a = np.arctan2(X[:, 0], X[:, 2] + 1); up = step(92, 112, y); h = step(58, 95, y); lowr = step(52, 26, y); W_ = [(ix['chest'], up), (ix['hips'], (1 - up) * h)]
                for i in range(8): da = np.abs((a - i * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi) / (np.pi / 4); w = np.clip(1 - da, 0, 1); w = w * w * (3 - 2 * w); W_ += [(ix[f'sk{i}a'], (1 - up) * (1 - h) * (1 - lowr) * w), (ix[f'sk{i}b'], (1 - up) * (1 - h) * lowr * w)]
                bi, bw = P.blend(len(X), W_)
            else:
                pr = [('chest', seg(at('chest'), at('neck')) * .8), ('hips', seg(at('hips'), at('spine')) * 1.05)] + [(a + s, seg(at(a + s), at(b + s))) for s in 'LR' for a, b in (('leg', 'shin'), ('shin', 'foot'))]; w = np.stack([1 / np.maximum(q, 2.) ** 3 for _, q in pr], -1); low = step(9 * k, 2 * k, X[:, 1]) * .85; w = w / w.sum(1)[:, None] * (1 - low)[:, None]; bi, bw = P.blend(len(X), [(ix['root'], low)] + [(ix[b], w[:, i]) for i, (b, _) in enumerate(pr)])
            rc = meta['rects'][rect]; UV = np.stack([.5 + (rc[0] + 3 + UV[:, 0] * (rc[2] - rc[0] - 6)) / P.HALF / 2, (rc[1] + 3 + UV[:, 1] * (rc[3] - rc[1] - 6)) / P.HALF], -1); p4 = np.zeros((len(X), 4), np.int16); p4[:, :3] = np.round(X * P.Q); p4[:, 3] = slot; n4 = np.zeros((len(X), 4), np.int8); n4[:, :3] = np.round(N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9) * 127); wi = np.floor(bw * 255 + .5).astype(int); wi[:, 0] += 255 - wi.sum(1); op = np.zeros((len(X), 4), np.int8); op[:, 3] = np.round(np.clip(1 - ao, 0, 1) * 127)
            for q, a in (('pos', p4), ('nrm', n4), ('uv', np.round(np.clip(UV, 0, 1) * 65535).astype(np.uint16)), ('bi', bi.astype(np.uint8)), ('bw', wi.astype(np.uint8)), ('hz', hz), ('open', op)): acc[q].append(a.ravel())
            acc['idx'].append((T + n0).astype(np.uint16).ravel()); m['poses'][pose] = dict(at=i0, n=int(T.size), bind={b: d['B'][b] for b in order}); n0 += len(X); i0 += T.size
        off, parts = 0, []
        for q, a in acc.items(): a = np.concatenate(a); b = a.tobytes(); m['buf'][q] = [off, int(a.size), a.dtype.name]; b += b'\0' * (-len(b) % 4); parts.append(b); off += len(b)
        m['n'] = n0; p = f'{people}/laps/{who}_{name}{tail}.laps'; os.makedirs(f'{people}/laps', exist_ok=True); SH._write(p, m, b''.join(parts)); print(os.path.basename(p), ' '.join(poses), 'corners', n0, 'triangles', i0 // 3, os.path.getsize(p) // 1024, 'KB')
def draw(parts, d, c, w, W=420, H=460):
    import trimesh; from trimesh.ray.ray_pyembree import RayMeshIntersector
    V = np.concatenate([p[0] for p in parts]); o = np.cumsum([0] + [len(p[0]) for p in parts]); T = np.concatenate([p[1] + o[i] for i, p in enumerate(parts)]); col = np.concatenate([np.full(len(p[1]), i) for i, p in enumerate(parts)]); d = np.array(d, float); d /= np.linalg.norm(d); r = np.cross([0, 1, 0], d); r /= np.linalg.norm(r); u = np.cross(d, r); X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, W), np.linspace(w / 2 * H / W, -w / 2 * H / W, H)); O = np.array(c) + d * 300 + X.reshape(-1, 1) * r + Y.reshape(-1, 1) * u; m = trimesh.Trimesh(V, T, process=False); f = RayMeshIntersector(m).intersects_first(O, np.tile(-d, (len(O), 1))); n = m.face_normals[f]; n = n * np.sign(n @ d)[:, None]; l = .22 + .8 * np.clip(n @ (np.array([.55, .65, .5])), 0, 1); q = np.array([[.62, .42, .34], [.93, .90, .82]])[col[f]] * l[:, None]; q[f < 0] = .16; return (np.clip(q, 0, 1).reshape(H, W, 3) * 255).astype(np.uint8)
if __name__ == '__main__':          # wrap.py <mantle|cloak> <who> <people dir> <folder with states who_pose.json> <pose …>
    what, who, people, states = sys.argv[1:5]; res = {}; from PIL import Image
    for pose in sys.argv[5:]:
        st = state(f'{states}/{who}_{pose}.json'); X, Y = globals()[what](st, pose); res[pose] = (Y, st); nv, nu = X.shape[:2]; G = C.grid(nu, nv, False); Tq = np.concatenate([G[:, [0, 1, 2]], G[:, [0, 2, 3]]]); c = (st[1].min(0) + st[1].max(0)) / 2
        Image.fromarray(np.concatenate([np.concatenate([draw([(st[1], st[2]), (q.reshape(-1, 3), Tq)], d, c, 150 if pose != 'stand' else 210) for d in ((.35, .1, 1), (1, .1, .2), (-.3, .1, -1), (-1, .1, .3))], 1) for q in (X, Y)], 0)).save(f'{states}/{who}_{what}_{pose}.png')
    pack(who, what, res, people, tassels=what == 'mantle', clasp=globals().get(what + '_clasp'), rect='apron' if what == 'mantle' else 'veil')
