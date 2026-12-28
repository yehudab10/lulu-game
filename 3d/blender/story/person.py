import inspect
"""A whole person: the head, hands, shoes and clothes put together on one skeleton, one mesh, one pair of pictures.
picture: 2048 × 1024. Left half = the head, right half = everything else. Colour + how open to the light | way the surface looks (body space) + gloss."""
import numpy as np, json, struct, os, sys, hashlib
from sdf import *
import braid as BR, locks as LK, body as B, cloth as C, head as H, hand as HD, wear as W, skin as K, face_paint as FP, face_rig as R, over as O
import small          # (a one-year-old's joints)
from paint import *
from scipy.ndimage import grey_closing
HALF = 1024; TAU = 2 * np.pi
RECT0 = dict(skirt=(0, 0, 1024, 430), veil=(0, 430, 420, 830), bodice=(420, 430, 1024, 690), collar=(420, 690, 1024, 760), sleeve=(420, 760, 800, 1024), hand=(800, 760, 1024, 1024), shoe=(0, 830, 200, 1024), eye=(200, 830, 330, 960), dark=(340, 840, 370, 870), teeth=(375, 840, 415, 870))
RECT = {}
SIZE = dict(skirt=(1000, 400), veil=(420, 380), hair=(420, 380), bodice=(560, 230), collar=(560, 66), sleeve=(360, 250), hand=(224, 264), shoe=(120, 120), eye=(130, 130), dark=(24, 24), teeth=(40, 24), ear=(90, 90), belt=(420, 36), apron=(260, 300), cap=(420, 210), puff=(180, 90), leg=(200, 330), cloak=(620, 400), braid=(120, 260), braidL=(100, 170), braidR=(100, 170), shawl=(420, 330), mantle=(640, 520), gown=(860, 400), tie=(420, 40), swaddle=(620, 420), lcap=(420, 200), wrap=(440, 230), kerchief=(420, 230), ktail=(60, 120), ktail2=(60, 120), patch=(112, 112), bands=(300, 200), sash=(440, 116), endA=(44, 300), endB=(44, 270), hat=(440, 230))
def layout(names, size={}):
    """puts the pieces of one outfit into the right half of the picture, as large as they'll go"""
    for f in np.arange(1.5, .3, -.02):
        fix = ('hand', 'eye', 'dark', 'teeth', 'ear'); it = sorted([(n, *(max(8, int(round(q * (min(f, 1.) if n in fix else f)))) for q in size.get(n, SIZE[n]))) for n in names], key=lambda t: -t[2]); sh = []; out = {}; ok = True      # shelves; what is left over a shelf's lower pieces is used again
        free = [(0, 0, HALF, HALF)]
        for n, w, h in it:
            if w > HALF: ok = False; break
            c = [(fy, fx, i) for i, (fx, fy, fw, fh) in enumerate(free) if fw >= w and fh >= h]
            if not c: ok = False; break
            _, _, i = min(c); fx, fy, fw, fh = free.pop(i); out[n] = (fx, fy, fx + w, fy + h); free += [q for q in ((fx + w, fy, fw - w, h), (fx, fy + h, fw, fh - h)) if q[2] > 6 and q[3] > 6]
        if ok: return out
    raise SystemExit('no room in the picture')
SLOT = dict(skin=0, main=1, second=2, linen=3, leather=4, hair=5, eye=6, fixed=7)
CACHE = os.environ.get('STORY_CACHE', '/tmp/story-cache'); os.makedirs(CACHE, exist_ok=True)
def cpath(name, key): return f'{CACHE}/{name}-{hashlib.md5(json.dumps(key, sort_keys=True, default=str).encode()).hexdigest()[:10]}.npy'
def cached(name, key, fn):
    p = cpath(name, key)
    if not os.path.exists(p): np.save(p, fn())
    return np.load(p)

# ------------------------------------------------------------------ bones
FN = ('index', 'middle', 'ring', 'little', 'thumb')
def skeleton(J, HK):
    """name, parent, place (cm)"""
    L = [('root', -1, (0, 0, 0)), ('hips', 0, J['hips']), ('spine', 1, J['spine']), ('chest', 2, J['chest']), ('neck', 3, J['neck']), ('head', 4, J['head'])]; ix = {n: i for i, (n, _, _) in enumerate(L)}
    def add(n, par, pos): ix[n] = len(L); L.append((n, ix[par], tuple(float(q) for q in pos)))
    for s, sg in (('L', 1), ('R', -1)):
        m = lambda q: (q[0] * sg, q[1], q[2]); add('clav' + s, 'chest', m(J['clav'])); add('arm' + s, 'clav' + s, m(J['arm'])); add('fore' + s, 'arm' + s, m(J['elbow'])); add('hand' + s, 'fore' + s, m(J['wrist']))
        for f in FN: add(f + '1' + s, 'hand' + s, m(HK[f][0] if f != 'thumb' else HK[f][0])); add(f + '2' + s, f + '1' + s, m(HK[f][1]))
        add('leg' + s, 'hips', m(J['leg'])); add('shin' + s, 'leg' + s, m(J['knee'])); add('foot' + s, 'shin' + s, m(J['ankle']))
    k = J['k']
    for i in range(8): a = i * np.pi / 4; add(f'sk{i}a', 'hips', (np.sin(a) * 17 * k, 74 * k, np.cos(a) * 15 * k - 1)); add(f'sk{i}b', f'sk{i}a', (np.sin(a) * 21 * k, 38 * k, np.cos(a) * 19 * k - 1))
    for i, x in enumerate((-11, 0, 11)): add(f'v{i}a', 'chest', (x * k, 130 * k, -11 * k)); add(f'v{i}b', f'v{i}a', (x * k, 108 * k, -14 * k))
    for s, sg in (('L', 1), ('R', -1)): add('sla' + s, 'root', np.array(J['arm']) * [sg, 1, 1]); add('slf' + s, 'root', np.array(J['elbow']) * [sg, 1, 1])          # wide sleeves: they go where the arm points, but their loose side hangs (rig.js)
    return L, ix
def blend(n, pairs):
    """pairs: [(bone, weight array)] → 4 strongest, adding up to 1"""
    W_ = np.zeros((n, max(b for b, _ in pairs) + 1), F)
    for b, w in pairs: W_[:, b] += w
    i = np.argsort(-W_, 1)[:, :4]; w = np.take_along_axis(W_, i, 1); return i, w / np.maximum(w.sum(1, keepdims=True), 1e-6)

class Mesh:
    def __init__(s): s.v = dict(X=[], N=[], UV=[], BI=[], BW=[], K=[], M=[], A=[]); s.t = []; s.n = 0; s.part = {}
    def add(s, name, X, N, UV, T, bi, bw, slot, mirror=1, sway=0.0):
        """UV in the whole picture 0…1; mirror 1 = the picture says how the surface lies, −1 the same seen in a mirror, 0 the corners say it"""
        n = len(X); f = lambda a: np.broadcast_to(np.asarray(a, F), (n,)).copy(); s.part[name] = (s.n, n, sum(map(len, s.t)) * 3, len(T) * 3); s.v['X'].append(X); s.v['N'].append(N); s.v['UV'].append(UV); s.v['BI'].append(bi); s.v['BW'].append(bw); s.v['K'].append(f(slot)); s.v['M'].append(f(mirror)); s.v['A'].append(f(sway)); s.t.append(np.asarray(T) + s.n); s.n += n
    def done(s): s.v = {k: np.concatenate(v) for k, v in s.v.items()}; s.t = np.concatenate(s.t)

def rectuv(name, uv):
    x0, y0, x1, y1 = RECT[name]; p = 3; u = (x0 + p + uv[:, 0] * (x1 - x0 - 2 * p)) / HALF; v_ = (y0 + p + uv[:, 1] * (y1 - y0 - 2 * p)) / HALF; return np.stack([.5 + u / 2, v_], -1)
def sheet(X, closed, su, sv, skirtlike=False):
    """the light copy of a sheet: every su-th thread, every sv-th row"""
    nv, nu = X.shape[:2]; iv = np.unique(np.append(np.arange(0, nv - 1, sv), nv - 1)); iu = np.arange(0, nu, su) if closed else np.unique(np.append(np.arange(0, nu - 1, su), nu - 1)); S_ = np.stack([gaussian_filter(X[..., c], (sv * .35, su * .35), mode=('nearest', 'wrap' if closed else 'nearest')) for c in range(3)], -1); L = S_[iv][:, iu]; L[0] = X[0, iu]; L[-1] = X[-1, iu]; N = gridnormals(X, closed)[iv][:, iu]; U = iu / nu if closed else iu / (nu - 1); V = iv / (nv - 1)
    if closed: L = np.concatenate([L, L[:, :1]], 1); N = np.concatenate([N, N[:, :1]], 1); U = np.append(U, 1.0)
    U, V = np.meshgrid(U, V); q = C.grid(L.shape[1], L.shape[0], False); d1 = np.linalg.norm(L.reshape(-1, 3)[q[:, 0]] - L.reshape(-1, 3)[q[:, 2]], axis=1) <= np.linalg.norm(L.reshape(-1, 3)[q[:, 1]] - L.reshape(-1, 3)[q[:, 3]], axis=1); T = np.where(d1[:, None], np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]], 1), np.concatenate([q[:, [0, 1, 3]], q[:, [1, 2, 3]]], 1)).reshape(-1, 3); return L.reshape(-1, 3), N.reshape(-1, 3), np.stack([U.ravel(), V.ravel()], -1), T
def outward(X, N, T, c):
    """turn a sheet the right way out (c = something inside it)"""
    A, Bq, D = X[T[:, 0]], X[T[:, 1]], X[T[:, 2]]; n = np.cross(Bq - A, D - A); s = ((X.mean(0) * 0 + A - c) * n).sum(); return (T if s > 0 else T[:, ::-1]), (N if ((X - c) * N).sum() > 0 else -N)
def decimated(X, T, ratio):
    import bpy; o = C.obj('d', X, T); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ratio; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = np.array([q.co for q in e.vertices], F); Q = np.array([list(p.vertices) for p in e.polygons]); bpy.data.objects.remove(o, do_unlink=True); return V, Q

