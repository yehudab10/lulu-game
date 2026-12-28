"""clothes.svg: the people of the lane, front view, flat, drawn by us from the rules in people.md. A cutting guide, not a character design (that is ci/story-look's). python3 clothes.py; node shot.js clothes 1300 1330"""
import os
INK, o = "#3a2c20", []; SK = {"a": "#a87550", "b": "#b98862", "c": "#8f6243", "d": "#74503a"}; B = 0; HAIR = "#231812"
def P(d, f, sw=1.3, op=1, st=INK): o.append(f'<path d="{d}" fill="{f}" stroke="{st}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" opacity="{op}"/>')
def T(x, y, s, z=11.5, w='font-style="italic"', a="middle", f=INK): o.append(f'<text x="{x}" y="{y}" font-size="{z}" text-anchor="{a}" fill="{f}" {w}>{s}</text>')
def HEAD(x, y, s, z=16): T(x, y, s, z, 'font-weight="bold"', "start")
def tassel(x, y, u): P(f"M{x-.5*u} {y}h{2.2*u}v{5*u}h{-2.2*u}Z", "#efe8d4", 1, 1); P(f"M{x} {y}v{5*u}M{x+1.1*u} {y}v{4.6*u}", "none", 1.6, st="#efe8d4"); P(f"M{x+.55*u} {y}v{5*u}", "none", 1.5, st="#3f5f9a")
def person(x, h, c, sk, hem=.95, stripe=None, hair="short", scarf=None, wrap=None, mantle=None, cloak=None, belt="#7a5a3c", bare=False, apron=False, beard=None, tear=False, soot=False, torn=False):
    u = h / 100; Y = lambda p: B - h + h * p; o.append(f'<g transform="translate({x} 0)">'); S = SK[sk]; arm = "#2b2522" if soot else S
    if cloak: P(f"M{-9*u} {Y(.17)}Q{-23*u} {Y(.22)} {-23*u} {Y(.45)}L{-19*u} {Y(.88)}H{19*u}L{23*u} {Y(.45)}Q{23*u} {Y(.22)} {9*u} {Y(.17)}Z", cloak)
    for s in (-1, 1):
        P(f"M{s*3*u} {Y(.6)}L{s*2.4*u} {Y(.965)}h{s*5*u}L{s*9*u} {Y(.6)}Z", S); P(f"M{s*2*u} {Y(.965)}h{s*6*u}q{s*3*u} {2*u} {s*2*u} {3.4*u}h{-s*8*u}Z", S)
        if not bare: P(f"M{s*1.6*u} {Y(1.0)}h{s*9*u}v{1.3*u}h{-s*9*u}Z", "#6e4a2e", .9); P(f"M{s*2.4*u} {Y(.972)}L{s*8.4*u} {Y(.985)}M{s*8.2*u} {Y(.968)}L{s*2.8*u} {Y(.986)}", "none", 1.7, st="#5a3a22")
        P(f"M{s*15*u} {Y(.36)}L{s*17*u} {Y(.52)}l{-s*1*u} {4*u}h{-s*3.6*u}L{s*11*u} {Y(.36)}Z", arm)
    P(f"M{-5*u} {Y(.17)}L{-19*u} {Y(.235)}L{-20*u} {Y(.43)}L{-10.5*u} {Y(.43)}L{-10*u} {Y(.5)}L{-13.5*u} {Y(hem)}Q0 {Y(hem+.02)} {13.5*u} {Y(hem)}L{10*u} {Y(.5)}L{10.5*u} {Y(.43)}L{20*u} {Y(.43)}L{19*u} {Y(.235)}L{5*u} {Y(.17)}Q0 {Y(.2)} {-5*u} {Y(.17)}Z", c)
    if stripe:
        for s in (-1, 1): P(f"M{s*6.6*u} {Y(.178)}L{s*6.4*u} {Y(.46)}L{s*8.2*u} {Y(hem+.006)}", "none", 2.6, st=stripe)
    if torn: P(f"M{-.6*u} {Y(.187)}L{-1.6*u} {Y(.235)}L{.2*u} {Y(.29)}L{1.4*u} {Y(.23)}L{.9*u} {Y(.187)}Z", "#e9dfc6")
    for k in (-2.5, 3): P(f"M{k*.7*u} {Y(.52)}L{k*1.3*u} {Y(hem-.02)}", "none", .6, .5)
    P(f"M{-10.4*u} {Y(.455)}Q0 {Y(.475)} {10.4*u} {Y(.455)}V{Y(.482)}Q0 {Y(.502)} {-10.4*u} {Y(.482)}Z", belt)
    if apron: P(f"M{-8*u} {Y(.485)}Q0 {Y(.505)} {8*u} {Y(.485)}L{9*u} {Y(.8)}Q0 {Y(.82)} {-9*u} {Y(.8)}Z", "#e6dcc3")
    if hair in ("braids", "braid"):
        for s in ((-1, 1) if hair == "braids" else (1,)): P(f"M{s*6*u} {Y(.1)}Q{s*10*u} {Y(.16)} {s*8.5*u} {Y(.3)}l{-s*2.6*u} 0Q{s*6.5*u} {Y(.18)} {s*4*u} {Y(.12)}Z", HAIR); [P(f"M{s*8.9*u} {Y(.17+i*.035)}l{-s*2.6*u} {1.6*u}", "none", .8, .8, "#6a5040") for i in range(4)]
    P(f"M{-2.6*u} {Y(.13)}h{5.2*u}V{Y(.187)}Q0 {Y(.21)} {-2.6*u} {Y(.187)}Z", S); P(f"M0 {Y(0)}C{8.6*u} {Y(0)} {7.6*u} {Y(.115)} 0 {Y(.155)}C{-7.6*u} {Y(.115)} {-8.6*u} {Y(0)} 0 {Y(0)}Z", S)
    if mantle:      # a man's: over the left shoulder, under the right arm, a tassel at each corner one sees
        P(f"M{3.5*u} {Y(.172)}Q{12*u} {Y(.18)} {20.5*u} {Y(.24)}L{21.5*u} {Y(.7)}L{11*u} {Y(.73)}L{9*u} {Y(.56)}Q{-3*u} {Y(.6)} {-12.5*u} {Y(.5)}L{-11.5*u} {Y(.36)}Q{-2*u} {Y(.36)} {3.5*u} {Y(.172)}Z", mantle)
        for d in ("M{a} {b}Q{c} {e} {f} {g}",): P(f"M{-9*u} {Y(.42)}Q{4*u} {Y(.42)} {10*u} {Y(.2)}M{-8*u} {Y(.49)}Q{8*u} {Y(.5)} {15*u} {Y(.23)}M{16*u} {Y(.3)}L{16.5*u} {Y(.68)}", "none", .8, .55)
        tassel(11.2*u, Y(.728), u); tassel(20.4*u, Y(.702), u)
    if cloak:
        for s in (-1, 1): P(f"M{s*3.5*u} {Y(.172)}Q{s*16*u} {Y(.18)} {s*22*u} {Y(.3)}L{s*19*u} {Y(.88)}L{s*12*u} {Y(.88)}Q{s*15*u} {Y(.4)} 0 {Y(.235)}Z", cloak)
        o.append(f'<circle cx="0" cy="{Y(.24):.1f}" r="{2.1*u:.1f}" fill="#b98a3e" stroke="{INK}" stroke-width="1.3"/>'); P(f"M{-2.6*u} {Y(.24)}h{5.2*u}", "none", 1.4)
    G = {"gray": "#8d8780", "white": "#d8d2c6"}.get(hair, HAIR)
    if beard: P(f"M{-6*u} {Y(.09)}Q0 {Y(.115)} {6*u} {Y(.09)}Q{4.6*u} {Y(beard)} 0 {Y(beard+.01)}Q{-4.6*u} {Y(beard)} {-6*u} {Y(.09)}Z", G, 1, .95)
    if scarf: P(f"M{-7.6*u} {Y(.05)}C{-8.6*u} {Y(-.035)} {8.6*u} {Y(-.035)} {7.6*u} {Y(.05)}Q{11*u} {Y(.14)} {9*u} {Y(.21)}Q{5*u} {Y(.235)} {3.4*u} {Y(.19)}Q{8*u} {Y(.12)} {6*u} {Y(.045)}Q0 {Y(.015)} {-6*u} {Y(.045)}Q{-8*u} {Y(.12)} {-3.4*u} {Y(.19)}Q{-5*u} {Y(.235)} {-9*u} {Y(.21)}Q{-11*u} {Y(.14)} {-7.6*u} {Y(.05)}Z", scarf)
    else: P(f"M{-7.4*u} {Y(.07)}C{-8.6*u} {Y(-.03)} {8.6*u} {Y(-.03)} {7.4*u} {Y(.07)}Q{4*u} {Y(.028)} 0 {Y(.032)}Q{-4*u} {Y(.028)} {-7.4*u} {Y(.07)}Z", G)
    if wrap: P(f"M{-8.4*u} {Y(.052)}C{-9.6*u} {Y(-.05)} {9.6*u} {Y(-.05)} {8.4*u} {Y(.052)}Q0 {Y(.02)} {-8.4*u} {Y(.052)}Z", wrap); P(f"M{-8.4*u} {Y(.03)}Q0 {Y(-.03)} {8*u} {Y(.02)}M{-7*u} {Y(.0)}Q{2*u} {Y(-.02)} {8.4*u} {Y(.045)}", "none", 1, .7)
    for s in (-1, 1): o.append(f'<circle cx="{s*2.7*u:.1f}" cy="{Y(.083):.1f}" r="{.65*u:.1f}" fill="#1c1613"/>')
    o.append("</g>")
