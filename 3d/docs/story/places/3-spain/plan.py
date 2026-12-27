"""Chapter 3, Segovia 1492: THE PLAN AS DATA. One source for everything:
    python3 plan.py      -> plan.json, plan.svg, section.svg, house.svg, table.md  + the checks (overlap, walkable, sight lines)
    python3 graybox.py   -> 3d/assets/story/spain/graybox.glb (reads plan.json)
Metres, as three.js: x = east, z = south, y = up. (0, 0, 0) = the main street's middle house, south side; Oro's house is at x -53, z -14.
Mark: K = known (a document or the thing itself), L = likely, O = ours.
"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))

# ── lines ────────────────────────────────────────────────────────────────
STREET = [(76, -15), (56, -17), (40, -14.5), (22, -12.8), (6, -13.4), (-8, -14), (-30, -16), (-40, -19.4), (-66, -20.6), (-76, -28), (-79, -30)]
LANE = [(38, 13.7), (0, 13.7), (-20, 13.4), (-32, 12.2), (-40, 5), (-47, -7.9), (-66, -9.2), (-73, -17), (-79, -25)]
SOL = [(38, -14.5), (38, 21)]
PASS = [(-7, -14), (-7, 13.7)]
STEPS = [(-37.6, -18), (-37.6, 6.5)]
ALMUZARA = [(-23, -20), (-23, -46)]
CULDESAC = [(18.5, -13), (18.5, -30)]
UPHILL = [(76, -15), (92, -17), (105, -25), (113, -38), (117.8, -52)]
WALL = [(96, 26), (56, 25), (30, 23.5), (0, 21.7), (-30, 17), (-55, 5), (-73, -10.5), (-81.5, -20.5)]
WALL2 = [(-88.5, -26.5), (-108, -46)]
STREAM = [(134.5, 112.5), (110, 104), (70, 90), (40, 80), (0, 72), (-40, 60), (-72, 50), (-104, 42), (-130, 38)]
ROAD = [(-79, -30), (-85, -23.5), (-94, -10), (-82, 4), (-95, 18), (-80, 34), (-73, 47), (-71, 54), (-82, 63), (-104, 61), (-130, 56)]
FIELDPATH = [(-82, 63), (-70, 73), (-59, 84), (-61, 97), (-74, 106)]   # around the graves, never through
BANK = [(-71, 55), (-56, 60.5), (-38, 65.5), (-18, 71.5), (0, 77)]
STONES = [(-79, 34), (-64, 45), (-60.5, 58)]
LINES = dict(street=(STREET, 3.8, "La calle mayor (today Judería Vieja)", "K"), lane=(LANE, 2.6, "The lane under the wall", "L"),
             sol=(SOL, 2.6, "The lane to the Jews' Postern (today del Sol)", "K"), passage=(PASS, 2.2, "The covered passage", "O"),
             steps=(STEPS, 2.4, "The steps", "O"), almuzara=(ALMUZARA, 3.0, "The street to the Almuzara, shut at the north gate", "K"),
             culdesac=(CULDESAC, 2.0, "The blind alley", "L"), uphill=(UPHILL, 5.0, "Up to San Martín, outside the quarter", "K"), road=(ROAD, 3.4, "The road down (la Hontanilla) and out", "K"),
             fieldpath=(FIELDPATH, 1.6, "The path up the field", "L"), bank=(BANK, 1.6, "Along the stream to clean water, above the tanneries", "O"), stones=(STONES, 1.4, "The short way down, and stepping stones", "O"))

def lerp(a, b, t): return a + (b - a) * t
def at_x(line, x):
    """z of an east-west line at x"""
    pts = sorted(line)
    if x <= pts[0][0]: return pts[0][1]
    for (a, b), (c, d) in zip(pts, pts[1:]):
        if a <= x <= c: return lerp(b, d, (x - a) / (c - a)) if c > a else b
    return pts[-1][1]
def seg_dist(px, pz, line):
    best = (1e9, 0, None)
    for (a, b), (c, d) in zip(line, line[1:]):
        L2 = (c - a) ** 2 + (d - b) ** 2
        t = max(0, min(1, ((px - a) * (c - a) + (pz - b) * (d - b)) / L2))
        qx, qz = a + t * (c - a), b + t * (d - b)
        D = math.hypot(px - qx, pz - qz)
        if D < best[0]: best = (D, (c - a) * (pz - b) - (d - b) * (px - a), (qx, qz))
    return best
WALLTOP = 2.7      # the wall's walk above the ground inside
FULLWALL = WALL + [(-85, -23.5)] + WALL2
def outside(x, z):
    D, side, _ = seg_dist(x, z, FULLWALL)
    return D if side < 0 else -D      # > 0 : outside the town

SY = [(125, 5.0), (94, 4.0), (78, 3.2), (40, 1.3), (12, 0.1), (-8, 0), (-40, -2.0), (-70, -4.4), (-90, -5.6)]
def street_y(x): return at_x(SY, x)
def smooth(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)
def ground(x, z):
    zs = at_x(STREET, max(-79, min(76, x)))
    inn = street_y(x) - 0.03 * max(0, z - zs) + 0.04 * max(0, zs - z - 12)
    # the lane to the postern goes down in steps
    if (36.4 < x < 41.8 or 34 < x <= 36.4 and z < 11) and z > -6: inn = lerp(inn, -2.2, smooth((z + 6) / 26))
    elif 24 < x <= 36.4 and z > 11: inn = lerp(inn, -2.2, smooth((z + 6) / 26) * smooth((x - 24) / 12.4))      # the lane slopes down to meet it
    if x > 76: inn += 5.5 * smooth(max((x - 76) / 46, 0)) * smooth((40 - z) / 70)      # uphill, out of the quarter
    if -76 < x < -38: inn -= .9 * smooth((z + 16.5) / 7) * smooth((x + 76) / 7) * smooth((-38 - x) / 7)              # Oro's house: the lane lies 0.9 lower than the street
    o = outside(x, z)
    if o <= 1.25: return inn
    gate = math.exp(-(math.hypot(x + 85, z + 23.5) / 15) ** 2)
    post = math.exp(-(math.hypot(x - 38, z - 24) / 9) ** 2)
    _, _, q = seg_dist(x, z, FULLWALL)
    base = street_y(q[0]) - 0.8
    foot = base - 4.0 * (1 - gate) * (1 - post * .8)
    ds, side, _ = seg_dist(x, z, STREAM)
    sy = -21 + 0.02 * x
    if side < 0: return sy + min(1.0, ds * .35) + 22.5 * smooth((ds - 5) / 66)   # the far bank and the hill with the field
    d = max(0, o - 6)
    t = d / (d + ds + 1e-6)
    return lerp(foot, sy + .4, t ** 0.85)

# ── buildings: x, z = middle of the footprint; w along the front, d deep; rot = degrees, the front looks to +z at 0 ─────
B = []
def add(id, name, x, z, w, d, h, floors, rot, mark, kind="house", note="", roof="gable"):
    B.append(dict(id=id, name=name, x=round(x, 2), z=round(z, 2), w=w, d=d, h=h, floors=floors, rot=round(rot % 360, 1), mark=mark, kind=kind, note=note, roof=roof))
def on(line, x, side, id, name, w, d, h, floors, mark, half=1.95, **k):
    """front on the street's edge. side 'N' = the north row (looks south), 'S' = the south row (looks north)"""
    e = .5 * w * .8
    z1, z2 = at_x(line, x - e), at_x(line, x + e)
    ang = math.atan2(z2 - z1, 2 * e)               # the street's slope
    nx, nz = -math.sin(ang), math.cos(ang)         # to the south
    s = -1 if side == "N" else 1
    zc = at_x(line, x)
    c = half + d / 2
    add(id, name, x + s * nx * c, zc + s * nz * c, w, d, h, floors, (0 if side == "N" else 180) - math.degrees(ang), mark, **k)

