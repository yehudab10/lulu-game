"""Paints the block's tiling surfaces (numpy, no photos, no outside pictures). python paint.py <out.png>
One hand for all of them: a flat warm colour per piece, a light top edge, a cool dark foot, broad brush marks, chips
where things get knocked. No sun direction (the live sun does that) - only what occlusion and wear would do."""
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import SIZE, BANDS, PICS

rng = np.random.default_rng(91)

def noise(w, h, cx, cy, seed, oct=3):
    """smooth value noise that repeats in x and y; cx, cy = cells across / down"""
    r = np.random.default_rng(seed); out = np.zeros((h, w)); amp = 1; tot = 0
    for o in range(oct):
        gx, gy = max(1, cx * 2 ** o), max(1, cy * 2 ** o)
        g = r.random((gy, gx))
        x = np.arange(w) / w * gx; y = np.arange(h) / h * gy
        x0 = x.astype(int); y0 = y.astype(int); fx = x - x0; fy = y - y0
        fx = fx * fx * (3 - 2 * fx); fy = (fy * fy * (3 - 2 * fy))[:, None]
        a = g[y0 % gy][:, x0 % gx]; b = g[y0 % gy][:, (x0 + 1) % gx]; c = g[(y0 + 1) % gy][:, x0 % gx]; d = g[(y0 + 1) % gy][:, (x0 + 1) % gx]
        out += amp * ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy); tot += amp; amp *= 0.5
    return out / tot

def hexc(h): h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.0
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t):
    t = np.asarray(t)
    if t.ndim == 2: t = t[..., None]
    return a * (1 - t) + b * t
def grid(w, h): return np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5)

def pieces(w, h, rects, gap_rgb, colour, a_piece=1.0, a_gap=0.2, r=4, wob=1.6, seed=0, light=0.16, dark=0.22, soft=5.0):
    """rounded painted blocks on a gap colour: rects = [(x, y, w, h, tone rgb)] (x wraps). -> rgb, alpha"""
    X, Y = grid(w, h)
    wx = (noise(w, h, 24, 12, seed + 1) - 0.5) * 2 * wob; wy = (noise(w, h, 24, 12, seed + 2) - 0.5) * 2 * wob
    rgb = np.empty((h, w, 3)); rgb[:] = gap_rgb; al = np.full((h, w), a_gap)
    rgb *= (0.92 + 0.16 * noise(w, h, 40, 20, seed + 3))[..., None]
    for (x, y, rw, rh, tone) in rects:
        for ox in (-w, 0, w):
            x0, x1 = int(max(0, x + ox - 3)), int(min(w, x + ox + rw + 3)); y0, y1 = int(max(0, y - 3)), int(min(h, y + rh + 3))
            if x1 <= x0 or y1 <= y0: continue
            sl = (slice(y0, y1), slice(x0, x1))
            px = X[sl] + wx[sl] - (x + ox + rw / 2); py = Y[sl] + wy[sl] - (y + rh / 2)
            qx = np.abs(px) - (rw / 2 - r); qy = np.abs(py) - (rh / 2 - r)
            d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
            m = np.clip(0.5 - d, 0, 1)
            v = (py / (rh / 2))                                   # -1 top .. 1 foot
            edge = np.exp(-np.maximum(-d, 0) / soft)
            c = np.array(tone) * colour
            sh = 1 + light * edge * np.clip(-v + 0.15, 0, 1) - dark * edge * np.clip(v + 0.25, 0, 1) - 0.05 * v
            lay = np.clip(c[None, None, :] * sh[..., None], 0, 1.2)
            lay[..., 2] += 0.02 * edge * np.clip(v, 0, 1)            # the shadow side a touch cooler
            rgb[sl] = mix(rgb[sl], lay, m); al[sl] = al[sl] * (1 - m) + a_piece * m
    return rgb, al

