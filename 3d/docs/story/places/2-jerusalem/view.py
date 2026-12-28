"""What one sees from the baker's roof: python3 view.py <outdir> [1-sunrise,2-night,3-siege,4-burning,5-after] [width] [samples] (bpy). Everything from bayis.py, in metres; the city between is only a guess of roofs."""
import bpy, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bayis import *
from mathutils import Vector
OUT = sys.argv[1]; WHICH = (sys.argv[2] if len(sys.argv) > 2 else "1-sunrise,2-night,3-siege,4-burning,5-after").split(","); W = int(sys.argv[3]) if len(sys.argv) > 3 else 1280; N = int(sys.argv[4]) if len(sys.argv) > 4 else 32
lin = lambda h: [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]; V = lambda x, y, z: Vector((x, y, z - 700)); M = {}
def mat(h, stones=0, bump=.3, glow=0, var=.08):
    k = (h, stones, glow)
    if k in M: return M[k]
    m = bpy.data.materials.new("m"); m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]; c = lin(h); b.inputs["Base Color"].default_value = c + [1]; b.inputs["Roughness"].default_value = .9; b.inputs["Specular IOR Level"].default_value = .15
    if glow: b.inputs["Emission Color"].default_value = c + [1]; b.inputs["Emission Strength"].default_value = glow
    elif stones:      # rows of cut stone, a flat rim round every one; uv in metres
        u = t.nodes.new("ShaderNodeUVMap"); q = t.nodes.new("ShaderNodeTexBrick"); q.inputs["Scale"].default_value = 1; q.inputs["Brick Width"].default_value = stones * 2.6; q.inputs["Row Height"].default_value = stones; q.inputs["Mortar Size"].default_value = .035; q.inputs["Mortar Smooth"].default_value = .3; q.inputs["Color1"].default_value = [x * (1 - var) for x in c] + [1]; q.inputs["Color2"].default_value = [min(1, x * (1 + var)) for x in c] + [1]; q.inputs["Mortar"].default_value = [x * .55 for x in c] + [1]; t.links.new(u.outputs[0], q.inputs["Vector"]); q.inputs["Mortar"].default_value = [x * (.84 if stones < .6 else .86 if stones > 2 else .6) for x in c] + [1]; t.links.new(q.outputs["Color"], b.inputs["Base Color"])
    else:
        g = t.nodes.new("ShaderNodeNewGeometry"); n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = .35; n.inputs["Detail"].default_value = 7; r = t.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = [x * (1 - 2 * var) for x in c] + [1]; r.color_ramp.elements[1].color = [min(1, x * (1 + var)) for x in c] + [1]; t.links.new(g.outputs["Position"], n.inputs["Vector"]); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs["Base Color"])
    M[k] = m; return m
def mesh(v, f, m, uv=None):
    d = bpy.data.meshes.new("d"); d.from_pydata([tuple(p) for p in v], [], f); d.materials.append(m); d.update(); o = bpy.data.objects.new("o", d); bpy.context.scene.collection.objects.link(o)
    if uv: l = d.uv_layers.new(); [setattr(l.data[i], "uv", uv[i]) for i in range(len(uv))]
    return o
def prism(P, z0, z1, m, top=None):
    n = len(P); area = sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(n)); P = P if area > 0 else P[::-1]; v, f, uv, run = [], [], [], 0
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; L = math.dist(a, b); k = len(v); v += [V(*a, z0), V(*b, z0), V(*b, z1), V(*a, z1)]; f.append((k, k + 1, k + 2, k + 3)); uv += [(run, z0), (run + L, z0), (run + L, z1), (run, z1)]; run += L
    mesh(v, f, m, uv); mesh([V(*p, z1) for p in P], [tuple(range(n))], top or m, [p for p in P])
def rot(x, y, w, d, t): c, s = math.cos(t), math.sin(t); return [(x + a * w / 2 * c - b * d / 2 * s, y + a * w / 2 * s + b * d / 2 * c) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
def inn(a, b, d0, d1, t0=0, t1=None):
    L = math.dist(a, b); t1 = L if t1 is None else t1; u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-u[1], u[0]); f = lambda t, d: (a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d); return [f(t0, d0), f(t1, d0), f(t1, d1), f(t0, d1)]