add("oro", "ORO'S HOUSE: shop below, one room above", -53, -14.15, 5.6, 7.9, 5.5, 2, 177.4, "O", "family", "5.6 x 7.9 outside, about 34 m2 inside on each floor; the guide gives houses of 30 to 40")
# north side, from the east
on(STREET, 69, "N", "n1", "House, shop below", 9, 9, 6.0, 2, "L")
on(STREET, 59.5, "N", "mudejar", "The painted-ceiling house", 9.5, 12, 7.2, 2, "K", note="after the Casa Mudéjar: horseshoe door in brick, painted beams inside; only its door opens")
on(STREET, 49, "N", "n3", "House", 8.5, 9, 6.4, 2, "L")
on(STREET, 40, "N", "n4", "Furrier's house", 8.5, 9, 5.8, 2, "L")
on(STREET, 30.5, "N", "n5", "House with a jetty", 9, 8.5, 6.4, 3, "L", note="upper floor 0.6 m over the street")
on(STREET, 8.8, "N", "smith", "THE SMITH'S HOUSE and forge", 11, 9, 5.8, 2, "K", kind="neighbor", note="after the house and yard of 1487: a street door, neighbors on both sides, the nuns' wall behind")
on(STREET, -3.0, "N", "n7", "Tinsmith's house", 8.5, 8.5, 6.0, 2, "L")
add("culA", "Room in the blind alley", 24.0, -28.0, 7, 6, 3.2, 1, 270, "L")
add("culB", "Room in the blind alley", 14.2, -32.6, 5.5, 5, 3.2, 1, 0, "L")
# the little square and west of it
add("p1", "House on the square", -13.2, -24.5, 7.5, 7.5, 6.4, 2, 270, "L", note="arcade of two wooden posts")
add("p2", "Shoemaker's (chapines)", -32.4, -26.6, 9, 7, 6.0, 2, 80, "L", note="shop hatch on the square")
on(STREET, -44.2, "N", "n8", "House", 7.6, 8, 5.8, 2, "L")
on(STREET, -53.0, "N", "reina", "REINA'S HOUSE, across the street", 8.6, 8, 5.6, 2, "O", kind="neighbor", note="doorway, and a yard behind for the weddings")
on(STREET, -60.9, "N", "dyer", "The dyer's house", 6.8, 8, 5.4, 2, "L", note="blue hands, skeins on the gallery")
add("gil", "GIL'S HOUSE, by the gate", -73.6, -37.6, 8, 6.5, 5.2, 2, 0, "O", "house")
# south side, from the east
add("great", "THE GREAT HOUSE (after Abraham Seneor's)", 54.5, -1.2, 25, 20.5, 7.6, 2, 180, "K", "great", "half a block between the street, the lane to the postern and the wall; courtyard 9 x 8 with galleries on two sides; the player sees the gate and the courtyard")
add("s1", "House on the corner of the lane", 30.6, -6.0, 9.6, 8, 6.2, 2, 180, "L")
add("s2", "Tailor's house", 20.8, -6.6, 9, 7.6, 5.6, 2, 180, "L")
add("s3", "Quilt maker's house", 11.2, -7.5, 9.6, 7.4, 5.8, 2, 180, "L")
add("s5", "House of four families, one yard", 0, -7.7, 10, 7.2, 6.2, 2, 180, "L", note="a shared yard behind: a washing place, four doors")
add("s4", "House over the passage", -11.9, -7.6, 7.4, 7.4, 6.4, 2, 180, "L", note="its upper floor bridges the passage")
add("syn", "THE NEW GREAT SYNAGOGUE, from outside", -26.2, 3.6, 14.4, 9.6, 8.5, 1, 0, "K", "synagogue", "known in 1476; plain walls, one round window that still exists; entered through a yard on the square; no inside, nothing to climb")
on(STREET, -45.6, "S", "oven", "THE COMMON OVEN", 8.2, 7.8, 4.0, 1, "L", note="next to Oro's house; round oven, wood stacked at the lane")
add("field", "THE SYNAGOGUE OF THE FIELD, from outside", -60.8, -14.4, 8, 7.4, 5.2, 1, 177.4, "L", "synagogue", "known by name (1460), at the west end of the lane, by the gate; how it looked isn't known: ours is a house among houses")
# against the wall, over the lane
for i, (x, w, n) in enumerate([(29, 8.5, "Room against the wall"), (19.5, 8, "Wool store"), (10, 8, "Room against the wall"), (0.5, 8.5, "Room against the wall")]):
    zw = min(at_x(WALL, x - w / 2), at_x(WALL, x + w / 2)) - 1.5
    add(f"w{i+1}", n, x, zw - 2.1, w, 4.2, 3.0, 1, 180, "K" if i == 0 else "L", note="houses leaned on the wall: the guide" if i == 0 else "")
