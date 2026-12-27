"""The light studies: python3 light.py <outdir> [which] [width] [samples] (bpy). The table's boxes with ceilings, plaster and plain clothed figures, the table's own cameras, sun and moon from sun.py. They show place, light and cloth, NOT the finished look."""
import bpy, math, sys, os, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sun as S
from mathutils import Vector, noise
G = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ch1-graybox.json"))); CAM = {c["id"]: c for c in G["cams"]}; AT = {s["id"]: s for s in G["spots"]}
OUT = sys.argv[1]; ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else []; W = int(sys.argv[3]) if len(sys.argv) > 3 else 1280; N = int(sys.argv[4]) if len(sys.argv) > 4 else 40
lin = lambda h: [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]
V = lambda x, y, z: Vector((x, -z, y))
MATS = {}
def mat(h, rough=.95, bump=0, scale=6, var=.12, glow=0):
    k = (h, bump, glow, scale)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new("m"); m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = rough; c = lin(h); b.inputs["Base Color"].default_value = c + [1]; b.inputs["Specular IOR Level"].default_value = .15
    if glow: b.inputs["Emission Color"].default_value = c + [1]; b.inputs["Emission Strength"].default_value = glow
    if bump:
        g = t.nodes.new("ShaderNodeNewGeometry"); n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 6; t.links.new(g.outputs["Position"], n.inputs["Vector"]); r = t.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
        r.color_ramp.elements[0].color = [x * (1 - var * 2) for x in c] + [1]; r.color_ramp.elements[1].color = [min(1, x * (1 + var)) for x in c] + [1]; t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs["Base Color"]); q = t.nodes.new("ShaderNodeBump"); q.inputs["Strength"].default_value = bump; q.inputs["Distance"].default_value = .03; t.links.new(n.outputs[0], q.inputs["Height"]); t.links.new(q.outputs[0], b.inputs["Normal"])
    MATS[k] = m; return m
def mesh(v, f, m, smooth=False):
    d = bpy.data.meshes.new("d"); d.from_pydata([tuple(p) for p in v], [], f); d.materials.append(m); d.update()
    if smooth: d.polygons.foreach_set("use_smooth", [True] * len(d.polygons))
    o = bpy.data.objects.new("o", d); bpy.context.scene.collection.objects.link(o); return o
def box(x, z, w, d, h, y=0, turn=0, m=None, soft=.015):
    r = math.radians(turn); e, n = (math.cos(r), -math.sin(r)), (math.sin(r), math.cos(r))
    v = [V(x + p * w / 2 * e[0] + q * d / 2 * n[0], y + k * h, z + p * w / 2 * e[1] + q * d / 2 * n[1]) for k in (0, 1) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    o = mesh(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m); 
    if soft and min(w, d, h) > .05: b = o.modifiers.new("b", "BEVEL"); b.width = soft; b.segments = 2
    return o
def lathe(x, y, z, prof, m, sx=1, sz=1, turn=0, folds=0, n=48, lean=(0, 0)):
    r = math.radians(turn); v = []; H = prof[-1][1] or 1
    for R, h in prof:
        for i in range(n):
            a = i / n * math.tau; q = R * (1 + folds * (1 - h / H) * (math.sin(a * 9 + h * 2) * .6 + math.sin(a * 5 + 1) * .6)); p, s = math.cos(a) * q * sx + lean[0] * h, math.sin(a) * q * sz + lean[1] * h; v.append(V(x + p * math.cos(r) + s * math.sin(r), y + h, z - p * math.sin(r) + s * math.cos(r)))
    k = len(prof); return mesh(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k - 1) for i in range(n)] + [tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))], m, True)
def tube(pts, r0, r1, m, n=14):
    v, f = [], []; pts = [V(*p) for p in pts]
    for j, p in enumerate(pts):
        t = (pts[min(j + 1, len(pts) - 1)] - pts[max(j - 1, 0)]).normalized(); a = t.orthogonal().normalized(); b = t.cross(a); r = r0 + (r1 - r0) * j / (len(pts) - 1)
        v += [p + (a * math.cos(i / n * math.tau) + b * math.sin(i / n * math.tau)) * r for i in range(n)]
    for j in range(len(pts) - 1): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    return mesh(v, f + [tuple(range(n))[::-1], tuple(range(len(v) - n, len(v)))], m, True)
