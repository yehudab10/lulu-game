"""A hand: palm, four fingers and a thumb that can close round something. Her left one; wrist at 0,0,0, fingers down, thumb to the front, palm to her body (−x). cm."""
import numpy as np
from sdf import *
#            base (x, y, z)        lengths            r0   r2   curl of each joint, spread
FING = dict(index=((.15, -8.6, 2.45), (3.9, 2.4, 2.0), .80, .60, (12, 16, 10), 6), middle=((.32, -9.0, .75), (4.3, 2.7, 2.1), .82, .61, (15, 20, 12), 1), ring=((.18, -8.7, -.95), (4.0, 2.5, 2.1), .78, .58, (19, 24, 14), -4), little=((-.12, -7.9, -2.45), (3.1, 1.9, 1.8), .68, .50, (24, 26, 16), -10))
THUMB = ((-.75, -2.0, 1.9), (4.0, 3.1, 2.6), 1.10, .70)
def bones(k=1.0, curl=1.0):
    B = {}
    for n, (b, L, r0, r2, c, sp) in FING.items():
        a = 0.0; p = np.array(b, float); pts = [p.copy()]
        for l, cc in zip(L, c): a += np.radians(cc * curl); d = np.array([-np.sin(a), -np.cos(a) * np.cos(np.radians(sp)), np.sin(np.radians(sp)) * np.cos(a)]); p = p + d * l; pts.append(p.copy())
        B[n] = np.array(pts) * k
    p = np.array(THUMB[0], float); pts = [p.copy()]
    for d, l in zip(((-.30, -.66, .69), (-.36, -.86, .36), (-.34, -.93, .14)), THUMB[1]): d = np.array(d); p = p + d / np.linalg.norm(d) * l; pts.append(p.copy())
    B['thumb'] = np.array(pts) * k; return B
def hand(k=1.0, slim=1.0, curl=1.0, age=0.0):
    J = bones(1.0, curl)
    def f(p0):
        p = p0 / k; s = slim
        d = ell(p, (.05, -5.2, 0), (1.25 * s, 4.8, 3.35 * s)); d = smin(d, box(p, (.1, -6.0, .05), (1.05 * s, 2.9, 3.15 * s), .95), 1.4)
        d = smin(d, cap(p, (0, 2.5, -.1), (0, -2.2, -.1), 1.95 * s, 2.15 * s), 2.0) if s else d
        d = smax(d, ell(p, (0, -3, 0), (1.75, 16, 9)), 1.0)
        d = smin(d, ell(p, (-.85, -3.4, 1.75), (1.2 * s, 2.5, 1.35 * s), rot(20, 0, 0)), 1.1)                       # ball of the thumb
        d = smin(d, ell(p, (-.75, -4.6, -2.0), (.95 * s, 3.0, 1.15 * s)), 1.1)
        d = sub(d, ell(p, (-1.75, -5.6, .1), (.75, 2.2, 1.3)), 1.1)                                             # the hollow
        for n, (b, L, r0, r2, c, sp) in FING.items():
            q = J[n]; r = np.linspace(r0, r2, 4) * s; g = 1e9 * np.ones(len(p), F)
            root = q[0] + (q[0] - q[1]) * .5; g = cap(p, root, q[0], r[0] * .7, r[0] * .96)
            for i in range(3): g = smin(g, cap(p, q[i], q[i + 1] - (q[i + 1] - q[i]) * (0 if i < 2 else .12), r[i], r[i + 1]), .10)
            for i in (1, 2): g = smin(g, sphere(p, q[i] + np.array([.12, 0, 0]), r[i] * (.80 + .16 * age)), .3)
            g = smin(g, sphere(p, q[0] + np.array([.20, .1, 0]), r[0] * (.72 + .15 * age)), .6)                                 # knuckle
            t = q[3] - q[2]; t /= np.linalg.norm(t); nail = q[3] - t * .35 + np.array([.42, 0, 0]) * r2 / .6
            g = sub(g, box(p, tuple(nail + np.array([.18, 0, 0])), (.16, .48, .36), .1), .1); d = smin(d, g, .42)
        q = J['thumb']; r = np.linspace(THUMB[2], THUMB[3], 4) * s; g = cap(p, q[0], q[1], r[0], r[1] * .95)
        for i in (1, 2): g = smin(g, cap(p, q[i], q[i + 1] - (q[i + 1] - q[i]) * (0 if i < 2 else .1), r[i] * .95, r[i + 1]), .25)
        d = smin(d, g, .9); return d * k
    f.J = bones(k, curl); f.k = k; return f
if __name__ == '__main__':
    import sys; clay(hand(), sys.argv[1], [(90, 0), (-90, 0), (0, 0), (40, 10)], h=24, c=(0, -7, 0), size=(300, 420))
