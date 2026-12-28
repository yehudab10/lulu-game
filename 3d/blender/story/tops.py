"""A WIDE BLOUSE OVER ARMS THAT ARE HELD SOMEWHERE: python tops.py <who> <people dir> [pose …]
The blouse is cut for arms that hang. Here it's let fall, in Blender, over arms held forward, held high, and straight up (the arms of the game: poses.mjs), and what differs from the bent one is kept
as a correction for each corner, in the pattern's own space. look/person.js mixes them in by where each arm really is, so nothing ever jumps. Written into the person's own files (about 25 KB each)."""
import sys, os, json, subprocess, hashlib, inspect, numpy as np, bpy, person as P, over as O, body as B, wear as W, cloth as C, shade as SH, lap as L
from sdf import *
from scipy.ndimage import gaussian_filter
from scipy.interpolate import CubicSpline
HERE = os.path.dirname(os.path.abspath(__file__)); WHO = ('atara', 'atarahand', 'grandpa', 'grandpahand', 'hadas', 'chanan', 'meryt', 'senbi', 'neighbor', 'neighborman', 'roadwoman', 'roadman', 'mother', 'father', 'miriam', 'yose', 'yose1', 'maid', 'oldman', 'someman', 'somewoman', 'elazar', 'elazaroil', 'torchman', 'levi', 'elazar25', 'mama', 'miriam18', 'shimon', 'shimonold', 'shimonpots', 'shappira', 'shappira17', 'shappirahand', 'shappira17hand'); FRAMES, REST, HOLDS = 14, 50, .8; HOLD = ('hang', 'stick', 'front', 'high', 'far', 'up', 'head')
class _Got(Exception): pass
def pattern(BP, J, a):
    """the cut of the blouse, its seams and pins, as over.gown lays them out (it's called, and stopped before it falls)"""
    keep = O.C.drape
    def grab(rest, start, quads, pins, collide, **k): raise _Got(rest, start, quads, pins, collide, k)
    O.C.drape = grab
    try: O.gown(BP, J, **a)
    except _Got as g: return g.args
    finally: O.C.drape = keep
def fall(rest, start, quads, pins, still, moving, held, bend=1.2, mass=.36):
    """held = where the corners that are pinned want to be at every step (the hole for the head stays; the fold on top of the arm goes along with it, lightly, down to the elbow: a sleeve that has slipped to the shoulder is true, and not wanted)"""
    S = .01; Y = lambda X: np.stack([X[:, 0], -X[:, 2], X[:, 1]], -1) * S; C.reset(); sc = bpy.context.scene; n = len(moving); sc.frame_start = 1; sc.frame_end = (n - 1) * FRAMES + 1 + REST; sc.gravity = (0, 0, -9.81); cols = [C.obj('body', Y(still[0]), still[1])]
    def moves(o, Xs):
        for i, X in enumerate(Xs):
            q = o.shape_key_add(name=f's{i}', from_mix=False); q.data.foreach_set('co', Y(X).astype(np.float32).ravel())
            for j, v_ in ((i - 1, 0.), (i, 1.), (i + 1, 0.)):
                if 0 <= j < n: q.value = v_; q.keyframe_insert('value', frame=1 + j * FRAMES)
        act = o.data.shape_keys.animation_data.action
        for f in act.fcurves if len(getattr(act, 'fcurves', [])) else [f for l in act.layers for st in l.strips for b in st.channelbags for f in b.fcurves]:
            for kp in f.keyframe_points: kp.interpolation = 'LINEAR'
    c = C.obj('arms', Y(moving[0][0]), moving[0][1]); c.shape_key_add(name='Basis'); cols.append(c); moves(c, [X for X, _ in moving])
    for o in cols: o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .003; o.collision.cloth_friction = 20
    o = C.obj('cloth', Y(start), quads); o.shape_key_add(name='Basis'); q = o.shape_key_add(name='rest'); q.data.foreach_set('co', Y(rest).astype(np.float32).ravel()); q.value = 0.; moves(o, held); g = o.vertex_groups.new(name='pin'); [g.add([int(i)], float(pins[i]), 'REPLACE') for i in np.nonzero(pins > 0)[0]]
    m = o.modifiers.new('cloth', 'CLOTH'); s = m.settings; s.quality = 8; s.mass = mass; s.air_damping = 1.4; s.tension_stiffness = s.compression_stiffness = 14; s.shear_stiffness = 5; s.bending_stiffness = bend; s.tension_damping = s.compression_damping = 8; s.bending_damping = 1.2; s.vertex_group_mass = 'pin'; s.pin_stiffness = 30; s.rest_shape_key = o.data.shape_keys.key_blocks['rest']
    cs = m.collision_settings; cs.use_collision = True; cs.distance_min = .004; cs.collision_quality = 4; cs.use_self_collision = False; m.point_cache.frame_start = 1; m.point_cache.frame_end = sc.frame_end
    for fr in range(1, sc.frame_end + 1): sc.frame_set(fr)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); X = np.zeros(len(e.data.vertices) * 3, np.float32); e.data.vertices.foreach_get('co', X); X = X.reshape(-1, 3) / S; return np.stack([X[:, 0], X[:, 2], -X[:, 1]], -1)
