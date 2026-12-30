"""LULU, as the story needs her: the regular game's Lulu (the same outline, colours, fringe, glasses pushed up, height), with a face that can say something without a word, hands with
fingers, and hair that hangs from her head instead of being a shell. Her clothes are NOT here: they are the regular game's own shapes (3d/assets/lulu/*.bin), worn over this skeleton, so
she has on whatever the player bought (3d/js/features/fivemin/lulu.js). Her hair is drawn in greys and gets its colour in the game."""
from folk import *
SKIN = C("#ffd2b0"); HC = np.array([0, 1.594, .0066]); HR = np.array([.209, .218, .2024]); MY = -.118
# her joints are the regular Lulu's (3d/blender/lulu/body.py), only her arms rest 40 degrees out, as everybody's here
J = dict(hips=(0, .80, 0), spine=(0, .95, 0), chest=(0, 1.14, 0), neck=(0, 1.33, 0), head=(0, 1.40, 0), hair=(0, 1.70, -.03), sh=(.220, 1.300, 0), up=.210, fo=.222, hs=.96, thigh=(.095, .80, 0), shin=(.095, .44, 0), foot=(.095, .085, 0))
# the chains her hair hangs on: name -> (angle round her head, 0 = the front), each a joint at 1.555 and one at 1.40
LOCKS = {"hLF": .98, "hLB": 2.20, "hB": math.pi, "hRB": -2.20, "hRF": -.98}; Y1, Y2, Y3 = 1.555, 1.400, 1.225
ALSO = tuple({"all", "handL", "handR"} | q for q in ({"sheitel"}, {"avigail"}, {"bouncy"}, {"avigail", "tower"}))
def lockat(a, y, r=.205): return np.array([math.sin(a) * r, y, HC[2] + math.cos(a) * r * .97])
BONES = [q for n, a in LOCKS.items() for q in ((n + "1", "head", lockat(a, Y1)), (n + "2", n + "1", lockat(a, Y2)))] + [("hT1", "head", (0, 1.80, -.02)), ("hT2", "hT1", (0, 2.08, -.02))]

def hairw(p):
    a = math.atan2(p[0], p[2] - HC[2]); k1, k2 = float(S(1.60, 1.47, p[1])), float(S(1.45, 1.33, p[1])); N = list(LOCKS); A = [.98, 2.20, math.pi, 2 * math.pi - 2.20, 2 * math.pi - .98]; q = a % (2 * math.pi); w = {"head": 1 - k1}
    if q <= A[0]: m = {N[0]: 1.}
    elif q >= A[-1]: m = {N[-1]: 1.}
    else: i = max(k for k in range(len(A)) if A[k] <= q); f = float(S(0, 1, (q - A[i]) / (A[i + 1] - A[i]))); m = {N[i]: 1 - f, N[i + 1]: f}
    for n, f in m.items(): w[n + "1"] = w.get(n + "1", 0) + k1 * (1 - k2) * f; w[n + "2"] = w.get(n + "2", 0) + k1 * k2 * f
    return w

# ───────────── her face ─────────────
def head():
    c = HC; e = lambda x, y, z, a, b, d, k=.04: ("e", c + [x, y, z], (a, b, d), k)
    return Head([e(0, .012, -.006, .203, .206, .194), e(0, -.062, .022, .176, .132, .160, .10), e(0, -.150, .078, .070, .046, .060, .10), e(.088, -.062, .090, .064, .054, .060, .09), e(-.088, -.062, .090, .064, .054, .060, .09), e(0, -.044, .212, .0220, .0200, .0285, .012)])
