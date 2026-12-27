"""Chapter 1, the row in Egypt: THE PLAN AS DATA. python3 plan.py -> ../ch1-graybox.json, table.md + the checks; draw.py -> plan.svg.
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
BL, SP = [], []
def blk(id, kind, x, z, w, d, h, turn=0, piece="row", y=0, mark="O", **k): BL.append(dict(id=id, kind=kind, x=round(x, 3), z=round(z, 3), w=round(w, 3), d=round(d, 3), h=round(h, 3), turn=round(turn, 1), piece=piece, y=y, mark=mark, **k))
def run(id, pts, t, h, **k):
    for i, (a, b) in enumerate(zip(pts, pts[1:])): blk(f"{id}{i+1}", "wall", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, math.hypot(b[0] - a[0], b[1] - a[1]) + t * .6, t, h, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), **k)
def spot(id, x, z, facing, scene, what, piece="row"): SP.append(dict(id=id, x=x, z=z, y=0, facing=facing, piece=piece, scene=scene, what=what))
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
    blk(id + "_door", "door", f, -TF - .02, DOOR, .05, 1.9, shut=False, name="planks with cracks, a wooden bolt inside; hinge on the side away from THE WALL; opens inward"); blk(id + "_back", "door", b, -D + TF + .02, DOOR, .05, 1.9, shut=False, name="the same, to the path and the stubble")
    blk(id + "_shutter", "door", win, -TF - .02, .7, .04, .7, y=1.0, shut=False, name="shutter of five slats: at noon the light comes in as strips")
blk("THE_WALL_f", "wall", 0, (PZ + .5) / 2, TW, -(PZ + .5), H, name="THE WALL, one brick thick, its front part: left out in the dollhouse picture"); blk("THE_WALL_b", "wall", 0, (PZ + .5 - D) / 2, TW, D + PZ + .5, H, name="THE WALL, the part with the patch")
blk("w_atara_w", "wall", -W, -D / 2, TP, D, H, mark="L"); blk("w_meryt_e", "wall", W, -D / 2, TP, D, H, mark="L")
for q, x in (("a", -TW / 2 - .012), ("m", TW / 2 + .012)): blk("patch_" + q, "ground", x, PZ, .02, .58, .58, y=.08, name="the old hole, filled in: ROUND, 0.58 across, darker than the wall, its lower edge a hand above the floor")
# ── inside Atara's: west = the door, east = THE WALL ──
F = [("stairs", "stair", -4.27, -4.9, .75, 3.0, H, "mud stair to the roof along the west wall, eleven steps, foot to the south"), ("ring", "ground", -3.86, -3.5, .06, .12, .12, "the ring by the stair: the lamb's rope, 3 m long"), ("lambstraw", "ground", -3.1, -4.75, 1.1, 1.0, .05, "where the lamb sleeps"),
     ("bowl", "ground", -2.2, -2.7, .8, .55, .22, "THE BOWL: wide, wood, for dough; the baby sleeps in it (morning). At noon by the patch"), ("hearth", "ground", -2.35, -5.55, .6, .6, .08, "a clay ring in the floor, stepped over"), ("mat_grandpa", "ground", -1.1, -6.85, 1.8, .7, .04, "Grandpa's mat, along the back wall"), ("bundle", "prop", -.45, -5.75, .5, .5, .45, "THE BUNDLE: thirty years old, Naama's chair, everyone walks around it"),
     ("mats", "ground", -1.2, -1.3, 1.5, 1.2, .04, "the mats of the others"), ("jar", "prop", -4.25, -6.95, .5, .5, .75, "the water jar, behind the stair"), ("quern", "prop", -.42, -.72, .5, .6, .38, "grinding stone on a mud block, under the window's edge"), ("nail", "ground", -4.62, -1.3, .05, .05, .05, "the nail for the brick mold, 1.6 m up")]
for id, k, x, z, w, d, h, n in F: blk("a_" + id, k, x, z, w, d, h, name=n, mark="L" if id in ("stairs", "hearth", "quern", "jar") else "O")
for id, k, x, z, w, d, h, n in (("stairs", "stair", 4.27, -4.9, .75, 3.0, H, "mud stair"), ("hearth", "ground", 2.35, -5.55, .6, .6, .08, "cold, swept"), ("mat", "ground", 1.15, -3.5, 1.5, 1.3, .04, "the one mat"), ("dish", "ground", 1.3, -3.0, .26, .26, .08, "a bowl, put down on the mat"), ("jar", "prop", 4.25, -6.95, .5, .5, .75, "the jar"), ("quern", "prop", .42, -.72, .5, .6, .38, "grinding stone, clean and dry"), ("basket", "prop", .45, -6.9, .55, .42, .35, "THE BASKET: old palm leaf, a handle, as big as the patch")): blk("m_" + id, k, x, z, w, d, h, name=n)
# ── the alley ──
run("alley_s", [(WE - .2, 4.9), (10, 4.9), (28, 11.4), (50, 19.8), (60, 23)], .35, 1.0); run("alley_w", [(WE - .2, 5), (WE - .2, -7.7), (-31, -7.7), (-31, -44), (36, -44), (36, 6.6), (60, 15.6)], .35, 1.0); run("road_end", [(60, 15.4), (60, 23.2)], .3, 1.0)
run("bank", [(1.5, -13.2), (1.5, -30)], .7, .4, name="low bank of earth: beyond it, to the east, Meryt's strip"); blk("strip", "ground", 8.5, -21.6, 13, 17, .02, name="Meryt's strip: beaten flat, black, since the hail")
for id, x, z, w, d, h, n in (("zir", -22.4, 4.1, .7, .7, 1.0, "the row's water jar in its stand"), ("fig", -13.6, 3.9, .5, .5, 3, "a sycamore fig: the only shade"), ("oven", 7.6, 4.0, 1.0, 1.0, .9, "the row's oven, a clay drum; cold tonight"), ("clods", 3.0, 4.3, .9, .6, .5, "a heap of clay for mending walls")): blk(id, "prop", x, z, w, d, h, name=n, mark="L")
for i, (x, z, r) in enumerate(((-19, -23, 1.1), (-7.5, -34, 1.3), (22, -19, 1.2))): blk(f"heap{i+1}", "prop", x, z, r, r, .8, 17 * i, name="straw somebody has gathered, a loose heap; never in a line")
# ── the roof: its own small piece, 0 = the roof's floor ──
blk("r_front", "wall", -7.2, -.1, 33.6, .2, .5, piece="roof"); blk("r_back", "wall", -7.2, -7.7, 33.6, .2, .5, piece="roof"); blk("r_w", "wall", -23.9, -3.9, .2, 7.8, .5, piece="roof"); blk("r_e", "wall", 9.5, -3.9, .2, 7.8, .5, piece="roof")
for i, x in enumerate((-19.2, -14.4, -9.6, -4.8, 0, 4.8)): blk(f"r_knee{i+1}", "wall", x, -3.9, .18, 7.6, .4, piece="roof")
blk("r_hatch", "prop", -4.25, -5.9, .75, 1.2, .3, piece="roof", name="where the stair comes up; a mat over it at night"); blk("r_flax", "prop", -4.2, -1.2, .8, .8, .5, piece="roof", name="fuel and reeds in the corner")
# ── spots: id, x, z, facing (0 south, 90 east, 180 north), scene, what ──
for a in (("lamb", -2.55, -3.3, 90, "1", "Tomorrow, the lamb, with the stone in his mouth"), ("naama_lamb", -1.75, -3.35, 270, "1", "Naama in front of him, both hands out"), ("atara_lamb", -2.35, -2.35, 180, "1", "Atara's hand comes in from the side"), ("grandpa_mat", -1.1, -6.85, 90, "1", "Grandpa on his back, sandals on his chest"), ("bowl_morning", -2.2, -2.1, 180, "1", "at the bowl, the baby in it"), ("hanan_door", -3.3, -7.25, 180, "1", "Hanan in the back door, the mold under his arm"), ("atara_hanan", -3.1, -6.3, 180, "1", "Atara behind him"), ("bundle_atara", -1.05, -5.6, 90, "1", "Atara at the bundle"), ("naama_bundle", -.45, -5.75, 270, "1", "Naama on it: her chair"), ("lamb_ring", -3.1, -4.75, 90, "1 2", "the lamb tied up, looking after them"),
          ("straw_start", -3.3, -9.4, 180, "2", "out of the back door"), ("straw1", -9.5, -17, 180, "2", "gathering, first place"), ("straw2", -14, -25, 90, "2", "second"), ("straw3", -4, -27, 90, "2", "third, by the bank"), ("woman", -11, -16, 200, "2", "a woman: You too?"), ("meryt_strip", 6.0, -21, 250, "2", "Meryt going over her strip"), ("nakht_strip", 7.6, -19.4, 270, "2", "Nakht with his whistle"), ("path_start", -.5, -12.2, 0, "2", "they set out for home, Meryt in front"), ("path_east", 13, -9.4, 270, "2", "the long way home: around by the east, if the walk should be longer"), ("meryt_back", 3.3, -8.6, 0, "2", "Meryt at her back door"), ("meryt_back_atara", 2.0, -9.3, 45, "2", "Atara behind her"), ("atara_back", -3.3, -8.7, 0, "2", "her own back door"), ("field_look", -6, -34, 0, "2", "last picture: the seven back doors in the sun"),
          ("bowl_noon", -1.35, -2.75, 0, "3", "THE BOWL at noon, within reach of her foot"), ("ear", -.5, PZ, 90, "3", "Atara against THE WALL at the patch"), ("grandpa_ear", -.5, PZ - .75, 90, "3", "Grandpa, when he has got there"), ("grandpa_slide", -.8, -5.0, 45, "3", "Grandpa halfway, looking elsewhere"), ("meryt_tells", 1.5, -3.75, 270, "3", "Meryt on the mat"), ("nakht_wall", .38, PZ, 90, "3", "Nakht, his back against the patch, eating"), ("lamb_noon", -2.1, -1.05, 90, "3", "the lamb in a strip of sun"),
          ("ask_atara", 3.4, 1.5, 180, "4", "Atara, who must ask"), ("ask_meryt", 3.4, -.15, 0, "4", "Meryt in her doorway"), ("inside_meryt", 2.9, -1.6, 180, "4", "one step inside, if she's let in"), ("home_door", -3.4, 1.1, 180, "4 8", "before her own front door"),
          ("cloth", -2.4, -2.6, 0, "5", "the cloth on the floor"), ("pack_atara", -2.4, -1.5, 180, "5", "Atara packing"), ("grandpa_sits", -1.25, -6.5, 0, "5 6 8", "Grandpa sitting, the sandals in his lap"), ("lamb_gone", -3.1, -4.75, 90, "5", "straw, and nobody on it"), ("dough", -1.4, -4.7, 180, "5", "kneading"),
          ("drill_grandpa", -.55, -4.35, 270, "6", "Grandpa holds the stone, back to THE WALL"), ("drill_atara", -1.35, -4.3, 90, "6", "Atara with the bow"), ("naama_night", -1.5, -1.3, 90, "6", "Naama, not asleep"), ("hanan_night", -3.0, -6.3, 90, "6", "Hanan, his back to the back door"),
          ("knock_in", -3.4, -1.05, 0, "7", "Atara behind the front door"), ("knock_out", -3.4, .75, 180, "7", "Meryt outside"), ("knock_nakht", -2.7, .95, 200, "7", "Nakht"), ("nakht_inside", -.55, -2.2, 270, "7", "where he'd sit, by the wall, if she opens"),
          ("out_atara", -3.4, 1.3, 90, "8", "Atara outside, dough on her shoulder"), ("out_meryt", 3.4, 1.0, 270, "8", "Meryt before her house with the basket"), ("strap", -2.6, 1.5, 0, "8", "Naama and her strap"), ("grandpa_out", -3.4, .7, 0, "8", "Grandpa, first step"), ("road1", 12.5, 3.6, 110, "8", "the row's end"), ("road2", 27, 8.0, 110, "8", "between the fields"), ("turn_back", 48, 15.2, 290, "8", "somebody turns around"), ("last", 50, 16.6, 250, "8", "Naama with the stick")): spot(*a)
for id, x, n in HOUSES:
    if id not in ("atara", "meryt"): spot("out_" + id, x + DX[id], .8, 0, "8", n + ": out of their door")
for a in (("roof_atara", -2.6, -3.4, 180, "3 5", "Atara on the roof: the field, the whole row"), ("roof_hanan", -1.6, -5.6, 180, "3", "Hanan and Naama at noon"), ("roof_over", -.7, -4.0, 90, "3 5", "at the knee-high wall to Meryt's roof")): spot(*a, piece="roof")
# ── cameras to try, one a scene: from, at, fov for a phone on its side; "up" = standing up. Checked: nothing between it and what it must show ──
def cam(id, scene, what, f, a, fov, uf, ua, ufov, sees, **k): return dict(id=id, scene=scene, what=what, at=a, fov=fov, up={"from": uf, "at": ua, "fov": ufov}, sees=sees, **{"from": f}, **k)
CAMS = [cam("lamb", "1", "low: the nose, then the lamb, then Naama", [-3.35, .75, -1.7], [-2.1, .45, -3.3], 42, [-3.4, .95, -1.4], [-2.2, .45, -3.2], 46, ["lamb", "naama_lamb"]),
        cam("bundle", "1", "Grandpa, the bundle, the bread against the wall", [-3.1, 1.35, -3.6], [-.95, .5, -6.1], 42, [-3.0, 1.55, -3.2], [-.85, .5, -6.1], 40, ["bundle_atara", "naama_bundle", "grandpa_mat"]),
        cam("hanan", "1", "Hanan against the early light", [-2.2, 1.45, -3.9], [-3.2, 1.05, -7.0], 38, [-2.2, 1.5, -3.6], [-3.2, 1.0, -7.0], 40, ["hanan_door", "atara_hanan"]),
        cam("straw", "2", "the sun behind the straw, low", [-15.5, 1.1, -15.6], [-8.5, .9, -17.2], 34, [-14.4, 1.2, -15.8], [-9.6, .9, -16.75], 34, ["straw1", "woman"]),
        cam("doors", "2", "last picture: seven back doors in the sun", [-5, 2.0, -40], [-7.2, 1.0, -8], 32, [-7.2, 3.2, -43.4], [-7.2, .6, -8], 60, ["atara_back", "meryt_back"]),
        cam("ear", "3", "THE WALL, large; the strip of light", [-2.9, .95, -2.3], [-.4, .6, -3.8], 36, [-3.1, 1.05, -2.4], [-.45, .6, -3.85], 38, ["ear", "grandpa_ear"]),
        cam("dollhouse", "3", "THE WALL cut open: her side left, Meryt's right. Leave out the blocks in 'hide'", [0, .85, 1.0], [0, .5, -4], 34, [0, .95, 2.6], [0, .5, -4], 34, ["ear", "nakht_wall"], hide=["THE_WALL_f", "atara_front", "meryt_front", "a_quern", "m_quern"]),
        cam("ask", "4", "over Atara's shoulder into the doorway", [1.5, 1.6, 4.1], [3.35, 1.15, .4], 36, [1.9, 1.6, 4.3], [3.35, 1.1, .5], 42, ["ask_atara", "ask_meryt"]),
        cam("cloth", "5", "the cloth, and Grandpa beyond it", [-3.0, 1.75, -.7], [-1.8, .45, -4.3], 46, [-2.95, 1.9, -.62], [-1.85, .45, -4.3], 44, ["cloth", "grandpa_sits"]),
        cam("drill", "6", "two pairs of hands, the lamp between them", [-2.75, 1.0, -2.5], [-.95, .55, -4.35], 38, [-2.9, 1.1, -2.3], [-.95, .55, -4.35], 38, ["drill_grandpa", "drill_atara"]),
        cam("knock", "7", "from the dark: her back, the door, the moon in its cracks", [-2.4, 1.5, -4.2], [-3.3, 1.05, -.5], 42, [-2.5, 1.5, -4.4], [-3.4, 1.0, -.7], 42, ["knock_in"]),
        cam("out", "8", "along the fronts, from the west: every door edge-on, so no doorpost is seen; the light in the east", [-22.5, 1.5, 1.9], [-2, 1.2, 1.5], 34, [-22.5, 1.5, 2.3], [-4, 1.2, .4], 32, ["out_h2", "out_atara", "out_meryt"]),
        cam("back", "8", "turned around: seven small dark doorways", [49, 1.7, 15.6], [-3, .9, 1.0], 24, [49, 1.7, 15.6], [-1, 1.2, 1.0], 26, ["out_h7", "out_meryt"])]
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
            if c not in seen and -40 < x < 70 and -52 < z < 30 and free(x, z): seen.add(c); q.append(c)
    return seen, s, free
def clear(a, b, hide=()):
    n = 80
    for k in range(1, n):
        p = [a[i] + (b[i] - a[i]) * k / n for i in range(3)]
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
            if p["piece"] == piece:
                q = min((math.hypot(i * s - p["x"], j * s - p["z"]) for i in range(round(p["x"] / s) - 8, round(p["x"] / s) + 9) for j in range(round(p["z"] / s) - 8, round(p["z"] / s) + 9) if (i, j) in seen), default=9)
                if q > (.75 if p["id"] == "naama_bundle" else .55): bad.append(f"{p['id']} is {q:.2f} m from where she can stand")
        out = [c for c in seen if c[0] * s < -31.5 or c[0] * s > 61 or c[1] * s < -44.5 or c[1] * s > 24]; print(f"{piece}: {len(seen)*s*s:.0f} m2 to walk, out of the world: {len(out)}"); bad += ["she gets out"] if out else []
    at = {p["id"]: p for p in SP}
    for c in CAMS:
        for up, k in ((False, c), (True, c["up"])):
            for sp in c["sees"]:
                for y in (.45, 1.0): 
                    p = (at[sp]["x"], y, at[sp]["z"]); hit = clear(k["from"], p, c.get("hide", ())); fx, fy, dz = frame(k, p, .46 if up else 2.16, up)
                    if hit: bad.append(f"{c['id']}{' upright' if up else ''}: {hit} hides {sp} at {y}")
                    if abs(fx) > .92 or abs(fy) > .95: bad.append(f"{c['id']}{' upright' if up else ''}: {sp} at {y} is out of the picture ({fx:.2f}, {fy:.2f})")
            if any(b["piece"] == "row" and not any(b["id"].startswith(t) for t in c.get("hide", ())) and b["kind"] in ("house", "wall", "prop", "stair") and b["y"] < k["from"][1] < b["y"] + b["h"] and inside(k["from"][0], k["from"][2], corners(b, .12)) for b in BL): bad.append(f"{c['id']} stands in a wall")
    print("\n".join(bad) or "every spot reached, every camera sees what it must, on its side and upright")
    json.dump(dict(about="Chapter 1, the row, as boxes. Metres; x east, z south, y up, flat ground 0; turn 0 = front looks south. kind ground = lies on the floor or in a wall, not a solid; door: shut or open; stair: solid at the foot, only drawn. Made by 1-egypt/plan.py.", pieces=PIECES, blocks=BL, spots=SP, cams=CAMS), open(os.path.join(HERE, "..", "ch1-graybox.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(BL), "blocks", len(SP), "spots")
