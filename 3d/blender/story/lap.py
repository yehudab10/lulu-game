"""THE ROBE OF SOMEBODY WHO SITS OR KNEELS: python lap.py <who> <people dir> [pose …]
The standing skirt is let down with the legs, in Blender, over the very legs the game moves (poses.mjs reads them out of look/moves.js), and left lying where it falls.
One small mesh for each pose, tied to the same bones, so it still breathes and leans with whoever wears it: people/laps/<who>.laps (a phone) and <who>_c.laps (close). look/person.js puts it on when the pose is reached and takes the standing skirt off."""
import sys, os, json, subprocess, hashlib, inspect, struct, numpy as np, bpy, person as P, wear as W, body as B, cloth as C, shade as SH
from sdf import *
from scipy.ndimage import gaussian_filter
HERE = os.path.dirname(os.path.abspath(__file__)); BONES = ('hips', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR')
SAME = dict(atarahand='atara', grandpahand='grandpa', shappirahand='shappira', shappira17hand='shappira17')          # (the same body, its picture spent on the hands)
WHO = dict(atara=('kneel', 'heels', 'lie'), hadas=('kneel', 'floor', 'bench', 'lie'), grandpa=('bench', 'heels', 'wide', 'lie'), chanan=('heels', 'kneel', 'lie'), meryt=('heels', 'kneel'), senbi=('kneel', 'heels'), neighbor=('heels', 'kneel', 'lie'), neighborman=('heels', 'lie'), mother=('kneel', 'heels', 'bench', 'lie'), father=('heels', 'kneel', 'bench'), miriam=('kneel', 'heels', 'bench'), yose=('heels', 'kneel', 'bench'), elazar=('bench', 'heels'), elazar25=('heels', 'bench', 'kneel'), mama=('kneel', 'heels', 'bench', 'lie'), miriam18=('kneel', 'heels', 'bench', 'lie'), shimon=('heels', 'bench'), shimonold=('heels', 'bench'), shimonpots=('bench', 'heels'), yose1=('sits', 'held'), oldman=('heels',), maid=('heels',), somewoman=('heels',), someman=('heels',), shappira=('kneel', 'heels', 'bench'), shappira17=('kneel', 'heels', 'bench', 'lie'))
half = lambda X: X[np.unique(np.append(np.arange(0, len(X) - 1, 2), len(X) - 1))][:, ::2]; FRAMES, REST, BACK = 5, 50, .125                       # how slowly they get down (frames a step), how long the cloth may settle
STICK = dict(heels=(6., 14.), wide=(6., 14.), floor=(6., 14.), lie=(12., 1.))          # how the cloth holds on to the legs and to the ground
def tube(a, b, ra, rb, n=14, m=5):
    """a limb: closed, round at both ends, always the same corners"""
    d = b - a; L = np.linalg.norm(d) + 1e-6; d = d / L; u = np.cross(d, [0, 0, 1.]) if abs(d[2]) < .8 else np.cross(d, [1., 0, 0]); u /= np.linalg.norm(u); w = np.cross(d, u); th = np.linspace(0, 2 * np.pi, n, endpoint=False); R = []
    for e in np.linspace(-np.pi / 2, 0, m, endpoint=False)[1:]: R.append((a + d * np.sin(e) * ra, ra * np.cos(e)))
    for q in np.linspace(0, 1, 6): R.append((a + d * L * q, ra + (rb - ra) * q))
    for e in np.linspace(0, np.pi / 2, m, endpoint=False)[1:]: R.append((b + d * np.sin(e) * rb, rb * np.cos(e)))
    X = np.concatenate([[a - d * ra], *[c + r * (np.cos(th)[:, None] * u + np.sin(th)[:, None] * w) for c, r in R], [b + d * rb]]); k = len(R); T = [[0, 1 + (i + 1) % n, 1 + i] for i in range(n)]
    for j in range(k - 1): T += [q for i in range(n) for q in ([1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j + 1) * n + (i + 1) % n], [1 + j * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + (j + 1) * n + i])]
    e = 1 + (k - 1) * n; T += [[e + i, e + (i + 1) % n, e + n] for i in range(n)]; return X, np.array(T)