def face(m):
    H = head(); F = Face(H, HC, SKIN, m); F.cheek = (.100, -.062, MY)
    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = np.tile(SKIN, (len(p), 1)); f = S(0, .06, z)
        t = np.exp(-(x ** 2 / .016 ** 2 + (y + .046) ** 2 / .014 ** 2)) * S(.18, .20, z); return k * (1 - t[:, None] * .62) + C("#f28c78") * t[:, None] * .62
    F.head((0, -.10, 1.), paint, rings=21, seg=38, back=138)
    F.eyes(.078, .012, .0440, .0560, iris="#371b0e", r=(.0405, .0515), rest=.13, low=.02, tilt=-.04, wing=.20, lashw=.0068, lash="#1c0f0c", look=(.0090, .0100), bulge=.005, crease=.80, sq=.72, wide=.02, slant=1., glad=True)
    F.blush(.114, -.066, .038, .029, "#f77488")
    F.brows([(.028, .083), (.064, .0965), (.102, .092), (.126, .077)], .0058, "#8b8b8b", up=.015, mad=(-.020, .004), sad=(.017, -.013), lift=.0060, off=.0022, kind=11)
    F.mouth(MY, dict(w=.0265, c=.0050, tu=.0085, tl=.0105, bow=.42), lip="#d8435a", inside="#4a0f1a", teeth=.011,
            smile=dict(w=.046, c=.0195, tu=.0050, tl=.0066, o=.0015), laugh=dict(w=.050, c=.0225, u=.006, l=.034, p=.75, tu=.0050, tl=.0062, o=.0025), frown=dict(w=.0275, c=-.0110, dy=.002, tl=.0070), open=dict(w=.0260, u=.004, l=.0270, tu=.0062, tl=.0072), oo=dict(w=.0150, u=.0060, l=.0125, p=.5, tu=.0085, tl=.0095, o=.008, t=.4),
            ee=dict(w=.0390, c=.0060, u=.0040, l=.0125, p=.4, tu=.0050, tl=.0060), press=dict(w=.0260, c=-.0010, tu=.0020, tl=.0026, dy=-.001), smirk=dict(w=.0310, c=.0085, sk=.0095))
    return F

# ───────────── her hair (greys: the game gives it the salon's colour) ─────────────
G = np.array([.62, .62, .62])
def cap(m, part, lo, k0=1.075, n=26, rows=6, w={"head": 1.}, tone=1., back=0.):
    """close to her head: from the crown down to lo(angle) (metres under HC's height); back: how much lower it lies where other hair covers it"""
    top = HR[1] * k0; P = []; A = np.arange(n) * 2 * math.pi / n
    def r_(y): v = min(1, abs(y / k0) / HR[1]); q = math.sqrt(max(0, 1 - v ** 2.25)); return HR[0] * q * k0, HR[2] * q * k0
    for i in range(rows + 1):
        r = []
        for a in A: f = lo(math.atan2(math.sin(a), math.cos(a))); t = i / rows * math.acos(max(-1, min(1, f / top))); y = top * math.cos(t); rx, rz = r_(y); b = 1 + back * .26 - back * 1.26 * S(.98, 1.35, abs(math.atan2(math.sin(a), math.cos(a)))); r.append(HC + np.array([rx * math.sin(a), y, rz * math.cos(a)]) * b)
        P.append(r)
    V, T = fix(*grid(P, True), HC); m.add(V, T, G * tone, w, part, 1., kind=HAIR, s=lambda v: np.arctan2(v[:, 0], v[:, 2] - HC[2]) * .22)
