"""A head on the measured base (mh.py), made ours: baked shape → painted picture, few enough corners, every move carried along."""
import bpy, numpy as np, os, json, hashlib
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from sdf import *
from paint import *
import cloth as C, mh
ORDER = ('face', 'earL', 'earR', 'neck', 'mouth')
TAU = 2 * np.pi
def _uv(B, S):
    """a picture place for every corner of every face"""
    U = np.full(B.FT.shape + (2,), 9.0)
    for n in ORDER:
        m = S.parts[n]
        if n == 'neck': p = S.X[B.F[m]]; a = np.arctan2(p[..., 0], p[..., 2] + 2.5); c = np.arctan2(p[..., 0].mean(1), p[..., 2].mean(1) + 2.5)[:, None]; a = np.where(a - c > np.pi, a - 2 * np.pi, np.where(a - c < -np.pi, a + 2 * np.pi, a)); q = np.stack([(a + 3.4) / 6.8, p[..., 1] / 20], -1)
        else: q = B.VT[B.FT[m]].copy()
        if n == 'earR': q[..., 0] *= -1; r = mh.warpuv('earL', q.reshape(-1, 2))
        else: r = mh.warpuv(n, q.reshape(-1, 2))
        U[m] = r.reshape(-1, 4, 2)
    return U
def _mesh(name, X, F_, U=None):
    """a Blender mesh out of quads, only the corners it uses; → object, which corner is which"""
    u, inv = np.unique(F_, return_inverse=True); f = inv.reshape(F_.shape); m = bpy.data.meshes.new(name); m.from_pydata((X[u] @ np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)).tolist(), [], f.tolist())
    if U is not None: l = m.uv_layers.new(name='uv'); l.data.foreach_set('uv', (U * [1, -1] + [0, 1]).astype(np.float32).ravel())
    for p in m.polygons: p.use_smooth = True
    m.update(); o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); return o, u
