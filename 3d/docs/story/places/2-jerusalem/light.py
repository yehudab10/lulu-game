"""The light studies of chapter 2: python3 light.py <outdir> [which] [width] [samples] (bpy). The gray box with ceilings, plaster and plain clothed figures, its own cameras, sun and moon from sky.py. Place, light and cloth, NOT the finished look. Figures and boxes come from Egypt's light.py. The hill isn't in any of them: for the roof see view.md."""
import os, sys, math, random, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "1-egypt")]
SRC = open(os.path.join(HERE, "..", "1-egypt", "light.py")).read().split("def world(")[0].replace('"..", "ch1-graybox.json"', '"..", "ch2-graybox.json"'); exec(compile(SRC, "egypt-light", "exec"))
import sky
SKIN.update(a="#a87550", b="#b98862", c="#8f6243", d="#74503a")
GRID = next(b for b in [G["pieces"]["way"]] if b)["ground"] if isinstance(G["pieces"], dict) else next(p for p in G["pieces"] if p["id"] == "way")["ground"]
def gy(x, z): i, j = (x - GRID["x0"]) / GRID["step"], (z - GRID["z0"]) / GRID["step"]; a, b = int(i), int(j); u, v = i - a, j - b; y = GRID["y"]; return (y[b][a] * (1 - u) + y[b][a + 1] * u) * (1 - v) + (y[b + 1][a] * (1 - u) + y[b + 1][a + 1] * u) * v
def point(x, y, z, e, c="#ff9d45", size=.1): l = bpy.data.lights.new("l", "POINT"); l.energy = e; l.color = lin(c); l.shadow_soft_size = size; q = bpy.data.objects.new("l", l); q.location = V(x, y, z); bpy.context.scene.collection.objects.link(q)
def world(piece, sets=(), hide=("---",)):
    STONE, PLASTER, FLOOR, WOOD, CLAY = mat("#b5a27f", bump=.6, scale=2.6, var=.1), mat("#c9bb9c", bump=.35, scale=4, var=.07), mat("#94815f", bump=.5, scale=2.4, var=.12), mat("#6b4a2f", bump=.4, scale=9, var=.2), mat("#9a5a3a", bump=.3)
    if piece == "way":
        n, m, s = len(GRID["y"][0]), len(GRID["y"]), GRID["step"]; mesh([V(GRID["x0"] + i * s, GRID["y"][j][i], GRID["z0"] + j * s) for j in range(m) for i in range(n)], [(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for j in range(m - 1) for i in range(n - 1)], FLOOR)
        for x in range(-8, 44): box(x + .1, 12, .18, 3.6, .06, gy(x + .1, 12) - .005, 0, STONE)      # the edges of the steps
    else: box(0, 0, 300, 300, .5, -.5, 0, FLOOR, 0)
    for b in G["blocks"]:
        i = b["id"]
        if b["piece"] != piece or i.startswith(tuple(hide)) or b["kind"] in ("keepout",): continue
        if i == "oven":
            lathe(b["x"], 0, b["z"], [(.52, 0), (.5, .3), (.4, .33), (.37, .3), (.4, .02)], CLAY); lathe(b["x"], .015, b["z"], [(.39, 0), (.3, .03), (.01, .04)], mat("#ff7a2a", glow=GLOW) if GLOW else mat("#2a2420")); continue
        if i == "cistern": lathe(b["x"], 0, b["z"], [(.6, 0), (.6, .66), (.55, .7), (.42, .7), (.4, .3), (.01, .3)], STONE); continue
        if i.startswith("sack"): lathe(b["x"], 0, b["z"], [(.27, 0), (.31, .18 * FULL), (.27, .42 * FULL), (.1, .52 * FULL), (.12, .6 * FULL)], mat("#a08a62", bump=.7, scale=30), 1, .85, 0, .1); continue
        if i == "mill": lathe(b["x"], 0, b["z"], [(.28, 0), (.3, .1), (.27, .2), (.05, .22)], mat("#5b564f", bump=.6)); continue
        if i == "stairs":
            for k in range(12): box(b["x"], b["z"] - b["d"] / 2 + (11.5 - k) * b["d"] / 12, b["w"], b["d"] / 12, .265 * (k + 1), 0, 0, STONE)
            continue
        if i in ("back_door", "door", "shutter"): continue
        m = WOOD if b["kind"] == "door" or i in ("table", "shimon_table", "counter", "ladder", "lid") else mat("#b89c68", bump=.6, scale=50) if i.startswith("mat") else mat("#5a4a38", bump=.8, scale=9) if i.startswith(("stump", "tree")) else PLASTER if i.startswith(("shop", "shimon", "c_")) else STONE
        if i.startswith("stump"): lathe(b["x"], b["y"], b["z"], [(.42, 0), (.3, .12), (.26, .4), (.01, .41)], m, 1, 1, 0, .12); continue
        box(b["x"], b["z"], b["w"], b["d"], b["h"], b["y"], b["turn"], m, 0 if b["kind"] in ("wall", "house") else .015)
    if piece == "home":
        for x0, x1, z0, z1, h in ((0, 7.4, -9.1, 0, 3.2), (1, 6.4, 3.6, 8.6, 3.0)):
            box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, .25, h, 0, STONE, 0)
            for k in range(int((z1 - z0) / .55)): tube([(x0 + .3, h - .07, z0 + .4 + k * .55), (x1 - .3, h - .07, z0 + .42 + k * .55)], .07, .06, WOOD)
    for s in sets:
        for q in G["sets"][s]["parts"]:
            if q["id"] in ("glow", "gap", "ray", "ceiling", "branches", "shelf"): continue
            if q["id"].startswith("hut"): box(q["x"], q["z"], q["w"], q["d"], .16, q["y"] + 1.75, 0, mat("#5f7040", bump=1, scale=14, var=.3), 0); [box(q["x"], q["z"] + e, q["w"], .05, 1.75, q["y"], 0, mat("#c2a468", bump=.7, scale=40)) for e in (-1.4, 1.4)]; continue
            if q["id"].startswith("loaf"): lathe(q["x"], q["y"], q["z"], [(.13, 0), (.15, .03), (.12, .06), (.02, .075)], mat("#b07a42", bump=.7, scale=26, var=.3)); continue
            if q["id"] == "salt": lathe(q["x"], q["y"], q["z"], [(.06, 0), (.1, .08), (.09, .08), (.05, .05), (.01, .06)], mat("#efebe0")); continue
            box(q["x"], q["z"], q["w"], q["d"], q["h"], q["y"], q.get("turn", 0), mat(q["color"], bump=.4, scale=14, var=.12))
