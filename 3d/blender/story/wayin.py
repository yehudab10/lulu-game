"""The way in, close up: the stone, and the table that changes under it (script/1-the-way-in.md, part 3). python wayin.py <out dir>"""
import sys, os, json, struct, numpy as np
from paint import *
from PIL import Image
import sdf as S, cloth as C
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
R0, H0, HOLE, OFF = 1.7, .85, .40, .20          # cm: 3.4 wide, 1.7 high, hole 0.8, two millimetres off the middle
CHIP = np.array([1.55, .15, -1.25])
STATE = 'worn'                                        # 'worn': the kitchen's and Spain's · 'pebble': Egypt in the morning, no hole yet · 'new': Egypt at noon, freshly drilled, the hole exactly in the middle
def n3(p, f, sd): q = p * f; return (np.sin(q[:, 0] * 1.7 + sd + 1.3 * np.sin(q[:, 1] * 1.1 + sd)) + np.sin(q[:, 1] * 2.1 + 2 * sd + 1.1 * np.sin(q[:, 2] * 1.3)) + np.sin(q[:, 2] * 1.9 + 3 * sd + 1.2 * np.sin(q[:, 0] * .9 + sd))) / 3
def stone(p):
    r = np.hypot(p[:, 0], p[:, 2]); a = np.arctan2(p[:, 2], p[:, 0]); dome = np.where(p[:, 1] > 0, H0 * (1 - .46 * (r / R0) ** 2.0), H0 * (1 - .04 * (r / R0) ** 4));          # flat below, a low dome above (facts/1-egypt-town.md, 5)
    q = np.stack([r - (R0 - .34), np.abs(p[:, 1]) - (dome - .34)], -1); d = np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - .34 + (.035 * np.cos(2 * a + .6) + .02 * np.sin(5 * a)) * np.clip(r / 1.1, 0, 1) ** 2
    if STATE != 'worn':
        if STATE == 'new': h = .36 + .05 * np.exp(-((np.abs(p[:, 1]) - H0) / .12) ** 2) - r; d = -S.smin(-d.astype(np.float32), -h.astype(np.float32), .05)
        return (d + .020 * n3(p, 1.6, 1.) + .010 * n3(p, 5., 2.) + .003 * n3(p, 19., 3.)).astype(np.float32)
    h = .40 + .09 * np.exp(-((np.abs(p[:, 1]) - H0) / .16) ** 2) - np.hypot(p[:, 0] - OFF, p[:, 2]); d = -S.smin(-d.astype(np.float32), -h.astype(np.float32), .10)
    g = .13 - np.hypot(p[:, 1] - H0 * .98, p[:, 2] + .02) ; g = np.where(p[:, 0] > OFF, g, -1.); d = np.maximum(d, g * .9)                         # the groove a cord wore, from the hole to the rim
    ch = .98 - np.linalg.norm(p * [1, .8, 1] - CHIP, axis=1) + .05 * n3(p, 6., 4.); d = np.maximum(d, ch)                                          # what broke off that night in Egypt: about two fingernails, at one side
    sc = (p[:, 0] * -.62 + p[:, 1] * .55 + p[:, 2] * .56) - 1.56; d = np.maximum(d, sc)                                                    # the scrape: somebody went at it with a knife
    return (d + .012 * n3(p, 3.1, 1.) + .006 * n3(p, 8., 2.) + .003 * n3(p, 21., 3.)).astype(np.float32)
