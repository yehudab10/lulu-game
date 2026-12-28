"""python3 blocks.py -> ../ch3-graybox.json : the gray box as plain boxes, in the form the story engine asked for (27 December), and a walk through it as the check."""
import json, math, os
from plan import *
BL, SP = [], []
def blk(id, kind, x, z, w, d, h, turn, piece, y=None, src="ours", mark="O", **k):
    BL.append(dict(id=id, kind=kind, x=round(x, 2), z=round(z, 2), w=round(w, 2), d=round(d, 2), h=round(h, 2), turn=round(turn, 1), piece=piece, y=round(ground(x, z) if y is None else y, 2), mark=mark, src=src, **k))
def spot(id, x, z, facing, piece, what, scene, y=None): SP.append(dict(id=id, x=round(x, 2), z=round(z, 2), y=round(ground(x, z) if y is None else y, 2), facing=facing, piece=piece, what=what, scene=scene))
def run(id, a, b, t, h, piece, kind="wall", **k):
    L = math.hypot(b[0] - a[0], b[1] - a[1]); blk(id, kind, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + t * .5, t, h, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), piece, y=min(ground(*a), ground(*b)), **k)
# houses. The hill's piece has its own; the town there is a picture
for b in B:
    if b["id"] == "oro": continue
    p = "hill" if b["kind"] == "tannery" else "uphill" if b["x"] > 78 else "quarter"
    if b["id"] == "s4":      # keeps the covered passage open: she walks under its upper floor
        blk("s4", "house", b["x"], b["z"], b["w"], b["d"], b["h"], b["rot"], p, mark=b["mark"], name=b["name"], over=dict(x=-7, w=2.8, from_h=3.0)); continue
    blk(b["id"], "house", b["x"], b["z"], b["w"], b["d"], b["h"], b["rot"], p, mark=b["mark"], name=b["name"])
n = 0
for l in closing():
    for a, b in zip(l, l[1:]):
        n += 1; run(f"yard{n}", a, b, .4, 2.4, "uphill" if (a[0] + b[0]) / 2 > 77 else "quarter")
for i, l in enumerate((WALL, WALL2)):
    for j, (a, b) in enumerate(zip(l, l[1:])):
        cuts = [a, (36.2, 23.9), (39.8, 24.1), b] if a[0] > 38 > b[0] else [a, b]
        if len(cuts) == 4: run(f"town{i}{j}a", a, (39.8, 24.1), 2.5, WALLTOP + 1.1, "quarter", src="osm", mark="K"); run(f"town{i}{j}b", (36.2, 23.9), b, 2.5, WALLTOP + 1.1, "quarter", src="osm", mark="K")
        else: run(f"town{i}{j}", a, b, 2.5, WALLTOP + 1.1, "quarter", src="osm", mark="K")
for g in GATES:
    r = math.radians(g["rot"]); ow, oh = g["open"]; sw = (g["w"] - ow) / 2; shut = g["id"] in ("gateN", "postern", "gateL")
    for s, q in ((-1, "l"), (1, "r")): blk(g["id"] + "_" + q, "wall", g["x"] + s * math.cos(r) * (ow + sw) / 2, g["z"] - s * math.sin(r) * (ow + sw) / 2, sw, 1.0, g["h"], g["rot"], "quarter", mark=g["mark"])
    blk(g["id"] + "_door", "door", g["x"], g["z"], ow, .15, oh, g["rot"], "quarter", mark=g["mark"], shut=shut)
