"""THE SIDEWALK: a hundred people seen from above, and what they can have on (3d/js/features/fivemin/crowd.js puts them together: a handful of draws for all of them).
One mesh, many parts. stuff.x = 16 × part (PARTS) + joint (what moves with what), stuff.y = whose colour (SLOT); the vertex colour is only light and dark. One size, 1.66 m, feet at 0, front to +z. Ordinary faces, all the same one: big eyes, a nose, a mouth that can fall open."""
from folk import *
THINGS = ("crowd",); FAR = .28
PARTS = ["body", "trousers", "dress", "short", "bob", "bun", "tail", "cloud", "wreath", "cap", "sunhat", "paperhat", "pillbox", "scarf", "fedora", "beard", "mustache", "glasses", "bag", "paddle", "apron", "blouse", "coat"]
SKIN, HAIR_, TOP, BOTTOM, SHOE, ACC, OWN = range(7)
TORSO, HEAD, ARML, ARMR, THL, THR, SKIRT, EYE, MOUTH, SHL, SHR = range(11)
UPPER = {"trousers", "blouse", "coat"}
def SEEN(p): return {"body", p} if p in ("dress", "coat") else {"body", "trousers", "blouse", p} if p not in ("body", "trousers", "blouse") else {"body", "trousers", "blouse", "short"}
HC = np.array([0, 1.478, .012]); HR = np.array([.172, .180, .170]); GR = np.ones(3)
def build():
    m = Mesh()
    def add(V, T, part, joint, slot, k=1., ao=1., crease=None): m.add(V, T, (C(k) if isinstance(k, str) else GR * k), {}, part, ao, crease=crease, kind=slot, s=lambda v: np.full(len(v), 16. * PARTS.index(part) + joint))
    H = lambda x, y, z: HC + [x, y, z]; hv = lambda v: HC + nrm(np.asarray(v, float)) * HR
    # the head: an egg with fuller cheeks, a nose, ears
    P = []
    for i in range(8):
        t = math.pi * i / 7; r = []
        for a in np.arange(11) * 2 * math.pi / 11: d = np.array([math.sin(t) * math.sin(a), -math.cos(t), math.sin(t) * math.cos(a)]); r.append(HC + d * HR * (1 + .06 * S(.1, -.7, d[1]) * S(-.4, .5, d[2])) + [0, 0, 0])
        P.append(r)
    V, T = fix(*grid(P)); add(V, T, "body", HEAD, SKIN); V, T = ball(H(0, -.040, .176), (.024, .022, .026), 4, 3); add(V, T, "body", HEAD, SKIN, .97, .4)
    for g in (1, -1): V, T = ball(H(g * .172, -.018, .005), (.014, .032, .022), 4, 2); add(V, T, "body", HEAD, SKIN, .94, .5)
    def disc(c, rx, ry, n, off, tilt=0): c = np.asarray(c, float); q = np.arange(n) * 2 * math.pi / n; p = [hv([c[0] + math.cos(a) * rx, c[1] + math.sin(a) * ry, 1.0]) for a in q]; p = np.array(p + [hv([c[0], c[1], 1.0])]); p = p + nrm(p - HC) * off; T = np.array([[i, (i + 1) % n, n] for i in range(n)]); return fix(p, T, HC)
    for g in (1, -1): V, T = disc((g * .42, .04), .215, .265, 8, .0035); add(V, T, "body", EYE, OWN, "#f6f2ea", 0); V, T = disc((g * .41, .02), .135, .175, 7, .0065); add(V, T, "body", EYE, OWN, "#2a1a12", 0); V, T = disc((g * .41 - .05, .10), .042, .052, 4, .0085); add(V, T, "body", EYE, OWN, "#ffffff", 0); V, T = grid([[hv([g * x, y + d, 1]) + nrm(hv([g * x, y, 1]) - HC) * .005 for x, y in ((.18, .42), (.42, .50), (.68, .40))] for d in (-.035, .035)], False); T = np.where((np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])[:, 2] < 0)[:, None], T[:, ::-1], T); add(V, T, "body", HEAD, HAIR_, .75, 0)
    V, T = disc((0, -.60), .20, .055, 8, .0045); add(V, T, "body", MOUTH, OWN, "#8a2f34", 0)
    # neck, arms, hands, shoes
    V, T = tube([(0, 1.24, 0), (0, 1.37, .008)], [.058, .056], 6, up=(0, 0, 1), caps=(False, False)); add(V, T, "body", TORSO, SKIN, .92)
    for g, a, th, sh in ((1, ARML, THL, SHL), (-1, ARMR, THR, SHR)):
        p = [np.array([g * x, y, z]) for x, y, z in ((.150, 1.235, 0), (.196, 1.205, 0), (.232, 1.07, -.004), (.246, .965, .006), (.250, .860, .034), (.250, .800, .052))]; V, T = tube(p[:4], [.030, .060, .052, .050], 5, up=(0, 0, 1), caps=(True, False)); add(V, T, "body", a, TOP); V, T = tube([p[2], p[4], p[5]], [.041, .036, .031], 5, up=(0, 0, 1), caps=(False, False)); add(V, T, "body", a, SKIN); V, T = ball((g * .250, .755, .062), (.030, .048, .040), 5, 3); add(V, T, "body", a, SKIN)
        V, T = ball((g * .085, .034, .036), (.050, .036, .108), 6, 3); add(V, T, "body", sh, SHOE)
        V, T = tube([(g * .085, .83, 0), (g * .088, .62, .002), (g * .088, .43, .004)], [.098, .088, .072], 6, up=(0, 0, 1), caps=(False, False)); add(V, T, "trousers", th, BOTTOM); V, T = tube([(g * .088, .46, .004), (g * .086, .25, 0), (g * .086, .055, .004)], [.073, .066, .064], 6, up=(0, 0, 1), caps=(False, False)); add(V, T, "trousers", sh, BOTTOM)
        V, T = tube([(g * .080, .50, 0), (g * .082, .28, -.004), (g * .085, .045, .004)], [.050, .046, .033], 5, up=(0, 0, 1), caps=(False, False)); add(V, T, "dress", sh, SKIN, .96)
    shell_ = lambda R, n: fix(*grid([[(math.sin(a) * w, y, math.cos(a) * (f if math.cos(a) > 0 else b)) for a in np.arange(n) * 2 * math.pi / n] for y, w, f, b in R], True, False, True))
    V, T = shell_([(.775, .176, .152, .160), (.90, .172, .150, .146), (1.06, .184, .150, .142), (1.18, .182, .128, .130), (1.262, .120, .086, .092), (1.290, .066, .060, .062)], 9); add(V, T, "blouse", TORSO, TOP)
    V, T = shell_([(.930, .150, .134, .136), (1.06, .176, .160, .140), (1.18, .176, .134, .128), (1.262, .118, .084, .090), (1.290, .066, .060, .062)], 9); add(V, T, "dress", TORSO, TOP); V, T = shell_([(.36, .262, .244, .262), (.55, .236, .220, .234), (.76, .200, .184, .194), (.935, .154, .138, .140)], 11); add(V, T, "dress", SKIRT, BOTTOM)
    V, T = shell_([(.52, .226, .200, .212), (.72, .212, .186, .190), (.90, .196, .172, .166), (1.06, .204, .172, .162), (1.18, .200, .148, .148), (1.266, .130, .096, .102), (1.292, .074, .068, .070)], 10); add(V, T, "coat", TORSO, TOP, 1.); V, T = tube([(0, .53, .204), (0, .90, .178), (0, 1.17, .154)], [(.004, .010)] * 3, 4, up=(0, 0, 1)); add(V, T, "coat", TORSO, ACC, 1., .3)
    # hair, close to the head: from the crown down to lo(angle)
    def crop(part, lo, k, slot=HAIR_, n=12, rows=3, puff=0., joint=HEAD, c=1.):
        P = []
        for i in range(rows + 1):
            r = []
            for j, a in enumerate(np.arange(n) * 2 * math.pi / n): e = lo(abs(math.atan2(math.sin(a), math.cos(a)))) / HR[1]; t0 = math.acos(max(-1, min(1, e / k))); t = t0 * i / rows; q = k + puff * math.sin(j * 2.4 + i * 1.7); r.append(HC + np.array([math.sin(t) * math.sin(a), math.cos(t), math.sin(t) * math.cos(a)]) * HR * q)
            P.append(r)
        V, T = fix(*grid(P, True, True, False), HC); add(V, T, part, joint, slot, c)
    I = lambda *q: (lambda a: np.interp(a, [0, .5, .95, 1.25, 1.9, math.pi], q)); crop("short", I(.112, .098, .050, -.010, -.080, -.095), 1.12); crop("bob", I(.112, .096, .030, -.090, -.150, -.165), 1.19); crop("cloud", I(.112, .096, .040, -.050, -.100, -.110), 1.24, puff=.035); crop("bun", I(.118, .100, .050, -.030, -.090, -.100), 1.115); V, T = ball(H(0, .135, -.120), (.072, .068, .068), 7, 5); add(V, T, "bun", HEAD, HAIR_, .96); crop("tail", I(.118, .100, .050, -.030, -.090, -.100), 1.115); V, T = tube([H(0, .060, -.160), H(0, .020, -.235), H(0, -.120, -.255), H(0, -.260, -.225)], [.026, .046, .044, .010], 6, up=(1, 0, 0)); add(V, T, "tail", HEAD, HAIR_, .95)
    V, T = fix(*grid([[H(math.sin(a) * .180 * k, y, math.cos(a) * .178 * k) for a in np.linspace(1.35, 2 * math.pi - 1.35, 10)] for y, k in ((-.090, .93), (-.03, 1.03), (.035, 1.04), (.060, .97))], False), HC); add(V, T, "wreath", HEAD, HAIR_)
    # what one puts on it
    crop("cap", I(.105, .100, .080, .060, .030, .020), 1.19, ACC); V, T = grid([[H(math.sin(a) * r, .100 - .010 * k, .060 + math.cos(a) * r * 1.0 + k * .02) for a in np.linspace(-1.05, 1.05, 6)] for r, k in ((.140, 0), (.220, 1))], False); T = T if np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]])[1] > 0 else T[:, ::-1]; add(V + [0, .006, 0], T, "cap", HEAD, ACC, .92); add(V, T[:, ::-1], "cap", HEAD, ACC, .55)
    def hat(part, R, slot=ACC, n=12, z=-.004): V, T = fix(*grid([[H(math.sin(a) * r, y, math.cos(a) * r + z) for a in np.arange(n) * 2 * math.pi / n] for r, y in R], True, False, True), H(0, .10, 0)); add(V, T, part, HEAD, slot, 1., crease=50)
    hat("sunhat", [(.17, .062), (.325, .040), (.330, .048), (.196, .080), (.190, .150), (.130, .205), (.004, .212)]); hat("sunhat", [(.194, .078), (.200, .084), (.197, .112), (.192, .114)], OWN); hat("fedora", [(.17, .098), (.255, .094), (.259, .103), (.186, .112), (.180, .172), (.148, .220), (.060, .206), (.004, .204)], OWN); m.K[-1][:] = C("#1d1d24")
    hat("pillbox", [(.152, .118), (.154, .124), (.154, .200), (.142, .208), (.004, .208)]); hat("pillbox", [(.155, .130), (.158, .132), (.158, .148), (.155, .150)], OWN); m.K[-1][:] = C("#e6b64a")
    V, T = fix(*grid([[H(math.sin(a) * w, y + .030 * abs(math.cos(a)) ** 3 * (y > .1), math.cos(a) * d) for a in np.arange(14) * math.pi / 7] for w, d, y in ((.180, .186, .098), (.182, .190, .165), (.070, .188, .235))], True, False, True), H(0, .12, 0)); add(V, T, "paperhat", HEAD, OWN, "#fbf8ef", 1., 40)
    crop("scarf", I(.090, .060, -.040, -.120, -.150, -.160), 1.17, ACC); V, T = ball(H(0, -.110, -.150), (.050, .060, .040), 6, 4); add(V, T, "scarf", HEAD, ACC, .9)
    # beard, mustache, glasses
    V, T = grid([[hv([math.sin(a) * 1.0, y, math.cos(a)]) * 1.0 + nrm([math.sin(a), y, math.cos(a)]) * o + [0, d, 0] for a in np.linspace(-1.25, 1.25, 8)] for y, o, d in ((-.42, .004, 0), (-.62, .024, -.004), (-.90, .030, -.030), (-1.35, .012, -.040))], False); T = T if (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * (V[T].mean(1) - HC)).sum() > 0 else T[:, ::-1]; add(V, T, "beard", HEAD, HAIR_)
    V, T = tube([hv([x, y, 1]) + [0, 0, .010] for x, y in ((-.26, -.50), (-.10, -.40), (.10, -.40), (.26, -.50))], [(.004, .005), (.012, .011), (.012, .011), (.004, .005)], 5, up=(0, 1, 0)); add(V, T, "mustache", HEAD, HAIR_, 1., .3)
    for g in (1, -1): V, T = tube([hv([g * .42 + math.cos(a) * .28, .04 + math.sin(a) * .32, 1]) + [0, 0, .014] for a in np.arange(9) * math.pi / 4], .0062, 4, up=(0, 0, 1), caps=(False, False)); add(V, T, "glasses", HEAD, OWN, "#23222a", 0)
    # what they carry, what they wear for work
    V, T = tube([(.10, 1.275, .04), (-.02, 1.13, .164), (-.17, .92, .17), (-.225, .84, .03), (-.12, 1.02, -.16), (.06, 1.24, -.10)], [(.004, .012)] * 6, 4, up=(0, 1, .3)); add(V, T, "bag", TORSO, ACC, .8, .4); V, T = ball((-.262, .770, .03), (.045, .085, .100), 8, 5); add(V, T, "bag", TORSO, ACC)
    a = np.array([0, .25, 1.]); a /= np.linalg.norm(a); o = np.array([-.250, .752, .075]); V, T = tube([o - a * .55, o, o + a * .55], .013, 5, up=(1, 0, 0)); add(V, T, "paddle", ARMR, OWN, "#c08a4c", .5); V, T = tube([o + a * .50, o + a * .62, o + a * .85, o + a * .92], [(.012, .014), (.010, .060), (.010, .066), (.006, .030)], 6, up=(1, 0, 0)); add(V, T, "paddle", ARMR, OWN, "#d9a765", .5)
    ap = [[(math.sin(q) * w, y, math.cos(q) * f) for q in np.linspace(-1, 1, 5) * k] for y, w, f, k in ((.50, .200, .205, 1.0), (.78, .198, .186, 1.0), (.94, .194, .176, .95), (1.16, .196, .166, .45))]; V, T = grid(ap, False); T = T if np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]])[2] > 0 else T[:, ::-1]; add(V, T, "apron", TORSO, OWN, "#fbf8ef", .6); add(V, T[:, ::-1], "apron", TORSO, OWN, "#b9b4a8", .6)
    return {"crowd": m.done()}
