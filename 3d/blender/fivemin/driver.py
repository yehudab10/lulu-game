"""THE DRIVER of the first truck, sixty (season 2, 2.4): "It's signed, lady." An ordinary man from town with a long day behind him: short and wide, a grey moustache that hides his mouth, half glasses low on his nose for the list, heavy lids. A flat green cap, a wine-red zip jacket, a mustard collar. No uniform, no badge, nothing written on him.
His clipboard: driver.js. Parts: cap (else his grey hair), specs."""
import men
from tuvia import slope
from wedding import *
SKIN = C("#dd9f7c"); J = dict(hips=(0, .800, 0), spine=(0, .945, 0), chest=(0, 1.125, 0), neck=(0, 1.290, .008), head=(0, 1.336, .018), hair=(0, 1.60, -.02), sh=(.214, 1.246, 0), up=.204, fo=.206, hs=1.16, thigh=(.094, .792, 0), shin=(.088, .434, .002), foot=(.086, .080, -.008))
HC = np.array([0, 1.500, .030]); R = (.184, .176, .174); MY = -.112; WINE, MUST, PANTS, GREEN, HAIRC, STACHE = C("#7c3440"), C("#c9952f"), C("#4a4640"), C("#4c6650"), C("#7f7a76"), C("#8d8781"); men.HC = HC; men.J = J
SH = [(.745, .204, .204, .188, .006, .006), (.765, .212, .216, .194, .008, .006), (.86, .218, .232, .190, .012, .004), (.96, .216, .230, .182, .012, 0), (1.07, .216, .204, .176, .006, 0), (1.17, .214, .168, .164, .002, 0), (1.250, .194, .126, .138, 0, 0), (1.290, .130, .092, .104, .004, 0), (1.312, .084, .074, .082, .008, 0)]
def flatcap(b):
    """wide, soft, pulled down in front over its short bill"""
    ax = rot([1, 0, 0], -.07); o = HC + [0, .100, -.008]; P = lambda x, y, z: o + ax @ np.array([x, y, z]); a = np.arange(22) * math.pi / 11; ring = lambda k, y, f=0.: [P(math.sin(t) * R[0] * k, y - .022 * f * max(0, math.cos(t)), math.cos(t) * R[2] * k * 1.05 + f * .030 * max(0, math.cos(t))) for t in a]
    V, T = fix(*grid([ring(1.03, -.016), ring(1.07, -.012), ring(1.10, .012, .3), ring(1.20, .042, 1), ring(1.17, .072, 1), ring(.92, .104, .6), ring(.50, .122), ring(.04, .126)], True, False, True), o + [0, .03, 0]); b.add(V, T, lambda v, n: GREEN * (1 + .07 * np.sign(np.sin(np.arctan2(v[:, 0], v[:, 2] - .02) * 4 + .4)))[:, None], hd, "cap", .7, kind=WOOL)
    V, T = ball(P(0, .126, 0), (.013, .007, .013), 7, 3); b.add(V, T, GREEN * .8, hd, "cap", .3)
    A = np.linspace(-.92, .92, 11); r = lambda k, y, d: [P(math.sin(t) * R[0] * k, y - .026 * d * math.cos(t), math.cos(t) * R[2] * 1.05 + .012 + d * .066 * max(0, math.cos(t)) ** .7) for t in A]; V, T = fix(*grid([r(1.02, -.012, 0), r(1.03, -.014, 1), r(1.03, -.004, 1.03), r(1.03, .010, 0)], False), o + [0, 0, .19]); b.add(V, T, GREEN * .82, hd, "cap", .6, kind=WOOL)
def stache(b, F):
    for g in (1, -1): Q = [F.at([g * x], [MY + y])[0] + np.array([0, 0, o]) for x, y, o in ((.004, .036, .006), (.026, .034, .012), (.050, .018, .010), (.068, -.010, .005), (.074, -.032, .001))]; V, T = tube(bend(Q, 7), [(.009, .015), (.013, .021), (.014, .023), (.013, .021), (.011, .016), (.007, .011), (.002, .003)][:7], 7, up=(0, .3, 1)); b.add(V, T, STACHE, hd, "all", .5, kind=HAIR, s=lambda v: v[:, 0] * 1.5)
def specs(b, F):
    X, Y = .054, -.036; z0 = F.at([.03], [Y])[0][2] + .012; G = "#7d5a36"
    for g in (1, -1):
        p = lambda t: np.array([g * (X + .035 * math.cos(t)), HC[1] + Y + .010 + .024 * min(.45, math.sin(t)), z0 - .5 * max(0, X + .035 * math.cos(t) - .05) ** 1.3]); V, T = tube([p(t) for t in np.append(np.arange(12), 0) * math.pi / 6], .0034, 4, up=(0, 0, 1), caps=(False, False)); b.add(V, T, G, hd, "specs", .25, kind=GLOSS)
        V, T = tube([p(0), HC + [g * (R[0] - .010), Y + .022, .070], HC + [g * (R[0] + .004), Y + .036, .0]], .0032, 4, up=(0, 1, 0)); b.add(V, T, G, hd, "specs", .3, kind=GLOSS)
    V, T = tube([(-(X - .034), HC[1] + Y + .012, z0), (0, HC[1] + Y + .020, z0 + .012), (X - .034, HC[1] + Y + .012, z0)], .0034, 4, up=(0, 1, 0)); b.add(V, T, G, hd, "specs", .3, kind=GLOSS)
