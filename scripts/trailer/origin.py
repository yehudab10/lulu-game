#!/usr/bin/env python3
# 🎬 "How it started": a text, a prompt, the first Lulu (2026-05-14), then the drop. One minute, upright.
# The song is TIN, "Ticking" (TRAILER_WORK/ticking.mp3, given by the owner; not in the repository). The chat is the real one (chat.json there: private, not in the repository either).
#   python3 origin.py plan   → origin.json (what origin-ui.js draws)      python3 origin.py build [--draft]
# Old versions: oldfilm.js (ORIGIN_OLD/f1 … f4). New shots: the takes the other films use (TRAILER_WORK/tall-*.mp4). Everything falls on the song's beat.
# The keys and the crash are made here.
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
K = 0.4709; G0 = 60.175; at = lambda k: G0 + k * K      # (the song: TIN, "Ticking"; its beats from 23 s on)
IN = [0.139, 0.615, 1.086, 1.556, 2.026, 2.496, 2.966, 3.442, 3.907, 4.383, 4.847, 5.317, 5.799, 6.275, 6.745, 7.216, 12.37, 12.759, 13.868, 16.266, 20.405, 20.677, 22.970]      # (its clock, before that: slower than the beat, then faster)
S = []; t = 0.0      # (segments: name, how long in beats OR until when in s, what)
def seg(name, beats=None, to=None, **k):
    global t; e = to if to is not None else t + beats * K; S.append(dict(name=name, t0=t, t1=e, beats=beats or 0, **k)); t = e
PROMPT = "make a game about a girl named Lulu. she keeps crashing her car."
seg("chat", to=7.216, ui="chat"); seg("p1", to=12.759, ui="p1"); seg("title", to=13.868, old=("f1", 3), grow=1); seg("drive", to=16.266, old=("f1", 130)); seg("crash", to=20.405, old=("f1", 202), push=1); seg("chat2", to=23.441, ui="chat2")
seg("more", 4, ui="more"); seg("foot", 3, old=("f2", 4), punch=1); seg("cop", 3, old=("f3", 6), punch=1); seg("beta", 2, old=("f4", 0), punch=1, drop=150); seg("beta2", 2, old=("f4", 34), punch=1)
seg("days", 6, ui="days"); seg("log", 8, ui="log"); seg("code", 5, ui="code"); seg("tree", 6, ui="tree"); seg("tests", 5, ui="tests"); seg("later", 4, ui="later"); DROP = t
def shot(name, beats, frm, pill=None, **k): seg(name, beats, take=name, frm=frm, punch=1, pill=pill, **k)
CO = dict(gamma=1.2, gain=1.06); BR = dict(gamma=1.18, gain=1.05)
shot("pursuit", 2, 1.2, "add cops", grade=dict(gamma=1.2, gain=1.08)); shot("bkopen", 2, 0.1, "add a bank", xray=1); shot("hgtable", 2, 0.4, "add a weird dinner", xray=1); shot("bird", 2, 0.1, "add a lawyer")
shot("fedsmen", 2, 1.4, "add the feds"); shot("nyfly", 2, 1.2, "add new york", grade=dict(gamma=1.25, gain=1.12), xray=1); shot("shuk", 2, 0.2, "add israel", grade=dict(gamma=1.25, gain=1.1)); shot("pent", 1, 0.8, "add rich people", grade=BR); shot("boat", 1, 0.8, hold=1)
shot("piano", 4, 1.05, "add a piano", zoom=(1.28, 0.45, 0.36)); shot("latecoat", 1, 0.05, "fake her death"); shot("latehand", 1, 0.45, hold=1)
shot("fly", 2, 0.5, "add flying cars"); shot("camels", 2, 0.8, "add camels"); shot("square", 2, 0.1, "add times square"); shot("coaster", 2, 2.1, "add a roller coaster", grade=BR)
seg("moon", 2, ui="moon"); MOON = t; shot("launch", 5, 1.6, xray=1); shot("capsule2", 3, 0.6); shot("picnic", 4, 0.5)
seg("map", 10, ui="map"); WALL = t; seg("wall", 12, wall=1); QUIET = t; seg("away", 10.4, take="away", frm=0.1, end=1)
TOTAL = t; sec = lambda b: b * K; by = {}
for s in S: s["f0"] = round(s["t0"] * FPS); s["f1"] = round(s["t1"] * FPS); by.setdefault(s["name"], s)
rnd.seed(4); pills = {}
for s in S:
    if s.get("pill"):
        n = 1; i = S.index(s)
        L = s["beats"] + sum(q["beats"] for q in S[i + 1:i + 3] if q.get("hold") and all(z.get("hold") for z in S[i + 1:S.index(q)]))
        pills[s["name"]] = dict(kind="pill", s=s["pill"], dur=sec(L), over=1, y={"bird": 1130, "piano": 1560}.get(s["name"], 1450), keys=keys(s["pill"], 0.02, 0.02 + min(0.42, 0.034 * len(s["pill"]))))