def legs(M, J, k, fna, fat):
    """hips, thighs, shins, feet as solid shapes, where this step of the way down has them (cm)"""
    at = {b: np.array(M[b], float).reshape(4, 4).T for b in BONES}; p = lambda b, q: at[b][:3, :3] @ np.asarray(q, float) + at[b][:3, 3] * 100; X, T = [], []; n = 0
    def put(q): nonlocal n; X.append(q[0]); T.append(q[1] + n); n += len(q[0])
    hy = J['leg'][1] - np.array([q for q in [np.linalg.inv(np.eye(4))[1, 3]]])[0] * 0; kn, an = np.array(J['knee']), np.array(J['ankle']); lg = np.array(J['leg'])
    for s, sg in (('L', 1), ('R', -1)):
        put(tube(p('leg' + s, (0, -1.5 * k, -.6 * k)), p('shin' + s, (0, 0, 0)), 8.0 * k * fat, 5.9 * k * fat)); put(tube(p('shin' + s, (0, 0, 0)), p('foot' + s, (0, 2 * k, 0)), 5.7 * k * fat, 3.7 * k)); put(tube(p('foot' + s, (0, -4.5 * k, -3.5 * k)), p('foot' + s, (0, -6.3 * k, 13.5 * k)), 3.2 * k, 2.1 * k))
        put(tube(p('hips', (sg * 5.2 * k, -6.5 * k, -4.2 * k)), p('hips', (sg * 5.6 * k, -1.5 * k, -2.6 * k)), 8.2 * k * fat, 8.0 * k * fat))
    ring = [W.onbody(fna, y * k, np.linspace(0, 2 * np.pi, 16, endpoint=False), -.5, -1.2) for y in (92, 96, 100, 104, 108, 114, 120)]; hp = np.array(J['leg']) * [0, 1, 0] + [0, 5.0 * k, 0]; Q = np.concatenate([[ring[0].mean(0)], *ring, [ring[-1].mean(0)]]); m = 16; t = [[0, 1 + (i + 1) % m, 1 + i] for i in range(m)]
    for j in range(len(ring) - 1): t += [q for i in range(m) for q in ([1 + j * m + i, 1 + j * m + (i + 1) % m, 1 + (j + 1) * m + (i + 1) % m], [1 + j * m + i, 1 + (j + 1) * m + (i + 1) % m, 1 + (j + 1) * m + i])]
    e = 1 + (len(ring) - 1) * m; t += [[e + i, e + (i + 1) % m, e + m] for i in range(m)]; put((np.stack([p('hips', q - J['hips0']) for q in Q]), np.array(t))); return np.concatenate(X), np.concatenate(T)
