"""What a face can do: each move is "how far does every corner of the skin go". They add up (a smile + wet eyes + brows that disagree)."""
import numpy as np
from sdf import *
import head as H, skin as K
def moves(S):
    P = S.P; f = S.f; X = S.X.astype(F); TG = S.TG; L = S.left; E = S.E; n = len(X); ax = np.abs(X[:, 0]); x, y, z = X.T; sg = np.where(L, 1., -1.).astype(F); fr = step(0, 4.0, z); mY, mZ, mW = P['mouthY'], P['mouthZ'], P['mouthW']; out = {}
    g = lambda cx, cy, r, ry=None: np.exp(-((ax - cx) / r) ** 2 - ((y - cy) / (ry or r)) ** 2) * fr
    lowlip = np.isin(TG, (30, 31, 32, 33, 34, 35)); uplip = np.isin(TG, (20, 21, 22, 23, 24, 25)); corner = np.clip(ax / mW, 0, 1); below = np.where(lowlip, 1., np.where(uplip, 0., step(.15, -.25, y - mY + 0 * y))); half = lambda left: step(-.35, .35, x if left else -x)
    def slide(D, bulge=None):
        """the skin slides over what is under it instead of leaving it"""
        q = X + D; free = np.isin(TG, (15, 24, 25, 34, 35)); d0 = f(X); m = (length(D.astype(F)) > .004) & ~free
        for _ in range(3): i = np.nonzero(m)[0]; gr = grad(f, q[i].astype(F), .08); q[i] -= gr * (f(q[i].astype(F)) - d0[i])[:, None] * .8
        D = q - X
        if bulge is not None: D = D + S.N * bulge[:, None]
        return D
    vec = lambda a, b, c, w: np.stack([a * w, b * w, c * w], -1)
    # ---- jaw: turns round the hinge in front of the ears
    hz, hy = 1.0, -2.6; w = below * step(-15.5, -10.5, y) * step(-1.5, 5.5, z + (y + 6) * .0) * np.where(lowlip | uplip, 1, step(mY + 1.2, mY - .6, y)); w = np.where(lowlip, 1. , w); cor = np.isin(TG, range(20, 24)) & (corner > .97); w = np.where(cor, .5, w); w = np.where(lowlip, 1 - .5 * step(.72, 1.0, corner), w); w = np.where(uplip & ~cor, .0 + .35 * step(.8, 1., corner), w); a = np.radians(14.) * w
    dy, dz = y - hy, z - hz; out['jaw'] = np.stack([-sg * ax * .05 * w * (np.abs(y - mY) < 1.6), dy * np.cos(a) - dz * np.sin(a) - dy, dy * np.sin(a) + dz * np.cos(a) - dz], -1)
    # ---- lids: down along the ball
    def lid(up, amt):
        D = np.zeros((n, 3), F); e = E * np.stack([sg, sg * 0 + 1, sg * 0 + 1], -1); q = X - e; c = K.eye_curve(P, 20); ids = np.isin(TG, (10, 11, 12, 13, 15)); fall = {10: 1., 15: 1., 11: .86, 12: .60, 13: .22}
        lo = lambda xx: np.interp(xx, c[10:][::-1][:, 0], c[10:][::-1][:, 1]); hi = lambda xx: np.interp(xx, c[:10][:, 0], c[:10][:, 1]); c2 = np.concatenate([c, c[:1]]); xl = q[:, 0] * sg; yl = q[:, 1]
        for t, k in fall.items():
            m = TG == t; o = {10: 0, 15: 0, 11: .13, 12: .30, 13: .52}[t]; mid = (np.interp(xl, *np.array([(xx, yy) for xx, yy in zip(c[:11, 0], c[:11, 1])]).T) + np.interp(xl, *c2[10:21][::-1].T)) / 2; sel = m & ((yl > mid - .02) if up else (yl <= mid - .02)); wdt = np.clip(1 - (np.abs(xl) / 1.62) ** 4, 0, 1); full = (np.interp(xl, *c[:11].T) - np.interp(xl, *c2[10:21][::-1].T))
            D[sel, 1] = ((-1 if up else 1) * full * k * amt * wdt)[sel]
        q2 = X + D; r = q2 - e; R0 = length(q.astype(F)); on = ids & (length(D) > .003); RR = np.maximum(P['eyeR'] + np.where(TG == 15, .03, .17), 0); d2 = RR ** 2 - r[:, 0] ** 2 - r[:, 1] ** 2; zz = np.sqrt(np.maximum(d2, 0)); near = on & (d2 > .05); D[near, 2] = (np.maximum(zz, r[:, 2] - .35) - q[:, 2])[near] * .92; return D
    for s, m in (('L', L), ('R', ~L)): out['blink' + s] = lid(True, .94) * m[:, None]
    out['squint'] = lid(False, .40) + slide(vec(0 * x, 1, .3, .22 * g(3.4, -2.0, 1.7, 1.0)), .14 * g(3.7, -2.1, 1.4, .9)); out['wide'] = lid(True, -.16)
    bY = P['browY']
    out['browIn'] = slide(vec(-.15 * sg, 1, 0, .62 * g(1.5, bY + .2, 1.5, 1.5))) + slide(vec(0 * x, 1, 0, .22 * g(1.2, bY + 2.4, 2, 1.5)))                          # inner ends up: grief, pleading
    out['browUp'] = slide(vec(0 * x, 1, 0, .60 * g(3.3, bY + .5, 2.6, 1.6))); out['browDown'] = slide(vec(-.55 * sg, -1, 0, .42 * g(1.7, bY + .3, 1.8, 1.3)), .12 * g(.95, bY + .1, .6, .8))
    for s in ('L', 'R'):
        h = half(s == 'L'); lipw = np.where(lowlip | uplip, 1., 1.); mc = np.exp(-((ax - mW * 1.0) / 1.35) ** 2 - ((y - mY) / 1.5) ** 2) * fr
        out['smile' + s] = slide(vec(.55 * sg, .62, -.25, .82 * mc * h) + vec(.12 * sg, .55, 0, .42 * g(3.4, -4.6, 1.7, 1.6) * h), .24 * g(3.5, -3.7, 1.5, 1.2) * h)
        out['down' + s] = slide(vec(.18 * sg, -.62, -.1, .62 * mc * h) + vec(0 * x, -.25, 0, .3 * g(2.6, -8.6, 1.4) * h))
    lips = np.exp(-(np.maximum(ax - .4, 0) / (mW * .95)) ** 4 - ((y - mY) / 1.35) ** 4) * fr
    out['pucker'] = np.stack([-x * .36, (mY - y) * -.10, .62 * np.ones(n)], -1) * lips[:, None]; out['wide_'] = slide(vec(.52 * sg, 0, -.25, mc))
    out['press'] = np.stack([0 * x, np.where(y > mY, -.26, .24) * (np.abs(y - mY) < 1.05) * (1 - .5 * step(.6, 1.05, np.abs(y - mY))), -.16 * np.ones(n)], -1) * lips[:, None]
    out['upper'] = vec(0 * x, 1, .12, .34 * np.exp(-(ax / (mW * .8)) ** 4) * np.where(uplip, 1, np.where(lowlip, 0, step(mY + .1, mY + .5, y) * step(mY + 2.4, mY + 1., y)))) * fr[:, None]; out['lower'] = vec(0 * x, -1, .1, .36 * np.exp(-(ax / (mW * .8)) ** 4) * np.where(lowlip, 1, np.where(uplip, 0, step(mY - .1, mY - .5, y) * step(mY - 2.4, mY - 1., y)))) * fr[:, None]
    out['sneer'] = slide(vec(0 * x, 1, 0, .34 * g(1.3, -4.0, 1.1, 1.3)), .06 * g(.8, -.6, .8)); out['swallow'] = vec(0 * x, 1, 0, .8 * np.exp(-(ax / 1.4) ** 2 - ((y + 12.2) / 1.6) ** 2))
    res = {}
    for k, D in out.items():
        D = np.nan_to_num(D.astype(F)); on = length(D) > .004; N1 = K.meshn(X + D, S.tri); N0 = K.meshn(X, S.tri); dn = N1 - N0; res[k] = (np.nonzero(on | (length(dn.astype(F)) > .03))[0], D, dn)
    return res
