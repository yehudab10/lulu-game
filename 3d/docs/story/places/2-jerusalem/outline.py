"""The flat outline for the painted pictures on the two cards: python3 outline.py -> outline.json (only 2D points on the card) and outline.svg (to look at; node shot.js outline 1240 620). A DRAWING, seen from afar: only the back and the southern side, EVERY MEASURE CHANGED ON PURPOSE by CHANGE below (view.md; facts/showing-the-mikdash.md). No door, no inside, nothing behind.
Card points: metres of the stage, 0,0 = the card's lower LEFT corner as one sees it, x to the right, y up. Pixels: x * px, (h - y) * px."""
import json, math, os
from bayis import *
import plan
HERE = os.path.dirname(os.path.abspath(__file__)); T = lambda d: math.tan(math.radians(d))
CHANGE = dict(length=.90, behind=1.10, ulam=.92, height=.94, narrow=.88)
B, U = HALF["body"] * CHANGE["behind"], HALF["ulam"] * CHANGE["ulam"]; HI = HALF["upper"] * CHANGE["behind"]; X = lambda e: 15 + (e - 15) * CHANGE["length"]
W0, W1, E0, E1 = X(W_END), X(-(KK / 2 + WALL_H)), X(HE_E), X(E_END); BASE = 16; NAR = BASE + 60 * CHANGE["narrow"]; TOP = BASE + 96 * CHANGE["height"]; RAIL = TOP + 4 * CHANGE["height"]
# in the order of painting: what comes later lies over what comes before. Corners: lower left, lower right, upper right, upper left, as one sees them
S = [("ulam_back_north", "the Ulam's back, its northern end, beyond the House", [(E0, -U, BASE, TOP), (E0, -HI, BASE, TOP)], 19), ("ulam_rail_north", "the rail over it", [(E0, -U, TOP, RAIL), (E0, -HI, TOP, RAIL)], 1),
     ("ulam_flank", "the Ulam's flank, looking south", [(E0, U, BASE, TOP), (E1, U, BASE, TOP)], 19), ("ulam_rail_flank", "its rail", [(E0, U, TOP, RAIL), (E1, U, TOP, RAIL)], 1),
     ("ulam_back", "the Ulam's back, its southern end: here it's wider than the House", [(E0, HI, BASE, TOP), (E0, U, BASE, TOP)], 19), ("ulam_rail_back", "its rail", [(E0, HI, TOP, RAIL), (E0, U, TOP, RAIL)], 1),
     ("side_high", "the House above, its southern side", [(W1, HI, NAR, TOP), (E0, HI, NAR, TOP)], 8), ("rail_side", "its rail", [(W1, HI, TOP, RAIL), (E0, HI, TOP, RAIL)], 1),
     ("back_high", "the House above, its back", [(W1, -HI, NAR, TOP), (W1, HI, NAR, TOP)], 8), ("rail_back", "its rail", [(W1, -HI, TOP, RAIL), (W1, HI, TOP, RAIL)], 1),
     ("side_low", "the House below, its southern side", [(W0, B, BASE, NAR), (E0, B, BASE, NAR)], 11), ("back_low", "the House below, its back", [(W0, -B, BASE, NAR), (W0, B, BASE, NAR)], 11)]