def ball(x, y, z, r, m, sy=1.0): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=V(x, y, z), segments=32, ring_count=20); o = bpy.context.object; o.scale = (1, 1, sy); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
SKIN = {"a": "#8a5a3c", "b": "#a87550", "c": "#6e452e", "d": "#96654a"}; HAIR = mat("#1c1613", .8); GRAYHAIR = mat("#8d8780", .8)
def person(x, z, face, h=1.62, cloth="#cbbf9f", skin="b", head="hair", pose="stand", hands=None, shawl=None, staff=False, long=True, y=0, belt="#8a6a44", shoes=True, cap=None):
    """A plain clothed figure. face: 0 = looks south, 90 = east. hands: two points in the world, or None (they hang down)."""
    s = h / 1.65; r = math.radians(face); F, R = (math.sin(r), math.cos(r)), (math.cos(r), -math.sin(r)); at = lambda f, w, u: (x + F[0] * f * s + R[0] * w * s, y + u * s, z + F[1] * f * s + R[1] * w * s); C, K = mat(cloth, bump=.25, scale=30, var=.05), mat(SKIN[skin], .7)
    if pose == "stand": top = 0; hem = .06 if long else .46; P = [(.24 if long else .23, hem), (.215, .5 if long else .6), (.175, .9), (.15, 1.0), (.17, 1.12), (.195, 1.3), (.15, 1.4), (.06, 1.45)]
    else: top = -.62 if pose == "sit" else -.42; P = [(.36, 0), (.35, .12), (.27, .25), (.19, .42), (.165, .52), (.185, .78 + (.0 if pose == "sit" else .2) - .0), (.14, 1.4 + top), (.06, 1.45 + top)]
    if pose == "stand": P = [(a, b - hem) for a, b in P]
    lathe(*at(0, 0, P and (hem if pose == "stand" else 0)), [(a * s, b * s) for a, b in P], C, 1.12, .8, face, .055)
    if pose == "stand":
        lathe(*at(0, 0, .97), [(.158 * s, 0), (.163 * s, .03 * s), (.158 * s, .06 * s)], mat(belt), 1.12, .8, face)
        for w in (-.09, .09):
            if not long: tube([at(0, w, .5), at(.01, w, .28), at(0, w, .06)], .055 * s, .04 * s, K)
            q = at(.06, w, .035); o = ball(*q, .05 * s, K, .7); o.scale = (1, 2.1, .7); o.rotation_euler = (0, 0, r); shoes and box(q[0], q[2], .1 * s, .26 * s, .018, y + .001, face, mat("#a58c58"))
    if pose == "sit":      # the knees drawn up under the dress
        k = at(.3, 0, 0); lathe(k[0], y, k[2], [(.24 * s, 0), (.25 * s, .12 * s), (.2 * s, .34 * s), (.08 * s, .44 * s)], C, 1.0, 1.15, face, .05)
        for w in (-.09, .09): o = ball(*at(.6, w, .045), .05 * s, K, .7); o.scale = (1, 2.1, .7); o.rotation_euler = (0, 0, r)
    H = at(.02, 0, 1.55 + top); tube([at(0, 0, 1.38 + top), at(.01, 0, 1.48 + top)], .055 * s, .05 * s, K); ball(*H, .105 * s, K, 1.2); ball(*at(.125, 0, 1.54 + top), .018 * s, K)
    if head == "scarf": o = ball(*at(-.012, 0, 1.575 + top), .116 * s, mat("#c9b98f", bump=.25, scale=30, var=.05), 1.16); lathe(*at(-.075, 0, 1.3 + top), [(.13 * s, 0), (.125 * s, .12 * s), (.1 * s, .25 * s)], mat("#c9b98f", bump=.25, scale=30, var=.05), 1, .62, face, .08)
    else:
        m = GRAYHAIR if head == "gray" else HAIR; ball(*at(-.022, 0, 1.585 + top), .112 * s, m, 1.12)
        if head == "long": lathe(*at(-.075, 0, 1.22 + top), [(.075 * s, 0), (.1 * s, .15 * s), (.1 * s, .33 * s)], m, 1, .6, face)
        if cap:
            E = mat("#cdbf98" if cap != "band" else "#b9a87e", bump=.25, scale=30, var=.05); ball(*at(.004, 0, 1.628 + top), .124 * s, E, .92)
            if cap == "wound":
                for k, (t, q) in enumerate(((.10, 0), (-.08, .022), (.03, .044))): tube([at(.004 + math.cos(a * math.tau / 20) * .118, math.sin(a * math.tau / 20) * .116, 1.612 + q + top + t * .12 * math.cos(a * math.tau / 20 + k)) for a in range(21)], .021 * s, .021 * s, E, 8)
                tube([at(-.13, .04, 1.6 + top), at(-.16, .05, 1.52 + top), at(-.15, .055, 1.42 + top)], .022 * s, .014 * s, E, 8)
            if cap == "band": tube([at(.004 + math.cos(a * math.tau / 20) * .123, math.sin(a * math.tau / 20) * .121, 1.608 + top + .01 * math.cos(a * math.tau / 20)) for a in range(21)], .013 * s, .013 * s, mat("#7d6742"), 8)
        if head == "gray": ball(*at(.05, 0, 1.475 + top), .062 * s, m, .9)
    for i, w in enumerate((-1, 1)):
        sh = at(0, w * .19, 1.33 + top); ha = hands[i] if hands and hands[i] else at(.08, w * .27, .8 + (top if pose == "stand" else top + .28)); el = [(sh[k] + ha[k]) / 2 + (R[0] * w * .07, -.1, R[1] * w * .07)[k] * s for k in range(3)]; tube([sh, [(sh[k] * .5 + el[k] * .5) + (0, .0, 0)[k] for k in range(3)], el], .085 * s, .095 * s, C); tube([el, [(el[k] + ha[k]) / 2 for k in range(3)], ha], .042 * s, .032 * s, K); ball(*ha, .043 * s, K, 1.1)
        if staff and w == 1: tube([(ha[0], y, ha[2]), (ha[0] + .01, y + .7, ha[2]), (ha[0], y + 1.45 * min(1, s * 1.05), ha[2])], .016, .013, mat("#6b4c2e"))
    if shawl: lathe(*at(0, 0, 1.08 + top), [(.27 * s, 0), (.25 * s, .13 * s), (.17 * s, .3 * s), (.085 * s, .36 * s)], mat(shawl, bump=.25, scale=30, var=.05), 1.15, .85, face, .1)