def thick(m, b, names, at, n=6):
    """how thick the bare arm is, from the shoulder to the elbow and from there to the wrist (metres): person.js keeps the sleeve off it, however it's held"""
    arr = lambda q: np.frombuffer(b, m['buf'][q][2], m['buf'][q][1], m['buf'][q][0]); X = arr('pos').reshape(-1, 4)[:, :3] / m['q']; own = [X[r[0]:r[0] + r[1]] for q, r in m['parts'].items() if q in ('uparmL', 'handLb', 'handLp')]
    if not own: return None
    X = np.concatenate(own); out = []
    for u, v in (('armL', 'foreL'), ('foreL', 'handL')):
        a, d = at[u], at[v] - at[u]; t = ((X - a) @ d) / (d @ d); r = np.linalg.norm(X - a - t[:, None] * d, axis=1); ok = (r < 9) & (t > -.05) & (t < 1.05); c = np.linspace(0, 1, n); R = np.array([np.percentile(r[ok & (np.abs(t - q) < .14)], 85) if (ok & (np.abs(t - q) < .14)).sum() > 3 else np.nan for q in c]); g = ~np.isnan(R); out.append(np.interp(c, c[g], R[g]))
    out[0][-1] = out[1][0] = max(out[0][-1], out[1][0]); return [[round(float(q) * .01, 4) for q in r] for r in out]
