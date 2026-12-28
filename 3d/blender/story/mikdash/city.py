"""THE LOWER AND THE UPPER TOWN BY NIGHT, seen from the broad stairs: houses of every size, turned as the hill turns, lanes that wind between them, courtyards with their lamps (Sukkah 5:3: there wasn't one that wasn't lit), a doorway open here and there, a sukkah on a roof. Every shape is ours.
build(hill) -> (M, lamps): hill = [n, 3] the places session's roofs, from which the ground is taken. Kinds: home (walls and roofs), yard (what shines by itself), willow (schach), wood"""
import numpy as np
from scipy.spatial import cKDTree
from study import M, MAT
def wave(x, z, s): return np.sin(x * .021 + s) + np.sin(z * .027 + 2.1 * s + .6 * np.sin(x * .013)) + .6 * np.sin((x + z) * .044 + 3.7 * s)
def build(hill, seed=4):
    r = np.random.default_rng(seed); tree = cKDTree(hill[:, [0, 2]]); m = M(); lamps = []; H, YD, SC, WD = MAT['home'], MAT['yard'], MAT['willow'], MAT['wood']
    def ground(x, z): d, i = tree.query([x, z], 6); w = 1 / (d + 3) ** 2; return float((hill[i, 1] * w).sum() / w.sum()) - 6.4
    P = []; grid = {}          # places for houses, none nearer than its own size
    for _ in range(26000):
        x, z = r.uniform(-400, 90), r.uniform(135, 560)
        if x > -84 and z < 335 or np.hypot(x + 8, z - 253) < 70: continue
        u, v = x + 15 * wave(x, z, .4), z + 15 * wave(x, z, 2.2)
        if abs((u / 47) % 1 - .5) < .055 or abs((v / 38) % 1 - .5) < .060: continue          # (a lane)
        q = 7.2 + 2.6 * r.random(); c = (int(x // 11), int(z // 11))
        if any(np.hypot(x - a, z - b) < (q + p) / 2 * 1.04 for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b, p in grid.get((c[0] + i, c[1] + j), ())): continue
        grid.setdefault(c, []).append((x, z, q)); P.append((x, z, q))
    for x, z, q in P:
        near = np.hypot(x + 8, z - 253) < 230; th = .55 * wave(x, z, 1.3) + r.normal(0, .10); to = np.array([-8 - x, 253 - z]); qs = [th + np.pi / 2 * k for k in range(4)]; th = max(qs, key=lambda t: -np.sin(t) * to[0] + np.cos(t) * to[1]) if r.random() < .62 else qs[r.integers(0, 4)]; c, s = np.cos(th), np.sin(th);          # (more than half have their court on the side one looks from)
        y0 = ground(x, z); hs = float(np.clip(r.normal(4.1, 1.1), 2.6, 7.6)); w, d = q * r.uniform(.78, 1.15), q * r.uniform(.55, .85); sd = r.random()
        at = lambda a, y, b: np.array([x + a * c - b * s, y0 + y, z + a * s + b * c]); vec = lambda a, y, b: np.array([a * c - b * s, y, a * s + b * c])
        def box(a0, a1, h0, h1, b0, b1, mat=H, top=None, sd_=sd, low=2.2):
            for o, e in (((a0, b1), (a1 - a0, 0)), ((a1, b1), (0, b0 - b1)), ((a1, b0), (a0 - a1, 0)), ((a0, b0), (0, b1 - b0))): L = abs(e[0]) + abs(e[1]); m.quad(at(o[0], h0 - (low if h0 == 0 else 0), o[1]), vec(e[0], 0, e[1]), (0, h1 - h0 + (low if h0 == 0 else 0), 0), mat, 4.5 if near else 9., (0, h0), sd_)
            m.quad(at(a0, h1, b1), vec(a1 - a0, 0, 0), vec(0, 0, b0 - b1), top or mat, 5. if near else 9., (0, 9), sd_)
        yard = r.random() < .80; b0 = -d / 2 + (d * .30 if yard else 0); box(-w / 2, w / 2, 0, hs, b0 - d * .55, b0 + d * .10 if yard else d / 2)
        if r.random() < .42: a = r.uniform(-w * .3, w * .1); box(a, a + w * r.uniform(.3, .5), hs, hs + r.uniform(2.2, 3.2), b0 - d * .5, b0 - d * .02, sd_=(sd + .3) % 1)
        if yard:          # its court: a wall round it as high as a man and more, one lamp
            e = b0 + d * .10; f = e + d * r.uniform(.55, .85); hw = r.uniform(1.2, 2.3)
            for o, g in (((-w / 2, f), (w, 0)), ((w / 2, f), (0, e - f)), ((-w / 2, e), (0, f - e))): m.quad(at(o[0], -2, o[1]), vec(g[0], 0, g[1]), (0, hw + 2, 0), H, 4.5 if near else 9., (0, 0), (sd + .55) % 1)
            u = np.array([[-w / 2, f], [w / 2, f], [w / 2, e], [-w / 2, e]]); k = np.array([r.uniform(-w * .25, w * .25), (e + f) / 2 + r.uniform(-.6, .6)]); pw = r.uniform(.45, 1.3) * (1. if r.random() < .86 else 1.9); m.add([at(a, .05, b) for a, b in u], (0, 1, 0), (u - k) * .8, (YD, .15 + .7 * min(pw / 1.6, 1.)), [[0, 1, 2], [0, 2, 3]]); lamps.append([*at(k[0], 1.7, k[1]), pw])
            if r.random() < .5: a = r.uniform(-w * .3, w * .2); m.quad(at(a, 0, e + .06), vec(1.0, 0, 0), (0, 2.0, 0), YD, 5, (-.5, -.6), .55 + .4 * r.random())
        elif r.random() < .35: a = r.uniform(-w * .3, w * .2); m.quad(at(a, 0, d / 2 + .06), vec(1.0, 0, 0), (0, 2.0, 0), YD, 5, (-.5, -.6), .5 + .4 * r.random()); lamps.append([*at(a + .5, 1.2, d / 2 + 1.2), .35])
        if r.random() < .20:          # a sukkah on the roof, lit from inside
            a, b, g = r.uniform(-w * .35, w * .05), b0 - d * .45, r.uniform(2., 2.8); box(a, a + g, hs, hs + 1.9, b, b + g * .8, WD, SC, .5); m.quad(at(a + .3, hs + .1, b + g * .8 + .05), vec(g - .6, 0, 0), (0, 1.5, 0), YD, 5, (-.8, -.7), .8); lamps.append([*at(a + g / 2, hs + 1., b + g), .4])
    return m, np.array(lamps)
def light(P, N, lamps, k=7):
    """what the nearest lamps throw on each corner (no shadow: the walls between are counted by which way a corner looks)"""
    d, i = cKDTree(lamps[:, :3]).query(P, k); q = lamps[i, :3] - P[:, None]; l = np.linalg.norm(q, axis=2) + 1e-6; g = (q / l[..., None] * N[:, None]).sum(2); return (lamps[i, 3] * np.clip(.10 + .90 * g, .01, 1) / (.12 + .115 * l * l)).sum(1)
