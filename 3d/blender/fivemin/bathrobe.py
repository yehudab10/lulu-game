"""THE MAN IN THE BATHROBE. Big, a stomach, thin bare shins under a robe that stops at the knee, black socks, house shoes. A yarmulke, a wreath of hair that has been slept on."""
from plain import *
SKIN = C("#eeb896"); J = dict(hips=(0, .880, 0), spine=(0, 1.040, 0), chest=(0, 1.240, 0), neck=(0, 1.450, 0), head=(0, 1.510, .006), hair=(0, 1.80, -.02), sh=(.240, 1.410, 0), up=.236, fo=.236, hs=1.14, thigh=(.098, .880, 0), shin=(.098, .478, 0), foot=(.098, .084, -.010))
HC = np.array([0, 1.690, .012]); R = (.184, .196, .182); MY = -.112
BR = [(.500, .286, .280, .268, .012, .040), (.514, .290, .284, .272, .012, .040), (.66, .276, .282, .250, .012, .024), (.82, .270, .300, .232, .014, .010), (.95, .272, .318, .216, .014, 0), (1.07, .272, .300, .204, .012, 0), (1.20, .270, .246, .194, .004, 0), (1.33, .262, .200, .180, 0, 0), (1.405, .232, .160, .156, 0, 0), (1.442, .196, .128, .130, 0, 0), (1.466, .104, .092, .096, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); red, gold = C("#7d2f38"), C("#d8b45c"); F = visage(f, HC, R, SKIN, MY, nose=(.031, .027, .030), jaw=(.168, .124, .146), cheeks=.062, eye=(.066, .014, .034, .040), iris="#43301f", brow="#4c4038", browth=.0115, blush="#e8857a", lip="#a85a54", old=1., rest=.32, w=.034, bald=True); neck(b, J, SKIN, .074); ears(b, HC, SKIN, R[0] - .002, 1.1)
    shape(b, J, BR, red, FLUFF, n=18, folds=(5, .5)); arm(b, J, [.046, .082, .086, .086, .084], red, FLUFF, to=.90, cuff=(gold, FLUFF)); collar(b, J, BR, (5, .5), gold, 1.06, 1.42, wd=.040, off=.014); belt(b, J, BR, (5, .5), 1.00, gold, r=.016, ends=(.26, .20)); s = surfof(BR, (5, .5))
    V, T = fix(*grid([[s(y, a, .008) for a in (-.36, -.18, 0, .18, .36)] for y in (1.17, 1.23, 1.29, 1.35, 1.40)], False), (0, 1.28, 0)); b.add(V, T, "#efeadd", torsow(J), "all", .6)          # (his undershirt)
    shins(b, J, SKIN * [.97, .93, .92], (.056, .054, .040, .034), sock="#23212a"); slippers(b, J, "#5b4634", L=.150, W=.060, H=.072, back=.072, heel=True, kind=PLAIN); paws(b, J, SKIN, fat=1.1); wrists(b, J, SKIN); H = lambda x, y, z: HC + [x, y, z]
    wreath(b, F, "#8b8178", r=.042); tuft(b, H(-.196, .070, -.050), (.030, .040, .030), "#8b8178", R=None)          # (slept on)
    cap(b, F, lambda a: .150 - .05 * S(1.2, 2.6, abs(a)), "#1d1f2a", "all", .008, 14, 3, PLAIN)
    a = lambda t: H(math.sin(t) * R[0] * .88, 0, 0); return J, f.done(), b.done(), lambda p: {"all"}, extras(J, HC, [.066, .014, .034, .040, MY], {})
