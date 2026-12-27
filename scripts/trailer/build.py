#!/usr/bin/env python3
# 🎬 The edit: takes + words + sound → the film.  python3 scripts/trailer/build.py wide|tall [--draft]  (also story, slow, slowup; reads edit.js; needs numpy, scipy, pillow, ffmpeg)
# Pictures are joined frame by frame (a cut falls on the exact frame of the beat); the sound is mixed here too: the song in pieces cut on the beat,
# the game's recorded lines (3d/assets/voice), and what the game itself played while each shot was filmed (the take's own .wav). −14 LUFS, true peak ≤ −1.
import json, os, subprocess, sys, re
import numpy as np
from PIL import Image
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); WORK = os.environ.get("TRAILER_WORK", os.path.join(ROOT, ".trailer-work"))
cut = next((k for k in ("moonslowshort", "moonslowup", "moonslow", "moonnobodyshort", "moonnobodyup", "moonnobody", "hugeslowshort", "hugeslowup", "hugeslow", "hugenobodyshort", "hugenobodyup", "hugenobody", "bigslowshort", "bigslowup", "bigslow", "bignobodyshort", "bignobodyup", "bignobody", "tall", "story", "slowup", "slow", "nobodyup", "nobody") if k in sys.argv), "wide"); shape = "wide" if cut in ("wide", "slow", "nobody", "bigslow", "bignobody", "hugeslow", "hugenobody", "moonslow", "moonnobody") else "tall"; NAME = {"moonslow": "lulu-slow-game-moon-wide", "moonslowup": "lulu-slow-game-moon-story", "moonslowshort": "lulu-slow-game-moon-short", "moonnobody": "lulu-nobody-asked-moon-wide", "moonnobodyup": "lulu-nobody-asked-moon-story", "moonnobodyshort": "lulu-nobody-asked-moon-short", "hugeslow": "lulu-slow-game-huge-wide", "hugeslowup": "lulu-slow-game-huge-story", "hugeslowshort": "lulu-slow-game-huge-short", "hugenobody": "lulu-nobody-asked-huge-wide", "hugenobodyup": "lulu-nobody-asked-huge-story", "hugenobodyshort": "lulu-nobody-asked-huge-short", "bigslow": "lulu-slow-game-big-wide", "bigslowup": "lulu-slow-game-big-story", "bigslowshort": "lulu-slow-game-big-short", "bignobody": "lulu-nobody-asked-big-wide", "bignobodyup": "lulu-nobody-asked-big-story", "bignobodyshort": "lulu-nobody-asked-big-short", "slow": "lulu-slow-game-wide", "slowup": "lulu-slow-game-story", "nobody": "lulu-nobody-asked-wide", "nobodyup": "lulu-nobody-asked-story"}.get(cut, f"lulu-trailer-{cut}"); DRAFT = "--draft" in sys.argv; W, H = (1080, 1920) if shape == "tall" else (1920, 1080); FPS, SR = 30, 48000      # (story = the whole wide cut from the upright takes)
E = json.loads(subprocess.run(["node", os.path.join(HERE, "edit.js")], capture_output=True, text=True, check=True).stdout); BAR, T = E["BAR"], E["TITLES"]; cuts = E[cut]
CUES = {m[1]: (float(m[2]), float(m[3])) for m in re.finditer(r'"([\w.]+)":\s*\[\s*([\d.]+),\s*([\d.]+)\]', open(os.path.join(ROOT, "3d/js/features/hustle/voicecues.js")).read())}
t = 0.0
for c in cuts: c["t0"] = t; c["len"] = c["bars"] * BAR if "bars" in c else c["sec"]; t += c["len"]; c["f0"], c["f1"] = round(c["t0"] * FPS), round(t * FPS)
TOTAL, NF = t, round(t * FPS); print(f"{cut}: {TOTAL:.2f} s, {NF} frames")
OUT = os.path.join(WORK, f"film-{cut}{'-draft' if DRAFT else ''}.mp4")

