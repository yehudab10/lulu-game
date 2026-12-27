"""Sculpting with formulas. Every shape is "how far is this point from the clay" (a signed distance), so shapes melt into
each other instead of poking through, and a point of a mesh can always be asked for the true surface under it.
Points are float32 arrays (N, 3); x = her left, y = up, z = front. Head and hands are in cm, whole bodies in m."""
import numpy as np
F = np.float32

def v(*a): return np.array(a, F)
def length(p): return np.sqrt(np.einsum('ij,ij->i', p, p))
def sphere(p, c, r): return length(p - v(*c)) - r

def rot(ax=0, ay=0, az=0):
    ax, ay, az = np.radians([ax, ay, az]); cx, sx, cy, sy, cz, sz = np.cos(ax), np.sin(ax), np.cos(ay), np.sin(ay), np.cos(az), np.sin(az)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return (Y @ X @ Z).astype(F)

def ell(p, c, r, R=None):
    """ellipsoid at c with radii r, turned by R"""
    q = p - v(*c)
    if R is not None: q = q @ R
    r = v(*r); k0 = length(q / r); k1 = length(q / (r * r))
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)

def cap(p, a, b, ra, rb=None):
    """a limb from a to b, thickness ra → rb"""
    a, b = v(*a), v(*b); rb = ra if rb is None else rb
    ba = b - a; h = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1)
    return length(p - a - h[:, None] * ba) - (ra + (rb - ra) * h)

def box(p, c, b, r=0.0, R=None):
    q = p - v(*c)
    if R is not None: q = q @ R
    q = np.abs(q) - (v(*b) - r)
    return length(np.maximum(q, 0)) + np.minimum(q.max(1), 0) - r

def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25
def smax(a, b, k): return -smin(-a, -b, k)
def sub(a, b, k): return smax(a, -b, k)
def mix(a, b, t): return a + (b - a) * t
def step(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
def bump(x, w): return np.exp(-(x / w) ** 2)

def grad(f, p, e=0.02):
    """the way out of the clay = the normal"""
    k = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], F); g = np.zeros_like(p)
    for s in k: g += s * f(p + s * e)[:, None]
    return g / np.maximum(length(g), 1e-9)[:, None]

def march(f, o, d, tmax, n=70, k=0.8, eps=0.004, t0=0.0):
    t = np.full(len(o), t0, F); live = np.ones(len(o), bool)
    for _ in range(n):
        i = np.nonzero(live)[0]
        if not len(i): break
        q = f(o[i] + d[i] * t[i, None]); t[i] += q * k
        live[i] = (np.abs(q) > eps) & (t[i] < tmax)
    return t

def clay(f, path, views, size=(330, 420), h=30.0, c=(0, -1, 0), e=0.03):
    """a quick look at the clay from a few sides, no mesh needed. views: [(yaw, pitch)…]"""
    from PIL import Image
    W, H = size; out = []
    for yaw, pitch in views:
        R = rot(pitch, yaw, 0); fw = R @ v(0, 0, -1); rt = R @ v(1, 0, 0); up = R @ v(0, 1, 0)
        x, y = np.meshgrid((np.arange(W) + .5 - W / 2) / H * h, (H / 2 - np.arange(H) - .5) / H * h)
        o = (v(*c) - fw * 30 + x.reshape(-1, 1) * rt + y.reshape(-1, 1) * up).astype(F); d = np.tile(fw, (len(o), 1)).astype(F)
        t = march(f, o, d, 60); hit = t < 59; p = o[hit] + d[hit] * t[hit, None]; n = grad(f, p, e)
        key = R @ (v(-.55, .6, .6) / np.linalg.norm([.55, .6, .6])); rim = R @ (v(.9, .2, -.2) / np.linalg.norm([.9, .2, .2]))
        occ = np.ones(len(p), F)
        for s in (.4, 1., 2.): occ -= np.clip(s - f(p + n * s), 0, None) / s * .28
        sh = np.clip(march(f, p + n * .15, np.tile(key, (len(p), 1)).astype(F), 12, 24, .9, .01) / 9, 0, 1) ** 2
        l = np.clip(n @ key, 0, 1) * (.25 + .75 * sh) * .85 + np.clip(n @ rim, 0, 1) * .18 + (.16 + .1 * (n @ up)) * np.clip(occ, 0, 1)
        img = np.full((W * H, 3), .22, F); img[hit] = (l[:, None] * v(1., .9, .8)) ** (1 / 2.0)
        out.append((np.clip(img, 0, 1).reshape(H, W, 3) * 255).astype(np.uint8))
    Image.fromarray(np.concatenate(out, 1)).save(path)
