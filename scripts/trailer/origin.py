#!/usr/bin/env python3
# 🎬 "How it started": a text, a prompt, the first Lulu (2026-05-14), then the drop. One minute, upright.
#   python3 origin.py plan   → origin.json (what origin-ui.js draws)      python3 origin.py build [--draft]
# Old versions: oldfilm.js (ORIGIN_OLD/f1 … f4). New shots: the takes the other films use (TRAILER_WORK/tall-*.mp4). Everything falls on the song's beat.
# The ticking clock, the keys and the booms are made here from nothing; the song is the game's own chase.mp3.
import json, os, random, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); WORK = os.environ["TRAILER_WORK"]; OLD = os.environ["ORIGIN_OLD"]; UI = os.path.join(OLD, "ui")
B = 60 / 173.72; HIT = 58.585; STOP = HIT + 24 * 4 * B; LAST = 107.63; FPS = 30; SR = 48000; W, H = 1080, 1920
rnd = random.Random(4)
def keys(s, a, b):      # a hand on the keys: quick inside a word, a breath after it
    w = [1.0 + rnd.random() * 0.7 + (1.1 if i and s[i - 1] in " ." else 0) for i in range(len(s))]; t = a; k = (b - a) / sum(w); r = []
    for x in w: t += x * k; r.append(round(t, 3))
    return r
S = []; t = 0.0      # (segments: name, beats, what)
def seg(name, beats, **k):
    global t; S.append(dict(name=name, b0=t, beats=beats, **k)); t += beats
PROMPT = "make a game about a girl named Lulu. she keeps crashing her car."
seg("text", 13, ui="text"); seg("p1", 17, ui="p1"); seg("title", 4, old=("f1", 3), grow=1); seg("drive", 8, old=("f1", 119)); seg("crash", 10.5, old=("f1", 202), push=1)
seg("more", 6, ui="more"); seg("foot", 4, old=("f2", 4), punch=1); seg("cop", 4, old=("f3", 6), punch=1); seg("beta", 3, old=("f4", 0), punch=1, drop=150); seg("beta2", 5, old=("f4", 34), punch=1); seg("black", 2, black=1); DROP = t
def shot(name, beats, frm, pill=None, **k): seg(name, beats, take=name, frm=frm, punch=1, pill=pill, **k)
CO = dict(gamma=1.2, gain=1.06); BR = dict(gamma=1.18, gain=1.05)
shot("pursuit", 4, 0.6, "add cops", grade=dict(gamma=1.2, gain=1.08)); shot("bkopen", 4, 0.1, "add a bank"); shot("bird", 4, 0.1, "add a lawyer"); shot("fedsmen", 4, 1.0, "add the feds")
shot("nyfly", 4, 1.0, "add new york", grade=dict(gamma=1.25, gain=1.12)); shot("shuk", 2, 0.4, "add israel", grade=dict(gamma=1.25, gain=1.1)); shot("float", 2, 0.6, hold=1); shot("pent", 2, 0.8, "add rich people", grade=BR); shot("boat", 2, 0.8, hold=1)
shot("hgtable", 2, 0.8, "add a weird dinner"); shot("hgcarry", 2, 0.8, hold=1); shot("piano", 6, 1.05, "add a piano", zoom=(1.28, 0.45, 0.36)); shot("latepull", 2, 0.4, "fake her death"); shot("latecoat", 2, 0.05, hold=1); shot("latehand", 2, 0.45, hold=1)
for n, f, k in [("gym", 1.5, {}), ("coaster", 1.2, dict(grade=CO)), ("hoops", 0.9, {}), ("flip", 3.15, {}), ("storm", 0.6, {}), ("fly", 0.8, {})]: shot(n, 1, f, **k)
END_DROP = t
seg("moon", 9, ui="moon"); MOON = t; shot("launch", 8, 1.1); shot("launch2", 4, 0.4); seg("picnic", 7, take="picnic", frm=0.4); seg("one", 6, ui="one"); seg("away", 12.5, take="away", frm=0.1, end=1)
TOTAL = t * B; sec = lambda b: b * B; by = {}
for s in S: s["t0"] = sec(s["b0"]); s["f0"] = round(s["t0"] * FPS); s["f1"] = round(sec(s["b0"] + s["beats"]) * FPS); by.setdefault(s["name"], s)
rnd.seed(4); pills = {}
for s in S:
    if s.get("pill"):
        n = 1; i = S.index(s)
        L = s["beats"] + sum(q["beats"] for q in S[i + 1:i + 3] if q.get("hold") and all(z.get("hold") for z in S[i + 1:S.index(q)]))
        pills[s["name"]] = dict(kind="pill", s=s["pill"], dur=sec(L), over=1, y={"bird": 1130, "piano": 1560}.get(s["name"], 1450), keys=keys(s["pill"], 0.02, 0.02 + min(0.62, 0.042 * len(s["pill"]))))
