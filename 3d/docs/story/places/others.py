"""mood-*.svg for the other five chapters: small, flat, ours."""
import os
H = os.path.dirname(os.path.abspath(__file__))
def svg(n, body, bg): open(os.path.join(H, f"mood-{n}.svg"), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300"><rect width="640" height="300" fill="{bg}"/>{body}</svg>')
R = lambda x, y, w, h, f, o=1, e="": f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}" opacity="{o}" {e}/>'
P = lambda d, f, o=1, s="none", w=0: f'<path d="{d}" fill="{f}" opacity="{o}" stroke="{s}" stroke-width="{w}"/>'
C = lambda x, y, r, f, o=1: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" opacity="{o}"/>'
# 1 Egypt: the row at night, a line of light under each door
b = R(0, 0, 640, 170, "#1b2136") + "".join(C((i * 97) % 640, (i * 53) % 120 + 8, .9 + i % 3 * .3, "#d9dcea", .8) for i in range(46)) + C(500, 62, 19, "#efe9cf")
x = 0
for i, (w, h) in enumerate(((92, 84), (78, 72), (96, 90), (84, 76), (90, 86), (76, 70), (124, 88))):
    b += R(x, 200 - h, w, h + 40, "#5a4a42" if i % 2 else "#64534a") + P(f"M{x} {200-h}h{w}v5h{-w}z", "#8b7a68", .8) + R(x + w * .38, 184, 22, 56, "#2a2226") + R(x + w * .38, 237, 22, 3, "#e8a24e") + (R(x + w * .72, 200 - h + 20, 8, 7, "#2a2226")); x += w
