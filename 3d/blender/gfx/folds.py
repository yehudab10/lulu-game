"""Folds where the cloth has none, worked into the pictures a person has already (3d/docs/gfx/PROOFS.md, proof C). Nothing is added while the game runs.
   python folds.py <people dir> <out dir> oro mose …      (needs numpy, scipy, pillow; some seconds a person)
Sleeves and bodices are drawn as smooth tubes: their picture of directions is smooth, so every lamp makes one even gradient. Here a height is laid over them (rings that push together
at the elbow and the wrist, pulls from the armpit, gathers at the waist), and what follows from it goes three ways: the direction of the surface, how closed a valley is, and the paint
itself: a painter's light on the ridge and a cooler, deeper color in the valley. The last one is what the eye sees when the lamp is behind the lens."""
import sys, json, struct, numpy as np
from PIL import Image
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
from scipy.ndimage import gaussian_filter as blur
def read(p):
    b = open(p, 'rb').read(); L = struct.unpack('<I', b[4:8])[0]; m = json.loads(b[8:8 + L]); return m, lambda k: np.frombuffer(b, m['buf'][k][2], m['buf'][k][1], 8 + L + m['buf'][k][0])
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def noise(rng, u, v, fu, fv):       # soft, joins at u = 0 / 1
    g = rng.normal(size=(fv + 3, fu)); x = (u % 1) * fu; y = np.clip(v, 0, 1) * fv; i, j = np.floor(x).astype(int), np.floor(y).astype(int); a, b = x - i, y - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    return (g[j, i % fu] * (1 - a) + g[j, (i + 1) % fu] * a) * (1 - b) + (g[j + 1, i % fu] * (1 - a) + g[j + 1, (i + 1) % fu] * a) * b
ridge = lambda x: np.abs(np.sin(np.pi * x)) ** 1.35                 # a round back, a narrow valley: how cloth lies, the other way round from a wave
def sleeve(u, v, rng):              # u round the arm, v shoulder 0 … wrist 1. centimetres
    w = noise(rng, u, v, 4, 6) * .52 + noise(rng, u, v, 9, 14) * .16; h = 0
    for c, wide, n, amp, sl in ((.47, .15, 5.6, .62, 1), (.95, .13, 9., .40, -1), (.10, .16, 4.4, .42, 2)):       # elbow, wrist, below the shoulder
        k = np.exp(-((v - c) / wide) ** 2) * (.45 + .55 * step(-.6, .9, np.cos(2 * np.pi * (u - .25 * sl)) + .7 * noise(rng, u, v, 4, 4))); h = h + amp * k * ridge((v - c) * n / wide * .32 + .42 * sl * np.sin(2 * np.pi * u + sl) + w)
    return h + .22 * ridge(3 * u + .9 * v + w * 1.3) * (1 - np.exp(-((v - .47) / .2) ** 2))
def bodice(u, v, rng):              # u round the body (.5 = the breastbone), v neck 0 … waist 1
    w = noise(rng, u, v, 10, 5) * .28 + noise(rng, u, v, 22, 10) * .10; h = .48 * step(.55, 1., v) * ridge(19 * u + w * 1.4) * (.5 + .5 * step(-.5, .8, noise(rng, u, v, 9, 1)))
    for c in (.21, .79):            # pulls that fan out from the armpits
        s = 1 if c < .5 else -1; dx, dy = (u - c) * s * 2.4, v - .30; r = np.hypot(dx, dy) + 1e-3; a = np.arctan2(dy, dx); h = h + .55 * step(.62, .12, r) * step(.02, .10, r) * ridge(a * 2.3 + w) * step(-.9, .1, a) * step(1.9, 1.1, a)
    return h
def work(src, out, name, amount=1.):
    m, A = read(f'{src}/{name}.person'); uv = A('uv').reshape(-1, 2) / 65535.; X = A('pos').reshape(-1, 4)[:, :3] / m['q']
    C = np.asarray(Image.open(f'{src}/{name}_c.webp').convert('RGB'), np.float32) / 255; N = np.asarray(Image.open(f'{src}/{name}_n.webp').convert('RGB'), np.float32) / 255; O = np.asarray(Image.open(f'{src}/{name}_ca.webp').convert('L').resize(C.shape[1::-1]), np.float32) / 255; C, N, O = C.copy(), N.copy(), O.copy(); HH, WW = O.shape
    for rect, part, fn, seed in (('sleeve', 'sleeveL', sleeve, 5), ('bodice', 'bodice', bodice, 9)):
        if rect not in m['rects'] or part not in m['parts']: continue
        x0, y0, x1, y1 = m['rects'][rect]; w, h = x1 - x0, y1 - y0; a, n = m['parts'][part][:2]; q = np.c_[uv[a:a + n, 0] * WW - WW / 2 - x0, uv[a:a + n, 1] * HH - y0]; gx, gy = np.meshgrid(np.arange(w) + .5, np.arange(h) + .5)
        P = LinearNDInterpolator(q, X[a:a + n])(gx, gy); bad = np.isnan(P[..., 0]); P[bad] = NearestNDInterpolator(q, X[a:a + n])(gx[bad], gy[bad]); P = np.stack([blur(P[..., i], 3) for i in range(3)], -1)
        H = fn(gx / w, gy / h, np.random.default_rng(seed)) * amount; H = blur(H, (1.6, 1.6), mode=('nearest', 'wrap')); du, dv = np.gradient(P, axis=1), np.gradient(P, axis=0); lu, lv = np.linalg.norm(du, axis=2) + 1e-3, np.linalg.norm(dv, axis=2) + 1e-3
        G = np.clip(np.gradient(H, axis=1) / lu, -1.1, 1.1)[..., None] * du / lu[..., None] + np.clip(np.gradient(H, axis=0) / lv, -1.1, 1.1)[..., None] * dv / lv[..., None]; s = np.s_[y0:y1, WW // 2 + x0:WW // 2 + x1]
        t = N[s] * 2 - 1; t = t / (np.linalg.norm(t, axis=2)[..., None] + 1e-6) - G * 1.15; N[s] = t / np.linalg.norm(t, axis=2)[..., None] * .5 + .5
        cav = np.clip((H - blur(H, 9, mode=('nearest', 'wrap'))) / (.16 * amount), -1.6, 1.3); O[s] *= 1 + .30 * np.minimum(cav, 0); lum = 1 + .10 * np.maximum(cav, 0) + .16 * np.minimum(cav, 0); C[s] *= lum[..., None] * (1 + np.array([-.03, 0, .035]) * np.maximum(-cav, 0)[..., None])
    q8 = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); ca = Image.open(f'{src}/{name}_ca.webp').size
    q8(C).save(f'{out}/{name}_c.webp', quality=90, method=5); q8(N).save(f'{out}/{name}_n.webp', quality=90, method=5); q8(np.clip(O, .02, 1)).resize(ca).save(f'{out}/{name}_ca.webp', quality=80, method=5); print(name, 'folded')
if __name__ == '__main__':
    for n in sys.argv[3:]: work(sys.argv[1], sys.argv[2], n)
