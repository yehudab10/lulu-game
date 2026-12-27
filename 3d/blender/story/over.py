"""What goes over the clothes: a square shawl folded to a triangle, a cloak drawn up over the head. In its own file, so a change here doesn't let every dress fall again."""
import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d as g1
from sdf import *
import cloth as C
def _along(P, n):
    """n points at even steps along a line, rounded"""
    P = np.asarray(P, float); q = np.linspace(0, len(P) - 1, 400); X = np.stack([np.interp(q, range(len(P)), P[:, a]) for a in range(3)], -1); X = g1(X, 16, axis=0, mode='nearest'); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]); s = np.linspace(0, d[-1], n); return np.stack([np.interp(s, d, X[:, a]) for a in range(3)], -1), d[-1]
def _lay(g, X, n=40):
    q = np.asarray(X, F).copy()
    for _ in range(n): q -= grad(g, q, .2) * g(q)[:, None] * .7
    return q
def lowered(BP):
    """the same body with its arms hanging: outer clothes fall over THIS one, because that's how she nearly always stands"""
    import body as B
    return B.body({**(BP or {}), 'arm': 5.})
def unpose(X, W, Jl, J):
    """cloth that fell over hanging arms → where it has to be in the pose the figure is cut in, so that lowering the arms gives back what fell. W[..., 0/1] = how much of it goes with her left / right arm"""
    X = X.copy(); a = np.array(J['arm'], float); d1, d0 = [np.array(q['elbow'], float) - np.array(q['arm']) for q in (Jl, J)]; t = np.arctan2(d1[0], -d1[1]) - np.arctan2(d0[0], -d0[1])
    for i, sg in ((0, 1), (1, -1)):
        c, s_ = np.cos(t * sg), np.sin(t * sg); R = np.array([[c, -s_, 0], [s_, c, 0], [0, 0, 1.]]); p = a * [sg, 1, 1]; w = W[..., i][..., None, None]; A = w * R + (1 - w) * np.eye(3); b = X - W[..., i][..., None] * (p - R @ p); X = np.where(W[..., i][..., None] > 1e-3, np.linalg.solve(A, b[..., None])[..., 0], X)
    return X
