"""HAIR YOU CAN SEE FROM BEHIND: tufts that grow out of the painted scalp, one small bent leaf each, so the outline of a head is hair and not a hood.
Each wears the paint of the place it grows from (the head's own picture), so a gray man's are gray. And the WHITE CLOTH tied at the nape (facts/head-coverings.md: for the sun and the chaff): over the same hair, put on and taken off by person.head()."""
import numpy as np
from scipy.ndimage import gaussian_filter
F = np.float32; step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
unit = lambda q: q / (np.linalg.norm(q, axis=-1, keepdims=True) + 1e-9)
PAINTED = {}          # who → how much hair the painter put where (their head's own picture)
# how somebody's hair is: tufts (close, on a phone, far away) · length, width, how far it stands off (cm) · mess = how little they agree about the way · curl = how much a tip turns back
KIND = dict(short=dict(n=(360, 140, 34), L=2.2, w=.80, lift=.42, mess=.55, curl=.5), curly=dict(n=(400, 160, 36), L=1.65, w=.86, lift=.62, mess=1.3, curl=1.1), tousled=dict(n=(340, 140, 36), L=3.0, w=.84, lift=.72, mess=.75, curl=.55), thin=dict(n=(210, 84, 24), L=2.7, w=.50, lift=.42, mess=.45, curl=.35), wisps=dict(n=(90, 34, 0), L=3.0, w=.26, lift=.55, mess=.55, curl=-.25, edge=1),
    combed=dict(n=(230, 96, 24), L=4.4, w=.78, lift=.09, mess=.10, curl=0., to=(0, -4.6, -7.4)))          # drawn back: long strands that lie close and run to where the braid begins