def lying(M, J, k, fna, fat):
    """the same legs for somebody on his back, in one piece: two that touch each other confuse the cloth, and between them it only sinks a little"""
    at = {b: np.array(M[b], float).reshape(4, 4).T for b in BONES}; p = lambda b, q: at[b][:3, :3] @ np.asarray(q, float) + at[b][:3, 3] * 100; G = []
    for s in 'LR': G += [(p('leg' + s, (0, -1.5 * k, -.6 * k)), p('shin' + s, (0, 0, 0)), 8.0 * k * fat, 5.9 * k * fat), (p('shin' + s, (0, 0, 0)), p('foot' + s, (0, 2 * k, 0)), 5.7 * k * fat, 4.2 * k), (p('foot' + s, (0, -4. * k, -2. * k)), p('foot' + s, (0, -5.5 * k, 9. * k)), 3.4 * k, 2.8 * k)]
    def f(q):
        d = np.maximum(fna(q) + .3, 88 * k - q[:, 1])
        for a, b, ra, rb in G: t = np.clip(((q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); e = np.linalg.norm(q - a - t[:, None] * (b - a), axis=1) - (ra + (rb - ra) * t); h = np.clip(.5 + .5 * (e - d) / 5., 0, 1); d = e * (1 - h) + d * h - 5. * h * (1 - h)
        return d.astype(np.float32)
    return C.solid(f, (-34, -4, -24), (34, 124, 30), 1.5)
def drape(X0, rest, path, colliders, frames, mass=.34, bend=.55, selfc=True, stick=(2.5, 2.), back=False):
    bend, frames = (.4, frames) if back else (bend, frames)
    """X0 (rows × round) hangs from the hips; path = the hips' own way (4 × 4 each); colliders = [(X, T)] for every step"""
    S = .01; Y = lambda X: np.stack([X[:, 0], -X[:, 2], X[:, 1]], -1) * S; C.reset(); sc = bpy.context.scene; nv, nu = X0.shape[:2]; n = len(path); end = (n - 1) * FRAMES + 1; sc.frame_start = 1; sc.frame_end = end + frames; sc.gravity = (0, 4., 0) if back else (0, 0, -9.81)          # (back: who lies on his back falls toward his own back)
    c = C.obj('col', Y(colliders[0][0]), colliders[0][1]); c.shape_key_add(name='Basis')
    for i, (X, _) in enumerate(colliders):
        q = c.shape_key_add(name=f's{i}'); q.data.foreach_set('co', Y(X).astype(np.float32).ravel()); q.slider_max = 1
        for j, v in ((i - 1, 0.), (i, 1.), (i + 1, 0.)):
            if 0 <= j < n: q.value = v; q.keyframe_insert('value', frame=1 + j * FRAMES)
    acts = c.data.shape_keys.animation_data.action; fc = acts.fcurves if hasattr(acts, 'fcurves') and len(getattr(acts, 'fcurves', [])) else [f for l in acts.layers for st in l.strips for b in st.channelbags for f in b.fcurves]
    for f in fc:
        for kp in f.keyframe_points: kp.interpolation = 'LINEAR'
    fl = C.obj('floor', np.array([[-3, -3, .004], [3, -3, .004], [3, 3, .004], [-3, 3, .004], [-3, -3, -.3], [3, -3, -.3], [3, 3, -.3], [-3, 3, -.3]]), [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]])
    if back: fl.data.vertices.foreach_set('co', np.array([[-3, BACK, -3], [-3, BACK, 3], [3, BACK, 3], [3, BACK, -3], [-3, .5, -3], [-3, .5, 3], [3, .5, 3], [3, .5, -3]], np.float32).ravel()); fl.data.update(); fl.location[1] = .24; fl.keyframe_insert('location', frame=1); fl.location[1] = 0.; fl.keyframe_insert('location', frame=60)          # (the ground comes up from behind her: the skirt of somebody who stands is already deeper than that)
    for o, th, fr in ((c, .005, stick[0]), (fl, .003, stick[1])): o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = th; o.collision.cloth_friction = fr; o.collision.use_culling = not back
    o = C.obj('cloth', Y(X0.reshape(-1, 3)), C.grid(nu, nv, True)); o.shape_key_add(name='Basis'); q = o.shape_key_add(name='rest'); q.data.foreach_set('co', Y(rest.reshape(-1, 3)).astype(np.float32).ravel()); q.value = 0.
    g = o.vertex_groups.new(name='pin'); w = np.zeros((nv, nu)); w[0] = 1; w[1] = .7; [g.add([int(i)], float(w.ravel()[i]), 'REPLACE') for i in np.nonzero(w.ravel() > 0)[0]]; hg = o.vertex_groups.new(name='all'); hg.add(list(range(nv * nu)), 1., 'REPLACE'); lead = o.vertex_groups.new(name='lead'); lead.add([int(i) for i in np.nonzero(w.ravel() > 0)[0]], 1., 'REPLACE')
    em = bpy.data.objects.new('hip', None); sc.collection.objects.link(em); from mathutils import Matrix; R = np.array([[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, 0], [0, 0, 0, 1.]]); base = R @ path[0] @ R.T; em.rotation_mode = 'QUATERNION'
    for i, M in enumerate(path): m_ = Matrix((R @ M @ R.T).tolist()); em.location = m_.to_translation(); em.rotation_quaternion = m_.to_quaternion(); em.keyframe_insert('location', frame=1 + i * FRAMES); em.keyframe_insert('rotation_quaternion', frame=1 + i * FRAMES)
    h = o.modifiers.new('hook', 'HOOK'); h.object = em; h.vertex_group = 'lead'; h.matrix_inverse = Matrix(base.tolist()).inverted()
    m = o.modifiers.new('cloth', 'CLOTH'); s = m.settings; s.quality = 8; s.mass = mass; s.air_damping = 1.6; s.tension_stiffness = s.compression_stiffness = 16; s.shear_stiffness = 5; s.bending_stiffness = bend; s.tension_damping = s.compression_damping = 9; s.bending_damping = .9; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; s.rest_shape_key = o.data.shape_keys.key_blocks['rest']
    cs = m.collision_settings; cs.use_collision = True; cs.distance_min = .006; cs.collision_quality = 4; cs.use_self_collision = selfc; cs.self_distance_min = .005
    if back: s.quality, cs.collision_quality, s.air_damping = 9, 5, 2.          # (a shin is thin, and the cloth comes from above: slowly, or it goes through)
    m.point_cache.frame_start = 1; m.point_cache.frame_end = sc.frame_end
    import time; t0 = time.time()
    for fr in range(1, sc.frame_end + 1):
        sc.frame_set(fr)
        if fr % 20 == 0: print('   frame', fr, 'of', sc.frame_end, round(time.time() - t0), 's', flush=True)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); X = np.zeros(nv * nu * 3, np.float32); e.data.vertices.foreach_get('co', X); X = X.reshape(-1, 3) / S; return np.stack([X[:, 0], X[:, 2], -X[:, 1]], -1).reshape(nv, nu, 3)