def lamp(x, y, z, e, c="#ff9d45"):
    lathe(x, y, z, [(.03, 0), (.06, .03), (.065, .04)], mat("#9c5a38")); o = ball(x, y + .065, z, .012, mat("#ffc56b", glow=60), 2); o.visible_shadow = False; l = bpy.data.lights.new("l", "POINT"); l.energy = e; l.color = lin(c); l.shadow_soft_size = .03; q = bpy.data.objects.new("l", l); q.location = V(x, y + .12, z); bpy.context.scene.collection.objects.link(q)
def lamb(x, z, face=270):
    r = math.radians(face); F, R = (math.sin(r), math.cos(r)), (math.cos(r), -math.sin(r)); at = lambda f, w, u: (x + F[0] * f + R[0] * w, u, z + F[1] * f + R[1] * w); w = mat("#ddd3bd", bump=1, scale=45, var=.06)
    o = ball(*at(0, 0, .4), .15, w); o.scale = (1, 1.75, .95); o.rotation_euler = (0, 0, r); tube([at(.2, 0, .45), at(.29, 0, .57)], .075, .055, w); o = ball(*at(.35, 0, .6), .062, w); o.scale = (.9, 1.5, .9); o.rotation_euler = (0, 0, r)
    for f in (-.17, .17):
        for q in (-.07, .07): tube([at(f, q, .34), at(f + .01, q, .18), at(f, q, 0)], .034, .022, w)
    for q in (-1, 1): tube([at(.31, q * .04, .64), at(.28, q * .12, .62)], .022, .012, w)
