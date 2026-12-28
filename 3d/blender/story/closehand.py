"""HER OWN HAND, from a forearm's length away: a hand that opens, closes round stones and lies flat (look/palm.js moves it).
Needs mh.py from the look session's branch beside it (or on PYTHONPATH) and MakeHuman's CC0 base (blender/story/base/CREDITS.md: MH_DATA). The shape and the joints are measured, every line and color on it is ours.
  python closehand.py <out folder> [who …]     → <who>.palm (shape, joints, weights) + <who>_palm_c.webp (color) + <who>_palm_h.webp (how high: creases, nails, fine skin · how it shines · how open)
Her LEFT one: wrist at 0,0,0, fingers down (−y), thumb to the front (+z), palm to her body (−x), cm. The right one is the same in a mirror."""
import sys, os, json, struct, numpy as np, bpy
import mh
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt
F = np.float32; NAME = dict(thumb=1, index=2, middle=3, ring=4, little=5); SIZE = 1024
WHO = dict(shappira=dict(m=dict(age=8.0, sex=0, weight=.05, mix=(.66, .22, .12)), long=13.4, fore=20.5, seed=3, years=0., dust=.35, parts={'armslegs/l-hand-fingers-diameter-decr': .15}),
           shappira17=dict(m=dict(age=18.0, sex=0, weight=-.40, muscle=.05, mix=(.66, .22, .12)), long=17.0, fore=24.5, seed=5, years=.35, dust=.75, parts={}))
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); TONE = dict(zion=('#b98862', '#805038', '#a5554a'), nile=('#a8754f', '#70442e', '#94493a'), nile2=('#99684a', '#643d2a', '#8a4335'), nile3=('#8c5c3f', '#593624', '#803d2f')); SKIN, DEEP, RED = map(hexc, TONE['zion'])
# the hands in the wall (Egypt): Atara's (29, she works), Paser's (10), and his mother's, who burnt herself on a pot
WHO.update(atara=dict(m=dict(age=29., sex=0, weight=-.15, muscle=.1, mix=(.62, .24, .14)), long=17.4, fore=24.0, seed=11, years=.45, dust=.45, tone='nile', parts={}),
           senbi=dict(m=dict(age=9.5, sex=1, weight=-.1, mix=(.55, .32, .13)), long=14.2, fore=20.0, seed=17, years=0., dust=.75, tone='nile2', parts={}),
           meryt=dict(m=dict(age=34., sex=0, weight=-.40, muscle=.1, mix=(.55, .32, .13)), long=17.8, fore=24.6, seed=23, years=.75, dust=.30, tone='nile3', burn=1, parts={}))
unit = lambda q: q / np.maximum(np.linalg.norm(q, axis=-1, keepdims=True), 1e-9)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(n):
    W = json.load(open(mh.MH + '/rigs/default_weights.mhw'))['weights']; g = lambda *k: sum((np.bincount([int(i) for i, _ in W[q + '.L']], [w for _, w in W[q + '.L']], n) for q in k), np.zeros(n)); R = dict(fore=g('lowerarm01', 'lowerarm02'), wrist=g('wrist'), up=g('upperarm01', 'upperarm02')); R.update({f'meta{i}': g(f'metacarpal{i}') for i in (1, 2, 3, 4)})
    for f, i in NAME.items():
        for j in (1, 2, 3): R[f + str(j)] = g(f'finger{i}-{j}')
    return R
