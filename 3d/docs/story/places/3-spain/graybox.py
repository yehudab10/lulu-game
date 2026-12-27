"""Chapter 3's GRAY BOX: python3 graybox.py [--render]   (needs `pip install bpy`, or: blender -b -P graybox.py -- --render)
Reads plan.json. Writes 3d/assets/story/spain/graybox.glb; every building, gate, room wall and thing is a node with its id from table.md.
Plain on purpose: sizes, doors, sight lines and light. The finished look is ci/story-look's. Colors say how sure we are, not what it looks like."""
import bpy, bmesh, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "../../../../.."))
P = json.load(open(os.path.join(HERE, "plan.json")))
OUT = os.path.join(ROOT, "3d/assets/story/spain/graybox.glb")
bpy.ops.wm.read_factory_settings(use_empty=True)
COLL = bpy.context.scene.collection
def lin(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
M = {}
def mat(n, h):
    if n not in M:
        m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin(h); b.inputs["Roughness"].default_value = .95; M[n] = m
    return M[n]
MARK = dict(K=mat("Gray_known", "#b08f74"), L=mat("Gray_likely", "#c4ac8b"), O=mat("Gray_ours", "#d8c9ae"))
ROOF = mat("Gray_roof", "#a5694a"); WALLM = mat("Gray_wall", "#a3917a"); GROUND = mat("Gray_ground", "#a99a72"); PAVE = mat("Gray_street", "#c9bda2"); WATER = mat("Gray_water", "#6d929c"); GREEN = mat("Gray_green", "#7f8d56"); WOOD = mat("Gray_wood", "#7d6147"); DARK = mat("Gray_dark", "#4a3d33")
V = lambda x, y, z: (x, -z, y)               # three.js -> Blender
G = P["ground"]
def gy(x, z):
    i = max(0, min(G["nx"] - 1.001, (x - G["x0"]) / G["step"])); j = max(0, min(G["nz"] - 1.001, (z - G["z0"]) / G["step"])); a, b = int(i), int(j); f, g = i - a, j - b; Y = G["y"]
    return (Y[b][a] * (1 - f) + Y[b][a + 1] * f) * (1 - g) + (Y[b + 1][a] * (1 - f) + Y[b + 1][a + 1] * f) * g
class Mesh:
    def __init__(s, name): s.name, s.v, s.f, s.m, s.mats = name, [], [], [], []
    def face(s, pts, m):
        if m not in s.mats: s.mats.append(m)
        n = len(s.v); s.v += [V(*p) for p in pts]; s.f.append(list(range(n, n + len(pts)))); s.m.append(s.mats.index(m))
    def box(s, x, z, w, d, y0, y1, m, rot=0, top=None):
        r = math.radians(rot); ex, ez = (math.cos(r), -math.sin(r)), (math.sin(r), math.cos(r))
        c = [(x + a * w / 2 * ex[0] + b * d / 2 * ez[0], z + a * w / 2 * ex[1] + b * d / 2 * ez[1]) for a, b in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
        for i in range(4): p, q = c[i], c[(i + 1) % 4]; s.face([(p[0], y0, p[1]), (q[0], y0, q[1]), (q[0], y1, q[1]), (p[0], y1, p[1])], m)
        s.face([(p[0], y1, p[1]) for p in c], top or m); return c
    def gable(s, x, z, w, d, y, m, rot=0, over=.55, pitch=.42):
        r = math.radians(rot); ex, ez = (math.cos(r), -math.sin(r)), (math.sin(r), math.cos(r)); W, D = w / 2 + over * .5, d / 2 + over; h = D * pitch
        p = lambda a, b, yy: (x + a * ex[0] + b * ez[0], yy, z + a * ex[1] + b * ez[1])
        y -= over * pitch * .6
        A, B, C, E, R1, R2 = p(-W, D, y), p(W, D, y), p(W, -D, y), p(-W, -D, y), p(-W, 0, y + h), p(W, 0, y + h)
        for q in ([A, B, R2, R1], [C, E, R1, R2], [B, C, R2], [E, A, R1], [E, C, B, A]): s.face(q, m)
    def make(s):
        me = bpy.data.meshes.new(s.name); me.from_pydata(s.v, [], s.f)
        for m in s.mats: me.materials.append(m)
        for p, i in zip(me.polygons, s.m): p.material_index = i
        o = bpy.data.objects.new(s.name, me); COLL.objects.link(o); return o
def strip(name, pts, w, m, lift=.05, step=1.5):
    k = Mesh(name); L = []
    for (a, b), (c, d) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(c - a, d - b) / step)); L += [(a + (c - a) * i / n, b + (d - b) * i / n) for i in range(n)]
    L.append(tuple(pts[-1])); E = []
    for i, (x, z) in enumerate(L):
        a, b = L[max(0, i - 1)], L[min(len(L) - 1, i + 1)]; l = math.hypot(b[0] - a[0], b[1] - a[1]); nx, nz = -(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2
        E.append(((x - nx, z - nz), (x + nx, z + nz)))
    for (a, b), (c, d) in zip(E, E[1:]):
        k.face([(p[0], gy(*p) + lift, p[1]) for p in (b, d, c, a)], m)
    return k
# ground
k = Mesh("ground")
for j in range(G["nz"] - 1):
    for i in range(G["nx"] - 1):
        x, z, s = G["x0"] + i * 5, G["z0"] + j * 5, 5; Y = G["y"]
        if x < -112 and z < 20: continue
        k.face([(x, Y[j + 1][i], z + s), (x + s, Y[j + 1][i + 1], z + s), (x + s, Y[j][i + 1], z), (x, Y[j][i], z)], GROUND)
k.make()
for n, l in P["lines"].items(): strip("way_" + n, l["pts"], l["w"], PAVE, .07 if n == "street" else .05).make()
strip("water", P["stream"], 3.4, WATER, .25, 3).make()
for n, poly in P["open"].items():
    k = Mesh("open_" + n); k.face([(x, gy(x, z) + .09, z) for x, z in poly][::-1], PAVE); k.make()
# buildings (the family's house is built room by room below)
for b in P["buildings"]:
    if b["kind"] == "family": continue
    k = Mesh(b["id"]); m = MARK[b["mark"]]; y0, y1 = b["y"] - 1.6, b["y"] + b["h"]
    if b["id"] == "great":
        X, Z, W, D = b["x"], b["z"], b["w"], b["d"]; hx, hz = 4.5, 4.0
        k.box(X, Z - (D / 2 + hz) / 2, W, D / 2 - hz, y0, y1, m); k.box(X, Z + (D / 2 + hz) / 2, W, D / 2 - hz, y0, y1, m)
        k.box(X - (W / 2 + hx) / 2, Z, W / 2 - hx, 2 * hz, y0, y1, m); k.box(X + (W / 2 + hx) / 2, Z, W / 2 - hx, 2 * hz, y0, y1, m)
        for sz in (-1, 1): k.gable(X, Z + sz * (D / 2 + hz) / 2, W, D / 2 - hz, y1, ROOF)
        for sx in (-1, 1): k.gable(X + sx * (W / 2 + hx) / 2, Z, 2 * hz + 1, W / 2 - hx, y1, ROOF, 90)
        k.box(X, Z - D / 2 - .06, 2.6, .2, b["y"], b["y"] + 3.2, DARK)
    else:
        if b["id"] == "s4":   # the upper floor bridges the passage
            k.box(b["x"], b["z"], b["w"], b["d"], y0, b["y"] + 3, m, b["rot"]); k.box(b["x"] + 1.4, b["z"], b["w"] + 2.8, b["d"], b["y"] + 3, y1, m, b["rot"]); k.gable(b["x"] + 1.4, b["z"], b["w"] + 2.8, b["d"], y1, ROOF, b["rot"])
        else:
            k.box(b["x"], b["z"], b["w"], b["d"], y0, y1, m, b["rot"], ROOF if b["roof"] == "flat" else None)
            if b["roof"] != "flat": k.gable(b["x"], b["z"], b["w"], b["d"], y1, ROOF, b["rot"])
        r = math.radians(b["rot"]); fx, fz = b["x"] + math.sin(r) * (b["d"] / 2 + .03), b["z"] + math.cos(r) * (b["d"] / 2 + .03)
        if b["kind"] not in ("tower", "church"): k.box(fx - math.cos(r) * b["w"] * .2, fz + math.sin(r) * b["w"] * .2, 1.2, .16, b["y"] - .3, b["y"] + 2.2, DARK, b["rot"])
        if b["floors"] > 1:
            for t in (-.25, .25): k.box(fx + math.cos(r) * b["w"] * t, fz - math.sin(r) * b["w"] * t, .8, .14, b["y"] + 3.9, b["y"] + 4.9, DARK, b["rot"])
        if b["id"] == "martin":
            for a in range(9): X = b["x"] - 9.6 + a * 2.4; k.box(X, b["z"] + 7.6, .35, .35, b["y"] - .5, b["y"] + 2.7, WALLM)
            k.box(b["x"], b["z"] + 7.6, 20.4, .6, b["y"] + 2.7, b["y"] + 3.5, WALLM); k.box(b["x"], b["z"] + 6.9, 20.8, 2.6, b["y"] + 3.5, b["y"] + 3.7, ROOF)
        if b["id"] == "syn":  # the round window over the yard
            for a in range(3): k.box(b["x"], b["z"] - b["d"] / 2 - .05, 1.3 - .35 * a, .14, b["y"] + 6.2 - .28 * a, b["y"] + 6.2 + .28 * a + .1, DARK)
    k.make()
# closing walls, the nuns' wall, the synagogue's yard
k = Mesh("closing")
def wallrun(k, pts, h, t, m, foot=.8):
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); x, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; y = max(gy(*a), gy(*b))
        k.box(x, z, L + t * .6, t, min(gy(*a), gy(*b)) - foot, y + h, m, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])))
