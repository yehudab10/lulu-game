"""The single pictures of the atlas, each a little diorama modelled here and rendered with Cycles (no outside art).
   python pics.py <outdir> [names,…]      rooms: seen through the shop glass, drawn in ONE perspective the shader undoes
   (room box 6 x 2.4 m, 3.4 m deep, the eye 3.4 m in front: the back wall fills the middle half - material.js)."""
import sys, os, math, random
import bpy
from mathutils import Vector
OUT = sys.argv[1]; ONLY = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else None
W, H, D, EYE = 6.0, 2.4, 3.4, 3.4
R = random.Random(5)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 32; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4; sc.view_settings.view_transform = "Standard"; sc.render.film_transparent = True; sc.render.threads_mode = "AUTO"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; return sc
def world(c, k): n = bpy.context.scene.world.node_tree.nodes["Background"]; n.inputs[0].default_value = (*lin(c), 1); n.inputs[1].default_value = k
def lin(h): h = h.lstrip("#"); return tuple(((int(h[i:i+2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16) / 255 / 12.92 for i in (0, 2, 4))
MC = {}
def mat(c, rough=0.6, emit=0, holdout=False):
    k = (c, rough, emit, holdout)
    if k in MC:
        try: MC[k].name; return MC[k]
        except ReferenceError: pass
    m = bpy.data.materials.new(c); m.use_nodes = True; nt = m.node_tree
    if holdout:
        nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); h = nt.nodes.new("ShaderNodeHoldout"); nt.links.new(h.outputs[0], o.inputs[0])
    else:
        b = nt.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin(c), 1); b.inputs["Roughness"].default_value = rough
        if emit: b.inputs["Emission Color"].default_value = (*lin(c), 1); b.inputs["Emission Strength"].default_value = emit
    MC[k] = m; return m
def fin(o, c, bev=0.0, rot=None, smooth=False, **k):
    o.data.materials.append(mat(c, **k))
    if rot: o.rotation_euler = rot
    if bev: m = o.modifiers.new("b", "BEVEL"); m.width = bev; m.segments = 3; m.limit_method = "ANGLE"
    if smooth or bev:
        for p in o.data.polygons: p.use_smooth = True
        if bev: o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o
# (x across, y into the picture (away from the eye), z up)
def box(x, y, z, sx, sy, sz, c, bev=0.012, **k):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return fin(o, c, min(bev, sx * .3, sy * .3, sz * .3), **k)
def cyl(x, y, z, r, h, c, r2=None, seg=24, bev=0.008, **k):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z)); return fin(bpy.context.object, c, bev, **k)
def ball(x, y, z, r, c, s=(1, 1, 1), **k):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=r, location=(x, y, z)); o = bpy.context.object; o.scale = s; return fin(o, c, smooth=True, **k)
def light(x, y, z, e, size=1.0, c=(1, .86, .68), rot=(0, 0, 0)):
    d = bpy.data.lights.new("a", "AREA"); d.energy = e; d.size = size; d.color = c; o = bpy.data.objects.new("a", d); o.location = (x, y, z); o.rotation_euler = rot; bpy.context.collection.objects.link(o)
def cam_ortho(w, h, px, py, name):
    c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = max(w, h); o = bpy.data.objects.new("c", c); o.location = (0, -10, h / 2); o.rotation_euler = (math.pi / 2, 0, 0); shoot(o, px, py, name)
def shoot(o, px, py, name):
    sc = bpy.context.scene; bpy.context.collection.objects.link(o); sc.camera = o; sc.render.resolution_x = px; sc.render.resolution_y = py
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.render.filepath = os.path.join(OUT, name + ".png"); bpy.ops.render.render(write_still=True); print("drawn", name, flush=True)

WARM = ["#e4572e", "#f3a712", "#a8c686", "#669bbc", "#c1666b", "#f6e7cb", "#7b4b94", "#2a9d8f", "#ffd166", "#ef476f"]
def shelf(x, y, z0, w, n, fill, c="#a9774a", gap=0.42, d=0.32):
    box(x, y + d / 2 + .02, z0 + n * gap / 2, w, .03, n * gap, c)
    for s in (-1, 1): box(x + s * w / 2, y, z0 + n * gap / 2, .05, d, n * gap + .06, c)
    for i in range(n + 1): box(x, y, z0 + i * gap, w, d, .035, c)
    for i in range(n): fill(x, y, z0 + i * gap + .02, w, i)
