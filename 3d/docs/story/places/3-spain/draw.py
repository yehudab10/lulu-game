"""plan.svg, house.svg, section.svg from plan.py's data. Drawn by us; street lines measured against OpenStreetMap (c) contributors, then pulled together."""
import math, os, random
from plan import *
_, _, WIN, SEEN = checks()
random.seed(3)
INK, PAPER = "#3a2c20", "#f3ead6"
COL = dict(K="#c98f63", L="#dcbb90", O="#eadcc0")
F = 'font-family="Georgia, serif"'
def pts(l): return " ".join(f"{x:.2f},{z:.2f}" for x, z in l)
def head(x0, z0, w, h, px): return [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {z0} {w} {h}" width="{px}" height="{px*h/w:.0f}" {F} fill="{INK}"><rect x="{x0}" y="{z0}" width="{w}" height="{h}" fill="{PAPER}"/>']
def text(o, x, z, s, size=2, anchor="start", style="", fill=INK, rot=0):
    o.append(f'<text x="{x:.2f}" y="{z:.2f}" font-size="{size}" text-anchor="{anchor}" fill="{fill}" {style}' + (f' transform="rotate({rot} {x} {z})"' if rot else "") + f'>{s}</text>')

NUM = [("oro", "Oro's house and Mosé's shop"), ("reina", "Reina's house"), ("gil", "Gil's house, by his gate"), ("oven", "The common oven"), ("dyer", "The dyer's house"), ("smith", "The smith's house and forge"),
       ("great", "The great house, after Abraham Seneor's"), ("mudejar", "The painted-ceiling house"), ("syn", "The new great synagogue (outside only)"), ("field", "The Synagogue of the Field (outside only)"),
       ("w2", "Rooms leaned on the wall"), ("sol", "Sol's house"), ("marina", "Doña Marina's house"), ("martin", "San Martín"), ("notary", "The notary's room"), ("tan1", "Tanneries")]
def plan():
    X0, Z0, W, H = -126, -106, 322, 226
    o = head(X0, Z0, W, H, 1932)
    # ground tint by height, contours by marching over a grid
    st = 2
    for z in range(-92, Z0 + H, 4):
        for x in range(X0, 136, 4):
            y = ground(x + 2, z + 2); t = max(0, min(1, (y + 21) / 30))
            c = [int(lerp(a, b, t)) for a, b in zip((186, 188, 140), (243, 234, 214))]
            o.append(f'<rect x="{x}" y="{z}" width="4.05" height="4.05" fill="rgb({c[0]},{c[1]},{c[2]})"/>')
    seg = {}
    G = {(x, z): ground(x, z) for x in range(X0, 137, st) for z in range(-92, Z0 + H + 1, st)}
    for x in range(X0, 135, st):
        for z in range(-92, Z0 + H - 1, st):
            for lv in range(-20, 10, 2):
                p = []
                for (a, b), (c, d) in (((x, z), (x + st, z)), ((x + st, z), (x + st, z + st)), ((x + st, z + st), (x, z + st)), ((x, z + st), (x, z))):
                    u, v = G[a, b] - lv, G[c, d] - lv
                    if (u < 0) != (v < 0): t = u / (u - v); p.append((lerp(a, c, t), lerp(b, d, t)))
                if len(p) == 2 and outside(x, z) > 2: seg.setdefault(lv, []).append(p)
    for lv, ss in seg.items():
        d = "".join(f"M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}" for a, b in ss)
        o.append(f'<path d="{d}" stroke="#8d8a5c" stroke-width="{.35 if lv % 10 == 0 else .16}" fill="none" opacity=".7"/>')
    # field, meadow
    o.append('<ellipse cx="-86" cy="88" rx="26" ry="16" fill="#a8b077" opacity=".55" stroke="#6d7446" stroke-width=".3" stroke-dasharray="1.2 .8"/>')
    for i in range(16):
        x, z = -106 + (i % 8) * 5.4 + (i // 8) * 2.6, 84 + (i // 8) * 7
        o.append(f'<rect x="{x}" y="{z}" width="2.3" height=".9" rx=".4" fill="#8d8a6c" opacity=".7"/>')
    o.append('<path d="M-104 101q3-4 6 0M-84 103.5q3-4 6 0" fill="#55503a"/>')
    o.append('<rect x="-30" y="42.5" width="20" height="11" fill="#cfd39a" stroke="#7d8450" stroke-width=".3"/>')
    for i in range(6): o.append(f'<rect x="{-28.5+i*3.1}" y="{44+(i%2)*4}" width="2.3" height="3.4" fill="#f5efdf" stroke="#b9ad8c" stroke-width=".15"/>')
    # water, roads
    o.append(f'<polyline points="{pts(STREAM)}" fill="none" stroke="#5f8fa3" stroke-width="3.2" stroke-linejoin="round"/><polyline points="{pts(STREAM)}" fill="none" stroke="#a9cbd3" stroke-width="1.8"/>')
    for n, (l, w, *_ ) in LINES.items():
        o.append(f'<polyline points="{pts(l)}" fill="none" stroke="#b59f78" stroke-width="{w+.5}" stroke-linejoin="round" stroke-linecap="round"/>')
    for k in OPEN.values(): o.append(f'<polygon points="{pts(k)}" fill="#fbf5e6" stroke="#b59f78" stroke-width=".25"/>')
    for n, (l, w, *_ ) in LINES.items():
        o.append(f'<polyline points="{pts(l)}" fill="none" stroke="#fbf5e6" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
    for i in range(11): o.append(f'<path d="M36.7 {-4+i*2.1}h2.6" stroke="#b59f78" stroke-width=".25"/>')
    for i in range(9): o.append(f'<path d="M-38.8 {-15+i*2.3}h2.4" stroke="#b59f78" stroke-width=".25"/>')
    o.append('<rect x="-74" y="46.6" width="3.4" height="7.6" fill="#cdb892" stroke="#3a2c20" stroke-width=".3"/>')
    # yards behind houses
    for x0, x1, z0, z1 in ((26, 35.6, -1.8, 12), (16.5, 25.2, -2.6, 12), (5.6, 15.8, -3.6, 12), (-15.4, -8.3, -3.7, 12), (-5, 5, -3.9, 12), (3.5, 14, -26, -24.2), (-57, -49, -34.6, -29)):
        o.append(f'<rect x="{x0}" y="{z0}" width="{x1-x0}" height="{z1-z0}" fill="#e3d9b4" stroke="{INK}" stroke-width=".3"/>')
    o.append(f'<rect x="-14" y="-33" width="28" height="6.4" fill="#c9cf98" stroke="none"/><path d="M-6 -26.3h20" stroke="{INK}" stroke-width=".7"/>')
    text(o, -4.5, -28.6, "the nuns' garden", 2, style='font-style="italic"')
    for l in closing(): o.append(f'<polyline points="{pts(l)}" fill="none" stroke="{INK}" stroke-width=".45"/>')
    # wall
    for w in (WALL, WALL2): o.append(f'<polyline points="{pts(w)}" fill="none" stroke="{INK}" stroke-width="3.1"/><polyline points="{pts(w)}" fill="none" stroke="#a08667" stroke-width="2.3"/>')
    # buildings with roof lines and a little shade
    for b in B:
        P = corners(b)
        o.append(f'<polygon points="{pts([(x+.7, z+.7) for x, z in P])}" fill="#000" opacity=".14"/>')
        o.append(f'<polygon points="{pts(P)}" fill="{COL[b["mark"]]}" stroke="{INK}" stroke-width=".32"/>')
        if b["kind"] not in ("great", "tower"):
            m1 = ((P[0][0] + P[3][0]) / 2, (P[0][1] + P[3][1]) / 2); m2 = ((P[1][0] + P[2][0]) / 2, (P[1][1] + P[2][1]) / 2)
            o.append(f'<path d="M{m1[0]:.2f} {m1[1]:.2f}L{m2[0]:.2f} {m2[1]:.2f}" stroke="{INK}" stroke-width=".18"/>')
    o.append(f'<rect x="50" y="-5" width="9" height="8" fill="#fbf5e6" stroke="{INK}" stroke-width=".3"/><path d="M51.6 -5v6.4h7.4" stroke="{INK}" stroke-width=".2" fill="none"/>')
    o.append(f'<rect x="-33.8" y="-6.4" width="15" height="5.6" fill="#fbf5e6" stroke="{INK}" stroke-width=".35"/>')
    for t in TOWERS: o.append(f'<rect x="{t["x"]-t["r"]}" y="{t["z"]-t["r"]}" width="{2*t["r"]}" height="{2*t["r"]}" transform="rotate(41 {t["x"]} {t["z"]})" fill="#a08667" stroke="{INK}" stroke-width=".4"/>' if t.get("square") else f'<circle cx="{t["x"]}" cy="{t["z"]}" r="{t["r"]}" fill="#a08667" stroke="{INK}" stroke-width=".4"/>')
    for g in GATES:
        o.append(f'<g transform="translate({g["x"]} {g["z"]}) rotate({-g["rot"]})"><rect x="{-g["w"]/2}" y="-1" width="{g["w"]}" height="2" fill="#8a3b22"/><rect x="{-g["open"][0]/2}" y="-1.1" width="{g["open"][0]}" height="2.2" fill="#fbf5e6"/></g>')
    o.append('<circle cx="-18.2" cy="-19.4" r="1.1" fill="#7fb0bf" stroke="#3a2c20" stroke-width=".3"/><circle cx="-28.5" cy="-21.4" r="1.9" fill="#8a9a58" stroke="#56612f" stroke-width=".3"/>')
    # sight lines
    for a, b in (((WIN[0], WIN[2]), (-86, 86)), ((38, -12), (38, 60)), ((-23, -22), (-26.3, -1)), ((106, -26), (116, -64))):
        o.append(f'<path d="M{a[0]} {a[1]}L{b[0]} {b[1]}" stroke="#a8321e" stroke-width=".35" stroke-dasharray="1.4 1" marker-end="url(#a)"/>')
    o.append('<defs><marker id="a" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L6 3L0 6z" fill="#a8321e"/></marker></defs>')
    o.append('<circle cx="-46" cy="68" r="2.4" fill="#8a9a58" stroke="#56612f" stroke-width=".3"/>'); text(o, -43, 71.5, "the ash", 1.8, style='font-style="italic"')
    # numbers
    by = {b["id"]: b for b in B}
    for i, (k, n) in enumerate(NUM):
        x, z = by[k]["x"], by[k]["z"]
        if k == "great": x, z = 62, 3
        o.append(f'<circle cx="{x}" cy="{z}" r="1.9" fill="{INK}"/>'); text(o, x, z + .85, str(i + 1), 2.4, "middle", 'font-weight="bold"', "#fff")
    it = 'font-style="italic"'
    text(o, 29, -12.6, "la calle mayor", 2.0, "middle", it); text(o, 12, 14.4, "the lane under the wall", 1.9, "middle", it)
    text(o, 73, -18.6, "E gate", 2.2, "middle"); text(o, -26.6, -40.4, "N gate, shut", 2.2, "end"); text(o, 92, -9.4, "up to San Martín", 2, "end", it)
    text(o, -65, -7.2, "lane gate", 1.6, "middle"); text(o, 41.6, 29.6, "the Jews' Postern", 2.2, style=it); text(o, -108, -17.5, "GATE OF", 2.2, "middle"); text(o, -108, -14.8, "SAN ANDRÉS", 2.2, "middle")
    text(o, -31, -10, "the square", 1.9, style=it); text(o, 24, 81.5, "the Clamores", 2.4, "middle", it, "#3f6f83", 17); text(o, -20, 57.2, "wool drying", 2, "middle", it)
    text(o, -86, 97, "the burial field, and caves in the rock", 2.3, "middle", it); text(o, -83.5, 51.5, "bridge", 2, "middle", style=it); text(o, -125, 51.5, "the road west", 2.2, style=it); text(o, -57.5, 57.5, "stepping stones", 1.8, style=it)
    text(o, 3, 82, "clean water", 1.8, "middle", it); text(o, 62, 36.5, "the slope, too steep but for goats", 2.2, "middle", it, rot=2); text(o, -64, 1, "", 1.8)
    # legend
    o.append(f'<rect x="139" y="{Z0+14}" width="54" height="{H-20}" fill="{PAPER}" stroke="{INK}" stroke-width=".3"/>')
    text(o, X0 + 4, Z0 + 9.5, "The judería of Segovia, 1492: the piece our story needs", 6, style='font-weight="bold"')
    y = Z0 + 21; text(o, 142, y, "Places", 3.2, style='font-weight="bold"')
    for i, (k, n) in enumerate(NUM): y += 4.6; text(o, 142, y, f"{i+1}", 2.4, style='font-weight="bold"'); text(o, 146, y, n, 2.35)
    y += 9; text(o, 142, y, "How sure we are", 3.2, style='font-weight="bold"')
    for k, n in (("K", "known: a document, or it stands"), ("L", "likely: how such places were"), ("O", "ours: made up for the story")):
        y += 5; o.append(f'<rect x="142" y="{y-2.4}" width="3.4" height="2.8" fill="{COL[k]}" stroke="{INK}" stroke-width=".25"/>'); text(o, 147, y, n, 2.35)
    y += 5; o.append(f'<path d="M142 {y-1}h3.6" stroke="#a8321e" stroke-width=".4" stroke-dasharray="1.2 .8"/>'); text(o, 147, y, "a view that matters", 2.35)
    y += 9
    for l in ("Streets, gates, wall, stream, bridge and", "field follow the real town, pulled together", "to about half its length (290 m of main", "street are 160 here). Contours every 2 m.", "", "The drop from the lane to the stream is", "about 17 m here, 25 to 30 in Segovia.", "", "Not there yet: today's cathedral (1525)."):
        text(o, 142, y, l, 2.15); y += 3.2
    y += 6; o.append(f'<path d="M142 {y}h40M142 {y-1}v2M152 {y-1}v2M162 {y-1}v2M182 {y-1}v2" stroke="{INK}" stroke-width=".4"/>')
    for v in (0, 10, 20, 40): text(o, 142 + v, y + 3.6, f"{v}" + (" m" if v == 40 else ""), 2.3, "middle")
    o.append(f'<g transform="translate(182 {y-13})"><path d="M0 6V-5M-2 -2L0 -6L2 -2" stroke="{INK}" stroke-width=".6" fill="none"/></g>'); text(o, 182, y - 20, "N", 3, "middle")
    text(o, 142, Z0 + H - 11, "Drawn for the game from plan.py. Street lines", 1.8); text(o, 142, Z0 + H - 8.4, "measured against © OpenStreetMap contributors.", 1.8)
    o.append("</svg>"); open("plan.svg", "w").write("\n".join(o))

def house():
    o = head(-5.2, -7.6, 27.2, 15.6, 1880); s = .42
    def floor(ox, fl, title):
        g = [f'<g transform="translate({ox} 0)">']; text(g, -2.9, -5.5, title, .62, style='font-weight="bold"')
        for r in ROOMS:
            if r["fl"] == fl: g.append(f'<rect x="{r["x0"]+s/2}" y="{r["z0"]+s/2}" width="{r["x1"]-r["x0"]-s}" height="{r["z1"]-r["z0"]-s}" fill="#e9d7b2" stroke="{INK}" stroke-width="{s}"/>')
        for x in range(1, 12):
            if fl: g.append(f'<path d="M{-2.38+x*.4:.2f} -3.5V3.5" stroke="#b99d6c" stroke-width=".02"/>')
        for a in DOORS:
            if a["fl"] != fl: continue
            z = a["z"] + (s / 2 if a["z"] < 0 else -s / 2)
            g.append(f'<rect x="{a["x"]-a["w"]/2:.2f}" y="{z-s/2-.02:.2f}" width="{a["w"]}" height="{s+.04}" fill="{"#7fa9b5" if "sill" in a else "#fbf5e6"}"/>')
        col = dict(bed="#c96f4a", hearth="#c4502e", hides="#a5713f", manger="#9a8a72", stairs="#cdb892")
        names = dict(bench="bench", lasts="sack", tools="", hides="hides", manger="donkey", stairs="stair", bed="bed for four", hearth="fire", table="table", chest="chest", shelf="", pegs="", stool1="", stool2="")
        for f in FURN:
            if f["fl"] != fl: continue
            g.append(f'<rect x="{f["x"]-f["w"]/2:.2f}" y="{f["z"]-f["d"]/2:.2f}" width="{f["w"]}" height="{f["d"]}" fill="{col.get(f["id"], "#b98a55")}" stroke="{INK}" stroke-width=".03"' + (' stroke-dasharray=".12 .08" fill-opacity=".5"' if f["id"] == "manger" else "") + '/>')
            if names[f["id"]]: text(g, f["x"], f["z"] + .08, names[f["id"]], .24, "middle")
        if fl == 0:
            for k in range(11): g.append(f'<path d="M-2.35 {-1.9+k*.3:.2f}h.75" stroke="{INK}" stroke-width=".02"/>')
        return g
    def star(g, x, z, n): g.append(f'<circle cx="{x}" cy="{z}" r=".23" fill="#a8321e"/>'); text(g, x, z + .1, n, .3, "middle", 'font-weight="bold"', "#fff")
    it = 'font-style="italic"'
    g = floor(0, 0, "Below: the shop")
    text(g, -2.6, -4.75, "la calle mayor", .36, "start", it); g.append(f'<rect x="1.0" y="-4.75" width="1.4" height=".34" fill="#b98a55" stroke="{INK}" stroke-width=".03"/>'); text(g, 1.7, -4.85, "Vellida's bench", .24, "middle")
    g.append(f'<rect x="1.6" y="5.35" width="1.8" height=".6" fill="#7fb0bf" stroke="{INK}" stroke-width=".06"/>'); text(g, 2.5, 6.25, "trough", .24, "middle"); text(g, 0, 7.0, "the lane under the wall", .36, "middle", it)
    for k in range(3): g.append(f'<rect x="-2.45" y="{4+k*.28}" width="1.1" height=".28" fill="#cdb892" stroke="{INK}" stroke-width=".02"/>')
    text(g, -.4, 3.2, "MOSÉ'S SHOP", .28, "middle", 'font-weight="bold"'); star(g, 2.2, .3, "a"); star(g, -.9, -4.1, "b"); star(g, .9, 5.0, "c"); star(g, -1.9, 5.15, "h"); o += g + ["</g>"]
    g = floor(8.2, 1, "Above: the room")
    g.append(f'<rect x="-2.35" y="3.95" width="1.7" height="1.0" fill="#cdb892" stroke="{INK}" stroke-width=".04"/>'); text(g, -1.5, 5.3, "landing", .24, "middle")
    g.append('<rect x="-2.36" y="-1.9" width=".8" height="2.6" fill="#8a7a5c" stroke="#3a2c20" stroke-width=".03"/>'); text(g, -1.98, -.5, "stair", .24, "middle")
    g.append('<path d="M1.3 4.1L-.1 7.2" stroke="#a8321e" stroke-width=".06" stroke-dasharray=".25 .15"/>'); text(g, .3, 7.0, "to the field", .32, "start", it, "#a8321e")
    text(g, -.6, .4, "THE ROOM", .28, "middle", 'font-weight="bold"'); star(g, 1.2, -1.15, "d"); star(g, 1.3, 3.15, "e"); star(g, -1.05, 3.3, "f"); star(g, 2.45, 1.75, "g"); o += g + ["</g>"]
    y = -5.5; X = 12.4
    text(o, X, y, "What happens where", .62, style='font-weight="bold"')
    for k, t in (("a", "tools and thread on a board; his lasts are in a tied sack"), ("b", "the doorway where she spins (scene 1)"), ("c", "two men under the window at night (scene 6)"), ("d", "the crack in the boards, over his bench (scene 2)"), ("e", "the window: the field by day, the lamp by night (2, 5, 8)"),
                 ("f", "the half door: behind it the coat, and the three ladders (5, 7)"), ("g", "the hearth; it smokes in a north wind"), ("h", "where the two full skins stand in the morning")):
        y += .72; star(o, X + .23, y - .1, k); text(o, X + .75, y, t, .36)
    y += 1.0; text(o, X, y, "Where things can be hidden", .62, style='font-weight="bold"')
    for t in ("under the bench: a brick that isn't mortared in", "in the straw of the bed, in the salt jar, behind the hides", "behind the tool board", "in a sole, in a loaf (the script's own two)"): y += .6; text(o, X + .2, y, "· " + t, .36)
    y += 1.0; text(o, X, y, "Light", .62, style='font-weight="bold"')
    for t in ("The street side looks north: the shop never gets sun.", "Upstairs both openings look south: sun on the boards", "from about nine to three in July, and the moon at night.", "The window is 4.3 m above the shop floor. Over the wall", "it sees the field, and nearly all of the field sees it."): y += .55; text(o, X + .2, y, t, .36)
    y += 1.0; o.append(f'<path d="M{X} {y}h5M{X} {y-.15}v.3M{X+1} {y-.15}v.3M{X+5} {y-.15}v.3" stroke="{INK}" stroke-width=".05"/>'); text(o, X + 5.3, y + .1, "0, 1, 5 m", .36)
    text(o, -4.6, -6.6, "Oro's house", .85, style='font-weight="bold"'); text(o, .4, -6.6, "ours, small, as the sources say: about 34 m² inside on each floor. North is up.", .42, style=it)
    o.append("</svg>"); open("house.svg", "w").write("\n".join(o))

def section():
    """a true cut along the line from Reina's house over Oro's window to the field; u = metres along it"""
    X0 = -34; o = head(X0, -19, 166, 50, 1760); a, b = (WIN[0], WIN[2]), (-86, 86); L = math.hypot(b[0] - a[0], b[1] - a[1]); dx, dz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    P = lambda u: (a[0], a[1] + u) if u < 0 else (a[0] + dx * u, a[1] + dz * u)
    Y = lambda y: -(y + 3.1) + 0
    o.append(f'<rect x="{X0}" y="-19" width="166" height="50" fill="#e9e2cf"/>')
    line = [(u * .5, ground(*P(u * .5))) for u in range(-68, 265)]
    o.append(f'<polygon points="{X0},33 ' + " ".join(f"{u:.1f},{Y(y):.2f}" for u, y in line) + f' 133,33" fill="#b9a67c" stroke="{INK}" stroke-width=".3"/>')
    def hs(u0, u1, base, h, c, ridge=1.7):
        o.append(f'<path d="M{u0} {Y(base)+1}V{Y(base+h)}H{u1}V{Y(base)+1}Z" fill="{c}" stroke="{INK}" stroke-width=".25"/><path d="M{u0-.6} {Y(base+h)+.25}L{(u0+u1)/2} {Y(base+h)-ridge}L{u1+.6} {Y(base+h)+.25}Z" fill="#a85f3c" stroke="{INK}" stroke-width=".25"/>')
    y0 = ground(-53, -18.4); hs(-20.1, -12.2, ground(-53, -26), 5.6, COL["O"]); hs(-8.1, -.2, y0, 5.5, COL["O"])
    o.append(f'<path d="M-8.1 {Y(y0+2.8)}h7.9" stroke="{INK}" stroke-width=".3"/><rect x="-.5" y="{Y(y0+4.7)}" width=".5" height="1.1" fill="#7fa9b5"/>')
    uw = next(u * .1 for u in range(1, 400) if seg_dist(*P(u * .1), FULLWALL)[0] < 1.25); inn = ground(*P(uw - 2)); t = inn + WALLTOP
    o.append(f'<path d="M{uw:.1f} {Y(inn-7)}V{Y(t)}H{uw+2:.1f}V{Y(t+1.1)}h.8V{Y(inn-7)}Z" fill="#a08667" stroke="{INK}" stroke-width=".25"/>')
    ty = ground(*b) + 1.1; o.append(f'<path d="M0 {Y(WIN[1])}L{L:.1f} {Y(ty):.2f}" stroke="#a8321e" stroke-width=".3" stroke-dasharray="1.4 .9"/><circle cx="0" cy="{Y(WIN[1])}" r=".45" fill="#a8321e"/>')
    it = 'font-style="italic"'
    for u, y, s_, an in ((-16, 7.2, "Reina", "middle"), (-3.5, 7.2, "Oro", "middle"), (uw + 1, t + 3, "the wall", "middle"), (4, ground(*P(4)) - 2.4, "lane", "middle"), (45, -9.5, "the slope", "middle"), (71, -16.2, "the Clamores", "middle"), (104, -4.4, "the burial field", "middle")): text(o, u, Y(y), s_, 1.7, an, it)
    text(o, X0 + 2, -14.6, "From Oro's window to the field, cut open", 3, style='font-weight="bold"'); text(o, 22, Y(4.2), "what she sees by day, and what they see from there when the lamp is lit", 1.6, "start", it, "#a8321e")
    o.append(f'<path d="M104 -13h20M104 -13.6v1.2M114 -13.6v1.2M124 -13.6v1.2" stroke="{INK}" stroke-width=".25"/>'); text(o, 104, -14.6, "0, 10, 20 m; heights true", 1.6)
    o.append("</svg>"); open("section.svg", "w").write("\n".join(o))
plan(); house(); section()
