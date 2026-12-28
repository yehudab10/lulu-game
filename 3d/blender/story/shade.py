"""The last step of a person, on the finished files (recipes A and C of the graphics session, docs/gfx/PROOFS.md on ci/gfx-research):
   folds   worked into the three pictures of the clothes, once (the .person file remembers it)
   horizon how high the body stands round each of its own corners, 8 bytes a corner, for its own shadow (person.js › hzSee). Again after every change of body or clothes.
   python shade.py <people dir> [who …]      needs numpy, scipy, pillow, trimesh, embreex"""
import sys, os, glob, json, struct, numpy as np, trimesh
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
from scipy.ndimage import gaussian_filter as blur
def _open(p): b = open(p, 'rb').read(); L = struct.unpack('<I', b[4:8])[0]; return json.loads(b[8:8 + L]), b[8 + L:]
def _read(p): m, b = _open(p); return m, lambda k: np.frombuffer(b, m['buf'][k][2], m['buf'][k][1], m['buf'][k][0])
read = _read
def _write(p, m, b): h = json.dumps(m, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(p, 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b)
AZ, EL, REACH = 8, 12, 38.          # directions round, steps up, cm: what's further off is somebody else's shadow
def frame(N8):
    N = N8.astype(float); N /= np.linalg.norm(N, axis=1)[:, None]; up = np.where(np.abs(N8[:, 1:2].astype(int)) < 114, [[0., 1, 0]], [[1., 0, 0]])
    T = np.cross(up, N); T /= np.linalg.norm(T, axis=1)[:, None]; return N, T, np.cross(N, T)
def bake(path):
    m, A = _read(path); X = A('pos').reshape(-1, 4)[:, :3] / m['q']; N8 = A('nrm').reshape(-1, 4)[:, :3]; I = A('idx').reshape(-1, 3).astype(int)
    bi, bw = A('bi').reshape(-1, 4), A('bw').reshape(-1, 4); names = [q[0] for q in m['bones']]; top = np.array(names)[bi[np.arange(len(bi)), bw.argmax(1)]]
    arm = lambda s: np.array([t.endswith(s) and not t.startswith(('leg', 'shin', 'foot', 'clav')) and t[:2] not in ('sk',) and t not in ('hips',) for t in top])
    g = np.where(arm('L'), 1, np.where(arm('R'), 2, 0)); N, T, B = frame(N8); H = np.zeros((len(X), AZ)); tg = np.array([np.bincount(g[t], minlength=3).argmax() for t in I]); [tg.__setitem__((I[:, 0] >= m['parts'][q][0]) & (I[:, 0] < m['parts'][q][0] + m['parts'][q][1]), 9) for q in m.get('headcloth', {}).get('on', [])]          # (a cloth that may not be there throws no shadow)
   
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
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def noise(rng, u, v, fu, fv):       # soft, joins at u = 0 / 1
    g = rng.normal(size=(fv + 3, fu)); x = (u % 1) * fu; y = np.clip(v, 0, 1) * fv; i, j = np.floor(x).astype(int), np.floor(y).astype(int); a, b = x - i, y - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    return (g[j, i % fu] * (1 - a) + g[j, (i + 1) % fu] * a) * (1 - b) + (g[j + 1, i % fu] * (1 - a) + g[j + 1, (i + 1) % fu] * a) * b
ridge = lambda x: np.abs(np.sin(np.pi * x)) ** 1.35                 # a round back, a narrow valley: how cloth lies, the other way round from a wave
def sleeve(u, v, rng):              # u round the arm, v shoulder 0 … wrist 1. centimetres
    w = noise(rng, u, v, 4, 6) * .52 + noise(rng, u, v, 9, 14) * .16; h = 0
    for c, wide, n, amp, sl in ((.47, .15, 5.6, .62, 1), (.95, .13, 9., .40, -1), (.10, .16, 4.4, .42, 2)):       # elbow, wrist, below the shoulder
        k = np.exp(-((v - c) / wide) ** 2) * (.45 + .55 * step(-.6, .9, np.cos(2 * np.pi * (u - .25 * sl)) + .7 * noise(rng, u, v, 4, 4))); h = h + amp * k * ridge((v - c) * n / wide * .32 + .42 * sl * np.sin(2 * np.pi * u + sl) + w)
    return h + .22 * ridge(3 * u + .9 * v + w * 1.3) * (1 - np.exp(-((v - .47) / .2) ** 2))
def bodice(u, v, rng):              # u round the body (.5 = the breastbone), v neck 0 … waist 1
    w = noise(rng, u, v, 10, 5) * .28 + noise(rng, u, v, 22, 10) * .10; h = .48 * step(.55, 1., v) * ridge(19 * u + w * 1.4) * (.5 + .5 * step(-.5, .8, noise(rng, u, v, 9, 1)))
    for c in (.21, .79):            # pulls that fan out from the armpits
        s = 1 if c < .5 else -1; dx, dy = (u - c) * s * 2.4, v - .30; r = np.hypot(dx, dy) + 1e-3; a = np.arctan2(dy, dx); h = h + .55 * step(.62, .12, r) * step(.02, .10, r) * ridge(a * 2.3 + w) * step(-.9, .1, a) * step(1.9, 1.1, a)
    return h
def gown(u, v, rng):                # the dress in one piece: u round the hole for the head (0 = the back, .25 her left arm, .5 the breast), v outward: the sash in front and behind, the elbows at the sides
    w = noise(rng, u, v, 12, 6) * .30 + noise(rng, u, v, 26, 10) * .10; near = lambda c, r: step(r, r * .55, np.abs((u - c + .5) % 1 - .5)); fb = np.maximum(near(.5, .13), near(0., .13)); arm = np.maximum(near(.25, .15), near(.75, .15))
    some = lambda n, a, b: step(a, b, noise(rng, u, v, n, 2)); h = .34 * fb * step(.52, 1., v) * ridge(37 * u + w * 2.6) * some(13, -.3, .9)                                                        # gathered by the sash
    for c in (.14, .36, .64, .86): d = (u - c) * (1 if c in (.14, .64) else -1); h = h + .27 * near(c, .10) * step(.16, .42, v) * step(.86, .52, v) * ridge(15 * d - 1.6 * v + w * 1.6) * some(9, -.2, .9)                                 # long pulls from the shoulder to the sash
    e = np.where(u < .5, .25, .75); return h + arm * .30 * np.exp(-((v - .80) / .10) ** 2) * some(11, -.1, .9) * ridge(5.2 * v + 9. * (u - e) + w * 2.6)          # a few at the elbow, no two alike, and they run out
def work(src, out, name, amount=1.):
    m, A = read(f'{src}/{name}.person'); uv = A('uv').reshape(-1, 2) / 65535.; X = A('pos').reshape(-1, 4)[:, :3] / m['q']
    C = np.asarray(Image.open(f'{src}/{name}_c.webp').convert('RGB'), np.float32) / 255; N = np.asarray(Image.open(f'{src}/{name}_n.webp').convert('RGB'), np.float32) / 255; O = np.asarray(Image.open(f'{src}/{name}_ca.webp').convert('L').resize(C.shape[1::-1]), np.float32) / 255; C, N, O = C.copy(), N.copy(), O.copy(); HH, WW = O.shape
    for rect, part, fn, seed in (('sleeve', 'sleeveL', sleeve, 5), ('bodice', 'bodice', bodice, 9), ('gown', 'gown', gown, 7)):
        if rect not in m['rects'] or part not in m['parts']: continue
        x0, y0, x1, y1 = m['rects'][rect]; w, h = x1 - x0, y1 - y0; a, n = m['parts'][part][:2]; q = np.c_[uv[a:a + n, 0] * WW - WW / 2 - x0, uv[a:a + n, 1] * HH - y0]; gx, gy = np.meshgrid(np.arange(w) + .5, np.arange(h) + .5)
        P = LinearNDInterpolator(q, X[a:a + n])(gx, gy); bad = np.isnan(P[..., 0]); P[bad] = NearestNDInterpolator(q, X[a:a + n])(gx[bad], gy[bad]); P = np.stack([blur(P[..., i], 3) for i in range(3)], -1)
        H = fn(gx / w, gy / h, np.random.default_rng(seed)) * amount; H = blur(H, (1.6, 1.6), mode=('nearest', 'wrap')); du, dv = np.gradient(P, axis=1), np.gradient(P, axis=0); lu, lv = np.linalg.norm(du, axis=2) + 1e-3, np.linalg.norm(dv, axis=2) + 1e-3
        G = np.clip(np.gradient(H, axis=1) / lu, -1.1, 1.1)[..., None] * du / lu[..., None] + np.clip(np.gradient(H, axis=0) / lv, -1.1, 1.1)[..., None] * dv / lv[..., None]; s = np.s_[y0:y1, WW // 2 + x0:WW // 2 + x1]
        t = N[s] * 2 - 1; t = t / (np.linalg.norm(t, axis=2)[..., None] + 1e-6) - G * 1.15; N[s] = t / np.linalg.norm(t, axis=2)[..., None] * .5 + .5
        cav = np.clip((H - blur(H, 9, mode=('nearest', 'wrap'))) / (.16 * amount), -1.6, 1.3); O[s] *= 1 + .30 * np.minimum(cav, 0); lum = 1 + .10 * np.maximum(cav, 0) + .16 * np.minimum(cav, 0); C[s] *= lum[..., None] * (1 + np.array([-.03, 0, .035]) * np.maximum(-cav, 0)[..., None])
    q8 = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); ca = Image.open(f'{src}/{name}_ca.webp').size
    q8(C).save(f'{out}/{name}_c.webp', quality=90, method=5); q8(N).save(f'{out}/{name}_n.webp', quality=90, method=5); q8(np.clip(O, .02, 1)).resize(ca).save(f'{out}/{name}_ca.webp', quality=80, method=5)
def finish(d, who):
    """→ folded once, its own shadow in all its files"""
    m, b = _open(f'{d}/{who}.person')
    if not m.get('folds') and any(q in m['rects'] for q in ('gown', 'sleeve', 'bodice')) if 'rects' in m else False: work(d, d, who); m['folds'] = 1; _write(f'{d}/{who}.person', m, b)
    for s in ('', '_m', '_s'):
        p = f'{d}/{who}{s}.person'
        if not os.path.exists(p): continue
        H = bake(p); m, b = _open(p); q = H.tobytes()
        if 'hz' in m['buf']: o, n, _ = m['buf']['hz']; assert n == len(q); b = b[:o] + q + b[o + n:]
        else: m['buf']['hz'] = [len(b), len(q), 'uint8']; b += q
        _write(p, m, b); print(who + s, len(H), 'corners, own shadow', len(q) // 1024, 'KB')
if __name__ == '__main__':
    d = sys.argv[1]
    for w in sys.argv[2:] or sorted({os.path.basename(p)[:-7] for p in glob.glob(d + '/*.person')} - {q for q in (os.path.basename(p)[:-7] for p in glob.glob(d + '/*.person')) if q.endswith(('_m', '_s'))}): finish(d, w)