def lock(m, part, pts, R, n=8, k=9, s0=0., w=hairw, tone=1., up=None, wave=0.):
    """one thick lock of strands: pts, R [(across, thick)], pointed at its end; flat side toward her head"""
    P = bend(pts, k); r = np.stack([np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(R)), [q[i] for q in R]) for i in (0, 1)], 1)
    d = nrm(np.gradient(P, axis=0)); rowsP = []
    for i in range(k):
        o = (P[i] - HC) * [1, 0, 1] if up is None else np.asarray(up, float); o = nrm(o - d[i] * (o @ d[i])); s_ = np.cross(d[i], o); rowsP.append([P[i] + s_ * math.cos(q) * r[i, 0] + o * math.sin(q) * r[i, 1] * (1 + .16 * math.cos(q * 5 + s0 * 9)) for q in np.arange(n) * 2 * math.pi / n])
    V, T = grid(rowsP, True, True, True); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); c = P[np.argmin(((V[T].mean(1)[:, None] - P[None]) ** 2).sum(2), 1)]; T = T[:, ::-1] if (f * (V[T].mean(1) - c)).sum() < 0 else T; S0 = np.concatenate([np.tile(np.cos(np.arange(n) * 2 * math.pi / n) * r[:, 0].max() * 1.0 + s0, k), [s0, s0]])
    K = np.concatenate([np.repeat(np.linspace(1.02, .90, k), n), [1., .88]])[:, None] * G * tone; m.add(V, T, K[:len(V)], w, part, 1., kind=HAIR, s=lambda v: S0[:len(v)])
def fringe(m, part):
    """hers: a soft roll across her forehead, brushed to one side, in seven strokes that end in points"""
    nc, per = 7, 4; n = nc * per; ts = [0, .16, .36, .56, .74, .88, .97, 1.0]; P, K = [], []; sk = lambda y: math.sqrt(max(0, 1 - min(1, abs(y) / .2409) ** 2.25))
    for i, t in enumerate(ts):
        r = []
        for j in range(n + 1):
            u = j / n * 2 - 1; c = j / per; cl = int(min(nc - 1, c)); f = 1. if j % per == 0 else abs((c % 1) - .5) * 2; a1 = u * 1.10; a0 = .10 + u * .62; a = a0 + (a1 - a0) * t ** .8 - .10 * math.sin(math.pi * t) * (1 - abs(u)); low = .106 - .050 * abs(u + .12) ** 1.7 + .004 * math.sin(cl * 2.3); y = .222 - .030 * u * u + (low - .222 + .030 * u * u) * t + .024 * f ** 1.5 * S(.55, 1., t); o = -.002 + .010 * S(0, .2, t) + .034 * math.sin(math.pi * min(1, t * .80 + .06)) ** 1.1 - .010 * f ** 2 * S(.1, .7, t) - .012 * S(.9, 1., t); q = sk(y); r.append(HC + [math.sin(a) * (HR[0] * 1.04 * q + o), y, math.cos(a) * (HR[2] * 1.04 * q + o)]); K.append((1.10 - .30 * f ** 2 * S(.1, .8, t)) * (1 - .12 * S(.8, 1., t)))
        P.append(r)
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (f * (V[T].mean(1) - HC)).sum() < 0 else T; SV = np.tile(np.linspace(0, 1, n + 1) * .42, len(ts)); m.add(V, T, np.array(K)[:, None] * G, {"head": 1.}, part, 1., kind=HAIR, s=lambda v: SV)
    sel = [(i, j) for i in (4, 7) for j in range(n + 1)]; Vi = np.array([(V[i * (n + 1) + j] - HC) * [.93, 1, .93] + HC if i == 4 else V[i * (n + 1) + j] for i, j in sel]); Vi, Ti = grid(Vi.reshape(2, -1, 3), False); f = np.cross(Vi[Ti[:, 1]] - Vi[Ti[:, 0]], Vi[Ti[:, 2]] - Vi[Ti[:, 0]]); Ti = Ti[:, ::-1] if (f * (Vi[Ti].mean(1) - HC)).sum() > 0 else Ti; m.add(Vi, Ti, G * .45, {"head": 1.}, part, .4, kind=HAIR, s=lambda v: v[:, 0])          # (its underside)