rnd.seed(11)
# (days since May 14, 2026 → updates in the repository, counted there on 2026-12-27)
DATA = [[0, 1], [6, 7], [18, 9], [19, 30], [29, 47], [42, 72], [52, 225], [67, 249], [159, 249], [173, 256], [175, 268], [178, 330], [182, 330], [187, 417], [192, 1293], [197, 1661], [202, 3230], [207, 4189], [212, 4397], [216, 4753], [220, 5142], [223, 6242], [226, 8155], [227, 9440]]
D_ = lambda n: by[n]["t1"] - by[n]["t0"]; M_ = "ok. make it bigger."; N_ = "send her to the moon."; P0 = by["p1"]["t0"]
CH = json.load(open(os.path.join(WORK, "chat.json")))      # (the real chat: { name, one: [[words, time, 1 = mine], …], date, card: [title, line, link] }; private, not in the repository)
Y = [470, 670, 802, 964, 1126]; W_ = [0.0, IN[3], IN[5], IN[8], IN[11]]
ui = dict(chat=dict(kind="chat", name=CH["name"], dur=D_("chat"), lines=[dict(s=s, at=a, me=m, t=W_[i], y=Y[i]) for i, (s, a, m) in enumerate(CH["one"])]),
    chat2=dict(kind="chat", name=CH["name"], dur=D_("chat2"), lines=[dict(chip=CH["date"], t=0.0, y=640), dict(card=CH["card"], t=0.27, y=760, me=1)]),
    p1=dict(kind="box", dur=D_("p1"), s=PROMPT, keys=keys(PROMPT, 7.55 - P0, 11.95 - P0), enter=12.37 - P0), more=dict(kind="box", dur=D_("more"), s=M_, keys=keys(M_, 0.18, 1.2), enter=sec(3)), moon=dict(kind="box", dur=D_("moon"), s=N_, keys=keys(N_, 0.03, 0.66), enter=0.76),
    later=dict(kind="mid", dur=D_("later"), s="9,440 updates later.", at=sec(1)), count=dict(kind="count", dur=sec(10), over=1, when=[[0, 0], [sec(3), 52], [sec(6), 174], [sec(8), 184], [sec(10), 192]], data=DATA), days=dict(kind="days", dur=D_("days")), log=dict(kind="log", dur=D_("log")), code=dict(kind="code", dur=D_("code")), map=dict(kind="map", dur=D_("map")), tree=dict(kind="tree", dur=D_("tree")), tests=dict(kind="tests", dur=D_("tests")), stamp=dict(kind="stamp", dur=sec(8), over=1, each=sec(2), list=[["35,398,183", "letters of code"], ["8,725", "pages, if you print it"], ["1,301", "automatic tests"], ["192", "features"]]), **{"pill-" + k: v for k, v in pills.items()})
