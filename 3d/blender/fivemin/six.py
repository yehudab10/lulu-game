"""THE MAN FROM SIX, fifty (season 2), who has been bringing a couch up in parts since April and thinks that's how one does it. Friendly, round in the middle, always a little out of breath: a green checked shirt with its sleeves rolled up,
trousers for work, a wrench in the back pocket, hair nobody has told it's not morning any more. His couch leg is in homethings.py. Parts: kippah (off in the kitchen of season 2: six.js says why)."""
import men
from judge import yarmulke
from wedding import *
SKIN = C("#ecb28c"); J = dict(hips=(0, .800, 0), spine=(0, .935, 0), chest=(0, 1.108, 0), neck=(0, 1.276, .006), head=(0, 1.324, .014), hair=(0, 1.60, -.02), sh=(.194, 1.232, 0), up=.202, fo=.202, hs=1.14, thigh=(.090, .792, 0), shin=(.086, .438, .002), foot=(.084, .082, -.008))
HC = np.array([0, 1.486, .026]); R = (.177, .180, .172); MY = -.106; HAIR_, PANTS, TEE, G_ = C("#4a3425"), C("#8b7354"), C("#a9a08e"), np.full(3, .62); men.HC = HC; men.J = J
SH = [(.728, .214, .206, .194, .002, .006), (.736, .219, .213, .198, .003, .006), (.800, .217, .230, .192, .007, .005), (.90, .216, .249, .184, .012, .002), (.96, .216, .244, .180, .010, .001), (1.03, .212, .222, .172, .006, 0), (1.10, .206, .190, .164, .004, 0), (1.17, .198, .156, .152, 0, 0), (1.224, .176, .124, .130, 0, 0), (1.262, .118, .092, .098, .002, 0), (1.284, .082, .074, .080, .004, 0)]; FO = (5, .5); BY = 1.02
K_ = 11 / (2 * math.pi * 9)          # (eleven checks round him, and they meet at the buttons)
def checked(b, V, T, w, x, y, part="all", ao=1., k=1.):
    """the cloth's checks: x round, y along, both in metres"""
    b.add(V, T, G_ * k, w, part, ao, kind=CHECKS, s=lambda v: x); assert np.abs(y).max() / 2.6 < .45; b.S[-1][:, 1] = CHECKS + y / 2.6
