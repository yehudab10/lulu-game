"""THE WHITE GARMENTS of a Kohen at work (3d/docs/story/facts/people-on-the-mount.md, 1): what's particular to them. The tunic itself is bodice, sleeve and skirt of wear.py, close to the body, to just above the heel, the sleeves as wide as the hand.
sash: 6–8 cm wide and over 15 m long, wound round and round, high, at the height of the elbows. ends: at work he throws them over his left shoulder. hat: linen wound like a cap, a smooth cloth over it down to the forehead, not pointed. cells: the cloth is woven in small cells like a honeycomb, white on white. flowers: the sash's own colors (disputed; facts picks them, as Josephus describes it)."""
import numpy as np
from scipy.ndimage import gaussian_filter
import wear as W
from over import _headrays
F = np.float32; TAU = 2 * np.pi; step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def _wound(z, th, n, tilt=1.):
    """a strip that goes round and lies on its own last turn: each turn a soft roll with one sharp lower edge. z 0…1 up the band, n turns"""
    x = z * n + tilt * th / TAU + .16 * np.sin(th + 1.3) + .10 * np.sin(2 * th + .4); q = x - np.floor(x); return np.sin(np.pi * np.clip(q * 1.06, 0, 1) ** .62) ** .7, q, np.floor(x)
def sash(f, k, y=109., tall=21., off=1.5, turns=5.4, nu=128, nv=58):
    th = np.linspace(0, TAU, nu, endpoint=False)[None]; s = np.linspace(0, 1, nv)[:, None]; r, q, i = _wound(1 - s, th, turns); edge = np.sin(np.pi * np.clip(s, .0, 1)) ** .28; Y = (y + tall / 2 - tall * s + .45 * np.sin(th + .6) + .3 * np.sin(2 * th)) * k; return W.onbody(f, Y, th, (off + .95 * r) * edge + .25 * np.sin(3 * i + th * 2) * edge, -1.2)
def ends(f, k, o=0, side=1, y=113., wide=6.4, nu=9, nv=74):
    """one end of the sash (o = 0 the under one, 1 the upper, a hand shorter): from the breast up over the left shoulder and down behind, where it hangs free over the sash"""
    P = np.array([[1.5, y - 2, 1], [4.6, y + 7, 1], [8.0, y + 16, 1], [10.6, y + 24, .75], [11.4, y + 27.5, 0], [10.6, y + 24, -.75], [9.2, y + 13, -1], [8.4, y - 4, -1], [8.0, y - 17 + 8 * o, -1]]) * [side, 1, 1]; t = np.linspace(0, 1, len(P)); from scipy.interpolate import PchipInterpolator; q = PchipInterpolator(t, P, axis=0)(np.linspace(0, 1, nv)); g = lambda p: np.asarray(f(p.astype(F)), float); r = np.linspace(0, 1, nv)[:, None]
    u = np.linspace(-.5, .5, nu)[None]; X = np.zeros((nv, nu, 3)); X[..., 0] = q[:, :1] + u * wide * (1 - .10 * np.sin(9 * r)) + side * (o * 2.4 - 1.2); X[..., 1] = q[:, 1:2]; X[..., 2] = q[:, 2:3] * 15. - 1.2; X[..., :2] *= k; lift = 1.75 + .75 * o + .30 * np.cos(u * 3 * np.pi + 5 * r)
    for _ in range(26):
        p = X.reshape(-1, 3); h = .4; d0 = g(p); G = np.stack([g(p + np.eye(3)[a] * h) - d0 for a in range(3)], -1) / h; G[:, 0] *= .25; G[:, 1] *= np.repeat(step(.30, .9, 1 - np.abs(q[:, 2])), nu); G /= np.linalg.norm(G, axis=1)[:, None] + 1e-6; X = (p - G * ((d0 - lift.ravel() * k)[:, None]) * .5).reshape(nv, nu, 3)
    X[..., 2] -= step(.70, .84, r) * 2.8 * k; X[..., 2] += step(.10, .0, r) * -.8 * k; return np.stack([gaussian_filter(X[..., a], (1.4, .4), mode='nearest') for a in range(3)], -1)
def hat(fhs, J, front=27., low=13., behind=4., bulk=3.3, turns=5.2, seed=2, nu=128, nv=62):
    th, s, c, D, o, q = _headrays(fhs, lambda c: low + np.where(c > 0, (front - low) * c, (low - behind) * c), nu, nv); z = np.clip(1 - s / .90, 0, 1); r, i, n = _wound(z, th, turns); body = np.sin(np.pi * np.clip((1 - s) * .56 + .02, 0, 1)) ** .8; lip = step(1.0, .90, s)
    q = q + .42 + body * bulk * lip * (.86 + .14 * r) + .34 * r * lip * step(.02, .2, s) - .35 * step(.25, 0, s) + .10 * np.sin(3 * th + n) * lip; q = gaussian_filter(q, (.6, .8), mode=('nearest', 'wrap')); return o + D * q[..., None] + np.array(J['eye'])
