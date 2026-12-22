"""The block's modelling kit: quads and mouldings laid straight onto the atlas, occlusion baked into the vertices, a small
quantised .glb out. Model space = the game's: x across, y up, z toward the street, metres.
Per vertex: position, normal, uv (atlas), color = (tint rgb, OCCLUSION in alpha), uv1 = (kind, slot)
 kind (what the one shader does with it): 0 matte - 1 a flat's window (atlas alpha = glass) - 2 a shop window you see into
      (uv = metres in the room, tint.r = which room / 16, tint.g = which goods / 16) - 3 glossy (car paint, enamel) - 4 a lamp - 5 a painted
      sign (uv = the runtime sign sheet) - 6 leaves (sway)
 slot (recoloured per copy): 0 as painted - 1 Walls - 2 Awning - 3 Trim - 4 Wood (door frame, bulkhead) - 5 Paint"""
import json, struct, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import SIZE, BANDS, PICS
PAD = 2.0

def lin(h):
    h = h.lstrip("#"); c = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.0
    return c                                                   # (kept in display space: the shader multiplies the painted picture before decoding)

class Mesh:
    def __init__(s, name): s.name = name; s.P = []; s.N = []; s.T = []; s.C = []; s.K = []; s.I = []; s.noao = set(); s.hidden = []
    def tris(s): return len(s.I)
    def add(s, pts, uvs, normals=None, tint="#ffffff", kind=0, slot=0, tris=None, ao=True):
        b = len(s.P); pts = [np.asarray(p, float) for p in pts]
        if normals is None:
            n = np.cross(pts[1] - pts[0], pts[2] - pts[0]); L = np.linalg.norm(n)
            if L < 1e-9 and len(pts) > 3: n = np.cross(pts[2] - pts[0], pts[3] - pts[0]); L = np.linalg.norm(n)
            normals = [n / max(L, 1e-9)] * len(pts)
        t = lin(tint) if isinstance(tint, str) else np.asarray(tint, float)
        for p, u, n in zip(pts, uvs, normals):
            s.P.append(p); s.T.append(u); s.N.append(np.asarray(n, float) / max(1e-9, np.linalg.norm(n))); s.C.append(t); s.K.append((kind, slot))
            if not ao: s.noao.add(len(s.P) - 1)
        for t3 in (tris or ([(0, 1, 2), (0, 2, 3)] if len(pts) == 4 else [(0, 1, 2)])): s.I.append(tuple(b + k for k in t3))
        return b
    # -- a flat rectangle: origin o, edges a (along U) and b (up), painted with a band at its true scale, cut where it repeats
    def rect(s, o, a, b, band, u0=0.0, v0=0.0, cut=1.6, su=1.0, sv=1.0, flip=False, **k):
        x, y, w, h, mw, mh = BANDS[band]; o, a, b = (np.asarray(v, float) for v in (o, a, b)); La, Lb = np.linalg.norm(a), np.linalg.norm(b)
        def cuts(L, off, m, sc, mx):
            c = [0.0]; pos = off
            while c[-1] < L - 1e-6:
                nxt = (math.floor(pos / m + 1e-6) + 1) * m; step = min((nxt - pos) / sc, L - c[-1]); n = max(1, math.ceil(step / mx - 1e-6)); base = c[-1]
                for i in range(1, n + 1): c.append(base + step * i / n)
                pos += step * sc
            return c
        cu, cv = cuts(La, u0, mw, su, cut), cuts(Lb, v0, mh, sv, cut)
        def uv(u, v, um, vm):
            fu = (u0 + u * su) / mw; fv = (v0 + v * sv) / mh; ku, kv = math.floor((u0 + um * su) / mw), math.floor((v0 + vm * sv) / mh); fu -= ku; fv -= kv
            g = 7 if band == "asphalt" else 3 if w < 1024 else 0; pv = max(PAD, g); px = x + min(max(fu * w, g), w - g); py = y + h - min(max(fv * h, pv), h - pv)      # (kept off the tile's edge: its neighbour on the sheet bled in as pale seams across the road)
            return (px / SIZE, py / SIZE)
        for i in range(len(cu) - 1):
            for j in range(len(cv) - 1):
                A, B, Cc, D = (cu[i], cv[j]), (cu[i + 1], cv[j]), (cu[i + 1], cv[j + 1]), (cu[i], cv[j + 1]); um, vm = (cu[i] + cu[i + 1]) / 2, (cv[j] + cv[j + 1]) / 2
                s.add([o + a / La * p[0] + b / Lb * p[1] for p in (A, B, Cc, D)], [uv(p[0], p[1], um, vm) for p in (A, B, Cc, D)], **k)
    def pic(s, o, a, b, name, sub=(0, 0, 1, 1), n=1, **k):
        x, y, w, h = PICS[name]; o, a, b = (np.asarray(v, float) for v in (o, a, b)); x0, y0 = x + PAD + sub[0] * (w - 2 * PAD), y + PAD + sub[1] * (h - 2 * PAD); x1, y1 = x + PAD + sub[2] * (w - 2 * PAD), y + PAD + sub[3] * (h - 2 * PAD)
        for i in range(n):
            f0, f1 = i / n, (i + 1) / n; s.add([o + a * f0, o + a * f1, o + a * f1 + b, o + a * f0 + b], [((x0 + (x1 - x0) * f) / SIZE, yy / SIZE) for f, yy in ((f0, y1), (f1, y1), (f1, y0), (f0, y0))], **k)
    # -- a moulding: a (z, y) profile, bottom to top, run along x from x0 to x1; one band stretched over it; soft = shade across the bends
    def mould(s, x0, x1, prof, band, soft=True, caps=True, cut=2.5, v=(0, 1), u0=0.0, **k):
        X, Y, w, h, mw, mh = BANDS[band]; pr = [np.array([0, p[1], p[0]], float) for p in prof]; seg = [np.linalg.norm(pr[i + 1] - pr[i]) for i in range(len(pr) - 1)]; tot = sum(seg)
        nn = []
        for i in range(len(pr) - 1): d = pr[i + 1] - pr[i]; nn.append(np.array([0, -d[2], d[1]]) / max(1e-9, np.linalg.norm(d)))
        n = max(1, math.ceil((x1 - x0) / cut)); acc = 0
        for i in range(len(pr) - 1):
            v0, v1 = acc / tot, (acc + seg[i]) / tot; acc += seg[i]; na = nn[i] if not soft or i == 0 or nn[i] @ nn[i - 1] < 0.5 else nn[i] + nn[i - 1]; nb = nn[i] if not soft or i == len(nn) - 1 or nn[i] @ nn[i + 1] < 0.5 else nn[i] + nn[i + 1]
            for j in range(n):
                xa, xb = x0 + (x1 - x0) * j / n, x0 + (x1 - x0) * (j + 1) / n; ua = ((u0 + xa - x0) / mw) % 1.0; ub = ua + (xb - xa) / mw
                if ub > 1: ub = 1.0; ua = max(0, 1 - (xb - xa) / mw)
                yy = lambda q: (Y + h - PAD - (v[0] + (v[1] - v[0]) * q) * (h - 2 * PAD)) / SIZE
                s.add([pr[i] + [xa, 0, 0], pr[i] + [xb, 0, 0], pr[i + 1] + [xb, 0, 0], pr[i + 1] + [xa, 0, 0]], [((X + ua * w) / SIZE, yy(v0)), ((X + ub * w) / SIZE, yy(v0)), ((X + ub * w) / SIZE, yy(v1)), ((X + ua * w) / SIZE, yy(v1))], [na, na, nb, nb], **k)
        if caps:
            zb = min(p[0] for p in prof); bx, by, bw, bh, _, _ = BANDS["paint"]
            for xx, sg in ((x0, -1), (x1, 1)):
                pts = [np.array([xx, p[1], p[0]]) for p in prof] ; b = len(pts); tr = [(0, i, i + 1) if sg > 0 else (0, i + 1, i) for i in range(1, b - 1)]
                kk = dict(k); s.add(pts, [((bx + 200) / SIZE, (by + 30) / SIZE)] * b, [(sg, 0, 0)] * b, tris=tr, **kk)
    # -- a block with softened front edges (chamfer c); faces: any of "f b l r t u"
    def block(s, x0, x1, y0, y1, z0, z1, band, faces="flrt", c=0.0, u0=0.0, v0=0.0, cut=1.6, fit=False, **k):
        R = s.rect if not fit else s.fitrect
        if "f" in faces: R((x0 + c, y0 + (c if "u" in faces else 0), z1), (x1 - x0 - 2 * c, 0, 0), (0, y1 - y0 - (c if "t" in faces else 0) - (c if "u" in faces else 0), 0), band, u0=u0, v0=v0, cut=cut, **k)
        if "b" in faces: R((x1, y0, z0), (x0 - x1, 0, 0), (0, y1 - y0, 0), band, u0=u0, v0=v0, cut=cut, **k)
        if "l" in faces: R((x0, y0, z0), (0, 0, z1 - z0 - c), (0, y1 - y0 - (c if "t" in faces else 0), 0), band, u0=u0, v0=v0, cut=cut, **k)
        if "r" in faces: R((x1, y0, z1 - c), (0, 0, z0 - z1 + c), (0, y1 - y0 - (c if "t" in faces else 0), 0), band, u0=u0, v0=v0, cut=cut, **k)
        if "t" in faces: R((x0 + c, y1, z1 - c), (x1 - x0 - 2 * c, 0, 0), (0, 0, z0 - z1 + c), band, u0=u0, v0=v0, cut=cut, **k)
        if "u" in faces: R((x0, y0, z0), (x1 - x0, 0, 0), (0, 0, z1 - z0), band, u0=u0, v0=v0, cut=cut, **k)
        if c:
            X, Y, w, h, _, _ = BANDS["paint"]; q = [((X + a) / SIZE, (Y + b) / SIZE) for a, b in ((100, 40), (400, 40), (400, 12), (100, 12))]; yt = y1 - (c if "t" in faces else 0)
            if "l" in faces: s.add([(x0, y0, z1 - c), (x0 + c, y0, z1), (x0 + c, yt, z1), (x0, yt, z1 - c)], q, [(-1, 0, 0), (0, 0, 1), (0, 0, 1), (-1, 0, 0)], **k)
            if "r" in faces: s.add([(x1 - c, y0, z1), (x1, y0, z1 - c), (x1, yt, z1 - c), (x1 - c, yt, z1)], q, [(0, 0, 1), (1, 0, 0), (1, 0, 0), (0, 0, 1)], **k)
            if "t" in faces: s.add([(x0 + c, y1 - c, z1), (x1 - c, y1 - c, z1), (x1 - c, y1, z1 - c), (x0 + c, y1, z1 - c)], q, [(0, 0, 1), (0, 0, 1), (0, 1, 0), (0, 1, 0)], **k)
            if "u" in faces: s.add([(x0 + c, y0, z1 - c), (x1 - c, y0, z1 - c), (x1 - c, y0 + c, z1), (x0 + c, y0 + c, z1)], q, [(0, -1, 0), (0, -1, 0), (0, 0, 1), (0, 0, 1)], **k)
    def fitrect(s, o, a, b, band, u0=0.0, v0=0.0, cut=9, **k):      # one quad, the band's full height over b
        X, Y, w, h, mw, mh = BANDS[band]; o, a, b = (np.asarray(v, float) for v in (o, a, b)); La = min(np.linalg.norm(a) / mw, 1 - u0 / mw); q = X + u0 / mw * w
        s.add([o, o + a, o + a + b, o + b], [(q / SIZE, (Y + h - PAD) / SIZE), ((q + La * w) / SIZE, (Y + h - PAD) / SIZE), ((q + La * w) / SIZE, (Y + PAD) / SIZE), (q / SIZE, (Y + PAD) / SIZE)], **k)
    # -- a round thing along the axis from p to q (radius r0 -> r1), n sides, smooth
    def tube(s, p, q, r0, r1=None, n=8, band="paint", caps="", reps=1, **k):
        r1 = r0 if r1 is None else r1; p, q = np.asarray(p, float), np.asarray(q, float); d = (q - p) / np.linalg.norm(q - p); e = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); e /= np.linalg.norm(e); f = np.cross(d, e); X, Y, w, h, mw, mh = BANDS[band]
        ring = [(math.cos(t) * e + math.sin(t) * f) for t in (2 * math.pi * i / n for i in range(n + 1))]
        uv = lambda i, t: ((X + (0.02 + 0.96 * ((i / n * reps) if reps <= 1 else i / n)) * w * 0.5) / SIZE, (Y + h - PAD - t * (h - 2 * PAD)) / SIZE)
        for i in range(n): s.add([p + ring[i + 1] * r0, p + ring[i] * r0, q + ring[i] * r1, q + ring[i + 1] * r1], [uv(i + 1, 0), uv(i, 0), uv(i, 1), uv(i + 1, 1)], [ring[i + 1], ring[i], ring[i], ring[i + 1]], **k)
        for c, ce, rr, nn in (("0", p, r0, -d), ("1", q, r1, d)):
            if c in caps: pts = [ce + ring[i] * rr for i in range(n)]; s.add(pts, [uv(0, .5)] * n, [nn] * n, tris=[(0, i + 1, i) if c == "0" else (0, i, i + 1) for i in range(1, n - 1)][::1], **k)
    def lathe(s, c, prof, n=10, band="paint", cap=True, **k):        # prof [(r, y)] bottom to top round a vertical axis at c
        X, Y, w, h, mw, mh = BANDS[band]; c = np.asarray(c, float); dirs = [np.array([math.sin(t), 0, math.cos(t)]) for t in (2 * math.pi * i / n for i in range(n + 1))]; m = len(prof); nr = []
        for i in range(m):
            a, b = prof[max(0, i - 1)], prof[min(m - 1, i + 1)]; dr, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dr, dy) or 1; nr.append((dy / L, -dr / L))
        P = lambda i, j: c + dirs[j] * prof[i][0] + np.array([0, prof[i][1], 0]); Q = lambda i, j: dirs[j] * nr[i][0] + np.array([0, nr[i][1], 0]); U = lambda i, j: ((X + 8 + j / n * w * 0.45) / SIZE, (Y + h - PAD - i / max(1, m - 1) * (h - 2 * PAD)) / SIZE)
        for i in range(m - 1):
            for j in range(n):
                if prof[i][0] < 1e-6: s.add([P(i, j), P(i + 1, j + 1), P(i + 1, j)], [U(i, j), U(i + 1, j + 1), U(i + 1, j)], [Q(i, j), Q(i + 1, j + 1), Q(i + 1, j)], **k)
                elif prof[i + 1][0] < 1e-6: s.add([P(i, j), P(i, j + 1), P(i + 1, j)], [U(i, j), U(i, j + 1), U(i + 1, j)], [Q(i, j), Q(i, j + 1), Q(i + 1, j)], **k)
                else: s.add([P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], [U(i, j), U(i, j + 1), U(i + 1, j + 1), U(i + 1, j)], [Q(i, j), Q(i, j + 1), Q(i + 1, j + 1), Q(i + 1, j)], **k)