def p(id, **k): s = AT[id]; k.setdefault("face", s["facing"]); f = k.pop("face"); person(s["x"], s["z"], f, y=s["y"], **k)
def q(x, z, face, **k): person(x, z, face, y=gy(x, z), **k)
SHAP = dict(h=1.25, cloth="#c08a4a", skin="b", head="long"); MOTHER = dict(h=1.58, cloth="#6f8a6a", skin="b", head="scarf"); FATHER = dict(h=1.78, cloth="#b9a784", skin="a", long=False, cap="wound"); MIRIAM = dict(h=1.28, cloth="#7f93a3", skin="a", head="long")
SHAP2 = dict(h=1.58, cloth="#83917a", skin="b", head="long"); MOTHER2 = dict(h=1.52, cloth="#b3a88e", skin="b", head="scarf", shawl="#75594d"); YOSE = dict(h=1.3, cloth="#a89a7c", skin="b"); MIRIAM2 = dict(h=1.6, cloth="#8493a0", skin="a", head="long"); ELAZAR = dict(h=1.78, cloth="#8f856f", skin="c", long=False); SHIMON = dict(h=1.66, cloth="#8c8474", skin="c", head="gray", long=False)
def oven():
    point(1.35, .5, -3.45, 13, "#ff9048", .25); p("bake_father", **FATHER, shoes=False, hands=[(1.3, .8, -2.95), (1.1, .95, -2.9)]); p("bake_her", **SHAP, shoes=False, face=262, hands=[(1.75, .72, -3.3), (1.72, .74, -3.5)]); lathe(1.62, .7, -3.4, [(.12, 0), (.14, .02), (.02, .05)], mat("#e2d2ac"))
    p("mother_table", **MOTHER, shoes=False, face=180, hands=[(3.85, .82, -2.7), (4.15, .82, -2.7)]); lathe(3.95, .74, -3.0, [(.3, 0), (.3, .04), (.2, .1), (.02, .12)], mat("#e6d9ba")); lamp(5.0, .95, -1.05, 16); point(3.2, 2.7, -1.2, 22, "#8fa3cc", .8)