for l in P["closing"]: wallrun(k, l, 2.4, .4, MARK["O"])
wallrun(k, [(-6, -26.3), (14, -26.3)], 3.4, .5, MARK["K"]); wallrun(k, [(-33.4, -6.2), (-27.4, -6.2)], 2.6, .4, MARK["L"]); wallrun(k, [(-25.2, -6.2), (-19, -6.2)], 2.6, .4, MARK["L"]); k.make()
# the town wall
W = P["wall"]; k = Mesh("townwall")
def seg(a, b):
    L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(L / 6))
    for i in range(n):
        p = [a[j] + (b[j] - a[j]) * i / n for j in (0, 1)]; q = [a[j] + (b[j] - a[j]) * (i + 1) / n for j in (0, 1)]
        nx, nz = -(b[1] - a[1]) / L, (b[0] - a[0]) / L; mx, mz = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
        if math.hypot(mx - 38, mz - 24) < 2.4: continue
        inn = gy(mx + nx * 2.6, mz + nz * 2.6); inn2 = gy(mx - nx * 2.6, mz - nz * 2.6); hi, lo = max(inn, inn2), min(inn, inn2); hi_ = hi + W["top"]; rot = -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
        k.box(mx, mz, L / n + .1, 2.5, lo - 2, hi_, WALLM, rot)
        s = -1 if inn2 < inn else 1; c = L / n / 3
        for t in (-1, 0, 1): k.box(mx + (b[0] - a[0]) / L * t * c + nx * s * 1.0, mz + (b[1] - a[1]) / L * t * c + nz * s * 1.0, c * .55, .5, hi_, hi_ + W["merlon"], WALLM, rot)
        k.box(mx + nx * s * 1.0, mz + nz * s * 1.0, L / n, .5, hi_, hi_ + .35, WALLM, rot)
