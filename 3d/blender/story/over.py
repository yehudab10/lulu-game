"""What goes over the clothes: a square shawl folded to a triangle, a cloak drawn up over the head. In its own file, so a change here doesn't let every dress fall again."""
import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d as g1, zoom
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
def mantle(fh, BP, J0, R=146., nu=100, nv=60, frames=80, mass=.42, bend=1.0, hand=(0., 116., 17.), sim=None):
    """the cloak for the street: a half circle of dark wool, its straight edge over the head and down both sides, no pin, no button. Falls twice: open, and with a hand holding it shut at the breast.
    → rows × columns × (open xyz, how much goes with each arm / the hips / the head, the way from open to shut)"""
    f = lowered(BP); J = f.J; k = J['k']; e = np.array(J['eye']); R = R * k; ny = J['neck'][1]
    yk = np.array([0, 40, 70, 96, 112, 124, 130, 134, 140]) * k; aw = np.array([28, 24.5, 24, 24.5, 25, 25, 22.5, 14, 5]) * k; bd = np.array([28, 22.5, 18.5, 15, 14.5, 13.5, 11, 8, 4]) * k              # (one full shape for arms, waist and skirt: cloth lies over a gap, it doesn't crawl into it)
    sk = lambda p: (np.hypot(p[:, 0] / np.interp(p[:, 1], yk, aw), (p[:, 2] + 1) / np.interp(p[:, 1], yk, bd)) - 1) * np.interp(p[:, 1], yk, bd) * .9 + np.maximum(p[:, 1] - 138 * k, 0)
    bk = lambda p: np.linalg.norm((p - v(0, ny - 6, -8.5)) / v(1.5, 1.9, .62), axis=1) * 1. - 6.5 * k                       # (the headcloth's end under it)
    g = lambda p: smin(np.minimum(np.minimum(fh((p - e).astype(F)) - 1.5 + 4 * np.maximum(e[1] - 11 - p[:, 1], 0) + 4 * np.maximum(np.hypot(p[:, 0], p[:, 2] - e[2]) - 14, 0), f(p) - 1.6), sk(p)), bk(p), 2.)
    s = np.linspace(-1, 1, nu) * R; T = np.maximum(np.sqrt(np.maximum(R * R - s * s, 0)), 16.); t = np.linspace(0, 1, nv)[:, None] * T[None]; ss = np.broadcast_to(s[None], t.shape); rho = np.hypot(ss, t); ph = np.arctan2(t, ss)
    al = np.arcsin(.575); az = np.radians(16) + ph / np.pi * np.radians(328); ap = e + v(0, 13.0, 1.6); X = np.stack([np.sin(az) * rho * np.sin(al), -rho * np.cos(al), np.cos(az) * rho * np.sin(al)], -1) + ap; X[..., 1] = np.maximum(X[..., 1], 5)
    # its edge lies on the head, a hand behind the brow, and falls in front of the ears
    hd = lambda p: fh((p - e).astype(F)) - 1.9; w_ = 17.; th = np.clip(s, -w_, w_) / 11.; d = np.stack([np.sin(th), np.cos(th), .16 + 0 * th], -1); d /= np.linalg.norm(d, axis=1)[:, None]; q = e + v(0, .5, 1.5) + d * 11.
    for _ in range(50): q -= d * (hd(q.astype(F)) * .7)[:, None]
    D = q - X[0]; D = np.stack([g1(D[:, a], 2, mode='nearest') for a in range(3)], -1); X += D[None] * (np.exp(-(t / 20.) ** 2) * np.exp(-(np.maximum(np.abs(ss) - w_, 0) / 26.) ** 2))[..., None]
    for r in range(nv):
        p = X[r].astype(F)
        for _ in range(12): p += grad(g, p, .3) * np.maximum(.6 - g(p), 0)[:, None] * .9
        X[r] = p
    col = C.solid(g, (-40, 6, -40), (40, 170, 40), 1.6); Y_ = 4.; fl = (np.array([[-200, Y_, -200], [200, Y_, -200], [200, Y_, 200], [-200, Y_, 200]], float), np.array([[3, 2, 1, 0]])); G = C.grid(nu, nv, False); kw = {**dict(frames=frames, mass=mass, stiff=18, bend=bend, air=1., thick=.4, fric=.6), **(sim or {})}
    pins = np.zeros((nv, nu)); m = nu // 2; pins[0, np.abs(s) < w_ * .8] = 1; A = C.drape(None, X.reshape(-1, 3), G, pins.ravel(), [col, fl], **kw).reshape(nv, nu, 3)
    # ---- the same cloak, a hand holding both edges together at the breast
    B_ = A.copy(); H_ = np.array([0, hand[1] * k, 0.]); zf = _front(g, H_) + 3.2; near = []; W2 = []
    for sg in (1, -1):
        c = int(np.argmin(np.where(sg * s > 0, np.abs(A[0, :, 1] - (hand[1] - 3) * k), 1e9))); d = np.hypot(ss - s[c], t); w = np.exp(-(d / (24 * k)) ** 2) * (sg * ss > 4) * step(127, 121, A[..., 1] / k); W2.append(w); B_ += (np.array([-1.4 * sg, H_[1], zf + .7 * sg]) - A[0, c])[None, None] * w[..., None]; near.append(d < 2.6)
    for r in range(nv):
        p = B_[r].astype(F)
        for _ in range(4): p += grad(g, p, .3) * np.maximum(.5 - g(p), 0)[:, None]
        B_[r] = p
    # (her right arm is under it, bent, the fist at the edge)
    sh_, el_, ha_ = np.array(J['arm']) * [-1, 1, 1], np.array([-23. * k, 104. * k, 3.5]), np.array([-3.6 * k, H_[1] - 1.5, zf - 5.5]); ga = lambda p: np.minimum(g(p), np.minimum(cap(p, sh_, el_, 6.6 * k, 5.8 * k), cap(p, el_, ha_, 5.8 * k, 4.4 * k)) - .6); col2 = C.solid(ga, (-44, 6, -40), (40, 170, 44), 1.6)
    zs = np.linspace(46, -6, 90)
    for i, j in np.argwhere((B_[..., 0] < -1.5) & (B_[..., 0] > -31 * k) & (B_[..., 1] > 88 * k) & (B_[..., 1] < 126 * k) & (A[..., 2] > -3)):      # what's before her lies over the arm, not behind it
        q = np.stack([0 * zs + B_[i, j, 0], 0 * zs + B_[i, j, 1], zs], -1).astype(F); ins = np.nonzero(ga(q) < .7)[0]
        if len(ins): B_[i, j, 2] = max(B_[i, j, 2], zs[ins[0]] + .4)
    for r in range(nv):
        p = B_[r].astype(F)
        for _ in range(12): p += grad(ga, p, .3) * np.maximum(.6 - ga(p), 0)[:, None] * .8
        B_[r] = p
    pins2 = pins.copy(); pins2[near[0] | near[1]] = 1; keep = A[..., 1] > 121.5 * k; keep &= ~(W2[0] + W2[1] > .3); B_[keep] = A[keep]; pins2[keep] = 1;              # (the shoulders keep what lies on them, and the patch with it)
    B_ = C.drape(None, B_.reshape(-1, 3), G, pins2.ravel(), [col2, fl], **{**kw, 'frames': 70}).reshape(nv, nu, 3)
    sm = lambda a, r=1.: np.stack([gaussian_filter(a[..., q], (r, r), mode='nearest') for q in range(3)], -1); A, B_ = sm(A, 1.1), sm(B_, 1.1); up = lambda a: np.stack([zoom(a[..., q], 1.6, order=3, mode='nearest', grid_mode=False) for q in range(3)], -1); A, B_ = up(A), up(B_)          # (a coarse cloth falls in big folds; the fine one is drawn from it)
    ax, y, z = np.abs(A[..., 0]) / k, A[..., 1] / k, A[..., 2] / k; ws = lambda a: gaussian_filter(a, (4, 4), mode='nearest'); ar = 0 * ax; hw = step(134, 146, y); W = np.stack([ws(ar * (A[..., 0] > 0)), ws(ar * (A[..., 0] < 0)), 0 * ax, ws(hw)], -1); P0 = np.array([-15.5 * k, 124.5 * k, 8.]); pd = np.linalg.norm(A - P0, axis=-1)[..., None]
    a_, b_ = unpose(A, W, J, J0), unpose(B_, W, J, J0); return np.concatenate([a_, W, b_ - a_, pd], -1)
