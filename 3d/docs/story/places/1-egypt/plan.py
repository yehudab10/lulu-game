"""Chapter 1, the row in Egypt: THE PLAN AS DATA. python3 plan.py -> ../ch1-graybox.json + the checks; draw.py -> plan.svg.
Metres; x east, z south, y up, ground 0. (0, 0) = the front end of THE WALL, the one brick between Atara (west) and Meryt (east). Doors look south, onto the alley.
Mark: K known, L likely, O ours."""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
W, D = 4.8, 7.8                     # a house: width, depth. One room, a stair, a door to the alley and one to the path
TF, TP, TW = .35, .3, .18           # walls: front and back, between neighbours, THE WALL (one brick)
H = 2.55                            # top of the roof's floor; 2.3 under the beams
DOOR = 1.0                          # clear width: she is 0.7 m wide
WE, EE = -24.0, 9.6                 # the row's ends
HOUSES = [("h1", -24.0, "An old couple"), ("h2", -19.2, "A family with many children"), ("h3", -14.4, "Two brothers"), ("h4", -9.6, "A potter, Egyptian"), ("atara", -4.8, "ATARA'S HOUSE, the fifth door"), ("meryt", 0, "MERYT'S HOUSE, the sixth door"), ("h7", 4.8, "A widow, Egyptian")]
DX = {"h1": 1.4, "h2": 3.2, "h3": 1.5, "h4": 3.0, "atara": 1.4, "meryt": 3.4, "h7": 1.7}      # the front door's middle, from the house's west edge
BX = {"h1": 2.9, "h2": 1.6, "h3": 3.0, "h4": 1.8, "atara": 1.5, "meryt": 3.3, "h7": 3.0}      # the back door's
PZ = -3.6                           # the patch: how far back along THE WALL
BL, SP, SETS = [], [], {}
def blk(id, kind, x, z, w, d, h, turn=0, piece="row", y=0, mark="O", **k): BL.append(dict(id=id, kind=kind, x=round(x, 3), z=round(z, 3), w=round(w, 3), d=round(d, 3), h=round(h, 3), turn=round(turn, 1), piece=piece, y=y, mark=mark, **k))
def run(id, pts, t, h, **k):
    for i, (a, b) in enumerate(zip(pts, pts[1:])): blk(f"{id}{i+1}", "wall", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, math.hypot(b[0] - a[0], b[1] - a[1]) + t * .6, t, h, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), **k)
def spot(id, x, z, facing, scene, what, piece="row"): SP.append(dict(id=id, x=x, z=z, y=0, facing=facing, piece=piece, scene=scene, what=what))
def part(set_, id, x, z, w, d, h, y=0, color="#a98a62", **k): SETS[set_]["parts"].append(dict(id=id, x=round(x, 3), z=round(z, 3), w=round(w, 3), d=round(d, 3), h=round(h, 3), y=round(y, 3), color=color, **k))
def wall_x(id, x0, x1, z, t, gaps, h=H, **k):       # an east-west wall with openings [(middle, width, sill, top)]
    cur = x0
    for i, (m, w, sill, top) in enumerate(sorted(gaps)):
        if m - w / 2 - cur > .01: blk(f"{id}_{i}", "wall", (cur + m - w / 2) / 2, z, m - w / 2 - cur, t, h, **k)
        if sill: blk(f"{id}_{i}s", "wall", m, z, w, t, sill, **k)
        blk(f"{id}_{i}t", "wall", m, z, w, t, h - top, y=top, **k); cur = m + w / 2
    if x1 - cur > .01: blk(f"{id}_e", "wall", (cur + x1) / 2, z, x1 - cur, t, h, **k)
# ── the row ──
for id, x, n in HOUSES:
    if id in ("atara", "meryt"): continue
    blk(id, "house", x + W / 2, -D / 2, W, D, H, name=n, mark="L")
    for q, dx, z in (("door", DX[id], .02), ("back", BX[id], -D - .02)): blk(f"{id}_{q}", "door", x + dx, z, .9, .06, 1.85, shut=True, name="opens inward: a dark hole and somebody coming out")
for id, x0 in (("atara", -W), ("meryt", 0)):
    x1 = x0 + W; f, b = x0 + DX[id], x0 + BX[id]; win = x0 + (W - DX[id] - .3 if id == "atara" else W - DX[id] + .3)
    wall_x(id + "_front", x0, x1, -TF / 2, TF, [(f, DOOR, 0, 1.9), (win, .7, 1.0, 1.7)], mark="L"); wall_x(id + "_rear", x0, x1, -D + TF / 2, TF, [(b, DOOR, 0, 1.9)], mark="L")
    blk(id + "_door", "door", f, -TF - .02, DOOR, .05, 1.9, shut=False, name="one leaf of planks, 1.24 m wide, inside the frame; it turns on two pegs OUTSIDE the post, on the side away from THE WALL (x 0.62 from the middle), so that open it hides neither post; a bar inside"); blk(id + "_back", "door", b, -D + TF + .02, DOOR, .05, 1.9, shut=False, name="the same, to the path and the stubble")
    blk(id + "_shutter", "door", win, -TF - .02, .7, .04, .7, y=1.0, shut=False, name="shutter of five slats: at noon the light comes in as strips")