YUP = lambda A: np.stack([A[..., 0], A[..., 2], -A[..., 1]], -1)
def bake(S, size=1024):
    """position, way it faces, how open to the light: for every point of the picture, from the shape rounded twice"""
    B = mh.base(); src = ''.join(open(q.__file__).read() for q in (mh,)) + open(__file__).read().split('def plan(')[0] + open(__file__).read().split('class ' + 'Base2')[-1]; key = hashlib.md5((json.dumps(S.spec, sort_keys=True) + src).encode()).hexdigest()[:10]; p = os.environ.get('STORY_CACHE', '/tmp/story-cache') + f'/mhbake-{key}.npz'
    if os.path.exists(p): return dict(np.load(p))
    C.reset(); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.use_denoising = False; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 6.0; U = _uv(B, S); al = np.concatenate([np.nonzero(S.parts[n])[0] for n in ORDER]); U[S.parts['earR']] += 3; o, _ = _mesh('h', S.X, B.F[al], U[al]); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; s.uv_smooth = 'PRESERVE_BOUNDARIES'
    _mesh('e', S.X, B.F[np.isin(B.G, ('helper-l-eye', 'helper-r-eye', 'helper-upper-teeth', 'helper-lower-teeth'))]); mt = bpy.data.materials.new('m'); mt.use_nodes = True; t = mt.node_tree.nodes.new('ShaderNodeTexImage'); mt.node_tree.nodes.active = t; o.data.materials.append(mt); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; R = {}
    for n, ty, spp in (('p', 'POSITION', 1), ('n', 'NORMAL', 1), ('ao', 'AO', 40)):
        im = bpy.data.images.new(n, size, size, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; t.image = im; sc.cycles.samples = spp; bpy.ops.object.bake(type=ty, margin=10, **(dict(normal_space='OBJECT') if ty == 'NORMAL' else {})); R[n] = np.array(im.pixels[:], np.float32).reshape(size, size, 4)[::-1, :, :3]
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = np.array([q.co for q in e.vertices]); N = np.array([q.normal for q in e.vertices]); out = dict(p=YUP(R['p']).astype(F), n=unit(YUP(R['n'] * 2 - 1)).astype(F), ao=gaussian_filter(R['ao'][..., 0], .7).astype(F), V=YUP(V).astype(F), N=YUP(N).astype(F)); np.savez(p, **out); return out
def solidf(V, N):
    """how far a point is from this head (for cloth that lies on it)"""
    t = cKDTree(V)
    def f(p): d, i = t.query(p, 4); w = 1 / (d + .05) ** 2; s = ((p[:, None] - V[i]) * N[i]).sum(-1); return ((s * w).sum(1) / w.sum(1)).astype(F)
    return f
def landmarks(S):
    B = mh.base(); X = S.X; fv = np.unique(B.F[S.parts['face']]); q = X[fv]; g = lambda *n: sum(np.linalg.norm(mh.target(k), axis=1) for k in n); L = {}; lip = g('mouth/mouth-upperlip-volume-incr', 'mouth/mouth-lowerlip-volume-incr'); lip[~np.isin(np.arange(len(X)), fv)] = 0; L['lipw'] = lip / lip.max(); hot = fv[L['lipw'][fv] > .5]; L['mouth'] = X[hot].mean(0); L['mouthW'] = float(np.abs(X[hot, 0]).max()); mid = q[np.abs(q[:, 0]) < .4]; no = mid[(mid[:, 1] < -1.5) & (mid[:, 1] > L['mouth'][1] + 1)]; L['nose'] = no[np.argmax(no[:, 2])]; L['chinY'] = float(mid[mid[:, 2] > 5][:, 1].min())
    ring = np.intersect1d(fv, np.unique(B.F[S.parts['mouth']])); R_ = X[ring]; a = np.argsort(np.arctan2(R_[:, 1] - R_[:, 1].mean(), R_[:, 0])); L['ring'] = R_[a]; L['mouth'] = np.array([0, R_[:, 1].mean(), R_[:, 2].max()]); L['mouthW'] = float(np.abs(R_[:, 0]).max())
    b = np.linalg.norm(S.mv['browUp'], axis=1); b[X[:, 0] < 0] = 0; b[~np.isin(np.arange(len(X)), fv)] = 0; h = fv[b[fv] > .55 * b.max()]; L['browY'] = float(np.average(X[h, 1], weights=b[h])); L['browX'] = [float(X[h, 0].min()), float(X[h, 0].max())]
    for n, k in (('top', 'helper-l-eyelashes-2'), ('bot', 'helper-l-eyelashes-1')): v_ = np.unique(B.F[B.G == k]); r = np.linalg.norm(X[v_] - S.E, axis=1); inn = v_[r < np.median(r)]; o = inn[np.argsort(X[inn, 0])]; L[n] = o
    return L
def hairs(x, y, z, k, H, back=0.0, rnd=0.0, bald=0.0):
    """where hair grows (0…1): a brow line that drops to the temple and turns, round, in front of the ear. back = how far it has gone back at the corners"""
    top = step(-.5, .55, y - k * (H - (.034 + rnd) * (x / k) ** 2 + back * np.exp(-((x / k - 3.7) / 1.3) ** 2))) * step(.6, 2.0, z); side = step(.9, -.9, z - k * (2.5 + .42 * (y / k + 1))) * step(-3.0 * k, -.6 * k, y + step(1.0, -2.0, z) * 6.0 * k); side = side * (1 - bald * step(3.0 * k, 5.4 * k, y)); return np.clip(1 - (1 - top * (1 - bald)) * (1 - side), 0, 1)
def tress(X, drawn):
    """which strand this point lies on: round the crown, or, drawn back, round the knot at the back of the head"""
    if drawn == 2: return np.arctan2(X[..., 1] + 4.6, X[..., 2] + 7.6) * .5 + np.pi * (X[..., 0] < 0)                       # parted in the middle: strands run from the parting to the side and back
    return np.arctan2(X[..., 0], X[..., 1] + 3) if drawn else np.arctan2(X[..., 0], X[..., 2] + 1)
def strand(ph, n, seed, bend=0.0):
    """-1…1, one value a strand, closed round the head"""
    r = np.random.default_rng(seed).normal(0, .55, n); t = (ph + bend) / TAU * n; i = np.floor(t).astype(int); f = t - i; f = f * f * (3 - 2 * f); return np.clip(r[i % n] * (1 - f) + r[(i + 1) % n] * f, -1, 1)
def plan(S, K, L, look):
    """the colors before the brush: few, soft, each where the blood, the bone or the years are"""
    from face_paint import TONES
    p, ao = K['p'], K['ao']; h, w = ao.shape; rng = np.random.default_rng(look.get('seed', 7)); x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]; base, deep, red = [hexc(c) for c in TONES[look.get('tone', 'olive')]]; C_ = np.tile(base, (h, w, 1)); s = h / 1024
    def m(col, a): C_[...] = C_ + (np.asarray(col, F) - C_) * np.clip(a, 0, 1)[..., None]
    g = lambda c, r, sy=1.: np.exp(-(((x - abs(c[0])) ** 2 + ((y - c[1]) / sy) ** 2 + (z - c[2]) ** 2) / (r * r))); B = mh.base(); E = S.E; k = abs(L['chinY']) / 11.5; M = L['mouth']; N_ = L['nose']; front = step(2, 6, z)
    m(base * [1.05, 1.02, .93], .6 * step(1.5 * k, 5 * k, y) * front); m(base * [.95, .97, .97], .5 * step(M[1], L['chinY'] - 1, y) * front)
    m(red, look.get('blush', .38) * (g((E[0] + 1.0 * k, E[1] - 3.4 * k, 7.2), 2.3 * k) + .75 * g(N_, 1.25 * k) + .3 * (1 - look.get('years', 0)) * g((0, L['chinY'] + 1, 9), 1.4 * k))); 
    m(deep, .42 * np.clip(1 - ao, 0, 1) ** 1.4 * (1 - .75 * step(L['chinY'] + 1.6, L['chinY'], y))); t_ = look.get('tired', .4); m(deep * [1.03, .93, 1.0], (.26 + .1 * t_) * g((E[0], E[1] + .95 * k, E[2] + 1.6), 1.15 * k, .7) + .38 * t_ * g((E[0] - .3, E[1] - 1.35 * k, E[2] + 1.5), 1.0 * k, .6))
    # lips: what the lips' own shape moves is lip
    Q = np.concatenate([np.linspace(a, b, 8, endpoint=False) for a, b in zip(L['ring'], np.roll(L['ring'], -1, 0))]); d = cKDTree(Q).query(p.reshape(-1, 3), workers=4)[0].reshape(h, w); W = L['mouthW']; up = y > M[1]; ta = np.clip(1 - (x / (W * 1.03)) ** 2.4, 0, 1); th = k * np.where(up, look.get('lipU', .62) * ta - .10 * np.exp(-(x / (.28 * k)) ** 2), look.get('lipL', .80) * ta); lp = step(.10, -.10, d - th) * (z > M[2] - 4.5) * (x < W * 1.06); lipc = hexc(look['lips']) if look.get('lips') else red * .74 + base * .26; m(lipc, look.get('lip', .70) * lp); m(lipc * [.88, .80, .80], .40 * lp * up); m(deep * .5, .7 * np.exp(-(d / .06) ** 2) * (z > M[2] - 3)); inside = np.zeros((h, w), F); q = [int(round(v_ * h)) for v_ in (.942, 1.0, 0, .115)]; inside[q[0]:q[1], q[2]:q[3]] = 1; m(deep * [.30, .20, .20], inside)
    if look.get('freckles'): rf = np.random.default_rng(4); fp = np.stack([rf.normal(0, 2.9, 90) * k, rf.normal(-2.5, .95, 90) * k], -1); df = cKDTree(fp).query(p[..., :2].reshape(-1, 2), workers=4)[0].reshape(h, w); m(deep * [1.15, .95, .8], look['freckles'] * np.exp(-(df / (.085 * k)) ** 2) * (z > 4) * (x > .5 * k))
    if look.get('mole'): mo = look['mole']; m(np.array([.20, .10, .06], F), .85 * np.exp(-((((p[..., 0] - mo[0] * k) ** 2 + (y - mo[1] * k) ** 2) / (.115 * k) ** 2) ** 2)) * (z > 0))          # a small mark that stays when everything else about a face grows
    # the edge of the lids: a soft dark line above, almost none below, the fold
    top, bot = S.X[L['top']], S.X[L['bot']]
    def line(P_, n=80): q = np.linspace(0, 1, len(P_)); r = np.linspace(0, 1, n); P_ = np.stack([np.interp(r, q, P_[:, a]) for a in range(3)], -1); P_[:, 0] = np.abs(P_[:, 0]); return cKDTree(P_).query(np.stack([x, y, z], -1).reshape(-1, 3), workers=4)[0].reshape(h, w)
    dt, db = line(top), line(bot); m(deep * .62, look.get('lid', .55) * np.exp(-(dt / .10) ** 2)); m(red * .8 + base * .2, .22 * np.exp(-(db / .12) ** 2)); m(deep * .8, .40 * np.exp(-((dt - .52 * k) / .13) ** 2) * (y > E[1] + .2)); K['lidd'] = np.minimum(dt, db)
    hair = hexc(look.get('hair', '#3b281c')); gy = look.get('grey', 0); hair = hair + (np.array([.60, .57, .53], F) * (1 + .36 * max(0, look.get('years', 0) - 1) / .15) - hair) * gy
    if look.get('brows', 1) > 0:
        x0, x1 = E[0] - 2.05 * k, E[0] + 2.35 * k; t = np.clip((x - x0) / (x1 - x0), 0, 1); by = E[1] + k * (1.62 + look.get('browDY', 0) + .55 * np.sin(np.clip(t * 1.12, 0, 1) * np.pi * .78) - .62 * t ** 3); th = k * (.40 - .25 * t) * look.get('brows', 1); a = step(1.6, .15, np.abs(y - by) / th) * step(x0 - .1, x0 + .75, x) * step(x1 + .1, x1 - .9, x) * (z > 3); st = .90 + .10 * np.sin((x * (1.0 - .9 * t) + (y - by) * (1.4 - t)) * 19 / k); m(hair * .85 + base * .10, a * st * .9)
    ear = np.clip((.42 * k - cKDTree(S.X[S.ears]).query(p.reshape(-1, 3), workers=4)[0].reshape(h, w)) / (.34 * k), 0, 1) if len(getattr(S, 'ears', [])) else np.zeros((h, w), F); ear = step(.25, .80, gaussian_filter(ear, 7 * h / 1024))          # (an ear has no hair)
    # hair on the skull (none shows on a married woman: her cloth sits at the hairline)
    H_ = look.get('hairline', 6.7) * k; a = np.zeros((h, w), F)
    if look.get('scalp', 0):
        dr = look.get('drawn', 0); ph = tress(p, dr); K['tress'] = ph; bd = .05 * np.sin(z * .45 + y * .3 + ph * 3); fine, lock = strand(ph, 420, 3, bd), strand(ph, 76, 4, bd * 1.5); rag = .30 * fine + .34 * lock + .25 * strand(ph, 21, 5)
        rag = rag + look.get('streaks', 0) * (z < 0) * (1.5 * lock + .8 * fine) * step(-2.5 * k, -5.5 * k, y)          # (an uneven edge at the neck)
        a = hairs(x, y, z, k, look.get('hairline', 6.7) + rag, look.get('back', 0), look.get('round', 0), look.get('bald', 0)); thin = hairs(x, y, z, k, look.get('hairline', 6.7) + 1.3 + rag, look.get('back', 0), look.get('round', 0), look.get('bald', 0)); a = np.clip(a * (.62 + .38 * thin + .25 * fine * (1 - thin)), 0, 1)
        a = a * (1 - ear)
        sheen = np.exp(-((y - (9.2 if dr else 8.4) * k - .5 * lock) / (1.5 * k)) ** 2) * step(-6, 0, z); st = 1 + .20 * fine + .26 * lock + .30 * sheen * (1 + .5 * fine); sk_ = look.get('streaks', 0); st = st * (1 + sk_ * (.55 * strand(ph, 34, 6, bd) + .40 * strand(ph, 110, 7, bd * 1.3) - .10)) if sk_ else st; m((hexc(look['under']) * (1 + (st - 1) * .25)[..., None]) if look.get('under') else hair * st[..., None], a * look['scalp'])          # (under: an inner cap of linen, no hair)
        if dr == 2: m(base * [.93, .86, .80], .62 * a * np.exp(-((p[..., 0] + .10 * np.sin(z * .9)) / .13) ** 2) * step(2, 5, y) * step(-5, -2, z)); m(hair * .55, .35 * a * np.exp(-((np.abs(p[..., 0]) - .30) / .16) ** 2) * step(2, 5, y))
    if look.get('beard'):
        ph = tress(p, False); bf, bl = strand(ph, 380, 8, .06 * np.sin(y * .9 + ph * 4)), strand(ph, 70, 9, .08 * np.sin(y * .6)); y_ = y; y = y + (.32 * bf + .38 * bl) * (.22 + .78 * step(L['mouthW'] * .95, L['mouthW'] * 1.6, x))
        near = np.exp(-(((x / (L['mouthW'] * 1.12)) ** 2 + ((y - M[1] + .1) / 1.05) ** 2) ** 2)); b = step(M[1] + 2.4, M[1] - .3, y - .42 * np.maximum(x - 3., 0)) * step(-1.6, 1.4, z) * step(L['chinY'] - 4.2, L['chinY'] - 2.0, y); ms = np.exp(-((y - (M[1] + 1.05 - .20 * x)) / .46) ** 4) * step(L['mouthW'] + 1.0, L['mouthW'] - .1, x) * (z > 6); b = np.clip(np.maximum(b * (1 - near), ms * (1 - lp)), 0, 1); y = y_; m(hair * (1 + .20 * bf + .24 * bl)[..., None], b * look['beard'] * np.clip(.80 + .20 * bf + .5 * b, 0, 1)); a = np.maximum(a, b * look['beard'])
        if K.get('tress') is None: K['tress'] = ph
    if look.get('years'): q = look['years']; m(base * [.97, .93, .90], .35 * q); m(red * .9 + base * .3, .22 * q * np.clip(noise(h, w, 30 * s, rng), 0, 1) * front); m(deep, .30 * q * step(.95, .45, ao)); m(deep, .20 * q * np.exp(-(np.abs(y - L['browY'] - 2.6 * k - .25 * np.sin(p[..., 0] * .8)) / (.10 * k)) ** 2) * step(4.2, 1.5, x)); m(deep, .16 * q * np.exp(-(np.abs(y - L['browY'] - 1.8 * k - .2 * np.sin(p[..., 0] * .9 + 2)) / (.09 * k)) ** 2) * step(3.6, 1.0, x)); m(deep, .22 * q * np.clip(np.sin((np.arctan2(y - E[1], x - E[0] - 1.2 * k)) * 9), 0, 1) ** 3 * np.exp(-((x - E[0] - 2.9 * k) / (.75 * k)) ** 2 - ((y - E[1]) / (1.0 * k)) ** 2))
    C_ *= (1 + .035 * noise(h, w, 80 * s, rng))[..., None]
    if look.get('curl'):
        # (an ear has no curls)
        #                                             # tight curls: many small round heads, each with its own light and a dark ring round it; on the scalp and in the beard
        hp = p[a > .25]; cs = hp[np.random.default_rng(12).permutation(len(hp))[:int(2400 / look['curl'])]]; dd, ii = cKDTree(cs).query(p.reshape(-1, 3), k=2, workers=4); q1 = (p.reshape(-1, 3) - cs[ii[:, 0]]).reshape(h, w, 3); edge_ = np.clip((dd[:, 1] - dd[:, 0]).reshape(h, w) / (.16 * k), 0, 1); r1 = dd[:, 0].reshape(h, w)[..., None]; g_ = np.clip(a * 1.4, 0, 1); K['n'] = unit(K['n'] + q1 / (r1 + .10 * k) * (.60 * g_ * np.clip(r1[..., 0] / (.25 * k), 0, 1))[..., None]); coil = .5 + .5 * np.sin(np.arctan2(q1[..., 1], q1[..., 0] + q1[..., 2]) + r1[..., 0] / k * 26 + ii[:, 0].reshape(h, w)); C_ *= (1 - g_ * (.26 * (1 - edge_) + .16 * coil - .12 * edge_))[..., None]; K['tress'] = None
    K['hairm'], K['lip'], K['ear'] = a, lp, ear; return np.clip(C_, 0, 1)
