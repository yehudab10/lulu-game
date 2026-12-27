"""Clothes. Each piece is a sheet of rows and columns, X[row, column], in cm, in the pose the body is cut in."""
import numpy as np
from sdf import *
from sdf import cap as cap_
import body as B, cloth as C, head as H
TAU = 2 * np.pi

def onbody(f, y, th, off, zc=0.0):
    """a ring round the body at height(s) y, `off` cm away from it; th 0 = front"""
    y, th = np.broadcast_arrays(np.asarray(y, F), np.asarray(th, F)); sh = y.shape; o = np.stack([0 * y.ravel(), y.ravel(), 0 * y.ravel() + zc], -1).astype(F); d = np.stack([np.sin(th.ravel()), 0 * th.ravel(), np.cos(th.ravel())], -1).astype(F)
    t = np.full(len(o), 1., F)
    for _ in range(60): t += -f(o + d * t[:, None]) * .8
    return (o + d * (t + np.broadcast_to(np.asarray(off, F), sh).ravel())[:, None]).reshape(sh + (3,))

def shell(f, el, oy, th, off, oz=-1.8):
    """rays from the spine, rising by el degrees from height oy: goes over the shoulders where a flat ring can't"""
    el, oy, th, off = [a.astype(F) for a in np.broadcast_arrays(np.radians(el), oy, th, off)]; sh = th.shape; e, t_ = el.ravel(), th.ravel(); d = np.stack([np.cos(e) * np.sin(t_), np.sin(e), np.cos(e) * np.cos(t_)], -1); o = np.stack([0 * e, oy.ravel(), 0 * e + oz], -1); t = np.full(len(o), .5, F)
    for _ in range(70): t += (off.ravel() - f(o + d * t[:, None])) * .7
    return (o + d * t[:, None]).reshape(sh + (3,))
def _neckline(th, front, side, back):
    """how high the opening is cut all round (degrees of elevation from the breastbone)"""
    c = np.cos(th); return np.where(c > 0, side + (front - side) * np.abs(c) ** 1.5, side + (back - side) * np.abs(c) ** 1.5)
def bodice(f, k, nu=128, nv=70, waist=101.0, off=.9, cut=(38, 66, 60), wr=.25, seed=4, loose=0.):
    rng = np.random.default_rng(seed); th = np.linspace(0, TAU, nu, endpoint=False)[None] + (np.pi if loose else 0); s = np.linspace(0, 1, nv)[:, None]; el = _neckline(th, *cut) * (1 - np.minimum(s / .62, 1)) ** 1.0; oy = (121 + (waist - 121) * np.maximum((s - .30) / .70, 0) ** 1.0) * k
    side = np.abs(np.sin(th)); w = wr * (np.sin(9 * s * 6.28 + 2.5 * np.cos(th * 2) + 3 * s) * step(.55, 1., s) * (.3 + side) + .5 * np.sin(th * 14 + 6 * s) * step(.6, 1, s) + .7 * np.sin(6 * th + 14 * s) * step(.7, .2, s) * side)
    if not loose: return shell(f, el, oy, th, off + .12 + w * .5)
    # one wide piece of linen, folded at the shoulders, held by a sash: it stands off the body, in long soft folds, and hangs over the sash a little
    fr = np.abs(np.cos(th)); pl = np.sin(11 * th + 1.8 * np.sin(2 * th + 1) + .8 * s) * .55 + np.sin(17 * th + 2.2 * np.cos(3 * th)) * .30; dn = step(.12, .55, s); bag = np.exp(-((s - .86) / .11) ** 2); X = shell(f, el, oy, th, off + .12 + loose * (.5 * step(.0, .3, s) + 1.5 * dn * (.45 + .9 * side) * step(1.0, .9, s) + 1.7 * bag) + loose * pl * dn * (.6 + 1.3 * bag) * step(1.0, .93, s) + .4 * np.sin(5 * th + 3) * bag); X[..., 1] -= loose * 2.6 * k * bag * (1 + .35 * np.sin(3 * th + 1) + .25 * np.sin(7 * th)); return X
