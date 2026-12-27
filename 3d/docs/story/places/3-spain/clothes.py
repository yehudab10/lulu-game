"""clothes.svg: eight people, front view, flat, drawn by us from the rules and pictures listed in sources.md. A cutting guide, not a character design (that is ci/story-look's)."""
INK, PAPER = "#3a2c20", "#f3ead6"; o = []
def P(d, f, sw=1.2, st=INK, op=1): o.append(f'<path d="{d}" fill="{f}" stroke="{st}" stroke-width="{sw}" stroke-linejoin="round" opacity="{op}"/>')
def T(x, y, s, sz=9, w="", a="middle", f=INK): o.append(f'<text x="{x}" y="{y}" font-size="{sz}" text-anchor="{a}" fill="{f}" {w}>{s}</text>')
SK, LINEN = "#c99a74", "#efe6d2"
def figure(x, h, skirt=None, over=None, sleeve="#888", hose=None, hem=.96, wide=30, apron=None, bent=0):
    """h = height in px; feet at y 330"""
    b = 330; u = h / 100; t = b - h
    o.append(f'<g transform="translate({x} 0)">')
    Y = lambda p: t + h * p
    if hose:
        for s in (-1, 1): P(f"M{s*2*u} {Y(.5)}L{s*10*u} {Y(.5)}L{s*8*u} {Y(.95)}L{s*3*u} {Y(.95)}Z", hose)
    for s in (-1, 1): P(f"M{s*2*u} {Y(.95)}h{s*8*u}q{s*4*u} {3*u} {s*4*u} {5*u}h{-s*12*u}Z", "#5b3f2a")
    for s in (-1, 1):   # arms
        P(f"M{s*9*u} {Y(.2)}Q{s*19*u} {Y(.24)} {s*18*u} {Y(.42)}L{s*13*u} {Y(.52)}L{s*9*u} {Y(.49)}L{s*11*u} {Y(.36)}Z", sleeve); P(f"M{s*9*u} {Y(.49)}l{s*4*u} {3*u}l{-s*2*u} {4*u}l{-s*4*u} {-3*u}Z", SK)
    if skirt: P(f"M{-9*u} {Y(.4)}L{9*u} {Y(.4)}Q{wide*.62*u} {Y(.7)} {wide*.6*u} {Y(hem)}Q0 {Y(hem+.03)} {-wide*.6*u} {Y(hem)}Q{-wide*.62*u} {Y(.7)} {-9*u} {Y(.4)}Z", skirt)
    if over: P(f"M{-10*u} {Y(.185)}Q0 {Y(.21)} {10*u} {Y(.185)}L{9.5*u} {Y(.42)}L{-9.5*u} {Y(.42)}Z", over)
    if apron: P(f"M{-7*u} {Y(.41)}L{7*u} {Y(.41)}L{9*u} {Y(.86)}Q0 {Y(.885)} {-9*u} {Y(.86)}Z", apron)
    P(f"M{-3*u} {Y(.13)}h{6*u}v{7*u}h{-6*u}Z", SK); P(f"M0 {Y(0.005)}C{8*u} {Y(0)} {7.5*u} {Y(.11)} 0 {Y(.155)}C{-7.5*u} {Y(.11)} {-8*u} {Y(0)} 0 {Y(.005)}Z", SK)
    for s in (-1, 1): o.append(f'<circle cx="{s*2.6*u}" cy="{Y(.082)}" r="{.6*u}" fill="{INK}"/>')
    return u, Y
def toca(u, Y, c=LINEN, under=True):
    P(f"M{-7.6*u} {Y(.13)}C{-10*u} {Y(-.03)} {10*u} {Y(-.03)} {7.6*u} {Y(.13)}L{6*u} {Y(.12)}C{6*u} {Y(.03)} {-6*u} {Y(.03)} {-6*u} {Y(.12)}Z", c)
    if under: P(f"M{-7.6*u} {Y(.115)}Q{-6*u} {Y(.17)} 0 {Y(.175)}Q{6*u} {Y(.17)} {7.6*u} {Y(.115)}L{9*u} {Y(.215)}Q0 {Y(.25)} {-9*u} {Y(.215)}Z", c)
def cloak(u, Y, c, L=.9):
    for s in (-1, 1): P(f"M{s*1*u} {Y(-.03)}C{s*13*u} {Y(-.03)} {s*9*u} {Y(.13)} {s*13*u} {Y(.2)}Q{s*23*u} {Y(.45)} {s*21*u} {Y(L)}L{s*12*u} {Y(L+.01)}Q{s*13*u} {Y(.45)} {s*7.5*u} {Y(.2)}C{s*7*u} {Y(.1)} {s*7*u} {Y(.02)} 0 {Y(.015)}Z", c)