def shirt(b):
    tw = torsow(J); s = surfof(SH, FO); n = 21; A = np.linspace(0, 2 * math.pi, n); ys = [q[0] for q in SH]; V, T = grid([[s(y, a, 0) for a in A] for y in ys], False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (q * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T
    G = V.reshape(len(ys), n, 3); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(G, axis=0), axis=2).mean(1))]); up = L - L[5] + ys[5] - BY; al = lambda y: np.interp(y, ys, up)          # (along the cloth: over his shoulders the checks stay checks)
    checked(b, V, T, tw, np.tile(A * K_, len(ys)), np.repeat(up, n))
    yy = (.734, .86, .96, 1.05, 1.13, 1.19); V, T = tube([s(y, 0, .003) for y in yy], [(.0035, .017)] * 6, 4, up=(0, .2, 1)); checked(b, V, T, tw, np.full(len(V), .028) + (V[:, 0] > 0) * .001, al(V[:, 1]), k=.94)
    for y in (.79, .89, .99, 1.09): V, T = ball(s(y, 0, .008), (.0088, .0088, .004), 6, 3); b.add(V, T, "#f1e6cc", tw, "all", .3)
    a0, y0 = .30, 1.182          # (open at the neck, what's under it, and the collar)
    V, T = fix(*grid([[s(y, a, .004) for a in np.linspace(-g, g, 5)] for y, g in ((1.186, .05), (1.222, .22), (1.252, .42), (1.276, .60))], False), (0, 1.2, 0)); b.add(V, T, TEE, tw, "all", .7, kind=KNIT)
    for g in (1, -1): V, T = tube([s(y, g * a, o) for y, a, o in ((1.186, .10, .008), (1.226, .34, .014), (1.262, .72, .018), (1.294, 1.5, .008), (1.306, 2.4, .001), (1.310, 3.1416, .000))], [(.004, .012), (.006, .028), (.007, .030), (.007, .024), (.007, .021), (.007, .020)], 5, up=(0, .3, 1)); checked(b, V, T, tw, V[:, 0] * .9 + V[:, 2], V[:, 1] - BY, ao=.7, k=1.04)
    sh = np.array(J["sh"]); Z = [(-.042, .010, .030), (-.002, .050, .018), (.050, .062, .012), (.13, .066, .004), (.19, .064, 0), (.225, .064, 0)]; n = 10; z = np.arange(n + 1) * 2 * math.pi / n + math.pi * .75
    for q, g in (("L", 1), ("R", -1)):
        w = armw(J, q, g); P = [[sh + AD * t - np.array([0, d, 0]) + (TH * math.cos(a) * 1.05 + PN * math.sin(a)) * r for a in z] for t, r, d in Z]; V, T = grid(P, False); V, T = side(V, T, g); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); c = np.array([sh + AD * t for t, _, _ in Z]) * [g, 1, 1]; near = lambda p: c[np.argmin(((c - p) ** 2).sum(1))]; o = np.array([m - near(m) for m in V[T].mean(1)]); T = T if (f * o).sum() > 0 else T[:, ::-1]
        checked(b, V, T, w, np.tile(np.linspace(0, 4 / 9, n + 1), len(Z)), np.repeat([t for t, _, _ in Z], n + 1) - .1)
        e, r = Z[-1][0], Z[-1][1]; at = lambda t: sh + AD * t          # (rolled up: twice round, a little crooked)
        for t0, h, k in ((e - .034, .032, 1.10), (e - .012, .030, 1.20)): V, T = tube([at(t0), at(t0 + .004), at(t0 + h - .004), at(t0 + h), at(t0 + h - .008)], [(r * q_, r * q_ * 1.05) for q_ in (k * .96, k, k * 1.01, k * .97, .60)], n, up=(.05 * g, 0, 1), caps=(True, True)); V, T = side(V, T, g); b.add(V, T, G_ * 1.12, w, "all", .8, kind=CHECKS, s=lambda v: np.zeros(len(v))); b.S[-1][:, 1] = CHECKS + .5 / 9 / 2.6
    sleeves(b, J, SKIN, [.050, .050, .046, .038, .032], "all", to=1.02, start=J["up"] * 1.02, rings=5, n=7, kind=SKINNY, lining=SKIN, ao=.3)
def hair(b, F):
    """thick, brown, and every which way; a little gray where the glasses would be"""
    col = lambda v, n: mix(HAIR_, "#8f8276", .0) + (C("#8f8276") - HAIR_) * (.34 * S(.125, .175, np.abs(v[:, 0])) * S(.05, -.05, v[:, 1] - HC[1]))[:, None]
    cap(b, F, lambda a: np.interp(abs(a), [0, .50, .86, 1.04, 1.20, 1.36, 1.62, 1.90, 2.3, math.pi], [.128, .122, .104, .078, .052, .036, .030, -.044, -.084, -.092]), col, "all", .017, 20, 4, top=.016)
    H = lambda x, y, z: HC + [x, y, z]
    for i, (x0, z0, xm, x1, y1, z1, r) in enumerate(((.052, -.010, .128, .164, .112, .058, .038), (-.052, -.012, -.124, -.162, .116, .060, .038), (.050, .004, .110, .134, .136, .108, .039), (-.050, .002, -.108, -.128, .140, .106, .039), (.030, .016, .066, .086, .152, .142, .040), (-.030, .012, -.056, -.062, .158, .140, .040), (.000, .026, .004, .018, .146, .162, .042))):          # (from the crown forward, over, and down on his forehead, each beside the last)
        P = bend([H(x0, .186, z0), H(xm * .70 + x0 * .3, .222, z1 * .50), H(xm, .202, z1 * .92), H(x1, y1, z1 * 1.04), H(x1 * 1.0 + .010, y1 - .018, z1 * 1.00)], 6)
        V, T = tube(P, [(.008, r * .55), (.017, r * .95), (.020, r * 1.05), (.019, r), (.014, r * .78), (.004, r * .34)], 5, up=nrm(np.array([x1 * .8, .10, z1]))); b.add(V, T, HAIR_ * (1.10 + .10 * (i % 3)), hd, "all", .6, kind=HAIR, s=lambda v, i=i, a=xm: (v[:, 0] - a * .8 * S(.0, .16, v[:, 2])) * 1.5 + i * .31)
    for g in (1, -1): Q = [F.H.out(HC, nrm(np.array([[g * math.sin(a) * .17, y, math.cos(a) * .17]])))[0] + np.array([g * o_, 0, 0]) for a, y, o_ in ((1.36, .066, .001), (1.38, .034, .001), (1.40, .004, .0005), (1.41, -.022, -.001))]; V, T = tube(Q, [(.0035, .030), (.0040, .026), (.0034, .020), (.0012, .013)], 5, up=(1, 0, 0)); b.add(V, T, HAIR_ * 1.12, hd, "all", .6, kind=HAIR, s=lambda v: v[:, 2] * 1.5)