def brush(rgb, w, h, seed, k=0.10, cx=6, cy=22, k2=0.05):
    """broad dry-brush marks: long along x, + a fine grain"""
    n = noise(w, h, cx, cy, seed, 3) - 0.5; f = noise(w, h, 90, 60, seed + 7, 2) - 0.5
    return rgb * (1 + k * 2 * n + k2 * 2 * f)[..., None]

def brick(w, h):
    rects = []; courses = 16; ch = h / courses; bw = w / 14
    for r in range(courses):
        off = (r % 2) * bw / 2
        header = r % 8 == 7                                          # a course of headers now and then
        n = 28 if header else 14; ww = w / n
        for i in range(n):
            t = rng.normal(0, 1); tone = np.array([1 + 0.07 * t, 1 + 0.05 * t + rng.normal(0, 0.02), 1 + 0.05 * t + rng.normal(0, 0.025)])
            if rng.random() < 0.10: tone *= np.array([0.80, 0.76, 0.80])          # a burnt one
            elif rng.random() < 0.10: tone *= np.array([1.10, 1.13, 1.06])         # a pale one
            rects.append((i * ww + (off if not header else 0) + 1.6, r * ch + 1.6, ww - 3.2, ch - 3.2, tone))
    base = np.array([0.86, 0.86, 0.86])
    rgb, al = pieces(w, h, rects, hexc("#cdbfae") * 0.80, base, r=4, a_gap=0.30, seed=11, light=0.20, dark=0.26, soft=4.5)
    rgb = brush(rgb, w, h, 21, 0.10, 5, 18)
    # chips: the mortar colour shows at a few corners; soot under nothing in particular
    n = noise(w, h, 60, 34, 33, 2); chip = sm(0.86, 0.91, n)
    rgb = mix(rgb, hexc("#e2d3c0") * 0.92, chip * 0.55); al = al * (1 - 0.5 * chip)
    big = noise(w, h, 4, 3, 35, 2); rgb *= (0.93 + 0.14 * big)[..., None]
    return rgb, al

def stone(w, h):
    rects = []; n = 4
    for r in range(2):
        for i in range(n):
            ww = w / n; t = rng.normal(0, 0.025)
            rects.append((i * ww + (r % 2) * ww / 2 + 1.5, r * h / 2 + 1.5, ww - 3, h / 2 - 3, np.array([1 + t, 1 + t, 1 + t * 1.4])))
    rgb, al = pieces(w, h, rects, hexc("#8d7f70"), hexc("#e6dac4"), r=6, a_piece=0.55, a_gap=0.4, seed=41, light=0.10, dark=0.17, soft=8)
    rgb = brush(rgb, w, h, 43, 0.07, 6, 8)
    pit = sm(0.76, 0.84, noise(w, h, 120, 16, 45, 2)); return rgb * (1 - 0.14 * pit)[..., None], al

def paving(w, h):
    rects = []
    for r in range(2):
        for i in range(2):
            t = rng.normal(0, 0.03) + (0.05 if (r + i) % 2 else -0.02); rects.append((i * w / 2 + 2.2, r * h / 2 + 2.2, w / 2 - 4.4, h / 2 - 4.4, np.array([1 + t, 1 + t, 1 + t])))
    rgb, al = pieces(w, h, rects, hexc("#7d7266"), hexc("#cfc3b2"), r=9, wob=1.2, a_piece=0, a_gap=0, seed=51, light=0.10, dark=0.10, soft=9)
    X, Y = grid(w, h)
    rgb = brush(rgb, w, h, 53, 0.08, 5, 9)
    rgb *= (0.94 + 0.12 * noise(w, h, 3, 3, 55, 2))[..., None]
    # broom finish, gum, a hairline crack
    rgb *= (1 + 0.018 * np.sin(X * 0.9 + 6 * noise(w, h, 5, 5, 56)))[..., None]
    for k in range(13):
        gx, gy, gr = rng.random() * w, rng.random() * h, 3 + rng.random() * 4
        d = np.hypot((X - gx + w / 2) % w - w / 2, ((Y - gy + h / 2) % h - h / 2) * 1.25); rgb = mix(rgb, hexc("#8b8078"), sm(gr + 1.5, gr - 1.5, d) * 0.55)
    cx = 330 + 26 * np.sin(Y / 41.0) + 9 * np.sin(Y / 11.0); d = np.abs(X - cx); rgb = mix(rgb, hexc("#7a6e64"), sm(2.2, 0.4, d) * sm(250, 285, Y) * sm(470, 440, Y) * 0.35)
    return rgb, al

