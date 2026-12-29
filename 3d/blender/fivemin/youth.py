"""1962: what the young ones have in common. The same faces as today without the years, so each of them says next to which of the old ones it stands, and takes from that file what's still the same
(the coat, the pumps, the glasses, the pencil, the earrings, the cap)."""
import importlib.util, os
from plain import *

def again(name, **have):
    """a second copy of somebody's file, with other bones or another height in it: what's drawn there can be drawn here"""
    q = importlib.util.spec_from_file_location(name + "_then", os.path.join(os.path.dirname(os.path.abspath(__file__)), name + ".py")); m = importlib.util.module_from_spec(q); q.loader.exec_module(m)
    for k, v in have.items(): setattr(m, k, v)
    return m
def curl(m, pts, r, col, w, part="hair", n=7, k=9, twist=0., lit="#ffffff", glow=.0):
    """a curl that hangs: fat, with the strands going round it. r: a list along it"""
    p = bend(pts, k); r = np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(r)), r) * (1 + .07 * np.cos(np.arange(k) * 2.4)); V, T = tube(p, [(a, a) for a in r], n); L = p[:, 1].max() - p[:, 1].min() + 1e-6; c = C(col)
    m.add(V, T, lambda v, q: np.outer(.80 + .26 * S(0, 1, (v[:, 1] - p[:, 1].min()) / L), c) + np.outer(S(.2, 1, q[:, 1] * .5 + q[:, 2] * .5), C(lit)) * glow, w, part, .85, kind=HAIR, s=lambda v: v[:, 1] * 1.1 + np.arctan2(v[:, 0] - p[:, 0].mean(), v[:, 2] - p[:, 2].mean()) * .035)
def hangs(name, a, b, c, more=0.):
    """weights of something that hangs from the head: from a over b to c (the bones name1, name2)"""
    a, b, c = (np.asarray(q, float) for q in (a, b, c)); L1, L2 = np.linalg.norm(b - a), np.linalg.norm(c - b)
    def w(p): t = float((p - a) @ (c - a) / np.linalg.norm(c - a)); k1, k2 = float(S(-.02 + more, .05 + more, t)), float(S(L1 - .03, L1 + .04, t)); return {"head": 1 - k1, name + "1": k1 * (1 - k2), name + "2": k1 * k2}
    return w
def bones(locks): return [q for n, (a, b, _) in locks.items() for q in ((n + "1", "head", tuple(a)), (n + "2", n + "1", tuple(b)))]
def plainlocks(locks): return {n: [np.round(np.asarray(p, float), 4).tolist() for p in q] for n, q in locks.items()}
def round_collar(m, j, col, y, r=(.052, .064, .092, .108), part="all", tip=.35, drop=.024):
    """a white collar with round ends"""
    for g in (1, -1):
        P = [[np.array([math.sin(a) * q * 1.10, h - drop * S(1.3, 0, a) * i / 3, math.cos(a) * q]) for i, (q, h) in enumerate(zip(r, (y + .012, y + .030, y + .006, y - .016)))] for a in (.10, tip, .8, 1.4, 2.0, 2.6, math.pi)]; V, T = grid(P, False); V, T = side(V, T, g); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; m.add(V, T, col, {"chest": .85, "neck": .15}, part, .8)
def flats(m, j, col, hose, bow=None, part="all"):
    """flat shoes, open on top, with a little bow"""
    shoes(m, j, col, "#5a4036", L=.112, W=.042, H=.046, open_=.75, part=part, back=.050, n=14); o_ = np.array(j["foot"]) * [1, 0, 1]; ay = j["foot"][1]
    for s_, g in (("L", 1), ("R", -1)):
        w = {"foot" + s_: 1.}; V, T = tube([o_ + [0, ay + .010, .002], o_ + [0, ay - .022, .010], o_ + [0, .040, .038], o_ + [0, .026, .074]], [(.0245, .0240), (.030, .027), (.022, .030), (.014, .029)], 9, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, hose, w, part, .6, kind=SKINNY)
        if bow is not None:
            for q in (1, -1): V, T = ball(o_ + [q * .012, .047, .070], (.013, .007, .008), 6, 4, rot([0, 1, 0], q * .3)); V, T = side(V, T, g); m.add(V, T, bow, w, part, .5)
def hem_in(m, rows, folds, col, w, part="all", n=26, up=.13):
    """the inside of a skirt"""
    y, a, b, c, z, d = rows[0]; V, T = fix(*grid(shell([rows[0], (y + .006, a * .94, b * .94, c * .94, z, d), (y + up, a * .84, b * .84, c * .84, z, d * .6)], n, folds))); m.add(V, T[:, ::-1], col, w, part, .8)
