"""The story trailer, cut: 24 pictures a second, 80 beats a minute (18 pictures a beat), 1920 × 1080 with the picture 1920 × 804 in it.
W=<work folder> python edit.py [--draft] [--sound]      W has st/full/<shot>/, score.npy, vo/pick/<line>.wav, fonts/"""
import os, sys, glob, subprocess, re, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W = os.environ["W"]; F = os.path.join(W, "st/full"); FPS, BP, SR, B = 24, 18, 48000, 0.75; DR = "--draft" in sys.argv; PW, PH, H = 1920, 804, 1080; END = 96
# (from beat, to beat, folder, first picture, step, options)
CUT = [(0, 6.6, "table", 14, 1, dict(fin=1.0)), (6.6, 10.4, "stone", 20, 1.3, {}), (10.4, 12, None, 0, 1, {}), (12, 16, "bricks", 0, 1.6, dict(hit=1)), (16, 20, "door", 4, 1.1, {}), (20, 22, "dog", 6, 1, {}), (22, 24.5, "feet", 6, 1, {}), (24.5, 28, "staffs", 8, 1.2, {}), (28, 30, "bread", 6, 1, dict(burn=1)), (30, 35.5, "exodus", 0, 1.5, dict(hit=1.4)), (35.5, 40, "march", 6, 1.1, {}), (40, 46, "light", 2, 1.05, dict(fin=.5)), (46, 50, "above", 4, 1.2, {}), (50, 56, "roofs", 4, 1.25, dict(hit=.5)), (56, 62, "exile", 0, 1.08, {}), (62, 68, "feathers", 8, 1.02, dict(fout=.35)), (68, 72, None, 0, 1, {})]
CUT += [(72 + i, 73 + i, f"f-{n}/face", 18 if n == "oro" else 13, 1, dict(hit=.8, punch=1)) for i, n in enumerate(("atara", "hadas", "mother", "yose", "shappira17", "vellida", "luna", "oro"))] + [(80, 82.2, "f-lulu/face", 11, 1, dict(hit=.8, punch=1, fout=.5)), (82.2, END, "end/stone", 0, 1, dict(fin=1.2, fout=1.0))]
# (from, to, words, kind)
T = [(10.7, 11.9, "It didn’t.", "say"), (12.9, 16, "EGYPT|over three thousand years ago", "place"), (41, 45.6, "JERUSALEM|", "place"), (51.2, 55.6, "|nine years later", "place"), (56.8, 61.7, "SPAIN|1492", "place"), (62.6, 65.4, "KISHINEV|1903", "place"), (68.7, 71.6, "1942", "year"), (88, 95, "STORY MODE", "name"), (88, 95, "LULU’S ROAD TRIP", "over"), (89.6, 95, "one stone · six women · three thousand years", "under"), (91.3, 95, "COMING SOON  ·  LULU.BOATS", "when"), (91.3, 95, "drawn from the Torah, the Gemara, the Midrash, and the people who were there", "from")]
VO = [("l1", 1.7), ("b1", 5.6), ("b2", 13.1), ("b3", 22.5), ("b4", 41.2), ("b5", 53.0), ("b6", 57.4), ("b7", 81.0), ("l2", 92.6)]
# ── sound ──
def mean(x, k): c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), x, np.zeros(k - k // 2)])); return (c[k:] - c[:-k])[:len(x)] / k
def sound():
    from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
    import wave
    S = np.load(os.path.join(W, "score.npy")).astype(float); n = int(END * B * SR); S = S[:n]; flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output="sos"), x, axis=0); V = np.zeros((n, 2)); duck = np.zeros(n); r = np.random.default_rng(2)
    def wav(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    q = np.arange(int(1.3 * SR)) / SR; h = r.standard_normal((len(q), 2)) * np.exp(-q * 5)[:, None]; h = flt(h, 3000, "low"); h /= np.sqrt((h ** 2).sum(0))
    for k, b in VO:
        x = wav(os.path.join(W, "vo/pick", k + ".wav")); x = flt(x, 85, "high"); a = np.abs(x); g = np.where(mean(a, 480) > .012 * a.max())[0]; x = x[max(0, g[0] - 600):g[-1] + 4000]; x[-2400:] *= np.linspace(1, 0, 2400); x = x / np.sqrt((x[np.abs(x) > .05 * np.abs(x).max()] ** 2).mean()) * .115; e = np.sqrt(np.maximum(mean(x ** 2, 960), 0)); x *= np.minimum(1.6, (.10 / np.maximum(e, .03)) ** .4); x += flt(x, [110, 260], "band") * .35 + flt(x, [3000, 7000], "band") * .25
        i = int(b * B * SR); y = np.zeros((len(x) + SR, 2)); y[:len(x)] = x[:, None]; y += .22 * np.stack([fftconvolve(y[:, c], h[:, c])[:len(y)] for c in (0, 1)], 1); m = min(len(y), n - i); V[i:i + m] += y[:m] * (1.12 if 12 < b < 20 or 50 < b < 56 else 1); duck[i:min(n, i + len(x))] = 1; print(k, f"{b * B:.2f}–{b * B + len(x) / SR:.2f} s (beat {b + len(x) / SR / B:.1f})")
    duck = mean(duck, int(.30 * SR)); loud = np.sqrt(np.maximum(mean((S ** 2).mean(1), 9600), 0)); need = np.clip(.055 / np.maximum(loud * .30, 1e-4), .22, 1); S = S * .30 * (1 - duck * (1 - need))[:, None]
    mid = S.mean(1, keepdims=True); S = S + (S - mid) * .15; M = S + V
    # a soft hand on the whole, then a ceiling
    def limit(x, top):
        k = 48; m = np.abs(x).max(1); L = len(m) // k * k; p = m[:L].reshape(-1, k).max(1); g = np.minimum(1, top / np.maximum(p, 1e-9)); z = np.concatenate([g, np.ones(6)]); g = np.min([z[i:i + len(g)] for i in range(6)], 0); y = np.ones(len(g)); v = 1.0
        for i, a in enumerate(g): v = a if a < v else v + (a - v) * .010; y[i] = v
        G = np.interp(np.arange(len(x)), np.arange(len(y)) * k + k / 2, np.minimum(y, np.concatenate([[1], y[:-1]]))); return np.clip(x * G[:, None], -top * 1.04, top * 1.04)
    A = os.path.join(W, "trailer.wav"); g = 1.0
    for _ in range(5):
        y = limit(np.tanh(M * g * .9) / .9, .80); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", A], input=y.astype(np.float32).tobytes(), check=True); r_ = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", A, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; r_ = r_[r_.rfind("Summary"):]; I, LR, pk = (float(re.search(k + r":\s+(-?[\d.]+)", r_)[1]) for k in ("I", "LRA", "Peak"))
        if abs(I + 14) < .25: break
        g *= 10 ** ((-14 - I) / 20)
    print(f"{n / SR:.1f} s, {I} LUFS, range {LR}, peak {pk}"); return A
A = os.path.join(W, "trailer.wav")
if "--picture" not in sys.argv: A = sound()
if "--sound" in sys.argv: sys.exit()
# ── lettering ──
FT = lambda n, s: ImageFont.truetype(os.path.join(W, "fonts", n + ".ttf"), s)
KIND = dict(say=("cormi", 74, 2, .5), place=("cinzel6", 58, 26, None), year=("cinzel5", 84, 34, .5), name=("cinzel6", 128, 26, .77), over=("cinzel5", 30, 17, .665), under=("cormi", 40, 3, .892), when=("cinzel5", 25, 11, .5), **{"from": ("cormi", 27, 1.5, .5)})
def line(d, s, f, tr, x, y, fill, anchor="c"):
    ws = [f.getlength(c) for c in s]; w = sum(ws) + tr * (len(s) - 1); x = x - w / 2 if anchor == "c" else x
    for c, k in zip(s, ws): d.text((x, y), c, font=f, fill=fill, anchor="ls"); x += k + tr
def letter(t0, t1, s, kind, b):
    u = (b - t0) * B; v = (t1 - b) * B; fast = kind in ("name", "say"); a = min(1, u / (.10 if fast else .8)) * min(1, max(0, v / .5)); a = a * a * (3 - 2 * a)
    if a <= 0: return None
    n, size, tr, y = KIND[kind]; o = Image.new("L", (PW, H), 0); d = ImageDraw.Draw(o); grow = 1 + .05 * min(1, u / 4)
    if kind == "place":
        big, small = s.split("|"); yy = 138 + PH - 62
        if small: line(d, small, FT("cormi", 40), 2.5, 112, yy, 235, "l"); yy -= 58
        if big: line(d, big, FT(n, size), tr * grow, 110, yy, 255, "l")
    elif kind in ("when", "from"): line(d, s, FT(n, size), tr * grow, PW / 2, 138 + PH + (58 if kind == "when" else 100), 255 if kind == "when" else 190)
    else: line(d, s, FT(n, size), tr * grow, PW / 2, 138 + PH * y + size * .34, 255 if kind != "year" else 200)
    g = o.filter(ImageFilter.GaussianBlur(14)); k = np.asarray(o, np.float32) / 255; gl = np.asarray(g, np.float32) / 255; return k * a, gl * a * (.9 if kind == "place" else .35), kind
import functools
@functools.lru_cache(8)
def pic(d, i): fs = sorted(glob.glob(os.path.join(F, d, "*.jpg"))) if (d not in pic.c) else pic.c[d]; pic.c[d] = fs; return np.asarray(Image.open(fs[min(i, len(fs) - 1)]).convert("RGB"), np.float32)
pic.c = {}
def at(d, x): return pic(d, round(x))
OUT = os.path.join(W, "trailer-draft.mp4" if DR else "trailer.mp4"); N = END * BP; r = np.random.default_rng(4); w, h = (960, 540) if DR else (PW, H); grain = [] if "PART" not in os.environ else [np.asarray(Image.fromarray(np.clip(128 + r.normal(0, 26, (PH // 2, PW // 2)), 0, 255).astype(np.uint8)).resize((PW, PH), Image.BICUBIC), np.float32)[..., None] / 128 - 1 for _ in range(8)]
A0, A1 = (int(x) for x in os.environ.get("PART", f"0,{N}").split(",")); PART = os.path.join(W, f"part-{A0:05d}.mp4")
if "PART" not in os.environ:
    K = 4; cut = [round(N * k / K / 48) * 48 for k in range(K + 1)]; P = [subprocess.Popen([sys.executable, os.path.abspath(__file__), "--picture"] + (["--draft"] if DR else []), env={**os.environ, "PART": f"{a},{b}"}) for a, b in zip(cut, cut[1:])]; assert not any(p.wait() for p in P); L = os.path.join(W, "parts.txt"); open(L, "w").write("".join(f"file part-{a:05d}.mp4\n" for a in cut[:-1])); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-i", L, "-i", A, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-map_metadata", "-1", "-movflags", "+faststart", "-shortest", OUT], check=True); print(OUT, round(os.path.getsize(OUT) / 1e6, 1), "MB"); sys.exit()
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{PW}x{H}", "-r", "24", "-i", "-", "-vf", f"scale={w}:{h}:out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast" if DR else "slow", "-crf", "24" if DR else "13", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-g", "48", PART], stdin=subprocess.PIPE)
for i in range(A0, A1):
    b = i / BP; c = next(c for c in CUT if c[0] - 1e-6 <= b < c[1] - 1e-6); t = (b - c[0]) * B; e = (c[1] - b) * B; o = c[5]; im = np.zeros((PH, PW, 3), np.float32)
    if c[2]:
        k = round((b - c[0]) * BP); im = at(c[2], c[3] + k * c[4])
        if o.get("punch"): z = 1 + .05 * np.exp(-t * 9) + .02 * t; q = Image.fromarray(im.astype(np.uint8)); cw, ch = PW / z, PH / z; im = np.asarray(q.resize((PW, PH), Image.BICUBIC, box=((PW - cw) / 2, (PH - ch) / 2, (PW + cw) / 2, (PH + ch) / 2)), np.float32)
        if o.get("hit"): im = im * (1 + .55 * o["hit"] * np.exp(-t * 11)) + 16 * o["hit"] * np.exp(-t * 11)
        if o.get("burn"): u = max(0, 1 - e / .55); im = im * (1 + 5 * u ** 2.2) + np.array([255, 214, 150], np.float32) * u ** 3 * .8
        if o.get("fin"): im = im * min(1, t / o["fin"]) ** 1.4
        if o.get("fout"): im = im * min(1, e / o["fout"]) ** 1.4
        im = im + grain[i % 8] * (5 + im.mean(2, keepdims=True) * .045)
    f = np.zeros((H, PW, 3), np.float32); f[138:138 + PH] = im
    for t0, t1, s, kd in T:
        if t0 <= b < t1:
            q = letter(t0, t1, s, kd, b)
            if q is None: continue
            k, gl, kd = q; k = k[..., None]; gl = gl[..., None]
            if kd == "place": f = f * (1 - gl * .55)
            else: f = f + gl * np.array([255, 190, 120]) * .5
            col = np.array([250, 243, 230]) if kd not in ("over", "when") else np.array([226, 190, 132]); f = f * (1 - k) + col * k
    enc.stdin.write(np.clip(f + .5, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait()
