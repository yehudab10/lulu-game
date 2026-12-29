"""ETTIE, nineteen, who'll be Bubbe (old: bubbe.py). The same round face, the same gold glasses, a pencil in her bun already; purple with flowers, a pink belt. Nothing on her ears."""
from youth import *
SKIN, HAIR_, ROBE, PINK = C("#f6c6a4"), C("#54301f"), C("#7b4a9c"), C("#d8577c")
J = dict(hips=(0, .770, -.004), spine=(0, .860, -.006), chest=(0, .970, -.006), neck=(0, 1.108, .002), head=(0, 1.150, .012), hair=(0, 1.42, -.05), sh=(.132, 1.052, -.003), up=.180, fo=.174, hs=.86, thigh=(.066, .745, 0), shin=(.061, .405, .006), foot=(.059, .080, -.020))
HC = np.array([0, 1.310, .030]); MY = -.094
def face(m):
    c = HC; e = lambda x, y, z, a, b, d, k=.03: ("e", c + [x, y, z], (a, b, d), k)
    H = Head([e(0, .016, -.004, .184, .182, .175), e(0, -.070, .030, .142, .106, .130, .07), e(.088, -.050, .080, .070, .056, .062, .05), e(-.088, -.050, .080, .070, .056, .062, .05), e(0, -.148, .092, .044, .034, .040, .07), e(0, -.036, .183, .0235, .0205, .0225, .020), e(.018, -.041, .172, .0125, .0105, .013, .012), e(-.018, -.041, .172, .0125, .0105, .013, .012)])
    F = Face(H, HC, SKIN, m); F.cheek = (.092, -.050, MY)
    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = np.tile(SKIN, (len(p), 1)); f = S(0, .06, z); b = np.exp(-((x - .098) ** 2 / .036 ** 2 + (y + .054) ** 2 / .029 ** 2)) * f; k = k * (1 - b[:, None] * .68) + C("#f3846f") * b[:, None] * .68
        t = np.exp(-(x ** 2 / .022 ** 2 + (y + .036) ** 2 / .020 ** 2)) * S(.17, .19, z); return k * (1 - t[:, None] * .4) + C("#f0957a") * t[:, None] * .4
    F.head((0, -.10, 1.), paint, rings=19, seg=34, back=140)
    F.eyes(.067, .018, .0385, .0430, iris="#6b3d1e", r=(.0285, .0315), rest=.10, low=.08, lid="#edb795", shadow="#d79a7c", tilt=-.05, wing=.12, lashw=.0054, look=(.0110, .011), slant=1., glad=True)
    F.brows([(.030, .072), (.055, .088), (.082, .086), (.110, .066)], .0066, "#4a2a1c", up=.018, mad=(-.020, .003), sad=(.017, -.011))
    F.mouth(MY, dict(w=.040, c=.0085, tu=.0055, tl=.0068, bow=.3), lip="#d4606a", teeth=.012, smile=dict(w=.057, c=.0270, tu=.0048, tl=.0060, dy=-.003, o=.0025), frown=dict(w=.036, c=-.013, dy=.001), open=dict(w=.038, u=.007, l=.028, p=.55, t=.8), oo=dict(w=.018, u=.0060, l=.0080, p=.5, o=.007, tu=.007, tl=.008), ee=dict(w=.046, u=.006, l=.007, c=.009, p=.4), press=dict(w=.029, tu=.0024, tl=.0028, c=-.002, o=-.002), laugh=dict(w=.060, c=.027, u=.004, l=.040, p=.5, dy=.004, t=1.2, o=.006), smirk=dict(w=.044, c=.010, sk=.0085))
    F.line([(.044, -.048), (.066, -.070), (.071, -.094)], .0014, .20, mv={"smile": ((.010, .004), 1.7), "laugh": ((.012, .005), 2.)}); return F