# ------------------------------------------------------------------ painting
def cloth_paint(X, closed, size, rng, style, k=1.0, wear_=.5, weave=1.0, hem=0.0, wrap=None, strands=False):
    """a sheet of cloth → (colour as a tone round .8, the way it lies). Ridges are rubbed lighter, valleys go deep."""
    h, w = size; wrap = closed if wrap is None else wrap; md = ('nearest', 'wrap' if closed else 'nearest'); X = np.stack([gaussian_filter(X[..., q], (.7, .7), mode=md) for q in range(3)], -1); Xs = np.stack([gaussian_filter(X[..., q], (3., 3.), mode=md) for q in range(3)], -1); N = gridnormals(X, closed); Ns = gridnormals(Xs, closed); f_ = np.clip((N * Ns).sum(-1, keepdims=True), -1, 1); N = unit(N * np.clip(f_ * 2.2 - .6, 0, 1) + Ns * .55)
    if ((X - np.array([X[..., 0].mean(), 0, X[..., 2].mean()])) * v(1, 0, 1) * N).sum() < 0: N = -N
    lap = sum(np.roll(X, s, a) for a in (0, 1) for s in (1, -1)) / 4 - X; lap[0] = lap[1]; lap[-1] = lap[-2]
    if not closed: lap[:, 0] = lap[:, 1]; lap[:, -1] = lap[:, -2]
    cur = -(lap * N).sum(-1); cur = gaussian_filter(cur, 1.0); cur = np.tanh(cur / (np.std(cur) + 1e-4) * .7)
    for ax in (0, 1)[:1 if closed else 2]:          # the last threads have no neighbour to say which way they lie: they lie the way the cloth beside them does
        A_, c_ = np.moveaxis(N, ax, 0), np.moveaxis(cur, ax, 0)
        for o, i_ in ((0, 4), (1, 4), (2, 4), (3, 4), (-1, -5), (-2, -5), (-3, -5), (-4, -5)): g_ = np.clip((A_[o] * A_[i_]).sum(-1, keepdims=True) * 1.6 - .5, 0, 1); A_[o] = unit(A_[o] * g_ + A_[i_] * (1.02 - g_)); c_[o] = c_[i_] * .7
    N = resize(N, h, w); cur = resize(cur, h, w); t = .80 + .10 * wear_ * cur + .035 * noise(h, w, 60, rng, wrap); t = t - .10 * np.clip(-cur, 0, 1)
    hf = None
    if strands:                                     # hair falls from the parting: every strand runs the way a drop of water would
        XR = resize(X, h, w); du, dv = np.gradient(XR, axis=1), np.gradient(XR, axis=0); lu, lv = np.linalg.norm(du, axis=-1) + 1e-3, np.linalg.norm(dv, axis=-1) + 1e-3; g = np.stack([np.sign(XR[..., 0]) * .55 * step(24, 0, XR[..., 1].max() - XR[..., 1]), -1. + 0 * lu, 0 * lu - .12], -1); fu, fv = (g * du).sum(-1) / lu ** 2, (g * dv).sum(-1) / lv ** 2; fu, fv = gaussian_filter(fu, 6), gaussian_filter(fv, 6); m_ = np.hypot(fu, fv) + 1e-6; fu, fv = fu / m_, fv / m_; 
        if strands == 'comb': fu, fv = 0 * fu, 0 * fv + 1
        hf = np.arctan2(fv, fu)
        nz = noise(h, w, 5, rng, False, 2) + .7 * noise(h, w, 12, rng, False, 1); acc = nz.copy(); yy0, xx0 = np.mgrid[0:h, 0:w].astype(F)
        for sg_ in (1, -1):
            py, px_ = yy0.copy(), xx0.copy()
            for _ in range(16): vy, vx = map_coordinates(fv, [py, px_], order=0, mode='nearest'), map_coordinates(fu, [py, px_], order=0, mode='nearest'); py += sg_ * vy * 2.5; px_ += sg_ * vx * 2.5; acc += map_coordinates(nz, [py, px_], order=1, mode='nearest')
        q = acc / acc.std(); t = .60 + .13 * q + .10 * cur; gy_, gx_ = np.gradient(gaussian_filter(q, .8)); N = unit(N - (du / lu[..., None]) * np.clip(gx_ * .55, -.6, .6)[..., None] - (dv / lv[..., None]) * np.clip(gy_ * .55, -.6, .6)[..., None])
    yy = np.linspace(0, 1, h)[:, None]; T = np.stack([t * 1.0, t * .985, t * .97], -1); T *= 1 + .035 * np.stack([noise(h, w, 34, rng, wrap), 0 * t, -noise(h, w, 34, rng, wrap)], -1)
    if hem: d = step(1 - hem, 1.0, yy + .05 * noise(h, w, 40, rng, wrap)); T = T * (1 - .42 * d[..., None]) + np.array([.30, .24, .17], F) * .42 * d[..., None]
    N = unit(N); fl = np.full((h, w), np.pi / 2, F) + .25 * noise(h, w, 80, rng, wrap); A = np.concatenate([T, N], -1).astype(F); j = np.array([.028, .027, .030, .055, .055, .045], F)
    if style == 'film' and strands: A = dabs(A, hf.astype(F), rng, 30, 8, 'brush', 1.8, .05, None, wrap, j * .8)
    elif style == 'film':
        A = dabs(A, fl, rng, 34, 3.2, 'brush', 1.8, .3, None, wrap, j); A = dabs(A, fl, rng, 17, 3.0, 'brush', 1.5, .35, A, wrap, j * .8)
    elif style == 'carved':
        A = dabs(A, fl, rng, 40, 2.6, 'chisel', 2.6, .22, None, wrap, j * np.array([.6, .6, .6, 1.2, 1.2, 1.2], F))
    A[..., 3:] = unit(A[..., 3:]); return A
def step01_(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def woven(A):
    """Oro's belt: madder gone brown, a cream edge, a small stepped line of weld yellow down the middle"""
    h, w = A.shape[:2]; y = np.linspace(0, 1, h)[:, None]; x = np.arange(w)[None]; q = (x / 9.) % 4; st = np.where(q < 1, 0, np.where(q < 2, .10, np.where(q < 3, 0, -.10))); C_ = np.tile(np.array([.47, .24, .17], F), (h, w, 1)); C_[(np.abs(y - .5 - st) < .055)] = [.72, .56, .24]; C_[np.broadcast_to(np.abs(y - .5) > .40, (h, w))] = [.80, .73, .58]; C_ *= (.86 + .14 * np.sin(x * 2.1))[..., None] * (.80 + .20 * (A[..., :1] / .8)); return np.concatenate([C_.astype(F), A[..., 3:]], -1)
def wrapa(a): return (a + np.pi) % TAU - np.pi
def felt(A, X):
    """a round of red wool, cut with scissors, sewn down with big stitches: the one pure red in the story"""
    o_ = X.reshape(-1, 3).mean(0) * [1, 0, 1]; A[..., 3:] *= np.sign((A[..., 3:].reshape(-1, 3).mean(0) * o_).sum()); h, w = A.shape[:2]; y, x = np.meshgrid(np.linspace(-1, 1, h), np.linspace(-1, 1, w), indexing='ij'); r = np.hypot(x * np.sqrt(1 - y * y / 2), y * np.sqrt(1 - x * x / 2)); a = np.arctan2(y, x); m = A[..., :3].mean(-1, keepdims=True) / .8; rng = np.random.default_rng(12); nap = noise(h, w, 7, rng) * .5 + noise(h, w, 22, rng) * .5; C_ = np.array([.66, .135, .10], F) * (.35 + .65 * m) * (1 + .13 * nap)[..., None]
    n_ = A[..., 3:]; ex, ey = x / (r + .05), y / (r + .05); T1 = np.gradient(X, axis=1).mean((0, 1)); T2 = np.gradient(X, axis=0).mean((0, 1)); T1 /= np.linalg.norm(T1); T2 /= np.linalg.norm(T2); out = ex[..., None] * T1 + ey[..., None] * T2; rim = .5 * step(.90, 1., r) - .22 * np.exp(-((r - .84) / .05) ** 2); A[..., 3:] = unit(n_ + out * (rim * .8)[..., None] + (T1 * nap[..., None] + T2 * np.roll(nap, 3, 0)[..., None]) * .16)          # its edge turned under, thicker there
    C_ *= (1 - .13 * np.exp(-((r - .85) / .04) ** 2) - .22 * step(.96, 1.02, r))[..., None]; st = np.zeros((h, w), F)
    for q in np.arange(19) / 19 * TAU + rng.normal(0, .055, 19): ln, tl = rng.uniform(.085, .135), rng.normal(.35, .20); u = (r - .895) * np.cos(tl) + wrapa(a - q) * r * np.sin(tl); v_ = -(r - .895) * np.sin(tl) + wrapa(a - q) * r * np.cos(tl); st = np.maximum(st, step(ln, ln * .7, np.abs(u)) * step(.036, .016, np.abs(v_)))          # small stitches over the edge, not one like the other
    A[..., :3] = C_ * (1 - .85 * st[..., None]) + np.array([.27, .085, .07], F) * .85 * st[..., None]; return A
def ties(A):
    """the laces that hold a sleeve to the shoulder, over the shift's linen"""
    h, w = A.shape[:2]; y = np.linspace(0, 1, h)[:, None] * np.ones((1, w)); x = np.ones((h, 1)) * np.linspace(0, 1, w)[None]; m = np.zeros((h, w), F)
    for i, c in enumerate((.10, .29, .52, .71, .90)): sl = (.030 if i % 2 else -.026) * (y - .5); m = np.maximum(m, .85 * np.exp(-((x - c - sl) / .0065) ** 2)); m = np.maximum(m, .7 * np.exp(-((x - c - .016 + sl) / .005) ** 2) * (y > .30))
    A[..., :3] = A[..., :3] * (1 - m[..., None]) + np.array([.24, .15, .11], F) * m[..., None]; return A
def head_paint(P, L, style, size=1024):
    rng = np.random.default_rng(5); Fd = cached_fields(P); Fd = {q: resize(w, size, size) for q, w in Fd.items()}; C_ = FP.plan(Fd, P, L); fl = FP.flow(Fd, P); up = lambda a: resize(a, size, size) if a.shape[0] != size else a
    C_ = up(C_.astype(F)); N = unit(up(Fd['n'])); N2 = unit(up(Fd['n2'])); ao = up(Fd['ao']); d = up(Fd['lid']); inl = up(Fd['inl'].astype(F)); fine = np.clip(np.maximum(np.exp(-(d / .38) ** 2), inl), 0, 1); hm = up(Fd['hairmask'].astype(F)); s, c = up(np.sin(fl * 2)), up(np.cos(fl * 2)); fl = np.arctan2(s, c) / 2; A = np.concatenate([C_, N], -1).astype(F); j = np.array([.014, .013, .012, .02, .02, .02], F)
    mk0 = dict(lip=inl); y = up(Fd['p'][..., 1]); px = np.abs(up(Fd['p'][..., 0])); z = up(Fd['p'][..., 2]); mid = np.clip(np.exp(-((px - 2.6) / 2.6) ** 2 - ((y - .9) / 1.2) ** 2) + np.exp(-(px / 2.6) ** 2 - ((y + 5) / 3.2) ** 2), 0, 1) * (z > 4)
    nk = step01_(-8.6, -10.8, y) * step01_(9.2, 7.4, z); mid = np.maximum(mid, nk); fine = np.maximum(fine, .8 * nk)
    if style == 'film':
        A2 = np.concatenate([C_, unit(N * .55 + N2 * .45)], -1).astype(F); A = dabs(A2, fl, rng, 44, 2.0, 'brush', 2.2, .3, None, False, j * 1.2, where=1 - .95 * mid); A = dabs(A2 * [1, 1, 1, .4, .4, .4] + np.concatenate([0 * C_, N * .6], -1), fl, rng, 22, 2.2, 'brush', 2.0, .3, A, False, j, where=1 - .9 * fine); A = dabs(np.concatenate([C_, N], -1).astype(F), fl, rng, 11, 2.4, 'brush', 1.6, .25, A, False, j * .6, where=(.25 + .75 * mid) * (1 - .75 * mk0['lip']))
    elif style == 'carved':
        A2 = np.concatenate([C_, unit(N * .3 + N2 * .7)], -1).astype(F); A = dabs(A2, fl, rng, 46, 1.9, 'chisel', 2.6, .25, None, False, j * np.array([.6, .6, .6, 1.5, 1.5, 1.5], F), where=1 - .97 * mid); A = dabs(np.concatenate([C_, unit(N * .75 + N2 * .25)], -1).astype(F), fl, rng, 19, 2.0, 'chisel', 2.6, .25, A, False, j * .7, where=mid * (1 - .6 * fine))
    A[..., 3:] = unit(A[..., 3:]); return A, ao, dict(lid=d, lip=inl, hair=hm)
def cached_fields(P):
    k = hashlib.md5(json.dumps(P or {}, sort_keys=True).encode() + open(H.__file__, 'rb').read() + open(K.__file__, 'rb').read()).hexdigest()[:10]; p = f'{CACHE}/fields-{k}.npz'
    if not os.path.exists(p): np.savez(p, **FP.fields(P))
    return dict(np.load(p))
def iris(col, n=122, far=1.86):
    y, x = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n), indexing='ij'); r = np.hypot(x, y) * far; a = np.arctan2(y, x); rng = np.random.default_rng(3); c = np.tile(np.array([.80, .755, .70], F), (n, n, 1)); c *= (1 - .10 * np.clip(r - 1, 0, 1))[..., None]; i = hexc(col); fib = .85 + .22 * np.sin(a * 23 + 3 * np.sin(a * 5)) * np.clip(r * 1.4, 0, 1); I = i * fib[..., None] * (.9 + .85 * step(.35, .9, r) * (.55 + .45 * np.clip(y * 1.6 + .35, 0, 1)))[..., None]
    m = step(1.03, .93, r)[..., None]; I = I * (1 - .7 * step(.78, 1., r))[..., None]; c = c + (I - c) * m; c = c * (1 - step(.47, .38, r)[..., None] * .97); return c

