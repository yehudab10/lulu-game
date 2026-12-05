"""
lib_car — THE IMPROVED CAR STYLE for the whole fleet (ci/carlook; the owner, 2026-11-29: "I think also implement the
improved car graphics"). The look test rebuilt Lulu's convertible (assets_looktest.py › build_good_car) with a lofted,
rounded body, real wheel arches with dark liners, tyres with a rounded sidewall, 5-spoke rims, chrome-ringed lights, a
grille, wrap-around bumpers, door lines + handles. This is the same recipe made general, so every other vehicle in the
game matches her car: closed cars (sedans, cop cars, taxis, the sports car), vans + minivans, box trucks, buses.

    build_vehicle(spec, detail)  →  the collection (a root empty `spec.name`, its body `spec.name + "_body"` and the
                                    four wheels Wheel_FL / FR / RL / RR: the SAME hook names as the old models)
    detail: "traffic"  the many-on-screen build (≈ 2–2.5× the old model's triangles)
            "full"     the one she drives (smoother, an interior behind the glass)

Each old model's material NAMES are kept (Paint / GlassTint / Headlight / Taillight / Chrome / DarkTrim / Tire + its own:
CopPaint, LightRed, TaxiYellow…), so the game's recolouring, night headlights, siren flashing and carjack doors keep
working. The car faces −Y (front), +X is its left (Lulu's side), z up — as every model in the game.
"""
import math
import bmesh
from mathutils import Vector
from lib import *

# (traffic: ≈ 4k triangles a car — measured on MEDIUM, 5.6k cost +10 % of a frame on a busy highway; see AGENTS › ci/carlook)
DETAIL = {"traffic": dict(nl=22, nr=16, cnl=20, cnr=12, wseg=12, wprof=5, arch=9, bev=1, sweep=4, spokes=5, inside=False, bpts=11),
          "full": dict(nl=48, nr=30, cnl=40, cnr=24, wseg=26, wprof=11, arch=24, bev=2, sweep=8, spokes=5, inside=True, bpts=21)}


def _sm(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))) if b != a else (1.0 if x >= b else 0.0)
    return t * t * (3 - 2 * t)


class Spec:
    """A vehicle's shape as numbers. Lengths are HALF lengths / widths (m); y: front = −y."""

    def __init__(self, **kw):
        self.name = "Car"
        self.kind = "car"            # car · van · box (a truck: a cab + a cargo box) · bus
        self.L = 2.2                 # half length of the body
        self.W = 0.90                # half width
        self.zb = 0.30               # body bottom (sill)
        self.belt = 0.86             # the beltline (bottom of the side windows)
        self.hood = 0.80             # the hood's height at its front edge
        self.deck = 0.86             # the boot lid's height at the tail
        self.roof = 1.48             # roof top
        self.ws = (-0.95, -0.30)     # windscreen: base y, top y
        self.rw = (0.85, 1.35)       # rear window: top y, base y
        self.tumble = 0.12           # the cabin narrows this much at the roof
        self.nose_round = 0.75       # 0 = blunt (a van), 1 = a long rounded nose
        self.tail_round = 0.70
        self.box = 3.2               # superellipse exponent of a ring (bigger = boxier)
        self.R = 0.34                # wheel radius
        self.TW = 0.24               # tyre width
        self.track = 0.80            # wheel centre's x
        self.FY, self.RY = -1.42, 1.42
        self.paint = ("Paint", "#42A5F5")
        self.head = (0.58, 0.74, "rect")    # headlight x, z, style ("rect" | "round")
        self.tail = (0.60, 0.80)
        self.grille = (0.70, 0.12)          # grille width, height
        self.bumper = "dark"                # dark | chrome | paint
        self.doors = [(-0.45,), (0.55,)]    # door lines (y) on each side
        self.handles = [-0.20, 0.80]
        self.mirrors = True
        self.plate = True
        self.extras = None                  # fn(ctx) → more Parts on the body (a siren bar, a taxi sign…)
        self.wheel_extras = None
        self.rim = None                     # a rim material (the gang car's + Avigail's gold rims)
        self.cargo = None                   # kind "box": (y0, y1, half w, z0, z1, material)
        self.no_cabin = False               # a school bus / a sweeper: the box carries the windows (extras)
        self.cargo_style = "roll"           # "roll": a box truck (ribs + a roll-up door) · "doors": two back doors (an ambulance)
        self.windows = None                 # bus / van side windows: [(y0, y1)] — else one band
        self.side_glass = None              # a material for the SIDE windows (the town minivan's clear glass: its car seats show)
        self.band = None                    # (material, y0, y1, z0, z1): body sides painted another colour (a cop car's white doors)
        self.tail_size = (0.30, 0.12)       # taillight width, height
        self.rails = False                  # roof rails
        self.bus_doors = []                 # [(name, side, y0, y1, material)]: separate door panels in EVERY build (a bus /
                                            #  an ambulance: people get on and off at the stop) — pivot on the hinge line
        for k, v in kw.items():
            setattr(self, k, v)


# ── the shapes ──────────────────────────────────────────────────────────────────────────────────────────────────────
def _body_prof(sp, y):
    """(half width, z bottom, z top) of the lower body at y (the hood / belt / deck line)."""
    L = sp.L
    u = y / L
    # the top line: the hood rising from the nose to the windscreen base, the belt, the deck falling to the tail
    if y < sp.ws[0]:
        k = _sm(-L, sp.ws[0], y)
        top = sp.hood + (sp.belt - sp.hood) * (k ** 0.8)
    elif y > sp.rw[1]:
        k = _sm(L, sp.rw[1], y)
        top = sp.deck + (sp.belt - sp.deck) * (k ** 0.8)
    else:
        top = sp.belt
    bot = sp.zb + 0.06 * _sm(-0.82, -1.0, u) + 0.07 * _sm(0.80, 1.0, u)
    w = sp.W - 0.08 * sp.nose_round * _sm(-0.7, -1.0, u) - 0.07 * sp.tail_round * _sm(0.72, 1.0, u)
    for wy in (sp.FY, sp.RY):
        w += 0.035 * math.exp(-((y - wy) / (sp.R * 1.25)) ** 2)
    return w, bot, top


def _ends(sp, y, rnd):
    """How much a ring shrinks near the ends (0 → 1)."""
    return max(0.0, 1 - abs(y / (sp.L + 0.001)) ** (3 + 6 * (1 - rnd))) ** (0.12 + 0.2 * rnd)


