"""plan.svg, front.svg, side.svg from bayis.py. All drawn by us from the numbers. python3 draw_bayis.py"""
import math, os, random
from bayis import *
INK, PAPER, STONE, RED = "#3a2c20", "#f3ead6", "#efe9dc", "#a8321e"; o = []
def T(x, y, s, z=12, a="start", st="", f=INK, r=0): o.append(f'<text x="{x:.2f}" y="{y:.2f}" font-size="{z}" text-anchor="{a}" fill="{f}" {st}' + (f' transform="rotate({r} {x:.2f} {y:.2f})"' if r else "") + f'>{s}</text>')
IT, BO = 'font-style="italic"', 'font-weight="bold"'
def poly(P, f="none", sw=1.2, st=INK, op=1, d=""): o.append(f'<polygon points="{" ".join(f"{x:.2f},{y:.2f}" for x, y in P)}" fill="{f}" stroke="{st}" stroke-width="{sw}" opacity="{op}" {f"stroke-dasharray={chr(34)}{d}{chr(34)}" if d else ""}/>')
def line(P, sw=1, st=INK, d="", op=1): o.append(f'<polyline points="{" ".join(f"{x:.2f},{y:.2f}" for x, y in P)}" fill="none" stroke="{st}" stroke-width="{sw}" opacity="{op}" {f"stroke-dasharray={chr(34)}{d}{chr(34)}" if d else ""}/>')
def rect(x, y, w, h, f="none", sw=1.2, st=INK, op=1): poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], f, sw, st, op)
def dim(x1, y1, x2, y2, s, off=0, z=11):
    line([(x1, y1), (x2, y2)], .8); v = abs(x2 - x1) < abs(y2 - y1); t = 4
    for x, y in ((x1, y1), (x2, y2)): line([(x - t, y), (x + t, y)] if v else [(x, y - t), (x, y + t)], .8)
    T((x1 + x2) / 2 - (6 if v else 0) + off * v, (y1 + y2) / 2 - (0 if v else 5) + off * (not v), s, z, "middle", IT, INK, -90 if v else 0)
def start(w, h, title, sub): o.clear(); o.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Georgia, serif"><rect width="{w}" height="{h}" fill="{PAPER}"/>'); T(34, 48, title, 27, st=BO); T(34, 72, sub, 13.5, st=IT)
def save(n): o.append("</svg>"); open(os.path.join(HERE, n), "w").write("\n".join(o))
TINT = ["#f4f1ea", "#dfe6e6", "#f4f1ea", "#dde4d8"]
def waves(x, y, w, h, k, seed=1):      # rows of 5 amos, white, blue-gray and green by turns, one a little out, one a little in
    n = round(h / (5 * k)); 
    for i in range(n): o.append(f'<rect x="{x:.2f}" y="{y + h - (i + 1) * h / n:.2f}" width="{w:.2f}" height="{h / n:.2f}" fill="{TINT[(i + seed) % 4]}"/>'); line([(x, y + h - i * h / n), (x + w, y + h - i * h / n)], .35, "#a9a493") if i else 0
def comb(x, y, w, k): rect(x, y, w, k, PAPER, .01, PAPER); rect(x, y + k, w, 3 * k, "#e9e3d5", 1.4); [line([(x + q, y + k), (x + q, y)], .7, "#4b4a4a") for q in (w * i / round(w / 4) for i in range(round(w / 4) + 1))]

# ── PLAN ──
start(1180, 1262, "Har HaBayis from above", "our own plan. The walls that still stand (metres), and inside them the measures of Middos (amos of 48 cm)")
K = 1.62; PX = lambda p: (560 + p[0] * K, 590 - p[1] * K); G = lambda e, s: PX(ground(e, s)); Q = lambda e0, e1, s0, s1: [G(e0, s0), G(e1, s0), G(e1, s1), G(e0, s1)]
def off(a, b, d0, d1, t0=0, t1=1):
    L = math.dist(a, b); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-u[1], u[0]); f = lambda t, d: PX((a[0] + u[0] * L * t + n[0] * d, a[1] + u[1] * L * t + n[1] * d)); return [f(t0, d0), f(t1, d0), f(t1, d1), f(t0, d1)]
