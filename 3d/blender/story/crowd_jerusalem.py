"""The people of Jerusalem's streets (3d/docs/story/places/2-jerusalem/clothes.png, people.md; heads: facts/head-coverings.md), as small shapes for look/crowd.js.
python crowd_jerusalem.py <people dir> <out dir>   -> crowd_jerusalem.crowd
Heads, hands and feet are those of crowd_egypt (the same faces for everybody in the story); the clothes are made here: two sheets sewn at the shoulders and sides, so wide that they fall to the elbow, two bands from shoulder to hem, a sash.
Men to a little below the knee, women to the feet, girls to the ankle. A man's mantle lies over the left shoulder and goes under the right arm, with tzitzis at its four corners, one thread of them blue. Married women are covered, grown men some, boys never.
Slots: 0 skin 1 main 2 second (bands, mantle) 3 linen 4 leather 5 hair 7 its own color."""
import sys, os, json, struct, numpy as np
TY = dict(int16=np.int16, int8=np.int8, uint16=np.uint16, uint8=np.uint8)
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack_from('<I', b, 4)[0]; m = json.loads(b[8:8 + n]); g = lambda k: np.frombuffer(b, TY[m['buf'][k][2]], m['buf'][k][1], 8 + n + m['buf'][k][0]); K = {}
    for k, q in m['kinds'].items(): K[k] = dict(q=q, P=g(k + '_p').reshape(-1, 4)[:, :3] / 100., S=g(k + '_p').reshape(-1, 4)[:, 3].astype(int), N=g(k + '_n').reshape(-1, 4)[:, :3] / 127., C=g(k + '_c').reshape(-1, 4) / 255., M=g(k + '_m').reshape(-1, 4) / 255., T=g(k + '_i').reshape(-1, 3).astype(int))
    return m, K
# kind: (whose head and hands, hem in cm above the ground for a body of k = 1, what is worn over it, extras)
KINDS = dict(woman=('woman', 3, None), oldwoman=('oldwoman', 3, None), woman_cloak=('woman', 3, 'cloak'), girl=('girl', 12, None),
    man=('man', 39, None), oldman=('oldman', 37, None), youth=('youth', 40, None), man_cloth=('man_cloth', 39, None), oldman_cloth=('oldman_cloth', 37, None), boy=('boy', 38, None),
    man_mantle=('man', 39, 'mantle'), man_cloth_mantle=('man_cloth', 39, 'mantle'), oldman_mantle=('oldman_cloth', 37, 'mantle'),
    man_hood=('man', 39, 'hood'), oldman_hood=('oldman', 37, 'hood'), woman_night=('woman', 3, 'cloak'),
    man_carry=('oldman', 37, None), youth_carry=('youth', 40, None),          # (one hand up at what lies on his shoulder)
    youth_sit=('youth', 40, None),          # (asleep on a step, his head on his chest)
    oldman_sit=('oldman', 37, None),
    kohen=('man_cloth', 5, None),          # (at his work: a long white tunic, a wide sash, a white cloth wound round his head, barefoot)
    man_lulav=('man', 39, 'mantle'), man_cloth_lulav=('man_cloth', 39, 'mantle'))          # (…_lulav: on his way up to Har HaBayis, a closed palm branch upright in the right hand, myrtle and willow low on it)
class Shape:
    def __init__(s): s.P, s.S, s.C, s.M, s.T, s.N = [], [], [], [], [], []; s.n = 0
    def add(s, P, slot, C, M, T, N=None):
        P = np.asarray(P, float); n = len(P); full = lambda a, w: np.broadcast_to(np.asarray(a, float), (n, w)).copy(); s.P.append(P); s.S.append(np.full(n, slot) if np.isscalar(slot) else np.asarray(slot)); s.C.append(full(C, 4)); s.M.append(full(M, 4)); T = np.asarray(T, int); s.T.append(T + s.n)
        if N is None:
            N = np.zeros((n, 3)); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
            for i in range(3): np.add.at(N, T[:, i], f)
            N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
        s.N.append(np.asarray(N, float)); s.n += n
    def done(s): return [np.concatenate(q) for q in (s.P, s.S, s.C, s.M, s.T, s.N)]