def occlusion(m, ground=True, rays=72, reach=2.4, extra=None, k=1.0):
    """hemisphere occlusion at every vertex (cosine-weighted, fading with distance) -> 0..1"""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    P = [tuple(p) for p in m.P]; T = list(m.I)
    if extra: b = len(P); P += [tuple(p) for p in extra[0]]; T += [tuple(b + i for i in t) for t in extra[1]]
    if ground: b = len(P); g = 40; P += [(-g, -0.001, -g), (g, -0.001, -g), (g, -0.001, g), (-g, -0.001, g)]; T += [(b, b + 2, b + 1), (b, b + 3, b + 2)]
    bvh = BVHTree.FromPolygons(P, T); r = np.random.default_rng(3); u = (np.arange(rays) + .5) / rays; ph = np.arange(rays) * 2.399963; rr = np.sqrt(u); H = np.stack([rr * np.cos(ph), rr * np.sin(ph), np.sqrt(1 - u)], 1)
    # each vertex is pulled a little toward its faces' middle, so a corner isn't read from inside its neighbour
    mid = np.zeros((len(m.P), 3)); cnt = np.zeros(len(m.P)); PP = np.array(m.P); NN = np.array(m.N)
    for t in m.I:
        c = PP[list(t)].mean(0)
        for i in t: mid[i] += c; cnt[i] += 1
    mid /= np.maximum(cnt, 1)[:, None]; cache = {}; out = np.ones(len(m.P))
    for i in range(len(m.P)):
        if i in m.noao: continue
        n = NN[i]; d = mid[i] - PP[i]; L = np.linalg.norm(d); p = PP[i] + d * min(0.25, 0.05 / max(L, 1e-6)) + n * 0.012; key = (tuple(np.round(p, 3)), tuple(np.round(n, 2)))
        if key not in cache:
            e = np.cross(n, (0, 1, 0) if abs(n[1]) < .9 else (1, 0, 0)); e /= np.linalg.norm(e); f = np.cross(n, e); occ = 0
            for h in H:
                hit = bvh.ray_cast(Vector(p), Vector(e * h[0] + f * h[1] + n * h[2]), reach)
                if hit[0] is not None: occ += (1 - hit[3] / reach) ** 0.7
            cache[key] = 1 - occ / rays
        out[i] = cache[key]
    return np.clip(out, 0, 1) ** k

