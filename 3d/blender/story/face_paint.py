"""What is painted on a head: a point-by-point plan from the shape itself (where, how hollow, how lit from above), then dabs."""
import numpy as np, multiprocessing as mp
from sdf import *
from paint import *
import skin as K, head as H
TONES = dict(zion=('#b98862', '#805038', '#a5554a'), zion2=('#a87550', '#70442e', '#94493a'), zion3=('#8f6243', '#5b3826', '#823f30'), zion4=('#74503a', '#482c1d', '#6c3529'), olive=('#c39a76', '#94604a', '#b0584a'), fair=('#cfa384', '#a86a55', '#b85a50'), dark=('#8a5c3e', '#5f3a29', '#84402f'), weather=('#bd8a66', '#8a553b', '#a5513f'), nile=('#a8754f', '#70442e', '#94493a'), nile2=('#99684a', '#643d2a', '#8a4335'), nile3=('#8c5c3f', '#593624', '#803d2f'), nile4=('#724930', '#472a1c', '#6b3328'), nilechild=('#b07f58', '#7a4c34', '#a0503f'))
_P = None
def _eval(a):
    f = H.head(_P); U, V = a; u, v_ = K.inv(U, V); p = K.out(f, u.astype(F), v_.astype(F), 60); n = grad(f, p, .035); n2 = grad(f, p, .22); occ = np.ones(len(p), F)
    for s in (.25, .6, 1.3, 2.6): occ -= np.clip(s - f(p + n2 * s), 0, None) / s * .26
    cur = (f(p + n2 * 0 + .0) * 0 + f(p - n2 * .35) + .35) / .35                             # + = a ridge, − = a hollow
    return p, n, n2, np.clip(occ, 0, 1), cur