def world(shut, sets, straw, keep):
    WALL, FLOOR, WOOD = mat("#a88a63", bump=.55, scale=3.2, var=.09), mat("#a08458", bump=.5, scale=2.2, var=.12), mat("#6b4a2f", bump=.4, scale=9, var=.2); OUTW = WALL
    box(0, -5, 400, 400, .5, -.5, 0, FLOOR, 0)
    for b in G["blocks"]:
        if b["piece"] != "row" or b["kind"] == "stair" or b["id"].startswith(keep): continue
        i = b["id"]; m = WALL if b["kind"] in ("wall", "house") else {"strip": mat("#4b3c2d", bump=.8, scale=5), "fig": WOOD}.get(i, WOOD if b["kind"] == "door" or "chest" in i else mat("#c9ad6a", bump=.7, scale=40, var=.2) if "straw" in i or "heap" in i or "basket" in i else mat("#b89c68", bump=.6, scale=50, var=.12) if "mat" in i or "bundle" in i else mat("#8f8778", bump=.4) if "quern" in i else WALL)
        if i.startswith("patch"): o = lathe(0, 0, 0, [(.29, 0), (.285, .012), (.2, .02)], mat("#6f5439", bump=.7, scale=5)); s_ = -1 if i.endswith("a") else 1; o.rotation_euler = (0, math.radians(90) * s_, 0); o.location = V(s_ * .088, .37, b["z"]); continue
        if i.endswith("nail"): continue
        if i.endswith("lambstraw"): lathe(b["x"], 0, b["z"], [(.5, 0), (.44, .05), (.34, .09), (.24, .05), (.1, .02), (.01, .02)], mat("#c9ad6a", bump=1, scale=45, var=.25), 1, .92, 0, .05); continue
        if i.endswith(("bowl", "dish")): k = b["w"] / .8; lathe(b["x"], 0, b["z"], [(.2 * k, 0), (.36 * k, .14 * k), (.4 * k, .22 * k), (.37 * k, .22 * k), (.3 * k, .08 * k), (.01, .06 * k)], mat("#7d5533", bump=.3, scale=12), 1, .72); continue
        if i.endswith("jar") or i == "zir": lathe(b["x"], 0, b["z"], [(.1, 0), (.22, .2), (.25, .42), (.17, .6), (.1, .66), (.13, .72)], mat("#9c5f3e", bump=.3)); continue
        if i.endswith("hearth"):
            lathe(b["x"], 0, b["z"], [(.33, 0), (.31, .07), (.26, .075), (.22, .02), (.01, .015)], mat("#6b4a35", bump=.5)); [box(b["x"] + q, b["z"] + w, .2, .17, .05, .02, t, mat("#4e4740", bump=.4)) for q, w, t in ((-.08, .04, 12), (.1, -.05, 40))]; continue
        if b["kind"] == "house" or "THE_WALL" in i or b["kind"] == "wall": box(b["x"], b["z"] - (.01 if i == "THE_WALL_f" else 0), b["w"], b["d"] - (.02 if i == "THE_WALL_f" else .03 if i.startswith("w_") else 0), b["h"], b["y"], b["turn"], m, 0); continue
        if b["kind"] == "door" and i.split("_")[0] in ("atara", "meryt"):
            if i.endswith("shutter"): continue
            if i == "atara_door" and shut: continue
            hx = b["x"] + (-.66 if i.startswith("atara") else .66); inn = -1 if i.endswith("door") else 1; box(hx, b["z"] + inn * .62, .05, 1.2, b["h"] - .04, .04, 0, WOOD); continue
        box(b["x"], b["z"], b["w"], b["d"], b["h"], b["y"], b["turn"], m)
    for x0 in (-4.27, 4.27):
        for k in range(11): box(x0, -3.55 - k * .27, .75, .27, .23 * (k + 1), 0, 0, WALL)
    for s in sets:
        for q in G["sets"][s]["parts"]:
            if s == "dog" or q["id"] == "lamp": continue
            if s.startswith("marks"):      # brushed: narrow strokes side by side, dry at the end
                ver = q["h"] > .2; random.seed(q["id"] + s)
                for k in range(7):
                    t = (k - 3) / 7; L = 1 - random.random() * .35; box(q["x"] + (t * q["w"] * 1.1 if ver and q["w"] > .02 else 0), q["z"] + (t * q["d"] * 1.1 if ver and q["w"] < .02 else 0), q["w"] / 8 if ver and q["w"] > .02 else q["w"] * (1 if ver else L), q["d"] / 8 if ver and q["w"] < .02 else q["d"], q["h"] * L if ver else q["h"] / 8, q["y"] + (0 if ver else (t + .5) * q["h"]), 0, mat("#64180d", .9), 0)
                continue
            if q["id"] == "bread":
                for k, (a, c) in enumerate(((0, 0), (.05, .03), (-.03, .05))): lathe(q["x"] + a, q["y"] + k * .012, q["z"] + c, [(.13, 0), (.135, .008), (.12, .014)], mat("#b98f5a", bump=.8, scale=28, var=.35))
                continue
            if q["id"] == "leaves":
                random.seed(3)
                for k in range(16): box(q["x"] + random.uniform(-.09, .09), q["z"] + random.uniform(-.06, .06), .1, .03, .006, q["y"] + .004 * k, random.uniform(0, 180), mat("#4f6b32"), 0)
                continue
            box(q["x"], q["z"], q["w"], q["d"], q["h"], q["y"], 0, mat(q["color"], bump=.5, scale=14, var=.15))
    for x0 in (-4.8, 0):
        for k in range(12): tube([(x0 + .1, 2.36, -.7 - k * .6), (x0 + 2.4, 2.35, -.7 - k * .6 + .03), (x0 + 4.7, 2.36, -.7 - k * .6)], .06, .055, WOOD)
        for k in range(150): z = -.38 - k * .0475; box(x0 + 2.4, z, 4.6, .035, .03, 2.42 + .01 * (k % 3), 0, mat("#8f7a4c", bump=.3, scale=20), 0)
        box(x0 + 2.4, -3.9, 4.7, 7.7, .08, 2.46, 0, WALL)
    random.seed(7); v, f = [], []
    def bit(x, z, L, up, y0=.004):
        a = random.uniform(0, math.tau); dx, dz = math.cos(a) * L, math.sin(a) * L; n = len(v); v.extend([V(x - dz * .02 / L * .3, y0, z + dx * .02 / L * .3), V(x + dz * .02 / L * .3, y0, z - dx * .02 / L * .3), V(x + dx, y0 + up, z + dz)]); f.append((n, n + 1, n + 2))
    for _ in range(straw): bit(random.uniform(-26, 18), random.uniform(-40, -10.5), random.uniform(.12, .45), random.choice((0, .02, .05, .25)))
    for _ in range(500): bit(random.uniform(-4.5, -.2), random.uniform(-7.3, -.4), random.uniform(.03, .11), .008)
    for _ in range(420): a, d = random.uniform(0, math.tau), random.gauss(.37, .06); bit(-3.2 + math.cos(a) * d, -4.4 + math.sin(a) * d * .92, random.uniform(.1, .22), random.uniform(.0, .05), .07)
    mesh(v, f, mat("#cfae62"))
