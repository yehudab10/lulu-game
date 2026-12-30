"""MRS. ADLER, past seventy (season 2), who lives right under Lulu and isn't nosy. Small and straight, everything about her neat and a little pointed: hair that was set this morning, high thin brows, a purple cardigan
buttoned up to the brooch, a pleated skirt, laced shoes with a heel. Her glasses hang on a chain (part "hung") till there's something to read (part "worn"). What she has with her is in homethings.py: the shopping cart, the broom, her own chair."""
from wedding import *
from tuvia import slope
from youth import curl, hem_in
SKIN, HAIR_, TOP, SKIRT, HOSE, GILT, RIM = C("#f2bd9a"), C("#b9b4ae"), C("#8b70b4"), C("#4b4459"), C("#6f6066"), C("#dcae48"), C("#8e2f4c")
J = dict(hips=(0, .668, -.002), spine=(0, .752, -.006), chest=(0, .864, -.008), neck=(0, 1.002, .002), head=(0, 1.046, .012), hair=(0, 1.32, -.05), sh=(.128, .944, -.004), up=.170, fo=.166, hs=.86, thigh=(.064, .648, 0), shin=(.060, .362, .006), foot=(.058, .080, -.016))
HC = np.array([0, 1.206, .028]); R = (.160, .170, .160); MY = -.106; FO = (6, .3)
TR = [(.560, .182, .170, .172, -.004, .004), (.568, .189, .176, .178, -.004, .004), (.594, .189, .176, .178, -.004, .003), (.604, .183, .170, .172, -.004, .003), (.66, .177, .168, .168, -.005, .002), (.73, .162, .160, .152, -.006, .001), (.79, .160, .164, .146, -.007, 0), (.845, .164, .172, .140, -.008, 0), (.895, .160, .156, .134, -.008, 0), (.938, .142, .120, .122, -.008, 0), (.970, .112, .090, .100, -.004, 0), (.994, .080, .068, .076, 0, 0), (1.008, .062, .057, .062, .003, 0)]
SK = [(.262, .206, .196, .200, 0, .020), (.272, .210, .200, .204, 0, .020), (.32, .206, .196, .200, 0, .018), (.37, .202, .193, .196, 0, .016), (.44, .195, .186, .190, 0, .012), (.52, .184, .176, .178, -.002, .007), (.60, .170, .162, .164, -.004, .002), (.68, .152, .146, .148, -.005, 0)]
def hair(b, F):
    """washed and set this morning: rows of curls round the rollers they came off, high over her forehead and short at the neck"""
    c = HC + [0, .012, -.010]; top = nrm([0, .90, -.44]); LOW = ([0, 26, 46, 62, 78, 95, 120, 180], [47, 44, 35, 15, -12, -32, -43, -46])
    def on(t, a, o):
        e = math.radians(np.interp(abs(math.degrees(math.atan2(math.sin(a), math.cos(a)))), *LOW)); q = np.array([math.cos(e) * math.sin(a), math.sin(e), math.cos(e) * math.cos(a)]); d = nrm(top * (1 - t) + q * t); return F.H.out(c, d[None])[0] + d * o
    L = np.arange(20) * math.pi / 10; V, T = fix(*grid([[on(t, a, o) for a in L] for t, o in ((.02, .030), (.30, .032), (.62, .032), (.90, .026), (1.02, .001))], True, True), c); b.add(V, T, HAIR_ * .80, hd, "all", .8, kind=HAIR, s=lambda v: np.arctan2(v[:, 0], v[:, 2] - c[2]) * .2)
    z = 0
    for t0, t1, n, r, o, f0 in ((.13, .13, 3, .034, .026, .5), (.40, .34, 6, .034, .026, .0), (None, .545, 9, .034, .026, .0), (.68, .745, 9, .033, .025, .5), (.945, .95, 11, .028, .017, .0)):
        for i in range(n):
            a = (i + f0) * 2 * math.pi / n; bk = float(S(.35, -.45, math.cos(a))); w = math.pi / n * 1.10; 
            if t0 is None and math.cos(a) > -.1: continue          # (round the back there's room for one row more)
            t = t1 if t0 is None else t0 + (t1 - t0) * bk; hf = .135 - .030 * bk; f = max(0, math.cos(a)) * (t > .6); A = np.linspace(-1, 1, 5); lean_ = .035 * math.sin(i * 2.1 + t * 9); P = [on(t + lean_ * q + .02 * math.sin(i * 4.7), a + w * q, o + .010 * f - .006 * q * q) for q in A]; z += .37
            W = [max(r, .57 * float(np.linalg.norm(on(min(1, t + hf), a + w * q, o) - on(max(0, t - hf), a + w * q, o)))) for q in A]; V, T = tube(P, [(r * k * (1 + .22 * f), g_ * k * (1 + .10 * f)) for k, g_ in zip((.66, .96, 1.04, .96, .66), W)], 6, up=nrm(P[2] - c)); x = np.linspace(0, 1, len(V)) * 0 + np.array([np.argmin([np.linalg.norm(v - p) for p in P]) for v in V]) * .030
            b.add(V, T, lambda v, q, i=i: HAIR_ * (.94 + .07 * math.sin(i * 3.3 + t * 20) + .10 * S(-.4, .9, q @ nrm(P[2] - c)))[:, None], hd, "all", 1., kind=HAIR, s=lambda v, x=x, z=z: x + z)
