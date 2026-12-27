"""keep.svg: one piece from each chapter that lasts (never from Europe)."""
import os
I = "#3a2c20"; o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 300" width="1100" height="300" font-family="Georgia, serif"><rect width="1100" height="300" fill="#f3ead6"/>']
P = lambda d, f, s=I, w=1.4: o.append(f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
def T(x, a, b, c):
    for y, t, z, w in ((246, a, 15, "bold"), (264, b, 11, "normal"), (280, c, 11, "normal")): o.append(f'<text x="{x}" y="{y}" font-size="{z}" font-weight="{w}" text-anchor="middle" fill="{I}">{t}</text>')
# Egypt: linen sash, tied
P("M30 92Q110 66 190 92L186 122Q110 98 34 122Z", "#ece2c8"); P("M34 116Q110 92 186 116M33 111Q110 87 187 111", "none", "#4f7296", 2.2); P("M100 82h22v34h-22z", "#e0d4b5"); P("M102 114L84 196h24L118 114Z", "#ece2c8"); P("M112 114L124 206h24L122 114Z", "#ece2c8")
for x, y in ((84, 196), (124, 206)):
    for i in range(6): P(f"M{x+2+i*4} {y}v12", "none", "#b9a97f", 1.3)
T(110, "Egypt: a linen sash", "undyed, two blue lines", "waist or hair")
# Jerusalem: bronze bow brooch
P("M270 170Q276 84 330 82Q384 84 388 150", "none", "#6f5a2c", 13); P("M270 170Q276 84 330 82Q384 84 388 150", "none", "#a98a48", 8); P("M264 176H392", "none", "#8a6d36", 3.4); o.append(f'<circle cx="388" cy="162" r="13" fill="none" stroke="#8a6d36" stroke-width="5"/><circle cx="388" cy="162" r="5" fill="#a98a48"/>'); P("M262 168h16v14h-16z", "#a98a48"); P("M300 92q14 -7 30 -7", "none", "#7f9a82", 3)
T(330, "Jerusalem: a clasp", "bronze, as long as a thumb", "holds a cloak or a scarf")
# Segovia: woven belt, twice around
for y in (92, 116):
    P(f"M470 {y}Q550 {y-22} 630 {y}V{y+17}Q550 {y-5} 470 {y+17}Z", "#8a4b3a"); P(f"M470 {y+2.5}Q550 {y-19.5} 630 {y+2.5}M470 {y+14.5}Q550 {y-7.5} 630 {y+14.5}", "none", "#eadfc4", 2.2)
    P("M474 " + str(y + 8) + "".join(f"l5 {-4 if i%2 else 4}l5 0" for i in range(15)), "none", "#cf9f35", 1.7)
P("M596 86h18v48h-18z", "#7a4032"); P("M598 132L584 200h17L610 132Z", "#8a4b3a"); P("M604 132L616 210h17L616 132Z", "#8a4b3a")
for x, y in ((584, 200), (616, 210)):
    for i in range(4): P(f"M{x+2+i*4.4} {y}v13", "none", "#8a4b3a", 1.8)
T(550, "Segovia: a woven belt", "madder red-brown, cream edge", "twice around, tied at the side")
# Kishinev: kerchief
P("M690 78H850L770 206Z", "#25212a")
for i in range(17): x = 690 + i * 5; y = 78 + i * 8; P(f"M{x} {y}l-5 11M{850-i*5} {y}l5 11", "none", "#25212a", 1.3)
for x, y, r in ((734, 102, 13), (806, 102, 13), (770, 132, 17), (770, 96, 9)):
    for a, b in ((-r, 4), (r, 4), (0, r)): P(f"M{x} {y}q{a} {b-r*.4} {a*1.3} {b}q{-a*.4} {r*.35} {-a*1.3} {-b}z", "#5f7f4d", "#5f7f4d", .6)
    o.append(f'<circle cx="{x}" cy="{y}" r="{r*.72}" fill="#b8323a"/><circle cx="{x}" cy="{y}" r="{r*.44}" fill="#d9707a"/><circle cx="{x}" cy="{y}" r="{r*.18}" fill="#f0b9b4"/>')
o.append('<circle cx="770" cy="190" r="5" fill="#f1ece2" stroke="#8f887b"/>')
T(770, "Kishinev: a kerchief", "black wool, roses, a fringe,", "one mother-of-pearl button")
# Brooklyn: coat, worn
P("M968 40a16 18 0 1 0 44 0a22 18 0 1 0 -44 0", "#c99a74"); P("M966 46Q964 14 990 14T1014 46Q1010 26 990 27T966 46Z", "#4a2f22"); P("M958 66Q990 54 1022 66L1052 204Q990 220 928 204Z", "#c8402f"); P("M958 66L930 148L948 156L966 104M1022 66L1050 148L1032 156L1014 104", "#c8402f"); P("M970 62L990 88L1010 62L1022 70L998 104L990 92L982 104L958 70Z", "#b23626"); P("M990 92V212", "none"); P("M974 210v18h10v-16M996 212v16h10v-18", "#e7c9a8")
for y in (112, 138, 164): o.append(f'<circle cx="1000" cy="{y}" r="5.4" fill="#f0e2c4" stroke="{I}"/>')
T(990, "Brooklyn: the coat", "short, wide, tomato red,", "three buttons big as cookies")
o.append("</svg>"); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "keep.svg"), "w").write("\n".join(o))
