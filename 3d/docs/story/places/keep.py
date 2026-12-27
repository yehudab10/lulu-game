"""keep.svg: one piece from each chapter that lasts (never from Europe)."""
import os
I = "#3a2c20"; o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 300" width="1100" height="300" font-family="Georgia, serif"><rect width="1100" height="300" fill="#f3ead6"/>']
P = lambda d, f, s=I, w=1.4: o.append(f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
def T(x, a, b, c):
    for y, t, z, w in ((246, a, 15, "bold"), (264, b, 11, "normal"), (280, c, 11, "normal")): o.append(f'<text x="{x}" y="{y}" font-size="{z}" font-weight="{w}" text-anchor="middle" fill="{I}">{t}</text>')
# Egypt: half-round linen headscarf, seen from behind on a head, and laid flat
P("M62 104Q58 34 110 32Q162 34 158 104Q160 176 110 186Q60 176 62 104Z", "#ece2c8"); P("M60 92Q110 78 160 92L160 101Q110 88 60 101Z", "#ddd0ad"); P("M104 90L84 142h10L114 92ZM112 90L132 138h-10L106 92Z", "#ddd0ad")
P("M78 118Q84 152 100 172M142 118Q136 152 122 174M110 108v72", "none", "#b9a97f", 1.1); P("M170 170h40q0 34 -20 36q-20 -2 -20 -36z", "#ece2c8", I, 1); P("M170 170l-7 5M210 170l7 5", "none")
T(110, "Egypt: a headscarf", "undyed linen, straight in front,", "half round behind, tied at the nape")
# Jerusalem: hinged bow brooch, side view
P("M276 168Q270 84 330 80Q390 84 386 156", "none", "#6f5a2c", 15); P("M276 168Q270 84 330 80Q390 84 386 156", "none", "#b08f4c", 10); P("M279 152Q276 90 330 85Q382 90 381 148", "none", "#7a622f", 1.3)
P("M386 156L386 170M384 168L268 176", "none", "#8a6d36", 3.6); o.append(f'<circle cx="386" cy="164" r="8" fill="#b08f4c" stroke="{I}" stroke-width="1.4"/><circle cx="386" cy="164" r="2.4" fill="{I}"/><circle cx="262" cy="172" r="6.5" fill="#b08f4c" stroke="{I}" stroke-width="1.4"/>'); P("M266 166h16v13h-16z", "#b08f4c"); P("M306 85q12 -6 26 -6", "none", "#7f9a82", 3)
T(330, "Jerusalem: a clasp", "bronze, 4 to 5 cm, a hinged pin;", "holds a cloak or a scarf")
# Segovia: woven belt, twice around
for y in (92, 116):
    P(f"M470 {y}Q550 {y-22} 630 {y}V{y+17}Q550 {y-5} 470 {y+17}Z", "#8a4b3a"); P(f"M470 {y+2.5}Q550 {y-19.5} 630 {y+2.5}M470 {y+14.5}Q550 {y-7.5} 630 {y+14.5}", "none", "#eadfc4", 2.2)
    P("M474 " + str(y + 8) + "".join(f"l5 {-4 if i%2 else 4}l5 0" for i in range(15)), "none", "#cf9f35", 1.7)
P("M596 86h18v48h-18z", "#7a4032"); P("M598 132L584 200h17L610 132Z", "#8a4b3a"); P("M604 132L616 210h17L616 132Z", "#8a4b3a")
for x, y in ((584, 200), (616, 210)):
    for i in range(4): P(f"M{x+2+i*4.4} {y}v13", "none", "#8a4b3a", 1.8)
T(550, "Segovia: a woven belt", "madder red-brown, cream edge", "twice around, tied at the side")
# Kishinev: knitted jacket, worn, six buttons that don't match
P("M748 40a16 18 0 1 0 44 0a22 18 0 1 0 -44 0", "#c99a74"); P("M746 44Q744 14 770 13T794 44Q789 25 770 26T746 44Z", "#3a2a22"); P("M742 66Q770 58 798 66L812 196Q770 204 728 196Z", "#8d8f94"); P("M742 66L712 150L730 157L752 104M798 66L828 150L810 157L788 104", "#8d8f94")
P("M755 62L770 92L785 62L791 66L776 100V199H764V100L749 66Z", "#a02f35"); P("M712 150l18 7 -3 9 -18 -7zM828 150l-18 7 3 9 18 -7zM728 188q42 9 84 0v9q-42 8 -84 0z", "#a02f35"); P("M737 90V186M745 84V190M753 112V192M787 112V192M795 84V190M803 90V186", "none", "#74767c", 1)
for y, r, c in ((106, 5, "#f3efe6"), (122, 4, "#3d6fa0"), (138, 5.4, "#c9a14a"), (154, 4.6, "#b4703a"), (170, 5, "#4b3527"), (185, 4, "#5f8a5a")): o.append(f'<circle cx="770" cy="{y}" r="{r}" fill="{c}" stroke="{I}" stroke-width="1"/>')
P("M728 197L720 226H820L812 197Q770 205 728 197Z", "#4a4550")
T(770, "Kishinev: a cardigan", "gray wool, dark red edge,", "six buttons, no two alike")
# Brooklyn: coat, worn
P("M968 40a16 18 0 1 0 44 0a22 18 0 1 0 -44 0", "#c99a74"); P("M966 46Q964 14 990 14T1014 46Q1010 26 990 27T966 46Z", "#4a2f22"); P("M958 66Q990 54 1022 66L1052 204Q990 220 928 204Z", "#c8402f"); P("M958 66L930 148L948 156L966 104M1022 66L1050 148L1032 156L1014 104", "#c8402f"); P("M970 62L990 88L1010 62L1022 70L998 104L990 92L982 104L958 70Z", "#b23626"); P("M990 92V212", "none"); P("M974 210v18h10v-16M996 212v16h10v-18", "#e7c9a8")
for y in (112, 138, 164): o.append(f'<circle cx="1000" cy="{y}" r="5.4" fill="#f0e2c4" stroke="{I}"/>')
T(990, "Brooklyn: the coat", "short, wide, tomato red,", "three buttons big as cookies")
o.append("</svg>"); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "keep.svg"), "w").write("\n".join(o))