def make(who, out, poses=HOLD):
    import make as MK; body = L.SAME.get(who, who); spec = MK.PEOPLE[who]; BP = spec.get('body', {}); f = B.body(BP); fna = B.body(BP, arms=False); J = f.J; k = J['k']; limb = BP.get('limb', 1.); a = {**P.DEF.get('gown', {}), **spec['clothes']['gown']}; pc = P.pieces(spec)['gown']; G = P.cached('gown', *pc); R = G[..., :3]; nv, nu = R.shape[:2]
    way = json.loads(subprocess.run(['node', HERE + '/poses.mjs', f'{out}/{who}_m.person'], capture_output=True, text=True).stdout)['arms']; mat = lambda q: np.array(q, float).reshape(4, 4).T * [[1, 1, 1, 100], [1, 1, 1, 100], [1, 1, 1, 100], [1, 1, 1, 1]]
    meta, _ = SH.read(f'{out}/{who}_m.person'); at = {b: np.array(c) for b, _, c in meta['bones']}; names = [b[0] for b in meta['bones']]
    def skin(step_):          # every bone's own movement away from the pattern, seen from the breast
        T = lambda b: mat(step_[b]) @ np.block([[np.eye(3), -at[b][:, None]], [np.zeros((1, 3)), 1]]); C0 = np.linalg.inv(T('chest')); return {b: C0 @ T(b) for b in step_}
    arms = lambda M: (lambda p: (np.concatenate([q[0] for q in p]), np.concatenate([q[1] + i * len(p[0][0]) for i, q in enumerate(p)])))([L.tube(P1[0], P1[1], *r_) for P1, r_ in [((( (M['arm' + s] @ [*at['arm' + s], 1])[:3]), (M['fore' + s] @ [*at['fore' + s], 1])[:3]), (4.7 * k * limb, 3.8 * k * limb)) for s in 'LR'] + [(((M['fore' + s] @ [*at['fore' + s], 1])[:3], (M['hand' + s] @ [*at['hand' + s], 1])[:3]), (3.7 * k * limb, 2.7 * k)) for s in 'LR']])
    res = {}
    for pose in [q for q in poses if (q in spec['holds'] if spec.get('holds') else not spec.get('light') or q in ('hang', 'front', 'far'))]:          # (light: three ways are enough)
        key = [body, 'from rest', pose, way[pose]['path'], pc[0], hashlib.md5((inspect.getsource(fall) + inspect.getsource(L.tube) + str((FRAMES, REST, HOLDS))).encode()).hexdigest()]
        def run():
            flat, _, _, pins, _, _ = pattern(BP, J, a); n1, n2, n3 = 15, 15, 12; H_ = n1 + 2 * n2 + n3 + n1; ids = np.arange(nv * nu).reshape(nv, nu); last = ids[-1].copy()
            for i in range(n1, n1 + n2 + 1): last[H_ - i] = last[i]; last[(nu - (H_ - i)) % nu] = last[nu - i]
            ids[-1] = last; _, inv = np.unique(ids, return_inverse=True); inv = inv.reshape(nv, nu); ri = np.unique(np.r_[np.arange(0, nv, 2), nv - 1]); half = np.ix_(ri, np.arange(0, nu, 2)); us, iv = np.unique(ids[half], return_inverse=True); iv = iv.reshape(len(ri), nu // 2)          # every second thread: a quarter of the time, and calmer folds
            back = np.zeros(nv * nu, int); back[ids.ravel()] = inv.ravel(); flat, pins = flat[back[us]], np.asarray(pins, float)[back[us]]; quads = np.stack([iv[:-1], np.roll(iv, -1, 1)[:-1], np.roll(iv, -1, 1)[1:], iv[1:]], -1).reshape(-1, 4); X0 = R.reshape(-1, 3)[us]
            still = C.solid(lambda p: fna(p) - .5, (-30, 60, -26), (30, 150, 28), 1.6); ways = [{b_: np.eye(4) for b_ in at}] + [skin(q) for q in way[pose]['path']]
            ax, ay = np.abs(flat[:, 0]) / k, 138 - flat[:, 1] / k; sh = J['arm'][0] / k; up_ = step(sh - 2, sh + 5, ax); hold = HOLDS * step(sh, sh + 6, ax) * step(sh + 30, sh + 24, ax) * step(7., 3.5, ay); h4 = np.c_[X0, np.ones(len(X0))]; held = []
            for M in ways: Z = X0.copy(); q = hold > 0; [Z.__setitem__(q & (X0[:, 0] * g > 0), (X0 + ((h4 @ M['arm' + s].T)[:, :3] - X0) * up_[:, None])[q & (X0[:, 0] * g > 0)]) for s, g in (('L', 1), ('R', -1))]; held.append(Z)
            return fall(flat, X0, quads, np.maximum(pins, hold), still, [arms(M) for M in ways], held)[iv]
        Qh = P.cached('top', key, run); Qh = np.stack([gaussian_filter(Qh[..., c], (.5, .5), mode=('nearest', 'wrap')) for c in range(3)], -1); ri = np.unique(np.r_[np.arange(0, nv, 2), nv - 1]); Qw = np.concatenate([Qh[:, -4:], Qh, Qh[:, :4]], 1); Qw[-4:] = np.stack([gaussian_filter(Qw[-4:, :, c], (0, 1.1), mode='nearest') for c in range(3)], -1); res[pose] = CubicSpline(np.arange(-8, nu + 8, 2), CubicSpline(ri, Qw, axis=0)(np.arange(nv)), axis=1)(np.arange(nu)); res[pose] = P.sewn(res[pose])
    R = P.sewn(R)          # (as in the file: person.py)
    TH = thick(*SH._open(f'{out}/{who}.person'), names, at) if spec.get('barearm') else None
    for tail in ('', '_m', '_s'):
        p = f'{out}/{who}{tail}.person'; m, b = SH._open(p); arr = lambda q: np.frombuffer(b, m['buf'][q][2], m['buf'][q][1], m['buf'][q][0]); i0, n = m['parts']['gown'][:2]; X = arr('pos').reshape(-1, 4)[i0:i0 + n, :3] / m['q']; N = arr('nrm').reshape(-1, 4)[i0:i0 + n, :3] / 127.; bi = arr('bi').reshape(-1, 4)[i0:i0 + n]; bw = arr('bw').reshape(-1, 4)[i0:i0 + n] / 255.; uv = arr('uv').reshape(-1, 2)[i0:i0 + n]
        su, sv = next((s_, t_) for s_ in range(1, 13) for t_ in range(1, 13) if P.sheet(R, True, s_, t_)[0].shape[0] == n and np.abs(P.sheet(R, True, s_, t_)[0] - X).max() < .02); N0 = P.sheet(R, True, su, sv)[1]; fl = np.sign((N0 * N).sum()); m['tops'] = {}; m.pop('armR', None); m.update(armR=TH) if TH else None; cut = min([m['buf'][q][0] for q in m['buf'] if q.startswith('g_')] or [len(b)]); b = b[:cut]; [m['buf'].pop(q) for q in list(m['buf']) if q.startswith('g_')]
        for pose, Q in res.items():
            Y_, NY, _, _ = P.sheet(Q, True, su, sv); NY = NY * fl; M = skin(way[pose]['down']); I4 = np.eye(4); A = np.stack([M.get(b_, I4) for b_ in names]); Mv = np.einsum('ij,ijkl->ikl', bw, A[bi]); D = np.einsum('ijk,ik->ij', np.linalg.inv(Mv), np.c_[Y_, np.ones(n)])[:, :3] - X; Nr = np.einsum('ikj,ik->ij', Mv[:, :3, :3], NY); Nr /= np.linalg.norm(Nr, axis=1)[:, None] + 1e-6
            far = np.linalg.norm(D, axis=1); D *= np.minimum(1, 26 / np.maximum(far, 1e-6))[:, None]; w = (step(1.2 * k, 7. * k, np.abs(X[:, 0])) * np.maximum(step(8.6 * k, 13. * k, np.hypot(X[:, 0], X[:, 2] + 1.2)), step(131 * k, 126 * k, X[:, 1])))[:, None]; D = D * w; dn = (Nr - N) * w; q = np.concatenate([np.round(D * 100), np.round(np.clip(dn, -2, 2) * 100)], 1).astype(np.int16).tobytes(); b = b + b'\0' * (-len(b) % 4); m['buf']['g_' + pose] = [len(b), n * 6, 'int16']; b += q
            d = lambda u_, v_: (lambda e: [round(float(z), 4) for z in e / np.linalg.norm(e)])((M[v_] @ [*at[v_], 1])[:3] - (M[u_] @ [*at[u_], 1])[:3]); m['tops'][pose] = dict(arm=d('armL', 'foreL'), fore=d('foreL', 'handL'))
        SH._write(p, m, b); print(who + tail, 'blouse', ' '.join(res), f'{su}x{sv}', len(b) // 1024, 'KB', 'mean', {q: round(float(np.abs(res[q] - R).mean()), 1) for q in res})
if __name__ == '__main__': make(sys.argv[1], sys.argv[2], tuple(sys.argv[3:]) or HOLD)
