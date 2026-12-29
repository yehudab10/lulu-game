"""THE WEDDING (chapter 3): what everybody who stands next to Lulu in the ring has in common. bride.py, aunt.py, knee.py and guests.py put them together. They're seen from two metres while they run, so: a whole face and
whole hands for the three who talk, half the corners for the rest; about 6,000 triangles a person at most. Sleeves, high necks, skirts below the knee."""
from youth import *
SEQUIN, TULLE = 18, 19          # (little discs that catch the light, colour `a`; a net one sees through)
J0 = dict(hips=(0, .800, 0), spine=(0, .945, 0), chest=(0, 1.125, 0), neck=(0, 1.290, .002), head=(0, 1.345, .008), hair=(0, 1.60, -.02), sh=(.168, 1.255, 0), up=.200, fo=.204, hs=1.00, thigh=(.080, .795, 0), shin=(.076, .436, 0), foot=(.074, .076, -.008))
hd = {"head": 1.}
def sneakers(m, j, col, sole="#fffdf6", lace="#ffffff", part="all", n=11, sock="#fffaf0"):
    for q, g in (("L", 1), ("R", -1)):
        o = np.array(j["foot"]) * [1, 0, 1]; w = {"foot" + q: 1.}; a = np.arange(n) * 2 * math.pi / n; L, back, W = .132, .066, .050; zc, zl = (L - back) / 2, (L + back) / 2; ring = lambda k, y, z=0., f=0.: [o + [math.sin(t) * W * k * (1 + .12 * math.cos(t)), y - f * S(0, 1, math.cos(t)), zc + z + math.cos(t) * zl * k] for t in a]
        V, T = fix(*grid([ring(.94, 0), ring(1.05, .006), ring(1.05, .024), ring(.98, .027)], True, True), o + [0, .012, zc]); V, T = side(V, T, g); m.add(V, T, sole, w, part, .7)
        V, T = fix(*grid([ring(.98, .025), ring(.99, .048, 0, .008), ring(.84, .076, -.010, .030), ring(.58, .090, -.032, .036)], True, False, True), o + [0, .03, zc]); V, T = side(V, T, g); m.add(V, T, col, w, part, .8, kind=CLOTH2 if np.ndim(col) else PLAIN)
        V, T = ball(o + [0, .024, zc + zl * .60], (W * .88, .034, zl * .42), 8, 3, lo=0., hi=.52); V, T = side(V, T, g); m.add(V, T, sole, w, part, .7)
        for y, z in ((.066, .052), (.079, .030)): V, T = tube([o + [-.024, y - .006, z], o + [0, y + .004, z + .004], o + [.024, y - .006, z]], [.0035, .0045, .0035], 4, up=(0, 1, 0)); V, T = side(V, T, g); m.add(V, T, lace, w, part, .4)
        f = np.array(j["foot"]); V, T = tube([f + [0, -.006, .002], f + [0, .036, 0], f + [0, .062, 0], f + [0, .060, 0]], [.036, .036, .040, .030], 7, caps=(False, True)); V, T = side(V, T, g); m.add(V, T, sock, lambda p, q=q: {"shin" + q: float(S(.09, .12, p[1])), "foot" + q: 1 - float(S(.09, .12, p[1]))}, part, .7)
def pumps(m, j, col, sole, part="all", H=.048): slippers(m, j, col, sole, L=.114, W=.042, H=H, heel=True, kind=GLOSS, part=part, n=9)
def string(m, pts, r, col, w, part="all", n=5, ao=.4, kind=GLOSS):
    """pearls, one beside the other"""
    P = np.array([np.asarray(p, float) for p in pts] + [np.asarray(pts[0], float)]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); N = int(round(L[-1] / r / 1.95)); pts = [np.array([np.interp(q, L, P[:, j]) for j in range(3)]) for q in np.arange(N) * L[-1] / N]
    for i, p in enumerate(pts): V, T = ball(p, r, n, 3, rot([0, 1, 0], i * .7)); m.add(V, T, col, w(np.asarray(p, float)) if callable(w) else w, part, ao, kind=kind)
def sash(m, s, y, h, col, w, part="all", n=16, off=.010, kind=PLAIN):
    q = np.arange(n) * 2 * math.pi / n; V, T = fix(*grid([[s(y + dy, a, o) for a in q] for dy, o in ((-h, .002), (-h * .8, off), (h * .8, off), (h, .002))]), (0, y, 0)); m.add(V, T, col, w, part, .7, kind=kind)
def bow(m, c, d, col, w, part="all", k=1., tails=.16, kind=PLAIN):
    """two loops, a knot, two tails; d: which way it looks"""
    c = np.asarray(c, float); d = nrm(np.asarray(d, float)); X = nrm(np.cross([0, 1, 0], d)); Y = np.cross(d, X); Q = lambda x, y, z: c + X * x * k + Y * y * k + d * z * k
    for g in (1, -1):
        V, T = tube([Q(0, 0, .010), Q(g * .030, .012, .022), Q(g * .072, .020, .020), Q(g * .078, .002, .012), Q(g * .036, -.008, .010), Q(0, 0, .008)], [(.006 * k, .010 * k), (.005 * k, .022 * k), (.005 * k, .028 * k), (.005 * k, .026 * k), (.004 * k, .016 * k), (.004 * k, .008 * k)], 5, up=d); m.add(V, T, col, w, part, .7, kind=kind)
        if tails: V, T = tube([Q(0, 0, .010), Q(g * .022, -.05, .022), Q(g * .040, -.05 - tails * .5, .026), Q(g * .046, -.05 - tails, .024)], [(.004 * k, .008 * k), (.004 * k, .017 * k), (.004 * k, .021 * k), (.003 * k, .023 * k)], 5, up=d); m.add(V, T, C(col) * .96, w, part, .7, kind=kind)
    V, T = ball(Q(0, 0, .014), (.013 * k, .014 * k, .012 * k), 6, 4); m.add(V, T, C(col) * .94, w, part, .6, kind=kind)
def ruffle(m, s, y, h, col, w, part="all", n=24, off=.020, waves=12, kind=PLAIN):
    """a band sewn on along its upper edge, wavy at the lower one"""
    q = np.arange(n) * 2 * math.pi / n; V, T = fix(*grid([[s(y - h * (1 + .12 * math.cos(a * waves)), a, off * (1 + .45 * math.cos(a * waves))) for a in q], [s(y - h * .45, a, off * .8) for a in q], [s(y, a, .003) for a in q]]), (0, y, 0)); m.add(V, T, col, w, part, .8, kind=kind)
    V, T = fix(*grid([[s(y - h * (1 + .12 * math.cos(a * waves)), a, off * (1 + .45 * math.cos(a * waves))) for a in q], [s(y - h * .7, a, .004) for a in q]]), (0, y, 0)); m.add(V, T, C(col) * .82, w, part, .8, kind=kind)
def neckband(m, j, y0, y1, r, col, part="all", kind=PLAIN, n=12, z=.0):
    """a high neck"""
    V, T = tube([(0, y0, z), (0, (y0 + y1) / 2, z + .002), (0, y1, z + .003), (0, y1 - .004, z + .003)], [r * 1.10, r, r * 1.02, r * .86], n, up=(0, 0, 1), caps=(False, False)); m.add(V, T, col, {"neck": .75, "chest": .25}, part, .8, kind=kind)
def earpearl(m, c, x, part="all", r=.0125, col="#f6efe2", kind=GLOSS, y=-.062, z=.008):
    for g in (1, -1): V, T = ball(c + [g * x, y, z], r, 6, 4); m.add(V, T, col, hd, part, .3, kind=kind)
