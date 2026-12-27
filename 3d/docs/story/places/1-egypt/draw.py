"""plan.svg: the row from above, Atara's and Meryt's houses large, where every scene plays. Drawn by us."""
from plan import *
INK, PAPER = "#3a2c20", "#f3ead6"; o = []
def T(x, y, s, z=1, a="start", st="", f=INK, r=0): o.append(f'<text x="{x:.2f}" y="{y:.2f}" font-size="{z}" text-anchor="{a}" fill="{f}" {st}' + (f' transform="rotate({r} {x} {y})"' if r else "") + f'>{s}</text>')
IT, BO = 'font-style="italic"', 'font-weight="bold"'
def poly(b, f, sw=.06, op=1, st=INK): o.append(f'<polygon points="{" ".join(f"{x:.2f},{z:.2f}" for x, z in corners(b))}" fill="{f}" stroke="{st}" stroke-width="{sw}" opacity="{op}"/>')
def star(x, z, n, r=.62, f="#a8321e"): o.append(f'<circle cx="{x}" cy="{z}" r="{r}" fill="{f}"/>'); T(x, z + r * .42, n, r * 1.25, "middle", BO, "#fff")
A = {p["id"]: p for p in SP}
o.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-33 -50 96 123" width="1440" height="1845" font-family="Georgia, serif"><rect x="-33" y="-50" width="96" height="123" fill="{PAPER}"/>')
T(-31.5, -46.6, "Egypt: the row", 2.6, st=BO); T(-13.8, -46.6, "ours. Seven doors, one wall, a field, and the beginning of a road", 1.15, st=IT)
o.append('<clipPath id="c"><rect x="-32" y="-45" width="94" height="74"/></clipPath><g clip-path="url(#c)">')
o.append('<rect x="-32" y="-45" width="94" height="74" fill="#e6d8b2"/><path d="M-31 -44H36V16.6L47 22.4L46 28.6H-24.2V-7.7H-31Z" fill="#e9dcae"/>')
import random; random.seed(4)
for i in range(620):
    x, z = random.uniform(-30, 35), random.uniform(-43, -11)
    if not (1.5 < x < 15 and -30 < z < -13): o.append(f'<path d="M{x:.1f} {z:.1f}l.12 -.5" stroke="#c2a04a" stroke-width=".12"/>')
o.append('<rect x="2" y="-30.1" width="13" height="17" fill="#6b5a45" opacity=".75"/>'); 
for i in range(26): x, z = random.uniform(2.5, 14.6), random.uniform(-29.5, -13.5); o.append(f'<path d="M{x:.1f} {z:.1f}l.5 .1" stroke="#a98f55" stroke-width=".12"/>')
o.append(f'<polyline points="-30,-9.3 34,-9.3" stroke="#f3e8c9" stroke-width="2.6"/><polyline points="13,-9 13,2.4" stroke="#f3e8c9" stroke-width="3" fill="none"/><polyline points="-24,2.5 10.5,2.5 20,10.6 32,19 46.5,25.4" stroke="#f3e8c9" stroke-width="4.4" fill="none" stroke-linejoin="round"/>')
for b in BL:
    if b["piece"] != "row" or b["kind"] in ("ground", "door", "stair") or b["id"].startswith(("a_", "m_")) or b["y"] > 1: continue
    f = "#cda77c" if b["kind"] == "house" else "#8a6f52" if b["kind"] == "wall" else {"fig": "#7f9154", "zir": "#a8683f", "oven": "#b06a3c"}.get(b["id"], "#c9a14a"); poly(b, f)
o.append('<circle cx="-20.6" cy="4.1" r="1.9" fill="#7f9154" opacity=".45"/><rect x="-4.6" y="-7.4" width="4.5" height="7" fill="#fbf5e6"/><rect x=".1" y="-7.4" width="4.5" height="7" fill="#fbf5e6"/><path d="M0 0V-7.8" stroke="#a8321e" stroke-width=".4"/>')
for id, x, n in HOUSES:
    for q, z in ((DX[id], 0), (BX[id], -7.8)): o.append(f'<rect x="{x+q-.5}" y="{z-.35 if z == 0 else z-.05}" width="1" height=".4" fill="#fbf5e6"/>')
    T(x + 2.4, -3.6 if id not in ("atara", "meryt") else -4.6, {"atara": "ATARA", "meryt": "MERYT", "h1": "old couple", "h2": "many children", "h3": "two brothers", "h4": "potter", "h7": "widow"}[id], .62, "middle", BO if id in ("atara", "meryt") else IT)
