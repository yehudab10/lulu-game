"""Tomorrow, the lamb: four days in the house, all legs (script/1-egypt.md). python lamb.py <out dir>   → lamb.person (+ _m, _s) and its pictures, in the same words as a person, so it wears the same light. cm, y up, looks along +z."""
import sys, os, numpy as np, json
from sdf import *
from paint import *
import cloth as C, person as P
from scipy.ndimage import gaussian_filter, distance_transform_edt
from scipy.spatial import cKDTree
from mathutils.bvhtree import BVHTree
from mathutils import Vector
TAU = 2 * np.pi
# his head is drawn in its own room and set on him larger: a lamb is a head, two ears and four legs
HK, HA, HB = 1.27, np.array([0, 50., 18.]), np.array([0, 46.8, 16.6])
def hin(p): return ((p - HB) / HK + HA).astype(F) if hasattr(p, 'astype') else (np.array(p, float) - HB) / HK + HA
def hout(p): return tuple((np.array(p, float) - HA) * HK + HB)
EYE, ED = np.array([2.62, 53.9, 22.7]), np.array([.93, .05, .36]); ED = ED / np.linalg.norm(ED); EAR = np.array([3.0, 54.8, 20.0])
# joints: name, parent, place. Hip-high to a child of six: 47 cm at the shoulder
SK = [('root', None, (0, 0, 0)), ('body', 'root', (0, 35, -7)), ('chest', 'body', (0, 36, 8)), ('neck', 'chest', (0, 39, 13)), ('head', 'neck', hout((0, 52, 19.5))), ('jaw', 'head', hout((0, 50.5, 24.5))), ('earL', 'head', hout(EAR)), ('earR', 'head', hout(EAR * [-1, 1, 1])), ('tail', 'body', (0, 37.5, -20)), ('tail2', 'tail', (0, 31, -23.5))]
for s, x in (('L', 1), ('R', -1)): SK += [('fu' + s, 'chest', (4.6 * x, 31, 11.0)), ('fl' + s, 'fu' + s, (4.8 * x, 17.5, 10.2)), ('ff' + s, 'fl' + s, (4.8 * x, 4.6, 10.6)), ('bu' + s, 'body', (4.8 * x, 32, -13.5)), ('bl' + s, 'bu' + s, (5.0 * x, 20.0, -11.8)), ('bf' + s, 'bl' + s, (4.9 * x, 13.2, -17.6)), ('bh' + s, 'bf' + s, (4.9 * x, 4.6, -16.4))]
J = {n: np.array(p, float) for n, _, p in SK}
def wool(p):
    """curls: small, tight, in rows that go round her"""
    q = p * v(1, 1, 1); a = np.sin(q[:, 0] * 2.3 + 1.7 * np.sin(q[:, 1] * 1.1 + q[:, 2] * .7)) * np.sin(q[:, 1] * 2.5 + 1.6 * np.sin(q[:, 2] * 1.3)) + np.sin(q[:, 2] * 2.4 + 1.5 * np.sin(q[:, 0] * 1.2 + q[:, 1] * .9)) * np.sin(q[:, 1] * 1.9 + q[:, 0]); return a * .5