for t in TOWERS: blk(f"tower{TOWERS.index(t)}", "wall", t["x"], t["z"], 1.75 * t["r"], 1.75 * t["r"], t["h"], 41, "quarter", src="osm", mark="K")
blk("synyard_l", "wall", -30.4, -6.2, 6.0, .4, 2.6, 0, "quarter"); blk("synyard_r", "wall", -22.1, -6.2, 6.2, .4, 2.6, 0, "quarter"); blk("synyard_door", "door", -26.3, -6.2, 2.2, .15, 2.2, 0, "quarter", shut=True)
blk("spout", "prop", -18.2, -19.4, 2.2, 2.2, .6, 0, "quarter"); blk("mulberry", "prop", -28.5, -21.4, .5, .5, 2.6, 0, "quarter"); blk("trough", "prop", -56.6, -7.0, 1.8, .7, .55, -2.6, "quarter"); blk("bench", "prop", -51.3, -18.75, 1.4, .34, .45, -2.6, "quarter")
# Oro's house: its own piece, in world coordinates. floor 0 and floor 1 have the same x, z: tell them apart by "floor"
Y0 = ground(-53, -18.4); T = .42
def hblk(id, kind, x, z, w, d, h, fl, y, **k): X, Z = house_world(x, z); blk(id, kind, X, Z, w, d, h, HOUSE["rot"], "house", y=Y0 + y, floor=fl, **k)
for fl, base, H in ((0, 0, 2.7), (1, 2.85, 2.5)):
    for side, zc in (("n", -3.95 + T / 2), ("s", 3.95 - T / 2)):
        cur = -2.8
        for i, d in enumerate(sorted([d for d in DOORS if d["fl"] == fl and d["z"] * zc > 0], key=lambda d: d["x"])):
            hblk(f"oro{fl}{side}{i}", "wall", (cur + d["x"] - d["w"] / 2) / 2, zc, d["x"] - d["w"] / 2 - cur, T, H, fl, base); s = d.get("sill", 0)
            hblk(f"oro{fl}{side}{i}_" + ("sill" if s else "door"), "wall" if s else "door", d["x"], zc, d["w"], T if s else .06, s or d["h"], fl, base, name=d["n"], **({} if s else dict(shut=False))); cur = d["x"] + d["w"] / 2
        hblk(f"oro{fl}{side}9", "wall", (cur + 2.8) / 2, zc, 2.8 - cur, T, H, fl, base)
    for q, x in (("w", -2.8 + T / 2), ("e", 2.8 - T / 2)): hblk(f"oro{fl}{q}", "wall", x, 0, T, 7.9 - 2 * T, H, fl, base)
for f in FURN:
    if f["h"]: hblk("oro_" + f["id"], "stair" if f["id"] == "stairs" else "prop", f["x"], f["z"], f["w"], f["d"], f["h"], f["fl"], 0 if f["fl"] == 0 else 2.85, name=f["n"])