def grid(R, close=True):          # rings [rows, cols, 3] -> corners, triangles (outside = counterclockwise seen from outside, going up)
    r, c = R.shape[:2]; T = []
    for i in range(r - 1):
        for j in range(c if close else c - 1): a, b = i * c + j, i * c + (j + 1) % c; T += [[a, b, b + c], [a, b + c, a + c]]
    return R.reshape(-1, 3), np.array(T)
lerp = lambda x, X, Y: np.interp(x, X, Y)
def eyes(q):
    """in crowd_egypt the two dark eyes lie some 3 cm inside the head (their last eight corners): here they come forward onto the face"""
    P, S, T = q['P'], q['S'], q['T']; e = np.arange(len(P) - 8, len(P)); assert (S[e] == 7).all(); F = T[(S[T] != 7).all(1) | (T < len(P) - 8).all(1)]; F = F[P[F][:, :, 2].min(1) > 2]; A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
    for i in e:
        p = P[i, :2]; d = (B[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 1] - C[:, 1]); d = np.where(abs(d) < 1e-6, 1e-6, d); u = ((B[:, 1] - C[:, 1]) * (p[0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (p[1] - C[:, 1])) / d; v = ((C[:, 1] - A[:, 1]) * (p[0] - C[:, 0]) + (A[:, 0] - C[:, 0]) * (p[1] - C[:, 1])) / d; ok = (u >= -.02) & (v >= -.02) & (u + v <= 1.02)
        near = np.argsort(np.hypot(P[:, 0] - p[0], P[:, 1] - p[1]) + 99 * ((S == 7) | (P[:, 2] < 4)))[:3]; P[i, 2] = max((u * A[:, 2] + v * B[:, 2] + (1 - u - v) * C[:, 2])[ok].max() if ok.any() else 0, P[near, 2].min()) + .35
def make(who, hem, over, src, lulav=False, carry=False):
    q = src[who]; m = q['q']; k = m['k']; hip, knee, arm = m['hip'], m['knee'], np.array(m['arm']); H = q['P'][:, 1].max(); female = who in ('woman', 'oldwoman', 'girl'); child = who in ('girl', 'boy'); sh = arm[1]; o = Shape(); neck = sh + 6.5 * k; P, S, C, M = q['P'].copy(), q['S'], q['C'], q['M']
    # ---- what stays of the body: head, forearms, shins and feet (nothing one can't see)
    side = np.where(M[:, 2] > .5, 1, np.where(M[:, 3] > .5, -1, 0)); elbow = sh - (sh - hip) * .60; keep = (S != 1) & (S != 4); body = (S == 0) & (side == 0) & (P[:, 1] < sh - 1) & (P[:, 1] > hem * k + 9 * k); keep &= ~body; keep &= ~((side != 0) & (P[:, 1] > elbow + 9 * k) & (P[:, 1] < sh + 9 * k) & (S == 0)); keep &= ~((S == 0) & (side == 0) & (P[:, 1] <= hem * k + 9 * k) & (P[:, 1] > hem * k + 7 * k) & female)
    if female and who != 'girl': ey = P[S == 7][:, 1].mean(); keep &= (S != 3) & ~((S != 0) & (S != 7)) & ~((S == 0) & (P[:, 1] > ey + 6.2 * k)) & ~((P[:, 1] > sh + 9 * k) & (P[:, 2] < 0))
    if who == 'oldman' or who == 'oldman_cloth': keep &= ~((S == 0) & (side == 0) & (P[:, 1] < hem * k + 12 * k))
    if over == 'hood': keep &= ~((side != 0) | (P[:, 1] > sh) & (P[:, 2] < -1.5 * k))
    if over == 'mantle': keep &= ~((side == 1) & (P[:, 1] > sh - 40 * k))
    T = q['T'][keep[q['T']].all(1)]; us = np.unique(T); re = np.full(len(P), -1); re[us] = np.arange(len(us)); hang = M[us].copy()
    if over in ('mantle', 'hood'): hang[:, 2] *= .3
    X_, N_ = P[us].copy(), q['N'][us].copy(); grip = None
    if lulav or carry:          # the right forearm comes up, the hand before the breast
        r = side[us] == -1; low_ = r; e_ = X_[r & (X_[:, 1] > np.percentile(X_[r][:, 1], 80))].mean(0); t_ = np.radians(-104); R_ = np.array([[1, 0, 0], [0, np.cos(t_), -np.sin(t_)], [0, np.sin(t_), np.cos(t_)]]); X_[low_] = e_ + (X_[low_] - e_) @ R_.T; N_[low_] = N_[low_] @ R_.T; far = low_ & (X_[:, 2] > np.percentile(X_[low_][:, 2], 55)); grip = X_[far].mean(0); hang[r, 3] *= .08
    o.add(X_, S[us], C[us], hang, re[T], N_)
    if who.startswith('oldman'):          # (in Egypt their dress was longer: the shins are the other man's)
        b = src['man']; f = k / b['q']['k']; pb = (b['S'] == 0) & (np.maximum(b['M'][:, 2], b['M'][:, 3]) < .5) & (b['P'][:, 1] * f < hem * k + 13 * k); t_ = b['T'][pb[b['T']].all(1)]; u_ = np.unique(t_); r_ = np.full(len(b['P']), -1); r_[u_] = np.arange(len(u_)); o.add(b['P'][u_] * f, 0, b['C'][u_], b['M'][u_], r_[t_], b['N'][u_])
    # ---- the dress: wide, held by a sash
    nc = 16; an = np.arange(nc) / nc * 2 * np.pi; ys = np.array([hem, (hem + 74) / 2 if female else 58, 78, 96, 101, 106, 118, 129.5, 137., 141.]) * k * (sh / k / 131.); w = 1. if not child else .92
    rx = lerp(ys / ys[-1], [0, .25, .56, .68, .716, .75, .84, .918, .97, 1.], [24, 22, 19.4, 16.4, 15.4, 17.0, 18.6, 17.9, 14.2, 9.6] if female else [23.5, 23, 20.6, 17.6, 16.4, 18.4, 20.4, 19.8, 15.8, 10.4]) * k * w; rz = lerp(ys / ys[-1], [0, .25, .56, .68, .716, .75, .84, .918, .97, 1.], [17, 15.6, 14.6, 12.4, 11.6, 13.2, 14.2, 12., 9.6, 7.6] if female else [16, 15.8, 14.4, 12.6, 11.6, 13.4, 14.2, 12.4, 10., 7.8]) * k * w
    if m['hip'] and who.startswith('old'): rx = rx * 1.03; rz = rz * 1.05
    if over in ('hood', 'cloak'): rx = np.where(ys > 120 * k * sh / k / 131., rx * .74, rx); rz = np.where(ys > 120 * k * sh / k / 131., rz * .78, rz)
    R = np.zeros((len(ys) + 1, nc, 3)); fold = lambda y, a: 1 + .055 * np.clip((ys[4] - y) / ys[4], 0, 1) * np.sin(a * 5 + .6) + .02 * np.sin(a * 3 + 1.) * (y < ys[4])
    for i, y in enumerate(ys): e = 2 / 2.35; R[i] = np.stack([np.sign(np.sin(an)) * np.abs(np.sin(an)) ** e * rx[i] * fold(y, an), np.full(nc, y), np.sign(np.cos(an)) * np.abs(np.cos(an)) ** e * rz[i] * fold(y, an) - .6 * k], -1)
    R[-1] = np.stack([np.sin(an) * 6.9 * k, np.full(nc, neck - 1.2 * k), np.cos(an) * 6.4 * k + .2 * k], -1); X, Tt = grid(R)
    leg = lambda X: np.stack([(.19 + .62 * np.clip(X[:, 0] / (rx[0] + .1), 0, 1)) * np.clip((hip + 4 * k - X[:, 1]) / (hip * .55), 0, 1), (.19 + .62 * np.clip(-X[:, 0] / (rx[0] + .1), 0, 1)) * np.clip((hip + 4 * k - X[:, 1]) / (hip * .55), 0, 1), np.zeros(len(X)), np.zeros(len(X))], -1)
    ao = lambda X: np.clip(.62 + .30 * np.abs(np.sin(np.arctan2(X[:, 0], X[:, 2]) * 2.5 + .3)) - .16 * np.exp(-np.abs(X[:, 1] - ys[4]) / (5 * k)), 0, 1); tone = lambda X, b=.80: np.concatenate([np.repeat((b * (.93 + .09 * np.sin(np.arctan2(X[:, 0], X[:, 2]) * 5 + 1.1) * (X[:, 1] < ys[4])))[:, None], 3, 1), ao(X)[:, None]], 1)
    o.add(X, 1, tone(X), leg(X), Tt)
    # ---- the sash
    if over != 'hood':
        sash = np.stack([np.stack([np.sin(an) * (np.interp(y, ys, rx) + .9 * k), np.full(nc, y), np.cos(an) * (np.interp(y, ys, rz) + .9 * k) - .6 * k], -1) for y in (ys[4] - 2.1 * k, ys[4] + 2.1 * k)]); Xs, Ts = grid(sash); o.add(Xs, 2 if female or who == 'man_cloth' and hem < 9 else 7, [.78, .78, .78, .8] if female else [.50, .40, .30, .8], leg(Xs), Ts)
    # ---- sleeves: the same wide sheet, falling over the upper arm to the elbow
    arms = [1, -1] if over is None or over == 'cloak' else [-1] if over == 'mantle' else []
    for sg in arms:
        j = P[(side == sg) & (S == 0)]; fore = j[np.abs(j[:, 1] - elbow) < 9 * k]; c1 = fore.mean(0) if len(fore) else np.array([sg * (arm[0] + 6 * k), elbow, 0.]); c0 = np.array([sg * (arm[0] - 1.5 * k), sh + 1.5 * k, arm[2]]); ns = 9; a = np.arange(ns) / ns * 2 * np.pi; Q = []
        for t, r1, r2 in ((-.02, 6.6, 5.6), (.30, 8.0, 7.2), (.66, 8.6, 8.2), (1.02, 8.9, 8.8)): c = c0 + (c1 - c0) * t + np.array([sg * .5 * k, 0, 0]); Q.append(np.stack([c[0] + np.sin(a) * r1 * k * w * .92, np.full(ns, c[1]) - (np.sin(a) * sg) * 3.6 * k * (1 - t) - np.abs(np.sin(a * 2)) * .8 * k * t, c[2] + np.cos(a) * r2 * k * w * .95], -1))
        Xa, Ta = grid(np.stack(Q[::-1])); W = np.zeros((len(Xa), 4)); W[:, 2 if sg > 0 else 3] = np.repeat([.95, .85, .62, .25], ns) * (.08 if (lulav or carry) and sg < 0 else 1); o.add(Xa, 1, tone(Xa, .82), W, Ta)
    # ---- two bands, from the shoulders to the hem, before and behind
    if who not in ('oldman',) and over != 'hood' and (female or hem > 9):
        for face in (1, -1):
            for sg in (1, -1):
                if over == 'mantle' and sg == 1: continue
                L = []
                for y in np.concatenate([ys[:-1], [ys[-1] + .5 * k]]):
                    x0 = sg * 6.5 * k * w * (1.06 if y < ys[4] else 1.) * (1.16 if y < ys[1] + 1 else 1); a_, b_ = np.interp(y, ys, rx), np.interp(y, ys, rz); L.append([[x0 + d * k, y, face * (b_ * (1 - min(.96, abs(x0 + d * k) / a_) ** 2.35) ** (1 / 2.35) + .75 * k + b_ * .05 * (y < ys[4])) - .6 * k] for d in ((-1.15, 1.15) if face > 0 else (1.15, -1.15))])
                Xb, Tb = grid(np.array(L), False); o.add(Xb, 2, [.74, .74, .74, .85], leg(Xb), Tb)
    # ---- a man's mantle: over the left shoulder, under the right arm, its ends hanging before and behind
    def tassel(p, z):          # tzitzis: white, one thread blue
        for x0, x1, slot, col in ((-.75, .35, 3, [.84, .84, .84, 1]), (.35, .75, 7, [.16, .27, .55, 1])): Xz = np.array([[p[0] + x0 * k, p[1] - 9.5 * k, p[2] + z * k], [p[0] + x1 * k, p[1] - 9.5 * k, p[2] + z * k], [p[0] + x1 * k * .7, p[1] + .5 * k, p[2]], [p[0] + x0 * k * .7, p[1] + .5 * k, p[2]]]); o.add(Xz, slot, col, leg(Xz), [[0, 1, 2], [0, 2, 3]] if z > 0 else [[0, 2, 1], [0, 3, 2]])
    if over == 'mantle':
        nm = 18; am = np.linspace(-np.pi, np.pi, nm + 1)[:-1]; left = np.clip(np.sin(am) * .62 + .5, 0, 1); left = left * left * (3 - 2 * left); top = (1 - left) * (sh - 27 * k) + left * (sh + 4.5 * k); low = 61 * k + 9 * k * (1 - left) - 6 * k * left + 1.8 * k * np.sin(am * 3 + .8); Rm = []
        for t in np.linspace(0, 1, 6): y = low + (top - low) * t; bulge = 1 + .05 * np.sin(am * 6 + t * 5) * (1 - t); ex, ez = np.array([np.interp(v, ys, rx) for v in y]), np.array([np.interp(v, ys, rz) for v in y]); out = left * (7.5 * k * np.sin(np.clip((sh + 4 * k - y) / (22 * k), 0, 1) * 1.4)); Rm.append(np.stack([np.sin(am) * (ex + 2.2 * k + out) * bulge, y, np.cos(am) * (ez + 2.3 * k + out * .25) * bulge - .6 * k], -1))
        nk = Rm[-1].copy(); nk[:, 0] = nk[:, 0] * (1 - .62 * left) + left * 2.0 * k; nk[:, 1] += 1.6 * k * left - .8 * k * (1 - left); nk[:, 2] *= 1 - .42 * left; Rm.append(nk); Xm, Tm = grid(np.stack(Rm)); Wm = leg(Xm); Wm[:, 2] = .20 * np.clip(Xm[:, 0] / (20 * k), 0, 1) * (Xm[:, 1] < sh); cm = tone(Xm, .86); cm[:, :3] *= (.90 + .14 * np.sin(Xm[:, 1] * .16 / k + np.arctan2(Xm[:, 0], Xm[:, 2]) * 2.2))[:, None]; o.add(Xm, 2, cm, Wm, Tm)
        for f in (1, -1):          # its two ends, a little lower than the rest
            y1, y0 = sh + 5.2 * k, (52 if f > 0 else 46) * k; L = []
            for t in np.linspace(0, 1, 5): y = y0 + (y1 - y0) * t; b_ = np.interp(min(y, ys[-1]), ys, rz) + (3.6 + .8 * np.sin(t * 7)) * k; b_ = b_ if t < .99 else 1.5 * k; L.append([[x * k * w, y + (0 if t < .99 else .6 * k), f * (b_ * (1 - min(.9, x / 27.) ** 2.6) ** .5 + .75 * k * np.sin(x * 1.55 + .6) * (1 - t * .8)) - .6 * k] for x in ((3.5, 7.5, 11.5, 15.5, 20.) if f > 0 else (20., 15.5, 11.5, 7.5, 3.5))])
            Xe, Te = grid(np.array(L), False); We = leg(Xe); We[:, 2] = .1; ce = tone(Xe, .84); ce[:, :3] *= (.86 + .13 * np.sin(Xe[:, 0] * .55 / k + Xe[:, 1] * .06 / k))[:, None]; ce[:, 3] *= .9; o.add(Xe, 2, ce, We, Te)
            for x in (4.2, 19.): tassel(np.array([x * k * w, y0, f * (np.interp(y0, ys, rz) + 3.8 * k) * (1 - (x / 27.) ** 2.6) ** .5 - .6 * k + .3 * f * k]), .5 * f)
    if lulav:
        g_ = grip + np.array([0, 0, .6 * k]); W_ = [0, 0, 0, .08]; ring = lambda y, r, n=5: np.stack([g_[0] + np.sin(np.arange(n) / n * 6.2832) * r, np.full(n, g_[1] + y), g_[2] + np.cos(np.arange(n) / n * 6.2832) * r], -1); Xl, Tl = grid(np.stack([ring(-13, .75), ring(-2, .95), ring(10, 1.35), ring(26, 1.5), ring(42, 1.05), ring(57, .12)])); shade = np.array([.52, .61, .31]) * 1; o.add(Xl, 7, np.concatenate([np.repeat(shade[None], len(Xl), 0) * np.repeat([.80, .82, .92, 1., 1.06, 1.12], 5)[:, None], np.full((len(Xl), 1), .95)], 1), W_, Tl)
        for i in range(26): a = i * 2.4; h = 1 + 23 * ((i * .618) % 1); wl = i % 2; d_ = np.array([np.sin(a), 0, np.cos(a)]); s_ = np.array([d_[2], 0, -d_[0]]); p0 = g_ + d_ * 1.1 + [0, h, 0]; ln = 6.5 if wl else 3.6; p1 = p0 + d_ * (2.6 if wl else 2.0) + [0, ln, 0]; m_ = (p0 + p1) / 2; o.add([p0, m_ + s_ * (.55 if wl else .8), p1, m_ - s_ * (.55 if wl else .8)], 7, [.42, .52, .27, .95] if wl else [.28, .42, .20, .95], W_, [[0, 1, 2], [0, 2, 3]])
    # ---- the mantle drawn over the head (a mourner's: Moed Katan 15a), both arms inside; a woman's cloak, open in front, closed with a clasp
    if over in ('hood', 'cloak'):
        hood = over == 'hood'; nh = 18; gap = .30 if hood else .62; ah = np.linspace(gap, 2 * np.pi - gap, nh); Rh = []; lo = (47 if hood else 26) * k
        for t in np.linspace(0, 1, 7):
            y = lo + (sh + 1.5 * k - lo) * t; a_ = lerp(t, [0, .45, .8, .92, 1], [30, 29, 26.5, 23.5, 18.5]) * k; b_ = lerp(t, [0, .45, .8, .92, 1], [20.5, 19, 16.5, 14.6, 12.4]) * k; f_ = 1 + .05 * np.sin(ah * 6 + .5) * (1 - t * .7); Rh.append(np.stack([np.sin(ah) * a_ * f_, np.full(nh, y) + 1.6 * k * np.sin(ah * 4) * (t == 0), np.cos(ah) * b_ * f_ - 1.2 * k], -1))
        if hood:
            top_ = H + 2.2 * k; hy = lambda f: sh + (top_ - sh) * f
            for f, a_, b_, z_ in ((.13, 13.8, 11.6, -1.4), (.26, 11.6, 11.2, -1.6), (.50, 11.6, 13., -1.), (.74, 10.8, 13., -.6), (.91, 7.8, 10., -.8), (1., 1.2, 2., -1.)): g_ = np.linspace(.62, 2 * np.pi - .62, nh); Rh.append(np.stack([np.sin(g_) * a_ * k, np.full(nh, hy(f)) + (1.2 * k * np.cos(g_) if f < 1 else 0), np.cos(g_) * b_ * k + z_ * k], -1))
        else: Rh.append(np.stack([np.sin(ah) * 12.4 * k, np.full(nh, sh + 5.6 * k), np.cos(ah) * 10. * k - .4 * k], -1)); Rh.append(np.stack([np.sin(ah) * 8.4 * k, np.full(nh, sh + 8.6 * k), np.cos(ah) * 7.8 * k - .4 * k], -1))
        Xh, Th = grid(np.stack(Rh), False); Wh = leg(Xh) * .8; Wh[:, 2:] = (.12 * np.clip(np.abs(Xh[:, 0]) / (20 * k), 0, 1) * (Xh[:, 1] < sh))[:, None]; ch = tone(Xh, .84); ch[:, :3] *= (.90 + .13 * np.sin(np.arctan2(Xh[:, 0], Xh[:, 2]) * 7 + Xh[:, 1] * .05 / k))[:, None]; o.add(Xh, 2, ch, Wh, Th)
        if hood:
            for x, f in ((13., 1), (-13., 1), (15., -1), (-15., -1)): tassel(np.array([x * k, lo - .5 * k, f * 18.5 * k - 1.2 * k]), .5 * f)
        else: c_ = np.array([0, sh + 1.5 * k, 10.4 * k]); r_ = 1.7 * k; o.add([c_ + [np.sin(t) * r_, np.cos(t) * r_, .4 * k] for t in np.arange(6) / 6 * 2 * np.pi], 7, [.62, .43, .16, 1], [0, 0, 0, 0], [[0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 5, 4]])
    # ---- a married woman's head cloth: one sheet from the forehead over the crown, falling on the shoulders and down the back
    if female and who != 'girl':
        nv = 16; Rv = []; top_ = H + 1.4 * k; full = H - sh
        for f, g, a_, b_, z_ in ((-.16, .10, 14.2, 11.4, .2), (.02, .16, 12.0, 10.6, .4), (.20, .30, 9.2, 9.4, .4), (.36, .56, 9.4, 10.2, -.6), (.54, .70, 9.9, 11.2, -1.), (.64, .60, 9.9, 11.7, -.9), (.72, -.03, 9.6, 11.7, -.7), (.82, -.03, 8.8, 11.1, -.7), (.92, -.03, 6.9, 9.0, -.9), (1., .4, 1.2, 1.8, -1.)): g_ = np.linspace(g, 2 * np.pi - g, nv); back = np.clip(-np.cos(g_), 0, 1); Rv.append(np.stack([np.sin(g_) * a_ * k, sh + (top_ - sh) * f - back * (9 * k if f < 0 else 4 * k if f < .1 else 0) + (1.0 * k * np.cos(g_) if .5 < f < .99 else 0), np.cos(g_) * (b_ + (8.6 if f < 0 else 6.2 if f < .1 else 3.2 if f < .25 else 0) * back) * k + z_ * k], -1))
        Xv, Tv = grid(np.stack(Rv), False); cv = tone(Xv, .80); cv[:, :3] *= (.93 + .10 * np.sin(np.arctan2(Xv[:, 0], Xv[:, 2]) * 6 + Xv[:, 1] * .12 / k))[:, None]; o.add(Xv, 3, cv, [0, 0, 0, 0], Tv)
    P, S, C, M, T, N = o.done(); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); print(f'{who:13}{over or "":8} triangles {len(T)} corners {len(P)}'); return P, S, C, M, T, N, dict(k=k, hip=hip, knee=knee, arm=list(arm), tints=m['tints'])
def seated(P, N, M, q):
    """the same body, sitting on something low (the ground before it a hand deeper): thighs forward, knees up, shins down; the back round, the head sunk on the chest, the hands in the lap"""
    hip, knee, sh, k = q['hip'], q['knee'], q['arm'][1], q['k']
    def turn(P, N, w, at, a):          # everything with weight w round the line through at (y, z)
        o = np.array([0, at[0], at[1]]); A = a * w; c, s = np.cos(A), np.sin(A); d = P - o; Q = np.stack([d[:, 0], d[:, 1] * c - d[:, 2] * s, d[:, 1] * s + d[:, 2] * c], 1) + o; return Q, np.stack([N[:, 0], N[:, 1] * c - N[:, 2] * s, N[:, 1] * s + N[:, 2] * c], 1)
    st = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); y0 = P[:, 1].copy(); arm = np.maximum(M[:, 2], M[:, 3]); low = st(y0, hip + 5 * k, hip - 7 * k) * (arm < .3); shin = st(y0, knee + 5 * k, knee - 5 * k) * (arm < .3)
    P, N = turn(P, N, shin, (knee, 0), np.radians(118)); P, N = turn(P, N, low, (hip, 0), np.radians(-112)); up = st(y0, hip, sh + 4 * k); P, N = turn(P, N, up, (hip, 0), np.radians(17)); P, N = turn(P, N, st(y0, sh + 4 * k, sh + 13 * k) * (arm < .3), (sh + 4 * k, 6 * k), np.radians(34)); P, N = turn(P, N, arm * st(y0, sh, sh - 14 * k), (sh - 4 * k, 8 * k), np.radians(-38))
    P[:, 1] -= hip - 13 * k; return P, N, M * 0