def bm_loft(rings_fn, nl, nr, n, y0, y1, dense_ends=True, ys=None):
    """A closed lofted shell along Y: rings_fn(y) → (half width, z bottom, z top, end shrink). `ys`: the ring positions
    themselves (a bus cab needs rings exactly on its short windscreen / rear-window slopes)."""
    bm = bmesh.new()
    rings = []
    if ys is None:
        ys = [y0 + (y1 - y0) * ((0.5 - 0.5 * math.cos(math.pi * i / nl)) if dense_ends else i / nl) for i in range(nl + 1)]
    nl = len(ys) - 1
    for y in ys:
        w, b, tp, e = rings_fn(y)
        zc, h = (b + tp) / 2, (tp - b) / 2
        ring = []
        for j in range(nr):
            a = 2 * math.pi * j / nr
            c, s = math.cos(a), math.sin(a)
            x = w * e * math.copysign(abs(c) ** (2 / n), c)
            z = zc + h * (0.35 + 0.65 * e) * math.copysign(abs(s) ** (2 / n), s)
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
    for i in range(nl):
        A, B = rings[i], rings[i + 1]
        for j in range(nr):
            k = (j + 1) % nr
            bm.faces.new((A[j], A[k], B[k], B[j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def half_x(sp, y, z):
    """Where the lower body's side surface is at (y, z) (its half width there)."""
    e = _ends(sp, y, sp.nose_round if y < 0 else sp.tail_round)
    w, b, tp = _body_prof(sp, y)
    zc, h = (b + tp) / 2, (tp - b) / 2 * (0.35 + 0.65 * e)
    q = abs((z - zc) / h) if h > 0 else 1
    if q >= 1:
        return 0.0
    return w * e * (1 - q ** sp.box) ** (1 / sp.box)


def end_y(sp, x, z, front=True):
    """Where the nose (front) / tail surface is at (x, z)."""
    best = 0.0
    for i in range(401):
        y = (i / 400) * sp.L * (-1 if front else 1)
        if half_x(sp, y, z) >= abs(x):
            best = y
        else:
            break
    return best


def _cab_top(sp, y):
    """The cabin's top line at y (windscreen up, roof, rear window down)."""
    (a, b), (c, d) = sp.ws, sp.rw
    if y <= b:
        return sp.belt + (sp.roof - sp.belt) * _sm(a, b, y) ** 0.9
    if y >= c:
        return sp.belt + (sp.roof - sp.belt) * _sm(d, c, y) ** 0.9
    return sp.roof


def bm_sweep(points, ry, rz, segs=10, closed=False):
    """A tube with an elliptical section (ry across, rz up) along a path (as the look test's)."""
    bm = bmesh.new()
    rings = []
    P = [Vector(p) for p in points]
    for i, p in enumerate(P):
        a = P[max(0, i - 1)] if not closed else P[i - 1]
        b = P[min(len(P) - 1, i + 1)] if not closed else P[(i + 1) % len(P)]
        tng = (b - a)
        tng.z = 0
        if tng.length < 1e-6:
            tng = Vector((0, 1, 0))
        tng.normalize()
        side = Vector((tng.y, -tng.x, 0))
        rings.append([bm.verts.new(p + side * (math.cos(2 * math.pi * j / segs) * ry) + Vector((0, 0, math.sin(2 * math.pi * j / segs) * rz))) for j in range(segs)])
    n = len(rings) if closed else len(rings) - 1
    for i in range(n):
        A, B = rings[i], rings[(i + 1) % len(rings)]
        for j in range(segs):
            k = (j + 1) % segs
            bm.faces.new((A[j], A[k], B[k], B[j]))
    if not closed:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def bm_lathe(profile, segs=32):
    """Revolve a (radius, x) profile around the X axis (a tyre)."""
    bm = bmesh.new()
    rings = [[bm.verts.new((x, r * math.cos(2 * math.pi * j / segs), r * math.sin(2 * math.pi * j / segs))) for (r, x) in profile] for j in range(segs)]
    for j in range(segs):
        A, B = rings[j], rings[(j + 1) % segs]
        for i in range(len(profile) - 1):
            bm.faces.new((A[i], A[i + 1], B[i + 1], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def bm_arch_liner(r0, r1, x0, x1, segs=20):
    """The dark inside of a wheel arch: an upper half ring (x across the car)."""
    bm = bmesh.new()
    vs = []
    for i in range(segs + 1):
        a = math.pi * i / segs
        c, s = math.cos(a), math.sin(a)
        vs.append([bm.verts.new((x, r * c, r * s)) for (x, r) in ((x0, r0), (x1, r0), (x1, r1), (x0, r1))])
    for i in range(segs):
        A, B = vs[i], vs[i + 1]
        for k in range(4):
            m = (k + 1) % 4
            bm.faces.new((A[k], A[m], B[m], B[k]))
    bm.faces.new(vs[0])
    bm.faces.new(list(reversed(vs[-1])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


# ── the wheel (the look test's good wheel, any size) ─────────────────────────────────────────────────────────────────
def good_wheel(coll, root, name, loc, R, W, D, M, rim_mat=None):
    x, y, z = loc
    s = 1 if x > 0 else -1
    pr = []
    nk = D["wprof"]
    for k in range(nk):
        t = k / (nk - 1)
        bulge = math.sin(math.pi * t) ** 0.35
        groove = -0.01 if (D["inside"] and k in (3, 6, 9)) else 0.0
        pr.append((R * (0.80 + 0.20 * bulge) + groove, -W / 2 + W * t))
    pr = [(R * 0.62, -W / 2 + 0.01)] + pr + [(R * 0.62, W / 2 - 0.01)]
    RIM = rim_mat or (M.RIM if D["inside"] else M.CHROME)        # (traffic: two materials a wheel, as the old wheels)
    DISH = M.DARK if D["inside"] else M.TIRE
    parts = [Part(coll, name + "_tire", bm_lathe(pr, D["wseg"]), M.TIRE, loc=loc)]
    ox = s * (W / 2 - 0.035)
    if D["inside"]:
        parts.append(Part(coll, name + "_lip", bm_torus(R * 0.66, 0.018, D["wseg"], 4), M.CHROME, loc=(x + ox, y, z), rot=(0, math.pi / 2, 0)))
    parts.append(Part(coll, name + "_dish", bm_cyl(R * 0.64, R * 0.64, 0.03, max(8, D["wseg"] - 4), "X"), DISH, loc=(x + ox - s * 0.03, y, z)))
    for k in range(D["spokes"]):
        a = 2 * math.pi * k / D["spokes"]
        parts.append(Part(coll, name + "_spoke%d" % k, bm_box(0.03, R * 0.15, R * 0.56), RIM,
                          loc=(x + ox, y + math.sin(a) * R * 0.33, z + math.cos(a) * R * 0.33), rot=(-a, 0, 0)))
    parts.append(Part(coll, name + "_hub", bm_cyl(R * 0.2, R * 0.2, 0.04, 10 if D["inside"] else 6, "X"), RIM, loc=(x + ox, y, z)))
    if D["inside"]:
        parts.append(Part(coll, name + "_disc", bm_cyl(R * 0.5, R * 0.5, 0.02, 14, "X"), M.CHROME, loc=(x - s * 0.03, y, z)))
    return bake_at(parts, name, coll, root, loc)


def _recolor(m, hexcol):
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = lin(hexcol)
    m.diffuse_color = lin(hexcol)


def bm_door(sp, side, y0, y1, z0, z1, ny=8, nz=5, t=0.035):
    """A door skin: the body's side surface between y0..y1, z0..z1, lifted 6 mm off it, with a thickness."""
    bm = bmesh.new()
    outer, inner = [], []
    for i in range(ny + 1):
        y = y0 + (y1 - y0) * i / ny
        ro, ri = [], []
        for j in range(nz + 1):
            z = z0 + (z1 - z0) * j / nz
            x = half_x(sp, y, z) + 0.006
            ro.append(bm.verts.new((side * x, y, z)))
            ri.append(bm.verts.new((side * (x - t), y, z)))
        outer.append(ro); inner.append(ri)
    for G in (outer, inner):
        for i in range(ny):
            for j in range(nz):
                bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    for i in range(ny):                                                        # the edges round it
        for (a, b) in ((0, 0), (nz, nz)):
            bm.faces.new((outer[i][a], inner[i][a], inner[i + 1][a], outer[i + 1][a]))
    for j in range(nz):
        for i in (0, ny):
            bm.faces.new((outer[i][j], outer[i][j + 1], inner[i][j + 1], inner[i][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def build_doors(sp, coll, root, PAINT, CHROME):
    """Door_FL / FR (+ RL / RR where it has rear doors): separate objects, pivot on the hinge line (the door's front edge),
    for the animation pass to open (`ctx.anim.hinge(obj, "y", angle)`). The full build only: on the road a door is a
    draw call per car, and nobody gets in or out of a passing car."""
    lines = [d[0] for d in sp.doors]
    spans = [("F", lines[0], lines[1])] + ([("R", lines[1], lines[2])] if len(lines) > 2 else [])
    z0, z1 = sp.zb + 0.10, sp.belt - 0.03
    out = []
    for tag, y0, y1 in spans:
        for side, sname in ((1, "L"), (-1, "R")):
            name = "Door_%s%s" % (tag, sname)
            hx = half_x(sp, y0 + 0.01, (z0 + z1) / 2)
            pivot = (side * (hx + 0.006), y0 + 0.012, (z0 + z1) / 2)
            parts = [Part(coll, name + "_skin", bm_door(sp, side, y0 + 0.012, y1 - 0.012, z0, z1), PAINT)]
            yh = y0 + (y1 - y0) * 0.72
            zh = z1 - 0.08
            parts.append(Part(coll, name + "_handle", bm_box(0.03, 0.15, 0.03), CHROME, loc=(side * (half_x(sp, yh, zh) + 0.02), yh, zh)).bevel(0.01, 1))
            out.append(bake_at(parts, name, coll, root, pivot))
    return out


# ── the vehicle ─────────────────────────────────────────────────────────────────────────────────────────────────────
def build_vehicle(sp, detail="traffic", M=None):
    """Build vehicle `sp` at `detail` into its own collection (see the module doc)."""
    import bpy
    D = DETAIL[detail]
    S0 = shared()
    M = M or S0
    for o in list(bpy.data.objects):                         # (several vehicles per file: free the hook names)
        if o.name == sp.name or o.name == sp.name + "_body" or o.name.startswith(("Wheel_", "Door_", "Anchor_", "StopArm", "Driver")):
            o.name = "prev_" + o.name                        # (each model is exported right after it's built)
    coll = scene_coll(sp.name + ("_full" if detail == "full" else ""))
    root = root_empty(coll, sp.name)
    PAINT = mat(*sp.paint[:2], rough=0.32, metal=0.05) if isinstance(sp.paint, tuple) else sp.paint
    if isinstance(sp.paint, tuple):          # (materials are shared by NAME in a file: each vehicle is exported right after
        _recolor(PAINT, sp.paint[1])         #  it's built, so its own paint colour is set now — a silver minivan, a blue sedan)
    TINT, DARK, CHROME, HEAD, TAIL = M.TINT, M.DARK, M.CHROME, M.HEAD, M.TAIL
    BUMP = {"dark": DARK, "chrome": CHROME, "paint": PAINT}[sp.bumper]
    # (the traffic build draws in the OLD model's materials only — every extra material is a draw call per car on the
    #  road: its indicators are headlight-white, its plate chrome-grey; the full build has its own amber + plate white)
    AMBER = mat("Indicator", "#FFB300", rough=0.3, emit=0.6) if D["inside"] else HEAD
    parts = []
    ctx = dict(sp=sp, D=D, M=M, coll=coll, root=root, PAINT=PAINT, parts=parts, half_x=lambda y, z: half_x(sp, y, z),
               end_y=lambda x, z, front=True: end_y(sp, x, z, front))

    # 1. the lower body: a lofted shell (+ the cargo box / bus box), arches cut out with dark liners
    y0, y1 = -sp.L, sp.L
    if sp.kind == "box":
        y1 = sp.cargo[0] - 0.05                               # (a truck's cab ends where its box begins)
    body = Part(coll, "body", bm_loft(lambda y: _body_prof(sp, y) + (_ends(sp, y, sp.nose_round if y < 0 else sp.tail_round),),
                                      D["nl"], D["nr"], sp.box, y0, y1), PAINT)
    for nm, x, y in (("archFL", 1, sp.FY), ("archFR", -1, sp.FY), ("archRL", 1, sp.RY), ("archRR", -1, sp.RY)):
        if sp.kind == "box" and y > y1:
            continue
        arch = Part(coll, nm, bm_cyl(sp.R + 0.08, sp.R + 0.08, (sp.W + 0.2) - (sp.track - sp.TW / 2 - 0.04), D["arch"] + 4, "X"), None,
                    loc=(x * ((sp.W + 0.2) + (sp.track - sp.TW / 2 - 0.04)) / 2, y, sp.R + 0.02))
        arch.ob.display_type = "WIRE"
        body.cut(arch)
    if sp.band:
        BM, by0, by1, bz0, bz1 = sp.band
        body.ob.data.materials.append(BM)
        for poly in body.ob.data.polygons:
            c = poly.center
            if by0 < c.y < by1 and bz0 < c.z < bz1 and abs(c.x) > sp.W * 0.55:
                poly.material_index = 1
    parts.append(body)
    for x, y in ((1, sp.FY), (-1, sp.FY), (1, sp.RY), (-1, sp.RY)):
        parts.append(Part(coll, "liner", bm_arch_liner(sp.R + 0.065, sp.R + 0.085, sp.track - sp.TW / 2 - 0.04, sp.W + 0.03, D["arch"]), DARK,
                          loc=(0, y, sp.R + 0.02), rot=(0, 0, 0 if x > 0 else math.pi)))

    # 2. the cabin (the greenhouse): ONE painted shell whose window faces are tinted glass — so the windows sit flush and
    #    the pillars + roof are simply the paint left between them (the look test's convertible has none: this is new)
    if sp.kind in ("car", "van", "box", "bus") and not sp.no_cabin:
        cy0, cy1 = sp.ws[0], sp.rw[1]
        def cab_ring(y):
            w, _, _ = _body_prof(sp, y)
            top = _cab_top(sp, y)
            k = (top - sp.belt) / max(0.01, sp.roof - sp.belt)
            yb = max(-sp.L + 0.35, min(sp.L - 0.35, y)) if sp.kind == "bus" else y   # (a bus cab doesn't pinch at its ends)
            base = min(w - 0.03, half_x(sp, yb, sp.belt - 0.06) + 0.004)    # (no shelf: as wide as the body at the belt)
            return base - sp.tumble * k, sp.belt - 0.04, top, 1.0
        cys = None
        if sp.kind == "bus":                                  # rings exactly on the ends' slopes + the window edges
            keys = {cy0, cy1, sp.ws[1], sp.rw[0]} | {a for w in (sp.windows or ()) for a in w}
            cys = sorted(keys | {cy0 + (cy1 - cy0) * i / D["cnl"] for i in range(D["cnl"] + 1)})
            cys = [y for k, y in enumerate(cys) if k == 0 or y - cys[k - 1] > 0.03 or y in keys]
        cbm = bm_loft(cab_ring, D["cnl"], D["cnr"], max(sp.box, 6.0), cy0, cy1, dense_ends=False, ys=cys)
        bposts = [yb[0] for yb in sp.doors[1:]] if sp.kind != "bus" else []
        def glass(c):
            x, y, z = c
            w = cab_ring(y)[0]
            if z < sp.belt + 0.05:
                return False
            if y < sp.ws[1] + 0.02:                                   # the windscreen (its pillars: the outer 0.10)
                return abs(x) < w - 0.10 and z < sp.roof - 0.05
            if y > sp.rw[0] - 0.02:                                   # the rear window
                return abs(x) < w - 0.12 and z < sp.roof - 0.05
            if z > sp.roof - 0.06 or abs(x) < w * 0.80:              # the roof
                return False
            if y < sp.ws[1] + 0.08 or y > sp.rw[0] - 0.08:            # behind the A pillar / before the C pillar
                return False
            if any(abs(y - yb) < 0.06 for yb in bposts):              # the B pillar(s)
                return False
            if sp.windows is not None:                               # a bus / van: only its window openings
                return any(a0 < y < a1 for (a0, a1) in sp.windows)
            return True
        for f in cbm.faces:
            c = f.calc_center_median()
            f.material_index = (2 if sp.side_glass and sp.ws[1] < c.y < sp.rw[0] else 1) if glass(c) else 0
        cab = Part(coll, "cabin", cbm, PAINT)
        cab.ob.data.materials.append(TINT)
        if sp.side_glass:
            cab.ob.data.materials.append(sp.side_glass)
        if sp.rails:
            for s in (-1, 1):
                ww = cab_ring((sp.ws[1] + sp.rw[0]) / 2)[0]
                parts.append(Part(coll, "rail", bm_box(0.05, (sp.rw[0] - sp.ws[1]) * 0.85, 0.05), DARK, loc=(s * (ww - 0.18), (sp.ws[1] + sp.rw[0]) / 2, sp.roof + 0.06)).bevel(0.015, 1))
        parts.append(cab)

    # 3. trim: the rocker, door lines, handles, mirrors
    for s in (-1, 1):
        rk = []
        for i in range(12):
            y = (sp.FY + sp.R + 0.12) + ((sp.RY - sp.R - 0.12) - (sp.FY + sp.R + 0.12)) * i / 11
            rk.append((s * (half_x(sp, y, sp.zb + 0.08) + 0.004), y, sp.zb + 0.08))
        if D["inside"]:
            parts.append(Part(coll, "rocker", bm_sweep(rk, 0.02, 0.035, D["sweep"]), DARK))
        zd = (sp.zb + sp.belt) / 2 + 0.05
        for (yd,) in sp.doors:                                # a door seam that follows the body's side (a straight box
            za, zz = sp.zb + 0.10, sp.belt - 0.06             #  stood off the tumblehome and read as a stick)
            pts = [(s * (half_x(sp, yd, za + (zz - za) * k / 4) + 0.002), yd, za + (zz - za) * k / 4) for k in range(5)]
            parts.append(Part(coll, "doorline", bm_sweep(pts, 0.007, 0.007, 4), DARK, smooth=False))
        for yh in (sp.handles if not D["inside"] or sp.kind == "bus" else ()):
            zh = sp.belt - 0.10
            parts.append(Part(coll, "handle", bm_box(0.03, 0.15, 0.03), CHROME, loc=(s * (half_x(sp, yh, zh) + 0.012), yh, zh)).bevel(0.01, 1))
        if sp.mirrors:
            my = sp.ws[0] + 0.12
            mx = half_x(sp, my, sp.belt - 0.05)
            parts.append(Part(coll, "mirror", bm_sphere(0.05, 0.08, 0.045, 10 if not D["inside"] else 16, 6), PAINT, loc=(s * (mx + 0.08), my, sp.belt + 0.07)))
            parts.append(Part(coll, "mirrorGlass", bm_sphere(0.04, 0.008, 0.033, 8, 4), CHROME, loc=(s * (mx + 0.08), my + 0.078, sp.belt + 0.07)))
            parts.append(limb(coll, "mirrorArm", (s * (mx - 0.02), my, sp.belt + 0.0), (s * (mx + 0.05), my, sp.belt + 0.05), 0.013, DARK))

    # 4. lights (chrome-ringed), indicators, the grille, wrap-around bumpers, the plate
    hx, hz, style = sp.head
    for s in (-1, 1):
        hy = end_y(sp, s * hx, hz, front=True)
        if style == "round":
            parts.append(Part(coll, "hlBezel", bm_torus(0.11, 0.02, 16 if not D["inside"] else 24, 4), CHROME, loc=(s * hx, hy + 0.025, hz), rot=(math.pi / 2, 0, 0)))
            parts.append(Part(coll, "hlLens", bm_sphere(0.10, 0.045, 0.10, 14 if not D["inside"] else 20, 8), HEAD, loc=(s * hx, hy + 0.035, hz)))
        else:
            parts.append(Part(coll, "hlRim", bm_box(0.36, 0.04, 0.15), CHROME, loc=(s * hx, hy + 0.012, hz)).bevel(0.04, D["bev"]))
            parts.append(Part(coll, "hlLens", bm_box(0.31, 0.04, 0.11), HEAD, loc=(s * hx, hy + 0.0, hz)).bevel(0.03, D["bev"]))
        iz = hz - 0.14
        parts.append(Part(coll, "indicator", bm_box(0.11, 0.03, 0.04), AMBER, loc=(s * (hx + 0.02), end_y(sp, s * (hx + 0.02), iz) + 0.012, iz)).bevel(0.012, 1))
        tx, tz = sp.tail
        ty = end_y(sp, s * tx, tz, front=False) if sp.kind != "box" else sp.cargo[1]
        tw, th = sp.tail_size
        parts.append(Part(coll, "taillight", bm_box(tw, 0.06, th), TAIL, loc=(s * tx, ty + 0.012, tz)).bevel(0.03, D["bev"]))
        parts.append(Part(coll, "tlRim", bm_box(tw + 0.04, 0.04, th + 0.04), CHROME, loc=(s * tx, ty - 0.004, tz)).bevel(0.035, D["bev"]))
    gw, gh = sp.grille
    gz = hz - 0.02
    gy = end_y(sp, 0, gz) + 0.01
    parts.append(Part(coll, "grilleSurround", bm_box(gw + 0.06, 0.04, gh + 0.05), CHROME, loc=(0, gy, gz)).bevel(0.04, D["bev"]))
    parts.append(Part(coll, "grille", bm_box(gw, 0.04, gh), DARK, loc=(0, gy - 0.01, gz)).bevel(0.025, 1))
    for k in range(2 if not D["inside"] else 4):
        n = 2 if not D["inside"] else 4
        parts.append(Part(coll, "grilleBar", bm_box(gw, 0.012, 0.012), CHROME, loc=(0, gy - 0.032, gz - gh / 2 + gh * (k + 0.5) / n)))
    for front in (True, False):
        if sp.kind == "box" and not front:
            continue
        zb = sp.zb + 0.14
        pts = []
        nb = D["bpts"]
        for i in range(nb):
            x = -(sp.W - 0.03) + 2 * (sp.W - 0.03) * i / (nb - 1)
            yy = end_y(sp, x * 0.97, zb + 0.06, front=front)
            pts.append((x * 0.97, yy + (-0.05 if front else 0.05), zb))
        parts.append(Part(coll, "bumper", bm_sweep(pts, 0.065, 0.08, D["sweep"] + 1), BUMP))
    if sp.plate:
        py = end_y(sp, 0, sp.zb + 0.30, front=False) if sp.kind != "box" else sp.cargo[1]
        parts.append(Part(coll, "plate", bm_box(0.50, 0.02, 0.15), M.PLATE if D["inside"] else CHROME, loc=(0, py + 0.012, sp.zb + 0.30)))

    # 5. a box truck's cargo box: ribs + a roll-up door + rear lights
    if sp.kind == "box":
        c0, c1, cw, cz0, cz1, CM = sp.cargo
        if sp.cargo_style != "bed":
            parts.append(Part(coll, "box", bm_box(2 * cw, c1 - c0, cz1 - cz0), CM, loc=(0, (c0 + c1) / 2, (cz0 + cz1) / 2)).bevel(0.06, D["bev"]))
        if sp.cargo_style == "bed":
            # a pickup's open bed: a dark floor, painted sides + a front wall + a tailgate, flares over the rear wheels
            t = 0.07
            parts.append(Part(coll, "bedFloor", bm_box(2 * cw - 2 * t, c1 - c0 - t, 0.08), DARK, loc=(0, (c0 + c1) / 2, cz0 + 0.04)))
            for s in (-1, 1):
                parts.append(Part(coll, "bedSide", bm_box(t, c1 - c0, cz1 - cz0), CM, loc=(s * (cw - t / 2), (c0 + c1) / 2, (cz0 + cz1) / 2)).bevel(0.025, 1))
                parts.append(Part(coll, "bedRail", bm_box(t + 0.02, c1 - c0, 0.035), DARK, loc=(s * (cw - t / 2), (c0 + c1) / 2, cz1 + 0.012)))
                parts.append(Part(coll, "flare", bm_arch_liner(sp.R + 0.08, sp.R + 0.17, cw - 0.02, cw + 0.09, D["arch"]), DARK,
                                  loc=(0, sp.RY, sp.R + 0.02), rot=(0, 0, 0 if s > 0 else math.pi)))
            parts.append(Part(coll, "bedFront", bm_box(2 * cw, t, cz1 - cz0), CM, loc=(0, c0 + t / 2, (cz0 + cz1) / 2)).bevel(0.025, 1))
            parts.append(Part(coll, "tailgate", bm_box(2 * cw, t, cz1 - cz0), CM, loc=(0, c1 - t / 2, (cz0 + cz1) / 2)).bevel(0.025, 1))
            parts.append(Part(coll, "tailgateHandle", bm_box(0.3, 0.02, 0.06), CHROME, loc=(0, c1 + 0.005, cz1 - 0.12)))
            for s in (-1, 1):
                parts.append(Part(coll, "bedTail", bm_box(0.12, 0.04, 0.34), TAIL, loc=(s * (cw - 0.08), c1 + 0.01, cz1 - 0.24)))
        elif sp.cargo_style == "plain":
            pass
        elif sp.cargo_style == "roll":
            for k in range(1, 6 if not D["inside"] else 9):
                n = 6 if not D["inside"] else 9
                y = c0 + (c1 - c0) * k / n
                for s in (-1, 1):
                    parts.append(Part(coll, "rib", bm_box(0.03, 0.05, cz1 - cz0 - 0.1), CHROME, loc=(s * (cw + 0.01), y, (cz0 + cz1) / 2)))
            # the roll-up door: the box's own colour with dark slats (a big dark slab read as a hole from behind)
            parts.append(Part(coll, "doorRoll", bm_box(2 * cw - 0.2, 0.03, cz1 - cz0 - 0.25), CM, loc=(0, c1 + 0.005, (cz0 + cz1) / 2 - 0.05)))
            for k in range(1, 7 if not D["inside"] else 11):
                n = 7 if not D["inside"] else 11
                parts.append(Part(coll, "slat", bm_box(2 * cw - 0.22, 0.02, 0.02), DARK, loc=(0, c1 + 0.022, cz0 + 0.07 + (cz1 - cz0 - 0.25) * k / n)))
        else:
            # two back doors: a centre seam, two windows, two handles
            parts.append(Part(coll, "seam", bm_box(0.03, 0.02, cz1 - cz0 - 0.2), DARK, loc=(0, c1 + 0.012, (cz0 + cz1) / 2)))
            for s in (-1, 1):
                parts.append(Part(coll, "backWin", bm_box(cw * 0.55, 0.02, 0.42), TINT, loc=(s * cw * 0.45, c1 + 0.012, cz1 - 0.55)))
                parts.append(Part(coll, "backHandle", bm_box(0.04, 0.03, 0.14), CHROME, loc=(s * 0.12, c1 + 0.02, (cz0 + cz1) / 2 - 0.1)))
        parts.append(Part(coll, "chassis", bm_box(1.5, c1 - y1 + 0.2, 0.22), DARK, loc=(0, (y1 + c1) / 2, cz0 - 0.15)))
        parts.append(Part(coll, "bumperR", bm_box(2 * cw - 0.1, 0.16, 0.16), DARK, loc=(0, c1 + 0.08, cz0 - 0.2)).bevel(0.04, 1))

    # 6. the full build only: an interior behind the glass (dash, seats, a steering wheel)
    if D["inside"] and sp.kind in ("car", "van", "box"):
        SEAT = mat("CarSeat", "#4E4E56", rough=0.8)
        yd = sp.ws[0] + 0.25
        parts.append(Part(coll, "dash", bm_box(2 * (sp.W - 0.18), 0.32, 0.16), DARK, loc=(0, yd, sp.belt - 0.02)).bevel(0.05, 2))
        for x in (-0.38, 0.38):
            ys = yd + 0.85
            parts.append(Part(coll, "seat", bm_box(0.48, 0.48, 0.12), SEAT, loc=(x, ys, sp.zb + 0.36)).bevel(0.04, 2))
            parts.append(Part(coll, "seatBack", bm_box(0.48, 0.12, 0.55), SEAT, loc=(x, ys + 0.28, sp.zb + 0.66), rot=(-0.15, 0, 0)).bevel(0.04, 2))
            parts.append(Part(coll, "headrest", bm_box(0.26, 0.10, 0.16), SEAT, loc=(x, ys + 0.33, sp.zb + 1.02)).bevel(0.04, 2))
        parts.append(Part(coll, "wheelRing", bm_torus(0.17, 0.02, 20, 5), DARK, loc=(0.38, yd + 0.22, sp.belt + 0.06), rot=(math.radians(70), 0, 0)))

    if sp.extras:
        sp.extras(ctx)
    bake(parts, sp.name + "_body", coll, parent=root, sharp_deg=50)
    if D["inside"] and sp.kind in ("car", "van", "box") and len(sp.doors) >= 2 and not sp.bus_doors:
        build_doors(sp, coll, root, PAINT, CHROME)
    for (name, side, y0, y1, DM) in sp.bus_doors:
        z0, z1 = sp.zb + 0.12, sp.roof - 0.18
        hx = sp.cargo[2] if (sp.cargo and y0 >= sp.cargo[0]) else half_x(sp, y0, (sp.zb + sp.belt) / 2)
        if sp.cargo and y0 >= sp.cargo[0]:
            z0, z1 = sp.cargo[3] + 0.05, sp.cargo[4] - 0.35
        pivot = (side * (hx + 0.01), y0, (z0 + z1) / 2)
        dp = [Part(coll, name + "_panel", bm_box(0.05, y1 - y0 - 0.04, z1 - z0), DM, loc=(side * (hx + 0.03), (y0 + y1) / 2, (z0 + z1) / 2)).bevel(0.02, 1),
              Part(coll, name + "_frame", bm_box(0.06, 0.05, z1 - z0), DARK, loc=(side * (hx + 0.035), (y0 + y1) / 2, (z0 + z1) / 2))]
        bake_at(dp, name, coll, root, pivot)
    for nm, x, y in (("Wheel_FL", sp.track, sp.FY), ("Wheel_FR", -sp.track, sp.FY), ("Wheel_RL", sp.track, sp.RY), ("Wheel_RR", -sp.track, sp.RY)):
        good_wheel(coll, root, nm, (x, y, sp.R), sp.R, sp.TW, D, M, rim_mat=sp.rim)
    if sp.wheel_extras:
        sp.wheel_extras(ctx)
    return coll


# ── THE PARKED BUILD (ci/worldlook, 2026-12-05) ─────────────────────────────────────────────────────────────────────
# The towns' kerbs hold hundreds of parked cars, baked into the merged clusters (features/town/kit.js: vertex colours,
# one draw call per cluster whatever the materials) — so triangles are the only cost. They were shoeboxes (≈ 170
# triangles: a box body, a glass slab, box wheels) right beside the improved traffic. This is the SAME spec — the same
# lofted body + greenhouse, cut wheel arches with dark liners, round tyres with a hub, lights, grille, bumpers — at a
# few hundred triangles: no interior, no door seams, no spokes. One mesh (wheels baked in), the old part names
# (Paint / GlassTint-like glass / Headlight / Taillight / DarkTrim / Tire / Chrome), the old root + body names.
def bm_arch_inner(r, x0, x1, segs=6):
    """The dark inside of a wheel arch for the parked build: just the inner half-cylinder, facing the wheel."""
    bm = bmesh.new()
    vs = []
    for i in range(segs + 1):
        a = math.pi * i / segs
        c, s = math.cos(a), math.sin(a)
        vs.append((bm.verts.new((x0, r * c, r * s)), bm.verts.new((x1, r * c, r * s))))
    for i in range(segs):
        (a0, a1), (b0, b1) = vs[i], vs[i + 1]
        bm.faces.new((a0, b0, b1, a1))
    bm.normal_update()
    for f in bm.faces:                                   # (facing the axis: down / in, toward the tyre)
        c = f.calc_center_median()
        if f.normal.y * c.y + f.normal.z * c.z > 0:
            f.normal_flip()
    return bm


def build_parked(sp, root_name, glass=None):
    """sp at the PARKED detail → a collection with root `root_name` and ONE baked mesh `root_name + "_body"`."""
    S0 = shared()
    coll = scene_coll(root_name)
    root = root_empty(coll, root_name)
    PAINT = mat(*sp.paint[:2], rough=0.32, metal=0.05)
    _recolor(PAINT, sp.paint[1])
    GL = glass or mat("ParkedGlass", "#566A78", rough=0.1, metal=0.3)
    DARK, TIRE, CHROME, HEAD, TAIL = S0.DARK, S0.TIRE, S0.CHROME, S0.HEAD, S0.TAIL
    parts = []
    # the lower body, arches cut out
    body = Part(coll, "pbody", bm_loft(lambda y: _body_prof(sp, y) + (_ends(sp, y, sp.nose_round if y < 0 else sp.tail_round),),
                                       8, 8, sp.box, -sp.L, sp.L), PAINT, smooth=True)
    x_in = sp.track - sp.TW / 2 - 0.04
    for x, y in ((1, sp.FY), (-1, sp.FY), (1, sp.RY), (-1, sp.RY)):
        arch = Part(coll, "parch", bm_cyl(sp.R + 0.07, sp.R + 0.07, (sp.W + 0.2) - x_in, 6, "X"), None,
                    loc=(x * ((sp.W + 0.2) + x_in) / 2, y, sp.R + 0.02))
        arch.ob.display_type = "WIRE"
        body.cut(arch)
        a0, a1 = (x_in, sp.W + 0.02) if x > 0 else (-(sp.W + 0.02), -x_in)
        parts.append(Part(coll, "pliner", bm_arch_inner(sp.R + 0.065, a0, a1, 4), DARK, loc=(0, y, sp.R + 0.02), smooth=False))
    parts.append(body)
    # the greenhouse: rings exactly on the windscreen / pillars / rear window, its window faces glass
    cy0, cy1 = sp.ws[0], sp.rw[1]
    def cab_ring(y):
        w, _, _ = _body_prof(sp, y)
        top = _cab_top(sp, y)
        k = (top - sp.belt) / max(0.01, sp.roof - sp.belt)
        base = min(w - 0.03, half_x(sp, y, sp.belt - 0.06) + 0.004)
        return base - sp.tumble * k, sp.belt - 0.04, top, 1.0
    bposts = [d[0] for d in sp.doors[1:2]]
    keys = {cy0, cy1, sp.ws[1], sp.rw[0], (cy0 + sp.ws[1]) / 2, (sp.rw[0] + cy1) / 2}
    for yb in bposts:
        keys |= {yb - 0.07, yb + 0.07}
    ys = sorted(keys)
    ys = [y for i, y in enumerate(ys) if i == 0 or y - ys[i - 1] > 0.03]
    cbm = bm_loft(cab_ring, len(ys) - 1, 8, max(sp.box, 6.0), cy0, cy1, dense_ends=False, ys=ys)
    def is_glass(c):
        x, y, z = c
        w = cab_ring(y)[0]
        if z < sp.belt + 0.02 or z > sp.roof - 0.04:
            return False
        if y < sp.ws[1] + 0.01 or y > sp.rw[0] - 0.01:       # windscreen / rear window
            return abs(x) < w * 0.75
        if any(abs(y - yb) < 0.07 for yb in bposts):           # the B pillar
            return False
        return abs(x) > w * 0.6                               # the side windows (the roof stays paint)
    for f in cbm.faces:
        f.material_index = 1 if is_glass(f.calc_center_median()) else 0
    cab = Part(coll, "pcabin", cbm, PAINT, smooth=False)
    cab.ob.data.materials.append(GL)
    parts.append(cab)
    if sp.rails:
        ww = cab_ring((sp.ws[1] + sp.rw[0]) / 2)[0]
        for s in (-1, 1):
            parts.append(Part(coll, "prail", bm_box(0.05, (sp.rw[0] - sp.ws[1]) * 0.85, 0.05), DARK, loc=(s * (ww - 0.18), (sp.ws[1] + sp.rw[0]) / 2, sp.roof + 0.05), smooth=False))
    # lights, grille, bumpers, mirrors, the plate
    hx, hz, _ = sp.head
    tx, tz = sp.tail
    tw, th = sp.tail_size
    for s in (-1, 1):
        hy = end_y(sp, s * hx, hz, front=True)
        parts.append(Part(coll, "phead", bm_box(0.34, 0.05, 0.13), HEAD, loc=(s * hx, hy + 0.01, hz), smooth=False))
        ty = end_y(sp, s * tx, min(tz, sp.deck - 0.12), front=False)     # (a van's tall lamp: measured below the deck line)
        parts.append(Part(coll, "ptail", bm_box(tw, 0.05, th), TAIL, loc=(s * tx, ty - 0.005, tz), smooth=False))
        my = sp.ws[0] + 0.12
        mx = half_x(sp, my, sp.belt - 0.05)
        parts.append(Part(coll, "pmirror", bm_box(0.12, 0.07, 0.09), PAINT, loc=(s * (mx + 0.06), my, sp.belt + 0.06), smooth=False))
    gw, gh = sp.grille
    gz = hz - 0.02
    parts.append(Part(coll, "pgrille", bm_box(gw, 0.05, gh), DARK, loc=(0, end_y(sp, 0, gz) + 0.005, gz), smooth=False))
    for front in (True, False):
        zb = sp.zb + 0.14
        pts = []
        for i in range(5):
            x = -(sp.W - 0.03) + 2 * (sp.W - 0.03) * i / 4
            pts.append((x * 0.97, end_y(sp, x * 0.97, zb + 0.06, front=front) + (-0.05 if front else 0.05), zb))
        parts.append(Part(coll, "pbumper", bm_sweep(pts, 0.065, 0.08, 3), {"dark": DARK, "chrome": CHROME, "paint": PAINT}[sp.bumper]))
    py = end_y(sp, 0, sp.zb + 0.30, front=False)
    parts.append(Part(coll, "pplate", bm_box(0.48, 0.02, 0.14), CHROME, loc=(0, py + 0.012, sp.zb + 0.30), smooth=False))
    # wheels: a round tyre + a light hub, baked in (parked cars don't roll)
    for x, y in ((sp.track, sp.FY), (-sp.track, sp.FY), (sp.track, sp.RY), (-sp.track, sp.RY)):
        parts.append(Part(coll, "ptire", bm_cyl(sp.R, sp.R, sp.TW, 8, "X"), TIRE, loc=(x, y, sp.R), smooth=False))
        s = 1 if x > 0 else -1
        parts.append(Part(coll, "phub", bm_cyl(sp.R * 0.58, sp.R * 0.58, 0.03, 6, "X"), CHROME, loc=(x + s * (sp.TW / 2 + 0.005), y, sp.R), smooth=False))
    bake(parts, root_name + "_body", coll, parent=root, sharp_deg=50)
    return coll


def parked_minivan_spec(paint="#C3C8CE"):
    """The town minivan (assets_carlook › minivan_spec's numbers) for the parked build."""
    return Spec(name="ParkedMinivan", kind="van", L=2.50, W=0.98, zb=0.34, belt=1.18, hood=1.02, deck=1.16, roof=1.90,
                ws=(-1.55, -0.85), rw=(2.18, 2.42), tumble=0.08, nose_round=0.7, tail_round=0.3, box=4.0,
                R=0.36, TW=0.26, track=0.84, FY=-1.62, RY=1.68, paint=("Paint", paint), head=(0.62, 0.90, "rect"),
                tail=(0.80, 0.98), tail_size=(0.20, 0.30), grille=(0.80, 0.14), bumper="dark",
                doors=[(-0.85,), (-0.20,), (1.95,)], rails=True)


def parked_sedan_spec(paint="#1C1C1E"):
    """A long four-door sedan (assets_carlook › sedan_spec stretched to the old parked sedan's 4.7 m: everyone's
    car-service Town Car) for the parked build."""
    return Spec(name="ParkedSedan", kind="car", L=2.36, W=0.90, zb=0.30, belt=0.95, hood=0.84, deck=0.90, roof=1.47,
                ws=(-0.95, -0.34), rw=(0.98, 1.48), tumble=0.13, nose_round=0.75, tail_round=0.65, box=3.4,
                R=0.34, TW=0.24, track=0.80, FY=-1.50, RY=1.50, paint=("Paint", paint), head=(0.58, 0.74, "rect"),
                tail=(0.60, 0.80), grille=(0.70, 0.12), bumper="chrome", doors=[(-0.45,), (0.47,), (1.25,)])


def bm_prism(pts_yz, x0, x1):
    """A prism across x (x0 → x1) of the closed (y, z) polygon pts_yz (convex), flat faces."""
    bm = bmesh.new()
    a = [bm.verts.new((x0, y, z)) for (y, z) in pts_yz]
    b = [bm.verts.new((x1, y, z)) for (y, z) in pts_yz]
    n = len(pts_yz)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(a)
    bm.faces.new(list(reversed(b)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def bm_ngon_x(r, n, rot=0.0):
    """A flat n-gon disc in the y-z plane facing +x."""
    bm = bmesh.new()
    vs = [bm.verts.new((0, r * math.cos(rot + 2 * math.pi * k / n), r * math.sin(rot + 2 * math.pi * k / n))) for k in range(n)]
    f = bm.faces.new(vs)
    f.normal_update()
    if f.normal.x < 0:
        f.normal_flip()
    return bm


def build_parked_far(sp, root_name, glass=None):
    """sp's FAR parked build (≈ 110 triangles, fewer than the old box car's 168): the same body sampled coarsely, a
    prism greenhouse, wheels as discs. It stands strictly INSIDE the near build (build_parked), so where both are drawn
    — the town shows the near one over it close to the camera — only the near one is seen."""
    S0 = shared()
    coll = scene_coll(root_name)
    root = root_empty(coll, root_name)
    PAINT = mat(*sp.paint[:2], rough=0.32, metal=0.05)
    _recolor(PAINT, sp.paint[1])
    GL = glass or mat("ParkedGlass", "#566A78", rough=0.1, metal=0.3)
    DARK, TIRE, CHROME, HEAD, TAIL = S0.DARK, S0.TIRE, S0.CHROME, S0.HEAD, S0.TAIL
    k = 0.975
    # the lower body: rings of 8 points sampled ON the near build's own surface (half_x) at 4 heights — a coarse shell
    # that can only lie inside the smooth one
    def body_ring(y):
        _, b, t = _body_prof(sp, y)
        zs = (b + 0.05, (b + t) / 2, (t - 0.07) if t < sp.belt - 0.02 else sp.belt - 0.06, t - 0.02)
        return [(half_x(sp, y, z) * k, z) for z in zs]
    ys = [-sp.L * 0.96, (-sp.L * 0.96 + sp.ws[0]) / 2, sp.ws[0], (sp.ws[0] + sp.rw[1]) / 2, sp.rw[1], (sp.rw[1] + sp.L * 0.96) / 2, sp.L * 0.96]
    if sp.kind == "van":
        ys = [y for i, y in enumerate(ys) if i not in (1, 5)]
    bm = bmesh.new()
    rings = []
    for y in ys:
        r = body_ring(y)
        pts = [(x, z) for (x, z) in r] + [(-x, z) for (x, z) in reversed(r)]
        rings.append([bm.verts.new((x, y, z)) for (x, z) in pts])
    n = len(rings[0])
    for i in range(len(rings) - 1):
        A, B = rings[i], rings[i + 1]
        for j in range(n):
            q = (j + 1) % n
            bm.faces.new((A[j], A[q], B[q], B[j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    parts = [Part(coll, "fbody", bm, PAINT, smooth=False)]
    # the greenhouse: 4 rings of a trapezoid (the tumblehome), the windscreen / sides / rear glass, the roof paint
    zb = sp.belt - 0.06
    def cring(y):
        w = half_x(sp, y, zb) * k
        top = max(zb + 0.02, _cab_top(sp, y) - 0.02)
        kk = (top - sp.belt) / max(0.01, sp.roof - sp.belt)
        return [(w, zb), (w - sp.tumble * kk - 0.02, top), (-(w - sp.tumble * kk - 0.02), top), (-w, zb)]
    cy = [sp.ws[0] + 0.02, sp.ws[1], sp.rw[0], sp.rw[1] - 0.02]
    bm = bmesh.new()
    rings = [[bm.verts.new((x, y, z)) for (x, z) in cring(y)] for y in cy]
    for i in range(3):
        A, B = rings[i], rings[i + 1]
        for j in range(4):
            q = (j + 1) % 4
            f = bm.faces.new((A[j], A[q], B[q], B[j]))
            roof = (j == 1 and i == 1)
            f.material_index = 0 if (roof or j == 3) else 1
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    p = Part(coll, "fcab", bm, PAINT, smooth=False)
    p.ob.data.materials.append(GL)
    parts.append(p)
    # wheels: a tyre disc and a light hub on each side
    for x, y in ((sp.track, sp.FY), (-sp.track, sp.FY), (sp.track, sp.RY), (-sp.track, sp.RY)):
        s = 1 if x > 0 else -1
        xo = x + s * (sp.TW / 2 - 0.015)
        for (r, nn, M, dx) in ((sp.R * 0.96, 8, TIRE, 0.0), (sp.R * 0.55, 4, CHROME, 0.006)):
            d = Part(coll, "fdisc", bm_ngon_x(r, nn, math.pi / nn), M, loc=(xo + s * dx, y, sp.R), smooth=False)
            if s < 0:
                d.ob.rotation_euler = (0, 0, math.pi)
            parts.append(d)
    def ring(y):
        r = body_ring(y)
        return r[1][0], r[0][1], r[3][1], 1.0
    # lights: flat quads on the end caps (seen from behind on every street)
    def quad(w, h, y, x, z, front):
        bm = bmesh.new()
        v = [bm.verts.new((x - w / 2, y, z - h / 2)), bm.verts.new((x + w / 2, y, z - h / 2)), bm.verts.new((x + w / 2, y, z + h / 2)), bm.verts.new((x - w / 2, y, z + h / 2))]
        f = bm.faces.new(v)
        f.normal_update()
        if (f.normal.y < 0) != front:
            f.normal_flip()
        return bm
    hx, hz, _ = sp.head
    tx, tz = sp.tail
    tw, th = sp.tail_size
    for front, (lx, lz, lw, lh, M) in ((True, (hx, hz, 0.30, 0.11, HEAD)), (False, (tx, tz, tw, th, TAIL))):
        ye = ys[0] if front else ys[-1]
        w, b, t, _ = ring(ye)
        lz = max(b + lh / 2 + 0.02, min(t - lh / 2 - 0.03, lz))
        lx = max(lw / 2 + 0.05, min(lx, w * 0.8 - lw / 2))
        for s in (-1, 1):
            parts.append(Part(coll, "flamp", quad(lw, lh, ye + (-0.004 if front else 0.004), s * lx, lz, front), M, smooth=False))
    bake(parts, root_name + "_body", coll, parent=root, sharp_deg=50)
    return coll
