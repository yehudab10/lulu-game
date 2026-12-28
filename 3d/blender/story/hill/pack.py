"""The painted pictures → what the game loads: python3 pack.py <folder of p-*.npy> <out folder>. Color and "how open" apart (look/pack.js), the light's way at sunrise, and a tile of smoke."""
import sys, os, numpy as np, cv2
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); Q = {"sunrise": 88, "night": 88, "siege": 88, "burning": 88, "steps": 86}
def put(n, rgb, a, q, qa=80):
    cv2.imwrite(os.path.join(out, n + ".webp"), (np.clip(rgb, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); cv2.imwrite(os.path.join(out, n + "a.webp"), cv2.cvtColor((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_WEBP_QUALITY, qa])
for k, q in Q.items():
    f = os.path.join(src, f"p-{k}.npy")
    if not os.path.exists(f): continue
    t = np.load(f); rgb, a = np.maximum(t[..., :3], 0), t[..., 3]
    # (the color goes on beyond the edge, or a dark hem comes with every smaller size)
    r, w = rgb * a[..., None], a.copy()
    for s in (2, 4, 8, 16, 32, 64): b = cv2.GaussianBlur(rgb * a[..., None], (0, 0), s); c = cv2.GaussianBlur(a, (0, 0), s)[..., None]; r = np.where(w[..., None] < .5, b / (c + 1e-5), r); w = np.where(c[..., 0] > .02, 1, w)
    keep = np.where(a[..., None] > .5, rgb, r); put(k, (keep / (1 + .30 * keep)) ** (1 / 2.2), a, q)
w = cv2.imread(os.path.join(src, "p-sunrise-when.png"))
if w is not None: w = cv2.resize(w, (1024, 768), interpolation=cv2.INTER_AREA)[..., ::-1] / 255.; put("when", w[..., ::-1], np.ones(w.shape[:2]), 90, 10)          # red = how much sun, green = when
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
