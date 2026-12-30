"""WHAT STANDS ROUND MARISOL on the roof: craneseat (a milk crate with a cushion, 0.47 high, and the iron box with the lever beside it, at her left), cranelever (its pivot at 0, straight up), paperbag (open), paperfold (folded up, once and once more)."""
from platzthings import *
THINGS = ("craneseat", "cranelever", "paperbag", "paperfold"); FAR = .20; PAPER = C("#c79b62")
def craneseat():
    m = Mesh(); RD, Y_ = C("#c8402f"), C("#e9b52c"); W, D, H_ = .200, .165, .415
    for x in (-1, 1):
        for z in (-1, 1): box(m, (x * W, H_ / 2, z * D), (.016, H_ / 2, .016), RD)
    for h in (.018, .150, .285, .400):
        for g in (1, -1): box(m, (0, h, g * D), (W, .018, .010), RD); box(m, (g * W, h, 0), (.010, .018, D), RD)
    for g in (1, -1):
        for x in (-.10, 0, .10): box(m, (x, .21, g * D), (.010, .20, .007), RD)
        for z in (-.07, .07): box(m, (g * W, .21, z), (.007, .20, .010), RD)
    box(m, (0, .404, 0), (W, .008, D), RD * .8); pil(m, (0, .440, 0), (.205, .036, .175), "#5b7fae", n=(18, 8), e=.35, kind=CLOTH)
    x, z = .310, .135; box(m, (x, .332, z), (.085, .332, .105), "#55636b", kind=GLOSS); box(m, (x, .671, z), (.093, .010, .113), Y_, kind=GLOSS); box(m, (x, .685, z), (.018, .006, .060), DK_)
    for i in range(6): box(m, (x - .062 + i * .025, .612, z + .1062), (.0062, .020, .0012), Y_ if i % 2 == 0 else DK_, rot([0, 0, 1], .5))
    pil(m, (x - .035, .48, z + .108), (.017, .017, .010), "#e2492f", n=(10, 6), e=1., kind=GLOSS); pil(m, (x + .030, .48, z + .108), (.017, .017, .010), "#4fae5a", n=(10, 6), e=1., kind=GLOSS); wire(m, bend([(x, .05, z - .10), (x + .02, .012, z - .24), (x - .05, .012, z - .45), (x + .10, .012, z - .75), (x + .05, .012, z - 1.2)], 14), .012, DK_, 6); return m.done()
def cranelever():
    m = Mesh(); wire(m, [(0, -.010, 0), (0, .085, 0)], [.0085, .0075], "#c4ccd2", 8, GOLD, up=(0, 0, 1)); pil(m, (0, .104, 0), (.027, .027, .027), "#e2492f", n=(12, 8), e=1., kind=GLOSS); lathe(m, [(-.002, .030), (.010, .024), (.024, .012)], DK_, 10); return m.done()
def paperbag():
    m = Mesh(); N = [(-1, -1), (0, -.86), (1, -1), (1, 1), (0, .86), (-1, 1)]; P = [[(x * .080 * k, h + (.008 * ((i % 2) * 2 - 1) if h > .2 else 0), z * .050 * k) for i, (x, z) in enumerate(N)] for h, k in ((0, .96), (.10, 1.02), (.19, .98), (.265, 1.06))]; V, T = grid(P, True, True, False); V, T = fix(V, T, (0, .13, 0)); add(m, V, T, PAPER, PLAIN, 1., 20); V, T = fix(*grid(np.array(P) * [.97, 1, .97], True, True, False), (0, .13, 0)); add(m, V, T[:, ::-1], PAPER * .62, PLAIN, 1., 20); return m.done()
def paperfold(): m = Mesh(); box(m, (0, .006, 0), (.055, .006, .040), PAPER); box(m, (0, .013, .004), (.053, .0015, .034), PAPER * 1.08); return m.done()
def build(): return {n: globals()[n]() for n in THINGS}
