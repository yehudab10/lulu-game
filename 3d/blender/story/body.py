"""The body under the clothes, in cm, standing with the arms a little out (the pose the clothes are cut in). Bones: `skeleton(P)`."""
import numpy as np
from sdf import *
WOMAN = dict(tall=162., shoulder=16.0, chest=1.0, bust=1.0, waist=1.0, hips=1.0, limb=1.0, arm=38., belly=0.0, stoop=0.0)

def joints(P=None):
    """where the joints are (her left side; the right one is mirrored)"""
    P = {**WOMAN, **(P or {})}; k = P['tall'] / 162.; a = np.radians(P['arm']); sx = P['shoulder'] * k
    J = dict(hips=(0, 91 * k, -.5), spine=(0, 103 * k, -.8), chest=(0, 116 * k, -1.2), neck=(0, 134.5 * k, -2.2), head=(0, 143.5 * k, -.4), clav=(2.5, 131.5 * k, .5), arm=(sx, 130.5 * k, -1.2))
    d = np.array([np.sin(a), -np.cos(a), .06]); d /= np.linalg.norm(d); e = np.array(J['arm']) + d * 28.5 * k * P.get('reach', 1.); d2 = np.array([np.sin(a) * .93, -np.cos(a), .24]); d2 /= np.linalg.norm(d2); w = e + d2 * 24.5 * k * P.get('reach', 1.)
    J.update(elbow=tuple(e), wrist=tuple(w), hand=tuple(w + d2 * 8.5 * k), leg=(8.6 * k, 86 * k, -.3), knee=(8.8 * k, 46 * k, .6), ankle=(8.6 * k, 8.5 * k, -2.2), toe=(9.6 * k, 2.6 * k, 11.5 * k)); J['k'] = k; J['eye'] = (0, 150.5 * k, 1.6); J['dir2'] = tuple(d2)
    return J

def body(P=None, arms=True, legs=True):
    P = {**WOMAN, **(P or {})}; J = joints(P); k = J['k']; L = P['limb']
    def f(p0):
        p = p0.copy(); p[:, 0] = np.abs(p[:, 0]); s = lambda *a: tuple(np.array(a) * k)
        d = ell(p, s(0, 117.5, -.6), s(12.0 * P['chest'], 15.5, 8.5 * P['chest']))
        d = smin(d, ell(p, s(0, 101, -.3), s(10.4 * P['waist'], 11, 7.9 * P['waist'])), 6)
        d = smin(d, ell(p, s(0, 88.5, -1.0), s(15.2 * P['hips'], 11, 10.2 * P['hips'])), 8)
        if P['belly']: d = smin(d, ell(p, s(0, 100, 4), s(9 * P['belly'], 10, 7 * P['belly'])), 7)
        if P['bust'] > 0: d = smin(d, ell(p, s(3.4, 117.0, 4.0), s(6.8 * P['bust'], 6.2 * P['bust'], 4.3 * P['bust'])), 6)
        d = smin(d, cap(p, s(1, 131.8, -2.4), J['arm'], 3.9 * k, 4.4 * k * L), 6)                 # shoulders
        d = smin(d, ell(p, s(5, 133, -4.0), s(7, 4, 4)), 6)                                        # the slope to the neck
        d = smin(d, cap(p, s(0, 130, -2.6), s(0, 141, -1.8), 4.6 * k), 4)
        if arms:
            a = cap(p, J['arm'], J['elbow'], 4.3 * k * L, 3.5 * k * L); a = smin(a, cap(p, J['elbow'], J['wrist'], 3.6 * k * L, 2.35 * k * L), 1.5); d = smin(d, a, 3)
        if legs:
            l = cap(p, J['leg'], J['knee'], 7.6 * k * L, 5.0 * k * L); l = smin(l, cap(p, J['knee'], J['ankle'], 4.9 * k * L, 3.2 * k * L), 2); l = smin(l, ell(p, tuple(np.array(J['knee']) * v(1, .72, 1) + v(0, 0, -2.4)), s(4.6, 10, 4.4)), 3); d = smin(d, l, 3)
        return d
    f.J = J; f.P = P; return f