def ear(p, s): a = EAR * v(s, 1, 1); d = v(s * .78, -.28, -.56); d = d / np.linalg.norm(d); t = np.clip((p - a) @ d, 0, 7.2); w = 1.78 * np.sin(np.clip((t + .9) / 8.2, 0, 1) * np.pi) ** .75; c = a + t[:, None] * d; q = p - c; n = v(s * .62, .30, .72); n = n / np.linalg.norm(n); h = (q @ n) + .10 * np.maximum(np.sum(q * q, 1) - (q @ n) ** 2, 0); r = np.sqrt(np.maximum(np.sum(q * q, 1) - (q @ n) ** 2, 0)); return np.maximum(r - w, np.abs(h) - .42)
def parts(p):
    x = np.abs(p[:, 0]); q = np.stack([x, p[:, 1], p[:, 2]], -1); b, bq = p, q
    trunk = smin(ell(p, (0, 34.5, -9.0), (7.8, 8.0, 11.2)), ell(p, (0, 35.0, 6.5), (7.7, 8.8, 9.2)), 5.); neck = cap(p, (0, 37.0, 10.5), (0, 47.5, 17.2), 6.3, 4.5); t2 = cap(p, (0, 38., -19.5), (0, 25.5, -23.8), 1.9, 1.35)
    p = hin(b); q = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], -1); ears = np.minimum(ear(p, 1), ear(p, -1)) * HK
    head_ = smin(ell(p, (0, 53.2, 20.6), (4.05, 4.3, 5.0)), ell(p, (0, 50.7, 26.2), (2.65, 2.75, 5.2)), 2.6); head_ = smin(head_, sphere(q, EYE, 1.52), .8); head_ = smin(head_, ell(p, (0, 48.9, 25.0), (1.95, 1.4, 4.2)), 1.2)
    head_ = smin(head_, ell(p, (0, 50.95, 30.6), (1.45, .95, .75)), .55); head_ = sub(head_, ell(q, (.80, 51.15, 31.35), (.36, .20, .62), rot(0, 24, 22)), .14); head_ = sub(head_, ell(q, (1.18, 50.88, 31.0), (.16, .30, .55), rot(0, 40, -20)), .12); head_ = sub(head_, ell(p, (0, 50.35, 31.5), (.07, .85, .42)), .12)
    for cx, cy, cz_, cr in ((0, 56.6, 24.3, 1.15), (1.25, 56.9, 23.2, 1.1), (-1.3, 57.0, 23.0, 1.15), (.45, 57.9, 21.9, 1.25), (-.6, 55.6, 25.2, .8), (.75, 55.5, 25.0, .75), (2.2, 57.0, 21.3, 1.1), (-2.2, 57.1, 21.2, 1.1), (-.8, 58.1, 20.4, 1.2), (1.1, 58.0, 19.8, 1.2)): head_ = smin(head_, sphere(p, (cx, cy, cz_), cr), .28)     # the curls that fall on his forehead
    e = q - EYE; al = np.stack([e @ ED, e[:, 1], e @ np.cross(ED, [0, 1, 0])], -1); head_ = sub(head_, ell(al.astype(F), (1.6, -.10, 0), (1.5, .80, 1.18)), .14) * HK; p, q = b, bq        # an opening the shape of an almond; the eye lies in it
    fu = smin(cap(q, (4.6, 31, 10.5), (4.8, 17.5, 10.2), 4.0, 2.0), cap(q, (4.8, 17.5, 10.2), (4.8, 5.2, 10.4), 1.62, 1.12), 1.2); fu = smin(fu, sphere(q, (4.8, 17.4, 10.6), 1.95), .8); bu = smin(cap(q, (4.4, 32, -13.0), (5.0, 20.2, -11.6), 5.2, 2.4), cap(q, (5.0, 20.0, -11.8), (4.9, 13.4, -17.4), 2.1, 1.55), 1.6); bu = smin(bu, cap(q, (4.9, 13.4, -17.4), (4.9, 5.0, -16.4), 1.45, 1.12), .7)
    hoof = lambda z: np.minimum(smax(cap(q, (4.25, 3.4, z + .5), (3.95, .9, z + 1.5), 1.18, 1.36), -p[:, 1] + .05, .2), smax(cap(q, (5.4, 3.4, z + .5), (5.75, .9, z + 1.5), 1.28, 1.42), -p[:, 1] + .05, .2)); legs = np.minimum(smin(fu, hoof(10.4), .5), smin(bu, hoof(-16.4), .5)); return trunk, neck, t2, head_, legs, ears
def woolly(p):
    """1 where the fleece is, 0 on the face, the ears and the lower legs"""
    body = step(19.0, 25., p[:, 1] + 1.2 * np.sin(p[:, 0] * 2 + p[:, 2])); p = hin(p); y, z = p[:, 1], p[:, 2]; face = 1 - step(18.2, 21.6, z + .50 * (y - 50)) * step(44., 48., y); crown = 1.3 * np.exp(-((y - 57.3) / 2.0) ** 2 - ((z - 20.8) / 2.9) ** 2 - (p[:, 0] / 2.7) ** 2); earz = step(3.0, 4.2, np.abs(p[:, 0])) * step(50., 52.5, y) * step(13.6, 15., z); return np.clip(np.maximum(body * face, crown) * (1 - earz), 0, 1)