# Middos 4:6, a hundred amos from the ground up: 6 solid, 40 wall, 1 + 2 + 1 + 1 ceiling, 40 upper chamber, 1 + 2 + 1 + 1 ceiling, 3 parapet, 1 raven guard. Here after CHANGE
MIDDOS = [("base_top", 6, "top of the solid base"), ("ceiling_from", 46, "the House's ceiling begins (1 + 2 + 1 + 1)"), ("ceiling_to", 51, "... and ends: floor of the upper chamber"), ("upper_ceiling_from", 91, "the upper chamber's ceiling begins (1 + 2 + 1 + 1)"), ("parapet_from", 96, "... and ends: the parapet begins"), ("raven_from", 99, "the parapet ends, the raven guard begins"), ("top", 100, "its top")]; assert 6 + 40 + 5 + 40 + 5 + 3 + 1 == 100
def levels(f, name, lo, hi, wall):
    L = []
    for id, amos, what in MIDDOS:
        t = (BASE + amos * CHANGE["height"] - lo) / (hi - lo)
        if -.001 <= t <= 1.001: p = [[f[i][j] + (f[k][j] - f[i][j]) * t for j in (0, 1)] for i, k in ((0, 3), (1, 2))]; q = [p[0][1] - wall(p[0][0]), p[1][1] - wall(p[1][0])]; L.append(dict(level=id, what=what, at=round(t, 4), seen="above the great wall" if min(q) > 0 else "partly" if max(q) > 0 else "hidden by the great wall"))
    if name.endswith("_low"): [l.update(note="don't draw it here: this surface is the outer wall of the little chambers, not of the House") for l in L]
    if name.startswith("ulam") and "rail" not in name: [l.update(note="the Mishnah counts this for the building as a whole; whether the Ulam was divided like that isn't said: leave it out") for l in L if "ceiling" in l["level"]]
    return L
hx, hy, hz = HOUSE; blocks = {b["id"]: b for b in plan.BL}; cams = {c["id"]: c for c in plan.CAMS}
PL = {"roof": dict(cam="spot", eye=(hx, hy, hz + 3.2 + 1.5), box=blocks["hill_card"], wall=blocks["hill_wall"], pictures=["sunrise", "night", "siege", "burning"]),
      "steps": dict(cam="steps", eye=(hx + 19, hy, hz - 3.2 + 1.6), box=next(q for q in plan.SETS["hill_way"]["parts"] if q["id"] == "card"), wall=next(q for q in plan.SETS["hill_way"]["parts"] if q["id"] == "wall"), pictures=["siege, dusty, toward evening"])}
def project(P, e, s, u):      # a point of the drawing -> where one sees it on the card
    x, y = ground(e, s); ex, ey, ez = P["eye"]; return on(P, math.degrees(math.atan2(x - ex, y - ey)), (COURT + u * AMAH - ez) / math.hypot(x - ex, y - ey))
