"""COMMISSIONER PLATZ'S CAR: small, old, gray, waxed. No make anybody could name: two doors, round lamps on the fenders, running boards. Front to +z, the wheels on the ground, x > 0 is the driver's side.
Everything that moves is a bone of its own (platzcar.js): doors, trunk, glove compartment (full of tickets), steering wheel, four wheels, the clock's hands, the needle. Two draws: Car and Glass. In metres: 3.3 long, 1.5 wide, 1.5 high.
One surface: rings round the car, from the window line out over hood, sides and tail and down to the sill (tub), and from the window line up to the roof (house). u runs round it: 0 the nose, 0.26 … 0.74 its side, 1 the tail; minus: the other side."""
from folk import *
THINGS = ("platzcar",)
PAINT, CHROME, LAMP, TAIL, LEFT, RIGHT, DIAL, RUBBER = 20, 21, 22, 23, 24, 25, 26, 27          # (what platzcar.js makes of them)
GRAY, CREAM, SEAT, DARK, TYRE = C("#9aa1a5"), C("#e6d9bd"), C("#b98f63"), C("#2c2d33"), C("#232328")
ZF, ZR = .64, -.94; DOOR = (.275, .575); STEER, AXIS = np.array([.33, .835, .275]), nrm([0, .60, -.80])
def ring(u, w, zf, zr, ax=.16, ar=.16, sf=ZF, sr=ZR, bow=.05):
    """one round trip at a height: half width, how far to the front and the back, how round its corners are"""
    u = (u + 1) % 2 - 1; g = 1 if u >= 0 else -1; u = abs(u)
    if u < .18: x, z = (w - ax) * u / .18, zf
    elif u < .26: t = (1 - (u - .18) / .08) * math.pi / 2; x, z = w - ax + ax * math.cos(t), sf + (zf - sf) * math.sin(t)
    elif u <= .74: x, z = w + .010 * math.sin((u - .26) / .48 * math.pi), sf + (sr - sf) * (u - .26) / .48
    elif u < .82: t = (u - .74) / .08 * math.pi / 2; x, z = w - ar + ar * math.cos(t), sr + (zr - sr) * math.sin(t)
    else: x, z = (w - ar) * (1 - u) / .18, zr
    z -= bow * (x / w) ** 2 * (float(S(.28, .12, u)) - float(S(.72, .88, u))); return g * x, z
#        half width, nose, tail, corners, height at the nose, the side, the tail
TUB = [(.612, .80, -1.10, .16, .16, .955, .955, .955), (.622, .84, -1.13, .17, .17, .960, .952, .950), (.628, 1.06, -1.24, .24, .20, .945, .944, .915), (.633, 1.28, -1.36, .30, .24, .915, .932, .850), (.637, 1.45, -1.46, .32, .26, .855, .905, .765), (.644, 1.555, -1.52, .32, .27, .760, .820, .660), (.646, 1.59, -1.545, .32, .27, .640, .700, .550), (.636, 1.59, -1.54, .32, .27, .500, .540, .440), (.618, 1.56, -1.51, .32, .27, .370, .375, .360), (.604, 1.53, -1.48, .32, .27, .300, .300, .300)]
def tub(i, u, off=0.):
    w, zf, zr, ax, ar, yf, ys, yr = [np.interp(i, range(len(TUB)), [r[k] for r in TUB]) for k in range(8)]; x, z = ring(u, w, zf, zr, ax, ar); q = abs((u + 1) % 2 - 1); f, r = float(S(.285, .165, q)), float(S(.715, .835, q)); x *= 1 - .26 * float(S(.80, 1.6, z)) - .14 * float(S(-1.05, -1.5, z)); y = yf * f + yr * r + ys * (1 - f - r); y += (f * .028 + r * .020) * (1 - (x / .62) ** 2) * min(1, max(0, i - .6)) * (i < 5) * (1 if i < 4 else .5)
    p = np.array([x, y, z]); return p if not off else p + inn(x, z) * off
def inn(x, z): return nrm([-x, 0, -(z - np.clip(z, -.7, .3)) * 1.])
def house(u, v, off=0.):
    """the windows' surface: v 0 the window line, 1 the edge of the roof"""
    a, b = np.array(ring(u, .608, .79, -1.09)), np.array(ring(u, .490, .235, -.735, .15, .15, .12, -.60, .045)); x, z = a + (b - a) * v; k = .022 * math.sin(math.pi * v); d = nrm([a[0], a[1] - np.clip(a[1], -.7, .4)]); x, z = x + d[0] * (k + .012 * v ** 6 * -1), z + d[1] * k; p = np.array([x, .955 + .470 * v, z]); return p if not off else p + inn(x, z) * off