def sx(y): return -62 - (y + 330) * .235 if y > -330 else -62 + (-330 - y) * .22      # the stepped street, along the western wall and down
HILL = json.load(open(os.path.join(HERE, "hills.json")))
def hill(x, y):
    X, Y, Z = HILL["xs"], HILL["ys"], HILL["z"]; i = min(len(X) - 2, max(0, int((x - X[0]) / (X[1] - X[0])))); j = min(len(Y) - 2, max(0, int((y - Y[0]) / (Y[1] - Y[0])))); a = min(1, max(0, (x - X[i]) / (X[1] - X[0]))); b = min(1, max(0, (y - Y[j]) / (Y[1] - Y[0]))); a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b); return (Z[j][i] * (1 - a) + Z[j][i + 1] * a) * (1 - b) + (Z[j + 1][i] * (1 - a) + Z[j + 1][i + 1] * a) * b
def height(x, y):
    if x >= 230: return hill(x, y)
    zs = STREET + (y + 262) * .028 if y > -262 else STREET + (y + 262) * .163; d = sx(y) - x
    if d > 0: return zs + min(d * .16, 28) + min(max(0, d - 140) * .06, 14)
    if y > -300 and x < 240: return min(zs + -d * .1, 726) if y > -262 else zs + min(-d * .06, 6)
    k = max(0, x - 200); return zs + min(-d * .1, 9) - min(k * .35, 60) + max(0, x - 400) * .32
rect = lambda e0, e1, s0, s1: [ground(e0, s0), ground(e1, s0), ground(e1, s1), ground(e0, s1)]
WAVE = ["#efece4", "#e3e7e6", "#efece4", "#e2e6dd"]
def house(after=False):
    c, A = COURT, AMAH; lv = lambda u: c + u * A
    for e0, e1, h, u0, u1 in ((W_END, HE_E, 35, 16, LV["cells"]), (-(KK / 2 + WALL_H), HE_E, 16, LV["cells"], 112), (HE_E, E_END, 50, 16, 112)):
        n = round((u1 - u0) / 5); st = (u1 - u0) / n
        for i in range(n): q = -.08 if i % 2 else .08; prism(rect(e0 - q, e1 + q, -h - q, h + q), lv(u0 + i * st), lv(u0 + (i + 1) * st), mat(WAVE[i % 4], 2.4, var=.02))
        if u1 == 112:
            prism(rect(e0, e1, -h, h), lv(112), lv(115), mat("#ece8dc", 1.44, var=.02)); v, f = [], []; P = [(e, s) for s in (-h + .5, h - .5) for e in [e0 + .5 + i * 1.0 for i in range(int(e1 - e0))]] + [(e, s) for e in (e0 + .5, e1 - .5) for s in [-h + .5 + i for i in range(2 * h)]]
            for e, s in P: x, y = ground(e, s); k = len(v); v += [V(x - .09, y, lv(115)), V(x + .09, y, lv(115)), V(x, y + .09, lv(115)), V(x, y, lv(116))]; f += [(k, k + 1, k + 3), (k + 1, k + 2, k + 3), (k + 2, k, k + 3)]
            mesh(v, f, mat("#4a4a4c"))
    for e0, e1, u in ((AZ_W, AZ_E, 16), (AZ_E, NS_E, 6)): prism(rect(e0, e1, -67.5, 67.5), 700, lv(u), mat("#cbb98f"))
    w = mat("#dccfae", 1.3); 
    for P in (rect(AZ_W - 5, NS_E + 5, 67.5, 72.5), rect(AZ_W - 5, NS_E + 5, -72.5, -67.5), rect(AZ_W - 5, AZ_W, -72.5, 72.5), rect(AZ_E, AZ_E + 5, -67.5, 67.5), rect(NS_E, NS_E + 5, -67.5, 67.5)): prism(P, 700, lv(40), w)
