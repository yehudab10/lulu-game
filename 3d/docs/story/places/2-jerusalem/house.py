"""The baker's house and the lane: THE PLAN AS DATA, and house.svg. python3 house.py. No gray box yet: first the owner reads the chapter.
Metres. x along the lane, downhill to the east; y away from the lane to the north; u up. 0 = the corner of the shop at the lane. The mountain lies to the northeast, 40 degrees east of north."""
import math, os
HERE = os.path.dirname(os.path.abspath(__file__)); INK, PAPER, RED = "#3a2c20", "#f3ead6", "#a8321e"; o = []
SLOPE = .17; W = 6.4; SHOP, BACK, YARD, T_ = 4.8, 2.8, 5.0, .5; H = 2.75; LANE = 3.6      # the lane falls 15 cm a metre: a landing and a step by turns
THINGS = [("oven", 1.35, 3.35, .75, "THE OVEN, clay, round, sunk in the floor, open on top, 75 cm across; 4 amos free above it (Bava Basra 2:2)"), ("stone", .62, 4.2, .28, "behind it THE LOOSE STONE, and the jar"), ("counter", 4.3, .55, 0, "THE COUNTER with the white bowl of salt"), ("table", 3.7, 2.9, 0, "THE TABLE")]
def T(x, y, s, z=12, a="start", st="", f=INK, r=0): o.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{z}" text-anchor="{a}" fill="{f}" {st}' + (f' transform="rotate({r} {x:.1f} {y:.1f})"' if r else "") + f'>{s}</text>')
IT, BO = 'font-style="italic"', 'font-weight="bold"'; K = 48; X = lambda x: 250 + x * K; Y = lambda y: 700 - y * K
def box(x0, y0, x1, y1, f, sw=1.2, st=INK, d="", op=1): o.append(f'<rect x="{X(min(x0,x1)):.1f}" y="{Y(max(y0,y1)):.1f}" width="{abs(x1-x0)*K:.1f}" height="{abs(y1-y0)*K:.1f}" fill="{f}" stroke="{st}" stroke-width="{sw}" stroke-dasharray="{d}" opacity="{op}"/>')
def wall(x0, y0, x1, y1): box(x0, y0, x1, y1, "#6b5338", .8)
def circ(x, y, r, f, sw=1.2): o.append(f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="{r*K:.1f}" fill="{f}" stroke="{INK}" stroke-width="{sw}"/>')
def star(x, y, n): o.append(f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="11" fill="{RED}"/>'); T(X(x), Y(y) + 5, n, 13.5, "middle", BO, "#fff")
def line(P, sw=1, st=INK, d=""): o.append(f'<polyline points="{" ".join(f"{X(a):.1f},{Y(b):.1f}" for a, b in P)}" fill="none" stroke="{st}" stroke-width="{sw}" stroke-dasharray="{d}"/>')
o.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1240 1460" width="1240" height="1460" font-family="Georgia, serif"><rect width="1240" height="1460" fill="{PAPER}"/>')
T(34, 48, "The baker's house", 27, st=BO); T(34, 72, "ours, put together from things that were found. The same rooms in both halves", 13.5, st=IT)
D = SHOP + BACK + 3 * T_; E1 = W + 2 * T_; E2 = E1 + YARD + .4      # depth, the house's east side, the courtyard's
box(-3.6, -LANE, E2 + 3.6, 0, "#e6d7b0", 0); [line([(x, 0), (x, -LANE)], .8, "#b39c6d") for k in range(9) for x in (-3 + k * 2.2, -2.7 + k * 2.2) if -3.6 < x < E2 + 3.6]
box(0, 0, E1, D, "#efe3c4", 0); box(E1, 0, E2, D, "#e9dab2", 0)
box(-3.6, 0, 0, D, "#d3bd8e", 1); box(E2, 0, E2 + 3.6, D, "#d3bd8e", 1); box(0, D, E2, D + 1.3, "#d3bd8e", 1); box(-3.6, D, 0, D + 1.3, "#d3bd8e", 1); box(E2, D, E2 + 3.6, D + 1.3, "#d3bd8e", 1)
for a in ((0, 0, .5, D), (0, D - .5, E1, D), (E1 - .5, 0, E1, D), (0, 0, 1.0, .5), (2.0, 0, 3.0, .5), (5.6, 0, E1, .5), (.5, SHOP + .5, 3.6, SHOP + 1), (4.6, SHOP + .5, E1 - .5, SHOP + 1), (E1, 0, E2, .4), (E1, D - .4, E2, D)): wall(*a)
box(E2 - .4, 0, E2, D, "#a98f66", .8); box(E1 - .5, 3.5, E1, 4.4, "#efe3c4", 0); box(3.0, .1, 5.6, .4, "#a9815a", 1)
circ(1.35, 3.45, .52, "#c8a27a"); circ(1.35, 3.45, .375, "#8f3a22"); circ(.78, 4.32, .17, "#9a9184"); box(3.0, .75, 5.6, 1.3, "#a9815a", 1.2); circ(5.2, 1.02, .11, "#fff"); box(3.0, 2.6, 5.0, 3.5, "#b48a5f", 1.2)
[box(a, SHOP + 1.25, a + 1.55, SHOP + 1.95, "#d8c188", .8) for a in (.7, 2.5)]; box(.7, SHOP + 2.1, 2.25, SHOP + 2.75 + .1, "#d8c188", .8)
for i in range(12): box(E1, 4.75 + i * .27, E1 + .85, 4.75 + (i + 1) * .27, "#d9cba0", .7)
circ(E1 + 2.3, 1.55, .62, "#b7a88a"); circ(E1 + 2.3, 1.55, .36, "#3f5257"); [box(E1 + 3.6 + a, 5.7 + b, E1 + 4.15 + a, 6.3 + b, "#c9ad7c", .8) for a, b in ((0, 0), (.35, .75), (-.2, 1.2))]
S0 = -LANE; box(1.0, S0 - 5, 6.4, S0, "#efe3c4", 0); box(-3.6, S0 - 5, 1.0, S0, "#d3bd8e", 1); box(6.4, S0 - 5, E2 + 3.6, S0, "#d3bd8e", 1)
for a in ((1.0, S0 - .5, 1.6, S0), (2.6, S0 - .5, 3.4, S0), (4.9, S0 - .5, 6.4, S0), (1.0, S0 - 5, 1.5, S0), (5.9, S0 - 5, 6.4, S0), (1.0, S0 - 5, 6.4, S0 - 4.6)): wall(*a)
box(3.4, S0 - .4, 4.9, S0 - .1, "#a9815a", 1); box(4.4, S0 - 3.6, 5.3, S0 - 2.7, "#9a9184", 1.4); box(2.2, S0 - 2.6, 3.4, S0 - 1.8, "#b48a5f", 1); box(1.7, S0 - 4.4, 5.7, S0 - 1.2, "none", 1.4, "#3f5257", "7 5"); line([(4.8, S0 - 1.2), (5.6, -1.8), (E2 + 3.6, -1.8)], 13, "#8fa3a3"); line([(4.8, S0 - 1.2), (5.6, -1.8), (E2 + 3.6, -1.8)], 1.2, "#3f5257", "7 5")
line([(1.5, -.15), (2.1, S0 + .1)], 1.6, RED, "2 6"); T(X(2.05), Y(-1.6), "nine steps", 13, "start", IT, RED)
for x, y, s, a, st in ((3.0, 2.0, "SHOP", "middle", BO), (2.1, 3.95, "the oven", "start", IT), (1.05, 4.5, "loose stone, the jar", "start", IT), (4.3, 1.42, "counter, the bowl of salt", "middle", IT), (4.0, 2.98, "table", "middle", IT), (4.3, .57, "shutter", "middle", IT), (2.9, SHOP + 2.35, "CORNER WITH MATS", "start", BO), (E1 + 2.6, 3.4, "COURTYARD", "middle", BO), (E1 + 2.3, .62, "cistern", "middle", IT), (E1 + 1.0, 6.5, "stairs up,", "start", IT), (E1 + 1.0, 6.2, "outside", "start", IT), (E1 + 3.9, 5.35, "sacks", "middle", IT), (3.6, S0 - 4.15, "SHIMON, who mends drains", "middle", BO), (4.85, S0 - 3.9, "lid", "middle", IT), (2.0, S0 - 1.55, "his cellar below", "start", IT), (4.15, S0 - .72, "his shutter", "middle", IT), (E2 + .3, -1.35, "side drain, below", "start", IT)): T(X(x), Y(y), s, 13 if st == BO else 12, a, st)
T(X(-1.8), Y(4.4), "neighbor", 12, "middle", IT); T(X(E2 + 1.8), Y(4.4), "neighbor,", 12, "middle", IT); T(X(E2 + 1.8), Y(4.1), "1.9 m lower", 12, "middle", IT); T(X(-3.4), Y(-.4), "to the potter, Elisha, the Upper City", 12, "start", IT); T(X(E2 + 3.4), Y(-3.1), "down to the big street, 110 m, 19 m lower", 12, "end", IT); T(X(E2 - .62), Y(5.6), "low wall, 1.9 m", 12, "middle", IT, INK, -90)
a = math.radians(40); p = (E1 - .8, D - .55); line([p, (p[0] + math.sin(a) * 3.6, p[1] + math.cos(a) * 3.6)], 2, RED, "8 5"); T(X(p[0] + 1.5), Y(p[1] + 2.3), "to the Beis Hamikdash, 300 m", 13.5, "end", BO, RED); star(*p, "R"); T(X(p[0]) - 18, Y(p[1]) + 20, "the spot, on the roof", 12.5, "end", BO, RED)
for x, y, n in ((2.0, 2.75, "1"), (1.9, -.6, "2"), (3.0, S0 - 3.2, "3"), (E1 + 2.4, 2.6, "4"), (5.0, 4.0, "5"), (E1 + 3.4, 1.3, "7"), (E1 + 2.0, 4.4, "9")): star(x, y, n)
line([(-2.6, 10.6), (-2.6, 11.5)], 2.4); T(X(-2.6), Y(11.6), "N", 16, "middle", BO); line([(8.6, 10.7), (10.6, 10.7)], 2); T(X(9.6), Y(10.8), "2 m", 12, "middle")
# the cut
gy = 1350; k = 26; sx = lambda x: 470 + x * k; sy = lambda u: gy - u * k; o.append(f'<g>')
R = lambda x0, u0, x1, u1, f, sw=1.2: o.append(f'<rect x="{sx(x0):.1f}" y="{sy(u1):.1f}" width="{(x1-x0)*k:.1f}" height="{(u1-u0)*k:.1f}" fill="{f}" stroke="{INK}" stroke-width="{sw}"/>')
T(470, 1168, "A cut along the lane: why the light comes down into the courtyard", 15, st=BO)
o.append(f'<polygon points="{sx(-4)},{sy(.6)} {sx(0)},{sy(0)} {sx(E1)},{sy(0)} {sx(E1)},{sy(-.35)} {sx(E2)},{sy(-.35)} {sx(E2)},{sy(-1.9)} {sx(E2+9)},{sy(-3.3)} {sx(E2+9)},{sy(-3.6)} {sx(-4)},{sy(-3.6)}" fill="#cdb98c" stroke="{INK}" stroke-width="1"/>')
R(0, 0, E1, 3.2, "#efe3c4"); R(0, 2.75, E1, 3.2, "#9a7a50"); R(0, 3.2, .3, 4.0, "#d3bd8e"); R(E1 - .3, 3.2, E1, 4.0, "#d3bd8e"); R(E1 - .5, 0, E1, 3.2, "#ffd88f"); R(E2 - .4, -.35, E2, 1.55, "#a98f66"); R(E2, -1.9, E2 + 5, 1.3, "#d3bd8e"); R(1.0, -.45, 1.7, .5, "#8f3a22"); R(E1 + 1.9, -3.0, E1 + 2.8, -.1, "#3f5257")
for d in (0, 1): o.append(f'<line x1="{sx(E2+9.5)}" y1="{sy(2.0+d*1.35+1.0)}" x2="{sx(E1)}" y2="{sy(.75+d*1.7)}" stroke="#d99a2b" stroke-width="2" stroke-dasharray="9 5"/>')
T(sx(E2 + 9.6), sy(3.55), "the glow over", 12, "start", IT); T(sx(E2 + 9.6), sy(3.0), "Har HaBayis", 12, "start", IT); T(sx(3.4), sy(1.2), "shop", 12, "middle", IT); T(sx(E1 + 2.4), sy(.45), "courtyard", 12, "middle", IT); T(sx(E2 + 2.5), sy(-.4), "neighbor", 12, "middle", IT)
T(34, 1168, "Scenes", 15, st=BO)
for i, t in enumerate(("1  bread; up to the roof", "2  nine steps, two Shimons", "3  his table", "4  the light in the courtyard; the roof", "5  the jar behind the oven", "6  the big house, down by the great wall", "7  knocking in the cistern; the drain", "8  the field, elsewhere", "9  the same light; the last bread; the roof")): T(34, 1192 + i * 18, t, 12.5)
o.append("</g></svg>"); open(os.path.join(HERE, "house.svg"), "w").write("\n".join(o))