def end(name, l1, l2, *lines):
    o.append("</g>"); 
def card(x, name, sub, lines):
    T(x, 356, name, 15, 'font-weight="bold"'); T(x, 371, sub, 9.5, 'font-style="italic"')
    for i, l in enumerate(lines): T(x, 388 + i * 12.5, l, 9.6)
X = [105 + i * 190 for i in range(8)]
# Oro
u, Y = figure(X[0], 215, "#8a4b3a", "#8a4b3a", LINEN, wide=34, apron="#cfc2a3"); toca(u, Y, under=False); P(f"M{-7.4*u} {Y(.12)}Q{-9*u} {Y(.24)} {-5*u} {Y(.33)}L{-3.4*u} {Y(.32)}Q{-6*u} {Y(.2)} {-6*u} {Y(.11)}Z", LINEN); P(f"M{-10*u} {Y(.2)}L{-7*u} {Y(.195)}L0 {Y(.3)}L{7*u} {Y(.195)}", "none"); P(f"M{11*u} {Y(.55)}v{17*u}", "none", 1.6); o.append(f'<ellipse cx="{11*u}" cy="{Y(.72)}" rx="{2.6*u}" ry="{1.2*u}" fill="#6b655c" stroke="{INK}"/>'); o.append("</g>")
card(X[0], "Oro, 31", "at home, spring", ["linen shift, seen at arm and neck", "saya in madder red-brown wool,", "sleeves tied on, off in the heat", "apron, undyed; headcloth tied back", "faded at the lap from the wool", "the cloak only for the street"])
u, Y = figure(X[1], 196, "#4f4a55", "#4f4a55", "#4f4a55", wide=36); toca(u, Y); P(f"M{-13*u} {Y(.24)}Q0 {Y(.18)} {13*u} {Y(.24)}L{10*u} {Y(.46)}L{2*u} {Y(.36)}L{-11*u} {Y(.5)}Z", "#8c7f6a"); o.append("</g>")
card(X[1], "Vellida, 66", "every day the same", ["wide saya, washed-out dark gray-violet", "headcloth under the chin: a widow's", "THE SHAWL: brown-gray wool, square,", "1.4 m, a darn in one corner. It must", "be known from behind, from far", "cloth slippers; clogs for the lane"])
u, Y = figure(X[2], 128, "#a8842f", "#a8842f", LINEN, wide=30, hem=.86); P(f"M{-7.5*u} {Y(.1)}C{-9*u} {Y(-.03)} {9*u} {Y(-.03)} {7.5*u} {Y(.1)}L{6*u} {Y(.05)}Q0 {Y(.02)} {-6*u} {Y(.05)}Z", "#3b2a20"); P(f"M{6*u} {Y(.1)}q{5*u} {8*u} {2*u} {17*u}l{-3*u} {0}q{1*u} {-9*u} {-2*u} {-15*u}Z", "#3b2a20")
for s in (-1, 1): P(f"M{s*1.5*u} {Y(.94)}h{s*13*u}q{s*5*u} {4*u} {s*4*u} {7*u}h{-s*17*u}Z", "#7a4a2c")
o.append("</g>")
card(X[2], "Luna, 7", "hair uncovered, one plait", ["a grown woman's saya cut down:", "weld yellow, two let-out hems show", "shift; no apron", "from July 31 THE SHOES: new brown", "leather, two sizes too big, cork in", "the sole; heels lift at every step"])
u, Y = figure(X[3], 222, None, "#6f7a52", LINEN, hose="#5d5248"); P(f"M{-10*u} {Y(.19)}L{10*u} {Y(.19)}L{12*u} {Y(.55)}Q0 {Y(.58)} {-12*u} {Y(.55)}Z", "#6f7a52"); P(f"M{-7*u} {Y(.25)}L{7*u} {Y(.25)}L{10*u} {Y(.64)}Q0 {Y(.67)} {-10*u} {Y(.64)}Z", "#8a5a34"); P(f"M{-6.6*u} {Y(.09)}Q{-6*u} {Y(.2)} 0 {Y(.21)}Q{6*u} {Y(.2)} {6.6*u} {Y(.09)}Q0 {Y(.15)} {-6.6*u} {Y(.09)}Z", "#3b2a20"); P(f"M{-8*u} {Y(.045)}Q0 {Y(-.06)} {8*u} {Y(.045)}Q0 {Y(.02)} {-8*u} {Y(.045)}Z", "#4a3a30"); o.append("</g>")
card(X[3], "Mosé, 36", "at the bench", ["shirt, sleeves up; doublet for the street", "short sayo, moss green, to mid-thigh", "THE LEATHER APRON, neck to knee,", "black with wax where the shoe sits", "beard, cap; footed hose, low shoes", "better shod than dressed"])
u, Y = figure(X[4], 213, "#3f5a78", "#3f5a78", "#3f5a78", wide=35); toca(u, Y, "#f7f2e6"); P(f"M{-7*u} {Y(.4)}L{7*u} {Y(.4)}L{10*u} {Y(.88)}Q0 {Y(.905)} {-10*u} {Y(.88)}Z", "#f4eedf"); o.append("</g>")
card(X[4], "Sol, 28 (Inés up the hill)", "tidier than the rest", ["THE BLUE DRESS: woad, newer cloth,", "sleeves sewn in, not tied", "headcloth ironed, tightly folded", "a clean blouse on a Saturday is the", "thing that could betray her:", "so hers is Friday's, on purpose"])
u, Y = figure(X[5], 220, None, "#9a7b55", "#9a7b55", hose="#8b8171"); P(f"M{-11*u} {Y(.19)}L{11*u} {Y(.19)}L{14*u} {Y(.62)}Q0 {Y(.65)} {-14*u} {Y(.62)}Z", "#9a7b55"); P(f"M{-12*u} {Y(.4)}h{24*u}v{3*u}h{-24*u}Z", "#4a3726"); P(f"M{10*u} {Y(.17)}l{12*u} {4*u}l{-1*u} {26*u}l{-13*u} {-3*u}Z", "#d8c9ab"); o.append("</g>")
card(X[5], "Antón, 50", "village wool man", ["bald, sunburned, a straw hat he forgets", "sayo of undyed brown wool (buriel),", "belted, patched at both elbows", "cloth leggings bound with cord", "rope-soled shoes (alpargatas)", "wool fluff on everything"])
u, Y = figure(X[6], 217, "#e9e1cd", "#e9e1cd", "#e9e1cd", wide=30, hem=.95); cloak(u, Y, "#38322f", .9); P(f"M{-9*u} {Y(.2)}Q0 {Y(.3)} {9*u} {Y(.2)}Q0 {Y(.17)} {-9*u} {Y(.2)}Z", "#38322f"); P(f"M{-6.5*u} {Y(.045)}Q0 {Y(.0)} {6.5*u} {Y(.045)}L{6*u} {Y(.065)}Q0 {Y(.03)} {-6*u} {Y(.065)}Z", "#6d4a2c"); P(f"M0 {Y(.3)}v{16*u}M{-4*u} {Y(.36)}h{8*u}", "none", 3, "#7a5a34"); o.append("</g>")
card(X[6], "Fray Martín, 20", "a Dominican of Santa Cruz", ["white wool habit, gray with dust to", "the knee; black cloak, too warm", "ring of hair, sunburned scalp", "wooden cross on a cord, too big", "sandals, one strap gone; blisters", "nothing grand: a boy in a uniform"])
u, Y = figure(X[7], 214, "#8a4b3a", "#8a4b3a", LINEN, wide=34); toca(u, Y); cloak(u, Y, "#5a4f45", .93); P(f"M{-3*u} {Y(.46)}l{6*u} {-1*u}l{1*u} {4*u}l{-6*u} {1*u}Z", SK); o.append(f'<circle cx="{-12.4*u}" cy="{Y(.225)}" r="{2.5*u}" fill="#b23a2a" stroke="{INK}"/>'); o.append("</g>")
card(X[7], "Oro for the road", "and up the hill in June", ["the cloak, doubled over the head,", "undyed dark wool, held shut by hand", "THE PATCH: red wool, round, sewn on", "the right shoulder (her right)", "skirt pinned up a hand for walking", "bundle on a band across the chest"])
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1540 480" width="1540" height="480" font-family="Georgia, serif"><rect width="1540" height="480" fill="{PAPER}"/><path d="M10 332H1530" stroke="{INK}" stroke-width=".6"/>'] + [f'<text x="20" y="42" font-size="24" font-weight="bold" fill="{INK}">What they wear, and how one knows them from behind</text><text x="20" y="62" font-size="12" font-style="italic" fill="{INK}">Cut and layers only. Their faces and their look are made elsewhere.</text>'] + o + ["</svg>"]
import os; open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "clothes.svg"), "w").write("\n".join(o))