def lamb(p, fine=1.0):
    a, n, t, h, l, e = parts(p); w = woolly(p); d = smin(smin(a, n, 4.), t, 1.5); d = smin(d, l, 2.6); d = smin(d, h, 2.2); d = smin(d, e, .8); return (d - w * (.95 + .42 * wool(p)) * 1.0 - fine * .05 * (1 - w) * np.sin(p[:, 0] * 9 + p[:, 1] * 3) * .3).astype(F)
def color(p, n):
    """cream and white; pink where the skin shows; a black wet nose"""
    w = woolly(p); c = np.tile(v(.90, .86, .78), (len(p), 1)); m = lambda col, a: c.__iadd__((v(*col) - c) * np.clip(a, 0, 1)[:, None]); cv = wool(p); m((.98, .95, .88), .75 * w * np.clip(cv, 0, 1)); m((.66, .57, .46), .62 * w * np.clip(-cv * 1.3, 0, 1)); m((.74, .64, .51), .30 * w * step(31, 24, p[:, 1])); b = p; p = hin(p); x = np.abs(p[:, 0]); y, z = p[:, 1], p[:, 2]
    m((.93, .89, .82), 1 - w); m((.86, .66, .58), .55 * (1 - w) * np.exp(-((y - 50.5) / 1.5) ** 2 - ((z - 30.2) / 2.0) ** 2)); m((.10, .085, .085), step(30.0, 30.9, z + .35 * (y - 50.8)) * step(49.7, 50.3, y) * step(2.0, 1.5, x)); m((.24, .15, .14), np.exp(-((y - 49.72 - .05 * x) / .16) ** 2) * step(26.8, 27.8, z) * step(2.6, 2.1, x)); e = np.stack([x, y, z], -1) - EYE; fk = np.clip(ell(p.astype(F), (0, 57., 22.6), (3.4, 2.2, 3.6)) * -1.2 + .3, 0, 1); m((.99, .96, .90), .6 * fk); m((.70, .60, .48), .55 * fk * np.clip(np.sin(x * 4.3) * np.sin(y * 4.1 + z * 3.7), 0, 1)); ev = np.sqrt(((e[:, 1] + .10) / .84) ** 2 + ((e @ np.cross(ED, [0, 1, 0])) / 1.24) ** 2); m((.16, .11, .09), np.exp(-((ev - 1.) / .17) ** 2) * (e @ ED > .5)); m((.80, .68, .58), .5 * np.exp(-((ev - 1.5) / .3) ** 2) * (e @ ED > .3)); inner = np.maximum(-n[:, 1] * .3 + n[:, 2], 0) * step(4.0, 5.2, x) * step(50.0, 51.5, y) * step(22.5, 21., z); m((.88, .62, .56), .75 * inner)
    y = b[:, 1]; m((.13, .105, .095), step(4.5, 3.7, y)); m((.70, .60, .48), .45 * step(9, 3.5, y) * (y > 3)); return np.clip(c, 0, 1)
