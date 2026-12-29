"""IMA, Lulu's and Dina's mother. The regular game's Ima (a dark sheitel, a purple top, a long skirt, a gold chain) with Lulu's face, twenty-five years on: the same head, eyes, brows and
mouth, out of lulu.py; only the lids are heavier. It's two in the morning, she has a dish towel over her shoulder and she's resting."""
from folk import *
import lulu as L
SKIN, TOP, SKIRT, HC, MY = L.SKIN * [.985, .96, .95], C("#8a2aa6"), C("#4a466e"), L.HC, L.MY
J = {**L.J, "hs": .98}
BONES = [b for b in L.BONES if not b[0].startswith("hT")]

def face(m):
    e = lambda x, y, z, a, b, d, k=.04: ("e", HC + [x, y, z], (a, b, d), k); H = L.head(); H.sh += [e(0, -.150, .060, .094, .052, .074, .09), e(.094, -.098, .068, .060, .050, .056, .07), e(-.094, -.098, .068, .060, .050, .056, .07)]
    F = Face(H, HC, SKIN, m); F.cheek = (.100, -.062, MY)
    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = np.tile(SKIN, (len(p), 1)); t = np.exp(-(x ** 2 / .017 ** 2 + (y + .046) ** 2 / .015 ** 2)) * S(.18, .20, z); return k * (1 - t[:, None] * .55) + C("#e88a78") * t[:, None] * .55
    F.head((0, -.10, 1.), paint, rings=21, seg=36, back=138)
    F.eyes(.078, .010, .0430, .0520, iris="#371b0e", r=(.0385, .0480), rest=.24, low=.07, tilt=-.05, wing=.14, lashw=.0062, lash="#1c0f0c", look=(.0090, .0100), bulge=.005, crease=.84, sq=.72, wide=.04, slant=1., glad=True, old=.5, shadow="#c58f8c")
    F.blush(.114, -.066, .038, .029, "#ee7f86", .62)
    F.brows([(.027, .078), (.064, .0925), (.102, .087), (.127, .070)], .0062, "#4a2c22", up=.016, mad=(-.019, .004), sad=(.017, -.013), lift=.0060, off=.0022)
    F.mouth(MY, dict(w=.0290, c=.0055, tu=.0075, tl=.0095, bow=.40), lip="#b8465c", inside="#4a0f1a", teeth=.011,
            smile=dict(w=.048, c=.0195, tu=.0046, tl=.0062, o=.0015), laugh=dict(w=.051, c=.0225, u=.006, l=.032, p=.75, tu=.0046, tl=.0060, o=.0025), frown=dict(w=.0290, c=-.0110, dy=.002, tl=.0066), open=dict(w=.0270, u=.004, l=.0255, tu=.0058, tl=.0070), oo=dict(w=.0160, u=.0060, l=.0125, p=.5, tu=.0080, tl=.0090, o=.008, t=.4),
            ee=dict(w=.0400, c=.0060, u=.0040, l=.0120, p=.4, tu=.0048, tl=.0058), press=dict(w=.0280, c=-.0010, tu=.0020, tl=.0026, dy=-.001), smirk=dict(w=.0330, c=.0085, sk=.0095))
    F.line([(.036, -.052), (.058, -.074), (.063, -.098)], .0015, .20, mv={"smile": ((.010, .006), 1.6), "laugh": ((.012, .006), 1.9)})
    F.line([(.044, -.060), (.074, -.067), (.104, -.056)], .0015, .22)
    for a, b in ((.018, .030), (.002, .002)): F.line([(.124, a), (.136, (a + b) / 2 + .001), (.148, b)], .0014, .34, mv={"smile": ((0, 0), 1.9), "laugh": ((0, 0), 2.3)})
def sweep(m, part):
    """hers: parted on her left, brushed across her forehead in one soft roll, the rest behind her ear"""
    for a0, a1, y0, y1, puff, nc, sd in ((.40, -1.18, .172, -.010, .030, 5, 0.), (.36, 1.12, .176, .000, .016, 3, .5)):
        per, k = 4, 12; n = nc * per; P, K = [], []; sk = lambda y: math.sqrt(max(0, 1 - min(1, abs(y) / .2409) ** 2.25))
        for i in range(k):
            t = i / (k - 1); r = []
            for j in range(n + 1):
                u = j / n; f = 1. if j % per == 0 else abs((j / per % 1) - .5) * 2; ys, ye = y0 + (.238 - y0) * u ** .7, y1 + .145 * u; y = ys - (ys - ye) * t ** 1.55; a = a0 + (a1 - a0) * t * (1 - .06 * u); q = sk(y); o = -.012 + (.012 + .006 * (1 - u)) * S(0, .10, u) + puff * math.sin(math.pi * min(1, u * .86 + .10)) * math.sin(math.pi * min(1, t * .80 + .14)) + .006 * S(.1, .3, u) - .0075 * f ** 2 * S(.02, .25, t) * S(0, .1, u); r.append(HC + [math.sin(a) * (L.HR[0] * 1.04 * q + o), y, math.cos(a) * (L.HR[2] * 1.04 * q + o)]); K.append(1.10 - .26 * f ** 2 * S(.02, .3, t) - .12 * (1 - S(0, .15, u)))
            P.append(r)
        V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (f * (V[T].mean(1) - HC)).sum() < 0 else T; SV = np.tile(np.linspace(0, .34, n + 1) + sd, k); m.add(V, T, np.array(K)[:, None] * L.G, {"head": 1.}, part, 1., kind=HAIR, s=lambda v: SV)
