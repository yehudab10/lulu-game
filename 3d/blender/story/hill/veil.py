"""A tile of smoke that repeats, for the sky of look/hill.js: python3 veil.py <out folder>  (assets/story/jerusalem/hill)"""
import sys, os, numpy as np, cv2
out = sys.argv[1]
def put(n, rgb, a, q, qa=80):
    cv2.imwrite(os.path.join(out, n + ".webp"), (np.clip(rgb, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); cv2.imwrite(os.path.join(out, n + "a.webp"), cv2.cvtColor((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_WEBP_QUALITY, qa])
def tile(n, c, seed, oct=6):      # noise that repeats
    r = np.random.default_rng(seed); o = np.zeros((n, n)); a = 1; t = 0
    for k in range(oct):
        m = c * 2 ** k
        if m > n // 2: break
        g = np.pad(r.random((m, m)), 4, mode="wrap"); s = n // m; o += a * cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)[4 * s:4 * s + n, 4 * s:4 * s + n]; t += a; a *= .52
    o /= t; return (o - o.min()) / (o.max() - o.min())
n = 512; f = tile(n, 4, 3); wx, wy = tile(n, 4, 11, 4) - .5, tile(n, 4, 12, 4) - .5; yy, xx = np.mgrid[0:n, 0:n]; g = cv2.remap(np.pad(f, 128, mode="wrap").astype(np.float32), ((xx + wx * 110) + 128).astype(np.float32), ((yy + wy * 110) + 128).astype(np.float32), cv2.INTER_LINEAR); g2 = cv2.GaussianBlur(np.pad(g, 64, mode="wrap"), (0, 0), 7)[64:-64, 64:-64]; rim = np.clip(.5 + 1.9 * (g2 - np.roll(g2, (18, -12), (0, 1))), 0, 1); g = .55 * g + .45 * g2; soft = tile(n, 2, 21, 4)
put("veil", np.dstack([np.clip((g - .5) * 1.5 + .5, 0, 1), rim, soft]), np.ones((n, n)), 78, 10)
print({f: os.path.getsize(os.path.join(out, f)) for f in sorted(os.listdir(out))}, sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)))
