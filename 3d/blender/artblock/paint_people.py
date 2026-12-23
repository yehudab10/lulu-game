"""The people's sheet (1024 x 1024, numpy + PIL drawing at 4x): clothes a person picks by CELL, hair, the face's flipbooks (eyes that
blink, a mouth that talks). RGB painted, ALPHA = takes the slot's colour (as the block's atlas; upper half only).  python paint_people.py out.png"""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paint import noise, sm, mix, hexc, grid, brush
S = 1024
CELL = {"torso": (0, 0, 256, 256, 4), "sleeve": (0, 256, 256, 128, 1), "trouser": (256, 256, 256, 128, 1), "skirt": (512, 256, 256, 256, 2), "hair": (0, 384, 512, 128, 1), "head": (0, 512, 256, 256, 1),
        "eyes": (256, 512, 192, 96, 4), "mouth": (256, 608, 96, 80, 8), "shoe": (256, 688, 128, 64, 2), "hat": (512, 688, 256, 64, 2), "plain": (0, 768, 256, 64, 1), "skin": (256, 768, 256, 64, 1), "bag": (512, 768, 128, 64, 1), "scarf": (0, 832, 256, 128, 4)}
def cloth(w, h, seed, folds=6, k=.10):
    X, Y = grid(w, h); n = noise(w, h, folds, 2, seed, 3); rgb = np.empty((h, w, 3)); rgb[:] = .90; rgb *= (1 - k + 2 * k * n)[..., None]; weave = 1 + .02 * np.sin(X * 1.6) * np.sin(Y * 1.6); return rgb * weave[..., None], np.ones((h, w))
def draw(w, h, f, ss=4):
    im = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(im); f(d, ss); a = np.asarray(im.resize((w, h), Image.BOX)).astype(float) / 255; return a[..., :3], a[..., 3]