def tins(x, y, z, w, i):
    u = -w / 2 + .1; c = R.choice(WARM); k = 0
    while u < w / 2 - .06:
        if k % 4 == 0: c = R.choice(WARM); h = .16 + R.random() * .14; t = R.random()
        if t < .5: cyl(x + u, y - .03, z + h / 2, .052, h, c)
        else: box(x + u, y - .03, z + h / 2, .10, .13, h, c)
        u += .125; k += 1
def shoes(x, y, z, w, i):
    u = -w / 2 + .16
    while u < w / 2 - .1:
        c = R.choice(["#5b3420", "#1f1c22", "#8c2f39", "#c08552", "#2b3a55"])
        for s in (-1, 1): ball(x + u + s * .045, y - .05, z + .05, .055, c, (.8, 2.1, .75)); cyl(x + u + s * .045, y + .03, z + .1, .035, .09, c)
        u += .27
def jars(x, y, z, w, i):
    u = -w / 2 + .13
    while u < w / 2 - .1:
        c = R.choice(["#7a9a3b", "#93a84a", "#5f7f2f", "#c94f3d", "#d9a441"]); cyl(x + u, y, z + .13, .085, .24, c, rough=.25); cyl(x + u, y, z + .275, .075, .05, R.choice(["#f2f2ee", "#c0392b", "#d4af37"])); u += .2
def shell(wall, floor, ceil="#f3ead9", back=None, tiles=None):
    back = back or wall
    box(0, D + .05, H / 2, W, .1, H, back, 0); box(0, D / 2, -.05, W, D, .1, floor, 0); box(0, D / 2, H + .05, W, D, .1, ceil, 0)
    for s in (-1, 1): box(s * (W / 2 + .05), D / 2, H / 2, .1, D, H, wall, 0)
    box(0, D - .02, .09, W, .04, .18, "#6b4a35")
    for i in range(1, 12):
        if tiles: box(-W / 2 + i * .5, D / 2, .002, .012, D, .004, tiles, 0)
    for i in range(1, 7):
        if tiles: box(0, i * .5, .002, W, .012, .004, tiles, 0)
def lamps(xs, y=1.6, c="#fff0cf", e=55):
    for x in xs: cyl(x, y, H - .17, .20, .16, "#c0392b" if c == "r" else "#2f4858", r2=.05); ball(x, y, H - .25, .08, "#fff3d6", emit=9); light(x, y, H - .3, e, .5)
    light(0, 1.0, H - .06, 70, 4.5)
def person(x, y, top, hair, apron=None, z0=0):
    cyl(x, y, z0 + .42, .17, .84, "#33384a", .16); cyl(x, y, z0 + 1.1, .22, .60, top, .15, bev=.04); ball(x, y, z0 + 1.56, .17, "#eab88f"); ball(x, y + .03, z0 + 1.62, .18, hair, (1, 1, .85))
    ball(x - .055, y - .16, z0 + 1.58, .02, "#20151a"); ball(x + .055, y - .16, z0 + 1.58, .02, "#20151a")
    if apron: box(x, y - .19, z0 + .95, .26, .06, .6, apron, .03)
    for s in (-1, 1): cyl(x + s * .25, y - .05, z0 + 1.08, .055, .52, top, rot=(-.35, -s * .18, 0))

def room0():      # the makolet: shelves to the ceiling, a counter, a register
    shell("#e8d3a8", "#b98b5e", tiles="#96683f"); shelf(-1.9, D - .22, .1, 1.9, 5, tins); shelf(.15, D - .22, .1, 1.9, 5, tins); shelf(2.15, D - .22, .1, 1.6, 5, tins)
    box(1.7, 1.5, .5, 1.9, .55, 1.0, "#2e7d5b", .03); box(1.7, 1.5, 1.02, 2.0, .62, .06, "#f1e3c6", .02); box(1.3, 1.45, 1.17, .3, .3, .24, "#404a5a", .03); person(2.05, 2.05, "#e4572e", "#5b3420", "#f6e7cb"); lamps([-1.6, 1.6])
