"""Lulu's own sheet (1024 x 1024): every cloth she can wear, her face, her hair. Each cloth is drawn as a HEIGHT (stitches, folds, quilting) and lit once from
above, so it reads as knit or pleats without a normal map. RGB = the painting, ALPHA = how much it takes the piece's own colour (the eyes and
the mouth: how much they cover the skin).   python3 3d/blender/lulu/lulupaint.py   -> 3d/assets/lulu/lulu.webp   (--png out.png: to look at)"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "artblock"))
from paint import noise
S = 1024
# name: (x, y, w, h). A garment's cell is HALF of it, front in the middle of her to the middle of her back (both halves share it).
CELL = {
    "cotton": (0, 0, 192, 192), "knit": (192, 0, 192, 192), "silk": (384, 0, 192, 192), "pleat": (576, 0, 192, 192), "satin": (768, 0, 192, 192), "tights": (960, 0, 64, 192),
    "rib": (0, 192, 192, 192), "wool": (192, 192, 192, 192), "velour": (384, 192, 192, 192), "quilt": (576, 192, 192, 192), "leather": (768, 192, 192, 192),
    "shine": (960, 192, 64, 64), "plain": (960, 256, 64, 64), "sole": (960, 320, 64, 64),
    "hair": (0, 384, 512, 160), "head": (512, 384, 512, 256), "skin": (0, 544, 128, 96), "sneaker": (128, 544, 192, 96), "shoe": (320, 544, 192, 96),
    "eyes": (0, 640, 200, 112), "mouth": (0, 752, 96, 80),
    "bowling": (0, 832, 192, 192), "denim": (192, 832, 192, 192), "shawl": (384, 832, 192, 192), "crepe": (576, 832, 96, 192), "floral": (672, 832, 96, 192), "plaid": (768, 832, 96, 96), "sequin": (864, 832, 96, 96), "print": (768, 928, 96, 96), "print2": (864, 928, 96, 96),
    "none": (1002, 642, 20, 108), "label": (960, 832, 64, 96), "neon": (960, 928, 64, 96), "cards": (960, 752, 64, 80),
}
EYES, MOUTHS = 5, 10


def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def grid(w, h):
    return np.meshgrid(np.arange(w) + .5, np.arange(h) + .5)


def blur(a, r):
    k = np.exp(-.5 * (np.arange(-int(3 * r) - 1, int(3 * r) + 2) / r) ** 2); k /= k.sum(); p = len(k) // 2
    a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, p, mode="edge"), k, "valid"), 1, a)
    return np.apply_along_axis(lambda v: np.convolve(np.pad(v, p, mode="edge"), k, "valid"), 0, a)


def lit(h, base=.90, slope=.5, cave=.5, r=5):
    """a height -> its painted light: brighter where it faces up and to the front, darker in its hollows"""
    gy, gx = np.gradient(h); s = base + slope * np.clip(gy * 1.0 + gx * .35, -.35, .35) + cave * np.clip(h - blur(h, r), -.4, .25)
    return np.clip(s, .25, 1.12)


def grey(v, warm=.0):
    v = np.clip(v, 0, 1)[..., None]
    return v * np.array([1, 1 - warm * .5, 1 - warm]) ** (1 - v)


def cotton(w, h):
    X, Y = grid(w, h); f = noise(w, h, 5, 3, 11, 3); g = noise(w, h, 9, 2, 12, 2); H = 2.2 * f + 1.0 * g
    v = lit(H * 1.5, .92, .55, .10, 9) * (1 + .012 * np.sin(X * 2.1) * np.sin(Y * 2.1)); v *= 1.02 - .10 * sm(.45, 1, Y / h)
    return grey(v), np.ones((h, w))


def crepe(w, h):
    X, Y = grid(w, h); v = lit(noise(w, h, 3, 2, 21, 2) * 2.5, .90, .4, .1, 10) + .035 * (noise(w, h, 90, 90, 22, 1) - .5)
    return grey(v), np.ones((h, w))


def knit(w, h):
    """cables: a big one down the front and the back, a small one between them, moss stitch in the gaps"""
    X, Y = grid(w, h); H = .20 * np.sin(X * math.pi / 3) * np.sin(Y * math.pi / 3)
    def cable(cx, r, turn, amp):
        nonlocal H
        t = Y / turn * 2 * math.pi
        for k in (0, 1):
            c = cx + math.copysign(1, .5 - k) * amp * np.sin(t); over = .55 + .45 * math.copysign(1, .5 - k) * np.cos(t); d = (X - c) / r
            a = np.where(np.abs(d) < 1, np.sqrt(np.clip(1 - d * d, 0, 1)) * (1.7 + 1.1 * over), 0); st = .16 * np.sin((Y + np.abs(X - c) * .9) * math.pi / 2.6); H = np.maximum(H, np.where(a > 0, a + st * (a > .3), 0))
        for e in (-1, 1):
            q = np.abs(X - cx - e * (amp + r + 7)); H = np.where(q < 5, -.9 * (1 - (q / 5) ** 2), H); q = np.abs(X - cx - e * (amp + r + 13)); H = np.where(q < 3.2, .9 * np.sqrt(np.clip(1 - (q / 3.2) ** 2, 0, 1)) + .12 * np.sin(Y * math.pi / 2.6), H)
    def diamond(cx, r, turn, amp):          # (two ropes that part and meet: the same from both sides of her middle)
        nonlocal H
        c = 5 + amp * (.5 - .5 * np.cos(Y / turn * 2 * math.pi)); d = (np.abs(X - cx) - c) / r; a = np.where(np.abs(d) < 1, np.sqrt(np.clip(1 - d * d, 0, 1)) * 2.4, 0); H = np.where(a > 0, np.maximum(H, a + .16 * np.sin((Y + np.abs(X - cx) * .9) * math.pi / 2.6)), H)
    cable(62, 6.5, 27, 6.5); cable(134, 6.5, 27, 6.5); diamond(0, 5.5, 48, 26); diamond(192, 5.5, 48, 26); diamond(98, 4, 24, 8)
    return grey(lit(H, .84, .38, .30, 5), .10), np.ones((h, w))


def rib(w, h):
    X, Y = grid(w, h); p = 6.0; d = ((X + p / 2) % p) / p - .5; H = 1.25 * np.sqrt(np.clip(1 - (2.1 * d) ** 2, 0, 1)) + .14 * np.sin((Y + np.abs(d) * 5) * math.pi / 2.2) + 2.5 * noise(w, h, 4, 3, 31, 2)
    return grey(lit(H, .88, .34, .32, 4), .06), np.ones((h, w))


def cashmere(w, h):
    X, Y = grid(w, h); H = 3 * noise(w, h, 4, 4, 41, 2) + .10 * np.sin((X + Y) * 1.05); v = lit(H, .92, .45, .12, 9) + .06 * (noise(w, h, 60, 60, 42, 2) - .5)
    fr = sm(172, 176, Y); st = .5 + .5 * np.sin(X * math.pi / 3.2); v = v * (1 - fr) + fr * (.62 + .38 * st)
    return grey(v, .05), np.ones((h, w))


def silk(w, h):
    X, Y = grid(w, h); n = noise(w, h, 4, 2, 51, 2); q = np.sin((X * .055 + Y * .030) + 5.0 * n) * .5 + .5; q2 = np.sin((X * .10 - Y * .022) + 6.0 * noise(w, h, 3, 3, 52, 2)) * .5 + .5
    v = .80 + .20 * q ** 2.2 + .08 * q2 ** 3; return grey(v), np.ones((h, w))


def satin(w, h):
    """a bias cut: long soft flutes that open toward the hem, each with its light"""
    X, Y = grid(w, h); u, t = X / w, Y / h; ph = 2 * math.pi * 5 * u + 1.2 * np.sin(2.2 * t + 3 * u) + 1.1 * (noise(w, h, 3, 2, 61, 2) - .5); f = .5 + .5 * np.cos(ph); k = .25 + .75 * t
    v = .86 - .40 * k * (1 - f) ** 1.6 + .20 * k * f ** 7; return grey(v), np.ones((h, w))


def pleat(w, h):
    """knife pleats: 11 a half (pieces.py folds the mesh at the same places)"""
    X, Y = grid(w, h); t = Y / h; d = (X / w * 11) % 1; k = .35 + .65 * sm(.02, .5, t); v = .93 - k * .46 * sm(.30, .0, d) + k * .10 * np.exp(-((d - .93) / .05) ** 2)
    v -= .10 * sm(.955, .965, t) * sm(.985, .975, t); v *= .97 + .06 * noise(w, h, 22, 2, 71, 2); return grey(v), np.ones((h, w))


def wool(w, h):
    X, Y = grid(w, h); n = noise(w, h, 100, 100, 81, 1); tw = .5 + .5 * np.sin((X + Y) * 1.25); v = .86 + .05 * tw + .11 * (n - .5); v = v * (.95 + .10 * noise(w, h, 4, 3, 82, 2)); fl = noise(w, h, 128, 128, 83, 1); v += .10 * sm(.80, .95, fl) - .07 * sm(.20, .05, fl)
    return grey(v, .04), np.ones((h, w))


def velour(w, h):          # a short nap, brushed downward: fine streaks, no patches (its sheen is the shader's)
    X, Y = grid(w, h); n = noise(w, h, 46, 7, 91, 2); f = noise(w, h, 120, 60, 92, 1); q = .5 + .5 * np.sin(X / w * 2 * math.pi * 6 + .5 * np.sin(Y / 40)); v = .84 + .07 * (n - .5) + .06 * (f - .5) + .07 * (q - .5); return grey(v, .10), np.ones((h, w))


def quilt(w, h):
    """down, between two seams of a puffer (one row is a third of the cell): small pulls running away from the stitching"""
    X, Y = grid(w, h); d = (Y / 64) % 1; e = np.minimum(d, 1 - d) * 2; pull = noise(w, h, 40, 6, 101, 2); H = 3.6 * np.sqrt(np.clip(1 - (1 - e) ** 2.2, 0, 1)) + 2.6 * (pull - .5) * (1 - e) ** 1.2 + 1.2 * noise(w, h, 9, 9, 102, 2)
    v = lit(H, .90, .42, .10, 6) - .30 * sm(.10, .0, e); return grey(v), np.ones((h, w))


def leather(w, h):
    X, Y = grid(w, h); g = noise(w, h, 70, 70, 111, 2); v = .90 + .10 * (g - .5) + .10 * (noise(w, h, 5, 5, 112, 2) - .5); e = np.minimum(np.minimum(X, w - X), np.minimum(Y, h - Y)); st = np.exp(-((e - 9) / 1.3) ** 2) * (np.sin((X + Y) * .75) > -.2)
    v = v * (1 - .10 * np.exp(-(e / 5) ** 2)) - .20 * np.exp(-((e - 9) / 2.6) ** 2) * .5; a = 1 - .75 * st; c = grey(v, .06); c = c * (1 - st[..., None] * .8) + np.array([.95, .88, .74]) * st[..., None] * .8; return c, a


def tights(w, h):
    X, Y = grid(w, h); v = .93 + .05 * np.sin(X * 2.2) * np.sin(Y * 2.2) + .04 * np.exp(-((X - 20) / 9) ** 2); return grey(v), np.ones((h, w))


def shine(w, h):          # gold, pearls, buttons: a little sky above, a dark line, a warm floor
    X, Y = grid(w, h); t = Y / h; v = .97 - .30 * sm(.40, .56, t) + .22 * sm(.60, .86, t); return grey(v, .12), np.ones((h, w))


def plain(w, h): return grey(np.full((h, w), .95)), np.ones((h, w))


def sole(w, h):
    X, Y = grid(w, h); v = .92 - .25 * (np.sin(X * math.pi / 4) > .3) * (Y > h * .55) - .10 * sm(h * .5, h * .45, np.abs(Y - h * .5)); return grey(v, .05), np.ones((h, w))


def skin(w, h): X, Y = grid(w, h); return grey(.975 - .05 * sm(.5, 1, Y / h), .30), np.ones((h, w))


def hair(w, h):
    X, Y = grid(w, h); n = noise(w, h, 70, 1, 121, 3); m = noise(w, h, 22, 2, 122, 2); v = .72 + .34 * n + .20 * (m - .5); t = Y / h; band = np.exp(-((t - .26 - .035 * np.sin(X / w * 2 * math.pi * 6)) / .075) ** 2); b2 = np.exp(-((t - .62 - .03 * np.sin(X / w * 2 * math.pi * 4 + 1)) / .07) ** 2)
    v = v * (1 + .38 * band * (.6 + .8 * n) + .16 * b2) * (1.04 - .24 * t); return grey(v, .16), np.ones((h, w))


def head(w, h):          # u = across (the face takes most of it: pieces.py > face_u), v = down
    X, Y = grid(w, h); rgb = np.ones((h, w, 3)) * .985; u, t = X / w, Y / h
    def spot(cu, cv, ru, rv, c, k, soft=.1):
        nonlocal rgb
        d = np.hypot((u - cu) / ru, (t - cv) / rv); a = (sm(1.0, soft, d) * k)[..., None]; rgb = rgb * (1 - a) + np.array(c) * a
    for s in (-1, 1): spot(.5 + s * .205, .655, .092, .078, (1.0, .56, .68), .85, .40)
    spot(.5, .578, .050, .055, (1.0, .74, .66), .75, .2); spot(.5, .560, .016, .020, (1.0, .97, .92), .55, .2)
    rgb *= (1 - .20 * sm(.80, 1.0, t))[..., None] * np.array([1, .97, .95]) ** (sm(.8, 1, t)[..., None]); return rgb, np.ones((h, w))


def draw(w, h, f, ss=4):
    im = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0)); f(ImageDraw.Draw(im), ss); a = np.asarray(im).astype(float) / 255; al = a[..., 3:]; pm = (a[..., :3] * al).reshape(h, ss, w, ss, 3).mean((1, 3)); al = al.reshape(h, ss, w, ss, 1).mean((1, 3))
    fill = np.array([.45, .25, .25]); return np.where(al > .003, pm / np.maximum(al, .003), fill), al[..., 0]


def eyes(k):
    """the game's big oval eyes: 0 open, 1 half, 2 shut, 3 laughing, 4 wide"""
    ink, iris, glow, brow = (38, 24, 30, 255), (104, 62, 44, 255), (150, 92, 58, 255), (92, 56, 40, 255)
    def f(d, s):
        E = lambda x0, y0, x1, y1, c: d.ellipse([x0 * s, y0 * s, x1 * s, y1 * s], fill=c)
        for sg in (-1, 1):
            cx, cy = 100 + sg * 44, 66; b = {3: 12, 4: 9}.get(k, 17)
            d.line([((cx + q) * s, (b + q * q / 48 + sg * q * .07) * s) for q in range(-19, 20)], fill=brow, width=5 * s, joint="curve")
            if k in (0, 1, 4):
                r = 1.08 if k == 4 else 1; a, c = 18.5 * r, 28 * r; E(cx - a, cy - c, cx + a, cy + c, ink); E(cx - 14 * r, cy - 6, cx + 14 * r, cy + 24 * r, iris); E(cx - 11, cy + 6, cx + 11, cy + 22 * r, glow); E(cx - 10.5, cy - 11, cx + 10.5, cy + 13, ink); E(cx - 11, cy - 22, cx + 2.5, cy - 6, (255, 255, 255, 255)); E(cx + 4, cy + 7, cx + 11, cy + 15, (255, 255, 255, 230))
                for q, L in ((0, 9), (1, 8), (2, 6)): x, y = cx + sg * (12 + q * 3.2), cy - 22 * r + q * 6.5; d.line([(x * s, y * s), ((x + sg * L) * s, (y - 7 + q * 2.4) * s)], fill=ink, width=int(3.4 * s))
                if k == 1:
                    d.rectangle([(cx - 34) * s, (cy - 34) * s, (cx + 34) * s, (cy - 2) * s], fill=(0, 0, 0, 0)); d.line([((cx + q) * s, (b + q * q / 48 + sg * q * .07) * s) for q in range(-19, 20)], fill=brow, width=5 * s, joint="curve"); d.line([((cx + q) * s, (cy - 2 - 3 * (1 - (q / 20) ** 2)) * s) for q in range(-20, 21)], fill=ink, width=5 * s, joint="curve")
            if k == 2: d.line([((cx + q) * s, (cy + 2 + 8 * (1 - (q / 20) ** 2)) * s) for q in range(-20, 21)], fill=ink, width=5 * s, joint="curve"); [d.line([((cx + sg * q) * s, (cy + 6 - q * .2) * s), ((cx + sg * (q + 5)) * s, (cy + 13 - q * .2) * s)], fill=ink, width=3 * s) for q in (10, 16)]
            if k == 3: d.line([((cx + q) * s, (cy + 6 - 16 * (1 - (q / 20) ** 2)) * s) for q in range(-20, 21)], fill=ink, width=6 * s, joint="curve")
    return draw(200, 112, f)


