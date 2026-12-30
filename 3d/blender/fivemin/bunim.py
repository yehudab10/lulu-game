"""BUNIM, 84, number 38 (chapters 4 to 6). Small, careful, kind; every button counts. He's the young man in the door of the hat store (hatter.py), sixty years on: the same parting, combed with water, the same brown eyes, the same blue cardigan.
Two sets of clothes on one body: pajamas, the cardigan and brown shoes, one of them open; a dark suit, a tie, shoes one can see oneself in, a green-gray hat."""
import men
from wedding import *
SKIN = C("#ecba9a"); J = dict(hips=(0, .725, 0), spine=(0, .850, 0), chest=(0, 1.000, 0), neck=(0, 1.150, .010), head=(0, 1.198, .020), hair=(0, 1.44, -.02), sh=(.146, 1.112, .002), up=.184, fo=.186, hs=.98, thigh=(.070, .712, 0), shin=(.068, .392, .002), foot=(.066, .078, -.010))
HC = np.array([0, 1.352, .032]); R = (.155, .184, .160); MY = -.106; WHITE, SILVER, BLUE, BROWN = C("#f7f3ea"), C("#c9c6c2"), C("#4a74a8"), C("#6a4128"); SUIT = C("#2b3040")
SH = [(.700, .152, .146, .142, 0, .003), (.82, .156, .156, .142, .004, 0), (.94, .154, .154, .136, .002, 0), (1.03, .154, .134, .130, 0, 0), (1.092, .140, .108, .114, 0, 0), (1.136, .084, .070, .078, .004, 0), (1.166, .060, .056, .060, .008, 0)]
KR = [(.612, .186, .178, .178, 0, .012), (.624, .190, .182, .182, 0, .012), (.72, .178, .176, .164, .002, .004), (.83, .172, .174, .156, .004, 0), (.94, .172, .172, .152, .002, 0), (1.03, .176, .150, .146, 0, 0), (1.090, .162, .122, .130, 0, 0), (1.126, .110, .090, .098, .004, 0), (1.146, .080, .074, .080, .006, 0)]
JK = [(.590, .200, .188, .190, 0, .008), (.602, .204, .192, .194, 0, .008), (.74, .180, .178, .166, .002, 0), (.86, .174, .172, .154, .003, 0), (.98, .182, .164, .150, 0, 0), (1.062, .184, .140, .140, 0, 0), (1.108, .158, .114, .122, 0, 0), (1.146, .086, .078, .086, .006, 0)]
hd_ = {"head": 1.}
def flat3(b, r, col, w, part, kind=PLAIN, ao=.7):
    for g in (1, -1): V, T = fix(*grid([[np.array([g * x, y, z]) for x, y, z in q] for q in r], False), (0, 1.05, -.05)); b.add(V, T, col, w, part, ao, kind=kind)
def lace(b, part, q, g, loose, col):
    """over the tongue, and then: a neat bow, or two ends lying on the floor"""
    o = np.array(J["foot"]) * [g, 0, 1]; w = {"foot" + q: 1.}; t = lambda P, r: b.add(*tube([o + p for p in (np.array(P) if r else bend(np.array(P), 9))], r or [.0032] * 8 + [.0038], 4, up=(0, 1, 0)), col, w, part, .4)
    for z, y in ((.090, .051), (.076, .056), (.062, .062)): t([(-.020, y - .006, z), (0, y + .003, z + .002), (.020, y - .006, z)], [.0030, .0038, .0030])
    if loose:
        t([(.010, .066, .060), (.034, .056, .058), (.052, .020, .058), (.066, .005, .074), (.060, .004, .108), (.078, .004, .134)], 0); t([(-.010, .066, .060), (-.034, .054, .052), (-.052, .018, .044), (-.070, .005, .044), (-.096, .004, .036), (-.112, .004, .058)], 0)
    else:
        for s in (1, -1): t([(0, .070, .064), (s * .014, .080, .060), (s * .032, .079, .062), (s * .040, .068, .072), (s * .028, .059, .080), (s * .012, .063, .075), (0, .069, .068)], 0); t([(0, .068, .068), (s * .015, .063, .086), (s * .021, .053, .101), (s * .030, .040, .108)], 0)
        b.add(*ball(o + [0, .070, .067], (.0075, .0065, .0070), 6, 4), col, w, part, .4)
