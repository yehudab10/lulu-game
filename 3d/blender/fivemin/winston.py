"""WINSTON BAPTISTE, past 70: very tall, always in his hat (a part of its own: he lifts it to people), a waistcoat he buttoned himself, slippers."""
import men
from four import *
J = bones_(.960, 1.10, 1.14, 1.12); SKIN = C("#93603f"); HC = np.array([0, J["head"][1] + .166, .018]); R = (.170, .188, .172); MY = -.108; SHIRT, WINE, HAT, GREY = C("#f3ead6"), C("#8c2f3c"), C("#6b4a30"), C("#b9b4ae"); men.HC = HC; men.J = J
y = lambda q: J["hips"][1] + q * 1.10
SH = [(y(-.02), .160, .150, .150, 0, 0), (y(.10), .180, .166, .162, 0, 0), (y(.25), .188, .166, .154, 0, 0), (y(.36), .188, .148, .146, 0, 0), (y(.440), .166, .114, .120, 0, 0), (y(.500), .080, .070, .074, 0, 0)]
VE = [(y(-.050), .192, .184, .184, 0, 0), (y(-.035), .197, .189, .189, 0, 0), (y(.10), .196, .182, .178, 0, 0), (y(.25), .202, .180, .168, 0, 0), (y(.36), .200, .162, .160, 0, 0), (y(.430), .176, .128, .134, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0265, .0230, .029), jaw=(.142, .118, .136), cheeks=.054, eye=(.067, .012, .0350, .0385), iris="#2c1a10", brow="#a9a39c", browth=.0092, blush="#b0654a", tip="#8a5236", lip="#8f4a3c", old=1., rest=.20, lid="#77482f", w=.036, lo=False, wing=0., bald=True, back=165, rs=(17, 28)); neck(b, J, SKIN, .056); ears(b, HC, SKIN, R[0] - .002, 1.05); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    cap(b, F, lambda a: np.interp(abs(a), [0, 1.10, 1.26, 1.38, 1.75, 1.95, 2.3, math.pi], [.09, .04, -.030, .046, .044, -.046, -.076, -.084]), GREY, "all", .010, 24, 4); trilby(b, HC, HAT, part="hat", tilt=-.36, up=-.004)
    shape(b, J, SH, SHIRT, PLAIN, n=16, hem=False); arm(b, J, [.040, .068, .066, .058, .052, .048], SHIRT, PLAIN, to=.95, cuff=(SHIRT * .96, PLAIN)); shape(b, J, VE, WINE, WOOL, n=26, gap=.045, dark=.6); s = surfof(SH, (6, .4)); v = surfof(VE, (6, .4))
    for g in (1, -1): V, T = tube([v(y(q), g * a, .004) for q, a in ((-.04, .04), (.10, .04), (.22, .06), (.33, .24), (.425, .62))], [(.005, .012)] * 5, 5, up=(0, .2, 1)); b.add(V, T, WINE * .8, tw, "all", .6, kind=WOOL)
    vee(b, s, ((y(.492), 1.4), (y(.480), .55), (y(.435), .12)), SHIRT * 1.02, tw, (.006, .026), off=.016); bow(b, s(y(.462), 0, .030), (0, 0, 1), "#1f5a5e", {"chest": 1.}, k=.62, tails=0, kind=GLOSS)
    for q in (.02, .09, .16, .22): V, T = ball(v(y(q), .045, .009), (.009, .009, .005), 6, 3); b.add(V, T, "#d9b35a", tw, "all", .3, kind=GOLD)
    men.pants(b, J, "#5a5148", CLOTH, "all", 1.02, [(J["hips"][1] - .05, .170, .160, .164, 0, 0), (J["hips"][1] - .015, .188, .178, .180, 0, 0), (J["hips"][1] + .06, .186, .176, .174, 0, 0)]); slippers(b, J, "#8a5a33", L=.146, W=.056, H=.066, heel=True, kind=CLOTH); hands(b, J, SKIN, None, fat=1.02)
    return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.067, .012, .0350, .0385, MY], {"hat": 1})
ALSO = ({"all"}, {"all", "hat"})
LOOKS = [{"all", "hat"}, {"all"}]          # (he lifts it to people)