def over(rgb, al, lay, m, a): return mix(rgb, lay, m), al * (1 - m) + a * m
def poly(d, s, pts, c): d.polygon([(x * s, y * s) for x, y in pts], fill=c)
def torso(k):          # u: 0..256 round the body, the front in the middle; v: collar at the top, hem at the foot
    w = h = 256; rgb, al = cloth(w, h, 200 + k, 7); X, Y = grid(w, h); cx = 128
    under = sm(60, 150, np.abs(X - cx)); rgb *= (1 - .10 * under)[..., None]; rgb *= (1.04 - .12 * sm(120, 256, Y))[..., None]
    def lay(f, a, soft=0):
        nonlocal rgb, al
        c, m = draw(w, h, f); m3 = m; c = np.where(m[..., None] > 1e-3, c / np.maximum(m, 1e-3)[..., None] if False else c / np.maximum(m[..., None], 1e-3), c); rgb, al = over(rgb, al, np.clip(c, 0, 1), m3, a)
    if k == 0:       # a shirt: placket, buttons, pocket, collar
        lay(lambda d, s: d.rectangle([(cx - 7) * s, 20 * s, (cx + 7) * s, 256 * s], fill=(236, 236, 236, 255)), 1); lay(lambda d, s: [d.line([((cx + q) * s, 20 * s), ((cx + q) * s, 256 * s)], fill=(150, 150, 150, 255), width=s) for q in (-7, 7)], 1)
        lay(lambda d, s: [d.ellipse([(cx - 3) * s, (y - 3) * s, (cx + 3) * s, (y + 3) * s], fill=(250, 246, 238, 255), outline=(120, 110, 105, 255), width=s) for y in range(46, 250, 34)], 0)
        lay(lambda d, s: (poly(d, s, [(cx, 26), (cx - 34, 4), (cx - 40, 24), (cx - 16, 44)], (250, 250, 250, 255)), poly(d, s, [(cx, 26), (cx + 34, 4), (cx + 40, 24), (cx + 16, 44)], (250, 250, 250, 255)), d.line([((cx - 40) * s, 24 * s), ((cx - 16) * s, 44 * s), (cx * s, 26 * s), ((cx + 16) * s, 44 * s), ((cx + 40) * s, 24 * s)], fill=(140, 140, 140, 255), width=s)), 1)
        lay(lambda d, s: d.rounded_rectangle([(cx + 22) * s, 74 * s, (cx + 50) * s, 106 * s], 4 * s, outline=(150, 150, 150, 255), width=s), 1)
    if k == 1:       # a jacket open on a white shirt (+ a tie in the accent's stead: a fixed dark one)
        lay(lambda d, s: poly(d, s, [(cx - 24, 0), (cx + 24, 0), (cx + 13, 150), (cx + 20, 256), (cx - 20, 256), (cx - 13, 150)], (250, 248, 242, 255)), 0)
        lay(lambda d, s: [d.ellipse([(cx - 2) * s, (y - 2) * s, (cx + 2) * s, (y + 2) * s], fill=(196, 190, 180, 255)) for y in range(40, 250, 30)], 0)
        lay(lambda d, s: (poly(d, s, [(cx - 24, 0), (cx - 48, 20), (cx - 40, 60), (cx - 47, 68), (cx - 12, 150)], (212, 212, 212, 255)), poly(d, s, [(cx + 24, 0), (cx + 48, 20), (cx + 40, 60), (cx + 47, 68), (cx + 12, 150)], (212, 212, 212, 255))), 1)
        lay(lambda d, s: (d.line([((cx - 48) * s, 20 * s), ((cx - 40) * s, 60 * s), ((cx - 47) * s, 68 * s), ((cx - 12) * s, 150 * s), ((cx - 20) * s, 256 * s)], fill=(105, 105, 105, 255), width=2 * s), d.line([((cx + 48) * s, 20 * s), ((cx + 40) * s, 60 * s), ((cx + 47) * s, 68 * s), ((cx + 12) * s, 150 * s), ((cx + 20) * s, 256 * s)], fill=(105, 105, 105, 255), width=2 * s), [d.rounded_rectangle([(cx + q - 17) * s, 176 * s, (cx + q + 17) * s, 184 * s], 2 * s, fill=(150, 150, 150, 255)) for q in (-50, 50)]), 1)
    if k == 2:       # a knit sweater: ribs at the hem, cables
        rib = sm(222, 226, Y); rgb *= (1 - rib * (.10 + .12 * np.sin(X * 1.05)))[..., None]; cab = np.abs(((X - cx + 256) % 40) - 20); rgb *= (1 - .10 * sm(9, 2, np.abs(cab - 8 - 3 * np.sin(Y / 9))) * (1 - rib))[..., None]; col = sm(20, 15, Y); rgb *= (1 - col * .12)[..., None]
        kn = .5 + .5 * np.sin(Y * .9 + 2.2 * np.abs(((X * .22) % 2) - 1)); rgb *= (.96 + .06 * kn)[..., None]
    if k == 3:       # a cardigan over a blouse, a little collar, a necklace
        lay(lambda d, s: poly(d, s, [(cx - 30, 0), (cx + 30, 0), (cx + 17, 256), (cx - 17, 256)], (255, 246, 236, 255)), 0)
        lay(lambda d, s: (d.line([((cx - 30) * s, 0), ((cx - 17) * s, 256 * s)], fill=(196, 196, 196, 255), width=7 * s), d.line([((cx + 30) * s, 0), ((cx + 17) * s, 256 * s)], fill=(196, 196, 196, 255), width=7 * s)), 1)
        lay(lambda d, s: (d.ellipse([(cx - 26) * s, -2 * s, (cx - 1) * s, 19 * s], fill=(255, 255, 255, 255), outline=(205, 190, 178, 255), width=s), d.ellipse([(cx + 1) * s, -2 * s, (cx + 26) * s, 19 * s], fill=(255, 255, 255, 255), outline=(205, 190, 178, 255), width=s), d.arc([(cx - 20) * s, 0, (cx + 20) * s, 42 * s], 10, 170, fill=(226, 178, 76, 255), width=2 * s), d.ellipse([(cx - 4) * s, 38 * s, (cx + 4) * s, 47 * s], fill=(226, 178, 76, 255))), 0)
        lay(lambda d, s: [d.ellipse([(cx + 21 - y * .05 - 3) * s, (y - 3) * s, (cx + 21 - y * .05 + 3) * s, (y + 3) * s], fill=(250, 244, 232, 255), outline=(130, 120, 110, 255), width=s) for y in range(70, 250, 44)], 0)
    return rgb, al