def mouth(k):
    """her small red lips: 0 closed 1 'a' 2 a laugh 3 'o' 4 flat 5 'e' 6 a grin 7 oops 8 a smile 9 a pout"""
    red, lit_, ink, tng, tooth = (214, 48, 66, 255), (240, 104, 112, 255), (96, 22, 34, 255), (236, 112, 118, 255), (255, 255, 255, 255); c, m = 48, 38
    def f(d, s):
        E = lambda x0, y0, x1, y1, q: d.ellipse([x0 * s, y0 * s, x1 * s, y1 * s], fill=q); curve = lambda W, up, wd, col, y=m: d.line([((c + q) * s, (y + up * (1 - (q / W) ** 2)) * s) for q in range(-W, W + 1)], fill=col, width=int(wd * s), joint="curve")
        def lips(W, H, y=m, up=0):          # a full pair of closed lips, the line between them
            P = [(c - W, y), (c - W * .45, y - H * .85), (c, y - H * .55), (c + W * .45, y - H * .85), (c + W, y), (c + W * .5, y + H), (c, y + H * 1.12), (c - W * .5, y + H)]; Q = []
            for i in range(len(P)):          # (rounded: a closed curve through the points)
                a, b, e, g = (np.array(P[(i + j) % len(P)], float) for j in (-1, 0, 1, 2)); Q += [tuple((.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - g) * t * t + (3 * b - a - 3 * e + g) * t ** 3)) * s) for t in np.arange(0, 1, .1)]
            d.polygon(Q, fill=red); curve(int(W * .8), up + 1.5, 1.8, ink, y); E(c - W * .34, y + H * .38, c + W * .24, y + H * .72, lit_)
        if k == 0: lips(17, 8.5, m, 1.0)
        if k == 1: E(c - 17, 20, c + 17, 60, red); E(c - 12, 26, c + 12, 54, ink); E(c - 8, 42, c + 8, 55, tng)
        if k == 2: d.pieslice([(c - 27) * s, -8 * s, (c + 27) * s, 66 * s], 0, 180, fill=red); d.pieslice([(c - 22) * s, 0 * s, (c + 22) * s, 60 * s], 4, 176, fill=ink); d.rectangle([(c - 18) * s, 32 * s, (c + 18) * s, 39 * s], fill=tooth); E(c - 12, 45, c + 12, 62, tng); 
        if k == 3: E(c - 12, 24, c + 12, 54, red); E(c - 7, 30, c + 7, 48, ink)
        if k == 4: lips(17, 6, m, -1)
        if k == 5: d.rounded_rectangle([(c - 20) * s, 26 * s, (c + 20) * s, 50 * s], 11 * s, fill=red); d.rounded_rectangle([(c - 15) * s, 31 * s, (c + 15) * s, 45 * s], 7 * s, fill=ink); d.rectangle([(c - 13) * s, 31 * s, (c + 13) * s, 37 * s], fill=tooth)
        if k == 6: d.pieslice([(c - 24) * s, 8 * s, (c + 24) * s, 56 * s], 0, 180, fill=red); d.pieslice([(c - 19) * s, 14 * s, (c + 19) * s, 50 * s], 2, 178, fill=tooth)
        if k == 7: curve(15, -8, 6, red, 44)
        if k == 8: curve(20, 9, 8, red, 32); curve(19, 9, 1.8, ink, 31.5)
        if k == 9: lips(11, 9)
    return draw(96, 80, f)