def collar(f, k, nu=128, nv=22, top=63., cut=(38, 66, 60), pleats=26, off=.12):
    """the linen shirt that shows at the neck, gathered into a narrow band"""
    th = np.linspace(0, TAU, nu, endpoint=False)[None]; s = np.linspace(0, 1, nv)[:, None]; lo = _neckline(th, *cut) - 9; hi = np.where(np.cos(th) > 0, top + (80 - top) * (1 - np.abs(np.cos(th)) ** 1.4), 80 - 4 * np.abs(np.cos(th))); el = hi + (lo - hi) * s
    fold = np.cos(th * pleats + .8 * np.sin(5 * th)) * step(0, .25, s) * step(1.3, .3, s) * .16; return shell(f, el, 121 * k, th, off + fold + .16 * bump(s - .06, .07))
def sleeve(f, J, nu=44, nv=56, r0=3.4, r1=2.95, frames=26, extra=1.10, stop=.985, puff=0.0, begin=0.0, seed=5, bend=1.0, mass=.3, wide=0.):
    """a tube on her left arm, a little too long, so it breaks into folds; sewn in at the shoulder and the wrist"""
    a, e, w = [np.array(J[q]) for q in ('arm', 'elbow', 'wrist')]; a = a + (a - e) / np.linalg.norm(a - e) * 3.4 + np.array([-1.0, -1.2, 0]); a = a + (e - a) * begin; w = e + (w - e) * stop; L1, L2 = np.linalg.norm(e - a), np.linalg.norm(w - e); s = np.linspace(0, 1, nv); d = s * (L1 + L2); c = np.where(d[:, None] < L1, a + (e - a) * (d / L1)[:, None], e + (w - e) * ((d - L1) / L2)[:, None])
    for _ in range(5): c[1:-1] = (c[:-2] + c[1:-1] * 2 + c[2:]) / 4
    t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; z = np.array([0, 0, 1.]); x = np.cross(t, z); x /= np.linalg.norm(x, axis=1)[:, None]; y = np.cross(x, t); th = np.linspace(0, TAU, nu, endpoint=False); r = r0 + (r1 - r0) * s ** 1.2 + (puff + (2.6 if begin == 0 else .9)) * np.sin(np.clip(s * 5, 0, 1) * np.pi / 2) * (1 - s) + 1.1 * np.sin(np.clip((s - .5) * 2.2, 0, 1) * np.pi)
    if wide: r = 5.2 + (wide - 5.2) * step(0, .45, s) + 0 * s
    zig = (.12 if wide else .35) * np.sin(np.pi * 17 * s)[:, None] * (np.sin(s * np.pi) ** .5)[:, None] * (1 + .5 * np.sin(th * 2 + 4 * s[:, None]))
    X = c[:, None] + (r[:, None] + zig)[..., None] * (np.sin(th)[None, :, None] * -x[:, None] + np.cos(th)[None, :, None] * y[:, None]); rest = X.copy(); ax = (c - c[0]); rest = X + ax[:, None] * (extra - 1) * step(0, 1, s)[:, None, None]
    rest[-1] = X[-1]; pins = np.zeros((nv, nu)); pins[0] = pins[1] = 1; pins[-1] = pins[-2] = 1; rest[-2] = X[-2]; k = J['k']
    if wide: pins[-1] = pins[-2] = 0; rest = X.copy()          # an open sleeve is only the width of the cloth: it lies on the arm and hangs from it
    pass; arm = lambda p: smin(cap_(p, J['arm'], J['elbow'], 4.2 * k, 3.5 * k), cap_(p, J['elbow'], J['wrist'], 3.6 * k, 2.35 * k), 1.5) - .3; col = C.solid(arm, (4, 55, -16), (64, 142, 24), 1.0)
    return C.drape(rest.reshape(-1, 3), X.reshape(-1, 3), C.grid(nu, nv, True), pins.ravel(), [col], frames=frames, mass=mass, stiff=16, bend=bend).reshape(nv, nu, 3) + (0 if begin == 0 else (-(e - a) / np.linalg.norm(e - a))[None, None] * ((.55 * np.sin(th * 5 + .8) + .35 * np.sin(th * 3 + 2))[None] * np.clip(1 - s * 9, 0, 1)[:, None])[..., None])