def har(after=False):
    c = COURT; w = mat("#d9c698", 1.15); p = mat("#d6c496", .9); prism([SW, SE, NE, NW], 640, c, w, mat("#cdbb90"))
    if after:      # the walls stand, what was on them doesn't
        random.seed(5)
        for a, b in ((SW, SE), (NW, SW), (SE, NE)):
            L = math.dist(a, b); t = 0
            while t < L - 3: q = random.uniform(3, 11); h = random.choice((0, 0, .8, 1.2, 2.3, 3.4)); h and prism(inn(a, b, 0, 4, t, min(L, t + q)), c, c + h, w); t += q
        return
    for a, b in ((SE, NE), (NE, NW), (NW, SW)):
        prism(inn(a, b, 0, 14.4), c, c + 14, p, mat("#b9875a")); L = math.dist(a, b)
        for i in range(int(L / 4.6)): prism(inn(a, b, -.45, .2, i * 4.6 + 1.6, i * 4.6 + 3.0), c + .2, c + 13, p)
        prism(inn(a, b, -.6, .3), c + 13, c + 14.6, p)
    prism(inn(SW, SE, 0, 32), c, c + 16, p, mat("#b9875a")); prism(inn(SW, SE, 9.2, 22.8), c + 16, c + 30, p, mat("#b9875a")); a, b, d, e = inn(SW, SE, 8.4, 23.6); mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); r0, r1 = mid(a, e), mid(b, d)
    mesh([V(*a, c + 30), V(*b, c + 30), V(*d, c + 30), V(*e, c + 30), V(*r0, c + 33), V(*r1, c + 33)], [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)], mat("#b5794c"))
    for i in range(61): prism(inn(SW, SE, -.45, .2, i * 4.6 + 1.6, i * 4.6 + 3.0), c + .2, c + 15, p); prism(inn(SW, SE, 9.0, 9.3, i * 4.6 + 1.9, i * 4.6 + 3.1), c + 19, c + 25, mat("#33291f"))
    prism(inn(SW, SE, -.6, .3), c + 15, c + 16.8, p); u = inn(SW, SE, -.45, .2)
    for i in range(6): q = inn(NW, SW, -.45, .2, math.dist(NW, SW) - 30 + i * 4.6, math.dist(NW, SW) - 28.6 + i * 4.6); prism(q, c + 14, c + 16, p)
    # Robinson's Arch: 15 m span, 15.2 wide, 12 m from the corner; a stair going down on arches
    L = math.dist(NW, SW)
    for i in range(12):
        t0, t1 = math.pi * i / 12, math.pi * (i + 1) / 12; x0, x1 = 7.5 - 7.5 * math.cos(t0), 7.5 - 7.5 * math.cos(t1); prism(inn(NW, SW, -x1 - 0, -x0, L - 27.2, L - 12), c - 8.5 + 7.5 * min(math.sin(t0), math.sin(t1)), c + .2, w)
    prism(inn(NW, SW, -18.6, -15, L - 27.2, L - 12), 700, c + .2, w)
    for i in range(7): prism(inn(NW, SW, -22, -15, L - 12 + i * 5, L - 7 + i * 5), 700, c - 1.2 - i * 2.4, w)
def terrain():
    st = 12; X, Y = range(-620, 1096, st), range(-780, 790, st); v = [V(x, y, height(x, y)) for y in Y for x in X]; n = len(X); mesh(v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], mat("#a8966c"))