def crowd():
    R = random.Random(5); cl = ["#b4714e", "#7f93a3", "#6f8a6a", "#c08a4a", "#d3c6a4", "#a0605a", "#cdbf9f", "#8d7f9a"]
    for k in range(34):
        x = -.5 + k * .72 + R.uniform(-.3, .3); w = R.random() < .5; z = 12 + R.uniform(-1.35, 1.35); kid = R.random() < .22
        q(x, z, 90 if R.random() < .62 else 270, h=R.uniform(1.05, 1.35) if kid else R.uniform(1.52, 1.76), cloth=R.choice(cl), skin=R.choice("abcd"), head="scarf" if w and not kid else "hair", long=w, shawl=R.choice([None, "#cdbf9f", "#7d5a4c"]) if not kid else None, cap="wound" if not w and not kid and R.random() < .5 else None)
        if k % 5 == 1: y = gy(x, z); g = mat("#5d7a3c", .8); tube([(x + .25, y + 1.0, z), (x + .27, y + 2.05, z + .04)], .018, .01, g, 6); [tube([(x + .27, y + 1.5 + a * .09, z), (x + .27 + .16 * math.cos(a * 2.4), y + 1.66 + a * .09, z + .16 * math.sin(a * 2.4))], .012, .004, g, 5) for a in range(6)]
def wall(full):
    if full:
        p("sieve_mother", pose="sit", **MOTHER); p("sieve_her", pose="sit", **SHAP, hands=[(9.62, .5, -4.0), (9.5, .5, -4.12)]); p("sieve_miriam", pose="sit", **MIRIAM, face=290); lathe(9.5, .4, -3.95, [(.2, 0), (.24, .02), (.24, .1), (.22, .1), (.2, .03), (.01, .035)], mat("#a98a58", bump=.8, scale=50)); lamp(8.95, 0, -4.35, 2.5)
        for k, (x, z) in enumerate(((10.9, -7.9), (10.3, -8.2))): person(x, z, 300, h=(1.6, 1.7)[k], cloth=("#8d7f9a", "#cdbf9f")[k], skin="cd"[k], head="scarf" if k == 0 else "hair", shawl="#7d5a4c")
    else: p("yard_yose", face=60, shoes=False, **YOSE); person(9.75, -5.35, 280, **SHAP2, shoes=False)