def panel(u0, u1, v0, v1, m=(.02, .02, .10, .10), r=.06, nu=6, nv=4):
    """a window: the outer edge of its frame, the hole with round corners -> two loops of (u, v)"""
    A = [(-1 + 2 * i / nu, -1) for i in range(nu)] + [(1, -1 + 2 * i / nv) for i in range(nv)] + [(1 - 2 * i / nu, 1) for i in range(nu)] + [(-1, 1 - 2 * i / nv) for i in range(nv)]; A = np.array([(q, 0) for q in []] + A, float)
    out = np.stack([(u0 + u1) / 2 + A[:, 0] * (u1 - u0) / 2, (v0 + v1) / 2 + A[:, 1] * (v1 - v0) / 2], 1); a, b, c, d = u0 + m[0], u1 - m[1], v0 + m[2], v1 - m[3]; W = np.linalg.norm(house((a + b) / 2 - .02, .5) - house((a + b) / 2 + .02, .5)) / .04 * (b - a) / 2; H = .5 * (d - c) / 2; P = A * [W, H]; r = min(r, W * .9, H * .9)
    for i, (x, y) in enumerate(P):
        if abs(x) > W - r - 1e-9 and abs(y) > H - r - 1e-9: k = np.array([math.copysign(W - r, x), math.copysign(H - r, y)]); q = np.array([x, y]) - k; P[i] = k + (nrm(q) * r if np.linalg.norm(q) > 1e-9 else 0)
    A = np.sort(np.arange(len(P))); hole = np.stack([(a + b) / 2 + P[:, 0] / W * (b - a) / 2, (c + d) / 2 + P[:, 1] / H * (d - c) / 2], 1); return out, hole
PART = ["out"]          # (what's outside isn't darkened by what's behind the sheet metal)
def groups(p): return {"out"} if p == "out" else {"out", "in"}
def add(m, V, T, col, bone, kind=PLAIN, ao=1., crease=None, s=None, part=None): m.add(V, T, col, {bone: 1.}, part or PART[0], ao, crease=crease, kind=kind, s=s)
def face(m, P, col, bone, to, kind=PAINT, closed=False, ao=1., crease=None):
    """a sheet of points, its front toward (or, to = a point: away from) …"""
    V, T = grid(P, closed); V, T = fix(V, T, to); add(m, V, T, col, bone, kind, ao, crease)
def back(m, P, col, bone, to, **k): V, T = grid(P, k.pop("closed", False)); V, T = fix(V, T, to); add(m, V, T[:, ::-1], col, bone, part="in", **k)
def pillow(m, c, r, col, bone="body", R=None, n=(14, 8), e=.42, kind=PLAIN, ao=1.):
    sq = lambda v: np.sign(v) * np.abs(v) ** e; P = [[(sq(math.sin(t) ) * sq(math.sin(a)) * r[0], sq(math.cos(t)) * r[1], sq(math.sin(t)) * sq(math.cos(a)) * r[2]) for a in np.arange(n[0]) * 2 * math.pi / n[0] + math.pi / n[0]] for t in np.linspace(0, math.pi, n[1] + 1)]; P = np.array(P); P = P if R is None else P @ np.asarray(R).T; V, T = fix(*grid(P + np.asarray(c, float))); add(m, V, T, col, bone, kind, ao)
