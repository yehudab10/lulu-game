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
def hand(m, k=1.0, wide=1.0, reach=0.0):
    """m = the same words as a head's shape (age, sex, weight …), k = size (1 = 18 cm from wrist to fingertip), reach = cm of bare forearm above the wrist (short sleeves)"""
    B, X, W = mh.base(), mh.shape(m), weights(); at = lambda g: X[np.unique(B.F[B.G == g])].mean(0); J = {f: np.array([at(f'joint-l-finger-{i}-{j}') for j in (1, 2, 3, 4)]) for f, i in NAME.items()}; w0 = at('joint-l-hand')
    y = w0 - J['middle'][0]; y /= np.linalg.norm(y); z = J['index'][0] - J['little'][0]; z -= y * (z @ y); z /= np.linalg.norm(z); x = np.cross(y, z); R = np.stack([x, y, z]); L_ = np.linalg.norm(J['middle'][0] - w0) + np.linalg.norm(np.diff(J['middle'], axis=0), axis=1).sum(); s = 18.1 * k / L_; to = lambda P: (P - w0) @ R.T * s * np.array([wide, 1, wide]); X = to(X); J = {f: to(q) for f, q in J.items()}
    tot = sum(W.values()); fv = tot[B.F].min(1) > .6; c = X[B.F].mean(1); fq = B.F[(B.G == 'body') & fv & (c[:, 1] < (reach + 1.5 if reach else 3.0) * k) & (np.abs(c[:, 0]) < 9) & (np.abs(c[:, 2]) < 14)]
    tot = sum(W.values())
    if reach:                                                                    # the forearm in one line with the hand, as the bones are
        el = at('joint-l-elbow'); d = el / np.linalg.norm(el); y1 = np.array([0, 1., 0]); ax = np.cross(d, y1); sn = np.linalg.norm(ax); ax /= sn + 1e-9; a_ = np.arctan2(sn, d @ y1); w = np.clip(W['fore'] / np.maximum(tot, 1e-6), 0, 1)[:, None]; c_, s_ = np.cos(a_), np.sin(a_); X = X * (1 - w) + (X * c_ + np.cross(ax, X) * s_ + ax * (X @ ax)[:, None] * (1 - c_)) * w
    for f, a in REST.items():                                                    # a hand at rest isn't flat
        for j in (0, 1, 2):
            t = -np.radians(a[j]) ; cs, sn = np.cos(t), np.sin(t); Q = np.array([[cs, -sn, 0], [sn, cs, 0], [0, 0, 1.]]); w = sum(W[f + str(i)] for i in range(j + 1, 4))[:, None]; p = J[f][j].copy(); X = X * (1 - w) + (p + (X - p) @ Q.T) * w; J[f][j + 1:] = p + (J[f][j + 1:] - p) @ Q.T
    for f, a in CLOSE.items():                                                   # nor are its fingers spread
        t = -np.radians(a); cs, sn = np.cos(t), np.sin(t); Q = np.array([[1., 0, 0], [0, cs, -sn], [0, sn, cs]]); w = sum(W[f + str(i)] for i in (1, 2, 3))[:, None]; p = J[f][0].copy(); X = X * (1 - w) + (p + (X - p) @ Q.T) * w; J[f][1:] = p + (J[f][1:] - p) @ Q.T
    us, inv = np.unique(fq, return_inverse=True); q = inv.reshape(-1, 4); C.reset(); o = C.obj('h', X[us], q); md = o.modifiers.new('s', 'SUBSURF'); md.levels = 2; md.subdivision_type = 'CATMULL_CLARK'; me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); H = Hand(); H.X = np.array([v.co for v in me.vertices]); H.T = np.array([list(t.vertices) for t in me.loop_triangles]); H.J = J; H.k = k; H.top = (reach + 1.5) if reach else 2.6
    n = np.cross(H.X[H.T[:, 1]] - H.X[H.T[:, 0]], H.X[H.T[:, 2]] - H.X[H.T[:, 0]]); N = np.zeros_like(H.X); [np.add.at(N, H.T[:, i], n) for i in range(3)]; H.N = N / np.linalg.norm(N, axis=1)[:, None]
    d, ii = cKDTree(X[us]).query(H.X, k=4); wt = 1 / (d + .05) ** 2; wt /= wt.sum(1)[:, None]; H.W = {b: (W[b][us][ii] * wt).sum(1) for b in W}; H.bv = BVHTree.FromPolygons(H.X.tolist(), H.T.tolist())
    sg = np.sign(sum(np.einsum('ij,ij->i', H.X - H.X.mean(0), H.N))); H.N *= sg if sg else 1; H.X = H.X + H.N * .05 * k; H.bv = BVHTree.FromPolygons(H.X.tolist(), H.T.tolist()); return H
