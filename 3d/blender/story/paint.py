"""The painter. Pictures are made of dabs: each dab takes ONE colour and ONE direction of surface from the spot under its middle, so
light breaks from stroke to stroke as it does on canvas (or, with hard edges, from cut to cut as on carved wood)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, rotate, zoom, map_coordinates

def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def noise(h, w, cell, rng, wrap=False, octaves=3):
    """soft clouds, −1…1"""
    out = np.zeros((h, w), np.float32); a = 1.0; tot = 0
    for o in range(octaves):
        c = max(2, cell / 2 ** o); gh, gw = int(np.ceil(h / c)) + 3, int(np.ceil(w / c)) + (0 if wrap else 3); g = rng.standard_normal((gh, gw)).astype(np.float32); y, x = np.meshgrid(np.arange(h) / c, np.arange(w) / c * (gw * c / w if wrap else 1), indexing='ij')
        out += a * map_coordinates(g, [y, x], order=1, mode='grid-wrap' if wrap else 'nearest'); tot += a * a; a *= .5
    return out / np.sqrt(tot) * 1.2
_bank = {}
def brush(kind, n, ar, seed=0):
    """a set of dab shapes `n` px long: [angle][variant] → alpha"""
    key = (kind, n, ar)
    if key in _bank: return _bank[key]
    rng = np.random.default_rng(seed + n); A = 24; V = 5; S = n | 1; y, x = np.meshgrid(np.linspace(-1, 1, S), np.linspace(-1, 1, S), indexing='ij'); out = []
    var = []
    for q in range(V):
        if kind == 'brush':
            br = gaussian_filter(rng.standard_normal(S), .6)[:, None] * .5; e = (np.abs(x) ** 3 + np.abs(y * ar) ** 3) ** (1 / 3); m = np.clip((1 - e) * 4 + br * (.6 + x * .8), 0, 1) * np.clip(1.15 - .45 * (x + 1) + br, .15, 1)
        else:                                                # a chisel's cut: a crisp long scoop
            sk = rng.uniform(-.25, .25); e = np.maximum(np.abs(x + sk * y * ar) ** 2.2 * .9, np.abs(y * ar) * (1 + .25 * x * rng.choice([-1, 1]))); m = np.clip((1 - e) * S * .35, 0, 1)
        var.append(m.astype(np.float32))
    for a in range(A): out.append([np.clip(rotate(m, -a * 180 / A, reshape=False, order=1), 0, 1) for m in var])
    _bank[key] = out; return out
def dabs(T, flow, rng, size, ar=2.6, kind='brush', cover=2.2, wobble=.25, out=None, wrap=False, jitter=None, alpha=.95, where=None):
    """paint target T (h, w, c) with dabs `size` px long lying along `flow` (radians, picture space)"""
    h, w = T.shape[:2]; out = T.copy() if out is None else out; B = brush(kind, size, ar); A = len(B); n = int(h * w / (size * size / ar) * cover); r = size // 2
    ys, xs = rng.integers(0, h, n), rng.integers(0, w, n); an = flow[ys, xs] + rng.normal(0, wobble, n); vi = rng.integers(0, len(B[0]), n); J = None if jitter is None else rng.normal(0, 1, (n, T.shape[2])) * jitter
    if where is not None: k = rng.random(n) < where[ys, xs]; ys, xs, an, vi = ys[k], xs[k], an[k], vi[k]; J = J[k] if J is not None else None
    if wrap: out = np.concatenate([out[:, -r - 1:], out, out[:, :r + 1]], 1)
    ox = r + 1 if wrap else 0; W = out.shape[1]
    for i in range(len(ys)):
        m = B[int(np.round(an[i] / np.pi * A)) % A][vi[i]]; y, x = ys[i] - r, xs[i] - r + ox; y0, x0, y1, x1 = max(0, y), max(0, x), min(h, y + m.shape[0]), min(W, x + m.shape[1]); a = m[y0 - y:y1 - y, x0 - x:x1 - x, None] * alpha; c = T[ys[i], xs[i]]
        if J is not None: c = c + J[i]
        s = out[y0:y1, x0:x1]; s += (c - s) * a
    return out[:, r + 1:-r - 1] if wrap else out
def unit(N): return N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6)
def resize(A, h, w):
    """a picture to another size, soft"""
    y = (np.arange(h) + .5) * A.shape[0] / h - .5; x = (np.arange(w) + .5) * A.shape[1] / w - .5; Y, X = np.meshgrid(y, x, indexing='ij'); A3 = A[..., None] if A.ndim == 2 else A
    o = np.stack([map_coordinates(A3[..., c], [Y, X], order=1, mode='nearest') for c in range(A3.shape[2])], -1); return o[..., 0] if A.ndim == 2 else o
def gridnormals(X, closed):
    dv = np.gradient(X, axis=0); du = (np.roll(X, -1, 1) - np.roll(X, 1, 1)) / 2 if closed else np.gradient(X, axis=1); return unit(np.cross(du, dv))