AD, PZ = -3.4, -3.6
def p(id, **k): s = AT[id]; k.setdefault("face", s["facing"]); f = k.pop("face"); person(s["x"], s["z"], f, **k)
AT_ = dict(cloth="#b09c70", skin="b", head="scarf"); CH = dict(h=1.76, cloth="#97845f", skin="a", long=False, cap="wound"); GR = dict(h=1.6, cloth="#a3936f", skin="d", head="gray", shawl="#a99a7c", cap="sewn"); HA = dict(h=1.14, cloth="#bfa569", skin="b", head="long"); ME = dict(h=1.6, cloth="#a19272", skin="a", head="long", shawl="#a3977d"); SE = dict(h=1.36, cloth="#a8966a", skin="d", long=False)
def straw():
    p("straw1", shoes=False, face=290, **AT_, hands=[(-9.85, 1.0, -17.2), (-9.85, 1.1, -16.75)]); random.seed(1); m = mat("#d0b064")
    for k in range(110): a, b = random.gauss(0, .06), random.gauss(0, .06); c = random.uniform(-.12, .12); tube([(-9.85 + a * 1.8, 1.02 + b * 1.8 + c, -17.75 + random.uniform(-.12, .12)), (-9.85 + a, 1.12 + b, -17.0), (-9.85 + a * 2, 1.12 + b * 2.2 + c, -16.25 + random.uniform(-.15, .15))], .004, .003, m, 4)
    p("woman", shoes=False, h=1.6, cloth="#8d7c5a", skin="c", head="long", shawl="#75674c")