def lampglow(m, lamps, ground=False, reach=6.0, extra=None):
    """how much warm light each vertex gets after dark from the shop's own lamps + windows (points (x, y, z, strength, aim down 0..1)): baked
    once, switched on by the night -> 0..1 (kind 5's sign lamps, the pavement's pools...)"""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    P = [tuple(p) for p in m.P]; T = [t for t in m.I if m.K[t[0]][0] not in (4,)]
    if extra: b = len(P); P += [tuple(p) for p in extra[0]]; T += [tuple(b + i for i in t) for t in extra[1]]
    bvh = BVHTree.FromPolygons(P, T); out = np.zeros(len(m.P))
    for i in range(len(m.P)):
        p, n = np.array(m.P[i]), np.array(m.N[i]); s = 0
        for lx, ly, lz, k, down in lamps:
            d = np.array([lx, ly, lz]) - p; L = np.linalg.norm(d)
            if L > reach or L < 1e-4: continue
            d /= L; c = max(0, d @ n) * .8 + .2 * (d @ n > -.3); a = 1 - down + down * max(0, d[1]) ** .7
            if c * a <= 0: continue
            if L > .35 and bvh.ray_cast(Vector(p + n * .03), Vector(d), L - .3)[0] is not None: continue
            s += k * c * a / (0.35 + L * L) * (1 - L / reach) ** .5
        out[i] = s
    return 1 - np.exp(-out)

