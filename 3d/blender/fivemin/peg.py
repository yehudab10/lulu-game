"""PEG DOYLE, 70: tiny, a tracksuit, pearls, slippers. She cuts the cake."""
from four import *
J = bones_(.655, .84, .84, .92); SKIN = C("#f3c0a0"); HC = np.array([0, J["head"][1] + .158, .026]); R = (.172, .170, .166); MY = -.098; MINT, CREAM, WHITE = C("#4fae9f"), C("#fbf3df"), C("#f1ece6")
y = lambda q: J["hips"][1] + q * .84
SU = [(y(-.055), .158, .156, .160, 0, 0), (y(-.030), .168, .166, .170, 0, 0), (y(.03), .176, .176, .172, 0, .008), (y(.14), .176, .178, .160, .004, .010), (y(.28), .172, .168, .146, .004, 0), (y(.38), .162, .140, .136, 0, 0), (y(.445), .138, .106, .114, 0, 0), (y(.500), .078, .070, .076, 0, 0)]
class One:
    """her right slipper is a part of its own: it comes off"""
    def __init__(s, b): s.b = b
    def add(s, V, T, col, w, part="all", *a, **k): s.b.add(V, T, col, w, "slip" if "footR" in w and col != "#e2b596" else part, *a, **k)
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0225, .0205, .027), jaw=(.142, .102, .132), cheeks=.060, eye=(.067, .012, .0355, .0400), iris="#4a7ea6", brow="#b9aea2", browth=.0066, blush="#f08078", lip="#d0525c", old=1., rest=.16, lid="#d8a494", w=.036, lo=False, wing=.10, rs=(16, 28)); neck(b, J, SKIN, .048); ears(b, HC, SKIN, R[0] - .002, .95); earpearl(b, HC, R[0] + .006, r=.0135); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    cap(b, F, lambda a: np.interp(abs(a), [0, .5, .95, 1.25, 1.9, math.pi], [.112, .100, .052, -.018, -.074, -.090]), WHITE * .95, "all", .018, 18, 4, top=.02)
    puffs(b, [(H(.055, .160, .096), (.060, .040, .052)), (H(-.050, .166, .092), (.064, .042, .052)), (H(.118, .118, .078), (.050, .044, .050)), (H(-.120, .114, .076), (.050, .044, .050)), (H(.160, .050, .034), (.038, .050, .046)), (H(-.160, .050, .034), (.038, .050, .046)), (H(0, .194, .010), (.090, .044, .080)), (H(.100, .158, -.020), (.064, .050, .070)), (H(-.100, .158, -.020), (.064, .050, .070)), (H(.140, .060, -.080), (.058, .070, .064)), (H(-.140, .060, -.080), (.058, .070, .064)), (H(0, .130, -.120), (.100, .070, .070)),
        # (the back of her head: curls all the way down to the collar. A gap between them looked like a face from behind)
        (H(0, .010, -.098), (.148, .128, .100)), (H(.066, .040, -.150), (.076, .060, .052)), (H(-.066, .052, -.150), (.076, .062, .052)), (H(.004, -.024, -.162), (.078, .058, .050)), (H(.116, -.022, -.100), (.054, .060, .062)), (H(-.116, -.016, -.100), (.054, .060, .062)), (H(.064, -.084, -.128), (.066, .046, .050)), (H(-.062, -.078, -.130), (.066, .048, .050))], WHITE)
    shape(b, J, SU, MINT, FLUFF, n=20, folds=(5, .3)); arm(b, J, [.040, .062, .062, .058, .050, .046], MINT, FLUFF, to=.93, cuff=(MINT * .86, WOOL)); s = surfof(SU, (5, .3))
    V, T = tube([s(y(q), 0, .004) for q in (-.03, .10, .25, .38, .455)], [(.003, .0075)] * 5, 4, up=(0, 0, 1)); b.add(V, T, MINT * .55, tw, "all", .5)          # (the zip: as green as the suit. In cream it made a small white cross with the pearls)
    V, T = tube([(math.sin(a) * .066, y(.505) + .010 * -math.cos(a), math.cos(a) * .064 + .003) for a in np.linspace(.16, 2 * math.pi - .16, 15)], [(.012, .020)] * 15, 6, up=(0, 1, 0)); b.add(V, T, MINT * .86, {"chest": .6, "neck": .4}, "all", .7, kind=WOOL)
    string(b, [s(y(.462) - .050 * max(0, math.cos(a)) ** 1.5, a, .016) for a in np.arange(18) * math.pi / 9], .0118, "#fbf5ea", tw)
    trousers(b, J, [(-.06, .090, 0), (.20, .092, 0), (.50, .074, .002), (.85, .066, 0), (.98, .060, .004), (1.0, .046, .004)], MINT, FLUFF); shins(b, J, SKIN)
    slippers(One(b), J, "#f2a0b4", L=.118, W=.050, H=.062, pom="#fff6f0"); o = np.array(J["foot"]) * [-1, 0, 1]; V, T = tube([o + q for q in ([0, .044, -.046], [0, .040, -.026], [0, .042, .005], [0, .034, .045], [0, .027, .082], [0, .024, .102])], [(.016, .022), (.030, .029), (.034, .031), (.027, .035), (.022, .036), (.014, .024)], 10, up=(0, 1, 0)); b.add(V, T, "#fff4e4", {"footR": 1.}, "sock", .7, kind=WOOL)
    hands(b, J, SKIN, None, fat=.98); return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.067, .012, .0355, .0400, MY], {"slip": 1})
ALSO = ({"all", "slip"}, {"all", "sock"})