def rest_of(J, k, fna, X0, waist=104., hem=2., full=2.3, **_):
    """the cut of the skirt, as wear.skirt has it"""
    nv, nu = X0.shape[:2]; th = np.linspace(0, 2 * np.pi, nu, endpoint=False); s = np.linspace(0, 1, nv); w = W.onbody(fna, waist * k, th, 1.0, -1.2); r0 = length((w - v(0, 0, -1.2)) * v(1, 0, 1)); L = (waist - hem) * k + 1.5; Rr = r0.mean() * (1 + .62 * np.minimum(s * 14, 1)) + s * r0.mean() * (full * 1.25 - 1.6); R = np.stack([np.sin(th) * Rr[:, None], np.repeat((waist * k - s * L)[:, None], nu, 1), np.cos(th) * Rr[:, None] - 1.2], -1); R[0] = X0[0]; return R
def shaded(X, N, T, extra):
    """how open each corner is, and how high the rest stands round it (as shade.bake does it for a whole body)"""
    import trimesh; from trimesh.ray.ray_pyembree import RayMeshIntersector
    E, F_ = extra; R = RayMeshIntersector(trimesh.Trimesh(np.concatenate([X, E]), np.concatenate([T, F_ + len(X)]), process=False)); r = np.random.default_rng(2); n = 72; u = (np.arange(n) + .5) / n; ph = np.arange(n) * 2.39996; H = np.stack([np.sqrt(u) * np.cos(ph), np.sqrt(u) * np.sin(ph), np.sqrt(1 - u)], -1); A = np.zeros(len(X)); t = np.cross(N, [.3, .9, .2]); t /= np.linalg.norm(t, axis=1)[:, None]; b = np.cross(N, t)
    for h in H: d = t * h[0] + b * h[1] + N * h[2]; o = X + N * .35; q = R.intersects_first(o, d); A += q < 0
    ao = A / n; N8 = np.round(N * 127); Nf, Tf, Bf = SH.frame(N8); hz = np.zeros((len(X), SH.AZ))
    for a in range(SH.AZ):
        for e in range(SH.EL): el = np.arcsin((e + .5) / SH.EL); az = (a + r.uniform(-.35, .35, len(X))) * 2 * np.pi / SH.AZ; d = Nf * np.sin(el) + (Tf * np.cos(az)[:, None] + Bf * np.sin(az)[:, None]) * np.cos(el); hz[:, a] += (R.intersects_first(X + Nf * .3 + d * .12, d) >= 0) / SH.EL
    return ao, np.round(np.clip(hz, 0, 1) * 255).astype(np.uint8)
def clear(X, pts, room):
    """the cloth fell over plain tubes, the leg one sees is thicker at the calf: where it would look through, the robe steps out, and its neighbours half as far"""
    from scipy.spatial import cKDTree; P0, N0 = pts; t = cKDTree(P0); soft = lambda D: np.stack([gaussian_filter(D[..., c], (1.2, 1.2), mode=('nearest', 'wrap')) for c in range(3)], -1)
    for turn in range(3):
        d, i = t.query(X, k=5); n = N0[i].mean(-2); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-6; sd = ((X - P0[i].mean(-2)) * n).sum(-1); D = n * np.where(d[..., 0] < 5., np.clip(room - sd, 0, 3.5), 0)[..., None]; s_ = soft(D); X = X + np.where(np.abs(D) > np.abs(s_), D, s_)
    return X
