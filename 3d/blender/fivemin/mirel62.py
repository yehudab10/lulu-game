"""MIREL, nineteen (old: mirel.py). The same coat with the same buttons, the same chin, the same red; the curls haven't been set yet, and the green silk scarf holds them back. She has her earrings on.
Four curls and the two red drops hang on springs."""
from youth import *
SKIN, RED = C("#f4c3a2"), "#d2401d"
J = dict(hips=(0, .800, -.004), spine=(0, .895, -.006), chest=(0, 1.010, -.006), neck=(0, 1.152, .000), head=(0, 1.196, .012), hair=(0, 1.44, .02), sh=(.124, 1.097, -.003), up=.186, fo=.180, hs=.84, thigh=(.062, .775, 0), shin=(.057, .425, .006), foot=(.055, .098, -.022))
HC = np.array([0, 1.356, .035]); MY = -.110; LOBE = lambda g: HC + [g * .188, -.056, .018]; KE = 1.42          # (a good third bigger than Bubbe's: one has to see them from a car)
LOCKS = {"cL": [(.116, 1.300, -.112), (.112, 1.205, -.128), (.104, 1.105, -.112)], "cBL": [(.044, 1.290, -.158), (.044, 1.190, -.180), (.042, 1.080, -.172)], "cBR": [(-.044, 1.290, -.158), (-.044, 1.190, -.180), (-.042, 1.080, -.172)], "cR": [(-.116, 1.300, -.112), (-.112, 1.205, -.128), (-.104, 1.105, -.112)],
         **{"er" + s: [LOBE(g) + [0, -.012, 0], LOBE(g) + [g * .002, -.045, 0], LOBE(g) + [g * .002, -.075, 0]] for s, g in (("L", 1), ("R", -1))}}
BONES = bones(LOCKS)
def head():
    c = HC; e = lambda x, y, z, a, b, d, k=.03: ("e", c + [x, y, z], (a, b, d), k)
    return Head([e(0, .012, -.004, .176, .180, .170), e(0, -.070, .036, .114, .110, .122, .07), e(.078, -.040, .086, .060, .048, .052, .085), e(-.078, -.040, .086, .060, .048, .052, .085), e(0, -.150, .098, .040, .036, .040, .075), e(0, -.108, .124, .048, .036, .034, .07),
                 ("c", c + [0, .016, .160], c + [0, -.034, .190], .0110, .0130, .022), e(0, -.041, .194, .0155, .0125, .0160, .012), e(.015, -.047, .180, .0110, .0085, .012, .010), e(-.015, -.047, .180, .0110, .0085, .012, .010)])
def face(m):
    F = Face(head(), HC, SKIN, m); F.cheek = (.092, -.046, MY)
    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = np.tile(SKIN, (len(p), 1)); f = S(0, .06, z); b = np.exp(-((x - .094) ** 2 / .032 ** 2 + (y + .046) ** 2 / .024 ** 2)) * f; k = k * (1 - b[:, None] * .60) + C("#ee7a62") * b[:, None] * .60
        t = np.exp(-(x ** 2 / .016 ** 2 + (y + .040) ** 2 / .014 ** 2)) * S(.17, .19, z); return k * (1 - t[:, None] * .35) + C("#ec8a6c") * t[:, None] * .35
    F.head((0, -.12, 1.), paint, rings=19, seg=34)
    F.eyes(.066, .014, .0390, .0425, iris="#3f7a40", r=(.0280, .0310), rest=.17, low=.05, lid="#eab391", shadow="#58a39a", tilt=.10, wing=.30, lashw=.0062, look=(.0115, .010), slant=1., glad=True)
    F.brows([(.024, .070), (.050, .090), (.082, .094), (.112, .072)], .0050, "#a5331a", up=.020, mad=(-.020, .003), sad=(.016, -.012))
    F.mouth(MY, dict(w=.035, c=.0040, tu=.0068, tl=.0080, bow=.45), lip="#c4283a", teeth=.012, smile=dict(w=.052, c=.0215, tu=.0055, tl=.0066, dy=-.002, o=.0015), frown=dict(w=.031, c=-.012, tl=.0085, dy=.001), open=dict(w=.034, u=.007, l=.026, p=.55, t=.8), oo=dict(w=.017, u=.0055, l=.0075, p=.5, o=.007, tu=.008, tl=.009), ee=dict(w=.040, u=.006, l=.006, c=.003, p=.4), press=dict(w=.027, tu=.0028, tl=.0032, c=-.003, o=-.002), laugh=dict(w=.056, c=.022, u=.004, l=.036, p=.5, dy=.002, t=1.2, o=.004), smirk=dict(w=.039, c=.006, sk=.0090))
    F.line([(.034, -.052), (.052, -.074), (.057, -.098)], .0014, .22, mv={"smile": ((.010, .004), 1.7), "laugh": ((.012, .005), 2.)}); return F