def ear():
    p("ear", pose="sit", **AT_, face=70, hands=[(-.12, .62, -3.75), None]); p("grandpa_ear", pose="sit", **GR, face=60); lamb(-1.95, -.95, 100)
def door(): p("door_chanan", shoes=False, **CH, hands=[None, (AD + .3, 1.83, -.3)]); hy = mat("#5f6b3c"); [tube([(AD + .3, 1.8, -.3), (AD + .3 + .03 * math.sin(k * 2.4), 1.96, -.31 + .02 * math.cos(k * 2.4))], .003, .006, hy, 5) for k in range(12)]; p("door_hadas", shoes=False, **HA)
def meal():
    b = mat("#b98f5a", bump=.8, scale=28, var=.35)
    for id, k in (("meal1", CH), ("meal2", AT_), ("meal3", HA), ("meal4", GR), ("meal5", dict(h=1.58, cloth="#b3a484", skin="c", head="scarf")), ("meal6", dict(h=1.7, cloth="#bfae88", skin="b", long=False, cap="band"))):
        s = AT[id]; r = math.radians(s["facing"]); q = k.get("h", 1.62) / 1.65; w = -.12 if id != "meal3" else -.1; h = (s["x"] + math.sin(r) * .3 * q + math.cos(r) * w * q, 1.12 * q, s["z"] + math.cos(r) * .3 * q - math.sin(r) * w * q); st = (s["x"] + math.sin(r) * .16 + math.cos(r) * .32 * q, 1.0 * q, s["z"] + math.cos(r) * .16 - math.sin(r) * .32 * q); p(id, **k, shoes=k is not GR, staff=True, hands=[h, st]); box(h[0], h[2], .07, .05, .02, h[1] + .03, 20, b)
    lamp(-1.86, .25, -2.85, 26)
def night(): p("night_grandpa", pose="sit", **GR, hands=[None, (-.8, .42, -4.2)]); p("night_atara", pose="sit", **AT_); lathe(-1.25, 0, -2.75, [(.2, 0), (.36, .14), (.4, .22), (.37, .22), (.3, .08), (.01, .06)], mat("#7d5533", bump=.3, scale=12), 1, .72); lathe(-1.25, .07, -2.75, [(.24, 0), (.26, .08), (.14, .15), (.02, .17)], mat("#c9b98f"), 1.1, .6); ball(-1.0, .24, -2.75, .075, mat(SKIN["b"])); ball(-.985, .252, -2.75, .076, mat("#cdbf98")); ball(-.81, .43, -4.2, .024, mat("#e9e4d6")); lamp(-1.0, .0, -3.45, 7)
def basket():
    p("out_meryt", **ME, hands=[(2.42, 1.0, 1.25), (2.72, 1.0, 1.25)]); lathe(2.57, .98, 1.28, [(.15, 0), (.21, .12), (.23, .2), (.2, .2), (.13, .04), (.01, .03)], mat("#b08f52", bump=.9, scale=60, var=.25)); p("basket_atara", **AT_, face=170, hands=[(2.2, 1.12, 1.6), (2.5, 1.1, 1.68)]); lathe(2.33, 1.12, 1.66, [(.12, 0), (.2, .09), (.22, .14), (.12, .19), (.02, .21)], mat("#8a6a44")); p("dark_sits", pose="sit", h=1.7, cloth="#8d8168", skin="a", face=30)
def road():
    for x, z, k in ((17.2, 7.9, CH), (16.6, 9.3, GR), (18.3, 8.1, HA), (19.3, 10.6, dict(h=1.6, cloth="#b3a484", skin="c", head="scarf")), (20.6, 10.2, dict(h=1.72, cloth="#c4b48e", skin="a", long=False, cap="sewn")), (21.6, 12.6, dict(h=1.55, cloth="#a99a7c", skin="d", head="scarf", shawl="#93866c")), (22.6, 12.4, dict(SE, cap="sewn")), (23.4, 14.2, dict(h=1.7, cloth="#bfae88", skin="b", long=False, cap="band")), (25.2, 14.6, dict(h=1.6, cloth="#c4b48e", skin="c", head="scarf"))): person(x, z, 125, **k, staff=k is not HA)
    for i, k in enumerate((ME, dict(h=1.7, cloth="#a3977d", skin="c", long=False), dict(h=1.62, cloth="#97896c", skin="d", head="long", shawl="#83765c"))): p("far_" + "abc"[i], **k)
    for i in "de": p("far_" + i, h=1.65, cloth="#9f9175", skin="a", head="long", shawl="#8b7e63")