def sewn_on(X, f, k, off=.95):
    """the sleeves are woven by themselves and sewn on (Rambam 8:19): the first hand's breadth lies on the tunic's shoulder, on its surface, and only then goes round the arm"""
    g = lambda p: np.asarray(f(p.astype(F)), float); nv, nu = X.shape[:2]; P = X.reshape(-1, 3).astype(float).copy()
    for _ in range(24): d0 = g(P); G = np.stack([g(P + np.eye(3)[a] * .4) - d0 for a in range(3)], -1); G /= np.linalg.norm(G, axis=1)[:, None] + 1e-6; P -= G * (d0 - off * k)[:, None] * .5
    w = step(.17, .03, np.linspace(0, 1, nv))[:, None, None]; Y = X * (1 - w) + P.reshape(X.shape) * w; n = int(nv * .22); q = np.stack([gaussian_filter(Y[..., a], (1.6, 1.), mode=('nearest', 'wrap')) for a in range(3)], -1); u = step(n / nv, .0, np.linspace(0, 1, nv))[:, None, None]; Y = Y * (1 - u) + q * u
    for r, o_ in ((0, -.5), (1, .1), (2, .75)):          # the edge is turned under
        P = Y[max(r, 2)].copy() if r < 2 else Y[2].copy()
        for _ in range(16): d0 = g(P); G = np.stack([g(P + np.eye(3)[a] * .4) - d0 for a in range(3)], -1); G /= np.linalg.norm(G, axis=1)[:, None] + 1e-6; P -= G * (d0 - o_ * k)[:, None] * .5
        Y[r] = P
    return Y.astype(X.dtype)
# ------------------------------------------------------------------ paint
def cells(A, X, closed, k=1., size=1.7, deep=.34):
    """white on white: a hexagon of raised thread round a small hollow. A = the painted cloth (color, way it lies), X = where it is"""
    h, w = A.shape[:2]; from person import resize, unit; XR = resize(X.astype(F), h, w); lu = np.linalg.norm(np.diff(XR, axis=1, append=XR[:, -1:]), axis=-1); lv = np.linalg.norm(np.diff(XR, axis=0, append=XR[-1:]), axis=-1); n = max(8, int(round(np.median(lu.sum(1)) / (size * k * 1.732)))); u = np.arange(w)[None] / w * n * 1.732 * np.ones((h, 1)); v_ = np.cumsum(np.median(lv, 1))[:, None] / (size * k) * np.ones((1, w)); px = h / max(1e-6, np.median(lv, 1).sum()) * size * k          # (points a cell gets)
    a, b = np.array([1.732, 1.]), None; best = np.full((h, w), 9.); second = best.copy()
    for ox in (0., .866): 
        for oy in (0., .5):
            if (ox > 0) != (oy > 0): continue
            du, dv = (u - ox + .866) % 1.732 - .866, (v_ - oy + .5) % 1. - .5
            for iu in (-1.732, 0., 1.732):
                for iv in (-1., 0., 1.): d = np.hypot(du + iu, dv + iv); second = np.where(d < best, best, np.minimum(second, d)); best = np.minimum(best, d)
    rim = step(.20, .02, second - best); g = gaussian_filter(rim, .6); fade = float(step(2.2, 5., np.array(px))); gu, gv = np.gradient(g, axis=1), np.gradient(g, axis=0); T1, T2 = np.gradient(XR, axis=1), np.gradient(XR, axis=0); T1 /= np.linalg.norm(T1, axis=-1, keepdims=True) + 1e-6; T2 /= np.linalg.norm(T2, axis=-1, keepdims=True) + 1e-6
    A = A.copy(); A[..., 3:] = unit(A[..., 3:] - (T1 * gu[..., None] + T2 * gv[..., None]) * deep * 3.2 * fade); A[..., :3] *= (1 - .10 * (1 - g) * fade)[..., None]; return A
DYE = np.array([[.62, .10, .09], [.36, .13, .34], [.15, .22, .48]], F)          # scarlet, purple, blue: wool, a little sunk into the linen
def _flowers(A, along, q, every=4.6, wide=7.0):
    """white ground, a thin line at each edge, small flowers down the middle: four petals round a pale eye, two leaves between them. along (cm) and q (0…1 across the strip) say where on the strip each point lies"""
    n = np.floor(along / every); x = along - (n + .5) * every; y = (q - .53) * wide; c = DYE[(n.astype(int)) % 3]; r = np.hypot(x, y); a = np.arctan2(y, x); pet = step(.10, -.10, r - (.55 + .95 * np.abs(np.cos(2 * a)) ** 1.4)) * step(.22, .38, r); leaf = step(.35, .0, np.hypot((np.abs(x) - every / 2) * 1.0, (y) * 2.4) - .55); line = step(.16, .05, np.abs(q - .10) * wide * .5) + step(.16, .05, np.abs(q - .94) * wide * .5)
    A = A.copy(); t = A[..., :1] / .8; w = np.array([.90, .87, .80], F); C_ = np.tile(w, A.shape[:2] + (1,)); C_ = C_ + (c - C_) * (pet * .86)[..., None]; C_ = C_ + (np.array([.27, .34, .24], F) - C_) * (leaf * (1 - pet) * .55)[..., None]; C_ = C_ + (DYE[2] - C_) * (np.clip(line, 0, 1) * .62)[..., None]; A[..., :3] = C_ * (.45 + .55 * t); return A
def sash_paint(A, turns=5.4, round_=92.):
    h, w = A.shape[:2]; s = (np.arange(h) + .5)[:, None] / h; th = (np.arange(w) + .5)[None] / w * TAU; r, q, i = _wound(1 - s, th, turns); A = _flowers(A, (th / TAU - i) * round_ + 920, q); A[..., :3] *= (.62 + .38 * step(.0, .22, q) * step(1.02, .84, q))[..., None]; return A
def ends_paint(A, long=62.):
    h, w = A.shape[:2]; return _flowers(A, (np.arange(h) + .5)[:, None] / h * long * np.ones((1, w)) + 200, (np.arange(w) + .5)[None] / w * np.ones((h, 1)), wide=6.4)
