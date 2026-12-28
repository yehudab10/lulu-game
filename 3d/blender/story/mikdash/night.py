"""THE NIGHT OF THE LAMPS (Sukkah 5:1-4; docs/story/facts/night-of-the-lamps.md): the women's court before Nikanor's gate, the four great lampstands with their ladders, the galleries, the fifteen round steps; behind it the House. Each lamp's light is kept apart, so that each can flicker by itself.
python night.py <out dir> [plain|pillars]  -> night_<version>.bin   the same coordinates as study.py; `light` has four numbers here, one for each lampstand"""
import os, sys, json, struct, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import study as st
from study import A, MAT, ALB, rng
from light import bake_lamps
a = A; XF = 93 * a; FL = -10 * a; TOP = -2.5 * a; Z = 67.5 * a; XE = XF + 135 * a; GAL = FL + 10 * a; W_, G, WD, PV = MAT['white'], MAT['gold'], MAT['cedar'], MAT['pave']
LX, LZ, LH = (XF + 40 * a, XF + 92 * a), 29 * a, 50 * a          # (four of them: the number is ours; plain shaft, four arms, never seven)
def bar(m, p, q, r, mat, n=4):
    """a stick from p to q"""
    p, q = np.asarray(p, float), np.asarray(q, float); d = q - p; d /= np.linalg.norm(d); s = np.cross(d, (0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0)); s /= np.linalg.norm(s); t = np.cross(d, s); an = np.arange(n) / n * 2 * np.pi + .785; N = np.cos(an)[:, None] * s + np.sin(an)[:, None] * t; m.add(np.concatenate([p + N * r, q + N * r]), np.concatenate([N, N]), np.stack([np.tile(an, 2) * r, np.repeat([0, np.linalg.norm(q - p)], n)], 1), (mat, rng.random()), [[k, (k + 1) % n, n + (k + 1) % n] for k in range(n)] + [[k, n + (k + 1) % n, n + k] for k in range(n)])
def lampstand(m, x, z):
    prof = [(1.9, 0), (1.9, .22), (1.55, .30), (1.5, .62), (1.15, .75), (.95, 1.3), (.62, 1.9), (.50, 2.3)]; m.turned((x, FL, z), prof, G, 24, -180, 180); h = LH; y = 2.3
    for k in range(4):          # the shaft in four lengths with a round collar between them
        y1 = 2.3 + (h - 5.2) * (k + 1) / 4; r = .46 - .05 * k; m.turned((x, FL, z), [(r, y), (r - .04, y1 - .45), (r + .10, y1 - .38), (r + .19, y1 - .22), (r + .10, y1 - .06), (r - .04, y1)], G, 16, -180, 180); y = y1
    m.turned((x, FL, z), [(.28, y), (.36, y + .5), (.22, y + .9), (.05, y + 1.1)], G, 14, -180, 180)
    for i in range(4):
        an = np.pi / 4 + i * np.pi / 2; d = np.array([np.cos(an), 0, np.sin(an)]); P = [np.array([x, FL + y - .6, z]) + d * R + [0, H, 0] for R, H in ((.2, 0), (.9, -.15), (1.6, .25), (2.0, 1.1), (2.1, 1.9))]
        for p, q in zip(P, P[1:]): bar(m, p, q, .13, G, 6)
        c = np.array([x, FL + h - 1.0, z]) + d * 2.1; m.turned(c, [(.10, -.35), (.22, -.12), (.62, .10), (.92, .48), (1.02, .92), (.98, .98), (.86, .90), (.02, .72)], G, 18, -180, 180)
        # a ladder to each bowl, fifty amos of it
        f = np.array([x, FL, z]) + d * 5.6; t = np.array([c[0], FL + h - .25, c[2]]) + d * 1.05; s = np.cross(d, (0, 1, 0)) * .24
        for g in (1, -1): bar(m, f + s * g, t + s * g, .05, WD, 4)
        L = np.linalg.norm(t - f); [bar(m, f + (t - f) * u - s, f + (t - f) * u + s, .024, WD, 3) for u in np.arange(.4, L, .42) / L]