def fields(P, size=512):
    """position, normal, hollowness … for every point of the picture (left half worked out, right half mirrored)"""
    global _P; _P = P; n = size; j, i = np.meshgrid((np.arange(n // 2, n) + .5) / n, (np.arange(n) + .5) / n); ch = np.array_split(np.arange(j.size), 32); ctx = mp.get_context('fork')
    with ctx.Pool(4) as pool: R = pool.map(_eval, [(j.ravel()[c], i.ravel()[c]) for c in ch])
    out = []
    for k in range(5):
        a = np.concatenate([r[k] for r in R]).reshape((n, n // 2) + (() if R[0][k].ndim == 1 else (3,))); m = a[:, ::-1].copy()
        if a.ndim == 3: m[..., 0] *= -1
        out.append(np.concatenate([m, a], 1))
    return dict(p=out[0], n=out[1], n2=out[2], ao=out[3], cur=out[4])
def plan(Fd, P, L):
    """the colours before the brush. L: tone, brows, hair, lips, blush, beard, grey, tired"""
    P = {**H.BASE, **(P or {})}; p, n, n2, ao, cur = [Fd[k] for k in ('p', 'n', 'n2', 'ao', 'cur')]; x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]; h, w = x.shape; rng = np.random.default_rng(L.get('seed', 7)); base, deep, red = [hexc(c) for c in TONES[L.get('tone', 'olive')]]
    face = step(1.5, 4.5, z); g = lambda cx, cy, cz, r: np.exp(-(((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / (r * r))); C = np.tile(base, (h, w, 1)); m = lambda col, a: C.__iadd__((np.asarray(col, F) - C) * np.clip(a, 0, 1)[..., None])
    m(base * [1.06, 1.03, .92], .7 * step(1, 5, y) * face); m(base * [.93, .97, .98], .6 * step(-5.5, -9, y) * face)                    # brow warmer, jaw cooler
    m(red, L.get('blush', .38) * (g(4.3, -3.3, 6.8, 2.3) + .8 * g(0, -4.3, 11, 1.2) + .35 * g(0, -10, 9, 1.5)))
    ct = L.get('contour', .7); ck = 1 - .75 * g(4.6, -5.6, 5.5, 2.6); m(deep, .55 * ct * ck * np.clip(1 - ao, 0, 1) ** 1.3); m(deep * [1.0, .9, .95], np.clip(-cur * .8, 0, .4) * ck); m(base * 1.16, np.clip(cur - 1.0, 0, 1) * 0)
    m(deep * [1.0, .92, 1.0], .55 * (g(3.2, .75, 8.4, 1.0) + L.get('tired', .45) * g(2.9, -1.35, 8.4, .85)))                               # lids, under the eyes
    if L.get('beard'): m(np.array([.30, .27, .25], F) * (base.mean() / .5), L['beard'] * .5 * step(-4.6, -6.2, y) * step(-14, -10.5, y) * step(2.0, 5.0, z) * (1 - .9 * g(0, P['mouthY'], P['mouthZ'], 1.5)))
    mY = P['mouthY']; lipx = x / P['mouthW']; up = (y > mY); lh = np.where(up, .70 * P['lipU'] * (1 - np.clip(lipx, 0, 1) ** 2.2) - .06 * np.exp(-(x / .25) ** 2), .84 * P['lipL'] * (1 - np.clip(lipx, 0, 1) ** 2.2)); inl = step(1.12, .86, np.abs(y - mY) / np.maximum(lh, .02)) * (lipx < 1.02) * (z > 5)
    lip = np.array(hexc(L['lips']) if L.get('lips') else red * .9 + base * .1); m(lip, .72 * inl); m(lip * .72, .45 * inl * up); m(deep * .30, np.exp(-((y - mY) / .05) ** 2) * (lipx < 1.03) * (z > 5) * .9)
    tipY = -4.15 + P['noseL']; nm = np.exp(-((x - .55 * P['noseW']) / .34) ** 2 - ((y - tipY + .80) / .26) ** 2) * (z > 7); m(deep * .28, nm * 1.1)
    # edge of the lids: a dark line where the lashes grow, the fold above
    e = K.eye_curve(P, 160); E = np.array([P['eyeX'], P['eyeY']]); q = np.stack([x, y], -1)[(z > 4)]; from scipy.spatial import cKDTree; d = np.full((h, w), 9., F); dd, ii = cKDTree(e + E).query(q); d[z > 4] = dd; upm = np.zeros((h, w), bool); upm[z > 4] = ii < 80
    m(deep * .22, np.exp(-(d / .085) ** 2) * np.where(upm, .95, .45)); m(deep * .55, np.exp(-((d - .34) / .09) ** 2) * upm * .7 * step(.3, 1.3, x) * (y > .2)); m(red * 1.0, np.exp(-(d / .16) ** 2) * ~upm * .35)
    hair = hexc(L.get('hair', '#2a1c14'))
    if L.get('brows', 1) > 0:                                                                                                              # brows: a wedge, thick inside, thin outside
        t = np.clip((x - 1.05) / 4.0, 0, 1); cy = P['browY'] + .05 + .62 * np.sin(np.clip(t * 1.15, 0, 1) * np.pi * .72) - .45 * t ** 3 + L.get('browup', 0); th = (.40 - .27 * t) * L.get('brows', 1); a = step(1.25, .45, np.abs(y - cy) / th) * step(.75, 1.35, x) * step(5.25, 4.4, x) * (z > 3); st = .72 + .28 * np.sin((x * 1.0 + (y - cy) * 1.6) * 16 + rng.standard_normal() * 3); m(hair * .8 + base * .08, a * st * .92)
    G = type('G', (), P); gh, gb, near = H.grown(G, x, y, z); hc = hexc(L.get('hair', '#2a1c14')); gy = L.get('grey', 0); hc = hc + (np.array([.62, .59, .55], F) - hc) * gy; st = 1 + .20 * noise(h, w, 9 * h / 512, rng) + .22 * np.clip(cur - .9, -.6, .6); a = gh * L.get('scalp', 1); m(hc * st[..., None], np.clip(a * 1.15, 0, 1) if P['hair'] > 0 or L.get('scalp', 1) == 1 else a)
    if P['beard'] > 0 or P['moust'] > 0:
        tp = -4.15 + P['noseL']; ms = np.exp(-((y - (mY + .85 - .16 * x)) / .42) ** 4) * step(P['mouthW'] + .7, P['mouthW'] - .2, x) * (z > 6) * P['moust']; bb = np.clip(np.maximum(gb * (1 - near) * P['beard'], ms * (1 - inl)), 0, 1); m(hc * 1.05 * st[..., None], bb * .95); a = np.maximum(a, bb)
    m(deep * .3, np.clip(-cur - 1.2, 0, 1) * .5); C *= (1 + .05 * noise(h, w, 40 * h / 512, rng))[..., None]; C *= 1 + .05 * np.stack([noise(h, w, 24 * h / 512, rng), 0 * x, -noise(h, w, 24 * h / 512, rng)], -1); Fd['lid'] = d; Fd['inl'] = inl; Fd['hairmask'] = a; return np.clip(C, 0, 1)
def flow(Fd, P):
    """which way the brush goes: round the eyes, round the mouth, down the cheeks"""
    P = {**H.BASE, **(P or {})}; p = Fd['p']; x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]; sg = np.sign(p[..., 0]); wx = np.zeros_like(x); wy = np.zeros_like(x)
    def ring(cx, cy, r, sx, sy, s): 
        nonlocal wx, wy; dx, dy = (x - cx) / sx, (y - cy) / sy; d = np.sqrt(dx * dx + dy * dy) + 1e-4; w = np.exp(-(d / r) ** 2) * s * (z > 0); wx += w * (-dy / d); wy += w * (dx / d)
    ring(P['eyeX'], P['eyeY'], 1.5, 1.5, 1.0, 1.4); lp = np.exp(-(x / 3.0) ** 2 - ((y - P['mouthY']) / 1.1) ** 2) * (z > 3); wx += .25 * step(3, 5, y); wy += -.35 * step(5, 2, np.abs(y + 3)); wx += .22 * np.where(y < -2, -.6, .4); wx = wx * (1 - lp) + lp * 1.5; wy = wy * (1 - lp) - .25 * lp * x / 2 * np.sign(y - P['mouthY']); gh = H.grown(type('G', (), P), x, y, z)[0]; wx = wx * (1 - gh) + gh * 1.0; wy = wy * (1 - gh) - gh * (.25 + .12 * x); return np.arctan2(-wy, wx * sg) # picture: x to her left, y down