def look(p, n):
    """what color the stone is there"""
    c = np.tile(np.array([.74, .68, .57]), (len(p), 1)); t = n3(p, 2.2, 5.); c *= (1 + .09 * t + .06 * n3(p, 9., 6.))[:, None]; mix = lambda col, a: c.__iadd__((np.array(col) - c) * np.clip(a, 0, 1)[:, None])
    if STATE != 'worn':
        r = np.hypot(p[:, 0], p[:, 2]); mix([.63, .55, .44], .40 * np.clip(n3(p, 4., 8.) + .2, 0, 1))
        if STATE == 'new': mix([.95, .93, .88], .95 * np.exp(-(np.maximum(r - .36, 0) / .16) ** 2) + .35 * np.exp(-(np.maximum(r - .36, 0) / .5) ** 2))
        return np.clip(c, 0, 1)
    r = np.hypot(p[:, 0], p[:, 2]); mix([.60, .50, .38], .45 * np.exp(-((r - 1.62) / .16) ** 2)); burn = 1 / (1 + np.exp(-(-p[:, 1] * 3.2 + p[:, 0] * -.55 + .55 * t - .25) * 3.4)); mix([.12, .10, .09], .93 * burn); mix([.33, .25, .19], .55 * np.exp(-((burn - .45) / .22) ** 2))
    ch = np.exp(-np.abs(np.linalg.norm(p * [1, .8, 1] - CHIP, axis=1) - .98 - .05 * n3(p, 6., 4.)) / .05); mix([.80, .74, .63], .55 * ch); mix([.45, .36, .27], .25 * ch * (n3(p, 7., 9.) > .1))
    sc = np.exp(-(((p[:, 0] * -.62 + p[:, 1] * .55 + p[:, 2] * .56) - 1.55) / .035) ** 2); st = .5 + .5 * np.sin((p[:, 0] * .7 + p[:, 2] * .75) * 46 + 2 * t); mix([.86, .81, .71], sc * (.55 + .4 * st)); mix([.40, .32, .24], .5 * sc * (st < .16))
    mix([.42, .33, .25], .7 * np.exp(-((np.hypot(p[:, 0] - OFF, p[:, 2]) - .42) / .09) ** 2)); mix([.93, .92, .88], 1. * (np.linalg.norm(p - [-.95, .70, .95], axis=1) + .05 * n3(p, 14., 2.) < .14)); return np.clip(c, 0, 1)
def make_stone():
    X, T = C.solid(stone, (-2, -1.2, -2), (2, 1.2, 2), .062); import person as P; X, T = P.decimated(X, T, min(1., 2200 / len(T))); X = X.astype(np.float32); N = S.grad(stone, X, .03); N /= np.linalg.norm(N, axis=1)[:, None]
    # a picture in three parts: from above, from below, the rim rolled out
    W, H = 768, 384; pic, nrm = np.zeros((H, W, 3), np.float32), np.zeros((H, W, 3), np.float32); nrm[..., 1] = 1; ao = np.ones((H, W), np.float32); m = 256
    def fill(x0, y0, P3, D):
        h, w = P3.shape[:2]; p = P3.reshape(-1, 3).astype(np.float32).copy(); d = D.reshape(-1, 3).astype(np.float32)
        for _ in range(70): p += d * np.clip(stone(p), -.2, .2)[:, None] * .8
        n = S.grad(stone, p, .02); n /= np.linalg.norm(n, axis=1)[:, None]; pic[y0:y0 + h, x0:x0 + w] = look(p, n).reshape(h, w, 3); nrm[y0:y0 + h, x0:x0 + w] = n.reshape(h, w, 3); o = np.ones(len(p)); 
        for q in (.05, .12, .3): o -= np.clip(q - stone(p + n * q), 0, None) / q * .3
        ao[y0:y0 + h, x0:x0 + w] = np.clip(o, .1, 1).reshape(h, w)
    g = (np.arange(m) + .5) / m * 4 - 2; x, z = np.meshgrid(g, g)
    for i, sy in enumerate((1, -1)): fill(i * m, 0, np.stack([x, 0 * x + 1.3 * sy, z], -1), np.tile([0, -sy, 0], (m, m, 1)))
    a, y = np.meshgrid((np.arange(W) + .5) / W * TAU, 1 - (np.arange(128) + .5) / 128 * 2); fill(0, 256, np.stack([np.cos(a) * 2.1, y, np.sin(a) * 2.1], -1), np.stack([-np.cos(a), 0 * a, -np.sin(a)], -1))
    e = P.unweld if hasattr(P, 'unweld') else None; tn = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); tn /= np.linalg.norm(tn, axis=1)[:, None] + 1e-9; T = np.where(((tn * N[T].mean(1)).sum(1) > 0)[:, None], T, T[:, ::-1]); tn = N[T].mean(1); kind = np.where(tn[:, 1] > .62, 0, np.where(tn[:, 1] < -.62, 1, 2)); cen = X[T].mean(1); OFF = globals()['OFF'] if STATE == 'worn' else 0.; kind[np.hypot(cen[:, 0] - OFF, cen[:, 2]) < .47] = np.where(cen[np.hypot(cen[:, 0] - OFF, cen[:, 2]) < .47, 1] > 0, 0, 1)
    V = []; key = {}; I = []
    for t, k_ in zip(T, kind):
        an = np.arctan2(X[t][:, 2], X[t][:, 0]) % TAU; an = np.where((an.max() - an.min() > np.pi) & (an < np.pi), an + TAU, an)
        for j, v in enumerate(t):
            u = ((X[v, 0] + 2) / 4 * m + k_ * m, (X[v, 2] + 2) / 4 * m) if k_ < 2 else (an[j] / TAU * W, 256 + (1 - X[v, 1]) / 2 * 128); q = (int(v), int(k_), round(float(u[0]))); 
            if q not in key: key[q] = len(V); V.append((*X[v], *N[v], u[0] / W, u[1] / H))
            I.append(key[q])
    return np.array(V, np.float32), np.array(I, np.uint16), pic, nrm, ao
