"""THE VERY OLD MAN (season 2, 4.2), ninety-three, on his way across an avenue. He was taller when he bought the overcoat: a camel coat, good, brushed, a size too large, its sleeves down to his knuckles. A brown town hat, white hair at the sides of it, a bottle-green scarf tucked in, trousers with a crease, shoes he polishes every morning.
He stands straight in here; that he's bent is in his poses (oldman.js), and so is his walker. Parts: hat."""
import men
from four import *
J = bones_(.715, .90, .96, 1.06); SKIN = C("#8f5f41"); HC = np.array([0, J["head"][1] + .158, .016]); R = (.164, .178, .164); MY = -.106; SNOW, CAMEL, HATC, PANTS, GREEN = C("#eeece8"), C("#c29a63"), C("#6a4a34"), C("#4b4c54"), C("#2f5d4a"); men.HC = HC; men.J = J
y = lambda q: J["hips"][1] + q * .90
CO = [(.330, .236, .222, .238, 0, .014), (.346, .240, .226, .242, 0, .014), (.46, .230, .218, .232, 0, .010), (.60, .222, .212, .222, 0, .006), (y(.02), .214, .206, .208, 0, .004), (y(.15), .208, .204, .190, .002, 0), (y(.27), .208, .200, .178, .004, 0), (y(.36), .206, .182, .166, .004, 0), (y(.43), .190, .146, .142, 0, 0), (y(.478), .124, .104, .108, 0, 0), (y(.500), .098, .090, .094, 0, 0)]
def outward(V, T):
    n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return V, (T[:, ::-1] if (n * V[T].mean(1) * [1, 0, 1]).sum() < 0 else T)
def build():
    f, b = Mesh(), Mesh(); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    F = visage(f, HC, R, SKIN, MY, nose=(.0290, .0265, .036), jaw=(.140, .112, .134), cheeks=.052, eye=(.064, .012, .0330, .0350), iris="#3a2a20", brow="#f1efeb", browth=.0130, blush="#a5583f", lip="#7c4334", w=.034, lo=False, wing=0., old=1., rest=.34, lid="#7b4f36", bald=True, back=165, rs=(16, 28))
    F.line([(-.052, .092), (0, .098), (.052, .091)], .0017, .30, sides=(1,), mv={"browL": ((0, .005), 1.9), "browR": ((0, .005), 1.9)}); F.line([(-.044, .112), (0, .117), (.044, .111)], .0015, .26, sides=(1,)); F.line([(.036, -.026), (.060, -.036), (.084, -.028)], .0016, .30); F.line([(.052, -.066), (.068, -.092), (.066, -.120)], .0016, .28)
    neck(b, J, SKIN, .052); ears(b, HC, SKIN, R[0] - .002, 1.30); hands(b, J, SKIN, None, fat=1.04)
    men.shorthair(b, F, "all", SNOW, .010)
    trilby(b, HC, HATC, band="#3b2a20", part="hat", tilt=-.02, up=.020)
    # the coat: buttoned, its skirt open a hand's breadth below the last one
    s = surfof(CO, (7, .5)); gap = lambda h: float(np.interp(h, [.33, .56, .62, y(.30), y(.38), y(.45), y(.50)], [.10, .02, -.05, -.05, .20, .62, 1.05])); YS = [.330, .346, .42, .50, .58, .66, y(.02), y(.10), y(.19), y(.27), y(.33), y(.385), y(.43), y(.465), y(.500)]; w = skw(J, y(.02))
    V, T = outward(*grid([[s(h, a, .004 if i < 13 else 0) for i, a in enumerate(np.linspace(gap(h), 2 * math.pi - gap(h), 25))] for h in YS], False)); b.add(V, T, CAMEL, lambda p: (w if p[1] < y(.02) else tw)(p), "all", kind=CLOTH)
    V, T = outward(*grid([[s(h, a, -.010) for a in np.linspace(gap(h) + .03, 2 * math.pi - gap(h) - .03, 19)] for h in (.334, .46, .62)], False)); b.add(V, T[:, ::-1], CAMEL * .42, w, "all", .5, kind=CLOTH)
    for g in (1, -1):
        V, T = tube([s(h, g * a, o) for h, a, o in ((y(.300), .04, .008), (y(.355), .34, .016), (y(.420), .74, .017), (y(.470), 1.35, .015), (y(.500), 2.2, .012), (y(.505), 3.1416, .010))], [(.004, .010), (.006, .034), (.007, .040), (.008, .030), (.008, .025), (.008, .023)], 6, up=(0, .3, 1)); b.add(V, T, CAMEL * .86, tw, "all", .7, kind=CLOTH)
        pocket(b, s, y(-.010), g * .80, .30, .050, CAMEL * .90, tw, off=.012, flap=False, kind=CLOTH)
    for h in (y(.045), y(.140), y(.235)):
        for g in (1, -1): p = s(h, g * .17, .012); button(b, p, nrm(p * [1, 0, 1]), .0125, ("#5a3b22",) * 5, tw(p), "all", 9)
    shape(b, J, [(y(.20), .160, .158, .130, 0, 0), (y(.32), .150, .130, .120, 0, 0), (y(.42), .128, .108, .108, 0, 0), (y(.478), .086, .080, .086, .004, 0), (y(.520), .070, .066, .072, .006, 0)], GREEN, WOOL, "all", n=14, hem=False)
    V, T = tube([[math.sin(a) * .078, y(.512) - .022 * max(0, math.cos(a)), math.cos(a) * .082 + .004] for a in np.linspace(0, 2 * math.pi, 17)], [(.020, .015)] * 17, 6, up=(0, 1, 0), caps=(False, False)); b.add(V, T, GREEN * 1.12, tw, "all", .6, kind=WOOL)
    arm(b, J, [.050, .080, .080, .076, .068], CAMEL, CLOTH, to=1.02, rings=8, cuff=(CAMEL * .88, CLOTH))
    hy = J["hips"][1]; men.pants(b, J, PANTS, CLOTH, "all", .94, [(hy - .05, .150, .140, .148, 0, 0), (hy - .015, .160, .150, .158, 0, 0), (hy + .040, .150, .142, .148, 0, 0)]); shoes(b, J, "#6b2f22", "#2a1c17", L=.134, W=.050, H=.060, open_=.10, back=.060, n=12, sock="#2f5d4a", sockh=.09)
    return J, f.done(), b.done(), lambda p: {"all", "hat"}, extras(J, HC, [.064, .012, .0330, .0350, MY], {"hat": 1})