def bare(p, D, n=12):
    """the shins and feet as they are in this pose: many points on the skin, and which way is out"""
    m, b = SH._open(p); arr = lambda q: np.frombuffer(b, m['buf'][q][2], m['buf'][q][1], m['buf'][q][0]); X = arr('pos').reshape(-1, 4)[:, :3] / m['q']; bi = arr('bi').reshape(-1, 4); bw = arr('bw').reshape(-1, 4) / 255.; T = arr('idx').reshape(-1, 3); own = np.zeros(len(X), bool)
    for q, r in m['parts'].items():
        if q.startswith('foot'): own[r[0]:r[0] + r[1]] = True
    T = T[own[T].all(1)]
    if not len(T): return None
    A = np.stack([(lambda M: np.c_[M[:3, :3], M[:3, 3] * 100 - M[:3, :3] @ np.array(at)])(D[b_]) if b_ in D else np.eye(4)[:3] for b_, _, at in m['bones']]); Y = np.einsum('ij,ijkl,il->ik', bw, A[bi], np.c_[X, np.ones(len(X))]); P0 = Y[T]; N = np.cross(P0[:, 1] - P0[:, 0], P0[:, 2] - P0[:, 0]); ok = np.linalg.norm(N, axis=1) > 1e-4; P0, N = P0[ok], N[ok] / np.linalg.norm(N[ok], axis=1)[:, None]; w = np.random.default_rng(4).dirichlet((1, 1, 1), n)
    return np.einsum('sv,tvk->tsk', w, P0).reshape(-1, 3), np.repeat(N, n, 0)