def hair(m):
    """the same kind of sheitel as her daughter's, down to her shoulders and turned under"""
    n0, at = len(m.V), len(m.W); L.sheitel(m, sweep)
    for i in range(n0, len(m.V)):
        q = m.V[i] - HC; n = len(q)
        if any("1" in b for w in m.W[at:at + n] for b in w):
            y = np.where(q[:, 1] < -.08, -.08 + (q[:, 1] + .08) * .66, q[:, 1]); k = 1 + .10 * S(-.02, -.16, y) - .30 * S(-.19, -.29, y); m.V[i] = np.stack([q[:, 0] * k, y, q[:, 2] * k + .012 * S(-.1, -.2, y)], 1) + HC
            for a in range(n): m.W[at + a] = L.hairw(m.V[i][a])
        at += n
TR = [(.925, .180, .160, .150, 0, .004), (.935, .188, .168, .156, 0, .004), (.975, .186, .166, .154, 0, .004), (.985, .180, .160, .148, 0, .010), (1.05, .178, .160, .144, 0, .012), (1.12, .184, .172, .144, 0, .006), (1.185, .194, .186, .146, 0, 0), (1.24, .192, .180, .144, 0, 0), (1.285, .176, .148, .132, 0, 0), (1.318, .140, .112, .110, 0, 0), (1.338, .098, .086, .088, 0, 0)]
SR = [(.370, .286, .276, .280, 0, .030), (.380, .290, .280, .284, 0, .030), (.425, .284, .272, .276, 0, .028), (.470, .276, .262, .268, 0, .025), (.560, .258, .240, .248, 0, .020), (.660, .236, .214, .224, 0, .014), (.760, .212, .188, .200, 0, .008), (.860, .188, .164, .172, 0, .003), (.960, .166, .146, .146, 0, 0)]
def clothes(m):
    tw = torsow(J); V, T = fix(*grid(shell(SR, 28, (7, .4)))); m.add(V, T, lambda v, n: SKIRT * (.84 + .18 * S(.35, .9, v[:, 1]))[:, None], tw, "all")
    V, T = fix(*grid(shell([SR[0], (.374, .270, .260, .264, 0, .030), (.50, .245, .235, .24, 0, .02)], 28, (7, .4)))); m.add(V, T[:, ::-1], SKIRT * .45, tw, "all")
    col = lambda v, n: TOP * (.88 + .14 * S(.92, 1.25, v[:, 1]))[:, None]; V, T = fix(*grid(shell(TR, 26, (6, .8)))); m.add(V, T, col, tw, "all", kind=WOOL)
    sleeves(m, J, col, [.034, .072, .077, .070, .065, .062, .060, .058, .054, .046], "all", to=.97, n=10, start=-.066, rings=11, cuff=(.034, .006, TOP * .84), kind=WOOL, lining="#3a1248", wrinkle=.003)
    V, T = tube([(math.sin(a) * .094, 1.336 - .012 * max(0, math.cos(a)), math.cos(a) * .082) for a in np.arange(21) * math.pi / 10], .0085, 6, up=(0, 1, 0), caps=(False, False)); m.add(V, T, TOP * .84, {"chest": .8, "neck": .2}, "all", kind=WOOL)
    s = surfof(TR, (6, .8)); V, T = tube([s(y, a, .007) for a, y in ((-1.05, 1.318), (-.80, 1.297), (-.45, 1.276), (0, 1.266), (.45, 1.276), (.80, 1.297), (1.05, 1.318))], .0052, 5, up=(0, 1, 0)); m.add(V, T, "#f0b93a", {"chest": 1.}, "all", .3, kind=GOLD)
    V, T = ball(s(1.258, 0, .010), (.010, .012, .006), 7, 5); m.add(V, T, "#f0b93a", {"chest": 1.}, "all", .3, kind=GOLD)