rnd.seed(11)
# (days since May 14, 2026 → updates in the repository, counted there on 2026-12-27)
DATA = [[0, 1], [6, 7], [18, 9], [19, 30], [29, 47], [42, 72], [52, 225], [67, 249], [159, 249], [173, 256], [175, 268], [178, 330], [182, 330], [187, 417], [192, 1293], [197, 1661], [202, 3230], [207, 4189], [212, 4397], [216, 4753], [220, 5142], [223, 6242], [226, 8155], [227, 9440]]
ui = dict(text=dict(kind="text", dur=sec(13), lines=[dict(s="hey, you're good with AI and stuff right?", t=sec(1), y=700), dict(s="can you teach me how to make a game?", t=sec(5), y=910), dict(s="sure", t=sec(10), y=1120, me=1)]),
    p1=dict(kind="box", dur=sec(17), s=PROMPT, keys=keys(PROMPT, sec(1.5), sec(13)), enter=sec(15)), more=dict(kind="box", dur=sec(6), s="ok. make it bigger.", keys=keys("ok. make it bigger.", sec(0.6), sec(3.8)), enter=sec(5)),
    moon=dict(kind="box", dur=sec(9), s="send her to the moon.", keys=keys("send her to the moon.", sec(1.5), sec(6)), enter=sec(8)), count=dict(kind="count", dur=sec(16), over=1, when=[[0, 0], [sec(4), 52], [sec(8), 174], [sec(11), 184], [sec(15.6), 227], [sec(16), 227]], data=DATA), one=dict(kind="mid", dur=sec(6), s="It started<br>with one text."), **{"pill-" + k: v for k, v in pills.items()})
if "plan" in sys.argv: json.dump(dict(ui=ui), open(os.path.join(HERE, "origin.json"), "w"), indent=0); print(f"{TOTAL:.2f} s, drop at {sec(DROP):.2f} s"); print(",".join(ui)); sys.exit()
DRAFT = "--draft" in sys.argv; D = 2 if DRAFT else 1; w, h = W // D, H // D
# ── the sound ──
N = int((TOTAL + 1) * SR); bus = {k: np.zeros((N, 2)) for k in ("song", "tick", "fx", "game")}; rng = np.random.default_rng(3); dB = lambda x: 10 ** (x / 20)
def load(f, a=0.0, d=None): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a:.4f}", "-i", f] + (["-t", f"{d:.4f}"] if d else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def put(k, x, at, g=1.0):
    x = x if x.ndim == 2 else np.stack([x, x], 1); i = int(at * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: bus[k][i:i + n] += x[:n] * g
def tt(d): return np.arange(int(d * SR)) / SR
from scipy.signal import butter, sosfilt
def flt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x, axis=0)
room = rng.standard_normal((int(0.9 * SR), 2)) * np.exp(-tt(0.9) * 7)[:, None]; room = flt(room, 3800, "low"); room /= np.sqrt((room ** 2).sum(0))
from scipy.signal import fftconvolve
def wet(x, k): x = x if x.ndim == 2 else np.stack([x, x], 1); y = np.zeros((len(x) + len(room) - 1, 2)); y[:len(x)] += x; return y + k * np.stack([fftconvolve(x[:, c], room[:, c]) for c in (0, 1)], 1)
def tick(hi):      # an escapement: a hard click and the case ringing after it, one side then the other
    q = tt(0.16); x = rng.standard_normal(len(q)) * np.exp(-q * 900) * 0.9; f = (3150, 5230, 1890) if hi else (2320, 4110, 1380)
    for j, z in enumerate(f): x += np.sin(2 * np.pi * z * q) * np.exp(-q * (95 + 60 * j)) * (0.42, 0.22, 0.30)[j]
    x += np.sin(2 * np.pi * (170 if hi else 130) * q) * np.exp(-q * 60) * 0.35; y = np.stack([x * (1 if hi else 0.72), x * (0.72 if hi else 1)], 1); return wet(y, 0.35) * 0.42