def build():
    f, b = Mesh(), Mesh(); tw = torsow(J)
    F = visage(f, HC, R, SKIN, MY, nose=(.0330, .0290, .040), jaw=(.168, .116, .146), cheeks=.060, eye=(.066, .016, .0335, .0350), iris="#4a5560", pupil=(.0245, .0270), brow="#6e6863", browth=.0150, blush="#d5745c", lip="#a5594a", w=.034, lo=False, wing=0., old=1., rest=.36, lid="#b57c61", bald=True, back=165, rs=(17, 28))
    F.line([(-.050, .100), (0, .106), (.050, .099)], .0018, .30, sides=(1,), mv={"browL": ((0, .005), 1.9), "browR": ((0, .005), 1.9)}); F.line([(.036, -.020), (.062, -.030), (.084, -.024)], .0016, .30)          # (the bags under his eyes)
    neck(b, J, SKIN, .070); ears(b, HC, SKIN, R[0] - .001, 1.22); paws(b, J, SKIN, fat=1.16); men.shorthair(b, F, "all", HAIRC, .008); stache(b, F); specs(b, F); flatcap(b)
    men.pants(b, J, PANTS, CLOTH, "all", 1.12, [(.752, .190, .184, .180, 0, 0), (.785, .204, .202, .190, .004, 0), (.835, .206, .212, .184, .006, 0)]); shoes(b, J, "#54392a", "#211d1b", L=.138, W=.056, H=.066, open_=.10, back=.062, n=12, sock="#4c6650", sockh=.10, kind=PLAIN)
    s = surfof(SH, (6, .5)); shape(b, J, [(1.10, .200, .184, .160, .004, 0), (1.18, .196, .150, .148, 0, 0), (1.250, .160, .108, .120, 0, 0), (1.288, .098, .082, .090, .006, 0), (1.312, .076, .070, .076, .008, 0)], MUST, CLOTH, "all", n=16, hem=False)
    gap = lambda y: float(np.interp(y, [1.12, 1.17, 1.24, 1.29, 1.312], [.0, .20, .46, .85, 1.2])); ys = [.745, .765, .82, .90, .98, 1.06, 1.12, 1.17, 1.215, 1.255, 1.290, 1.312]
    V, T = grid([[s(y, x, 0) for x in np.linspace(gap(y), 2 * math.pi - gap(y), 22)] for y in ys], False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if (q * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T; b.add(V, T, WINE, tw, "all", kind=CLOTH)
    V, T = tube([s(y, .012, .004) for y in (.800, .90, 1.00, 1.125)], [(.003, .007)] * 4, 4, up=(0, .2, 1)); b.add(V, T, "#c8a765", tw, "all", .6, kind=GOLD); V, T = ball(s(1.115, .012, .010), (.006, .014, .004), 6, 3); b.add(V, T, "#c8a765", tw, "all", .3, kind=GOLD)          # (the zip)
    for g in (1, -1):
        V, T = tube([s(y, g * a, o) for y, a, o in ((1.135, .06, .005), (1.190, .36, .012), (1.250, .72, .015), (1.300, 1.35, .015), (1.322, 2.2, .011), (1.326, 3.1416, .009))], [(.004, .008), (.006, .028), (.007, .034), (.008, .028), (.008, .024), (.008, .022)], 6, up=(0, .3, 1)); b.add(V, T, WINE * .82, tw, "all", .7, kind=CLOTH)
        V, T = tube([s(y, g * a, o) for y, a, o in ((1.215, .10, -.022), (1.255, .50, .000), (1.300, 1.1, .006), (1.330, 1.9, .004), (1.338, 3.1416, .002))], [(.003, .006), (.005, .022), (.006, .022), (.006, .016), (.006, .014)], 5, up=(0, .3, 1)); b.add(V, T, MUST * 1.05, tw, "all", .7, kind=CLOTH)
        V, T = tube([s(y, g * a, .003) for y, a in ((.840, 1.02), (.900, .86), (.965, .74))], [(.003, .006)] * 3, 4, up=(0, .2, 1)); b.add(V, T, WINE * .55, tw, "all", .6)          # (a pocket, put in at a slant)
    V, T = tube([s(.768, a, .004) for a in np.linspace(0, 2 * math.pi, 21)], [(.026, .009)] * 21, 5, up=(0, 1, 0), caps=(False, False)); b.add(V, T, WINE * .72, tw, "all", .7, kind=WOOL)
    slope(b, J, [(-.030, .028, .024), (-.002, .054, .022), (.045, .072, .013), (.13, .076, .004), (.215, .070, 0), (.32, .064, 0), (.405, .058, 0)], WINE, CLOTH, n=10, cuff=(.040, WINE * .72))
    return J, f.done(), b.done(), lambda p: {"all", "cap"}, extras(J, HC, [.066, .016, .0335, .0350, MY], {"cap": 1, "specs": 1})