def row(items):
    for x, h, kw, n, l in items: person(x, h, **kw); T(x, B + 25, n, 15, 'font-weight="bold"'); [T(x, B + 43 + 14 * i, t) for i, t in enumerate(l)]
MOTHER, SHAP, FATHER, CLOAK = "#6f8a6a", "#c08a4a", "#b9a784", "#7d5a4c"
o.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 1330" width="1300" height="1330" font-family="Georgia, serif"><rect width="1300" height="1330" fill="#f3ead6"/>')
HEAD(28, 44, "Yerushalayim: what the lane wears", 25); T(455, 44, "wool, or linen, never the two together; one cut for everybody", 13, a="start")
HEAD(28, 82, "The good year"); B = 372; P(f"M20 {B+4}H1280", "none", 1, .4)
row([(80, 176, dict(c=SHAP, sk="b", hem=.88, stripe="#8a4a34", hair="braids", bare=True), "Shappira, 8", ("two bands, a sash,", "always flour on it")), (205, 182, dict(c="#7f93a3", sk="a", hem=.88, stripe="#4f5f74", hair="braids"), "Miriam, 9", ("from the Galil;", "braids for hanging down")),
     (345, 244, dict(c=MOTHER, sk="b", stripe="#3f5a48", scarf="#e2d6b8", cloak=CLOAK), "Mother", ("hair always covered;", "THE CLOAK with the clasp")), (500, 270, dict(c=FATHER, sk="a", hem=.72, stripe="#7a4a3a", wrap="#e6dcc3", apron=True, beard=.18, bare=True), "Father", ("below the knee; a cloth", "against the heat, or none")),
     (655, 268, dict(c="#cdbf9f", sk="a", hem=.72, stripe="#7a4a3a", mantle="#e4d8ba", beard=.18, wrap="#e6dcc3"), "Father, for the roof", ("a mantle; tassels at its corners,", "one thread of them blue")), (810, 252, dict(c="#d3c6a4", sk="c", hem=.72, soot=False), "Elazar, 16", ("outgrown it; bareheaded,", "oil up to the elbows")),
     (945, 258, dict(c="#9d9482", sk="c", hem=.72, hair="gray", beard=.17), "Shimon, drains", ("gray, no bands,", "wet at the wrists")), (1080, 262, dict(c="#b4714e", sk="d", hem=.72, stripe="#5a3428", beard=.185), "Shimon, pots", ("red clay to the elbow;", "bareheaded")), (1215, 248, dict(c="#e8dfc8", sk="b", stripe="#7a4f72", scarf="#d9cfe0"), "the maid", ("the queen's house: finer", "cloth, good sandals"))])
