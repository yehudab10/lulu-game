"""Houses, yards, things: built from simple solids in metres (y up, like the game), crooked by hand, joined into one mesh a set.
Every corner says what it is made of (TILE) and which paint it has (TINT). The light is baked in LAYERS (sky, evening glow, lamp 1, lamp 2 …), so one picture
serves every hour: the game turns each layer up, down and to its colour while it runs."""
import bpy, numpy as np, json, struct, os
from mathutils import Vector, Matrix
from paint import *
TILES = ['plaster', 'stone', 'wood', 'cobble', 'clay', 'brick', 'iron', 'straw']
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
class Set:
    def __init__(s, seed=1): reset(); s.o = []; s.rng = np.random.default_rng(seed); s.probes = []
    def _new(s, name, bm_fn, tile, tint, rough=.012, bevel=.012, segs=1, sub=0, smooth=False):
        import bmesh; bm = bmesh.new(); bm_fn(bm); m = bpy.data.meshes.new(name); bm.to_mesh(m); bm.free(); o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); o['tile'] = TILES.index(tile); o['tint'] = tint; o['rough'] = rough; o['bevel'] = bevel; o['segs'] = segs; o['sub'] = sub; o['smooth'] = smooth; s.o.append(o); return o
    # everything here is given in game axes: x right, y up, z toward us. Blender: (x, −z, y)
    def box(s, c, size, tile='stone', tint='#ffffff', turn=(0, 0, 0), **k):
        import bmesh
        def f(bm): bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(size[0], size[2], size[1]), verts=bm.verts)
        o = s._new('box', f, tile, tint, **k); s._put(o, c, turn); return o
    def cyl(s, c, r, h, tile='stone', tint='#ffffff', r2=None, n=14, turn=(0, 0, 0), **k):
        import bmesh
        o = s._new('cyl', lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h), tile, tint, **{**dict(smooth=True), **k}); s._put(o, c, turn); return o
    def lathe(s, c, prof, tile='clay', tint='#ffffff', n=18, turn=(0, 0, 0), sc=1.0, **k):
        """a turned thing: [(radius, height)…]"""
        def f(bm):
            R = [[bm.verts.new((r * np.cos(a) * sc, r * np.sin(a) * sc, y * sc)) for a in np.linspace(0, 2 * np.pi, n, endpoint=False)] for r, y in prof]
            for a, b in zip(R[:-1], R[1:]):
                for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
            if prof[0][0] > .002: bm.faces.new(R[0][::-1])
        o = s._new('lathe', f, tile, tint, **{**dict(smooth=True, bevel=0, rough=.004), **k}); s._put(o, c, turn); return o
    def mesh(s, X, T, tile, tint='#ffffff', **k):
        def f(bm): V = [bm.verts.new((p[0], -p[2], p[1])) for p in X]; bm.verts.ensure_lookup_table(); [bm.faces.new([V[i] for i in t]) for t in T]
        return s._new('mesh', f, tile, tint, **{**dict(bevel=0), **k})
    def _put(s, o, c, turn):
        rx, ry, rz = np.radians(turn); o.matrix_world = Matrix.Translation((c[0], -c[2], c[1])) @ Matrix.Rotation(ry, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(-rz, 4, 'Y')
    def cut(s, o, tool, keep=False):
        m = o.modifiers.new('b', 'BOOLEAN'); m.object = tool; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = bpy.data.meshes.new_from_object(e); o.modifiers.clear(); o.data = me
        if not keep: s.o.remove(tool); bpy.data.objects.remove(tool, do_unlink=True)
    def arch(s, c, w, h, depth, axis='z', rise=.5):
        """the tool that cuts an opening with a round (rise 1) or flat (rise .3) arch; c = the middle of its sill"""
        n = 9; lo = -.35 if c[1] < -.03 else 0; pts = [(-w / 2, lo), (w / 2, lo)]                 # (a door goes right through the wall's lower edge: no hair-thin strip left under it)
        pts = pts + [(w / 2 * np.cos(a), h - w / 2 * rise + w / 2 * rise * np.sin(a)) for a in np.linspace(0, np.pi, n)]
        X = []; 
        for d in (-depth / 2, depth / 2): X += [((x, y, d) if axis == 'z' else (d, y, x)) for x, y in pts]
        k = len(pts); T = [list(range(k))[::-1], list(range(k, 2 * k))] + [[i, (i + 1) % k, k + (i + 1) % k, k + i] for i in range(k)]; o = s.mesh(np.array(X) + np.array(c), T, 'stone')
        import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
    def tiles(s, p0, along, down, n, m, tint='#ffffff', r=.095, l=.42):
        """a roof of half-round clay tiles, n across, m down; along / down are directions"""
        a, d = [np.array(q, float) for q in (along, down)]; a /= np.linalg.norm(a); d /= np.linalg.norm(d); u = np.cross(d, a); u = u if u[1] > 0 else -u; X, T, C_ = [], [], []; k = 6
        for i in range(n):
            for j in range(m):
                w = s.rng.normal(0, .010, 4); b = len(X); base = np.array(p0) + a * (i * r * 2.12 + w[0]) + d * (j * l * .84) + u * (w[1] * .6)
                for e, rr, lift in ((0, r * .88, .000), (l, r * 1.06, .034)):
                    for t in np.linspace(0, np.pi, k): X.append(base + d * e + a * (np.cos(t) * rr + w[2] * e) + u * (np.sin(t) * rr * .86 + lift))
                for q in range(k - 1): T.append([b + q, b + q + 1, b + k + q + 1, b + k + q])
        o = s.mesh(np.array(X), T, 'clay', tint, rough=.004, smooth=True); return o
    # -------------------------------------------------------------- joining
    def gather(s, jig=1.0):
        """bend everything a little (walls lean, stones aren't square), then one mesh: positions, normals, tile, tint"""
        P, N, K_, C_, G_ = [], [], [], [], []; dg = bpy.context.evaluated_depsgraph_get(); off = s.rng.uniform(0, 50, 3)
        def wob(x, f, sd): return np.sin(x[:, 0] * f + sd) * np.cos(x[:, 1] * f * 1.3 + sd * 2) + np.sin(x[:, 2] * f * .9 + sd * 3) * np.cos(x[:, 0] * f * .7 - sd)
        for o in s.o:
            if o['bevel'] > 0: m = o.modifiers.new('v', 'BEVEL'); m.width = o['bevel']; m.segments = o['segs']; m.limit_method = 'ANGLE'; m.angle_limit = .7; m.harden_normals = False
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
        for o in s.o:
            e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world); co = np.array([v.co for v in me.vertices]); W = co @ M[:3, :3].T + M[:3, 3]; W = np.stack([W[:, 0], W[:, 2], -W[:, 1]], -1); r = o['rough'] * jig
            sd = float(s.rng.uniform(0, 9)) if o['rough'] < .02 else off[0]; W = W + np.stack([wob(W, 2.1, sd), wob(W, 2.4, sd + 5) * .8, wob(W, 2.2, sd + 9)], -1) * r * .5 + np.stack([wob(W, 9, sd + 1), wob(W, 8, sd + 2), wob(W, 10, sd + 3)], -1) * r * .22
            t = np.array([list(q.vertices) for q in me.loop_triangles]); A, B, D = W[t[:, 0]], W[t[:, 1]], W[t[:, 2]]; fn = np.cross(B - A, D - A); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-8; t, fn, ar = t[ok], fn[ok], ar[ok]; un = fn / ar[:, None]
            if o['smooth']:                                              # round things: soft across, sharp at real edges
                vn = np.zeros_like(W); [np.add.at(vn, t[:, k], fn) for k in range(3)]; vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-9)[:, None]; n = vn[t]; hard = (n * un[:, None]).sum(-1) < .72; n[hard] = np.repeat(un[:, None], 3, 1)[hard]
            else:
                vn = np.zeros_like(W); [np.add.at(vn, t[:, k], fn) for k in range(3)]; vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-9)[:, None]; n = vn[t]; hard = (n * un[:, None]).sum(-1) < .985; n[hard] = np.repeat(un[:, None], 3, 1)[hard]
            P.append(W[t]); N.append(n); K_.append(np.full(len(t), o['tile'])); lo = co * np.array(o.scale) if len(co) else co; ex = lo.max(0) - lo.min(0); d = M[:3, int(np.argmax(ex))]; d = np.abs([d[0], d[2], d[1]]); G_.append(np.full(len(t), int(np.argmax(d)) * 127 + (1 if np.argmax(d) == 2 else 0))); C_.append(np.tile(hexc(o['tint']) * (1 + s.rng.normal(0, .025)), (len(t), 1))); e.to_mesh_clear()
        s.P, s.N, s.K, s.C, s.G_ = [np.concatenate(a) for a in (P, N, K_, C_, G_)]; return len(s.P)
    def probe_grid(s, lo, hi, n):
        """little cubes hung in the air: what they catch is how the light lies there, for people walking through"""
        ax = [np.linspace(a, b, k) for a, b, k in zip(lo, hi, n)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); s.pg = dict(lo=list(lo), hi=list(hi), n=list(n)); s.G = G; h = .03; D = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float); Q = []
        for d in D: a = np.roll(np.abs(d), 1); b = np.cross(d, a); Q.append(np.array([d - a - b, d + a - b, d + a + b, d - a + b]) * h)
        s.PQ = (G[:, None, None] + np.array(Q)[None]).reshape(-1, 4, 3); return len(G)
    def bake(s, layers, size=1024, spp=48, margin=3, tris_hidden=None):
        """layers: name → what shines: dict(sky=1) | dict(glow=(dir, width)) | dict(lamp=(x,y,z), r=.03) | dict(sun=dir). → pictures (size, size) + the second set of picture coordinates"""
        r = np.round(s.P.reshape(-1, 3) / .0005).astype(np.int64); u, first, inv = np.unique(r, axis=0, return_index=True, return_inverse=True); t = inv.reshape(-1, 3); st = np.sort(t, 1); ok = (st[:, 0] != st[:, 1]) & (st[:, 1] != st[:, 2]); _, fi = np.unique(st, axis=0, return_index=True); one = np.zeros(len(t), bool); one[fi] = True; ok &= one; s.P, s.N, s.K, s.C, s.G_, t = s.P[ok], s.N[ok], s.K[ok], s.C[ok], s.G_[ok], t[ok]     # corners that lie on each other become one, slivers and doubles go
        n = len(t); X = u * .0005; q = s.PQ.reshape(-1, 3) if hasattr(s, 'PQ') else np.zeros((0, 3)); AX = np.concatenate([X, q]); T = t.tolist() + (np.arange(len(q)).reshape(-1, 4) + len(X)).tolist(); m = bpy.data.meshes.new('all'); m.from_pydata(np.stack([AX[:, 0], -AX[:, 2], AX[:, 1]], -1).tolist(), [], T); o = bpy.data.objects.new('all', m)
        for k in list(s.o): bpy.data.objects.remove(k, do_unlink=True)
        s.o = []; sc = bpy.context.scene; sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); assert len(m.polygons) == n + len(q) // 4
        m.uv_layers.new(name='lm'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        fl = s.flat[ok] if hasattr(s, 'flat') else None               # (open ground: laid out from above in the lowest strip of the picture, a hand's breadth a dot is enough; the walls get the rest)
        if fl is not None: bpy.ops.object.mode_set(mode='OBJECT'); m.polygons.foreach_set('select', np.concatenate([~fl, np.ones(len(q) // 4, bool)])); bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.uv.smart_project(angle_limit=1.15, margin_method='FRACTION', island_margin=.0022, area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
        uv = np.zeros(len(m.loops) * 2, np.float32); m.uv_layers['lm'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
        if fl is not None:
            H = .32; lf = np.repeat(fl, 3); lf = np.concatenate([lf, np.zeros(len(uv) - len(lf), bool)]); uv[~lf, 1] = H + .004 + uv[~lf, 1] * (1 - H - .004); vix = np.zeros(len(m.loops), int); m.loops.foreach_get('vertex_index', vix); g_ = AX[vix[lf]][:, [0, 2]]; uv[lf] = (g_ - g_.min(0)) / np.ptp(g_, axis=0) * [.996, H - .006] + .002; m.uv_layers['lm'].data.foreach_set('uv', uv.astype(np.float32).ravel())
        ls = [list(p.loop_indices) for p in m.polygons]; s.UV2 = np.array([uv[l] for l in ls[:n]]); s.PUV = np.array([uv[l].mean(0) for l in ls[n:]]) if len(q) else None
        co = np.array([v.co for v in m.vertices]); vi = np.array([[m.loops[i].vertex_index for i in l] for l in ls[:n]]); s.P2 = co[vi][:, :, [0, 2, 1]] * [1, 1, -1]
        ghosts = None
        if len(q):          # the little measuring cubes see the light but nobody sees them: they used to throw spots on the walls
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT'); sel = np.zeros(len(m.polygons), bool); sel[n:] = True; m.polygons.foreach_set('select', sel); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT'); ghosts = [k for k in bpy.context.selected_objects if k is not o][0]
            for v_ in ('diffuse', 'glossy', 'transmission', 'shadow', 'camera', 'volume_scatter'): setattr(ghosts, 'visible_' + v_, False)
        sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 5; sc.cycles.use_denoising = False; mt = bpy.data.materials.new('m'); mt.use_nodes = True; nt = mt.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = 1; bs.inputs['Base Color'].default_value = (.42, .42, .42, 1)
        for k in ('Specular IOR Level',):
            if k in bs.inputs: bs.inputs[k].default_value = 0
        tn = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tn; m.materials.append(mt); ghosts and ghosts.data.materials.append(mt); im = bpy.data.images.new('lm', size, size, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; tn.image = im; out = {}
        for name, L in layers.items():
            w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[1].default_value = 0; lo = None
            if 'sky' in L: bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1.0
            if 'glow' in L:
                d = Vector((L['glow'][0], -L['glow'][2], L['glow'][1])).normalized(); t = w.node_tree; g = t.nodes.new('ShaderNodeNewGeometry'); dt = t.nodes.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; dt.inputs[1].default_value = -d; t.links.new(g.outputs['Incoming'], dt.inputs[0]); mr = t.nodes.new('ShaderNodeMath'); mr.operation = 'POWER'; mx = t.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = 0; t.links.new(dt.outputs['Value'], mx.inputs[0]); t.links.new(mx.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = L.get('pow', 6); mu = t.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = L.get('k', 5); t.links.new(mr.outputs[0], mu.inputs[0]); bg.inputs[0].default_value = (1, 1, 1, 1); t.links.new(mu.outputs[0], bg.inputs[1])
            if 'lamp' in L: l = bpy.data.lights.new('l', 'POINT'); l.energy = L.get('w', 40); l.shadow_soft_size = L.get('r', .05); lo = bpy.data.objects.new('l', l); p = L['lamp']; lo.location = (p[0], -p[2], p[1]); sc.collection.objects.link(lo)
            if 'sun' in L: l = bpy.data.lights.new('l', 'SUN'); l.energy = 3.14; l.angle = L.get('soft', .04); lo = bpy.data.objects.new('l', l); d = Vector((L['sun'][0], -L['sun'][2], L['sun'][1])); lo.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(lo)
            
            for i_, k_ in enumerate([o] + ([ghosts] if ghosts else [])): [x_.select_set(x_ is k_) for x_ in bpy.context.scene.objects]; bpy.context.view_layer.objects.active = k_; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=margin, use_clear=i_ == 0)
            a = np.array(im.pixels[:], np.float32).reshape(size, size, 4)[:, :, 0].copy(); out[name] = a
            if lo: bpy.data.objects.remove(lo, do_unlink=True)
        return out
def clean(A, uv_mask=None, it=2):
    """takes the grain out of a baked picture without washing out its edges"""
    A = np.sqrt(np.maximum(A, 0)); 
    for _ in range(it):
        acc = np.zeros_like(A); w = np.zeros_like(A)
        for dy in range(-2, 3):
            for dx in range(-2, 3): B = np.roll(A, (dy, dx), (0, 1)); g = np.exp(-(dx * dx + dy * dy) / 3.5) * np.exp(-((A - B) / (.05 + .10 * A)) ** 2) * (B > 1e-4); acc += B * g; w += g
        A = np.where(w > 0, acc / np.maximum(w, 1e-6), A)
    return A ** 2
# ------------------------------------------------------------------ surfaces, 2 m × 2 m each, painted with the same brush as the people
def surfaces(size=512, style='film', seed=4):
    rng = np.random.default_rng(seed); n = size; y, x = np.meshgrid((np.arange(n) + .5) / n, (np.arange(n) + .5) / n, indexing='ij'); col, hgt, glo = [], [], []; TW = lambda c, o=3: tn(n, c, rng, o)
    def cells(P_, k=2, jx=1., jy=1.):
        from scipy.spatial import cKDTree; Q = np.concatenate([P_ + [a, b] for a in (-1, 0, 1) for b in (-1, 0, 1)]); t = cKDTree(Q * [jx, jy]); d, i = t.query(np.stack([y, x], -1).reshape(-1, 2) * [jx, jy], k); return d.reshape(n, n, k), (i % len(P_)).reshape(n, n, k)
    def flat(rgb, var=.05): return np.tile(np.array(rgb, np.float32), (n, n, 1)) * (1 + var * TW(90))[..., None] * (1 + .5 * var * np.stack([TW(50), 0 * x, -TW(50)], -1))
    # plaster: lime over rubble, patched, stained where rain ran
    h = .45 * TW(120) + .22 * TW(28) + .10 * TW(9); c = flat((.80, .74, .63), .07); st = np.clip(TW(70) - .5, 0, 1); c -= st[..., None] * np.array([.10, .12, .13]); chips = step01(1.75, 2.1, TW(60) + .35 * TW(14)); c = c * (1 - .8 * chips[..., None]) + np.array([.62, .51, .39]) * .8 * chips[..., None]; h = h * .8 - chips * 1.0; col.append(c); hgt.append(h * .006); glo.append(.10 + 0 * x)
    # stone: courses of blocks, each its own tone, mortar between
    rows = 7; r = (y * rows + .10 * TW(120)); ri = np.floor(r).astype(int) % rows; fr = r - np.floor(r); m = np.zeros((n, n)); tone = np.zeros((n, n, 3)); hb = np.zeros((n, n))
    for q in range(rows):
        k = rng.integers(3, 6); e = np.sort((np.arange(k) + rng.uniform(-.28, .28, k)) / k); xx = (x + .012 * TW(60)) % 1; j = np.searchsorted(e, xx) % k; l = e[(j - 1) % k]; wd = (e[j] - l) % 1; fx = ((xx - l) % 1); dx = np.minimum(fx, wd - fx) * rows; dy = np.minimum(fr, 1 - fr); d = np.minimum(dx, dy); s = ri == q; m[s] = d[s]; tn_ = rng.normal(0, .06, (k, 1)) + rng.normal(0, .018, (k, 3)); tone[s] = tn_[j[s]]; hb[s] = rng.normal(0, .3, k)[j[s]]
    mor = step01(.13, .04, m + .035 * TW(20)); c = np.array([.60, .55, .47]) + tone + (.05 * TW(40))[..., None] + (.03 * TW(8))[..., None]; c = c * (1 - mor[..., None]) + np.array([.55, .49, .39]) * mor[..., None] * (1 + .08 * TW(12))[..., None]; h = step01(.02, .30, m) * 1.5 + hb * .5 + .35 * TW(26) + .16 * TW(8); col.append(c); hgt.append(h * .011); glo.append(.14 + .05 * (1 - mor))
    # wood: boards along x, grain, cracks, knots
    bd = 8; bi = np.floor(y * bd).astype(int); fy = y * bd - bi; tnb = rng.normal(0, .05, bd)[bi]; g = tn(n, 14, rng, 3, stretch=9) + .6 * tn(n, 5, rng, 2, stretch=14); ga = step01(.07, .0, np.minimum(fy, 1 - fy)); c = np.array([.42, .31, .22]) * (1 + tnb * 2)[..., None] * (1 + .13 * g)[..., None]; c = c * (1 - .7 * ga)[..., None]; col.append(c); hgt.append((g * .35 - ga * 2.2) * .005); glo.append(.22 + .06 * g)
    # cobble: river stones set in earth
    P_ = np.array([[(i + .5 + rng.uniform(-.33, .33)) / 15, (j + .5 * (i % 2) + .5 + rng.uniform(-.33, .33)) / 13] for i in range(15) for j in range(13)]) % 1; d, i = cells(P_); e = d[..., 1] - d[..., 0]; s = step01(.002, .024, e + .003 * TW(10)); t = rng.normal(0, .065, (len(P_), 1)) + rng.normal(0, .015, (len(P_), 3)); c = (np.array([.50, .47, .42]) + t[i[..., 0]] + (.04 * TW(12))[..., None]) * (.55 + .45 * s)[..., None]; ea = 1 - s; c = c * (1 - ea[..., None]) + np.array([.34, .28, .21]) * ea[..., None]; h = np.sqrt(np.clip(e / .045, 0, 1)) * 1.6 + .1 * TW(9) + rng.normal(0, .25, len(P_))[i[..., 0]] * s; col.append(c); hgt.append(h * .013); glo.append(.12 + .22 * s)
    # clay (pots, roof tiles): nearly plain, turned lines, lichen
    c = flat((.68, .42, .28), .09); li = step01(1.0, 1.35, TW(26) + .3 * TW(8)); c = c * (1 - .5 * li[..., None]) + np.array([.62, .58, .42]) * .5 * li[..., None]; col.append(c); hgt.append((.3 * TW(34) + .2 * TW(9) + .15 * np.sin(y * 2 * np.pi * 40)) * .004); glo.append(.20 + 0 * x)
    # brick: thin long bricks, thick lime joints
    R = 22; r = y * R; ri = np.floor(r).astype(int); fr = r - ri; xx = (x * 6 + .5 * (ri % 2) + .02 * TW(40)); bi = np.floor(xx).astype(int) % 6; fx = xx - np.floor(xx); d = np.minimum(np.minimum(fx, 1 - fx) * 3.4, np.minimum(fr, 1 - fr)); mor = step01(.24, .10, d + .06 * TW(12)); t = rng.normal(0, .055, (R, 6, 1)) + rng.normal(0, .015, (R, 6, 3)); c = (np.array([.60, .37, .26]) + t[ri % R, bi] + (.03 * TW(10))[..., None]) * (1 - mor[..., None]) + np.array([.70, .63, .52]) * mor[..., None]; col.append(c); hgt.append((step01(.05, .3, d) + .2 * TW(9)) * .006); glo.append(.12 + 0 * x)
    c = flat((.17, .165, .17), .16) + (np.clip(TW(18), 0, 1) * .10)[..., None] * np.array([1.2, .7, .4]); col.append(c); hgt.append((.4 * TW(16) + .3 * TW(6)) * .003); glo.append(.50 + .1 * TW(20))
    g = tn(n, 6, rng, 2, stretch=10); c = np.array([.66, .54, .33]) * (1 + .22 * g)[..., None] * (1 + .1 * TW(40))[..., None]; col.append(c); hgt.append(g * .006); glo.append(.18 + 0 * x)
    C_, N_ = [], []
    for i, (c, h, g) in enumerate(zip(col, hgt, glo)):
        px = 2.0 / n; gy, gx = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * px), (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px); nm = np.stack([-gx, gy, 1 + 0 * h], -1); hs = (h - h.mean()) / (h.std() + 1e-6); cav = np.clip(.5 + .28 * hs, 0, 1); A = np.concatenate([np.clip(c, 0, 1), unit(nm)], -1).astype(np.float32); j = np.array([.016, .015, .015, .05, .05, .02], np.float32); hor = TILES[i] in ('wood', 'straw', 'brick'); fl = (np.zeros((n, n)) if hor else np.pi * .5 * TW(110)) + .3 * TW(60); fl = fl.astype(np.float32); s_ = size / 512
        if style == 'film' and TILES[i] != 'brick': A = tdabs(A, fl, rng, int(26 * s_), 2.6 if not hor else 5, 'brush', 1.7, .35, j); A = tdabs(A, fl, rng, int(12 * s_), 2.6 if not hor else 5, 'brush', 1.2, .4, j * .7)
        elif style == 'film': A = tdabs(A, fl, rng, int(10 * s_), 2.6, 'brush', 1.6, .2, j * .7)
        elif style == 'carved': A = tdabs(A, fl, rng, int((13 if TILES[i] == 'brick' else 30) * s_), 2.2 if not hor else 4, 'chisel', 2.4, .3, j)
        C_.append(np.concatenate([A[..., :3], cav[..., None]], -1)); q = unit(A[..., 3:]); N_.append(np.concatenate([q * .5 + .5, g[..., None]], -1))
    return np.stack(C_), np.stack(N_)
def surfaces_egypt(size=512, seed=7):
    """the same eight places in the picture, filled with what a poor street in Egypt is made of: 0 mud plaster · 1 mud brick, dried in the sun, straw in it · 2 old wood · 3 trodden earth · 4 clay · 5 reed mat · 6 coarse linen · 7 straw"""
    rng = np.random.default_rng(seed); n = size; y, x = np.meshgrid((np.arange(n) + .5) / n, (np.arange(n) + .5) / n, indexing='ij'); col, hgt, glo = [], [], []; TW = lambda c, o=3, st=1: tn(n, c, rng, o, stretch=st)
    from PIL import ImageDraw
    def bits(k, ln, wd=1.3, ang=None, spread=np.pi):
        """k bits of straw lying in it, ln pixels long; → how much straw is here, and which bit"""
        z = 2; im = Image.new('F', (n * 3 * z, n * 3 * z)); d = ImageDraw.Draw(im); 
        for i in range(k):
            px, py = rng.uniform(0, n, 2); a = rng.uniform(0, np.pi) if ang is None else ang + rng.normal(0, spread); l = ln * rng.uniform(.4, 1.3) / 2; b = rng.uniform(-.3, .3); t = float(rng.uniform(.45, 1)); q = [(px + np.cos(a + b * u) * l * u, py + np.sin(a + b * u) * l * u) for u in (-1, 0, 1)]
            for ox in (0, 1, 2):
                for oy in (0, 1, 2): d.line([((c + ox * n) * z, (e + oy * n) * z) for c, e in q], fill=t, width=max(1, int(round(wd * z * rng.uniform(.7, 1.2)))))
        return np.asarray(im.resize((n * 3, n * 3), Image.BILINEAR))[n:2 * n, n:2 * n].copy()
    def cracks(k, wd): 
        from scipy.spatial import cKDTree; P_ = rng.uniform(0, 1, (k, 2)); Q = np.concatenate([P_ + [a, b] for a in (-1, 0, 1) for b in (-1, 0, 1)]); w = .018 * np.stack([TW(40), TW(40)], -1); d, _ = cKDTree(Q).query((np.stack([y, x], -1) + w).reshape(-1, 2), 2); e = (d[:, 1] - d[:, 0]).reshape(n, n); return step01(wd, 0, e) * step01(-.2, .7, TW(110))
    flat = lambda rgb, var=.05: np.tile(np.array(rgb, np.float32), (n, n, 1)) * (1 + var * TW(90))[..., None] * (1 + .10 * var * np.stack([TW(50), 0 * x, -TW(50)], -1)); mix = lambda c, k, rgb: c * (1 - k[..., None]) + np.array(rgb, np.float32) * k[..., None]; STRAW = (.80, .68, .44)
    # mud plaster, put on by hand: wide smears, straw, a few cracks
    sm = TW(60, 3, 3); st = bits(900, 20); cr = cracks(9, .0042) * step01(.1, .9, TW(150, 2)); c = flat((.62, .52, .405), .08) * (1 + .045 * sm)[..., None]; c = mix(c, .62 * st, STRAW); c = mix(c, .40 * cr, (.40, .32, .24)); col.append(c); hgt.append((.55 * TW(120) + .42 * sm + .12 * TW(9) + .45 * st - .9 * cr) * .006); glo.append(.08 + 0 * x)
    # mud brick: 33 × 10 cm, no two alike, corners gone round, mud between
    R, B = 20, 6; yy = y * R + .13 * TW(70); ri = np.floor(yy).astype(int); fr = yy - ri; xx = x * B + .5 * (ri % 2) + .05 * TW(50); bi = np.floor(xx).astype(int) % B; fx = xx - np.floor(xx); d = np.minimum(np.minimum(fx, 1 - fx) * 3.3, np.minimum(fr, 1 - fr)) + .05 * TW(14); rk = rng.normal(0, 1, (R, B)); ck = rng.normal(0, .006, (R, B, 3)) + rng.normal(0, .032, (R, B, 1)); wear_ = np.clip(rng.normal(0, 1, (R, B)), 0, 2)[ri % R, bi]
    m = step01(.05, .20 + .06 * wear_, d); st = bits(1500, 17); c = np.array([.60, .495, .38]) + ck[ri % R, bi] + (.03 * TW(30))[..., None] + (.022 * TW(8))[..., None]; c = c * m[..., None] + np.array([.55, .46, .36]) * (1 - m)[..., None] * (1 + .08 * TW(16))[..., None]; c = mix(c, .60 * st, STRAW); hole = step01(1.7, 2.1, TW(12)) * m; c = c * (1 - .35 * hole)[..., None]; col.append(c); hgt.append((step01(0, .42, d) * 1.5 + rk[ri % R, bi] * .32 * m + .35 * TW(24) + .15 * TW(8) + .35 * st - 1.0 * hole) * .009); glo.append(.07 + 0 * x)
    # wood: crooked boards of a small tree, gray with age
    bd = 11; w = y * bd + .10 * TW(120, 2, 3); bi = np.floor(w).astype(int) % bd; fy = w - np.floor(w); tb = rng.normal(0, .06, bd)[bi]; g = TW(14, 3, 9) + .6 * TW(5, 2, 14); ga = step01(.08, 0, np.minimum(fy, 1 - fy)); c = np.array([.47, .385, .295]) * (1 + tb * 2)[..., None] * (1 + .15 * g)[..., None] * (1 - .7 * ga)[..., None]; col.append(c); hgt.append((g * .42 - ga * 2.4) * .005); glo.append(.18 + .05 * g)
    # trodden earth: smooth where feet go, dust, crumbs of straw, some small stones pressed in
    st = bits(750, 15); pb = step01(1.55, 1.9, TW(11, 2)); tr = TW(150, 2); c = flat((.60, .50, .385), .07) * (1 + .05 * tr)[..., None]; c = mix(c, .55 * pb, (.66, .60, .51)); c = mix(c, .70 * st, STRAW); cr = cracks(7, .004) * step01(.2, 1., TW(150, 2)); c = mix(c, .3 * cr, (.42, .34, .26)); col.append(c); hgt.append((.6 * tr + .25 * TW(26) + .10 * TW(7) + .5 * pb + .4 * st - .8 * cr) * .006); glo.append(.10 + .07 * np.clip(tr, 0, 1))
    c = flat((.68, .45, .31), .08); so = np.clip(TW(60) - .5, 0, 1.5); c = c * (1 - .12 * so)[..., None]; col.append(c); hgt.append((.3 * TW(34) + .2 * TW(9) + .18 * np.sin(y * 2 * np.pi * 44)) * .004); glo.append(.18 + 0 * x)
    # reed mat: flat reeds side by side, a cord round them every hand's breadth
    k = 64; w = y * k + .16 * TW(60); ri = np.floor(w).astype(int) % k; fy = w - np.floor(w); rd = np.sin(fy * np.pi); cd = 14; cx = x * cd + .03 * TW(30); fx = cx - np.floor(cx); cord = step01(.10, .05, np.abs(fx - .5)); tw_ = .5 + .5 * np.sin((y * k / 2 + np.floor(cx) * .5) * 2 * np.pi); tr = rng.normal(0, .060, (k, 1)) + rng.normal(0, .010, (k, 3)); br = step01(.75, 1.4, TW(34)) * .5; c = (np.array([.70, .585, .37]) + tr[ri] + (.05 * TW(10, 2, 8))[..., None]) * (.55 + .45 * rd ** .6)[..., None] * (1 - .25 * br)[..., None]; c = mix(c, cord * (.55 + .45 * tw_), (.62, .50, .30)); col.append(c); hgt.append((rd * 1.2 + cord * (1.0 + .9 * tw_) + .2 * TW(9)) * .0035); glo.append(.18 + 0 * x)
    # coarse linen, undyed: threads thick and thin, soft creases
    k = 116; th = lambda a, o: np.sin(a * k * 2 * np.pi) * (.6 + .4 * o); sl = np.clip(TW(5, 2, 16) - .8, 0, 1) + np.clip(TW(5, 2, 16).T - .9, 0, 1); f = TW(110, 2) + .4 * TW(40, 2); wv = th(x, TW(30)) * .5 + th(y, TW(30)) * .5; c = flat((.80, .725, .59), .035) * (1 + .035 * wv + .10 * sl + .035 * f)[..., None]; col.append(c); hgt.append((f * 1.6 + wv * .10 + sl * .3) * .0045); glo.append(.08 + 0 * x)
    # straw, as it lies in a bundle
    s1 = bits(5200, 90, 2.0, 0, .07); g = TW(5, 2, 12); c = np.array([.735, .60, .36]) * (.55 + .55 * s1 + .10 * g)[..., None]; c = c * (1 + rng.normal(0, .02) + .06 * TW(40))[..., None]; col.append(c); hgt.append((s1 * 2.2 + .5 * g) * .005); glo.append(.26 + 0 * x)
    C_, N_ = [], []
    for i, (c, h, g) in enumerate(zip(col, hgt, glo)):
        px = 2.0 / n; gy, gx = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * px), (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px); nm = np.stack([-gx, gy, 1 + 0 * h], -1); hs = (h - h.mean()) / (h.std() + 1e-6); cav = np.clip(.5 + .28 * hs, 0, 1); A = np.concatenate([np.clip(c, 0, 1), unit(nm)], -1).astype(np.float32); j = np.array([.016, .015, .013, .05, .05, .02], np.float32); hor = i in (2, 5, 7); fl = (np.zeros((n, n)) if hor else np.pi * .5 * TW(110)) + .3 * TW(60); fl = fl.astype(np.float32); keep = A
        for sz, w, o in ((26, 1.7, .55), (12, 1.2, .55)):                    # painted like all the rest, but the straw stays sharp enough to be straw
            if i in (5, 6): sz = sz // 2; o = .35
            A = A * (1 - o) + tdabs(A, fl, rng, sz, 2.6 if not hor else 6, 'brush', w, .3, j) * o
        C_.append(np.concatenate([A[..., :3], cav[..., None]], -1)); q = unit(A[..., 3:]); N_.append(np.concatenate([q * .5 + .5, np.clip(g, 0, 1)[..., None]], -1))
    return np.stack(C_), np.stack(N_)
def step01(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def tn(n, cell, rng, octaves=3, stretch=1):
    """clouds that repeat without a seam"""
    from scipy.ndimage import map_coordinates; out = np.zeros((n, n), np.float32); a = 1.; tot = 0
    for o in range(octaves):
        gy, gx = max(2, int(round(n / cell * 2 ** o))), max(2, int(round(n / cell / stretch * 2 ** o))); g = rng.standard_normal((gy, gx)).astype(np.float32); Y, X = np.meshgrid(np.arange(n) * gy / n, np.arange(n) * gx / n, indexing='ij'); fy, fx = np.floor(Y), np.floor(X); sy, sx = Y - fy, X - fx; sy, sx = sy * sy * (3 - 2 * sy), sx * sx * (3 - 2 * sx); out += a * map_coordinates(g, [fy + sy, fx + sx], order=1, mode='grid-wrap'); tot += a * a; a *= .5
    return out / np.sqrt(tot) * 1.4
def tdabs(T, fl, rng, size, ar, kind, cover, wob, j):
    p = size; pad = lambda A: np.pad(A, ((p, p), (p, p)) + ((0, 0),) * (A.ndim - 2), mode='wrap'); st = rng.bit_generator.state; o = dabs(pad(T), pad(fl), rng, size, ar, kind, cover, wob, None, False, j); a = o[p:-p, p:-p].copy(); w = np.minimum(np.minimum(np.arange(T.shape[0])[:, None], T.shape[0] - 1 - np.arange(T.shape[0])[:, None]), np.minimum(np.arange(T.shape[1])[None], T.shape[1] - 1 - np.arange(T.shape[1])[None])) / p
    s = np.roll(o, (-p + 0, -p + 0), (0, 1))[:T.shape[0], :T.shape[1]]; b = tdabs2(T, fl, rng, size, ar, kind, cover, wob, j) ; k = np.clip(w, 0, 1)[..., None]; k = k * k * (3 - 2 * k); return a * k + b * (1 - k)
def tdabs2(T, fl, rng, size, ar, kind, cover, wob, j):
    """the same, shifted half a picture, to cover the seam"""
    h, w = T.shape[:2]; r = lambda A, q: np.roll(A, (q * h // 2, q * w // 2), (0, 1)); return r(dabs(r(T, 1), r(fl, 1), rng, size, ar, kind, cover, wob, None, False, j), -1)
def save_surfaces(path, C_, N_):
    q = lambda A: Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8)); n = C_.shape[1]
    for nm, A in (('c', C_), ('n', N_)): B = A.reshape(-1, n, 4); q(B[..., :3]).save(f'{path}_{nm}.webp', quality=88, method=5); q(B[..., 3]).save(f'{path}_{nm}a.webp', quality=78, method=5)
def save_set(path, S, L, order, extra=None):
    """the set as the game reads it: corners in millimetres, the light layers in one picture (square-rooted, × the layer's own top)"""
    P = S.P2.reshape(-1, 3); N = S.N.reshape(-1, 3); uv = S.UV2.reshape(-1, 2); K_ = np.repeat(S.K, 3); C_ = S.C.reshape(-1, 3) if S.C.ndim == 3 else np.repeat(S.C, 3, 0); a = np.concatenate([np.round(P * 1000), np.round(N * 127), np.round(uv * 65535), K_[:, None], np.round(np.clip(C_, 0, 1) * 255), np.repeat(S.G_, 3)[:, None]], 1).astype(np.int64); u, inv = np.unique(a, axis=0, return_inverse=True); meta = dict(n=len(u), nt=len(inv), tiles=TILES, layers=order, top=[], buf={}, **(extra or {})); parts = []
    size = L[order[0]].shape[0]; img = np.zeros((size, size, 4), np.float32)
    for i, k in enumerate(order): A = clean(L[k]); top = float(np.percentile(A, 99.7)); meta['top'].append(top); img[..., i] = np.sqrt(np.clip(A / top, 0, 1))
    if S.PUV is not None: yy = np.clip((S.PUV[:, 1] * size).astype(int), 0, size - 1); xx = np.clip((S.PUV[:, 0] * size).astype(int), 0, size - 1); g = np.zeros((len(yy), 4), np.float32); [g.__setitem__((slice(None), i), clean(L[k], it=1)[yy, xx]) for i, k in enumerate(order)]; meta['probes'] = S.pg
    def put(name, A): meta['buf'][name] = [sum(map(len, parts)), A.size, A.dtype.name]; b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4))
    p4 = np.zeros((len(u), 4), np.int16); p4[:, :3] = u[:, :3]; p4[:, 3] = u[:, 8]; put('pos', p4); n4 = np.zeros((len(u), 4), np.int8); n4[:, :3] = u[:, 3:6]; put('nrm', n4); put('uv', u[:, 6:8].astype(np.uint16)); c4 = np.zeros((len(u), 4), np.uint8); c4[:, :4] = u[:, 9:13]; put('col', c4); put('idx', inv.astype(np.uint16 if len(u) < 65536 else np.uint32).ravel())
    if S.PUV is not None: put('probes', g.astype(np.float32).ravel())
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(path + '.set', 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts)); q = lambda A: Image.fromarray((np.clip(A, 0, 1)[::-1] * 255 + .5).astype(np.uint8)); q(img[..., :3]).save(path + '_l.webp', quality=92, method=5); q(img[..., 3]).save(path + '_la.webp', quality=88, method=5); print(path, 'corners', len(u), 'triangles', len(inv) // 3)