def room1():      # shoes: racks, a bench, a big hanging boot
    shell("#7f9f94", "#8f6844", tiles="#6d4b2e"); shelf(-1.9, D - .22, .3, 2.0, 4, shoes, "#d9b382"); shelf(1.9, D - .22, .3, 2.0, 4, shoes, "#d9b382")
    box(0, D - .05, 1.5, .9, .05, 1.2, "#f2e2bf", .02); ball(0, D - .12, 1.35, .22, "#8c2f39", (.7, .4, 1)); ball(.12, D - .14, 1.18, .16, "#8c2f39", (1.7, .4, .6)); box(0, 1.6, .42, 1.6, .45, .1, "#c1444f", .04); [cyl(x, 1.6, .2, .04, .4, "#5a4636") for x in (-.65, .65)]
    person(-1.0, 2.3, "#3f6f8f", "#d8d3cb", "#6d4b2e"); lamps([-1.6, 1.6])
def room2():      # balloons
    shell("#f7c6c7", "#e9d8c4", back="#ffe3b8", tiles="#d8bfa2")
    for i in range(46): c = R.choice(["#ef476f", "#ffd166", "#06a77d", "#3a86c8", "#8f5bd6", "#ff8c42", "#ffffff"]); x = R.uniform(-2.7, 2.7); y = R.uniform(1.2, 3.1); z = R.uniform(1.35, 2.2) ; ball(x, y, z, .17, c, (1, 1, 1.18), rough=.22); cyl(x, y, z - .5, .004, .7, "#8b7b70", seg=6, bev=0)
    shelf(-2.0, D - .22, .1, 1.5, 3, tins, "#ffffff"); box(1.5, 1.8, .5, 1.6, .5, 1.0, "#5bb5c9", .04); person(1.6, 2.35, "#ffd166", "#7a3b1f"); lamps([-1.4, 1.4])
def room3():      # pickles: barrels in front, jars behind
    shell("#cdbf8b", "#7d6a55", back="#8fa65a", tiles="#665341"); shelf(-1.6, D - .22, .3, 2.6, 4, jars, "#f0e6cf"); shelf(1.6, D - .22, .3, 2.6, 4, jars, "#f0e6cf")
    for x in (-2.0, -1.2, .1, .9): cyl(x, 1.5, .4, .3, .8, "#a86a3c", .28); cyl(x, 1.5, .2, .305, .05, "#5a5f66"); cyl(x, 1.5, .62, .305, .05, "#5a5f66"); [ball(x + R.uniform(-.16, .16), 1.5 + R.uniform(-.16, .16), .82, .07, "#6d8f2e", (1.7, 1, .8), rot=(0, 0, R.random() * 3)) for k in range(7)]
    person(2.1, 1.9, "#4f7d3a", "#2b1d16", "#f6e7cb"); lamps([-1.6, 1.6])
def room4():      # pizza: the oven, a glass counter with pies
    shell("#f3e2c8", "#c9c2b6", back="#d9563f", tiles="#8f2f2a"); box(-1.1, D - .45, 1.0, 2.2, .9, 2.0, "#a9adb3", .04, rough=.35); box(-1.1, D - .92, 1.05, 1.5, .06, .34, "#2a2024", .03); box(-1.1, D - .95, 1.02, 1.36, .04, .2, "#ff8a3c", emit=5)
    box(.2, 1.5, .5, 5.0, .55, 1.0, "#c8372d", .03); box(.2, 1.5, 1.03, 5.1, .62, .06, "#f6efe2", .02)
    for x in (-1.6, -.6, .4): cyl(x, 1.5, 1.09, .33, .05, "#d99a4e"); cyl(x, 1.5, 1.115, .28, .04, "#f6c64f"); [cyl(x + .17 * math.cos(k * 1.3), 1.5 + .17 * math.sin(k * 1.3), 1.14, .05, .02, "#b5322b", seg=12, bev=0) for k in range(5)]
    person(1.7, 2.1, "#ffffff", "#2b1d16", "#c8372d"); cyl(1.7, 2.1, 1.83, .15, .16, "#ffffff", .18, bev=.03); box(1.9, D - .03, 1.7, 1.5, .04, .8, "#2f3b38", .02); [box(1.9, D - .06, 1.95 - i * .16, 1.1, .01, .04, "#f6e7cb", 0) for i in range(4)]; lamps([-1.4, 1.4])