def shoe(w, h):          # u = heel to toe, v = top to sole: soft leather, a line where it meets the sole
    X, Y = grid(w, h); v = 1.0 - .22 * sm(.35, 1, Y / h) + .06 * np.exp(-((Y / h - .28) / .10) ** 2); return grey(v, .10), np.ones((h, w))


def sneaker(w, h):          # the same places: panels, a swoop, stitching
    rgb, al = shoe(w, h); X, Y = grid(w, h); u, t = X / w, Y / h; ln = lambda q, r=1.4: np.exp(-(q * w / r) ** 2)
    pan = [u - (.70 + .12 * t), u - (.24 - .10 * t)]; v = sum(ln(p) + ln(p + .018) * .5 for p in pan); rgb *= (1 - .30 * np.clip(v, 0, 1))[..., None]
    sw = sm(.045, .030, np.abs(t - (.78 - 1.15 * (u - .28) + .9 * (u - .28) ** 2))) * sm(.26, .30, u) * sm(.72, .66, u); return rgb * (1 - sw[..., None] * .55) + np.array([.62, .66, .74]) * sw[..., None] * .55, al * (1 - .85 * sw)


def bowling(w, h):          # the lane shirt: cream panels down the front, a name over the pocket is a part of its own
    rgb, al = cotton(w, h); X, Y = grid(w, h); p = sm(.40, .41, X / w) * sm(.62, .61, X / w); st = np.exp(-(((X / w - .405) * w) / 1.4) ** 2) + np.exp(-(((X / w - .615) * w) / 1.4) ** 2); rgb = rgb * (1 - p[..., None]) + rgb * np.array([1, .95, .84]) * p[..., None]; return rgb * (1 - .35 * np.clip(st, 0, 1))[..., None], al * (1 - p)