def flow(S, K, L):
    p = K['p']; x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]; sg = np.sign(p[..., 0]); E, M = S.E, L['mouth']; wx, wy = 0 * x + .15, -.35 * np.ones_like(x)
    for (cx, cy), r, sx, sy, s in (((E[0], E[1]), 1.6, 1.6, 1.0, 1.6), ((0, M[1]), 1.6, L['mouthW'], 1.1, 1.6)): dx, dy = (x - cx) / sx, (y - cy) / sy; d = np.sqrt(dx * dx + dy * dy) + 1e-4; w = np.exp(-(d / r) ** 2) * s * (z > 0); wx += w * (-dy / d); wy += w * dx / d
    l = np.clip(K['lip'], 0, 1); wx = wx * (1 - l) + l; wy = wy * (1 - l) - .15 * l * np.sign(y - M[1]) * x; ang = np.arctan2(-wy, wx * sg); q = np.clip(K['hairm'], 0, 1); ph = K.get('tress')
    if ph is None: return ang
    c, n_ = np.cos(ph), np.sin(ph); dr, dc = [np.gradient(n_, axis=i) * c - np.gradient(c, axis=i) * n_ for i in (0, 1)]; return np.where(K['hairm'] > .35, np.arctan2(dc, -dr), ang)                       # (the brush goes the way the comb went)