def skirt(k):
    w = h = 256; X, Y = grid(w, h); rgb, al = cloth(w, h, 230 + k, 9, .06); v = Y / h
    if k == 0: p = .5 + .5 * np.cos(X / w * 2 * np.pi * 11 + .8 * np.sin(Y / 60)); rgb *= (1 - (.06 + .20 * v) * (1 - p))[..., None]
    else: p = np.abs(((X / w * 18) % 1) - .15); rgb *= (1 - .22 * sm(.15, 0, p) * sm(.05, .3, v))[..., None]; hem = sm(.90, .915, v) * sm(.94, .925, v); rgb *= (1 - .25 * hem)[..., None]
    rgb *= (1.05 - .10 * v)[..., None]; rgb *= (1 - .25 * sm(.05, .0, v))[..., None]; return rgb, al
def eyes(k):          # both eyes + the brows; alpha = drawn, elsewhere the skin shows. 0 open 1 half 2 shut 3 laughing
    def f(d, s):
        for sg in (-1, 1):
            cx, cy = 96 + sg * 43, 57; ink = (34, 24, 30, 255); br = (74, 48, 40, 235)
            by = 15 if k != 3 else 11; d.line([((cx + q) * s, (by + (q * q) / 60 + sg * q * -.05) * s) for q in range(-19, 20, 2)], fill=br, width=6 * s, joint="curve")
            if k in (0, 1):
                d.ellipse([(cx - 17) * s, (cy - 27) * s, (cx + 17) * s, (cy + 27) * s], fill=ink); d.ellipse([(cx - 13) * s, (cy - 1) * s, (cx + 13) * s, (cy + 23) * s], fill=(92, 58, 44, 255)); d.ellipse([(cx - 10) * s, (cy - 8) * s, (cx + 10) * s, (cy + 14) * s], fill=ink)
                d.ellipse([(cx - 9) * s, (cy - 21) * s, (cx + 3) * s, (cy - 7) * s], fill=(255, 255, 255, 255)); d.ellipse([(cx + 4) * s, (cy + 6) * s, (cx + 10) * s, (cy + 13) * s], fill=(255, 255, 255, 220))
                d.line([((cx + sg * 14) * s, (cy - 19) * s), ((cx + sg * 23) * s, (cy - 27) * s)], fill=ink, width=4 * s)
                if k == 1: d.rectangle([(cx - 24) * s, (cy - 31) * s, (cx + 24) * s, (cy - 1) * s], fill=(0, 0, 0, 0)); d.line([((cx - 18) * s, (cy - 1) * s), ((cx + 18) * s, (cy - 1) * s)], fill=ink, width=5 * s)
            if k == 2: d.arc([(cx - 18) * s, (cy - 14) * s, (cx + 18) * s, (cy + 14) * s], 15, 165, fill=ink, width=6 * s)
            if k == 3: d.arc([(cx - 18) * s, (cy - 6) * s, (cx + 18) * s, (cy + 26) * s], 195, 345, fill=ink, width=7 * s)
    return unmul(*draw(192, 96, f))
