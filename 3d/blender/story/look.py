"""a clay picture of meshes from a few sides (Cycles), to judge a shape before it goes anywhere"""
import bpy, numpy as np, os
from PIL import Image
def picture(objs, path, views, size=(360, 480), h=170., c=(0, 80, 0), spp=24):
    """objs: [(X cm y-up, faces, (r,g,b))]"""
    import cloth as C
    C.reset(); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = size; sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.32, .36, .45, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    for X, T, col in objs:
        o = C.obj('x', np.stack([X[:, 0], -X[:, 2], X[:, 1]], -1) * .01, T); m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .7; o.data.materials.append(m)
    l = bpy.data.lights.new('k', 'AREA'); l.energy = 90; l.size = .9; l.color = (1, .88, .72); lo = bpy.data.objects.new('k', l); sc.collection.objects.link(lo)
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = h * .01 * max(1, size[0] / size[1]); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; out = []
    from mathutils import Vector
    ce = Vector((c[0], -c[2], c[1])) * .01
    for i, (yaw, pitch) in enumerate(views):
        y, p = np.radians(yaw), np.radians(pitch); d = Vector((np.sin(y) * np.cos(p), -np.cos(y) * np.cos(p), -np.sin(p))); co.location = ce + d * 4; co.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        y2 = y - .8; lo.location = ce + Vector((np.sin(y2) * 1.7, -np.cos(y2) * 1.7, 1.5)); lo.rotation_euler = (lo.location - ce).to_track_quat('Z', 'Y').to_euler()
        sc.render.filepath = f'/tmp/_look{i}.png'; bpy.ops.render.render(write_still=True); out.append(np.array(Image.open(sc.render.filepath).convert('RGB')))
    Image.fromarray(np.concatenate(out, 1)).save(path)