def city(kind):
    random.seed(11); walls = [mat(h, .5, var=.03) for h in ("#cdb98c", "#c4ae80", "#d6c59b")]; plas = [mat("#d5c6a0"), mat("#cbb990")]; dark, leaf, warm = mat("#2c231a"), mat("#5f7040"), mat("#ffb45c", glow=6 if kind == "night" else 0); hx, hy, _ = HOUSE; n = 0
    y = -620
    while y < 180:
        x = -420 + random.Random(int(y * 10)).uniform(-4, 4)
        while x < sx(y) - 8:
            R = random.Random(int(x * 7 + y * 131)); w, d = R.uniform(8, 14), R.uniform(8, 13); cx, cy = x + w / 2, y + R.uniform(-2, 2); far = math.hypot(cx - hx, cy - hy); on = (cx - hx) * math.sin(math.radians(40)) + (cy - hy) * math.cos(math.radians(40))
            if far > 11 and not (on < 30 and on > -3 and far < 26 and height(cx, cy) > HOUSE[2] - 4.7) and R.random() < .9:
                g = height(cx, cy); h = R.choice((3.3, 3.6, 3.6, 6.2, 6.6)); h = min(h, max(2.8, HOUSE[2] + 2.9 + max(0, far - 30) * .02 - g)) if on > 0 else h; t = R.uniform(-.12, .12) + .1; P = rot(cx, cy, w, d, t); brk = R.random() < .35; low = R.uniform(.35, .7); gone = kind == "after" and brk; prism(P, g - 5, g + (h * low if gone else h), R.choice(walls), R.choice(plas))
                if not gone:
                    for a, b in ((P[i], P[(i + 1) % 4]) for i in range(4)): prism(inn(a, b, 0, .3), g + h, g + h + .75, plas[0])
                    a, b = P[1], P[2]; L = math.dist(a, b); prism(inn(a, b, -.03, .1, L * .3, L * .3 + .95), g, g + 2, dark); prism(inn(P[2], P[3], -.03, .1, L * .5, L * .5 + .6), g + h - 1.7, g + h - 1.0, warm if R.random() < .5 and kind == "night" else dark)
                    if R.random() < .62 and kind in ("night", "sunrise"):      # a sukkah on the roof
                        q = rot(cx + R.uniform(-1, 1), cy + R.uniform(-1, 1), 3.4, 2.8, t); cl = R.choice((mat("#c9b27e"), mat("#a5764a"), mat("#d8cda9"))); z = g + h
                        for i in (0, 2, 3): prism(inn(q[i], q[(i + 1) % 4], 0, .06), z, z + 2.0, cl)
                        prism(rot(cx, cy, 4.2, 3.6, t), z + 2.05, z + 2.25, leaf)
                        if kind == "night" and far < 260: l = bpy.data.lights.new("l", "POINT"); l.energy = 34; l.color = lin("#ff9d45"); l.shadow_soft_size = .1; o = bpy.data.objects.new("l", l); o.location = V(sum(p[0] for p in q) / 4, sum(p[1] for p in q) / 4, z + 1.1); bpy.context.scene.collection.objects.link(o); n += 1
            x += w + (.2, .2, 2.2)[int(w * 100) % 3]
        y += random.uniform(12.5, 15)
def roof(kind):      # the baker's own roof: the edge of it, a mat of reeds, on Sukkos the corner of the sukkah
    hx, hy, g = HOUSE; z = g + 3.2; pl = mat("#cbb88d"); t = math.radians(50); P = rot(hx, hy, 8.4, 8.0, t); prism(P, g - 4, z, mat("#c4ae80", .5), pl)
    for i in range(4): prism(inn(P[i], P[(i + 1) % 4], 0, .32), z, z + .85, pl)
    if kind != "night" and kind != "sunrise": return
    q = lambda f, s: (hx + math.sin(math.radians(40)) * f + math.cos(math.radians(40)) * s, hy + math.cos(math.radians(40)) * f - math.sin(math.radians(40)) * s)
    for f, u in ((1.25, -1.36), (1.25, 1.42)): prism(rot(*q(f, u), .085, .085, t), z, z + 2.42, mat("#7a5a3a"))
    prism([q(1.3, -4), q(1.3, 4), q(1.2, 4), q(1.2, -4)], z + 2.36, z + 2.44, mat("#6b5030")); random.seed(2); v, f_ = [], []
    for k_ in range(2600):
        a, u = random.uniform(-2.5, 1.5) if k_ % 3 else random.uniform(1.05, 1.5), random.uniform(-3.4, 3.4); x, y = q(a, u); an, L, dn = random.uniform(0, 6.3), random.uniform(.12, .34), (random.uniform(.02, .34) ** 1.2 if a > 1.0 else 0); k = len(v); v += [V(x, y, z + 2.44 - dn * .5), V(x + math.cos(an) * L, y + math.sin(an) * L, z + 2.42 - dn), V(x + math.cos(an + .22) * L * .6, y + math.sin(an + .22) * L * .6, z + 2.46 - dn * .7)]; f_.append((k, k + 1, k + 2))
    mesh(v, f_, mat("#6b7a45"))
    if kind == "night":
        for f, s, e in ((-.6, 1.9, 13),): x, y = q(f, s); l = bpy.data.lights.new("l", "POINT"); l.energy = e; l.color = lin("#ff9d45"); l.shadow_soft_size = .05; o = bpy.data.objects.new("l", l); o.location = V(x, y, z + 1.7); bpy.context.scene.collection.objects.link(o)