def foot(m, J, k=1.0, up=36.0):
    """a bare foot and the shin above it, standing where the figure's own ankle is (her left). → like a Hand: X, T, N, W = foot / shin"""
    B, X = mh.base(), mh.shape(m); W_ = json.load(open(mh.MH + '/rigs/default_weights.mhw'))['weights']; n = len(B.V); g = lambda f: sum((np.bincount([int(i) for i, _ in v], [w for _, w in v], n) for q, v in W_.items() if q.endswith('.L') and f(q)), np.zeros(n)); wf, ws = g(lambda q: q.startswith(('foot', 'toe'))), g(lambda q: q.startswith('lowerleg')); at = lambda q: X[np.unique(B.F[B.G == q])].mean(0); an, kn = at('joint-l-ankle'), at('joint-l-knee')
    fv = (wf + ws)[B.F].min(1) > .5; fq = B.F[(B.G == 'body') & fv]; lo = X[np.unique(fq), 1].min(); s = J['ankle'][1] / (an[1] - lo); X = (X - [an[0], lo, an[2]]) * s; h = np.clip((X[:, 1] - J['ankle'][1]) / (J['knee'][1] - J['ankle'][1]), 0, 1.2); ks = (kn - [an[0], lo, an[2]]) * s; X[:, 1] = np.where(X[:, 1] > J['ankle'][1], J['ankle'][1] + (X[:, 1] - J['ankle'][1]) * (J['knee'][1] - J['ankle'][1]) / (ks[1] - J['ankle'][1]), X[:, 1]); X[:, 0] += J['ankle'][0] + h * (J['knee'][0] - J['ankle'][0] - ks[0]); X[:, 2] += J['ankle'][2] + h * (J['knee'][2] - J['ankle'][2] - ks[2]); fq = fq[X[fq, 1].mean(1) < up * k]
    us, inv = np.unique(fq, return_inverse=True); C.reset(); o = C.obj('h', X[us], inv.reshape(-1, 4)); md = o.modifiers.new('s', 'SUBSURF'); md.levels = 2; me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); H = Hand(); H.X = np.array([v.co for v in me.vertices]); H.T = np.array([list(t.vertices) for t in me.loop_triangles]); H.k = k; nn = np.cross(H.X[H.T[:, 1]] - H.X[H.T[:, 0]], H.X[H.T[:, 2]] - H.X[H.T[:, 0]]); N = np.zeros_like(H.X); [np.add.at(N, H.T[:, i], nn) for i in range(3)]; H.N = N / np.linalg.norm(N, axis=1)[:, None]; H.N *= np.sign(np.einsum('ij,ij->i', H.X - H.X.mean(0) * [1, 1, 0], H.N).sum()) or 1
    if up >= 40:                                                                  # up to the knee: closed there with a round cap, a knee and not a pipe
        E = np.sort(np.concatenate([H.T[:, [0, 1]], H.T[:, [1, 2]], H.T[:, [2, 0]]]), 1); u_, c_ = np.unique(E, axis=0, return_counts=True); rim = np.unique(u_[c_ == 1]); rim = rim[H.X[rim, 1] > .7 * up * k]; c0 = H.X[rim].mean(0); r0 = np.linalg.norm(H.X[rim] - c0, axis=1).mean(); a_ = np.argsort(np.arctan2(H.X[rim, 0] - c0[0], H.X[rim, 2] - c0[2])); rim = rim[a_]; n0 = len(H.X); m_ = len(rim); X2 = [c0 + (H.X[rim] - c0) * [.82, 1, .82] + [0, r0 * .42, 0], (c0 + [0, r0 * .72, 0])[None]]; T2 = []
        for i in range(m_): j = (i + 1) % m_; T2 += [[rim[i], rim[j], n0 + j], [rim[i], n0 + j, n0 + i], [n0 + i, n0 + j, n0 + m_]]
        o_ = lambda P: (P - c0) / np.maximum(np.linalg.norm(P - c0, axis=1), 1e-6)[:, None]; H.N = np.concatenate([H.N, *[o_(q - [0, 0, 0]) for q in X2]]); H.X = np.concatenate([H.X, *X2]); H.T = np.concatenate([H.T, T2])
    w = np.clip((H.X[:, 1] - J['ankle'][1] + 1.5 * k) / (3.5 * k), 0, 1); H.W = {'foot': 1 - w, 'shin': w}; H.bv = BVHTree.FromPolygons(H.X.tolist(), H.T.tolist()); return H
def lightfoot(H, tris):
    C.reset(); o = C.obj('h', H.X, H.T); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1., tris / len(H.T)); d.use_collapse_triangulate = True; me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); X = np.array([v.co for v in me.vertices]); T = np.array([list(t.vertices) for t in me.loop_triangles]); d_, i = cKDTree(H.X).query(X, k=3); w = 1 / (d_ + .02); w /= w.sum(1)[:, None]; N = (H.N[i] * w[..., None]).sum(1); N /= np.linalg.norm(N, axis=1)[:, None]; nn = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); T = T if (nn * N[T[:, 0]]).sum() > 0 else T[:, ::-1]; return X, T, N, {b: (H.W[b][i] * w).sum(1) for b in H.W}