def on(P, az, slope): d = math.radians(az - P["az"]); return [round(P["w"] / 2 + P["D"] * math.tan(d), 3), round(P["c"][1] + slope * P["D"] / math.cos(d) - P["y0"], 3)]
def stage(P, x, y, z): cx, cy, cz = P["c"]; return on(P, math.degrees(math.atan2(x - cx, -(z - cz))), (y - cy) / math.hypot(x - cx, z - cz))
RIDGE = {"roof": "HIDDEN by the great wall everywhere on the card and right of it; it shows only left of card x -49, at the very edge of the sideways frame, at most 1 m high", "steps": "HIDDEN by the great wall everywhere in the picture"}
out = dict(about="Flat outlines for the painted pictures. Card points in metres of the stage, 0,0 = the card's lower left corner as one sees it, x right, y up. Every measure is changed on purpose; not to be turned into a shape. Made by outline.py.", places=[])
for n, P in PL.items():
    b, C = P["box"], cams[P["cam"]]; P["c"] = C["from"]; dx, dz = b["x"] - P["c"][0], b["z"] - P["c"][2]; P.update(D=math.hypot(dx, dz), az=math.degrees(math.atan2(dx, -dz)), w=b["w"], h=b["h"], y0=b["y"]); assert abs(P["az"] + b["turn"]) < .3, (n, P["az"], b["turn"])
    q = []
    for id, what, ((e0, s0, a0, a1), (e1, s1, _, _)), rows in S: q.append(dict(name=id, what=what, corners=[project(P, e0, s0, a0), project(P, e1, s1, a0), project(P, e1, s1, a1), project(P, e0, s0, a1)], rows=rows))
    for f in q: assert f["corners"][0][0] < f["corners"][1][0], f["name"]
    K = plan.corners(P["wall"]); edge = min(((K[t], K[(t + 1) % 4]) for t in (0, 2)), key=lambda e: math.dist([(a + c) / 2 for a, c in zip(*e)], (P["c"][0], P["c"][2]))); top = P["wall"]["y"] + P["wall"]["h"]      # the wall's nearer long edge: that's its line against the sky
    line = sorted(stage(P, edge[0][0] + (edge[1][0] - edge[0][0]) * k / 800, top, edge[0][1] + (edge[1][1] - edge[0][1]) * k / 800) for k in range(801) if edge[0][1] + (edge[1][1] - edge[0][1]) * k / 800 < P["c"][2] - 20)
    cut = lambda x: next(a[1] + (c[1] - a[1]) * (x - a[0]) / (c[0] - a[0]) for a, c in zip(line_all, line_all[1:]) if a[0] <= x <= c[0]); line_all = line; line = [[x, round(cut(x), 3)] for x in range(0, int(P["w"]) + 1, 2)]
    ridge = [on(P, az, sl) for az, sl, _, _ in json.load(open(os.path.join(HERE, "ridge.json")))[n] if abs(az - P["az"]) < 44]; far = [[x, round(cut(x), 3)] for x in range(math.ceil(max(-100, line_all[0][0])), math.floor(min(100, line_all[-1][0])), 4)]
    up_ = lambda x: next((a[1] + (c[1] - a[1]) * (x - a[0]) / (c[0] - a[0]) for a, c in zip(ridge, ridge[1:]) if a[0] <= x <= c[0]), -99); shows = [x for x, y in far if up_(x) > y]; assert not any(-49 < x < 82 for x in shows); print(n, "the ridge shows over the wall at card x", shows, "azimuth", [round(P["az"] + math.degrees(math.atan((x - P["w"] / 2) / P["D"]))) for x in shows])
    for f, (id, _, ((_, _, lo, hi), _), _) in zip(q, S): f["middos_4_6"] = levels(f["corners"], id, lo, hi, cut)
    def crop(up):
        f = C["up"] if up else C; F, A = f["from"], f["at"]; asp = .46 if up else 2.16; v = [A[i] - F[i] for i in range(3)]; L = math.hypot(*v); v = [t / L for t in v]; m = math.hypot(v[0], v[2]); r = (-v[2] / m, 0, v[0] / m); u = (-r[2] * v[1], r[2] * v[0] - r[0] * v[2], r[0] * v[1]); t = T((min(78, f["fov"] * 1.28) if up else f["fov"]) / 2)
        res = []
        for a, c in ((-1, -1), (1, -1), (1, 1), (-1, 1)): d = [v[i] + r[i] * a * t * asp + u[i] * c * t for i in range(3)]; res.append(on(P, math.degrees(math.atan2(d[0], -d[2])), d[1] / math.hypot(d[0], d[2])))
        return res
    px = round(1024 / P["w"], 4); smoke = project(P, X(E_END + 38), 0, 30); al = project(P, X((AZ_E + NS_E) / 2), 0, 50); fire = project(P, X(25), 0, TOP + 4)
    out["places"].append(dict(place=n, camera=P["cam"], pictures=P["pictures"], card=dict(w=P["w"], h=P["h"], bottom=P["y0"], center=[b["x"], b["z"]], turn=b["turn"], distance=round(P["D"], 1)), pixels=dict(w=1024, h=round(P["h"] * px), per_metre=px), paint_order=q, wall_top=line, wall_top_far=far, ridge=ridge, ridge_note="the hills to the east and north, today's ground, true angles (ridge.py). " + RIDGE[n],
        paint_down_to="1 m below wall_top, no farther; the great wall of the stage covers that", smoke_thread=dict(x=smoke[0], leans=0, only="sunrise", note="behind everything painted: paint it first; it goes straight up out of the card, the stage carries it on"), light_night=dict(center=al, note="behind the hall, may lie beside the card: the stage draws the glow, the picture only its edge light"), light_burning=dict(center=fire, note="over the House, a soft glow; the stage draws smoke and flicker over the picture"), frame_sideways=crop(0), frame_upright=crop(1)))
