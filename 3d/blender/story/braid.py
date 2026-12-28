"""ONE BRAID DOWN THE BACK (its own file: a change here must not let everybody's clothes fall again)"""
import numpy as np
from sdf import *
TAU = 2 * np.pi
from scipy.ndimage import gaussian_filter1d as g1
def braid(fh, fb, J, k=1., length=34., r=2.1, nu=36, nv=210, y0=-2.6):
    """locks that come from left and right and meet in the middle, a thread round the end. It begins inside the hair at the back of the head, thin, and lies on the back all the way down"""
    e = np.array(J['eye']); y = np.linspace(e[1] + y0, e[1] + y0 - length, nv); low = np.maximum(e[1] - 8.5 - y, 0) * 3.          # (below the head its shape says nothing any more)
    f = lambda p: np.minimum(fh((p - e).astype(F)) + low, fb(p.astype(F)) - 1.5); z = np.full(nv, -40.); s = np.linspace(0, 1, nv)
    for _ in range(120): z += np.clip(f(np.stack([0 * y, y, z], -1)), -3, 3) * .7
    root = np.exp(-(s * length / 2.2) ** 2); R = r * (1 - .38 * s) * (1 - .25 * root); tie = np.exp(-((s - .88) / .012) ** 2); R = R * (1 - .45 * tie) * np.where(s > .90, 1.05 * np.clip((1 - s) / .10, 0, 1) ** .55, 1); z = g1(z, 14, mode='nearest') - R * .62 + root * 2.6; c = np.stack([.5 * np.sin(s * 3), y, z], -1)
    t = np.linspace(0, TAU, nu, endpoint=False)[None] - np.pi; u = np.abs(t) / np.pi; n = np.concatenate([[0], np.cumsum(length / nv / (1.25 * np.maximum(r * (1 - .38 * s[1:]), .4)))])[:, None]; q = n - 1.0 * u + .5 * (t > 0); q = q - np.floor(q); lobe = (1 - (2 * q - 1) ** 2) ** .6; on = np.clip((.88 - s) / .02, 0, 1)[:, None]
    rr = R[:, None] * (1 - on * .34 * (1 - lobe) - on * .16 * np.exp(-(t / .22) ** 2)); return c[:, None] + np.stack([np.sin(t) * rr * 1.12, 0 * rr, -np.cos(t) * rr * .8], -1)
def over(fh, fb, J, k=1., side=1, length=24., r=1.25, nu=36, nv=210, start=(-4.2, -2.4), x=6.8):
    """a braid that hangs forward over the shoulder: a string of beads falls into place on her, then the braid is laid along it"""
    e = np.array(J['eye']); f = lambda p: np.minimum(fh((p - e).astype(F)) + np.maximum(e[1] - 9. - p[:, 1], 0) * 3., fb(p.astype(F)) - 1.9); gr = lambda p: (lambda g: g / (np.linalg.norm(g, axis=1)[:, None] + 1e-6))(np.stack([f(p + d) - f(p - d) for d in np.eye(3) * .4], -1)); n = 46; seg = length / (n - 1)
    q = np.linspace(12, 0, 60); P0 = np.stack([side * q, 0 * q + e[1] + start[0], 0 * q + e[2] + start[1]], -1); d = f(P0); i = int(np.argmax(d < 0)); p0 = P0[max(i - 1, 0)] - [side * .5, 0, 0]; s = np.linspace(0, 1, n)[:, None]; P = p0 + np.array([side * (x * k - abs(p0[0])), 0, 13. * k]) * np.minimum(s * 2.2, 1) + np.array([0, -1., 0]) * np.maximum(s - .35, 0) * length
    for it in range(560):
        P = P + np.array([0, -.045, -.030 if it > 250 else .0]); P[:, 0] += (side * x * k - P[:, 0]) * .01
        for _ in range(36): D = P[1:] - P[:-1]; L = np.linalg.norm(D, axis=1)[:, None] + 1e-6; c = D * (1 - seg / L) * .5; P[:-1] += c; P[1:] -= c; P[0] = p0
        dd = f(P); m = dd < r * .72; m[:2] = False
        if m.any(): P[m] += gr(P[m]) * (r * .72 - dd[m])[:, None]
    Q = np.stack([np.interp(np.linspace(0, 1, nv), np.linspace(0, 1, n), g1(P[:, c], 1.3, mode='nearest')) for c in range(3)], -1); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = gr(Q); N = np.stack([g1(N[:, c], 8, mode='nearest') for c in range(3)], -1); N -= T * (N * T).sum(1)[:, None]; N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N)
    s = np.linspace(0, 1, nv); R = r * (1 - .34 * s) * (1 - .3 * np.exp(-(s * length / 1.6) ** 2)); tie = np.exp(-((s - .88) / .014) ** 2); R = R * (1 - .45 * tie) * np.where(s > .90, 1.05 * np.clip((1 - s) / .10, 0, 1) ** .55, 1)
    t = np.linspace(0, TAU, nu, endpoint=False)[None] - np.pi; u = np.abs(t) / np.pi; m = np.concatenate([[0], np.cumsum(length / nv / (1.25 * np.maximum(r * (1 - .34 * s[1:]), .4)))])[:, None]; q = m - 1.0 * u + .5 * (t > 0); q = q - np.floor(q); lobe = (1 - (2 * q - 1) ** 2) ** .6; on = np.clip((.88 - s) / .02, 0, 1)[:, None]; rr = R[:, None] * (1 - on * .34 * (1 - lobe) - on * .16 * np.exp(-(t / .22) ** 2))
    return Q[:, None] + N[:, None] * (np.cos(t) * rr * .85)[..., None] + B[:, None] * (np.sin(t) * rr * 1.1)[..., None] * side