def denim(w, h):
    """a leg of jeans (u 0 her front, .5 the side seam, 1 behind; v the waist to the hem): twill, a wash that has worn off on the thigh, yellow stitching"""
    X, Y = grid(w, h); u, t = X / w, Y / h; v = .84 + .035 * np.sin((X + Y) * 1.7) + .13 * (noise(w, h, 80, 5, 131, 2) - .5) + .07 * (noise(w, h, 6, 5, 132, 2) - .5)
    fade = np.exp(-((u - .10) / .17) ** 2 - ((t - .42) / .17) ** 2)  + .35 * np.exp(-((u - .08) / .16) ** 2 - ((t - .62) / .06) ** 2); fade = np.clip(fade * (.75 + .5 * noise(w, h, 40, 9, 133, 2)), 0, 1)
    rgb, al = grey(v + .10 * fade), 1 - .42 * fade; rgb = rgb * (1 - .45 * fade[..., None]) + np.array([.80, .89, .98]) * .45 * fade[..., None]
    dash = (np.sin((X + Y) * 1.45) > -.35) * 1.0; st = np.zeros((h, w)); line = lambda d, r=.9: np.exp(-(d / r) ** 2); seam = np.exp(-(((u - .5) * w) / 1.6) ** 2)
    st = np.maximum(st, line((u - .5) * w - 4) * dash); st = np.maximum(st, line((t - .972) * h) * dash)
    st = np.maximum(st, line((t - (.020 + .085 * np.clip((u - .16) / .30, 0, 1) ** 1.7)) * h, 1.0) * (u > .16) * (u < .47) * dash)          # (the pocket)
    st = np.maximum(st, line((t - .062) * h, .9) * (u > .53) * dash)          # (the yoke behind)
    px, py = np.abs(u - .755) / .105, (t - .138) / .052; e = np.maximum(px, np.maximum(-py, py - .55 + .45 * px)); st = np.maximum(st, line((e - 1) * 9, 1.0) * dash)          # (a pocket behind)
    q = (st * .85)[..., None]; rgb = rgb * (1 - .30 * seam)[..., None]; return rgb * (1 - q) + np.array([.93, .72, .42]) * q, al * (1 - st * .85)