def line(): person(1.4, -1.5, 100, **SHAP2, shoes=False, hands=[(1.95, 1.0, -1.3), None])
def empty(): q(9.4, 13.2, 90, h=1.58, cloth="#83917a", skin="b", head="scarf", hands=[None, None]); q(19.5, 10.6, 200, h=1.6, cloth="#8a7f68", skin="c", pose="sit", head="gray")
def jar(): p("elazar_stone", **ELAZAR, cap="wound", pose="kneel", hands=[(.98, .36, -4.3), (.98, .4, -4.62)]); lathe(.84, 0, -4.44, [(.1, 0), (.16, .12), (.15, .24), (.09, .3), (.11, .33)], mat("#9c5f3e"))
def three(): p("cellar_shimon", **SHIMON, hands=[(2.45, .98, 1.3), None]); lamp(2.45, 1.0, 1.32, 6); p("cellar_miriam", pose="sit", **MIRIAM2); p("cellar_her", **SHAP2)
def field(): p("stand_her", **SHAP2, face=168, shawl="#75594d"); p("stand_yose", **YOSE, face=166)
# name: camera, piece, sets, hidden, (day, hour, body) or None, power, colour, sky (top, horizon, power), exposure, people, oven's glow, sacks full, an extra "sun" (alt, az, power, colour, softness)
GOLD = (13, 47, 2.6, "#ffa640", .10)
M = {"1-the-oven": ("oven", "home", ["always", "good"], (), (sky.SUKKOS, 5.2, "moon"), .05, "#b9c9ea", ("#1d2a4c", "#5a5f7c", .5), 1.7, oven, 3, 1, None),
     "2-the-street": ("crowd", "way", ["doors", "guests"], (), (sky.SUKKOS, 8.2, "sun"), 4, "#ffe2b4", ("#6f97bd", "#e8dcc2", 1.0), .75, crowd, 0, 1, None),
     "3-the-wall": ("wall", "home", ["always"], (), None, 0, "#ffffff", ("#0d1428", "#4b3a2c", .12), 2.3, lambda: wall(1), 0, 1, GOLD),
     "4-the-line": ("line", "home", ["always", "shut"], (), (sky.AV9 - 5, 11.0, "sun"), 5, "#fff2d8", ("#93a9b8", "#efe6d2", 2.6), 4.5, line, 0, .4, None),
     "5-nobody": ("crowd", "way", ["doors"], (), (sky.AV9 - 4, 17.0, "sun"), 3, "#f3cf9a", ("#a59f92", "#cfc0a0", .8), .6, empty, 0, 1, None),
     "6-the-jar": ("jar", "home", ["always"], (), None, 0, "#ffffff", ("#3a4a78", "#5a6690", 2.2), 5.6, jar, 0, .4, None),
     "7-three": ("three", "under", [], (), None, 0, "#ffffff", ("#000000", "#000000", 0), 2.2, three, 0, 1, None),
     "8-the-same-wall": ("wall", "home", ["always"], (), (sky.AV9, 19.7, "moon"), .03, "#b9c9ea", ("#0d1428", "#4b3a2c", .12), 2.3, lambda: wall(0), 0, .25, GOLD),
     "9-a-field": ("faces", "field", [], (), (sky.AV9, 29.3, "sun"), 1.1, "#ffc090", ("#7f90ac", "#dcb79c", .4), .7, field, 0, 1, (6, 345, 2.0, "#ff8a3c", .2))}
for n, (cam, piece, sets, hide, when, pw, col, (top, hor, sk), ex, people, GLOW, FULL, extra) in M.items():
    if ONLY and not any(o in n for o in ONLY): continue
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); HAIR, GRAYHAIR = mat("#231812", .8), mat("#8d8780", .8); sc = bpy.context.scene; world(piece, sets, ("---",) + hide); people(); info = ""
    def sun(alt, az, e, c, soft): L = bpy.data.lights.new("s", "SUN"); L.energy = e; L.color = lin(c); L.angle = soft; o = bpy.data.objects.new("s", L); sc.collection.objects.link(o); o.rotation_euler = (math.radians(90 - alt), 0, math.radians(180 - az))
    if when: alt, az, _ = sky.altaz(*when); info = f"{when[2]} alt {alt} az {az}"; sun(alt, az, pw, col, .01)
    if extra: sun(*extra)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs["Strength"].default_value = sk; g = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); r = nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(g.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], r.inputs[0]); nt.links.new(r.outputs[0], bg.inputs[0]); r.color_ramp.elements[0].color = lin(hor) + [1]; r.color_ramp.elements[1].position = .45; r.color_ramp.elements[1].color = lin(top) + [1]
    C = CAM[cam]; c = bpy.data.cameras.new("c"); c.sensor_fit = "VERTICAL"; c.angle = math.radians(C["fov"] * 1.12); c.clip_start = .05; co = bpy.data.objects.new("c", c); sc.collection.objects.link(co); co.location = V(*C["from"]); sc.camera = co; co.rotation_euler = (V(*C["at"]) - V(*C["from"])).to_track_quat("-Z", "Y").to_euler()
    sc.render.engine = "CYCLES"; sc.cycles.samples = N; sc.cycles.max_bounces = 7; sc.cycles.use_denoising = True; sc.view_settings.view_transform = "AgX"; sc.view_settings.exposure = ex; sc.render.resolution_x = W; sc.render.resolution_y = W * 9 // 16; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 86; sc.render.filepath = os.path.join(OUT, f"light-{n}.jpg"); bpy.ops.render.render(write_still=True); print("done", n, info, flush=True)