def shoe(J, k=1.0):
    """a soft leather shoe, round at the toe"""
    a, t = np.array(J['ankle']), np.array(J['toe'])
    def f(p):
        x = (a[0] + t[0]) / 2; d = ell(p, (x, 3.0 * k, t[2] - 5.6 * k), (4.1 * k, 3.3 * k, 6.8 * k)); d = smin(d, ell(p, (x - .3, 3.6 * k, a[2] + .6 * k), (3.3 * k, 4.4 * k, 4.6 * k)), 3.0); d = smin(d, cap_(p, (a[0], 5 * k, a[2] + .8), (a[0], 11 * k, a[2] + .8), 3.6 * k, 3.7 * k), 1.6); return smax(smax(d, -(p[:, 1] - .15), .8), p[:, 1] - 11.4 * k, .3)
    return f
def skirt(f, k, nu=176, nv=84, waist=101.0, hem=2.0, full=2.3, seed=1, frames=60, mass=.45, bend=2.5):
    """a gathered skirt, let fall"""
    rng = np.random.default_rng(seed); th = np.linspace(0, TAU, nu, endpoint=False); s = np.linspace(0, 1, nv); W = onbody(f, waist * k, th, 1.0, -1.2); c = v(0, 0, -1.2); r0 = length((W - c) * v(1, 0, 1)); L = (waist - hem) * k + 1.5
    n = 23; ph = np.cumsum(rng.uniform(.7, 1.3, nu)); ph = ph / ph[-1] * TAU; wob = np.cos(n * ph + .6 * np.sin(3 * ph))
    R = r0[None] + (s[:, None] ** .85) * (r0.mean() * (full - 1)) + 6 * np.sin(np.minimum(s * 3, 1) * np.pi / 2)[:, None]; start = np.stack([np.sin(th) * R, np.repeat(waist * k - s[:, None] * L * .86, nu, 1), np.cos(th) * R - 1.2], -1)
    start[:, :, [0, 2]] += (np.stack([np.sin(th), np.cos(th)], -1)[None] * wob[None, :, None] * (1.1 * np.minimum(s * 2.5, 1))[:, None, None]); start[0] = W
    # the cut: a cone with much more cloth than the waist
    # (its top ring is where it is sewn on; the extra width comes in within the first rows)
    Rr = r0.mean() * (1 + .62 * np.minimum(s * 14, 1)) + s * r0.mean() * (full * 1.25 - 1.6); rest = np.stack([np.sin(th) * Rr[:, None], np.repeat((waist * k - s * L)[:, None], nu, 1), np.cos(th) * Rr[:, None] - 1.2], -1); rest[0] = W
    pins = np.zeros((nv, nu)); pins[0] = 1
    sh = shoe(f.J, k); g = lambda p: np.minimum(f(p), sh(np.abs(p) * v(1, 0, 0) + p * v(0, 1, 1)) - .3); col = C.solid(g, (-34, 0, -20), (34, 128, 22), 1.4); fl = (np.array([[-200, 0, -200], [200, 0, -200], [200, 0, 200], [-200, 0, 200]], float) + [0, .4, 0], np.array([[3, 2, 1, 0]]))
    X = C.drape(rest.reshape(-1, 3), start.reshape(-1, 3), C.grid(nu, nv, True), pins.ravel(), [col, fl], frames=frames, mass=mass, stiff=22, bend=bend)
    return X.reshape(nv, nu, 3)