def sheitel(m, front=fringe):
    """long and full: a skin of hair in clumps that end in points, two thick locks in front that lie on her shoulders"""
    part = "sheitel"; nc, per = 11, 4; n = nc * per; a0, a1 = .86, 2 * math.pi - .86; top = HR[1] * 1.105; ys = [.2409, .232, .200, .140, .060, -.030, -.120, -.210, -.290, -.350, -.392]; P, K = [], []
    A = np.linspace(a0, a1, n + 1)
    for i, y in enumerate(ys):
        r, kk = [], []
        for j, a in enumerate(A):
            c = j / per; f = abs((c % 1) - .5) * 2; f = 1. if j % per == 0 else f; cl = int(min(nc - 1, c)); end = -.392 + .034 * math.sin(cl * 2.4 + .6) + .095 * S(2.0, 1.1, min(a, 2 * math.pi - a)); yy = y if i < 7 else -.210 + (y + .210) * (end + .210) / (-.392 + .210); g = f ** 2 * S(.17, -.05, y); lift = f ** 1.6 * .036 * S(-.24, -.392, y); v = min(1, abs(max(yy, -.075)) / .2409); q = math.sqrt(max(0, 1 - v ** 2.25)); full = .030 * S(.12, -.08, y) + .012 * math.sin(y * 21 + cl) * S(-.05, -.2, y) - .046 * S(-.24, -.40, y); tuck = .050 * S(-.12, -.30, y); rr = q * .231 + full - g * .013 * (1 + 1.2 * S(-.1, -.35, y)); mid = A[min(n, cl * per + per // 2)]; aa = a + (mid - a) * .55 * S(-.27, -.395, y); r.append(HC + [math.sin(aa) * rr, yy + lift, math.cos(aa) * rr * .985 - tuck * max(0, -math.cos(aa))* .2 + .018 * S(-.1, -.3, y) * max(0, -math.cos(aa))]); kk.append((1.06 - .30 * g) * (1 - .10 * S(-.2, -.4, y)))
        P.append(r); K += kk
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); o = V[T].mean(1) - HC - [0, -.1, 0]; T = T[:, ::-1] if (f * o * [1, .2, 1]).sum() < 0 else T; SV = np.tile(np.linspace(0, 1, n + 1) * 1.25, len(ys)); m.add(V, T, np.array(K)[:, None] * G, hairw, part, 1., kind=HAIR, s=lambda v: SV)
    i0 = 5 * (n + 1); sel = [(i, j) for i in (5, 7, 9) for j in range(0, n + 1, 2)]; Vi = np.array([(V[i * (n + 1) + j] - HC) * [.93, 1, .93] + HC for i, j in sel]).reshape(3, -1, 3); Vi, Ti = grid(Vi, False); f = np.cross(Vi[Ti[:, 1]] - Vi[Ti[:, 0]], Vi[Ti[:, 2]] - Vi[Ti[:, 0]]); o = Vi[Ti].mean(1) - HC - [0, -.1, 0]; Ti = Ti[:, ::-1] if (f * o * [1, .2, 1]).sum() > 0 else Ti; m.add(Vi, Ti, G * .42, hairw, part, .4, kind=HAIR, s=lambda v: np.arctan2(v[:, 0], v[:, 2]) * .2)          # (what one sees of it from below: dark)
    cap(m, part, lambda a: .135 - .225 * S(.62, 1.10, abs(a)), 1.10, 26, 5, back=.05)
    for g in (1, -1):
        lock(m, part, [HC + [g * x, y, z] for x, y, z in ((.120, .175, .105), (.182, .100, .112), (.207, .010, .108), (.206, -.090, .108), (.190, -.180, .122), (.176, -.265, .148), (.176, -.340, .160), (.180, -.392, .160))], [(.030, .018), (.044, .024), (.050, .030), (.050, .032), (.050, .033), (.050, .030), (.040, .024), (.012, .008)], 9, 12, s0=.2 + g, tone=1.04)
        lock(m, part, [HC + [g * x, y, z] for x, y, z in ((.165, .110, .050), (.214, .010, .052), (.218, -.110, .050), (.206, -.180, .058), (.200, -.235, .066), (.196, -.272, .070))], [(.030, .018), (.046, .026), (.050, .030), (.046, .028), (.034, .022), (.010, .008)], 7, 8, s0=.7 + g, tone=.98)
    front(m, part)
def curl(m, part, a, y, L, R, r, i, w=hairw, tone=1., n=7, k=9):
    """one fat lock that swings once to the side and turns up at its end. Its strands run along it, as in the long hair: round a ball they looked like the rings of a tree"""
    g = 1 if a < math.pi else -1; P = []
    for t in np.linspace(0, 1, 8): e = float(S(.60, 1., t)); rr = R + .022 * math.sin(math.pi * t) + .046 * e; b = a + g * (.13 * math.sin(t * 4.4) + .10 * e); P.append(HC + [math.sin(b) * rr, y - L * min(t, .78 + (t - .78) * .1) + .030 * e, math.cos(b) * rr * .97])
    lock(m, part, P, [(r * .70, r * .46), (r * 1.05, r * .78), (r * 1.12, r * .86), (r * 1.06, r * .82), (r * .96, r * .74), (r * .72, r * .56), (r * .26, r * .22)], n, k, i * .37, w, tone)
def bouncy(m):
    """Fabio's BIG & BOUNCY: a cloud of big soft waves down to her shoulders, every end turned up"""
    part = "bouncy"; nc, per = 12, 5; n = nc * per; a0, a1 = .90, 2 * math.pi - .90; ys = [.2409, .232, .200, .150, .100, .055, .010, -.035, -.080, -.125, -.170, -.215, -.255, -.292, -.322]; A = np.linspace(a0, a1, n + 1); P, K = [], []
    for i, y in enumerate(ys):
        r, kk = [], []
        for j, a in enumerate(A):
            c = j / per; f = 1. if j % per == 0 else abs((j % per) / per - .5) * 2; cl = int(min(nc - 1, c)); side_ = min(a, 2 * math.pi - a); on = float(S(.15, .02, y)); q = math.sqrt(max(0, 1 - min(1, abs(max(y, -.075)) / .2409) ** 2.25)); ph = y * 27 + 1.1 * math.sin(a * 2.0) + .9 * math.sin(cl * 2.4)
            end = float(S(-.235, -.322, y)); full = .062 * S(.17, -.06, y) - .030 * S(-.10, -.26, y) * (1 - end); wv = on * (.017 * math.sin(ph) + .004 * math.sin(cl * 5.1)); g = f ** 2 * S(.17, .02, y); rr = q * .231 + full + wv - .024 * g + .007 * end * (1 - f ** 2 * .5); mid = (A[cl * per] + A[cl * per + per]) / 2; aa = a + (mid - a) * .20 * end + on * .070 * math.cos(ph) * (1 - .4 * end)
            yy = y + (.018 * math.sin(cl * 2.4 + .6) + .092 * S(2.15, 1.3, side_)) * S(-.05, -.30, y) + .034 * f ** 2.6 * end; r.append(HC + [math.sin(aa) * rr, yy, math.cos(aa) * rr * .985]); kk.append((1.05 + .10 * on * math.sin(ph) - .34 * g) * (1 - .16 * end * f))
        P.append(r); K += kk
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); o = V[T].mean(1) - HC - [0, -.1, 0]; T = T[:, ::-1] if (f * o * [1, .2, 1]).sum() < 0 else T; SV = np.tile(np.linspace(0, 1, n + 1) * 1.25, len(ys)); m.add(V, T, np.array(K)[:, None] * G, hairw, part, 1., kind=HAIR, s=lambda v: SV)
    sel = [(i, j) for i in (6, 10, 13) for j in range(0, n + 1, 3)]; Vi = np.array([(V[i * (n + 1) + j] - HC) * [.90, 1, .90] + HC for i, j in sel]).reshape(3, -1, 3); Vi, Ti = grid(Vi, False); f = np.cross(Vi[Ti[:, 1]] - Vi[Ti[:, 0]], Vi[Ti[:, 2]] - Vi[Ti[:, 0]]); o = Vi[Ti].mean(1) - HC - [0, -.1, 0]; Ti = Ti[:, ::-1] if (f * o * [1, .2, 1]).sum() > 0 else Ti; m.add(Vi, Ti, G * .42, hairw, part, .4, kind=HAIR, s=lambda v: np.arctan2(v[:, 0], v[:, 2]) * .2)          # (what one sees of it from below: dark)
    cap(m, part, lambda a: .135 - .200 * S(.62, 1.10, abs(a)), 1.12, 26, 5, back=.05)
    for g in (1, -1):          # (two waves beside her face)
        lock(m, part, [HC + [g * x, y, z] for x, y, z in ((.118, .178, .104), (.186, .112, .108), (.226, .030, .100), (.212, -.050, .124), (.236, -.130, .112), (.212, -.205, .134), (.226, -.262, .136), (.250, -.268, .146))], [(.030, .020), (.050, .032), (.058, .042), (.056, .040), (.060, .044), (.056, .040), (.046, .034), (.026, .022)], 8, 13, s0=.2 + g, tone=1.05)
        lock(m, part, [HC + [g * x, y, z] for x, y, z in ((.190, .080, .040), (.250, -.010, .046), (.240, -.100, .060), (.258, -.185, .044), (.238, -.248, .060), (.258, -.274, .064))], [(.030, .020), (.054, .034), (.056, .038), (.052, .038), (.044, .034), (.026, .022)], 7, 10, s0=.7 + g, tone=.98)
    fringe(m, part)