def room5():      # an office: files, a desk buried in paper
    shell("#c8d0c2", "#8a735c"); [box(-2.2 + i * .52, D - .25, .7, .48, .5, 1.4, "#7f8c8d", .02) for i in range(4)]
    for i in range(4):
        for j in range(4): box(-2.2 + i * .52, D - .52, .2 + j * .34, .40, .03, .28, "#95a3a4", .01); box(-2.2 + i * .52, D - .545, .24 + j * .34, .14, .02, .03, "#4a5556", 0)
    box(1.0, 1.7, .74, 2.0, .8, .07, "#8f5a35", .02); [box(1.0 + s * .9, 1.7, .37, .08, .7, .72, "#7a4a2a") for s in (-1, 1)]
    for k in range(9): box(.3 + R.random() * 1.5, 1.7 + R.uniform(-.2, .2), .80 + k * .02, .26, .34, .03 + R.random() * .12, "#fbf6e9", .004, rot=(0, 0, R.uniform(-.3, .3)))
    person(1.1, 2.35, "#46607a", "#6b6b6b"); box(1.0, D - .03, 1.6, 1.3, .04, .8, "#dfe9ee", .02); lamps([-1.4, 1.2])
def room6():      # FOR LEASE: an empty room, a ladder, paint pots
    shell("#e9e0d0", "#a88a68", tiles="#8a6d4d"); box(-1.6, D - .02, 1.3, 1.6, .03, 1.5, "#9fc2b5", .0)
    for s in (-1, 1): box(.9 + s * .24, 2.3, .95, .06, .06, 1.95, "#d9a441", rot=(.18, 0, -s * .06))
    for i in range(6): box(.9, 2.27 + .055 * (i - 2.5), .25 + i * .3, .46, .05, .04, "#d9a441")
    for x, c in ((-1.0, "#9fc2b5"), (-.6, "#ffffff"), (1.7, "#e4572e")): cyl(x, 1.9, .16, .15, .3, "#b8bcc2"); cyl(x, 1.9, .315, .14, .02, c)
    box(-2.2, 2.2, .25, .6, .5, .5, "#c49a6c"); ball(0, 1.8, H - .3, .09, "#fff3d6", emit=12); light(0, 1.8, H - .4, 90, .4)
def room7():      # the dentist's waiting room: a chair, a giant tooth
    shell("#bfe0df", "#e9e3d6", back="#8fc7c9", tiles="#cfc7b6")
    for i in range(4): box(-2.3 + i * .62, D - .5, .45, .52, .5, .1, "#ef8354", .04); box(-2.3 + i * .62, D - .28, .78, .52, .1, .55, "#ef8354", .04); [cyl(-2.3 + i * .62 + s * .2, D - .5, .2, .025, .4, "#5f6a70", seg=8, bev=0) for s in (-1, 1)]
    ball(1.5, 2.6, 1.3, .42, "#fffdf6", (1, .7, .8), rough=.2); [ball(1.5 + s * .24, 2.6, .92, .19, "#fffdf6", (.9, .8, 2.0), rough=.2) for s in (-1, 1)]; [ball(1.5 + s * .15, 2.31, 1.33, .045, "#20262b") for s in (-1, 1)]; ball(1.5, 2.3, 1.16, .1, "#e4572e", (1.2, .3, .5)); cyl(1.5, 2.6, .3, .5, .55, "#46848a"); lamps([-1.4, 1.4])
def rooms(i):
    reset(); world("#fff2dc", .35); [room0, room1, room2, room3, room4, room5, room6, room7][i]()
    c = bpy.data.cameras.new("c"); c.sensor_fit = "HORIZONTAL"; c.sensor_width = 36; c.lens = 36 * EYE / W; o = bpy.data.objects.new("c", c); o.location = (0, -EYE, H / 2); o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.scene.render.pixel_aspect_x = 1; sc = bpy.context.scene
    sc.render.resolution_x = 1024; shoot(o, 1024, int(1024 * H / W + .5), "room%d" % i)