def build(who, out):
    global SKIN, DEEP, RED
    S = WHO[who]; SKIN, DEEP, RED = map(hexc, TONE[S.get('tone', 'zion')]); B = mh.base(); X = mh.shape({**S['m'], 'parts': S['parts']}); n = len(X); W = weights(n); at = lambda g: X[np.unique(B.F[B.G == g])].mean(0)
    J = {f: np.array([at(f'joint-l-finger-{i}-{j}') for j in (1, 2, 3, 4)]) for f, i in NAME.items()}; w0, el = at('joint-l-hand'), at('joint-l-elbow')
    # her own frame: the hand hangs, the palm looks to −x
    y = w0 - J['middle'][0]; y /= np.linalg.norm(y); z = J['index'][0] - J['little'][0]; z -= y * (z @ y); z /= np.linalg.norm(z); R = np.stack([np.cross(y, z), y, z]); L = np.linalg.norm(J['middle'][0] - w0) + np.linalg.norm(np.diff(J['middle'], axis=0), axis=1).sum(); s = S['long'] / L
    to = lambda P: (P - w0) @ R.T * s; X = to(X); J = {f: to(q) for f, q in J.items()}; el = to(el); tot = sum(W.values())
    # the forearm in one line with the hand, as long as hers is
    d = el / np.linalg.norm(el); ax = np.cross(d, [0, 1., 0]); sn = np.linalg.norm(ax); ax /= sn + 1e-9; a = np.arctan2(sn, d[1]); w = np.clip((W['fore'] + W['up']) / np.maximum(tot, 1e-6), 0, 1)[:, None]; c_, s_ = np.cos(a), np.sin(a); Y = X * c_ + np.cross(ax, X) * s_ + ax * (X @ ax)[:, None] * (1 - c_); Y[:, 1] = np.where(Y[:, 1] > 1.5, 1.5 + (Y[:, 1] - 1.5) * (S['fore'] - 1.5) / (np.linalg.norm(el) - 1.5), Y[:, 1]); X = X * (1 - w) + Y * w
    body = B.G == 'body'; ok = tot[B.F].min(1) > .55; c = X[B.F].mean(1); m = body & ok & (c[:, 1] < S['fore'] + 1) & (np.abs(c[:, 0]) < 12) & (np.abs(c[:, 2]) < 16); Fq, Ft = B.F[m], B.FT[m]
    # onto the smooth surface the mesh stands for, but no finer
    us, inv = np.unique(Fq, return_inverse=True); q = inv.reshape(-1, 4); me = bpy.data.meshes.new('h'); me.from_pydata(X[us].tolist(), [], q.tolist()); o = bpy.data.objects.new('h', me); bpy.context.scene.collection.objects.link(o); md = o.modifiers.new('s', 'SUBSURF'); md.levels = 3; md.subdivision_type = 'CATMULL_CLARK'; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.array([v.co for v in e.vertices])[:len(us)]; P = X[us] * .45 + P * .55; bpy.data.objects.remove(o, do_unlink=True)
    T0 = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); fn = lambda P, T: np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    def normals(P): n_ = fn(P, T0); N = np.zeros_like(P); [np.add.at(N, T0[:, i], n_) for i in range(3)]; return unit(N)
    N = normals(P); flip = np.sign(((P - P.mean(0)) * N * [1, 0, 1]).sum()); N *= flip
    # one corner for every place in the picture; the hand gets the lower 13/16, the forearm a strip on top
    key = np.stack([Fq.ravel(), Ft.ravel()], 1); K, kinv = np.unique(key, axis=0, return_inverse=True); kq = kinv.reshape(-1, 4); vi = np.searchsorted(us, K[:, 0]); uv0 = B.VT[K[:, 1]]; isl = uv0[:, 1] < .5; uv = np.zeros_like(uv0)
    for on, (x0, y0, x1, y1) in ((isl, (.004, .155, .996, .996)), (~isl, (.004, .004, .780, .145))):
        a_ = uv0[on]; lo, hi = a_.min(0), a_.max(0); t = (a_ - lo) / (hi - lo); t = t if on is isl else t[:, ::-1]; uv[on] = np.stack([x0 + t[:, 0] * (x1 - x0), y1 - t[:, 1] * (y1 - y0)], -1)
    T = np.concatenate([kq[:, [0, 1, 2]], kq[:, [0, 2, 3]]]); T = T if flip > 0 else T[:, ::-1]; WV = {b: W[b][us] / np.maximum(tot[us], 1e-6) for b in W}
    print(who, 'corners', len(K), 'triangles', len(T), 'hand', S['long'], 'cm', {f: np.round(np.linalg.norm(np.diff(J[f], axis=0), axis=1), 1).tolist() for f in J})
    # ---- the picture: where on the hand is every point of it
    n_ = SIZE; Pm = np.zeros((n_, n_, 3)); Nm = np.zeros((n_, n_, 3)); hit = np.zeros((n_, n_), bool); names = list(WV); Wm = np.zeros((n_, n_, len(names)), F); WA = np.stack([WV[b] for b in names], -1)
    for t in T:
        q2 = uv[t] * n_; lo = np.maximum(np.floor(q2.min(0) - .5), 0).astype(int); hi = np.minimum(np.ceil(q2.max(0) + .5), n_ - 1).astype(int); xx, yy = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); p = np.stack([xx + .5, yy + .5], -1) - q2[0]; e1, e2 = q2[1] - q2[0], q2[2] - q2[0]; D = e1[0] * e2[1] - e1[1] * e2[0]
        if abs(D) < 1e-9: continue
        b1 = (p[..., 0] * e2[1] - p[..., 1] * e2[0]) / D; b2 = (e1[0] * p[..., 1] - e1[1] * p[..., 0]) / D; b0 = 1 - b1 - b2; on = (b0 > -.02) & (b1 > -.02) & (b2 > -.02)
        if not on.any(): continue
        b = np.stack([b0, b1, b2], -1)[on]; r, c = yy[on], xx[on]; V_ = vi[t]; Pm[r, c] = b @ P[V_]; Nm[r, c] = b @ N[V_]; Wm[r, c] = b @ WA[V_]; hit[r, c] = True
    ix = distance_transform_edt(~hit, return_distances=False, return_indices=True); Pm, Nm, Wm = Pm[tuple(ix)], unit(Nm[tuple(ix)]), Wm[tuple(ix)]; col, h, ao, gl = paint(S, J, Pm, Nm, {b: Wm[..., i] for i, b in enumerate(names)}, hit)
    # a piece of her sleeve: a tone round .8 (the dye comes in the game), threads, the hem at the bottom
    x0, x1, y1 = int(.80 * n_), n_, int(.150 * n_); yy, xx = np.mgrid[0:y1, x0:x1]; r_ = np.random.default_rng(2); cl = .80 + .045 * gaussian_filter(r_.normal(0, 1, yy.shape), (.4, 5)) * 2.4 + .045 * gaussian_filter(r_.normal(0, 1, yy.shape), (5, .4)) * 2.4 + .05 * gaussian_filter(r_.normal(0, 1, yy.shape), 7) * 8; hem = np.exp(-((yy - y1 * .86) / 2.) ** 2); cl = cl * (1 - .25 * hem) + .05 * (yy > y1 * .87); col[:y1, x0:] = np.clip(cl, 0, 1)[..., None]; h[:y1, x0:] = np.clip(.6 + (cl - .8) * 1.4 - .1 * hem, 0, 1); ao[:y1, x0:] = 1; gl[:y1, x0:] = .05
    os.makedirs(out, exist_ok=True); enc = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8); Image.fromarray(enc(col)).save(f'{out}/{who}_palm_c.webp', quality=82, method=6); Image.fromarray(np.dstack([enc(h), enc(gl), enc(ao)])).resize((768, 768), Image.LANCZOS).save(f'{out}/{who}_palm_h.webp', quality=78, method=6)
    # ---- the file: corners that lie in two places of the picture share their point (v)
    bones = ['fore', 'hand', 'meta3', 'meta4'] + [f + str(j) for f in NAME for j in (1, 2, 3)]; G = {**{b: WV[b] for b in bones if b in WV}, 'fore': WV['fore'] + WV['up'], 'hand': WV['wrist'] + WV['meta1'] + WV['meta2']}; A = np.stack([G[b] for b in bones], -1); A /= np.maximum(A.sum(1, keepdims=True), 1e-6); i4 = np.argsort(-A, 1)[:, :4]; w4 = np.take_along_axis(A, i4, 1); w4 /= w4.sum(1, keepdims=True)
    Pq = P / S['long'] * 9000; assert np.abs(Pq).max() < 32767; buf = {}; blob = b''
    def put(k, a): nonlocal blob; blob += b'\0' * (-len(blob) % 4); buf[k] = [len(blob), a.size, a.dtype.name]; blob += a.tobytes()
    put('p', np.round(Pq).astype(np.int16)); put('bi', i4.astype(np.uint8)); put('bw', np.round(w4 * 255).astype(np.uint8)); put('v', vi.astype(np.uint16)); put('uv', np.round(uv * 65535).astype(np.uint16)); put('idx', T.astype(np.uint16).ravel()); nail = {}
    meta = json.dumps(dict(q=9000 / S['long'] * 100, long=S['long'] / 100, fore=S['fore'] / 100, bones=bones, J={f: np.round(J[f] / 100, 5).tolist() for f in J}, buf=buf)).encode(); meta += b' ' * (-len(meta) % 4); open(f'{out}/{who}.palm', 'wb').write(b'PALM' + struct.pack('<I', len(meta)) + meta + blob); print(len(blob) // 1024, 'KB', [os.path.getsize(f'{out}/{who}_palm_{q}.webp') // 1024 for q in 'ch'])
def noise(P, f, seed, oct=3):
    """smooth noise in space (−1 … 1)"""
    r = np.random.default_rng(seed); g = r.normal(0, 1, (32, 32, 32)).astype(F); out = 0; amp = 1.; s = 0
    from scipy.ndimage import map_coordinates
    for o in range(oct): q = (P * f * 2 ** o + o * 7.3) % 32; out = out + amp * map_coordinates(g, [q[..., i].ravel() for i in range(3)], order=1, mode='grid-wrap').reshape(P.shape[:2]); s += amp; amp *= .55
    return np.clip(out / s * .8, -1, 1)
def spline(pts, n=160):
    p = np.array(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, n // (len(p) - 3), endpoint=False)[:, None]; a, b, c, d = p[i - 1:i + 3]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [p[-2][None]])
def paint(S, J, P, N, W, hit):
    from scipy.spatial import cKDTree
    k = S['long'] / 18.; rng = np.random.default_rng(S['seed']); yrs = S['years']; sh = P.shape[:2]; col = np.tile(SKIN, (*sh, 1)); h = np.zeros(sh); gl = np.full(sh, .34); wrist = smooth(-1.0, 2.6, P[..., 1] / k); palm = smooth(.35, -.45, N[..., 0]) * (1 - wrist) + .5 * wrist; wob = noise(P, 1.1 / k, 1); fine = noise(P, 9. / k, 2, 2)
    mix = lambda c, a: col.__iadd__((np.asarray(c) - col) * np.clip(a, 0, 1)[..., None]); near = lambda p, r: np.exp(-(((P - p) ** 2).sum(-1)) / (r * k) ** 2)
    # the inside is paler and pinker, the back browner
    mix(SKIN * [1.10, 1.03, 1.00] + [.0, -.012, .0], palm * .8); mix(DEEP, (1 - palm) * .10); mix(DEEP * .5 + SKIN * .5, .22 * np.clip(wob, 0, 1)); mix(SKIN * 1.10, .30 * np.clip(-wob, 0, 1)); mix(RED, .10 + .10 * np.clip(noise(P, 2.3 / k, 5), -1, 1) * palm)
    groove = np.zeros(sh); lines = np.zeros(sh)
    for f, q in J.items():
        th = f == 'thumb'; own = sum(W[f + str(j)] for j in (1, 2, 3)); n0 = np.array([1., 0, 0]) if not th else unit(np.array([.72, .0, -.70])); seg = np.diff(q, axis=0); ln = np.linalg.norm(seg, axis=1); r0 = .82 * k * (1.12 if th else .84 if f == 'little' else 1.)
        for j in (0, 1, 2):
            t = seg[j] / ln[j]; nn = unit(n0 - t * (n0 @ t)); b = np.cross(t, nn); D = P - q[j]; u, v_, w_ = D @ b, D @ t, D @ nn; ang = np.arctan2(u, w_); front = smooth(1.25, 1.9, np.abs(ang)); back = smooth(1.3, .7, np.abs(ang)); O = own * np.exp(-np.clip(np.linalg.norm(D, axis=-1) - 1.9 * r0, 0, None) / (.4 * r0))
            wave = .05 * k * np.sin(u / k * 3.1 + j * 2 + len(f)) + .035 * k * wob
            if j == 0 and not th: marks = [(1.62 * r0 if f != 'little' else 1.45 * r0, 1., .055), (1.86 * r0 if f != 'little' else 1.66 * r0, .5, .045)]          # where the finger leaves the palm
            elif j == 0: marks = [(.1 * r0, .5, .06)]
            elif j == 1: marks = [(-.10 * k, 1., .05), (.11 * k, .75, .045)]
            else: marks = [(.0, 1., .048)]
            for y0, d_, wd in marks: g = np.exp(-((v_ - y0 - wave) / (wd * k)) ** 2) * front * O * d_; groove = np.maximum(groove, g)
            if j or th:                                                              # folds of loose skin over the joint, on the back
                for i_, y0 in enumerate(np.linspace(-.42, .42, 6 if j == 1 else 4)): g = np.exp(-((v_ - (y0 * k * (1.1 if j == 1 else .65)) * (1 + .35 * np.cos(ang * 1.4)) - wave * .8) / (.036 * k)) ** 2) * back * O * (.42 if j == 1 else .28) * (.75 + .5 * rng.random()) * (.7 + .6 * yrs); lines = np.maximum(lines, g)
            mix(RED * [1.02, .96, .94], (.30 if j == 0 else .22) * back * O * np.exp(-(v_ / (.75 * k)) ** 2) * (1 - (j == 0) * .4)); mix(DEEP, .10 * back * O * np.exp(-(v_ / (.42 * k)) ** 2) * (j > 0))
        # the pad: red, and the fine print of it
        t = seg[2] / ln[2]; nn = unit(n0 - t * (n0 @ t)); b = np.cross(t, nn); D = P - q[2]; u, v_, w_ = D @ b, D @ t, D @ nn; O = own * smooth(-.1, .25, v_ / ln[2]); mix(RED * 1.06, .30 * O * smooth(.25, .95, v_ / ln[2])); r = np.hypot(u, (v_ - .55 * ln[2]) * .8) / k; lines = np.maximum(lines, .10 * O * smooth(.1 * k, -.25 * k, w_) * (.5 + .5 * np.sin(r * 62.)))
        # the nail: a plate let into the skin, paler at its root, a pale edge, a dark line of somebody who plays on the ground
        tip = v_ / ln[2]; R = r0 * .98; an = np.arctan2(u, w_ + .10 * r0); x = an / (1.02 if not th else .98); y1 = (tip - .65) / .315; e = np.where(y1 < 0, np.hypot(np.abs(x) ** 1.0, np.abs(y1) ** 1.35), np.maximum(np.abs(x), y1 * .985)); on = (w_ > .12 * r0) * smooth(-.3, .0, tip) * (own > .5); plate = on * smooth(1.02, .93, e); rim = on * np.exp(-((e - 1.03) / .075) ** 2) * smooth(1.02, .70, y1 * 1.0); edge = plate * smooth(.66, .82, y1 + .10 * (1 - x * x) - .10); moon = plate * smooth(.36, .24, np.hypot(x * .55, (y1 + .98) * .8))
        mix(np.array([.80, .60, .52]), .78 * plate); mix(np.array([.84, .70, .62]), .55 * moon); mix(np.array([.86, .79, .70]), .80 * edge); mix(DEEP * .62, .70 * rim); mix(DEEP * .45, .55 * S['dust'] * plate * np.exp(-((y1 - .99) / .10) ** 2)); h += -.55 * rim + .34 * plate * (1 - .25 * x * x) ; gl = gl + (.62 - gl) * plate; lines *= 1 - plate; groove *= 1 - plate
    mix(SKIN * [1.02, 1.00, .96], .62 * wrist)          # the arm has seen more sun and less rubbing: even, a shade yellower
    # the big lines of the palm, in the plane of it: (forward, down) between the roots of the fingers and the wrist
    I, M_, R_, L_ = [J[f][0] for f in ('index', 'middle', 'ring', 'little')]; py = lambda f, d: np.array([f, d]); H_ = -M_[1]; X2 = np.stack([P[..., 2], P[..., 1]], -1); hand = np.clip(1 - W['fore'] * 1.4, 0, 1); zi, zl = I[2], L_[2]; wd = zi - zl; Z = lambda a: zl + wd * a          # a: 0 little finger's side … 1 index's
    big = [([(Z(-.34), -H_ * .80), (Z(.05), -H_ * .83), (Z(.42), -H_ * .93), (Z(.68), -H_ * 1.05), (Z(.80), -H_ * 1.17)], 1., .060), ([(Z(1.30), -H_ * .80), (Z(1.0), -H_ * .79), (Z(.6), -H_ * .70), (Z(.2), -H_ * .57), (Z(-.10), -H_ * .47)], .9, .056), ([(Z(1.30), -H_ * .79), (Z(1.08), -H_ * .72), (Z(.83), -H_ * .55), (Z(.70), -H_ * .32), (Z(.70), -H_ * .06)], 1., .064), ([(Z(.52), -H_ * .20), (Z(.50), -H_ * .45), (Z(.50), -H_ * .78)], .32, .045), ([(Z(-.2), -H_ * .64), (Z(.05), -H_ * .62), (Z(.22), -H_ * .66)], .3, .04)]
    for _ in range(11): a_, d_ = rng.uniform(-.1, 1.2), rng.uniform(.2, .95); t_ = rng.uniform(-.8, .8) + 1.2; l_ = rng.uniform(.12, .3); big.append(([(Z(a_), -H_ * d_), (Z(a_ + l_ * .5 * np.sin(t_)), -H_ * (d_ + l_ * .55 * np.cos(t_))), (Z(a_ + l_ * np.sin(t_ + .3)), -H_ * (d_ + l_ * np.cos(t_ + .3)))], rng.uniform(.10, .24), .035))
    fl = palm * hand; w_ = np.stack([wob, noise(P, 1.3 / k, 9)], -1) * .10 * k
    for pts, d_, wd_ in big: C = spline(pts); dist, i = cKDTree(C).query((X2 + w_).reshape(-1, 2), workers=2); t = (i / len(C)).reshape(sh); ends = np.clip(np.minimum(t, 1 - t) * 7, 0, 1) ** .7; groove = np.maximum(groove, np.exp(-(dist.reshape(sh) / (wd_ * k * (.6 + .6 * ends))) ** 2) * ends * d_ * fl)
    for y0, d_ in ((.45, .35), (-.02, .25)): groove = np.maximum(groove, np.exp(-((P[..., 1] - y0 * k - .14 * k * np.sin(P[..., 2] / k * 1.3)) / (.05 * k)) ** 2) * d_ * palm)          # the wrist
    # the flesh round the big lines swells a little; it is redder at the heel, on the ball of the thumb and under each finger
    soft = gaussian_filter(groove, 9 * SIZE / 1024); h += -.62 * groove - .42 * soft - .60 * lines + .10 * fine * (1 - palm * .3); mix(RED * .92, .34 * groove); mix(RED * 1.02, .34 * soft * palm); mix(DEEP, .26 * lines)
    for p, r, a in ((J['thumb'][0] * .4 + J['thumb'][1] * .6 + [-1.2 * k, 0, -.2 * k], 1.9, .24), (np.array([-1., -H_ * .30, zl]), 2.0, .24), (I + [-.8 * k, .1 * k, 0], 1., .20), (M_ + [-.8 * k, 0, 0], .95, .16), (R_ + [-.8 * k, 0, 0], .95, .18), (L_ + [-.8 * k, 0, 0], .95, .22)): mix(RED * 1.05, a * near(p, r) * palm)
    vein = np.zeros(sh)                                                           # what runs under the skin of the inner wrist and the back: hardly there
    for pts in ([(Z(.75), 6 * k), (Z(.62), 2.5 * k), (Z(.55), -1.0 * k)], [(Z(.2), 7 * k), (Z(.36), 3 * k), (Z(.5), .8 * k), (Z(.42), -1.4 * k)], [(Z(.9), 9 * k), (Z(.75), 6 * k)]): d_ = cKDTree(spline(pts)).query((X2 + w_ * 1.6).reshape(-1, 2), workers=2)[0].reshape(sh); vein = np.maximum(vein, np.exp(-(d_ / (.13 * k)) ** 2) * palm)
    mix(np.array([.47, .47, .44]), .16 * vein)
    if S.get('burn'):          # from the rim of a pot, a few days old, dry and brown: a crooked streak across the back of the hand below the first two fingers, dark and tight, red round it, pale where new skin comes from the edge
        q = J['index'][0] * .62 + J['middle'][0] * .38 + [0, 1.9 * k, 0]; D = P - q; a_ = .42; u = D[..., 2] * np.cos(a_) + D[..., 1] * np.sin(a_); v_ = -D[..., 2] * np.sin(a_) + D[..., 1] * np.cos(a_) + .10 * u * u / k; r = np.hypot(u / (2.1 * k), v_ / (.46 * k)) + .34 * noise(P, 2.6 / k, 31) + .08 * fine; b = smooth(.15, .55, N[..., 0]) * (np.abs(D[..., 0]) < 2.4 * k); mix(np.array([.58, .30, .23]), .50 * b * smooth(1.95, .85, r)); mix(np.array([.66, .45, .36]), .30 * b * np.exp(-((r - 1.0) / .16) ** 2)); core = b * smooth(1.02, .62, r); mix(np.array([.40, .235, .17]), .74 * core); mix(np.array([.52, .33, .25]), .55 * core * np.clip(noise(P, 5. / k, 33), 0, 1)); h += .30 * b * np.exp(-((r - .98) / .13) ** 2) - .20 * core + .16 * core * noise(P, 6. / k, 35, 2); gl = gl + (.62 - gl) * core * .8; lines *= 1 - core
    d = noise(P, 1.7 / k, 12) * .6 + noise(P, 6. / k, 13, 2) * .5; mix(np.array([.70, .60, .46]), S['dust'] * np.clip(.18 + .55 * d, 0, .6) * (.35 + .65 * palm)); mix(DEEP * .7, S['dust'] * .16 * groove)          # the ground she plays on
    col *= (1 + .035 * fine + .02 * noise(P, 30. / k, 21, 1))[..., None]; ao = np.clip(1 - .24 * groove - .18 * soft - .10 * lines, 0, 1); gl = gl - .10 * np.clip(d, 0, 1) * S['dust']; return np.clip(col, 0, 1), np.clip(.62 + .30 * h, 0, 1), ao, np.clip(gl, 0, 1)
if __name__ == '__main__':
    for w in sys.argv[2:] or list(WHO): build(w, sys.argv[1])