TAU = 2 * np.pi
CM = 1536 / 72.                                      # the table's pictures: 72 × 54 cm on 1536 × 1152
def cloth_table(rng, w=1536, h=1152):
    big = _cloth(np.random.default_rng(3), w * 2, h * 2); f = lambda a: a.reshape(h, 2, w, 2, *a.shape[2:]).mean((1, 3)); return f(big[0]), f(big[1]), big[2]
def _cloth(rng, w, h):
    """a plastic tablecloth with flowers, from the store on the corner: cream, a print that repeats, fold lines from the package"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); c = np.tile(np.array([.90, .86, .75], np.float32), (h, w, 1)); m = lambda col, a: c.__iadd__((np.array(col, np.float32) - c) * np.clip(a, 0, 1)[..., None]); s = 510.; Z = 3.
    for ln in (0, .5): m([.79, .82, .74], .35 * (np.abs(((x / s + ln) % 1) - .5) < .012)); m([.79, .82, .74], .35 * (np.abs(((y / s + ln) % 1) - .5) < .012))
    petals = [('#c8463c', '#e9b23f', 5, 63), ('#d98aa0', '#f0d27a', 6, 51), ('#5f7fb4', '#f3e3a8', 5, 42)]
    for i in range(-1, int(w / s) + 2):
        for j in range(-1, int(h / s) + 2):
            for q, (dx, dy) in enumerate(((.0, .0), (.42, .30), (-.28, .36))):
                col, mid, n, r = petals[(q + (i + j) % 2) % 3]; cx, cy = (i + .5 + dx + .25 * (j % 2)) * s, (j + .5 + dy) * s; x0, x1, y0, y1 = [int(min(max(q_, 0), n_)) for q_, n_ in ((cx - 270, w), (cx + 270, w), (cy - 270, h), (cy + 270, h))]
                if x1 - x0 < 2 or y1 - y0 < 2: continue
                part = c[y0:y1, x0:x1]; m = lambda col, a: part.__iadd__((np.array(col, np.float32) - part) * np.clip(a, 0, 1)[..., None]); dx_, dy_ = x[y0:y1, x0:x1] - cx, y[y0:y1, x0:x1] - cy; d = np.hypot(dx_, dy_); near = d < 270
                if not near.any(): continue
                a = np.arctan2(dy_, dx_) + i + q; 
                for t in (.6, 2.5, 4.4): lx, ly = dx_ - np.cos(t + q) * r * 1.65, dy_ - np.sin(t + q) * r * 1.65; u = lx * np.cos(t + q) + ly * np.sin(t + q); v = -lx * np.sin(t + q) + ly * np.cos(t + q); m([.36, .50, .30], .85 * ((u / (r * .95)) ** 2 + (v / (r * .34 * (1.05 - .4 * u / r))) ** 2 < 1)); m([.26, .38, .22], .5 * (np.abs(v) < 3.3) * (np.abs(u) < r * .8))
                e = d / (r * (.72 + .34 * np.abs(np.cos(a * n / 2)))); m(hexc(col), .92 * np.clip((1.02 - e) * 9, 0, 1)); m(hexc(col) * .72, .5 * np.exp(-((e - .55) / .25) ** 2) * (np.abs(np.sin(a * n / 2)) > .9)); m(hexc(mid), .95 * np.clip((.30 - d / r) * 14, 0, 1))
    hgt = .15 * noise(h, w, 780, rng) + .8 * np.exp(-((x - w * .335) / 15) ** 2) + .7 * np.exp(-((y - h * .70) / 15) ** 2) + .06 * noise(h, w, 27, rng); return c, hgt, 1.2
def wood_table(rng, w=1536, h=1152):
    c, hg, dp = _wood(rng, 1024, 768); return np.clip(resize(c, h, w), 0, 1), resize(hg, h, w), dp
def _wood(rng, w, h):
    """an old table in a kitchen in Spain: three planks, washed pale along the grain, cut into for thirty years, a ring from a hot pot, a drop of wax"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); warp = 13 * noise(h, w, 210, rng) + 4 * noise(h, w, 60, rng); pl = np.array([-9., h * .335, h * .705, h + 9]); k = np.searchsorted(pl, y[:, 0]) - 1; tone = np.array([1.0, .90, 1.06])[np.clip(k, 0, 2)][:, None]; yy = y + warp + 400 * np.clip(k, 0, 2)[:, None]
    kn = [(230, 120, 26), (770, 600, 20), (610, 330, 15)]; 
    for cx, cy, r in kn: d = np.hypot((x - cx) * .45, y - cy); yy = yy + np.sign(y - cy) * r * 1.5 * np.exp(-(d / (r * 2.2)) ** 2)
    g1 = np.sin(yy * .23 + 2.2 * noise(h, w, 330, rng)); fine = gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), (.7, 26)); fine /= fine.std(); g = .5 * g1 + .5 * fine; c = np.array([.47, .335, .215], np.float32) * (tone * (1 + .13 * g + .10 * noise(h, w, 240, rng)))[..., None]; hgt = .28 * fine + .25 * g1; m = lambda col, a: c.__iadd__((np.array(col, np.float32) - c) * np.clip(a, 0, 1)[..., None])
    for cx, cy, r in kn: d = np.hypot((x - cx) * .75, y - cy); m([.20, .12, .08], .75 * np.exp(-(d / (r * .55)) ** 2)); m([.27, .17, .11], .4 * np.exp(-((d - r * .8) / 3) ** 2))
    for p in pl[1:3]: e = np.exp(-((y - p - 2.5 * noise(h, w, 300, rng)) / 2.6) ** 2); m([.07, .045, .035], .95 * e); hgt -= 7 * e
    m([.62, .49, .35], .30 * np.clip(noise(h, w, 330, rng, False, 2) * 1.3, 0, 1))
    for i in range(110):                                                          # knife marks: most of them where bread and onions were cut
        hub = rng.random() < .75; cx, cy = (rng.normal(w * .57, 135), rng.normal(h * .46, 105)) if hub else (rng.uniform(0, w), rng.uniform(0, h)); a = rng.normal(-.5, .28) if rng.random() < .8 else rng.uniform(0, 3.1); L = rng.uniform(26, 120); u = (x - cx) * np.cos(a) + (y - cy) * np.sin(a); v = -(x - cx) * np.sin(a) + (y - cy) * np.cos(a) + rng.uniform(-.0011, .0011) * u * u; q = np.clip(1 - (u / L) ** 2, 0, 1) ** .5; dp = rng.uniform(.35, 1.); wd = rng.uniform(.7, 1.35); e = q * np.exp(-(v / wd) ** 2) * dp; m([.13, .08, .055], .85 * e); m([.70, .57, .42], .36 * q * np.exp(-((v - wd * 1.9) / 1.1) ** 2) * dp); hgt -= 5 * e
    d = np.hypot(x - 215, y - 545) + 5 * noise(h, w, 90, rng); m([.16, .10, .07], .55 * np.exp(-((d - 88) / 6) ** 2) * (.55 + .45 * noise(h, w, 70, rng))); m([.25, .16, .11], .18 * (d < 86)); d = np.hypot((x - 860) * .9, y - 215); m([.80, .70, .50], .8 * np.clip((15 - d) / 2.5, 0, 1)); hgt += 5 * np.clip((15 - d) / 4, 0, 1); return c, hgt, 1.5