MO = {"1-sunrise": ((8.5, 103), 6.0, "#ffc588", ("#5f8fc6", "#ffd3a0", .62), .95), "2-night": ((0, 0), 0, "#ffffff", ("#0a1024", "#202d52", .3), 2.2), "3-siege": ((42, 236), 2.4, "#f3dcb8", ("#a59f92", "#cdbf9f", .8), -.05), "4-burning": ((0, 0), 0, "#ffffff", ("#05070f", "#141a2e", .3), 1.7), "5-after": ((22, 255), 1.1, "#e9cfa8", ("#8b857c", "#b9a98f", .75), .1)}
def point(x, y, z, e, c, size=1.2): l = bpy.data.lights.new("l", "POINT"); l.energy = e; l.color = lin(c); l.shadow_soft_size = size; o = bpy.data.objects.new("l", l); o.location = V(x, y, z); bpy.context.scene.collection.objects.link(o)
def air(center, size, density, g=.35):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center); a = bpy.context.object; a.scale = size; m = bpy.data.materials.new("air"); m.use_nodes = True; t = m.node_tree; t.nodes.remove(t.nodes["Principled BSDF"]); q = t.nodes.new("ShaderNodeVolumeScatter"); q.inputs["Density"].default_value = density; q.inputs["Anisotropy"].default_value = g; t.links.new(q.outputs[0], t.nodes["Material Output"].inputs["Volume"]); a.data.materials.append(m)
def sheet(e, s0, w, h, z0, fire):      # smoke or fire as one upright sheet facing the roof, its edge from noise: that's also how the game can do it
    x, y = ground(e, s0); hx, hy, _ = HOUSE; a = math.atan2(x - hx, y - hy); r_ = (math.cos(a), -math.sin(a)); P = [V(x + r_[0] * u * w / 2, y + r_[1] * u * w / 2, z) for u, z in ((-1, z0), (1, z0), (1, z0 + h), (-1, z0 + h))]
    m = bpy.data.materials.new("s"); m.use_nodes = True; t = m.node_tree; t.nodes.remove(t.nodes["Principled BSDF"]); L = t.links.new; N_ = t.nodes.new; uv = N_("ShaderNodeUVMap"); sp = N_("ShaderNodeSeparateXYZ"); L(uv.outputs[0], sp.inputs[0])
    def M_(op, a_, b_=None, clamp=False):
        n = N_("ShaderNodeMath"); n.operation = op; n.use_clamp = clamp
        for i_, v_ in enumerate((a_, b_)):
            if v_ is None: continue
            if isinstance(v_, (int, float)): n.inputs[i_].default_value = v_
            else: L(v_, n.inputs[i_])
        return n.outputs[0]
    mp = N_("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (w / 26, h / 40, 1) if fire else (w / 60, h / 90, 1); L(uv.outputs[0], mp.inputs[0]); no = N_("ShaderNodeTexNoise"); no.inputs["Detail"].default_value = 9; no.inputs["Roughness"].default_value = .62; no.inputs["Distortion"].default_value = .9; L(mp.outputs[0], no.inputs[0]); nz = no.outputs[0]; u_, v2 = sp.outputs[0], sp.outputs[1]
    c_ = M_("ABSOLUTE", M_("SUBTRACT", M_("ADD", u_, M_("MULTIPLY", v2, 0 if fire else -.16)), .5)); wide = .47 if fire else .20; body = M_("SUBTRACT", M_("ADD", wide, M_("MULTIPLY", v2, -.1 if fire else .16)), c_); al = M_("MULTIPLY", M_("ADD", body, M_("MULTIPLY", M_("SUBTRACT", nz, .52), 1.0 if fire else .55)), 7 if fire else 4, True); al = M_("MULTIPLY", al, M_("SUBTRACT", 1, M_("POWER", v2, .8 if fire else 1.5)), True)
    if fire: al = M_("MULTIPLY", M_("SUBTRACT", M_("ADD", M_("MULTIPLY", al, 1.3), M_("MULTIPLY", nz, .9)), M_("ADD", .62, M_("MULTIPLY", v2, .75))), 3.2, True)
    tr = N_("ShaderNodeBsdfTransparent"); mx = N_("ShaderNodeMixShader"); col_ = N_("ShaderNodeValToRGB"); em = N_("ShaderNodeEmission")
    if fire: L(v2, col_.inputs[0]); col_.color_ramp.elements[0].color = lin("#ffcf7a") + [1]; col_.color_ramp.elements[1].color = lin("#c23a10") + [1]; em.inputs[1].default_value = .85
    else: L(M_("ADD", v2, M_("MULTIPLY", M_("SUBTRACT", nz, .5), .7)), col_.inputs[0]); col_.color_ramp.elements[0].color = lin("#a4532a") + [1]; col_.color_ramp.elements[1].color = lin("#1b1719") + [1]; col_.color_ramp.elements[1].position = .62; em.inputs[1].default_value = .3; al = M_("MULTIPLY", al, .93)
    L(col_.outputs[0], em.inputs[0]); L(al, mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], t.nodes["Material Output"].inputs["Surface"]); o = mesh(P, [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)]); o.visible_diffuse = o.visible_shadow = False
