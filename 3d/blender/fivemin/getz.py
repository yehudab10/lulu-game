"""GETZ, THE CATERER, fifty-eight: round, out of breath, four hundred people are sitting there. White shirt with the sleeves rolled up, red braces, an apron round his middle that was white this morning, a towel over his shoulder, a pencil behind his ear."""
import men
from wedding import *
J = dict(men.JM, hips=(0, .780, 0), spine=(0, .920, 0), chest=(0, 1.100, 0), neck=(0, 1.268, .004), head=(0, 1.318, .012), hair=(0, 1.58, -.02), sh=(.206, 1.226, 0), up=.200, fo=.204, hs=1.10, thigh=(.098, .775, 0), shin=(.090, .425, 0), foot=(.086, .078, -.006))
SKIN = C("#efb593"); HC = np.array([0, 1.480, .022]); R = (.182, .180, .176); MY = -.104; WHITE, GREY, RED = men.WHITE, C("#6a625c"), C("#b52a34"); men.HC = HC; men.J = J
SH = [(.740, .206, .204, .190, 0, 0), (.84, .232, .252, .196, .006, 0), (.93, .234, .262, .188, .008, 0), (1.04, .220, .232, .172, .006, 0), (1.14, .204, .178, .158, .002, 0), (1.224, .176, .124, .130, 0, 0), (1.280, .088, .078, .084, .002, 0)]
APR = [(.36, .246, .250, .20, 0, 0), (.60, .238, .252, .20, 0, 0), (.735, .228, .230, .208, 0, 0), (.83, .250, .270, .212, .006, 0)] + SH[2:]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0310, .0285, .036), jaw=(.162, .122, .146), cheeks=.066, eye=(.068, .012, .0350, .0385), iris="#4b3220", pupil=(.0255, .0285), brow="#57483d", browth=.0110, old=.7, rest=.18, lip="#b4594c", blush="#ea7f72", w=.036, lo=False, wing=0., bald=True, back=165, rs=(17, 28)); neck(b, J, SKIN, .064); ears(b, HC, SKIN, R[0] - .002, 1.15); tw = torsow(J); H = lambda x, y, z: HC + [x, y, z]
    men.shorthair(b, F, "all", GREY, .014); beard(b, F, MY, GREY, long=.050, n=13); men.kippah(b, F, "#17181f", "all")
    for g in (1, -1): V, T = tube(bend([H(g * .006, -.074, .196), H(g * .040, -.084, .188), H(g * .072, -.108, .164)], 4), [(.008, .013), (.010, .015), (.008, .012), (.003, .004)], 5, up=(0, .3, 1)); b.add(V, T, GREY * 1.1, hd, "all", .6, kind=HAIR, s=lambda v: v[:, 0] * 1.4)          # (a mustache)
    V, T = tube([H(-.178, .030, .070), H(-.186, .022, .000), H(-.190, .012, -.075)], [.0050, .0055, .0055], 6); b.add(V, T, "#e0a92f", hd, "all", .4)
    men.pants(b, J, "#26262c", PLAIN, "all", 1.16, [(.700, .196, .180, .180, 0, 0), (.735, .216, .216, .200, 0, 0), (.830, .242, .262, .207, .006, 0), (.845, .226, .240, .190, .006, 0)]); slippers(b, J, "#1e1b1d", "#0f0e10", L=.134, W=.056, H=.060, heel=True, kind=GLOSS, n=9)
    shape(b, J, SH, WHITE, PLAIN, "all", n=20, hem=False); arm(b, J, [.046, .074, .074, .072], WHITE, PLAIN, to=.56, rings=6, cuff=(WHITE * .94, PLAIN)); sleeves(b, J, SKIN, [.052, .052, .047, .040, .033], "all", to=1.02, start=J["up"] * .92, rings=5, n=8, kind=SKINNY, lining=SKIN, ao=.25); s = surfof(SH, (6, .4))
    for g in (1, -1): V, T = tube([s(y, g * a, .007) for y, a in ((1.276, 1.5), (1.268, .55), (1.222, .12))], [(.006, .021), (.007, .028), (.004, .010)], 4, up=(0, .3, 1)); b.add(V, T, WHITE * 1.02, tw, "all", .6)
    for y in (1.165, 1.09, 1.015): V, T = ball(s(y, 0, .003), (.0075, .0075, .004), 5, 3); b.add(V, T, "#d9d2c2", tw, "all", .3)
    for g in (1, -1): V, T = tube([s(y, g * a, .012) for y, a in ((.86, .42), (.95, .42), (1.04, .44), (1.13, .54), (1.19, .72), (1.232, 1.02))] + [np.array([g * .124, 1.268, -.006])] + [s(y, g * (math.pi - a), .012) for y, a in ((1.225, .90), (1.16, .56), (1.06, .33), (.96, .20), (.87, .10))], [(.0040, .0135)] * 12, 4, up=(0, 0, 1)); b.add(V, T, RED, tw, "all", .6)
    men.bib(b, surfof(APR, (6, .4)), (.38, .56, .74, .84, .905), (1.2, 1.2, 1.2, 1.2, 1.15), "#f6f1e4", tw, "all", tie=.900, off=.018)
    # flour, raspberry: it's been a day
    for y, a, r, c in ((.62, .35, .030, "#d98a92"), (.70, -.42, .022, "#c9a46c"), (.52, -.15, .026, "#d9b98a")): sh_ = surfof(APR, (6, .4)); P = [sh_(y + math.cos(t) * r * (1 + .22 * math.cos(3 * t + a * 9)), a + math.sin(t) * r * 4.2, .0205) for t in np.arange(8) * math.pi / 4]; V = np.array(P + [np.mean(P, 0) + [0, 0, .001]]); T = np.array([[i, (i + 1) % 8, 8] for i in range(8)]); V, T = fix(V, T, (0, .7, -.2)); b.add(V, T, c, tw, "all", 0)
    # the towel: over his left shoulder, in front and behind
    P = [[p + np.array([dx, .003 * math.cos(dx * 90), 0]) for dx in (-.042, -.014, .014, .042)] for p in (s(1.03, .60, .018), s(1.12, .66, .018), s(1.20, .86, .022), np.array([.140, 1.292, .010]), s(1.20, 2.30, .024), s(1.10, 2.50, .022), s(1.00, 2.52, .020))]; V, T = grid(P, False); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (q * (V[T].mean(1) - [.10, 1.1, 0])).sum() > 0 else T[:, ::-1]
    b.add(V, T, lambda v, n: np.where((np.abs(v[:, 1] - 1.045) < .012)[:, None], C("#3f74b8"), C("#fdfbf4")), {"chest": .85, "armL": .15}, "towel", .7, kind=FLUFF); b.add(V - [0, .004, 0], T[:, ::-1], "#d9d5ca", {"chest": .85, "armL": .15}, "towel", .7)
    hands(b, J, SKIN, None, fat=1.18)
    return J, f.done(), b.done(), lambda p: {"all", "towel"}, extras(J, HC, [.068, .012, .0350, .0385, MY], {"towel": 1})