HEAD(28, 500, "Nine years later"); T(190, 500, "nothing new: the same clothes, grayer, wider, handed down", 13, a="start"); B = 790; P(f"M20 {B+4}H1280", "none", 1, .4)
row([(95, 244, dict(c="#83917a", sk="b", stripe="#56665a", hair="braid", belt="#6b5a48"), "Shappira, 17", ("Mother's green dress,", "the sash twice around")), (245, 244, dict(c="#83917a", sk="b", stripe="#56665a", scarf="#bfb296", belt="#6b5a48"), "... in the street", ("a cloth over her head,", "drawn forward")),
     (395, 236, dict(c="#b3a88e", sk="b", scarf="#cabd9d", cloak="#75594d", torn=True), "Mother", ("the cloak is too wide now;", "in 9 her dress is torn")), (545, 196, dict(c="#a89a7c", sk="b", hem=.8, stripe="#6e4c40", bare=True), "Yose, 10", ("cut from Father's: its bands", "stand too far apart")),
     (690, 246, dict(c="#8493a0", sk="a", stripe="#56616e", hair="braid"), "Miriam, 18", ("still blue-gray,", "let down twice")), (840, 272, dict(c="#8f856f", sk="c", hem=.7, wrap="#6f665a", beard=.165), "Elazar, 25, night", ("a cloth around his head;", "no party's sign")),
     (990, 272, dict(c="#8f856f", sk="c", hem=.7, beard=.165, soot=True), "Elazar, scene 9", ("no cloth; black", "up to the elbows")), (1140, 252, dict(c="#8c8474", sk="c", hem=.72, hair="white", beard=.2), "Shimon, drains", ("old; the same gray one,", "wet to the knee"))])