def glb(path, nodes, extras=None):
    """nodes: [(name, Mesh, ao array, {joints, weights}?)] -> one quantised .glb (KHR_mesh_quantization)"""
    bufs, views, accs, meshes, ns = [], [], [], [], []; off = 0
    def put(a, tgt):
        nonlocal off; b = a.tobytes(); b += b"\0" * (-len(b) % 4); views.append({"buffer": 0, "byteOffset": off, "byteLength": len(b), "target": tgt}); bufs.append(b); off += len(b); return len(views) - 1
    def acc(view, ct, n, ty, norm=False, mn=None, mx=None):
        d = {"bufferView": view, "componentType": ct, "count": n, "type": ty}
        if norm: d["normalized"] = True
        if mn is not None: d["min"] = mn; d["max"] = mx
        accs.append(d); return len(accs) - 1
    for name, m, ao, glow, *rest in nodes:
        P = np.array(m.P); keyd = {}; idx = []; order = []
        C = np.concatenate([np.array(m.C), np.asarray(ao)[:, None]], 1); C8 = np.clip(C * 255 + .5, 0, 255).astype(np.uint8); T = np.array(m.T, np.float32); N8 = np.clip(np.round(np.array(m.N) * 127), -127, 127).astype(np.int8); K = np.concatenate([np.array(m.K), np.array(m.X)], 1).astype(np.uint8) if getattr(m, 'X', None) else np.concatenate([np.array(m.K), np.clip(np.asarray(glow) * 255 + .5, 0, 255)[:, None], np.zeros((len(P), 1))], 1).astype(np.uint8)
        raw = [tuple(np.round(P[i], 4)) + tuple(np.round(T[i], 5)) + tuple(N8[i]) + tuple(C8[i]) + tuple(K[i]) for i in range(len(P))]
        for t in m.I:
            for i in t:
                k = raw[i]
                if k not in keyd: keyd[k] = len(order); order.append(i)
                idx.append(keyd[k])
        o = np.array(order); n = len(o); Q = P[o]; c = (Q.max(0) + Q.min(0)) / 2; sc = float(np.abs(Q - c).max()) or 1; q = np.round((Q - c) / sc * 32767).astype(np.int16)
        pad = lambda a, w: np.concatenate([a, np.zeros((len(a), w - a.shape[1]), a.dtype)], 1)
        def strided(a, ct, ty, norm, **kw):
            v = put(a, 34962); views[v]["byteStride"] = a.shape[1] * a.dtype.itemsize; return acc(v, ct, n, ty, norm, **kw)
        at = {"POSITION": strided(pad(q, 4), 5122, "VEC3", True, mn=[float(x) for x in (q.min(0) / 32767)], mx=[float(x) for x in (q.max(0) / 32767)]), "NORMAL": strided(pad(N8[o], 4), 5120, "VEC3", True),
              "TEXCOORD_0": strided(T[o] if (T[o].min() < 0 or T[o].max() > 1) else np.round(T[o] * 65535).astype(np.uint16), 5126 if (T[o].min() < 0 or T[o].max() > 1) else 5123, "VEC2", not (T[o].min() < 0 or T[o].max() > 1)), "COLOR_0": strided(C8[o], 5121, "VEC4", True), "TEXCOORD_1": strided(K[o], 5121, "VEC4", False)}
        if rest and rest[0]: J, Wt = rest[0]; at["JOINTS_0"] = strided(np.array(J, np.uint8)[o], 5121, "VEC4", False); at["WEIGHTS_0"] = strided(np.clip(np.round(np.array(Wt)[o] * 255), 0, 255).astype(np.uint8), 5121, "VEC4", True)
        I = np.array(idx, np.uint16 if n < 65536 else np.uint32); ia = acc(put(I, 34963), 5123 if n < 65536 else 5125, len(I), "SCALAR")
        meshes.append({"name": name, "primitives": [{"attributes": at, "indices": ia, "material": 0}]}); ns.append({"name": name, "mesh": len(meshes) - 1, "scale": [sc] * 3, "translation": [float(x) for x in c]})
        print("  %-16s %5d tris %5d verts" % (name, len(m.I), n))
    j = {"asset": {"version": "2.0", "generator": "Lulu artblock kit"}, "scene": 0, "scenes": [{"nodes": list(range(len(ns)))}], "nodes": ns, "meshes": meshes, "materials": [{"name": "Artblock"}], "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": off}], "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"]}
    if extras: j["asset"]["extras"] = extras
    js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); bb = b"".join(bufs)
    open(path, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(bb)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(bb), 0x004E4942) + bb)
    print("wrote %s %.0f KB" % (os.path.basename(path), os.path.getsize(path) / 1024))