def _front(g, c):
    """how far ahead of c the clothes end"""
    z = np.linspace(0, 40, 200); q = np.stack([0 * z + c[0], 0 * z + c[1], z], -1).astype(F); d = g(q); i = np.nonzero(d < 0)[0]; return z[i[-1]] if len(i) else 10.
def patch(M_, r=4.3, n=9):
    """the round piece of red wool, sewn on her right shoulder: cut out of the cloak's own sheet, so it lies on it and moves with it. → rows × columns × (xyz, way to shut), and where on the cloak each point is"""
    from scipy.ndimage import map_coordinates
    nv, nu = M_.shape[:2]; i, j = np.unravel_index(np.argmin(M_[..., 10]), (nv, nu)); O_ = M_[..., :3]; dv = np.linalg.norm(O_[i + 1, j] - O_[i - 1, j]) / 2; du = np.linalg.norm(O_[i, j + 1] - O_[i, j - 1]) / 2; a, b = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); x = a * np.sqrt(1 - b * b / 2) * r; y = b * np.sqrt(1 - a * a / 2) * r; wb = 1 + .022 * np.sin(3 * np.arctan2(y, x) + 1) + .016 * np.sin(5 * np.arctan2(y, x)); x, y = x * wb, y * wb; ii, jj = i + y / dv, j + x / du
    A_ = np.stack([gaussian_filter(M_[..., q], (2.2, 1.6), mode='nearest') for q in range(10)], -1); at = lambda A: np.stack([map_coordinates(A[..., q], [ii, jj], order=1, mode='nearest') for q in range(3)], -1); P, Q = at(A_[..., :3]), at(A_[..., :3] + A_[..., 7:10]); out = []
    for X in (P, Q): nn = np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0)); nn /= np.linalg.norm(nn, axis=-1)[..., None] + 1e-9; nn *= np.sign((nn.mean((0, 1)) * (X.mean((0, 1)) * [1, 0, 1])).sum()); out.append(X + nn * 1.0)
    return np.concatenate([out[0], out[1] - out[0]], -1), np.stack([jj / (nu - 1), ii / (nv - 1)], -1)