def towerw(p): k1, k2 = float(S(1.78, 1.92, p[1])), float(S(2.02, 2.18, p[1])); return {"head": 1 - k1, "hT1": k1 * (1 - k2), "hT2": k1 * k2}
def avigail(m):
    """THE 'AVIGAIL': a tower. It goes up in a coil and it isn't finished when one thinks it is; curls at her ears and in her neck"""
    part = "avigail"; cap(m, part, lambda a: .135 - .225 * S(.70, 1.2, abs(a)) - .085 * S(1.7, 2.2, abs(a)), 1.12, 26, 7); i = 40
    for y, R, r, aa in ((-.010, .205, .056, (1.25, -1.25)), (-.030, .204, .066, np.linspace(1.80, 2 * math.pi - 1.80, 6)), (-.120, .192, .064, np.linspace(2.05, 2 * math.pi - 2.05, 5)), (-.205, .160, .058, np.linspace(2.45, 2 * math.pi - 2.45, 3))):
        for a in aa: i += 1; curl(m, part, a, y + .055 + .020 * (h01(i, 1) - .5), .150, R, r * .74, i, k=8, tone=.96 + .12 * h01(i, 2))
    A = np.linspace(1.3, 2 * math.pi - 1.3, 13); P = [[HC + [math.sin(a) * r, y, math.cos(a) * r * .97] for a in A] for y, r in ((.03, .212), (-.06, .206), (-.14, .186), (-.22, .140))]; V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - HC) * [1, 0, 1]).sum() > 0 else T[:, ::-1]          # (what one sees between the curls: more hair)
    for q in (T, T[:, ::-1]): m.add(V, q, G * .50, hairw, part, .5, kind=HAIR, s=lambda v: np.arctan2(v[:, 0], v[:, 2]) * .3)
    fringe(m, part)
    k, tn = 40, 4.1; P, R = [], []
    for i in range(k): t = i / (k - 1); a = t * tn * 2 * math.pi + .4; q = .078 * (1 - t) ** .8 + .014; P.append(HC + [math.sin(a) * q, .205 + .600 * t, -.016 + math.cos(a) * q]); R.append(.094 * (1 - .62 * t) * (1 + .13 * math.cos(i * 2.1)) * (1 if 0 < i < k - 1 else .5))
    V, T = tube(P, R, 8, up=(0, 1, 0)); m.add(V, T, lambda v, n: G * (.86 + .20 * S(-.6, .7, n[:, 1]))[:, None], towerw, "tower", 1., kind=HAIR, s=lambda v: (v[:, 1] * 1.3 + np.linalg.norm(v[:, [0, 2]] - [0, HC[2] - .016], axis=1) * 1.2))