def veil(fh, fb, J, nu=120, nv=110, wide=92., long=78., front=6.4, frames=70, mass=.18, bend=.35, seed=2, hold=23., lift=.5, back=.9, wavy=0.0, line=None, reach=2.35):
    """a cloth laid over the head, held at the hairline"""
    e = np.array(J['eye']); f = lambda p: np.minimum(fh(p - v(*e)) - lift, fb(p) - 1.6); s = np.linspace(-.5, .5, nu) * wide; t = np.linspace(0, 1, nv) * long; R = 9.2; q = np.pi * R / 2
    x = np.where(np.abs(s) < q, R * np.sin(s / R), np.sign(s) * (R + .16 * (np.abs(s) - q))); y = np.where(np.abs(s) < q, R * np.cos(s / R) + 4, 4 - (np.abs(s) - q) * .985) + e[1] - 1.0
    X = np.stack([np.repeat(x[None], nv, 0), np.repeat(y[None], nv, 0), front + e[2] - np.repeat(t[:, None], nu, 1)], -1); X[:, :, 2] -= (np.abs(s) / 9.) [None] ** 1.2 * back
    pins = np.zeros((nv, nu)); on = np.abs(s) < hold; pins[0, on] = 1
    # the held edge lies along the hairline: brow, temples, in front of the ears, under the jaw
    fx = lambda p: fh(p - v(*e)) - lift + .05
    if line:
        ph = s[on] / (hold * .94) * reach; ap = np.abs(ph); up = line; d = np.stack([np.sin(ph) * 1.0, np.cos(ph) * np.where(ap < 1.57, up / 7.6, .95) - .02, np.interp(ap, [0, .5, 1.1, 1.57, 2.35], [1.0, .86, .58, .46, .50])], -1); d[:, 1] = np.where(ap < 1.57, d[:, 1], d[:, 1]); d /= np.linalg.norm(d, axis=1)[:, None]; g = np.tile(e + [0, .3, 0], (len(d), 1)) + d * 3.
        fx0 = (lambda p: fh(p - v(*e)) - .06) if wavy else fx
        for _ in range(70): g += d * (-fx0(g.astype(F)) * .7)[:, None]
        X[0, on] = g; n1 = min(9, nv - 1)
        for r_ in range(1, n1): t_ = r_ / n1; X[r_, on] = X[r_, on] * t_ + (g + [0, 0, -t[r_]] + (g - e) * [.10, .06, 0] * min(1, r_ / 3)) * (1 - t_)
        for r_ in range(1, nv):
            q = X[r_].astype(F)
            for _ in range(3): dd = np.maximum(.25 - f(q), 0); q += grad(f, q, .1) * dd[:, None]
            X[r_] = q
    else:
        p0 = X[0, on].astype(F); g = p0.copy()
        for _ in range(40): g -= grad(fx, g, .05) * fx(g)[:, None] * .8
        X[0, on] = g
    col = C.solid(f, (-34, 100, -20), (34, 164, 20), .9)
    X = C.drape(None, X.reshape(-1, 3), C.grid(nu, nv, False), pins.ravel(), [col], frames=frames, mass=mass, stiff=14, bend=bend, air=2.0, thick=.3).reshape(nv, nu, 3)
    from scipy.ndimage import gaussian_filter as _g; Xs = np.stack([_g(X[..., q], (1.0, 1.0), mode='nearest') for q in range(3)], -1); Xs[0] = X[0]; X = Xs
    if line and not wavy:                            # the edge is folded under: a soft roll all along the face
        c = X[0].mean(0) - [0, 0, 6]; o = X[1] - c; o /= np.linalg.norm(o, axis=1)[:, None]; u = np.linspace(0, 1, nu); X[1] += o * (.42 + .16 * np.sin(u * 31 + 2 * np.sin(u * 9)))[:, None]; X[2] += o * (.40 + .12 * np.sin(u * 27))[:, None]; X[3] += o * .12
    if wavy:                                        # hair: locks of their own thickness, the ends come together
        n = np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0)); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6); c = np.array([0, e[1] - 6, 0]); n *= np.sign(((X - c) * n).sum()); u = np.linspace(0, 1, nu)[None]; w = np.linspace(0, 1, nv)[:, None]; k = np.sin((X[:, :, 2] * .9 + X[:, :, 0] * .25) * 1.1 + 1.5 * np.sin(X[:, :, 1] * .16)) * .5 + .5; part = np.minimum(np.abs(u - .5) * 14, 1); X = X + n * (wavy * (.4 + k * 1.2) * part * np.minimum(w * 9 + .25, 1) )[..., None]
        for _ in range(4): q = X.reshape(-1, 3).astype(F); g_ = lambda p: fh(p - v(*e)); dd = np.maximum(.28 + (.85 + .05 * max(0, long - 46)) * np.minimum(np.repeat(np.arange(nv) / 2.5, nu), 1) - g_(q), 0); X = (q + grad(g_, q, .1) * dd[:, None]).reshape(nv, nu, 3)      # (the rows left out in the light copies must not cut through the skull)
    return X

# ---------------------------------------------------------------- more pieces
def belt(f, k, y=101.0, tall=4.2, off=2.3, nu=96, nv=12, knot=False):
    th = np.linspace(0, TAU, nu, endpoint=False)[None]; s = np.linspace(0, 1, nv)[:, None]; return onbody(f, (y + tall / 2 - tall * s + .5 * np.sin(th + .6)) * k, th, off - .75 * (2 * s - 1) ** 4 + .12 * np.sin(s * 14 + 3 * np.sin(th * 2)), -1.2)