def mended(K):
    """between the pieces of the unfolded head there's no skin, and a coarse triangle at such an edge looks across: what lies there is the nearest skin, not the dark"""
    from scipy.ndimage import distance_transform_edt, binary_dilation; none = binary_dilation((K['p'] == 0).all(-1), iterations=7)          # (its outermost points are half nothing)
    if none.any(): i = tuple(distance_transform_edt(none, return_distances=False, return_indices=True)); K['p'], K['n'], K['ao'] = K['p'][i], K['n'][i], K['ao'][i]
def picture(S, look):
    """→ color, the way it faces, openness, gloss"""
    K = bake(S); K = {k: K[k].copy() if hasattr(K[k], 'copy') else K[k] for k in K}; mended(K); L = landmarks(S); C_ = plan(S, K, L, look); fl = flow(S, K, L); n = K['n']; rng = np.random.default_rng(5); soft = unit(np.stack([gaussian_filter(n[..., c], 9) for c in range(3)], -1)); x, y, z = np.abs(K['p'][..., 0]), K['p'][..., 1], K['p'][..., 2]; E, M = S.E, L['mouth']
    # where the brush has to be small: round the eyes, the mouth, the nose; along every edge smaller still
    e = np.hypot(np.gradient(gaussian_filter(C_.mean(-1), 1.5))[0], np.gradient(gaussian_filter(C_.mean(-1), 1.5))[1]); edge = np.clip(e / .012, 0, 1); edge = np.clip(gaussian_filter(edge, 3) * 2, 0, 1); near = np.clip(np.exp(-((x - E[0]) / 2.7) ** 2 - ((y - E[1] - .4) / 1.7) ** 2) + np.exp(-(x / 3.0) ** 2 - ((y - (M[1] + 1.8)) / 3.4) ** 2), 0, 1) * (z > 3.5); yo = 1.8 * look.get('years', 0) * (S.spec['shape'].get('weight', 0) > .3); under = np.maximum(step(L['chinY'] + 1.6 + yo, L['chinY'] + .4 + yo, y), np.clip(gaussian_filter(K['ear'], 4) * 3, 0, 1)); fine = np.clip(np.maximum(np.maximum(edge, np.exp(-(K['lidd'] / .5) ** 2)), under), 0, 1)
    j = np.array([.021, .017, .016, .050, .050, .030], F); A = np.concatenate([C_, unit(n * .5 + soft * .5)], -1).astype(F); D = dabs(A, fl, rng, 52, 2.1, 'brush', 2.4, .35, None, False, j, where=np.clip(1 - .95 * near - fine, 0, 1)); A[..., 3:] = unit(n * .85 + soft * .15); D = dabs(A, fl, rng, 26, 2.3, 'brush', 1.0, .32, D, False, j * .85, where=np.clip(.9 - .45 * near - 1.4 * fine, 0, 1)); D = dabs(A, fl, rng, 13, 2.6, 'brush', .9, .22, D, False, j * .5, where=np.clip(.20 + .6 * near - 1.3 * edge, 0, 1)); q = np.clip(fine, 0, 1)[..., None]; D = D * (1 - .8 * q) + A * .8 * q; D[..., 3:] = unit(D[..., 3:])
    gloss = np.clip(.30 + .22 * K['lip'] + .28 * np.exp(-(K['lidd'] / .16) ** 2) - .29 * K['hairm'], 0, 1); return D, np.clip(K['ao'], 0, 1), gloss, L, K