def spectacles(b, at, tilt, w, part, k=1.):
    """narrow, a little wing at each side, wine-red"""
    ax = rot([1, 0, 0], tilt); Q = lambda x, y, z=0.: at + ax @ np.array([x, y, z]) * k; n = 12; a = np.arange(n + 1) * 2 * math.pi / n
    for g in (1, -1):
        P = [Q(g * (.056 + .040 * math.sin(t) + .005 * max(0, math.sin(t)) * max(0, math.cos(t))), .026 * math.cos(t) + .016 * max(0, math.sin(t)) ** 2 * (math.cos(t) > -.3), -.010 * max(0, math.sin(t))) for t in a]; V, T = tube(P, .0046 * k, 4, up=(0, 0, 1), caps=(False, False)); b.add(V, T, RIM, w, part, .3, kind=GLOSS)
        if part == "hung": V, T = tube([Q(g * .056, .004, -.006), Q(g * .056, .004, -.003)], [(.034 * k, .020 * k)] * 2, 10, up=(0, 1, 0)); b.add(V, T, "#cfdfe6", w, part, .3, kind=GLOSS)
    V, T = tube([Q(-.018, .008), Q(0, .014, .004), Q(.018, .008)], .0042 * k, 4, up=(0, 1, 0)); b.add(V, T, RIM, w, part, .3, kind=GLOSS); return Q