def apron(sk, bo_y, off=1.1, wide=.24, down=.80, nu=52, nv=60):
    """a cloth tied in front, lying on the skirt's own folds"""
    n = sk.shape[1]; u = np.linspace(-wide, wide, nu) * n; r = np.linspace(0, down * (len(sk) - 1), nv); from scipy.ndimage import map_coordinates; V, U = np.meshgrid(r, u % n, indexing='ij'); X = np.stack([map_coordinates(gaussian(sk[..., c], 1.2), [V, U], order=1, mode='grid-wrap') for c in range(3)], -1); c = np.array([0, 0, -1.2]); d = (X - c) * [1, 0, 1]; d /= np.linalg.norm(d, axis=-1, keepdims=True); return X + d * (off + .35 * np.linspace(0, 1, nv)[:, None, None])
def gaussian(a, s): from scipy.ndimage import gaussian_filter; return gaussian_filter(a, (s, s), mode=('nearest', 'wrap'))
def cap(fh, e, kind='bonete', nu=96, nv=40, tilt=8.):
    """something on the head: coif (linen, tied close), bonete (a soft felt cap), hood"""
    th = np.linspace(0, TAU, nu, endpoint=False)[None]; s = np.linspace(0, 1, nv)[:, None]; c = np.cos(th); lo = {'bonete': 25 + 6 * c, 'coif': np.where(c > 0, 34 * c - 14 * (1 - c), -14 + 8 * c)}[kind] ; el = np.radians(89.5 + (lo - 89.5) * s); t = np.radians(tilt)
    d = np.stack([np.cos(el) * np.sin(th), np.sin(el), np.cos(el) * np.cos(th) + 0 * el], -1); d = np.stack([d[..., 0], d[..., 1] * np.cos(t) + d[..., 2] * np.sin(t), d[..., 2] * np.cos(t) - d[..., 1] * np.sin(t)], -1) if 0 else d; o = np.array([0, 1.0, -.4]); D = d.reshape(-1, 3).astype(F); q = np.full(len(D), 3., F)
    for _ in range(60): q += -fh((o + D * q[:, None]).astype(F)) * .8
    q = q.reshape(nv, nu)
    if kind == 'bonete': top = 1.5 * np.sin(np.clip(s * 1.05, 0, 1) * np.pi) ** .8; roll = 1.15 * np.exp(-((s - .93) / .055) ** 2); q = q + .7 + top + roll * (1 + .06 * np.sin(th * 7)) + .10 * np.sin(th * 5 + s * 9) * (1 - s); q = np.where(s < .5, q * (1 - .12 * (1 - 2 * s) ** 2) + 0, q)
    else: q = q + .42 + .10 * np.sin(th * 11) * step(.6, 1, s) + .12 * np.exp(-((s - .96) / .03) ** 2)
    return o + D.reshape(nv, nu, 3) * q[..., None] + e
def leg(f, J, k, nu=36, nv=60, top=78., off=.35, wrinkle=.22):
    """hose: close to the leg, breaking a little at the knee and the ankle"""
    h, n, a = [np.array(J[q]) for q in ('leg', 'knee', 'ankle')]; s = np.linspace(0, 1, nv); y = top * k + (6.5 * k - top * k) * s; c = np.stack([np.interp(y, [a[1], n[1], h[1]], [a[i], n[i], h[i]]) for i in range(3)], -1); th = np.linspace(0, TAU, nu, endpoint=False); d = np.stack([np.sin(th), 0 * th, np.cos(th)], -1); D = np.repeat(d[None], nv, 0).reshape(-1, 3).astype(F); O_ = np.repeat(c[:, None], nu, 1).reshape(-1, 3).astype(F); q = np.full(len(D), 1., F); g = lambda p: f(np.where(p[:, :1] < .3, 1e3, p).astype(F)) if 0 else f(p)
    for _ in range(40): q = np.clip(q - g(O_ + D * q[:, None]) * .7, .5, 9.5 * k)
    q = q.reshape(nv, nu) + off + wrinkle * (np.sin(s * 60)[:, None] * np.sin(th * 1 + s[:, None] * 25)) * (bump(y - n[1], 9 * k) + bump(y - a[1] - 4, 7 * k))[:, None]; return c[:, None] + d[None] * q[..., None]