def bands(fh, J, sag=4.2, thick=1.05, front=33., back=150., nu=60, nv=66):
    """hair parted in the middle: each half goes down from the parting, in a soft wave over the ear, back to where the braid begins (Castile about 1490: facts/3-spain.md). Her left half. rows = along the hair, columns = from the brow to the crown"""
    e = np.array(J['eye']); K = np.array([0, -4.6, -7.6]); ph = np.radians(np.linspace(front, back, nu)); al = np.linspace(.02, np.pi * .985, nv); fz = 1 - np.linspace(0, 1, nu); rad = np.stack([0 * ph, np.sin(ph), np.cos(ph)], -1); f0 = fh; fh = lambda p: np.maximum(f0(p), (np.sqrt((p[:, 0] / 9.6) ** 2 + ((p[:, 1] - 1.5) / 13.5) ** 2 + ((p[:, 2] + .3) / 12.) ** 2) - 1) * 8); hit = lambda o, d: _out(fh, o, d)
    rm = hit(np.tile(K + [0, 1.2, 1.2], (nu, 1)), rad); M_ = K + rad * (rm[:, None] * .5); X = np.zeros((nv, nu, 3))
    for i, a in enumerate(al):
        d = np.cos(a) * rad + np.sin(a) * np.array([1., 0, 0]); d /= np.linalg.norm(d, axis=1)[:, None]; r = hit(M_, d); up = np.sin(a) ** 1.3; t = (.52 - .34 * fz ** 6) + thick * up * np.sin(np.clip((1 - fz) * 1.35 + .10, 0, 1) * np.pi) + .10 * np.sin(np.arange(nu) * .9 + 2 * np.sin(a * 2)); X[i] = M_ + d * (r + t)[:, None]; X[i, :, 1] -= sag * np.sin(a) ** 2 * fz ** 1.4; X[i, :, 2] -= .5 * sag * np.sin(a) ** 2 * fz ** 2 * (np.cos(a) < 0)
    kb = hit((K + [0, .6, 2.])[None], np.array([[0, -.12, -.99]]))[0]; kp = K + [0, .6, 2.] + np.array([0, -.12, -.99]) * (kb + .7) + np.stack([.35 + .9 * np.linspace(0, 1, nu), .9 - 2.2 * fz, 0 * fz], -1); q = step(.50, .93, al / np.pi)[:, None, None]; X = X * (1 - q) + kp[None] * q
    X = np.stack([gaussian_filter(X[..., q], (1.6, 1.6), mode='nearest') for q in range(3)], -1); X[..., 0] = np.maximum(X[..., 0], .03)
    for _ in range(6): p = X.reshape(-1, 3).astype(F); g = fh(p); X += (grad(fh, p, .1) * np.maximum(.20 - g, 0)[:, None]).reshape(X.shape)
    X[:4, :, 0] *= np.array([.12, .45, .75, .93])[:, None]; return X + e