# outside
add("sol", "SOL'S HOUSE, by San Martín", 109.6, -54.5, 8, 8, 8.2, 3, 90, "O", "neighbor", "a baptized family's house: the kitchen is up a stair, its window on the street; Do\u00f1a Marina lives across")
add("marina", "Do\u00f1a Marina's house", 125.4, -53.5, 8, 8, 8.0, 3, 277, "O")
add("martin", "SAN MARTÍN: the church with its arcade", 116.5, -72, 22, 12, 9, 1, 0, "K", "church", "it stands: a Romanesque church with an arcade of columns around it; ours is only its side at the end of the street")
add("mtower", "San Martín's tower", 121, -84, 6, 6, 19, 1, 0, "K", "tower", "brick", "flat")
add("notary", "The notary's room", 97.8, -31.4, 8, 8, 6.4, 2, 118, "L", "official", "not in the script; Diego's work. One room on the street")
add("u1", "House", 89.5, -25.2, 9, 8, 6.4, 2, 12, "L")
add("u2", "House", 104.6, -42.6, 8.5, 8, 7, 2, 104, "L")
add("u3", "House", 98.5, -11.6, 9, 8, 6.2, 2, 212, "L")
add("u4", "House", 113.5, -21.5, 9.5, 8, 6.6, 2, 230, "L")
add("u5", "House", 122.4, -37.6, 9.5, 8, 7, 2, 282, "L")
add("tan1", "Tannery", -50, 47, 9, 7, 3.4, 1, 190, "K", "tannery", "tanneries stood here, by the gate of San Andrés, on the stream")
add("tan2", "Tannery, pits in its yard", -38, 51.2, 8, 7, 3.4, 1, 195, "K", "tannery")
GATES = [dict(id="gateE", name="East gate of the quarter: a brick arch, two leaves", x=76, z=-15, w=4.4, h=5.2, open=[2.6, 3.4], rot=90, mark="K"),
         dict(id="gateN", name="North gate, to the Almuzara", x=-23, z=-41, w=4.0, h=5.0, open=[2.4, 3.2], rot=0, mark="L"),
         dict(id="gateW", name="GIL'S GATE, the west gate before San Andrés", x=-70.4, z=-23.9, w=4.6, h=5.0, open=[2.7, 3.3], rot=54, mark="L"),
         dict(id="postern", name="The Jews' Postern (today del Sol)", x=38, z=24, w=4.2, h=6.0, open=[1.5, 2.5], rot=0, mark="K"),
         dict(id="andres", name="The gate of San Andrés: arch between a square and a round tower", x=-85, z=-23.5, w=9.5, h=11, open=[3.4, 5.0], rot=-41, mark="K"),
         dict(id="gateL", name="The lane's own small gate, shut for good since May", x=-69.5, z=-13.1, w=3.6, h=3.6, open=[1.8, 2.5], rot=42, mark="L")]