def head_things(m, F):
    old = again("bubbe", HC=HC, GREY=HAIR_, SKIN=SKIN); old.hair(m); old.glasses(m, F); ears(m, HC, SKIN, .186)
    tuft(m, HC + nrm([0, .80, -.60]) * [0, .200, .200], (.050, .040, .050), HAIR_ * .8, "hair", 8, 5)
    def fr(x, y): return F.H.front(HC[0] + x, HC[1] + y, .012, HC[2] + .34)          # (a fringe, combed to one side)
    for i, (x0, x1, x2, w_) in enumerate(((-.060, .010, .048, .030), (-.062, -.036, -.018, .030), (-.058, -.082, -.092, .026), (-.050, .052, .108, .028))):
        V, T = tube(bend([fr(x0, .150) + [0, .012, .004], fr((x0 + x1) / 2 + .004, .134) + [0, .004, .008], fr(x1, .110) + [0, 0, .004], fr(x2, .082 - .010 * (i == 3))], 7), [(.010, w_ * .8), (.013, w_), (.013, w_ * 1.05), (.011, w_ * .95), (.009, w_ * .75), (.006, w_ * .45), (.002, w_ * .10)], 7, up=(0, .2, 1)); m.add(V, T, HAIR_ * (1.02 + .06 * (i % 2)), {"head": 1.}, "hair", .8, kind=HAIR, s=lambda v, i=i: v[:, 1] * .9 + v[:, 0] * .5 + i)
    for g in (1, -1): curl(m, [HC + [g * .166, .062, .060], HC + [g * .186, .010, .062], HC + [g * .180, -.040, .064], HC + [g * .188, -.072, .050]], [.013, .013, .010, .004], HAIR_, {"head": 1.}, n=5, k=6)
ROWS = [(.360, .272, .252, .258, 0, .060), (.372, .276, .256, .262, 0, .062), (.47, .254, .238, .244, 0, .048), (.58, .226, .212, .220, 0, .034), (.68, .194, .184, .192, -.002, .020), (.76, .166, .158, .166, -.004, .008), (.82, .144, .138, .140, -.005, 0), (.872, .131, .128, .124, -.006, 0), (.93, .140, .140, .126, -.006, 0), (.99, .150, .150, .130, -.006, 0), (1.043, .143, .122, .120, -.006, 0), (1.078, .116, .092, .098, -.004, 0), (1.106, .084, .070, .078, 0, 0), (1.124, .062, .056, .060, .002, 0)]
def dress(m):
    tw = torsow(J); fo = (8, .9); robe = lambda v, k: ROBE * (.90 + .14 * S(.3, 1.0, v[:, 1]))[:, None]; V, T = fix(*grid(shell(ROWS, 30, fo))); m.add(V, T, robe, tw, "all", kind=FLOWERS); hem_in(m, ROWS, fo, ROBE * .45, tw, n=30); s = surfof(ROWS, fo)
    sleeves(m, J, robe, [.050, .066, .064, .056, .050, .046, .044], "all", to=.86, n=11, cuff=(.030, .007, C("#f3e6f2")), kind=FLOWERS, ck2=PLAIN, lining="#57336f"); round_collar(m, J, "#f7ecf5", 1.112)
    q = np.linspace(-math.pi, math.pi, 25)[:-1]; V, T = fix(*grid([[s(y, z, o) for z in q] for y, o in ((.852, .004), (.855, .012), (.889, .012), (.892, .004))]), (0, .872, 0)); m.add(V, T, PINK, tw, "all", .7); b = s(.872, 0, .014)
    V, T = tube([b + [math.sin(a) * .024, math.cos(a) * .022, 0] for a in np.arange(13) * math.pi / 6], .0042, 5, up=(0, 0, 1), caps=(False, False)); m.add(V, T, "#e2ae3a", tw(b), "all", .3, kind=GOLD)
    for y in (.925, .985, 1.045): V, T = ball(s(y, 0, .003), (.009, .009, .005), 7, 4); m.add(V, T, "#f7ecf5", tw(np.array([0, y, .1])), "all", .4, kind=GLOSS)
def build():
    f, b = Mesh(), Mesh(); F = face(f); neck(b, J, SKIN, .046); head_things(b, F); dress(b); hose = C("#e6b48e")
    sleeves(b, J, SKIN, [.042, .042, .040, .036, .029, .021], "all", to=1.02, start=J["up"] + J["fo"] * .5, rings=5, n=8, kind=SKINNY, lining=SKIN, ao=.25)
    legs(b, J, hose, [(.30, .056, 0), (.46, .042, .002), (.55, .040, .002), (.64, .043, -.007), (.72, .043, -.009), (.82, .035, -.005), (.92, .026, -.001), (.98, .024, 0), (1.03, .025, .002)], start=.3, n=8); flats(b, J, "#f08fb0", hose, "#fff2f5"); hands(b, J, SKIN, None, fat=1.08)
    return J, f.done(), b.done(), lambda p: {"all", "hair"}, extras(J, HC, [float(q) for q in F.eye] + [MY], {"hair": 1})
