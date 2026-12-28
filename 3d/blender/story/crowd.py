"""The people of a street: every sort of figure as one small shape (400 to 700 triangles), its picture melted into colors at the corners. Made from the finished far bodies (<who>_s.person).
python crowd.py <people dir> <out dir>   → crowd.crowd. All of them are drawn in one go by look/crowd.js."""
import sys, os, json, struct, numpy as np
from PIL import Image
import bpy, cloth as C
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
TY = dict(int16=np.int16, int8=np.int8, uint16=np.uint16, uint8=np.uint8)
# who they're made from · how many triangles · what's left out. No figure is a sign of anything: the same bodies and faces serve everybody in the street
KINDS = dict(wife=('sol', 620), cloak=('orocloak', 560), old=('vellida', 600), man=('mose', 640), villager=('streetman', 620), clerk=('streetclerk', 620), girl=('luna', 560), maid=('ximena', 600))
# those who went out of Egypt, by night and in the morning: undyed linen, bare feet, their own hair or a cloth against the sun (python crowd.py <people> <out> egypt → crowd_egypt.crowd)
EGYPT = dict(woman=('roadwoman', 680), man=('roadman', 680), oldwoman=('neighbor', 680), oldman=('neighborman', 680), youth=('chanan', 660), boy=('boy', 600), girl=('hadas', 600), man_cloth=('roadman', 680), oldman_cloth=('neighborman', 680), youth_cloth=('chanan', 660))          # (…_cloth: the white cloth tied at the nape, for whoever minds the sun)
DROP = ('lashes', 'teethes', 'handLb', 'handRb')
def read(p):
    b = open(p + '.person', 'rb').read(); n = struct.unpack_from('<I', b, 4)[0]; m = json.loads(b[8:8 + n]); g = lambda k: np.frombuffer(b, TY[m['buf'][k][2]], m['buf'][k][1], 8 + n + m['buf'][k][0]); N = m['n']
    return m, dict(X=g('pos').reshape(N, 4)[:, :3] / m['q'], K=g('pos').reshape(N, 4)[:, 3].astype(int), N=g('nrm').reshape(N, 4)[:, :3] / 127., uv=g('uv').reshape(N, 2) / 65535., bi=g('bi').reshape(N, 4).astype(int), bw=g('bw').reshape(N, 4) / 255., T=g('idx').reshape(-1, 3).astype(int))