blk("THE_WALL_f", "wall", 0, (PZ + .5) / 2, TW, -(PZ + .5), H, name="THE WALL, one brick thick, its front part: left out in the dollhouse picture"); blk("THE_WALL_b", "wall", 0, (PZ + .5 - D) / 2, TW, D + PZ + .5, H, name="THE WALL, the part with the patch")
blk("w_atara_w", "wall", -W, -D / 2, TP, D, H, mark="L"); blk("w_meryt_e", "wall", W, -D / 2, TP, D, H, mark="L")
for q, x in (("a", -TW / 2 - .012), ("m", TW / 2 + .012)): blk("patch_" + q, "ground", x, PZ, .02, .58, .58, y=.08, name="the old hole, filled in: ROUND, 0.58 across, darker than the wall, its lower edge a hand above the floor")
# ── inside Atara's: west = the door, east = THE WALL ──
F = [("stairs", "stair", -4.27, -4.9, .75, 3.0, H, "mud stair to the roof along the west wall, eleven steps, foot to the south"), ("mat_hadas", "ground", -3.3, -5.55, .65, 1.25, .04, "Hadas's mat, her head to the north"), ("lambstraw", "ground", -3.2, -4.4, .85, .85, .05, "the lamb's straw at the foot of her mat; the rope is tied to the mat, 1.5 m. From scene 5: a round hollow in it"),
     ("bowl", "ground", -2.2, -2.7, .8, .55, .22, "THE BOWL: wide, wood, for dough; the baby sleeps in it (morning, and again in scene 6). At noon by the patch"), ("hearth", "ground", -1.35, -5.15, .6, .6, .08, "a low clay ring in the floor, stepped over; flat stones in it. Near the patch: the stone falls on its edge (scene 7)"), ("mat_grandpa", "deck", -1.1, -7.08, 1.8, .72, .35, "Grandpa's bench of mud brick with his mat on it, along the back wall: he lies and sits on it"), ("bundle", "prop", -.45, -5.9, .5, .5, .45, "THE BUNDLE: thirty years old, Hadas's chair, everyone walks around it"),
     ("mats", "ground", -1.2, -1.3, 1.5, 1.2, .04, "the mats of the others; rolled up when they eat"), ("jar", "prop", -4.25, -6.95, .5, .5, .75, "the water jar, behind the stair"), ("quern", "prop", -.42, -.72, .5, .6, .38, "grinding stone on a mud block, under the window's edge"), ("nail", "ground", -4.62, -1.3, .05, .05, .05, "the nail for the brick mold, 1.6 m up")]
for id, k, x, z, w, d, h, n in F: blk("a_" + id, k, x, z, w, d, h, name=n, **({"solid": True} if k == "stair" else {}), mark="L" if id in ("stairs", "hearth", "quern", "jar") else "O")
for id, k, x, z, w, d, h, n in (("stairs", "stair", 4.27, -4.9, .75, 3.0, H, "mud stair"), ("hearth", "ground", 1.35, -5.15, .6, .6, .08, "cold, swept"), ("chest", "prop", .5, -6.0, .7, .45, .42, "THE CHEST, plain wood: one thing in it, the scarf"), ("mat", "ground", 1.15, -3.5, 1.5, 1.3, .04, "the one mat"), ("dish", "ground", 1.3, -3.0, .26, .26, .08, "a bowl, put down on the mat"), ("jar", "prop", 4.25, -6.95, .5, .5, .75, "the jar"), ("quern", "prop", .42, -.72, .5, .6, .38, "grinding stone, clean and dry"), ("basket", "prop", .45, -6.9, .55, .42, .35, "THE BASKET: old palm leaf, a handle, as big as the patch")): blk("m_" + id, k, x, z, w, d, h, name=n, **({"solid": True} if k == "stair" else {}))
# ── the alley ──
run("alley_s", [(WE - .2, 4.9), (10, 4.9), (17, 11.8), (30, 21.6), (46, 28.6)], .35, .8); run("alley_w", [(WE - .2, 5), (WE - .2, -7.7), (-31, -7.7), (-31, -44), (36, -44), (36, 16.6), (47, 22.4)], .35, 1.0); run("road_end", [(47, 22.2), (46, 28.8)], .3, 1.0)
run("bank", [(1.5, -13.2), (1.5, -30)], .7, .4, name="low bank of earth: beyond it, to the east, Meryt's strip"); blk("strip", "ground", 8.5, -21.6, 13, 17, .02, name="Meryt's strip: beaten flat, black, since the hail")
for id, x, z, w, d, h, n in (("zir", -16.4, 4.2, .7, .7, 1.0, "the row's water jar in its stand"), ("fig", -20.6, 4.1, .5, .5, 3, "a sycamore fig: the only shade"), ("oven", 7.6, 4.25, 1.0, 1.0, .9, "the row's oven, a clay drum; cold tonight"), ("clods", 3.0, 4.45, .7, .7, .5, "a heap of clay for mending walls")): blk(id, "prop", x, z, w, d, h, 45, name=n, mark="L")      # (turned: whoever walks straight at one slides past it)
for i, (x, z, r) in enumerate(((-19, -23, 1.1), (-19, -36, 1.3), (22, -19, 1.2))): blk(f"heap{i+1}", "prop", x, z, r, r, .8, 17 * i, name="straw somebody has gathered, a loose heap; never in a line")
for i, (x, z, t) in enumerate(((17.6, 18.6, -37), (27.4, 26.2, -37))): blk(f"far{i+1}", "house", x, z, 5.4, 6.2, 2.7, t, name="a house along the way, beyond the wall: people stand before it at noon with their backs to the road")
# ── sets: parts only some scenes have (not in 'blocks': nobody bumps into them) ──
def put(id, what, scenes): SETS[id] = dict(what=what, scenes=scenes, parts=[])
put("frames", "every front door has a wooden frame, two posts and a beam, 12 cm wide: a place that can be looked at", "all")
for id, x, _ in HOUSES:
    m = x + DX[id]
    for side, z in (("out", .015),) + ((("in", -TF - .015),) if id in ("atara", "meryt") else ()):
        for q in (-1, 1): part("frames", f"{id}_{side}_post{'w' if q < 0 else 'e'}", m + q * (DOOR / 2 + .06), z, .12, .03, 1.9)
        part("frames", f"{id}_{side}_beam", m, z, DOOR + .24, .03, .14, 1.9)