HEAD(28, 912, "One cut"); P("M40 935h170v150H40Z", "#cdbf9f")
for x in (92, 152): P(f"M{x} 935V1085", "none", 6, st="#7a4a3a")
P("M108 935h34", "none", 4, st="#f3ead6"); P("M108 935q17 10 34 0", "none", 2); P("M40 1000v85M210 1000v85", "none", 3, st="#8a6a44"); T(125, 1106, "two sheets, sewn at shoulders and sides;"); T(125, 1121, "so wide that it falls to the elbow: no sleeves")
HEAD(270, 912, "The mantle"); P("M290 935h210v150H290Z", "#e4d8ba")
for x, y, a, b in ((304, 949, 1, 1), (486, 949, -1, 1), (304, 1071, 1, -1), (486, 1071, -1, -1)): P(f"M{x} {y+b*26}V{y}H{x+a*26}", "none", 5, st="#7a5a72")
for x in (291, 495): o.append("<g>"); tassel(x, 1085, 4); o.append("</g>")
T(395, 1128, "2.2 x 1.6 m. A corner mark (found so);"); T(395, 1143, "tassels at all four corners, for men")
HEAD(570, 912, "The clasp (it comes home)"); P("M600 1010Q640 935 700 940Q770 945 790 1010L770 1085H620Z", CLOAK); o.append(f'<circle cx="695" cy="1012" r="30" fill="#b98a3e" stroke="{INK}" stroke-width="2"/><circle cx="695" cy="1012" r="17" fill="{CLOAK}" stroke="{INK}" stroke-width="1.5"/>'); P("M660 1022L731 1000", "none", 4.5, st="#7d5a24"); P("M640 1060Q660 1030 672 1022M750 1060Q735 1030 722 1008", "none", 1, .6)
T(695, 1106, "bronze: an open ring and a pin."); T(695, 1121, "4 cm; goes 'click' (4 and 10)")
HEAD(860, 912, "The sandal, on a foot"); P("M880 1050Q880 1062 900 1062H1090Q1112 1060 1108 1046Z", "#6e4a2e"); P("M882 1055H1106M886 1059H1104", "none", .8, .7, "#caa77c"); P("M905 935Q900 1000 892 1030Q886 1048 905 1049H1085Q1108 1047 1100 1032Q1060 1018 1010 1004Q975 990 968 935Z", SK["a"]); P("M1096 1030q-6 6 -3 14M1084 1026q-6 8 -2 18", "none", .9)
P("M900 1046Q905 1010 930 998Q960 988 985 994M930 998Q950 1030 965 1048M985 994Q1040 1010 1078 1046", "none", 6, st="#5a3a22"); T(995, 1086, "three layers of leather, sewn with a thong;"); T(995, 1101, "one long strap through slits by the heel to the toe")
HEAD(1165, 912, "The tear (9)", 16); P("M1165 940H1285L1290 1085H1160Z", "#b3a88e"); P("M1200 940Q1225 960 1250 940", "#e9dfc6", 2); P("M1221 951L1212 985L1224 1018L1238 982L1232 951Z", "#e9dfc6", 1.6); T(1225, 1106, "a hand's breadth;"); T(1225, 1121, "the inner dress under it")
HEAD(28, 1185, "On the roofs, the night after the ninth (scene 9): from behind, the men with their mantles drawn over their heads")
for i, (x, h, c, m) in enumerate(((70, 1, "#6d6457", 1), (112, .94, "#5c564e", 1), (165, .97, "#74685a", 0), (205, .62, "#6a6154", 2), (250, 1.02, "#625a4e", 1), (330, .9, "#6d6457", 0), (372, 1, "#575047", 1), (420, .96, "#6f6557", 1), (470, .6, "#665e52", 2), (505, .92, "#5f584d", 0), (580, 1, "#6d6457", 1), (625, .97, "#5a534a", 1), (700, .95, "#70675a", 0), (742, 1.02, "#625a4e", 1), (790, .98, "#6d6457", 1), (870, .64, "#6a6154", 2), (905, 1, "#5c564e", 1), (950, .93, "#74685a", 0), (1010, 1, "#625a4e", 1), (1060, .97, "#6d6457", 1), (1130, 1, "#5c564e", 1), (1175, .94, "#70675a", 0), (1230, .99, "#625a4e", 1))):
    y = 1300; k = h if m != 2 else h * 1.05; o.append(f'<g transform="translate({x} {y}) scale({k:.2f} {k:.2f})">')
    lean = (i * 7 % 5 - 2) * .9
    for q in (-1, 1): P(f"M{q*2} -26L{q*2.6} -3h{q*5}L{q*8} -26Z", SK["acd"[i % 3]], 1); P(f"M{q*1.6} -3h{q*7.4}v3h{-q*7.4}Z", "#4e3524", 1)
    if m == 2: P("M-11 -62Q0 -68 11 -62L15 -42L10 -40L11 -18H-11L-10 -40L-15 -42Z", c, 1); P("M-10 -42Q0 -39 10 -42", "none", 1.8); P("M-3 -70h6v8h-6Z", SK["a"], 1); P("M0 -84C9 -84 9 -68 0 -67C-9 -68 -9 -84 0 -84Z", HAIR, 1)
    else:
        P("M-12 -70L-14 -20H14L12 -70Z" if m or not i % 2 else "M-12 -70L-15 -5H15L12 -70Z", "#a1937a", 1)      # the tunic below the mantle; a woman's to the ankle
        hd = lean if m else 0
        if not m: P("M-3 -80h6v8h-6Z", SK["a"], 1); P("M0 -97C9.5 -97 9.5 -79 0 -78C-9.5 -79 -9.5 -97 0 -97Z", ("#cfc2a2" if i % 2 else HAIR), 1)
        P(f"M-19 -66Q-16 -73 -7 -76Q{hd} -72 7 -76Q16 -73 19 -66L22 -44L17 -40L18 -29Q2 -23 -15 -31L-16 -42L-22 -45Z", c, 1)
        if m: P(f"M{hd-10} -74C{hd-13} -88 {hd-9} -99 {hd} -99C{hd+9} -99 {hd+13} -88 {hd+10} -74Q{hd} -66 {hd-10} -74Z", c, 1); P(f"M{hd-1} -97Q{hd+3} -84 {hd-2} -71M{hd-9} -76Q{hd-14} -62 -17 -48M{hd+8} -76Q{hd+12} -60 15 -44", "none", .9, .7)
        P("M-9 -66Q-4 -46 13 -34M-14 -60Q-8 -40 3 -28", "none", .8, .6); o.append(f'<path d="M-15 -31v7M18 -29v7" stroke="#efe8d4" stroke-width="1.8"/>')
    o.append("</g>")
P("M20 1300H1280", "none", 1.5); o.append("</svg>"); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "clothes.svg"), "w").write("\n".join(o))