def rotz(t): c, s = np.cos(t), np.sin(t); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.]])
def rotx(t): c, s = np.cos(t), np.sin(t); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def make(who, tris, src, cloth=False, posed=None):
    m, D = read(f'{src}/{who}_s'); J = m['J']; k = m['k']; X, N = D['X'].copy(), D['N'].copy(); names = [b[0] for b in m['bones']]; W = np.zeros((len(X), len(names))); np.add.at(W, (np.arange(len(X))[:, None], D['bi']), D['bw'])
    # ---- arms down, a little bent
    a, e = np.array(J['arm']), np.array(J['elbow']); t = np.arctan2(e[0] - a[0], -(e[1] - a[1])) - np.radians(7)
    for s, sg in (('L', 1), ('R', -1)) if posed is None else ():
        up = [i for i, n in enumerate(names) if n in ('arm' + s, 'sla' + s)]; lo = [i for i, n in enumerate(names) if n.endswith(s) and n[:3] in ('for', 'slf', 'han', 'ind', 'mid', 'rin', 'lit', 'thu')]; R1 = rotz(-t * sg); pa, pe = a * [sg, 1, 1], e * [sg, 1, 1]; e2 = pa + R1 @ (pe - pa); R2 = rotx(-.42) @ R1
        wu, wl = W[:, up].sum(1)[:, None], W[:, lo].sum(1)[:, None]; X0 = X.copy(); X = X * (1 - wu - wl) + (pa + (X0 - pa) @ R1.T) * wu + (e2 + (X0 - pe) @ R2.T) * wl; N = N * (1 - wu - wl) + N @ R1.T * wu + N @ R2.T * wl
    if posed is not None:          # (crowd_posed.py: they stand as they stood on the bench, in the middle of what they do)
        X = posed.copy(); Tf = D['T']; fn_ = np.cross(X[Tf[:, 1]] - X[Tf[:, 0]], X[Tf[:, 2]] - X[Tf[:, 0]]); _, same = np.unique(np.round(X * 25).astype(int), axis=0, return_inverse=True); same = same.ravel(); A_ = np.zeros((same.max() + 1, 3)); [np.add.at(A_, same[Tf[:, i]], fn_) for i in range(3)]; Ni = A_[same]; bad = np.linalg.norm(Ni, axis=1) < 1e-6; Ni /= np.linalg.norm(Ni, axis=1)[:, None] + 1e-9; N = np.where(bad[:, None], N, Ni)
        if cloth or 'hat' in m['parts'] or 'veil' in m['parts']:          # the head under its cloth: well under it, or thinning brings the forehead through
            e0 = np.mean([X[m['parts'][q][0]:sum(m['parts'][q][:2])].mean(0) for q in ('eyeL', 'eyeR')], 0); i0, c0 = m['parts']['head'][:2]; q = X[i0:i0 + c0]; mid = np.array([e0[0], e0[1], q[:, 2].mean()]); w_ = np.clip((q[:, 1] - e0[1] - 3.2 * k) / (2.2 * k), 0, 1)[:, None]; X[i0:i0 + c0] = q + (mid - q) * .30 * w_
    # ---- the picture, melted: a color for every corner of the full shape, darker where it's closed in
    c = np.asarray(Image.open(f'{src}/{who}_c.webp').convert('RGB'), np.float32) / 255.; o = np.asarray(Image.open(f'{src}/{who}_ca.webp').convert('L').resize((c.shape[1], c.shape[0])), np.float32) / 255.; soft = np.stack([gaussian_filter(c[..., q], 5) for q in range(3)], -1); os_ = gaussian_filter(o, 4); h, w = o.shape
    px, py = np.clip((D['uv'][:, 0] * w).astype(int), 0, w - 1), np.clip((D['uv'][:, 1] * h).astype(int), 0, h - 1); col = soft[py, px]; ao = os_[py, px]; part = np.zeros(len(X), int); drop = np.zeros(len(X), bool); hd = m['parts']['head']; near = np.arange(len(X)) < hd[1]; col[near] = (c[py, px] * .5 + soft[py, px] * .5)[near]
    if posed is not None: q = col[near]; b_ = np.median(q[q.mean(1) > np.percentile(q.mean(1), 45)], 0); beard = q.mean(1) < b_.mean() * .45; q = q + (b_ - q) * np.where(beard, .08, .42)[:, None]; col[near] = q; ao[near] = np.maximum(ao[near], .86)          # (a face of forty corners: what was soft shade on the real one would be a scowl)
    for i, (n, (i0, cnt, *_)) in enumerate(m['parts'].items()):
        part[i0:i0 + cnt] = i
        if n in DROP or n.startswith(('eye', 'uparm') if posed is None else ('eye',)) or (n in ('kerchief', 'ktail', 'ktail2') and not cloth) or (n == 'locks' and cloth) or (n.startswith('puff') and who in ('orocloak', 'vellida')): drop[i0:i0 + cnt] = True
        if n in ('skirt', 'apron') and who == 'orocloak': drop[i0:i0 + cnt] = (X[i0:i0 + cnt, 2] < 3.) & (X[i0:i0 + cnt, 1] > 32.)
        if n == 'veil' and who == 'orocloak': q = X[i0:i0 + cnt]; drop[i0:i0 + cnt] = (q[:, 2] < 7.); q -= (q - [0, m['J']['eye'][1], 0]) * .07                       # (only the rim shows out of the hood)
        if n.startswith(('foot', 'shoe')) and 'gown' in m['parts'] and 'skirt' in m['parts'] and not (posed is not None and who == 'elazaroil'): a0, a1 = m['parts']['skirt'][:2]; drop[i0:i0 + cnt] = X[i0:i0 + cnt, 1] > X[a0:a0 + a1, 1].min() + 5          # (the leg ends inside the robe)
    if posed is not None and 'sash' in m['parts']: i0, c0 = m['parts']['sash'][:2]; drop[i0:i0 + c0] = True          # (it comes back below as a ring of its own)
    T = D['T'][~drop[D['T']].all(1)]; bare = 'slaL' in names and 'gown' in m['parts']; limb = [i for i, n in enumerate(m['parts']) if n.startswith(('hand', 'uparm', 'foot', 'belt', 'end', 'locks', 'kerchief', 'ktail'))] if bare else []
    # ---- one layer under another goes a finger deeper, or thinning brings it through
    over = [i for i, n in enumerate(m['parts']) if n in ('mantle', 'shawl', 'cloak')]
    if over:
        To = T[np.isin(part[T[:, 0]], over)]; bo = BVHTree.FromPolygons(X.tolist(), To.tolist()); mid = np.array([0, 0, -1.])
        for i in np.nonzero(~np.isin(part, over) & (part != names.index('root') - 1))[0]:
            if i < hd[0] + hd[1] and N[i, 2] > -.2: continue
            o_ = X[i] * [1, 0, 1] - mid; o_ = o_ / (np.linalg.norm(o_) + 1e-6); d_ = o_ * .9 + N[i] * .4; d_ /= np.linalg.norm(d_)
            h_ = bo.ray_cast(Vector(X[i] - d_ * 2.5), Vector(d_), 14)[3]
            if h_ is not None: X[i] -= o_ * (3.4 if h_ < 6 else 1.5); drop[i] = h_ < 5.5 and part[i] != 0
        T = T[~drop[T].all(1)]
    if bare:          # an arm inside a sleeve isn't there
        gi = list(m['parts']).index('gown'); bo = BVHTree.FromPolygons(X.tolist(), T[part[T[:, 0]] == gi].tolist()); arm_ = [i for i, n in enumerate(m['parts']) if n.startswith(('hand', 'uparm'))]; ax_ = {s: (X[W[:, names.index('arm' + s)] > .5].mean(0), X[W[:, names.index('hand' + s)] > .5].mean(0)) for s in 'LR'}
        for i in np.nonzero(np.isin(part, arm_))[0]:
            p0, p1 = ax_['L' if X[i, 0] > 0 else 'R']; u_ = (p1 - p0) / np.linalg.norm(p1 - p0); d_ = X[i] - p0; d_ = d_ - u_ * (d_ @ u_); d_ /= np.linalg.norm(d_) + 1e-6; h1, h2 = (bo.ray_cast(Vector(X[i] + s_ * d_ * .5 - d_ * (1.5 if s_ > 0 else 0)), Vector(s_ * d_), 12)[0] for s_ in (1, -1)); drop[i] = (h1 is not None and h2 is not None) or posed is None and W[i, names.index('arm' + ('L' if X[i, 0] > 0 else 'R'))] > .45; X[i] -= d_ * (.8 if h1 is not None else 0)
        T = T[~(drop[T].any(1) & np.isin(part[T[:, 0]], arm_))]
    # ---- what nobody can see goes
    bv = BVHTree.FromPolygons(X.tolist(), T.tolist()); g = np.arange(56) + .5; ph = np.arccos(1 - 2 * g / 56); th = np.pi * (1 + 5 ** .5) * g; dirs = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], -1); dirs = dirs[dirs[:, 1] > -.35]; cen = X[T].mean(1); fn = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-9; seen = np.zeros(len(T), int)
    for i in range(len(T)):
        for d in dirs:
            if bv.ray_cast(Vector(cen[i] + d * .15 + fn[i] * np.sign(fn[i] @ d) * .12), Vector(d), 300)[0] is None: seen[i] += 1
            if seen[i] >= 3: break
    T = T[seen >= 3]
    # ---- fewer triangles: the face keeps some, the cloth the outline
    C.reset(); us = np.unique(T); re_ = np.full(len(X), -1); re_[us] = np.arange(len(us)); key = np.round(X[us] * 20).astype(int); kp = np.concatenate([key, part[us][:, None]], 1); _, fi, inv = np.unique(kp, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); src_ = us[fi]; T2 = inv[re_[T]]; T2 = T2[(T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 0] != T2[:, 2])]
    ob = C.obj('o', np.stack([X[src_][:, 0], -X[src_][:, 2], X[src_][:, 1]], -1) * .01, T2); vg = ob.vertex_groups.new(name='k'); hn = [names.index(q) for q in ('head',)]
    for i, v in enumerate(src_): vg.add([i], float(.75 * W[v, hn].sum() * (part[v] == 0) + (.95 if part[v] in over and W[v, hn].sum() > .3 else .62 if part[v] in limb else .15)), 'REPLACE')
    d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = min(1., tris / len(T2)); d.vertex_group = 'k'; d.invert_vertex_group = True; d.vertex_group_factor = .7; d.use_collapse_triangulate = True; bpy.context.view_layer.update(); me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.array([v.co for v in me.vertices]) * 100; P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], -1); me.calc_loop_triangles(); Tn = np.array([list(q.vertices) for q in me.loop_triangles])
    # ---- every corner asks the full shape: which way, which color, what moves it
    idx = src_; tr = cKDTree(X[idx]); dd, ii = tr.query(P, k=6); wt = 1 / (dd + .15) ** 2; lead = part[idx][ii[:, 0]]; wt *= part[idx][ii] == lead[:, None]; wt /= wt.sum(1)[:, None]; av = lambda A: (A[idx][ii] * wt[..., None]).sum(1); Nn = av(N); Nn /= np.linalg.norm(Nn, axis=1)[:, None] + 1e-9; Cn = av(col); An = av(ao[:, None])[:, 0]; Kn = D['K'][idx][ii[:, 0]]
    g_ = lambda f: np.array([i for i, n in enumerate(names) if f(n)]); legs = []
    for s, sg in (('L', 1), ('R', -1)): sk = np.array([max(0., np.sin(i * np.pi / 4) * sg) * .62 + .19 for i in range(8)]); w_ = W[:, g_(lambda n: n in ('leg' + s, 'shin' + s, 'foot' + s))].sum(1) + sum(W[:, names.index(f'sk{i}{q}')] * sk[i] * (.55 if q == 'a' else 1.) for i in range(8) for q in 'ab'); legs.append(w_)
    arms = [W[:, g_(lambda n: n.endswith(s) and n[:3] in ('arm', 'sla', 'slf', 'for', 'han', 'ind', 'mid', 'rin', 'lit', 'thu'))].sum(1) for s in 'LR']; Mv = av(np.stack(legs + arms, -1))
    if who == 'orocloak': q = np.isin(lead, [i for i, n in enumerate(m['parts']) if n in ('skirt', 'apron')]); Mv[q, :2] *= .5; h_ = (lead == 0) & ((P[:, 1] > J['eye'][1] + 4.6) | (P[:, 2] < J['eye'][2] + 3.) & (P[:, 1] > J['eye'][1] - 8)); Kn = Kn.copy(); Kn[h_] = 3; Cn[h_] = .86; An[h_] = np.maximum(An[h_], .75)          # (under the hood she has her kerchief on: painted, there's no room for cloth)
    # ---- two dark eyes, or a face at twelve metres is an egg
    ex, _, ez = m['eye']; ey = J['eye'][1]; E = []; r = .95
    if posed is not None and 'sash' in m['parts']:          # the sash: a ring of sixteen corners in four rows, every other one white; its flowers are smaller than a corner, from afar their colors stand beside each other
        F_ = np.array([[.68, .21, .19], [.26, .33, .62], [.48, .24, .46]]); W_ = [.90, .87, .80]; q = X[m['parts']['sash'][0]:sum(m['parts']['sash'][:2])]; y0, y1 = np.percentile(q[:, 1], [2, 98]); n_ = 16; an = np.arange(n_) / n_ * 2 * np.pi; mid = q.mean(0); a_ = np.arctan2(q[:, 0] - mid[0], q[:, 2] - mid[2]); rr = np.hypot(q[:, 0] - mid[0], q[:, 2] - mid[2]); R_, C2, N2 = [], [], []
        for row, y in enumerate(np.linspace(y0, y1, 4)):
            for c_, t in enumerate(an): near_ = np.argsort(np.abs((a_ - t + np.pi) % (2 * np.pi) - np.pi))[:7]; r_ = np.percentile(rr[near_], 85) + .9; R_.append([mid[0] + np.sin(t) * r_, y, mid[2] + np.cos(t) * r_]); N2.append([np.sin(t), 0, np.cos(t)]); C2.append(W_ if (row + c_) % 2 else F_[(c_ // 2 + row) % 3])
        T2_ = np.array([[r_ * n_ + c_, r_ * n_ + (c_ + 1) % n_, (r_ + 1) * n_ + (c_ + 1) % n_, (r_ + 1) * n_ + c_] for r_ in range(3) for c_ in range(n_)]); wh = np.array([(r_ + c_) % 2 for r_ in range(3) for c_ in range(n_)], bool); T2_ = np.concatenate([T2_[wh][:, [0, 1, 2]], T2_[wh][:, [0, 2, 3]], T2_[~wh][:, [1, 2, 3]], T2_[~wh][:, [1, 3, 0]]]); b = len(P); w_ = np.isin(lead, [i for i, q_ in enumerate(m['parts']) if q_ in ('endA', 'endB')]); Cn[w_] = np.where((np.floor(P[w_, 1:2] / 7.) % 2) > 0, W_, F_[np.floor(P[w_, 1] / 14.).astype(int) % 3]); P = np.concatenate([P, R_]); Nn = np.concatenate([Nn, N2]); Cn = np.concatenate([Cn, C2]); An = np.append(An, [.9] * len(R_)); Kn = np.append(Kn, [7] * len(R_)); Mv = np.concatenate([Mv, np.zeros((len(R_), 4))]); Tn = np.concatenate([Tn, T2_ + b])
    if posed is not None: return P, Nn, Cn, An, Kn, Mv, Tn, dict(k=k, hip=J['leg'][1], knee=J['knee'][1], arm=J['arm'], tints=m['tints']), (m, X, T)
    for sg in (1, -1):
        c0 = np.array([ex * sg, ey, 12.]); h_ = bv.ray_cast(Vector(c0 + [0, .1, 4]), Vector((0, 0, -1)), 30)[0]; z = (h_[2] if h_ else ez + 1) + .30; b = len(P); P = np.concatenate([P, [[ex * sg - r * 1.25, ey - .1, z - .25], [ex * sg, ey - r * .55, z], [ex * sg + r * 1.25, ey - .1, z - .25], [ex * sg, ey + r * .55, z]]]); Tn = np.concatenate([Tn, [[b, b + 1, b + 2], [b, b + 2, b + 3]]]); Nn = np.concatenate([Nn, [[0, 0, 1.]] * 4]); Cn = np.concatenate([Cn, [[.17, .12, .10]] * 4]); An = np.append(An, [1.] * 4); Kn = np.append(Kn, [7] * 4); Mv = np.concatenate([Mv, np.zeros((4, 4))])
    red = [i for i, n in enumerate(m['parts']) if n == 'patch']
    if red: q = lead == red[0]; Kn[:len(q)][q] = 6                                         # the patch: slot 6, drawn only on whoever wears it
    print(who, 'triangles', len(Tn), 'corners', len(P), 'hidden before', int((seen < 3).sum())); return P, Nn, Cn, An, Kn, Mv, Tn, dict(k=k, hip=J['leg'][1], knee=J['knee'][1], arm=J['arm'], tints=m['tints'])
if __name__ == '__main__':
    src, out = sys.argv[1:3]; egypt = 'egypt' in sys.argv[3:]; name = 'crowd_egypt' if egypt else 'crowd'; os.makedirs(out, exist_ok=True); parts, meta = [], dict(kinds={}, buf={}); meta.update(dict(cloth=['#c9ba98', '#b8a27c', '#a58f6c', '#d2c6a8', '#94805f', '#bfae8c', '#86745a'], hair=['#1f1611', '#2a1d15', '#241a14']) if egypt else {}); tot = []
    def put(name, A): meta['buf'][name] = [sum(map(len, parts)), int(A.size), A.dtype.name]; b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4))
    for kind, (who, n) in (EGYPT if egypt else KINDS).items():
        P, N, Cc, A, K, Mv, T, q = make(who, n, src, kind.endswith('_cloth')); p4 = np.zeros((len(P), 4), np.int16); p4[:, :3] = np.round(P * 100); p4[:, 3] = K; n4 = np.zeros((len(P), 4), np.int8); n4[:, :3] = np.round(N * 127); c4 = np.concatenate([Cc, A[:, None]], 1); put(kind + '_p', p4); put(kind + '_n', n4); put(kind + '_c', np.round(np.clip(c4, 0, 1) * 255).astype(np.uint8)); put(kind + '_m', np.round(np.clip(Mv, 0, 1) * 255).astype(np.uint8)); put(kind + '_i', T.astype(np.uint16).ravel()); meta['kinds'][kind] = dict(n=len(P), t=len(T), **q)
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(out + f'/{name}.crowd', 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts)); print('KB', os.path.getsize(out + f'/{name}.crowd') // 1024)