# ------------------------------------------------------------------ all of it
def ao_bake(objs, size=1024, spp=24):
    """how open every spot of the clothes is to the sky and the room, worked out by Cycles on the heavy cloth"""
    import bpy; C.reset(); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = False; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .45; img = bpy.data.images.new('ao', size, size, float_buffer=True); img.colorspace_settings.name = 'Non-Color'; m = bpy.data.materials.new('m'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t; os_ = []
    for X, T, uv, bake in objs:
        o = C.obj('o', np.stack([X[:, 0], -X[:, 2], X[:, 1]], -1) * .01, T, None if uv is None else np.stack([uv[:, 0], 1 - uv[:, 1]], -1))
        if bake: o.data.materials.append(m); os_.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_: o.select_set(True)
    bpy.context.view_layer.objects.active = os_[0]; bpy.ops.object.bake(type='AO', margin=4); a = np.array(img.pixels[:], F).reshape(size, size, 4)[::-1, :, 0]; return a

def round_(H, k):
    """a one-year-old's arm: round, with a crease at the wrist and another halfway, as if a thread were tied there; short fingers"""
    from mathutils.bvhtree import BVHTree
    y = H.X[:, 1] / k; g = lambda c, w: np.exp(-((y - c) / w) ** 2); q = 1 + .20 * g(3.6, 1.7) + .16 * g(-3.2, 2.2) + .22 * g(8.4, 2.4) - .11 * g(.9, .9) - .06 * g(6.0, .8); c = np.array([0, 0, 0]); H.X[:, [0, 2]] *= q[:, None]; low = y < -7.; H.X[low, 1] = (-7. + (y[low] + 7.) * .80) * k
    for f, J in H.J.items():
        for j in range(len(J)): J[j][1] = (-7. + (J[j][1] / k + 7.) * .80) * k if J[j][1] < -7. * k else J[j][1]
    n = np.cross(H.X[H.T[:, 1]] - H.X[H.T[:, 0]], H.X[H.T[:, 2]] - H.X[H.T[:, 0]]); N = np.zeros_like(H.X); [np.add.at(N, H.T[:, i], n) for i in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; H.N = N * np.sign((N * H.N).sum(1))[:, None]; H.bv = BVHTree.FromPolygons(H.X.tolist(), H.T.tolist())
def sewn(X):
    """front and back share the seam down her side while the blouse falls, but the smoothing afterwards draws each to its own cloth, some 4 cm apart: a slit under the arm, open as soon as it's raised. Sewn again: over.py › gown has the numbers of the columns"""
    n1, n2, n3 = 15, 15, 12; H_ = n1 + 2 * n2 + n3 + n1; X = X.copy(); nu = X.shape[1]
    if nu != 2 * H_: return X
    i = np.arange(n1, n1 + n2 + 1)
    for p, q in ((i, H_ - i), (nu - i, (nu - (H_ - i)) % nu)): m = (X[-1, p, :3] + X[-1, q, :3]) * .30 + (X[-2, p, :3] + X[-2, q, :3]) * .20; X[-1, p, :3] = m; X[-1, q, :3] = m
    # and the seam lies far back: before it one strip 14 cm wide without a fold. The threads move up to it, evenly
    r0 = X.shape[0] - 15; w = np.zeros(nu); w[i] = np.minimum(1, np.minimum(np.arange(n2 + 1) + 1, n2 + 1 - np.arange(n2 + 1)) / 4.); w = np.maximum.reduce([w, w[(H_ - np.arange(nu)) % nu], w[(nu - np.arange(nu)) % nu], w[(nu - (H_ - np.arange(nu))) % nu]])
    for c in np.nonzero(w)[0]:
        Q_ = X[r0:, c, :3].copy(); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q_, axis=0), axis=1))]; t = np.linspace(0, 1, len(Q_)); t = d[-1] * (t + (d / d[-1] - t) * (1 - t) ** 2); Y = np.stack([np.interp(t, d, Q_[:, a_]) for a_ in range(3)], -1); X[r0:, c, :3] = Q_ + (Y - Q_) * w[c]
    return X
def soften(G, spec):
    """a cloth that falls on the shoulders: worn linen has few, wide folds behind, not a row of narrow pleats that cut through each other"""
    if 'veil' not in G or not spec.get('softveil'): return
    X = G['veil'][..., :3].copy(); nv, nu = X.shape[:2]; r = np.linspace(0, 1, nv)[:, None, None]; S1 = np.stack([gaussian_filter(X[..., c], (1.5, 5.5), mode='nearest') for c in range(3)], -1); S9 = np.stack([gaussian_filter(X[..., c], (3., 10.), mode='nearest') for c in range(3)], -1); S1 = S1 + (S9 - S1) * step(.45, .85, r); w = step(.10, .45, r) * step(0, .10, np.minimum(np.linspace(0, 1, nu), np.linspace(1, 0, nu)))[None, :, None]; Y = X * (1 - w) + S1 * w; f_ = np.stack([gaussian_filter(X[..., c] - S1[..., c], (3., 2.6), mode='nearest') for c in range(3)], -1); Y = Y + f_ * w * .55; d = Y - np.array([0, 0, -1.]); d[..., 1] = 0; d /= np.linalg.norm(d, axis=-1, keepdims=True) + 1e-6; Y = Y + d * w * .45; vs = {**DEF['veil'], **spec['clothes']['veil']}; sc = np.abs(np.linspace(-.5, .5, nu) * vs.get('wide', 92.)); e_ = np.where(sc > vs.get('hold', 23.), 1., np.exp(-((sc - vs.get('hold', 23.)) / 5.) ** 2))[None, :, None] * step(.40, .14, r); S2 = np.stack([gaussian_filter(Y[..., c], (2.2, 6.), mode='nearest') for c in range(3)], -1); G['veil'] = Y * (1 - e_) + S2 * e_          # (no corner where the edge leaves the cheek)
    if spec.get('mh'):          # and it lies against the ear and the cheek: from straight ahead one mustn't see in behind it
        import mhead as MH; Sm = MH.head(spec['mh']); Km = MH.bake(Sm); f_h = MH.solidf(Km['V'], Km['N']); E_ = np.array(B.body(spec.get('body', {})).J['eye']); V = G['veil'].copy(); k = B.body(spec.get('body', {})).J['k']
        for turn in range(3): q = (V - E_).reshape(-1, 3).astype(F); sd = f_h(q).reshape(nv, nu); y = V[..., 1] - E_[1]; z = V[..., 2] - E_[2]; h_ = step(-12.5 * k, -7. * k, y) * step(5. * k, 1. * k, y) * step(-9. * k, -3. * k, z) * step(3., 6., np.abs(V[..., 0])); mv = h_ * np.clip(sd - .6 - 1.8 * step(1.5 * k, -1.2 * k, z), 0, 1.5) * step(4.5, 2.5, sd); mv = gaussian_filter(mv, (1.5, 3.), mode='nearest'); V[..., 0] -= np.sign(V[..., 0]) * mv * .8; V[..., 2] += mv * .45
        G['veil'] = V
DEF = dict(skirt=dict(nu=160, nv=64, frames=45, full=2.9, hem=3.0), veil=dict(nu=110, nv=92, frames=55), hair=dict(nu=120, nv=64, frames=50, wide=66., long=44., front=5.6, hold=12.5, lift=.75, back=.75, bend=1.3, mass=.22, wavy=.35), cloak={})
def pieces(spec):
    """the slow pieces, each by itself (name → what makes it); `prepare` runs those that aren't in the cache side by side"""
    BP = spec.get('body', {}); FPm = spec.get('face', {}); f = B.body(BP); fna = B.body(BP, arms=False); J = f.J; k = J['k']; hs = spec.get('head', 1.04) * (.5 + .5 * k); m_ = spec.get('mh');
    if m_: import mhead as MH; hs = 1.0; Sm = MH.head(m_); Km = MH.bake(Sm); fhs = MH.solidf(Km['V'], Km['N'])
    else: fh = H.head({**FPm, 'hair': FPm.get('hair', 0) * .6, 'beard': 0}); fhs = lambda p: fh(p / hs) * hs
    wo = spec.get('clothes') or {}; e = np.array(J['eye']); src = lambda *m: hashlib.md5(b''.join(open(q.__file__, 'rb').read() for q in m)).hexdigest(); key = dict(b=BP, src=src(W, B, C)); hk = dict(b=BP, src=src(W, B, C, H), face=FPm, hs=hs, mh=m_)
    import white as WH; mk = dict(sash=lambda a: WH.sash(fna, k, **a), endA=lambda a: WH.ends(fna, k, 0, **a), endB=lambda a: WH.ends(fna, k, 1, **a), hat=lambda a: WH.hat(fhs, J, **a), skirt=lambda a: W.skirt(fna, k, **a), veil=lambda a: W.veil(fhs, f, J, **a), hair=lambda a: W.veil(fhs, f, J, **a), bodice=lambda a: W.bodice(fna, k, **a), collar=lambda a: W.collar(fna, k, **a), sleeve=lambda a: W.sleeve(f, J, **a), belt=lambda a: W.belt(fna, k, **a), puff=lambda a: W.puff(J, k, **a), braid=lambda a: BR.braid(fhs, f, J, k, **a), braidL=lambda a: BR.over(fhs, f, J, k, 1, **a), braidR=lambda a: BR.over(fhs, f, J, k, -1, **a), cap=lambda a: W.cap(fhs, e, **a), leg=lambda a: W.leg(f, J, k, **a), cloak=lambda a: W.cloak(f, J, k, **a), shawl=lambda a: O.shawl(BP, J, **a), bands=lambda a: O.bands(fhs, J, **a), mantle=lambda a: O.mantle(fhs, BP, J, **a), gown=lambda a: O.gown(BP, J, **a), tie=lambda a: O.tie(fhs, J, over=cached('veil', *P_['veil']) if 'veil' in P_ else None, **a), swaddle=lambda a: O.swaddle(BP, J, **a), lcap=lambda a: O.lcap(fhs, J, **a), wrap=lambda a: O.wrap(fhs, J, **a), kerchief=lambda a: LK.kerchief(fhs, J, k, **a), ktail=lambda a: LK.tail(cached('kerchief', *P_['kerchief'])[:-14 if wo['kerchief'].get('style') == 'wound' else None], J, k, **a), ktail2=lambda a: LK.tail(cached('kerchief', *P_['kerchief']), J, k, **a)); P_ = {}
    for n, a in wo.items():
        if n not in mk: continue
        a = {**DEF.get(n, {}), **{q: v_ for q, v_ in a.items() if q not in ('slot', 'under', 'woven')}}; P_[n] = ([dict(b=BP, src=src(O, B, C)) if n == 'shawl' else dict(b=BP, src=src(B, C) + hashlib.md5(inspect.getsource(O.gown).encode()).hexdigest()) if n == 'gown' else dict(b=BP, src=src(O, B, C), mh=m_) if n in ('mantle', 'bands', 'tie', 'lcap', 'wrap', 'swaddle') else dict(hk, br=src(BR)) if n in ('braid', 'braidL', 'braidR') else dict(hk, lk=hashlib.md5((inspect.getsource(LK.kerchief) + inspect.getsource(LK.wound) * (a.get('style') == 'wound') + inspect.getsource(LK.tail) + inspect.getsource(LK.low)).encode()).hexdigest()) if n in ('kerchief', 'ktail', 'ktail2') else dict(hk if n == 'hat' else key, wh=hashlib.md5(open(WH.__file__, 'rb').read().split(b'# ---')[0]).hexdigest()) if n in ('sash', 'endA', 'endB', 'hat') else hk if n in ('veil', 'hair', 'cap') else key, a], (lambda n=n, a=a: mk[n](a)))
        if n == 'tie' and 'veil' in P_: P_[n][0].append(P_['veil'][0])
    return P_
def prepare(who, spec):
    if spec.get('mh'): import mhead as MH; MH.bake(MH.head(spec['mh']))
    import subprocess; t = [n for n, (key, _) in pieces(spec).items() if not os.path.exists(cpath(n, key))] + ([] if spec.get('mh') else ['fields']); ps = [subprocess.Popen([sys.executable, __file__, who, n], stdout=subprocess.DEVNULL) for n in t]; [p.wait() for p in ps]