def build(pillars):
    m = st.build(pillars)
    # the gatehouse of Nikanor from the east, and the wall on both sides of it
    hh = 23 * a
    for sg in (1, -1):
        z0, z1 = sorted((sg * 5 * a, sg * 15 * a)); m.box(XF - 17 * a + 2, XF, FL, hh, z0, z1, W_, 'ens' if sg > 0 else 'ens', .9); z0, z1 = sorted((sg * 15 * a, sg * Z)); m.box(XF - 1.4, XF - .9, FL, 20.5 * a, z0, z1, W_, 'e', 1.2); m.box(XF - 2.2, XF - .55, 20.5 * a, 21.3 * a, z0, z1, W_, 'et', 1.6)
        for q in (6.6, 13.4): m.turned((XF, 0, sg * q * a), [(.62, TOP), (.64, TOP + .2), (.50, TOP + .4), (.46, TOP + .6), (.42, 15.6 * a), (.50, 15.8 * a), (.44, 15.9 * a), (.74, 17.2 * a), (.78, 17.4 * a)], W_, 14, -90, 90)
    m.quad((XF, TOP + 20 * a, 5 * a), (0, 0, -10 * a), (0, hh - TOP - 20 * a, 0), W_, .8)
    for y, o, h in ((17.6 * a, .85, .5), (17.6 * a + .5, .95, .16), (22.0 * a, .5, .3), (22.0 * a + .3, .85, .4)): m.box(XF - 3, XF + o, y, y + h, -15 * a - o * .8, 15 * a + o * .8, W_, 'esntb', 1.2)
    # fifteen round steps, half a threshing floor (Middos 2:5)
    n = 48; an = np.linspace(-np.pi / 2, np.pi / 2, n + 1)
    def ring(r0, r1, y0, y1, N, sd): P = np.concatenate([np.stack([XF + np.cos(an) * r0, 0 * an + y0, np.sin(an) * r0], 1), np.stack([XF + np.cos(an) * r1, 0 * an + y1, np.sin(an) * r1], 1)]); m.add(P, N, np.stack([np.tile(an, 2) * (r0 + r1) / 2, np.repeat([r0 + y0, r1 + y1 + .01], n + 1)], 1), (W_, sd), [[i, i + 1, i + n + 2] for i in range(n)] + [[i, i + n + 2, i + n + 1] for i in range(n)])
    out = np.stack([np.cos(an), 0 * an, np.sin(an)], 1)
    for k in range(15): r = (9 + (k + 1) * .85) * a; y = TOP - k * .5 * a; ring(r, r, y - .5 * a, y, np.concatenate([out, out]), (k * .37) % 1); ring(r - .85 * a if k else 0, r, y, y, (0, 1, 0), (k * .29) % 1)
    # floor, walls, galleries of boards on beams, on three sides (Sukkah 51b; Tosefta 4:1)
    m.quad((XF - 1, FL, Z), (XE - XF + 1, 0, 0), (0, 0, -2 * Z), PV, .85); wt = 15 * a
    for sg in (1, -1): m.quad((XF - 1, FL, -Z) if sg < 0 else (XE, FL, Z), (sg * -1 * (XE - XF + 1), 0, 0) if sg > 0 else (XE - XF + 1, 0, 0), (0, wt - FL, 0), W_, 1.4)
    m.quad((XE, FL, -Z), (0, 0, 2 * Z), (0, wt - FL, 0), W_, 1.6); dp = 3.4
    def gallery(p0, d, L, inn):
        p0, d, inn = (np.asarray(q, float) for q in (p0, d, inn)); u = lambda s, y, o: p0 + d * s + inn * o + [0, y - p0[1], 0]
        for y, N in ((GAL, 1), (GAL - .09, -1)): c = np.cross(d, inn)[1]; q = [u(0, y, 0), u(0, y, dp)]; (m.quad(u(0, y, dp), d * L, -inn * dp, WD, .8, N=(0, N, 0)) if c < 0 else m.quad(u(0, y, 0), d * L, inn * dp, WD, .8, N=(0, N, 0)))
        m.quad(u(0, GAL - .30, dp), d * L, (0, .30, 0), WD, 1., N=inn)
        for s in np.arange(.8, L, 2.1): bar(m, u(s, GAL - .22, 0), u(s, GAL - .22, dp + .25), .11, WD, 4); bar(m, u(s, GAL - 1.9, 0), u(s, GAL - .3, dp * .62), .08, WD, 4)
        for y in (GAL + .98, GAL + .52): bar(m, u(0, y, dp - .08), u(L, y, dp - .08), .045 if y > GAL + .6 else .03, WD, 4)
        for s in np.arange(0, L, 1.05): bar(m, u(s, GAL, dp - .08), u(s, GAL + 1.0, dp - .08), .035, WD, 4)
    gallery((XF + 8 * a, GAL, -Z), (1, 0, 0), XE - XF - 8 * a, (0, 0, 1)); gallery((XF + 8 * a, GAL, Z), (1, 0, 0), XE - XF - 8 * a, (0, 0, -1)); gallery((XE, GAL, -Z), (0, 0, 1), 2 * Z, (-1, 0, 0))
    for x in LX:
        for z in (-LZ, LZ): lampstand(m, x, z)
    return m
if __name__ == '__main__':
    out = sys.argv[1]; ver = sys.argv[2] if len(sys.argv) > 2 else 'pillars'; m = build(ver == 'pillars'); P, N, U, K, T = (np.concatenate(q) for q in (m.P, m.N, m.U, m.K, m.T)); mat = K[:, 0].astype(int); alb = np.array([ALB[i] for i in mat[T[:, 0]]]); lamps = [[x, FL + LH + .9, z, 2.2] for x in LX for z in (-LZ, LZ)]; print(ver, 'triangles', len(T), 'corners', len(P)); t = __import__('time').time()
    L = bake_lamps(P, N, T, alb, lamps, int(os.environ.get('RAYS', 40))) * 400; print('light', round(__import__('time').time() - t, 1), 's', L.mean(0).round(3), L.max(0).round(2)); sun = dict(dir=st.SUN, color=[0, 0, 0], up=[.012, .022, .06], low=[.03, .042, .085])
    buf = [P.astype(np.float32), N.astype(np.float32), U.astype(np.float32), K.astype(np.float32), L.astype(np.float32), T.astype(np.uint32)]; h = json.dumps(dict(n=len(P), t=len(T), sun=sun, mats=MAT, lamps=lamps, floor=FL, gallery=GAL, xf=XF, xe=XE, zz=Z, top=TOP)).encode(); h += b' ' * (-len(h) % 4); open(f'{out}/night_{ver}.bin', 'wb').write(struct.pack('<I', len(h)) + h + b''.join(b.tobytes() for b in buf))