def tufts(X, N, uv, T, a, k, level, seed=3, kind='short', whorl=(1.1, 9.6, -5.0), deep=None, grows=None, ban=None, ears=None, line=None, **o):
    """X, N, uv, T = the head as it is; a = how much hair grows at each corner (0…1). → X, N, uv, T, root of each corner"""
    p = {**KIND[kind], **o}; n = p['n'][level]
    if not n: return None
    r = np.random.default_rng(seed); A, B, C_ = X[T[:, 0]], X[T[:, 1]], X[T[:, 2]]; m = a[T].mean(1); m = np.where((m > .12) & (m < .75), 1., 0.) * (np.abs((A + B + C_)[:, 0] / 3) > 2.2 * k) if p.get('edge') else np.where(m > .55, 1., 0.); m = m * ~ban[T].any(1) if ban is not None and (p.get('edge') or p.get('to')) else m; ar = np.linalg.norm(np.cross(B - A, C_ - A), axis=1) * m; big = (p['n'][0] / n) ** .33          # (fewer of them are bigger)
    i = r.choice(len(T), n * 12, p=ar / ar.sum()); q = r.uniform(0, 1, (len(i), 2)); f = q.sum(1) > 1; q[f] = 1 - q[f]; w = np.stack([1 - q.sum(1), q[:, 0], q[:, 1]], -1); P = np.einsum('ij,ijk->ik', w, X[T[i]]); pick = [0]; d = np.linalg.norm(P - P[0], axis=1)
    for _ in range(n - 1): j = int(d.argmax()); pick.append(j); d = np.minimum(d, np.linalg.norm(P - P[j], axis=1))          # (evenly, as hair grows)
    P, w, i = P[pick], w[pick], i[pick]; Nn = unit(np.einsum('ij,ijk->ik', w, N[T[i]])); Uv = np.einsum('ij,ijk->ik', w, uv[T[i]])
    if deep is not None and deep.any(): from scipy.spatial import cKDTree; g_ = np.nonzero(deep)[0]; Uv = uv[g_[cKDTree(X[g_]).query(P + r.normal(0, .5, P.shape) * k)[1]]]          # (its paint from where it's surely hair, a little to the side: no two alike)
    W = np.array(whorl) * k; t = P - W; fr = step(-1. * k, 6. * k, P[:, 2])[:, None]; aim = np.array(p.get('to') or (0, 0, 0)) * k * (1 - fr) + np.stack([np.where(P[:, 0] < 0, -9., 9.), np.full(n, 3.4), np.full(n, .5)], -1) * k * fr; t = aim - P if p.get('to') else t + np.array([0, -2.2, 0]) * k * step(3. * k, -2. * k, P[:, 1])[:, None]; t = unit(t - Nn * (t * Nn).sum(1)[:, None]); s = np.cross(Nn, t); an = r.normal(0, p['mess'], n); t = t * np.cos(an)[:, None] + s * np.sin(an)[:, None]; s = np.cross(Nn, t)
    if grows is not None:          # a tip that would lie on bare skin turns round, back into the hair (but for a boy's fringe)
        from scipy.spatial import cKDTree; tr = cKDTree(X); bareskin = lambda t_, q: grows[tr.query(P + t_ * p['L'] * k * big * q)[1]] < .6; f = bareskin(t, .95) & ((r.uniform(0, 1, n) < .6) | (kind != 'tousled')) & (not p.get('to')); t[f] = -t[f]; f = bareskin(t, .95) & (kind != 'tousled') & (not p.get('to')); t[f] = unit(np.array([0, 1., -1.])[None] - Nn[f] * (np.array([0, 1., -1.]) @ Nn[f].T)[:, None]); s = np.cross(Nn, t)
        if not p.get('edge'): sure = (grows[tr.query(P)[1]] > .85) & (grows[tr.query(P + t * p['L'] * k * big * .5)[1]] > .45) & (not p.get('to') or (grows[tr.query(P + t * p['L'] * k * big * .9)[1]] > .5))
        if kind == 'combed' and line is not None: sure &= np.min([line(P + t * p['L'] * k * big * q + s * p['w'] * k * big * e) for q in (0., .3, .6, .9) for e in (-.6, .6)], 0) > .8          # (both edges of a wide strand stay in the hair, or it lies on the forehead like a patch)
        if not p.get('edge'): P, Nn, Uv, t, s = P[sure], Nn[sure], Uv[sure], t[sure], s[sure]; n = len(P)          # (none by itself on a bare forehead)
    if ears is not None and ears.any():          # none runs across an ear
        from scipy.spatial import cKDTree; te = cKDTree(X[ears]); ok = np.min([te.query(P + t * p['L'] * k * big * q)[0] for q in (0., .25, .5, .75, 1.05)], 0) > .50 * k; P, Nn, Uv, t, s = P[ok], Nn[ok], Uv[ok], t[ok], s[ok]; n = len(P)
    L = p['L'] * k * big * r.uniform(.7, 1.25, n)[:, None]; wd = p['w'] * k * big * r.uniform(.75, 1.2, n)[:, None] / 2; li = p['lift'] * k * r.uniform(.5, 1.35, n)[:, None]; side = r.normal(0, .22, n)[:, None] * p['curl'] * L; short = np.minimum(1, np.linalg.norm(np.array(p['to']) * k - P, axis=1)[:, None] / (L * 1.1)) if p.get('to') else step(-3.5 * k, .5 * k, P[:, 1])[:, None] * .45 + .55; L = L * short; li = li * short          # (shorter toward the nape)
    c = [P - Nn * .16 * k, P + t * L * .52 + Nn * li + s * side * .35, P + t * L * (1 - .22 * p['curl']) + Nn * li * (.55 - .5 * p['curl'] + .3 * r.uniform(-1, 1, n)[:, None]) + s * side]
    if p.get('to') or kind == 'thin':          # they lie along the head: a straight strand on a round head stands off like a quill
        from scipy.spatial import cKDTree; tx = cKDTree(X)
        for j, h_ in ((1, .13), (2, .03)): dq, iq = tx.query(c[j], k=4); wq = 1 / (dq + .05) ** 2; wq /= wq.sum(1)[:, None]; Pq, Nq = (X[iq] * wq[..., None]).sum(1), unit((N[iq] * wq[..., None]).sum(1)); c[j] = c[j] + Nq * (h_ * k + (0 if kind != 'thin' else .10 * k) - ((c[j] - Pq) * Nq).sum(1)[:, None])
    wide = [.62, .92, 0.]; ridge = [.10, .30, 0.]; V = []; M_ = []
    for j in (0, 1): V += [c[j] - s * wd * wide[j], c[j] + Nn * wd * ridge[j] * 1.6, c[j] + s * wd * wide[j]]; M_ += [unit(Nn - s * .55), unit(Nn + t * (.15 if j else -.25)), unit(Nn + s * .55)]
    V.append(c[2]); M_.append(unit(Nn * .8 + t * .5)); V = np.stack(V, 1); M_ = np.stack(M_, 1); q = np.array([[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [3, 4, 6], [4, 5, 6]]); T2 = (np.arange(n)[:, None, None] * 7 + q[None]).reshape(-1, 3); V2, N2 = V.reshape(-1, 3), M_.reshape(-1, 3)
    g = np.cross(V2[T2[:, 1]] - V2[T2[:, 0]], V2[T2[:, 2]] - V2[T2[:, 0]]); fl = (g * N2[T2[:, 0]]).sum(1) < 0; T2[fl] = T2[fl][:, ::-1]; return V2, N2, np.repeat(Uv, 7, 0), T2, np.repeat(P, 7, 0)
def low(c, front=30., side=13., nape=-33.): """where the cloth ends, in degrees up from the eyes: straight across the forehead, over the ears, down to the nape"""; return np.where(c > 0, side + (front - side) * np.clip(c, 0, 1) ** .8, side + (nape - side) * step(.12, .80, -c))
def under(P, k, room=-6.): """is this point of the head under the cloth"""; q = P - np.array([0, 1.0, -.4]); h = np.hypot(q[:, 0], q[:, 2]); return np.degrees(np.arctan2(q[:, 1], h)) > low(q[:, 2] / (h + 1e-6)) + room
def wound(fhs, J, k=1., seed=2, nu=144, nv=72, bulk=.80, front=31., side=17., nape=-4.):
    """a square laid over the crown, close to the skull, and its folded edge wound twice round: the second round slants over the first, crosses it over the left temple, and is tucked in"""
    th = np.linspace(0, 2 * np.pi, nu, endpoint=False)[None] + np.pi; s = np.linspace(0, 1, nv)[:, None]; c = np.cos(th); lo = np.where(c > 0, side + (front - side) * np.clip(c, 0, 1), side + (nape - side) * step(.05, 1., -c)); wide = np.where(c > 0, 26. - 3 * c, 26.) + 0 * s; z = np.clip((s - .30) / .70, 0, 1); hi = lo + wide
    el = np.radians(np.where(s < .30, 89.5 + (hi - 89.5) * (s / .30), hi + (lo - hi) * z)); D = np.stack([np.cos(el) * np.sin(th), np.sin(el) + 0 * th, np.cos(el) * np.cos(th)], -1); o = np.array([0, 1.0, -.4]); q = np.full(D[..., 0].size, 3., F)
    for _ in range(60): q += -fhs((o + D.reshape(-1, 3) * q[:, None]).astype(F)) * .8
    q = gaussian_filter(q.reshape(nv, nu), (1.4, 2.), mode=('nearest', 'wrap')); a, b = np.random.default_rng(seed).uniform(0, 6, 2); roll = lambda u: np.clip(1 - np.abs(2 * u - 1) ** 3.5, 0, 1) ** .6 * ((u > 0) & (u < 1))
    m1 = .66 + .05 * np.sin(th + a); m2 = .46 + .20 * np.sin(th - .9) + .02 * np.sin(4 * th + b); r1 = roll((z - m1) / .36 + .5); r2 = roll((z - m2) / .40 + .5)          # the middle of each round, from the band's upper edge (0) to its lower (1)
    h = np.maximum(r1 * bulk, r2 * (bulk * (.55 + .85 * r1))); fold = .10 * np.sin(z * 34 + 2 * np.sin(2 * th + a)) * np.minimum(1, r1 + r2) * (.5 + .5 * np.sin(3 * th + b)); crown = (.10 * np.sin(5 * th + 8 * s + a) + .07 * np.sin(9 * th - 5 * s + b)) * np.sin(np.clip(s / .32, 0, 1) * np.pi)
    return o + D * (q + .40 + h + fold + crown)[..., None] + np.array(J['eye'])
def kerchief(fhs, J, k=1., seed=2, nu=120, nv=48, off=.62, style=None, **o_):
    if style == 'wound': return wound(fhs, J, k, seed, **o_)
    th = np.linspace(0, 2 * np.pi, nu, endpoint=False)[None] + np.pi; s = np.linspace(0, 1, nv)[:, None]; c = np.cos(th); el = np.radians(89.5 + (low(c) - 89.5) * s); D = np.stack([np.cos(el) * np.sin(th), np.sin(el) + 0 * th, np.cos(el) * np.cos(th)], -1); o = np.array([0, 1.0, -.4]); q = np.full(D[..., 0].size, 3., F)
    for _ in range(60): q += -fhs((o + D.reshape(-1, 3) * q[:, None]).astype(F)) * .8
    q = gaussian_filter(q.reshape(nv, nu), (1.4, 2.), mode=('nearest', 'wrap')); a, b, d = np.random.default_rng(seed).uniform(0, 6, 3); back = step(.0, .9, -c); pull = back * step(.45, 1., s)          # folds run to the knot
    q = q + off * (1 - .35 * step(.9, 1, s) * (1 - back)) + .55 * back * np.sin(np.clip(s * 1.1, 0, 1) * np.pi) + (.16 * np.sin(th * 13 + a) + .10 * np.sin(th * 21 + b)) * pull + .07 * np.sin(th * 5 + s * 7 + d) * np.sin(s * np.pi) + .15 * np.exp(-((s - .965) / .022) ** 2) * (1 - back); return o + D * q[..., None] + np.array(J['eye'])
def tail(K_, J, k=1., L=11., w=2.0, turn=.25, seed=1, nv=16, nu=12):
    """from the knot at the nape down: a flat end of the cloth. K_ = the kerchief"""
    r = np.random.default_rng(seed); j = int(np.argmin(np.abs(K_[-1, :, 0]) + (K_[-1, :, 2] > J['eye'][2]) * 99)); p0 = K_[-3, j] + np.array([0, .3, -.35]); s = np.linspace(0, 1, nv)[:, None]; y = -s * L * k; c = p0 + np.concatenate([np.sin(turn) * s * L * k * (.5 + .5 * s) + .35 * np.sin(s * 5 + seed), y, -.9 * np.sin(np.clip(s * 1.3, 0, 1) * np.pi) * k - .5 * s * k], -1); kn = np.exp(-((s - .05) / .055) ** 2); W_ = (w * k * (.42 + .75 * s ** .7) + kn * .55 * k) * np.minimum(1, (1.02 - s) * 30); H = .20 * k + kn * .95 * k
    t = np.linspace(0, 2 * np.pi, nu, endpoint=False)[None]; ed = np.sign(np.cos(t)) * np.abs(np.cos(t)) ** .7; return c[:, None] + np.stack([ed * W_ * np.cos(turn), ed * W_ * -np.sin(turn) * .6, np.sin(t) * H * .6 + .22 * np.sin(ed * 3.2 + s * 4 + seed) * W_ * .5 * s], -1)
