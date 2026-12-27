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
    neckR=4.1, neckBack=-2.4, age=0.0,
    beard=0.0, beardL=1.0, moust=0.0, hair=0.0, hairline=7.4, hairN=11)          # beard and hair are more clay on the same head; their strands are cut in

def grown(g, x, y, z):
    """where hair and beard grow, 0…1 (x ≥ 0)"""
    h = step(g.hairline - .9, g.hairline + .5, y + .030 * x * x + .9 * step(4, 6.2, x)) * step(1.0, 4, z) + step(4.2, 2.4, z) * step(-3.2, -.8, y + step(1.5, -1.5, z) * 6.2); b = step(-4.4, -7.0, y - .55 * np.maximum(x - 3.0, 0)) * step(-2.0, 1.2, z) * step(-14.0, -11.5, y); near = np.exp(-((x / (g.mouthW * 1.05)) ** 2 + ((y - g.mouthY + .15) / 1.15) ** 2) ** 2); return np.clip(h, 0, 1), np.clip(b, 0, 1), near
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
        if g.hollow > 0: d = sub(d, ell(p, (5.0, -6.0, 6.0), (2.2, 2.6, 2.2), rot(0, 40, 0)) + 1.15 - .75 * g.hollow, 3.4)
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
        n = cap(p, (0, -5.0, -1.4), (0, -24, g.neckBack - 2.0), g.neckR, g.neckR * 1.16)
        n = smin(n, cap(p, (4.7, -4.4, -1.8), (1.2, -19.5, 1.2), .8, .8), 1.8)                    # the muscle from ear to collarbone
        n = smin(n, ell(p, (0, -12.2, 1.9), (1.0, 2.0, .9)), 1.6)
        d = smin(d, n, 1.7)
        # ---- years
        if age > 0:
            fold = cap(p, (1.8, -4.4, 9.2), (3.2, -7.2, 7.8), .02); d = d + age * .17 * bump(fold, .42)
            d = d + age * .10 * bump(cap(p, (3.0, -8.4, 7.4), (3.3, -10.0, 6.0), .02), .35)
            d = d + age * .13 * bump(cap(p, (1.9, -1.35, 8.75), (3.9, -1.9, 8.1), .02), .22)     # under the eyes
            for k, a_ in ((3.0, .8), (3.8, 1.), (4.7, .6)): d = d + age * .032 * a_ * bump(y - k - .16 * np.cos(p0[:, 0] * .9 + k), .15) * step(4.4, 2.0, np.abs(p0[:, 0] - .4 * np.sin(k * 5))) * step(4, 6, z)
        # ---- hair, beard: a mass with grooves that follow how it grows
        if g.hair > 0:
            on = grown(g, x, y, z)[0]; an = np.arctan2(p0[:, 0], z + 1.5); gv = np.sin(an * g.hairN * 1.6 + 1.1 * np.sin(y * .75 + an * 3) + 1.3 * np.sin(an * 5)) * .5 + .5; gv = 1 - (1 - gv) ** 2; d = d - on * g.hair * (.66 + .34 * gv * step(11.2, 8.5, y))
        if g.beard > 0:
            _, on, near = grown(g, x, y, z)
            b = ell(p, (0, g.chinY - .55 * g.beardL, g.chinZ - .35), (3.1, 1.9 + 1.7 * g.beardL, 2.0)); b = smin(b, d - .75 * on, 1.2); gv = np.sin(x * 5.2 + .8 * np.sin(y * 1.3) + y * .5) * .5 + .5; b = b + .16 * gv * on; k_ = np.clip(on * (1 - near), 0, 1); d = d + (np.minimum(b, d) - d) * step(.0, .6, k_) * step(0, 1, g.beard) + 0
        if g.moust > 0:
            t = cap(p, (.25, mY + 1.05, mZ + .15), (mW + .25, mY + .25, mZ - 1.15), .42, .28) + .06 * np.sin(x * 9 + y * 5); d = smin(d, t, .45)
        return d
    f.P = g
    return f

def ear(f):
    """her left ear, sitting on the head f"""
    o = march(f, np.array([[20., -1.3, .1]], F), np.array([[-1., 0, 0]], F), 30, 90, .7)[0]; X = 20. - o; R = rot(0, -24, 0) @ rot(-8, 0, 0); rim = [(-.1, 1.55, .9), (.05, 2.55, .35), (.12, 2.75, -.55), (.18, 2.2, -1.35), (.2, 1.0, -1.65), (.16, -.4, -1.4), (.08, -1.5, -.75)]
    def e(p0):
        p = (p0 - v(X + .25, -1.3, -.15)) @ R; q = p / v(1, 1, 1); d = ell(q, (0, .5, -.35), (.34, 2.5, 1.5)); d = smin(d, ell(q, (.02, -1.95, -.15), (.30, .85, .62)), .5); d = sub(d, ell(q, (.55, -.05, -.05), (.62, 1.15, .78)), .35); d = sub(d, ell(q, (.52, 1.5, -.55), (.42, .95, .6)), .3)
        h = np.full(len(q), 9., F)
        for a, b in zip(rim[:-1], rim[1:]): h = smin(h, cap(q, a, b, .24), .15)
        d = smin(d, h, .16); d = smin(d, ell(q, (.16, -.35, .75), (.26, .5, .3)), .25); d = smin(d, cap(q, (-.7, -.6, .2), (0, 0, 0), .8), .5); return d
    e.X = X; return e
if __name__ == '__main__':
    import sys, time
    t = time.time(); f = head(); clay(f, sys.argv[1], [(0, 0), (35, 0), (90, 0), (30, -25)]); print(time.time() - t)