def asphalt(w, h):
    base = np.empty((h, w, 3)); base[:] = hexc("#5d5a63")
    rgb = brush(base, w, h, 61, 0.10, 4, 4, 0.10)
    s = noise(w, h, 128, 128, 63, 2); rgb = mix(rgb, hexc("#8a8590"), sm(0.74, 0.86, s) * 0.55); rgb = mix(rgb, hexc("#45424c"), sm(0.26, 0.14, s) * 0.5)
    X, Y = grid(w, h)
    # a tar snake (patches + manholes are laid by the block itself, so they don't repeat)
    X, Y = grid(w, h)
    c = 350 + 38 * np.sin(Y / h * 2 * np.pi) + 12 * np.sin(Y / h * 6 * np.pi); rgb = mix(rgb, hexc("#3d3a44"), sm(4, 1.5, np.abs(X - c)) * 0.30)
    return rgb, np.zeros((h, w))

def awning(w, h):
    X, Y = grid(w, h); n = 10; sw = w / n
    u = (X + (noise(w, h, 8, 3, 71) - 0.5) * 3) % (2 * sw); stripe = sm(0, 2, u) * sm(sw + 1, sw - 1, u)     # 1 = the shop's colour
    cream = hexc("#f7ecd8")
    rgb = np.empty((h, w, 3)); rgb[:] = cream; rgb = mix(rgb, np.array([0.95, 0.95, 0.95]), stripe); al = stripe * 1.0
    v = Y / h; rgb *= (1.05 - 0.13 * sm(0.0, 0.9, v))[..., None]
    fold = 0.5 + 0.5 * np.cos((X % sw) / sw * 2 * np.pi); rgb *= (0.90 + 0.12 * fold)[..., None]       # cloth sags between the ribs
    seam = sm(2.5, 0.8, np.minimum(X % sw, sw - X % sw)); rgb *= (1 - 0.18 * seam)[..., None]
    rgb = brush(rgb, w, h, 73, 0.05, 20, 5); dirt = sm(0.62, 0.95, noise(w, h, 30, 3, 75)) * sm(0.35, 1, v)
    return mix(rgb, hexc("#8a7a66"), dirt * 0.28), al

def panel(w, h):
    """painted wood: raised panels every metre (bulkheads, sign boards' frames); the paint is worn at the corners"""
    X, Y = grid(w, h); pw = w / 4; x = X % pw
    rgb = np.empty((h, w, 3)); rgb[:] = 0.88; al = np.ones((h, w))
    qx = np.abs(x - pw / 2) - (pw / 2 - 24); qy = np.abs(Y - h / 2) - (h / 2 - 22)
    d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - 5
    top = np.clip(-(Y - h / 2) / (h / 2), -1, 1)
    groove = np.exp(-(np.abs(d) / 3.2) ** 2); rgb *= (1 - 0.34 * groove)[..., None]
    rise = np.exp(-(np.abs(d + 8) / 4.5) ** 2); rgb *= (1 + 0.16 * rise * top)[..., None]
    st = sm(1.4, 0.4, np.abs(x)) + sm(1.4, 0.4, np.abs(x - pw)); rgb *= (1 - 0.4 * np.clip(st, 0, 1))[..., None]
    rgb = brush(rgb, w, h, 81, 0.07, 10, 6)
    e = np.minimum(np.minimum(Y, h - Y), np.minimum(x, pw - x)); wear = sm(0.58, 0.72, noise(w, h, 48, 12, 83)) * np.exp(-e / 7.0)
    rgb = mix(rgb, hexc("#c9a678"), wear * 0.75); al *= 1 - wear * 0.8
    foot = sm(0.75, 1.0, Y / h); rgb = mix(rgb, hexc("#6b5b4c"), foot * 0.22 * noise(w, h, 24, 4, 85))
    return rgb, al

