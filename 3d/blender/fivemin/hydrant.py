"""THE HYDRANT IN FRONT OF THE BENCH: 0.75 m, red, the kind nobody looks at. Front to +z, its foot on the ground."""
from kit import *
RED = C("#cf2a1e")
def ring(r, y, n=18): return [(math.sin(a) * r, y, math.cos(a) * r) for a in np.arange(n) * 2 * math.pi / n]
def turned(m, rows, n=18, cap=True, k=1., crease=34):
    V, T = grid([ring(r, y, n) for r, y in rows], True, False, cap); V, T = fix(V, T, (0, (rows[0][1] + rows[-1][1]) / 2, 0)); m.add(V, T, lambda v, q: RED * k * (.70 + .30 * S(0, .16, v[:, 1]))[:, None], {}, "all", 1., crease=crease, kind=GLOSS)
def spout(m, y, r, d, z0, z1):
    """a nozzle toward d: the pipe, the cap with its rim, and the nut one turns it with"""
    d = np.array(d, float); o = np.array([0, y, 0]); P = [o + d * z for z in (z0, z1 - .050, z1 - .049, z1 - .008, z1)]; V, T = tube(P, [r, r, r * 1.24, r * 1.24, r * 1.08], 12, up=(0, 1, 0)); m.add(V, T, RED, {}, "all", 1., crease=30, kind=GLOSS); V, T = tube([o + d * z for z in (z1 - .004, z1 + .030, z1 + .034)], [r * .40, r * .36, r * .28], 5, up=(0, 1, 0)); m.add(V, T, RED * .92, {}, "all", 1., crease=20, kind=GLOSS)
def build():
    m = Mesh(); turned(m, [(.158, 0), (.164, .005), (.164, .030), (.158, .036), (.122, .038), (.114, .056), (.110, .10), (.106, .335), (.122, .350), (.126, .40), (.126, .520), (.120, .540), (.146, .546), (.150, .552), (.150, .573), (.146, .579), (.128, .582), (.127, .600), (.116, .636), (.092, .668), (.060, .688), (.046, .692), (.046, .704), (.040, .708)])
    V, T = tube([(0, .700, 0), (0, .744, 0), (0, .750, 0)], [.028, .025, .019], 5, up=(0, 0, 1)); m.add(V, T, RED * .92, {}, "all", 1., crease=20, kind=GLOSS)
    for i in range(8):
        a = (i + .5) * math.pi / 4
        for r, y, h in ((.143, .034, .020), (.138, .577, .014)): p = np.array([math.sin(a) * r, y, math.cos(a) * r]); V, T = tube([p, p + [0, h, 0]], .0125 if h > .015 else .0095, 6, up=(0, 0, 1)); m.add(V, T, RED * .85, {}, "all", 1., crease=30, kind=GLOSS)
    spout(m, .440, .062, (0, 0, 1), .08, .205); spout(m, .475, .043, (1, 0, 0), .08, .192); spout(m, .475, .043, (-1, 0, 0), .08, .192)
    for g in (1, -1): V, T = tube(bend([(g * .160, .428, .020), (g * .150, .385, .052), (g * .118, .372, .074), (g * .092, .395, .088)], 7), .0052, 5, up=(0, 1, 0)); m.add(V, T, RED * .72, {}, "all", 1., kind=GLOSS)          # (the little chains, painted over with the rest)
    return m.done()