TOWERS = [dict(x=78, z=26.4, r=3.0, h=10.5), dict(x=14, z=23.4, r=2.8, h=10), dict(x=-30, z=18, r=2.8, h=10), dict(x=-64, z=-1.6, r=2.8, h=10),
          dict(x=-80.2, z=-17.4, r=3.4, h=13, name="round tower"), dict(x=-90.8, z=-28.8, r=3.6, h=13.5, square=True, name="square tower")]
THINGS = [dict(id="fountain", name="The spout (el caño)", x=-18.2, z=-19.4, mark="L"), dict(id="trough", name="The trough in the lane, by Oro's back wall", x=-56.6, z=-7.0, w=1.8, d=0.7, mark="O"), dict(id="bench", name="The bench by Oro's street door", x=-51.4, z=-18.6, w=1.4, d=0.4, mark="O"), dict(id="mulberry", name="A mulberry tree", x=-28.5, z=-21.4, mark="O"),
          dict(id="synyard", name="The synagogue's yard wall", x=-26.3, z=-3.6, w=15, d=5.6, mark="L"),
          dict(id="nuns", name="The nuns' garden wall", x=4, z=-26.3, w=20, h=3.4, mark="K"),
          dict(id="bridge", name="The bridge over the Clamores", x=-72, z=50.4, w=3, d=8, mark="K"),
          dict(id="wool", name="The meadow where wool is laid to dry", x=-20, z=48, w=20, d=11, mark="K"),
          dict(id="ash", name="The one tree by the water, an ash: Vellida's tree (scene 9)", x=-46, z=68, mark="O"), dict(id="ford", name="Stepping stones", x=-61, z=54, w=1.4, d=6, mark="O"), dict(id="burial", name="The burial field on the hill", x=-86, z=88, w=52, d=36, mark="K")]
