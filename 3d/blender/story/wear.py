"""Clothes. Each piece is a sheet of rows and columns, X[row, column], in cm, in the pose the body is cut in."""
import numpy as np
from sdf import *
import body as B, cloth as C, head as H
TAU = 2 * np.pi

def onbody(f, y, th, off, zc=0.0):
    """a ring round the body at height(s) y, `off` cm away from it; th 0 = front"""
    y, th = np.broadcast_arrays(np.asarray(y, F), np.asarray(th, F)); sh = y.shape; o = np.stack([0 * y.ravel(), y.ravel(), 0 * y.ravel() + zc], -1).astype(F); d = np.stack([np.sin(th.ravel()), 0 * th.ravel(), np.cos(th.ravel())], -1).astype(F)
    t = np.full(len(o), 1., F)
    for _ in range(60): t += -f(o + d * t[:, None]) * .8
    return (o + d * (t + np.broadcast_to(np.asarray(off, F), sh).ravel())[:, None]).reshape(sh + (3,))

def bodice(f, k, nu=128, nv=70, neck=127.0, waist=101.0, off=.9):
    th = np.linspace(0, TAU, nu, endpoint=False); s = np.linspace(0, 1, nv)[:, None]
    top = (neck + 4.6 * (1 - np.cos(th)) / 2 + 2.4 * np.abs(np.sin(th)) ** 3) * k; y = top + (waist * k - top) * s; X = onbody(f, y, th[None], off, -1.2)
    return X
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
    col = C.solid(f, (-34, 0, -20), (34, 128, 22), 1.6); fl = (np.array([[-200, 0, -200], [200, 0, -200], [200, 0, 200], [-200, 0, 200]], float) + [0, .4, 0], np.array([[3, 2, 1, 0]]))
    X = C.drape(rest.reshape(-1, 3), start.reshape(-1, 3), C.grid(nu, nv, True), pins.ravel(), [col, fl], frames=frames, mass=mass, stiff=22, bend=bend)
    return X.reshape(nv, nu, 3)
def veil(fh, fb, J, nu=120, nv=110, wide=92., long=78., front=6.4, frames=70, mass=.18, bend=.25, seed=2):
    """a cloth laid over the head, held at the hairline"""
    e = np.array(J['eye']); f = lambda p: np.minimum(fh(p - v(*e)) - .5, fb(p) - 1.6); s = np.linspace(-.5, .5, nu) * wide; t = np.linspace(0, 1, nv) * long; R = 9.2; q = np.pi * R / 2
    x = np.where(np.abs(s) < q, R * np.sin(s / R), np.sign(s) * (R + .16 * (np.abs(s) - q))); y = np.where(np.abs(s) < q, R * np.cos(s / R) + 4, 4 - (np.abs(s) - q) * .985) + e[1] - 1.0
    X = np.stack([np.repeat(x[None], nv, 0), np.repeat(y[None], nv, 0), front + e[2] - np.repeat(t[:, None], nu, 1)], -1); X[:, :, 2] -= (np.abs(s) / 9.) [None] ** 1.2 * .9
    pins = np.zeros((nv, nu)); on = np.abs(s) < 11.; pins[0, on] = 1
    # the held edge lies on the forehead
    fx = lambda p: fh(p - v(*e)) - .45
    p0 = X[0, on].astype(F); g = p0.copy()
    for _ in range(40): g -= grad(fx, g, .05) * fx(g)[:, None] * .8
    X[0, on] = g; col = C.solid(f, (-34, 100, -20), (34, 164, 20), .9)
    X = C.drape(None, X.reshape(-1, 3), C.grid(nu, nv, False), pins.ravel(), [col], frames=frames, mass=mass, stiff=14, bend=bend, air=2.0, thick=.3); return X.reshape(nv, nu, 3)