RED = "#5a2418"
put("marks_out", "the mark on the frame's OUTSIDE, on the four doors that have one: a stroke on each post, one on the beam. Brushed, dry, brown-red; no splash, no drop", "5 to 8, only ONE of the three marks sets"); put("marks_in", "the same strokes on the frame's INSIDE", "5 to 8, only ONE of the three"); put("marks_jamb", "the same strokes on the thickness of the opening, posts and beam: seen from the room and from the alley", "5 to 8, only ONE of the three")
for id, x, _ in HOUSES:
    if id not in ("h1", "h2", "h3", "atara"): continue
    m = x + DX[id]
    for S_, z in (("marks_out", .034),) + ((("marks_in", -TF - .034),) if id == "atara" else ()):
        for q in (-1, 1): part(S_, f"{id}_{'w' if q < 0 else 'e'}", m + q * (DOOR / 2 + .06), z, .07, .006, .42, 1.2 - .05 * q, RED)
        part(S_, id + "_beam", m + .04, z, .46, .006, .07, 1.935, RED)
    for q in (-1, 1): part("marks_jamb", f"{id}_{'w' if q < 0 else 'e'}", m + q * (DOOR / 2 - .004), -.17, .006, .08, .42, 1.2 - .05 * q, RED)
    part("marks_jamb", id + "_beam", m + .04, -.17, .46, .08, .006, 1.893, RED)