# name: camera, sets, door shut, hidden, (kind, sun time), sun power, colour, sky (top, horizon, power), exposure, people
M = {"1-first-sun": ("straw", ["frames"], 0, (), ("sun", 6.15), 3.6, "#ffb46a", ("#7f97b0", "#f0c08a", .55), .35, straw, 26000),
     "2-the-wall-at-noon": ("ear", ["frames"], 0, ("a_bundle",), ("sun", 12.0), 6, "#fff0d2", ("#86a6bd", "#e9e2cd", 1.5), 4.0, ear, 0),
     "3-the-door": ("door_in", ["frames", "marks_in"], 0, (), ("sun", 17.1), 3, "#ff9a55", ("#8c6f82", "#e67a45", 1.0), 2.1, door, 0),
     "4-the-meal": ("meal", ["frames", "meal", "night", "marks_in"], 1, ("a_mats",), ("moon", 19.5), .12, "#b9c9ea", ("#0c1226", "#1f2b48", .1), 2.4, meal, 0),
     "5-the-patch": ("night", ["frames", "night"], 1, ("a_bowl",), ("moon", 22), .2, "#b9c9ea", ("#2a3a66", "#3a4c78", .5), 2.0, night, 0),
     "6-the-basket": ("basket", ["frames"], 0, (), ("sun", 11.0), 4.2, "#fff0d2", ("#7d9fb8", "#dfe0d2", .7), 0, basket, 0),
     "7-the-road": ("road", ["frames"], 0, (), ("sun", 12.0), 4.2, "#fff0d2", ("#7d9fb8", "#dfe0d2", .7), 0, road, 4000)}
for n, (cam, sets, shut, hide, (body, t), pw, col, (top, hor, sky), ex, people, nstraw) in M.items():
    if ONLY and not any(o in n for o in ONLY): continue
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); HAIR, GRAYHAIR = mat("#1c1613", .8), mat("#8d8780", .8); sc = bpy.context.scene; world(shut, sets, nstraw, ("---",) + hide); people()
    if n[0] == "3": l = bpy.data.lights.new("h", "POINT"); l.energy = 45; l.color = lin("#ff9d45"); l.shadow_soft_size = .15; q = bpy.data.objects.new("h", l); q.location = V(-1.35, .6, -4.9); sc.collection.objects.link(q)
    alt, az = getattr(S, body)(t); L = bpy.data.lights.new("s", "SUN"); L.energy = pw; L.color = lin(col); L.angle = .01; o = bpy.data.objects.new("s", L); sc.collection.objects.link(o); o.rotation_euler = (math.radians(90 - alt), 0, math.radians(180 - az))
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs["Strength"].default_value = sky; g = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); r = nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(g.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], r.inputs[0]); nt.links.new(r.outputs[0], bg.inputs[0]); r.color_ramp.elements[0].color = lin(hor) + [1]; r.color_ramp.elements[1].position = .45; r.color_ramp.elements[1].color = lin(top) + [1]
    C = CAM[cam]; c = bpy.data.cameras.new("c"); c.sensor_fit = "VERTICAL"; c.angle = math.radians(C["fov"] * 1.12); c.clip_start = .05; co = bpy.data.objects.new("c", c); sc.collection.objects.link(co); co.location = V(*C["from"]); sc.camera = co; co.rotation_euler = (V(*C["at"]) - V(*C["from"])).to_track_quat("-Z", "Y").to_euler()
    sc.render.engine = "CYCLES"; sc.cycles.samples = N; sc.cycles.max_bounces = 7; sc.cycles.use_denoising = True; sc.view_settings.view_transform = "AgX"; sc.view_settings.exposure = ex; sc.render.resolution_x = W; sc.render.resolution_y = W * 9 // 16; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 86; sc.render.filepath = os.path.join(OUT, f"light-{n}.jpg"); bpy.ops.render.render(write_still=True); print("done", n, f"{body} alt {alt:.0f} az {az:.0f}", flush=True)