def glassback(c): return mat(c)
def win(i):       # a flat's window, 1.2 x 1.5 m: sash, sill of its own, what the neighbour keeps in it. ALPHA 1 = glass (made below)
    reset(); world("#ffffff", .75); w, h = 1.2, 1.5
    light(0, -3, 3.2, 90, 3, (1, .96, .9), rot=(.75, 0, 0))
    frame = "#fbf5e8"
    box(0, .55, h / 2, w, .02, h, "#4b5b74", 0)
    for s in (-1, 1): box(s * (w / 2 - .05), 0, h / 2, .10, .16, h, frame, .015)
    box(0, -.006, h - .05, w, .16, .10, frame, .015); box(0, -.02, .05, w, .22, .10, frame, .02)
    box(0, .03, h * .52, w - .1, .09, .07, frame, .012)
    if i != 2: box(0, .046, h * .77, .045, .05, h * .46, frame, .008)
    box(0, .02, h * .28, .045, .05, h * .46, frame, .008)
    if i == 0:
        for s in (-1, 1):
            for k in range(5): cyl(s * (.18 + k * .075), .28, h * .52, .055, h - .2, "#f3b562" if k % 2 else "#e9a24a", .055, seg=12)
    if i == 1:
        for k in range(13): box(0, .24, h - .14 - k * .055, w - .22, .05, .04, "#f1e6cf", .004, rot=(.5, 0, 0))
        cyl(.24, .2, .22, .10, .16, "#c65d3b", .13); [ball(.24 + R.uniform(-.13, .13), .2, .36 + R.random() * .16, .08, R.choice(["#5f9e54", "#7bb661"]), (1, .5, 1)) for k in range(9)]
    if i == 2:
        box(0, .26, h * .74, w - .2, .02, h * .5, "#cfe3ea", 0)
        for k in range(7): cyl(-.42 + k * .14, .24, h * .74, .06, h * .48, "#e9f1ef", .06, seg=12)
        ball(-.22, .16, .27, .12, "#e08a3c", (1, .7, 1.25)); ball(-.22, .10, .47, .09, "#e08a3c"); [cyl(-.22 + s * .055, .10, .56, .03, .07, "#e08a3c", 0, seg=6, bev=0) for s in (-1, 1)]; [ball(-.22 + s * .035, .015, .48, .014, "#1b2a1b") for s in (-1, 1)]
    if i == 3:
        for s in (-1, 1): [cyl(s * (.12 + k * .08), .26, h * .5, .06, h - .2, "#c65d6b" if k % 2 else "#b54d5d", .035 + .025 * k / 5, seg=12) for k in range(5)]
        ball(0, .3, .34, .1, "#ffe9a8", (1, .6, .8), emit=1.2); cyl(0, .3, .2, .025, .16, "#8c6239")
    cam_ortho(w, h, 512, 640, "win%d" % i)
    glassmask("win%d" % i, .06)
def glassmask(name, y):      # the same frame alone against nothing -> ALPHA 1 = glass
    im = os.path.join(OUT, name + ".png")
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.location.y >= y: bpy.data.objects.remove(o)
    sc = bpy.context.scene; sc.cycles.samples = 8; sc.render.filepath = os.path.join(OUT, "mask_" + name + ".png"); bpy.ops.render.render(write_still=True)
    from PIL import Image; import numpy as np
    a = np.asarray(Image.open(im).convert("RGBA")).copy(); m = np.asarray(Image.open(sc.render.filepath).convert("RGBA")); a[..., 3] = 255 - m[..., 3]; Image.fromarray(a).save(im)
