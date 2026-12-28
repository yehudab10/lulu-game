"""clothes.svg: the people of the row, front view, flat, drawn by us from the rules in 3-people.md. A cutting guide, not a character design (that is ci/story-look's). python3 clothes.py"""
import os
INK, o = "#3a2c20", []; SK = {"a": "#8a5a3c", "b": "#a87550", "c": "#6e452e", "d": "#96654a"}
def P(d, f, sw=1.3, op=1, st=INK): o.append(f'<path d="{d}" fill="{f}" stroke="{st}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" opacity="{op}"/>')
def T(x, y, s, z=11, w="", a="middle", f=INK): o.append(f'<text x="{x}" y="{y}" font-size="{z}" text-anchor="{a}" fill="{f}" {w}>{s}</text>')
B = 372
def person(x, h, c, sk, hem=.95, hair="short", scarf=0, shawl=None, belt="#8a6a44", bare=False, darn=0, cap=None):
    u = h / 100; Y = lambda p: B - h + h * p; o.append(f'<g transform="translate({x} 0)">'); S = SK[sk]
    for s in (-1, 1):
        P(f"M{s*3*u} {Y(.6)}L{s*2.4*u} {Y(.965)}h{s*5*u}L{s*9*u} {Y(.6)}Z", S); P(f"M{s*2*u} {Y(.965)}h{s*6*u}q{s*3*u} {2*u} {s*2*u} {3.6*u}h{-s*8*u}Z", S)
        if not bare: P(f"M{s*1.6*u} {Y(1.0)}h{s*9*u}v{1.2*u}h{-s*9*u}Z", "#b59a5e", .9); P(f"M{s*5*u} {Y(1.0)}L{s*4.6*u} {Y(.975)}L{s*1.9*u} {Y(.968)}M{s*4.6*u} {Y(.975)}L{s*8.6*u} {Y(.968)}", "none", 1.6, st="#8f7440")
        P(f"M{s*15*u} {Y(.36)}L{s*17*u} {Y(.52)}l{-s*1*u} {4*u}h{-s*3.6*u}L{s*11*u} {Y(.36)}Z", S)
    P(f"M{-5*u} {Y(.17)}L{-19*u} {Y(.235)}L{-20*u} {Y(.43)}L{-10.5*u} {Y(.43)}L{-10*u} {Y(.5)}L{-14*u} {Y(hem)}Q0 {Y(hem+.025)} {14*u} {Y(hem)}L{10*u} {Y(.5)}L{10.5*u} {Y(.43)}L{20*u} {Y(.43)}L{19*u} {Y(.235)}L{5*u} {Y(.17)}Q0 {Y(.215)} {-5*u} {Y(.17)}Z", c)
    P(f"M0 {Y(.2)}V{Y(.27)}", "none", 1); 
    for k in (-7, -2.5, 3, 7.5): P(f"M{k*.7*u} {Y(.52)}L{k*1.3*u} {Y(hem-.02)}", "none", .6, .5)
    P(f"M{-10.4*u} {Y(.455)}Q0 {Y(.475)} {10.4*u} {Y(.455)}V{Y(.485)}Q0 {Y(.505)} {-10.4*u} {Y(.485)}Z", belt); P(f"M{2*u} {Y(.49)}l{1*u} {13*u}M{3.4*u} {Y(.49)}l{2*u} {11*u}", "none", 2.6, st=belt)
    if hair == "long": P(f"M{-8*u} {Y(.05)}Q{-10.5*u} {Y(.15)} {-9*u} {Y(.25)}h{18*u}Q{10.5*u} {Y(.15)} {8*u} {Y(.05)}Z", "#1c1613")
    P(f"M{-2.6*u} {Y(.13)}h{5.2*u}V{Y(.19)}Q0 {Y(.215)} {-2.6*u} {Y(.19)}Z", S); P(f"M0 {Y(0)}C{8.6*u} {Y(0)} {7.6*u} {Y(.115)} 0 {Y(.155)}C{-7.6*u} {Y(.115)} {-8.6*u} {Y(0)} 0 {Y(0)}Z", S)
    if shawl: P(f"M{-4.5*u} {Y(.165)}Q{-18*u} {Y(.2)} {-20*u} {Y(.36)}Q{-8*u} {Y(.43)} {6*u} {Y(.4)}Q{17*u} {Y(.33)} {17*u} {Y(.22)}Q{9*u} {Y(.17)} {4.5*u} {Y(.165)}Q{-1*u} {Y(.25)} {-4.5*u} {Y(.165)}Z", shawl); P(f"M{-14*u} {Y(.25)}Q0 {Y(.35)} {12*u} {Y(.23)}M{-16*u} {Y(.31)}Q0 {Y(.4)} {10*u} {Y(.31)}", "none", .7, .6)
    H = {"gray": "#8d8780"}.get(hair, "#1c1613")
    if scarf:
        P(f"M{-7.6*u} {Y(.055)}Q0 {Y(.03)} {7.6*u} {Y(.055)}C{8*u} {Y(-.035)} {-8*u} {Y(-.035)} {-7.6*u} {Y(.055)}Z", "#d9cca9"); P(f"M{-7.6*u} {Y(.055)}Q{-10*u} {Y(.14)} {-8*u} {Y(.2)}L{-5.6*u} {Y(.17)}Q{-7.6*u} {Y(.11)} {-6.6*u} {Y(.05)}ZM{7.6*u} {Y(.055)}Q{10*u} {Y(.14)} {8*u} {Y(.2)}L{5.6*u} {Y(.17)}Q{7.6*u} {Y(.11)} {6.6*u} {Y(.05)}Z", "#d9cca9"); P(f"M{-7.5*u} {Y(.045)}Q0 {Y(.02)} {7.5*u} {Y(.045)}", "none", 2.2, .7, "#b5a47c")
    else: P(f"M{-7.4*u} {Y(.07)}C{-8.6*u} {Y(-.03)} {8.6*u} {Y(-.03)} {7.4*u} {Y(.07)}Q{4*u} {Y(.03)} 0 {Y(.032)}Q{-4*u} {Y(.03)} {-7.4*u} {Y(.07)}Z", H)
    if cap:      # Jewish men and boys: a cap of linen, or a cloth wound round
        if cap != "headband": P(f"M{-8*u} {Y(.052)}C{-9*u} {Y(-.035)} {9*u} {Y(-.035)} {8*u} {Y(.052)}Q0 {Y(.022)} {-8*u} {Y(.052)}Z", "#d9cca9" if cap != "band" else "#cbbd98")
        if cap == "wound": P(f"M{-8.6*u} {Y(.055)}Q{-9.4*u} {Y(.02)} {-7.6*u} {Y(.005)}Q0 {Y(-.02)} {7.6*u} {Y(.012)}Q{9.4*u} {Y(.03)} {8.6*u} {Y(.058)}Q0 {Y(.028)} {-8.6*u} {Y(.055)}Z", "#c4b48c"); P(f"M{-8*u} {Y(.035)}Q0 {Y(.0)} {8.4*u} {Y(.036)}M{-7*u} {Y(.045)}Q{-1*u} {Y(.018)} {6*u} {Y(.008)}", "none", .8, .7); P(f"M{8*u} {Y(.05)}l{2.4*u} {6*u}l{-2.6*u} {.6*u}Z", "#c4b48c")
        if cap == "sewn": P(f"M0 {Y(-.012)}V{Y(.034)}M{-4.6*u} {Y(-.002)}Q{-5*u} {Y(.02)} {-4.6*u} {Y(.04)}M{4.6*u} {Y(-.002)}Q{5*u} {Y(.02)} {4.6*u} {Y(.04)}", "none", .8, .7)
        if cap == "headband": P(f"M{-7.6*u} {Y(.05)}Q0 {Y(.02)} {7.6*u} {Y(.05)}", "none", 5, 1, INK); P(f"M{-7.6*u} {Y(.05)}Q0 {Y(.02)} {7.6*u} {Y(.05)}", "none", 3.2, 1, "#efe6cf"); P(f"M{7.6*u} {Y(.05)}l{2.6*u} {5*u}", "none", 2.4, 1, "#efe6cf")
        if cap == "band": P(f"M{-8*u} {Y(.047)}Q0 {Y(.017)} {8*u} {Y(.047)}", "none", 3, .9, "#8f7a52")
    if hair == "gray": P(f"M{-6*u} {Y(.1)}Q0 {Y(.12)} {6*u} {Y(.1)}Q{4*u} {Y(.175)} 0 {Y(.18)}Q{-4*u} {Y(.175)} {-6*u} {Y(.1)}Z", H, 1, .9)
    for s in (-1, 1): o.append(f'<circle cx="{s*2.7*u:.1f}" cy="{Y(.083):.1f}" r="{.65*u:.1f}" fill="#1c1613"/>')
    if darn: P(f"M{6*u} {Y(.75)}h{4*u}M{6*u} {Y(.758)}h{4*u}M{6*u} {Y(.766)}h{4*u}M{7*u} {Y(.743)}v{3*u}M{8.5*u} {Y(.743)}v{3*u}", "none", 1, st="#8a7a58")
    o.append("</g>")
