"""Hands on the measured base (MakeHuman's mesh, joints and weights, CC0: base/CREDITS.md). Same words as hand.py: her left one, wrist at 0,0,0, fingers down, thumb to the front, palm to her body (−x), cm."""
import json, numpy as np, bpy, cloth as C, mh
from functools import lru_cache
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, distance_transform_edt
from mathutils.bvhtree import BVHTree
from mathutils import Vector
F = np.float32; NAME = {'thumb': 1, 'index': 2, 'middle': 3, 'ring': 4, 'little': 5}; REST = dict(index=(3, 5, 3), middle=(3, 6, 4), ring=(4, 7, 4), little=(6, 8, 5)); CLOSE = dict(index=1., middle=2., ring=7., little=11.)
@lru_cache(None)
def weights():
    W = json.load(open(mh.MH + '/rigs/default_weights.mhw'))['weights']; n = len(mh.base().V); g = lambda *k: sum((np.bincount([int(i) for i, _ in W[q + '.L']], [w for _, w in W[q + '.L']], n) for q in k), np.zeros(n))
    R = {'fore': g('lowerarm01', 'lowerarm02'), 'hand': g('wrist', 'metacarpal1', 'metacarpal2', 'metacarpal3', 'metacarpal4')}
    for f, i in NAME.items():
        for j in (1, 2, 3): R[f + str(j)] = g(f'finger{i}-{j}')
    return R
class Hand: pass
def hand(m, k=1.0, wide=1.0):
    """m = the same words as a head's shape (age, sex, weight …), k = size (1 = 18 cm from wrist to fingertip)"""
    B, X, W = mh.base(), mh.shape(m), weights(); at = lambda g: X[np.unique(B.F[B.G == g])].mean(0); J = {f: np.array([at(f'joint-l-finger-{i}-{j}') for j in (1, 2, 3, 4)]) for f, i in NAME.items()}; w0 = at('joint-l-hand')
    y = w0 - J['middle'][0]; y /= np.linalg.norm(y); z = J['index'][0] - J['little'][0]; z -= y * (z @ y); z /= np.linalg.norm(z); x = np.cross(y, z); R = np.stack([x, y, z]); L_ = np.linalg.norm(J['middle'][0] - w0) + np.linalg.norm(np.diff(J['middle'], axis=0), axis=1).sum(); s = 18.1 * k / L_; to = lambda P: (P - w0) @ R.T * s * np.array([wide, 1, wide]); X = to(X); J = {f: to(q) for f, q in J.items()}
    tot = sum(W.values()); fv = tot[B.F].min(1) > .6; c = X[B.F].mean(1); fq = B.F[(B.G == 'body') & fv & (c[:, 1] < 3.0 * k) & (np.abs(c[:, 0]) < 9) & (np.abs(c[:, 2]) < 14)]
    for f, a in REST.items():                                                    # a hand at rest isn't flat
        for j in (0, 1, 2):
            t = -np.radians(a[j]) ; cs, sn = np.cos(t), np.sin(t); Q = np.array([[cs, -sn, 0], [sn, cs, 0], [0, 0, 1.]]); w = sum(W[f + str(i)] for i in range(j + 1, 4))[:, None]; p = J[f][j].copy(); X = X * (1 - w) + (p + (X - p) @ Q.T) * w; J[f][j + 1:] = p + (J[f][j + 1:] - p) @ Q.T
    for f, a in CLOSE.items():                                                   # nor are its fingers spread
        t = -np.radians(a); cs, sn = np.cos(t), np.sin(t); Q = np.array([[1., 0, 0], [0, cs, -sn], [0, sn, cs]]); w = sum(W[f + str(i)] for i in (1, 2, 3))[:, None]; p = J[f][0].copy(); X = X * (1 - w) + (p + (X - p) @ Q.T) * w; J[f][1:] = p + (J[f][1:] - p) @ Q.T
    us, inv = np.unique(fq, return_inverse=True); q = inv.reshape(-1, 4); C.reset(); o = C.obj('h', X[us], q); md = o.modifiers.new('s', 'SUBSURF'); md.levels = 2; md.subdivision_type = 'CATMULL_CLARK'; me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); H = Hand(); H.X = np.array([v.co for v in me.vertices]); H.T = np.array([list(t.vertices) for t in me.loop_triangles]); H.J = J; H.k = k
    n = np.cross(H.X[H.T[:, 1]] - H.X[H.T[:, 0]], H.X[H.T[:, 2]] - H.X[H.T[:, 0]]); N = np.zeros_like(H.X); [np.add.at(N, H.T[:, i], n) for i in range(3)]; H.N = N / np.linalg.norm(N, axis=1)[:, None]
    d, ii = cKDTree(X[us]).query(H.X, k=4); wt = 1 / (d + .05) ** 2; wt /= wt.sum(1)[:, None]; H.W = {b: (W[b][us][ii] * wt).sum(1) for b in W}; H.bv = BVHTree.FromPolygons(H.X.tolist(), H.T.tolist())
    sg = np.sign(sum(np.einsum('ij,ij->i', H.X - H.X.mean(0), H.N))); H.N *= sg if sg else 1; H.X = H.X + H.N * .05 * k; H.bv = BVHTree.FromPolygons(H.X.tolist(), H.T.tolist()); return H
