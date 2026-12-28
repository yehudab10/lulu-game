"""THE SCORE of the story trailer, computed from nothing: no samples, no loops. 80 beats a minute, 24 pictures a second = 18 pictures a beat.
The drum is the stone: it limps (tk, t-tk). The mode is freygish on D (D Eb F# G A Bb C). No choir and no singing, on purpose.
python score.py out.wav      → stereo, 48 kHz; plan.py has the beats"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; B = 0.75; END = 72.0; N = int((END + 4) * SR); R = np.random.default_rng(11)
mix = {k: np.zeros((N, 2)) for k in ("low", "str", "brass", "drum", "solo", "pluck", "fx")}
hz = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, kind="low", o=2): return sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def put(bus, x, beat, g=1.0, pan=0.0):
    x = x if x.ndim == 2 else np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2; i = int(round(beat * B * SR)); n = min(len(x), N - i)
    if n > 0: mix[bus][i:i + n] += x[:n] * g
def env(n, a, r, curve=1.0): e = np.ones(n); a = min(int(a * SR), n // 2); r = min(int(r * SR), n - a); e[:a] = np.linspace(0, 1, a) ** curve; e[n - r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 1.5; return e
def saw(f, ph):      # band limited enough: a polyblep saw
    p = (np.cumsum(f) / SR + ph) % 1; d = f / SR; y = 2 * p - 1; a = p < d; q = p[a] / d[a]; y[a] -= q + q - q * q - 1; b = p > 1 - d; q = (p[b] - 1) / d[b]; y[b] -= q * q + q + q + 1; return y
# ── the room: a stone hall ──
def hall(sec=3.4, dark=3200, seed=1):
    r = np.random.default_rng(seed); q = tt(sec); x = r.standard_normal((len(q), 2)) * np.exp(-q * 6.9 / sec)[:, None]; hi = filt(x, dark, "low"); lo = filt(x, 500, "low"); y = hi * np.exp(-q * 1.2)[:, None] + lo * 0.7; y[:int(0.018 * SR)] *= 0.15
    for t, g in ((0.021, .5), (0.034, .42), (0.047, .36), (0.071, .3), (0.093, .22)): y[int(t * SR)] += g * np.array([1, -.8]) * 3
    y = filt(y, 110, "high"); return y / np.sqrt((y ** 2).sum(0))
HALL = hall(); ROOM = hall(1.1, 5200, 5)
def wet(x, k, h=HALL): return x + k * np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in (0, 1)], 1)
# ── strings: sixteen players, none quite together ──
def strings(notes, beat, beats, dyn=(0.3, 0.8), a=0.25, r=0.6, bright=1.0, trem=0, bus="str", g=0.09, players=7, vib=1.0):
    d = beats * B + r; q = tt(d); n = len(q); e = env(n, a, r) * np.interp(q, np.linspace(0, beats * B, len(dyn)), dyn); out = np.zeros((n, 2))
    if trem: e = e * (0.45 + 0.55 * np.abs(np.sin(np.pi * trem * q + 0.4 * np.sin(q * 3))) ** 0.7)
    for m in notes:
        for p in range(players):
            v = 5.1 + 0.9 * R.random(); f = hz(m) * 2 ** ((R.normal(0, 7) + vib * 11 * np.sin(2 * np.pi * v * q + R.random() * 6) * np.minimum(1, q / 0.5)) / 1200); x = saw(np.asarray(f), R.random()); pan = np.clip((p - (players - 1) / 2) / players * 1.5 + (0.25 if m > 64 else -0.15), -1, 1); out += np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1)
    k = np.clip(e, 0, 1)[:, None]; dark = filt(out, 900); mid = filt(out, 2400 * bright); hi = filt(filt(out, 6500 * bright), 1500, "high"); y = dark * (1 - k * 0.5) + mid * k * 0.6 + hi * k ** 2 * 0.45; y += filt(y, [260, 420], "band") * 0.5; put(bus, y * e[:, None] / np.sqrt(len(notes)) / players ** 0.5, beat, g * 2.6)
def spic(m, beat, g=0.5, d=0.16):      # short bows on the low strings
    q = tt(d + 0.12); x = sum(saw(np.full(len(q), hz(m) * 2 ** (R.normal(0, 8) / 1200)), R.random()) for _ in range(5)) + sum(0.6 * saw(np.full(len(q), hz(m + 12) * 2 ** (R.normal(0, 8) / 1200)), R.random()) for _ in range(3)); y = filt(x, 2600) * np.exp(-q * 13) * np.minimum(1, q / 0.006) + filt(R.standard_normal(len(q)), [1500, 5000], "band") * np.exp(-q * 60) * 0.7; put("str", y, beat, g * 0.09, R.uniform(-0.5, 0.1))
# ── low brass: air first, then metal ──
def brass(notes, beat, beats, top=1.0, a=0.12, r=0.5, g=0.2, growl=0.0):
    d = beats * B + r; q = tt(d); n = len(q); e = env(n, a, r); s = np.clip(np.interp(q, [0, a, beats * B * 0.55, beats * B], [0, 0.75, top, top * 0.9]), 0, 1.4) * e; out = np.zeros((n, 2))
    for m in notes:
        for p in range(4): x = saw(hz(m) * 2 ** ((R.normal(0, 5) - 40 * np.exp(-q * 22) + 3 * np.sin(2 * np.pi * 4.6 * q + p)) / 1200), R.random()); pn = R.uniform(-0.6, 0.6); out += np.stack([x * (1 - pn), x * (1 + pn)], 1) / 2
    bands = [(500, 1.0, 0), (1100, 0.9, 0.35), (2400, 0.9, 0.6), (5200, 0.7, 0.85)]; y = np.zeros_like(out); low = np.zeros_like(out)
    for f, w, t in bands: z = filt(out, f); y += (z - low) * (w * np.clip((s - t) / 0.35 + (t == 0), 0, 1))[:, None]; low = z
    y = np.tanh(y * (0.55 + growl)) * 1.2; put("brass", y * s[:, None] / len(notes) ** 0.5, beat, g)
# ── a reed: the voice of somebody who doesn't sing ──
def reed(line, beat, g=0.3, breath=0.05):      # [(midi, beats, slide?)]
    tot = sum(b for _, b, *_ in line) * B; q = tt(tot + 0.5); f = np.zeros(len(q)); a = np.zeros(len(q)); t = 0; prev = line[0][0]
    for m, b, *o in line:
        i, j = int(t * SR), int((t + b * B) * SR); w = tt((j - i) / SR + 1 / SR)[:j - i]; bend = o[0] if o else 0.09; f[i:j] = m + (prev - m if m else 0) * np.exp(-w / bend * 2.2) if m else prev; f[i:j] += (0.22 * np.sin(2 * np.pi * 5.2 * w) * np.clip((w - 0.35) / 0.6, 0, 1)); a[i:j] = (np.minimum(1, w / 0.09) * (0.72 + 0.28 * np.sin(np.pi * np.minimum(1, w / (b * B)))) * np.minimum(1, (b * B - w) / 0.10)) if m else 0; prev = m or prev; t += b * B
    f[int(t * SR):] = prev; a = filt(a, 14); p = 2 * np.pi * np.cumsum(hz(f)) / SR; x = sum(np.sin(k * p + k) * w for k, w in ((1, 1), (2, .18), (3, .62), (4, .10), (5, .34), (6, .05), (7, .17), (9, .08), (11, .04))); x = np.tanh(x * (0.6 + 0.6 * a)); x += filt(x, [900, 1500], "band") * 0.7; x = filt(x, 4200) * a + filt(R.standard_normal(len(q)), [700, 4500], "band") * a * breath * 3; put("solo", x, beat, g * 0.5, 0.08)
def pluck(m, beat, g=0.5, d=2.6, pan=-0.2, bright=0.5):      # a gut string (Karplus-Strong), with its body
    f = hz(m); P = SR / f; n = int(P); fr = P - n; ln = int(d * SR); b = filt(R.uniform(-1, 1, n), 1800 + 5200 * bright); b -= b.mean(); y = np.zeros(ln + n); y[:n] = b; dec = 0.996 if m < 60 else 0.993
    for k in range(1, ln // n + 1): s = k * n; o = y[s - n:s]; pr = np.concatenate([[y[s - n - 1] if s - n > 0 else 0], o[:-1]]); z = dec * (0.5 * o + 0.5 * pr); y[s:s + n] = z[:max(0, min(n, len(y) - s))]
    y = y[:ln] * np.exp(-tt(d) * 0.9)[:ln]; y = y + filt(y, [180, 340], "band") * 0.9; put("pluck", y, beat, g * 0.55, pan)
# ── drums: skins as big as doors ──
def skin(beat, g=1.0, f=52, d=1.9, hit=1.0, pan=0.0, tune=1.0):
    q = tt(d); p = 2 * np.pi * np.cumsum(f * (1 + 1.5 * np.exp(-q * 34) + 0.10 * np.exp(-q * 5))) / SR; x = np.sin(p) * np.exp(-q * 3.1)
    for r, w, k in ((1.59, .42, 6), (2.14, .30, 8), (2.30, .22, 9), (2.65, .18, 11), (2.92, .12, 13)): x += np.sin(p * r * tune + r) * np.exp(-q * k) * w
    no = R.standard_normal(len(q)); x += filt(no, [300, 1500], "band") * np.exp(-q * 32) * 1.5 * hit + filt(no, [2200, 7500], "band") * np.exp(-q * 95) * 1.0 * hit; put("drum", np.tanh(x * 1.15), beat, g * 0.62, pan)
def frame(beat, g=0.5, hi=True, pan=0.3): q = tt(0.5); f = 235 if hi else 128; x = np.sin(2 * np.pi * np.cumsum(f * (1 + .3 * np.exp(-q * 60))) / SR) * np.exp(-q * (24 if hi else 13)) * .7 + filt(R.standard_normal(len(q)), [900 if hi else 400, 6500], "band") * np.exp(-q * (48 if hi else 30)) * .8; put("drum", x, beat, g * 0.5, pan)
def stone(beat, g=0.5, pan=0.0, p=1.0): q = tt(0.22); x = sum(np.sin(2 * np.pi * f * p * q + i) * np.exp(-q * k) * w for i, (f, k, w) in enumerate(((1730, 70, .7), (2690, 95, .6), (3910, 130, .45), (5630, 180, .3), (820, 60, .35)))); x += filt(R.standard_normal(len(q)), [1500, 9000], "band") * np.exp(-q * 320) * 1.6; put("fx", x, beat, g * 0.42, pan)
def limp(beat, g=0.5, every=2.0, n=1, pan=0.0):
    for i in range(n): b = beat + i * every; stone(b, g, pan); stone(b + 0.62, g * 0.55, pan + 0.05, 1.07); stone(b + 0.84, g * 0.8, pan, 0.96)
def boom(beat, g=1.0, d=4.0): q = tt(d); x = np.sin(2 * np.pi * np.cumsum(29 + 44 * np.exp(-q * 7)) / SR) * np.exp(-q * 1.25); n = filt(R.standard_normal((len(q), 2)), 700) * np.exp(-q * 3.2)[:, None] * 1.1 + filt(R.standard_normal((len(q), 2)), [900, 6000], "band") * np.exp(-q * 9)[:, None] * 0.5; put("fx", np.tanh(np.stack([x, x], 1) * 1.5) * 0.9 + n * 0.5, beat, g * 0.8)
def rise(a, b, g=0.4, top=1.0): q = tt((b - a) * B); u = q / q[-1]; x = R.standard_normal((len(q), 2)); y = filt(x, 900, "high") * (u ** 3.2)[:, None] * 0.5 * top + filt(x, [200, 900], "band") * (u ** 2)[:, None] * 0.5; y[-int(.012 * SR):] *= np.linspace(1, 0, int(.012 * SR))[:, None]; put("fx", y, a, g)
def swell(b, beats=1.6, g=0.5): q = tt(beats * B); u = q / q[-1]; x = filt(R.standard_normal((len(q), 2)), [2500, 11000], "band") * (np.exp(5 * (u - 1)))[:, None]; put("fx", x, b - beats, g * 0.5)
def crash(beat, g=0.4): q = tt(3.2); x = filt(R.standard_normal((len(q), 2)), [2600, 13000], "band") * (np.exp(-q * 2.1) * np.minimum(1, q / .004))[:, None]; put("fx", x, beat, g * 0.32)
def knock(beat, g=1.0): q = tt(0.5); n = R.standard_normal(len(q)); x = np.sin(2 * np.pi * np.cumsum(96 + 60 * np.exp(-q * 70)) / SR) * np.exp(-q * 21) * 1.2 + np.sin(2 * np.pi * 243 * q) * np.exp(-q * 34) * .5 + np.sin(2 * np.pi * 411 * q) * np.exp(-q * 48) * .3 + filt(n, [500, 3200], "band") * np.exp(-q * 70) * 1.1; put("fx", np.tanh(x * 1.4), beat, g * 0.7)
def wind(a, b, g=0.2, lo=250, hi=900): q = tt((b - a) * B); x = R.standard_normal((len(q), 2)); y = filt(x, [lo, hi], "band") * (0.55 + 0.45 * np.sin(q * 0.9 + 1) * np.sin(q * 0.37))[:, None]; put("fx", y * env(len(q), 1.2, 1.2)[:, None], a, g)
def groove(a, beats, g=1.0, big=True, fr=True):      # the stone's limp, on skins: ONE . (t)TK
    for i in range(int(beats // 2)):
        b = a + 2 * i; skin(b, 0.95 * g, 47 if big else 60, pan=-.1); skin(b + 0.62, 0.42 * g, 70, 1.0, .8, .25); skin(b + 0.84, 0.72 * g, 58, 1.4, 1, .1); skin(b + 1.5, 0.35 * g, 82, .9, .7, -.35)
        if fr:
            for k in range(8): frame(b + k * 0.25, g * (0.42 if k % 4 == 0 else 0.20 + 0.1 * R.random()), k % 3 != 0, .45 if k % 2 else -.45)
def cello(line, beat, g=.3):      # (Jerusalem has no reed and no flute)
    for m, b, *_ in line: strings([m - 12], beat, b * .98, (.55, .8, .6), .10, .30, .8, g=g * .42, players=3, vib=1.3); beat += b
D2, Eb2, F2s, G2, A2, Bb2, C3, D3, Eb3, F3s, G3, A3, Bb3, C4, D4, Eb4, F4s, G4, A4, Bb4, C5, D5, Eb5, F5s, G5, A5, Bb5, C6, D6 = 38, 39, 42, 43, 45, 46, 48, 50, 51, 54, 55, 57, 58, 60, 62, 63, 66, 67, 69, 70, 72, 74, 75, 78, 79, 81, 82, 84, 86
if __name__ == "__main__":
    # ── 0–12: a kitchen, a stone, a small lie ──
    limp(0.4, .62, 3.0, 1); limp(3.1, .42, 2.6, 3); wind(0, 12, .05); strings([D3, A3], 2, 8.4, (0, .22, .30, .12), 2.0, 1.2, .6, g=.045); strings([D5], 5.5, 5, (0, .22, .05), 2.0, 1.0, .5, g=.02)
    for b, m in ((5.9, D4), (6.5, Eb4), (7.0, F4s), (8.3, Eb4), (8.8, D4)): pluck(m, b, .30)
    boom(10.6, .42, 2.6); swell(12, 1.4, .5)
    # ── 12–20: Egypt. The bricks, and the door ──
    boom(12, 1.0); crash(12, .7); brass([D2, D3], 12, 3.4, 1.05, g=.30, growl=.5); brass([Eb2, Eb3, Bb2], 16, 1.8, .8, g=.20); brass([D2, D3, A2], 18, 1.8, .7, g=.17); groove(12, 8, .92)
    for i in range(32): m = [D2, D2, Eb2, D2, D2, G2, F2s, Eb2][i % 8]; spic(m + 12 * (i % 8 == 5), 12 + i * .25, .85 if i % 4 == 0 else .55); spic(m + 12, 12 + i * .25, .4)
    strings([D4, F4s, A4], 12, 4, (.35, .5), .2, .4, g=.06); strings([Eb4, G4, Bb4], 16, 2, (.5, .6), .1, .3, g=.06); strings([D4, F4s, A4], 18, 2, (.6, .3), .1, .8, g=.06)
    reed([(A4, 1.5), (Bb4, .5), (A4, .5), (G4, .5), (F4s, 1.5), (Eb4, .5), (D4, 2.4)], 12.6, .26)
    # ── 20–30: that night. Nobody plays; the bows only shiver ──
    skin(20, .6, 40, 2.6, .3); strings([D5, Eb5], 20, 8, (.10, .20, .16, .30), 1.0, .5, .55, trem=9, g=.035); strings([D2, D3], 20, 10, (.30, .28, .5), 1.0, .6, .5, g=.07)
    for b in (22, 24, 26): skin(b, .34, 44, 1.6, .25); skin(b + .42, .20, 44, 1.4, .2)
    for b in (28, 28.5, 29, 29.25, 29.5, 29.75): skin(b, .3 + .11 * (b - 28), 46, 1.2, .5)
    strings([G3, Bb3, D4, Eb4], 27.6, 2.4, (.05, .75), .4, .1, .9, trem=11, g=.06); rise(26.5, 30, .55); swell(30, 2.2, .8)
    # ── 30–40: out ──
    boom(30, 1.15); crash(30, 1.0); crash(35, .6); groove(30, 10, 1.05); T = [(D4, 1.5), (G4, 1), (A4, .5), (Bb4, 2), (A4, .5), (G4, .5), (C5, 1.5), (Bb4, .5), (A4, 1), (D5, 1.6)]      # the theme: it climbs, and it never quite sits down
    for ch, b, n in (([G2, G3, D3], 30, 3), ([Eb2, Eb3, Bb2, G3], 33, 2), ([C3, G3, Eb3], 35, 2), ([A2, A3, C4, F3s], 37, 1), ([D2, D3, A3, F3s], 38, 2)): brass(ch, b, n - .15, 1.1, .06, .3, g=.27, growl=.35); strings([m + 12 for m in ch[1:]], b, n, (.8, .95), .08, .35, g=.085); strings([ch[0], ch[0] - 0], b, n, (.9, .9), .05, .3, g=.075)
    t = 30.0
    for m, n in T: strings([m + 12, m], t, n * .98, (.95, 1.0), .07, .28, 1.15, g=.085, players=9); brass([m], t, n * .96, 1.05, .05, .2, g=.13); t += n
    for i in range(40): spic([G2, G2, D3, G2, Bb2, G2, D3, Bb2][i % 8] if i < 12 else [Eb2, Eb2, Bb2, Eb2][i % 4] if i < 20 else [C3, C3, G2, C3][i % 4] if i < 28 else [D2, D3, A2, D3][i % 4], 30 + i * .25, .9)
    # ── 40–46: Jerusalem, a good year. The light comes down the wall ──
    strings([D3, A3, D4, F4s], 40, 6.2, (.15, .5, .62, .45), 1.2, 1.4, .8, g=.075); strings([A5, D6], 41, 5, (0, .32, .25), 2.0, 1.4, .8, g=.022); skin(40, .5, 42, 2.8, .2)
    for i, m in enumerate((D4, A4, D5, F5s, A5, F5s, D5, A4, Bb4, D5, G5, D5, D4, A4, F5s, A5)): pluck(m, 40.4 + i * .33, .30 - .006 * i, 2.4, -.4 + .05 * i, .75)
    cello([(D5, 1.2), (Eb5, .3), (D5, .5), (C5, .5), (Bb4, .5), (A4, 2.0)], 43.0, .17)
    # ── 46–56: every courtyard; and the roofs ──
    strings([D3, A3, D4], 46, 4, (.4, .45), .4, .5, .7, g=.07); strings([Bb2, F3s, D4, Bb4], 50, 3, (.4, .7), .4, .4, .8, g=.075); strings([A2, Eb3, C4, A4], 53, 3.2, (.7, .3), .3, 1.0, .8, g=.075); strings([D2], 46, 10, (.4, .6, .4), 1, 1, .5, g=.08)
    boom(50, .85); [skin(b, g_, 38, 3.0, .35) for b, g_ in ((46, .6), (48, .5), (52, .65), (54, .55))]; brass([D2, A2], 50, 2.6, .55, .5, .6, g=.16); cello([(D5, 1.2, .2), (C5, .3), (Bb4, .5), (A4, 1.5), (Bb4, .25), (A4, .25), (G4, .5), (F4s, 1.2), (Eb4, .6), (D4, 2.0)], 48.2, .30)
    # ── 56–62: Castile, over the last hill ──
    skin(56, .9, 44); groove(56, 6, .62, fr=False); strings([G2, D3, G3, Bb3], 56, 3, (.5, .7), .2, .3, g=.075); strings([Eb3, Bb3, G3], 59, 1.5, (.7, .75), .1, .2, g=.075); strings([D3, F3s, A3, C4], 60.5, 1.5, (.75, .95), .1, .15, g=.08)
    for i in range(24): spic([G2, D3, G2, Bb2][i % 4] if i < 12 else [Eb2, Bb2][i % 2] if i < 18 else [D2, D3][i % 2], 56 + i * .25, .6)
    rise(59.5, 62, .35, .7)
    # ── 62–68: Kishinev. Somebody knocks ──
    boom(62, .55, 3); strings([D5, Eb5, A5], 62, 3.6, (.16, .30, .38), .6, .15, .6, trem=10, g=.032); strings([D2], 62, 3.6, (.4, .3), .1, .3, .4, g=.06); wind(62, 68, .10, 300, 1400); [knock(b, g_) for b, g_ in ((63.35, .75), (63.95, .8), (64.55, 1.0))]
    strings([G3, Bb3, D4, G4], 65.55, 2.3, (.10, .65, .75), .5, .10, .9, g=.075); strings([D5, G5], 65.6, 2.25, (0, .45), .8, .1, .8, g=.03); pluck(G4, 65.6, .3); pluck(D5, 65.95, .3); pluck(Bb4, 66.3, .28)
    # ── 68–72: nothing. (one stone, and it stops) ──
    stone(68.5, .42); stone(69.12, .2)
    # ── 72–82: who they were ──
    swell(72, 1.2, .9); T2 = [D5, Eb5, F5s, G5, A5, Bb5, A5, C6]
    for i in range(8):
        b = 72 + i; boom(b, .62 + .04 * i, 1.6); skin(b, 1.0, 46); skin(b + .62, .5, 70, 1, .8, .3); skin(b + .84, .8, 58, 1.2, 1, -.2); [frame(b + k * .125, .20 + .03 * i, k % 2 == 0, .5 * (-1) ** k) for k in range(8)]; ch = [[D2, D3, A3], [Eb2, Eb3, Bb3], [D2, D3, F3s], [G2, G3, Bb3], [F2s, F3s, D4], [G2, G3, Eb4], [A2, A3, C4], [A2, A3, C4, Eb4]][i]; brass(ch, b, .82, 1.0 + .05 * i, .03, .18, g=.27, growl=.4 + .05 * i); strings([T2[i], T2[i] - 12], b, .97, (.9, 1), .04, .15, 1.2, g=.10, players=9); strings([m + 12 for m in ch[1:]], b, .97, (.85, .9), .04, .15, g=.075); [spic(ch[0] + (12 if k % 2 else 0), b + k * .25, .9) for k in range(4)]
    rise(76, 80, .6); crash(72, .8); crash(76, .7); boom(80, 1.2, 5); crash(80, .6); brass([D2, D3], 80, .9, .9, .03, 1.2, g=.25, growl=.4)      # Lulu: only what's left in the room
    # ── 82–88: the stone again ──
    strings([D3, A3], 82, 6, (0, .28, .35), 1.6, .4, .6, g=.05); [pluck(m, b, .34, 3) for b, m in ((82.6, D4), (83.2, G4), (83.7, A4), (84.4, Bb4), (85.8, A4), (86.4, G4), (87.0, F4s))]; limp(82.3, .30, 3.0, 2); rise(85.8, 88, .45); swell(88, 1.8, .9)
    # ── 88: the name ──
    boom(88, 1.25, 5); crash(88, 1.0); brass([D2, D3, A3, D4], 88, 3.2, 1.15, .04, 1.8, g=.30, growl=.4); strings([D3, F3s, A3, D4, F4s, A4], 88, 3.4, (1, .55), .04, 2.0, 1.1, g=.09); strings([D5, D6], 88, 3.2, (.9, .3), .05, 2.0, 1.1, g=.05); skin(88, 1.2, 40, 3); [skin(88 + b, g_, 52, 1.6) for b, g_ in ((.62, .5), (.84, .8), (2, .5), (2.62, .25), (2.84, .4))]
    limp(94.0, .55)
    # ── the desk ──
    out = wet(mix["str"], .55) * .92 + wet(mix["brass"], .50) * .85 + wet(filt(mix["drum"], 32, "high"), .32) * .95 + wet(mix["solo"], .75) * 1.0 + wet(mix["pluck"], .5) * 1.0 + wet(mix["fx"], .30) * .9
    for k, x in mix.items(): print(k, round(20 * np.log10(np.abs(x).max() + 1e-9), 1), end="  ")
    a, b = int(68.0 * B * SR), int(72 * B * SR); g = np.ones(N); g[a:b] = np.maximum(np.exp(-np.arange(b - a) / SR / .10), 0); st = np.zeros((N, 2)); i = int(68.5 * B * SR); s = wet(np.pad(mix["fx"][i - 10:i + int(.9 * SR)], ((0, SR), (0, 0))), .5); st[i - 10:i - 10 + len(s)] = s; st[b:] = 0; out = out * g[:, None] + st * .9      # (the hall itself goes silent)
    out = filt(out, 26, "high"); np.save(sys.argv[1], out.astype(np.float32)); print("ok", np.abs(out).max())