def shawl(BP, J0, deep=72., nu=150, nv=64, frames=100, over=2.9, mass=.45, bend=.7):
    """over the shoulders, crossed on the breast, the ends tucked in at the waist; the point hangs down the back, one hand wide off the middle"""
    f = lowered(BP); J = f.J; k = J['k']; g = lambda p: f(p) - over; n_ = J['neck'][1]; half = [(0, n_ + 1.5 * k, -9), (5.5 * k, n_ + .5 * k, -5.5), (8.6 * k, n_ - 1.5 * k, 1.), (7.6 * k, n_ - 9 * k, 9), (3.2 * k, n_ - 18 * k, 13), (-3.5 * k, n_ - 26 * k, 13), (-11.5 * k, n_ - 34 * k, 9)]
    full = [(-x, y - (.8 if i > 3 else 0), z) for i, (x, y, z) in list(enumerate(half))[:0:-1]] + half; E, Lg = _along(full, nu); E = _lay(g, E); E = np.stack([g1(E[:, a], 1.5, mode='nearest') for a in range(3)], -1); u = np.linspace(-1, 1, nu); v_ = np.linspace(0, 1, nv)[:, None]
    dep = np.maximum(deep * k * (1 - np.abs(u) ** .72 / 1.04), 7.); N = grad(g, E.astype(F), .3); t = np.gradient(E, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; q = np.cross(N, t); q *= np.sign(q[nu // 2, 1]) * -1; q /= np.linalg.norm(q, axis=1)[:, None]; q = np.stack([g1(q[:, a], 4, mode='nearest') for a in range(3)], -1); q /= np.linalg.norm(q, axis=1)[:, None]
    X = E[None] + (q[None] * .98 + N[None] * .20) * (v_ * dep[None])[..., None];
    for r in range(1, nv):                                                              # nothing starts inside her
        p = X[r].astype(F)
        for _ in range(4): p += grad(g, p, .3) * np.maximum(.4 - g(p), 0)[:, None]
        X[r] = p
    pins = np.zeros((nv, nu)); pins[0] = 1; ends = np.abs(u) > .93; pins[:, ends] = .9; col = C.solid(g, (-44, 60, -26), (44, 146, 28), 1.4); X = C.drape(None, X.reshape(-1, 3), C.grid(nu, nv, False), pins.ravel(), [col], frames=frames, mass=mass, stiff=16, bend=bend, air=1., thick=.4).reshape(nv, nu, 3)
    X = np.stack([gaussian_filter(X[..., a], (.8, .8), mode='nearest') for a in range(3)], -1); G = grad(g, X.reshape(-1, 3).astype(F), .4).reshape(X.shape); X = X + G * (1.1 * step(.18, .42, u))[None, :, None]      # (her left half lies over her right)
    roll = np.exp(-(np.arange(nv) / 2.2) ** 2)[:, None, None]; X = X + G * roll * .7; sm = lambda a: gaussian_filter(a, (3, 3), mode='nearest')
    ax, y, z = np.abs(X[..., 0]) / k, X[..., 1] / k, X[..., 2] / k; ar = step(11.5, 18, ax) * step(80, 100, y) * step(-15, -7, z) * step(17, 10, z) * .92; W = np.stack([sm(ar * (X[..., 0] > 0)), sm(ar * (X[..., 0] < 0)), sm(step(98, 80, y) * .8 * (1 - ar))], -1); return np.concatenate([unpose(X, W, J, J0), W], -1)
def mantle(fh, BP, J0, R=146., nu=170, nv=100, frames=110, mass=.42, bend=1.0, hand=(0., 116., 17.), shut=45):
    """the cloak for the street: a half circle of dark wool, its straight edge over the head and down both sides, no pin, no button. Falls twice: open, and with a hand holding it shut at the breast.
    → rows × columns × (open xyz, how much goes with each arm / the hips / the head, the way from open to shut)"""
    f = lowered(BP); J = f.J; k = J['k']; e = np.array(J['eye']); R = R * k; ny = J['neck'][1]
    sk = lambda p: np.where(p[:, 1] < 104 * k, np.hypot(p[:, 0], (p[:, 2] + 1) * 1.05) - (13.5 * k + np.clip(96 * k - p[:, 1], 0, 96 * k) * .155), 50.)
    bk = lambda p: np.linalg.norm((p - v(0, ny - 6, -8.5)) / v(1.5, 1.9, .62), axis=1) * 1. - 6.5 * k                       # (the headcloth's end under it)
    g = lambda p: smin(np.minimum(np.minimum(fh((p - e).astype(F)) - 1.5, f(p) - 2.4), sk(p)), bk(p), 2.)
    s = np.linspace(-1, 1, nu) * R; T = np.maximum(np.sqrt(np.maximum(R * R - s * s, 0)), 16.); t = np.linspace(0, 1, nv)[:, None] * T[None]; ss = np.broadcast_to(s[None], t.shape); rho = np.hypot(ss, t); ph = np.arctan2(t, ss)
    al = np.arcsin(.575); az = np.radians(16) + ph / np.pi * np.radians(328); ap = e + v(0, 19.0, 1.6); X = np.stack([np.sin(az) * rho * np.sin(al), -rho * np.cos(al), np.cos(az) * rho * np.sin(al)], -1) + ap; X[..., 1] = np.maximum(X[..., 1], 5)
    for r in range(nv):
        p = X[r].astype(F)
        for _ in range(4): p += grad(g, p, .3) * np.maximum(.5 - g(p), 0)[:, None]
        X[r] = p
    col = C.solid(g, (-40, 6, -40), (40, 170, 40), 1.6); Y_ = 4.; fl = (np.array([[-200, Y_, -200], [200, Y_, -200], [200, Y_, 200], [-200, Y_, 200]], float), np.array([[3, 2, 1, 0]])); G = C.grid(nu, nv, False); kw = dict(frames=frames, mass=mass, stiff=18, bend=bend, air=1., thick=.4)
    pins = np.zeros((nv, nu)); m = nu // 2; pins[0, m - 2:m + 2] = .6; A = C.drape(None, X.reshape(-1, 3), G, pins.ravel(), [col, fl], **kw).reshape(nv, nu, 3)
    return A