def cornice(w, h):
    """pressed tin: a bead, a row of dentils, a flat - soft neutral that takes the trim colour"""
    X, Y = grid(w, h); rgb = np.empty((h, w, 3)); rgb[:] = 0.90
    prof = [(0, 14, 1.06), (14, 20, 0.70), (20, 34, 1.0), (34, 38, 0.72)]
    for a, b, k in prof: rgb[int(a):int(b)] *= k
    n = 32; dw = w / n; x = X % dw; tooth = sm(2, 4, x) * sm(dw * 0.66, dw * 0.66 - 2, x); band = sm(38, 40, Y) * sm(64, 62, Y)
    rgb *= (1 - band * (0.45 * (1 - tooth)) + band * tooth * 0.05)[..., None]
    rgb[64:68] *= 0.68; rgb *= (1 - 0.10 * sm(68, 96, Y))[..., None]
    rgb = brush(rgb, w, h, 91, 0.07, 9, 5); drip = sm(0.60, 0.85, noise(w, h, 70, 1, 93, 1)) * sm(10, 90, Y)
    return mix(rgb, hexc("#8f7f6d"), drip * 0.30), np.full((h, w), 0.9)

def shutter(w, h):
    X, Y = grid(w, h); s = h / 6; v = (Y % s) / s; rgb = np.empty((h, w, 3)); rgb[:] = 0.86
    rgb *= (0.72 + 0.42 * np.sin(np.pi * np.clip(v * 1.1, 0, 1)) ** 0.7)[..., None]
    return brush(rgb, w, h, 101, 0.07, 14, 6), np.full((h, w), 0.8)

def roof(w, h):
    rgb = np.empty((h, w, 3)); rgb[:] = hexc("#6a6470"); rgb = brush(rgb, w, h, 111, 0.14, 8, 3, 0.12); return rgb, np.full((h, w), 0.35)
def paint(w, h):
    X, Y = grid(w, h); rgb = np.empty((h, w, 3)); rgb[:] = 0.93; rgb *= (1.05 - 0.12 * Y / h)[..., None]; return brush(rgb, w, h, 121, 0.05, 6, 3, 0.02), np.ones((h, w))
def iron(w, h):
    rgb = np.empty((h, w, 3)); rgb[:] = 0.80; rgb = brush(rgb, w, h, 131, 0.10, 20, 4); rust = sm(0.66, 0.86, noise(w, h, 40, 5, 133)); return mix(rgb, hexc("#a35f3a"), rust * 0.5), 1 - rust * 0.6
def bark(w, h):
    X, Y = grid(w, h); n = noise(w, h, 40, 2, 141, 3); rgb = np.empty((h, w, 3)); rgb[:] = hexc("#8a6a52"); rgb *= (0.70 + 0.60 * n)[..., None]
    patch = sm(0.62, 0.70, noise(w, h, 16, 3, 143)); return mix(rgb, hexc("#cdbb93"), patch * 0.6), np.zeros((h, w))      # a London plane's peeling bark