poly([PX(p) for p in (SW, SE, NE, NW)], "#eadfc4", 5)
for a, b in ((SE, NE), (NE, NW), (NW, SW)):
    poly(off(a, b, 1, 14.4), "#d9c9a4", .8); n = int(math.dist(a, b) / 9)
    for i in range(1, n): 
        for d in (7.5, 14): p = off(a, b, d, d, i / n, i / n)[0]; o.append(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="1.3" fill="{INK}"/>')
poly(off(SW, SE, 1, 32), "#cdb98c", 1); 
for d in (9.5, 23, 31.5): 
    for i in range(1, 40): p = off(SW, SE, d, d, i / 40, i / 40)[0]; o.append(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="1.5" fill="{INK}"/>')
poly(Q(SQ["w"], SQ["e"], SQ["n"], SQ["s"]), "#f4ecd6", 2.2, RED, .95, "9 5")
poly(Q(AZ_W - 15, NS_E + 15, -82.5, 82.5), "none", 1.4, INK, 1, "3 3")
poly(Q(AZ_W, AZ_E, -67.5, 67.5), "#e6d3a6", 3); poly(Q(AZ_E, NS_E, -67.5, 67.5), "#ecdcb6", 3)
for e in (AZ_E, NS_E - 40):
    for s in (-67.5, 27.5): poly(Q(e, e + 40, s, s + 40), "none", .8)
poly(Q(W_END, HE_E, -35, 35), "#fbf8ef", 2.4); poly(Q(HE_E, E_END, -50, 50), "#fbf8ef", 2.4); poly(Q(E_END + 22, E_END + 54, -16, 16), "none", 1, INK, 1, "2 2")
def lab(p, s, z=13, a="middle", st="", f=INK, dx=0, dy=0): T(p[0] + dx, p[1] + dy, s, z, a, st, f)
lab(G(10, 4), "the House", 12, st=BO); lab(G((AZ_E + NS_E) / 2, 4), "Ezras Nashim", 12, st=BO); lab(G(AZ_E - 38, -42), "Azarah", 12, st=BO); 
A_, B_ = G(100, 0), G(100, SQ["s"]); 
for e0, s0, e1, s1, t in ((60, 67.5, 60, SQ["s"], "250"), (NS_E, 40, SQ["e"], 40, "78"), (60, -67.5, 60, SQ["n"], "115"), (AZ_W, 40, SQ["w"], 40, "100")): 
    a, b = G(e0, s0), G(e1, s1); line([a, b], .8); lab(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), t, 12, "end" if t[0] == "7" else "middle", IT, dx=12 if e0 == e1 else 6 if t[0] == "7" else 0, dy=-5)
lab(G(120, SQ["s"]), "500 x 500 amos, the holy square (Middos 2:1)", 12.5, st=IT, f=RED, dx=0, dy=-8); T(*PX((58, -222)), "the royal hall, 30 m high in the middle", 12.5, "middle", BO, INK, -9.7); lab(PX((40, 238)), "319 m", 12, st=IT, dy=-20); T(*PX((222, 20)), "469 m, the old eastern wall", 12, "middle", IT, INK, 84); T(*PX((-150, 40)), "493 m, the western wall", 12, "middle", IT, INK, 79.5)
# outside: street, arch, steps, house
sx = [(-76, -250), (-64, -330), (-46, -400)]; line([PX(p) for p in ((-166, 223), (-122, 0), (-79, -258), (-66, -330), (-50, -402))], 8 * K, "#fffaf0"); line([PX(p) for p in ((-166, 223), (-122, 0), (-79, -258), (-66, -330), (-50, -402))], 1, "#b9a882", "2 5")
u = ((NW[0] - SW[0]) / math.dist(NW, SW), (NW[1] - SW[1]) / math.dist(NW, SW)); f = lambda t, d: PX((SW[0] + u[0] * t - u[1] * d, SW[1] + u[1] * t + u[0] * d)); poly([f(12, 0), f(27.2, 0), f(27.2, 18), f(12, 18)], "#d8c69c", 1.2); poly([f(-20, 18), f(27.2, 18), f(27.2, 26), f(-20, 26)], "#d8c69c", 1.2)
v = ((SE[0] - SW[0]) / 281, (SE[1] - SW[1]) / 281); g = lambda t, d: PX((SW[0] + v[0] * t + v[1] * d, SW[1] + v[1] * t - v[0] * d)); poly([g(70, 4), g(134, 4), g(134, 22), g(70, 22)], "#f1e6c8", 1.2); [line([g(70, d), g(134, d)], .5) for d in range(7, 22, 3)]
h = PX(HOUSE[:2]); o.append(f'<circle cx="{h[0]}" cy="{h[1]}" r="8" fill="{RED}"/>')
for p in (ground(W_END, 35), ground(E_END, -50), SW): line([h, PX(p)], .9, RED, "5 4")
T(h[0] + 8, h[1] + 26, "the baker's house", 13.5, "end", BO, RED); [T(h[0] + 8, h[1] + 44 + i * 15, t, 12, "end", IT) for i, t in enumerate(("on the slope up to the Upper City,", "about 300 m from the House and 130 m", "from the corner. From the street below", "one sees only the wall."))]
T(*PX((-104, -292)), "Robinson's Arch", 12, "end", IT); T(*PX((-60, -345)), "stepped street, down to the Shiloach", 12, "start", IT); T(*PX((60, -290)), "the broad steps, 64 m, to the gates of Chuldah", 12, "start", IT); T(*PX((228, -40)), "Nachal Kidron, Har HaZeisim", 12, "start", IT); T(*PX((228, -52)), "from there one sees the front", 12, "start", IT)
b = PX((-325, -480)); line([b, (b[0] + 100 * K, b[1])], 2); T(b[0] + 50 * K, b[1] - 6, "100 m", 12, "middle"); line([PX((-300, 150)), PX((-300, 190))], 2.4); T(*PX((-300, 197)), "N", 16, "middle", BO); poly([PX((-304, 184)), PX((-296, 184)), PX((-300, 193))], INK)
save("plan.svg")

# ── FRONT, from the east ──
start(1180, 760, "The House, from the east", "as Middos gives it, 100 amos wide and 100 high. Drawn from the numbers, outside only")
k = 5.2; gx, gy = 590, 632; X = lambda s: gx - s * k; Y = lambda u_: gy - u_ * k       # looking west: north (s < 0) lies to the right
o.append(f'<rect x="0" y="{gy}" width="1180" height="128" fill="#dccda6"/>')
waves(X(50), Y(100), 100 * k, 94 * k, k); rect(X(50), Y(6), 100 * k, 6 * k, "#e6dfcf", 1); [rect(X(16 + (12 - i) * .5), Y((i + 1) * .5), (32 + (12 - i)) * k, .5 * k, "#f3ecda", .5) for i in range(12)]; rect(X(50), Y(100), 100 * k, 94 * k, "none", 2); comb(X(50), Y(100), 100 * k, k)
rect(X(10), Y(46), 20 * k, 40 * k, "#4a3a2c", 1.6); rect(X(5), Y(26), 10 * k, 20 * k, "#2c221a", 1, "#8f7440")
for i in range(5): rect(X(11 + i), Y(46 + 2 * i + 1), (22 + 2 * i) * k, k, "#a9815a", 1)
for i, t in ((0, "Five beams, 22 to 30 long,"), (1, "stone between them (3:7)")): T(X(-17), Y(53) + i * 15, t, 12, st=IT)
for i, t in enumerate(("Opening of the Ulam, 40 x 20,", "no doors (3:7). Behind it the door", "of the Heichal, 20 x 10 (4:1).", "More than a shimmer isn't drawn.")): T(X(-12), Y(34) + i * 15, t, 12, st=IT)
for i, t in enumerate(("Rows of white, blue-gray and green stone,", "one out, one in: \"like the waves of the sea\"", "(Bava Basra 4a). From afar it's white.")): T(X(47), Y(85) + i * 15, t, 12, st=IT)
dim(X(50), Y(-7), X(-50), Y(-7), "100 amos = 48 m", 20); dim(X(62), Y(0), X(62), Y(100), "100 amos = 48 m"); dim(X(-55), Y(0), X(-55), Y(6), "6", 26); dim(X(-55), Y(6), X(-55), Y(100), "94", 26)
for i, t in enumerate(("a rail of 3, and 1", "of sharp iron (4:6)")): T(X(-60), Y(100) + 6 + i * 15, t, 12, st=IT)
o.append(f'<g transform="translate({X(66)} {gy})"><path d="M0 0v-{2.2*k:.1f}q4 -7 8 0v{2.2*k:.1f}z" fill="{INK}"/><circle cx="4" cy="-{2.9*k:.1f}" r="4.4" fill="{INK}"/></g>'); T(X(66) - 6, gy + 18, "a person", 11, "middle", IT)
T(34, 716, "Yosef ben Matisyahu saw it standing and gives other sizes for the openings: 70 x 25 for the Ulam, 55 x 16 for the door, and gold on the front (War V.5.4 and 6).", 13); T(34, 736, "The two agree on the hundred by a hundred. Who is followed where: measures.md; what a rabbi has to decide: questions.md.", 13)
save("front.svg")

# ── SIDE, from the south ──
start(1480, 640, "How it climbs, from the south", "a cut through the courts from the Ezras Nashim up to the House, amos of 48 cm. The House itself is shown closed")
k = 2.95; gx, gy = 236, 478; X = lambda e: gx + (e + 60) * k; Y = lambda u_: gy - u_ * k; L_ = LV
P = [(-138, 0)]; e = NS_E + 10
steps = [(-60, 0)]; prof = [(NS_E + 55, 0), (NS_E + 6, 0)]
for i in range(12): prof += [(NS_E + 6 - i * .5, (i + 1) * .5), (NS_E + 5.5 - i * .5, (i + 1) * .5)]
prof += [(AZ_E + 7.5, 6)]
for i in range(15): prof += [(AZ_E + 7.5 - i * .5, 6 + (i + 1) * .5), (AZ_E + 7 - i * .5, 6 + (i + 1) * .5)]
prof += [(AZ_E - 11, 13.5), (AZ_E - 11, 14.5), (AZ_E - 11.5, 14.5), (AZ_E - 11.5, 15), (AZ_E - 12, 15), (AZ_E - 12, 15.5), (AZ_E - 12.5, 15.5), (AZ_E - 12.5, 16), (E_END + 20, 16)]
for i in range(12): prof += [(E_END + 20 - i * 1.6, 16 + (i + 1) * .5), (E_END + 18.4 - i * 1.6, 16 + (i + 1) * .5)]
prof += [(E_END, 22), (W_END, 22), (W_END, 16), (AZ_W, 16), (AZ_W, 0), (AZ_W - 20, 0)]
poly([(X(a), Y(b)) for a, b in prof] + [(X(AZ_W - 20), Y(-8)), (X(NS_E + 55), Y(-8))], "#cdb98c", 1.4)
waves(X(W_END), Y(L_["cells"]), (HE_E - W_END) * k, (L_["cells"] - 22) * k, k); rect(X(W_END), Y(L_["cells"]), (HE_E - W_END) * k, (L_["cells"] - 22) * k, "none", 1.8)
waves(X(-16), Y(116), (HE_E + 16) * k, (116 - L_["cells"]) * k, k, 2); rect(X(-16), Y(116), (HE_E + 16) * k, (116 - L_["cells"]) * k, "none", 1.8); comb(X(-16), Y(116), (HE_E + 16) * k, k)
waves(X(HE_E), Y(116), (E_END - HE_E) * k, 94 * k, k); rect(X(HE_E), Y(116), (E_END - HE_E) * k, 94 * k, "none", 1.8); comb(X(HE_E), Y(116), (E_END - HE_E) * k, k)
rect(X(AZ_W - 5), Y(40), 5 * k, 40 * k, "#b79f74", 1.4); rect(X(AZ_E), Y(40), 5 * k, 26.5 * k, "none", 1.2, INK, 1); rect(X(AZ_E), Y(33.5), 5 * k, 20 * k, "#8d6b47", 1); rect(X(NS_E), Y(40), 5 * k, 34 * k, "none", 1.2); rect(X(NS_E), Y(26), 5 * k, 20 * k, "#8d6b47", 1)
ex = (AZ_E + NS_E) / 2; line([(X(ex), Y(6)), (X(ex), Y(56))], 2, "#9a7a2c"); o.append(f'<circle cx="{X(ex)}" cy="{Y(57)}" r="6" fill="#ffd36b" stroke="#9a7a2c"/>'); T(X(ex) + 12, Y(56), "the lamps of the Simchas Beis HaShoeva,", 12, st=IT); T(X(ex) + 12, Y(56) + 15, "50 high (Sukkah 52b)", 12, st=IT)
for a, b, t in ((NS_E, AZ_E, "Ezras Nashim, 135"), (AZ_E, E_END, "76"), (E_END, W_END, "the House, 100"), (W_END, AZ_W, "11")): dim(X(b), Y(-14), X(a), Y(-14), t, 18 if t != "11" else 18)
for e1, l, t in ((NS_E + 30, 0, "0"), (NS_E - 25, 6, "+6"), (AZ_E - 5.5, 13.5, "+13.5"), (E_END + 36, 16, "+16"), (E_END + 3, 22, "")): T(X(e1), Y(l) - 5, t, 12, "middle", BO, RED)
T(X(24), Y(48), "floor of the Heichal: +22", 12.5, "middle", BO, RED); T(X(24), Y(42), "(Rambam 6:5)", 11.5, "middle", IT); dim(X(E_END) + 66, Y(16), X(E_END) + 66, Y(116), "100", 26); dim(X(W_END) - 16, Y(22), X(W_END) - 16, Y(76), "60, says Yosef", -2, 11)
T(X(-20), Y(125), "narrow behind, wide in front, \"like a lion\" (4:7)", 12.5, "start", IT); T(X(AZ_E) + 2, Y(44), "Nikanor", 12, "middle", IT); T(X(NS_E) + 10, Y(44), "gate of the Ezras Nashim", 12, "middle", IT); T(X(AZ_W) - 10, Y(44), "wall of the", 12, "end", IT); T(X(AZ_W) - 10, Y(44) + 14, "Azarah, 40", 12, "end", IT); T(X(AZ_W - 30), Y(-14) + 4, "west", 14, "start", IT); T(X(NS_E + 30), Y(-14) + 4, "east", 14, "start", IT)
T(34, 598, "All lengths and steps from Middos 2:3 to 2:6, 3:6, 4:6 to 4:7 and 5:1, the levels as the Rambam adds them up (Beis HaBechirah 6:1 to 6:5). From Yosef ben Matisyahu only what Middos leaves open:", 13); T(34, 617, "how high the walls of the Azarah are, and at what height the House gets narrower. Neither the mizbe'ach nor anything inside is drawn here.", 13)
save("side.svg")
