"""
CAR LOOK (ci/carlook) — the fleet in the look test's improved car style (lib_car.py). Each vehicle comes in two
builds with the SAME hook names, materials and size as its old model:
    carlook_<id>        the traffic build (many on screen; tiered: LOW keeps the old model)
    carlook_<id>_full   the one she drives (a carjacked sedan, Ima's minivan, a hailed taxi…)
Built by make_assets.py like everything else:  python 3d/blender/make_assets.py --only carlook
"""
import math
from lib import *
from lib_car import Spec, build_vehicle, bm_sweep


def cab_end(c, z, front=True):
    """Where the cab's front (or back) end is at height z, measured from the cab mesh."""
    cab = next(p for p in c["parts"] if p.ob.name.startswith("cabin"))
    pts = [(v.co.z, v.co.y) for v in cab.ob.data.vertices if abs(v.co.x) < 0.5]
    near = [y for (zz, y) in pts if abs(zz - z) < 0.2] or [y for (_, y) in pts]
    return min(near) if front else max(near)


def bm_text_lo(body, size, extrude=0.0):
    """Low-poly lettering (lib.bm_text at a coarse curve resolution, the front face only)."""
    cu = bpy.data.curves.new("txt", "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y, cu.extrude = body, size, "CENTER", "CENTER", extrude
    cu.resolution_u = 2
    cu.fill_mode = "BOTH" if extrude > 0 else "FRONT"
    tmp = bpy.data.objects.new("txt", cu)
    bpy.context.scene.collection.objects.link(tmp)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(cu)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    return bm


def setup():
    global S
    S = shared()


def sedan_spec(name="Sedan", paint=("Paint", "#42A5F5")):
    return Spec(name=name, kind="car", L=2.2, W=0.90, zb=0.30, belt=0.95, hood=0.84, deck=0.90, roof=1.50,
                ws=(-0.88, -0.30), rw=(0.92, 1.38), tumble=0.13, nose_round=0.8, tail_round=0.7, box=3.2,
                R=0.34, TW=0.24, track=0.80, FY=-1.42, RY=1.42, paint=paint, head=(0.58, 0.74, "rect"),
                tail=(0.60, 0.80), grille=(0.70, 0.12), bumper="dark", doors=[(-0.42,), (0.45,), (1.20,)], handles=[-0.15, 0.75])


def cop_spec():
    def bar(c):
        coll, P, D = c["coll"], c["parts"], c["D"]
        RED = mat("LightRed", "#FF1744", rough=0.3, emit=3.0)
        BLUE = mat("LightBlue", "#2979FF", rough=0.3, emit=3.0)
        sp = c["sp"]
        z = sp.roof + 0.04
        P.append(Part(coll, "barBase", bm_box(1.20, 0.30, 0.06), S.DARK, loc=(0, 0.28, z)).bevel(0.02, 1))
        P.append(Part(coll, "barRed", bm_box(0.52, 0.26, 0.12), RED, loc=(-0.31, 0.28, z + 0.08)).bevel(0.04, D["bev"]))
        P.append(Part(coll, "barBlue", bm_box(0.52, 0.26, 0.12), BLUE, loc=(0.31, 0.28, z + 0.08)).bevel(0.04, D["bev"]))
        P.append(Part(coll, "pushBar", bm_box(1.0, 0.08, 0.30), S.DARK, loc=(0, c["end_y"](0, 0.55) - 0.22, 0.58)).bevel(0.03, 1))
    sp = sedan_spec("CopCar", paint=("CopPaint", "#1A1A1A"))
    sp.band = (mat("CopWhite", "#F5F5F5", rough=0.4), -0.85, 1.15, 0.42, 0.93)
    sp.extras = bar
    return sp


def van_spec():
    return Spec(name="Van", kind="van", L=2.45, W=0.97, zb=0.32, belt=1.12, hood=1.00, deck=1.14, roof=1.92,
                ws=(-1.62, -0.98), rw=(2.22, 2.40), tumble=0.06, nose_round=0.55, tail_round=0.2, box=4.5,
                R=0.36, TW=0.26, track=0.84, FY=-1.60, RY=1.65, head=(0.62, 0.86, "rect"), tail=(0.80, 1.10),
                tail_size=(0.18, 0.46), grille=(0.80, 0.16), bumper="dark", doors=[(-0.95,), (-0.15,), (1.95,)],
                handles=[-0.55, 0.30], windows=[(-0.90, -0.22), (-0.05, 0.95), (1.10, 2.05)], rails=True)


def truck_spec():
    return Spec(name="Truck", kind="box", L=3.80, W=1.10, zb=0.55, belt=1.62, hood=1.30, deck=1.6, roof=2.32,
                ws=(-3.55, -3.30), rw=(-1.95, -1.82), tumble=0.05, nose_round=0.35, tail_round=0.0, box=5.0,
                R=0.48, TW=0.34, track=0.92, FY=-2.70, RY=2.00, head=(0.75, 1.02, "rect"), tail=(1.05, 1.00),
                tail_size=(0.18, 0.30), grille=(1.10, 0.30), bumper="chrome", doors=[(-3.20,), (-1.95,)], handles=[-2.30],
                cargo=(-1.65, 3.55, 1.20, 0.80, 3.35, mat("Cargo", "#FAFAFA", rough=0.6)), plate=True)


def minivan_spec():
    def seats(c):
        coll, P = c["coll"], c["parts"]
        A, B = mat("CarSeat", "#EC407A", rough=0.8), mat("CarSeatB", "#42A5F5", rough=0.8)
        for r, y in enumerate((-0.35, 0.55, 1.45)):          # nine car seats in three rows (it's Lakewood)
            for k, x in enumerate((-0.55, 0, 0.55)):
                m = A if (r + k) % 2 == 0 else B
                a = Part(coll, "seat", bm_box(0.40, 0.40, 0.40), m, loc=(x, y + 0.08, 1.30), smooth=c["D"]["inside"])
                b = Part(coll, "seatback", bm_box(0.40, 0.12, 0.36), m, loc=(x, y + 0.26, 1.56), smooth=c["D"]["inside"])
                if c["D"]["inside"]:
                    a.bevel(0.06, 1); b.bevel(0.04, 1)
                P += [a, b]
    return Spec(name="TownMinivan", kind="van", L=2.50, W=0.98, zb=0.34, belt=1.18, hood=1.02, deck=1.16, roof=1.90,
                ws=(-1.55, -0.85), rw=(2.18, 2.42), tumble=0.08, nose_round=0.7, tail_round=0.3, box=4.0,
                R=0.36, TW=0.26, track=0.84, FY=-1.62, RY=1.68, paint=("Paint", "#C3C8CE"), head=(0.62, 0.90, "rect"),
                tail=(0.84, 1.15), tail_size=(0.18, 0.50), grille=(0.80, 0.14), bumper="dark",
                doors=[(-0.85,), (-0.20,), (1.95,)], handles=[-0.45, 0.25], rails=True, extras=seats,
                side_glass=mat("Glass", "#9FD8FF", rough=0.05))


def taxi_spec(name="RidesTaxi", paint=("Paint", "#FFC107"), check=("TaxiCheck", "#FAFAFA"), ink=("TaxiInk", "#1B1B1B"), sign=("Neon_Taxi", "#FFF3C4")):
    def taxi(c):
        coll, P, D, sp = c["coll"], c["parts"], c["D"], c["sp"]
        INK, CHK, SIGN = mat(*ink, rough=0.5), mat(*check, rough=0.5), mat(*sign, rough=0.3, emit=1.6)
        z = sp.roof + 0.03
        P.append(Part(coll, "signBase", bm_box(0.78, 0.36, 0.05), INK, loc=(0, 0.28, z)))
        P.append(Part(coll, "sign", bm_box(0.72, 0.30, 0.22), SIGN, loc=(0, 0.28, z + 0.13)).bevel(0.04, D["bev"]))
        for s in (-1, 1):                                    # the checker band along each side
            for k in range(12 if D["inside"] else 8):
                n = 12 if D["inside"] else 8
                y = -0.9 + 2.1 * (k + 0.5) / n
                for row in (0, 1):
                    m = CHK if (k + row) % 2 == 0 else INK
                    zz = 0.78 + row * 0.07
                    P.append(Part(coll, "chk", bm_box(0.012, 2.1 / n, 0.07), m, loc=(s * (c["half_x"](y, zz) + 0.004), y, zz), smooth=False))
    sp = sedan_spec(name, paint=paint)
    sp.extras = taxi
    return sp


def bus_spec():
    YEL = mat("BusYellow", "#FFC107", rough=0.45)
    BLUE = mat("BusBlue", "#1565C0", rough=0.45)
    def bus(c):
        coll, P, D, sp = c["coll"], c["parts"], c["D"], c["sp"]
        P.append(Part(coll, "routeSign", bm_box(1.6, 0.06, 0.32), mat("Neon_Route", "#FFB300", rough=0.3, emit=1.5), loc=(0, cab_end(c, 2.85) - 0.03, 2.85)))
        P.append(Part(coll, "roofpod", bm_box(1.8, 3.0, 0.3), c["PAINT"], loc=(0, 2.5, sp.roof + 0.12)).bevel(0.08, 1))
        for s in (-1, 1):                                     # (the stripe stops at the doors: they open)
            gaps = sorted((y0 - 0.04, y1 + 0.04) for (_, side, y0, y1, _) in sp.bus_doors if side == s)
            a = -4.8
            for (g0, g1) in gaps + [(4.8, 4.8)]:
                if g0 - a > 0.05:
                    P.append(Part(coll, "stripe", bm_box(0.03, g0 - a, 0.2), YEL, loc=(s * (sp.W + 0.012), (a + g0) / 2, 1.55)))
                a = g1
    return Spec(name="FootBus", kind="bus", L=5.2, W=1.25, zb=0.45, belt=1.72, hood=1.72, deck=1.72, roof=3.0,
                ws=(-5.16, -5.04), rw=(5.04, 5.16), tumble=0.03, nose_round=0.04, tail_round=0.04, box=10.0,
                R=0.50, TW=0.34, track=1.05, FY=-3.60, RY=3.40, paint=("BusWhite", "#F5F5F5"), head=(0.80, 0.95, "rect"),
                tail=(0.95, 1.10), tail_size=(0.30, 0.40), grille=(0.90, 0.10), bumper="dark", doors=[], handles=[],
                mirrors=True, windows=[(-3.2, -1.6), (-1.5, 0.1), (0.2, 1.8), (1.9, 3.5), (3.6, 4.7)],
                band=(BLUE, -5.3, 5.3, 0.45, 0.95), extras=bus,
                bus_doors=[("Door_F", -1, -4.45, -3.35, mat("GlassTint", "#2B3A42", rough=0.08)), ("Door_R", -1, 0.9, 2.0, mat("GlassTint", "#2B3A42", rough=0.08))])


def ambulance_spec():
    RED = mat("AmbRed", "#E53935", rough=0.45)
    def amb(c):
        coll, P, D, sp = c["coll"], c["parts"], c["D"], c["sp"]
        LRED, LBLUE = mat("LightRed", "#FF1744", rough=0.3, emit=3.0), mat("LightBlue", "#2979FF", rough=0.3, emit=3.0)
        P.append(Part(coll, "lightRed", bm_box(0.55, 0.30, 0.16), LRED, loc=(-0.4, -1.3, 2.6)).bevel(0.04, D["bev"]))
        P.append(Part(coll, "lightBlue", bm_box(0.55, 0.30, 0.16), LBLUE, loc=(0.4, -1.3, 2.6)).bevel(0.04, D["bev"]))
        c0, c1, cw = sp.cargo[0], sp.cargo[1], sp.cargo[2]
        for s in (-1, 1):
            P.append(Part(coll, "stripe", bm_box(0.03, c1 - c0 - 0.1, 0.25), RED, loc=(s * (cw + 0.012), (c0 + c1) / 2, 1.15)))
            P.append(Part(coll, "crossV", bm_box(0.03, 0.30, 0.90), RED, loc=(s * 1.07, 1.0, 1.95)))
            P.append(Part(coll, "crossH", bm_box(0.03, 0.90, 0.30), RED, loc=(s * 1.07, 1.0, 1.95)))
    return Spec(name="FootAmbulance", kind="box", L=3.25, W=1.0, zb=0.42, belt=1.20, hood=0.95, deck=1.2, roof=1.95,
                ws=(-2.45, -2.05), rw=(-0.95, -0.85), tumble=0.06, nose_round=0.55, tail_round=0.0, box=4.5,
                R=0.40, TW=0.28, track=0.88, FY=-2.20, RY=1.80, paint=("AmbWhite", "#FAFAFA"), head=(0.62, 0.82, "rect"),
                tail=(0.85, 0.95), tail_size=(0.25, 0.30), grille=(0.90, 0.16), bumper="dark", doors=[(-1.90,), (-0.95,)],
                handles=[-1.2], cargo=(-0.85, 2.72, 1.05, 0.55, 2.50, mat("AmbWhite", "#FAFAFA", rough=0.4)), cargo_style="doors",
                band=(RED, -3.4, -0.85, 0.95, 1.18), extras=amb)


def school_bus_spec():
    Y = mat("BusYellow", "#F9A825", rough=0.45)
    BK = mat("BusBlack", "#212121", rough=0.6)
    TX = mat("BusText", "#111111", rough=0.5)
    def sb(c):
        coll, P, D, sp, root = c["coll"], c["parts"], c["D"], c["sp"], c["root"]
        RD, AMB = mat("LightRed", "#FF1744", rough=0.3, emit=0.4), mat("NeonBusAmber", "#FFB300", rough=0.3, emit=0.6)
        c0, c1, cw, z0, z1 = sp.cargo[:5]
        TINT = c["M"].TINT
        P.append(Part(coll, "ws", bm_box(2 * cw - 0.3, 0.05, 0.95), TINT, loc=(0, c0 - 0.02, 2.45), rot=(-0.10, 0, 0)).bevel(0.04, 1))
        P.append(Part(coll, "rearWin", bm_box(1.6, 0.05, 0.80), TINT, loc=(0, c1 + 0.02, 2.40)).bevel(0.04, 1))
        P.append(Part(coll, "rearDoorLine", bm_box(0.03, 0.02, 1.9), BK, loc=(0, c1 + 0.03, 1.8)))
        for s in (-1, 1):
            for zz in (1.45, 1.75):
                P.append(Part(coll, "rub", bm_box(0.04, c1 - c0 - 0.2, 0.09), BK, loc=(s * (cw + 0.015), (c0 + c1) / 2, zz)))
            for k in range(7):
                y = c0 + 0.85 + k * 1.18
                P.append(Part(coll, "win", bm_box(0.04, 0.95, 0.68), TINT, loc=(s * (cw + 0.012), y, 2.45)).bevel(0.03, 1))
                P.append(Part(coll, "winBar", bm_box(0.05, 0.04, 0.68), BK, loc=(s * (cw + 0.02), y, 2.45)))
            for y, m in ((c0 + 0.05, RD), (c1 - 0.02, RD)):
                P.append(Part(coll, "flash", bm_cyl(0.12, 0.12, 0.06, 12, "Y"), m, loc=(s * 0.95, y - (0.03 if y < 0 else -0.03), 3.0)))
            for y in (c0 + 0.05, c1 - 0.02):
                P.append(Part(coll, "amber", bm_cyl(0.10, 0.10, 0.06, 12, "Y"), AMB, loc=(s * 0.60, y - (0.03 if y < 0 else -0.03), 3.0)))
        P.append(Part(coll, "txtF", bm_text_lo("SCHOOL BUS", 0.32), TX, loc=(0, c0 - 0.03, 3.0), rot=(math.pi / 2, 0, 0), smooth=False))
        P.append(Part(coll, "txtR", bm_text_lo("SCHOOL BUS", 0.32), TX, loc=(0, c1 + 0.035, 2.95), rot=(math.pi / 2, 0, math.pi), smooth=False))
        for s in (-1, 1):
            P.append(Part(coll, "txtS", bm_text_lo("LAKEWOOD CHEDER", 0.3), TX, loc=(s * (cw + 0.03), (c0 + c1) / 2, 1.6), rot=(math.pi / 2, 0, s * math.pi / 2), smooth=False))
        # the STOP arm (the driver's side, +X): its own object, hinged — roadevents swings it out
        arm = [Part(coll, "armBar", bm_box(0.04, 0.5, 0.06), BK, loc=(cw + 0.07, c0 + 0.7, 1.85)),
               Part(coll, "sign", bm_cyl(0.3, 0.3, 0.03, 8, "X"), mat("StopRed", "#D32F2F", rough=0.4), loc=(cw + 0.07, c0 + 0.15, 1.85), rot=(math.pi / 8, 0, 0)),
               Part(coll, "signTxt", bm_text_lo("STOP", 0.13), mat("StopWhite", "#FFFFFF", rough=0.4), loc=(cw + 0.095, c0 + 0.15, 1.85), rot=(math.pi / 2, 0, math.pi / 2), smooth=False),
               Part(coll, "lampT", bm_sphere(0.05), RD, loc=(cw + 0.11, c0 + 0.15, 2.12)),
               Part(coll, "lampB", bm_sphere(0.05), RD, loc=(cw + 0.11, c0 + 0.15, 1.58))]
        bake_at(arm, "StopArm", coll, root, (cw + 0.05, c0 + 0.95, 1.85))
    L = 5.3
    return Spec(name="SchoolBus", kind="box", no_cabin=True, L=L, W=1.15, zb=0.55, belt=1.72, hood=1.55, deck=1.7, roof=1.75,
                ws=(-3.9, -3.8), rw=(-3.75, -3.72), tumble=0.0, nose_round=0.45, tail_round=0.0, box=4.5,
                R=0.48, TW=0.32, track=1.02, FY=-L + 2.0, RY=L - 2.2, paint=("BusYellow", "#F9A825"), head=(0.80, 1.25, "round"),
                tail=(0.95, 1.20), tail_size=(0.24, 0.24), grille=(1.20, 0.34), bumper="dark", doors=[], handles=[], mirrors=True,
                cargo=(-3.70, L, 1.25, 0.70, 3.15, Y), cargo_style="plain", extras=sb, plate=False,
                bus_doors=[("Door_F", -1, -3.62, -2.82, mat("GlassTint", "#2B3A42", rough=0.08))])


def shuttle_spec():
    STRIPE = mat("Stripe", "#1E5AA8", rough=0.4)
    def sh(c):
        coll, P, sp = c["coll"], c["parts"], c["sp"]
        anchor(coll, c["root"], "Anchor_sign", (-1.32, 0.4, 1.75))
        for s in (-1, 1):                                     # the livery stripe (the airport recolours "Stripe")
            P.append(Part(coll, "stripe", bm_box(0.03, 8.4, 0.30), STRIPE, loc=(s * (sp.W + 0.012), 0.1, 1.15)))
        P.append(Part(coll, "destSign", bm_box(1.3, 0.05, 0.22), mat("Neon_Route", "#FFB300", rough=0.3, emit=1.5), loc=(0, cab_end(c, 2.86) - 0.03, 2.86)))
    return Spec(name="AirportShuttle", kind="bus", L=4.62, W=1.25, zb=0.45, belt=1.72, hood=1.72, deck=1.72, roof=3.02,
                ws=(-4.58, -4.46), rw=(4.46, 4.58), tumble=0.03, nose_round=0.04, tail_round=0.04, box=10.0,
                R=0.50, TW=0.32, track=1.05, FY=-3.0, RY=3.0, paint=("Paint", "#F5F5F5"), head=(0.75, 0.85, "rect"),
                tail=(0.80, 0.90), tail_size=(0.30, 0.25), grille=(0.90, 0.12), bumper="dark", doors=[], handles=[],
                windows=[(-2.8, -1.2), (-1.0, 0.6), (0.8, 2.4), (2.6, 4.0)], extras=sh,
                bus_doors=[("Door_F", 1, -3.95, -2.95, mat("GlassTint", "#2B3A42", rough=0.08))])


def sweeper_spec():
    GREEN = mat("SweeperGreen", "#2E7D32", rough=0.5)
    def sw(c):
        coll, P, sp = c["coll"], c["parts"], c["sp"]
        BROOM = mat("Broom", "#C9A227", rough=0.9)
        P.append(Part(coll, "beacon", bm_cyl(0.16, 0.16, 0.2, 10), mat("Neon_Amber", "#FFB300", rough=0.3, emit=2.0), loc=(0, -1.6, sp.roof + 0.12)))
        for s in (-1, 1):
            P.append(Part(coll, "broom", bm_cyl(0.42, 0.42, 0.10, 14), BROOM, loc=(s * 1.15, -2.30, 0.10)))
            P.append(Part(coll, "broomArm", bm_box(0.5, 0.08, 0.08), c["M"].DARK, loc=(s * 0.85, -2.30, 0.30)))
            P.append(Part(coll, "stripe", bm_box(0.03, sp.cargo[1] - sp.cargo[0] - 0.2, 0.22), GREEN, loc=(s * (sp.cargo[2] + 0.012), (sp.cargo[0] + sp.cargo[1]) / 2, 1.3)))
    return Spec(name="TownMwSweeper", kind="box", L=2.62, W=1.10, zb=0.55, belt=1.50, hood=1.35, deck=1.5, roof=2.55,
                ws=(-2.62, -2.42), rw=(-0.98, -0.90), tumble=0.05, nose_round=0.25, tail_round=0.0, box=5.0,
                R=0.45, TW=0.30, track=0.95, FY=-1.8, RY=2.0, paint=("SweeperBody", "#F2F2F2"), head=(0.75, 1.05, "rect"),
                tail=(0.95, 1.10), tail_size=(0.18, 0.30), grille=(0.90, 0.20), bumper="dark", doors=[(-2.30,), (-1.0,)], handles=[-1.3],
                cargo=(-0.85, 2.62, 1.10, 0.75, 2.40, mat("SweeperBody", "#F2F2F2", rough=0.5)), cargo_style="plain", extras=sw, plate=False)


def sports_spec():
    def sp_(c):
        coll, P, sp, D = c["coll"], c["parts"], c["sp"], c["D"]
        ST = mat("SportStripe", "#FAFAFA", rough=0.35)
        for dx in (-0.16, 0.16):                             # racing stripes over the hood, following its curve
            pts = []
            for k in range(9):
                y = -sp.L + 0.25 + (sp.ws[0] - 0.05 + sp.L - 0.25) * k / 8
                pts.append((dx, y, _top(sp, y) + 0.004))
            P.append(Part(coll, "stripe", bm_sweep(pts, 0.06, 0.006, 4), ST, smooth=False))
        P.append(Part(coll, "spoiler", bm_box(1.5, 0.22, 0.04), c["PAINT"], loc=(0, sp.L - 0.18, sp.deck + 0.22)).bevel(0.02, 1))
        for s in (-1, 1):
            P.append(Part(coll, "spoilerPost", bm_box(0.05, 0.08, 0.2), c["M"].DARK, loc=(s * 0.55, sp.L - 0.18, sp.deck + 0.11)))
    return Spec(name="StreetsSports", kind="car", L=2.15, W=0.93, zb=0.26, belt=0.76, hood=0.68, deck=0.74, roof=1.20,
                ws=(-0.90, -0.15), rw=(0.50, 1.35), tumble=0.14, nose_round=0.45, tail_round=0.45, box=3.0,
                R=0.34, TW=0.28, track=0.82, FY=-1.32, RY=1.36, paint=("Paint", "#E53935"), head=(0.60, 0.58, "round"),
                tail=(0.62, 0.64), grille=(0.70, 0.10), bumper="paint", doors=[(-0.40,), (0.85,)], handles=[0.40], extras=sp_)


def _top(sp, y):
    from lib_car import _body_prof
    return _body_prof(sp, y)[2]


# ═══════════════════════════════ batch (c) ═══════════════════════════════
def fresh(*names):
    """This vehicle's OWN Stripe / Livery / Gold… (lib.mat caches by name and other vehicles in this file use the same
    names in other colours — the game recolours / flashes by these exact names, so the earlier ones move out of the way)."""
    for nm in names:
        m = bpy.data.materials.get(nm)
        if m is not None:
            m.name = nm + "~prev"
        MATS.pop(nm, None)


FRESH = ("Stripe", "StripeGold", "Livery", "LiveryB", "Gold", "Black", "Window", "Rack", "GasCan", "Cone", "Cherry", "Vanilla",
         "LightRed", "LightBlue", "LightAmber", "LightWhite", "EmblemBlue", "EmblemWhite")


def side_text(P, coll, body, size, x, y, z, M):
    """The same words on both flanks, readable from outside (front → back on each side)."""
    for s in (-1, 1):
        P.append(Part(coll, "txtS", bm_text_lo(body, size), M, loc=(s * x, y, z), rot=(math.pi / 2, 0, s * math.pi / 2), smooth=False))


def rear_text(P, coll, body, size, y, z, M):
    P.append(Part(coll, "txtB", bm_text_lo(body, size), M, loc=(0, y, z), rot=(math.pi / 2, 0, math.pi), smooth=False))


def lightbar(P, coll, y, z, w, left, right, mid=None):
    P.append(Part(coll, "barBase", bm_box(w, 0.30, 0.06), S.DARK, loc=(0, y, z)).bevel(0.02, 1))
    seg = w / 2 - 0.04
    P.append(Part(coll, "barL", bm_box(seg, 0.26, 0.12), left, loc=(-w / 4, y, z + 0.08)).bevel(0.035, 1))
    P.append(Part(coll, "barR", bm_box(seg, 0.26, 0.12), right, loc=(w / 4, y, z + 0.08)).bevel(0.035, 1))
    if mid is not None:
        P.append(Part(coll, "barM", bm_box(0.16, 0.27, 0.13), mid, loc=(0, y, z + 0.08)))


def rager_spec():
    """The road-rager: a lifted pickup — flames, a bull bar, a roof light bar, a baguette in the bed (underworld)."""
    fresh(*FRESH)
    lift = 0.32
    def rg(c):
        coll, P, sp, M = c["coll"], c["parts"], c["sp"], c["M"]
        FL, FL2 = mat("RagerFlame", "#FF9800", rough=0.4), mat("RagerFlameHot", "#FFEB3B", rough=0.4)
        AMB, BREAD = mat("NeonRager", "#FFB300", rough=0.3, emit=1.6), mat("RagerBread", "#D9A15B", rough=0.8)
        ST, INK = mat("RagerSticker", "#FAFAFA", rough=0.6), mat("RagerInk", "#B71C1C", rough=0.6)
        yf = -sp.L
        for z in (0.58 + lift, 0.88 + lift):                    # the bull bar, in front of the grille
            P.append(Part(coll, "bull", bm_box(1.62, 0.08, 0.09), M.CHROME, loc=(0, yf - 0.10, z)).bevel(0.03, 1))
        for x in (-0.55, 0.55):
            P.append(Part(coll, "bullUp", bm_box(0.08, 0.08, 0.40), M.CHROME, loc=(x, yf - 0.10, 0.73 + lift)))
        P.append(Part(coll, "lightbar", bm_box(1.45, 0.18, 0.10), S.DARK, loc=(0, -0.45, sp.roof + 0.06)))
        for i in range(4):
            P.append(Part(coll, "lamp", bm_cyl(0.07, 0.07, 0.08, 10, "Y"), AMB, loc=(-0.54 + i * 0.36, -0.55, sp.roof + 0.07)))
        P.append(Part(coll, "baguette", bm_cyl(0.07, 0.06, 1.2, 10, "Y"), BREAD, loc=(0.45, 1.75, 1.18 + lift), rot=(0.45, 0, 0.3)))
        c1 = sp.cargo[1]
        P.append(Part(coll, "sticker", bm_box(0.9, 0.02, 0.18), ST, loc=(0, c1 + 0.012, sp.cargo[4] - 0.28), smooth=False))
        P.append(Part(coll, "stickerTxt", bm_text_lo("HONK IF ANGRY", 0.11), INK, loc=(0, c1 + 0.026, sp.cargo[4] - 0.28), rot=(math.pi / 2, 0, math.pi), smooth=False))
        for s in (-1, 1):
            P.append(Part(coll, "step", bm_box(0.18, 1.3, 0.05), M.CHROME, loc=(s * (sp.W + 0.06), -0.25, sp.zb - 0.02)))
            for k, (y, z, w, h) in enumerate([(-1.50, 0.70, 0.80, 0.18), (-1.05, 0.78, 0.70, 0.12), (-0.60, 0.70, 0.58, 0.10), (-0.18, 0.77, 0.42, 0.08)]):
                hx = c["half_x"](y, z + lift)
                if hx <= 0:
                    continue
                P.append(Part(coll, "flame", bm_box(0.012, w, h), FL if k % 2 == 0 else FL2, loc=(s * (hx + 0.006), y, z + lift), smooth=False))
    L = 2.72
    return Spec(name="UWRager", kind="box", L=L, W=0.97, zb=0.48 + lift, belt=1.12 + lift, hood=1.06 + lift, deck=1.1 + lift, roof=1.80 + lift,
                ws=(-1.05, -0.58), rw=(0.52, 0.64), tumble=0.06, nose_round=0.35, tail_round=0.0, box=5.0,
                R=0.50, TW=0.38, track=0.92, FY=-1.55, RY=1.75, paint=("Paint", "#C62828"), head=(0.60, 1.12, "rect"),
                tail=(0.85, 1.25), tail_size=(0.14, 0.36), grille=(1.30, 0.40), bumper="chrome", doors=[(-0.98,), (0.50,)], handles=[0.2],
                cargo=(0.72, 2.95, 0.97, 0.80 + lift, 1.12 + lift, mat("Paint", "#C62828", rough=0.32, metal=0.15)), cargo_style="bed",
                extras=rg, plate=False)


def gangcar_spec():
    """The gang's lowrider: a long low coupe, gold rims, a neon skirt, fuzzy dice + a plush kugel on the roof (underworld)."""
    fresh(*FRESH)
    GOLD = mat("Gold", "#FFC107", rough=0.25, metal=0.85)
    def gc(c):
        coll, P, sp, M = c["coll"], c["parts"], c["sp"], c["M"]
        ST, KUG, CRUST = mat("GangStripe", "#FFD54F", rough=0.35), mat("GangKugel", "#F2C14E", rough=0.85), mat("GangKugelCrust", "#B5651D", rough=0.9)
        DICE, DOTS, EYES = mat("GangDice", "#FAFAFA", rough=0.95), mat("GangDots", "#111111", rough=0.6), mat("GangEyes", "#FFFFFF", rough=0.4)
        NEON = mat("NeonGang", "#E040FB", rough=0.3, emit=2.0)
        P.append(Part(coll, "skirt", bm_box(1.76, 3.9, 0.05), NEON, loc=(0, 0, sp.zb - 0.02), smooth=False))
        zr = sp.roof
        P.append(Part(coll, "kugel", bm_box(0.95, 0.75, 0.30), KUG, loc=(0, 0.4, zr + 0.17)).bevel(0.12, 2))
        P.append(Part(coll, "crust", bm_box(0.97, 0.77, 0.07), CRUST, loc=(0, 0.4, zr + 0.33)).bevel(0.035, 1))
        P.append(Part(coll, "noodle", bm_torus(0.14, 0.03, 12, 4), KUG, loc=(0.2, 0.25, zr + 0.38)))
        P.append(Part(coll, "noodle2", bm_torus(0.11, 0.03, 12, 4), KUG, loc=(-0.22, 0.52, zr + 0.38)))
        for s in (-1, 1):
            P.append(Part(coll, "eye", bm_sphere(0.09, 0.05, 0.09, 12, 8), EYES, loc=(s * 0.2, 0.03, zr + 0.20)))
            P.append(Part(coll, "pupil", bm_sphere(0.04, 0.02, 0.04, 8, 6), DOTS, loc=(s * 0.2 + 0.02, -0.02, zr + 0.19)))
            hx = c["half_x"](0.0, 0.52)
            P.append(Part(coll, "stripe", bm_box(0.012, 3.8, 0.07), ST, loc=(s * (hx + 0.006), 0.0, 0.52), smooth=False))
            P.append(Part(coll, "pipe", bm_cyl(0.05, 0.05, 1.3, 8, "Y"), M.CHROME, loc=(s * (sp.W + 0.02), 0.6, sp.zb + 0.02)))
        yd = sp.ws[1] + 0.05
        for k, x in enumerate((0.1, -0.1)):
            P.append(Part(coll, "dice", bm_box(0.12, 0.12, 0.12), DICE, loc=(x, yd, sp.belt + 0.12 - k * 0.05), rot=(0.3, 0.4 * (k - 0.5), 0.2)).bevel(0.03, 1))
            P.append(Part(coll, "dot", bm_sphere(0.022, 0.022, 0.022, 6, 4), DOTS, loc=(x, yd - 0.065, sp.belt + 0.12 - k * 0.05)))
    return Spec(name="UWGangcar", kind="car", L=2.50, W=0.93, zb=0.22, belt=0.68, hood=0.62, deck=0.66, roof=1.12,
                ws=(-0.78, -0.12), rw=(0.85, 1.40), tumble=0.14, nose_round=0.45, tail_round=0.45, box=3.6,
                R=0.31, TW=0.24, track=0.82, FY=-1.55, RY=1.55, paint=("Paint", "#7B1FA2"), head=(0.60, 0.52, "rect"),
                tail=(0.58, 0.58), grille=(0.85, 0.10), bumper="chrome", doors=[(-0.50,), (0.85,)], handles=[0.55],
                extras=gc, rim=GOLD)


def shomrim_spec():
    """SHOMRIM: the not-a-cop car — white, a navy + gold stripe, a blue / amber bar, a push bar, a spotlight, 3 antennas."""
    fresh(*FRESH)
    def sh(c):
        coll, P, sp, M = c["coll"], c["parts"], c["sp"], c["M"]
        STR, GOLD, LIV = mat("Stripe", "#1A2A6C", rough=0.5), mat("StripeGold", "#F2B705", rough=0.5), mat("Livery", "#14205A", rough=0.5)
        BLUE, AMB, BLACK = mat("LightBlue", "#2979FF", rough=0.3, emit=2.5), mat("LightAmber", "#FFAB00", rough=0.3, emit=2.5), mat("Black", "#0E0E0E", rough=0.6)
        for s in (-1, 1):
            for (z, h, m) in ((0.60, 0.15, STR), (0.71, 0.045, GOLD)):
                hx = c["half_x"](0.0, z)
                P.append(Part(coll, "stripe", bm_box(0.012, 4.6, h), m, loc=(s * (hx + 0.006), 0.0, z), smooth=False))
        yf = -sp.L
        P.append(Part(coll, "push", bm_box(1.25, 0.09, 0.42), S.DARK, loc=(0, yf - 0.12, 0.66)))
        P.append(Part(coll, "pushT", bm_box(1.25, 0.20, 0.07), S.DARK, loc=(0, yf - 0.06, 0.88)))
        P.append(Part(coll, "spotA", bm_cyl(0.02, 0.02, 0.22, 6), M.CHROME, loc=(0.84, sp.ws[1] - 0.05, sp.belt + 0.14)))
        P.append(Part(coll, "spot", bm_cyl(0.09, 0.075, 0.15, 10, "Y"), M.CHROME, loc=(0.84, sp.ws[1] - 0.11, sp.belt + 0.28)))
        P.append(Part(coll, "spotL", bm_cyl(0.07, 0.07, 0.02, 10, "Y"), M.HEAD, loc=(0.84, sp.ws[1] - 0.19, sp.belt + 0.28)))
        for i, x in enumerate((-0.55, 0.0, 0.55)):
            P.append(limb(coll, "ant%d" % i, (x, sp.rw[1] + 0.25 + i * 0.1, sp.deck), (x + 0.04, sp.rw[1] + 0.35 + i * 0.1, sp.deck + 0.9 + i * 0.15), 0.008, BLACK))
        lightbar(P, coll, 0.1, sp.roof + 0.03, 1.25, BLUE, AMB)
        side_text(P, coll, "SHOMRIM", 0.28, c["half_x"](0.05, 0.84) + 0.012, 0.05, 0.84, LIV)
        side_text(P, coll, "PATROL", 0.14, c["half_x"](1.70, 0.84) + 0.012, 1.70, 0.84, LIV)
        ye = c["end_y"](0, 0.86, False)
        rear_text(P, coll, "SHOMRIM", 0.16, ye + 0.02, 0.86, LIV)
        rear_text(P, coll, "WE'RE NOT POLICE", 0.09, c["end_y"](0, 0.66, False) + 0.02, 0.66, LIV)
    return Spec(name="CommunityShomrim", kind="car", L=2.72, W=0.94, zb=0.32, belt=0.98, hood=0.88, deck=0.95, roof=1.52,
                ws=(-1.05, -0.42), rw=(1.10, 1.62), tumble=0.13, nose_round=0.75, tail_round=0.65, box=3.4,
                R=0.36, TW=0.26, track=0.82, FY=-1.62, RY=1.62, paint=("Paint", "#F4F5F2"), head=(0.60, 0.78, "rect"),
                tail=(0.62, 0.84), grille=(0.75, 0.12), bumper="dark", doors=[(-0.38,), (0.50,), (1.30,)], handles=[-0.1, 0.8],
                extras=sh, plate=False)


def chaverim_spec():
    """CHAVERIM: the roadside-help SUV — charcoal, an amber stripe + bar, a roof rack with a spare tyre + a red gas can."""
    fresh(*FRESH)
    def ch(c):
        coll, P, sp, M = c["coll"], c["parts"], c["sp"], c["M"]
        STR, LIV, LIVB = mat("Stripe", "#FFB300", rough=0.45), mat("Livery", "#FFC94A", rough=0.45), mat("LiveryB", "#FFFFFF", rough=0.5)
        AMB, RACK, CAN = mat("LightAmber", "#FFAB00", rough=0.3, emit=2.5), mat("Rack", "#1E2328", rough=0.6, metal=0.4), mat("GasCan", "#D32F2F", rough=0.5)
        zr = sp.roof
        P.append(Part(coll, "rack", bm_box(1.45, 2.2, 0.05), RACK, loc=(0, 0.9, zr + 0.10)))
        for s in (-1, 1):
            P.append(Part(coll, "rackRail", bm_box(0.05, 2.3, 0.07), RACK, loc=(s * 0.7, 0.9, zr + 0.06)))
        P.append(Part(coll, "spare", bm_cyl(0.34, 0.34, 0.2, 14, "Z"), M.TIRE, loc=(0, 1.4, zr + 0.24)))
        P.append(Part(coll, "can", bm_box(0.28, 0.40, 0.32), CAN, loc=(0.46, 0.35, zr + 0.28)).bevel(0.04, 1))
        P.append(Part(coll, "hitch", bm_box(0.12, 0.34, 0.10), M.CHROME, loc=(0, sp.L + 0.15, sp.zb + 0.05)))
        for s in (-1, 1):
            hx = c["half_x"](0.1, 0.62)
            P.append(Part(coll, "stripe", bm_box(0.012, 4.3, 0.16), STR, loc=(s * (hx + 0.006), 0.1, 0.62), smooth=False))
            P.append(Part(coll, "strobe", bm_box(0.16, 0.05, 0.08), AMB, loc=(s * 0.26, c["end_y"](s * 0.26, 0.95) - 0.02, 0.95)))
        lightbar(P, coll, sp.ws[1] + 0.2, zr + 0.03, 1.35, AMB, AMB)
        side_text(P, coll, "CHAVERIM", 0.28, c["half_x"](0.0, 1.02) + 0.014, 0.0, 1.02, LIV)
        side_text(P, coll, "ROADSIDE CHESED", 0.12, c["half_x"](0.0, 0.80) + 0.012, 0.0, 0.80, LIVB)
        rear_text(P, coll, "CHAVERIM", 0.22, c["end_y"](0, 1.2, False) + 0.02, 1.20, LIV)
        rear_text(P, coll, "STUCK? WE GOT YOU", 0.09, c["end_y"](0, 0.95, False) + 0.02, 0.92, LIVB)
    return Spec(name="CommunityChaverim", kind="van", L=2.70, W=1.0, zb=0.42, belt=1.24, hood=1.10, deck=1.24, roof=1.95,
                ws=(-1.42, -0.85), rw=(2.40, 2.62), tumble=0.06, nose_round=0.5, tail_round=0.2, box=4.5,
                R=0.40, TW=0.30, track=0.86, FY=-1.55, RY=1.60, paint=("Paint", "#3A4149"), head=(0.62, 0.95, "rect"),
                tail=(0.86, 1.20), tail_size=(0.18, 0.48), grille=(0.80, 0.16), bumper="dark", doors=[(-0.82,), (0.25,), (1.30,)],
                handles=[-0.45, 0.6], windows=[(-0.78, 0.20), (0.32, 1.25), (1.38, 2.32)], extras=ch)


def hatzalah_spec():
    """HATZALAH: the volunteer ambulance — white, an orange band, red + white strobes, the blue star-and-heart emblem."""
    fresh(*FRESH)
    def hz(c):
        coll, P, sp, M = c["coll"], c["parts"], c["sp"], c["M"]
        BAND, BLUE, WHITE = mat("Stripe", "#F57C00", rough=0.45), mat("EmblemBlue", "#1565C0", rough=0.4), mat("EmblemWhite", "#FFFFFF", rough=0.5)
        LIV, LIVB = mat("Livery", "#C62828", rough=0.45), mat("LiveryB", "#1565C0", rough=0.45)
        RED, LW = mat("LightRed", "#FF1744", rough=0.3, emit=2.5), mat("LightWhite", "#F5F7FF", rough=0.3, emit=2.5)
        c0, c1, cw, z0, z1 = sp.cargo[:5]
        def emblem(x, y, z, side):
            for k in range(3):
                a = k * math.pi / 3
                if side == 0:
                    P.append(Part(coll, "em", bm_box(0.11, 0.02, 0.6), BLUE, loc=(x, y, z), rot=(0, a, 0)))
                else:
                    P.append(Part(coll, "em", bm_box(0.02, 0.11, 0.6), BLUE, loc=(x, y, z), rot=(a, 0, 0)))
            if side == 0:
                P.append(Part(coll, "heart", bm_sphere(0.07, 0.02, 0.07, 10, 6), WHITE, loc=(x, y + 0.014, z)))
            else:
                P.append(Part(coll, "heart", bm_sphere(0.02, 0.07, 0.07, 6, 10), WHITE, loc=(x + side * 0.014, y, z)))
        for s in (-1, 1):
            P.append(Part(coll, "band", bm_box(0.02, c1 - c0 - 0.1, 0.28), BAND, loc=(s * (cw + 0.012), (c0 + c1) / 2, 1.0)))
            P.append(Part(coll, "cornerF", bm_box(0.2, 0.08, 0.14), RED, loc=(s * (cw - 0.12), c0 + 0.03, z1 - 0.1)))
            P.append(Part(coll, "cornerR", bm_box(0.2, 0.08, 0.14), RED, loc=(s * (cw - 0.12), c1 + 0.03, z1 - 0.1)))
            emblem(s * (cw + 0.02), c1 - 0.85, 1.75, s)
        lightbar(P, coll, (sp.ws[1] + sp.rw[0]) / 2, sp.roof + 0.03, 1.35, RED, RED, mid=LW)
        side_text(P, coll, "HATZALAH", 0.34, cw + 0.03, (c0 + c1) / 2 - 0.25, 1.72, LIV)
        side_text(P, coll, "VOLUNTEER EMS", 0.14, cw + 0.03, (c0 + c1) / 2 - 0.25, 0.70, LIVB)
        rear_text(P, coll, "HATZALAH", 0.24, c1 + 0.04, 1.30, LIV)
        emblem(-0.62, c1 + 0.03, 2.15, 0)
        emblem(0.62, c1 + 0.03, 2.15, 0)
    return Spec(name="CommunityHatzalah", kind="box", L=3.10, W=1.0, zb=0.42, belt=1.20, hood=0.95, deck=1.2, roof=1.95,
                ws=(-2.35, -1.95), rw=(-0.98, -0.90), tumble=0.06, nose_round=0.55, tail_round=0.0, box=4.5,
                R=0.40, TW=0.30, track=0.86, FY=-2.15, RY=1.75, paint=("Paint", "#FAFAFA"), head=(0.62, 0.82, "rect"),
                tail=(0.88, 0.95), tail_size=(0.22, 0.42), grille=(0.90, 0.16), bumper="dark", doors=[(-1.90,), (-0.98,)],
                handles=[-1.2], cargo=(-0.88, 2.80, 1.08, 0.50, 2.45, mat("Paint", "#FAFAFA", rough=0.4, metal=0.1)), cargo_style="doors",
                band=(mat("Stripe", "#F57C00", rough=0.45), -2.75, -0.88, 0.78, 0.98), extras=hz)


def icecream_spec():
    """The ice-cream truck: a white box with a pink band, a serving window, ICE CREAM on both sides, a giant cone on top."""
    fresh(*FRESH)
    def ic(c):
        coll, P, sp = c["coll"], c["parts"], c["sp"]
        PINK, MAG, CONE = mat("IcePink", "#F8BBD0", rough=0.5), mat("IceMagenta", "#AD1457", rough=0.5), mat("Cone", "#D9A05B", rough=0.8)
        WIN = mat("Window", "#9AD9F5", rough=0.1, emit=0.25)
        c0, c1, cw, z0, z1 = sp.cargo[:5]
        for s in (-1, 1):
            P.append(Part(coll, "band", bm_box(0.02, c1 - c0 - 0.06, 0.55), PINK, loc=(s * (cw + 0.012), (c0 + c1) / 2, 1.30)))
        P.append(Part(coll, "window", bm_box(0.04, 1.8, 0.85), WIN, loc=(-(cw + 0.02), (c0 + c1) / 2, 2.05), smooth=False))
        P.append(Part(coll, "shelf", bm_box(0.3, 1.9, 0.07), MAG, loc=(-(cw + 0.14), (c0 + c1) / 2, 1.60), smooth=False))
        side_text(P, coll, "ICE CREAM", 0.32, cw + 0.03, (c0 + c1) / 2, 1.30, MAG)
        zt = z1 + 0.70
        P.append(Part(coll, "cone", bm_cyl(0.55, 0.05, 1.4, 14), CONE, loc=(0, (c0 + c1) / 2, zt), rot=(math.pi, 0, 0)))
        P.append(Part(coll, "scoop", bm_sphere(0.62, 0.62, 0.55, 16, 10), PINK, loc=(0, (c0 + c1) / 2, zt + 0.85)))
        P.append(Part(coll, "scoop2", bm_sphere(0.5, 0.5, 0.45, 14, 8), mat("Vanilla", "#FFF8E1", rough=0.7), loc=(0, (c0 + c1) / 2, zt + 1.45)))
        P.append(Part(coll, "cherry", bm_sphere(0.16, 0.16, 0.16, 10, 6), mat("Cherry", "#D50000", rough=0.3), loc=(0, (c0 + c1) / 2, zt + 1.95)))
    return Spec(name="JIceCream", kind="box", L=3.38, W=1.05, zb=0.48, belt=1.35, hood=1.15, deck=1.35, roof=2.10,
                ws=(-2.80, -2.45), rw=(-1.62, -1.54), tumble=0.06, nose_round=0.5, tail_round=0.0, box=4.5,
                R=0.42, TW=0.30, track=0.90, FY=-2.40, RY=1.90, paint=("Paint", "#FFFFFF"), head=(0.70, 0.95, "round"),
                tail=(1.0, 1.0), tail_size=(0.2, 0.3), grille=(0.95, 0.20), bumper="chrome", doors=[(-2.40,), (-1.62,)],
                handles=[-1.95], cargo=(-1.50, 2.80, 1.15, 0.60, 2.90, mat("Paint", "#FFFFFF", rough=0.4)), cargo_style="plain",
                extras=ic, plate=False)


def avigail_spec():
    """Avigail's purple coupe (cameos): gold trim + rims, her AVIGAIL plate, and Avigail at the wheel ("Driver")."""
    fresh(*FRESH)
    GOLD = mat("AviGold", "#FFD54F", rough=0.25, metal=0.85)
    def av(c):
        coll, P, sp, root = c["coll"], c["parts"], c["sp"], c["root"]
        DARKP = mat("AviDark", "#4527A0", rough=0.4)
        for s in (-1, 1):
            hx = c["half_x"](0.0, 0.76)
            P.append(Part(coll, "stripe", bm_box(0.012, 3.3, 0.045), GOLD, loc=(s * (hx + 0.006), 0.0, 0.76), smooth=False))
        ye = c["end_y"](0, 0.62, False)
        P.append(Part(coll, "plate", bm_box(0.52, 0.02, 0.15), GOLD, loc=(0, ye + 0.03, 0.62)))
        P.append(Part(coll, "plateTxt", bm_text_lo("AVIGAIL", 0.1), DARKP, loc=(0, ye + 0.045, 0.62), rot=(math.pi / 2, 0, math.pi), smooth=False))
        # Avigail at the wheel: a separate "Driver" (she steps out when she's pulled over) — as cameos' own
        SKIN, HAIR = mat("AviSkin", "#C68642", rough=0.7), mat("AviHair", "#1A1A1A", rough=0.7)
        TOP, SH, LIP = mat("AviTop", "#B39DDB", rough=0.75), mat("AviShades", "#111111", rough=0.15, metal=0.4), mat("AviLips", "#C2185B", rough=0.5)
        lx, hy, hz, hr = 0.38, 0.42, 1.06, 0.16
        d = [Part(coll, "torso", bm_sphere(0.17, 0.13, 0.22, 14, 10), TOP, loc=(lx, 0.5, 0.76)),
             Part(coll, "head", bm_sphere(hr, hr * 0.95, hr * 1.02, 16, 12), SKIN, loc=(lx, hy, hz)),
             Part(coll, "hair", bm_sphere(hr * 1.1, hr * 1.02, hr * 1.06, 16, 12), HAIR, loc=(lx, hy + 0.04, hz + 0.03)),
             Part(coll, "hairBack", bm_sphere(hr * 1.05, 0.09, hr * 2.0, 12, 8), HAIR, loc=(lx, hy + 0.12, hz - 0.15)),
             Part(coll, "lips", bm_sphere(0.03, 0.01, 0.014, 8, 4), LIP, loc=(lx, hy - hr * 0.97, hz - 0.07))]
        for s in (-1, 1):
            d.append(Part(coll, "lens", bm_sphere(0.045, 0.016, 0.032, 10, 6), SH, loc=(lx + s * 0.058, hy - hr * 0.97, hz + 0.01)))
            d.append(Part(coll, "hoop", bm_torus(0.03, 0.007, 12, 4), GOLD, loc=(lx + s * hr * 1.0, hy, hz - 0.07), rot=(0, math.pi / 2, 0)))
            d.append(limb(coll, "arm", (lx + s * 0.15, 0.5, 0.88), (lx + s * 0.11, -0.10, 0.82), 0.035, TOP))
            d.append(Part(coll, "hand", bm_sphere(0.04, 0.04, 0.04, 8, 6), SKIN, loc=(lx + s * 0.11, -0.12, 0.82)))
        bake(d, "Driver", coll, parent=root)
    return Spec(name="AvigailCar", kind="car", L=2.20, W=0.90, zb=0.28, belt=0.84, hood=0.76, deck=0.80, roof=1.38,
                ws=(-0.85, -0.22), rw=(0.85, 1.40), tumble=0.14, nose_round=0.75, tail_round=0.65, box=3.2,
                R=0.34, TW=0.24, track=0.80, FY=-1.38, RY=1.38, paint=("AviPaint", "#7E57C2"), head=(0.58, 0.70, "round"),
                tail=(0.58, 0.78), grille=(0.75, 0.10), bumper="chrome", doors=[(-0.40,), (0.85,)], handles=[0.5],
                extras=av, plate=False, rim=GOLD)


ASSETS = [
    ("carlook_sedan", lambda: build_vehicle(sedan_spec(), "traffic")),
    ("carlook_sedan_full", lambda: build_vehicle(sedan_spec(), "full")),
    ("carlook_cop", lambda: build_vehicle(cop_spec(), "traffic")),
    ("carlook_cop_full", lambda: build_vehicle(cop_spec(), "full")),
    ("carlook_van", lambda: build_vehicle(van_spec(), "traffic")),
    ("carlook_van_full", lambda: build_vehicle(van_spec(), "full")),
    ("carlook_truck", lambda: build_vehicle(truck_spec(), "traffic")),
    ("carlook_truck_full", lambda: build_vehicle(truck_spec(), "full")),
    ("carlook_minivan", lambda: build_vehicle(minivan_spec(), "traffic")),
    ("carlook_minivan_full", lambda: build_vehicle(minivan_spec(), "full")),
    ("carlook_taxi", lambda: build_vehicle(taxi_spec(), "traffic")),
    ("carlook_taxi_full", lambda: build_vehicle(taxi_spec(), "full")),
    ("carlook_bus", lambda: build_vehicle(bus_spec(), "traffic")),
    ("carlook_bus_full", lambda: build_vehicle(bus_spec(), "full")),
    ("carlook_ambulance", lambda: build_vehicle(ambulance_spec(), "traffic")),
    ("carlook_ambulance_full", lambda: build_vehicle(ambulance_spec(), "full")),
    ("carlook_schoolbus", lambda: build_vehicle(school_bus_spec(), "traffic")),
    ("carlook_schoolbus_full", lambda: build_vehicle(school_bus_spec(), "full")),
    ("carlook_shuttle", lambda: build_vehicle(shuttle_spec(), "traffic")),
    ("carlook_shuttle_full", lambda: build_vehicle(shuttle_spec(), "full")),
    ("carlook_sweeper", lambda: build_vehicle(sweeper_spec(), "traffic")),
    ("carlook_sweeper_full", lambda: build_vehicle(sweeper_spec(), "full")),
    ("carlook_sports", lambda: build_vehicle(sports_spec(), "traffic")),
    ("carlook_sports_full", lambda: build_vehicle(sports_spec(), "full")),
    ("carlook_airtaxi", lambda: build_vehicle(taxi_spec("AirportTaxi", paint=("TaxiYellow", "#FFC107"), check=("TaxiYellow", "#FFC107"), ink=("Checker", "#1B1B1B"), sign=("NeonTaxi", "#FFF3B0")), "traffic")),
    ("carlook_rager", lambda: build_vehicle(rager_spec(), "traffic")),
    ("carlook_rager_full", lambda: build_vehicle(rager_spec(), "full")),
    ("carlook_gangcar", lambda: build_vehicle(gangcar_spec(), "traffic")),
    ("carlook_gangcar_full", lambda: build_vehicle(gangcar_spec(), "full")),
    ("carlook_shomrim", lambda: build_vehicle(shomrim_spec(), "traffic")),
    ("carlook_shomrim_full", lambda: build_vehicle(shomrim_spec(), "full")),
    ("carlook_chaverim", lambda: build_vehicle(chaverim_spec(), "traffic")),
    ("carlook_chaverim_full", lambda: build_vehicle(chaverim_spec(), "full")),
    ("carlook_hatzalah", lambda: build_vehicle(hatzalah_spec(), "traffic")),
    ("carlook_hatzalah_full", lambda: build_vehicle(hatzalah_spec(), "full")),
    ("carlook_icecream", lambda: build_vehicle(icecream_spec(), "traffic")),
    ("carlook_icecream_full", lambda: build_vehicle(icecream_spec(), "full")),
    ("carlook_avigail", lambda: build_vehicle(avigail_spec(), "traffic")),
    ("carlook_avigail_full", lambda: build_vehicle(avigail_spec(), "full")),
    ("carlook_airtaxi_full", lambda: build_vehicle(taxi_spec("AirportTaxi", paint=("TaxiYellow", "#FFC107"), check=("TaxiYellow", "#FFC107"), ink=("Checker", "#1B1B1B"), sign=("NeonTaxi", "#FFF3B0")), "full")),
]