def leaves(w, h):
    """clumps of fat leaves, light on the upper ones"""
    X, Y = grid(w, h); rgb = np.empty((h, w, 3)); rgb[:] = np.array([0.42, 0.44, 0.40])
    r = np.random.default_rng(151)
    for k in range(1500):
        cx, cy = r.random() * w, r.random() * h; a = r.random() * np.pi; L = 13 + r.random() * 9; W = L * 0.52; lum = 0.55 + 0.5 * (k / 1500) + r.normal(0, 0.05)
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                x, y = cx + ox, cy + oy
                if x < -30 or x > w + 30 or y < -30 or y > h + 30: continue
                x0, x1, y0, y1 = int(max(0, x - 26)), int(min(w, x + 26)), int(max(0, y - 26)), int(min(h, y + 26))
                if x1 <= x0 or y1 <= y0: continue
                px, py = X[y0:y1, x0:x1] - x, Y[y0:y1, x0:x1] - y; u = px * np.cos(a) + py * np.sin(a); v = -px * np.sin(a) + py * np.cos(a)
                t = np.clip((u / L + 1) / 2, 0, 1); d = np.abs(v) - W * np.sin(np.pi * t) ** 0.8; m = np.clip(0.5 - d, 0, 1) * (np.abs(u) < L)
                c = np.array([lum * (1.0 + 0.05 * r.normal()), lum * 1.02, lum * 0.92]) ; sh = 1 + 0.12 * np.sign(v) * (np.abs(v) > 0.8) - 0.12 * (np.abs(v) <= 0.8)
                rgb[y0:y1, x0:x1] = mix(rgb[y0:y1, x0:x1], c[None, None] * sh[..., None], m)
    return rgb, np.ones((h, w))

def bleed(im):
    """the cut-out's colour carried out past its edge (no dark fringe once it's small)"""
    a = np.asarray(im).astype(float) / 255; al = a[..., 3]
    if im.getextrema()[3][0] > 0 or al.mean() > .97 or im.size[0] != 2 * im.size[1]: return im
    from PIL import ImageFilter
    rgb, w = a[..., :3] * al[..., None], al.copy(); out = a[..., :3].copy(); done = al > .5
    for r in (2, 5, 12, 30):
        B = lambda c: np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) / 255.0
        bw = B(w); fill = np.stack([B(rgb[..., k]) for k in range(3)], -1) / np.maximum(bw, 1e-3)[..., None]; m = ~done & (bw > .02); out[m] = fill[m]; done |= m
    return Image.fromarray((np.clip(np.dstack([out, al]), 0, 1) * 255).astype(np.uint8), "RGBA")

if __name__ == "__main__":
    out = sys.argv[1]; pics = sys.argv[2] if len(sys.argv) > 2 else None
    A = np.zeros((SIZE, SIZE, 4)); A[..., :3] = 0.5
    F = dict(brick=brick, paving=paving, asphalt=asphalt, stone=stone, awning=awning, panel=panel, cornice=cornice, shutter=shutter, roof=roof, paint=paint, leaves=leaves, bark=bark, iron=iron)
    for k, (x, y, w, h, mw, mh) in BANDS.items():
        rgb, al = F[k](w, h); A[y:y + h, x:x + w, :3] = np.clip(rgb, 0, 1); A[y:y + h, x:x + w, 3] = np.clip(al, 0, 1)
    import paint_misc
    for k, f in paint_misc.ALL.items(): x, y, w, h = PICS[k]; A[y:y + h, x:x + w] = f()
    if pics:
        for k, (x, y, w, h) in PICS.items():
            f = os.path.join(pics, k + ".png")
            if os.path.exists(f):
                im = Image.open(f).convert("RGBA"); A[y:y + h, x:x + w] = np.stack([np.asarray(c.resize((w, h), Image.LANCZOS)) / 255.0 for c in bleed(im).split()], -1)        # (channel by channel: a joint resize loses the colour where alpha is 0)
    A[..., 3] = 0.5 + 0.5 * A[..., 3]          # (alpha lives in the upper half: some browsers drop the colour under an alpha of 0 - material.js undoes it)
    Image.fromarray((A * 255 + 0.5).astype(np.uint8), "RGBA").save(out); print("painted", out)