OPEN = dict(square=[(-28.2, -28.8), (-17.2, -28.8), (-15.6, -20.7), (-15.6, -13), (-18.8, -6.4), (-33.8, -6.4), (-36, -14), (-36.4, -21.4), (-28.9, -22.2)],
            martin=[(114.5, -65.8), (121, -65.8), (121, -50), (114.5, -50)],
            sanandres=[(-79.5, -34), (-70, -34), (-70.6, -27), (-71.5, -17), (-75, -14.8), (-83, -24)])

# ── Oro's house, wall by wall. LOCAL: 0, 0 = the middle of the house, z- = the street (north), z+ = the lane (south), y 0 = the shop floor ──
HOUSE = dict(x=-53, z=-14.15, rot=-2.6, note="local to world: turn by rot around y, then add x, z; y = the ground at the street door")
ROOMS = [
 dict(id="shop", name="Mosé's shop", fl=0, x0=-2.8, x1=2.8, z0=-3.95, z1=3.95, h=2.7, light="street door and hatch, north: no sun, a gray even light; one lamp at night"),
 dict(id="room", name="The room", fl=1, x0=-2.8, x1=2.8, z0=-3.95, z1=3.95, h=2.5, light="one window and the half door, both south: sun on the boards from about nine to three; the moon too")]
DOORS = [
 dict(x=-0.9, z=-3.95, w=1.15, h=2.0, fl=0, a="x", n="street door; the doorway where she spins"), dict(x=1.35, z=-3.95, w=1.6, h=1.1, fl=0, a="x", sill=0.95, n="shop hatch, folds down to a counter"),
 dict(x=-1.9, z=3.95, w=1.1, h=1.9, fl=0, a="x", n="back door to the lane, three steps down"),
 dict(x=1.3, z=3.95, w=0.9, h=1.1, fl=1, a="x", sill=0.8, n="THE WINDOW: lane, wall, stream, the field"), dict(x=-1.5, z=3.95, w=0.85, h=1.85, fl=1, a="x", n="THE HALF DOOR to a wooden landing over the lane; the top half opens by itself; the coat and the three ladders of lines behind it")]
FURN = [  # id, what, floor, x, z, w, d, h
 dict(id="bench", n="work bench", fl=0, x=1.4, z=-2.6, w=1.9, d=0.7, h=0.72), dict(id="stool1", n="his stool", fl=0, x=1.6, z=-1.8, w=0.36, d=0.36, h=0.42), dict(id="stool2", n="the second stool", fl=0, x=0.8, z=-1.9, w=0.36, d=0.36, h=0.42),
 dict(id="lasts", n="a tied sack: his lasts", fl=0, x=2.0, z=-0.2, w=0.5, d=0.6, h=0.55), dict(id="tools", n="tool board: knives, awls, wax, thread", fl=0, x=2.3, z=1.1, w=0.12, d=1.3, h=1.6), dict(id="hides", n="hides and cork", fl=0, x=1.85, z=2.75, w=1.0, d=1.4, h=0.9), dict(id="manger", n="where the donkey stands from July", fl=0, x=0.1, z=1.3, w=0.8, d=1.8, h=0),
 dict(id="stairs", n="ladder stair", fl=0, x=-1.98, z=-0.4, w=0.75, d=3.2, h=2.7),
 dict(id="bed", n="the bed for four", fl=1, x=1.36, z=-2.36, w=2.0, d=2.3, h=0.5), dict(id="hearth", n="hearth and hood", fl=1, x=1.95, z=0.7, w=0.8, d=1.3, h=0.3), dict(id="table", n="board on trestles", fl=1, x=0.4, z=1.7, w=1.5, d=0.7, h=0.7),
 dict(id="chest", n="Vellida's chest", fl=1, x=-0.4, z=-3.2, w=1.1, d=0.55, h=0.6), dict(id="shelf", n="shelf: five bowls", fl=1, x=2.2, z=2.4, w=0.3, d=1.2, h=1.5), dict(id="pegs", n="the coat on its hook", fl=1, x=-2.28, z=3.15, w=0.2, d=0.7, h=1.8)]