def _out(f, o, d):
    """how far from o along d the surface is"""
    s = np.linspace(0, 16, 90); P = (o[:, None] + d[:, None] * s[None, :, None]).reshape(-1, 3).astype(F); v_ = f(P).reshape(len(o), -1); i = np.clip(v_.shape[1] - np.argmax(v_[:, ::-1] <= 0, 1), 1, v_.shape[1] - 1); a, b = v_[np.arange(len(o)), i - 1], v_[np.arange(len(o)), i]; return np.where((v_ <= 0).any(1), s[i - 1] + (s[i] - s[i - 1]) * np.clip(-a / (b - a + 1e-6), 0, 1), .2)
def gown(BP, J0, reach=50., open_=10.5, long=46., quarter=25., waist=104., nv=40, frames=90, mass=.36, bend=.5):
    """the upper half of the oldest dress there is (facts/1-egypt-town.md, 3): ONE wide piece of linen, folded at the shoulders, a hole for the head, sewn down both sides to where the arms come out; the sash holds it. It falls as that one piece.
    rows go out from the hole for the head; columns run round it, beginning at the back. → rows × columns × (xyz, how far out along the arm, how far down from the fold)"""
    import body as B, wear as W
    f = B.body(BP); fna = B.body(BP, arms=False); J = f.J; k = J['k']; g = lambda p: f(p) - .7; n1, n2, n3 = 15, 15, 12; H_ = n1 + 2 * n2 + n3 + n1; nu = 2 * H_
    reach = reach - 15.5 + J['arm'][0] / k          # (as far past the elbow on wide shoulders as on narrow ones)
    q = np.linspace(0, 1, n2 + 1)[:, None]; seam = np.array([reach, open_]) * (1 - q) ** 2 + np.array([quarter * 1.02, open_ + 4.5]) * 2 * q * (1 - q) + np.array([quarter, long]) * q * q          # from the opening for the arm in to her side, then down
    a = np.concatenate([np.stack([np.linspace(0, quarter, n1, endpoint=False), 0 * np.arange(n1) - long], -1), seam[::-1][:-1] * [1, -1], np.stack([0 * np.arange(n3) + reach, np.linspace(-open_, open_, n3, endpoint=False)], -1), seam[:-1], np.stack([np.linspace(quarter, 0, n1 + 1), 0 * np.arange(n1 + 1) + long], -1)])       # back middle … front middle
    out = np.concatenate([a[:-1], (a * [-1, 1])[::-1][:-1]]) * k; ph = np.arange(nu) / nu * 2 * np.pi; hole = np.stack([np.sin(ph) * 7.8, np.where(np.cos(ph) > 0, -3.0, 7.0) * np.abs(np.cos(ph))], -1) * k; s = (np.arange(nv) / (nv - 1))[:, None, None]; Q = hole[None] + (out - hole)[None] * s                      # flat on the table
    ax, y = np.abs(Q[..., 0]) / k, Q[..., 1] / k; A, E = np.array(J['arm']) / k, np.array(J['elbow']) / k; sh = A[0] + .1; d = (E - A) / np.linalg.norm(E - A); t = np.maximum(ax - sh, 0)[..., None]; top = np.stack([np.minimum(ax, sh), 138.6 - 2.2 * np.minimum(ax / sh, 1) ** 2, 0 * ax - .8], -1) + d * t; zm = 15.5 + (8.5 - 15.5) * step(16, 30, ax); zo = zm * (1 - np.exp(-np.abs(y) / zm * 1.1)); X = top + np.stack([0 * ax, -np.sqrt(np.maximum(y * y - zo * zo * .8, 0)), np.sign(y) * zo], -1); X[..., 0] *= np.sign(Q[..., 0] + 1e-9); X *= k
    ring = W.onbody(fna, waist * k, None, 1.0, -1.2) if False else None; an = np.where(np.arange(nu) <= H_, 0., 0.); j = np.arange(nu); q4 = np.where(j < n1 + 1, j / n1 * .5, np.where(np.abs(j - H_) <= n1, 1 + (j - H_) / n1 * .5, np.where(j >= nu - n1, 2 - (nu - j) / n1 * .5, -1))); on = q4 >= 0; th = np.pi + q4 * np.pi                        # the angle at the waist: back, her left, front, her right
    th = np.where(on, np.pi - q4 * np.pi, 0); P = W.onbody(fna, waist * k, th, 1.3, -1.2); goal = np.where(on[:, None], P, X[-1]); dl = goal - X[-1]; X = X + dl[None] * step(.45, 1, s)
    for r in range(nv):
        if r == nv - 1: break
        p = X[r].astype(F)
        for _ in range(5): p += grad(g, p, .3) * np.maximum((.2 if r == 0 else .8) - g(p), 0)[:, None]
        X[r] = p
    X[0] = _lay(lambda p: f(p) - .8, X[0]); pin = np.zeros((nv, nu)); pin[0] = 1; pin[-1, on] = 1
    ids = np.arange(nv * nu).reshape(nv, nu); last = ids[-1].copy()                                                                                                # the two side seams: front and back share their corners
    for i in range(n1, n1 + n2 + 1): last[H_ - i] = last[i]; last[(nu - (H_ - i)) % nu] = last[nu - i]
    ids[-1] = last; u, inv = np.unique(ids, return_inverse=True); inv = inv.reshape(nv, nu); quads = np.stack([inv[:-1], np.roll(inv, -1, 1)[:-1], np.roll(inv, -1, 1)[1:], inv[1:]], -1).reshape(-1, 4)
    start = X.reshape(-1, 3)[u]; flat = np.stack([Q[..., 0], -np.abs(Q[..., 1]), .4 * np.sign(Q[..., 1])], -1).reshape(-1, 3)[u] + [0, 138 * k, 0]; col = C.solid(g, (-64, 60, -26), (64, 146, 28), 1.3)
    R = C.drape(flat, start, quads, pin.ravel()[u], [col], frames=frames, mass=mass, stiff=14, bend=bend, air=1.2, thick=.4, fromstart=True)[inv]
    R = np.stack([gaussian_filter(R[..., a_], (.7, .7), mode=('nearest', 'wrap')) for a_ in range(3)], -1); return np.concatenate([R, (Q / k)], -1)
