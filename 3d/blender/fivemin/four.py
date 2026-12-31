"""THE FOUR, a first sketch (season 2): what their files (and platz.py) share. peg.py, winston.py, connie.py, gus.py put them together. Everybody is over fifty, in slippers, an ordinary face each: the same size of nose, no feature bigger than
it would be on anybody else's; what tells them apart is their outline, their hair and what they've got on."""
from wedding import *
def bones_(hip, k=1., w=1., hs=1., neck=.150):
    """a skeleton from the height of the hips: k the length of the back, w the width"""
    y = lambda q: hip + q * k; sh = .165 * w
    return dict(hips=(0, hip, 0), spine=(0, y(.140), 0), chest=(0, y(.320), 0), neck=(0, y(.485), .002), head=(0, y(.485) + .050, .010), hair=(0, y(.485) + .30, -.02), sh=(sh, y(.445), 0), up=.200 * k, fo=.202 * k, hs=hs, thigh=(.080 * w ** .5, hip - .005, 0), shin=(.076 * w ** .5, .078 + (hip - .083) * .50, 0), foot=(.076 * w ** .5, .078, -.008))
def puffs(b, P, col, part="all", w=hd, kind=HAIR, n=10, k=7):
    """hair in soft balls: (place, radii)"""
    for i, (c, r) in enumerate(P): V, T = ball(c, r, n, k); b.add(V, T, lambda v, q: np.outer(.84 + .22 * S(-.3, .9, q[:, 1]), C(col)), w, part, .8, kind=kind, s=lambda v: (v[:, 0] + v[:, 1] * 1.4) * 1.2)
def disc(b, sh_, y, a, r, col, w, off, part="all", kind=PLAIN, wob=0., n=9, k=None):
    """a flat patch on a shell"""
    k = k or 1 / max(.05, abs(sh_(y, a + .1)[0] - sh_(y, a)[0]) / .1); P = [sh_(y + math.cos(t) * r * (1 + wob * math.cos(3 * t + 1)), a + math.sin(t) * r * k * (1 + wob * math.cos(3 * t + 1)), off) for t in np.arange(n) * 2 * math.pi / n]; c = np.mean(P, 0); V = np.array(P + [c + nrm(c * [1, 0, 1]) * .001]); T = np.array([[i, (i + 1) % n, n] for i in range(n)]); V, T = fix(V, T, c - nrm(c * [1, 0, 1]) * .1); b.add(V, T, col, w, part, 0, kind=kind)
def pocket(b, sh_, y, a, wd, h, col, w, off=.012, flap=True, part="all", kind=PLAIN, btn="#7d6a4c"):
    A = np.linspace(-1, 1, 4); sheet(b, sh_, [y - h, y - h * .5, y], [a + q * wd for q in A], off, C(col) * .965, w, part, mid=(0, y, 0), kind=kind)
    if flap: sheet(b, sh_, [y - h * .38, y - h * .1, y + .010], [a + q * wd * 1.10 for q in A], off + .008, C(col) * 1.03, w, part, mid=(0, y, 0), kind=kind); p = sh_(y - h * .22, a, off + .009); button(b, p, nrm(p * [1, 0, 1]), .0085, (btn,) * 5, w(p), part, 8)
def glasses(b, H, col="#2b3a55", z=.186, y=-.016, r=(.040, .031)):
    for g in (1, -1): V, T = tube([H(g * .068 + math.cos(t) * r[0], y + math.sin(t) * r[1], z - .10 * (abs(g * .068 + math.cos(t) * r[0]) ** 2) * 6) for t in np.arange(13) * math.pi / 6], .0040, 5, up=(0, 0, 1), caps=(False, False)); b.add(V, T, col, hd, "glasses", .3, kind=GLOSS); V, T = tube([H(g * .108, y + .008, z - .07), H(g * .165, y + .014, z - .10), H(g * .186, y + .016, z - .19)], .0036, 4); b.add(V, T, col, hd, "glasses", .3, kind=GLOSS)
    V, T = tube([H(-.028, y + .006, z - .002), H(0, y + .012, z + .012), H(.028, y + .006, z - .002)], .0036, 4); b.add(V, T, col, hd, "glasses", .3, kind=GLOSS)
def vee(b, s, rows, col, w, r=(.006, .022), part="all", kind=PLAIN, off=.008):
    """a collar's two points"""
    for g in (1, -1): V, T = tube([s(y, g * a, off) for y, a in rows], [(r[0], r[1] * .8), r, (r[0] * .7, r[1] * .4)], 4, up=(0, .3, 1)); b.add(V, T, col, w, part, .6, kind=kind)
def tiles(b, P, cols, w, part="all", kind=PLAIN, ao=.6, flip=False):
    """a woven check: every square of a grid of points its own colour. cols(i, j)"""
    P = np.asarray(P, float)
    for i in range(len(P) - 1):
        for j in range(len(P[0]) - 1): V = np.array([P[i, j], P[i, j + 1], P[i + 1, j + 1], P[i + 1, j]]); T = np.array([[0, 1, 2], [0, 2, 3]]); b.add(V, T[:, ::-1] if flip else T, cols(i, j), w(V.mean(0)) if callable(w) else w, part, ao, kind=kind)
def trilby(b, hc, col, band="#2a1c14", part="all", tilt=-.05, up=.0):
    """a town hat: a narrow brim that dips in front, a crown with a crease"""
    ax = rot([1, 0, 0], tilt); o = hc + [0, .074 + up, -.006]; a = np.arange(26) * math.pi / 13; Q = lambda r, y, d=0., w=0., z=1.10: [(ax @ np.array([math.sin(t) * r, y + w * (abs(math.sin(t)) ** 2 * .8 - .55 * math.cos(t)) - d * max(0, math.cos(t)) ** 2, math.cos(t) * r * z])) + o for t in a]
    top = lambda r, y, dent: [(ax @ np.array([math.sin(t) * r * (1 - .20 * max(0, math.cos(t)) ** 3), y - .030 * max(0, math.cos(t)) * min(1, r / .12) - dent * math.exp(-(math.sin(t) * r / .05) ** 2), math.cos(t) * r * 1.10])) + o for t in a]
    V, T = fix(*grid([Q(.182, 0), Q(.236, -.002, 0, .020), Q(.243, .004, 0, .022), Q(.236, .010, 0, .021), Q(.188, .014), Q(.186, .060), top(.176, .128, 0), top(.158, .164, .002), top(.110, .176, .010), top(.045, .170, .012), top(.004, .168, .012)], True, False, True), o + [0, .06, 0]); b.add(V, T, col, hd, part, .8, kind=CLOTH); V, T = fix(*grid([Q(.193, .012), Q(.1925, .048)]), o); b.add(V, T, band, hd, part, .6, kind=CLOTH)
