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