def shades(m):
    """pushed up into her hair, as she always has them"""
    up, out = nrm([0, .60, -.80]), nrm([0, .80, .60]); w = {"head": 1.}; dark = "#17131b"
    for g in (1, -1):
        c = HC + [g * .073, .226, .130]; sd = nrm([g, 0, -.22]); a = np.arange(14) * 2 * math.pi / 14; pt = lambda f, t, d: c + sd * g * f * .062 * math.sin(t) + up * f * .044 * math.cos(t) + out * d
        V, T = fix(*grid([[pt(f, t, d) for t in a] for f, d in ((0, .016), (.6, .013), (.88, .007))]), c - out * .1); m.add(V, T, lambda v, n: C("#40303f") * (1 - .30 * ((v - c) @ up / .044))[:, None], w, "shades", .2, kind=GLOSS)
        V, T = fix(*grid([[pt(f, t, d) for t in a] for f, d in ((.84, .004), (.90, .013), (1.03, .011), (1.04, -.012))]), c - out * .1); m.add(V, T, dark, w, "shades", .4, kind=GLOSS)
        h_ = lambda y: math.sqrt(max(0, 1 - (y / .2409) ** 2.25)) * .231; q = lambda t, y, o: HC + [g * math.sin(t) * (h_(y) + o), y, math.cos(t) * (h_(y) + o)]; V, T = tube([c + sd * .060, q(.98, .186, .020), q(1.25, .160, .014), q(1.52, .130, .008), q(1.72, .108, -.004)], [(.004, .007)] * 5, 5, up=(0, 1, 0)); m.add(V, T, dark, w, "shades", .4, kind=GLOSS)
    V, T = tube([HC + [x, .230 + y, .142] for x, y in ((-.022, 0), (0, .005), (.022, 0))], .0045, 5, up=(0, 1, 0)); m.add(V, T, dark, w, "shades", .3, kind=GLOSS)
