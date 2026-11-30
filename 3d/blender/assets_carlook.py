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
            P.append(Part(coll, "txtS", bm_text_lo("LAKEWOOD CHEDER", 0.3), TX, loc=(s * (cw + 0.03), (c0 + c1) / 2, 1.6), rot=(math.pi / 2, 0, -s * math.pi / 2), smooth=False))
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
    ("carlook_airtaxi_full", lambda: build_vehicle(taxi_spec("AirportTaxi", paint=("TaxiYellow", "#FFC107"), check=("TaxiYellow", "#FFC107"), ink=("Checker", "#1B1B1B"), sign=("NeonTaxi", "#FFF3B0")), "full")),
]