def footuv(X, N, lo, hi):
    """seen from above (left half: the foot) and rolled out round the shin (right half)"""
    top = N[:, 1] > .25; u = (X[:, 0] - lo[0]) / (hi[0] - lo[0]); v = 1 - (X[:, 2] - lo[2]) / (hi[2] - lo[2]); a = np.arctan2(X[:, 0] - (lo[0] + hi[0]) / 2, X[:, 2] + 2.2) / (2 * np.pi) + .5; h = 1 - (X[:, 1] - lo[1]) / (hi[1] - lo[1]); return u, v, a, h
def paintfoot(H, hh, ww, skin, red, rng, years=0., dust=.4):
    """color by where it is on the foot: redder at toes, heel and ankle bone, dusty from the ground up, nails"""
    k = H.k; lo, hi = H.X.min(0), H.X.max(0); hw = ww // 2; X, N = H.X, H.N; u, v, a, h = footuv(X, N, lo, hi); out = np.zeros((hh, ww, 3), F); ao = np.ones((hh, ww), F); tr1 = cKDTree(np.stack([u * hw, v * hh], -1)[N[:, 1] > .1]); s1 = np.nonzero(N[:, 1] > .1)[0]; tr2 = cKDTree(np.stack([a * hw, h * hh], -1)); yy, xx = np.meshgrid(np.arange(hh) + .5, np.arange(hw) + .5, indexing='ij'); P1 = X[s1[tr1.query(np.stack([xx, yy], -1).reshape(-1, 2), workers=4)[1]]].reshape(hh, hw, 3); P2 = X[tr2.query(np.stack([xx, yy], -1).reshape(-1, 2), workers=4)[1]].reshape(hh, hw, 3); toe = hi[2]
    for side, P in ((0, P1), (1, P2)):
        C_ = np.tile(np.asarray(skin, F), (hh, hw, 1)); m = lambda c, q: C_.__iadd__((np.asarray(c, F) - C_) * np.clip(q, 0, 1)[..., None]); m(red, .40 * np.exp(-((P[..., 2] - toe) / (2.6 * k)) ** 2)); m(red, .30 * np.exp(-((P[..., 1] - 1.5 * k) / (2 * k)) ** 2) * (P[..., 2] < lo[2] + 5 * k)); m(np.asarray(skin) * [.70, .62, .56], .28 * years * np.clip(gaussian_filter(rng.normal(0, 1, (hh, hw)), 2.5) * 6 - .5, 0, 1)); g = gaussian_filter(rng.normal(0, 1, (hh, hw)), 6) * 9; m([.58, .47, .34], dust * np.clip(1.1 - P[..., 1] / (9 * k) + .35 * g, 0, 1) * .8); out[:, side * hw:side * hw + hw] = C_
    return out, ao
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
                z_, y_ = ((c + .5) / hw * 14 - 6) * k, (H.top - (r + .5) / hh * (18.4 + H.top)) * k; h = H.bv.ray_cast(Vector((9. * sx, y_, z_)), Vector((-sx, 0, 0)), 20)
                if h[0] is None: continue
                n = np.array(h[1]); n *= np.sign(n[0] * sx) or 1; hit[r, c] = True; P[r, c] = h[0]; N[r, c] = n
        a = np.abs(N[..., :1]) < .9
        for r, c in np.argwhere(hit)[::1]:
            if (r + c) % 2: continue
            n = N[r, c]; t = np.cross(n, [0, .3, 1.]); t /= np.linalg.norm(t); b = np.cross(n, t); D = hemi[::2] @ np.stack([t, b, n]); A[r, c] = np.mean([H.bv.ray_cast(Vector(P[r, c] + n * .06), Vector(d), 2.2 * k)[0] is None for d in D])
        yy, xx = np.indices((hh, hw)); done = hit & ((yy + xx) % 2 == 0); idx = distance_transform_edt(~done, return_distances=False, return_indices=True); A = gaussian_filter(A[tuple(idx)], .7 * hh / 264); fi = distance_transform_edt(~hit, return_distances=False, return_indices=True); P, N = P[tuple(fi)], N[tuple(fi)]
        cav = np.clip((gaussian_filter(P[..., 0] * sx, 2.2 * hh / 264) - P[..., 0] * sx) / .05 / k, -1, 1); cav *= np.clip((distance_transform_edt(hit) - 1.5 * hh / 264) / (4 * hh / 264), 0, 1); C_ = np.tile(np.asarray(skin, F) * (.98 if side == 0 else 1.05), (hh, hw, 1)); m = lambda c, a: C_.__iadd__((np.asarray(c, F) - C_) * np.clip(a, 0, 1)[..., None])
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