TK = [tick(True), tick(False)]
def ticks(a, b, every, g0=1.0, g1=None):
    k = int(round((b - a) / every)); g1 = g0 if g1 is None else g1
    for i in range(k): put("tick", TK[i % 2], sec(a + i * every), g0 + (g1 - g0) * i / max(1, k - 1))
def key(at, g=0.16):
    q = tt(0.07); r = rng.random(); x = flt(rng.standard_normal(len(q)), [900 + 500 * r, 5200], "band") * np.exp(-q * (110 + 60 * r)) + np.sin(2 * np.pi * (150 + 60 * r) * q) * np.exp(-q * 120) * 0.5; put("fx", wet(x, 0.08), at, g * (0.8 + 0.4 * r))
def boom(at, g=0.8, d=1.6): q = tt(d); put("fx", np.tanh(np.sin(2 * np.pi * (36 * q + 7.5 * (1 - np.exp(-q * 11)))) * np.exp(-q * 2.6) * 1.6), at, g * (0.6 if DROP < at / B < END_DROP else 0.85))
def crash(at, g=0.7): q = tt(1.4); x = rng.standard_normal((len(q), 2)); put("fx", wet(flt(x, 2600, "low") * np.exp(-q * 7)[:, None] + flt(x, [1800, 7000], "band") * np.exp(-q * 13)[:, None] * 0.6, 0.4), at, g); boom(at, 0.7)
def rise(a, b, g=0.35): q = tt(b - a); u = q / q[-1]; x = rng.standard_normal((len(q), 2)); y = flt(x, 700, "high") * (u ** 3)[:, None] + (np.sin(2 * np.pi * (70 * q + 160 * q ** 2 / (2 * q[-1]) * 2)) * u ** 2 * 0.35)[:, None]; put("fx", y, a, g)
def womp(at):
    for i, f in enumerate((392, 349, 311, 261)): q = tt(0.18); ph = np.cumsum(f * 0.6 ** (q / 0.16)) / SR; put("fx", flt(2 * (ph % 1) - 1, 1200, "low") * np.exp(-q * 14), at + i * 0.18, 0.34)
def pop(at, me): q = tt(0.16); put("fx", wet(np.sin(2 * np.pi * np.cumsum(np.linspace(520, 880, len(q)) if not me else np.linspace(760, 560, len(q))) / SR) * np.exp(-q * 22), 0.15), at, 0.34)
for l in ui["text"]["lines"]: pop(l["t"], l.get("me"))
for n in ("p1", "more", "moon"):
    for k in ui[n]["keys"]: key(by[n]["t0"] + k)
    key(by[n]["t0"] + ui[n]["enter"], 0.42); boom(by[n]["t0"] + ui[n]["enter"], 0.35, 0.7)
for n in pills:
    for k in pills[n]["keys"]: key(by[n]["t0"] + k, 0.09)
b = lambda n: by[n]["b0"]
ticks(0, b("p1") + 1, 2, 0.8); ticks(b("p1") + 1, b("p1") + 15, 1, 0.75, 0.95); ticks(b("title"), b("crash"), 1, 0.85, 1.1); ticks(b("more"), b("foot"), 2, 0.9)
ticks(b("foot"), b("foot") + 8, 1, 1.0); ticks(b("foot") + 8, b("foot") + 12, 0.5, 1.0); ticks(b("foot") + 12, b("foot") + 16, 0.25, 0.85, 1.25); put("tick", TK[0], sec(DROP - 1), 1.15)
ticks(DROP, END_DROP, 0.5, 0.34); ticks(b("moon") + 1, b("moon") + 7, 2, 0.95); ticks(MOON, b("picnic"), 0.5, 0.3); ticks(b("picnic") + 1, b("away"), 2, 0.6, 0.8)
crash(by["crash"]["t0"]); womp(by["crash"]["t0"] + 0.45); boom(by["crash"]["t0"] + (282 - 202) / 30, 0.45, 0.8); rise(sec(b("foot") + 6), sec(b("black")), 0.30); rise(sec(MOON - 3), sec(MOON) - 0.02, 0.16)
for s in S:
    if s["b0"] >= DROP and s["b0"] < END_DROP: boom(s["t0"], 0.75 if s["beats"] > 1 else 0.4, 1.1 if s["beats"] > 1 else 0.35)
    if s["name"] in ("foot", "cop", "beta", "beta2"): boom(s["t0"], 0.4, 0.8)