def hair(m):
    hd = {"head": 1.}; c = HC + [0, .018, -.014]; red = C(RED); R3 = np.array([.196, .196, .188]); lon = np.arange(24) * 2 * math.pi / 24; lit = "#ff9a55"
    def low(b): b = abs(math.atan2(math.sin(b), math.cos(b))); return math.radians(np.interp(math.degrees(b), [0, 32, 56, 74, 92, 180], [46, 43, 26, -12, -34, -42]))
    top = nrm([0, .94, -.34]); P = []          # (combed up and back, high on top, as everybody had it that year)
    for t, k in ((.0, 1.03), (.2, 1.05), (.42, 1.06), (.64, 1.05), (.84, 1.04), (.97, 1.02), (1.0, .95)):
        r = []
        for i, b in enumerate(lon): e = low(b); q = np.array([math.cos(e) * math.sin(b), math.sin(e), math.cos(e) * math.cos(b)]); d = nrm(top * (1 - t) + q * t) if t < 1 else q; r.append(c + R3 * k * (1 + .022 * math.cos(i * math.pi / 2 + 1.) * S(.1, .7, t)) * d)
        P.append(r)
    V, T = fix(*grid(P, True, True), c); m.add(V, T, lambda v, n: np.outer(.78 + .26 * S(-.2, .9, n[:, 1]), red) + np.outer(S(.55, 1, n[:, 1] * .8 + n[:, 2] * .4), C(lit)) * .14, hd, "hair", 1., kind=HAIR, s=lambda v: np.arctan2((v - c)[:, 0], (v - c)[:, 1] + (v - c)[:, 2] * .8) * .24)
    # in front three rolls, where the set ones are today
    for i, (x, y, z, L, r, tilt) in enumerate(((.000, .176, .132, .062, .044, .10), (.108, .142, .108, .050, .040, -.55), (-.108, .146, .104, .050, .040, .60))):
        o = HC + [x, y, z]; ax = nrm([math.cos(tilt), math.sin(tilt), -abs(x) * 4.2 * np.sign(x) if x else 0]); d = nrm(o - c); path = [o + ax * L * q - d * .012 * q * q for q in (-1, -.72, 0, .72, 1)]; V, T = tube(path, [(r * k, r * k) for k in (.55, 1., 1.08, 1., .55)], 8); V, T = fix(V, T, o)
        m.add(V, T, lambda v, n, o=o, ax=ax, L=L, d=d: np.outer(np.where(np.abs((v - o) @ ax / L) > .88, .66, .98), red) + np.outer(S(.35, 1, n @ d), C(lit)) * .16, {"head": .7, "hair": .3}, "hair", .85, kind=HAIR, s=lambda v, o=o, ax=ax, i=i: (v - o) @ ax + i)
    # the scarf: a green band from ear to ear, a knot behind with two ends
    A = np.linspace(-1.60, 1.60, 15); B = []
    for a in A: d = nrm(np.array([math.sin(a), math.cos(a) * .985, -.02 + .10 * math.cos(a)])); B.append(c + R3 * (1.012 + .030 * abs(math.cos(a))) * d)
    V, T = grid([[b + nrm(b - c) * h + np.array([0, .15, 1.]) * q for q, h in ((-.027, -.012), (-.019, .009), (0, .013), (.019, .009), (.027, -.012))] for b in B], False); V, T = fix(V, T, c); m.add(V, T, lambda v, n: np.outer(.88 + .2 * S(0, 1, n[:, 1]), C("#1f7a63")), hd, "hair", .8, kind=GLOSS)
    # and then they hang, to her shoulders
    for n, (a, b, e) in LOCKS.items():
        if n[0] != "c": continue
        a, b, e = (np.asarray(q, float) for q in (a, b, e)); g = 1 if "L" in n else -1; w = hangs(n, a, b, e); sd = n in ("cL", "cR"); out = nrm(a * [1, 0, 1] - [0, 0, HC[2] - .04]); ac = np.cross([0, 1, 0], out)
        for q, dz, rr in ((-.026, .004, .048), (.026, -.010, .046)) if not sd else ((-.020, .000, .044), (.026, -.004, .046)):
            s0 = ac * q; curl(m, [a + s0 * .7 + out * -.012 + [0, .045, 0], a + s0 + out * .010, b + s0 * 1.1 + out * .006 + [0, dz, 0], e + s0 * 1.05 + out * .012 + [0, dz, 0], e + s0 * .9 + out * .048 + [0, .010 + dz, 0]], [rr * .6, rr, rr * 1.02, rr * .92, rr * .42], RED, w, lit=lit, glow=.12)
def ears_(m):
    bub = again("bubbe")
    for g, s in ((1, "L"), (-1, "R")): V, T = ball(HC + [g * .174, -.020, .010], (.016, .034, .022), 8, 6); m.add(V, T, SKIN * [.99, .88, .85], {"head": 1.}, "all", kind=SKINNY); bub.earring(m, LOBE(g), g, KE, f"er{s}1")