def light(S, L, tris, seed=1):
    """few enough corners, dense where the face moves; every move carried over from the full shape"""
    B = mh.base(); U = _uv(B, S); C.reset(); al = np.concatenate([np.nonzero(S.parts[n])[0] for n in ORDER]); kind = np.concatenate([np.full(int(S.parts[n].sum()), i) for i, n in enumerate(ORDER)]); op = S.X + S.mv['jaw'] * 1.1; Fq = B.F[al]; o, used = _mesh('l', op, Fq, U[al]); n0 = 2 * len(al)
    keep = np.zeros(len(S.X)); keep = np.maximum(keep, np.exp(-(np.linalg.norm(np.abs(S.X * [1, 1, 1]) - np.abs(S.E + [0, 0, 1.3]), axis=1) / 2.6) ** 2)); keep = np.maximum(keep, np.exp(-(np.linalg.norm(S.X - L['mouth'], axis=1) / 3.2) ** 2)); keep = np.maximum(keep, .6 * np.exp(-(np.linalg.norm(S.X - L['nose'], axis=1) / 2.2) ** 2)); em = np.unique(B.F[S.parts['earL'] | S.parts['earR']]); keep[em] = np.maximum(keep[em], -1); rim = np.intersect1d(np.unique(B.F[S.parts['face']]), np.unique(B.F[S.parts['neck']])); keep[rim] = 1          # (where the face's picture ends and the neck's begins: a corner that slides off it shows as teeth under the chin when the head goes back)
    vg = o.vertex_groups.new(name='k')
    for i, v_ in enumerate(used): vg.add([i], float(np.clip(keep[v_], 0, 1)), 'REPLACE')
    if tris < n0: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n0; d.vertex_group = 'k'; d.invert_vertex_group = True; d.vertex_group_factor = 1.6; d.use_symmetry = True; d.symmetry_axis = 'X'; d.use_collapse_triangulate = True
    t = o.modifiers.new('t', 'TRIANGULATE'); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); co = np.array([v_.co for v_ in e.vertices]); tl = np.array([list(p.vertices) for p in e.polygons]); uvl = np.zeros(len(e.loops) * 2, np.float32); e.uv_layers[0].data.foreach_get('uv', uvl); uvl = uvl.reshape(-1, 2) * [1, -1] + [0, 1]; ls = np.array([list(p.loop_indices) for p in e.polygons]); co = YUP(co)
    T = np.concatenate([Fq[:, [0, 1, 2]], Fq[:, [0, 2, 3]]]); bv = BVHTree.FromPolygons(op.tolist(), T.tolist()); W3 = np.zeros((len(co), 3)); I3 = np.zeros((len(co), 3), int)
    for i, c in enumerate(co): _, _, f, _ = bv.find_nearest(Vector(c)); a, b, c2 = op[T[f]]; v0, v1, v2 = b - a, c2 - a, c - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; dn = d00 * d11 - d01 * d01 or 1e-9; v_, w_ = (d11 * d20 - d01 * d21) / dn, (d00 * d21 - d01 * d20) / dn; W3[i] = np.clip([1 - v_ - w_, v_, w_], 0, 1); W3[i] /= W3[i].sum(); I3[i] = T[f]
    cen = np.concatenate([kind, kind]); fk = np.array([cen[bv.find_nearest(Vector(co[q].mean(0)))[2]] for q in tl])
    key = np.round(np.concatenate([tl.reshape(-1, 1), uvl[ls.reshape(-1)] * 4096, np.repeat(fk, 3)[:, None]], 1)).astype(int); u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); vi = tl.reshape(-1)[first]; H_ = Base2(); H_.tri = inv.reshape(-1, 3); H_.uv = uvl[ls.reshape(-1)][first]; H_.kind = np.repeat(fk, 3)[first]; H_.I, H_.W = I3[vi], W3[vi]
    # what else moves with the face: upper lashes, both rows of teeth (whole)
    ex = np.isin(B.G, ('helper-l-eyelashes-2', 'helper-r-eyelashes-2')); te = np.isin(B.G, ('helper-upper-teeth', 'helper-lower-teeth')); full = np.concatenate([T, *(np.concatenate([B.F[q][:, [0, 1, 2]], B.F[q][:, [0, 2, 3]]]) for q in (ex, te))]); N0 = normals(S.X, full); at = lambda A: (A[H_.I] * H_.W[..., None]).sum(1)
    H_.X, H_.N = at(S.X), unit(at(N0)); H_.moves = {}; H_.extra = {}
    for n, q in (('lash', ex), ('teeth', te)): v_, i_ = np.unique(B.F[q], return_inverse=True); f = i_.reshape(-1, 4); H_.extra[n] = dict(v=v_, tri=np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]), X=S.X[v_].copy(), N=N0[v_])
    q = H_.extra['teeth']; c_ = q['X'].mean(0); q['X'] = c_ + (q['X'] - c_) * [.90, .90, .95] - [0, 0, .62]
    q = H_.extra['lash']; X_ = q['X']; rt = X_[np.argsort(np.linalg.norm(np.abs(X_) - np.abs(S.E), axis=1))[:len(X_) // 2]]; dd, ii = cKDTree(rt).query(X_); q['X'] = X_ + (rt[ii] - X_) * S.spec.get('lash', .74)                                  # (shorter lashes: hers, not a poster's)
    for k, D in S.mv.items(): Nk = normals(S.X + D, full) - N0; H_.moves[k] = (np.concatenate([at(D)] + [D[H_.extra[n]['v']] for n in ('lash', 'teeth')]), np.concatenate([at(Nk)] + [0 * D[H_.extra[n]['v']] for n in ('lash', 'teeth')]))
    lv = list(H_.extra['lash']['v']); off = len(H_.X); mir = lambda ids: [int(np.argmin(np.linalg.norm(S.X[lv] * [-1, 1, 1] - S.X[i], axis=1))) for i in ids]; pick = L['top'][np.linspace(0, len(L['top']) - 1, 11).round().astype(int)]; H_.lid = dict(L=[off + lv.index(i) for i in pick], R=[off + q for q in mir(pick)][::-1]); return H_
class Base2: pass
def normals(X, T):
    n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); N = np.zeros_like(X); [np.add.at(N, T[:, k], n) for k in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
def head(spec):
    S = mh.head(spec['shape'], spec.get('H', 22.0), spec.get('neck', .80), spec.get('wide', .42)); S.spec = spec
    if spec.get('noears'):                                                          # the ears lie flat: hair goes over them
        X = S.X; k = abs(landmarks(S)['chinY']) / 11.5; w = step(5.9 * k, 6.7 * k, np.abs(X[:, 0])) * step(-6.2 * k, -4.6 * k, X[:, 1]) * step(4.4 * k, 3. * k, X[:, 1]) * step(-5.5 * k, -4. * k, X[:, 2]) * step(3.4 * k, 2.2 * k, X[:, 2]); q = np.minimum(np.abs(X[:, 0]), 6.5 * k); X[:, 0] = X[:, 0] * (1 - w) + np.sign(X[:, 0]) * q * w
    else: d = sum(np.linalg.norm(mh.target(f'ears/{q}-ear-wing-incr'), axis=1) for q in 'lr'); fv = np.unique(mh.base().F[S.parts['face'] | S.parts['earL'] | S.parts['earR']]); S.ears = fv[d[fv] > .30 * d.max()]          # the ear itself: what moves when it's made to stand out more
    if spec.get('hair') or spec.get('beard'): grow(S, spec)
    return S
def grow(S, spec):
    """short hair and a beard have a thickness: the skin itself is pushed out where they grow, in locks"""
    B = mh.base(); L = landmarks(S); X = S.X; fv = np.unique(B.F[S.parts['face']]); T = np.concatenate([B.F[S.parts['face']][:, [0, 1, 2]], B.F[S.parts['face']][:, [0, 2, 3]]]); N = normals(X, T); x, y, z = np.abs(X[:, 0]), X[:, 1], X[:, 2]; k = abs(L['chinY']) / 11.5; D = np.zeros(len(X)); M = L['mouth']
    if spec.get('hair'): dr = spec.get('drawn', 0); q = lambda o: hairs(x, y, z, k, spec.get('hairline', 6.6) + o, spec.get('back', 0), spec.get('round', 0), spec.get('bald', 0)); a = .35 * q(.35) + .65 * q(2.3); a = a if not len(getattr(S, 'ears', [])) else a * (1 - np.clip((.6 * k - cKDTree(X[S.ears]).query(X)[0]) / (.4 * k), 0, 1)); ph = tress(X, dr); lk = .5 + .5 * np.sin(ph * (26 if dr == 2 else 15 if dr else 13) + (.8 * np.sin(z * .5) if dr else 1.4 * np.sin(y * .8))); D += a * spec['hair'] * (.75 + .35 * lk)
    if spec.get('beard'): near = np.exp(-(((x / (L['mouthW'] * 1.25)) ** 2 + ((y - M[1] + .1) / 1.35) ** 2) ** 2)); b = step(M[1] + 1.4, M[1] - .8, y - .42 * np.maximum(x - 3., 0)) * step(-1.2, 1.8, z) * step(L['chinY'] - 3.6, L['chinY'] - 1.6, y) * (1 - near); rip = .8 + .3 * np.sin(X[:, 0] * 4.5 + y) if spec['beard'] < 1.2 else .86 + .10 * np.sin(np.arctan2(X[:, 0], z + 1) * 17 + 1.2 * np.sin(y * .9)) + .07 * np.sin(y * 1.1 + x * .8); D += b * spec['beard'] * rip; X[fv, 1] -= (b * spec['beard'] * .9 * np.exp(-(x / 2.6) ** 2) * step(M[1] - 1.5, L['chinY'] + .5, y))[fv]
    X[fv] += (N * D[:, None])[fv]