def earth_table(rng, w=1536, h=1152):
    """trodden earth, from as near as the lamb sees it: dust, crumbs of straw lying on it, straw trodden in, a few grains of stone, one fine crack"""
    from PIL import ImageDraw
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); tr = noise(h, w, 420, rng); md = noise(h, w, 120, rng); fn = noise(h, w, 34, rng); gr = noise(h, w, 9, rng); c = np.tile(np.array([.56, .455, .335], np.float32), (h, w, 1)) * (1 + .055 * tr + .045 * md + .035 * fn + .05 * gr)[..., None]; hgt = 9 * tr + 4 * md + 2.2 * fn + 1.1 * gr; m = lambda col, a: c.__iadd__((np.array(col, np.float32) - c) * np.clip(a, 0, 1)[..., None])
    def bits(k, ln, wd, z=2):
        im = Image.new('F', (w * z, h * z)); d = ImageDraw.Draw(im)
        for i in range(k): px, py, a = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(0, np.pi); l = ln * rng.uniform(.3, 1.4) / 2; b = rng.uniform(-.22, .22); d.line([((px + np.cos(a + b * u) * l * u) * z, (py + np.sin(a + b * u) * l * u) * z) for u in (-1, -.5, 0, .5, 1)], fill=float(rng.uniform(.6, 1)), width=max(1, int(wd * z * rng.uniform(.6, 1.3))))
        return np.asarray(im.resize((w, h), Image.BILINEAR)).copy()
    old = gaussian_filter(bits(420, 60, 3.2), .9); m([.66, .55, .37], .55 * old); hgt += 1.5 * old                                                       # trodden in
    pb = np.zeros((h, w), np.float32)
    for i in range(120): cx, cy, r = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(3, 11) * rng.uniform(.6, 1); q = np.hypot((x - cx) * rng.uniform(.8, 1.2), (y - cy) * rng.uniform(.8, 1.2)); k = np.clip((r - q) / 2, 0, 1); pb = np.maximum(pb, k); hgt += 5 * np.sqrt(np.clip(1 - (q / r) ** 2, 0, 1)) * (r / 8)
    m([.68, .62, .53], .55 * pb)
    new = bits(150, 88, 4.6); sh = np.roll(gaussian_filter(new, 2.2), (4, 3), (0, 1)); c *= (1 - .42 * np.clip(sh, 0, 1) * (new < .3))[..., None]; m([.84, .70, .42], .95 * np.clip(new * 1.3, 0, 1)); hgt += 7 * gaussian_filter(new, .8)                                 # lying on it, with its little shadow
    return c, hgt, 1.15