o.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 700" width="1180" height="700" font-family="Georgia, serif"><rect width="1180" height="700" fill="#f3ead6"/>')
T(28, 44, "Egypt: what the row wears", 25, 'font-weight="bold"', "start"); T(345, 44, "everything is linen, nobody owns two of anything", 13, 'font-style="italic"', "start"); P(f"M20 {B+3}H1160", "none", 1, .4)
for x, h, kw, n, l in ((95, 250, dict(c="#cdbf98", sk="b", scarf=1, darn=1), "Atara", ("ankle-long, a sash,", "sleeves to the elbow")), (250, 272, dict(c="#b9a87e", sk="a", hem=.68), "Uri", ("the same cut, knee-long; a white", "cloth for the chaff and the road")), (405, 246, dict(c="#c2b48f", sk="d", hair="gray", shawl="#a99a7c", bare=True), "Grandpa", ("ankle-long, a shawl;", "barefoot until the last day")), (540, 176, dict(c="#d3c08a", sk="b", hair="long"), "Noa, 6", ("cut down from", "somebody's old dress")), (680, 246, dict(c="#c9bd9d", sk="a", hair="long", shawl="#a3977d"), "Meryt", ("the same dress as Atara's,", "thinner from washing")), (815, 206, dict(c="#bba97c", sk="d", hem=.7, bare=True), "Paser, 10", ("Meryt's son: knee-long,", "barefoot, like all boys")), (950, 248, dict(c="#a8997a", sk="c", scarf=1, bare=True), "a woman, field", ("a cloth against dust", "and sun")), (1090, 262, dict(c="#ad9d78", sk="c", hem=.68, bare=True, cap="headband"), "a neighbor", ("a narrow white band;", "no bare chest, ever"))):
    person(x, h, **kw); T(x, 397, n, 15, 'font-weight="bold"'); [T(x, 415 + 14 * i, t, 11.5, 'font-style="italic"') for i, t in enumerate(l)]