SOLK = [dict(id="kitchen", name="Sol's kitchen, two floors up", w=4.6, d=5.2, h=2.6, note="stair comes up in the northwest corner, open: one hears every step; window east to the street; hearth on the north wall, whitewashed; table, two of everything")]
LISTEN = [dict(id="boards", x=1.2, fl=1, z=-1.3, what="the crack between two boards by the bed, right over the bench"),
          dict(id="lane", x=1.3, fl=1, z=3.5, what="the wall under the window: the two men stand 3 m below, by the trough")]
EYE = dict(window=(1.3, 1.45 + 2.85, 3.9))
def house_world(x, z):
    r = math.radians(HOUSE["rot"]); return HOUSE["x"] + x * math.cos(r) + z * math.sin(r), HOUSE["z"] - x * math.sin(r) + z * math.cos(r)

# the joints: from house to house, around the squares, down the passage and the steps
JOINTS = [[(-25.2, -29), (-28.6, -29)], [(-37, -21), (-35.9, -22.8)], [(-20.8, -29), (-16.6, -28)], [(-15.4, -17.4), (-15, -21)], [(-15.8, -12.2), (-18.9, -6.2)], [(-33.4, -6.2), (-36.1, -9), (-36.1, 6.5)], [(-39.2, -16.8), (-39.2, 3.2)],
          [(-8.3, -11.9), (-8.3, 12.2)], [(-5.7, -11.6), (-5.7, 12.4)], [(39.5, 10.8), (39.5, 23.2)], [(36.5, -12.6), (36.5, -10.6)], [(36.5, 10.4), (36.5, 12.5)], [(-65.6, -10.8), (-71.2, -17.2), (-71.2, -21.6)], [(-68.4, -14.2), (-67.6, -14.9)], [(-70.9, -11.8), (-72.6, -10.2)],
          [(-70.6, -26.8), (-70, -34.5)], [(-77.5, -34.8), (-82, -34.2), (-88.8, -30.4)], [(17.2, -30.3), (20.9, -30.3)], [(113.9, -48.8), (113.9, -51)], [(113.9, -58.3), (113.9, -66.4)], [(119.7, -48.9), (121.8, -50.2)], [(121.4, -57.2), (121.4, -66.4)],
          [(75.9, -17.5), (77.4, -18.1)], [(75.9, -12.4), (77.4, -12)]]
# closing walls between the houses (2.4 m, plaster): what keeps the player in the streets
def closing():
    out = []
    holes = [((38, z), 1.6) for z in (-13, -12, 13.7, 12)] + [((-7, z), 1.4) for z in (-13, -12, 12, 15)] + [((-37.6, z), 1.7) for z in (-16, -15, -18, 3, 5, 7)] + [((18.5, -15), 1.4), ((-54.9, -10), 1.2)]
    def run(line, off, keep):
        cur = []
        N = int(path_len(line) / .5)
        done = []
        for (a, b), (c, d) in zip(line, line[1:]):
            L = math.hypot(c - a, d - b); nx, nz = -(d - b) / L, (c - a) / L
            for k in range(int(L / .5) + 1): done.append((a + (c - a) * k * .5 / L + nx * off, b + (d - b) * k * .5 / L + nz * off))
        for p in done:
            bad = not keep(*p) or any(math.hypot(p[0] - h[0], p[1] - h[1]) < r for h, r in holes) or any(inside(*p, poly) for poly in OPEN.values())
            bad = bad or any(seg_dist(*p, l)[0] < w / 2 - .02 for n, (l, w, *_) in LINES.items() if n not in ("road", "fieldpath", "bank", "stones")) or any(inside(*p, corners(b, -.4)) for b in B)
            if bad:
                if len(cur) > 1: out.append([cur[0], cur[-1]] if len(line) == 2 else cur[::4] + [cur[-1]])
                cur = []
            else: cur.append(p)
        if len(cur) > 1: out.append(cur[::4] + [cur[-1]])
    run(STREET, 2.6, lambda x, z: x < 76); run(STREET, -2.6, lambda x, z: x < 76)
    run(LANE, 1.45, lambda x, z: x > -66); run(UPHILL, 2.9, lambda x, z: x > 77 and z > -49); run(UPHILL, -2.9, lambda x, z: x > 77 and z > -49); run(ALMUZARA, 2.2, lambda x, z: z < -28.8); run(ALMUZARA, -2.2, lambda x, z: z < -28.8)
    run(SOL, 1.45, lambda x, z: z < 12); run(SOL, -1.45, lambda x, z: z < 12); run(CULDESAC, 1.1, lambda x, z: z < -16); run(CULDESAC, -1.1, lambda x, z: z < -16)
    return [[(round(x, 2), round(z, 2)) for x, z in l] for l in out + JOINTS]