pts = W["pts"]
for a, b in zip(pts, pts[1:]):
    if [-85, -23.5] in (list(a), list(b)): continue
    seg(a, b)
seg((40.2, 24.05), (42.6, 24.2)); seg((33.4, 23.7), (35.8, 23.8))
k.make()
for i, t in enumerate(P["towers"]):
    k = Mesh(f"tower_{i}"); y = gy(t["x"], t["z"])
    if t.get("square"): k.box(t["x"], t["z"], 2 * t["r"], 2 * t["r"], y - 3, y + t["h"] - 2, WALLM, 49)
    else:
        for r in range(6): pass
        n = 14; c = [(t["x"] + t["r"] * math.cos(-a * 2 * math.pi / n), t["z"] + t["r"] * math.sin(-a * 2 * math.pi / n)) for a in range(n)]
        for a in range(n): p, q = c[a], c[(a + 1) % n]; k.face([(p[0], y - 3, p[1]), (q[0], y - 3, q[1]), (q[0], y + t["h"] - 3, q[1]), (p[0], y + t["h"] - 3, p[1])], WALLM)
        k.face([(p[0], y + t["h"] - 3, p[1]) for p in c], WALLM)
    k.make()
for g in P["gates"]:
    k = Mesh(g["id"]); y = gy(g["x"], g["z"]); r = math.radians(g["rot"]); ow, oh = g["open"]; sw = (g["w"] - ow) / 2; d = 2.6 if g["id"] in ("andres", "postern") else .9; m = WALLM if d > 1 else MARK[g["mark"]]
    for s in (-1, 1): k.box(g["x"] + s * math.cos(r) * (ow + sw) / 2, g["z"] - s * math.sin(r) * (ow + sw) / 2, sw, d, y - 2, y + g["h"], m, g["rot"])
    k.box(g["x"], g["z"], ow, d, y + oh, y + g["h"], m, g["rot"])
    if g["id"] in ("gateN", "gateL", "postern"): k.box(g["x"], g["z"], ow, .12, y, y + oh, WOOD, g["rot"]); k.make(); continue      # shut
    for s in (-1, 1): k.box(g["x"] + s * math.cos(r) * (ow / 2 - .1) + math.sin(r) * (d / 2 + ow / 4), g["z"] - s * math.sin(r) * (ow / 2 - .1) + math.cos(r) * (d / 2 + ow / 4), .12, ow / 2, y, y + oh - .2, WOOD, g["rot"])
    k.make()