AD = -W + DX["atara"]
put("night", "Atara's front door shut: the sill is worn hollow, so the leaf leaves a gap of 10 cm; the bar in its two brackets; the shutter shut", "6 7")
part("night", "leaf", AD, -TF - .06, DOOR + .24, .05, 1.94, .1, "#6f5138"); part("night", "bar", AD, -TF - .12, DOOR + .44, .07, .1, 1.0, "#b08a5a"); part("night", "shutter", -.0 - DX["atara"] - .3 + 0, -.3, .7, .04, .7, 1.0, "#6f5138")
put("meal", "the low board on a mat in the middle of the room, the lamp on it; the others' mats are rolled up. Six people stand round it, elbow to elbow", "6")
part("meal", "mat", -2.0, -3.0, 1.5, 1.25, .03, 0, "#d8c188"); part("meal", "board", -2.0, -3.0, .85, .6, .22, .03, "#8d6b47"); part("meal", "bread", -2.15, -3.05, .34, .3, .03, .25, "#e2cfa0"); part("meal", "leaves", -1.8, -3.12, .22, .16, .04, .25, "#6f8a4a"); part("meal", "lamp", -1.86, -2.85, .1, .1, .05, .25, "#ffc873")
put("dog", "the yellow dog, lying in the middle of the street, his head up", "6 7")
part("dog", "body", -3.3, 3.3, .72, .3, .24, 0, "#c9a24e"); part("dog", "head", -2.95, 3.3, .24, .18, .19, .23, "#c9a24e"); part("dog", "paws", -2.85, 3.3, .3, .2, .08, 0, "#c9a24e")
# ── the roof: its own small piece, 0 = the roof's floor ──
blk("r_front", "wall", -7.2, -.1, 33.6, .2, .5, piece="roof"); blk("r_back", "wall", -7.2, -7.7, 33.6, .2, .5, piece="roof"); blk("r_w", "wall", -23.9, -3.9, .2, 7.8, .5, piece="roof"); blk("r_e", "wall", 9.5, -3.9, .2, 7.8, .5, piece="roof")
for i, x in enumerate((-19.2, -14.4, -9.6, -4.8, 0, 4.8)): blk(f"r_knee{i+1}", "wall", x, -3.9, .18, 7.6, .4, piece="roof")
blk("r_hatch", "prop", -4.25, -5.9, .75, 1.2, .3, piece="roof", name="where the stair comes up; a mat over it at night"); blk("r_flax", "prop", -4.2, -1.2, .8, .8, .5, piece="roof", name="fuel and reeds in the corner")
# ── spots: id, x, z, facing (0 south, 90 east, 180 north), scene, what ──
for a in (("lamb", -2.55, -3.3, 90, "1", "Tomorrow, the lamb, with the stone in his mouth"), ("hadas_lamb", -1.75, -3.35, 270, "1", "Hadas in front of him, both hands out"), ("atara_lamb", -2.35, -2.35, 180, "1", "Atara's hand comes in from the side"), ("grandpa_mat", -1.1, -7.05, 90, "1", "Grandpa on his back, sandals on his chest"), ("bowl_morning", -2.2, -2.1, 180, "1 8", "at the bowl: the baby in it (1), the dough (8)"), ("chanan_door", -3.3, -7.25, 180, "1", "Chanan in the back door, the mold under his arm"), ("atara_chanan", -2.3, -6.35, 225, "1", "Atara behind him"), ("bundle_atara", -1.1, -5.85, 90, "1", "Atara at the bundle"), ("hadas_bundle", -.45, -5.9, 270, "1 6", "Hadas on it: her chair, and her bed in scene 6"), ("lamb_mat", -3.2, -4.4, 90, "1 2", "the lamb tied to the foot of Hadas's mat, looking after them"),
          ("straw_start", -3.3, -9.4, 180, "2", "out of the back door"), ("straw1", -9.5, -17, 180, "2", "gathering, first place"), ("straw2", -14, -25, 90, "2", "second"), ("straw3", -4, -27, 90, "2", "third, by the bank"), ("woman", -10.4, -16.1, 200, "2", "a woman: You too?"), ("meryt_strip", 6.0, -21, 250, "2", "Meryt going over her strip"), ("senbi_strip", 7.6, -19.4, 270, "2", "Senbi with his whistle"), ("path_start", -.5, -12.2, 0, "2", "they set out for home, Meryt in front"), ("corner", 13, -3.5, 180, "2 8", "around the last house"), ("path_east", 13, -9.4, 270, "2", "the long way home: around the row's east end"), ("meryt_back", 3.3, -8.6, 0, "2", "Meryt at her back door"), ("meryt_back_atara", 2.0, -9.3, 45, "2", "Atara behind her"), ("atara_back", -3.3, -8.7, 0, "2", "her own back door"), ("field_look", -6, -34, 0, "2", "last picture: the seven back doors in the sun"),
          ("bowl_noon", -1.35, -2.75, 0, "3", "THE BOWL at noon, within reach of her foot"), ("ear", -.5, PZ, 90, "3 7", "Atara against THE WALL at the patch"), ("grandpa_ear", -.5, PZ - .75, 90, "3", "Grandpa, when he has got there"), ("grandpa_slide", -.8, -5.0, 45, "3", "Grandpa halfway, looking elsewhere"), ("meryt_tells", 1.5, -3.75, 270, "3", "Meryt on the mat"), ("senbi_wall", .38, PZ, 90, "3", "Senbi, his back against the patch, eating"), ("lamb_noon", -1.95, -.85, 90, "3", "the lamb in a strip of sun"),
          ("drill_grandpa", -.55, -4.35, 270, "4", "Grandpa holds the stone, back to THE WALL"), ("drill_atara", -1.35, -4.3, 90, "4", "Atara with the bow"), ("drill_hadas", -1.05, -3.45, 135, "4", "Hadas on her stomach, her nose almost in the dust"), ("ask_atara", 3.4, 1.5, 180, "4", "Atara with the lentils, eight long steps from her own door"), ("ask_meryt", 3.4, -.15, 0, "4", "Meryt in her doorway"), ("senbi_door", 2.2, .6, 0, "4", "Senbi sitting before the door, whistling; Hadas comes to him"), ("inside_meryt", 2.9, -1.6, 180, "4", "one step inside"), ("chest_meryt", 1.05, -5.25, 225, "4", "Meryt at the chest"), ("chest_atara", 2.1, -5.2, 260, "4", "Atara, the bowl in both their hands"), ("home_door", -3.4, 1.1, 180, "4 8", "before her own front door"),
          ("rope_hadas", -2.6, -4.3, 220, "5", "Hadas with the rope in her fist"), ("rope_atara", -2.0, -4.7, 310, "5", "Atara's hand around it"), ("rope_chanan", -3.2, -5.2, 35, "5", "Chanan squats down; then out at the back with the lamb"), ("door_chanan", AD, -.12, 0, "5", "Chanan in the front doorway with the hyssop"), ("door_hadas", -2.35, -2.0, 325, "5", "Hadas behind him, looking"), ("bread", -1.95, -4.75, 100, "5", "kneading a small lump, onto the hot stones"),
          ("cloth", -2.4, -2.6, 0, "5", "the cloth on the floor"), ("pack_atara", -3.15, -3.35, 20, "5", "Atara packing"), ("grandpa_sits", -1.25, -6.7, 0, "5 8", "Grandpa sitting on the edge of the bench, the sandals in his lap (the pose brings its own seat height)"), ("sandals_atara", -1.35, -5.75, 180, "5 8", "Atara kneeling in front of him; in 8 Hadas and her strap"),
          ("meal1", -3.0, -3.0, 90, "6", "round the board: Chanan"), ("meal2", -2.5, -3.8, 35, "6", "Atara"), ("meal3", -1.5, -3.8, 325, "6", "Hadas"), ("meal4", -1.0, -3.0, 270, "6", "Grandpa, leaning; barefoot"), ("meal5", -1.5, -2.2, 215, "6", "the woman from the stubble"), ("meal6", -2.5, -2.2, 145, "6", "her husband"),
          ("night_grandpa", -.5, -4.35, 270, "6 7", "Grandpa by the patch, the stone in his hand, an arm's length from the hearth's edge"), ("night_atara", -.5, -2.85, 270, "6 7", "Atara against THE WALL on the other side of the patch, a foot on the bowl"), ("night_bowl", -1.25, -2.75, 90, "6 7", "THE BOWL, the baby in it, eyes open"), ("guest_woman_night", -1.55, -1.3, 180, "6 7", "the two guests asleep on the mats by the window, in a corner of their own"), ("guest_man_night", -.95, -1.45, 180, "6 7", "her husband"), ("chanan_night", -3.0, -6.6, 90, "6 7", "Chanan asleep sitting up, his back to the back door"), ("dog", -3.25, 3.3, 100, "6 7", "the yellow dog in the middle of the street, awake"),
          ("knock_in", -3.4, -1.05, 0, "7", "Atara behind the front door"), ("knock_out", -3.4, .75, 180, "7", "Meryt outside"), ("knock_senbi", -2.7, .95, 200, "7", "Senbi"), ("senbi_inside", -.5, -3.6, 270, "7", "Senbi beside Grandpa, at the patch, if she lifts the bar"),
          ("out_atara", -3.4, 1.3, 90, "8", "Atara outside, the bowl on her shoulder"), ("out_meryt", 2.55, .9, 0, "8", "Meryt beside her door with the basket"), ("basket_atara", 2.2, 1.95, 150, "8", "Atara in front of her"), ("dark_sits", 1.4, -4.6, 200, "8", "somebody sits by a mat in the dark; one sees a back, no more"), ("strap", -2.6, 1.5, 0, "8", "Hadas outside"), ("grandpa_out", -3.4, .7, 0, "8", "Grandpa, first step"), ("basket_wall", 9.4, 4.5, 0, "8", "the basket on the wall at the row's end, if she walked past"), ("road1", 12.5, 3.0, 120, "8", "the row's end"), ("road2", 21, 12.4, 125, "8", "between the fields"), ("turn_back", 29.2, 18.4, 300, "8", "somebody turns around"), ("last", 31.6, 19.4, 250, "8", "Hadas with the stick"),
          ("far_a", 19.6, 15.8, 330, "8", "people before a house, backs to the road"), ("far_b", 20.4, 16.3, 320, "8", "the same group"), ("far_c", 19.4, 16.6, 90, "8", "the same group"), ("far_d", 29.3, 23.4, 330, "8", "a second group"), ("far_e", 30.1, 23.9, 315, "8", "the same group")): spot(*a)