if "plan" in sys.argv: json.dump(dict(ui=ui), open(os.path.join(HERE, "origin.json"), "w"), indent=0); print(f"{TOTAL:.2f} s, drop at {DROP:.2f} s"); print(",".join(ui)); sys.exit()
DRAFT = "--draft" in sys.argv; D = 2 if DRAFT else 1; w, h = W // D, H // D
WALLF = lambda i: os.path.join(OLD, "ui", "wall", f"{i:04d}.jpg")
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
def boom(at, g=0.8, d=1.6): q = tt(d); put("fx", np.tanh(np.sin(2 * np.pi * (36 * q + 7.5 * (1 - np.exp(-q * 11)))) * np.exp(-q * 2.6) * 1.6), at, g)
def crash(at, g=0.7): q = tt(1.4); x = rng.standard_normal((len(q), 2)); put("fx", wet(flt(x, 2600, "low") * np.exp(-q * 7)[:, None] + flt(x, [1800, 7000], "band") * np.exp(-q * 13)[:, None] * 0.6, 0.4), at, g); boom(at, 0.7)
def rise(a, b, g=0.35): q = tt(b - a); u = q / q[-1]; x = rng.standard_normal((len(q), 2)); y = flt(x, 700, "high") * (u ** 3)[:, None] + (np.sin(2 * np.pi * (70 * q + 160 * q ** 2 / (2 * q[-1]) * 2)) * u ** 2 * 0.35)[:, None]; put("fx", y, a, g)
def womp(at):
    for i, f in enumerate((392, 349, 311, 261)): q = tt(0.18); ph = np.cumsum(f * 0.6 ** (q / 0.16)) / SR; put("fx", flt(2 * (ph % 1) - 1, 1200, "low") * np.exp(-q * 14), at + i * 0.18, 0.34)
def pop(at, me): q = tt(0.16); put("fx", wet(np.sin(2 * np.pi * np.cumsum(np.linspace(520, 880, len(q)) if not me else np.linspace(760, 560, len(q))) / SR) * np.exp(-q * 22), 0.15), at, 0.34)
for n in ("chat", "chat2"):
    for l in ui[n]["lines"]:
        if not l.get("chip"): pop(by[n]["t0"] + l["t"], l.get("me"))
for n in ("p1", "more", "moon"):
    for k in ui[n]["keys"]: key(by[n]["t0"] + k, 0.12)
    key(by[n]["t0"] + ui[n]["enter"], 0.4)
for i in range(4): boom(WALL + (4 + 2 * i) * K, 0.35, 0.8)
for i in range(int(D_("log") / 0.045)): key(by["log"]["t0"] + i * 0.045, 0.02 + 0.05 * i / 200)
for n in pills:
    for k in pills[n]["keys"]: key(by[n]["t0"] + k, 0.05)