b += P("M0 240H640V300H0Z", "#3c332f") + P("M36 262q14 -20 30 0zM60 266q12 -16 26 0z", "#8d7a4c") ; svg("1-egypt", b, "#1b2136")
# 2 Jerusalem: an oven gone cold, a shaft of light, a shut door
b = R(0, 0, 640, 300, "#4b443c") + P("M0 0H640V46H0Z", "#3a342e") + "".join(P(f"M{(i%8)*82+(i//8%2)*40-20} {52+(i//8)*42}h76v36h-76z", "#6b6255", .55) for i in range(48))
b += P("M80 250V170Q80 118 140 118T200 170V250Z", "#7a5e48") + P("M112 250V196Q112 172 140 172T168 196V250Z", "#1c1714") + P("M130 118Q150 60 128 0H170Q186 60 152 118Z", "#2b2521", .7)
b += R(430, 96, 92, 160, "#3b2c20") + R(438, 104, 76, 152, "#5b4330") + R(424, 168, 104, 13, "#2b2019") + P("M330 0h34L300 256H214Z", "#e6d6ad", .23) + P("M0 256H640V300H0Z", "#5c5346") + P("M250 262q24 -26 48 0z", "#8a7a63") + "".join(C(330 + i * 7, 268 + i % 3 * 3, 1.4, "#cdbd95") for i in range(9)); svg("2-jerusalem", b, "#4b443c")
# 4 Kishinev: one courtyard, six doors, one ajar
b = R(0, 0, 640, 70, "#cdd3cf") + P("M0 60L150 34H490L640 60V214H0Z", "#c9b48d") + P("M0 60L150 34V190L0 262Z", "#b6a07a") + P("M640 60L490 34V190L640 262Z", "#a8936f") + P("M150 34H490V26H150ZM0 60L150 34V26L0 50ZM640 60L490 34V26L640 50Z", "#7d4b36") + P("M0 262L150 190H490L640 262V300H0Z", "#9c9280")
for x in (184, 268, 352, 430): b += R(x, 112, 34, 78, "#5d7466" if x != 352 else "#f0cf8a") + R(x + 2, 60, 28, 34, "#6f7f84") + R(x + 15, 60, 2, 34, "#e8e2d2")
b += P("M352 112L370 118V196L352 190Z", "#5d7466") + R(150, 100, 340, 5, "#6b513c") + "".join(R(152 + i * 21, 70, 2, 30, "#6b513c") for i in range(17)) + R(300, 206, 44, 26, "#7a746a") + P("M322 206V176h30", "none", 1, "#3f3a35", 4) + P("M60 90L186 74", "none", 1, "#5a5048", 1) + R(84, 88, 22, 30, "#e9e4d8") + R(116, 84, 18, 26, "#a9b8c4") + R(142, 80, 26, 20, "#e9e4d8"); svg("4-kishinev", b, "#cdd3cf")
# 5 Antwerp: an ordinary stairwell in the morning, three names by the bells
b = R(0, 0, 640, 300, "#b9b39d") + R(0, 170, 640, 130, "#6f8377") + R(0, 166, 640, 6, "#4e5b53") + R(420, 40, 130, 220, "#6a4a35") + R(432, 52, 106, 90, "#d9d4bb") + R(484, 52, 2, 90, "#6a4a35") + R(432, 156, 106, 92, "#5b3e2c") + C(528, 170, 4, "#c8a64f")
for i in range(8): b += P(f"M{i*34} {288-i*24}h{300-i*34}v24h-{300-i*34}z", "#8b6a4c" if i % 2 else "#97755a") + P(f"M{i*34} {288-i*24}h{300-i*34}v4h-{300-i*34}z", "#c1a27e")
b += P("M10 214L278 26", "none", 1, "#4a3222", 7) + "".join(P(f"M{26+i*34} {204-i*24}v62", "none", 1, "#4a3222", 2.4) for i in range(8)) + R(396, 260, 244, 40, "#a3937a") + R(436, 262, 98, 7, "#7d6a50") + R(444, 236, 11, 26, "#e9ecea") + R(447, 229, 5, 8, "#e9ecea") + "".join(R(574, 96 + i * 20, 30, 12, "#efe8d2") + C(612, 102 + i * 20, 3.4, "#c8a64f") for i in range(5)) + P("M430 52L300 300H380L540 52Z", "#fff5d4", .16); svg("5-antwerp", b, "#b9b39d")
# 6 Brooklyn: a kitchen, a table for six, one window with a shade
b = R(0, 0, 640, 300, "#c6c9a6") + R(0, 150, 640, 66, "#dfe0cc") + "".join(R(i * 22, 150, 1, 66, "#b9bca4") for i in range(30)) + R(0, 146, 640, 5, "#7f9a86") + R(250, 28, 130, 112, "#f2efe4") + R(260, 38, 110, 92, "#27344d") + R(260, 38, 110, 40, "#e6d9ac") + R(314, 38, 2, 92, "#f2efe4") + P("M315 78v26", "none", 1, "#efe7cf", 1.3) + C(315, 107, 4, "#d8d2c2") + P("M311 107a4 4 0 0 0 4 4z", "#2c2826")
b += R(40, 60, 92, 160, "#eeebe0") + R(40, 112, 92, 3, "#b9b6a8") + R(120, 74, 4, 26, "#9d9a8e") + R(0, 216, 640, 84, "#8d6f58") + "".join(R(i * 40, 216, 20, 84, "#a78468", .5) for i in range(16)) + P("M190 214H520L560 250H150Z", "#f4f1e6") + P("M150 250H560v9H150Z", "#cfcaba") + "".join(P(f"M{x} {y}a13 4 0 1 0 26 0a13 4 0 1 0 -26 0", "#9fb4bd") for x, y in ((214, 224), (300, 221), (390, 221), (462, 226), (250, 242), (420, 243))) + C(355, 0, 0, "#fff") + P("M340 0h10v6l22 12h-54l22 -12z", "#f3e3a8") + P("M318 18L140 216H570L372 18Z", "#fff2bf", .17); svg("6-brooklyn", b, "#c6c9a6")