def rest(m):
    V, T = tube([(0, 1.325, -.006), (0, 1.36, -.006), (0, 1.40, -.003), (0, 1.445, .0), (0, 1.48, .006)], [(.066, .086), (.060, .063), (.058, .059), (.062, .064), (.07, .075)], 12, up=(0, 0, 1), caps=(False, False)); m.add(V, T, SKIN * [.98, .93, .90], lambda p: {"head": float(S(1.38, 1.44, p[1])), "neck": float(S(1.32, 1.375, p[1])) * (1 - float(S(1.38, 1.44, p[1]))), "chest": 1 - float(S(1.32, 1.375, p[1]))}, "all", kind=SKINNY)
    for g in (1, -1): V, T = ball(HC + [g * .196, -.020, .004], (.016, .034, .024), 7, 5); m.add(V, T, SKIN * [.99, .90, .87], {"head": 1.}, "all", kind=SKINNY)
def build():
    f, b = Mesh(), Mesh(); F = face(f); rest(b); hands(b, J, SKIN, None, "hand", fat=.93); sheitel(b); bouncy(b); avigail(b); shades(b)
    hairs = {"sheitel": {"all", "sheitel", "shades"}, "bouncy": {"all", "bouncy"}, "avigail": {"all", "avigail", "tower"}, "tower": {"all", "avigail", "tower"}, "shades": {"all", "sheitel", "shades"}}
    return J, f.done(), b.done(), lambda p: hairs.get(p, {"all", "sheitel"}) | {"handL", "handR"}, {"wear": {"handL": 1, "handR": 1, "sheitel": 1, "shades": 1}, "up": J["up"], "fo": J["fo"], "hs": J["hs"], "headc": HC.tolist(), "face": [float(q) for q in F.eye] + [MY], "locks": {n: [lockat(a, y).round(4).tolist() for y in (Y1, Y2, Y3)] for n, a in LOCKS.items()}}