def tie(fhs, J, front=5.4, back=-1.6, tall=1.7, off=1.15, nu=96, nv=9, over=None):
    """a narrow strip of the same linen over the kerchief: straight across the brow and round the head, a little lower behind, where it's knotted. over = the kerchief it lies on (its corners in rows)"""
    e = np.array(J['eye']); th = np.linspace(0, 2 * np.pi, nu, endpoint=False) + np.pi; s = np.linspace(0, 1, nv)[:, None]; c = np.cos(th)[None]; mid = np.where(c > 0, front - .5 + .5 * c ** 2, (front - .5) + (back - front + .5) * step(0, .95, -c)); w = tall * (1 + .10 * np.sin(5 * th + 1)[None]) * (1 - .25 * step(.6, 1, -c)); y = mid + (.5 - s) * w; o = np.stack([0 * y, y, 0 * y - 1.0], -1).reshape(-1, 3).astype(F); d = np.stack([np.sin(th) + 0 * y, 0 * y, np.cos(th) + 0 * y], -1).reshape(-1, 3).astype(F); t = np.full(len(o), 4., F)
    for _ in range(60): t += -fhs((o + d * t[:, None]).astype(F)) * .8
    t = t.reshape(nv, nu); t = gaussian_filter(t, (.5, 2.5), mode=('nearest', 'wrap')); t = t + off
    if over is not None:                                                         # it lies on the kerchief all round, never in it
        from mathutils.bvhtree import BVHTree; from mathutils import Vector; r_, c_ = over.shape[:2]; bv = BVHTree.FromPolygons((over.reshape(-1, 3) - e).tolist(), C.grid(c_, r_, False).tolist()); h = [bv.ray_cast(Vector((a + b * 30).tolist()), Vector((-b).tolist()), 30.)[3] for a, b in zip(o, d)]; h = np.array([30 - q if q is not None else 0 for q in h]).reshape(nv, nu); t = np.maximum(t, h + .22); t = np.maximum(gaussian_filter(t, (1.2, 2.5), mode=('nearest', 'wrap')), h + .12)
    t = t + .30 * np.sin(s * np.pi) + .10 * np.sin(s * 11 + 2 * np.sin(2 * th)[None]) + .55 * np.exp(-((c + 1) / .012) ** 2) * np.sin(s * np.pi); return (o.reshape(nv, nu, 3) + d.reshape(nv, nu, 3) * t[..., None]) + e