# ── the sound ──
def load(f, a=0.0, d=None):
    q = ["ffmpeg", "-v", "error"] + (["-ss", f"{a:.4f}"] if a else []) + ["-i", f] + (["-t", f"{d:.4f}"] if d else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(q, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
dB = lambda x: 10 ** (x / 20); N = int(TOTAL * SR) + SR // 10
def fade(x, a=0.004, b=0.02):
    x = x.copy(); n = min(len(x), int(a * SR)); m = min(len(x), int(b * SR)); x[:n] *= np.linspace(0, 1, n)[:, None]; x[len(x) - m:] *= np.linspace(1, 0, m)[:, None]; return x
def put(bus, x, at):
    i = int(round(at * SR)); j = max(0, -i); x = x[j:]; i = max(0, i); n = min(len(x), len(bus) - i)
    if n > 0: bus[i:i + n] += x[:n]
music, game, voice = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2)); song = load(os.path.join(ROOT, "3d/assets/music/chase.mp3"))
starts = [c for c in cuts if "song" in c] + [None]
for a, b in zip(starts, starts[1:]):
    end = b["t0"] if b else TOTAL
    stop = next((c["t0"] for c in cuts if c.get("stop") and c["t0"] > a["t0"]), None)
    nxt = next((c["t0"] for c in cuts if c["t0"] > a["t0"] and "bars" not in c), None)          # (a cut in seconds has no song under it: silence, a street at night)
    for e in (stop, nxt):
        if e is not None and a.get("bars") is not None and e > a["t0"]: end = min(end, e)
    seg = song[int(a["song"] * SR):int((a["song"] + end - a["t0"]) * SR)]; tail = 0.12 if stop and abs(end - stop) < 1e-6 else 0.03
    if tail > 0.1: seg = song[int(a["song"] * SR):int((a["song"] + end - a["t0"] + 0.35) * SR)]; tail = 0.33        # (the stop: its last hit rings into the horn)
    put(music, fade(seg, 0.003, tail if b or stop else 0.4), a["t0"])
tune = np.zeros((N, 2)); small = [c for c in cuts if "tiny" in c]      # (hold music out of a very small speaker: one ear of it, no low end, no air)
for c in small:
    run = cuts[cuts.index(c):]; k = next((i for i, q in enumerate(run) if not q.get("pane")), len(run)); d = sum(q["len"] for q in run[:k]) - run[k - 1].get("hush", 0); o = load(os.path.join(ROOT, "3d/assets/music/office.mp3"), c["tiny"], d)
    o = sosfilt(butter(2, [520, 2700], "band", fs=SR, output="sos"), o.mean(1)); o = np.tanh(o * 3) / 3; o *= 0.045 / np.sqrt((o ** 2).mean()); put(tune, fade(np.stack([o, o], 1), 0.05, 0.012), c["t0"])
def down(a, d):      # the song an octave lower: its samples at half speed, the top taken off
    x = song[int(a * SR):int((a + d / 2) * SR)]; i = np.arange(len(x) * 2 - 2) / 2; j = i.astype(int); f_ = (i - j)[:, None]; return x[j] * (1 - f_) + x[j + 1] * f_