OLD = [.290, .690, .800, .905, .985, 1.040, 1.170]; NEW = [.400, .775, .895, 1.010, 1.097, 1.152, 1.282]          # (heights: then and now. She has shrunk, the coat hasn't)
up_ = lambda y: float(np.interp(y, OLD, NEW))
ROWS = [(.400, .232, .206, .212, -.010, .046), (.410, .236, .210, .216, -.010, .048), (.50, .212, .188, .196, -.010, .034), (.60, .186, .164, .174, -.010, .020), (.70, .163, .146, .156, -.010, .008), (.78, .148, .135, .145, -.010, .002), (.86, .132, .122, .126, -.010, 0), (.92, .124, .116, .116, -.010, 0), (.98, .129, .126, .118, -.010, 0), (1.04, .137, .133, .122, -.010, 0), (1.088, .131, .108, .114, -.009, 0), (1.122, .108, .084, .094, -.007, 0), (1.150, .080, .064, .074, -.003, 0), (1.172, .060, .052, .056, .001, 0)]
def coat(m):
    old = again("mirel"); COAT, VELVET = old.COAT, old.VELVET; tw = torsow(J); fo = (7, .5); cloth = lambda v, k: COAT * (.90 + .13 * S(.4, 1.1, v[:, 1]))[:, None]
    V, T = fix(*grid(shell(ROWS, 24, fo))); m.add(V, T, cloth, tw, "coat", kind=WOOL); hem_in(m, ROWS, fo, "#5a2130", tw, "coat", 24); s = surfof(ROWS, fo)
    sleeves(m, J, cloth, [.050, .058, .054, .050, .052, .051, .053], "coat", to=.97, cuff=(.058, .013, VELVET), kind=WOOL)
    ys = np.linspace(.402, 1.065, 8); V, T = fix(*grid([[s(y, a, o) for a, o in ((.30, -.003), (.285, .009), (.22, .011), (.10, .008), (-.05, .003))] for y in ys], False), (0, .7, -.3)); m.add(V, T, lambda v, k: cloth(v, k) * 1.04, tw, "coat", kind=WOOL)
    for y in (1.018, .890, .762, .634): p = s(y, .10, .015); button(m, p, nrm(p * [1, 0, 1] + [0, .01, .02]), .0305, ("#5e1f16", "#8c3020", "#a8432c", "#6e2418", "#7c2a1c"), tw(p), "coat")
    for g in (1, -1): sheet(m, s, (.718, .725, .772, .778), [g * a for a in (.62, .80, .98, 1.16)], .014, VELVET, tw, "coat", kind=WOOL)
    P = []; dy0 = .110          # (the collar: already up)
    for a in np.linspace(-2.62, 2.62, 14):
        a += math.pi; f = 1 - abs(math.atan2(math.sin(a), math.cos(a))) / math.pi; x, z = math.sin(a), math.cos(a); up = 1 - .55 * f ** 1.5; B = lambda r, y: np.array([x * r * 1.02, y + dy0, z * r * (.95 + .20 * f) - .004]); dy = -.020 * f
        P.append([B(.062, 1.030 + dy), B(.078, 1.030 + .058 * up + dy), B(.090, 1.030 + .070 * up + dy), B(.104, 1.030 + .060 * up + dy), B(.121 + .012 * f, 1.030 + .004 * up + dy - .018 * f), B(.125 + .014 * f, 1.022 - .016 * up + dy - .030 * f), B(.108 + .010 * f, 1.006 + dy - .024 * f)])
    V, T = grid(P, False); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m.add(V, T if f[:, 1].sum() > 0 else T[:, ::-1], VELVET * 1.08, {"chest": .75, "neck": .25}, "coat", kind=WOOL)
def rest(m):
    old = again("mirel", J=J, HOSE=C("#e2ae88")); neck(m, J, SKIN, .044)
    V, T = fix(*grid([[np.array([math.sin(a) * r * 1.05, y - .014 * math.cos(a) * k, .002 + math.cos(a) * r]) for a in np.linspace(-1.0, 1.0, 9)] for y, r, k in ((1.182, .050, 1), (1.186, .058, 1), (1.150, .073, 1), (1.110, .092, 1))], False), (0, 1.1, 0)); m.add(V, T, "#fbf3e2", {"chest": .8, "neck": .2}, "all", .8)          # (a white blouse)
    legs(m, J, lambda v, n: old.HOSE * (.92 + .12 * S(-.02, .03, v[:, 2]))[:, None], [(.0, .054, 0), (.25, .050, 0), (.48, .038, .002), (.555, .035, .003), (.62, .0365, -.005), (.70, .0380, -.010), (.78, .0330, -.007), (.86, .0255, -.003), (.93, .0205, 0), (.98, .0210, 0), (1.0, .0235, .001), (1.03, .024, .004)], start=.40, n=8)
    old.legs = lambda *a, **k: None; old.shoes(m)
def build():
    f, b = Mesh(), Mesh(); F = face(f); rest(b); hair(b); ears_(b); coat(b); hands(b, J, SKIN, "#c4283a")
    return J, f.done(), b.done(), lambda p: {"all", "hair", "coat"}, extras(J, HC, [float(q) for q in F.eye] + [MY], {"coat": 1, "hair": 1}, locks=plainlocks(LOCKS))