def hat(b, col, part):
    """he made it himself. Its origin: the middle of the brim (HC + [0, .056, -.004])"""
    ax = rot([1, 0, 0], -.05); o = HC + [0, .056, -.004]; a = np.arange(22) * math.pi / 11
    def Q(r, y, dent=0., w=0.): return [(ax @ np.array([math.sin(t) * r, y + w * (abs(math.sin(t)) ** 2 - .30 * math.cos(t)) - dent * math.exp(-(math.sin(t) * r / .035) ** 2), math.cos(t) * r * 1.10])) + o for t in a]
    V, T = fix(*grid([Q(.168, .004), Q(.222, -.002, 0, .020), Q(.232, .002, 0, .022), Q(.231, .009, 0, .022), Q(.180, .010), Q(.176, .020), Q(.173, .085), Q(.164, .124, .004), Q(.140, .152, .014), Q(.090, .158, .024), Q(.004, .138)], True, False, True), o + [0, .06, 0]); b.add(V, T, col, hd_, part, .85, kind=PLAIN)
    V, T = fix(*grid([Q(.1795, .010), Q(.1800, .014), Q(.1785, .046), Q(.1755, .049)]), o + [0, .03, 0]); b.add(V, T, "#1c211b", hd_, part, .7, kind=GLOSS); V, T = fix(*grid([Q(.169, .005), Q(.166, .060), Q(.12, .10), Q(.01, .10)], True, False, True), o + [0, .05, 0]); b.add(V, T[:, ::-1], "#cdbb98", hd_, part, .7)
    for s_, l in ((1, .026), (-1, .022)): V, T = tube([o + [.178, .030, .0], o + [.186, .030, s_ * l * .6], o + [.182, .028, s_ * l]], [(.004, .008), (.004, .014), (.003, .012)], 6, up=(0, 1, 0)); b.add(V, T, "#1c211b", hd_, part, .6, kind=GLOSS)