boom(sec(MOON), 1.0, 2.2); boom(by["picnic"]["t0"], 0.6, 2.0)
SONG = os.path.join(ROOT, "3d/assets/music/chase.mp3")
def song(at, frm, beats, tail=0.03, g=0.75):
    x = load(SONG, frm, sec(beats) + tail); n = int(tail * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; put("song", x, sec(at), g)
song(DROP, HIT, 40); d_ = END_DROP - DROP - 40; song(DROP + 40, STOP - sec(d_), d_, 0.33); song(MOON, STOP - sec(12), 12, 0.33); song(b("away"), LAST - sec(10), 14, 0.5)
for s in S:      # (what the game itself played while the shot was filmed)
    f = os.path.join(WORK, f"tall-{s.get('take')}.wav")
    if s.get("take") and os.path.exists(f): x = load(f, s["frm"], sec(s["beats"])); n = 600; x[:n] *= np.linspace(0, 1, n)[:, None]; x[-n:] *= np.linspace(1, 0, n)[:, None]; put("game", x, s["t0"], dB(-8 if s["name"] in ("away", "launch", "launch2") else -4))
bus["tick"] *= 2.3; bus["fx"] *= 0.72; bus["song"] *= 1.25      # (the clock is the lead; the song after the drop)
mix = sum(bus.values())[:int(TOTAL * SR)]; mix[-SR // 3:] *= np.linspace(1, 0, SR // 3)[:, None]
def limit(x, top=0.64):
    k = 48; m = np.abs(x).max(1); n = len(m) // k * k; q = m[:n].reshape(-1, k).max(1); g = np.minimum(1, top / np.maximum(q, 1e-9)); p = np.concatenate([g, np.ones(5)]); g = np.min([p[i:i + len(g)] for i in range(5)], 0); y = np.ones(len(g)); v = 1.0
    for i, z in enumerate(g): v = z if z < v else v + (z - v) * 0.011; y[i] = v
    G = np.interp(np.arange(len(x)), np.arange(len(y)) * k + k / 2, np.minimum(y, np.concatenate([[1], y[:-1]]))); return np.clip(x * G[:, None], -top * 1.05, top * 1.05)
A = os.path.join(WORK, "mix-origin.wav"); g = 1.0
import re
for _ in range(4):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", A], input=limit(mix * g).astype(np.float32).tobytes(), check=True)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", A, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; r = r[r.rfind("Summary"):]; I = float(re.search(r"I:\s+(-?[\d.]+)", r)[1]); pk = float(re.search(r"Peak:\s+(-?[\d.]+)", r)[1])
    if abs(I + 14) < 0.2: break
    g *= dB(-14 - I)
print(f"{TOTAL:.2f} s, {I:.1f} LUFS, peak {pk:.1f}")
if "--sound" in sys.argv: sys.exit()
# ── the picture ──
def jpgs(d, a, n, ext):
    for i in range(n):
        f = os.path.join(d, f"{a + i:0{ext[0]}d}.{ext[1]}"); yield np.asarray(Image.open(f if os.path.exists(f) else last).convert("RGB").resize((w, h), Image.LANCZOS)); last = f if os.path.exists(f) else last
def take(n_, frm, n):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", os.path.join(WORK, f"tall-{n_}.mp4"), "-vf", f"trim=start_frame={round(frm * FPS)},setpts=PTS-STARTPTS,scale={w}:{h}:flags=lanczos", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE); last = None
    for i in range(n):
        q = p.stdout.read(w * h * 3)
        if len(q) == w * h * 3: last = np.frombuffer(q, np.uint8).reshape(h, w, 3)
        elif i == 0 or i < n - 3: print("  short:", n_, n - i); 
        yield last
    p.stdout.close(); p.wait()
def crop(im, z, cx=0.5, cy=0.5):
    if z <= 1.0001: return im
    a, c = w / z, h / z; x = min(max(0, cx * w - a / 2), w - a); y = min(max(0, cy * h - c / 2), h - c); return np.asarray(Image.fromarray(im).resize((w, h), Image.BILINEAR, box=(x, y, x + a, y + c)))
def blur(im, z0, z1): return (sum(crop(im, z0 + (z1 - z0) * k / 5).astype(np.float32) for k in range(6)) / 6 + 0.5).astype(np.uint8)
def lay(im, f):
    o = Image.open(f).resize((w, h), Image.LANCZOS) if D > 1 else Image.open(f); bb = o.getbbox()
    if not bb: return im
    a = np.asarray(o.crop(bb), np.float32); im = im.copy(); x0, y0, x1, y1 = bb; r = im[y0:y1, x0:x1].astype(np.float32); al = a[..., 3:] / 255; im[y0:y1, x0:x1] = (r + (a[..., :3] - r) * al + 0.5).astype(np.uint8); return im
OUT = os.path.join(WORK, f"origin{'-draft' if DRAFT else ''}.mp4")
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-i", A, "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast" if DRAFT else "slow", "-crf", "24" if DRAFT else "14", "-profile:v", "high", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-g", "60", "-c:a", "aac", "-b:a", "256k", "-map_metadata", "-1", "-movflags", "+faststart", "-shortest", OUT], stdin=subprocess.PIPE)
under = np.zeros((h, w, 3), np.uint8); pill = None; cnt0 = by["foot"]["f0"]; cnt1 = by["black"]["f0"]
for s in S:
    n = s["f1"] - s["f0"]; src = jpgs(os.path.join(UI, s["ui"]), 0, n, (4, "jpg")) if "ui" in s else jpgs(os.path.join(OLD, s["old"][0]), s["old"][1], n, (5, "jpg")) if "old" in s else take(s["take"], s["frm"], n) if "take" in s else (np.zeros((h, w, 3), np.uint8) for _ in range(n))
    gr = s.get("grade")
    if gr: x = np.arange(256) / 255; L = (np.clip(x * gr.get("gain", 1), 0, 1) ** (1 / gr.get("gamma", 1)) * 255 + 0.5).astype(np.uint8)
    if s.get("pill"): pill = (s["name"], s["f0"])
    elif not s.get("hold"): pill = None
    for i, im in enumerate(src):
        if gr: im = L[im]
        if s.get("zoom"): im = crop(im, *s["zoom"])
        if s.get("drop"): q = s["drop"] // D; im = np.concatenate([np.repeat(im[:1], q, 0), im[:-q]])
        if s.get("push"):      # (the crash: the picture jumps; then slowly in on the old man)
            if i < 9: im = np.roll(im, (int(26 / D * np.sin(i * 2.3) * 0.8 ** i), int(30 / D * np.cos(i * 2.9) * 0.8 ** i)), (0, 1))
            u = min(1, max(0, (i - 34) / 46)); u = u * u * (3 - 2 * u); im = crop(im, 1 + 1.5 * u, 0.5, 0.5 + 0.34 * u)
        if s.get("grow") and i < 13:      # (the box she was typed in opens until it is the game)
            e = i / 12; e = 1 - (1 - e) ** 3; x0, y0, x1, y1 = 70 * (1 - e), 760 * (1 - e), W - 70 * (1 - e), 1010 + (H - 1010) * e; bw, bh = x1 - x0, y1 - y0; q = Image.fromarray(im); ch = min(h, w * bh / bw); q = q.resize((max(1, round(bw / D)), max(1, round(bh / D))), Image.LANCZOS, box=(0, (h - ch) * 0.28, w, (h - ch) * 0.28 + ch)); o = Image.fromarray(under); from PIL import ImageDraw
            m = Image.new("L", q.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, q.width - 1, q.height - 1), 52 * (1 - e) / D, fill=255); o.paste(q, (round(x0 / D), round(y0 / D)), m); im = np.asarray(o)
        if s.get("punch") and i < 6: k = (1 - i / 6) ** 2; im = blur(im, 1 + 0.34 * k, 1 + 0.16 * k)
        if cnt0 <= s["f0"] + i < cnt1: im = lay(im, os.path.join(UI, "count", f"{s['f0'] + i - cnt0:04d}.png"))
        if pill:
            f = os.path.join(UI, "pill-" + pill[0], f"{s['f0'] + i - pill[1]:04d}.png")
            if os.path.exists(f): im = lay(im, f)
        if s.get("end"):
            for id_, a in (("logo", 0.05), ("store", 0.75 * 4 * B), ("visit", 1.25 * 4 * B)):
                k = i - round(a * FPS); d = os.path.join(WORK, "titles-tall", id_)
                if k >= 0: L_ = sorted(os.listdir(d)); im = lay(im, os.path.join(d, L_[min(k, len(L_) - 1)]))
        under = im; enc.stdin.write(im.tobytes())
enc.stdin.close(); enc.wait(); print(OUT, round(os.path.getsize(OUT) / 1e6, 1), "MB")
