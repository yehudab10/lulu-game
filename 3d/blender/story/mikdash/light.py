"""Light that lies still: for every corner of a mesh how much of the sky it sees and what the sunlit stones around throw on it. numba, no other tools.
bake(P, N, T, albedo per triangle, sun direction, sun color, sky(d) as two colors, rays) -> [n, 3] light, linear"""
import numpy as np, math
from numba import njit, prange
@njit(cache=True)
def _build(lo, hi, cen, idx, nodes, blo, bhi):
    stack = [(0, 0, len(idx))]; nn = 1
    while stack:
        n, a, b = stack.pop(); l = np.full(3, 1e30); h = np.full(3, -1e30); cl = np.full(3, 1e30); ch = np.full(3, -1e30)
        for i in range(a, b):
            t = idx[i]
            for k in range(3): l[k] = min(l[k], lo[t, k]); h[k] = max(h[k], hi[t, k]); cl[k] = min(cl[k], cen[t, k]); ch[k] = max(ch[k], cen[t, k])
        blo[n] = l; bhi[n] = h
        if b - a <= 4: nodes[n, 0] = -1; nodes[n, 1] = a; nodes[n, 2] = b; continue
        ax = 0
        for k in range(1, 3):
            if ch[k] - cl[k] > ch[ax] - cl[ax]: ax = k
        sub = idx[a:b].copy(); o = np.argsort(cen[sub, ax]); idx[a:b] = sub[o]; m = (a + b) // 2; nodes[n, 0] = nn; nodes[n, 1] = nn + 1; stack.append((nn, a, m)); stack.append((nn + 1, m, b)); nn += 2
    return nn
@njit(cache=True)
def _hit(o, d, tmax, V0, E1, E2, idx, nodes, blo, bhi, anyhit):
    st = np.empty(64, np.int64); sp = 0; st[0] = 0; sp = 1; best = tmax; who = -1; iv = np.empty(3)
    for k in range(3): iv[k] = 1. / d[k] if abs(d[k]) > 1e-12 else 1e12
    while sp:
        sp -= 1; n = st[sp]; t0 = 1e-4; t1 = best
        for k in range(3):
            a = (blo[n, k] - o[k]) * iv[k]; b = (bhi[n, k] - o[k]) * iv[k]
            if a > b: a, b = b, a
            if a > t0: t0 = a
            if b < t1: t1 = b
        if t0 > t1: continue
        if nodes[n, 0] >= 0: st[sp] = nodes[n, 0]; st[sp + 1] = nodes[n, 1]; sp += 2; continue
        for i in range(nodes[n, 1], nodes[n, 2]):
            t = idx[i]; e1 = E1[t]; e2 = E2[t]; px = d[1] * e2[2] - d[2] * e2[1]; py = d[2] * e2[0] - d[0] * e2[2]; pz = d[0] * e2[1] - d[1] * e2[0]; det = e1[0] * px + e1[1] * py + e1[2] * pz
            if abs(det) < 1e-12: continue
            f = 1. / det; sx = o[0] - V0[t, 0]; sy = o[1] - V0[t, 1]; sz = o[2] - V0[t, 2]; u = f * (sx * px + sy * py + sz * pz)
            if u < 0 or u > 1: continue
            qx = sy * e1[2] - sz * e1[1]; qy = sz * e1[0] - sx * e1[2]; qz = sx * e1[1] - sy * e1[0]; v = f * (d[0] * qx + d[1] * qy + d[2] * qz)
            if v < 0 or u + v > 1: continue
            w = f * (e2[0] * qx + e2[1] * qy + e2[2] * qz)
            if w > 1e-4 and w < best:
                best = w; who = t
                if anyhit: return best, who
    return best, who
@njit(cache=True)
def _one(p, n, i, V0, E1, E2, FN, alb, idx, nodes, blo, bhi, sun, sunc, up, low, amb, rays, eps):
    a = np.array([1., 0., 0.]) if abs(n[1]) > .9 else np.array([0., 1., 0.]); t = np.cross(a, n); t = t / math.sqrt((t * t).sum()); b = np.cross(n, t); c = np.zeros(3); o = p + n * eps; ph = (i * .7548776662) % 1 * 6.2832
    for r in range(rays):
        z = math.sqrt(1 - (r + .5) / rays); s = math.sqrt(1 - z * z); an = r * 2.399963 + ph; d = t * (math.cos(an) * s) + b * (math.sin(an) * s) + n * z; w, k = _hit(o, d, 400., V0, E1, E2, idx, nodes, blo, bhi, False)
        if k < 0: f = 1 - math.exp(-max(d[1], 0.) * 3.4); c = c + low * (1 - f) + up * f; continue
        fn = FN[k].copy()
        if (fn * d).sum() > 0: fn = -fn
        nd = (fn * sun).sum(); q = o + d * w + fn * eps; e = amb * (1.15 if fn[1] > .5 else .8)
        if nd > 0 and _hit(q, sun, 400., V0, E1, E2, idx, nodes, blo, bhi, True)[1] < 0: e = e + sunc * nd
        c = c + alb[k] * e
    return c / rays
@njit(parallel=True, cache=True)
def _bake(P, N, V0, E1, E2, FN, alb, idx, nodes, blo, bhi, sun, sunc, up, low, amb, rays, eps):
    out = np.zeros((len(P), 3))
    for i in prange(len(P)): out[i] = _one(P[i], N[i], i, V0, E1, E2, FN, alb, idx, nodes, blo, bhi, sun, sunc, up, low, amb, rays, eps)
    return out
def bake(P, N, T, alb, sun, sunc, up, low, rays=128, eps=.02):
    P, N = P.astype(np.float64), N.astype(np.float64); V0, V1, V2 = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; lo, hi = np.minimum(np.minimum(V0, V1), V2), np.maximum(np.maximum(V0, V1), V2); idx = np.arange(len(T)); m = 2 * len(T) + 4; nodes, blo, bhi = np.zeros((m, 3), np.int64), np.zeros((m, 3)), np.zeros((m, 3)); _build(lo, hi, (lo + hi) / 2, idx, nodes, blo, bhi)
    fn = np.cross(V1 - V0, V2 - V0); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-12; sun = np.array(sun, float); sun /= np.linalg.norm(sun); f = lambda a: np.array(a, float)
    return _bake(P, N, V0, V1 - V0, V2 - V0, fn, alb.astype(np.float64), idx, nodes, blo, bhi, sun, f(sunc), f(up), f(low), (f(up) + f(low)) * .42, rays, eps)
