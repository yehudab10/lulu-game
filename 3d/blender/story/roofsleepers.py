"""WHOEVER SLEEPS ON THE ROOF, for a second in passing (look/roofsleepers.js puts them there, twelve in two draws): a blanket that has really fallen on somebody, a head, a forearm, two feet. About 800 triangles each.
  python roofsleepers.py <out folder>     → roof.sleepers     (bpy, numpy, pillow, scipy)
Heads, hands and feet are our own people's (assets/story/people/<who>_s.person, blender/story/person.py), eyes closed, with far fewer corners; their colors lie on the corners, no pictures. The blankets: cloth dropped in Blender over a body of balls, twice for each of them (on his side, on his back), read off on one small grid, so that one shape turns into the other.
A sleeper's own space: metres, y up, the ground at 0, his head toward −z, on his side he looks to +x."""
import sys, os, io, json, struct, math, numpy as np, bpy, bmesh
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
HERE = os.path.dirname(os.path.abspath(__file__)); PEOPLE = os.path.join(HERE, '../../assets/story/people/')
WHO = ['roadman', 'shimonpots', 'oldman', 'neighborman']; LINEN = ['#a8987a', None, '#8f6f52', '#a3895e']          # (the cloth on his head, when it isn't his own color)
NX, NZ = 12, 15          # corners of the blanket without its hem
unit = lambda q: q / np.maximum(np.linalg.norm(q, axis=-1, keepdims=True), 1e-9); lin = lambda h: np.array([(lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
def add(name, V, F): me = bpy.data.meshes.new(name); me.from_pydata([list(map(float, q)) for q in V], [], [list(map(int, f)) for f in F]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; return o
# ---- a person's own parts
def person(who, linen):
    f = open(PEOPLE + who + '_s.person', 'rb').read(); n = struct.unpack('<I', f[4:8])[0]; m = json.loads(f[8:8 + n]); A = lambda k: np.frombuffer(f, m['buf'][k][2], m['buf'][k][1], 8 + n + m['buf'][k][0]); P = A('pos').reshape(-1, 4).astype(float); slot = np.round(P[:, 3]).astype(int); P = P[:, :3] / m['q']; I = A('idx').reshape(-1, 3).astype(int)
    for s in 'LR': d = A('d_blink' + s).reshape(-1, 6)[:, :3] / m['q']; P[A('m_blink' + s)] += d * 1.03
    im = np.asarray(Image.open(PEOPLE + who + '_c.webp').convert('RGB')).astype(float) / 255; uv = A('uv').reshape(-1, 2) / 65535; h, w = im.shape[:2]; im = np.stack([gaussian_filter(im[..., i], .0012 * w) for i in range(3)], -1); px = im[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
    T = np.ones((8, 3)); 
    for i, s in enumerate(['skin', 'main', 'second', 'linen', 'leather', 'hair', 'eye', 'fixed']):
        if s in m['tints']: T[i] = lin(linen if linen and s == 'linen' else m['tints'][s])
        if 1 <= i <= 4: l = T[i] @ [.3, .59, .11]; T[i] = (T[i] * .88 + l * .12) * 1.7
    C = px * px * (px * .3 + .7) * T[slot]
    def take(names, keep=None, tris=None, front=None):
        F = np.concatenate([I[m['parts'][k][2] // 3:(m['parts'][k][2] + m['parts'][k][3]) // 3] for k in names if k in m['parts']])
        if keep is not None: F = F[keep(P[F].mean(1))]
        us, inv = np.unique(np.round(P[F.ravel()] * 40).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); cnt = np.bincount(inv).astype(float); av = lambda q: np.stack([np.bincount(inv, q[F.ravel()][:, i]) for i in range(3)], -1) / cnt[:, None]; V, K = av(P), av(C); G = inv.reshape(-1, 3); G = G[(G[:, 0] != G[:, 1]) & (G[:, 1] != G[:, 2]) & (G[:, 0] != G[:, 2])]
        clear(); o = add('p', V, G); S0 = V, K
        if tris and tris < len(G):
            md = o.modifiers.new('d', 'DECIMATE'); md.ratio = tris / len(G); md.use_collapse_triangulate = True
            if front is not None: vg = o.vertex_groups.new(name='w'); wt = front(V); [vg.add([i], float(wt[i]), 'REPLACE') for i in range(len(V))]; md.vertex_group = 'w'; md.vertex_group_factor = 1.0; md.invert_vertex_group = False
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = np.array([v.co for v in me.vertices]); G = np.array([p.vertices for p in me.polygons]); fn = np.cross(V[G[:, 1]] - V[G[:, 0]], V[G[:, 2]] - V[G[:, 0]]); N = np.zeros_like(V); [np.add.at(N, G[:, i], fn) for i in range(3)]
        d, ix = cKDTree(S0[0]).query(V, k=4); wt = np.exp(-(d / .55) ** 2) + 1e-6; K = (S0[1][ix] * wt[..., None]).sum(1) / wt.sum(1)[:, None]; return V, unit(N), np.clip(K, 0, 1), G
    J = m['J']; eye = np.array(J['eye']); neck = J['neck'][1]
    # the head: the face keeps more of its corners than the back of it
    face = lambda V: np.clip(1 - step(5, 9, V[:, 2]) * step(neck + 6, neck + 9, V[:, 1]) * .9, .02, 1)
    if 'kerchief' in m['parts']:          # cloth and skin don't run into each other, and there is no head under the cloth
        k0, kn = m['parts']['kerchief'][:2]; kv = P[k0:k0 + kn]; T_ = cKDTree(kv); rim = kv[kv[:, 2] > 5, 1].min(); a = take(['head'], lambda c: (c[:, 1] > neck - 1.5) & ((T_.query(c)[0] > 1.7) | (c[:, 2] > 5) & (c[:, 1] < rim + 2.5)), 150, face); b = take(['kerchief', 'ktail'], None, 70); head = tuple(np.concatenate([x, y + (len(a[0]) if i == 3 else 0)]) for i, (x, y) in enumerate(zip(a, b)))
    else: head = take(['head'], lambda c: c[:, 1] > neck - 1.5, 232, face)
    V, N, K, G = head
    # closed eyes, brows, a mouth: too small for so few corners, so they lie on the face, two triangles each
    h0, hn = m['parts']['head'][:2]; hv = P[h0:h0 + hn]; t0, tn = m['parts']['teethes'][:2]; my = P[t0:t0 + tn, 1].mean(); hair = T[5] * .30; skin = np.median(K[(V[:, 2] > 8)], 0); G = list(map(list, G))
    for x, y, w, h, tilt, c in [(-3.1, eye[1] - .75, 1.45, .34, .12, skin * .30), (3.1, eye[1] - .75, 1.45, .30, -.12, skin * .30), (-3.2, eye[1] + 1.75, 1.8, .42, .10, hair * .5 + skin * .30), (3.2, eye[1] + 1.75, 1.8, .42, -.10, hair * .5 + skin * .30), (0, my, 2.1, .30, 0, skin * [.42, .28, .28])]:
        q = []
        for a_, b_ in ((-1.1, -.15), (.2, -.55), (1.1, -.15), (-.1, .5)): px, py = x + a_ * w, y + b_ * h * 2 + a_ * w * tilt * (1 if x else 0); n_ = hv[(np.abs(hv[:, 0] - px) < 1.1) & (np.abs(hv[:, 1] - py) < 1.1)]; q.append([px, py, (n_[:, 2].max() if len(n_) else 9.5) + .30])
        k = len(V); V = np.concatenate([V, q]); N = np.concatenate([N, np.tile(unit(np.array([x * .06, .1, 1.])), (4, 1))]); K = np.concatenate([K, np.tile(c, (4, 1))]); G += [[k, k + 1, k + 2], [k, k + 2, k + 3]]
    G = np.array(G)
    V = (V - [0, neck, 0]) * .01; head = (V, N, K, G)
    # a forearm: the elbow at 0, the fingers toward −y; the palm looks to −z
    e, w_ = np.array(J['elbow']), np.array(J['wrist']); V, N, K, G = take(['handLb', 'handLp', 'uparmL'], lambda c: c[:, 1] < e[1] + 4, 76); y = unit(e - w_); x = np.array([0, 0, 1.]); x = unit(x - y * (x @ y)); R = np.stack([x, y, np.cross(x, y)]); V = (V - e) @ R.T * .01; N = N @ R.T; arm = (V, N, K, G)
    # a foot: the ankle at 0, the toes to +z
    a = np.array(J['ankle']); V, N, K, G = take(['footL1', 'footL0'], lambda c: c[:, 1] < a[1] + 11, 54); V = (V - a) * .01; hi = step(.03, .14, V[:, 1]); V[:, [0, 2]] *= (1 - .35 * hi)[:, None]; V[:, 1] = np.minimum(V[:, 1], .10 + (V[:, 1] - .10) * .15)
    # so few corners make claws of toes: the gaps between them are filled, their colors stay
    f = V[:, 2] > .10; tip = np.polyfit(V[f, 0], V[f, 2], 1, w=np.maximum(V[f, 2] - .09, 0) ** 2); t = step(.12, .165, V[:, 2]); mid = V[f, 0].mean(); V[:, 2] += (np.polyval(tip, V[:, 0]) + .012 - 9. * (V[:, 0] - mid) ** 2 - V[:, 2]) * t * .85
    foot = (V, N, K, G); return head, arm, foot
# ---- cloth over a body of balls
def capsules(L):
    clear(); mb = []; bm = bmesh.new()
    for a, b, r0, r1 in L:
        a, b = np.array(a, float), np.array(b, float); n = max(1, int(np.linalg.norm(b - a) / .025))
        for i in range(n + 1): t = i / n; p = a + (b - a) * t; bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r0 + (r1 - r0) * t, matrix=__import__('mathutils').Matrix.Translation((p[0], -p[2], p[1])))
    me = bpy.data.meshes.new('body'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('body', me); bpy.context.scene.collection.objects.link(o); md = o.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = .014; md.use_smooth_shade = True; m2 = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); clear_ = bpy.data.objects.remove(o); o = bpy.data.objects.new('body', m2); bpy.context.scene.collection.objects.link(o); return o
def fall(L, seed, wide=.98, z0=-.41, z1=.70, turn=0.):
    body = capsules(L); r = np.random.default_rng(seed); nx, nz = 45, 57; u, t = np.meshgrid(np.linspace(-.5, .5, nx), np.linspace(0, 1, nz)); no = lambda s: gaussian_filter(r.normal(0, 1, u.shape), s) * s * 3.2
    x = u * wide * .90 + turn * (t - .5); z = z0 + (z1 - z0) * t; y = .43 + .030 * np.sin(u * 40 + 3 * no(6) + seed) + .035 * no(4); V = np.stack([x.ravel(), -z.ravel(), y.ravel()], -1); a = np.arange(nx * nz).reshape(nz, nx); F = np.stack([a[:-1, :-1], a[1:, :-1], a[1:, 1:], a[:-1, 1:]], -1).reshape(-1, 4)
    bpy.context.view_layer.objects.active = body; body.modifiers.new('c', 'COLLISION'); body.collision.thickness_outer = .010; body.collision.cloth_friction = 18; fl = add('floor', [(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [(0, 1, 2, 3)]); fl.modifiers.new('c', 'COLLISION'); fl.collision.thickness_outer = .008; fl.collision.cloth_friction = 30
    o = add('cloth', V, F); c = o.modifiers.new('cl', 'CLOTH'); s = c.settings; s.quality = 5; s.mass = .5; s.tension_stiffness = s.compression_stiffness = 22; s.shear_stiffness = 8; s.bending_stiffness = 1.6; s.air_damping = 1.6; s.tension_damping = s.compression_damping = 12; c.collision_settings.collision_quality = 2; c.collision_settings.distance_min = .008; c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .012; sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = 60; c.point_cache.frame_start = 1; c.point_cache.frame_end = 60
    for f in range(1, 61): sc.frame_set(f); bpy.context.view_layer.update()
    Q = np.array([v.co for v in o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh().vertices]); return np.stack([Q[:, 0], Q[:, 2], -Q[:, 1]], -1).reshape(nz, nx, 3)
def read(Q):
    """the fallen cloth on the small grid: where, how the light falls there (of the fine one), how deep in a fold; and a hem down to the ground"""
    S = np.stack([gaussian_filter(Q[..., i], .6, mode='nearest') for i in range(3)], -1); dz, dx = np.gradient(S, axis=0), np.gradient(S, axis=1); N = unit(np.cross(dz, dx)); N *= np.sign(N[..., 1:2].mean()); wide = np.stack([gaussian_filter(Q[..., i], 3.4, mode='nearest') for i in range(3)], -1); deep = np.clip(((wide - S) * N).sum(-1) / .022, 0, 1); low = 1 - step(.0, .10, S[..., 1]) * .28 - .0; ao = np.clip(1 - .50 * deep, .35, 1) * (.72 + .28 * step(.0, .12, S[..., 1]))
    # it reaches from his chin to his ankles, whatever it slid; the top edge a little straighter than it fell
    top, end = S[0, :, 2].mean(), S[-1, :, 2].mean(); S[..., 2] = -.365 + (S[..., 2] - top) / (end - top) * .985; w = (1 - step(0, .25, np.linspace(0, 1, S.shape[0])))[:, None]; S[..., 2] += (-.365 - S[:1, :, 2]) * w * .55; w2 = step(.80, 1, np.linspace(0, 1, S.shape[0]))[:, None]; S[..., 2] += (.62 - S[-1:, :, 2]) * w2 * .55
    jz = np.linspace(0, Q.shape[0] - 1, NZ).round().astype(int); jx = np.linspace(0, Q.shape[1] - 1, NX).round().astype(int); P = S[np.ix_(jz, jx)].copy(); P[..., 1] = np.maximum(P[..., 1], .014); nn = N[np.ix_(jz, jx)]; aa = ao[np.ix_(jz, jx)]
    ring = [(0, i) for i in range(NX)] + [(j, NX - 1) for j in range(1, NZ)] + [(NZ - 1, i) for i in range(NX - 2, -1, -1)] + [(j, 0) for j in range(NZ - 2, 0, -1)]; ji = np.array(ring); E = P[ji[:, 0], ji[:, 1]]; out = np.zeros_like(E); out[:, 0] = (ji[:, 1] == NX - 1) * 1. - (ji[:, 1] == 0); out[:, 2] = (ji[:, 0] == NZ - 1) * 1. - (ji[:, 0] == 0); R = E.copy(); R[:, 1] = np.maximum(E[:, 1] - .030, 0) * (E[:, 1] > .05); R += out * .004; R[:NX] = E[:NX] + (np.array([0, .115, -.350]) - E[:NX]) * [.72, .72, 1]          # (round his neck the hem goes in to him: his shirt, and nobody looks into the blanket)
    return np.concatenate([P.reshape(-1, 3), R]), np.concatenate([nn.reshape(-1, 3), unit(out + [0, .25, 0] + (np.arange(len(ji)) < NX)[:, None] * [0, .5, 0])]), np.concatenate([aa.ravel(), np.where(np.arange(len(ji)) < NX, .62, aa[ji[:, 0], ji[:, 1]] * .55)]), ring
def grid(ring):
    a = np.arange(NX * NZ).reshape(NZ, NX); T = []
    for j in range(NZ - 1):
        for i in range(NX - 1): q = a[j, i], a[j + 1, i], a[j + 1, i + 1], a[j, i + 1]; T += [(q[0], q[1], q[2]), (q[0], q[2], q[3])] if (i + j) % 2 else [(q[0], q[1], q[3]), (q[1], q[2], q[3])]
    n = len(ring); b = NX * NZ
    for k in range(n): p, q = ring[k], ring[(k + 1) % n]; T += [(a[p], a[q], b + k), (a[q], b + (k + 1) % n, b + k)]
    return np.array(T)
def side(k, q):          # on his side, knees drawn up a little (k), the upper arm along him
    return [((0, .12, -.46), (0, .13, -.34), .055, .07), ((.01, .125, -.31), (.0, .13, -.10), .125, .11), ((0, .235, -.30), (-.01, .19, -.10), .085, .09), ((-.01, .13, -.08), (-.03, .145, .10), .11, .135), ((-.03, .20, .10), (-.03, .20, .12), .10, .10), ((-.02, .10, .12), (.17 * k, .09, .40), .085, .062), ((-.02, .22, .12), (.20 * k, .20 - .04 * q, .37 + .05 * q), .085, .062), ((.17 * k, .09, .40), (-.03, .05, .72), .055, .04), ((.20 * k, .19 - .04 * q, .37 + .05 * q), (.02, .11, .70), .055, .04), ((.06, .30, -.27), (.15, .20, -.07), .045, .04), ((.15, .20, -.07), (.24, .06, -.24), .036, .030)]
def back(kn, arm):          # on his back; one knee up (kn), an arm across his belly
    s = [((0, .10, -.46), (0, .10, -.34), .055, .07), ((-.10, .10, -.30), (.10, .10, -.30), .095, .095), ((0, .115, -.30), (0, .12, -.05), .12, .115), ((-.07, .105, .10), (.07, .105, .10), .105, .105), ((-.09, .10, .12), (-.10, .08, .44), .08, .055), ((-.10, .08, .44), (-.09, .055, .76), .052, .036), ((-.18, .11, -.28), (-.21, .06, -.02), .045, .04)]
    s += [((.09, .10, .12), (.13, .34 * kn + .08 * (1 - kn), .36), .08, .058), ((.13, .34 * kn + .08 * (1 - kn), .36), (.10, .055, .58 * kn + .76 * (1 - kn)), .054, .036)]; return s + ([((.17, .12, -.27), (.20, .13, -.05), .045, .04), ((.20, .13, -.05), (.02, .245, -.08), .038, .032)] if arm else [((.18, .10, -.28), (.27, .07, -.10), .045, .036)])
def kept(name, make):
    k = os.environ.get('KEEP'); f = k and f'{k}/{name}.npy'
    if f and os.path.exists(f): return np.load(f)
    Q = make(); f and np.save(f, Q); return Q
SHAPES = [(side(1., 0), back(.75, 1), 3, 0, .98), (side(.55, 1), back(0, 0), 8, .05, 1.0), (side(1.25, .5), back(1, 0), 15, -.04, 1.02), (side(.8, 0), back(.35, 1), 22, .03, .96)]
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); buf = {}; blob = b''; meta = dict(grid=[NX, NZ], who=[], buf=buf)
    def put(k, a): global blob; blob += b'\0' * (-len(blob) % 4); buf[k] = [len(blob), a.size, a.dtype.name]; blob += a.tobytes()
    pos = lambda P: np.round(np.asarray(P) * 20000).astype(np.int16); nrm = lambda N: np.round(np.asarray(N) * 127).astype(np.int8); col = lambda K: np.round(np.sqrt(np.clip(K, 0, 1)) * 255).astype(np.uint8)
    for i, (sd, bk, seed, turn, wide) in enumerate(SHAPES):          # (KEEP=<folder>: the cloth that has fallen already isn't dropped again)
        for n, L in (('s', sd), ('b', bk)): Q = kept(f'{i}{n}', lambda: fall(L, seed + (n == 'b') * 50, wide=wide, turn=turn)); P, N, A, ring = read(Q); put(f'c{i}{n}_p', pos(P)); put(f'c{i}{n}_n', nrm(N)); put(f'c{i}{n}_a', np.round(A * 255).astype(np.uint8)); print(i, n, 'blanket', P.min(0).round(2), P.max(0).round(2), 'darkest', A.min().round(2), flush=True)
        for n, (V, N, K, G) in zip(('head', 'arm', 'foot'), person(WHO[i], LINEN[i])): put(f'{n}{i}_p', pos(V)); put(f'{n}{i}_n', nrm(N)); put(f'{n}{i}_c', col(K)); put(f'{n}{i}_i', G.astype(np.uint16).ravel()); print('  ', WHO[i], n, len(V), 'corners', len(G), 'triangles', V.min(0).round(3), V.max(0).round(3), flush=True)
    put('grid_i', grid(ring).astype(np.uint16).ravel()); j = json.dumps(meta, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(f'{out}/roof.sleepers', 'wb').write(b'SLP1' + struct.pack('<I', len(j)) + j + blob); print('grid', buf['grid_i'][1] // 3, 'triangles;', (8 + len(j) + len(blob)) // 1024, 'KB')
