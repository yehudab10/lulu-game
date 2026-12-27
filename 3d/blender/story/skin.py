"""From clay to a mesh that can move: rays from inside the head find the skin, rings of points sit exactly on the lids and lips,
everything else is spread by need (dense at the nose, wide on the skull). The same (u, v) of a ray is where that skin lies in the picture."""
import numpy as np
from scipy.spatial import Delaunay, cKDTree
from sdf import *
import head as H

VB = .74                                             # from here on down the rays leave the head and walk down the neck
def rays(u, v):
    """u −π…π round the head (0 = the nose), v 0 = crown … 1 = the root of the neck"""
    u = np.asarray(u, F); v = np.asarray(v, F); fr = .5 + .5 * np.cos(u); lo = -46 - 21 * step(.25, 1., fr)
    a = np.clip(v / VB, 0, 1); b = np.clip((v - VB) / (1 - VB), 0, 1); s = step(0, 1, b)
    el = np.where(v < VB, 90 + (lo - 90) * a, lo + (-4 - lo) * s); el = np.radians(el)
    o = np.stack([0 * v, -2 - 16.6 * b, 1.5 - 3.6 * s], -1); d = np.stack([np.cos(el) * np.sin(u), np.sin(el), np.cos(el) * np.cos(u)], -1)
    return o.astype(F), d.astype(F)
def out(f, u, v, n=90):
    o, d = rays(u, v); t = np.full(len(o), .5, F); live = np.ones(len(o), bool)
    for _ in range(n):
        i = np.nonzero(live)[0]
        if not len(i): break
        q = -f(o[i] + d[i] * t[i, None]); t[i] += q * .75; live[i] = np.abs(q) > .0015
    return o + d * t[:, None]

# where (u, v) lies in the square picture: the face gets most of it
def uv(u, v):
    a = np.abs(u) / np.pi; U = .5 + .5 * np.sign(u) * (1.62 * a - .62 * a ** 1.9) ; b = np.asarray(v); V = np.interp(b, [0, .28, .74, 1], [0, .13, .86, 1.0])
    return np.stack([U, V], -1)
def inv(U, V):
    a = np.linspace(0, 1, 2001); t = np.abs(U - .5) * 2; u = np.sign(U - .5) * np.interp(t, 1.62 * a - .62 * a ** 1.9, a) * np.pi
    return u, np.interp(V, [0, .13, .86, 1.0], [0, .28, .74, 1])

def eye_curve(P, n=20):
    """the opening of her left eye, seen from the front: n points from the inner corner over the top and back"""
    g = {**dict(eyeW=1.0, eyeUp=.60, eyeLo=.40, eyeTilt=.10), **P}; w = 1.52 * g['eyeW']; k = n // 2
    a = np.linspace(0, np.pi, k, endpoint=False); x1 = -np.cos(a); b = np.linspace(0, np.pi, k, endpoint=False); x2 = np.cos(b)
    y1 = g['eyeUp'] * np.sin(a) ** .85 * (1 - .10 * x1); y2 = -g['eyeLo'] * np.sin(b) ** .95 * (1 + .18 * x2)
    x = np.concatenate([x1, x2]) * w; y = np.concatenate([y1, y2]) + g['eyeTilt'] * np.concatenate([x1, x2])
    return np.stack([x, y], -1)