hblk("oro_stairhole", "stair", -1.98, -.6, .75, 2.4, .02, 1, 2.85, name="the hole in the floor where the stair comes up")
# the hill
blk("bridge_l", "wall", -73.4, 50.4, .25, 8.6, .7, 0, "hill", y=-20.95, src="osm", mark="K"); blk("bridge_r", "wall", -70.6, 50.4, .25, 8.6, .7, 0, "hill", y=-20.95, src="osm", mark="K")
for n_, x, z, w, d, t in DECKS: blk(n_, "deck", x, z, w, d, .4, 0, "hill", y=t - .4, name="walk on its top, y + h")
for i in range(16): x, z = -105 + (i % 8) * 5.4 + (i // 8) * 2.6, 84.5 + (i // 8) * 7; blk(f"stone{i+1}", "prop", x, z, 2.1, .8, .28, 8, "hill", mark="L")
blk("burial_edge", "keepout", -86, 88, 48, 20, 0, 0, "hill", mark="K", name="nobody walks between the graves; Vellida sits at its east edge")
for i, (x, z) in enumerate(((-101, 101), (-81, 103))): blk(f"cave{i+1}", "wall", x, z, 5, 4, 2.2, 0, "hill", mark="K", name="cave in the rock, about 1.55 m high in the middle, lower at the sides, round: she stoops; square opening 0.8 x 0.9 to the north, a small ramp before it")
blk("ash", "prop", -46, 68, .6, .6, 7, 0, "hill", name="the one tree by the water, an ash; crown 5 m wide from 2.5 m up")
blk("wool", "prop", -20, 48, 20, 11, .3, 0, "hill", mark="K", name="meadow with wool laid out: walk around it")
# three small sets with their own zero and flat ground
def flat(id, kind, x, z, w, d, h, turn, piece, **k): blk(id, kind, x, z, w, d, h, turn, piece, y=0, **k)
P_ = "sol"      # kitchen 4.6 x 5.2 inside, north = z-, window east
for id_, x, z, w, d in (("sol_n", 0, -2.8, 5.4, .4), ("sol_s", 0, 2.8, 5.4, .4), ("sol_w", -2.5, 0, .4, 5.2), ("sol_e1", 2.5, -1.7, .4, 1.8), ("sol_e2", 2.5, 1.5, .4, 2.2)): flat(id_, "wall", x, z, w, d, 2.6, 0, P_)
flat("sol_window", "wall", 2.5, -.2, .4, 1.2, 1.0, 0, P_, name="sill; the window over it looks at Marina's, 11 m across"); flat("sol_stair", "stair", -1.75, -1.5, .9, 2.2, .02, 0, P_, name="stair hole, no door: one hears every step"); flat("sol_hearth", "prop", .5, -2.25, 1.4, .7, .35, 0, P_); flat("sol_table", "prop", .7, .9, 1.4, .75, .72, 0, P_); flat("sol_chest", "prop", -1.6, 2.3, 1.1, .5, .6, 0, P_)
P_ = "road"     # 120 x 60, the track runs along x and may come round again
for i in range(7): flat(f"stook{i+1}", "prop", -52 + i * 17, (-9, 11, -14, 8, -11, 15, -8)[i], 1.4, 1.4, 1.5, 0, P_)
flat("fieldwall", "wall", -20, 6, 46, .6, .8, 0, P_); flat("oak", "prop", 38, -6, .7, .7, 3, 0, P_)
P_ = "border"   # the bed runs along z at x = 0 (6 wide), Spain in the east, Portugal in the west
flat("table_es", "prop", 9, 0, 1.8, .8, .75, 90, P_); flat("table_pt", "prop", -9, 2, 1.8, .8, .75, 90, P_)
for i, (x, z, w) in enumerate(((4, -11, 3), (-4.5, -9, 2.4), (5, 12, 2.6), (-5, 12, 3.2), (13, -9, 2))): flat(f"boulder{i+1}", "wall", x, z, w, w * .8, 1.4, 20 * i, P_)
flat("fence", "wall", -17, 0, .2, 30, 1.6, 0, P_); flat("bed", "ground", 0, 0, 6, 40, -.5, 0, P_, name="stones, a hand of water in the middle meter"); flat("grass", "ground", 13, 8, 7, 6, .6, 0, P_, name="tall dry grass: here the stone is thrown")
# spots. facing in degrees, 0 = looks south, 90 = east
deck_at = lambda x, z: next((t for n_, a, b, w, d, t in DECKS if abs(x - a) <= w / 2 and abs(z - b) <= d / 2), None)
for a in (("oro_door", -53.9, -18.6, 180, "quarter", "Oro in the doorway, spinning", "1"), ("vellida_bench", -51.3, -18.95, 180, "quarter", "Vellida on the bench", "1 3 4"), ("luna_dust", -52.4, -20.2, 0, "quarter", "Luna in the dust", "1"), ("reina_door", -53.3, -22.3, 0, "quarter", "Reina's doorway", "1 3 4"),
          ("gil_gate", -69.4, -23.2, 54, "quarter", "Gil with the key", "1 7"), ("crowd_gate", -65.5, -20.8, 270, "quarter", "the crowd that listens to Gil", "1"), ("two_men", -52.6, -8.3, 0, "quarter", "two men under the window", "6"), ("skins", -54.9, -9.4, 0, "quarter", "the two full skins", "6"),
          ("egate", 73.5, -15.1, 90, "quarter", "out of the quarter", "3"), ("goose", 104, -23.5, 220, "uphill", "the woman with the goose", "3"), ("fire1", 119.4, -62.5, 0, "uphill", "San Juan's fire", "3"), ("sol_street", 114.6, -54.4, 270, "uphill", "Sol's street door", "3"),
          ("andres_out", -86.2, -21.8, 220, "quarter", "out of the town gate", "7"), ("bridge", -72, 50, 0, "hill", "on the bridge", "8 9", -20.95), ("vellida_yuce", -59.8, 87.5, 270, "hill", "Vellida beside her husband's grave, at the edge", "8 9"), ("camp", -66, 71, 0, "hill", "their place in the field", "8 9"), ("clean_water", -2, 75.6, 180, "hill", "water above the tanneries", "8"), ("sol_stones", -61, 54.5, 0, "hill", "Sol on the stepping stones", "9", -21.12)): spot(*a)
for id_, x, z, f, w, s in (("oro_listen_boards", 1.2, -1.0, 180, "ear on the boards", "2"), ("oro_window", 1.3, 3.2, 0, "at the window", "2 5 6"), ("oro_ladders", -2.0, 2.9, 270, "in front of the three ladders", "5 7"), ("oro_cloth", -.4, .2, 0, "the cloth on the floor", "5")): X, Z = house_world(x, z); spot(id_, X, Z, f, "house", w, s, y=Y0 + 2.85)
for id_, x, z, f, w, s in (("mose_stool", 1.5, -1.8, 180, "Mosé at the bench", "2"), ("second_stool", .8, -1.9, 180, "the second stool", "2"), ("casa", .1, 1.5, 0, "the donkey", "4 5")): X, Z = house_world(x, z); spot(id_, X, Z, f, "house", w, s, y=Y0)
for a in (("sol_oro", .2, .1, 90, "sol", "Oro in Sol's kitchen", "3"), ("sol_marina", -1.0, .3, 90, "sol", "Doña Marina comes in", "3"), ("road_oro", 0, 0, 270, "road", "Oro in the line", "10"), ("road_jug", 10, 3.4, 180, "road", "the woman with the jug", "10"), ("border_oro", 10.6, 0, 270, "border", "in front of the clerk", "11"), ("border_grass", 13, 8, 0, "border", "where the stone lies", "11"), ("border_step", 0, 0, 270, "border", "the step", "11"), ("border_flat", -5.2, 5, 90, "border", "the flat stone", "11")): spot(*a, y=0)
PIECES = [dict(id="quarter", what="the street, the lane, the gates", scenes="1 3 4 6 7", next=["house", "uphill", "hill"]), dict(id="house", what="Oro's house, both floors", scenes="2 4 5 6 7", next=["quarter"]), dict(id="uphill", what="from the east gate to San Martín", scenes="3", next=["sol", "quarter"]),
          dict(id="sol", what="Sol's kitchen", scenes="3", next=["uphill"], own_zero=True), dict(id="hill", what="slope, stream, field; the town is a picture", scenes="8 9", next=["road"]), dict(id="road", what="the road west", scenes="10", next=["border"], own_zero=True), dict(id="border", what="the river and two tables", scenes="11", next=[], own_zero=True)]
# ── the ground of each piece: heights on a grid, rows from z0 southward, each row from x0 eastward. Same zero as the piece's boxes
AREA = dict(quarter=(-95, 100, -50, 35), uphill=(70, 135, -95, 10), hill=(-130, 40, -35, 125)); STEP = 2.5
def grid(p):
    if p == "house": return dict(flat=round(Y0, 2), floors=[round(Y0, 2), round(Y0 + 2.85, 2)])
    if p not in AREA: return dict(flat=0)
    x0, x1, z0, z1 = AREA[p]; nx, nz = int((x1 - x0) / STEP) + 1, int((z1 - z0) / STEP) + 1
    return dict(x0=x0, z0=z0, step=STEP, nx=nx, nz=nz, y=[[round(ground(x0 + i * STEP, z0 + j * STEP), 2) for i in range(nx)] for j in range(nz)])
def on_grid(g, x, z):
    if "flat" in g: return g["flat"]
    i, j = (x - g["x0"]) / g["step"], (z - g["z0"]) / g["step"]; a, b = min(int(i), g["nx"] - 2), min(int(j), g["nz"] - 2); f, h = i - a, j - b; assert 0 <= a and 0 <= b and f <= 1 and h <= 1, (x, z); Y = g["y"]
    return (Y[b][a] * (1 - f) + Y[b][a + 1] * f) * (1 - h) + (Y[b + 1][a] * (1 - f) + Y[b + 1][a + 1] * f) * h
WAY = lambda k: "hill" if k in ("road", "fieldpath", "bank", "stones") else "uphill" if k == "uphill" else "quarter"
# ── the walk: can somebody 0.7 m wide get from Oro's door to every open spot of the town and the hill?
def box(b): return dict(x=b["x"], z=b["z"], w=b["w"], d=b["d"], rot=b["turn"])
def walk(pieces, start, goals, r=.35, s=.25, closed=(), opened=()):
    sol = [corners(box(b), r) for b in BL if (b["piece"] in pieces or b["piece"] == "house" and "quarter" in pieces) and b["id"] not in opened and b["kind"] in ("house", "wall", "prop", "door", "keepout") and not (b["kind"] == "door" and not b["shut"] and b["id"] not in closed) and b["h"] >= (0 if b["kind"] == "keepout" else .3) and not b.get("floor")]
    cells = {}
    for P in sol:
        for i in range(int(min(p[0] for p in P) // 4), int(max(p[0] for p in P) // 4) + 1):
            for j in range(int(min(p[1] for p in P) // 4), int(max(p[1] for p in P) // 4) + 1): cells.setdefault((i, j), []).append(P)
    free = lambda x, z: not any(inside(x, z, P) for P in cells.get((int(x // 4), int(z // 4)), ()))
    q = [(round(start[0] / s), round(start[1] / s))]; seen = set(q)
    while q:
        i, j = q.pop()
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if (a, b) in seen or not (-135 < a * s < 135 and -95 < b * s < 125) or not free(a * s, b * s): continue
            seen.add((a, b)); q.append((a, b))
    near = lambda g: any((round(g[0] / s) + a, round(g[1] / s) + b) in seen for a in range(-4, 5) for b in range(-4, 5))
    return {k: near(g) for k, g in goals.items()}, len(seen) * s * s, seen, s
if __name__ == "__main__":
    out = {p["id"] for p in PIECES}; ids = [b["id"] for b in BL]
    assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]; assert all(b["piece"] in out for b in BL + SP)
    G = lambda ps: {p["id"]: (p["x"], p["z"]) for p in SP if p["piece"] in ps}
    spots = {k: v for k, v in G({"quarter", "uphill"}).items() if k != "andres_out"}; start = (-53.9, -19.6)
    a, area, seen, s = walk({"quarter", "uphill"}, start, spots, closed=("andres_door",)); bad = [k for k, v in a.items() if not v]
    print("day, wall gate shut:", bad or "every spot reached", f"{area:.0f} m2"); assert not bad and area < 2300, "she can walk out of the world"
    a, night, _, _ = walk({"quarter", "uphill"}, start, spots, closed=("gateE_door", "gateW_door")); out_ = [k for k, v in a.items() if v and k in ("gil_out", "goose", "fire1", "sol_street")]
    print("night, the quarter locked:", f"{night:.0f} m2, outside spots reached: {out_}"); assert night < 1900 and not out_
    a, _, _, _ = walk({"quarter"}, start, {"andres_out": G({"quarter"})["andres_out"]}); print("July 31, out through both gates:", a); assert a["andres_out"]
    a, area, _, _ = walk({"hill"}, (-78, 36), G({"hill"})); print("hill:", [k for k, v in a.items() if not v] or "every spot reached")
    for p in PIECES: p["ground"] = grid(p["id"])
    GR = {p["id"]: p["ground"] for p in PIECES}; far = max((abs(on_grid(GR[p["piece"]], p["x"], p["z"]) - p["y"]), p["id"]) for p in SP if p["piece"] in AREA and deck_at(p["x"], p["z"]) is None); worst = (0, "")
    steep = (0, "")
    for k, (l, *_ ) in LINES.items():
        last = None
        for (a, b), (c, d) in zip(l, l[1:]):
            n = max(1, int(math.hypot(c - a, d - b) / .1))
            for t in range(n):
                x, z = lerp(a, c, t / n), lerp(b, d, t / n); D = deck_at(x, z); g = on_grid(GR[WAY(k)], x, z); y = max(D, g) if D is not None else g
                if D is None and seg_dist(x, z, STREAM)[0] > 5: worst = max(worst, (abs(g - ground(x, z)), f"{k} at {x:.0f}, {z:.0f}"))
                if last is not None: steep = max(steep, (abs(y - last), f"{k} at {x:.1f}, {z:.1f}"))
                last = y
    print(f"grid against the true ground: spots at most {far[0]:.2f} m off ({far[1]}), ways {worst[0]:.2f} m ({worst[1]})")
    print(f"highest step on any way: {steep[0]:.2f} m ({steep[1]})"); assert far[0] < .35 and worst[0] < .5 and steep[0] < .35
    json.dump(dict(about="Chapter 3, gray box as boxes. Metres; x east, z south, y up; turn = degrees around y, 0: front looks south. y = foot of the block. THE GROUND ISN'T FLAT in quarter, uphill and hill: each piece has its own 'ground': a grid (x0, z0, step, nx, nz, y rows from north to south) or flat; sol, road, border have their own zero. kind keepout / ground is not a solid; deck is walked on at y + h, not a wall. src osm: shape after OpenStreetMap data, see CREDITS.md. Made by 3-spain/blocks.py.",
                   credit="Street layout after map data © OpenStreetMap contributors (ODbL). Ground heights after SRTM (NASA / USGS).", pieces=PIECES, blocks=BL, spots=SP,
                   ways=[dict(id=k, pts=v[0], w=v[1], src="osm" if k in OSM else "ours", piece=WAY(k)) for k, v in LINES.items()]), open(os.path.join(HERE, "..", "ch3-graybox.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(BL), "blocks", len(SP), "spots")
