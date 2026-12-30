"""THE PLAN AND THE TICKETS (chapter 4, Fraidy's closet), drawn from nothing: every line here is a pen going over paper. No font, no picture of anybody else's. It only needs numpy and PIL:
    python plan.py [plan|ticket|ticket37|kugel ...]
  plan.jpg      an old road plan, 1434 x 2048 (0.70 x 1.00 m): ink, a little wash for the water. The red pencil isn't on it: the game draws that. Where the lines run is written into js/features/fivemin/plan.js
  ticket.jpg    a numbered ticket without its number, 320 x 512 (56 x 90 mm)      ticket37.jpg  the back of the last one, in Bubbe's hand, 640 x 1024
  kugel.jpg     the label on her kugel, in the same hand, 512 x 212"""
import math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "../../assets/fivemin"); JS = os.path.join(HERE, "../../js/features/fivemin/plan.js")
rng = np.random.default_rng(37); rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255; step = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))
def noise(w, h, cell, oct=4):
    """clouds, 0 … 1"""
    o, a = np.zeros((h, w)), 0.
    for i in range(oct): c = max(1.5, cell / 2 ** i); g = Image.fromarray((rng.random((int(h / c) + 3, int(w / c) + 3)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC); o += np.asarray(g, float) / 255 * .5 ** i; a += .5 ** i
    o /= a; return np.clip((o - .5) * 1.7 + .5, 0, 1)
def curve(P, n=14):
    """through the points, evenly along it"""
    P = np.asarray(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for a, b, c, d in zip(Q, Q[1:], Q[2:], Q[3:]):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(o + [P[-1:]])
def even(P, d=None, n=None):
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); k = np.linspace(0, s[-1], n or max(2, int(s[-1] / d) + 1)); return np.stack([np.interp(k, s, P[:, 0]), np.interp(k, s, P[:, 1])], 1)

class Sheet:
    """paper w x h; drawn twice as large. ink() is a layer of its own that soaks in at the end"""
    def __init__(s, w, h, base, age=1., k=2):
        s.w, s.h, s.k = w, h, k; W, H = w * k, h * k; s.W, s.H = W, H; c = np.tile(rgb(base), (h, w, 1)); a = noise(w, h, w * .5)[..., None]; b = noise(w, h, w * .05, 3)[..., None]; f = noise(w, h, 3., 2)[..., None]; y, x = np.mgrid[0:h, 0:w]; e = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / w
        c *= 1 - age * (.13 * (a - .35) + .05 * (b - .5) + .035 * (f - .5)) * [.8, 1, 1.35]; e = step(.10, 0, e + (a[..., 0] - .5) * .05)[..., None]; s.p = c * (1 - age * .20 * e * [.6, 1, 1.5]); s.layer = {}
    def on(s, name="ink"):
        if name not in s.layer: i = Image.new("L", (s.W, s.H), 0); s.layer[name] = (i, ImageDraw.Draw(i))
        return s.layer[name][1]
    def line(s, P, r, to="ink", v=255, press=.18, seed=None, ends=.7):
        """a pen: the points in the paper's own pixels, r: how thick, press: how much that goes up and down; thinner where it starts and stops"""
        d, k = s.on(to), s.k; P = even(np.asarray(P, float) * k, max(.8, r * k * .22)); n = len(P); q = rng.random(4) * 6 if seed is None else np.array([seed, seed * 1.7, seed * 2.3, seed * .7]); t = np.arange(n) * max(.8, r * k * .22) / k; w = r * k / 2 * (1 + press * (.6 * np.sin(t * .045 + q[0]) + .4 * np.sin(t * .13 + q[1]))); L = max(3, int(n * .10)); m = np.minimum(np.arange(n), np.arange(n)[::-1]) / L; w = w * (ends + (1 - ends) * np.clip(m, 0, 1))
        for (x, y), z in zip(P, w): d.ellipse((x - z, y - z, x + z, y + z), fill=v)
        return s
    def fill(s, P, to, v=255): s.on(to).polygon([tuple(q) for q in np.asarray(P, float) * s.k], fill=v); return s
    def mask(s, name, blur=0.):
        i = s.layer[name][0]; i = i.filter(ImageFilter.GaussianBlur(blur * s.k)) if blur else i; return np.asarray(i.resize((s.w, s.h), Image.LANCZOS), float)[..., None] / 255
    def soak(s, name, col, k=1., blur=.35, uneven=.30):
        m = s.mask(name, blur); m = np.clip(m * k * (1 - uneven * noise(s.w, s.h, 26, 3)[..., None]), 0, 1); s.p = s.p * (1 - m) + s.p * rgb(col) * m; return s
    def crease(s, a, b, k=1.):
        """where it was folded: a dark line with a light one beside it, worn"""
        y, x = np.mgrid[0:s.h, 0:s.w]; a, b = np.asarray(a, float), np.asarray(b, float); d = (b - a) / np.linalg.norm(b - a); q = (x - a[0]) * -d[1] + (y - a[1]) * d[0] + (noise(s.w, s.h, 60, 2) - .5) * 2.4; w = .5 + noise(s.w, s.h, 40, 3)
        s.p *= (1 + k * w * (-.16 * np.exp(-(q / 1.1) ** 2) + .10 * np.exp(-((q - 2.4) / 1.8) ** 2) - .045 * np.exp(-((q + 9) / 12) ** 2) + .03 * np.exp(-((q - 11) / 12) ** 2)))[..., None]; return s
    def save(s, name, q=84): i = Image.fromarray((np.clip(s.p, 0, 1) * 255 + .5).astype(np.uint8)); f = os.path.join(OUT, name); i.save(f, quality=q, optimize=True, progressive=True, subsampling=1); print(name, i.size, os.path.getsize(f)); return i

# ───────────── writing. A letter: strokes of points (x to the right, y up; 0: the line it stands on) and how wide it is ─────────────
CAPS = {"A": ([[(0, 0), (.36, 1)], [(.36, 1), (.74, 0)], [(.14, .36), (.62, .36)]], .74), "B": ([[(0, 0), (0, 1)], [(0, 1), (.42, .98), (.52, .76), (.38, .55), (0, .54)], [(.30, .54), (.60, .44), (.58, .10), (.34, 0), (0, 0)]], .62), "C": ([[(.66, .82), (.42, 1.), (.12, .82), (0, .48), (.14, .14), (.42, 0), (.68, .16)]], .68), "D": ([[(0, 0), (0, 1)], [(0, 1), (.36, .97), (.66, .70), (.66, .30), (.36, .03), (0, 0)]], .68),
    "E": ([[(.54, 1), (0, 1)], [(0, 1), (0, 0)], [(0, 0), (.56, 0)], [(0, .53), (.44, .53)]], .56), "H": ([[(0, 0), (0, 1)], [(.64, 0), (.64, 1)], [(0, .52), (.64, .52)]], .64), "I": ([[(0, 0), (0, 1)]], .02), "K": ([[(0, 0), (0, 1)], [(.58, 1), (0, .42)], [(.20, .60), (.62, 0)]], .62), "L": ([[(0, 1), (0, 0)], [(0, 0), (.52, 0)]], .52), "M": ([[(0, 0), (.06, 1)], [(.06, 1), (.42, .28)], [(.42, .28), (.78, 1)], [(.78, 1), (.84, 0)]], .84),
    "N": ([[(0, 0), (0, 1)], [(0, 1), (.62, 0)], [(.62, 0), (.62, 1)]], .62), "O": ([[(.36, 1), (.10, .84), (0, .50), (.10, .15), (.37, 0), (.64, .15), (.74, .50), (.64, .85), (.36, 1)]], .74), "P": ([[(0, 0), (0, 1)], [(0, 1), (.42, .98), (.56, .74), (.42, .48), (0, .46)]], .56), "R": ([[(0, 0), (0, 1)], [(0, 1), (.42, .98), (.55, .75), (.40, .52), (0, .50)], [(.28, .50), (.60, 0)]], .60), "S": ([[(.52, .86), (.30, 1), (.05, .84), (.12, .60), (.42, .44), (.52, .20), (.28, 0), (0, .14)]], .54),
    "T": ([[(0, 1), (.66, 1)], [(.33, 1), (.33, 0)]], .66), "U": ([[(0, 1), (0, .30), (.12, .05), (.32, 0), (.52, .05), (.62, .30), (.62, 1)]], .62), "V": ([[(0, 1), (.33, 0)], [(.33, 0), (.66, 1)]], .66), "W": ([[(0, 1), (.22, 0)], [(.22, 0), (.46, .78)], [(.46, .78), (.70, 0)], [(.70, 0), (.94, 1)]], .94), "Y": ([[(0, 1), (.32, .48)], [(.64, 1), (.32, .48)], [(.32, .48), (.32, 0)]], .64), " ": ([], .30)}
# Bubbe's: small letters go into one another (a word is one line), the big ones stand by themselves
SMALL = {"e": ([(0, .15), (.35, .42), (.70, .80), (.52, 1.03), (.24, .78), (.24, .34), (.48, .02), (.78, .10), (.98, .30)], .98), "g": ([(0, .30), (.38, .86), (.74, .94), (.40, 1.04), (.10, .62), (.26, .10), (.60, .28), (.80, .92), (.80, -.10), (.66, -.84), (.32, -.98), (.20, -.66), (.58, -.20), (1.10, .26)], 1.06), "s": ([(0, .20), (.30, .66), (.46, 1.08), (.54, .74), (.68, .36), (.50, .02), (.18, .06), (.12, .22)], .76), "c": ([(0, .20), (.40, .84), (.70, .86), (.44, 1.02), (.14, .62), (.26, .08), (.58, .06), (.86, .30)], .84),
    "o": ([(.62, .92), (.28, .96), (.08, .50), (.32, .02), (.70, .26), (.70, .80), (.46, .98), (.66, .80), (1.0, .86)], .92), "n": ([(.04, .84), (.16, .92), (.18, .50), (.16, .04), (.28, .56), (.56, 1.0), (.76, .74), (.76, .18), (.90, .02), (1.10, .30)], 1.06), "i": ([(.02, .60), (.16, .92), (.16, .32), (.28, .02), (.54, .34)], .50)}
BIG = {"M": ([[(0, 0), (.09, .9), (.18, 1.85)], [(.18, 1.85), (.44, 1.1), (.66, .50)], [(.66, .50), (.94, 1.2), (1.22, 1.92)], [(1.22, 1.92), (1.30, .9), (1.44, .02)]], 1.44), "I": ([[(.14, 1.86), (.10, .9), (.04, 0)]], .16), "R": ([[(.10, 1.80), (.06, .9), (0, 0)], [(-.08, 1.58), (.34, 1.94), (.84, 1.62), (.70, 1.10), (.08, .90)], [(.30, .94), (.60, .42), (1.04, .02)]], 1.0), "E": ([[(.92, 1.68), (.56, 1.92), (.16, 1.66), (.24, 1.20), (.60, 1.00)], [(.60, 1.00), (.10, .80), (.02, .30), (.40, -.02), (1.0, .20)]], .96), "L": ([[(.24, 1.90), (.12, 1.0), (.05, .22), (.18, .0), (.50, .03), (.94, .12)]], .90), "!": ([[(.26, 1.98), (.18, 1.3), (.10, .58)], [(.05, .06), (.06, .02)]], .30),
    "K": ([[(.12, 1.86), (.08, .9), (.02, 0)], [(.92, 1.82), (.48, 1.26), (.10, .92)], [(.22, 1.0), (.56, .52), (1.04, .0)]], 1.0), "U": ([[(.06, 1.82), (.02, .8), (.18, .12), (.54, -.02), (.88, .34), (.98, 1.80)], [(.98, 1.80), (.98, .7), (1.12, .02)]], 1.12), "G": ([[(1.0, 1.54), (.66, 1.92), (.20, 1.54), (.04, .80), (.30, .04), (.80, .10), (1.02, .74)], [(1.14, .78), (.62, .74)]], 1.08),
    "1": ([[(0, 1.26), (.24, 1.62), (.20, .8), (.14, 0)]], .32), "9": ([[(.62, 1.32), (.36, 1.62), (.06, 1.28), (.24, .90), (.62, 1.26)], [(.64, 1.46), (.60, .7), (.42, 0)]], .66), "6": ([[(.62, 1.62), (.22, 1.10), (.04, .46), (.30, .0), (.64, .32), (.42, .74), (.08, .48)]], .66), "2": ([[(.06, 1.26), (.32, 1.62), (.64, 1.28), (.40, .66), (.02, .06), (.40, .10), (.76, .02)]], .72), ",": ([[(.04, .10), (.06, -.10), (-.10, -.42)]], .30)}
def caps(s, text, x, y, h, r, gap=.24, lean=.12, to="ink", mid=False):
    """what a draughtsman letters. (x, y): where it starts, on its line; h: how high"""
    w = sum(CAPS[c][1] + gap for c in text) - gap; x = x - w * h / 2 if mid else x
    for c in text:
        for q in CAPS[c][0]: j = (rng.random((len(q), 2)) - .5) * .035; q = np.asarray(q, float) + j; q = curve(q) if len(q) > 2 else q; s.line(np.stack([x + (q[:, 0] + q[:, 1] * lean) * h, y - q[:, 1] * h], 1), r, to, press=.10, ends=.9)
        x += (CAPS[c][1] + gap) * h
    return x
def hand(s, text, x, y, h, r, up=0., lean=.26, to="pen", gap=.30, wide=1.):
    """Bubbe writes. h: how high a small letter is; up: how the line climbs"""
    d = np.array([math.cos(up), -math.sin(up)]); n = np.array([-math.sin(up), -math.cos(up)]); at = lambda q, o, k=1.: np.array([x, y]) + ((q[:, 0] * wide + q[:, 1] * lean * k + o) * h)[:, None] * d + (q[:, 1] * h)[:, None] * n; o = 0.; word = []
    def end():
        if word: s.line(curve(np.vstack(word), 16), r, to, press=.26, ends=.6); word.clear()
    for c in text:
        w = rng.random(2) - .5
        if c in SMALL: q = np.asarray(SMALL[c][0], float) * [1, 1 + .07 * w[0]] + [0, .05 * w[1]]; q = q[1:] if word else q; word.append(at(q, o)); (c == "i") and s.line(at(np.array([[.20, 1.42], [.25, 1.45], [.27, 1.40]]), o), r * 1.25, to, ends=1); o += SMALL[c][1] * wide
        elif c == " ": end(); o += .60
        else:
            end()
            for q in BIG[c][0]: s.line(curve(at(np.asarray(q, float) * [1, 1 + .05 * w[0]] + [0, .06 * w[1]], o, .8), 16), r * (1.35 if len(q) == 2 else 1), to, press=.26, ends=.75)
            o += (BIG[c][1] + gap) * wide
    end(); return o * h

# ───────────── the road, and the way the pencil goes: 0 … 1 from the top left corner ─────────────
W, H = 1434, 2048
ROAD = [(.335, .150), (.318, .205), (.330, .262), (.362, .318), (.366, .372), (.334, .425), (.312, .480), (.322, .538), (.356, .592), (.368, .648), (.350, .704), (.352, .758), (.386, .808), (.432, .846)]
RED = [(.432, .846), (.500, .872), (.580, .866), (.648, .832), (.690, .778), (.706, .716), (.738, .656), (.780, .596), (.806, .525), (.800, .450), (.768, .386), (.752, .322), (.756, .256), (.736, .188), (.682, .134), (.604, .098), (.516, .080), (.426, .082), (.362, .106), (.335, .150)]
AT = {"lakewood": ROAD[0], "midwood": (.312, .480), "tower": ROAD[-1]}
px = lambda P: np.asarray(P, float) * [W, H]; spread = lambda P, n=24: even(curve(px(P), 30), n=n) / [W, H]
def house(s, x, y, w=30, roof=.8, tall=.7, chim=True, seed=1.):
    h = w * tall; j = lambda: (rng.random(2) - .5) * 1.6; A, B, C, D, T = np.array([x, y]), np.array([x + w, y]), np.array([x + w, y - h]), np.array([x, y - h]), np.array([x + w * .5, y - h - w * .5 * roof]); s.fill([A, B, C, D], "bare"); s.fill([D + [-3, 1], T, C + [3, 1]], "roof")
    for a, b in ((A, B), (B, C), (D, A), (D + [-4, 2], T), (T, C + [4, 2]), (D, C)): s.line([a + j(), b + j()], 2.6, ends=.9)
    s.line([(x + w * .42, y), (x + w * .42, y - h * .55), (x + w * .62, y - h * .55), (x + w * .62, y)], 1.8)
    if chim: s.line([(x + w * .74, y - h - w * .26 * roof), (x + w * .74, y - h - w * .56 * roof)], 4.2, ends=1)
def tree(s, x, y, r=11):
    a = np.linspace(0, 2 * math.pi, 22); q = r * (1 + .16 * np.sin(a * 5 + rng.random() * 6)); s.fill(np.stack([x + np.cos(a) * q, y - r * 1.5 + np.sin(a) * q * 1.12], 1), "green"); s.line(np.stack([x + np.cos(a) * q, y - r * 1.5 + np.sin(a) * q * 1.12], 1), 2.0, ends=1); s.line([(x, y), (x + .5, y - r * .9)], 2.6)
    s.line([(x + r * .15, y - r * .9), (x + r * .55, y - r * 1.5)], 1.4)
def tuft(s, x, y, k=1.):
    for a in (-.45, 0., .5): s.line([(x + a * 7 * k, y), (x + a * 16 * k, y - (13 - abs(a) * 7) * k)], 1.7 * k, "faint")
SHORE = [(.150, -.02), (.128, .055), (.152, .120), (.140, .190), (.172, .262), (.212, .330), (.206, .402), (.160, .462), (.168, .530), (.212, .596), (.222, .668), (.204, .738), (.236, .812), (.310, .880), (.392, .920), (.470, .932), (.540, .922), (.592, .945), (.606, 1.02)]
def plan():
    s = Sheet(W, H, "#ead9b2"); shore = curve(px(SHORE), 26); n = len(shore); t = np.gradient(shore, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; sea = np.stack([-t[:, 1], t[:, 0]], 1); sea *= np.sign((sea @ np.array([-1., .25])).sum())
    # the water: a wash, darker where it dried along the shore; lines that follow it, further and further apart
    s.fill(np.vstack([shore, [(-20, H + 60), (-20, -60)]]), "sea"); m = s.mask("sea", 1.2); near = s.mask("sea", 34); w = m * (.52 + .60 * np.clip((1 - near) * 1.7, 0, 1)) * (.72 + .56 * noise(W, H, 300)[..., None]); s.p = s.p * (1 - w) + s.p * rgb("#7fa9b8") * w
    s.line(shore + (rng.random((n, 2)) - .5) * 1.6, 4.4, press=.3)
    for i, (d, r, v) in enumerate(((10, 2.2, 210), (22, 1.9, 170), (37, 1.7, 132), (56, 1.5, 98), (80, 1.4, 70), (110, 1.3, 46))): q = shore + sea * d; q = np.stack([np.convolve(np.pad(q[:, z], 9, mode="edge"), np.ones(19) / 19, "valid") for z in (0, 1)], 1); s.line(q[:n - (0 if d < 30 else 44 + int(d * .5))], r, "faint", v)
    for x, y in ((.055, .30), (.085, .345), (.050, .56), (.090, .60), (.060, .83), (.130, .875), (.20, .955), (.33, .972)): a = np.linspace(0, 1, 20); [s.line(px(np.stack([x + a * .040 + k * .012, y + k * .006 - .0024 * np.sin(a * 9.4)], 1)), 1.8, "faint", 150) for k in (0, 1)]
    b = px((.082, .455)); s.fill([b + [-24, 0], b + [26, 0], b + [16, 12], b + [-15, 12]], "bare"); s.line([b + [-26, -1], b + [28, -1], b + [16, 13], b + [-15, 13], b + [-26, -1]], 2.4, ends=1); s.line([b + [0, 0], b + [1, -46]], 2.4); s.fill([b + [4, -44], b + [26, -6], b + [4, -6]], "bare"); s.line([b + [4, -44], b + [26, -6], b + [4, -6]], 2.0); s.line([b + [-3, -40], b + [-20, -6], b + [-3, -6]], 2.0)          # (somebody went fishing)
    # the road: two lines of ink, the middle left free, a broken line in it; at the tower a place to turn round
    road = even(curve(px(ROAD), 30), 3.); tr = np.gradient(road, axis=0); tr /= np.linalg.norm(tr, axis=1)[:, None]; o = np.stack([-tr[:, 1], tr[:, 0]], 1); e = road[-1]
    a = np.linspace(0, 2 * math.pi, 60); ring = np.stack([e[0] + np.cos(a) * 31, e[1] + np.sin(a) * 29], 1); s.fill(ring, "bare"); s.fill(np.vstack([road + o * 15, (road - o * 15)[::-1]]), "bare"); out = np.linalg.norm(road - e, axis=1) > 29
    for g in (1, -1): s.line((road + o * 15 * g)[out], 4.8, press=.22, ends=.9)
    k = np.arctan2(*(road[np.argmin(np.abs(np.linalg.norm(road - e, axis=1) - 30))] - e)[::-1]); q = np.linspace(k + .52, k + 2 * math.pi - .52, 50); s.line(np.stack([e[0] + np.cos(q) * 31, e[1] + np.sin(q) * 29], 1), 4.8, ends=.9)
    for i in range(6, len(road) - 14, 13): s.line(road[i:i + 6], 2.6, "faint", 215, ends=1)
    # Lakewood: a small lake, a wood, houses on both sides
    c = px((.232, .150)); q = 1 + .10 * np.sin(a * 3 + 1); lake = np.stack([c[0] + np.cos(a) * 50 * q, c[1] + np.sin(a) * 26 * q], 1); s.fill(lake, "pond"); s.line(lake, 2.8, ends=1); [s.line(np.stack([c[0] + np.linspace(-22, 14, 12) + z * 8, c[1] + z * 9 + 1.5 * np.sin(np.linspace(0, 8, 12))], 1), 1.5, "faint", 190) for z in (-1, 0, 1)]
    for x, y in ((.205, .212), (.228, .205), (.250, .216), (.216, .236), (.241, .242), (.264, .236), (.195, .255), (.226, .266), (.253, .270), (.272, .262)): tree(s, *(px((x, y)) + (rng.random(2) - .5) * 8), 10 + rng.random() * 3)
    for x, y, w, r in ((.362, .148, 33, .9), (.396, .143, 29, .7), (.358, .190, 30, .8), (.270, .196, 28, .9), (.400, .204, 27, 1.), (.372, .236, 30, .8), (.268, .118, 28, .8)): house(s, *px((x, y)), w, r)
    # Midwood: closer together, a row of shops
    for i, w in enumerate((30, 26, 32, 27)): house(s, *px((.358 + i * .026, .462)), w, .7 if i % 2 else 1., .8, i % 2 == 0)
    for x, y, w, r in ((.262, .462, 30, .9), (.236, .488, 27, .7), (.350, .522, 30, .9), (.384, .530, 28, .8), (.268, .512, 29, .9), (.262, .545, 27, .8), (.386, .560, 27, .9)): house(s, *px((x, y)), w, r)
    for x, y in ((.246, .432), (.410, .500), (.300, .566), (.418, .548), (.394, .418)): tree(s, *px((x, y)), 10)
    # along the water: a fence of posts, reeds; and on the other side nothing, for a long way
    P = road + o * np.where((o[:, :1] * -1) > 0, 1, -1) * 36
    for i in range(int(len(P) * .60), int(len(P) * .90), 11): s.line([P[i], P[i] - [0, 13]], 2.6)
    for i in range(90):
        x, y = .44 + rng.random() * .42, .20 + rng.random() * .62
        if (x - .60) ** 2 / .05 + (y - .5) ** 2 / .2 > rng.random() * 1.3 and np.min(np.linalg.norm(px(curve(RED, 10)) - px((x, y)), axis=1)) > 46 and not (.40 < x < .74 and (.13 < y < .20 or .455 < y < .52)): tuft(s, *px((x, y)), .8 + rng.random() * .4)
    for x, y in ((.560, .600), (.600, .330)): tree(s, *px((x, y)), 9)
    # the tower: the smallest thing on it. The ink ends here
    x, y = px((.432, .846)) + [4, 103]; s.fill([(x - 13, y), (x - 8, y - 42), (x + 8, y - 42), (x + 13, y)], "bare"); s.fill([(x - 11.4, y - 14), (x - 9.8, y - 28), (x + 9.8, y - 28), (x + 11.4, y - 14)], "roof"); [s.line(q, 2.6, ends=.9) for q in ([(x - 13, y), (x - 8, y - 42)], [(x + 13, y), (x + 8, y - 42)], [(x - 18, y), (x + 18, y)], [(x - 11, y - 42), (x + 11, y - 42)], [(x - 6, y - 43), (x - 6, y - 56), (x + 6, y - 56), (x + 6, y - 43)], [(x - 9, y - 56), (x, y - 67)], [(x, y - 67), (x + 9, y - 56)])]
    for b in (-1, 1): [s.line([(x + b * 12, y - 50 + z * 3), (x + b * 27, y - 54 + z * 9)], 1.6, "faint", 200) for z in (-1, 0, 1)]
    # what they're called; which way is up; a frame
    caps(s, "LAKEWOOD", *px((.452, .176)), 46, 5.4); caps(s, "MIDWOOD", *px((.482, .496)), 46, 5.4); caps(s, "POINT OY", *px((.482, .908)), 31, 4.0)
    c = px((.100, .118)); s.line([c + [0, 62], c + [0, -52]], 2.8); s.line([c + [-34, 8], c + [34, 8]], 2.2); s.fill([c + [0, -62], c + [-11, -18], c + [0, -28]], "ink"); s.line([c + [0, -62], c + [11, -18], c + [0, -28]], 2.0); caps(s, "N", c[0] - 9, c[1] - 74, 26, 3.4)
    for d, r in ((26, 4.6), (37, 1.9)): [s.line([p, q], r, press=.12, ends=1) for p, q in (((d, d), (W - d, d)), ((W - d, d), (W - d, H - d)), ((W - d, H - d), (d, H - d)), ((d, H - d), (d, d)))]
    # onto the paper
    b = s.mask("bare", .5); s.p = s.p * (1 - b * .62) + rgb("#f3e6c6") * b * .62; s.soak("pond", "#8db4c0", .8, 1.); s.soak("roof", "#c98a68", .85, .8, .5); s.soak("green", "#a9b483", .75, 1.2, .5); s.soak("faint", "#4a4a5a", .72); s.soak("ink", "#2f3142", .97, .4, .26)
    # sixty years in a drawer: rolled up, folded once by somebody who shouldn't have, and a glass of tea
    y, x = np.mgrid[0:H, 0:W]; r = np.hypot((x - .205 * W) * 1.02, y - .628 * H) + (noise(W, H, 90) - .5) * 5; arc = np.arctan2(y - .628 * H, x - .205 * W); s.p *= 1 - ((.15 * np.exp(-((r - 104) / 3.4) ** 2) + .05 * np.exp(-((r - 97) / 9) ** 2)) * (.35 + .65 * step(-.7, .5, np.sin(arc * 1 + 2.2))))[..., None] * [.45, .9, 1.5]
    for i, q in enumerate(np.cumsum([150, 172, 190, 205, 220, 236, 250, 262])): s.p *= (1 - (.035 * np.exp(-((y - q - 5 * np.sin(x / 300 + i)) / 7) ** 2) - .025 * np.exp(-((y - q - 15) / 13) ** 2)))[..., None]
    s.crease((W * .502, -10), (W * .497, H + 10), .9); s.crease((-10, H * .333), (W + 10, H * .335), .9); s.crease((-10, H * .668), (W + 10, H * .665), .9)
    s.save("plan.jpg", 80); lines()
def lines():
    f = lambda P: "[" + ", ".join(f"[{x:.4f}, {y:.4f}]" for x, y in P) + "]"; a, b = spread(ROAD), spread(RED); b[0] = a[-1]; b[-1] = a[0]
    with open(JS, "w") as o: o.write(f"""// features/fivemin/plan.js — WHERE THE LINES RUN on the plan in Fraidy's closet (4.5; assets/fivemin/plan.jpg). Written by 3d/blender/fivemin/plan.py: change it there. 0 … 1 from the top left corner, evenly spread.
/** Down the old road in ink: Lakewood, Midwood, along the water, a tiny tower. There the ink ends. */
export const ROAD = {f(a)};
/** The red pencil (it isn't in the picture): from there, over empty land, one long curve and another, till it comes out behind Lakewood. RED begins where ROAD ends and ends where ROAD begins. */
export const RED = {f(b)};
export const AT = {{ lakewood: [{', '.join('%.4f' % q for q in a[0])}], midwood: [{', '.join('%.4f' % q for q in AT['midwood'])}], tower: [{', '.join('%.4f' % q for q in a[-1])}] }};
""")
def ticket():
    w, h = 320, 512; s = Sheet(w, h, "#f0e3c0", .7, 3); m = 20
    for d, r in ((m, 3.4), (m + 8, 1.4)): P = [(d, d + 34), (w - d, d + 34), (w - d, h - d), (d, h - d), (d, d + 34)]; [s.line([p, q], r, "print", press=.05, ends=1) for p, q in zip(P, P[1:])]
    caps(s, "TAKE A NUMBER", w / 2, 116, 20, 3.2, .20, 0., "print", True); s.line([(56, 136), (w - 56, 136)], 1.6, "print", press=.05, ends=1); s.line([(66, 352), (w - 66, 352)], 2.6, "print", press=.05, ends=1); caps(s, "PLEASE HAVE", w / 2, 404, 20, 3.0, .22, 0., "print", True); caps(s, "A SEAT", w / 2, 438, 20, 3.0, .22, 0., "print", True)
    s.soak("print", "#4a3a34", .88, .35, .35)
    # torn off the one before: a ragged edge, and half a row of holes
    y, x = np.mgrid[0:h, 0:w]; e = 7 + 3.5 * noise(w, h, 9, 3)[0] + 2 * np.sin(np.arange(w) / 23.); s.p *= (1 - .55 * step(1.2, -1.2, y - e[None] + 1.5))[..., None]; s.p *= (1 + .05 * np.exp(-((y - e[None] - 4) / 3) ** 2))[..., None]
    for c in range(20, w, 40): s.p *= (1 - .55 * step(1, -1, np.hypot(x - c, y - 8) - 7))[..., None]
    s.save("ticket.jpg", 82)
def ticket37():
    w, h = 640, 1024; s = Sheet(w, h, "#efe1bd", .8, 2); hand(s, "eggs,", 118, 346, 88, 9.4, .075); hand(s, "onions,", 86, 566, 80, 9.4, .070); hand(s, "MIREL!!", 74, 806, 74, 12.4, .085, .20, gap=.24); q = np.linspace(0, 1, 30); s.line(np.stack([78 + q * 470, 862 - q * 44 + 9 * np.sin(q * 3.1)], 1), 11, "pen", press=.3, ends=.5); s.line(np.stack([128 + q * 372, 896 - q * 36 + 6 * np.sin(q * 3.1 + .4)], 1), 9, "pen", press=.3, ends=.4)
    m = s.mask("pen", 1.4); g = np.gradient(m[..., 0], axis=0)[..., None]; s.p *= 1 + g * .5; s.soak("pen", "#23408f", .96, .5, .12); s.crease((-10, h * .43), (w + 10, h * .415), .55)
    y, x = np.mgrid[0:h, 0:w]; [s.__setattr__("p", s.p * (1 - .75 * step(1.2, -1.2, np.hypot(x - c, y - 46) - 4))[..., None]) for c in (302, 344)]          # (where the staple was)
    s.save("ticket37.jpg", 82)
def kugel():
    w, h = 512, 212; s = Sheet(w, h, "#f3e8c8", .5, 3); hand(s, "KUGEL", 92, 116, 40, 8.6, .030, .18, gap=.26); hand(s, "since", 108, 182, 30, 5.6, .030); hand(s, "1962", 284, 178, 28, 5.6, .030, gap=.16); s.soak("pen", "#23408f", .96, .45, .12); s.save("kugel.jpg", 82)
if __name__ == "__main__":
    for n in sys.argv[1:] or ("plan", "ticket", "ticket37", "kugel"): globals()[n]()