def plaid(w, h):
    X, Y = grid(w, h); rgb = np.ones((h, w, 3)) * .96; al = np.ones((h, w)); tw = .5 + .5 * np.sin((X + Y) * 1.6)
    for A, L in ((X, w), (Y, h)):
        d = (A / L * 3) % 1; b = sm(.20, .16, np.abs(d - .5)) * (.42 + .10 * tw); rgb = rgb * (1 - b[..., None] * np.array([.86, .72, .62])); q = np.exp(-((d - .06) * L / 3 / 1.1) ** 2) * .85; rgb = rgb * (1 - q[..., None]) + np.array([.98, .84, .48]) * q[..., None]; al = al * (1 - q)
    return rgb, al


def floral(w, h):          # little flowers thrown on a cloth: the cloth keeps the piece's own colour (narrow here: half of her skirt is as wide as this cell is, so they come out round)
    rs = np.random.RandomState(11); P = [(((i % 4) + .5 + .16 * rs.randn()) * w / 4 % w, ((i // 4) + .5 * ((i % 4) % 2) + .3) * h / 7, rs.randint(3), rs.rand() * 6) for i in range(28)]
    def f(d, s):
        E = lambda x, y, r, c: d.ellipse([(x - r * .5) * s, (y - r) * s, (x + r * .5) * s, (y + r) * s], fill=c)
        for x, y, k, a in P:
            E(x + 2.6 * math.cos(a), y + 5.6 * math.sin(a), 2.6, "#6f9a62")
            for q in range(5): E(x + 1.8 * math.cos(a + q * 1.2566), y + 3.6 * math.sin(a + q * 1.2566), 2.9, ("#fffaf2", "#e2607f", "#f7c95c")[k])
            E(x, y, 2.2, ("#f2b13c", "#fff1cf", "#c8553a")[k])
    return ink(w, h, f)
def sequin(w, h):
    rs = np.random.RandomState(7); X, Y = grid(w, h); v = np.full((h, w), .42); n, r = 16, w / 16 * .60
    for i in range(-1, n + 2):
        for j in range(-1, n + 1):
            cx, cy = (j + .5 * (i % 2) + .5) * w / n, i * h / n + 3; d = np.hypot(X - cx, Y - cy) / r; k = .52 + .48 * rs.rand() ** .7; v = np.where(d < 1, k * (1.05 - .35 * d) + .40 * np.exp(-((np.hypot(X - cx + r * .3, Y - cy + r * .35)) / 1.5) ** 2), v)
    return grey(v), np.ones((h, w))


def ink(w, h, draw_, ss=8):          # something printed on a shirt: where there is no ink the shirt's own colour stays
    im = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0)); draw_(ImageDraw.Draw(im), ss); a = np.asarray(im).astype(float) / 255; al = a[..., 3:]; pm = (a[..., :3] * al).reshape(h, ss, w, ss, 3).mean((1, 3)); al = al.reshape(h, ss, w, ss, 1).mean((1, 3)); return np.full((h, w, 3), .92) * (1 - al) + pm, 1 - al[..., 0]
def bold(z):
    from PIL import ImageFont
    return next((ImageFont.truetype(p, int(z)) for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf") if os.path.exists(p)), None) or ImageFont.load_default(int(z))
def tee_print(w, h):          # BROOKLYN BAGEL CLUB (members only; everyone is a member)
    def f(d, s):
        E = lambda x, y, r, c, ry=None: d.ellipse([(x - r) * s, (y - (ry or r)) * s, (x + r) * s, (y + (ry or r)) * s], fill=c); E(48, 45, 27, "#b8702e"); E(48, 44, 25.5, "#dc9a4c"); E(48, 44, 10, "#fff6e4"); E(48, 44, 7.4, "#7a4218")
        for i in range(15): a = i * 2.4; r = 13.5 + (i * 5 % 8); E(48 + r * math.cos(a), 44 + r * math.sin(a), 1.7, "#fff1cf", 1.1)
        d.text((48 * s, 10 * s), "BROOKLYN", font=bold(15 * s), fill="#c8283a", anchor="mm"); d.text((48 * s, 84 * s), "BAGEL CLUB", font=bold(13 * s), fill="#27356b", anchor="mm")
    return ink(w, h, f)
def hood_print(w, h):          # the hoodie's
    def f(d, s): d.text((48 * s, 38 * s), "TIRED", font=bold(27 * s), fill="#fdf6ea", anchor="mm"); d.text((48 * s, 62 * s), "SINCE BIRTH", font=bold(12.2 * s), fill="#fdf6ea", anchor="mm"); d.rectangle([8 * s, 52 * s, 88 * s, 53.6 * s], fill="#fdf6ea")
    return ink(w, h, f)


def letters(w, h, rows, ss=8):          # words, drawn big and shrunk: [(text, middle y, size, colour)]
    from PIL import ImageFont
    im = Image.new("RGB", (w * ss, h * ss), rows[0]); d = ImageDraw.Draw(im); font = lambda z: next((ImageFont.truetype(p, int(z * ss)) for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf") if os.path.exists(p)), None) or ImageFont.load_default(int(z * ss))
    for t, y, z, c in rows[1:]: d.text((w * ss / 2, y * ss), t, font=font(z), fill=c, anchor="mm")
    return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(float) / 255, np.zeros((h, w))
def label(w, h):          # the LANES shirt: her name on the pocket (Sheldon spelled it wrong), the alley on the back
    a = letters(w, h // 2, ["#f7ecd0", ("Lulo", h / 4, 24, "#a3162a")]); b = letters(w, h // 2, ["#c8262f", ("LANES", h / 5.2, 17, "#f7ecd0"), ("EAST MIDWOOD", h / 2.7, 6.0, "#ffd76a")]); return np.concatenate([a[0], b[0]]), np.zeros((h, w))
def neon(w, h): return letters(w, h, ["#311b92", ("D & B", h * .34, 22, "#6fe3ff"), ("CREW", h * .68, 20, "#ff6bb0")])


def cards(w, h, ss=10):          # what is printed on a job's cards: PRESS · HELLO I'M / THRIVING (its band takes the piece's colour) · a badge with her picture · a sheet with signatures
    from PIL import ImageFont
    im = Image.new("RGB", (w * ss, h * ss), "#fffdf6"); d = ImageDraw.Draw(im); font = lambda z: next((ImageFont.truetype(p, int(z * ss)) for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf") if os.path.exists(p)), None) or ImageFont.load_default(int(z * ss)); R = lambda x0, y0, x1, y1, c: d.rectangle([x0 * ss, y0 * ss, x1 * ss, y1 * ss], fill=c); E = lambda x0, y0, x1, y1, c: d.ellipse([x0 * ss, y0 * ss, x1 * ss, y1 * ss], fill=c); T = lambda x, y, z, t, c: d.text((x * ss, y * ss), t, font=font(z), fill=c, anchor="mm")
    T(32, 8, 17, "PRESS", "#1d2733"); R(0, 16, 64, 26, "#ffffff"); T(32, 21, 8.6, "HELLO I'M", "#3a2a30"); T(32, 32, 10.6, "THRIVING", "#2b2329")
    R(2, 41, 26, 66, "#bfe0f2"); E(5, 43, 23, 64, "#8b5a2b"); R(5, 53, 23, 65, "#8b5a2b"); R(7, 63, 21, 66, "#4a5f9c"); E(8, 47, 20, 63, "#ffd2b0"); E(7.6, 45.5, 20.4, 51.5, "#8b5a2b"); [E(x - 1.1, 54, x + 1.1, 57.4, "#2b1a1e") for x in (11.4, 16.6)]; E(12.4, 58.8, 15.6, 60.6, "#d63042"); T(14, 71.2, 8.8, "LULU", "#2b2329"); R(0, 38, 28, 39.4, "#d8d4cc")
    for i in range(6): y = 45 + i * 6; R(31, y + 1.4, 61, y + 2.0, "#a9b4c4"); d.line([((33 + q * .5) * ss, (y - .3 + 1.7 * math.sin(q * (1.1 + .23 * i) + i) * math.cos(q * .37 + i)) * ss) for q in range(0, 34 + (i * 13) % 20)], fill=("#27408b", "#2b2329", "#8e1b3a")[i % 3], width=int(.9 * ss))
    a = np.zeros((h, w)); a[16:26] = 1; return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(float) / 255, a


def shawl(w, h):          # a woven border: the travel wrap, the trench's lining
    rgb, al = cashmere(w, h); X, Y = grid(w, h); a = sm(6, 4, np.abs((X % 48) - 24)) * .8 + sm(6, 4, np.abs((Y % 48) - 24)) * .8; b = sm(1.6, .8, np.abs((X % 48) - 6)) + sm(1.6, .8, np.abs((Y % 48) - 6)); q = np.clip(b, 0, 1)[..., None] * .8; rgb = rgb * (1 - .16 * np.clip(a, 0, 1.4))[..., None]; return rgb * (1 - q) + np.array([.96, .86, .62]) * q, al * (1 - q[..., 0])


def sheet():
    A = np.zeros((S, S, 4)); A[..., :3] = .5
    def put(name, k, rgb, al): x, y, w, h = CELL[name]; x += k * w; A[y:y + h, x:x + w, :3] = np.clip(rgb, 0, 1); A[y:y + h, x:x + w, 3] = np.clip(al, 0, 1)
    for n, f in dict(cotton=cotton, knit=knit, silk=silk, pleat=pleat, satin=satin, tights=tights, rib=rib, wool=wool, velour=velour, quilt=quilt, leather=leather, shine=shine, plain=plain, sole=sole, hair=hair, head=head, skin=skin, sneaker=sneaker, shoe=shoe, bowling=bowling, denim=denim, plaid=plaid, floral=floral, sequin=sequin, print=tee_print, print2=hood_print, shawl=shawl, crepe=crepe, label=label, neon=neon, cards=cards).items(): rgb, al = f(*CELL[n][2:]); put(n, 0, rgb, np.maximum(al, .12))          # (never quite clear: the device that packs the picture loses the colour of a clear pixel, and a name tag came out black)
    for k in range(EYES): put("eyes", k, *eyes(k))
    for k in range(MOUTHS): put("mouth", k, *mouth(k))
    return (A * 255 + .5).astype(np.uint8)


if __name__ == "__main__":
    im = Image.fromarray(sheet(), "RGBA"); out = os.path.normpath(os.path.join(HERE, "..", "..", "assets", "lulu", "lulu.webp")); im.save(out, "WEBP", quality=88, alpha_quality=90, method=6, exact=True); print("wrote", out, os.path.getsize(out) // 1024, "KB")
    if "--png" in sys.argv: im.convert("RGB").save(sys.argv[sys.argv.index("--png") + 1])