def box(m, c, s, col, bone="body", R=None, kind=PLAIN, ao=1.):
    c, s = np.asarray(c, float), np.asarray(s, float); P = np.array([[(u * s[0], v * s[1], z * s[2]) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z in (-1, 1)]); P = P if R is None else P @ np.asarray(R).T; V, T = fix(*grid(P + c, True, True, True)); add(m, V, T, col, bone, kind, ao, 20)
def wire(m, p, r, col, bone="body", n=5, kind=PLAIN, ao=.5, up=(0, 1, 0), caps=(False, False), closed=False): p = list(p) + ([p[0], p[1]] if closed else []); V, T = tube(p, r, n, up=up, caps=caps); add(m, V, T, col, bone, kind, ao, part="ink" if kind == CHROME or ao == 0 else None)          # (ink: throws no shadow of its own)
def turned(m, c, ax, rows, col, bone="body", n=20, kind=PLAIN, cap=(True, True), ao=1., crease=36):
    """on a lathe: (how far along ax, radius)"""
    ax = nrm(ax); X = nrm(np.cross(ax, [0, 1, 0] if abs(ax[1]) < .9 else [1, 0, 0])); Y = np.cross(ax, X); c = np.asarray(c, float); V, T = grid([[c + ax * h + (X * math.cos(a) + Y * math.sin(a)) * r for a in np.arange(n) * 2 * math.pi / n] for h, r in rows], True, *cap); V, T = fix(V, T); add(m, V, T, col, bone, kind, ao, crease)
def build():
    m, g = Mesh(), Mesh(); mid = lambda y: (0, y, -.2); N = len(TUB); side_ = lambda q: "doorL" if q > 0 else "doorR"
    half = [0, .045, .09, .135, .18, .20, .22, .24, .26, .275, .33, .39, .45, .51, .575, .63, .685, .74, .76, .78, .80, .82, .865, .91, .955, 1.]; U = [-q for q in half[:0:-1]] + half[:-1] + [1.]
    # ── the body: painted outside, cream inside; the doors, the trunk's lid cut out of the same sheet
    lid = lambda a, b, i: abs(a + b) / 2 > .80 and 1 <= i < 5
    for j in range(len(U) - 1):
        a, b = U[j], U[j + 1]; c = abs(a + b) / 2; door = DOOR[0] < c < DOOR[1]; bone = side_(a + b) if door else "body"
        for i in range(N - 1): add_quad(m, [tub(i, a), tub(i, b), tub(i + 1, b), tub(i + 1, a)], GRAY, "trunk" if lid(a, b, i) else bone if i < 8 else "body", mid(.5))
    smooth(m)
    ins = [0, 3, 5, 6, 7, 8.6]
    for u0, u1, bone in ((-DOOR[1], -DOOR[0], "doorR"), DOOR + ("doorL",), (DOOR[1], 2 - DOOR[1], "body"), (-DOOR[0], DOOR[0], "body")):
        uu = np.linspace(u0, u1, 5 if bone != "body" else 13); P = [[tub(i, u, .035 if bone == "body" else .045) for u in uu] for i in ins[:-1 if bone != "body" else None]]
        if u1 < .3 and bone == "body": P = []          # (the front: the dashboard stands there)
        if P: back(m, P, CREAM * .93, bone, mid(.6), ao=1.)
        if bone != "body":          # (the door is as thick as a door)
            PART[0] = "in"; rim = [tub(i, u0) for i in range(9)] + [tub(8, u) for u in np.linspace(u0, u1, 6)[1:-1]] + [tub(i, u1) for i in range(8, -1, -1)]; rim2 = [tub(i, u0, .045) for i in range(9)] + [tub(8, u, .045) for u in np.linspace(u0, u1, 6)[1:-1]] + [tub(i, u1, .045) for i in range(8, -1, -1)]; face(m, [rim, rim2], GRAY * .9, bone, tub(4, (u0 + u1) / 2, .02), PAINT); face(m, [[tub(0, u) for u in uu], [tub(0, u, .045) for u in uu]], CREAM * .8, bone, (0, 0, 0), PLAIN); k = 1 if bone == "doorL" else -1; um = (u0 + u1) / 2
            face(m, [[tub(i, u, .056) for u in np.linspace(um - .10, um + .10, 5)] for i in (5.2, 6.8)], SEAT * .85, bone, (k * 3, .6, .1), PLAIN); wire(m, [tub(4.4, um + q, o_) for q, o_ in ((-.05, .045), (-.045, .075), (.03, .075), (.035, .045))], .008, DARK, bone); wire(m, [tub(4.3, um + k * -.11, .05), tub(4.3, um + k * -.11, .075), tub(5.0, um + k * -.09, .08)], .006, C("#c9ced6"), bone, kind=CHROME)
            PART[0] = "out"; q = tub(4.15, um + k * .115, -.018); wire(m, [q + [0, 0, .045], q + [k * .016, 0, .040], q + [k * .016, 0, -.040], q + [0, 0, -.045]], .0085, C("#d9dee2"), bone, 6, CHROME, .2)
    for k in (1, -1):
        for u in (DOOR[0] - .003, DOOR[1] + .003): back(m, [[tub(i, k * u, o_) for i in range(9)] for o_ in (.003, .075)], GRAY * .55, "body", tub(4, k * .425, .03), kind=PLAIN)
        face(m, [[tub(8, k * u, o_) for u in np.linspace(*DOOR, 6)] for o_ in (.0, .16)], DARK * 1.3, "body", (0, 0, .1), PLAIN)
        PART[0] = "in"; uu = np.linspace(.17, DOOR[0], 5); back(m, [[tub(i, k * u, .03) for u in uu] for i in (0, 3, 5, 7, 8.6)], CREAM * .80, "body", (0, .5, .5)); PART[0] = "out"          # (beside one's feet)
    # seams: what opens has a dark line round it
    ln = lambda p, r=.0036: wire(m, p, r, GRAY * .16, "body", 4, RUBBER, 0)
    for k in (1, -1): ln([tub(i, k * DOOR[0], -.0005) for i in np.linspace(0, 8, 17)] + [tub(8, k * u, -.0005) for u in np.linspace(*DOOR, 7)[1:-1]] + [tub(i, k * DOOR[1], -.0005) for i in np.linspace(8, 0, 17)])
    hood = [tub(1.05, u) for u in np.linspace(-.20, .20, 13)]; ln([tub(i, -.205) for i in np.linspace(5, 1.05, 10)] + hood[1:-1] + [tub(i, .205) for i in np.linspace(1.05, 5, 10)]); ln([tub(i, .80) for i in np.linspace(5, 1, 9)] + [tub(1, u) for u in np.linspace(.80, 1.20, 13)[1:-1]] + [tub(i, 1.20) for i in np.linspace(1, 5, 9)] + [tub(5, u) for u in np.linspace(1.20, .80, 11)[1:]])
    wire(m, [tub(i, 0) + [0, .006, .003 * (i > 3.5)] for i in np.linspace(1.4, 4.4, 11)], [(.0045, .0055)] * 11, C("#d9dee2"), "body", 6, CHROME, .2, caps=(True, True))
    for k in (1, -1):
        for u0, u1, bone in ((.215, DOOR[0] - .004, "body"), (DOOR[0] + .004, DOOR[1] - .004, side_(k)), (DOOR[1] + .004, .79, "body")): wire(m, [tub(4.75, k * u, -.004) for u in np.linspace(u0, u1, 9)], [(.0065, .0045)] * 9, C("#d9dee2"), bone, 5, CHROME, .2, caps=(True, True))
    # ── the house: posts, roof, round-cornered windows
    vs = np.linspace(0, 1, 5); up_ = lambda v: (0, 1.15, -.25)
    def post(u0, u1, bone="body", n=2): P = [[house(u, v) for u in np.linspace(u0, u1, n + 1)] for v in vs]; face(m, P, GRAY, bone, up_(0)); back(m, [[house(u, v, .022) for u in np.linspace(u0, u1, n + 1)] for v in vs], CREAM * .9, bone, up_(0), ao=1.)
    def window(u0, u1, bone, mg, r=.06, nu=6, nv=4):
        out, hole = panel(u0, u1, 0, 1, mg, r, nu, nv); face(m, [[house(*q) for q in L] for L in (out, (out * .15 + hole * .85), hole)], GRAY, bone, up_(0), closed=True); back(m, [[house(*q, .022) for q in L] for L in (out, hole)], CREAM * .9, bone, up_(0), closed=True, ao=1.)
        L = [house(*q, .004) for q in hole]; wire(m, L, [(.0125, .0085)] * (len(L) + 2), DARK, bone, 5, RUBBER, .4, closed=True); c = hole.mean(0); P = [[house(*(c + (q - c) * k), .010) for q in hole] for k in (1.0, .66, .33)]; V, T = grid(P + [[house(*c, .010)] * len(hole)], True); V, T = fix(V, T, up_(0)); add(g, V, T, "#ffffff", bone, s=lambda V: V[:, 0] * 1.1 + V[:, 1])
    window(-.235, .235, "body", (.012, .012, .055, .085), .075, 12, 5); window(.795, 1.205, "body", (.020, .020, .13, .16), .07, 10, 4)
    for k in (1, -1):
        a, b = sorted((k * DOOR[0], k * DOOR[1])); window(a, b, side_(k), (.026, .018, .05, .11) if k > 0 else (.018, .026, .05, .11), .055, 7, 5); a, b = sorted((k * .612, k * .755)); window(a, b, "body", (.004, .030, .07, .13) if k > 0 else (.030, .004, .07, .13), .055, 5, 4)
        for u0, u1 in ((.235, DOOR[0]), (DOOR[1], .612), (.755, .795)): post(k * u0, k * u1)
        for v0 in (0,): ln([house(k * DOOR[0], v, -.0005) for v in vs] + [house(k * u, 1, -.0005) for u in np.linspace(*DOOR, 6)[1:-1]] + [house(k * DOOR[1], v, -.0005) for v in vs[::-1]])
    top = [house(u, 1.) for u in U[:-1]]; ce = np.array([0, 0, -.25]); roof = lambda k, y: [np.array([p[0] * k, p[1] + y, ce[2] + (p[2] - ce[2]) * k]) for p in top]
    V, T = grid([top, roof(.985, .022), roof(.94, .046), roof(.84, .070), roof(.62, .092), roof(.32, .104), roof(.001, .108)], True); V, T = fix(V, T, (0, 1.2, -.25)); add(m, V, T, GRAY, "body", PAINT); V, T = grid([roof(.935, -.008), roof(.86, .028), roof(.6, .066), roof(.001, .082)], True); V, T = fix(V, T, (0, 1.2, -.25)); add(m, V, T[:, ::-1], CREAM, "body")
    wire(m, roof(1.004, .004), [(.0055, .007)] * (len(top) + 2), GRAY * .8, "body", 5, PAINT, .5, closed=True)
    wire(m, [tub(.12, u, -.004) + [0, .004, 0] for u in U[:-1]], [(.007, .008)] * (len(U) + 1), DARK, "body", 5, RUBBER, .5, closed=True)
    # ── fenders, running boards, lamps, bumpers
    for k in (1, -1):
        for zc, a0, a1, zl, sgn in ((1.055, -.06, math.pi + .12, 1.17, 1), (-1.02, -.10, math.pi + .06, 1.15, -1)):
            sec = [(.50, .372), (.600, .386), (.675, .384), (.728, .366), (.757, .336), (.762, .306), (.752, .294), (.735, .300)]; P = []
            for x, r in sec:
                in_ = lambda z: .585 - (.10 * float(S(.95, 1.25, z)) if sgn > 0 else .13 * float(S(-1.08, -1.35, z)))
                P.append([(k * ((in_(zc + math.cos(a) * r * zl) if x == .50 else x) - (.10 if sgn > 0 else .07) * max(0, sgn * math.cos(a)) ** 2.2 * (x > .55)), .272 + math.sin(a) * r * 1.02, zc + math.cos(a) * r * zl) for a in np.linspace(a0, a1, 15)])
            face(m, P, GRAY, "body", (k * .60, .27, zc), PAINT); wire(m, [np.array(q) for q in P[6]], .0060, C("#d9dee2"), "body", 5, CHROME, .2, caps=(True, True)); back(m, P[:6:3] + [P[6]], DARK * .8, "body", (k * .60, .27, zc))
        box(m, (k * .672, .283, .02), (.082, .016, .66), GRAY * .9, kind=PAINT); box(m, (k * .672, .3005, .02), (.070, .003, .60), DARK, kind=RUBBER)
        for i in range(5): box(m, (k * (.622 + i * .025), .3050, .02), (.004, .002, .59), DARK * 1.7, kind=RUBBER, ao=.3)
        c = np.array([k * .545, .660, 1.27]); turned(m, c, (0, .02, 1), [(-.17, .016), (-.13, .055), (-.05, .092), (.06, .104), (.085, .104)], GRAY, n=20, kind=PAINT, crease=60); turned(m, c, (0, .02, 1), [(.078, .108), (.100, .110), (.108, .101), (.100, .092)], C("#d9dee2"), n=20, kind=CHROME, cap=(False, False), ao=.3); turned(m, c, (0, .02, 1), [(.098, .094), (.116, .076), (.124, .045), (.126, .001)], C("#fff3d0"), n=20, kind=LAMP, cap=(False, True), ao=0)
        for z, kd, col in ((1.35, LEFT if k > 0 else RIGHT, "#f0a030"),): turned(m, (k * .640, .475, 1.405 - .02), (k * .35, 0, 1), [(0, .030), (.018, .030), (.028, .020), (.030, .001)], C(col), n=12, kind=kd, cap=(False, True), ao=0)
        q = np.array([k * .655, .50, -1.395]); turned(m, q, (k * .25, .10, -1), [(-.03, .044), (.012, .044), (.018, .040)], C("#d9dee2"), n=14, kind=CHROME, cap=(False, False), ao=.3); turned(m, q, (k * .25, .10, -1), [(.010, .040), (.026, .034), (.036, .018), (.038, .001)], C("#c02a22"), n=14, kind=TAIL, cap=(False, True), ao=0); turned(m, q + [k * .002, -.078, 0], (k * .25, .10, -1), [(-.03, .029), (.010, .029), (.022, .020), (.026, .001)], C("#f0a030"), n=12, kind=LEFT if k > 0 else RIGHT, cap=(False, True), ao=0)
    bump = lambda z, d, h: wire(m, bend([(-.60, h, z - d * .16), (-.52, h, z - d * .02), (-.30, h, z + d * .035), (0, h, z + d * .050), (.30, h, z + d * .035), (.52, h, z - d * .02), (.60, h, z - d * .16)], 17), [(.036, .017)] * 17, C("#d9dee2"), "body", 8, CHROME, .6, caps=(True, True)); bump(1.655, 1, .405); bump(-1.625, -1, .405)
    for x in (.20, -.20): pillow(m, (x, .415, 1.715), (.020, .056, .018), C("#d9dee2"), n=(8, 6), e=.7, kind=CHROME); pillow(m, (x, .415, -1.685), (.020, .056, .018), C("#d9dee2"), n=(8, 6), e=.7, kind=CHROME)
    for i in range(6): h = .655 - i * .034; w = .17 + .012 * i; wire(m, [tub(np.interp(h, [.500, .640, .760], [7, 6, 5]), u, -.004) for u in np.linspace(-.18 * w / .30, .18 * w / .30, 7)], [(.0085, .006)] * 7, C("#d9dee2"), "body", 5, CHROME, .5, caps=(True, True))
    for z, d in ((1.735, 1), (-1.655, -1)): box(m, (0, .345 if d > 0 else .53, z if d > 0 else -1.575), (.150, .040, .005), C("#f4e9c8"), ao=.2); [box(m, (-.105 + i * .042, .345 if d > 0 else .53, (z if d > 0 else -1.575) + d * .0056), (.011, .021 if i != 3 else .004, .001), C("#33405e"), ao=0) for i in range(6)]
    turned(m, tub(3.4, -.70, -.002), (-1, .15, 0), [(0, .036), (.010, .036), (.014, .030)], GRAY, n=16, kind=PAINT, ao=.4)
    for k in (1, -1):          # wipers, asleep
        a = house(.02 * k + .055, .045, -.016); wire(m, [house(.055 * k + .055, -.02, -.016), house(.055 * k + .055, .03, -.020)], .008, DARK, n=6, kind=RUBBER); wire(m, [house(.055 * k + .055, .03, -.020), house(.055 * k - .085, .060, -.018)], .0042, DARK, n=5, kind=RUBBER, caps=(True, True))
    o = tub(0, DOOR[0] + .022, -.02); wire(m, [o, o + [.05, .045, .0], o + [.070, .075, 0]], .0055, C("#d9dee2"), "doorL", 5, CHROME); turned(m, o + [.095, .105, .012], (0, 0, -1), [(-.030, .010), (-.022, .038), (0, .052), (.006, .052)], C("#d9dee2"), "doorL", 16, CHROME, ao=.2); turned(m, o + [.095, .105, .012], (0, 0, -1), [(.0062, .047), (.0066, .001)], C("#b9d0dc"), "doorL", 16, CHROME, cap=(False, True), ao=0)
    # ── wheels
    for n_, x, z in WH:
        k = 1 if x > 0 else -1; c = np.array([x, .270, z]); turned(m, c, (k, 0, 0), [(-.058, .150), (-.060, .235), (-.046, .262), (-.030, .270), (.030, .270), (.046, .262), (.060, .235), (.055, .172)], TYRE, n_, 24, RUBBER, (True, False), .8, 60); turned(m, c, (k, 0, 0), [(.0605, .228), (.0625, .216), (.0600, .196)], C("#e9e3d3"), n_, 24, PLAIN, (False, False), .4)
        turned(m, c, (k, 0, 0), [(.052, .175), (.060, .172), (.060, .160), (.030, .148), (.026, .100)], GRAY * 1.05, n_, 24, PAINT, (False, False), .8, 50); turned(m, c, (k, 0, 0), [(.026, .108), (.050, .098), (.064, .070), (.070, .030), (.071, .001)], C("#d9dee2"), n_, 20, CHROME, (False, True), .4)
    # ── inside: floor, dashboard, seats
    PART[0] = "in"
    V, T = grid([[(x, .205 + (.055 if abs(x) < .06 and z > -.55 else 0), z) for x in (-.58, -.075, -.055, .055, .075, .58)] for z in (.95, .40, -.52, -.56, -1.02)], False); V, T = fix(V, T, (0, -3, 0)); add(m, V, T, C("#77705f"), "body", WOOL); box(m, (0, .190, -.03), (.60, .010, 1.06), DARK * .6); box(m, (0, .55, .93), (.52, .36, .012), DARK)
    for k in (1, -1): box(m, (k * .33, .212, .32), (.17, .006, .21), DARK * 1.4, kind=RUBBER)
    zd = .565; ya, yb = .735, .925; X = [(-.585, -.515), (-.165, .585)]          # (the dashboard, with a hole for the glove compartment)
    for a, b in X: box(m, ((a + b) / 2, (ya + yb) / 2, zd + .03), ((b - a) / 2, (yb - ya) / 2, .03), CREAM * .96)
    box(m, (-.34, ya + .012, zd + .03), (.175, .012, .03), CREAM * .96); box(m, (-.34, yb - .012, zd + .03), (.175, .012, .03), CREAM * .96); box(m, (-.34, .83, zd + .165), (.178, .075, .004), DARK); [box(m, (-.34, h, zd + .10), (.178, .003, .07), DARK * 1.2) for h in (.762, .900)]; [box(m, (x, .83, zd + .10), (.003, .072, .07), DARK * 1.2) for x in (-.516, -.164)]
    box(m, (-.34, .830, zd - .004), (.170, .066, .006), CREAM * .90, "glove"); wire(m, [(-.365, .875, zd - .010), (-.36, .875, zd - .022), (-.32, .875, zd - .022), (-.315, .875, zd - .010)], .0045, C("#d9dee2"), "glove", 5, CHROME, .2)
    for i in range(11): box(m, (-.34 + .003 * math.sin(i * 5.1), .770 + i * .0096, zd + .085 + .002 * math.cos(i * 3.3)), (.112, .0040, .058), C(["#fbf3dc", "#f6e7a8", "#fbf3dc"][i % 3]) * (1 - .05 * (i % 2)), R=rot([0, 1, 0], .03 * math.sin(i * 2.7)), ao=.8)          # (tickets: all her own)
    F_ = [[house(u, .0, .012) + [0, -.012, 0] for u in np.linspace(-.262, .262, 15)], [np.array([house(u, 0)[0] * .97, .938, min(zd + .06, house(u, 0)[2] - .02)]) for u in np.linspace(-.262, .262, 15)], [np.array([house(u, 0)[0] * .96, .930, min(zd - .004, house(u, 0)[2] - .03)]) for u in np.linspace(-.262, .262, 15)], [np.array([house(u, 0)[0] * .96, .912, min(zd - .006, house(u, 0)[2] - .03)]) for u in np.linspace(-.262, .262, 15)]]; V, T = grid(F_, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; add(m, V, T, SEAT * .80, "body")
    def dial(x, y_, r, marks, big=3):
        c = np.array([x, y_, zd - .001]); d = (0, 0, -1); turned(m, c, d, [(0, r * 1.14), (.012, r * 1.12), (.013, r * .98), (.004, r * .96)], C("#d9dee2"), n=22, kind=CHROME, cap=(False, False), ao=.2); turned(m, c, d, [(.003, r), (.0036, .001)], C("#fbf5e2"), n=22, kind=DIAL, cap=(False, True), ao=0)
        for i, a in enumerate(marks): l = r * (.20 if i % big == 0 else .10); q = c + [-math.sin(a) * (r * .90 - l / 2), math.cos(a) * (r * .90 - l / 2), -.0045]; box(m, q, (.0022 if i % big == 0 else .0012, l / 2, .0006), DARK, R=rot([0, 0, 1], a), ao=0)
        return c
    # (she sits behind it, so her right is x < 0: the hands go round that way)
    c = dial(.33, .845, .056, np.linspace(-2.2, 2.2, 13)); pos = {"needle": c + [0, 0, -.006]}; box(m, c + [0, .021, -.0072], (.0016, .025, .0007), "#c0392b", "needle", ao=0); turned(m, c, (0, 0, -1), [(.005, .007), (.010, .006)], DARK, "needle", 10, ao=0)
    c = dial(0, .845, .052, np.arange(12) * math.pi / 6); pos |= {"hourhand": c + [0, 0, -.006], "minutehand": c + [0, 0, -.007]}; box(m, c + [0, .012, -.0066], (.0028, .015, .0006), DARK, "hourhand", ao=0); box(m, c + [0, .018, -.0080], (.0017, .023, .0006), DARK, "minutehand", ao=0); turned(m, c, (0, 0, -1), [(.006, .005), (.010, .004)], DARK, "minutehand", 10, ao=0)
    for i, x in enumerate((.115, .165)): turned(m, (x, .80, zd), (0, 0, -1), [(0, .005), (.016, .005), (.017, .012), (.026, .011)], DARK, n=10, ao=.3)
    # the wheel in her hands
    A = AXIS; X = np.array([1., 0, 0]); Y = np.cross(A, X); P = [STEER + X * math.cos(a) * .158 + Y * math.sin(a) * .158 for a in np.arange(28) * math.pi / 14]; wire(m, P, [(.0105, .0115)] * 30, C("#efe6d0"), "steer", 7, GLOSS, .3, up=A, closed=True); turned(m, STEER - A * .008, A, [(-.02, .030), (.004, .040), (.014, .034), (.018, .012), (.0185, .001)], DARK, "steer", 16, GLOSS, ao=.3)
    for a in (.25, math.pi - .25, -math.pi / 2): d = X * math.cos(a) + Y * math.sin(a); wire(m, [STEER + d * .02 - A * .004, STEER + d * .155], [(.0045, .012), (.004, .009)], C("#d9dee2"), "steer", 6, CHROME, .3, up=A)
    wire(m, [STEER - A * .012, STEER - A * .34], .022, DARK, n=8); wire(m, [STEER - A * .07, STEER - A * .055 + X * .10], [.004, .005], DARK, n=5, caps=(True, True)); pillow(m, STEER - A * .054 + X * .108, (.010, .010, .010), DARK, n=(7, 5), e=1.)
    for x, s_ in ((.24, .028), (.33, .028), (.42, .020)): wire(m, [(x, .60, .80), (x, .36, .66)], .007, DARK, n=5); box(m, (x, .335, .645), (s_, .038, .006), DARK * 1.4, R=rot([1, 0, 0], .5), kind=RUBBER)
    wire(m, [(0, .25, .30), (0, .44, .24)], [.008, .007], C("#d9dee2"), n=6, kind=CHROME); pillow(m, (0, .455, .237), (.019, .019, .019), DARK, n=(9, 6), e=1., kind=GLOSS); box(m, (0, .30, -.02), (.018, .014, .10), DARK * 1.4, R=rot([1, 0, 0], .28))
    for x in (.33, -.33): seat(m, x)
    pillow(m, (0, .365, -.79), (.555, .080, .215), SEAT, n=(20, 8), e=.34); pillow(m, (0, .650, -1.02), (.555, .235, .060), SEAT, R=rot([1, 0, 0], -.20), n=(20, 8), e=.34)
    for x in (.18, -.18): wire(m, [(x, .447, -.60), (x, .449, -.90)], .0035, SEAT * .6, n=4, ao=.3)
    back(m, [[tub(i, u, .03) for u in np.linspace(.82, 1.18, 5)] for i in (0, .3)], CREAM * .8, "body", mid(.6)); P = [[house(u, 0, .012) + [0, -.01, 0] for u in np.linspace(.77, 1.23, 11)], [np.array([house(u, 0)[0] * .95, .905, -1.02]) for u in np.linspace(.77, 1.23, 11)]]; V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; add(m, V, T, SEAT * .8, "body")
    for k in (1, -1): R_ = rot([1, 0, 0], .75); box(m, (k * .24, 1.390, .140), (.150, .048, .006), CREAM * .92, R=R_)
    wire(m, [(0, 1.445, .16), (0, 1.41, .19)], .005, DARK, n=5); pillow(m, (0, 1.385, .195), (.085, .026, .008), DARK, n=(14, 6), e=.6); box(m, (0, 1.385, .1865), (.074, .019, .001), C("#b9d0dc"), kind=CHROME, ao=0)
    # the trunk: a clean tray
    box(m, (0, .50, -1.30), (.40, .006, .15), C("#77705f"), kind=WOOL); box(m, (0, .68, -1.125), (.44, .19, .006), DARK * 1.4); [box(m, (x, .60, -1.28), (.006, .10, .15), DARK * 1.4) for x in (.405, -.405)]
    back(m, [[tub(i, u, .016) for u in np.linspace(.815, 1.185, 9)] for i in (1.1, 2.5, 3.8, 4.95)], DARK * 1.5, "trunk", (0, .6, -.9), ao=.6); wire(m, [tub(4.55, 1 + q, -.012 if abs(q) < .02 else .0) for q in (-.03, -.018, .018, .03)], .007, C("#d9dee2"), "trunk", 5, CHROME, .3)
    m.done(); g.done(); h = tub(4, DOOR[0]); pos |= {"doorL": np.array([h[0], .6, h[2]]), "doorR": np.array([-h[0], .6, h[2]]), "trunk": tub(1, 1), "glove": np.array([-.34, .764, zd]), "steer": STEER, **{n_: np.array([x, .270, z]) for n_, x, z in WH}}
    return JOINTED(m, g, [("root", None, np.zeros(3)), ("body", "root", np.array([0, .3, 0]))] + [(n_, "root" if n_[:5] == "wheel" else "body", p) for n_, p in pos.items()], {"axis": AXIS.tolist()})
WH = [("wheelFL", .668, 1.055), ("wheelFR", -.668, 1.055), ("wheelRL", .668, -1.02), ("wheelRR", -.668, -1.02)]
class JOINTED:
    def __init__(s, m, g, bones, extras): s.m, s.g, s.bones, s.extras = m, g, bones, extras
Q_ = []
def add_quad(m, P, col, bone, c): Q_.append((np.array(P), col, bone, np.asarray(c, float)))
def smooth(m):
    """the tub, sheet by sheet (the same part together), with the light going smoothly over the cuts"""
    P = np.concatenate([q[0] for q in Q_]); T = []
    for i, (p, _, _, c) in enumerate(Q_): f = np.cross(p[1] - p[0], p[2] - p[0]); t = [(0, 1, 2), (0, 2, 3)]; t = t if f @ (p.mean(0) - np.array([0, c[1], np.clip(p.mean(0)[2], -.9, .7)])) > 0 else [(a, d, b) for a, b, d in t]; T += [[i * 4 + x for x in y_] for y_ in t]
    T = np.array(T); N = normals(P, T)
    for b in sorted({q[2] for q in Q_}):
        ix = [i for i, q in enumerate(Q_) if q[2] == b]; v = np.concatenate([np.arange(i * 4, i * 4 + 4) for i in ix]); q = np.round(P[v] * 2e4).astype(np.int64); _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); t = np.concatenate([T[[i * 2, i * 2 + 1]] for i in ix]); at = {x: inv[k] for k, x in enumerate(v)}; t = np.array([[at[x] for x in y_] for y_ in t]); m.add(P[v][first], t, GRAY, {b: 1.}, "out", 1., N=N[v][first], kind=PAINT)
    Q_.clear()
def seat(m, x):
    pillow(m, (x, .375, -.075), (.215, .085, .215), SEAT, n=(16, 8), e=.38); R_ = rot([1, 0, 0], -.16); pillow(m, (x, .690, -.300), (.210, .250, .062), SEAT, R=R_, n=(16, 9), e=.38); wire(m, [(x - .215, .385, .10), (x - .218, .39, -.27)], .006, SEAT * .55, n=5); wire(m, [(x + .215, .385, .10), (x + .218, .39, -.27)], .006, SEAT * .55, n=5)
    for i in range(3): q = R_ @ np.array([0, .10 - i * .115, .063]); wire(m, [np.array([x + d, .690, -.300]) + q + R_ @ np.array([0, 0, -abs(d) ** 3 * 1.2]) for d in (-.165, 0, .165)], .0032, SEAT * .6, n=4, ao=.2)
    for g in (1, -1): box(m, (x + g * .16, .235, -.075), (.012, .05, .19), DARK)