for n in WHICH:
    (alt, az), pw, col, (top, hor, sky), ex = MO[n]; kind = n[2:]; bpy.ops.wm.read_factory_settings(use_empty=True); M.clear(); sc = bpy.context.scene; terrain(); har(kind == "after"); kind != "after" and house(); city(kind); roof(kind)
    if pw: L = bpy.data.lights.new("s", "SUN"); L.energy = pw; L.color = lin(col); L.angle = .01; o = bpy.data.objects.new("s", L); sc.collection.objects.link(o); o.rotation_euler = (math.radians(90 - alt), 0, math.radians(180 - az))
    if kind == "sunrise":      # the line of smoke, straight up
        x, y = ground(E_END + 38, 0); m = bpy.data.materials.new("line"); m.use_nodes = True; t = m.node_tree; t.nodes.remove(t.nodes["Principled BSDF"]); q = t.nodes.new("ShaderNodeVolumeScatter"); q.inputs["Color"].default_value = (.95, .93, .9, 1); q.inputs["Density"].default_value = .9; t.links.new(q.outputs[0], t.nodes["Material Output"].inputs["Volume"]); bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=1.0, radius2=2.6, depth=260, location=V(x, y, COURT + 8 + 130)); bpy.context.object.data.materials.append(m)
    if kind == "night":
        for s in (-30, 30):
            for e in (AZ_E + 48, NS_E - 48): point(*ground(e, s), COURT + LV["lamps"] * AMAH, 330000, "#ffb257")
        air((60, -40, 90), (900, 900, 170), .00055)
    if kind == "burning":
        for e, s, u, p in ((20, 0, 142, 1.3), (62, 30, 140, .8), (62, -30, 140, .8), (30, 90, 120, .10)): point(*ground(e, s), COURT + u * AMAH, 240000 * p, "#ff7a2c", 5)
        lv = lambda u: COURT + u * AMAH; sheet(75, 0, 250, 330, lv(96), False); sheet(24, 0, 46, 26, lv(109), True); sheet(66, 0, 56, 24, lv(110), True); sheet(-22, 10, 26, 11, lv(74), True); air((60, -40, 90), (900, 900, 170), .0004)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs["Strength"].default_value = sky; g = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); r = nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(g.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], r.inputs[0]); nt.links.new(r.outputs[0], bg.inputs[0]); r.color_ramp.elements[0].color = lin(hor) + [1]; r.color_ramp.elements[1].position = .5; r.color_ramp.elements[1].color = lin(top) + [1]
    c = bpy.data.cameras.new("c"); c.angle = math.radians(58); c.clip_end = 4000; c.clip_start = .1; co = bpy.data.objects.new("c", c); sc.collection.objects.link(co); hx, hy, g0 = HOUSE; a = math.radians(40); bx, by = hx - math.sin(a) * 1.0, hy - math.cos(a) * 1.0; co.location = V(bx, by, g0 + 3.2 + 1.62); sc.camera = co; co.rotation_euler = Vector((math.sin(a), math.cos(a), math.tan(math.radians(4.2)))).to_track_quat("-Z", "Y").to_euler()
    sc.render.engine = "CYCLES"; sc.cycles.samples = N; sc.cycles.max_bounces = 5; sc.cycles.volume_bounces = 0; sc.cycles.transparent_max_bounces = 12; sc.cycles.use_denoising = True; sc.view_settings.view_transform = "AgX"; sc.view_settings.exposure = ex; sc.render.resolution_x = W; sc.render.resolution_y = W * 9 // 16; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 87; sc.render.filepath = os.path.join(OUT, f"view-{n}.jpg"); bpy.ops.render.render(write_still=True); print("done", n, len(bpy.data.objects), flush=True)