# where she walks over the ground, not on it: x, z, w, d, height of its top
DECKS = [("bridge_deck", -72, 50.4, 3, 8.6, -20.95), ("bridge_step1", -72, 55.05, 3, .7, -21.12), ("bridge_step2", -72, 55.75, 3, .7, -21.28), ("ford_deck", -61.65, 53.8, 2.2, 6.4, -21.12)]
# ── checks ───────────────────────────────────────────────────────────────
def corners(b, grow=0.0):
    r = math.radians(b["rot"]); w, d = b["w"] / 2 + grow, b["d"] / 2 + grow
    ex, ez = (math.cos(r), -math.sin(r)), (math.sin(r), math.cos(r))
    return [(b["x"] + sx * w * ex[0] + sz * d * ez[0], b["z"] + sx * w * ex[1] + sz * d * ez[1]) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
def overlap(P, Q):
    m = 1e9
    for R in (P, Q):
        for i in range(4):
            nx, nz = R[(i + 1) % 4][1] - R[i][1], R[i][0] - R[(i + 1) % 4][0]
            L = math.hypot(nx, nz); nx /= L; nz /= L
            p = [x * nx + z * nz for x, z in P]; q = [x * nx + z * nz for x, z in Q]
            m = min(m, min(max(p), max(q)) - max(min(p), min(q)))
    return m
def inside(x, z, poly):
    c = False
    for i in range(len(poly)):
        (a, b), (e, f) = poly[i], poly[i - 1]
        if (b > z) != (f > z) and x < (e - a) * (z - b) / (f - b) + a: c = not c
    return c
def checks():
    bad = []
    for i, a in enumerate(B):
        for b in B[i + 1:]:
            o = overlap(corners(a), corners(b))
            if o > .05: bad.append(f"overlap {a['id']} / {b['id']}: {o:.2f} m")
        for n, (l, w, *_ ) in LINES.items():
            if a["id"] in ("s4",) and n == "passage": continue
            P = corners(a)
            for (p, q), (r, s) in zip(l, l[1:]):
                N = max(1, int(math.hypot(r - p, s - q) / .5))
                for k in range(N + 1):
                    x, z = lerp(p, r, k / N), lerp(q, s, k / N)
                    if inside(x, z, corners(a, w / 2 - .15)): bad.append(f"{a['id']} stands in the {n} at {x:.1f},{z:.1f}"); break
                else: continue
                break
        if a["kind"] != "tannery" and a["x"] < 80:
            m = max(outside(*c) for c in corners(a))
            if m > -1.2: bad.append(f"{a['id']} goes through the town wall ({m:.2f})")
    # sight: Oro's window <-> the field, both ways the same line: over the lane, the rooms, the wall (through the gaps of its top)
    wx, wz = house_world(EYE["window"][0], EYE["window"][2]); eye = (wx, ground(-53, -18.4) + EYE["window"][1], wz + .15); see = 0; tot = 0; pts = []
    for tx in range(-108, -61, 6):
        for tz in range(72, 105, 4):
            tot += 1; ty = ground(tx, tz) + 1.1; ok = True
            for k in range(1, 260):
                t = k / 260; x, y, z = (lerp(eye[i], (tx, ty, tz)[i], t) for i in range(3))
                D = seg_dist(x, z, FULLWALL)[0]
                top = ground(x, z) + .1
                if D < 1.4: top = max(ground(x, z + 3), ground(x, z - 3)) + WALLTOP
                for b in B:
                    if b["id"] != "oro" and inside(x, z, corners(b)): top = max(top, ground(b["x"], b["z"]) + b["h"] + .8)
                if y < top: ok = False; break
            see += ok
            if ok: pts.append((tx, round(ty, 1), tz))
    return bad, see / tot, eye, pts
OSM = {"street", "lane", "sol", "almuzara", "road"}      # shape after OpenStreetMap, then pulled together by hand (../CREDITS.md)
def path_len(l): return sum(math.hypot(c - a, d - b) for (a, b), (c, d) in zip(l, l[1:]))

if __name__ == "__main__":
    bad, vis, WIN, SEEN = checks()
    print("\n".join(bad) or "no overlaps, streets free, wall free"); print(f"the window at {WIN} and the field see each other from {vis:.0%} of the field: {SEEN[:4]}")
    for n, (l, w, t, m) in LINES.items():
        g = [ground(*p) for p in l]; print(f"{n:10} {path_len(l):6.1f} m  y {g[0]:.1f} .. {g[-1]:.1f}")
    for b in B: b["y"] = round(ground(-53, -18.4) if b["id"] == "oro" else ground(b["x"], b["z"]), 2)
    xs = list(range(-130, 136, 5)); zs = list(range(-90, 126, 5))
    json.dump(dict(about="see plan.py; metres, x east, z south, y up; mark K known / L likely / O ours",
                   lines={k: dict(pts=v[0], w=v[1], name=v[2], mark=v[3], src="osm" if k in OSM else "ours") for k, v in LINES.items()}, wall=dict(src="osm", pts=FULLWALL, thick=2.5, top=WALLTOP, merlon=1.1, note="9 m and more outside; inside only about 3 m above the lane, plus merlons"),
                   stream=STREAM, buildings=B, gates=GATES, towers=TOWERS, things=THINGS, open=OPEN, house=HOUSE, rooms=ROOMS, doors=DOORS, furniture=FURN, solkitchen=SOLK, window=WIN, decks=DECKS, listen=LISTEN, closing=closing(), seen=SEEN,
                   ground=dict(x0=-130, z0=-90, step=5, nx=len(xs), nz=len(zs), y=[[round(ground(x, z), 2) for x in xs] for z in zs])), open(os.path.join(HERE, "plan.json"), "w"), ensure_ascii=False)
    FACE = lambda r: ["S", "SE", "E", "NE", "N", "NW", "W", "SW"][int(((r % 360) + 22.5) // 45) % 8]
    t = ["| id | what | x | z | y | wide x deep | eaves | floors | front looks | rot | mark |", "|---|---|--:|--:|--:|---|--:|--:|---|--:|---|"]
    for b in B: t.append(f"| `{b['id']}` | {b['name']} | {b['x']} | {b['z']} | {b['y']} | {b['w']} x {b['d']} | {b['h']} | {b['floors']} | {FACE(b['rot'])} | {b['rot']} | {b['mark']} |")
    t += ["", "| gate | what | x | z | wide | high | opening | rot | mark |", "|---|---|--:|--:|--:|--:|---|--:|---|"]
    for g in GATES: t.append(f"| `{g['id']}` | {g['name']} | {g['x']} | {g['z']} | {g['w']} | {g['h']} | {g['open'][0]} x {g['open'][1]} | {g['rot']} | {g['mark']} |")
    t += ["", "| way | what | length | wide | mark | shape from |", "|---|---|--:|--:|---|---|"]
    for n, (l, w, nm, m) in LINES.items(): t.append(f"| `{n}` | {nm} | {path_len(l):.0f} m | {w} m | {m} | {'OSM' if n in OSM else 'ours'} |")
    t += ["", "| thing | what | x | z | size | mark |", "|---|---|--:|--:|---|---|"]
    for g in THINGS: t.append(f"| `{g['id']}` | {g['name']} | {g['x']} | {g['z']} | {g.get('w','')}{' x '+str(g['d']) if 'd' in g else ''} | {g['mark']} |")
    open(os.path.join(HERE, "table.md"), "w").write("# The gray-box table (made by `plan.py`; don't edit)\n\nMetres. x east, z south, y up; Oro's house stands at x -53, z -14. `rot`: degrees around y, 0 = the front looks south (+z), 90 = east. K known, L likely, O ours. **From OpenStreetMap** (shape only, pulled together by hand; see [CREDITS.md](../CREDITS.md)): the ways marked OSM below, the line of the town wall with its towers, the stream, and where the gates, the bridge and the burial field lie to each other. Every size and every house is ours. The same in `plan.json`, with the ground's heights every 5 m.\n\n" + "\n".join(t) + "\n")
