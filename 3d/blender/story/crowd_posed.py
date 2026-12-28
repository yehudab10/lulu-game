"""The people on the mount as small shapes for look/crowd.js: Kohanim, Levi'im with every instrument, men who dance, women and girls at the rail, boys on the ladders. Each stands the way the real body stands on the bench (mount.html), with what it carries.
node crowd_poses.js <poses>; python crowd_posed.py <people dir> <poses> <out dir>   → crowd_posed.crowd. Kinds, whose body, what they do, triangles: crowd_posed.json.
Whoever plays or carries doesn't swing the arms; `hands` (crowd.js, radians) lifts the right arm of a player a little, or the whole arm with the torch. kinds[…].tip = where the torch burns."""
import sys, os, json, struct, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); LEFT = dict(kinnor=170, nevel=180, chalil=48, cymbal=70, trumpet=60, torch=44, logs=110, oiljug=150)
HUE = dict(oiljug=[.95, .72, .60], logs=[.80, .68, .58], kinnor=[.85, .68, .55], nevel=[.85, .68, .55], torch=[.8, .7, .6], cymbal=[1, 1, 1], trumpet=[1, 1, 1])          # (their painted surface makes them darker and warmer; here there's only the color)
WHITE = ['#f3efe4', '#ece6d6', '#f0eadc']; FEAST = ['#e6dcc2', '#dccfae', '#d8c49a', '#c9b48c', '#cbbfa6', '#c2a878', '#b7a47e', '#a9b0a0']; WOMEN = ['#6f9270', '#87957c', '#b98a5c', '#8493a0', '#a87058', '#c08a4a', '#7c7f9a', '#9a7a86']; BANDS = ['#7c4636', '#35503f', '#34466e', '#5d3a48', '#6a5a3e']
def parts_of(T):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = T.max() + 1; return connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (n, n)), directed=False)[1]
def thing(t):
    import person as P_
    """what a hand holds, with a tenth of its triangles and without what's thinner than a finger at ten metres (strings, holes)"""
    X = np.array(t['V']).reshape(-1, 3) * 100; C = np.array(t['C']).reshape(-1, 3); C = C / 255. if C.max() > 1.01 else C;
    if t['id'] == 'torch': a = np.array(t['tip']) * 100; u = X.mean(0) - a; u /= np.linalg.norm(u); d = X - a; X = a + u * (d @ u)[:, None] + (d - u * (d @ u)[:, None]) * 1.5          # (thicker than it is, or nobody sees it from ten metres)
    T = np.array(t['T']).reshape(-1, 3); _, f, inv = np.unique(np.round(X * 30).astype(int), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); T = inv[T]; Xu, Cu = X[f], C[f]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; lab = parts_of(T); keep = np.ones(len(T), bool)
    for c in np.unique(lab[T[:, 0]]):
        q = Xu[lab == c]; s = np.linalg.svd(q - q.mean(0), compute_uv=False) / np.sqrt(len(q)) if len(q) > 3 else [0, 0, 0]
        if s[2] < .2:          # (a string is bent over its bridge: thin in the third direction only)
            keep[lab[T[:, 0]] == c] = False
    T = T[keep]; us, T = np.unique(T, return_inverse=True); T = T.reshape(-1, 3); Xu, Cu = Xu[us], Cu[us]; n = LEFT[t['id']]; X2, T2 = P_.decimated(Xu, T, min(1., n / len(T))) if len(T) > n else (Xu, T); from scipy.spatial import cKDTree; C2 = Cu[cKDTree(Xu).query(X2)[1]]
    fn = np.cross(X2[T2[:, 1]] - X2[T2[:, 0]], X2[T2[:, 2]] - X2[T2[:, 0]]); N = np.zeros_like(X2); [np.add.at(N, T2[:, i], fn) for i in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; return X2, N, C2, T2
# their names on the mount (ci/gfx-mikdash, crowd_mount.py) → mine, and whose clothes they choose their colors from
FOR = (('kohen', 'kohen', 'kohen'), ('kohen_carry', 'kohen_wood', 'kohen'), ('levi_lyre', 'levi_kinnor', 'man_cloth'), ('levi_harp', 'levi_nevel', 'man_cloth'), ('levi_pipe', 'levi_chalil', 'man_cloth'), ('levi_cymbal', 'levi_cymbal', 'man_cloth'), ('levi_trumpet', 'levi_trumpet', 'man_cloth'), ('dancer', 'dancer_torch', 'man_cloth'), ('dancer2', 'dancer_torch2', 'man_cloth'), ('dancer3', 'dancer_torch3', 'man_cloth'), ('dancer4', 'dancer_up', 'man_cloth'), ('man_clap', 'man_clap', 'man_cloth'), ('man_cheer', 'man_up', 'man_cloth'), ('woman_clap', 'woman_clap', 'woman'), ('woman_rail', 'woman_rail', 'woman'), ('oldwoman_rail', 'oldwoman_rail', 'woman'), ('girl_clap', 'girl_clap', 'girl'), ('girl_rail', 'girl_rail', 'girl'), ('child_rail', 'child_rail', 'girl'), ('youth_climb', 'boy_ladder1', 'youth'), ('youth_climb2', 'boy_ladder2', 'youth'))
def into(made, J, src, names=None):
    """in crowd_mount.py, just before the lighter ones are made:  import crowd_posed; crowd_posed.into(made, J, src)   (names: only these)"""
    _, real = J.load(src + '/crowd_posed.crowd')
    for n, mine, kd in FOR:
        if names is not None and n not in names: continue
        z = real[mine]; q = {a: b for a, b in z['q'].items() if a in ('k', 'hip', 'knee', 'arm')}; q.update({'torch': z['q']['tip']} if 'tip' in z['q'] else {}); made[n] = ((z['P'], z['S'], z['C'], z['M'], z['T'], z['N']), q, kd)
if __name__ == '__main__':
    import crowd as K; from mathutils.bvhtree import BVHTree
    src, poses, out = sys.argv[1:4]; kinds = json.load(open(HERE + '/crowd_posed.json')); parts, meta = [], dict(kinds={}, buf={}, cloth=FEAST, hair=['#1f1611', '#2a1d15', '#3a261a', '#4a2f1e'], rim=.35)
    def put(name, A): meta['buf'][name] = [sum(map(len, parts)), int(A.size), A.dtype.name]; b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4))
    for kind, (who, do, n) in kinds.items():
        d = json.load(open(f'{poses}/{kind}.json')); V = np.array(d['V']).reshape(-1, 3) * 100; P, N, Cc, A, S, Mv, T, q, (m, X, Tf) = K.make(who, n, src, d['cloth'], posed=V); Mv = Mv.copy(); free = kind in ('kohen',)
        if not free: Mv[:, 2] = 0; Mv[:, 3] *= 1. if 'torch' in kind else .5 if kind.startswith('levi_k') or kind.startswith('levi_n') or 'clap' in kind else 0.
        if 'ladder' in kind: Mv[:] = 0
        bv = BVHTree.FromPolygons(X.tolist(), Tf.tolist())
        for s in 'LR':          # two dark eyes, wherever the face looks
            a, c = m['parts']['eye' + s][:2]; e = V[a:a + c]; mid = e.mean(0); hc = V[:m['parts']['head'][1]]; hc = hc[hc[:, 1] > mid[1] - 6].mean(0); f = mid - hc; f -= np.array([1., 0, 0]) * (f[0]); f /= np.linalg.norm(f); o_ = e[np.argmax(e @ f)] + f * .35; sx = np.array([1., 0, 0]) - f * f[0]; sx /= np.linalg.norm(sx); sy = np.cross(f, sx); r = .95; b = len(P)
            P = np.concatenate([P, o_ + np.stack([-sx * r * 1.25 - f * .25, -sy * r * .55, sx * r * 1.25 - f * .25, sy * r * .55])]); T = np.concatenate([T, [[b, b + 1, b + 2], [b, b + 2, b + 3]]]); N = np.concatenate([N, [f] * 4]); Cc = np.concatenate([Cc, [[.17, .12, .10]] * 4]); A = np.append(A, [1.] * 4); S = np.append(S, [7] * 4); Mv = np.concatenate([Mv, np.zeros((4, 4))])
        tip = None
        for t in d['things']:
            X2, N2, C2, T2 = thing(t); b = len(P); P = np.concatenate([P, X2]); N = np.concatenate([N, N2]); Cc = np.concatenate([Cc, np.clip(C2 * HUE.get(t['id'], [.86] * 3), 0, 1)]); A = np.append(A, np.full(len(X2), .85)); S = np.append(S, np.full(len(X2), 7)); w = np.zeros((len(X2), 4)); w[:, 3] = 1. if t['id'] == 'torch' else 0; Mv = np.concatenate([Mv, w]); T = np.concatenate([T, T2 + b]); tip = t.get('tip', tip)
        # all of it stands on y = 0 but the boys, whose lower foot does
        if 'ladder' in kind: P[:, 1] += 0
        p4 = np.zeros((len(P), 4), np.int16); p4[:, :3] = np.clip(np.round(P * 100), -32000, 32000); p4[:, 3] = S; n4 = np.zeros((len(P), 4), np.int8); n4[:, :3] = np.round(N * 127); c4 = np.concatenate([Cc, A[:, None]], 1); put(kind + '_p', p4); put(kind + '_n', n4); put(kind + '_c', np.round(np.clip(c4, 0, 1) * 255).astype(np.uint8)); put(kind + '_m', np.round(np.clip(Mv, 0, 1) * 255).astype(np.uint8)); put(kind + '_i', T.astype(np.uint16).ravel())
        if kind.startswith('kohen'): q['main'] = q['second'] = WHITE
        elif 'woman' in kind or 'girl' in kind or 'child' in kind: q['main'] = WOMEN; q['second'] = BANDS
        else: q['second'] = BANDS
        if tip: q['tip'] = [round(float(x), 3) for x in tip]
        if who in ('torchman', 'shimonold', 'oldman'): q['hair'] = ['#d2ccc2', '#c4bdb2', '#a9a298']
        meta['kinds'][kind] = dict(n=len(P), t=len(T), **q); print(kind, 'triangles', len(T), 'corners', len(P), tip or '')
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(out + '/crowd_posed.crowd', 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts)); print('KB', os.path.getsize(out + '/crowd_posed.crowd') // 1024)