def door(i):      # 1.1 x 2.3 m. ALPHA 1 = glass, the wood is tinted by vertex colour (left neutral)
    reset(); world("#ffffff", .8); w, h = 1.1, 2.3; light(0, -3, 4.2, 110, 3, (1, .97, .92), rot=(.75, 0, 0))
    c = ["#b8433a", "#2f6f5e", "#d9a441", "#7a5bb0"][i]; g = "#54708a"
    box(0, .06, h / 2, w, .06, h, g, 0)
    for s in (-1, 1): box(s * (w / 2 - .08), 0, h / 2, .16, .10, h, c, .015)
    box(0, -.006, h - .09, w, .10, .18, c, .015); box(0, -.006, .19, w, .10, .38, c, .015)
    if i in (0, 2): box(0, -.006, .95, w - .2, .09, .12, c, .012); box(0, -.02, .62, w - .36, .05, .46, c, .03)
    if i == 1: box(0, 0, 1.15, .06, .08, h - .3, c, .01); box(0, 0, 1.55, w - .2, .08, .06, c, .01); box(0, 0, .85, w - .2, .08, .06, c, .01)
    box(0, -.06, .16, w - .16, .02, .22, "#d8b25a", .01, rough=.3); cyl(w / 2 - .13, -.1, 1.08, .022, .36, "#e8c766", rough=.25); [ball(w / 2 - .13, -.07, 1.08 + s * .16, .03, "#e8c766") for s in (-1, 1)]
    box(-.03, -.055, 1.98, .34, .012, .10, "#f6efe2", .004); cam_ortho(w, h, 384, 768, "door%d" % i)
    glassmask("door%d" % i, .055)
def goods(i):     # 4 m x .64 m, cut out (alpha)
    reset(); world("#ffffff", .9); light(0, -3, 3, 100, 3, (1, .95, .88), rot=(.75, 0, 0)); w, h = 1.6, .8
    if i == 0:
        for k in range(4): x = -.6 + k * .4; box(x, 0, .1, .34, .3, .2, "#b98249", .02); [ball(x + R.uniform(-.11, .11), R.uniform(-.1, .05), .22 + R.random() * .08, .062, ["#e4572e", "#f3a712", "#8cb369", "#f6d55c"][k]) for j in range(12)]
    if i == 1:
        for k in range(4): x = -.6 + k * .4; c = ["#8c2f39", "#1f1c22", "#c08552", "#2b3a55"][k]; cyl(x, .1, .12 + .1 * (k % 2), .1, .24 + .2 * (k % 2), "#f1e3c6"); z = .27 + .2 * (k % 2); ball(x, 0, z + .05, .08, c, (1.9, .8, .7)); ball(x - .09, 0, z + .13, .06, c, (.8, .8, 1.5))
    if i == 2:
        for k in range(5): x = -.64 + k * .32; c = ["#ef476f", "#ffd166", "#06a77d", "#3a86c8", "#8f5bd6"][k]; ball(x, 0, .55 + .08 * (k % 2), .15, c, (1, 1, 1.18), rough=.2); cyl(x, 0, .2, .006, .5, "#8b7b70", seg=6, bev=0); box(x, 0, .05, .12, .12, .1, c, .01)
    if i == 3:
        for k in range(6): x = -.66 + k * .265; cyl(x, 0, .17, .11, .32, ["#7a9a3b", "#93a84a", "#c94f3d"][k % 3], rough=.2); cyl(x, 0, .36, .1, .07, "#f2f2ee"); box(x, -.105, .17, .13, .02, .13, "#f6e7cb", .004)
    cam_ortho(w, h, 512, 256, "goods%d" % i)
def posters():
    reset(); world("#ffffff", 1.0); w, h = 1.0, 1.5
    box(0, .05, .75, 1, .02, 1.5, "#cdb48a", 0)
    for k, (x, z, a, b, c) in enumerate([(-.24, 1.12, .42, .56, "#e4572e"), (.25, 1.17, .40, .52, "#2a9d8f"), (-.25, .44, .40, .60, "#ffd166"), (.24, .50, .42, .50, "#7b4b94")]):
        box(x, 0, z, a, .02, b, "#fbf6e9", .004, rot=(0, R.uniform(-.05, .05), 0)); box(x, -.02, z + b * .22, a * .84, .02, b * .4, c, .004)
        for j in range(3): box(x, -.02, z - b * (.10 + .11 * j), a * (.7 - .1 * j), .02, .035, "#5a4636", .002)
    cam_ortho(w, h, 512, 768, "posters")
JOBS = {**{"room%d" % i: (rooms, i) for i in range(8)}, **{"win%d" % i: (win, i) for i in range(4)}, **{"door%d" % i: (door, i) for i in range(4)}, **{"goods%d" % i: (goods, i) for i in range(4)}, "posters": (lambda _: posters(), 0)}
os.makedirs(OUT, exist_ok=True)
for k, (f, a) in JOBS.items():
    if ONLY is None or k in ONLY: MC.clear(); R.seed(sum(map(ord, k))); f(a)