def light(H, tris):
    """→ corners, triangles, which way, weights (by bone name: fore hand index1 index2 …)"""
    C.reset(); o = C.obj('h', H.X, H.T); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1., tris / len(H.T)); d.use_collapse_triangulate = True; me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); X = np.array([v.co for v in me.vertices]); T = np.array([list(t.vertices) for t in me.loop_triangles]); d_, i = cKDTree(H.X).query(X, k=3); w = 1 / (d_ + .02); w /= w.sum(1)[:, None]; N = (H.N[i] * w[..., None]).sum(1); N /= np.linalg.norm(N, axis=1)[:, None]
    n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); T = T if (n * N[T[:, 0]]).sum() > 0 else T[:, ::-1]; g = lambda b: (H.W[b][i] * w).sum(1); out = {'fore': g('fore'), 'hand': g('hand')}
    for f in NAME: out[f + '1'] = g(f + '1'); out[f + '2'] = g(f + '2') + g(f + '3')
    return X, T, N, out
def paint(H, hh, ww, skin, red, rng, years=0., scar=False):
    """back of the hand (left half) and palm (right half), seen straight on: color + how open. The same planes person.py lays the picture on: z −6…8, y 2.6…−18.4 (× k)"""
    k = H.k; col = np.zeros((hh, ww, 3), F); ao = np.ones((hh, ww), F); hw = ww // 2; g = np.arange(40) + .5; ph = np.arccos(1 - g / 40); th = np.pi * (1 + 5 ** .5) * g; hemi = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], -1); tips = {f: q[3] for f, q in H.J.items()}
    for side, sx in ((0, 1), (1, -1)):
        hit = np.zeros((hh, hw), bool); P = np.zeros((hh, hw, 3)); N = np.zeros((hh, hw, 3)); A = np.ones((hh, hw))
        for r in range(hh):
            for c in range(hw):
                z_, y_ = ((c + .5) / hw * 14 - 6) * k, (2.6 - (r + .5) / hh * 21) * k; h = H.bv.ray_cast(Vector((9. * sx, y_, z_)), Vector((-sx, 0, 0)), 20)
                if h[0] is None: continue
                n = np.array(h[1]); n *= np.sign(n[0] * sx) or 1; hit[r, c] = True; P[r, c] = h[0]; N[r, c] = n
        a = np.abs(N[..., :1]) < .9
        for r, c in np.argwhere(hit)[::1]:
            if (r + c) % 2: continue
            n = N[r, c]; t = np.cross(n, [0, .3, 1.]); t /= np.linalg.norm(t); b = np.cross(n, t); D = hemi[::2] @ np.stack([t, b, n]); A[r, c] = np.mean([H.bv.ray_cast(Vector(P[r, c] + n * .06), Vector(d), 2.2 * k)[0] is None for d in D])
        yy, xx = np.indices((hh, hw)); done = hit & ((yy + xx) % 2 == 0); idx = distance_transform_edt(~done, return_distances=False, return_indices=True); A = gaussian_filter(A[tuple(idx)], .7 * hh / 264); fi = distance_transform_edt(~hit, return_distances=False, return_indices=True); P, N = P[tuple(fi)], N[tuple(fi)]
        cav = np.clip((gaussian_filter(P[..., 0] * sx, 2.2 * hh / 264) - P[..., 0] * sx) / .05 / k, -1, 1); C_ = np.tile(np.asarray(skin, F) * (.98 if side == 0 else 1.05), (hh, hw, 1)); m = lambda c, a: C_.__iadd__((np.asarray(c, F) - C_) * np.clip(a, 0, 1)[..., None])
        near = lambda p, r: np.exp(-(np.linalg.norm(P - p, axis=-1) / (r * k)) ** 2)
        for f, q in H.J.items():
            for j, r_ in ((0, .95), (1, .62), (2, .5)): m(np.asarray(red) * (1.0 if side == 0 else 1.05), (.34 if side == 0 else .16) * near(q[j], r_ * 1.35))
            m(np.asarray(red) * 1.08, .42 * near(q[3], .9))
        if side: m(np.asarray(red), .20 * near(np.array([-1., -4., 2.2]) * k, 2.2)); m(np.asarray(red), .16 * near(np.array([-1., -5., -2.2]) * k, 2.2))
        m(np.asarray(red) * .55, .55 * np.clip(cav, 0, 1) * (1 + .6 * years)); m(np.asarray(skin) * 1.12, .25 * np.clip(-cav, 0, 1))
        if years: m(np.asarray(skin) * [.72, .66, .62], .30 * years * np.clip(gaussian_filter(rng.normal(0, 1, (hh, hw)), 2.5) * 6 - .6, 0, 1))
        if side == 0:                                                              # the nails: on the back of the last joint, a little paler, a thin dark line round them
            for f, q in H.J.items():
                t = q[3] - q[2]; ln = np.linalg.norm(t); t /= ln; n0 = np.array([1., 0, 0]) if f != 'thumb' else np.array([.80, .0, .60]); n0 = n0 - t * (n0 @ t); n0 /= np.linalg.norm(n0); b = np.cross(t, n0); D = P - (q[2] + t * ln * (.60 if f != 'thumb' else .68)); u, v_, w_ = D @ b, D @ t, D @ n0; R = {'thumb': .62, 'little': .40}.get(f, .50) * k; e = np.maximum(np.abs(u) / R, 0) ** 2.6 + np.abs(v_ / (R * 1.45)) ** 2.6; on = (w_ > .08) * (np.abs(N @ n0) > .45); m(np.array([.86, .66, .57]) * (np.mean(skin) / .55), .80 * on * np.clip((1.02 - e) * 5, 0, 1)); m(np.asarray(red) * .5, .60 * on * np.exp(-((e - 1.08) / .16) ** 2))
            if scar: q = H.J['thumb']; p = q[1] * .45 + q[2] * .55 + np.array([.5, 0, .3]) * k; D = P - p; m(np.array([.86, .66, .60]) * (np.mean(skin) / .55), .8 * np.exp(-((D[..., 1] * .75 + D[..., 2] * .66) / (.10 * k)) ** 2) * (np.linalg.norm(D, axis=-1) < 1.05 * k))
        col[:, side * hw:side * hw + hw] = C_; ao[:, side * hw:side * hw + hw] = A
    return col, ao