for id, x, n in HOUSES:
    if id not in ("atara", "meryt"): spot("out_" + id, x + DX[id], .8, 0, "8", n + ": out of their door")
    if id in ("h1", "h2", "h3"): spot("men_" + id, x + DX[id], .62, 180, "5", "a man at his own door with hyssop")
for a in (("roof_atara", -2.6, -3.4, 180, "3 5", "Atara on the roof: the field, the whole row"), ("roof_chanan", -1.6, -5.6, 180, "3", "Chanan and Hadas at noon"), ("roof_over", -.7, -4.0, 90, "3 5", "at the knee-high wall to Meryt's roof")): spot(*a, piece="roof")
# ── cameras to try, one a scene: from, at, fov for a phone on its side; "up" = standing up. Checked: nothing between it and what it must show ──
def cam(id, scene, what, f, a, fov, uf, ua, ufov, sees, **k): return dict(id=id, scene=scene, what=what, at=a, fov=fov, up={"from": uf, "at": ua, "fov": ufov}, sees=sees, **{"from": f}, **k)
CAMS = [cam("lamb", "1", "low, from the back of the room: the nose, the lamb, Hadas; Atara's hand comes in from beyond", [-3.15, .75, -5.6], [-2.25, .5, -3.0], 40, [-3.1, 1.0, -6.3], [-2.25, .5, -3.0], 40, ["lamb", "hadas_lamb", "atara_lamb"]),
        cam("bundle", "1", "Grandpa, the bundle, the bread against the wall", [-3.1, 1.35, -3.6], [-.95, .5, -6.1], 42, [-3.0, 1.55, -3.2], [-.85, .5, -6.1], 40, ["bundle_atara", "hadas_bundle", "grandpa_mat"]),
        cam("chanan", "1", "Chanan against the early light", [-3.3, 1.35, -3.3], [-2.85, 1.1, -7.0], 36, [-3.2, 1.4, -1.9], [-2.85, 1.05, -7.0], 36, ["chanan_door", "atara_chanan"], ys=[1.0, 1.4]),
        cam("straw", "2", "the sun behind the straw, low", [-15.5, 1.1, -15.6], [-8.5, .9, -17.2], 34, [-14.4, 1.2, -15.8], [-9.6, .9, -16.75], 34, ["straw1", "woman"]),
        cam("doors", "2", "last picture: seven back doors in the sun", [-5, 2.0, -40], [-7.2, 1.0, -8], 32, [-7.2, 3.2, -43.4], [-7.2, .6, -8], 60, ["atara_back", "meryt_back"]),
        cam("ear", "3", "THE WALL, large; the strip of light", [-2.9, .95, -2.3], [-.4, .6, -3.8], 36, [-3.1, 1.05, -2.4], [-.45, .6, -3.85], 38, ["ear", "grandpa_ear"]),
        cam("dollhouse", "3", "THE WALL cut open: her side left, Meryt's right. Leave out the blocks in 'hide'", [0, .85, .6], [0, .6, -4], 34, [.35, 1.0, 4.4], [.35, .7, -4], 34, ["ear", "senbi_wall", "meryt_tells"], hide=["THE_WALL_f", "atara_front", "meryt_front", "a_quern", "m_quern"]),
        cam("ask", "4", "over Atara's shoulder into the doorway", [1.5, 1.6, 4.1], [3.35, 1.15, .4], 36, [1.9, 1.6, 4.3], [3.35, 1.1, .5], 42, ["ask_atara", "ask_meryt"]),
        cam("cloth", "5", "the cloth before her, Grandpa behind", [-2.75, 1.5, -.55], [-2.3, .5, -4.4], 44, [-2.6, 1.6, -.5], [-2.4, .5, -4.6], 50, ["cloth", "pack_atara", "grandpa_sits"]),
        cam("drill", "4", "both from the side: two pairs of hands, white dust, THE WALL behind him", [-1.75, .95, -1.75], [-.95, .5, -4.35], 38, [-1.75, 1.05, -1.4], [-.98, .5, -4.35], 38, ["drill_grandpa", "drill_atara"]),
        cam("knock", "7", "from the dark: her back, the door, the moon in its cracks", [-2.4, 1.5, -4.2], [-3.3, 1.05, -.5], 42, [-2.5, 1.5, -4.4], [-3.4, 1.0, -.7], 42, ["knock_in"], sets=["night"]),
        cam("out", "8", "along the fronts, from the west, high sun: all the doors, and who has come out", [-22.5, 1.5, 1.9], [-2, 1.2, 1.5], 34, [-22.5, 1.5, 2.3], [-4, 1.2, .4], 32, ["out_h2", "out_atara", "out_meryt"]),
        cam("back", "8", "turned around: seven small dark doorways", [30.5, 1.8, 18.6], [-6.5, .9, 0], 24, [30.5, 1.8, 18.6], [-3, 1.0, 0], 34, ["out_h7", "out_meryt", "out_atara"], ys=[1.0, 1.4]),
        cam("chest", "4", "Meryt's room: the same, mirrored, and nothing on the nails", [2.95, 1.45, -1.9], [1.2, .75, -5.2], 42, [2.75, 1.5, -1.3], [1.6, .75, -5.1], 44, ["chest_meryt", "chest_atara"]),
        cam("rope", "5", "the camera stays in the room: the three of them, and behind them the back door he goes out by", [-1.95, 1.15, -1.6], [-2.75, .75, -5.2], 42, [-2.1, 1.25, -1.0], [-2.65, .75, -5.0], 44, ["rope_hadas", "rope_atara", "rope_chanan", [-3.3, 1.4, -7.5]]),
        cam("door_in", "5", "at a child's height, his back: two posts and the beam against the red light", [-3.0, .95, -3.3], [-3.38, 1.25, -.3], 44, [-3.2, .95, -3.5], [-3.4, 1.2, -.3], 40, [[-3.96, 1.3, -.4], [-2.84, 1.3, -.4], [-3.4, 1.97, -.4]], sets=["frames", "marks_in"]),
        cam("door_out", "5", "from the alley, along the row: her door large, the men at the other doors small behind", [-.2, 1.5, 2.6], [-4.6, 1.25, .1], 40, [-1.1, 1.5, 3.1], [-3.5, 1.25, .05], 44, ["door_chanan", "men_h3", [-3.96, 1.3, .05], [-2.84, 1.3, .05], [-3.4, 1.97, .05]], sees_up=["door_chanan", [-3.96, 1.3, .05], [-2.84, 1.3, .05], [-3.4, 1.97, .05]], ys=[1.0, 1.4], sets=["frames", "marks_out"]),
        cam("feet", "6", "first only the floor: sandals, and two bare feet", [-2.2, .3, -5.9], [-2.0, .12, -3.0], 30, [-2.3, .35, -6.6], [-1.3, .12, -3.2], 34, ["meal1", "meal2", "meal3", "meal4"], sees_up=["meal3", "meal4"], ys=[.08], sets=["meal", "night"]),
        cam("meal", "6", "slowly up: all six round the board, behind them the shut door with its bar; in front, at the right, the straw with its round hollow", [-1.5, 1.6, -6.6], [-2.2, .75, -2.9], 48, [-1.85, 1.6, -7.25], [-2.0, .85, -2.6], 46, ["meal1", "meal2", "meal3", "meal4", "meal5", "meal6", [-3.4, 1.05, -.43], [-3.2, .06, -4.4]], sees_up=["meal1", "meal2", "meal3", "meal4"], ys=[.7, 1.45], sets=["meal", "night"]),
        cam("night", "6", "by THE WALL: his hand, the patch, the bowl, the hearth's edge", [-3.0, 1.0, -2.2], [-.7, .5, -3.95], 38, [-3.8, 1.15, -2.8], [-.5, .55, -3.62], 48, ["night_grandpa", "senbi_inside", "night_atara", [-1.35, .1, -5.0]], sees_up=["night_grandpa", "senbi_inside", "night_atara"]),
        cam("gap", "6", "through the gap under the door, from the floor: the dog in the moonlight, his head up", [-3.4, .05, -.86], [-3.2, .17, 3.3], 20, [-3.4, .05, -.86], [-3.2, .2, 3.3], 34, [[-3.25, .12, 3.3], [-2.95, .36, 3.3]], sets=["night"]),
        cam("sandals", "8", "Grandpa on his mat, somebody kneeling before him", [-3.0, .85, -4.5], [-1.2, .45, -6.4], 40, [-3.0, .95, -4.2], [-1.2, .45, -6.4], 42, ["grandpa_sits", "sandals_atara"], ys=[.1, .8]),
        cam("basket", "8", "the two of them; past Meryt one looks into the dark room", [4.7, 1.55, 3.9], [2.6, 1.05, .5], 38, [3.9, 1.6, 5.6], [2.4, 1.0, .6], 40, ["out_meryt", "basket_atara", [1.4, .6, -4.6]], sees_up=["out_meryt", "basket_atara"]),
        cam("road", "8", "in among the others; before the houses people with their backs to us", [13.0, 1.8, 3.6], [20.4, 1.0, 13.4], 36, [12.6, 1.9, 3.0], [20.4, 1.0, 13.6], 36, ["road2", "far_a", "far_b"], ys=[1.0, 1.5])]