if any("hit" in c for c in cuts):
    ir = np.random.default_rng(5).standard_normal((int(1.8 * SR), 2)) * np.exp(-np.arange(int(1.8 * SR)) / (0.42 * SR))[:, None]; ir = sosfilt(butter(2, 900, "low", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    hit = fade(sosfilt(butter(2, 1100, "low", fs=SR, output="sos"), down(58.575, 0.9), axis=0), 0.002, 0.5); hit = np.concatenate([hit, np.zeros((int(1.8 * SR), 2))]); wet = np.stack([fftconvolve(hit[:, k], ir[:, k])[:len(hit)] for k in (0, 1)], 1); t_ = np.arange(len(hit)) / SR
    boom = (np.sin(2 * np.pi * (38 * t_ + 9 * (1 - np.exp(-t_ * 9)))) * np.exp(-t_ * 3.2))[:, None]; hit = hit / np.abs(hit).max() * 0.5 + wet / np.abs(wet).max() * 0.28 + boom * 0.5
    for c in cuts:
        if "hit" in c: put(tune, hit * 0.95 * c["hit"], c["t0"])
    for c in [c for c in cuts if "bed" in c]:
        e_ = next((q["t0"] + q["len"] for q in cuts if q.get("bedEnd") and q["t0"] >= c["t0"]), TOTAL); b_ = sosfilt(butter(4, 260, "low", fs=SR, output="sos"), down(64.111, e_ - c["t0"]), axis=0); b_ *= 0.05 / np.sqrt((b_ ** 2).mean()); put(tune, fade(b_, 1.2, 0.08), c["t0"])
voice2 = np.zeros((N, 2)); MSG = load(os.path.join(WORK, "msg.wav"), 0, 1.0); MSG = fade(MSG * 0.5 / np.abs(MSG).max(), 0.001, 0.2)
VOX = load(os.path.join(ROOT, "3d/assets/voice/lines.mp3")); bp = lambda lo, hi, o=2: butter(o, [lo, hi], "band", fs=SR, output="sos")
for c in cuts:
    for id_, at, how in c.get("say", []):
        a, d = CUES[id_]; x = VOX[int(a * SR):int((a + d) * SR)].copy(); x *= 0.13 / np.sqrt((x[np.abs(x[:, 0]) > 0.02] ** 2).mean())
        if how == "phone": x = np.tanh(sosfilt(bp(380, 3600), x, axis=0) * 2.6) * 0.42
        elif how == "horn": x = np.tanh(sosfilt(bp(500, 3000), x, axis=0) * 4.5) * 0.30
        else:
            ir = np.random.default_rng(3).standard_normal((int(0.35 * SR), 2)) * np.exp(-np.arange(int(0.35 * SR)) / (0.07 * SR))[:, None]; wet = np.stack([fftconvolve(x[:, k], ir[:, k])[:len(x)] for k in (0, 1)], 1); x = x + wet * 0.012
        put(voice, fade(x, 0.005, 0.03), c["t0"] + at)
    for id_, a, b in c.get("words", []):      # (the game's own message sound, under every text)
        if T[id_].get("kind") == "text": put(voice2, MSG, c["t0"] + a - 0.05)
    w = os.path.join(WORK, f"{shape}-{c.get('shot')}.wav")
    if c.get("shot") and os.path.exists(w) and c.get("snd", 0) > -60:
        x = load(w, c["from"], c["len"] + 0.12); r = np.sqrt((x ** 2).mean()); print(f"  {c['t0']:6.2f}  {c['shot']:8s} game {20 * np.log10(r + 1e-9):6.1f} dB, peak {np.abs(x).max():.2f}"); put(game, fade(x, 0.01, 0.12) * dB(c["snd"]), c["t0"])
def env(x, a, r):      # a follower: how loud is the voice
    m = np.abs(x).max(1); k = 480; m = m[:len(m) // k * k].reshape(-1, k).max(1); y = np.zeros(len(m)); v = 0.0
    for i, s in enumerate(m): v += (s - v) * (a if s > v else r); y[i] = v
    return np.repeat(y, k)
duck = np.ones(N); e = env(voice, 0.6, 0.06); duck[:len(e)] = 1 - 0.62 * np.clip(e / 0.12, 0, 1)
mix = music * 0.62 * duck[:, None] + game * (0.35 + 0.65 * duck[:, None]) + voice * 1.25 + voice2 + tune
end = int(TOTAL * SR); mix = mix[:end]; f = int(0.25 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
def wav(x, p): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", p], input=x.astype(np.float32).tobytes(), check=True)
def lufs(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; s = r[r.rfind("Summary"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", s)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", s)[1])
def limit(x, top=0.80):      # look ahead 4 ms, let go in ~90 ms: no clipping
    k = 48; m = np.abs(x).max(1); n = len(m) // k * k; b = m[:n].reshape(-1, k).max(1); g = np.minimum(1, top / np.maximum(b, 1e-9)); a = 5; pad = np.concatenate([g, np.ones(a)]); g = np.min([pad[i:i + len(g)] for i in range(a)], axis=0); y = np.ones(len(g)); v = 1.0
    for i, s in enumerate(g): v = s if s < v else v + (s - v) * 0.011; y[i] = v
    y = np.minimum(y, np.concatenate([[1], y[:-1]])); G = np.interp(np.arange(len(x)), np.arange(len(y)) * k + k / 2, y); return np.clip(x * G[:, None], -top * 1.05, top * 1.05)
A = os.path.join(WORK, f"mix-{cut}.wav"); g = 1.0
for _ in range(5):
    wav(limit(mix * g), A); I, P = lufs(A)
    if abs(I + 14) < 0.15: break
    g *= dB((-14 - I) * 1.0)
print(f"  sound: {I:.1f} LUFS, peak {P:.1f} dBTP")
if "--sound" in sys.argv: sys.exit()

# ── the picture ──
S = 2 if DRAFT else 1; w, h = W // S, H // S
def take(name, frm, n):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", os.path.join(WORK, f"{shape}-{name}.mp4"), "-vf", f"trim=start_frame={frm},setpts=PTS-STARTPTS,scale={w}:{h}:flags=lanczos", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE); last = None
    for i in range(n):
        b = p.stdout.read(w * h * 3)
        if len(b) == w * h * 3: last = np.frombuffer(b, np.uint8).reshape(h, w, 3)
        elif i == 0 or last is None: raise SystemExit(f"take {name}: no frames from {frm}")
        else: print(f"  !! {name} is {n - i} frames short"); yield from (last for _ in range(n - i)); return
        yield last
    p.stdout.close(); p.wait()
def steady(frames):      # (the square's screens blink white for ONE picture now and then: such a picture is the one before it, again)
    light = lambda q: float(((q[::12, ::12] / 255.0) ** 2.2).mean()); a = None; b = None; la = lb = 0.0
    for q in frames:
        lq = light(q)
        if a is None and b is None: b, lb = q, lq; continue
        if a is not None and lb - max(la, lq) > 0.012 and abs(lq - la) < 0.5 * (lb - la): b, lb = a, la
        yield b; a, la, b, lb = b, lb, q, lq
    if b is not None: yield b
strips = {}; spots = {}
def strip(id_):
    if id_ not in strips:
        d = os.path.join(WORK, f"titles-{shape}", id_); L = []
        for q in sorted(os.listdir(d)):
            im = Image.open(os.path.join(d, q)).convert("RGBA"); im = im.resize((w, h), Image.LANCZOS) if S > 1 else im; bb = im.getbbox() or (0, 0, 1, 1); a = np.asarray(im.crop(bb), np.float32); L.append((bb, a[..., :3], a[..., 3:] / 255))
        strips[id_] = L
    return strips[id_]
def lut(gr): x = np.arange(256) / 255; y = np.clip(x * gr.get("gain", 1) + gr.get("lift", 0), 0, 1) ** (1 / gr.get("gamma", 1)); return (y * 255 + 0.5).astype(np.uint8)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-i", A, "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast" if DRAFT else "slow", "-crf", "24" if DRAFT else "13",
    "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-g", "60", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-map_metadata", "-1", "-movflags", "+faststart", "-shortest", OUT], stdin=subprocess.PIPE)
PAGE = np.array([233, 228, 216], np.uint8); FW, FC, FY = ((1040, 1440, 0.445) if shape == "wide" else (940, 1080, 0.44))      # (the small picture: its width, how much of the take it shows, where it hangs)
def pane(im, e=0.0):
    """The take in a 4:3 window on a beige page; e 0 → 1 = the window opens until it is the whole film (the middle of the picture never moves)."""
    if e >= 1: return im
    k = FW / FC; dw, dh = FW + (W - FW) * e, FW * 0.75 + (H - FW * 0.75) * e; z = k + (1 - k) * e; cx, cy = W / 2, H * (FY + (0.5 - FY) * e); cw, ch = min(W, dw / z), min(H, dh / z)
    x0, y0 = (W - cw) / 2, (H - ch) / 2; p = Image.fromarray(im).resize((round(dw / S), round(dh / S)), Image.LANCZOS, box=(x0 / S, y0 / S, (x0 + cw) / S, (y0 + ch) / S)); o = np.empty((h, w, 3), np.uint8); o[:] = PAGE
    l, t_ = round((cx - dw / 2) / S), round((cy - dh / 2) / S); b = max(1, 3 // S); o[max(0, t_ - b):t_ + p.height + b, max(0, l - b):l + p.width + b] = (168, 160, 146); a = np.asarray(p); y0_, x0_ = max(0, t_), max(0, l); a = a[y0_ - t_:, x0_ - l:]; a = a[:h - y0_, :w - x0_]; o[y0_:y0_ + a.shape[0], x0_:x0_ + a.shape[1]] = a; return o
def shake(im, i):      # (the bang: the picture itself jumps, for a third of a second)
    a = 26 / S * np.exp(-i / 3.2); dx, dy = int(round(a * np.sin(i * 2.4 + 1))), int(round(a * np.cos(i * 3.1))); m = int(28 / S); q = np.pad(im, ((m, m), (m, m), (0, 0)), "edge"); return q[m + dy:m + dy + h, m + dx:m + dx + w]
for c in cuts:
    n = c["f1"] - c["f0"]; src = (np.zeros((h, w, 3), np.uint8) + np.array([0, 0, 0] if c["black"] == "#000" else [20, 12, 24], np.uint8) for _ in range(n)) if c.get("black") else take(c["shot"], round(c["from"] * FPS), n); src = steady(src) if c.get("steady") else src; gr = c.get("grade", {"gamma": 0.95, "sat": 1.1}); L = lut(gr) if gr else None
    for i, im in enumerate(src):
        if "zoom" in c:      # (a closer look, so the words in a bubble are read on a phone: how much, around where)
            z_, zx, zy = c["zoom"][shape]; zw, zh = w / z_, h / z_; x0 = min(max(0, zx * w - zw / 2), w - zw); y0 = min(max(0, zy * h - zh / 2), h - zh); im = np.asarray(Image.fromarray(im).resize((w, h), Image.LANCZOS, box=(x0, y0, x0 + zw, y0 + zh)))
        if L is not None:
            im = L[im]; k = gr.get("sat", 1)
            if k != 1: f_ = im.astype(np.float32); y = f_ @ np.array([.2126, .7152, .0722], np.float32); im = np.clip(y[..., None] + (f_ - y[..., None]) * k, 0, 255).astype(np.uint8)
        if "spot" in c:      # (a lamp on somebody's face: x, y, radius in parts of the picture, how much lighter)
            x, y, r, k = c["spot"][shape]
            if (shape, x, y, r) not in spots: yy, xx = np.mgrid[0:h, 0:w]; spots[(shape, x, y, r)] = np.clip(1.6 - 1.6 * np.hypot((xx - x * w), (yy - y * h)) / (r * h), 0, 1)[..., None].astype(np.float32) ** 1.5
            m = spots[(shape, x, y, r)]; f_ = im.astype(np.float32); up = 255 * np.clip(f_ / 255, 0, 1) ** (1 / k); im = (f_ + (up - f_) * m + 0.5).astype(np.uint8)
        if c.get("pane"): im = pane(im)
        if "burst" in c and i < 12: q = min(1, (i + 1) / (c["burst"] * FPS)); im = shake(pane(im, 1 - (1 - q) ** 3), i)
        im = im.copy()
        for id_, a, b in c.get("words", []):
            k = i - round(a * FPS); left = round(b * FPS) - i
            if k < 0 or left <= 0: continue
            P_ = strip(id_); bb, rgb, al = P_[min(k, len(P_) - 1)]; o = min(1, left / 5); x0, y0, x1, y1 = bb; r = im[y0:y1, x0:x1].astype(np.float32); im[y0:y1, x0:x1] = (r + (rgb - r) * al * o + 0.5).astype(np.uint8)
        enc.stdin.write(im.tobytes())
enc.stdin.close(); enc.wait(); print(" ", OUT, round(os.path.getsize(OUT) / 1e6, 1), "MB")
if not DRAFT:      # the file people get: two passes, under 40 MB (the one above is the master)
    fin = os.path.join(ROOT, "trailer", NAME + ".mp4"); rate = int(min(8000, 37.5 * 8000 / TOTAL - 256)); os.makedirs(os.path.dirname(fin), exist_ok=True)
    v = ["-c:v", "libx264", "-preset", "slow", "-b:v", f"{rate}k", "-maxrate", f"{rate * 2}k", "-bufsize", f"{rate * 3}k", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-g", "60", "-passlogfile", os.path.join(WORK, f"pass-{cut}"), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT, *v, "-pass", "1", "-an", "-f", "null", "-"], check=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT, *v, "-pass", "2", "-c:a", "copy", "-map_metadata", "-1", "-movflags", "+faststart", fin], check=True); print(" ", fin, round(os.path.getsize(fin) / 1e6, 1), "MB,", rate, "kbit/s")
    if cut in ("story", "slowup", "nobodyup") or cut.startswith(("big", "huge", "moon")) and shape == "tall":      # (WhatsApp: under 16 MB, a plain profile, and it will be pressed once more over there: 720 wide is what a status keeps)
        wa = fin.replace(".mp4", "-whatsapp.mp4"); r = min(2400, int(14.6 * 8000 / TOTAL - 192))
        v = ["-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "slower", "-b:v", f"{r}k", "-maxrate", f"{int(r * 1.6)}k", "-bufsize", f"{r * 2}k", "-profile:v", "main", "-level", "3.1", "-pix_fmt", "yuv420p", "-g", "60", "-passlogfile", os.path.join(WORK, f"pass-wa-{cut}"), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT, *v, "-pass", "1", "-an", "-f", "null", "-"], check=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT, *v, "-pass", "2", "-af", "alimiter=limit=0.72:level=false:attack=3:release=60", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-map_metadata", "-1", "-movflags", "+faststart", wa], check=True); print(" ", wa, round(os.path.getsize(wa) / 1e6, 1), "MB,", r, "kbit/s")