crash(by["crash"]["t0"], 0.5); womp(by["crash"]["t0"] + 0.45)
SONG = os.path.join(WORK, "ticking.mp3")      # (not in the repository: it is TIN's)
def song(a, frm, d, g0, g1, tail=0.02):
    x = load(SONG, frm, d + tail); n = int(tail * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; x[:240] *= np.linspace(0, 1, 240)[:, None]; put("song", x * np.linspace(dB(g0), dB(g1), len(x))[:, None], a)
# One song from the first second to the last: its clock, 16 beats of the build, then 48 beats further on (the same place in its phrase, a beat of cross-fade), the breath before the drop, and on to the end.
# Its own stops after the drop are filled with the same two beats of the phrase next door. At the end it goes into the next room and fades: it is never cut.
raw = load(SONG, 0, 130); n_ = lambda s: int(round(s * SR))
def patch(k, frm, beats=2, f=0.012):      # (beats k … over with beats frm …)
    a, b, m, x = n_(at(k)), n_(at(frm)), n_(beats * K), n_(f); w = np.ones(m + 2 * x); w[:2 * x] = np.linspace(0, 1, 2 * x); w[-2 * x:] = np.linspace(1, 0, 2 * x); raw[a - x:a + m + x] = raw[a - x:a + m + x] * (1 - w[:, None]) + raw[b - x:b + m + x] * w[:, None]
for k, q in ((24, 32), (40, 32), (56, 64), (72, 64), (80, 64)): patch(k, q)
J1, J2 = at(-62), at(-14); X_ = n_(K); th = np.linspace(0, np.pi / 2, X_)[:, None]; A_ = raw[:n_(J1) + X_ // 2].copy(); B_ = raw[n_(J2) - X_ // 2:].copy(); full = np.zeros((len(A_) + len(B_) - X_, 2)); A_[-X_:] *= np.cos(th); B_[:X_] *= np.sin(th); full[:len(A_)] += A_; full[len(A_) - X_:] += B_
tm = np.arange(int(TOTAL * SR)) / SR; full = full[:len(tm)]; g_ = dB(np.interp(tm, [0, 21, DROP - 2, DROP - 0.4, DROP], [9, 5, 1, 0, 0]))[:, None]
far = flt(flt(full, 420, "low"), 420, "low"); m_ = np.interp(tm, [QUIET - 0.9, QUIET + 0.5], [0, 1])[:, None]; out = np.interp(tm, [QUIET, QUIET + 1.2, TOTAL - 5, TOTAL - 0.2], [1, 0.75, 0.6, 0])[:, None]
put("song", (full * np.cos(m_ * np.pi / 2) + far * np.sin(m_ * np.pi / 2)) * g_ * out, 0)
for n, g, d in (("bird", 0, 2.6), ("piano", -6, 3.4), ("launch", -9, 7.5)):      # (what the game itself played: only where it is the joke; in softly, out slowly, never cut with the picture)
    f = os.path.join(WORK, f"tall-{n}.wav"); q = by[n]; x = load(f, q["frm"], d); a = min(len(x) // 2, int(1.1 * SR)); x[:2400] *= np.linspace(0, 1, 2400)[:, None]; x[-a:] *= np.linspace(1, 0, a)[:, None] ** 2; put("game", x, q["t0"], dB(g))
bus["game"] *= 0.8
mix = sum(bus.values())[:int(TOTAL * SR)]; mix[-SR // 5:] *= np.linspace(1, 0, SR // 5)[:, None]
def limit(x, top=0.64):
    k = 48; m = np.abs(x).max(1); n = len(m) // k * k; q = m[:n].reshape(-1, k).max(1); g = np.minimum(1, top / np.maximum(q, 1e-9)); p = np.concatenate([g, np.ones(5)]); g = np.min([p[i:i + len(g)] for i in range(5)], 0); y = np.ones(len(g)); v = 1.0
    for i, z in enumerate(g): v = z if z < v else v + (z - v) * 0.011; y[i] = v
    G = np.interp(np.arange(len(x)), np.arange(len(y)) * k + k / 2, np.minimum(y, np.concatenate([[1], y[:-1]]))); return np.clip(x * G[:, None], -top * 1.05, top * 1.05)
A = os.path.join(WORK, f"mix-origin{'-web' if '--web' in sys.argv else ''}.wav"); g = 1.0
import re
for _ in range(0 if "wall" in sys.argv else 4):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", A], input=limit(mix * g).astype(np.float32).tobytes(), check=True)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", A, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; r = r[r.rfind("Summary"):]; I = float(re.search(r"I:\s+(-?[\d.]+)", r)[1]); pk = float(re.search(r"Peak:\s+(-?[\d.]+)", r)[1])
    if abs(I + 14) < 0.2: break
    g *= dB(-14 - I)
if "wall" not in sys.argv: print(f"{TOTAL:.2f} s, {I:.1f} LUFS, peak {pk:.1f}")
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
def tiles(): 
    A = sorted(f[len(os.path.join(WORK, "tall-")):-4] for f in __import__("glob").glob(os.path.join(WORK, "tall-*.mp4"))); A = [a for a in A if a not in ("picnic", "away", "home2", "slow3", "slow4", "ima", "speech", "awaynight", "nbank", "launch", "nvan")]; random.Random(12).shuffle(A); return A
def wall(n):      # (one shot, then what is round it, then all of them: nine by nine)
    G = 9; C = [(x, y) for y in range(G) for x in range(G)]; C.sort(key=lambda c: (max(abs(c[0] - 4), abs(c[1] - 4)), random.Random(c[0] * 31 + c[1]).random())); T = ["picnic"] + tiles(); print("  wall:", len(set(T)), "shots"); T = (T * 2)[:G * G]; T = [{"bunker": "piano" if "flip" in T else "flip"}.get(x, x) for x in T]      # (not that one: the owner)
    def ld(name, tw, th, m):
        c = os.path.join(OLD, "small", f"{name}-{tw}-{m}.npy")
        if not os.path.exists(c):
            os.makedirs(os.path.dirname(c), exist_ok=True); q = subprocess.run(["ffmpeg", "-v", "error", "-ss", "0.5", "-i", os.path.join(WORK, f"tall-{name}.mp4"), "-vf", f"scale={tw}:{th}:flags=area", "-frames:v", str(m), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout; np.save(c + ".tmp.npy", np.frombuffer(q, np.uint8).reshape(-1, th, tw, 3)); os.replace(c + ".tmp.npy", c)
        return np.load(c, mmap_mode="r")
    from concurrent.futures import ThreadPoolExecutor
    F1 = 44; cw, ch = w // G, -(-h // G) + 1; near = lambda i: (1080 if i == 0 else 540 if i < 9 else 270) // D
    a_, b_ = (int(x) for x in os.environ.get("WALL", f"0,{n}").split(","))      # (in parts: WALL=a,b)
    with ThreadPoolExecutor(4) as ex: V = list(ex.map(lambda i: ld(T[i], cw, ch, n), range(G * G))); NV = list(ex.map(lambda i: ld(T[i], near(i), near(i) * 16 // 9, F1), range(25))) if a_ < F1 else []
    if "load" in sys.argv: return
    for f in range(a_, b_):
        u = min(1, f / (4.6 * K * FPS)); u = 1 - (1 - u) ** 2.4; z = G ** (1 - u); tw = w / G * z; th = h / G * z; o = np.zeros((h, w, 3), np.uint8)
        for i, (x, y) in enumerate(C):
            x0 = round(w / 2 + (x - 4.5) * tw); x1 = round(w / 2 + (x - 3.5) * tw); y0 = round(h / 2 + (y - 4.5) * th); y1 = round(h / 2 + (y - 3.5) * th); q0, q1, r0, r1 = max(0, x0), min(w, x1), max(0, y0), min(h, y1)
            if q1 <= q0 or r1 <= r0: continue
            v = NV[i] if f < F1 and i < 25 else V[i]; im = v[f % len(v)]
            if x1 - x0 == cw and r1 - r0 <= ch: o[r0:r1, q0:q1] = im[:r1 - r0, :q1 - q0]; continue
            sx = im.shape[1] / (x1 - x0); sy = im.shape[0] / (y1 - y0); o[r0:r1, q0:q1] = np.asarray(Image.fromarray(im).resize((q1 - q0, r1 - r0), Image.BILINEAR, box=((q0 - x0) * sx, (r0 - y0) * sy, (q1 - x0) * sx, (r1 - y0) * sy)))
        yield o
def crop(im, z, cx=0.5, cy=0.5):
    if z <= 1.0001: return im
    a, c = w / z, h / z; x = min(max(0, cx * w - a / 2), w - a); y = min(max(0, cy * h - c / 2), h - c); return np.asarray(Image.fromarray(im).resize((w, h), Image.BILINEAR, box=(x, y, x + a, y + c)))
def blur(im, z0, z1): return (sum(crop(im, z0 + (z1 - z0) * k / 5).astype(np.float32) for k in range(6)) / 6 + 0.5).astype(np.uint8)
def lay(im, f):
    o = Image.open(f).resize((w, h), Image.LANCZOS) if D > 1 else Image.open(f); bb = o.getbbox()
    if not bb: return im
    a = np.asarray(o.crop(bb), np.float32); im = im.copy(); x0, y0, x1, y1 = bb; r = im[y0:y1, x0:x1].astype(np.float32); al = a[..., 3:] / 255; im[y0:y1, x0:x1] = (r + (a[..., :3] - r) * al + 0.5).astype(np.uint8); return im
if "wall" in sys.argv:
    os.makedirs(os.path.dirname(WALLF(0)), exist_ok=True); q = by["wall"]; a_ = int(os.environ.get("WALL", "0").split(",")[0])
    for i, im in enumerate(wall(q["f1"] - q["f0"])): Image.fromarray(im).save(WALLF(a_ + i), quality=95)
    sys.exit()
WEB = "--web" in sys.argv      # (the other ending: no store, only the website)
OUT = os.path.join(WORK, f"origin{'-web' if WEB else ''}{'-draft' if DRAFT else ''}.mp4")
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-i", A, "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast" if DRAFT else "slow", "-crf", "24" if DRAFT else "14", "-profile:v", "high", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-g", "60", "-c:a", "aac", "-b:a", "256k", "-map_metadata", "-1", "-movflags", "+faststart", "-shortest", OUT], stdin=subprocess.PIPE)
under = np.zeros((h, w, 3), np.uint8); pill = None; cnt0 = by["foot"]["f0"]; cnt1 = by["days"]["f0"]; st0 = round((WALL + 4 * K) * FPS)
for s in S:
    n = s["f1"] - s["f0"]; src = jpgs(os.path.join(UI, s["ui"]), 0, n, (4, "jpg")) if "ui" in s else jpgs(os.path.join(OLD, s["old"][0]), s["old"][1], n, (5, "jpg")) if "old" in s else take(s["take"], s["frm"], n) if "take" in s else jpgs(os.path.join(UI, "wall"), 0, n, (4, "jpg")) if s.get("wall") else (np.zeros((h, w, 3), np.uint8) for _ in range(n))
    gr = s.get("grade")
    if gr: x = np.arange(256) / 255; L = (np.clip(x * gr.get("gain", 1), 0, 1) ** (1 / gr.get("gamma", 1)) * 255 + 0.5).astype(np.uint8)
    if s.get("pill"): pill = (s["name"], s["f0"])
    elif not s.get("hold"): pill = None
    xs = take("x-" + s["take"], s["frm"], min(n, 26)) if s.get("xray") else None
    for i, im in enumerate(src):
        if gr: im = L[im]
        if xs is not None and i < 26:
            q = next(xs, None); u = (i - 9) / 15
            if q is not None and u < 1:
                y = max(0, int(h * (1 - (1 - max(0, u)) ** 1.6))); im = np.concatenate([im[:y], q[y:]])
                if u > 0: e = max(2, 7 // D); im = im.copy(); im[max(0, y - e):y + e] = (255, 214, 232)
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
        if s.get("wall") and s["f0"] + i >= st0: im = lay(im, os.path.join(UI, "stamp", f"{min(s['f0'] + i - st0, round(sec(8) * FPS) - 1):04d}.png"))
        if pill:
            f = os.path.join(UI, "pill-" + pill[0], f"{s['f0'] + i - pill[1]:04d}.png")
            if os.path.exists(f): im = lay(im, f)
        if s.get("end"):
            for id_, a in (("logo", 0.05), ("webplay" if WEB else "store", 2 * K), ("webon" if WEB else "visit", 4 * K)):
                k = i - round(a * FPS); d = os.path.join(WORK, "titles-tall", id_)
                if k >= 0: L_ = sorted(os.listdir(d)); im = lay(im, os.path.join(d, L_[min(k, len(L_) - 1)]))
        under = im; enc.stdin.write(im.tobytes())
enc.stdin.close(); enc.wait(); print(OUT, round(os.path.getsize(OUT) / 1e6, 1), "MB")