def painted(c, hgt, deep, rng, flow, big):
    gy, gx = np.gradient(gaussian_filter(hgt, .8)); N = unit(np.stack([-gx * .22 * deep, -gy * .22 * deep, np.ones_like(gx)], -1)); A = np.concatenate([c, N], -1).astype(np.float32); fl = np.full(c.shape[:2], flow, np.float32) + .3 * noise(*c.shape[:2], 90, rng); j = np.array([.022, .020, .018, .05, .05, .02], np.float32); e = np.hypot(*np.gradient(gaussian_filter(c.mean(-1), 1.2))); e = np.clip(gaussian_filter(np.clip(e / .02, 0, 1), 2) * 1.6, 0, 1)
    D = dabs(A, fl, rng, big, 3., 'brush', 1.7, .3, None, False, j); D = dabs(A, fl, rng, big // 2, 3., 'brush', 1.4, .3, D, False, j * .7, where=np.clip(.35 + e, 0, 1)); q = (.55 + .40 * e)[..., None]; D = D * (1 - q) + A * q; D[..., 3:] = unit(D[..., 3:]); return D
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); q8 = lambda A: Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8))
    def one(nm):
        V, I, pic, nrm, ao = make_stone(); D = dabs(np.concatenate([pic, nrm], -1), noise(*pic.shape[:2], 60, np.random.default_rng(3)) * 3, np.random.default_rng(4), 11, 1.8, 'brush', 1.2, .4, None, False, np.array([.03, .03, .03, .04, .04, .04], np.float32)); pic = pic * .55 + D[..., :3] * .45; nrm = unit(nrm * .7 + D[..., 3:] * .3); q8(pic).save(out + f'/{nm}_c.webp', quality=90); q8(ao).save(out + f'/{nm}_ca.webp', quality=80); q8(nrm * .5 + .5).save(out + f'/{nm}_n.webp', quality=92); h = json.dumps(dict(n=len(V), t=len(I) // 3), separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(out + f'/{nm}.stone', 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + V.tobytes() + I.tobytes()); print('stone', len(V), len(I) // 3)
    if 'table' not in sys.argv[2:] and 'earth' not in sys.argv[2:] and 'egypt' not in sys.argv[2:]: one('stone')
    if 'egypt' in sys.argv[2:]:                                                  # python wayin.py <things dir> egypt → pebble.stone, new.stone
        for STATE in ('pebble', 'new'): one(STATE)
        sys.argv.append('stone')
    if 'stone' not in sys.argv[2:]:
        for n, f, fl, big, sd in (('a', cloth_table, .4, 18, 3), ('b', wood_table, .0, 30, 5), ('e', earth_table, .9, 14, 8)):
            if ('earth' in sys.argv[2:]) != (n == 'e'): continue                    # python wayin.py <ground dir> earth → earth_c, earth_n
            rng = np.random.default_rng(sd); c, hg, dp = f(rng); D = painted(c, hg, dp, rng, fl, big); nm = 'earth' if n == 'e' else 'table_' + n; q8(D[..., :3]).save(f'{out}/{nm}_c.webp', quality=86); q8(D[..., 3:] * .5 + .5).save(f'{out}/{nm}_n.webp', quality=84)
    for f in os.listdir(out):                                                    # the loader wants a gray picture beside each: here nothing but white
        if f.endswith(('_c.webp', '_n.webp')) and not os.path.exists(out + '/' + f[:-5] + 'a.webp'): Image.new('L', Image.open(out + '/' + f).size, 255).save(out + '/' + f[:-5] + 'a.webp', quality=50)
    print({f: os.path.getsize(out + '/' + f) // 1024 for f in sorted(os.listdir(out))})
