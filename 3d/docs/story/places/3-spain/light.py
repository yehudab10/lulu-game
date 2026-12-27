"""The light studies: python3 light.py <file.blend from graybox.py --save> <outdir> [which] [width] [samples].  Gray-box shapes, the palettes of 4-light.md, and the true sun and moon (sun.py)."""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sun as S
BL, OUT = sys.argv[1:3]; ONLY = sys.argv[3] if len(sys.argv) > 3 else ""; W = int(sys.argv[4]) if len(sys.argv) > 4 else 1600; N = int(sys.argv[5]) if len(sys.argv) > 5 else 48
def lin(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
V = lambda x, y, z: (x, -z, y)
# name: (month, day, sundial hour), camera, target, lens, sun power, sun color, sky top, sky horizon, sky power, exposure, extra
M = {
 "1-may-morning": ((5, 1, 9.5), (-60.5, -2.0, -20.6), (-46, -2.0, -19.6), 24, 4.2, "#fff0d2", "#5f93c4", "#c8dcE6", .85, 0, None),
 "2-san-juan": ((6, 23, 20.0), (111.5, 11.6, -36), (116.6, 12.4, -66), 24, 0, "#ffffff", "#26365e", "#d9835a", .30, .5, "fires"),
 "3-packing": ((7, 29, 13.5), (-53.7, 1.2, -16.6), (-52.7, .25, -10.6), 17, 6.5, "#fff2d8", "#7fa8c8", "#dfe3d8", 2.2, 1.35, "room"),
 "4-leaving": ((7, 31, 18.3), (-78.6, -2.4, -29.4), (-66, -3.0, -21.2), 24, 4.0, "#ffb870", "#6b8db3", "#f0c690", .55, .1, None),
 "5-lamp": ((8, 3, 21), (-80, -5.0, 88.5), (-52, -1.5, -8), 38, .22, "#b9c9ea", "#0c1226", "#1f2b48", .16, 2.0, "lamp")}
ALB = {"Gray_known": "#c9ab86", "Gray_likely": "#d6bd97", "Gray_ours": "#e2cfac", "Gray_roof": "#a8603d", "Gray_wall": "#a28d70", "Gray_ground": "#a8965f", "Gray_street": "#b9a481", "Gray_water": "#5d7f86", "Gray_green": "#6d7f42", "Gray_wood": "#6e5138", "Gray_dark": "#33291f"}
for n, (t, cam, tgt, lens, p, sc, top, hor, sky, ex, extra) in M.items():
    if ONLY and ONLY not in n: continue
    bpy.ops.wm.open_mainfile(filepath=BL); sc_ = bpy.context.scene
    for k, h in ALB.items(): bpy.data.materials[k].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = lin(h) + [1]
    a = S.at(*t); alt, az = a["moon"] if extra == "lamp" else a["sun"]
    if p:
        L = bpy.data.lights.new("sun", "SUN"); L.energy = p; L.color = lin(sc); L.angle = .01; o = bpy.data.objects.new("sun", L); sc_.collection.objects.link(o); o.rotation_euler = (math.radians(90 - alt), 0, math.radians(180 - az))
    def lamp(x, y, z, e, c="#ffb35c", r=.06):
        l = bpy.data.lights.new("l", "POINT"); l.energy = e; l.color = lin(c); l.shadow_soft_size = r; q = bpy.data.objects.new("l", l); q.location = V(x, y, z); sc_.collection.objects.link(q)
    if extra == "fires":
        for x, y, z in ((119.6, 11.4, -62.5), (115.6, 11.2, -57.5)): lamp(x, y + .9, z, 130, "#ff9440", .3)
    if extra == "lamp":
        lamp(-52.2, 1.3, -12.6, 60)
        w = bpy.data.materials.new("lit"); w.use_nodes = True; b = w.node_tree.nodes["Principled BSDF"]; b.inputs["Emission Color"].default_value = lin("#ffc474") + [1]; b.inputs["Emission Strength"].default_value = 9
        bpy.ops.mesh.primitive_plane_add(size=1, location=V(-51.9, .75 - 0.0, -10.35), rotation=(math.radians(90), 0, 0)); q = bpy.context.object; q.scale = (.9, 1.1, 1); q.data.materials.append(w)
    if extra == "room": bpy.data.objects["oro_roof"].hide_render = False
    w = bpy.data.worlds.new("w"); sc_.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs["Strength"].default_value = sky
    g = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); r = nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(g.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], r.inputs[0]); nt.links.new(r.outputs[0], bg.inputs[0])
    r.color_ramp.elements[0].position = .0; r.color_ramp.elements[0].color = lin(hor) + [1]; r.color_ramp.elements[1].position = .45; r.color_ramp.elements[1].color = lin(top) + [1]
    c = bpy.data.cameras.new("c"); c.lens = lens; c.clip_start = .05; co = bpy.data.objects.new("c", c); sc_.collection.objects.link(co); co.location = V(*cam); sc_.camera = co
    from mathutils import Vector
    co.rotation_euler = (Vector(V(*tgt)) - Vector(V(*cam))).to_track_quat("-Z", "Y").to_euler()
    sc_.render.engine = "CYCLES"; sc_.cycles.samples = N; sc_.cycles.max_bounces = 6; sc_.cycles.use_denoising = True
    sc_.view_settings.view_transform = "Standard"; sc_.view_settings.exposure = ex; sc_.render.resolution_x = W; sc_.render.resolution_y = W * 9 // 16; sc_.render.image_settings.file_format = "JPEG"; sc_.render.image_settings.quality = 88
    sc_.render.filepath = os.path.join(OUT, f"light-{n}.jpg")
    try: bpy.ops.render.render(write_still=True)
    except RuntimeError as e: sc_.cycles.use_denoising = False; print(e); bpy.ops.render.render(write_still=True)
    print("done", n, f"alt {alt:.0f} az {az:.0f}")
