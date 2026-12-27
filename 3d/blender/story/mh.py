"""The measured base: MakeHuman's mesh and shape targets (CC0, see base/CREDITS.md). Real proportions for a child, a grown woman, an old man; our paint, light, cloth and eyes on top.
MH = where MakeHuman's `data` folder lies. Only its CC0 data is read, none of its program."""
import os, numpy as np
from functools import lru_cache
MH = os.environ.get('MH_DATA', '/home/user/makehumancommunity/makehuman/makehuman/data')
class Base: pass
@lru_cache(None)
def base():
    B = Base(); V, VT, F_, FT, G, g = [], [], [], [], [], ''
    for l in open(MH + '/3dobjs/base.obj'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': V.append([float(q) for q in p[1:4]])
        elif p[0] == 'vt': VT.append([float(q) for q in p[1:3]])
        elif p[0] == 'g': g = p[1]
        elif p[0] == 'f': a = [q.split('/') for q in p[1:]]; F_.append([int(q[0]) - 1 for q in a]); FT.append([int(q[1]) - 1 for q in a]); G.append(g)
    B.V, B.VT, B.F, B.FT, B.G = np.array(V), np.array(VT), np.array(F_), np.array(FT), np.array(G); return B
@lru_cache(None)
def target(name):
    D = np.zeros_like(base().V); t = np.array([l.split() for l in open(f'{MH}/targets/{name}.target') if l.strip() and l[0] != '#'], float).reshape(-1, 4); D[t[:, 0].astype(int)] = t[:, 1:]; return D
def ages(a):
    """years → how much of MakeHuman's four measured ages (1, 10, 25, 90)"""
    q = [1., 10., 25., 90.]; n = ['baby', 'child', 'young', 'old']; a = min(max(a, 1), 90); i = min(int(np.searchsorted(q, a, 'right')) - 1, 2); t = (a - q[i]) / (q[i + 1] - q[i]); return {n[i]: 1 - t, n[i + 1]: t}
def shape(m):
    """m: sex 0 woman … 1 man, age in years, weight / muscle −1 … 1, mix = how the three measured populations are blended, parts = {"nose/nose-scale-vert-decr": .4, …}; a part that starts with l- is done on both sides"""
    X = base().V.copy(); sex = {'female': 1 - m.get('sex', 0), 'male': m.get('sex', 0)}; w = m.get('weight', 0); u = m.get('muscle', 0); W = {'averageweight': 1 - abs(w), ('maxweight' if w > 0 else 'minweight'): abs(w)}; U = {'averagemuscle': 1 - abs(u), ('maxmuscle' if u > 0 else 'minmuscle'): abs(u)}; mix = m.get('mix', (.6, .2, .2))
    for s, a in sex.items():
        for g, b in ages(m.get('age', 30)).items():
            if a * b < 1e-3: continue
            for r, c in zip(('caucasian', 'african', 'asian'), mix): X += a * b * c * target(f'macrodetails/{r}-{s}-{g}') if c else 0
            for q, c in U.items():
                for z, d in W.items(): X += a * b * c * d * target(f'macrodetails/universal-{s}-{g}-{q}-{z}') if c * d > 1e-3 else 0
    for k, v in m.get('parts', {}).items():
        X += v * target(k)
        d, n = k.split('/')
        if n.startswith('l-'): X += v * target(f'{d}/r-{n[2:]}')
    return X
@lru_cache(None)
def headfaces():
    """the head with its neck, the ears, the inside of the mouth: the islands of the unwrapped skin they are"""
    B = base(); b = B.G == 'body'; par = np.arange(len(B.VT))
    def find(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for q in B.FT[b]:
        for k in q[1:]: par[find(k)] = find(q[0])
    c = np.array([find(q[0]) for q in B.FT]); cen = B.VT[B.FT].mean(1); isl = {}
    for r in np.unique(c[b]): m = b & (c == r); isl[r] = (m, cen[m].mean(0), m.sum())
    head = max((q for q in isl.values() if q[1][0] > .7 and q[1][1] > .3), key=lambda q: q[2])[0]; mouth = min((q for q in isl.values() if q[1][0] > .7), key=lambda q: q[1][1])[0]; ears = [q[0] for q in isl.values() if q[1][0] < .2 and .5 < q[1][1] < .7 and q[2] > 60 and q[2] < 900]; return head, ears, mouth
def eye(X, s='l'): B = base(); v = np.unique(B.F[B.G == f'helper-{s}-eye']); q = X[v]; return (q.min(0) + q.max(0)) / 2, float((q.max(0) - q.min(0)).max() / 2)

# ------------------------------------------------------------------ a head ready to be painted and moved
UNITS = dict(jaw=[('mouth-open', .55)], squint=[('eye-left-slit', .8), ('eye-right-slit', .8)], wide=[('eye-left-opened-up', .8), ('eye-right-opened-up', .8)], blinkL=[('eye-left-closure', 1.)], blinkR=[('eye-right-closure', 1.)], browIn=[('eyebrows-left-inner-up', 1.), ('eyebrows-right-inner-up', 1.)], browUp=[('eyebrows-left-up', .6), ('eyebrows-right-up', .6), ('eyebrows-left-extern-up', .5), ('eyebrows-right-extern-up', .5)], browDown=[('eyebrows-left-down', 1.), ('eyebrows-right-down', 1.)],
             smile=[('mouth-corner-puller', 1.)], down=[('mouth-depression', 1.)], pucker=[('mouth-pursing', .7), ('mouth-protusion', .4)], wide_=[('mouth-retraction', .8)], press=[('mouth-compression', .8)], upper=[('mouth-elevation', .8)], lower=[('mouth-depression-retraction', .7)], sneer=[('nose-left-elevation', .7), ('nose-right-elevation', .7)], part=[('mouth-parling', 1.)])
def unit(name, mix): return sum(c * target(f'expression/units/{r}/{name}') for r, c in zip(('caucasian', 'african', 'asian'), mix) if c)
def head(m, headH=22.0, neck=.80, wide=.42):
    """→ positions in cm (0,0,0 = between the ears at the height of the eyes, like head.py), faces by part, the moves"""
    B = base(); X = shape(m); c, r = eye(X); hf, ears, mouth = headfaces(); hv = np.unique(B.F[hf]); y = X[hv, 1]; k = headH / (y.max() - chin(X, hv)); S = Base(); T = np.array([0, c[1], c[2]]); S.X = (X - T) * k + np.array([0, 0, 7.15]); S.k = k; S.E = S.X[np.unique(B.F[B.G == 'helper-l-eye'])]; S.E = (S.E.min(0) + S.E.max(0)) / 2; S.r = r * k
    cen = S.X[B.F].mean(1); body = B.G == 'body'; nk = body & ~hf & ~mouth & ~ears[0] & ~ears[1] & (cen[:, 1] > -neck * headH) & (np.abs(cen[:, 0]) < wide * headH); S.parts = dict(face=hf, earL=ears[0] if cen[ears[0], 0].mean() > 0 else ears[1], earR=ears[1] if cen[ears[0], 0].mean() > 0 else ears[0], neck=nk, mouth=mouth)
    mv = {}; mix = m.get('mix', (.6, .2, .2))
    for n, L in UNITS.items(): mv[n] = sum(w * unit(u, mix) for u, w in L) * k
    side = 1 / (1 + np.exp(-S.X[:, :1] / .35))
    for n in ('smile', 'down'): D = mv.pop(n); mv[n + 'L'] = D * side; mv[n + 'R'] = D * (1 - side)
    mv['swallow'] = np.stack([0 * S.X[:, 0], .7 * np.exp(-(S.X[:, 0] / 1.5) ** 2 - ((S.X[:, 1] + 12.5) / 1.6) ** 2) * (S.X[:, 2] > 0), 0 * S.X[:, 0]], -1); S.mv = mv; return S
def chin(X, hv): q = X[hv]; f = q[(np.abs(q[:, 0]) < .12) & (q[:, 2] > np.percentile(q[:, 2], 72))]; return f[:, 1].min()
def warpuv(name, uv):
    """where a part lies in the head's square (0…1): the face gets most of it"""
    if name == 'face':
        x = (uv[:, 1] - .4845) / .335; y = (uv[:, 0] - .640) / .356; w = np.sign(x) * np.interp(np.abs(x), [0, .22, .42, .7, 1], [0, .50, .74, .90, 1]); return np.stack([.5 - .497 * w, np.interp(y, [0, .30, .52, .86, 1.0], [.003, .09, .27, .77, .835])], -1)
    lo, hi = uv.min(0), uv.max(0); q = (uv - lo) / (hi - lo); q[:, 1] = 1 - q[:, 1]; x0, y0, w, h = dict(earL=(.86, .945, .13, .05), earR=(.86, .003, .01, .01), mouth=(.01, .945, .10, .05), neck=(.12, .845, .73, .152))[name]; return np.stack([x0 + q[:, 0] * w, y0 + q[:, 1] * h], -1)