def clothes(b):
    tw = torsow(J); col = lambda v, n: SKIRT * (.86 + .18 * S(.26, .6, v[:, 1]))[:, None]; V, T = fix(*grid(shell(SK, 26, (7, .4)))); b.add(V, T, col, tw, "all", kind=CLOTH); hem_in(b, SK, (7, .4), SKIRT * .5, tw, n=20)
    shape(b, J, TR[:4], TOP * .86, KNIT, n=24, folds=FO); shape(b, J, TR[3:], TOP, KNIT, n=24, folds=FO, hem=False); s = surfof(TR, FO); slope(b, J, [(-.022, .020, .014), (.002, .037, .012), (.040, .044, .008), (.105, .047, .002), (.17, .046, 0), (.21, .046, 0), (.27, .043, 0), (.318, .040, 0)], TOP, KNIT, n=9, cuff=(.026, TOP * .86))
    V, T = tube([s(y, 0, .0035) for y in (.566, .62, .70, .79, .86, .92, .966, .992)], [(.0035, .0135)] * 8, 5, up=(0, .2, 1)); b.add(V, T, TOP * .84, tw, "all", .7, kind=KNIT)
    for y in (.598, .668, .738, .808, .878, .940): V, T = ball(s(y, 0, .0105), (.0098, .0098, .0052), 7, 4); b.add(V, T, GILT, tw, "all", .4, kind=GOLD)
    neckband(b, J, .990, 1.020, .056, TOP * .84, kind=KNIT); k = s(.962, .52, .008)
    V, T = ball(k, (.0185, .0140, .006), 10, 4, rot([0, 1, 0], .5)); b.add(V, T, GILT, tw, "all", .4, kind=GOLD); V, T = ball(k + [.003, 0, .005], (.0105, .0075, .0055), 8, 4, rot([0, 1, 0], .5)); b.add(V, T, "#2c7a5e", tw, "all", .3, kind=GLOSS)
    for g in (1, -1): V, T = fix(*grid([[s(y, g * a, o_) for a in (.52, .74, .96, 1.16)] for y, o_ in ((.614, .002), (.618, .008), (.676, .009), (.682, .003))], False), (0, .65, 0)); b.add(V, T, TOP * .93, tw, "all", .7, kind=KNIT)
    e = s(.690, .86, .009); V, T = fix(*grid([[e + [x * .8, y, -x * .6 + z] for x, z in ((-.020, .002), (.020, .002), (.020, -.004), (-.020, -.004))] for y in (-.020, .018 )], True, True, True), e); b.add(V, T, "#f0d9dc", tw, "all", .6, crease=40)          # (a handkerchief: one never knows)
    legs(b, J, HOSE, [(.40, .049, 0), (.52, .045, .002), (.62, .046, -.005), (.72, .045, -.007), (.84, .036, -.004), (.94, .029, -.001), (1.03, .030, .002)], n=9); shoes(b, J, "#4a2c3b", "#2a1c22", L=.112, W=.043, H=.056, open_=.26, back=.050, n=13)
    for g, q in ((1, "L"), (-1, "R")):
        o = np.array(J["foot"]) * [1, 0, 1]
        for y, z in ((.054, .046), (.059, .030)): V, T = tube([o + [-.016, y - .003, z], o + [0, y + .003, z + .003], o + [.016, y - .003, z]], .0030, 4, up=(0, 1, 0)); V, T = side(V, T, g); b.add(V, T, "#b98a96", {"foot" + q: 1.}, "all", .3)
    # her glasses, on their chain: on her front, and round her neck
    w = {"chest": 1.}; c = s(.838, 0, .016); Q = spectacles(b, c, -.10, w, "hung", .80)
    for g in (1, -1): V, T = tube(bend([Q(g * .094, .020), s(.905, g * .52, .010), s(.955, g * .74, .012), [g * .060, 1.022, .012], [g * .030, 1.034, -.044], [0, 1.036, -.054]], 11), .0030, 4, up=(0, 1, .3), caps=(False, False)); b.add(V, T, GILT, tw, "hung", .5, kind=GOLD)
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0180, .0200, .0330), jaw=(.118, .112, .124), cheeks=.044, eye=(.062, .012, .0345, .0370), iris="#54785f", pupil=(.0245, .0280), brow="#7d7478", browth=.0056, blush="#ea8f8a", lip="#a83e5e", w=.032, old=.9, rest=.17, lid="#b58aa6", lo=False, wing=.16, back=152, rs=(20, 32), more=[(0, -.160, .078, .036, .032, .038, .06)])
    F.line([(.040, -.128), (.045, -.142), (.041, -.154)], .0014, .30, mv={"frown": ((0, 0), 1.8), "press": ((0, 0), 1.5)}); F.line([(.044, -.036), (.062, -.043), (.084, -.034)], .0014, .32)
    for a, c in ((.026, .037), (.012, .014), (-.002, -.010)): F.line([(.100, a), (.111, (a + c) / 2 + .001), (.122, c)], .0014, .34, mv={"smile": ((0, 0), 1.8), "laugh": ((0, 0), 2.1)})
    for q in (-.018, 0, .018): F.line([(q, MY + .017), (q * 1.1, MY + .026)], .0011, .22, sides=(1,), mv={"press": ((0, 0), 2.2), "oo": ((0, 0), 1.8)})          # (seventy years of having an opinion)
    neck(b, J, SKIN, .041); ears(b, HC, SKIN, R[0] - .002, .95); earpearl(b, HC, R[0] + .008, r=.0135, y=-.062); hair(b, F); clothes(b); hands(b, J, SKIN, "#a83e5e", fat=.92)
    z0 = F.at([.056], [-.012])[0][2] + .012; Q = spectacles(b, np.array([0, HC[1] - .012, z0]), 0., hd, "worn", 1.)
    for g in (1, -1):
        V, T = tube([Q(g * .098, .016, -.010), [g * .150, HC[1] + .004, .095], [g * .166, HC[1] + .000, .030]], .0040, 4); b.add(V, T, RIM, hd, "worn", .4, kind=GLOSS)
        V, T = tube(bend([[g * .166, HC[1] - .002, .040], [g * .172, HC[1] - .090, .040], [g * .120, 1.030, .030], [g * .060, 1.026, -.020], [0, 1.034, -.052]], 10), .0030, 4, up=(1, 0, .3), caps=(False, False)); b.add(V, T, GILT, lambda p: {"head": float(S(1.04, 1.14, p[1])), "chest": 1 - float(S(1.04, 1.14, p[1]))}, "worn", .5, kind=GOLD)
    return J, f.done(), b.done(), lambda p: {p} if p in ("hung", "worn") else {"all"}, extras(J, HC, [.062, .012, .0345, .0370, MY], {"hung": 1, "worn": 0})
