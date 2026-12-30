"""THE BATHROBE MAN from season 2, a rough one: big, sixty, a robe the color of a swimming pool, a mustache, what hair he has slept on. (Not the neighbor of chapter 1: bathrobe.py.)"""
from plain import *
from bathrobe import J, HC, R, MY, BR
SKIN = C("#e6ab86")
def build():
    f, b = Mesh(), Mesh(); teal, cream = C("#2f8c98"), C("#f3e3b8"); F = visage(f, HC, R, SKIN, MY, nose=(.026, .024, .029), jaw=(.168, .124, .146), cheeks=.062, eye=(.066, .014, .034, .040), iris="#4f7a4a", brow="#a49a90", browth=.0110, blush="#e8857a", lip="#a85a54", old=1., rest=.32, w=.034, bald=True); neck(b, J, SKIN, .074); ears(b, HC, SKIN, R[0] - .002, 1.05)
    shape(b, J, BR, teal, FLUFF, n=18, folds=(5, .5)); arm(b, J, [.046, .082, .086, .086, .084], teal, FLUFF, to=.90, cuff=(cream, FLUFF)); collar(b, J, BR, (5, .5), cream, 1.06, 1.42, wd=.040, off=.014); belt(b, J, BR, (5, .5), 1.00, cream, r=.016, ends=(.26, .20)); s = surfof(BR, (5, .5))
    V, T = fix(*grid([[s(y, a, .016) for a in (-.40, -.2, 0, .2, .40)] for y in (1.17, 1.28, 1.40, 1.450)], False), (0, 1.28, 0)); b.add(V, T, "#f6f1e4", torsow(J), "all", .6)
    shins(b, J, SKIN * [.97, .93, .92], (.056, .054, .040, .034), sock="#c8553f"); slippers(b, J, "#5b4634", L=.150, W=.060, H=.072, back=.072, heel=True, kind=PLAIN); paws(b, J, SKIN, fat=1.1); H = lambda x, y, z: HC + [x, y, z]
    wreath(b, F, "#b8b0a6", r=.042); tuft(b, H(-.196, .070, -.050), (.030, .040, .030), "#b8b0a6", R=None); tuft(b, H(.03, .200, .02), (.050, .016, .030), "#b8b0a6", R=None)
    for g in (1, -1): V, T = tube([F(g * a, y, .006) if callable(F) else H(g * a * .16, y, R[2] * 1.02) for a, y in ((.02, MY + .040), (.20, MY + .038), (.36, MY + .020))], [(.013, .012), (.015, .012), (.005, .005)], 6); b.add(V, T, "#a49a90", {"head": 1.}, "all", .5, kind=HAIR)
    return J, f.done(), b.done(), lambda p: {"all"}, extras(J, HC, [.066, .014, .034, .040, MY], {})
