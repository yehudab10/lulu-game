"""BUBBE'S COAT WITHOUT BUBBE: plum wool, a bit of fur at its neck (bubbe.py), hanging from two hands by its shoulders so that she can get into it. Body, SleeveL, SleeveR: a sleeve goes when her arm is in it.
Its origin is the middle between the two hands (0.13 m to each side); it hangs down 0.62 m, its front to +z. Made the way Mirel's is (coats.py)."""
import coats as c
from folk import *
from bubbe import PLUM
FAR = .22; TOGETHER = ("Body", "SleeveL", "SleeveR"); LINING = C("#b98aa0")
def build():
    was = c.COAT, c.LINING, c.VELVET; c.COAT, c.LINING, c.VELVET = PLUM, LINING, PLUM * .8; m = Mesh(); X = [1., 0, 0]; F = [0, 0, 1.]; rows = []
    for y, w, a, b, fd in ((-.620, .226, .062, .058, .22), (-.610, .229, .064, .060, .22), (-.50, .214, .058, .054, .18), (-.39, .200, .054, .050, .13), (-.28, .188, .052, .046, .09), (-.18, .178, .050, .042, .05), (-.09, .172, .046, .038, .02), (-.034, .164, .036, .030, 0), (-.006, .136, .028, .026, 0), (-.016, .088, .032, .028, 0)): rows.append(((0, y, .012 * math.sin(y * 5)), F, X, w, a, b, fd))
    P = c.body(m, rows, 24); e = c.edge(m, P)
    for q in (6.9, 5.4, 4.0, 2.7): p, d = e(q); button(m, np.asarray(p), nrm(d), .024, ("#2a1016", "#4a1c28", "#6a2c3a", "#381420", "#42182a"), {}, "all", 9)
    Q = []
    for a in np.linspace(-2.7, 2.7, 15): a += math.pi; x, z = math.sin(a), math.cos(a); f = float(S(-.2, 1, z)); Q.append([np.array([x * r * 1.12, y - .030 * f, z * r * .62]) for r, y in ((.070, .000), (.078, .034), (.098, .044), (.120, .028), (.132, .000), (.124, -.022), (.100, -.024))])
    V, T = grid(Q, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m.add(V, T if f[:, 1].sum() > 0 else T[:, ::-1], "#4b3a35", {}, kind=FLUFF); out = {"Body": m.done()}
    for g, s in ((1, "L"), (-1, "R")): m = Mesh(); c.sleeve(m, [[g * .120, -.024, .002], [g * .166, -.066, .004], [g * .190, -.17, .010], [g * .196, -.27, .016], [g * .194, -.365, .028]], [(.036, .046), (.034, .058), (.030, .058), (.028, .057), (.027, .056)], up=(1, 0, 0)); out["Sleeve" + s] = m.done()
    c.COAT, c.LINING, c.VELVET = was; return {"bubcoat": out}