def cyl(k, x, z, r, y0, y1, m, n=12):
    c = [(x + r * math.cos(-a * 2 * math.pi / n), z + r * math.sin(-a * 2 * math.pi / n)) for a in range(n)]
    for a in range(n): p, q = c[a], c[(a + 1) % n]; k.face([(p[0], y0, p[1]), (q[0], y0, q[1]), (q[0], y1, q[1]), (p[0], y1, p[1])], m)
    k.face([(p[0], y1, p[1]) for p in c], m)
# Oro's house, wall by wall: a node "oro" at the house's own origin with its parts under it, so the engine can hide the upper floor or the roof
H = P["house"]; Y0 = next(b for b in P["buildings"] if b["id"] == "oro")["y"]; T = .42; OW = MARK["O"]
root = bpy.data.objects.new("oro", None); COLL.objects.link(root); root.location = V(H["x"], Y0, H["z"]); root.rotation_euler = (0, 0, math.radians(H["rot"]))
def part(k): o = k.make(); o.parent = root; return o
for fl, base, h in ((0, 0, 2.7), (1, 2.85, 2.65)):
    k = Mesh(f"oro_walls{fl}"); foot = -2.2 if fl == 0 else 0
    for a, c, lo, hi in (("x", -3.95 + T / 2, -2.8, 2.8), ("x", 3.95 - T / 2, -2.8, 2.8), ("z", -2.8 + T / 2, -3.95 + T, 3.95 - T), ("z", 2.8 - T / 2, -3.95 + T, 3.95 - T)):
        ds = sorted([d for d in P["doors"] if d["fl"] == fl and d["a"] == a and d["z"] * c > 0], key=lambda d: d["x"]) if a == "x" else []
        def piece(u0, u1, ya, yb):
            if u1 - u0 > .01 and yb - ya > .01: k.box((u0 + u1) / 2 if a == "x" else c, c if a == "x" else (u0 + u1) / 2, u1 - u0 if a == "x" else T, T if a == "x" else u1 - u0, base + ya, base + yb, OW)
        cur = lo
        for d in ds: s_ = d.get("sill", 0); piece(cur, d["x"] - d["w"] / 2, foot, h + .15); piece(d["x"] - d["w"] / 2, d["x"] + d["w"] / 2, foot, s_); piece(d["x"] - d["w"] / 2, d["x"] + d["w"] / 2, s_ + d["h"], h + .15); cur = d["x"] + d["w"] / 2
        piece(cur, hi, foot, h + .15)
    part(k)