T(28, 478, "One cloth, one fold", 16, 'font-weight="bold"', "start"); P("M40 500h120v150h-120Z", "#e2d6b4"); P("M40 575h120", "none", 1, st="#8a6a44"); P("M92 575h16M100 575v14", "none", 2.2); T(100, 667, "2.6 m, folded at the shoulders", 11)
P("M215 520h120v130h-120Z", "#d9cba4"); P("M263 520q12 9 24 0M275 526v14", "none", 2); P("M217 560v88M333 560v88", "none", 2.4, st="#8a6a44"); T(275, 667, "sides sewn, open for the arms", 11)
T(405, 478, "Atara's scarf (it comes home)", 16, 'font-weight="bold"', "start"); P("M425 520H625Q640 640 525 645Q410 640 425 520Z", "#d9cca9"); P("M395 514L425 520H625L655 514", "none", 5, st="#b5a47c"); P("M560 590h22M560 594h22M560 598h22M565 584v20M572 584v20M579 584v20", "none", 1, st="#8a7a58"); T(525, 667, "straight at the brow, a half circle behind, one darn; 65 x 50 cm", 11)
T(735, 478, "The sandals, thirty years old and new", 16, 'font-weight="bold"', "start"); P("M770 610q-14 -45 0 -78q22 -26 44 0q10 34 -2 78q-20 16 -42 0Z", "#b59a5e")
for k in range(5): P(f"M{777+k*7} {534-(6 if 0<k<4 else 0)}q-5 40 1 {80+(4 if 0<k<4 else 0)}", "none", .8, .6)
P("M779 606q-9 -22 -4 -48q-1 -14 6 -20q5 -6 8 1q3 -5 6 0q4 -3 6 3q4 -1 5 5q4 1 3 8q4 24 -3 50q-14 10 -27 1Z", "#96654a", 1.3); P("M789 541l1 9M796 542l0 8M802 545l-1 7", "none", 1); P("M768 590Q792 562 815 590", "none", 5, st="#8f7440"); P("M792 575L789 543", "none", 3, st="#8f7440"); o.append('<circle cx="788" cy="539" r="7" fill="none" stroke="#a8321e" stroke-width="2"/>'); T(835, 542, "here it breaks: where the toe strap goes", 11.5, "", "start", "#a8321e"); T(835, 557, "through the slit in the sole", 11.5, "", "start", "#a8321e"); T(835, 588, "one strap across the instep, one from it down", 11.5, "", "start"); T(835, 603, "between the toes; grass coils sewn with palm leaf", 11.5, "", "start"); T(735, 645, "Working people go barefoot. Sandals are for the road: on the last day everybody has them on.", 11.5, 'font-style="italic"', "start")
o.append("</svg>"); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "clothes.svg"), "w").write("\n".join(o))