out["about_rows"] = "`rows` (bands of stone) is OURS: the sources tell of courses like waves, one out and one in (Sukkah 51b, Bava Basra 4a), not how many. `middos_4_6`: fractions of the surface's height, from its lower edge up, after the changed measures. They are the House's own divisions from bottom to top. The Mishnah doesn't say that any of them was marked on the outside; only that parapet and raven guard stand on top."
json.dump(out, open(os.path.join(HERE, "outline.json"), "w"), indent=1)
# ── to look at ──
o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1240 620" width="1240" height="620" font-family="Georgia, serif"><rect width="1240" height="620" fill="#f3ead6"/>']; k = 20
C_ = dict(back="#d9dfe0", side="#f2ead8", ulam="#e6e2d4", rail="#8d8a84")
for i, p in enumerate(out["places"]):
    w, h = p["card"]["w"], p["card"]["h"]; ox, oy = 30 + i * 610, 90; Q = lambda t: f"{ox + t[0] * k * 580 / (w * k):.1f},{oy + (h - t[1]) * 580 / w:.1f}"
    o.append(f'<text x="{ox}" y="50" font-size="22" font-weight="bold" fill="#3a2c20">{["From the roof", "From the steps"][i]}</text><text x="{ox}" y="74" font-size="13" font-style="italic" fill="#3a2c20">card {w} x {h} m, {p["pixels"]["w"]} x {p["pixels"]["h"]} pixels; every measure changed on purpose</text><clipPath id="c{i}"><rect x="{ox}" y="{oy}" width="580" height="{580 * h / w:.0f}"/></clipPath><rect x="{ox}" y="{oy}" width="580" height="{580 * h / w:.0f}" fill="#fffaf0" stroke="#3a2c20"/><g clip-path="url(#c{i})">')
    if i == 0: o.append(f'<polyline points="{Q([p["smoke_thread"]["x"], 0])} {Q([p["smoke_thread"]["x"], h])}" stroke="#7f8a90" stroke-width="2" stroke-dasharray="6 4"/>')
    for f in p["paint_order"]:
        c = f["corners"]; col = C_["rail" if "rail" in f["name"] else "ulam" if "ulam" in f["name"] else f["name"].split("_")[0]]; o.append(f'<polygon points="{" ".join(Q(t) for t in c)}" fill="{col}" stroke="#3a2c20" stroke-width=".8"/>')
        for r in range(1, f["rows"]): a = [[c[0][j] + (c[3][j] - c[0][j]) * r / f["rows"] for j in (0, 1)], [c[1][j] + (c[2][j] - c[1][j]) * r / f["rows"] for j in (0, 1)]]; o.append(f'<polyline points="{Q(a[0])} {Q(a[1])}" stroke="#3a2c20" stroke-width=".35" fill="none"/>')
    o.append(f'<polygon points="{Q([0, 0])} {" ".join(Q(t) for t in p["wall_top"])} {Q([w, 0])}" fill="#cdb98c" opacity=".93" stroke="#3a2c20"/>')
    o.append("</g>"); y = oy + 580 * h / w + 26
    for t, c in (("the great wall of the stage: it covers everything below its line", "#3a2c20"), ("one sees the whole card on every phone, upright and sideways: the frames are larger", "#3a2c20")) + ((("gray, dashed: the thread of smoke, only at sunrise", "#5f6a70"),) if i == 0 else ()): o.append(f'<text x="{ox}" y="{y:.0f}" font-size="13" fill="{c}">{t}</text>'); y += 20
o.append("</svg>"); open(os.path.join(HERE, "outline.svg"), "w").write("\n".join(o))
for p in out["places"]: a = [t for f in p["paint_order"] for t in f["corners"]]; print(p["place"], p["card"], "x", min(t[0] for t in a), max(t[0] for t in a), "y", min(t[1] for t in a), max(t[1] for t in a), "wall", p["wall_top"][0], p["wall_top"][-1], "smoke", p["smoke_thread"]["x"], "light", p["light_night"]["center"], p["light_burning"]["center"], "up", p["frame_upright"])