def build():
    men.HC = HC; men.J = J; f, b = Mesh(), Mesh(); hd = {"head": 1.}; tw = torsow(J); H = lambda x, y, z: HC + [x, y, z]
    # the hatter's face; the nose and the ears have gone on growing, the cheeks have come down a little
    F = visage(f, HC, R, SKIN, MY, nose=(.0245, .0285, .034), jaw=(.124, .124, .124), cheeks=.048, eye=(.062, .012, .0340, .0395), iris="#5a3d26", pupil=(.0262, .0300), brow="#dedad4", browth=.0118, blush="#e8a08c", lip="#c27c6c", w=.033, lo=False, wing=0., old=1., rest=.20, lid="#d3a08a", bald=True, back=165, rs=(16, 28),
               more=[(g * .068, -.112, .076, .036, .032, .036, .06) for g in (1, -1)] + [(0, -.146, .082, .044, .030, .042, .05)]); neck(b, J, SKIN, .046); 
    for g in (1, -1):          # (ears a hat has sat on for sixty years: they stand out a little)
        Q = rot([0, 1, 0], -g * .42); V, T = ball(HC + [g * (R[0] + .008), -.022, .002], (.013, .047, .033), 8, 5, Q); b.add(V, T, SKIN * [1, .89, .84], hd, "all", .9, kind=SKINNY); V, T = ball(HC + [g * (R[0] + .013), -.018, .009], (.0115, .030, .019), 6, 4, Q); b.add(V, T, SKIN * [.92, .70, .62], hd, "all", .8, kind=SKINNY)
    hands(b, J, SKIN, None, fat=.96)
    F.line([(-.050, .112), (0, .118), (.050, .112)], .0016, .20); F.line([(.104, .012), (.120, .020)], .0016, .25); F.line([(.104, .002), (.121, .000)], .0016, .25)          # (his forehead; what's left of all the smiling)
    # white, combed with water: the parting on his left
    X0 = .062; lo = lambda a: np.interp(abs(a), [0, .42, .80, 1.06, 1.24, 1.38, 1.75, 1.95, 2.3, math.pi], [.150, .142, .120, .078, .044, .044, .040, -.030, -.066, -.076]); cap(b, F, lo, SILVER, "all", .008, 28, 5, top=.006)
    for i, (x0, y0, x1, y1, x2, y2, r) in enumerate(((X0, .172, .008, .186, -.078, .156, .030), (X0, .158, .000, .170, -.096, .124, .028), (X0 + .004, .160, .092, .148, .128, .112, .022), (X0, .184, .002, .196, -.066, .176, .026))):
        zz = .118 if i < 3 else .060; P = [F.H.out(HC, nrm(np.array([[x, y, zz]])))[0] + nrm([x, y, zz]) * .010 for x, y in ((x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + .004), (x1, y1), ((x1 + x2) / 2, (y1 + y2) / 2 + .006), (x2, y2))]; V, T = tube(bend(P, 7), [(.003, r * .6), (.008, r * .95), (.011, r), (.011, r), (.009, r * .9), (.005, r * .7), (.002, r * .2)], 6, up=(0, .6, 1)); b.add(V, T, SILVER * (1.10 + .05 * (i % 2)), hd, "all", .7, kind=HAIR, s=lambda v, i=i: np.tile(np.cos(np.arange(6) * math.pi / 3) * .05 + i * .13, 12)[:len(v)])
    ax = rot([1, 0, 0], -.50); a = np.arange(16) * math.pi / 8; V, T = fix(*grid([[HC + ax @ np.array([math.sin(t) * .172 * math.sin(e), .012 + .182 * math.cos(e), math.cos(t) * .170 * math.sin(e)]) + [0, .010, 0] for t in a] for e in (.62, .58, .40, .20, .02)], True, False, True), HC); b.add(V, T, "#1a1b24", hd, "kippah", .7)
    # ── by night
    PJ, PIPE = C("#f2cf7c"), "#fffaf0"; shape(b, J, SH, PJ, PLAIN, "pajamas", n=16, hem=False); s = surfof(SH, (5, .3)); LEG = [(-.06, .084, 0), (.10, .090, 0), (.30, .086, 0), (.50, .078, .002)]; DOWN = [(.75, .070, 0), (.90, .066, -.002), (.955, .067, -.004)]; [trousers(b, J, LEG + q, PJ, PLAIN, part, n=10, only=o) for o, part, q in (("L", "pajamas", DOWN), ("R", "legdown", DOWN), ("R", "legup", [(.62, .076, 0), (.70, .068, .001), (.745, .075, -.001), (.765, .070, -.002), (.775, .077, -.002), (.800, .078, -.002), (.806, .066, -.002)]))]; sn, ft = (np.array(J[q]) * [-1, 1, 1] for q in ("shin", "foot")); V, T = tube([sn + (ft - sn) * t for t in (.42, .62, .80, .94, 1.04)], [.052, .044, .037, .035, .036], 9, up=(0, 0, 1), caps=(False, False)); b.add(V, T, lambda v, n: C("#4d5a70") * (.93 + .10 * S(.2, .9, n[:, 2]))[:, None], lambda p: (lambda f: {"shinR": 1 - f, "footR": f})(float(S(ft[1] + .03, ft[1] - .02, p[1])) * .8), "legup")          # (legup: the right one pulled up a hand, for whoever ties his shoe)
            # (plain, warm, with a white piping. No stripes, ever: kit.py › PRINT)
    flat3(b, (((.003, 1.140, .078), (.010, 1.108, .108), (.030, 1.066, .140)), ((.034, 1.172, .066), (.046, 1.140, .088), (.058, 1.082, .130)), ((.064, 1.176, .004), (.080, 1.150, .012), (.092, 1.118, .030))), PJ * 1.06, {"chest": .8, "neck": .2}, "pajamas")
    for g in (1, -1): V, T = tube([np.array(p) * [g, 1, 1] + [0, 0, .001] for p in ((.003, 1.140, .078), (.010, 1.108, .109), (.030, 1.064, .142), (.058, 1.080, .132), (.092, 1.116, .032))], .0036, 4, up=(0, 0, 1)); b.add(V, T, PIPE, {"chest": .8, "neck": .2}, "pajamas", .4)
    V, T = tube([s(y, -.075, .002) for y in (1.09, 1.03, .94, .82, .71)], .0036, 4, up=(0, 0, 1)); b.add(V, T, PIPE, tw, "pajamas", .4)
    for y in (.99, .91): V, T = ball(s(y, 0, .003), (.0085, .0085, .004), 7, 3); b.add(V, T, "#ffffff", tw, "pajamas", .3)
    zero = lambda v: np.zeros(len(v)); sleeves(b, J, BLUE, [.030, .054, .053, .049, .049, .047, .049], "knit", to=.95, start=-.030, n=11, cuff=(.040, .007, BLUE * .85), kind=WOOL, lining=BLUE * .55); BTN = "#26364e"
    def knit(part, skew, shut):
        """open, or done up (right; or one button wrong: the left side hangs lower than the right, and at the top there's one button too many)"""
        def low(v): v = np.array(v, float); k = S(.0, .10, np.abs(v[:, 0])) * np.where(v[:, 0] > 0, -1., 1.) * S(-.02, .06, v[:, 2]) * skew; v[:, 1] += k * S(1.14, .96, v[:, 1]); return v
        if shut: V, T = fix(*grid(shell(KR[:-1], 24, (5, .8)))); b.add(low(V), T, BLUE, tw, part, kind=WOOL); y, *q = KR[0]; V, T = fix(*grid(shell([KR[0], (y + .10, .150, .146, .146, 0, .004)], 24, (5, .8)))); b.add(low(V), T[:, ::-1], BLUE * .45, tw, part, .6, kind=WOOL)
        else: shape(b, J, KR, BLUE, WOOL, part, gap=.24, folds=(5, .8), n=22, s=zero, dark=.62)
        k = surfof(KR, (5, .8)); e = (.05, .05, .04, .04, .05, .07, .12) if shut else (.23, .22, .23, .27, .42, .70, 1.10); ys = (.618, .74, .86, .97, 1.055, 1.110, 1.140)
        for g in (1,) if shut else (1, -1):
            P = low([k(y, g * a, .005) for y, a in zip(ys[:6], e)]) if shut else np.array([k(y, g * a, .004) for y, a in zip(ys, e)]); V, T = tube(P, (.006, .016), 6, up=(0, .2, 1)); b.add(V, T, BLUE * .85, tw, part, .7, kind=WOOL)
        if skew: V, T = ball(low([k(1.055, .17, .010)])[0], (.0125, .0125, .006), 7, 3); b.add(V, T, BTN, tw, part, .3); V, T = tube(low([k(y, -.06, .003) for y in (.600, .618, .66)]), (.006, .014), 6, up=(0, .2, 1)); b.add(V, T, BLUE * .70, tw, part, .7, kind=WOOL)
        for y in (.69, .78, .87, .96): V, T = ball(k(y, .045 if shut else .25, .012), (.0125, .0125, .006), 7, 3); b.add(low(V) if skew else V, T, BTN, tw, part, .3)
        for g in (1, -1): V, T = fix(*grid([[k(y, g * a, o) for a in (.46, .60, .76, .90)] for y, o in ((.655, .004), (.665, .010), (.735, .010), (.745, .012), (.750, .003))], False), (0, .7, 0)); b.add(low(V) if skew else V, T, BLUE * .90, tw, part, .7, kind=WOOL)
    knit("open", 0, 0); knit("right", 0, 1); knit("shut", .033, 1)
    P = dict(L=.132, W=.045, H=.060, open_=.1, back=.056, n=14); shoes(b, J, "#6a4128", "#2a1a12", sock="#4d5a70", part="brown", kind=PLAIN, **P); lace(b, "brown", "L", 1, 0, "#2b1a12"); lace(b, "loose", "R", -1, 1, "#2b1a12"); lace(b, "tied", "R", -1, 0, "#2b1a12")
    # ── since Thursday morning
    shoes(b, J, "#0e0d10", "#070608", sock="#1b1d26", part="suit", **P); lace(b, "suit", "L", 1, 0, "#000000"); lace(b, "suit", "R", -1, 0, "#000000")
    trousers(b, J, [(-.06, .086, 0), (.10, .090, 0), (.30, .083, 0), (.50, .074, .002), (.75, .067, 0), (.94, .062, 0), (.985, .063, .002), (1.0, .060, .002)], SUIT * 1.05, PLAIN, "suit", n=10); shape(b, J, SH[2:], WHITE, PLAIN, "suit", n=16, hem=False); sleeves(b, J, SUIT, [.032, .058, .057, .053, .051, .049, .050], "suit", to=.94, start=-.032, n=11, kind=PLAIN, lining=SUIT * .5)
    shape(b, J, JK, SUIT, PLAIN, "suit", gap=.13, folds=(4, .4), n=22, dark=.6); k = surfof(JK, (4, .4)); s3 = surfof(SH, (5, .3))
    for g in (1, -1):          # (the lapels)
        V, T = tube([k(y, g * a, .005) for y, a in ((.80, .12), (.90, .15), (1.00, .32), (1.075, .62), (1.125, 1.05), (1.150, 1.7))], [(.004, .006), (.005, .018), (.006, .027), (.006, .026), (.007, .018), (.007, .014)], 6, up=(0, .2, 1)); b.add(V, T, SUIT * 1.25, tw, "suit", .7)
        V, T = fix(*grid([[k(y, g * a, o) for a in (.62, .78, .94)] for y, o in ((.700, .010), (.728, .010), (.732, .003))], False), (0, .7, 0)); b.add(V, T, SUIT * .8, tw, "suit", .6)
        V, T = tube([np.array(J["sh"]) * [g, 1, 1] + AD * [g, 1, 1] * q for q in (.332, .334, .362, .364)], [.036, .042, .041, .034], 9, up=(0, 0, 1), caps=(False, False)); b.add(V, T, WHITE, {"fore" + ("L" if g > 0 else "R"): 1.}, "suit", .6)
    for y in (.79, .71): V, T = ball(k(y, .06, .010), (.0105, .0105, .005), 7, 3); b.add(V, T, "#0d0e13", tw, "suit", .3)
    flat3(b, (((.003, 1.158, .070), (.004, 1.140, .082), (.018, 1.104, .106)), ((.032, 1.176, .060), (.042, 1.150, .078), (.048, 1.106, .104)), ((.060, 1.178, .004), (.074, 1.156, .012), (.086, 1.134, .024))), WHITE * 1.03, {"chest": .8, "neck": .2}, "suit")
    V, T = tube([s3(1.146, 0, .012), s3(1.120, 0, .016), s3(1.03, 0, .012), s3(.93, 0, .010), s3(.86, 0, .004)], [(.011, .014), (.007, .011), (.005, .018), (.005, .023), (.003, .022)], 6, up=(0, 0, 1)); b.add(V, T, "#6d2b38", tw, "suit", .6)
    c = k(1.005, .60, .008); V, T = fix(*grid([[c + [x, y, 0] for x in (-.020, 0, .020)] for y in (0, .012 )], False), (0, 1, 0)); V[4] += [0, .012, .004]; b.add(V, T, "#ffffff", tw, "suit", .3)          # (a handkerchief)
    hat(b, "#55614f", "hat")
    return J, f.done(), b.done(), lambda p: {"all", "kippah", "pajamas", "legdown", "knit", "open", "brown"} if p in ("all", "kippah", "pajamas", "legdown", "knit", "open", "brown") else {"all", "kippah", "pajamas", "legup", "knit", "open", "brown"} if p == "legup" else {"all", "kippah", "pajamas", "legdown", "knit", "right" if p == "right" else "shut", "brown", p} if p in ("right", "shut", "loose", "tied") else {"all", "suit"} if p == "suit" else {"all", "suit", "hat"}, extras(J, HC, [.062, .012, .0340, .0395, MY], {"kippah": 1, "pajamas": 1, "legdown": 1, "knit": 1, "open": 1, "brown": 1, "loose": 1})
ALSO = ({"all", "kippah", "pajamas", "legup", "knit", "open", "brown"}, {"all", "suit"}, {"all", "suit", "kippah"})
