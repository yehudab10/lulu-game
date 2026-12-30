"""MIREL ASLEEP (chapter 4, Lulu's mother's couch): what there is besides her.
  coatover     her coat over her, as it lies on her in the pose "couch" (drape.py let it fall there); in her .obj's own space
  mirelshoes   her pumps, side by side on the floor, toes to +z; and one sees into them"""
import json, os
from coats import *
import mirel
THINGS = ("coatover", "mirelshoes"); FAR = .20
def over():
    m = Mesh(); P = np.array(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "asleep.json")))) / 1e4; n, k, _ = P.shape          # (P: from the collar to the hem, from its front edge to the one behind her; the cloth itself the other way round, so that its outside is up)
    V, N = sheet_(m, P[:, ::-1], lambda v, n: COAT * (.86 + .16 * S(-.1, .9, n[:, 1]))[:, None], .008); N = N.reshape(P.shape)[:, ::-1]
    at = lambda i, j: (lambda a, b, u, w: ((P[a, b] * (1 - u) + P[a + 1, b] * u) * (1 - w) + (P[a, b + 1] * (1 - u) + P[a + 1, b + 1] * u) * w, nrm((N[a, b] * (1 - u) + N[a + 1, b] * u) * (1 - w) + (N[a, b + 1] * (1 - u) + N[a + 1, b + 1] * u) * w)))(min(int(i), n - 2), min(int(j), k - 2), i - min(int(i), n - 2), j - min(int(j), k - 2))
    # the front edge, double; four big buttons on it; a pocket on each side
    E = [[(lambda q: q[0] + q[1] * o)(at(i, j)) for j, o in ((0, .001), (.15, .010), (1.6, .011), (2.0, .002))] for i in range(1, n)]; V, T = grid(E, False); V, T = facing(V, T, N[1:, 0].mean(0)); m.add(V, T, lambda v, n: COAT * (.92 + .14 * S(-.1, .9, n[:, 1]))[:, None], {}, kind=WOOL)
    for i in (4.4, 8.6, 12.8, 17.0): p, d = at(i, 1.05); button_(m, p + d * .016, d)
    for j in (7.2, 21.5):
        Q = [[(lambda q: q[0] + q[1] * o)(at(i, j + x)) for x in (-1.9, -.6, .6, 1.9)] for i, o in ((12.6, .002), (12.7, .012), (14.2, .013), (14.4, .002))]; V, T = grid(Q, False); V, T = facing(V, T, at(13.5, j)[1]); m.add(V, T, VELVET, {}, ao=.8, kind=WOOL)
    # the collar, turned down
    Q = []
    for j in np.linspace(.2, k - 1.2, 19):
        (p, d), (q, _), (e, _) = at(0, j), at(1.15, j), at(.05, j); w = nrm(q - p); Q.append([p - w * .004 - d * .010, p - w * .014 + d * .006, p - w * .006 + d * .022, q + d * .020, q + w * .012 + d * .012, q + w * .010 + d * .001])
    V, T = grid(np.array(Q), False); V, T = facing(V, T, np.array([0, 1, 0])); m.add(V, T, VELVET * 1.06, {}, kind=WOOL)
    # the sleeves, and nobody in them: one hangs down in front, over the edge of the couch, one lies along her side
    fat = [(.030, .050), (.024, .056), (.022, .054), (.021, .053), (.021, .052)]
    sleeve(m, [[-.185, .295, -1.400], [-.232, .262, -1.365], [-.272, .170, -1.315], [-.305, .070, -1.275], [-.352, .022, -1.245], [-.388, -.030, -1.225], [-.396, -.130, -1.215]], fat, up=(-.9, .4, .2))
    a = [at(i, j) for i, j in ((2.6, 15.0), (5.0, 15.6), (7.6, 15.4), (10.2, 14.6), (12.8, 13.4))]; sleeve(m, [p + d * .022 for p, d in a], fat, up=(.1, 1, 0)); return m.done()
def facing(V, T, d): f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return (V, T) if (f @ d).sum() > 0 else (V, T[:, ::-1])
def pumps():
    m = Mesh(); mirel.shoes(m, only=True); return m.done()
def build(): return {"coatover": over(), "mirelshoes": pumps()}
