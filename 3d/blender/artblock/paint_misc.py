"""The hand-drawn little pictures on the block's atlas: a car's side, nose and tail, a wheel, a manhole, a grate.   (called by paint.py)"""
import numpy as np
from PIL import Image, ImageDraw
def canvas(w, h, bg, f, ss=4):
    im = Image.new("RGBA", (w * ss, h * ss), bg); f(ImageDraw.Draw(im), ss); return np.stack([np.asarray(c.resize((w, h), Image.BOX)).astype(float) / 255 for c in im.split()], -1)      # (channel by channel: alpha 0 must keep its colour)
W = (236, 236, 236, 255)                       # alpha 255 = takes the car's paint; 0 = keeps its own colour
def carside():       # u: tail 0 .. nose 1, v: belt line 0 .. sill 1
    def f(d, s):
        L = lambda pts, c=(150, 150, 150, 255), w=2: d.line([(x * s, y * s) for x, y in pts], fill=c, width=int(w * s), joint="curve")
        d.rectangle([0, 0, 512 * s, 22 * s], fill=(255, 255, 255, 255)); d.rectangle([0, 150 * s, 512 * s, 192 * s], fill=(196, 194, 192, 255)); d.rectangle([0, 96 * s, 512 * s, 101 * s], fill=(208, 208, 208, 255)); d.rectangle([0, 92 * s, 512 * s, 95 * s], fill=(252, 252, 252, 255))
        for x in (150, 262, 366): L([(x, 0), (x, 150)])
        L([(150, 150), (366, 150)]); L([(152, 0), (152, 150)], (250, 250, 250, 255), 1); L([(264, 0), (264, 150)], (250, 250, 250, 255), 1)
        for x in (222, 328): d.rounded_rectangle([x * s, 34 * s, (x + 30) * s, 43 * s], 4 * s, fill=(214, 214, 214, 255), outline=(140, 140, 140, 255), width=s)
        d.rounded_rectangle([60 * s, 40 * s, 84 * s, 62 * s], 4 * s, outline=(160, 160, 160, 255), width=2 * s)
    a = canvas(512, 192, W, f); r = np.random.default_rng(5); Y = np.arange(192)[:, None] / 192; a[..., :3] *= (1.05 - .16 * Y)[..., None]; n = np.kron(r.random((12, 32)), np.ones((16, 16))); a[..., :3] *= 1 - .02 * n[..., None]; return a
def carend():        # top 96 px: the nose; bottom 96: the tail
    def f(d, s):
        R = lambda x0, y0, x1, y1, c, r=4, o=None: d.rounded_rectangle([x0 * s, y0 * s, x1 * s, y1 * s], r * s, fill=c, outline=o, width=2 * s)
        K = lambda c: (*c, 0)
        R(70, 16, 186, 52, K((44, 42, 48)), 8); [d.rectangle([76 * s, y * s, 180 * s, (y + 3) * s], fill=K((206, 206, 210))) for y in (22, 30, 38, 46)]
        for x in (10, 196): R(x, 14, x + 50, 50, K((60, 58, 64)), 12); R(x + 4, 18, x + 46, 46, K((255, 250, 230)), 10); d.ellipse([(x + 14) * s, 20 * s, (x + 36) * s, 43 * s], fill=K((255, 255, 255)))
        R(2, 60, 254, 84, K((196, 196, 200)), 8); d.rectangle([4 * s, 70 * s, 252 * s, 74 * s], fill=K((128, 128, 134))); R(104, 60, 152, 84, K((250, 214, 96)), 3); [d.rectangle([(110 + i * 7) * s, 68 * s, (114 + i * 7) * s, 77 * s], fill=K((40, 46, 90))) for i in range(6)]
        for x in (8, 200): R(x, 108, x + 48, 144, K((150, 26, 30)), 8); R(x + 4, 112, x + 44, 128, K((226, 52, 46)), 6); R(x + 4, 131, x + 24, 141, K((255, 168, 60)), 3)
        R(104, 114, 152, 138, K((250, 214, 96)), 3); [d.rectangle([(110 + i * 7) * s, 122 * s, (114 + i * 7) * s, 131 * s], fill=K((40, 46, 90))) for i in range(6)]
        d.line([(64 * s, 104 * s), (64 * s, 150 * s), (192 * s, 150 * s), (192 * s, 104 * s)], fill=(160, 160, 160, 255), width=2 * s); R(2, 156, 254, 182, K((196, 196, 200)), 8); d.rectangle([4 * s, 167 * s, 252 * s, 171 * s], fill=K((128, 128, 134)))
    return canvas(256, 192, W, f)
def wheel():
    def f(d, s):
        e = lambda r, c: d.ellipse([(64 - r) * s, (64 - r) * s, (64 + r) * s, (64 + r) * s], fill=(*c, 0)); e(64, (38, 36, 42)); e(58, (52, 50, 57)); e(43, (32, 31, 36)); e(41, (200, 201, 206))
        for i in range(8):
            a = i * np.pi / 4 + .2; c, q = np.cos(a), np.sin(a); d.polygon([((64 + c * 15 - q * 5) * s, (64 + q * 15 + c * 5) * s), ((64 + c * 36 - q * 8) * s, (64 + q * 36 + c * 8) * s), ((64 + c * 36 + q * 8) * s, (64 + q * 36 - c * 8) * s), ((64 + c * 15 + q * 5) * s, (64 + q * 15 - c * 5) * s)], fill=(86, 86, 94, 0))
        e(13, (226, 227, 230)); e(6, (150, 150, 158))
    return canvas(128, 128, (34, 32, 38, 0), f)
def misc():          # 0..128: a manhole; 128..192: a tree grate / drain
    def f(d, s):
        d.ellipse([3 * s, 3 * s, 125 * s, 125 * s], fill=(70, 66, 72, 0)); d.ellipse([9 * s, 9 * s, 119 * s, 119 * s], fill=(112, 106, 112, 0))
        for i in range(-4, 5):
            for j in range(-4, 5):
                if i * i + j * j < 17: d.rounded_rectangle([(64 + i * 11.5 - 4) * s, (64 + j * 11.5 - 4) * s, (64 + i * 11.5 + 4) * s, (64 + j * 11.5 + 4) * s], 2 * s, fill=(144, 138, 142, 0))
        d.rectangle([0, 129 * s, 128 * s, 192 * s], fill=(74, 58, 48, 0)); [d.rectangle([4 * s, (133 + i * 10) * s, 124 * s, (138 + i * 10) * s], fill=(120, 126, 124, 0)) for i in range(6)]
    return canvas(128, 192, (93, 90, 99, 0), f)
ALL = {"carside": carside, "carend": carend, "wheel": wheel, "misc": misc}