CLOTH = dict(men=['#c8b896', '#b3a283', '#a2977f', '#8f7d60', '#9a8b6e', '#c2ab80', '#8d8a7a', '#a87f58'], women=['#c79a66', '#b9954c', '#6f8a69', '#7c93a5', '#a4604b', '#cdbd9b', '#8a6f8a', '#9aa37c'], bands=['#6d3f33', '#574a63', '#3f5a63', '#5d4630', '#6b2f2f'], mantle=['#d9ccae', '#c9b893', '#b5a688', '#cabfa6'], cloak=['#7b574a', '#6a5a48', '#5e6470', '#7d6a4a'], night=['#6b6256', '#5d564e', '#736a5e', '#57524e'])
if __name__ == '__main__':
    src, out = sys.argv[1:3]; _, K = load(src + '/crowd_egypt.crowd'); [eyes(q) for q in K.values()]; parts, meta = [], dict(kinds={}, buf={}, rim=.12, cloth=CLOTH['men'], hair=['#1f1611', '#2a1d15', '#241a14', '#33251b'])
    def put(name, A): meta['buf'][name] = [sum(map(len, parts)), int(A.size), A.dtype.name]; b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4))
    for kind, (who, hem, over) in KINDS.items():
        P, S, C, M, T, N, q = make(who, hem, over, K, 'lulav' in kind, 'carry' in kind)
        if kind.endswith('_sit'): y_ = P[:, 1].copy(); P, N, M = seated(P, N, M, q); S = np.where((S == 0) & (y_ > 8) & (P[:, 1] < 9), 7, S)          # (a shoe is painted by its height: his shins aren't one)
        p4 = np.zeros((len(P), 4), np.int16); p4[:, :3] = np.round(P * 100); p4[:, 3] = S; n4 = np.zeros((len(P), 4), np.int8); n4[:, :3] = np.round(N * 127); u8 = lambda A: np.round(np.clip(A, 0, 1) * 255).astype(np.uint8)
        put(kind + '_p', p4); put(kind + '_n', n4); put(kind + '_c', u8(C)); put(kind + '_m', u8(M)); put(kind + '_i', T.astype(np.uint16)); women = who in ('woman', 'oldwoman', 'girl'); meta['kinds'][kind] = dict(n=len(P), t=len(T), **q, main=CLOTH['women' if women else 'men'], second=CLOTH['night' if over == 'hood' or kind == 'woman_night' else 'cloak' if over == 'cloak' else 'mantle' if over else 'bands'])
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(out + '/crowd_jerusalem.crowd', 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts)); print('KB', os.path.getsize(out + '/crowd_jerusalem.crowd') // 1024)