def unmul(c, a): return np.where(a[..., None] > .004, np.clip(c / np.maximum(a[..., None], .004), 0, 1), np.array([.45, .25, .25])), a
def mouth(k):         # 0 a smile 1 'a' 2 wide open (laughs) 3 'o' 4 flat 5 'e' 6 a big grin 7 oops
    ink, lip, tng, tooth = (92, 30, 38, 255), (196, 74, 82, 255), (232, 110, 112, 255), (255, 255, 255, 255); c = 48
    def f(d, s):
        e = lambda x0, y0, x1, y1, q: d.ellipse([x0 * s, y0 * s, x1 * s, y1 * s], fill=q)
        if k == 0: d.arc([(c - 24) * s, 2 * s, (c + 24) * s, 48 * s], 28, 152, fill=lip, width=7 * s)
        if k == 1: e(c - 19, 24, c + 19, 56, ink); e(c - 13, 42, c + 13, 58, tng)
        if k == 2: d.pieslice([(c - 30) * s, (-10) * s, (c + 30) * s, 70 * s], 0, 180, fill=ink); d.rectangle([(c - 25) * s, 30 * s, (c + 25) * s, 38 * s], fill=tooth); e(c - 17, 50, c + 17, 72, tng)
        if k == 3: e(c - 12, 22, c + 12, 52, ink); e(c - 8, 40, c + 8, 53, tng)
        if k == 4: d.line([((c - 17) * s, 38 * s), ((c + 17) * s, 38 * s)], fill=lip, width=7 * s)
        if k == 5: d.rounded_rectangle([(c - 23) * s, 28 * s, (c + 23) * s, 50 * s], 10 * s, fill=ink); d.rectangle([(c - 18) * s, 30 * s, (c + 18) * s, 38 * s], fill=tooth)
        if k == 6: d.pieslice([(c - 28) * s, 2 * s, (c + 28) * s, 60 * s], 0, 180, fill=tooth); d.arc([(c - 28) * s, 2 * s, (c + 28) * s, 60 * s], 0, 180, fill=lip, width=5 * s); d.line([((c - 27) * s, 31 * s), ((c + 27) * s, 31 * s)], fill=lip, width=5 * s)
        if k == 7: d.arc([(c - 18) * s, 32 * s, (c + 18) * s, 62 * s], 205, 335, fill=lip, width=7 * s)
    return unmul(*draw(96, 80, f))
def head():           # u round the head (the face in the middle), v up: skin (takes the skin's colour), a blush, a warm nose, a soft shade under the chin
    w = h = 256; X, Y = grid(w, h); rgb = np.empty((h, w, 3)); rgb[:] = .97; rgb *= (1 - .04 * noise(w, h, 6, 6, 260))[..., None]; al = np.ones((h, w))
    for s in (-1, 1): d = np.hypot((X - 128 - s * 25) / 13, (Y - 160) / 13); rgb = mix(rgb, np.array([1.0, .60, .60]), sm(1.25, .1, d) * .70)
    d = np.hypot((X - 128) / 9, (Y - 140) / 8); rgb = mix(rgb, np.array([1.0, .74, .68]), sm(1.4, .2, d) * .55); rgb *= (1 - .22 * sm(196, 250, Y))[..., None]; return rgb, al
def hair():
    w, h = 512, 128; X, Y = grid(w, h); n = noise(w, h, 60, 1, 270, 3); rgb = np.empty((h, w, 3)); rgb[:] = .86; rgb *= (.70 + .52 * n)[..., None]; band = np.exp(-((Y / h - .30 - .05 * np.sin(X / w * 2 * np.pi * 5)) / .10) ** 2); rgb *= (1 + .34 * band)[..., None]; rgb *= (1.05 - .25 * Y / h)[..., None]; return np.clip(rgb, 0, 1), np.ones((h, w))
