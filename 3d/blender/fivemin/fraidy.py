"""TANTE FRAIDY, seventy-something, small and wide. She ran out in a nightgown and slippers with pompons, and took what lay nearest against the rain: the checked tablecloth. It hangs from her head
like a tent, in points; one hand holds it shut under her chin. (Without it, wear({ cloth: false }): a kerchief, two curlers.)"""
from plain import *
SKIN = C("#f0bd9c"); J = dict(hips=(0, .700, 0), spine=(0, .830, 0), chest=(0, .990, 0), neck=(0, 1.140, .004), head=(0, 1.195, .010), hair=(0, 1.44, -.02), sh=(.172, 1.115, 0), up=.176, fo=.184, hs=.94, thigh=(.082, .700, 0), shin=(.082, .385, 0), foot=(.082, .072, -.008))
HC = np.array([0, 1.360, .016]); R = (.184, .186, .176); MY = -.104
GR = [(.300, .262, .250, .256, 0, .040), (.312, .266, .254, .260, 0, .040), (.44, .250, .238, .246, 0, .030), (.60, .234, .224, .230, 0, .018), (.74, .222, .216, .206, 0, .006), (.86, .216, .216, .176, .006, 0), (.98, .210, .208, .160, .006, 0), (1.07, .186, .160, .144, 0, 0), (1.135, .104, .092, .090, 0, 0)]
FRONT, SIDE, BACK = .235, .72, 1.02; SS = [0, .09, .17, .235, .31, .39, .47, .55, .64, .76, .90, 1.06, 1.26]; NA = 30
CH = {"cL": .42, "cBL": .80, "cBR": -.80, "cR": -.42}          # (the four corners: where they hang, as a part of the half circle)
def place(s, a):
    """the point of the cloth s metres from the crown, in the direction a (0 = front) of the cloth -> where it hangs"""
    top, ry, wd = HC[1] + R[1] + .016, R[1] + .016, R[0] + .024; q = min(s, .325) / .325; y = top - ry * (1 - math.cos(q * math.pi / 2)); r = wd * math.sin(q * math.pi / 2) ** .92; ae = math.acos(min(1, FRONT / s)) if s > FRONT else 0.
    if s > .325: y -= s - .325
    w = np.interp(s, [0, FRONT, .30, .42, .53, .60, .72, 1.3], [0, 0, 1.00, .96, .13, .16, .34, .50]); k = (abs(a) - ae) / (math.pi - ae); phi = w + max(0, k) * (math.pi - w) if s > FRONT else abs(a)
    f, x, b = (np.interp(s, [0, .325, .44, .53, .62, .78, 1.3], z) for z in ([1, 1, .99, .92, 1.10, 1.30, 1.40], [1, 1, 1.02, 1.18, 1.48, 1.84, 2.02], [1, 1, 1.0, .94, 1.06, 1.38, 1.70])); g = S(.60, 1.1, s) * .075 * math.cos(phi * 7 + .6); si = -1 if a < 0 else 1
    rz = r * (R[2] + .024) / wd * (f if phi < math.pi / 2 else b); return np.array([si * math.sin(phi) * r * x * (1 + g), y, HC[2] - .006 + math.cos(phi) * rz * (1 + g)])
def cloth(m):
    A = np.linspace(-math.pi, math.pi, NA + 1); L = [min(FRONT / max(1e-6, math.cos(a)) if math.cos(a) > 0 else 9, BACK / max(1e-6, -math.cos(a)) if math.cos(a) < 0 else 9, SIDE / max(1e-6, abs(math.sin(a)))) for a in A]; P, U, W = [], [], []
    for s0 in SS:
        for a, l in zip(A, L): s = min(s0, l); P.append(place(s, a)); U.append((s * math.sin(a), s * math.cos(a)))
    V = np.array(P); U = np.array(U); n = NA + 1; V = np.round(V, 6); _, T = grid(V.reshape(len(SS), n, 3), False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - HC) * [1, .2, 1]).sum() > 0 else T[:, ::-1]
    def w(p):
        d = HC[1] - .13 - p[1]
        if d < 0: return {"head": 1.}
        a = math.atan2(p[0], p[2]) / math.pi; N = sorted(CH, key=lambda c: abs(((a - CH[c]) + 1) % 2 - 1))[:2]; e = [1 / (.04 + abs(((a - CH[c]) + 1) % 2 - 1)) ** 2 for c in N]; k1, k2 = float(S(.02, .20, d)), float(S(.22, .46, d)); o = {"head": 1 - k1}
        for c, z in zip(N, e): z = z / sum(e); o[c + "1"] = k1 * (1 - k2) * z; o[c + "2"] = k1 * k2 * z
        return o
    UV = lambda v: U[:, 0]; at = m.add(V, T, G, w, "cloth", .7, kind=CHECKS, s=UV); m.S[-1][:, 1] = CHECKS + np.clip(U[:, 1] / 2.6, -.42, .42); N = m.N[-1]; o = m.add(V - N * .006, T[:, ::-1], G * .50, w, "cloth", .5, kind=CHECKS, s=UV); m.S[-1][:, 1] = CHECKS + np.clip(U[:, 1] / 2.6, -.42, .42)
def corner(c, y): a = CH[c] * math.pi; r = (.235, .200) if abs(CH[c]) < .5 else (.215, .235); return np.array([math.sin(a) * r[0] * (1.15 if y < 1.1 else 1), y, math.cos(a) * r[1] * (1.15 if y < 1.1 else 1)])
YS = (1.215, 1.020, .780); LOCKS = {c: [corner(c, y) for y in YS] for c in CH}; BONES = [q for c, (a, b, _) in LOCKS.items() for q in ((c + "1", "head", a), (c + "2", c + "1", b))]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.024, .021, .026), cheeks=.062, iris="#4a5a3a", brow="#9a8f88", blush="#f0757c", lip="#c04a5c"); neck(b, J, SKIN); ears(b, HC, SKIN, R[0] - .004, .9)
    shape(b, J, GR, "#a78fc4", FLOWERS); arm(b, J, [.050, .070, .066, .058, .052], "#a78fc4", FLOWERS, to=.94, cuff=("#e6dcf0", PLAIN)); shins(b, J, SKIN * [.98, .93, .92], (.052, .050, .040, .036)); slippers(b, J, "#d98aa8", pom="#f6e3ea", L=.120, W=.056); paws(b, J, SKIN, fat=1.12); wrists(b, J, SKIN)
    lo = lambda a: .120 - .20 * S(.7, 1.3, abs(a)) - .06 * S(1.8, 2.6, abs(a)); cap(b, F, lo, "#8c5a78", "scarf", off=np.array([.021] * 6 + [.018, .011])[:, None], n=24, rows=7, kind=PLAIN); edge(b, F, lo, "#a56f90", .0065, "scarf", off=.0105, n=24); tuft(b, HC + [0, -.110, -.170], (.045, .055, .035), "#8c5a78", "scarf", kind=PLAIN)
    for g in (1, -1): tuft(b, HC + [g * .055, .150, .120], (.044, .026, .026), "#d7d1cb", "scarf")
    cloth(b); return J, f.done(), b.done(), lambda p: {"all", "cloth"} if p == "cloth" else {"all", "scarf"}, extras(J, HC, [.068, .012, .036, .043, MY], {"cloth": 1}, locks={n: [np.round(p, 4).tolist() for p in q] for n, q in LOCKS.items()})
ALSO = ({"all", "cloth"}, {"all", "scarf"})