T(-24, 7.9, "the alley: 4.5 m wide, a low wall across, and beyond it flat land and the sky", .95, st=IT); T(-29, -8.9, "the path", .85, st=IT); T(-28, -36, "the stubble: anybody's", 1.2, st=IT); T(8.5, -21, "Meryt's strip, black since the hail", .85, "middle", IT, "#fff"); T(1.1, -24, "low bank", .7, "middle", IT, r=-90); T(18, 7.2, "the road out, southeast", 1.0, st=IT, r=36)
T(14.5, 23.6, "people before their houses,", .8, "end", IT); T(14.5, 24.7, "their backs to the road", .8, "end", IT); T(7.6, 5.9, "oven", .65, "middle", IT); T(-16.4, 5.9, "water", .65, "middle", IT); T(-20.6, 6.3, "fig tree", .65, "middle", IT); T(3, 5.9, "clay", .65, "middle", IT)
for n, id in (("2", "straw1"), ("2", "straw2"), ("2", "straw3"), ("2", "path_start"), ("2", "meryt_back"), ("4", "ask_atara"), ("7", "knock_out"), ("8", "out_atara"), ("8", "road2"), ("8", "turn_back"), ("8", "last")): star(A[id]["x"] + (.0 if id != "last" else 1.2), A[id]["z"], n)
o.append(f'<path d="M-26 -14c5 -1 8 -3 11 -9M-12 -26c4 2 9 -1 11 -9" stroke="none" fill="none"/><path d="M-24.5 -40.5h10M-24.5 -40.9v.8M-14.5 -40.9v.8" stroke="{INK}" stroke-width=".16"/>'); T(-19.5, -41.2, "10 m", .9, "middle"); o.append(f'<path d="M31 -37v-4.4m-1 1.2l1 -1.4l1 1.4" stroke="{INK}" stroke-width=".25" fill="none"/>'); T(31, -42.2, "N", 1.2, "middle"); T(33.6, -26, "sun and road", .8, "end", IT); o.append(f'<path d="M34 -26.3h1.6l-.5 -.4m.5 .4l-.5 .4" stroke="{INK}" stroke-width=".15" fill="none"/></g>')
# the two houses, large
S = 3.35; ox, oz = -7.2, 59.4
o.append(f'<g transform="translate({ox} {oz}) scale({S})">')
for h, m in (("a", 1), ("m", -1)): pass
o.append('<rect x="-4.65" y="-7.45" width="4.56" height="7.1" fill="#ead9b4"/><rect x=".09" y="-7.45" width="4.56" height="7.1" fill="#e3d2ae"/>')
for b in BL:
    if b["piece"] != "row" or abs(b["x"]) > 5.2 or not -8.1 < b["z"] < .2 or b["kind"] == "door" or b["id"] == "strip": continue
    if b["y"] > 1.6 or "_3s" in b["id"]: continue
    if b["id"].startswith(("a_", "m_", "patch")) or b["kind"] == "wall":
        n = b["id"][2:]; f = "#5e4632" if b["kind"] == "wall" else {"stairs": "#bfa27a", "bowl": "#a5713f", "jar": "#a8683f", "quern": "#8f8a80", "bundle": "#7b8a94", "basket": "#c9a14a", "lambstraw": "#dcc06a", "mat_hadas": "#d8c188", "chest": "#8a6a48", "hearth": "#8f4a2c" if b["id"][0] == "a" else "#8d8375", "mats": "#d8c188", "mat": "#d8c188", "mat_grandpa": "#d8c188", "dish": "#a5713f"}.get(n, "#8f3a22" if "patch" in b["id"] else "#c9a878")
        if b["id"].endswith("s") and b["kind"] == "wall" and b["id"] not in (): f = "#7fa9b5"
        poly(b, f, .02)
