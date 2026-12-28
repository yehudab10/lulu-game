"""The marble, made of numbers (nobody's photograph): a square of 5 m that repeats without a seam. python marble.py <out dir>  -> marble_c.webp (its color) and marble_n.webp (which way it leans, x and y; how smooth it is)"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
N = 1024; rng = np.random.default_rng(11); f = np.fft.fftfreq(N) * N; fr = np.hypot(*np.meshgrid(f, f)); fr[0, 0] = 1
def noise(p, lo=1, hi=400, sx=1., sy=1.):          # periodic noise, its strength falling with 1/frequency^p
    g = np.hypot(*np.meshgrid(f * sx, f * sy)); g[0, 0] = 1; F = np.fft.fft2(rng.normal(size=(N, N))) * g ** -p * (fr >= lo) * (fr <= hi); q = np.fft.ifft2(F).real; return (q - q.mean()) / q.std()
Y, X = np.mgrid[0:N, 0:N].astype(float); at = lambda A, dx, dy: map_coordinates(A, [Y + dy, X + dx], order=1, mode='wrap'); w1, w2 = noise(1.9, 1, 40), noise(1.9, 1, 40)
def veins(lo, hi, warp, sharp): v = at(noise(1.6, lo, hi, 1.7, .8), w1 * warp, w2 * warp); return np.exp(-(np.abs(v) / sharp) ** 1.3)
big = noise(1.8, 1, 9); cloud = noise(1.7, 2, 60); v1, v2, v3 = veins(1, 7, 34, .035) * np.clip(.5 + .7 * noise(1.8, 1, 5), 0, 1), veins(3, 18, 22, .05) * np.clip(.35 + .6 * noise(1.6, 2, 9), 0, 1), veins(8, 60, 12, .10); fine = noise(.7, 40, 480); pit = np.clip(noise(.9, 60, 300) - 2.1, 0, 1)
tone = .905 + .030 * big * .6 + .022 * cloud + .010 * fine; c = np.stack([tone * 1.0, tone * .975, tone * .925], -1); gray = np.array([.62, .60, .575]); rust = np.array([.80, .66, .47])
for v, k, col in ((v1, .55, gray), (v2, .34, gray * 1.05), (v3, .10, gray * 1.1), (np.clip(cloud - 1.1, 0, 1) * .8, .20, rust), (gaussian_filter(v1, 6, mode='wrap'), .30, rust)): c = c * (1 - (v * k)[..., None]) + col * (v * k)[..., None]
c *= (1 - .35 * pit)[..., None]; h = .55 * noise(1.5, 2, 26) + .30 * noise(1.1, 20, 200) + .10 * fine - 2.4 * pit - .5 * v1 - .3 * v2; dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)), (np.roll(h, -1, 0) - np.roll(h, 1, 0)); k = .30; sm = np.clip(.74 + .10 * cloud * .5 - .25 * pit - .12 * v3 + .05 * fine, 0, 1)
im = lambda a: Image.fromarray(np.round(np.clip(a, 0, 1) * 255).astype(np.uint8)); im(c).save(sys.argv[1] + '/marble_c.webp', quality=86, method=6); im(np.stack([.5 - dx * k, .5 - dy * k, sm], -1)).save(sys.argv[1] + '/marble_n.webp', quality=88, method=6)