def sleeve(): rgb, al = cloth(256, 128, 280, 4, .10); X, Y = grid(256, 128); cuff = sm(112, 115, Y); rgb *= (1 - .10 * cuff)[..., None]; rgb *= (1 - .25 * sm(2.2, .5, np.abs(Y - 113)))[..., None]; return rgb, al
def trouser(): rgb, al = cloth(256, 128, 290, 5, .10); X, Y = grid(256, 128); c = np.exp(-((X - 128) / 5) ** 2); rgb *= (1 + .10 * c - .10 * np.exp(-((X - 138) / 7) ** 2))[..., None]; return rgb, al
def shoe(k): X, Y = grid(128, 64); rgb = np.empty((64, 128, 3)); rgb[:] = [(.96, .95, .93), (.90, .90, .90)][k]; rgb *= (1.08 - .3 * Y / 64)[..., None]; sole = sm(48, 51, Y); rgb = mix(rgb, np.array([.60, .45, .33]) if k == 0 else np.array([.16, .13, .13]), sole); return rgb, 1 - sole
def hat(k): X, Y = grid(256, 64); rgb = np.empty((64, 256, 3)); rgb[:] = .92; rgb = brush(rgb, 256, 64, 300 + k, .06, 8, 3); b = sm(38, 40, Y) * sm(60, 58, Y) if k == 0 else np.zeros((64, 256)); return mix(rgb, np.array([.06, .05, .06]), b), 1 - b
def plain(): return brush(np.full((64, 256, 3), .95), 256, 64, 310, .04, 6, 3), np.ones((64, 256))
def skin(): rgb = np.full((64, 256, 3), .96); X, Y = grid(256, 64); rgb = mix(rgb, np.array([1, .80, .76]), sm(30, 64, Y) * .35); return rgb, np.ones((64, 256))
def bag(): rgb, al = cloth(128, 64, 320, 3, .06); X, Y = grid(128, 64); st = sm(2, .8, np.abs(np.minimum(np.minimum(X, 128 - X), np.minimum(Y, 64 - Y)) - 6)); rgb *= (1 - .3 * st)[..., None]; g = np.hypot((X - 64) / 9, (Y - 26) / 6) < 1; return mix(rgb, np.array([.92, .74, .32]), g * 1.0), 1 - g
def scarf(k):          # a tichel's cloth, drawn back in folds. 0 plain with a gold thread 1 little flowers 2 stripes 3 dots
    w, h = 256, 128; X, Y = grid(w, h); rgb, al = cloth(w, h, 340 + k, 8, .08); f = np.abs(X - 128) / 128; p = .5 + .5 * np.sin(Y / h * 2 * np.pi * 4.5 + 3.4 * f ** 1.5 * np.sign(X - 128) + .5 * np.sin(X / 23)); rgb *= (1 - (.10 + .16 * f) * (1 - p))[..., None]; pale = np.array([.99, .95, .86]); gold = np.array([.93, .76, .38])
    if k == 0: g = np.exp(-(((Y + 10 * np.sin(X / 20)) % 42 - 21) / 1.2) ** 2); return mix(rgb, gold, g * .85), al * (1 - g * .85)
    def lay(fn, c0): nonlocal rgb, al; c, m = draw(w, h, fn); rgb, al = mix(rgb, c0 * np.ones_like(rgb), m), al * (1 - m)
    if k == 1:
        P = [((i * 32 + (r % 2) * 16 + 5) % 256, 9 + r * 18) for r in range(7) for i in range(8)]; lay(lambda d, s: [d.ellipse([(x + 3.2 * math.cos(a) - 2.0) * s, (y + 5.2 * math.sin(a) - 2.9) * s, (x + 3.2 * math.cos(a) + 2.0) * s, (y + 5.2 * math.sin(a) + 2.9) * s], fill=(255, 255, 255, 255)) for x, y in P for a in np.arange(5) * 1.2566], pale); lay(lambda d, s: [d.ellipse([(x - 1.6) * s, (y - 2.4) * s, (x + 1.6) * s, (y + 2.4) * s], fill=(255, 255, 255, 255)) for x, y in P], gold)
    if k == 2: t = (Y + 14 * f) % 32; a = sm(1.2, 2.2, t) * sm(8, 7, t); b = sm(11, 12, t) * sm(14.5, 13.5, t); rgb = mix(mix(rgb, pale, a * .9), gold, b * .9); al = al * (1 - a * .9) * (1 - b * .9)
    if k == 3: P = [((i * 21.33 + (r % 2) * 10.67) % 256, 6 + r * 16) for r in range(8) for i in range(12)]; lay(lambda d, s: [d.ellipse([(x - 2.4) * s, (y - 3.9) * s, (x + 2.4) * s, (y + 3.9) * s], fill=(255, 255, 255, 255)) for x, y in P], pale)
    return rgb, al
if __name__ == "__main__":
    A = np.zeros((S, S, 4)); A[..., :3] = .5
    F = dict(torso=torso, sleeve=lambda k: sleeve(), trouser=lambda k: trouser(), skirt=skirt, hair=lambda k: hair(), head=lambda k: head(), eyes=eyes, mouth=mouth, shoe=shoe, hat=hat, plain=lambda k: plain(), skin=lambda k: skin(), bag=lambda k: bag(), scarf=scarf)
    for n, (x, y, w, h, c) in CELL.items():
        for k in range(c): rgb, al = F[n](k); A[y:y + h, x + k * w:x + k * w + w, :3] = np.clip(rgb, 0, 1); A[y:y + h, x + k * w:x + k * w + w, 3] = np.clip(al, 0, 1)
    A[..., 3] = .5 + .5 * A[..., 3]; Image.fromarray((A * 255 + .5).astype(np.uint8), "RGBA").save(sys.argv[1]); print("people sheet", sys.argv[1])