def make(who, out, poses=None):
    import make as MK; spec = MK.PEOPLE[who]; BP = spec.get('body', {}); f = B.body(BP); fna = B.body(BP, arms=False); J = dict(f.J); k = J['k']; meta, _ = SH.read(f'{out}/{who}_m.person'); bn = {b: np.array(c) for b, _, c in meta['bones']}; J['hips0'] = bn['hips']; pc = P.pieces(spec)
    X0 = P.cached('skirt', *pc['skirt']); sk = {**P.DEF['skirt'], **spec['clothes']['skirt']}; rest = rest_of(J, k, fna, X0, **{q: w for q, w in sk.items() if q in ('waist', 'hem', 'full')}); W_ = json.loads(subprocess.run(['node', HERE + '/poses.mjs', f'{out}/{who}_m.person'], capture_output=True, text=True).stdout); order = [b[0] for b in meta['bones']]; ix = {b: i for i, b in enumerate(order)}; fat = float(np.clip(BP.get('limb', 1.), .85, 1.15)); res = {}
    for pose in poses or WHO[who]:
        path = W_[pose]['path']; up_ = 60. if pose == 'held' else 0.; path = [{b: [z + (up_ * .01 if i == 13 else 0) for i, z in enumerate(q)] for b, q in p.items()} for p in path] if up_ else path          # (held: nothing under him to lie on)
        key = [who, pose, path, STICK.get(pose), hashlib.md5((inspect.getsource(drape) + inspect.getsource(legs) + inspect.getsource(tube) + str((FRAMES, REST))).encode()).hexdigest(), pc['skirt'][0]]
        def run():          # (half the threads: a quarter of the time, and linen this coarse has no smaller folds)
            Hs = [np.array(p['hips'], float).reshape(4, 4).T for p in path]; return drape(half(X0) + [0, up_, 0], half(rest), Hs, [lying(path[-1], J, k, fna, fat)] * len(path) if pose == 'lie' else [legs(p, J, k, fna, fat) for p in path], REST, stick=STICK.get(pose, (2.5, 2.)), back=pose == 'lie')
        X = P.cached('lap', key, run) - [0, up_, 0]; X = np.stack([gaussian_filter(X[..., c], (.8, .8), mode=('nearest', 'wrap')) for c in range(3)], -1); X[..., 1] = np.maximum(X[..., 1], .25 if pose not in ('lie', 'held') else -60); X[..., 2] = np.maximum(X[..., 2], -9.7) if pose == 'lie' else X[..., 2]; pts = bare(f'{out}/{who}.person', {b: np.array(q, float).reshape(4, 4).T for b, q in W_[pose]['down'].items()}) if pose != 'lie' else None; X = clear(X, pts, .7 * k) if pts else X; X[..., 1] = np.maximum(X[..., 1], .25) if pose not in ('lie', 'held') else X[..., 1]; res[pose] = X
    for tail, su, sv in (('_c', 1, 1), ('', 2, 2)):
        parts, m = [], dict(q=P.Q, buf={}, poses={}); acc = {q: [] for q in ('pos', 'nrm', 'uv', 'bi', 'bw', 'hz', 'open', 'idx')}; n0 = i0 = 0
        for pose, X in res.items():
            Xs = half(X0); _, N0, _, T0 = P.sheet(Xs, True, su, sv); T1, N1 = P.outward(P.sheet(Xs, True, su, sv)[0], N0, T0, np.array([0, X0[..., 1].mean(), -1.])); flipT, flipN = (T1[0] != T0[0]).any(), np.sign((N1 * N0).sum()); Xl, N, uv, T = P.sheet(X, True, su, sv); T = T[:, ::-1] if flipT else T; N = N * flipN
            D = {b: np.array(q, float).reshape(4, 4).T for b, q in W_[pose]['down'].items()}; at = lambda b: D[b][:3, 3] * 100; tb = tube(at('hips') + [0, 16 * k, 0], at('chest') + [0, 24 * k, 0], 9.5 * k, 12.5 * k); E = np.concatenate([[[-300, 0, -300], [300, 0, -300], [300, 0, 300], [-300, 0, 300]] if pose != 'lie' else [[-300, -300, -10], [-300, 300, -10], [300, 300, -10], [300, -300, -10]], tb[0]]); F_ = np.concatenate([[[0, 2, 1], [0, 3, 2]], tb[1] + 4]); ao, hz = shaded(Xl, N, T, (E, F_))
            seg = lambda p, a, b: np.linalg.norm(p - (a + np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)[:, None] * (b - a)), axis=1); top = step(.16, .04, uv[:, 1]); d = [(ix['hips'], seg(Xl, at('hips') - [0, 6 * k, 0], at('hips') + [0, 4 * k, 0]) * 1.15)] + [(ix[a + s], seg(Xl, at(a + s), at(b + s))) for s in 'LR' for a, b in (('leg', 'shin'), ('shin', 'foot'))]; w = np.stack([1 / np.maximum(q, 2.) ** 3 for _, q in d], -1); low = step(9 * k, 2 * k, Xl[:, 1]) * (.85 if pose != 'lie' else 0); w = w / w.sum(1)[:, None] * ((1 - top) * (1 - low))[:, None]; bi, bw = P.blend(len(Xl), [(ix['hips'], top), (ix['root'], (1 - top) * low)] + [(b, w[:, i]) for i, (b, _) in enumerate(d)])
            tri = lambda x: 1 - np.abs((x % 2) - 1); rc = meta['rects']['gown']; u = .30 + .08 * (tri(uv[:, 0] * 6) * 2 - 1); v_ = .60 + .24 * tri(uv[:, 1] * 2.2); q3 = 3; UV = np.stack([.5 + (rc[0] + q3 + u * (rc[2] - rc[0] - 6)) / P.HALF / 2, (rc[1] + q3 + v_ * (rc[3] - rc[1] - 6)) / P.HALF], -1)
            if spec.get('bands'): rs_ = meta['rects']['skirt']; UV = np.stack([.5 + (rs_[0] + q3 + uv[:, 0] * (rs_[2] - rs_[0] - 6)) / P.HALF / 2, (rs_[1] + q3 + uv[:, 1] * (rs_[3] - rs_[1] - 6)) / P.HALF], -1)          # (who has woven bands wears the painted skirt itself: they run on over the knees)
            slot, more = np.full(len(Xl), P.SLOT['main'] if 'main' in P.SLOT else 1), 0
            if 'apron' in spec['clothes']:          # the apron lies on the knees as the robe does
                ap = {q_: w_ for q_, w_ in spec['clothes']['apron'].items() if q_ != 'slot'}; ga = W.apron(np.repeat(X, 2, 1) * .5 + np.roll(np.repeat(X, 2, 1), -1, 1) * .5, 0, off=2.5, **ap); Xa, Na, ua, Ta = P.sheet(ga, False, su * 2, su * 2); from scipy.spatial import cKDTree; near = cKDTree(Xl).query(Xa)[1]; sg = np.sign((Na * N[near]).sum(1).mean()); Na = Na * sg; tr_ = cKDTree(Xl)
                for _ in range(3): near = tr_.query(Xa)[1]; Xa = Xa + N[near] * np.maximum(0, 1.3 - ((Xa - Xl[near]) * N[near]).sum(1))[:, None]          # (never in the robe)
                near = tr_.query(Xa)[1]; dn_ = ((Xa - Xl[near]) * N[near]).sum(1); Xa = Xa - N[near] * (np.maximum(0, dn_ - .55) * step(.20, .03, ua[:, 1]))[:, None]          # (at the top the belt holds it: close to the robe, or it stands off his belly like the rim of a barrel)
                fl = (np.cross(Xa[Ta[:, 1]] - Xa[Ta[:, 0]], Xa[Ta[:, 2]] - Xa[Ta[:, 0]]) * Na[Ta[:, 0]]).sum() < 0; Ta = Ta[:, ::-1] if fl else Ta; ra = meta['rects']['apron']; Ua = np.stack([.5 + (ra[0] + q3 + ua[:, 0] * (ra[2] - ra[0] - 6)) / P.HALF / 2, (ra[1] + q3 + ua[:, 1] * (ra[3] - ra[1] - 6)) / P.HALF], -1); aa, ha = shaded(Xa, Na, Ta, (E, F_)); T = np.concatenate([T, Ta + len(Xl)]); slot = np.r_[slot, np.full(len(Xa), P.SLOT[spec['clothes']['apron'].get('slot', 'linen')])]; Xl, N, UV, bi, bw, ao, hz = [np.concatenate(z) for z in ((Xl, Xa), (N, Na), (UV, Ua), (bi, bi[near]), (bw, bw[near]), (ao, aa), (hz, ha))]; more = 1
            p4 = np.zeros((len(Xl), 4), np.int16); p4[:, :3] = np.round(Xl * P.Q); p4[:, 3] = slot; n4 = np.zeros((len(Xl), 4), np.int8); n4[:, :3] = np.round(N / np.linalg.norm(N, axis=1)[:, None] * 127); wi = np.floor(bw * 255 + .5).astype(int); wi[:, 0] += 255 - wi.sum(1); op = np.zeros((len(Xl), 4), np.int8); op[:, 3] = np.round(np.clip(1 - ao, 0, 1) * 127)
            for q, a in (('pos', p4), ('nrm', n4), ('uv', np.round(np.clip(UV, 0, 1) * 65535).astype(np.uint16)), ('bi', bi.astype(np.uint8)), ('bw', wi.astype(np.uint8)), ('hz', hz), ('open', op)): acc[q].append(a.ravel())
            acc['idx'].append((T + n0).astype(np.uint16).ravel()); m['poses'][pose] = dict(apron=more, short=int(sk.get('hem', 2.) > 28), at=i0, n=int(T.size), bind={b: W_[pose]['down'][b] for b in BONES}); n0 += len(Xl); i0 += T.size
        off = 0
        for q, a in acc.items(): a = np.concatenate(a); b = a.tobytes(); m['buf'][q] = [off, int(a.size), a.dtype.name]; b += b'\0' * (-len(b) % 4); parts.append(b); off += len(b)
        m['n'] = n0; os.makedirs(out + '/laps', exist_ok=True); SH._write(f'{out}/laps/{who}{tail}.laps', m, b''.join(parts)); print(who + tail, ' '.join(res), 'corners', n0, 'triangles', i0 // 3, os.path.getsize(f'{out}/laps/{who}{tail}.laps') // 1024, 'KB')
    for w in [who] + [a for a, b in SAME.items() if b == who]:          # the bodies' files say that there are such robes
      for t in ('', '_m', '_s'):
        q = f'{out}/{w}{t}.person'
        if not os.path.exists(q): continue
        m, b = SH._open(q); m['laps'] = sorted(set(res) | set(m.get('laps', [])) if poses else set(res)); SH._write(q, m, b)
if __name__ == '__main__': make(sys.argv[1], sys.argv[2], sys.argv[3:] or None)