def build():
    f, b = Mesh(), Mesh(); H = lambda x, y, z: HC + [x, y, z]
    F = visage(f, HC, R, SKIN, MY, nose=(.0270, .0255, .034), jaw=(.150, .120, .140), cheeks=.060, eye=(.067, .012, .0360, .0400), iris="#6a4a2c", pupil=(.0260, .0295), brow="#4a3425", browth=.0125, blush="#ee7560", lip="#b9655a", w=.036, lo=False, wing=0., old=.6, rest=.12, lid="#cf9478", bald=True, back=160, rs=(16, 28))
    F.line([(-.050, .102), (0, .108), (.050, .101)], .0016, .24, sides=(1,), mv={"browL": ((0, .006), 1.9), "browR": ((0, .006), 1.9), "sad": ((0, .004), 1.7)})
    for a, c in ((.022, .033), (.008, .008)): F.line([(.104, a), (.116, (a + c) / 2 + .001), (.128, c)], .0015, .28, mv={"smile": ((0, 0), 1.9), "laugh": ((0, 0), 2.1)})
    p = f.V[0] - HC; e = S(-.046, -.100, p[:, 1]) * S(.0, .06, p[:, 2]); f.K[0] = f.K[0] * (1 - .16 * e[:, None]) + C("#7a5f4e") * .16 * e[:, None]          # (since this morning)
    neck(b, J, SKIN, .062); V, T = tube([(0, 1.258, .006), (0, 1.292, .010), (0, 1.300, .010), (0, 1.284, .010)], [.088, .078, .071, .062], 12, up=(0, 0, 1), caps=(False, False)); b.add(V, T, TEE * .92, {'neck': .5, 'chest': .5}, 'all', .6, kind=RIB, s=lambda v: np.tile(np.arange(12) * .045, 4)[:len(v)]); ears(b, HC, SKIN, R[0] - .001, 1.12); paws(b, J, SKIN, fat=1.04); hair(b, F); yarmulke(b, F, "#26344f", .44, .40, .016); shirt(b); tw = torsow(J)
    men.pants(b, J, PANTS, CLOTH2, "all", 1.0, [(.740, .176, .168, .168, 0, 0), (.765, .196, .196, .184, .002, 0), (.800, .204, .212, .184, .005, 0), (.812, .198, .204, .176, .005, 0)]); s = surfof(SH, FO)
    shoes(b, J, "#6b4a30", "#d9c7a2", L=.140, W=.052, H=.064, open_=.12, back=.060, n=12, sock="#6f7f6a", kind=PLAIN)
    e = s(.745, 2.55, .004); V, T = tube([e + [0, -.05, 0], e + [.002, .038, -.004]], [(.0035, .008)] * 2, 4); b.add(V, T, "#9aa1a6", tw, "all", .4, kind=GOLD)          # (the wrench: that's what the bolts are for)
    for g in (1, -1): V, T = tube([e + [0, .036, -.004], e + [g * .014, .050, -.004], e + [g * .012, .070, -.004]], [(.0040, .010), (.0040, .008), (.0040, .004)], 4, up=(0, 0, 1)); b.add(V, T, "#9aa1a6", tw, "all", .4, kind=GOLD)
    return J, f.done(), b.done(), lambda p: {"all", "kippah"}, extras(J, HC, [.067, .012, .0360, .0400, MY], {"kippah": 1})
