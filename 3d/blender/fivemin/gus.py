"""GUS PAPPAS, past 70: a cardigan with a burn hole in it, a pencil behind his ear, a feather duster in his pocket. He's losing."""
import men
from four import *
J = bones_(.735, .90, 1.02, 1.02); SKIN = C("#e3ab84"); HC = np.array([0, J["head"][1] + .158, .022]); R = (.176, .174, .170); MY = -.102; GREY, MUST, SHIRT = C("#8e8a86"), C("#c08a2e"), C("#dfe9f0"); men.HC = HC; men.J = J
y = lambda q: J["hips"][1] + q * .90
SH = [(y(-.02), .170, .176, .160, 0, 0), (y(.12), .188, .200, .162, .004, 0), (y(.25), .186, .182, .150, .004, 0), (y(.36), .180, .148, .140, 0, 0), (y(.440), .156, .112, .116, 0, 0), (y(.500), .080, .072, .076, 0, 0)]
CA = [(y(-.110), .212, .212, .208, 0, .012), (y(-.095), .216, .216, .212, 0, .012), (y(.02), .206, .214, .190, .002, .008), (y(.13), .208, .218, .180, .004, 0), (y(.25), .204, .200, .166, .004, 0), (y(.36), .196, .164, .156, 0, 0), (y(.442), .170, .124, .130, 0, 0), (y(.492), .094, .086, .092, 0, 0)]
def build():
    f, b = Mesh(), Mesh(); F = visage(f, HC, R, SKIN, MY, nose=(.0255, .0235, .029), jaw=(.150, .108, .138), cheeks=.060, eye=(.067, .012, .0345, .0375), iris="#54452a", brow="#6d6862", browth=.0122, blush="#e07e66", lip="#b25f4e", old=1., rest=.24, lid="#b9856a", w=.032, lo=False, wing=0., back=165, bald=True, rs=(17, 28)); neck(b, J, SKIN, .058); ears(b, HC, SKIN, R[0] - .002, 1.08); H = lambda x, y_, z: HC + [x, y_, z]; tw = torsow(J)
    men.shorthair(b, F, "all", GREY * .92, .014); puffs(b, [(H(.060, .162, .060), (.075, .034, .060)), (H(-.050, .160, .064), (.080, .036, .060)), (H(.005, .180, -.010), (.100, .036, .080)), (H(-.120, .120, .010), (.050, .050, .070)), (H(.120, .122, .010), (.050, .050, .070)), (H(-.030, .190, .080), (.026, .024, .026))], GREY)
    V, T = tube([H(-.176, .034, .080), H(-.186, .024, .000), H(-.190, .012, -.080)], [.0058, .0062, .0062], 6); b.add(V, T, "#e8b02c", hd, "all", .4); V, T = tube([H(-.176, .034, .080), H(-.172, .037, .100)], [.0056, .001], 6); b.add(V, T, "#e8cfa0", hd, "all", .4)          # (the pencil)
    shape(b, J, SH, SHIRT, CHECKS, n=16, hem=False); s = surfof(SH, (6, .4)); vee(b, s, ((y(.492), 1.4), (y(.478), .55), (y(.430), .10)), SHIRT, tw, (.006, .026), off=.012, kind=PLAIN)
    for q in (.40, .33, .26): V, T = ball(s(y(q), 0, .003), (.0075, .0075, .004), 5, 3); b.add(V, T, "#f4f0e6", tw, "all", .3)
    shape(b, J, CA, MUST, WOOL, gap=.24, folds=(5, .4), n=20, dark=.6); arm(b, J, [.046, .070, .070, .064, .058, .054], MUST, WOOL, to=.96, cuff=(MUST * .84, WOOL)); c = surfof(CA, (5, .4))
    for g in (1, -1): V, T = tube([c(y(q), g * a, .004) for q, a in ((-.10, .25), (.05, .25), (.22, .27), (.36, .42), (.455, .95))], [(.007, .015)] * 5, 5, up=(0, .2, 1)); b.add(V, T, MUST * .82, tw, "all", .7, kind=WOOL)
    for q in (-.04, .06, .16, .25): V, T = ball(c(y(q), .25, .010), (.011, .011, .006), 7, 3); b.add(V, T, "#5b3a1e", tw, "all", .3, kind=GLOSS)
    # the burn hole: brown round the edge, the shirt behind it
    for r, col, o in ((.027, "#8a5a1c", .0030), (.020, "#3a2110", .0045), (.0125, "#b9c4cc", .0060)): disc(b, c, y(.300), .62, r, col, tw, o, wob=.14, n=11)
    for q, a, r in ((.135, -.62, .024), (.085, -.70, .013), (.205, -.50, .009)): disc(b, c, y(q), a, r, "#fbfaf4", tw, .0060, "glue", wob=.22, n=11, kind=GLOSS)          # (glue, from the last tree: wear({ glue: true }), not in every room)
    for g in (1, -1): pocket(b, c, y(.02), g * .75, .20, .080, MUST, tw, .006, False, kind=WOOL)
    # the feather duster: its handle comes up out of the right pocket, thin and turned; the feathers are a slim plume that leans away from him
    p = c(y(.050), -.80, .010); d = np.array([-.46, 1., .10]); d = d / np.linalg.norm(d); u = np.cross(d, [0, 0, 1.]); u = u / np.linalg.norm(u); v = np.cross(d, u); at = lambda k, r=0., a=0.: p + d * k + (u * math.cos(a) + v * math.sin(a)) * r
    V, T = tube([at(-.010), at(.030), at(.036), at(.042), at(.098)], [.0068, .0068, .0095, .0068, .0062], 6); b.add(V, T, "#a5663a", tw, "duster", .4, kind=GLOSS); V, T = tube([at(.094), at(.112)], [.0098, .0098], 7); b.add(V, T, "#e8b53c", tw, "duster", .4, kind=GLOSS)
    V, T = tube([c(y(.045), a, .010) for a in (-1.02, -.86, -.74, -.58)], [(.008, .006)] * 4, 5, up=(0, 1, 0)); b.add(V, T, MUST * .70, tw, "all", .6, kind=WOOL)          # (the pocket it stands in)
    for i in range(11): a = i * 2.4; o = .35 + .65 * (i / 10); L = .092 - .020 * (i % 3); V, T = tube([at(.106, .003, a), at(.106 + L * .40, .017 * o, a), at(.106 + L * .80, .024 * o, a), at(.106 + L * 1.06, .017 * o, a + .25)], [(.004, .003), (.0105, .005), (.0095, .005), (.002, .002)], 4, up=(0, .3, 1)); b.add(V, T, ["#8a6f5c", "#a88a72", "#745a49"][i % 3], tw, "duster", .6, kind=FLUFF)
    men.pants(b, J, "#4c5358", CLOTH, "all", 1.04, [(J["hips"][1] - .05, .176, .176, .168, 0, 0), (J["hips"][1] - .015, .194, .192, .184, 0, 0), (J["hips"][1] + .06, .190, .198, .172, .002, 0)]); slippers(b, J, "#4a6b8a", L=.130, W=.054, H=.064, heel=True, kind=FLUFF); hands(b, J, SKIN, None, fat=1.10)
    return J, f.done(), b.done(), lambda p: {"all", p}, extras(J, HC, [.067, .012, .0345, .0375, MY], {"duster": 1})