PIECES = [dict(id="row", what="all of it: the alley, both houses inside, the stubble behind, the road's beginning", scenes="1 to 8", next=[], ground=dict(flat=0)), dict(id="roof", what="the row's roofs, own zero", scenes="if wanted", next=["row"], own_zero=True, ground=dict(flat=0))]
# ── checks ──
def corners(b, g=0):
    r = math.radians(b["turn"]); w, d = b["w"] / 2 + g, b["d"] / 2 + g; ex, ez = (math.cos(r), -math.sin(r)), (math.sin(r), math.cos(r))
    return [(b["x"] + p * w * ex[0] + q * d * ez[0], b["z"] + p * w * ex[1] + q * d * ez[1]) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
def inside(x, z, P):
    c = False
    for i in range(len(P)):
        (a, b), (e, f) = P[i], P[i - 1]
        if (b > z) != (f > z) and x < (e - a) * (z - b) / (f - b) + a: c = not c
    return c
solid = lambda b: b["kind"] in ("house", "wall", "prop") and b["y"] < 1.7 and b["y"] + b["h"] > .3 or b["kind"] == "door" and b["shut"] or b["kind"] == "stair"
def walk(piece, start, r=.35, s=.1):
    cells = {}
    for b in BL:
        if b["piece"] == piece and solid(b):
            P = corners(b, r)
            for i in range(int(min(p[0] for p in P) // 2), int(max(p[0] for p in P) // 2) + 1):
                for j in range(int(min(p[1] for p in P) // 2), int(max(p[1] for p in P) // 2) + 1): cells.setdefault((i, j), []).append(P)
    free = lambda x, z: not any(inside(x, z, P) for P in cells.get((int(x // 2), int(z // 2)), ()))
    q = [(round(start[0] / s), round(start[1] / s))]; seen = set(q)
    while q:
        i, j = q.pop()
        for c in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            x, z = c[0] * s, c[1] * s
            if c not in seen and -40 < x < 70 and -52 < z < 34 and free(x, z): seen.add(c); q.append(c)
    return seen, s, free
def clear(a, b, hide=(), sets=()):
    n = 80
    for k in range(1, n):
        p = [a[i] + (b[i] - a[i]) * k / n for i in range(3)]
        for q in (t for g in sets for t in SETS[g]['parts'] if t['h'] > .5):
            if q['y'] < p[1] < q['y'] + q['h'] and inside(p[0], p[2], corners(dict(q, turn=0))): return q['id']
        for q in BL:
            if q["piece"] == "row" and not any(q["id"].startswith(t) for t in hide) and q["kind"] in ("house", "wall", "prop", "stair") and q["y"] < p[1] < q["y"] + q["h"] and inside(p[0], p[2], corners(q)): return q["id"]
    return None
def frame(c, p, asp, up):
    f, a = c["from"], c["at"]; v = [a[i] - f[i] for i in range(3)]; L = math.sqrt(sum(t * t for t in v)); v = [t / L for t in v]; rt = (-v[2], 0, v[0]); m = math.hypot(rt[0], rt[2]); rt = (rt[0] / m, 0, rt[2] / m); u = (rt[1] * v[2] - rt[2] * v[1], rt[2] * v[0] - rt[0] * v[2], rt[0] * v[1] - rt[1] * v[0]); q = [p[i] - f[i] for i in range(3)]
    dz = sum(q[i] * v[i] for i in range(3)); T = math.tan(math.radians(min(78, c["fov"] * 1.28) if up else c["fov"]) / 2); return sum(q[i] * rt[i] for i in range(3)) / dz / T / asp, sum(q[i] * u[i] for i in range(3)) / dz / T, dz
if __name__ == "__main__":
    ids = [b["id"] for b in BL]; assert len(ids) == len(set(ids)); bad = []
    for piece, st in (("row", (-4, -27)), ("roof", (-2.6, -3.4))):
        seen, s, free = walk(piece, st)
        for p in SP:
            if p["piece"] == piece and p["id"][:4] not in ("far_", "dark"):
                q = min((math.hypot(i * s - p["x"], j * s - p["z"]) for i in range(round(p["x"] / s) - 8, round(p["x"] / s) + 9) for j in range(round(p["z"] / s) - 8, round(p["z"] / s) + 9) if (i, j) in seen), default=9)
                if q > (.75 if p["id"] == "hadas_bundle" else .55): bad.append(f"{p['id']} is {q:.2f} m from where she can stand")
        out = [c for c in seen if c[0] * s < -31.5 or c[0] * s > 47.5 or c[1] * s < -44.5 or c[1] * s > 29]; print(f"{piece}: {len(seen)*s*s:.0f} m2 to walk, out of the world: {len(out)}"); bad += ["she gets out"] if out else []
    at = {p["id"]: p for p in SP}
    for c in CAMS:
        for up, k in ((False, c), (True, c["up"])):
            for sp in c.get("sees_up", c["sees"]) if up else c["sees"]:
                for y in c.get("ys", (.45, 1.0)) if isinstance(sp, str) else (0,):
                    p = (at[sp]["x"], y, at[sp]["z"]) if isinstance(sp, str) else sp; hit = clear(k["from"], p, c.get("hide", ()), c.get("sets", ())); fx, fy, dz = frame(k, p, .46 if up else 2.16, up)
                    if hit: bad.append(f"{c['id']}{' upright' if up else ''}: {hit} hides {sp} at {y}")
                    if abs(fx) > .92 or abs(fy) > .95: bad.append(f"{c['id']}{' upright' if up else ''}: {sp} at {y} is out of the picture ({fx:.2f}, {fy:.2f})")
            if any(b["piece"] == "row" and not any(b["id"].startswith(t) for t in c.get("hide", ())) and b["kind"] in ("house", "wall", "prop", "stair") and b["y"] < k["from"][1] < b["y"] + b["h"] and inside(k["from"][0], k["from"][2], corners(b, .12)) for b in BL): bad.append(f"{c['id']} stands in a wall")
    print("\n".join(bad) or "every spot reached, every camera sees what it must, on its side and upright")
    json.dump(dict(about="Chapter 1, the row, as boxes. Metres; x east, z south, y up, flat ground 0; turn 0 = front looks south. kind ground = lies on the floor or in a wall, not a solid; door: shut or open; stair: solid at the foot, only drawn. sets: parts only some scenes have. Made by 1-egypt/plan.py.", pieces=PIECES, blocks=BL, sets=SETS, spots=SP, cams=CAMS), open(os.path.join(HERE, "..", "ch1-graybox.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(BL), "blocks", len(SP), "spots")
    import shutil; stage = os.path.normpath(os.path.join(HERE, "../../../../assets/story/egyptwalk")); os.makedirs(stage, exist_ok=True); shutil.copyfile(os.path.join(HERE, "..", "ch1-graybox.json"), os.path.join(stage, "graybox.json"))      # the copy that is walked on the stage
    js = os.path.normpath(os.path.join(HERE, "../../../../js/features/story/egyptwalk/frames.js")); open(js, "w").write("// Made by 3d/docs/story/places/1-egypt/plan.py from the table's cameras: don't edit.\nexport default " + json.dumps({c["id"]: dict(**{"from": c["from"]}, at=c["at"], fov=c["fov"], up=c["up"]) for c in CAMS}, separators=(",", ":")).replace("},", "},\n    ") + ";\n")