def towel(m):
    """a dish towel over her left shoulder: always"""
    s = surfof(TR, (6, .8)); X = .135; A, B = [], []
    def line(x): return [s(1.10, math.asin(min(.95, x / .185)), .012), s(1.17, math.asin(min(.95, x / .195)), .014), s(1.24, math.asin(min(.95, x / .195)), .014), np.array([x, 1.312 - .10 * max(0, x - .12), .112]), np.array([x, 1.352 - .22 * max(0, x - .10), .035]), np.array([x, 1.350 - .22 * max(0, x - .10), -.040]), np.array([x, 1.300 - .10 * max(0, x - .12), -.112]), s(1.23, math.pi - math.asin(min(.95, x / .195)), .014), s(1.15, math.pi - math.asin(min(.95, x / .195)), .014)]
    P = np.array([bend(line(x), 15) for x in np.linspace(.082, .182, 5)]).transpose(1, 0, 2); V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * (V[T].mean(1) - [.12, 1.2, 0])).sum() > 0 else T[:, ::-1]; r = np.repeat(np.arange(15), 5); K = np.where(np.isin(r, (1, 2, 12, 13))[:, None], C("#4a83b8"), C("#f3eee0")); w = lambda p: (lambda k: {"chest": 1 - k, "armL": k})(.35 * float(S(.13, .19, p[0])) * float(S(1.24, 1.32, p[1])))
    m.add(V, T, K, w, "towel", .8); m.add(V, T[:, ::-1], K * .7, w, "towel", .4)
def things(m):
    """a bowl of soup (on the bone `bag`, its middle at the bottom), a ladle (right hand)"""
    w = {"bag": 1.}; a = np.arange(18) * math.pi / 9; P = [[(math.sin(t) * r, y, math.cos(t) * r) for t in a] for r, y in ((.042, 0), (.046, .006), (.066, .022), (.082, .048), (.088, .066), (.082, .066), (.078, .056))]; V, T = fix(*grid(P, True, True, False), (0, .03, 0)); m.add(V, T, lambda v, n: np.where((v[:, 1] > .060)[:, None], C("#4a83b8"), C("#f4efe4")), w, "bowl", .6, crease=40, kind=GLOSS)
    P = [[(math.sin(t) * r, .056, math.cos(t) * r) for t in a] for r in (.079, .04)]; V, T = grid(P, True, False, True); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if f[:, 1].sum() > 0 else T[:, ::-1]; m.add(V, T, lambda v, n: C("#c98a3a") * (.85 + .3 * h01(3) * np.sin(v[:, :1] * 90) * np.cos(v[:, 2:] * 80)), w, "bowl", .2, kind=GLOSS)
    for i in range(7): q = (.05 * math.sin(i * 2.4) * (.5 + .5 * h01(i)), .057, .05 * math.cos(i * 2.4) * (.5 + .5 * h01(i, 1))); V, T = ball(q, (.009, .005, .006), 5, 3); m.add(V, T, ("#f0dcae", "#e8772e", "#f0dcae")[i % 3], w, "bowl", .3)
    h = np.array(J["sh"]) * [-1, 1, 1] + AD * [-1, 1, 1] * (J["up"] + J["fo"] + .072 * J["hs"]) + PN * [-1, 1, 1] * .020; X, Y, up = AD * [-1, 1, 1], PN * [-1, 1, 1], np.array([0, 0, 1.]); Q = lambda x, y, z: h + X * x + Y * y + up * z; w = {"propR": 1.}
    V, T = tube([Q(0, 0, .13), Q(.004, 0, .10), Q(0, 0, 0), Q(0, 0, -.16), Q(.006, 0, -.24)], [.004, .0075, .0065, .0055, .005], 6, up=(1, 0, 0)); m.add(V, T, "#b9c0c8", w, "ladle", .5, kind=GOLD); V, T = ball(Q(.034, 0, -.250), (.038, .038, .030), 10, 6, warp=lambda p: np.where(p[..., 2:] > .008, p * [1, 1, 0] + [0, 0, .008], p)); m.add(V, T, "#b9c0c8", w, "ladle", .5, kind=GOLD)
def build():
    f, b = Mesh(), Mesh(); face(f); L.SKIN, keep = SKIN, L.SKIN; L.rest(b); L.SKIN = keep; hands(b, J, SKIN, None, "all"); hair(b); clothes(b); towel(b); things(b)
    legs(b, J, C("#26222e"), [(.55, .060, 0), (.66, .058, -.004), (.78, .053, -.006), (.90, .041, -.003), (1.02, .038, 0)], n=9); shoes(b, J, "#1c181e", "#100e12", L=.135, W=.052, H=.062, open_=.6)
    b.P = ["hair" if p == "sheitel" else p for p in b.P]; base = {"all", "hair", "towel"}
    return J, f.done(), b.done(), lambda p: {p} if p in ("bowl", "ladle") else base, {"wear": {"hair": 1, "towel": 1}, "up": J["up"], "fo": J["fo"], "hs": J["hs"], "headc": HC.tolist(), "face": [.078, .010, .043, .052, MY], "locks": {n: [L.lockat(a, y).round(4).tolist() for y in (L.Y1, 1.425, 1.300)] for n, a in L.LOCKS.items()}}