class Skin: pass
def build(P=None, detail=1.0, seed=3):
    f = H.head(P); g = f.P; Pd = {**H.BASE, **(P or {})}; rng = np.random.default_rng(seed); S = Skin(); S.f = f; S.P = Pd
    N = 220; uu, vv = np.meshgrid(np.linspace(0, np.pi, N), np.linspace(.02, 1, N)); G = out(f, uu.ravel(), vv.ravel()); T = cKDTree(G); du = np.pi / (N - 1); dv = .98 / (N - 1)
    def find(p):
        """a point on the skin → its (u, v)"""
        _, i = T.query(p); u, v_ = uu.ravel()[i].copy(), vv.ravel()[i].copy()
        for _ in range(4):
            q = out(f, u, v_); qa = out(f, u + .004, v_); qb = out(f, u, v_ + .002); A = (qa - q) / .004; B = (qb - q) / .002; r = p - q
            aa, ab, bb, ra, rb = [(X * Y).sum(1) for X, Y in ((A, A), (A, B), (B, B), (r, A), (r, B))]; det = aa * bb - ab * ab
            u = u + np.clip((ra * bb - rb * ab) / det, -du * 2, du * 2); v_ = v_ + np.clip((rb * aa - ra * ab) / det, -dv * 2, dv * 2)
        return u, v_
    def front(xy, yaw=0.0, c=(0, 0, 0)):
        """from the front onto the skin"""
        fw = v(np.sin(np.radians(yaw)), 0, np.cos(np.radians(yaw))); o = np.stack([xy[:, 0], xy[:, 1], 0 * xy[:, 0]], -1) + fw * 16 + v(*c); d = np.tile(-fw, (len(o), 1)).astype(F)
        t = march(f, o.astype(F), d, 20, 120, .6, .001); return o + d * t[:, None]
    # ---- rings
    E = v(g.eyeX, g.eyeY, g.eyeZ); S.E = E; n = 20; c0 = eye_curve(Pd, n); rings = []
    nrm = np.roll(c0, -1, 0) - np.roll(c0, 1, 0); nrm = np.stack([-nrm[:, 1], nrm[:, 0]], -1); nrm /= np.linalg.norm(nrm, axis=1)[:, None]
    for off in (0, .13, .30, .52, .85):
        q = c0 + nrm * off * np.where(c0[:, :1] * 0 + np.arange(n)[:, None] < n // 2, 1.0, .85); q = front(q, 0, E * v(1, 1, 0)); rings.append(find(q))
    m = 11; mw = g.mouthW * .97; a = np.linspace(0, 1, m); mx = mw * (a * .5 + .5 * np.sin(a * np.pi / 2))          # half a mouth, the middle → the corner
    top = [g.mouthY + .02 + 0 * mx, g.mouthY + .34 * g.lipU * (1 - a ** 2.6), g.mouthY + .70 * g.lipU * (1 - a ** 2.2) - .05 * bump(mx, .25), g.mouthY + 1.12 * (1 - .8 * a ** 2)]
    bot = [g.mouthY - .02 + 0 * mx, g.mouthY - .40 * g.lipL * (1 - a ** 2.4), g.mouthY - .84 * g.lipL * (1 - a ** 2.2), g.mouthY - 1.25 * (1 - .8 * a ** 2)]
    ex = [0, .12, .26, .55]
    mouth = []
    for i in range(4):
        X = mx + ex[i] * a ** 3; mouth.append((find(front(np.stack([X, top[i]], -1))), find(front(np.stack([X, bot[i]], -1)))))
    # ---- everything else
    pts = [np.stack(r, -1) for r in rings]; tag = [np.full(n, 10 + i) for i in range(5)]
    for i, (t, b) in enumerate(mouth): pts += [np.stack(t, -1), np.stack(b, -1)[:-1]]; tag += [np.full(m, 20 + i), np.full(m - 1, 30 + i)]
    K = np.concatenate(pts); KT = np.concatenate(tag); KP = out(f, K[:, 0], K[:, 1]); mid = (KT >= 20) & (np.concatenate([np.ones(5 * n)] + [np.arange(m), np.arange(m - 1)] * 4) == 0); K[mid, 0] = 0
    tipP = v(0, -4.4 + g.noseL, g.noseZ - .6)
    def h(p):
        d = np.minimum(length(p - tipP) - 1.2, np.minimum(length(p - E) - 1.9, length(p - v(0, g.mouthY, g.mouthZ)) - 2.3)); d = np.maximum(d, 0)
        return (.46 + .165 * d) * (1 + .25 * (p[:, 1] < -12)) / detail
    op = c0; 
    ringP = KP; keep = [ringP]; kuv = [K]; kt = [KT]
    def accept(cu, cv, mult=1.0):
        P_ = out(f, cu, cv); hh = h(P_) * mult; acc = np.concatenate(keep); ah = np.concatenate([h(ringP) * .0 + .30 / detail] + [h(k) for k in keep[1:]]); got = []
        for i in range(len(P_)):
            r = P_[i]; dd = np.linalg.norm(acc - r, axis=1); lim = np.minimum(hh[i], np.maximum(ah, hh[i] * .62))
            if (dd > lim).all(): acc = np.concatenate([acc, r[None]]); ah = np.append(ah, hh[i]); got.append(i)
        keep.append(P_[got]); kuv.append(np.stack([cu[got], cv[got]], -1)); kt.append(np.zeros(len(got)))
    lv = np.linspace(.035, 1, 1400); lp = out(f, 0 * lv, lv); q = (np.abs(lp[:, 1] - g.mouthY) > .9) | (lp[:, 2] < 5); accept(0 * lv[q], lv[q]); accept(0 * lv + np.pi, lv)                    # the middle line, front and back
    bu = np.linspace(.12, np.pi - .12, 13); keep.append(out(f, bu, 0 * bu + 1)); kuv.append(np.stack([bu, 0 * bu + 1], -1)); kt.append(np.zeros(13))
    cu, cv = rng.uniform(.03, np.pi - .03, 26000), rng.uniform(.02, .985, 26000); cp = out(f, cu, cv)
    # nothing inside the openings
    q = cp - E; ins = (np.abs(q[:, 0]) < 1.8) & (np.abs(q[:, 1]) < .9) & (cp[:, 2] > 5); inm = (cp[:, 0] < g.mouthW + .3) & (np.abs(cp[:, 1] - g.mouthY) < .95) & (cp[:, 2] > 5); ok = ~(ins | inm) & (np.sin(cu) * length(cp * v(1, 0, 1)) > .22)
    accept(cu[ok], cv[ok])
    keep.append(out(f, np.zeros(1), np.zeros(1) + .001)); kuv.append(np.array([[0, .001]])); kt.append(np.zeros(1))
    X = np.concatenate(keep); UV = np.concatenate(kuv); TG = np.concatenate(kt).astype(int)
    # ---- triangles, on the sphere of the rays rolled out flat
    V2 = UV[:, 1].copy()                                                                                   # (the lips are held apart while the triangles are drawn)
    for t0 in (20, 30): a0, a1 = np.nonzero(TG == t0)[0], np.nonzero(TG == t0 + 1)[0]; V2[a0] += .45 * (UV[a1, 1] - UV[a0, 1]) * (np.arange(len(a0)) < m - 1)
    el = np.where(V2 < VB, np.interp(V2, [0, VB], [90, -50]), np.interp(V2, [VB, 1], [-50, -76])); ro = np.tan(np.radians(90 - el) / 2); Q = np.stack([ro * np.sin(UV[:, 0]), ro * np.cos(UV[:, 0])], -1)
    tri = Delaunay(Q).simplices; c = Q[tri].mean(1); A, B, C = Q[tri[:, 0]], Q[tri[:, 1]], Q[tri[:, 2]]; area = np.abs((B - A)[:, 0] * (C - A)[:, 1] - (B - A)[:, 1] * (C - A)[:, 0]); tri = tri[area > 1e-7]
    t = TG[tri]; allin = lambda lo: (t == lo).all(1); eye = allin(10); lip = ((t == 20) | (t == 30)).all(1); tri = tri[~(eye | lip)]
    A, B, C = X[tri[:, 0]], X[tri[:, 1]], X[tri[:, 2]]; nn = np.cross(B - A, C - A); o, _ = rays(*UV[tri].mean(1).T); flip = ((nn * (A - o)).sum(1) < 0); tri[flip] = tri[flip][:, ::-1]
    # ---- the edge of the lids and lips goes in
    def strip(ids, inner_pos, closed, tagv, uvs=None):
        nonlocal X, UV, TG, tri
        b = len(X); k = len(ids); X = np.concatenate([X, inner_pos.astype(F)]); UV = np.concatenate([UV, UV[ids] if uvs is None else uvs]); TG = np.concatenate([TG, np.full(k, tagv)]); new = []
        for i in range(k if closed else k - 1): j = (i + 1) % k; new += [[ids[i], ids[j], b + j], [ids[i], b + j, b + i]]
        return np.arange(b, b + k), np.array(new)
    ie = np.nonzero(TG == 10)[0]; p = X[ie]; q = p - E; L = length(q)[:, None]; inn = E + q / L * np.minimum(L - .10, g.eyeR + .03); inn[:, 2] -= .02
    r1, tr = strip(ie, inn, True, 15); tri = np.concatenate([tri, tr[:, ::-1]]); S.fliplid = None
    for lo, sg in ((20, 1), (30, -1)):
        ids = np.nonzero(TG == lo)[0]; ids = ids if lo == 20 else np.append(ids, np.nonzero(TG == 20)[0][-1]); p = X[ids].copy(); p1 = p + v(0, sg * .02, -.35); p2 = p1 + v(0, sg * .30, -.55); r, tr = strip(ids, p1, False, lo + 4); tri = np.concatenate([tri, tr if sg < 0 else tr[:, ::-1]]); r2, tr = strip(r, p2, False, lo + 5); tri = np.concatenate([tri, tr if sg < 0 else tr[:, ::-1]])
    # ---- the other half
    n0 = len(X); onmid = (np.abs(np.sin(UV[:, 0])) < 1e-4) & (np.abs(UV[:, 0]) < 1.5) | (UV[:, 1] < .002); X[np.abs(np.sin(UV[:, 0])) < 1e-4, 0] = 0
    ren = np.where(onmid, np.arange(n0), n0 + np.cumsum(~onmid) - 1); X2 = X[~onmid] * v(-1, 1, 1); UV2 = UV[~onmid] * np.array([-1, 1]); S.X = np.concatenate([X, X2]); S.UV = np.concatenate([UV, UV2]); S.TG = np.concatenate([TG, TG[~onmid]]); S.left = np.concatenate([np.ones(n0, bool), np.zeros(len(X2), bool)])
    S.tri = np.concatenate([tri, ren[tri][:, ::-1]]); S.mirror = np.concatenate([ren, np.nonzero(~onmid)[0]])
    S.N = normals(S); return S

def meshn(X, tri):
    A, B, C = X[tri[:, 0]], X[tri[:, 1]], X[tri[:, 2]]; n = np.cross(B - A, C - A); N = np.zeros_like(X)
    for k in range(3): np.add.at(N, tri[:, k], n)
    return N / np.maximum(length(N.astype(F)), 1e-9)[:, None]
def normals(S):
    N = grad(S.f, S.X.astype(F), .05); inner = np.isin(S.TG, (15, 24, 25, 34, 35)); M = meshn(S.X, S.tri); N[inner] = M[inner]
    rim = np.isin(S.TG, (10,)); N[rim] = N[rim] * .7 + M[rim] * .3; return N / length(N)[:, None]

if __name__ == '__main__':
    import time; t = time.time(); S = build(); print(len(S.X), len(S.tri), time.time() - t)
    # does every ring edge exist, is the mesh closed where it should be?
    e = np.sort(np.concatenate([S.tri[:, [0, 1]], S.tri[:, [1, 2]], S.tri[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); print('edges by use', np.bincount(c)); b = u[c == 1]; print('open edges by tag', np.unique(S.TG[b[:, 0]], return_counts=True), 'y', S.X[b[:, 0]][S.TG[b[:, 0]] == 0][:, 1].round(1)[:20])