for q in SETS["meal"]["parts"][:2]: poly(dict(q, turn=0), "#efe2bd" if q["id"] == "mat" else "#8d6b47", .02)
for k in range(1, 7): o.append(f'<circle cx="{A[f"meal{k}"]["x"]}" cy="{A[f"meal{k}"]["z"]}" r=".2" fill="none" stroke="#a8321e" stroke-width=".04"/>')
T(-2.0, -2.96, "the meal", .17, "middle", BO, "#fff")
for q in SETS["marks_jamb"]["parts"]:
    if q["id"] in ("atara_w", "atara_e"): o.append(f'<rect x="{q["x"]-.045}" y="-.33" width=".09" height=".31" fill="#8f1f10"/>')
for i in range(10): o.append(f'<path d="M-4.64 {-3.7-i*.27:.2f}h.74M3.9 {-3.7-i*.27:.2f}h.74" stroke="{INK}" stroke-width=".015"/>')
o.append('<path d="M0 0V-7.8" stroke="#a8321e" stroke-width=".18"/><circle cx="0" cy="-3.6" r=".29" fill="#5b2317" stroke="#fff" stroke-width=".03"/>')
Q = lambda x, z, s, a="middle", z_=.2, r=0: T(x, z, s, z_, a, r=r)
for a in ((-4.27, -4.6, "stair up", "middle", .2, -90), (4.27, -4.6, "stair up", "middle", .2, -90), (-3.2, -4.32, "the lamb"), (-3.3, -5.6, "Hadas", "middle", .2, -90), (-1.35, -5.1, "fire"), (-1.1, -6.8, "Grandpa's mat"), (-.66, -5.52, "bundle"), (-1.2, -1.25, "the others' mats"), (-4.25, -6.9, "water"), (-.5, -.62, "mill"), (1.15, -3.95, "the one mat"), (1.35, -5.1, "cold"), (.95, -5.68, "chest"), (.62, -6.5, "THE basket"), (4.25, -6.9, "water"), (.5, -.62, "mill")): Q(*a)
T(-2.6, .42, "front door, to the alley", .2, "middle", IT); T(3.4, .42, "front door", .2, "middle", IT); T(-3.3, -7.95, "back door, to the path", .2, "middle", IT); T(3.3, -7.95, "back door", .2, "middle", IT); T(-1.35, -7.95, "", .2); T(-2.9, -.55, "", .2)
for n, id in (("1", "bundle_atara"), ("1", "chanan_door"), ("3", "ear"), ("3", "senbi_wall"), ("4", "drill_atara"), ("4", "chest_atara"), ("5", "rope_hadas"), ("5", "door_chanan"), ("7", "knock_in")): star(A[id]["x"] + {"ear": -.05, "senbi_wall": .15}.get(id, 0), A[id]["z"], n, .17)
T(-2.35, -8.25, "ATARA", .32, "middle", BO); T(2.35, -8.25, "MERYT", .32, "middle", BO); o.append("</g>")
X, y = 13, 33
T(X, y, "What plays where", 1.6, st=BO)
for n, t in (("1", "the lamb, the bowl, the bundle, Chanan in the back door"), ("2", "the stubble, and the straw that is lost on the way home"), ("3", "THE WALL, at noon: the round dark patch, two ears, one back"), ("4", "the drill; then eight steps, and Meryt's chest"), ("5", "the rope; the front door; the cloth; the hollow in the straw"), ("6", "six round the low board; later the patch, the bowl, the dog in the street"), ("7", "the knock, and the moon in the gap under the door"), ("8", "all the doors; the road; somebody turns around")): y += 2.0; star(X + .7, y - .4, n, .75); T(X + 2.2, y, t, 1.1)
y += 3.2; T(X, y, "The wall", 1.6, st=BO)
for t in ("One brick thick, 18 cm with its plaster. The hole was as big as a", "basket: 58 cm across, round, a hand above the floor. Filled in long", "ago with darker clay. From both sides one sees the same patch.", "In the one picture where it is cut open, she is left, Meryt right."): y += 1.65; T(X, y, t, 1.05)
y += 3; T(X, y, "The doors", 1.6, st=BO)
for t in ("Each has a wooden frame. From scene 5 on, Atara's and those of the", "old couple, the many children and the two brothers have the mark:", "three dry strokes, brown-red, on the posts and the beam. Seen from", "the room and from the alley. Shut, a hand's breadth of moon below."): y += 1.65; T(X, y, t, 1.05)
o.append("</svg>"); open(os.path.join(HERE, "plan.svg"), "w").write("\n".join(o))