def swaddle(BP, J0, nu=96, nv=72):
    """a baby wound in linen, a long strip going round and round; behind the head the cloth stands up like a collar"""
    k = J0['k']; top = J0['neck'][1] + 5.7; th = np.linspace(0, 2 * np.pi, nu, endpoint=False) + np.pi; s = np.linspace(0, 1, nv)[:, None]; c, z = np.cos(th)[None], np.sin(th)[None]; back = step(.35, -.85, c); y = top + back * .4 - s * (top + back * .4 - 1.5); q = (top - y) / (top - 1.5); rx = np.interp(q, [-.12, 0, .12, .3, .55, .8, .93, 1], [5.6, 5.3, 7.0, 8.0, 7.6, 5.6, 4.3, .4]); rz = np.interp(q, [-.12, 0, .12, .3, .55, .8, .93, 1], [6.4, 6.0, 6.3, 6.8, 6.6, 5.0, 3.9, .4])
    w = (y / 5.6 + th[None] / (2 * np.pi) * 1.0 + .10 * np.sin(2 * th[None] + 1)) % 1; band = .55 * step(0, .16, w) * step(1.0, .55, w) * step(-.02, .10, q) * step(1.0, .93, q); f = 1 + (band + .10 * np.sin(9 * th[None] + y * .8)) / 7.; return np.stack([z * rx * f, y, c * rz * f - .6 + 1.5 * step(.22, .0, q)], -1)
def _headrays(fhs, lo, nu, nv, side=0.):
    th = np.linspace(0, 2 * np.pi, nu, endpoint=False)[None] + np.pi; s = np.linspace(0, 1, nv)[:, None]; c = np.cos(th); low = lo(c) + side * np.sin(th); el = np.radians(89.5 + (low - 89.5) * s); D = np.stack([np.cos(el) * np.sin(th), np.sin(el) + 0 * th, np.cos(el) * np.cos(th)], -1); o = np.array([0, 1.0, -.4]); q = np.full(D[..., 0].size, 3., F)
    for _ in range(60): q += -fhs((o + D.reshape(-1, 3) * q[:, None]).astype(F)) * .8
    q = gaussian_filter(q.reshape(nv, nu), (.8, 1.2), mode=('nearest', 'wrap')); return th, s, c, D, o, q
def lcap(fhs, J, front=33., low=19., behind=9., side=0., bag=.7, roll=.30, seed=1, nu=96, nv=40, off=.34):
    """a small cap of old linen, washed soft (our choice: facts/1-egypt-town.md knows no rule for heads). side: it sits a little over one ear"""
    th, s, c, D, o, q = _headrays(fhs, lambda c: low + np.where(c > 0, (front - low) * c, (low - behind) * c), nu, nv, side); r = np.random.default_rng(seed); a, b, d = r.uniform(0, 6, 3); soft = np.sin(np.clip(s * 1.02, 0, 1) * np.pi) ** .9
    q = q + off - .6 * off * step(.80, .97, s) + bag * soft * (.55 - .45 * c + .22 * np.sin(2 * th + a)) + (.13 * np.sin(5 * th + 6 * s + b) + .09 * np.sin(9 * th - 5 * s + d)) * soft + roll * np.exp(-((s - .945) / .040) ** 2) * (1 + .16 * np.sin(6 * th + a)); return o + D * q[..., None] + np.array(J['eye'])
def wrap(fhs, J, front=31., low=17., behind=6., turns=2.4, bulk=.95, seed=2, nu=120, nv=48):
    """a strip of linen wound round the head, over a crown of the same cloth; its end tucked in"""
    th, s, c, D, o, q = _headrays(fhs, lambda c: low + np.where(c > 0, (front - low) * c, (low - behind) * c), nu, nv); a = np.random.default_rng(seed).uniform(0, 6); z = np.clip((s - .50) / .46, 0, 1); band = np.sin(z * np.pi) ** .55 * (s > .50) * (s < .96); wind = np.abs(np.sin(np.pi * (z * turns + (th - np.pi) / (2 * np.pi) + .10 * np.sin(2 * th + a)))) ** .6
    q = q + .32 + band * bulk * (.52 + .48 * wind) * (1 + .10 * np.sin(3 * th + a)) + (.10 * np.sin(7 * th + 9 * s)) * np.sin(np.clip(s / .5, 0, 1) * np.pi); return o + D * q[..., None] + np.array(J['eye'])