k = Mesh("oro_floor0"); k.box(0, 0, 4.76, 7.06, -.3, 0, PAVE); part(k)
k = Mesh("oro_floor1"); k.box(.39, 0, 3.98, 7.06, 2.7, 2.85, WOOD); k.box(-2.0, -2.62, .8, 1.82, 2.7, 2.85, WOOD); k.box(-2.0, 2.38, .8, 2.3, 2.7, 2.85, WOOD); part(k)
k = Mesh("oro_stairs"); n = 11
for i in range(n): k.box(-1.98, 1.2 - i * .29, .75, .3, .0 if i < 1 else i * .259 + .1, (i + 1) * .259, WOOD)
part(k)
k = Mesh("oro_roof"); k.gable(0, 0, 5.6, 7.9, 5.65, ROOF); part(k)
k = Mesh("oro_landing"); k.box(-1.5, 4.45, 1.7, 1.0, 2.72, 2.85, WOOD); k.box(-1.5, 4.92, 1.7, .06, 3.7, 3.78, WOOD); [k.box(x, 4.92, .09, .09, -.9, 3.78, WOOD) for x in (-2.3, -.7)]; [k.box(-1.9, 4.1 + i * .3, 1.1, .3, -1.2, -.25 - i * .25, WALLM) for i in range(3)]; part(k)
k = Mesh("oro_halfdoor"); k.box(-1.08 - .85, 3.4, .06, .85, 2.9, 3.85, WOOD); k.box(-1.5, 3.62, .85, .06, 3.87, 4.68, WOOD); part(k)
for f in P["furniture"]:
    if f["h"] == 0 or f["id"] == "stairs": continue
    k = Mesh("oro_" + f["id"]); b = 0 if f["fl"] == 0 else 2.85; m = dict(bed=ROOF, hearth=DARK, hides=ROOF).get(f["id"], WOOD)
    if f["id"] == "tools": k.box(f["x"], f["z"], .06, f["d"], .95, 1.6, m)
    elif f["id"] in ("table", "bench"): k.box(f["x"], f["z"], f["w"], f["d"], f["h"] - .06, f["h"], m); [k.box(f["x"] + sx * (f["w"] / 2 - .12), f["z"], .08, f["d"] * .8, 0, f["h"] - .06, m) for sx in (-1, 1)]; k.v = [(a, b_, c + b) for a, b_, c in k.v]
    elif f["id"] == "shelf": k.box(f["x"], f["z"], f["w"], f["d"], b + 1.2, b + 1.25, m); [cyl(k, f["x"], f["z"] - .44 + i * .22, .085, b + 1.25, b + 1.33, ROOF, 8) for i in range(5)]
    elif f["id"] == "pegs": k.box(f["x"], f["z"], .16, .5, b + .55, b + 1.7, DARK)
    elif f["id"] == "hearth": k.box(f["x"], f["z"], f["w"], f["d"], b, b + .3, WALLM); k.box(f["x"] + .1, f["z"], .6, 1.0, b + 1.5, b + 4.6, OW)
    else: k.box(f["x"], f["z"], f["w"], f["d"], b, b + f["h"], m)
    part(k)