def cloak(f, J, k, nu=150, nv=96, length=96., wide=2.35, open_=.42, frames=55, mass=.4, bend=2.5, seed=8, neck=10.0):
    """a wool cloak: sewn to a band at the neck, open in front, over the shoulders and arms"""
    a = np.linspace(-np.pi + open_, np.pi - open_, nu); s = np.linspace(0, 1, nv); L = length * k; e = J['neck']; R0 = neck * k * 1.0; c = np.array([0, e[1] + 1.5 * k, e[2] + .5]); R = R0 + s ** .8 * L * .52 * wide / 2.35; ph = a * 1.0; w = 1 + .06 * np.cos(17 * ph + 2 * np.sin(3 * ph)) * np.minimum(s * 4, 1)[:, None]
    X = np.stack([np.sin(a) * R[:, None] * w * 1.12, c[1] - (s[:, None] ** 1.15) * L * .80 + 0 * a, -np.cos(a) * R[:, None] * w], -1) + [0, 0, c[2]]; g = lambda p: f(p) - 1.6; X0 = X[0]; q = X0.astype(F)
    for _ in range(30): q -= grad(g, q, .2) * np.minimum(g(q), 3)[:, None] * .7
    X[0] = q; pins = np.zeros((nv, nu)); pins[0] = 1; col = C.solid(g, (-62, 20, -22), (62, 146, 24), 1.6); fl = (np.array([[-200, 0, -200], [200, 0, -200], [200, 0, 200], [-200, 0, 200]], float) + [0, 3, 0], np.array([[3, 2, 1, 0]])); return C.drape(None, X.reshape(-1, 3), C.grid(nu, nv, False), pins.ravel(), [col, fl], frames=frames, mass=mass, stiff=18, bend=bend, air=1.5).reshape(nv, nu, 3)

def puff(J, k, nu=48, nv=22, a0=.4, a1=8.2, r=4.4):
    """the shift's own linen, coming out where the sleeve is tied to the shoulder"""
    a, e = np.array(J['arm']), np.array(J['elbow']); d = (e - a) / np.linalg.norm(e - a); s = np.linspace(0, 1, nv)[:, None]; th = np.linspace(0, TAU, nu, endpoint=False)[None]; x = np.cross(d, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(x, d); R = k * (r + 1.25 * np.sin(np.clip(s * 1.05 + .06, 0, 1) * np.pi) ** .75 + .32 * np.sin(th * 9 + 2 * np.sin(th * 2) + s * 2) * np.sin(s * np.pi)); c = a + d * ((a0 + (a1 - a0) * s) * k); return c[:, None] + (R[..., None] * (np.sin(th)[..., None] * -x + np.cos(th)[..., None] * y)).reshape(nv, nu, 3) if c.ndim == 2 else None

def braid(fh, fb, J, length=34., r=2.1, nu=36, nv=210, y0=-4.5):
    """one braid down the back: locks that come from left and right and meet in the middle, a thread round the end"""
    from scipy.ndimage import gaussian_filter1d as g1
    e = np.array(J['eye']); y = np.linspace(e[1] + y0, e[1] + y0 - length, nv); f = lambda p: np.minimum(fh((p - e).astype(F)), fb(p.astype(F)) - 1.6); z = np.full(nv, -40.); s = np.linspace(0, 1, nv)
    for _ in range(90): z += np.clip(f(np.stack([0 * y, y, z], -1)), -3, 3) * .8
    R = r * (1 - .38 * s); tie = np.exp(-((s - .88) / .012) ** 2); R = R * (1 - .45 * tie) * np.where(s > .90, 1.05 * np.clip((1 - s) / .10, 0, 1) ** .55, 1); z = g1(z, 12, mode='nearest') - R * .75; c = np.stack([.5 * np.sin(s * 3), y, z], -1)
    t = np.linspace(0, TAU, nu, endpoint=False)[None] - np.pi; u = np.abs(t) / np.pi; n = np.concatenate([[0], np.cumsum(length / nv / (1.25 * np.maximum(r * (1 - .38 * s[1:]), .4)))])[:, None]; q = n - 1.0 * u + .5 * (t > 0); q = q - np.floor(q); lobe = (1 - (2 * q - 1) ** 2) ** .6; on = np.clip((.88 - s) / .02, 0, 1)[:, None]
    rr = R[:, None] * (1 - on * .34 * (1 - lobe) - on * .16 * np.exp(-(t / .22) ** 2)); return c[:, None] + np.stack([np.sin(t) * rr * 1.12, 0 * rr, -np.cos(t) * rr * .8], -1)