CH = dict(side=(0, 0, 560, 640), top=(0, 640, 300, 1024), front=(560, 0, 860, 640), back=(560, 640, 800, 1024), under=(300, 640, 560, 1024))         # places in the picture, 1024 square, mirrored left and right
BOX = dict(side=(-28., 37., 61., -1.), top=(-14., 14., 37., -28.), front=(-14., 14., 61., -1.), back=(-14., 14., 61., -1.), under=(-14., 14., 37., -28.))
def chart(name, p): x0, x1, y0, y1 = BOX[name]; a, b = {'side': (p[..., 2], p[..., 1]), 'top': (p[..., 0], p[..., 2]), 'under': (p[..., 0], p[..., 2]), 'front': (p[..., 0], p[..., 1]), 'back': (p[..., 0], p[..., 1])}[name]; return (a - x0) / (x1 - x0), (b - y0) / (y1 - y0)
HEAD = dict(box=((-13, 38, 6), (13, 60, 37), .21), tris=(15000, 7000, 1300), eye=(880, 10), CH=dict(side=(0, 0, 600, 460), front=(0, 480, 544, 1024), top=(544, 480, 1024, 1024), under=(600, 0, 870, 460), back=(880, 140, 1020, 280)), BOX=dict(side=(9., 36., 60., 39.5), front=(-9.5, 9.5, 58., 39.), top=(-10., 10., 36., 12.), under=(-6., 6., 36., 16.), back=(-14., 14., 61., -1.)))          # his head alone, from a foot away (the way in to Egypt)
def make(out, name='lamb', near=None):
    global CH, BOX
    near = near or dict(box=((-15, -1, -28), (15, 62, 37), .42), tris=(7600, 3600, 1300), eye=(830, 700), CH=CH, BOX=BOX); CH, BOX = near['CH'], near['BOX']; EX, EY = near['eye']; f = lambda p: lamb(p); X, T = C.solid(f, *near['box']); Xf, Tf = X, T; bv = BVHTree.FromPolygons(X.tolist(), T.tolist()); H = 1024; PX = np.ones((H, H * 2, 4), F) * .8; PN = np.zeros((H, H * 2, 4), F); PN[...] = (.5, .5, 1, .12); D = dict(side=(1, 0, 0), top=(0, 1, 0), front=(0, 0, 1), back=(0, 0, -1), under=(0, -1, 0)); rng = np.random.default_rng(4)
    for nm, (x0, y0, x1, y1) in CH.items():
        w, h = x1 - x0, y1 - y0; b = BOX[nm]; U, V = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h); a, c = b[0] + U * (b[1] - b[0]), b[2] + V * (b[3] - b[2]); d = v(*D[nm]); Q = {'side': np.stack([0 * a + 20, c, a], -1), 'top': np.stack([a, 0 * a + 70, c], -1), 'under': np.stack([a, 0 * a - 6, c], -1), 'front': np.stack([a, c, 0 * a + 45], -1), 'back': np.stack([a, c, 0 * a - 45], -1)}[nm].reshape(-1, 3); st = 2; hit = np.zeros(len(Q), bool); P3 = np.zeros((len(Q), 3), F); dv = Vector((-d).tolist())
        idx = np.nonzero(((np.arange(len(Q)) % w) % st == 0) & ((np.arange(len(Q)) // w) % st == 0))[0]
        for i in idx:
            r = bv.ray_cast(Vector(Q[i]), dv, 110)
            if r[0] is not None: hit[i] = True; P3[i] = r[0]
        g = hit.reshape(h, w); ii = distance_transform_edt(~g, return_distances=False, return_indices=True); P3 = P3.reshape(h, w, 3)[tuple(ii)]; P3 = np.stack([gaussian_filter(P3[..., q], .8) for q in range(3)], -1).reshape(-1, 3)
        for _ in range(3): P3 = P3 - grad(f, P3, .1) * f(P3)[:, None] * .8
        N = grad(f, P3, .12); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-6; col = color(P3, N); o = np.ones(len(P3))
        for q in (.4, 1.2, 3., 7.): o -= np.clip(q - f((P3 + N * q).astype(F)), 0, None) / q * .22
        A = np.concatenate([col, N], -1).reshape(h, w, 6).astype(F); wl = woolly(P3).reshape(h, w); fl = noise(h, w, 26, rng) * 2.4; Dd = dabs(A, fl, rng, 13, 1.7, 'brush', 1.5, .5, None, False, np.array([.022, .022, .020, .05, .05, .05], F)); k = (.35 + .35 * wl)[..., None]; A = A * (1 - k) + Dd * k; PX[y0:y1, H + x0:H + x1, :3] = A[..., :3]; PX[y0:y1, H + x0:H + x1, 3] = np.clip(o, .08, 1).reshape(h, w); PN[y0:y1, H + x0:H + x1, :3] = unit(A[..., 3:]) * .5 + .5; h3 = hin(P3); nose = ((h3[:, 2] > 29.8) & (h3[:, 1] > 49.6)).reshape(h, w); PN[y0:y1, H + x0:H + x1, 3] = np.where(nose, .72, .10 + .08 * (1 - wl))
    # the eyes: dark, wide, with the wet shine every eye here has. Their picture sits in a free corner
    ey, ex = np.meshgrid(np.linspace(-1, 1, 120), np.linspace(-1, 1, 120), indexing='ij'); r = np.hypot(ex, ey); ec = np.tile(v(.66, .42, .17), (120, 120, 1)) * (.72 + .5 * np.clip(ey * .8 + .4, 0, 1))[..., None] * (1 + .10 * np.sin(np.arctan2(ey, ex) * 23))[..., None]; pu = (np.abs(ex) / .62) ** 3.2 + (np.abs(ey) / .25) ** 3.2 < 1; ec[pu] = .02; ec[r > .92] = [.08, .06, .05]; PX[EY:EY + 120, H + EX:H + EX + 120, :3] = ec; PX[EY:EY + 120, H + EX:H + EX + 120, 3] = 1; PN[EY:EY + 120, H + EX:H + EX + 120] = (.5, .5, 1, .97)
    S.make_dirs(out); names = [n for n, _, _ in SK]; ix = {n: i for i, n in enumerate(names)}; bones = [(n, -1 if p is None else ix[p], tuple(map(float, q))) for n, p, q in SK]
    seg = [('body', (0, 35, -16), (0, 35.5, 2)), ('chest', (0, 36, 5), (0, 37, 12)), ('neck', (0, 39.5, 13), (0, 45., 16)), ('head', hout((0, 53, 20)), hout((0, 51.4, 28))), ('tail', J['tail'], J['tail2']), ('tail2', J['tail2'], (0, 25.5, -24)), ('earL', hout((4.0, 54.3, 19.8)), hout((8.2, 52.9, 16.3))), ('earR', hout((-4.0, 54.3, 19.8)), hout((-8.2, 52.9, 16.3)))]
    for s in 'LR': o = lambda n: J[n + s]; seg += [('fu' + s, o('fu') - [0, 4, 0], o('fl')), ('fl' + s, o('fl'), o('ff')), ('ff' + s, o('ff'), o('ff') - [0, 4.2, -1]), ('bu' + s, o('bu') - [0, 3, 0], o('bl')), ('bl' + s, o('bl'), o('bf')), ('bf' + s, o('bf'), o('bh')), ('bh' + s, o('bh'), o('bh') - [0, 4.2, -1])]
    def sd(p, a, b): a, b = np.array(a, float), np.array(b, float); h_ = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(p - a - h_[:, None] * (b - a), axis=1)
    rad = dict(body=8.2, chest=8., neck=5., head=4.8, tail=1.8, tail2=1.4, ea=1.2, fu=2.6, fl=1.4, ff=1.1, bu=3.6, bl=1.9, bf=1.4, bh=1.1)
    for suf, tris in zip(('', '_m', '_s'), near['tris']):
        X_, T_ = P.decimated(Xf, Tf, tris / len(Tf)); X_ = X_.astype(F); N = grad(f, X_, .35); N /= np.linalg.norm(N, axis=1)[:, None]; tn = np.cross(X_[T_[:, 1]] - X_[T_[:, 0]], X_[T_[:, 2]] - X_[T_[:, 0]]); tn /= np.linalg.norm(tn, axis=1)[:, None] + 1e-9; T_ = np.where(((tn * N[T_].mean(1)).sum(1) > 0)[:, None], T_, T_[:, ::-1]); nn = N[T_].mean(1); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9; cz = X_[T_].mean(1)
        kind = np.where(np.abs(nn[:, 0]) > .56, 'side', np.where(nn[:, 1] > .62, 'top', np.where(nn[:, 1] < -.62, 'under', np.where(nn[:, 2] > 0, 'front', 'back')))); hc = hin(cz); face = (hc[:, 2] > 21) & (hc[:, 1] > 47); kind = np.where((kind == 'back') & (hc[:, 1] > 47), 'side', np.where((kind == 'under') & face, 'side', np.where((kind == 'front') & (cz[:, 1] < 24), 'side', np.where((kind == 'back') & (cz[:, 1] < 24), 'side', kind)))); M = P.Mesh()
        D_ = np.stack([np.maximum(sd(X_, a, b) - rad.get(n, rad.get(n[:2], 1.4)) * .72, .12) for n, a, b in seg]); W = 1 / D_ ** 4; own = np.array([0 if n[-1] not in 'LR' or n[:3] == 'ear' else (1 if n[-1] == 'L' else -1) for n, _, _ in seg]); W *= np.where(own[:, None] == 0, 1, np.where(own[:, None] * X_[:, 0] > -.3, 1, 1e-4)); hx = hin(X_); earm = (np.abs(hx[:, 0]) > 3.9) & (hx[:, 1] > 50)
        for i, (n, _, _) in enumerate(seg):
            if n[:3] == 'ear': W[i] *= np.where(earm & (X_[:, 0] * (1 if n[-1] == 'L' else -1) > 0), 60., 1e-4)
        for nm in CH:
            for sg in ((1, -1) if nm == 'side' else (0,)):
                t = (kind == nm) & ((sg == 0) | (nn[:, 0] * sg > 0) if sg else True)
                if not t.any(): continue
                u, inv = np.unique(T_[t], return_inverse=True); a, b = chart(nm, X_[u] * ([sg, 1, 1] if sg else [1, 1, 1])); x0, y0, x1, y1 = CH[nm]; uv = np.stack([(x0 + np.clip(a, .003, .997) * (x1 - x0)) / H, (y0 + np.clip(b, .003, .997) * (y1 - y0)) / H], -1); bi, bw = P.blend(len(u), [(ix[seg[i][0]], W[i, u]) for i in range(len(seg))]); M.add(nm + str(sg), X_[u].astype(float), N[u].astype(float), uv, inv.reshape(-1, 3), bi, bw, 1 if True else 7, sg if sg else 1, 0)
        a, b = np.meshgrid(np.linspace(-1.2, 1.2, 9), np.linspace(-1., 1., 7)); a, b = a.ravel(), b.ravel(); Dd = np.stack([np.cos(a) * np.cos(b), np.sin(b), np.sin(a) * np.cos(b)], -1); q = C.grid(9, 7, False); q = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
        for s in (1, -1): c = np.array(hout(EYE * [s, 1, 1])); e2 = np.cross(ED, [0, 1, 0]); e1 = np.cross(e2, ED); D2 = (Dd[:, :1] * ED + Dd[:, 1:2] * e1 + Dd[:, 2:] * e2) * [s, 1, 1]; tn = np.cross(D2[q[0, 1]] - D2[q[0, 0]], D2[q[0, 2]] - D2[q[0, 0]]); qq = q if tn @ D2[q[0]].mean(0) > 0 else q[:, ::-1]; uv = np.stack([(EX + 60 + a / 1.2 * 56) / H, (EY + 60 - b * 56) / H], -1); bi, bw = P.blend(len(a), [(ix['head'], np.ones(len(a)))]); M.add('eye' + 'LR'[s < 0], c + D2 * 1.43 * HK, D2, uv, qq, bi, bw, 6, 0, 0)
        M.done(); P.save(f'{out}/{name}{suf}', M, bones, {}, dict(name=name, k=1., beast=1, eyeUV=[(EX + 60 - 127) / 1024, (EY + 60 - 127) / 1024, 254 / 1024, 254 / 1024], tints=dict(main='#ffffff'), J={n: [float(z) for z in q_] for n, q_ in J.items()})); print(name + suf, 'corners', M.n, 'triangles', len(M.t))
    q8 = lambda A: Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8)); C_ = lambda A: A[:, H:]
    for nm, A in (('c', PX[:, H:]), ('n', PN[:, H:])): q8(A[..., :3]).save(f'{out}/{name}_{nm}.webp', quality=90, method=5); q8(A[..., 3]).save(f'{out}/{name}_{nm}a.webp', quality=80, method=5)
class S:
    @staticmethod
    def make_dirs(o): os.makedirs(o, exist_ok=True)
from PIL import Image
if __name__ == '__main__':
    import shade
    if 'head' not in sys.argv: make(sys.argv[1]); shade.finish(sys.argv[1], 'lamb')
    make(sys.argv[1], 'lambhead', HEAD); shade.finish(sys.argv[1], 'lambhead')