k = Mesh("lane_things"); y = gy(-56.6, -7.0); k.box(-56.6, -7.0, 1.8, .7, y - .3, y + .55, WALLM, -2.6); k.box(-56.6, -7.0, 1.5, .45, y + .45, y + .56, WATER, -2.6); y = gy(-51.4, -18.7); k.box(-51.3, -18.75, 1.4, .34, y + .38, y + .45, WOOD, -2.6); k.box(-51.3, -18.75, 1.2, .2, y - .2, y + .38, WOOD, -2.6); k.make()
k = Mesh("things"); y = gy(-18.2, -19.4); cyl(k, -18.2, -19.4, 1.1, y - .4, y + .6, WALLM); k.box(-17.3, -19.4, .4, .7, y, y + 2, WALLM)
y = gy(-28.5, -21.4); cyl(k, -28.5, -21.4, .22, y, y + 2.6, WOOD, 7); k.make()
k = Mesh("mulberry"); 
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=2.1); bmesh.ops.translate(bm, verts=bm.verts, vec=V(-28.5, y + 3.8, -21.4)); me = bpy.data.meshes.new("mulberry"); bm.to_mesh(me); me.materials.append(GREEN); COLL.objects.link(bpy.data.objects.new("mulberry", me))
k = Mesh("ash"); y = gy(-46, 68); cyl(k, -46, 68, .28, y - .3, y + 3, WOOD, 7); cyl(k, -46, 68, 2.4, y + 2.6, y + 6.8, GREEN, 8); k.make()
k = Mesh("bridge"); yb = gy(-72, 45.5) + .5
k.box(-72, 50.2, 3, 9, yb - .5, yb, WALLM); [k.box(-72 + s * 1.4, 50.2, .25, 9, yb, yb + .7, WALLM) for s in (-1, 1)]; k.make()
k = Mesh("ford")
for i in range(7): z = 51.2 + i * .9; cyl(k, -61.9 + i * .18, z, .33, -23, max(gy(-61.5, 49.5), gy(-61, 58.5)) + .12, WALLM, 7)
k.make()
k = Mesh("wool"); 
for i in range(6): x, z = -27 + i * 3.1, 45.6 + (i % 2) * 4; k.box(x, z, 2.3, 3.4, gy(x, z), gy(x, z) + .3, MARK["O"])
k.make()
k = Mesh("field_stones")
for i in range(16): x, z = -105 + (i % 8) * 5.4 + (i // 8) * 2.6, 84.5 + (i // 8) * 7; k.box(x, z, 2.1, .8, gy(x, z) - .3, gy(x, z) + .28, WALLM, 8)
k.make()
k = Mesh("caves")
for x, z in ((-101, 101), (-81, 103)): k.box(x, z, 5, 4, gy(x, z) - 2, gy(x, z) + 2.2, WALLM); k.box(x, z - 2.02, .8, .1, gy(x, z - 2) - .1, gy(x, z - 2) + .9, DARK)
k.make()
os.makedirs(os.path.dirname(OUT), exist_ok=True)
tris = sum(len(p.vertices) - 2 for o in COLL.objects if o.type == "MESH" for p in o.data.polygons); print("triangles", tris, "nodes", len(COLL.objects))
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_cameras=False, export_lights=False)
print(OUT, os.path.getsize(OUT) // 1024, "KB")
if "--save" in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index("--save") + 1])