def build(name, spec, out, style='film', detail=1.0, su=2, sv=4, only=False, hands=760, small=False):
    """spec: body, face, look (paint), tints, clothes"""
    BP = spec.get('body', {}); FPm = spec.get('face', {}); L = spec.get('look', {}); m_ = spec.get('mh'); f = B.body(BP); fna = B.body(BP, arms=False); J = f.J; k = J['k']; hs = 1.0 if m_ else spec.get('head', 1.04) * (.5 + .5 * k)
    if m_: import mhead as MH; S = MH.head(m_); Kb = MH.bake(S); fh = fhs = MH.solidf(Kb['V'], Kb['N']); Lm = MH.landmarks(S)
    else: S = K.build(FPm, detail); fh = S.f; fhs = lambda p: fh(p / hs) * hs
    rng = np.random.default_rng(11)
    if m_: import mhand as MD; HD_ = MD.hand({q: m_[q] for q in ('sex', 'age', 'weight', 'muscle', 'mix') if q in m_}, .93 * k * spec.get('hands', 1.0), reach=spec.get('barearm', 0), wide=spec.get('plump', 1.)); spec.get('plump') and round_(HD_, .93 * k * spec.get('hands', 1.0))
    else: HD_ = HD.hand(.93 * k * spec.get('hands', 1.0), curl=1.0, age=L.get('age', 0))
    d = np.array(J['dir2']); Rh = rot(0, 0, np.degrees(np.arctan2(d[0], -d[1]))) @ rot(-np.degrees(np.arctan2(d[2], 1)), 0, 0); HK = {n: q @ Rh.T + np.array(J['wrist']) for n, q in HD_.J.items()}; bones, ix = skeleton(J, HK); M = Mesh(); PX = np.zeros((HALF, HALF * 2, 4), F); PN = np.zeros((HALF, HALF * 2, 4), F); PX[..., :3] = .5; PX[..., 3] = 1; PN[..., :] = (.5, .5, 1, .3); wo = {} if spec.get('bare') else spec['clothes']; RECT.clear(); RECT.update(layout(['hand', 'shoe', 'eye', 'dark', 'teeth', 'ear'] + list(wo) + (['patch'] if 'mantle' in wo else []), spec.get('size', {})))
    # ---- the head
    E0 = np.array(J['eye']) + np.array(spec.get('headAt', (0, 0, 0)), float); er = S.r * .985 if m_ else S.P['eyeR']
    def balls():
        a, b = np.meshgrid(np.linspace(-1.25, 1.25, 11), np.linspace(-.95, .95, 9)); a, b = a.ravel(), b.ravel(); D = np.stack([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)], -1); T = C.grid(11, 9, False); T = np.concatenate([T[:, [0, 1, 2]], T[:, [0, 2, 3]]])
        for s, sg in (('L', 1), ('R', -1)): c = S.E * v(sg, 1, 1); bi, bw = blend(len(D), [(ix['head'], np.ones(len(D)))]); M.add('eye' + s, (c + D * er) * hs + E0, D, rectuv('eye', np.stack([.5 + D[:, 0] * .5, .5 - D[:, 1] * .5], -1)), T, bi, bw, SLOT['eye'], 0)
    if m_:
        if not only: A, ao, gl_, _, Kp = MH.picture(S, L)
        if not only and 'veil' in wo and wo['veil'].get('line') and 'veil' not in spec.get('onoff', ()):           # the cloth throws a soft shadow on the skin it frames
            from scipy.spatial import cKDTree; kv, fv_ = pieces(spec)['veil']; ed_ = cached('veil', kv, fv_)[0] - E0; q = np.concatenate([np.linspace(a, b, 5, endpoint=False) for a, b in zip(ed_[:-1], ed_[1:])]); q = q[q[:, 2] > -1]; dv = cKDTree(q).query(Kp['p'].reshape(-1, 3), workers=4)[0].reshape(ao.shape); sh_ = np.exp(-(dv / 1.05) ** 1.3); ao = ao * (1 - .55 * sh_); A[..., :3] *= 1 - sh_[..., None] * np.array([.16, .22, .20], F)
        if not only:  PX[:, :HALF, :3] = A[..., :3]; PX[:, :HALF, 3] = ao; PN[:, :HALF, :3] = A[..., 3:] * .5 + .5; PN[:, :HALF, 3] = gl_
        Hd = MH.light(S, Lm, (900 if spec.get('nofeet') else 1500) if small else 2700 if only else 5600); X = Hd.X; n0 = Lm['chinY']; X = X if not spec.get('nofeet') else X * [1, 1, 1] + (np.array([0, 0, -1.2]) - X) * [1, 0, 1] * (.55 * step(n0 * 1.10, n0 * 1.45, X[:, 1]))[:, None]; hw = step(n0 * 1.36, n0 * .72, X[:, 1] + .35 * np.minimum(X[:, 2], 3)); ch = step(n0 * 1.18, n0 * 1.62, X[:, 1]) * .7; X = X - Hd.N * (step(5.0, 6.6, X[:, 1] / (abs(n0) / 11.5)) * .7)[:, None] if spec.get('light') and only and 'veil' in wo and 'veil' not in spec.get('onoff', ()) else X; bi, bw = blend(len(X), [(ix['head'], hw), (ix['neck'], (1 - hw) * (1 - ch)), (ix['chest'], (1 - hw) * ch)]); uv = Hd.uv * [.5, 1]; ear = np.isin(Hd.kind, (1, 2, 4)); M.add('head', X + E0, Hd.N, uv, Hd.tri, bi, bw, SLOT['skin'], np.where(ear, 0, 1))
        for n, r_, uvf in (('lash', 'dark', lambda q: np.full((len(q), 2), .5)), ('teeth', 'teeth', lambda q: np.stack([(q[:, 0] - q[:, 0].min()) / np.ptp(q[:, 0]), np.where(q[:, 1] > np.median(q[:, 1]), .25, .75)], -1))): e_ = Hd.extra[n]; bi, bw = blend(len(e_['X']), [(ix['head'], np.ones(len(e_['X'])))]); M.add(n + 'es', e_['X'] + E0, e_['N'], rectuv(r_, uvf(e_['X'])), e_['tri'], bi, bw, SLOT['fixed'], 0)
        balls(); M.lid = Hd.lid
        if spec.get('locks'):          # tufts on the painted scalp (locks.py)
            from scipy.spatial import cKDTree; ear0_ = ear; ear = cKDTree(S.X[S.ears]).query(X)[0] < .30 if len(getattr(S, 'ears', [])) else np.zeros(len(X), bool)          # (the ears themselves; `kind` knows only eyes and mouth)
            kh = abs(Lm['chinY']) / 11.5; hq = [L.get('hairline', 6.7), L.get('back', 0), L.get('round', 0), L.get('bald', 0)]; from_ = lambda o: MH.hairs(np.abs(X[:, 0]), X[:, 1], X[:, 2], kh, hq[0] + o, *hq[1:]) * ~ear; from scipy.spatial import cKDTree; de_ = cKDTree(X[ear]).query(X)[0] / kh if ear.any() else np.full(len(X), 9.); ha = from_(.45) * step(-6.5 * kh, -4.6 * kh, X[:, 1]) * step(.35, 1.1, de_); deep = (from_(1.1) > .96) & (de_ > 2.4) & (X[:, 1] > -5.0 * kh) & ((np.abs(X[:, 0]) > 1.1 * kh) | (not L.get('drawn'))); who_ = name.split('_')[0]
            if not only: LK.PAINTED[who_] = Kp['hairm']
            if who_ in LK.PAINTED: hm_ = LK.PAINTED[who_]; deep &= hm_[np.clip((Hd.uv[:, 1] * hm_.shape[0]).astype(int), 0, hm_.shape[0] - 1), np.clip((Hd.uv[:, 0] * hm_.shape[1]).astype(int), 0, hm_.shape[1] - 1)] > .85          # (surely hair: where the painter put it)
            ls_ = spec['locks'] if isinstance(spec['locks'], list) else [spec['locks']]; tf = [LK.tufts(X, Hd.N, uv, Hd.tri, ha, kh, 2 if small else 1 if only else 0, deep=deep, line=lambda Q: MH.hairs(np.abs(Q[:, 0]), Q[:, 1], Q[:, 2], kh, hq[0], *hq[1:]), grows=from_(.1), ears=ear | ear0_, ban=(de_ < (2.8 if q.get('kind') == 'wisps' else 1.0)) | ((q.get('kind') == 'wisps') & (X[:, 2] > 3.2 * kh)), **q) for q in ls_]; tf = [q for q in tf if q]; o_ = np.cumsum([0] + [len(q[0]) for q in tf]); tf = [np.concatenate([q[j] + (o_[i] if j == 3 else 0) for i, q in enumerate(tf)]) for j in range(5)] if tf else None
            if tf:
                Xt, Nt, Ut, Tt, Rt = tf; hid = LK.under(Rt, kh) if 'kerchief' in wo or 'hat' in wo else np.full(len(Xt), bool(spec.get('onoff')))
                for nm_, q_ in (('locks', hid & ('hat' not in wo)), ('locksout', ~hid)):
                    if not q_.any(): continue
                    re_ = np.cumsum(q_) - 1; t_ = re_[Tt[q_[Tt[:, 0]]]]; bi, bw = blend(int(q_.sum()), [(ix['head'], np.ones(int(q_.sum())))]); M.add(nm_, Xt[q_] + E0, Nt[q_], Ut[q_], t_, bi, bw, SLOT['fixed'], 0)
    else:
        if not only: A, ao, mk = head_paint(FPm, L, style); PX[:, :HALF, :3] = A[..., :3]; PX[:, :HALF, 3] = ao; PN[:, :HALF, :3] = A[..., 3:] * .5 + .5; PN[:, :HALF, 3] = np.clip(.34 + .30 * mk['lip'] + .25 * np.exp(-(mk['lid'] / .14) ** 2) - .15 * mk['hair'], 0, 1)
        E0 = np.array(J['eye']); X = S.X * hs + E0; uv = K.uv(S.UV[:, 0], S.UV[:, 1]); uv[:, 0] = np.clip(uv[:, 0], .001, .999) * .5; hw = step(-14.5, -7.5, S.X[:, 1] + .35 * np.minimum(S.X[:, 2], 3)); ch = step(-13.0, -17.0, S.X[:, 1]) * .6; bi, bw = blend(len(X), [(ix['head'], hw), (ix['neck'], (1 - hw) * (1 - ch)), (ix['chest'], (1 - hw) * ch)]); M.add('head', X, S.N, uv, S.tri, bi, bw, SLOT['skin'], 1)
        # eyeballs: the front of a ball; where the iris sits is decided at run time by moving the picture on it
        er = S.P['eyeR']; a, b = np.meshgrid(np.linspace(-1.25, 1.25, 11), np.linspace(-.95, .95, 9)); a, b = a.ravel(), b.ravel(); D = np.stack([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)], -1); T = C.grid(11, 9, False); T = np.concatenate([T[:, [0, 1, 2]], T[:, [0, 2, 3]]])
        for s, sg in (('L', 1), ('R', -1)): c = S.E * v(sg, 1, 1); bi, bw = blend(len(D), [(ix['head'], np.ones(len(D)))]); M.add('eye' + s, (c + D * er) * hs + E0, D, rectuv('eye', np.stack([.5 + D[:, 0] * .5, .5 - D[:, 1] * .5], -1)), T, bi, bw, SLOT['eye'], 0)
        # lashes + the dark of the mouth + the upper teeth
        top = np.nonzero(S.TG == 10)[0]
        for s, sg in (('L', 1), ('R', -1)):
            ids = top[(S.X[top][:, 0] > 0) == (sg > 0)]; c = S.E * v(sg, 1, 1); q = S.X[ids]; cv = K.eye_curve(S.P, 20); o = [ids[np.argmin(((q[:, 0] * sg - S.E[0] - cx) ** 2 + (q[:, 1] - S.E[1] - cy) ** 2))] for cx, cy in cv[:11]]; q = S.X[o]; r = q - c; r /= np.linalg.norm(r, axis=1)[:, None]; t = np.linspace(0, 1, 11)[:, None]; tip = q + r * .07 + (r * .20 + v(sg * .05, .10, .05) + v(sg * .22, .03, -.05) * t ** 2) * (np.sin(np.clip(t ** .8, 0, 1) * np.pi) ** .7) * L.get('lash', .8); Xl = np.concatenate([q + r * .03 + v(0, -.015, 0), tip]); T = np.array([[i, i + 1, i + 12] for i in range(10)] + [[i, i + 12, i + 11] for i in range(10)]); T = T if sg > 0 else T[:, ::-1]; bi, bw = blend(22, [(ix['head'], np.ones(22))]); M.add('lash' + s, Xl * hs + E0, np.concatenate([r, r]), rectuv('dark', np.full((22, 2), .5)), T, bi, bw, SLOT['fixed'], 0); M.part['lash' + s + '_on'] = [int(i) for i in o]
        mW, mY, mZ = S.P['mouthW'], S.P['mouthY'], S.P['mouthZ']; t = np.linspace(-1, 1, 9); X1 = np.stack([t * mW * 1.05, 0 * t + mY + 1.0, mZ - 1.1 - t * t * 1.3], -1); X2 = X1 + v(0, -2.2, -.5); X3 = X2 * v(.9, 1, 1) + v(0, -1.2, -.8); Xm = np.concatenate([X1, X2, X3]); T = C.grid(9, 3, False); T = np.concatenate([T[:, [0, 3, 2]], T[:, [0, 2, 1]]]); bi, bw = blend(27, [(ix['head'], np.ones(27))]); M.add('mouth', Xm * hs + E0, np.tile(v(0, 0, 1), (27, 1)), rectuv('dark', np.full((27, 2), .5)), T, bi, bw, SLOT['fixed'], 0)
        X1 = np.stack([t * mW * .74, 0 * t + mY + .75, mZ - .50 - t * t * 1.5], -1); X2 = np.stack([t * mW * .72, 0 * t + mY - .30 + .18 * t * t, mZ - .36 - t * t * 1.5], -1); T = C.grid(9, 2, False); T = np.concatenate([T[:, [0, 3, 2]], T[:, [0, 2, 1]]]); bi, bw = blend(18, [(ix['head'], np.ones(18))]); M.add('teeth', np.concatenate([X1, X2]) * hs + E0, np.tile(v(0, .1, 1), (18, 1)), rectuv('teeth', np.stack([np.tile(t * .5 + .5, 2), np.repeat([0., 1.], 9)], -1)), T, bi, bw, SLOT['fixed'], 0)
    def put(r, A3, ao_=None, gloss=.2):
        x0, y0, x1, y1 = RECT[r]; PX[y0:y1, HALF + x0:HALF + x1, :3] = A3[..., :3]; 
        if A3.shape[2] > 3: PN[y0:y1, HALF + x0:HALF + x1, :3] = A3[..., 3:6] * .5 + .5
        PN[y0:y1, HALF + x0:HALF + x1, 3] = gloss
    rs = lambda n: (RECT[n][3] - RECT[n][1], RECT[n][2] - RECT[n][0]); put('eye', resize(iris(L.get('iris', '#5a3a22'), 130, 2.3 if m_ else 1.86), *rs('eye')), gloss=.95); put('dark', np.full((*rs('dark'), 3), .10, F) * np.array([1.3, .9, .75], F)); tt = np.full((*rs('teeth'), 3), .62, F) * np.array([1, .95, .84], F); tt[:, ::5] *= .82; ta = np.full(tt.shape[:2], .62, F)
    if m_: low = len(tt) // 2; tt *= np.array([1, .92, .82], F); tt[low:] *= .62; ta[:] = .34; ta[low:] = .12          # (teeth are in the shade of the lips, the lower row nearly in the dark; in the open air they'd be a gray slab)
    put('teeth', tt, gloss=.45); x0, y0, x1, y1 = RECT['teeth']; PX[y0:y1, HALF + x0:HALF + x1, 3] = ta
    # ---- hands, shoes (both sides share one picture)
    skin = hexc(FP.TONES[L.get('tone', 'olive')][0]); red = hexc(FP.TONES[L.get('tone', 'olive')][2])
    if m_:
        Xh, Th, Nh, wh = MD.light(HD_, (spec.get('fine', hands) if not only else hands) * detail); XX = Xh @ Rh.T + np.array(J['wrist']); NN = Nh @ Rh.T; back = np.cross(Xh[Th[:, 1]] - Xh[Th[:, 0]], Xh[Th[:, 2]] - Xh[Th[:, 0]])[:, 0] > 0; segs = [(n, 0, 0) for n in wh]; wt = np.stack(list(wh.values()))
        if not only: hh, ww = rs('hand'); hc, ha = MD.paint(HD_, hh, ww, skin * .97, red, rng, years=L.get('years', 0), scar=bool(L.get('scar'))); q = hc.mean(-1); j_ = np.array([.012, .012, .012, 0, 0, 0], F); hc = hc * .55 + .45 * dabs(np.concatenate([hc, hc * 0], -1).astype(F), np.full((hh, ww), 1.5), rng, max(6, hh // 22), 2.2, 'brush', 1.6, .3, None, False, j_)[..., :3]; put('hand', hc, gloss=.34); x0, y0, x1, y1 = RECT['hand']; PX[y0:y1, HALF + x0:HALF + x1, 3] = np.clip(ha, .15, 1)
    else:
        Xh, Th = C.solid(HD_, (-7, -21, -7), (4, 2.4, 9), .26); Xh, Th = decimated(Xh, Th, min(1, hands * detail / len(Th))); Nh = grad(HD_, Xh.astype(F), .06); occ = np.ones(len(Xh))
        for q in (.4, 1.0, 2.0): occ -= np.clip(q - HD_((Xh + Nh * q).astype(F)), 0, None) / q * .3
        XX = Xh @ Rh.T + np.array(J['wrist']); NN = Nh @ Rh.T; tn = np.cross(Xh[Th[:, 1]] - Xh[Th[:, 0]], Xh[Th[:, 2]] - Xh[Th[:, 0]]); back = tn[:, 0] > 0; segs = [('fore', np.array([0, 4., 0]), np.array([0, .3, 0])), ('hand', np.array([0, -1., 0]), np.array([0, -7.2, 0]))]; pr = []
        for n, q in HD_.J.items(): segs += [(n + '1', q[0], q[1]), (n + '2', q[1], q[3])]
        def sd(p, a, b): h = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(p - a - h[:, None] * (b - a), axis=1)
        dist = np.stack([sd(Xh, a, b) for _, a, b in segs]); dist[1] -= 1.0 * k; wt = 1 / np.maximum(dist, .15) ** 5
        x0, y0, x1, y1 = RECT['hand']; hh, ww = y1 - y0, x1 - x0; hc = np.tile(skin * .97, (hh, ww, 1)) * (1 + .05 * noise(hh, ww, 30, rng))[..., None]; vv = np.linspace(0, 1, hh)[:, None]; hc += (red - hc) * (.22 * np.exp(-((vv - .52) / .07) ** 2) + .35 * step(.72, .95, vv))[..., None]; ny, nx = np.meshgrid((np.arange(hh) + .5) / hh, (np.arange(ww) + .5) / ww, indexing='ij'); nails = np.zeros((hh, ww), F)
        for q in HD_.J.values(): t_ = (q[3] - q[2]) / np.linalg.norm(q[3] - q[2]); c_ = q[3] - t_ * .25 * k; cu, cv = (c_[2] / k + 6) / 28, (2.6 - c_[1] / k) / 21; nails = np.maximum(nails, step(1.15, .85, np.sqrt(((nx - cu) * 28 / .40) ** 2 + ((ny - cv) * 21 / .56) ** 2)))
        hc = dabs(np.concatenate([hc, hc * 0], -1).astype(F), np.full((hh, ww), 1.5), rng, 20, 2.4, 'brush' if style != 'carved' else 'chisel', 2, .5, None, False, np.array([.02, .02, .02, 0, 0, 0], F))[..., :3]; hc += (np.array([.80, .62, .53], F) * (skin.mean() / .55) - hc) * (.6 * nails)[..., None]; put('hand', hc, gloss=.32)
    for s, sg in (('L', 1), ('R', -1)):
        for bk, tr in ((True, Th[back]), (False, Th[~back])):
            u, inv = np.unique(tr, return_inverse=True); T = inv.reshape(-1, 3); T = T if sg > 0 else T[:, ::-1]; tp_ = HD_.top if m_ else 2.6; uu = np.stack([(Xh[u, 2] / k + 6) / 14 * .5 + (0 if bk else .5), (tp_ - Xh[u, 1] / k) / (18.4 + tp_)], -1); bi, bw = blend(len(u), [(ix[n + s], wt[i, u]) for i, (n, _, _) in enumerate(segs)]); M.add('hand' + s + ('b' if bk else 'p'), XX[u] * [sg, 1, 1], NN[u] * [sg, 1, 1], rectuv('hand', uu), T, bi, bw, SLOT['skin'], 0)
    if spec.get('barearm') and m_:                                                        # the arm goes on up into the sleeve: it grows out of the forearm's own edge (the same corners, light and paint: no line), over the elbow, two thirds up
        ed = np.sort(np.concatenate([Th[:, [0, 1]], Th[:, [1, 2]], Th[:, [2, 0]]]), 1); ow = np.tile(np.arange(len(Th)), 3); ue, ie, ce = np.unique(ed, axis=0, return_inverse=True, return_counts=True); rim = ce[ie.ravel()] == 1; rim &= Xh[ed].min(1)[:, 1] > (HD_.top - 6.) * k; de = np.concatenate([Th[:, [0, 1]], Th[:, [1, 2]], Th[:, [2, 0]]])[rim]; ow = ow[rim]
        p0, p1, p2 = [np.array(J[q]) for q in ('arm', 'elbow', 'wrist')]; ax_ = (p1 - p2) / np.linalg.norm(p1 - p2); ax2 = (p0 - p1) / np.linalg.norm(p0 - p1); lv = np.unique(de); c0 = XX[lv].mean(0); L2 = max((p1 - c0) @ ax_, 2. * k); L1 = np.linalg.norm(p1 - p0) * spec.get('armup', .72); dd_ = np.array([0, L2 + L1 * .15, L1 + L2]) if small else np.array([0, max(1.2 * k, L2 - 3.2 * k), max(2. * k, L2 - .8 * k), L2 + 1.6 * k, L2 + 4. * k, L1 + L2]); nr = len(dd_); off = XX[lv] - c0; al = off @ ax_; flat_ = off - al[:, None] * ax_; rad0 = np.linalg.norm(flat_, axis=1); rm = rad0.mean(); el_ = c0 + ax_ * L2
        cr = np.cross(ax_, ax2); sn, cs = np.linalg.norm(cr), ax_ @ ax2; cr = cr / (sn + 1e-9); turn_ = lambda q, a: q * np.cos(a) + np.cross(cr, q) * np.sin(a) + cr * (q @ cr)[:, None] * (1 - np.cos(a)); full = np.arctan2(sn, cs); RX, RN = [], []; n0_ = NN[lv]
        for d in dd_:
            t = float(step(L2 - 3.5 * k, L2 + 3.5 * k, np.array(d))); c = c0 + ax_ * d if d < L2 else el_ + ax2 * (d - L2); r_ = rad0 + (rm * np.interp(d, [0, L2, L2 + L1 * .5, L1 + L2], [1., 1.05, 1.14, 1.20]) - rad0) * min(1., d / (5. * k)); o_ = turn_(flat_ / rad0[:, None], full * t); RX.append(c + o_ * r_[:, None] + ax_ * (al * max(0., 1 - d / (3. * k)))[:, None]); u0 = max(0., 1 - d / (4. * k)); nn_ = o_ * (1 - u0) + n0_ * u0; RN.append(nn_ / np.linalg.norm(nn_, axis=1)[:, None])
        RX, RN = np.stack(RX), np.stack(RN); an_ = np.arctan2(flat_ @ np.cross(ax_, cr), flat_ @ cr); bk = np.floor((an_ + np.pi) / (2 * np.pi) * 14).astype(int) if len(lv) > 16 else np.arange(len(lv)); rep = np.array([np.nonzero(bk == b_)[0][0] for b_ in bk])          # (a hand made for close by has fifty corners at its edge; the sleeve doesn't need them)
        at_ = {v_: j for j, v_ in enumerate(lv)}; X_, N_, uu_, T_, dq = [], [], [], [], []
        for half_ in (True, False):
            E_ = de[back[ow] == half_]
            if not len(E_): continue
            vs = np.unique(E_); ix_ = {v_: j for j, v_ in enumerate(vs)}; b0 = sum(map(len, X_)); m1 = len(vs); jj = np.array([at_[v_] for v_ in vs]); jr = np.stack([jj] + [rep[jj]] * (nr - 1)); X_.append(RX[np.arange(nr)[:, None], jr].reshape(-1, 3)); N_.append(RN[np.arange(nr)[:, None], jr].reshape(-1, 3)); dq.append(np.repeat(dd_, m1)); uu_.append(np.stack([np.tile((Xh[vs, 2] / k + 6) / 14 * .5 + (0 if half_ else .5), nr), np.tile((HD_.top - Xh[vs, 1] / k) / (18.4 + HD_.top), nr)], -1))
            for a, b in E_: a, b = ix_[a], ix_[b]; T_ += [q for j in range(nr - 1) for q in ([b0 + j * m1 + b, b0 + j * m1 + a, b0 + (j + 1) * m1 + a], [b0 + j * m1 + b, b0 + (j + 1) * m1 + a, b0 + (j + 1) * m1 + b])]
        X_, N_, uu_, T_, dq = np.concatenate(X_), np.concatenate(N_), np.concatenate(uu_), np.array(T_), np.concatenate(dq); T_ = T_[np.linalg.norm(np.cross(X_[T_[:, 1]] - X_[T_[:, 0]], X_[T_[:, 2]] - X_[T_[:, 0]]), axis=1) > 1e-5]; us_, iv_ = np.unique(T_, return_inverse=True); X_, N_, uu_, dq, T_ = X_[us_], N_[us_], uu_[us_], dq[us_], iv_.reshape(-1, 3); fo_ = 1 - step(L2 - 3.0 * k, L2 + 3.0 * k, dq)
        for s, sg in (('L', 1), ('R', -1)): bi, bw = blend(len(X_), [(ix['arm' + s], 1 - fo_), (ix['fore' + s], fo_)]); M.add('uparm' + s, X_ * [sg, 1, 1], N_ * [sg, 1, 1], rectuv('hand', uu_), T_ if sg > 0 else T_[:, ::-1], bi, bw, SLOT['skin'], 0)
    def shoes():
        sh = W.shoe(J, k); Xs, Ts = C.solid(sh, (0, 0, -10), (18, 13, 16), .6); Xs, Ts = decimated(Xs, Ts, (90 if small else 220) / len(Ts)); Ns = grad(sh, Xs.astype(F), .1); sc = np.tile(np.array([.8, .8, .8], F), (*rs('shoe'), 1)); sc *= (1 + .16 * noise(*rs('shoe'), 26, rng))[..., None]; put('shoe', sc, gloss=.45)
        for s, sg in (('L', 1), ('R', -1)): bi, bw = blend(len(Xs), [(ix['foot' + s], np.ones(len(Xs)))]); M.add('shoe' + s, Xs * [sg, 1, 1], Ns * [sg, 1, 1], rectuv('shoe', np.stack([Xs[:, 0] / 18, (Xs[:, 2] + 10) / 26], -1)), Ts if sg > 0 else Ts[:, ::-1], bi, bw, SLOT['leather'], 0)
    if spec.get('barefoot'):
        FT = MD.foot({q: m_[q] for q in ('sex', 'age', 'weight', 'muscle', 'mix') if q in m_}, {**J, **{q: (J[q][0], J[q][1] - J.get('air', 0), J[q][2]) for q in ('knee', 'ankle', 'toe', 'leg')}}, k, up=40.2 if J.get('air') else (47. if spec['down'] == 2 else 36.) if spec.get('down') else min(36., (wo.get('skirt') or {}).get('hem', 30.) + (16. if (wo.get('skirt') or {}).get('hem', 30.) > 15 else 8.))); Xs, Ts, Ns, wf = MD.lightfoot(FT, 260 if small else 900 * detail); lo_, hi_ = FT.X.min(0), FT.X.max(0)
        if spec.get('down') == 2 and 'skirt' in wo: h0 = wo['skirt'].get('hem', 2.) * k; Xs = Xs.copy(); zc = (J['leg'][2] + J['ankle'][2]) / 2; Xs[:, 2] += 1.9 * k * step(h0 - 1.5 * k, h0 + 4. * k, Xs[:, 1]) * step(.5 * k, -4. * k, Xs[:, 2] - zc)          # above the hem the calf steps back a little, or it looks through the cloth when he rests on that leg
        if spec.get('climbs'): h0 = wo['skirt'].get('hem', 2.) * k; zc = (J['leg'][2] + J['ankle'][2]) / 2; q_ = (1 - .50 * step(h0 - 11. * k, h0 - 1. * k, Xs[:, 1]))[:, None]; c_k = np.array([Xs[Xs[:, 1] > h0 - 9. * k][:, 0].mean(), zc]); Xs = Xs.copy(); Xs[:, [0, 2]] = c_k + (Xs[:, [0, 2]] - c_k) * q_          # a bent knee goes up under the hem: it has to have room there
        if not only: fc, fa = MD.paintfoot(FT, *rs('shoe'), skin * .97, red, rng, years=L.get('years', 0)); put('shoe', fc, gloss=.22)
        tp = Ns[Ts].mean(1)[:, 1] > .25
        for s, sg in (('L', 1), ('R', -1)):
            for ht, tr in ((1, Ts[tp]), (0, Ts[~tp])):
                u, inv = np.unique(tr, return_inverse=True); T = inv.reshape(-1, 3); T = T if sg > 0 else T[:, ::-1]; uu_, vv_, aa_, hh_ = MD.footuv(Xs[u], Ns[u], lo_, hi_); uu = np.stack([uu_ * .5, vv_], -1) if ht else np.stack([.5 + aa_ * .5, hh_], -1); bi, bw = blend(len(u), [(ix[n + s], wf[n][u]) for n in ('foot', 'shin')]); M.add('foot' + s + str(ht), Xs[u] * [sg, 1, 1] + [0, J.get('air', 0), 0], Ns[u] * [sg, 1, 1], rectuv('shoe', np.clip(uu, 0, 1)), T, bi, bw, SLOT['skin'], 0)
    elif not spec.get('nofeet'): shoes()
    # ---- ears, for whoever shows them
    if L.get('ears') and not m_:
        ea = H.ear(fh); Xe, Te = C.solid(ea, (ea.X - 1.6, -5.2, -3.2), (ea.X + 2.2, 2.6, 2.4), .14); Xe, Te = decimated(Xe, Te, 230 * detail * (.35 if small else 1) / len(Te)); Ne = grad(ea, Xe.astype(F), .05); oc = np.ones(len(Xe)); g2 = lambda p: np.minimum(ea(p), fh(p))
        for q in (.2, .5, 1.0): oc -= np.clip(q - g2((Xe + Ne * q).astype(F)), 0, None) / q * .36
        eh, ew = rs('ear'); ec = np.tile(skin * .5 + red * .5 * 1.05, (eh, ew, 1)) * (1 + .06 * noise(eh, ew, 20, rng))[..., None]; put('ear', ec, gloss=.32); from scipy.interpolate import griddata; uu = np.stack([(Xe[:, 2] + 3.2) / 5.6, (2.6 - Xe[:, 1]) / 7.8], -1); side = Ne[:, 0] > 0; gy, gx = np.mgrid[0:1:eh * 1j, 0:1:ew * 1j]; PX[RECT['ear'][1]:RECT['ear'][3], HALF + RECT['ear'][0]:HALF + RECT['ear'][2], 3] = np.nan_to_num(griddata(uu[side], oc[side], (gx, gy), method='linear', fill_value=.6), nan=.6)
        for s, sg in (('L', 1), ('R', -1)): bi, bw = blend(len(Xe), [(ix['head'], np.ones(len(Xe)))]); M.add('ear' + s, Xe * [sg, 1, 1] * hs + E0, Ne * [sg, 1, 1], rectuv('ear', uu), Te if sg > 0 else Te[:, ::-1], bi, bw, SLOT['skin'], 0)
    # ---- clothes
    bare = spec.get('bare'); G = {n: cached(n, key_, fn) for n, (key_, fn) in ({} if bare else pieces(spec)).items()}; heavy = []; 'gown' in G and G.update(gown=sewn(G['gown'])); soften(G, spec); spec.get('cells') and G and G.update(sleeve=__import__('white').sewn_on(G['sleeve'], fna, k)); Wo = {n: G[n][..., 3:] for n in ('shawl', 'mantle', 'gown') if n in G}; shut = {}
    if 'mantle' in G: p_, puv = O.patch(G['mantle']); shut = dict(mantle=G['mantle'][..., 7:10], patch=p_[..., 3:]); G['patch'] = p_[..., :3]
    G.update({n: G[n][..., :3] for n in Wo})
    if ('shawl' in G or 'mantle' in G) and 'veil' in G:                                                     # the headcloth's ends lie under the shawl
        q = G['veil'].reshape(-1, 3).astype(F); ey_ = E0[1]; g_ = lambda p: np.minimum(fh((p - E0).astype(F)) + 3 * np.maximum(ey_ - 13 - p[:, 1], 0), f(p) + 3 * np.maximum(p[:, 1] - J['neck'][1] - 4 * k, 0)); lo_ = step(ey_ - 4.5, ey_ - 8.5, q[:, 1])
        for _ in range(3): q -= grad(g_, q, .3) * (np.maximum(g_(q) - 1.1, 0) * lo_)[:, None] * .8; G['veil'] = q.reshape(G['veil'].shape)
    def bands(A3, nm):
        """two woven stripes from the shoulders to the hem, in front and behind (chapter 2: places/2-jerusalem/people.md)"""
        b = spec['bands']; h, w = A3.shape[:2]; xb, wd = b.get('x', 6.6) * k, b.get('w', 1.35) * k; jit = .10 * noise(h, w, 40, rng) * k
        if nm == 'gown': d = np.abs(resize(np.abs(Wo['gown'][..., 0]), h, w) - xb + jit)
        else:
            X = G['skirt']; nv_, nu_ = X.shape[:2]; r_ = X[2]; cols = [int(np.argmin(np.abs(r_[:, 0] - sx * xb) + (r_[:, 2] * sz < -1.2 * sz) * 99)) for sx in (1, -1) for sz in (1, -1)]; per = np.linalg.norm(np.diff(gaussian_filter(X, (0, 3, 0), mode='wrap'), axis=1, append=X[:, :1]), axis=-1).sum(1); u_ = (np.arange(w) + .5) / w * nu_; d = np.min([np.abs((u_ - c + nu_ / 2) % nu_ - nu_ / 2)[None] * (np.interp((np.arange(h) + .5) / h * (nv_ - 1), np.arange(nv_), per) / nu_)[:, None] for c in cols], 0) + jit * .6
        a = np.clip((wd / 2 - d) / .22 + .5, 0, 1)[..., None] * .92; q = hexc(b['color']) / np.maximum(hexc(spec['tints']['main']), .05); A3 = A3.copy(); A3[..., :3] = np.clip(A3[..., :3] * (1 - a + a * q), 0, 1); return A3
    def cloth(nm, X, closed, su, sv, slot, weights, sides=(1,), hem=0, gloss=.12, c=None, sway=None, **kw):
        x0, y0, x1, y1 = RECT[nm]; only or put(nm, ((lambda q: felt(q, X)) if nm == 'patch' else woven if nm == 'belt' and wo[nm].get('woven') else ties if nm == 'puff' else (lambda q: bands(q, nm)) if spec.get('bands') and nm in ('gown', 'skirt') else (lambda q: WH.sash_paint(q)) if nm == 'sash' else WH.ends_paint if nm in ('endA', 'endB') else (lambda q: WH.cells(q, X, closed, k)) if spec.get('cells') and nm in ('bodice', 'sleeve', 'skirt') else lambda q: q)(cloth_paint(X, closed, (y1 - y0, x1 - x0), rng, style, hem=hem, **kw)), gloss=gloss); Xl, Nl, uv, T = sheet(X, closed, su, sv); T, Nl = outward(Xl, Nl, T, np.array([0, Xl[:, 1].mean(), -1.]) if c is None else c); X2, N2, uv2, T2 = sheet(X, closed, 1, 1); T2, _ = outward(X2, N2, T2, np.array([0, Xl[:, 1].mean(), -1.]) if c is None else c); q = rectuv(nm, uv2); q[:, 0] = (q[:, 0] - .5) * 2; heavy.append((X2 + (np.array([0, 0, -400.]) if nm in ('kerchief', 'ktail', 'ktail2', *spec.get('onoff', ())) else 0), T2, q, True))          # (a cloth that may not be there throws no shadow into the picture)
        for sg in sides:
            bi, bw = weights(Xl, uv, 'L' if sg > 0 else 'R'); M.add(nm + ('' if len(sides) == 1 else 'LR'[sg < 0]), Xl * [sg, 1, 1], Nl * [sg, 1, 1], rectuv(nm, uv), T if sg > 0 else T[:, ::-1], bi, bw, slot, sg, 0 if sway is None else sway(Xl, uv))
        if len(sides) > 1: heavy.append((X2 * [-1, 1, 1], T2[:, ::-1], None, False))
    def wskirt(X, uv, s):
        n = len(X); y = X[:, 1] / k; a = np.arctan2(X[:, 0], X[:, 2] + 1); h = step(62, 97, y); lowr = step(52, 26, y); P_ = [(ix['hips'], h)]
        for i in range(8): da = np.abs((a - i * np.pi / 4 + np.pi) % TAU - np.pi) / (np.pi / 4); w = np.clip(1 - da, 0, 1); w = w * w * (3 - 2 * w); P_ += [(ix[f'sk{i}a'], (1 - h) * (1 - lowr) * w), (ix[f'sk{i}b'], (1 - h) * lowr * w)]
        return blend(n, P_)
    def wtorso(X, uv, s):
        y = X[:, 1] / k; hp = step(106, 97, y); sp = step(114, 104, y) * (1 - hp); nk = step(133.5, 139, y); ch_ = 1 - hp - sp; ax = np.abs(X[:, 0]) / k; cl = step(5, 13, ax) * step(120, 129, y) * .75; ar = step(14.5, 20, ax) * step(120, 127, y) * .7; P_ = [(ix['hips'], hp), (ix['spine'], sp), (ix['neck'], ch_ * nk * .6)]; r = ch_ * (1 - nk * .6)
        for q, m in (('L', X[:, 0] >= 0), ('R', X[:, 0] < 0)): P_ += [(ix['arm' + q], r * ar * m), (ix['clav' + q], r * cl * (1 - ar) * m)]
        return blend(len(X), P_ + [(ix['chest'], r * (1 - ar) * (1 - cl))])
    a_, e_, w_ = [np.array(J[q]) for q in ('arm', 'elbow', 'wrist')]
    def wsleeve(X, uv, s): L1 = np.linalg.norm(e_ - a_); q = (X - a_) @ ((e_ - a_) / L1); q2 = (X - e_) @ ((w_ - e_) / np.linalg.norm(w_ - e_)); fo = step(-4.5 * k, 4.5 * k, q2); cl = step(4 * k, -4 * k, q) * .55; hd = step(21 * k, 26 * k, q2) * .22; return blend(len(X), [(ix['fore' + s], fo * (1 - hd)), (ix['hand' + s], fo * hd), (ix['arm' + s], (1 - fo) * (1 - cl)), (ix['clav' + s], (1 - fo) * cl)])
    if spec.get('cells'):          # sewn on: the top of the sleeve goes with the shoulder of the tunic, or a gap opens there as soon as the arm hangs
        only_sleeve = wsleeve
        def wsleeve(X, uv, s):
            q = step(.03, .24, uv[:, 1])[:, None]; W0, W1 = np.zeros((len(X), len(bones)), F), np.zeros((len(X), len(bones)), F); i, w = only_sleeve(X, uv, s); np.put_along_axis(W1, i, w, 1); i, w = wtorso(X * [1 if s == 'L' else -1, 1, 1], uv, s); np.put_along_axis(W0, i, w, 1); W2 = W0 * (1 - q) + W1 * q; return blend(len(X), [(b, W2[:, b]) for b in range(len(bones))])
    def wveil(X, uv, s):
        y = X[:, 1] / k; h = step(133, 146, y); low = step(120, 98, y); P_ = [(ix['head'], h)]; t = X[:, 0] / k
        for i, c in enumerate((-11, 0, 11)): w = np.clip(1 - np.abs(np.clip(t, -11, 11) - c) / 11, 0, 1); P_ += [(ix[f'v{i}a'], (1 - h) * (1 - low) * w), (ix[f'v{i}b'], (1 - h) * low * w)]
        return blend(len(X), P_)
    def whead(X, uv, s): return blend(len(X), [(ix['head'], np.ones(len(X)))])
    def wleg(X, uv, s): y = X[:, 1] / k; kn = step(53, 39, y); an = step(13, 7, y) * .8; tp = step(74, 92, y) * .8; return blend(len(X), [(ix['hips'], tp), (ix['leg' + s], (1 - tp) * (1 - kn)), (ix['shin' + s], kn * (1 - an)), (ix['foot' + s], an)])
    def wcloak(X, uv, s):
        y = X[:, 1] / k; h = step(118, 128, y); a = np.arctan2(X[:, 0], X[:, 2] + 1); bk = step(.0, -.5, np.cos(a)); i, w = wskirt(X, uv, s); W0 = np.zeros((len(X), len(bones)), F); np.put_along_axis(W0, i, w, 1); W1 = np.zeros_like(W0); lo = step(100, 70, y)[:, None]; W1[:, ix['chest']] = 1; ax = np.abs(X[:, 0]) / k
        for q, m in (('L', X[:, 0] >= 0), ('R', X[:, 0] < 0)): ar = step(11, 19, ax) * step(74, 95, y) * .5 * m; W1[:, ix['arm' + q]] += ar; W1[:, ix['chest']] -= ar
        W2 = W1 * (1 - lo) + W0 * lo; return blend(len(X), [(b, W2[:, b]) for b in range(len(bones))])
    def wmantle(X, uv, s, q_=None):
        # the hood goes with the head, the sides a little with the arms, everything below the hip with the skirt
        q = Wo['mantle']; p = uv if q_ is None else q_; A = [map_coordinates(q[..., i], [p[:, 1] * (q.shape[0] - 1), p[:, 0] * (q.shape[1] - 1)], order=1, mode='nearest') for i in (0, 1, 3)]; i, w = wskirt(X, uv, s); W0 = np.zeros((len(X), len(bones)), F); np.put_along_axis(W0, i, w, 1); lo = step(102, 72, X[:, 1] / k); ch = 1 - A[0] - A[1]; W1 = W0 * (ch * lo)[:, None]; W1[:, ix['chest']] += ch * (1 - lo); W1[:, ix['armL']] += A[0]; W1[:, ix['armR']] += A[1]; W1 *= (1 - A[2])[:, None]; W1[:, ix['head']] += A[2]; return blend(len(X), [(b, W1[:, b]) for b in range(len(bones))])
    def wpatch(X, uv, s): return wmantle(X, uv, s, np.stack([map_coordinates(puv[..., i], [uv[:, 1] * (puv.shape[0] - 1), uv[:, 0] * (puv.shape[1] - 1)], order=1, mode='nearest') for i in (0, 1)], -1))
    def wshawl(X, uv, s):
        # (how much goes with each arm and with the hips was settled when it fell: over.py)
        q = Wo['shawl']; A = [map_coordinates(q[..., i], [uv[:, 1] * (q.shape[0] - 1), uv[:, 0] * (q.shape[1] - 1)], order=1, mode='nearest') for i in range(3)]; y = X[:, 1] / k; ax = np.abs(X[:, 0]) / k; r = np.clip(1 - A[0] - A[1] - A[2], 0, 1); cl = step(5, 12, ax) * step(118, 128, y) * .6; L_ = X[:, 0] >= 0
        return blend(len(X), [(ix['armL'], A[0]), (ix['armR'], A[1]), (ix['hips'], A[2]), (ix['clavL'], r * cl * L_), (ix['clavR'], r * cl * ~L_), (ix['chest'], r * (1 - cl))])
    def wgown(X, uv, s):
        q = Wo['gown']; A = np.abs([map_coordinates(q[..., i] if i == 1 else np.abs(q[..., i]), [uv[:, 1] * (q.shape[0] - 1), uv[:, 0] * q.shape[1]], order=1, mode='grid-wrap' if 0 else 'nearest') for i in range(2)]); y = X[:, 1] / k; sh_ = a_[0] / k; ar = step(sh_ - 2.5, sh_ + 8., A[0]) * step(43, 20, A[1]); L_ = X[:, 0] >= 0; Xa = X * np.where(L_, 1, -1)[:, None] ** np.array([1, 0, 0]); q2 = (Xa - e_) @ ((w_ - e_) / np.linalg.norm(w_ - e_)); fo = step(-3.5 * k, 5. * k, q2); hp = step(107, 98, y); sp = step(116, 105, y) * (1 - hp); nk = step(133.5, 139, y); r_ = 1 - ar; P_ = [(ix['hips'], r_ * hp), (ix['spine'], r_ * sp)]; ch_ = r_ * (1 - hp - sp); cl = step(4, sh_ - 1., A[0]) * step(118, 128, y) * .85; P_ += [(ix['neck'], ch_ * nk * .4), (ix['chest'], ch_ * (1 - nk * .4) * (1 - cl))]
        for q_, m in (('L', L_), ('R', ~L_)): P_ += [(ix['clav' + q_], ch_ * (1 - nk * .4) * cl * m), (ix['sla' + q_], ar * (1 - fo) * m), (ix['slf' + q_], ar * fo * m)]
        return blend(len(X), P_)
    if 'gown' in G and m_ and not spec.get('nofeet'):                                      # under the blouse a middle of the same linen: who bends low shows no hole at the waist
        nv_, nu_ = (6, 9) if small else (9, 15); ys = np.linspace(86, 122, nv_) * k; th_ = np.linspace(0, TAU, nu_, endpoint=False); X_ = np.concatenate([W.onbody(fna, y, th_, -1.6 + 1.7 * float(step(88 * k, 102 * k, np.array(y))), -1.2) for y in ys]); c_m = np.repeat(np.stack([0 * ys, ys, 0 * ys - 1.2], -1), nu_, 0); N_ = X_ - c_m; N_ /= np.linalg.norm(N_, axis=1)[:, None]; g_ = C.grid(nu_, nv_, True); T_ = np.concatenate([g_[:, [0, 1, 2]], g_[:, [0, 2, 3]]]); T_, N_ = outward(X_, N_, T_, np.array([0, 104. * k, -1.2])); bi, bw = wtorso(X_, None, 1); u_ = np.stack([.30 + .08 * np.sin(np.tile(th_, nv_)), .62 + .22 * (np.repeat(ys, nu_) / k - 86) / 36], -1); M.add('middle', X_, N_, rectuv('gown', u_), T_, bi, bw, SLOT['main'], 0)
    zero = lambda X, uv: uv[:, 1]; import white as WH; PLAN = dict(sash=dict(closed=True, su=4, sv=2, slot='fixed', w=wtorso, wear_=.5), endA=dict(closed=False, su=4, sv=3, slot='fixed', w=wtorso, wear_=.5), endB=dict(closed=False, su=4, sv=3, slot='fixed', w=wtorso, wear_=.5), hat=dict(closed=True, su=4, sv=3, slot='linen', w=whead, wear_=.7), lcap=dict(closed=True, su=3, sv=2, slot='linen', w=whead, wear_=.7), wrap=dict(closed=True, su=3, sv=2, slot='linen', w=whead, wear_=.7), kerchief=dict(closed=True, su=4, sv=3, slot='linen', w=whead, wear_=.7), ktail=dict(closed=True, su=2, sv=2, slot='linen', w=whead, wear_=.6), ktail2=dict(closed=True, su=2, sv=2, slot='linen', w=whead, wear_=.6), swaddle=dict(closed=True, su=2, sv=2, slot='linen', w=lambda X, uv, s: blend(len(X), [(ix['chest'], np.ones(len(X)))]), wear_=.6), tie=dict(closed=True, su=4, sv=2, slot='linen', w=whead, wear_=.6), gown=dict(closed=True, su=su, sv=max(1, sv // 2), slot='main', w=wgown, wear_=.7), leg=dict(closed=True, su=4, sv=5, slot='second', w=wleg, sides=(1, -1), wear_=.5), skirt=dict(closed=True, su=su, sv=sv, slot='main', w=wskirt, hem=.16, wear_=.8, sway=zero), bodice=dict(closed=True, su=su * 2, sv=sv + 1, slot='main', w=wtorso, wear_=.6), collar=dict(closed=True, su=su * 2, sv=sv + 1, slot='linen', w=wtorso, wear_=.7), sleeve=dict(closed=True, su=su + 1, sv=sv, slot='main', w=wsleeve, sides=(1, -1), wear_=.8), braid=dict(closed=True, su=3, sv=6, slot='hair', w=wveil, wear_=1.2, gloss=.18, strands=True), braidL=dict(closed=True, su=3, sv=6, slot='hair', w=lambda X, uv, s: (lambda h: blend(len(X), [(ix['head'], h), (ix['neck'], (1 - h) * .15), (ix['chest'], (1 - h) * .85)]))(step(E0[1] - 13. * k, E0[1] - 5.5 * k, X[:, 1])), wear_=1.2, gloss=.18, strands=True), braidR=dict(closed=True, su=3, sv=6, slot='hair', w=lambda X, uv, s: (lambda h: blend(len(X), [(ix['head'], h), (ix['neck'], (1 - h) * .15), (ix['chest'], (1 - h) * .85)]))(step(E0[1] - 13. * k, E0[1] - 5.5 * k, X[:, 1])), wear_=1.2, gloss=.18, strands=True), puff=dict(closed=True, su=3, sv=3, slot='linen', w=wsleeve, sides=(1, -1), wear_=.8), belt=dict(closed=True, su=4, sv=3, slot='leather', w=wtorso, wear_=.5), apron=dict(closed=False, su=2, sv=5, slot='linen', w=wskirt, wear_=.7, hem=.1, sway=zero), veil=dict(closed=False, su=2, sv=4, slot='linen', w=wveil, wear_=.55, sway=zero), hair=dict(closed=False, su=3, sv=5, slot='hair', w=wveil, wear_=1.0, strands=True, gloss=.18, sway=zero), cap=dict(closed=True, su=4, sv=2, slot='second', w=whead, wear_=.7), cloak=dict(closed=False, su=3, sv=5, slot='second', w=wcloak, wear_=.8, hem=.1, sway=zero), shawl=dict(closed=False, su=4, sv=4, slot='second', w=wshawl, wear_=.9, hem=.04), mantle=dict(closed=False, su=2, sv=8, slot='second', w=wmantle, wear_=.8, hem=.07, sway=zero), bands=dict(closed=False, su=3, sv=3, slot='hair', w=whead, sides=(1, -1), wear_=1., strands='comb', gloss=.22), patch=dict(closed=False, su=1, sv=1, slot='fixed', w=wpatch, wear_=.5))
    if 'apron' in wo and not bare: G['apron'] = W.apron(G['skirt'], 0, **{q: v_ for q, v_ in wo['apron'].items() if q not in ('slot',)}); n_ = gridnormals(G['apron'], False); n_ *= np.sign((n_[..., 2]).mean()); G['apron'] = G['apron'] + n_ * .55
    more = {}
    for nm in PLAN:
        if nm not in G: continue
        p_ = dict(PLAN[nm]); cl, a1, a2, sl_, w_f = [p_.pop(q) for q in ('closed', 'su', 'sv', 'slot', 'w')]; g_ = su / 2 if nm in ('leg', 'belt', 'sash', 'endA', 'endB', 'hat', 'apron', 'veil', 'hair', 'cap', 'cloak', 'braid', 'braidL', 'braidR', 'shawl', 'mantle') else 1; a1, a2 = max(1, int(round(a1 * g_))), max(1, int(round(a2 * g_))); a1, a2 = (a1 * 2, a2 * 2) if small and nm in ('swaddle', 'lcap', 'wrap', 'kerchief', 'ktail', 'ktail2') else (a1, a2); c_ = {'shawl': np.array([0, 108. * k, 0]), 'mantle': np.array([0, 100. * k, 0]), 'gown': np.array([0, 112. * k, 0]), 'tie': E0 + [0, 0, -1], 'lcap': E0 + [0, 2, 0], 'kerchief': E0 + [0, 1, 0], 'ktail': None if G.get('ktail') is None else G['ktail'].reshape(-1, 3).mean(0), 'ktail2': None if G.get('ktail2') is None else G['ktail2'].reshape(-1, 3).mean(0), 'wrap': E0 + [0, 2, 0], 'hat': E0 + [0, 2, 0], 'bands': E0 + [0, 0, -1], 'patch': np.array([0, 118. * k, 0]), 'braid': None if G.get('braid') is None else G['braid'].reshape(-1, 3).mean(0), **{q: G[q].reshape(-1, 3).mean(0) for q in ('braidL', 'braidR') if q in G}, 'sleeve': (a_ + w_) / 2, 'puff': a_ + (e_ - a_) * .15, 'veil': E0 + [0, -14, 6], 'hair': E0 + [0, -8, 5], 'cap': E0 + [0, 2, 0], 'leg': (np.array(J['leg']) + np.array(J['ankle'])) / 2}.get(nm); cloth(nm, G[nm], cl, a1, a2, SLOT[wo.get(nm, {}).get('slot', sl_)], w_f, c=c_, **p_)
        if nm in shut: Xa, Na, _, Ta = sheet(G[nm], cl, a1, a2); Xb, Nb, _, Tb = sheet(G[nm] + shut[nm], cl, a1, a2); Na = outward(Xa, Na, Ta, c_)[1]; sg_ = np.sign((Nb * Na).sum(1).mean()); more[nm] = (Xb - Xa, Nb * sg_ - Na)
    if not bare and not only:
        hvX, hvT = C.solid(fhs, (-9.5 * hs, max(-17 * hs, G['gown'][0][:, 1].max() - E0[1] + .4) if 'gown' in G else -17 * hs, -12 * hs), (9.5 * hs, 13 * hs, 14 * hs), .5); ab = ao_bake(heavy + [(hvX + E0, hvT, None, False), (XX, Th, None, False), (XX * [-1, 1, 1], Th[:, ::-1], None, False), *[(q[0], q[1], None, False) for q in [C.solid(lambda p: f(p) + .5, (-60, 4, -16), (60, 140, 16), 2.0)]], (np.array([[-300., 0, -300], [300, 0, -300], [300, 0, 300], [-300, 0, 300]]), np.array([[0, 1, 2, 3]]), None, False)]); ab = gaussian_filter(np.maximum(grey_closing(ab, 9), .24), .8)                                  # (no black teeth where a hem touches the arm)
        for r_ in ('sleeve',):
            if r_ in G: x0, y0, x1, y1 = RECT[r_]; q = np.linspace(0, 1, y1 - y0)[:, None]; ab[y0:y1, x0:x1] = np.maximum(ab[y0:y1, x0:x1], np.maximum(.82 * step(.24, .10, q), .85 * step(.86, .93, q)))
        if 'swaddle' in G: x0, y0, x1, y1 = RECT['swaddle']; ab[y0:y1, x0:x1] = .30 + .70 * np.maximum(ab[y0:y1, x0:x1], np.maximum(gaussian_filter(ab[y0:y1, x0:x1], 26), .55))
        if 'veil' in G: x0, y0, x1, y1 = RECT['veil']; ab[y0:y1, x0:x1] = .42 + .58 * ab[y0:y1, x0:x1]
        for r in G:
            x0, y0, x1, y1 = RECT[r]; PX[y0:y1, HALF + x0:HALF + x1, 3] = ab[y0:y1, x0:x1]
    M.done(); mv = {q: (np.nonzero((np.linalg.norm(D_, axis=1) > .004) | (np.linalg.norm(d_, axis=1) > .03))[0], D_, d_) for q, (D_, d_) in Hd.moves.items() if not small or q in ('jaw', 'blinkL', 'blinkR')} if m_ else {q: w for q, w in R.moves(S).items() if not small or q in ('jaw', 'blinkL', 'blinkR')}
    if more:                                                                            # the cloak held shut: one more move, set by whoever holds it (actor.shut)
        D_, d_ = np.zeros((M.n, 3)), np.zeros((M.n, 3))
        for nm, (a, b) in more.items(): i0, n_ = M.part[nm][:2]; D_[i0:i0 + n_], d_[i0:i0 + n_] = a, b
        mv['shut'] = (np.nonzero(np.linalg.norm(D_, axis=1) > .05)[0], D_, d_)
    for over_ in [q for q in ('veil', 'lcap', 'wrap', 'hat') if m_ and q in M.part and q not in spec.get('onoff', ())]:                                                          # whatever of the head lies under the cloth steps back, or its few big corners look through it on a phone
        from mathutils.bvhtree import BVHTree; from mathutils import Vector
        i0, n_ = M.part[over_][:2]; T_ = M.t[(M.t >= i0).all(1) & (M.t < i0 + n_).all(1)]; bv = BVHTree.FromPolygons(M.v['X'].tolist(), T_.tolist()); a0, an = M.part['head'][:2]
        for i in range(a0, a0 + an):
            p_, d_ = M.v['X'][i], M.v['N'][i]; h_ = bv.ray_cast(Vector((p_ - d_ * .5).tolist()), Vector(d_.tolist()), 4.)
            if h_[0] is not None: M.v['X'][i] = p_ - d_ * max(1.3 if only else .75, (2.1 if only else 1.3) - max(h_[3] - .5, 0))
    M.tuck = None; loose = [q for q in ('kerchief', 'veil') if m_ and q in M.part and (q == 'kerchief' or q in spec.get('onoff', ()))]          # a cloth that goes on and off: what of the head would look through it steps back while it's on (person.head)
    if loose:
        from mathutils.bvhtree import BVHTree; from mathutils import Vector
        i0, n_ = M.part[loose[0]][:2]; T_ = M.t[(M.t >= i0).all(1) & (M.t < i0 + n_).all(1)]; bv = BVHTree.FromPolygons(M.v['X'].tolist(), T_.tolist()); a0, an = M.part['head'][:2]; ti, tp = [], []; cen = E0 + [0, 0, -1.]
        for i in range(a0, a0 + an):
            p_ = M.v['X'][i]
            if p_[1] < E0[1] + Lm['chinY'] * .75 or p_[2] > E0[2] + 6.5: continue
            d_ = p_ - [cen[0], p_[1] * .75 + cen[1] * .25, cen[2]]; L_ = np.linalg.norm(d_); d_ /= L_; h_ = bv.ray_cast(Vector((p_ - d_ * L_ * .92).tolist()), Vector(d_.tolist()), L_ * .92 + 2.2)
            if h_[0] is not None and h_[3] - L_ * .92 < 1.1: ti.append(i); tp.append(p_ - d_ * (L_ * .92 + 1.1 - h_[3]))
        if ti: M.tuck = (np.array(ti), np.array(tp))
    top_ = 'gown' if 'gown' in M.part else 'bodice' if spec.get('cells') and 'bodice' in M.part else None
    if m_ and top_:                                                            # and no neck comes through the tunic it stands in
        from mathutils.bvhtree import BVHTree; from mathutils import Vector
        i0, n_ = M.part[top_][:2]; T_ = M.t[(M.t >= i0).all(1) & (M.t < i0 + n_).all(1)]; bv = BVHTree.FromPolygons(M.v['X'].tolist(), T_.tolist()); a0, an = M.part['head'][:2]
        for i in range(a0, a0 + an):
            p_ = M.v['X'][i]
            if p_[1] > E0[1] + Lm['chinY'] * 1.02: continue
            c_n = np.array([0, p_[1] - 3.0, -1.5]); d_ = p_ - c_n; L_n = np.linalg.norm(d_); d_ /= L_n; h_ = bv.ray_cast(Vector(c_n.tolist()), Vector(d_.tolist()), L_n + 1.0)
            if h_[0] is not None: M.v['X'][i] = c_n + d_ * max(h_[3] - (1.3 if only else .8), 1.)
        ring = G[top_][0]; ra = np.arctan2(ring[:, 0], ring[:, 2] + 1.); oo = np.argsort(ra); X_ = M.v['X']; hx = X_[a0:a0 + an]; rim = np.interp(np.arctan2(hx[:, 0], hx[:, 2] + 1.), np.r_[ra[oo] - TAU, ra[oo], ra[oo] + TAU], np.tile(ring[oo, 1], 3)); bk_ = step(0., -3. * k, hx[:, 2]); dp = step(rim - .6 * k + 1.2 * k * bk_, rim - 3. * k + 1.6 * k * bk_, hx[:, 1])[:, None] * .75; X_[a0:a0 + an] += (np.array([0, 0, -1.5]) - hx) * [1, 0, 1] * dp          # (deeper down there's nothing to see of it, and the cloth moves)
    os.makedirs(out, exist_ok=True); save(out + '/' + name, M, bones, {q: (i, D * hs, dn) for q, (i, D, dn) in mv.items() if not (spec.get('light') and only) or q in ('jaw', 'blinkL', 'blinkR', 'smileL', 'smileR', 'squint', 'wide', 'browIn', 'browUp', 'part')}, dict(name=name, k=k, headScale=hs, eye=[float(q) for q in S.E * hs], eyeR=float(er * hs), lash=M.lid if m_ else {s: M.part.pop('lash' + s + '_on') for s in 'LR'}, mh=bool(m_), tints=spec.get('tints', {}), **(dict(H=float(m_['H'])) if m_ else {}), **(dict(light=1) if spec.get('light') else {}), **(dict(stain=spec['stain']) if spec.get('stain') else {}), **(dict(calm=spec['calm']) if spec.get('calm') else {}), **(dict(hemOut=.030) if spec.get('down') == 2 and spec.get('body', {}).get('limb', 1) < 1 else {}), **(dict(headcloth=dict(on=[q for q in ('kerchief', 'ktail', 'ktail2', *spec.get('onoff', ())) if q in M.part], off=[q for q in ('locks',) if q in M.part])) if 'kerchief' in M.part or spec.get('onoff') else {}), **(dict(shutAt=[float(q) * .01 for q in min((G['mantle'] + shut['mantle'])[0], key=lambda p: abs(p[0]) + abs(p[1] - 116. * k))]) if more else {}), J={q: ([float(z) for z in w] if not np.isscalar(w) else float(w)) for q, w in J.items()}, rects=RECT, handR=Rh.tolist()))
    if spec.get('undyed') and not only:                                                    # linen nobody dyed: the brush's little pinks and greens go
        for q in ('bodice', 'sleeve', 'hat', 'gown', 'skirt', 'belt', 'veil', 'tie', 'lcap', 'wrap', 'swaddle', 'kerchief', 'ktail', 'ktail2'):
            if q in RECT: x0, y0, x1, y1 = RECT[q]; a = PX[y0:y1, HALF + x0:HALF + x1, :3]; a[...] = a.mean(-1, keepdims=True) * [1.015, 1., .975] * .82 + a * .18
    if only: print(name, 'corners', M.n, 'triangles', len(M.t)); return M
    q8 = lambda A: Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8)); PX[..., 3] = np.clip(PX[..., 3], .02, 1); 
    for nm, A in (('c', PX), ('n', PN)): q8(A[..., :3]).save(f'{out}/{name}_{nm}.webp', quality=90, method=5); q8(A[..., 3]).save(f'{out}/{name}_{nm}a.webp', quality=80, method=5)
    print(name, 'corners', M.n, 'triangles', len(M.t)); return M
Q = 150.0                                           # corners are whole numbers of 1/150 cm
def save(path, M, bones, moves, meta):
    V = M.v; n = M.n; parts = []; meta = dict(meta, q=Q, n=n, nt=len(M.t) * 3, bones=[[b, p, [round(float(q), 3) for q in c]] for b, p, c in bones], parts={k: list(map(int, v_)) for k, v_ in M.part.items()}, buf={}, moves={})
    def put(name, A): meta['buf'][name] = [sum(map(len, parts)), A.size, A.dtype.name]; b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4))
    P4 = np.zeros((n, 4), np.int16); P4[:, :3] = np.round(V['X'] * Q); P4[:, 3] = V['K']; put('pos', P4); N4 = np.zeros((n, 4), np.int8); N4[:, :3] = np.round(V['N'] / np.linalg.norm(V['N'], axis=1)[:, None] * 127); N4[:, 3] = V['M'] * 127; put('nrm', N4); put('uv', np.round(np.clip(V['UV'], 0, 1) * 65535).astype(np.uint16)); put('bi', V['BI'].astype(np.uint8)); w = np.floor(V['BW'] * 255 + .5).astype(int); w[:, 0] += 255 - w.sum(1); put('bw', w.astype(np.uint8)); put('idx', M.t.astype(np.uint16).ravel())
    for k_, (i, D, dn) in moves.items(): a = np.zeros((len(i), 6), np.int16); a[:, :3] = np.round(D[i] * Q); a[:, 3:] = np.round(dn[i] * 127); put('m_' + k_, i.astype(np.uint16)); put('d_' + k_, a)
    if getattr(M, 'tuck', None): put('tuck_i', M.tuck[0].astype(np.uint16)); put('tuck_p', np.round(M.tuck[1] * Q).astype(np.int16).ravel())
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(path + '.person', 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts))

if __name__ == '__main__':
    import make; spec = make.PEOPLE[sys.argv[1]]; n = sys.argv[2]
    if n == 'fields': cached_fields(spec.get('face', {}))
    else: C.reset(); key, fn = pieces(spec)[n]; cached(n, key, fn)
