"""Cloth that has really hung: a sheet is laid on the body and Blender lets it fall. What comes back has the sheet's own rows and columns,
so the light mesh is every n-th thread of the heavy one, and the folds go into its picture."""
import bpy, numpy as np
from skimage.measure import marching_cubes

def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def solid(f, lo, hi, step=1.0):
    ax = [np.arange(a, b + step, step, dtype=np.float32) for a, b in zip(lo, hi)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d = np.concatenate([f(c) for c in np.array_split(g, max(1, len(g) // 400000))]).reshape([len(a) for a in ax]); X, T, _, _ = marching_cubes(d, 0, spacing=(step,) * 3); A, B, D = X[T[:, 0]], X[T[:, 1]], X[T[:, 2]]; T = T if (np.cross(A, B) * D).sum() > 0 else T[:, ::-1]; return X + np.array(lo), T
def obj(name, X, T, uv=None):
    m = bpy.data.meshes.new(name); m.from_pydata(np.asarray(X, float).tolist(), [], np.asarray(T).tolist()); m.update(); o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o)
    if uv is not None:
        l = m.uv_layers.new(name='uv'); idx = np.zeros(len(m.loops), int); m.loops.foreach_get('vertex_index', idx); l.data.foreach_set('uv', np.asarray(uv)[idx].astype(np.float32).ravel())
    for p in m.polygons: p.use_smooth = True
    return o
def grid(nu, nv, closed):
    a = np.arange(nu * nv).reshape(nv, nu); r = np.roll(a, -1, 1) if closed else a[:, 1:]; l = a if closed else a[:, :-1]
    return np.stack([l[:-1], r[:-1], r[1:], l[1:]], -1).reshape(-1, 4)
def drape(rest, start, quads, pins, collide, frames=70, mass=.35, stiff=20, bend=1.2, fric=8, thick=.35, shrink=0.0, quality=8, moving=None, air=1.5, selfc=False, fromstart=False):
    """rest = the cut of the cloth (its own lengths), start = where it is when it's let go (cm, y up). → where it came to rest"""
    S = .01; Y = lambda X: np.stack([X[:, 0], -X[:, 2], X[:, 1]], -1) * S; sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = frames; sc.gravity = (0, 0, -9.81)
    cols = []
    for X, T in collide:
        c = obj('col', Y(X), T); c.modifiers.new('c', 'COLLISION'); c.collision.thickness_outer = .002; c.collision.cloth_friction = fric; cols.append(c)
    o = obj('cloth', Y(start), quads)
    if rest is not None:
        o.shape_key_add(name='Basis'); k = o.shape_key_add(name='rest'); k.data.foreach_set('co', Y(rest).astype(np.float32).ravel())
        if fromstart: k.value = 0.          # (else it begins as the flat cut; what was made before this line did, and stays as it is)
    g = o.vertex_groups.new(name='pin'); w = np.asarray(pins, float)
    for i in np.nonzero(w > 0)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
    m = o.modifiers.new('cloth', 'CLOTH'); s = m.settings; s.quality = quality; s.mass = mass; s.air_damping = air; s.tension_stiffness = s.compression_stiffness = stiff; s.shear_stiffness = stiff * .4; s.bending_stiffness = bend; s.tension_damping = s.compression_damping = 8; s.bending_damping = .8; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; s.shrink_min = shrink
    if rest is not None: s.rest_shape_key = o.data.shape_keys.key_blocks['rest']
    c = m.collision_settings; c.use_collision = True; c.distance_min = thick * S; c.collision_quality = 3; c.use_self_collision = selfc; c.self_distance_min = .003
    m.point_cache.frame_start = 1; m.point_cache.frame_end = frames
    for fr in range(1, frames + 1): sc.frame_set(fr)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); X = np.zeros(len(e.data.vertices) * 3, np.float32); e.data.vertices.foreach_get('co', X); X = X.reshape(-1, 3) / S
    for q in cols + [o]: bpy.data.objects.remove(q, do_unlink=True)
    return np.stack([X[:, 0], X[:, 2], -X[:, 1]], -1)
