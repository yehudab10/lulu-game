"""A body's own shadow, baked into its corners (see 3d/docs/gfx/PROOFS.md, proof A).
For every corner of a .person: how high the body itself stands round it, in 8 directions, one byte each (0 = open, 255 = shut to the zenith).
   python horizon.py <people dir> <out dir> oro oro_m mose …        (needs numpy, trimesh, embreex; a second or two a person)
The frame round a corner is worked out from its normal exactly as the shader does it (SHADER in people-shade.js): nothing else is stored."""
import sys, json, struct, numpy as np, trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
AZ, EL, REACH = 8, 12, 38.          # directions round, steps up, cm: what's further off is somebody else's shadow
def read(p):
    b = open(p, 'rb').read(); L = struct.unpack('<I', b[4:8])[0]; m = json.loads(b[8:8 + L])
    A = lambda k: np.frombuffer(b, m['buf'][k][2], m['buf'][k][1], 8 + L + m['buf'][k][0])
    return m, A
def frame(N8):
    N = N8.astype(float); N /= np.linalg.norm(N, axis=1)[:, None]; up = np.where(np.abs(N8[:, 1:2].astype(int)) < 114, [[0., 1, 0]], [[1., 0, 0]])
    T = np.cross(up, N); T /= np.linalg.norm(T, axis=1)[:, None]; return N, T, np.cross(N, T)
def bake(path):
    m, A = read(path); X = A('pos').reshape(-1, 4)[:, :3] / m['q']; N8 = A('nrm').reshape(-1, 4)[:, :3]; I = A('idx').reshape(-1, 3).astype(int)
    bi, bw = A('bi').reshape(-1, 4), A('bw').reshape(-1, 4); names = [q[0] for q in m['bones']]; top = np.array(names)[bi[np.arange(len(bi)), bw.argmax(1)]]
    arm = lambda s: np.array([t.endswith(s) and not t.startswith(('leg', 'shin', 'foot', 'clav')) and t[:2] not in ('sk',) and t not in ('hips',) for t in top])
    g = np.where(arm('L'), 1, np.where(arm('R'), 2, 0)); N, T, B = frame(N8); H = np.zeros((len(X), AZ)); tg = np.array([np.bincount(g[t], minlength=3).argmax() for t in I])
    rng = np.random.default_rng(4)
    for k in range(3):              # an arm shades itself, not the breast behind it: it won't stay where it hangs in the pattern
        v = np.nonzero(g == k)[0]; t = I[tg == k]
        if not len(v) or not len(t): continue
        R = RayMeshIntersector(trimesh.Trimesh(X, t, process=False))
        for a in range(AZ):
            for e in range(EL):
                el = np.arcsin((e + .5) / EL); az = (a + rng.uniform(-.35, .35, len(v))) * 2 * np.pi / AZ          # (equal steps of height = equal light)
                D = N[v] * np.sin(el) + (T[v] * np.cos(az)[:, None] + B[v] * np.sin(az)[:, None]) * np.cos(el); O = X[v] + N[v] * .22 + D * .12
                tri = R.intersects_first(O, D); hit = tri >= 0
                if hit.any(): c = X[t[tri[hit]]].mean(1); hit[np.nonzero(hit)[0][np.linalg.norm(c - O[hit], axis=1) > REACH]] = False
                H[v, a] += hit / EL
    # corners at the same place with the same normal agree, and each takes a little from its neighbours: no speckles
    key = np.unique(np.round(np.c_[X * 20, N8 / 12]).astype(int), axis=0, return_inverse=True)[1].ravel(); 
    S = np.zeros((key.max() + 1, AZ)); np.add.at(S, key, H); H = (S / np.bincount(key)[:, None])[key]
    # the frame turns from corner to corner: smooth in the world, not in the frame -> only along edges whose frames agree
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); e = e[((T[e[:, 0]] * T[e[:, 1]]).sum(1) > .94) & ((N[e[:, 0]] * N[e[:, 1]]).sum(1) > .8)]
    for _ in range(1): S = H * 2; c = np.full(len(H), 2.); np.add.at(S, e[:, 0], H[e[:, 1]]); np.add.at(c, e[:, 0], 1); H = S / c[:, None]
    return np.round(np.clip(H, 0, 1) * 255).astype(np.uint8)
if __name__ == '__main__':
    src, out, *who = sys.argv[1:]
    for n in who: H = bake(f'{src}/{n}.person'); H.tofile(f'{out}/{n}.hz'); print(n, len(H), 'corners', H.nbytes // 1024, 'KB, mean', round(H.mean() / 255, 3))
