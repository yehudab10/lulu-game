"""One head, twenty-odd numbers. 0,0,0 = between the ears at the height of the eyes. cm."""
import numpy as np
from sdf import *

BASE = dict(
    skullW=7.15, skullH=7.7, skullD=9.2,          # the skull
    faceW=1.0, jawW=4.15, jawY=-6.6, chinY=-9.9, chinZ=7.75, chinR=1.3, chinW=.8,
    cheekW=4.05, cheekY=-2.5, cheekZ=5.5, cheekR=1.0, fat=1.0, hollow=0.0,
    brow=.35, browY=1.55, socket=1.0,
    eyeX=3.2, eyeY=0.0, eyeZ=7.15, eyeR=1.32,
    noseL=0.0, noseZ=11.15, noseW=.95, bridge=.66, bridgeZ=9.05, tip=.78, hump=0.0,
    lipU=1.15, lipL=1.12, mouthW=2.4, mouthY=-7.15, mouthZ=8.95,
    neckR=4.1, neckBack=-2.4, age=0.0)

def head(P=None, ears=True):
    P = {**BASE, **(P or {})}; g = type('P', (), P)
    age = g.age
    def f(p0):
        p = p0.copy(); p[:, 0] = np.abs(p[:, 0]); x, y, z = p[:, 0], p[:, 1], p[:, 2]
        # ---- skull + the wedge of the face
        d = ell(p, (0, 3.3, -.5), (g.skullW, g.skullH, g.skullD))
        d = smin(d, ell(p, (0, 3.2, 3.2), (6.3 * g.faceW, 6.2, 6.0)), 2.0)                       # forehead
        d = smin(d, ell(p, (0, -4.0, 3.7), (5.25 * g.faceW, 6.2, 5.3)), 2.6)                      # the front of the face
        # ---- jaw
        jaw = cap(p, (g.jawW, g.jawY, 1.2), (g.jawW * .36, g.chinY + .35, g.chinZ - .9), 1.35, 1.25)
        jaw = smin(jaw, cap(p, (g.jawW + .25, -2.2, .8), (g.jawW, g.jawY, 1.2), 1.3, 1.35), 1.2)
        d = smin(d, jaw, 3.0)
        d = smin(d, ell(p, (g.chinW * .55, g.chinY + .15, g.chinZ), (g.chinR * 1.15, g.chinR, g.chinR)), 1.6)
        # ---- cheekbones, cheeks
        d = smin(d, ell(p, (g.cheekW, g.cheekY, g.cheekZ), (1.7 * g.cheekR, 1.35 * g.cheekR, 2.6), rot(8, 36, 10)), 2.6)
        d = smin(d, ell(p, (2.7, -4.3, 6.9), (2.0 * g.fat, 2.5 * g.fat, 1.95 * g.fat)), 2.2)
        d = smin(d, ell(p, (1.7, -3.2, 7.6), (1.5, 2.0, 1.5)), 1.8)                              # beside the nose
        if g.hollow > 0: d = sub(d, ell(p, (5.0, -6.0, 6.0), (1.3, 2.4, 1.6), rot(0, 40, 0)) + .8 - .8 * g.hollow, 2.4)
        # ---- brow + sockets
        d = smin(d, cap(p, (1.1, g.browY - .25, 8.55), (4.6, g.browY + .15, 6.6), .55 + g.brow * .5, .5 + g.brow * .3), 1.3)
        sock = ell(p, (3.2, .05, 9.75), (2.0, 1.15, 1.55 * g.socket), rot(0, 16, -4))
        d = sub(d, sock, 1.5)
        d = sub(d, ell(p, (1.6, -.1, 9.55), (.7, .9, .95), rot(0, 30, 0)), 1.2)              # beside the bridge
        # ---- nose: bridge, tip, wings
        tipY = -4.15 + g.noseL
        nose = cap(p, (0, 1.0, g.bridgeZ - .45), (0, tipY + .35, g.noseZ - .95), g.bridge * .95, g.bridge * 1.2)
        nose = smin(nose, ell(p, (0, (1.0 + tipY) / 2 + .6, g.bridgeZ + .6), (.5, 1.1, .55 + g.hump)), .8)
        nose = smin(nose, ell(p, (.16, tipY + .02, g.noseZ - g.tip), (g.tip * .92, g.tip * .84, g.tip)), .7)
        wing = ell(p, (1.08 * g.noseW, tipY - .22, g.noseZ - 2.0), (.60, .66, 1.15), rot(8, 14, 0))
        nose = smin(nose, wing, .55)
        nose = smin(nose, ell(p, (0, tipY + .1, g.noseZ - 2.2), (1.0, .85, 1.5)), .5)              # body of the nose
        nose = smin(nose, ell(p, (0, tipY - .5, g.noseZ - 1.75), (.36, .42, 1.2)), .5)         # between the nostrils
        d = smin(d, nose, 1.0)
        d = sub(d, ell(p, (.55 * g.noseW, tipY - .78, g.noseZ - 1.55), (.27, .42, .55), rot(20, 14, 0)), .3)     # nostrils
        # ---- the barrel of the mouth, lips
        mY, mZ, mW = g.mouthY, g.mouthZ, g.mouthW
        d = smin(d, ell(p, (0, mY + .15, mZ - 2.2), (3.0, 2.2, 2.75)), 1.5)
        d = sub(d, cap(p, (0, tipY - 1.1, mZ + 1.35), (0, mY + 1.0, mZ + 1.55), .42), .6)        # the groove under the nose
        cz = lambda q: mZ - (q / mW) ** 2 * 1.05                                                  # the lips follow the teeth
        up = ell(p, (.62, mY + .36, mZ + .05), (1.95 * mW / 2.45, .40 * g.lipU, .74), rot(0, 17, -9))
        up = smin(up, ell(p, (0, mY + .30, mZ + .22), (.5, .36 * g.lipU, .60)), .35)
        lo = ell(p, (.45, mY - .44, mZ + .0), (1.62 * mW / 2.45, .46 * g.lipL, .74), rot(0, 13, 8))
        slit = np.abs(y - mY - .03 * np.cos(x * 2.2) + .03 * x * x * .25)
        d = smin(d, up, .42); d = smin(d, lo, .42)
        d = d + .24 * bump(slit, .10) * step(mW - .05, mW - 1.1, x) * step(mZ - 2.4, mZ - 1.0, z)
        d = d + .10 * np.exp(-((x - mW - .1) ** 2 + (y - mY) ** 2) / .16) * step(mZ - 2.6, mZ - 1.4, z)  # corners
        d = sub(d, ell(p, (0, mY - 1.55, mZ + 1.05), (1.7, .42, .8)), .9)                         # under the lower lip
        # ---- lids: the ball pushes them out
        E = (g.eyeX, g.eyeY, g.eyeZ)
        d = smin(d, sphere(p, E, g.eyeR + .17), .55)
        # ---- neck
        n = cap(p, (0, -5.0, -1.4), (0, -17.5, g.neckBack - .9), g.neckR, g.neckR * 1.08)
        n = smin(n, cap(p, (4.7, -4.4, -1.8), (.9, -17.2, 1.2), .8, .7), 1.8)                    # the muscle from ear to collarbone
        n = smin(n, ell(p, (0, -12.2, 1.9), (1.0, 2.0, .9)), 1.6)
        d = smin(d, n, 1.7)
        # ---- years
        if age > 0:
            fold = cap(p, (1.75, -4.5, 9.3), (3.35, -7.6, 7.75), .16, .20); d = sub(d, fold, .5 + .3 * age) if age > .3 else d
            d = d + age * .10 * bump(cap(p, (3.0, -8.4, 7.4), (3.3, -10.0, 6.0), .02), .35)
            d = d + age * .13 * bump(cap(p, (1.9, -1.35, 8.75), (3.9, -1.9, 8.1), .02), .22)     # under the eyes
            for k in (3.0, 3.9, 4.8): d = d + age * .045 * bump(y - k - .12 * np.cos(x * 1.1), .13) * step(4.6, 3.0, x) * step(4, 6, z)
        return d
    f.P = g
    return f

if __name__ == '__main__':
    import sys, time
    t = time.time(); f = head(); clay(f, sys.argv[1], [(0, 0), (35, 0), (90, 0), (30, -25)]); print(time.time() - t)
