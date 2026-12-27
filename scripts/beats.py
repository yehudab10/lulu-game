#!/usr/bin/env python3
"""Where the beat falls in the game's songs (ci/soundsync) -> the table in 3d/js/beats.js. A new song: run it, commit the file.
   python3 scripts/beats.py [--check]        needs ffmpeg + numpy; about 15 s
Onsets (how much louder 33 bands got every 10 ms) -> the likeliest tempo -> the steadiest run of beats through the loudest onsets (dynamic
programming), then written as stretches of even tempo: [first beat s, seconds a beat, how many], each beginning on the last beat of the one before.
--check: against the two theater songs, whose beats are in 3d/assets/music/shows.json (tracked another way)."""
import glob, json, os, subprocess, sys
import numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..") + "/"
SR, HOP, N = 11025, 110, 512
FPS = SR / HOP
TALK = {"breaking-news", "daily-kvetch", "lakewood-address"}          # people talking: no beat worth dancing to


def load(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)


def onsets(y):
    n = (len(y) - N) // HOP
    M = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(y, N)[::HOP][:n] * np.hanning(N), axis=1))
    e = np.unique(np.round(np.geomspace(2, 256, 34)).astype(int))
    B = np.stack([M[:, a:b].sum(1) for a, b in zip(e[:-1], e[1:])], 1)
    L = np.log1p(300 * B / (B.max() + 1e-9))
    d = np.maximum(0, np.diff(L, axis=0, prepend=L[:1])).sum(1)
    k = int(FPS * .5)
    d = np.maximum(0, d - np.convolve(d, np.ones(k) / k, "same"))
    return np.convolve(d / (d.std() + 1e-9), [.25, .5, .25], "same")


def period(o):
    ac = np.fft.irfft(np.abs(np.fft.rfft(o - o.mean(), 2 * len(o))) ** 2)[:len(o)]
    lags = np.arange(int(FPS * 60 / 210), int(FPS * 60 / 62))
    return lags[int(np.argmax([(ac[k] + .5 * ac[2 * k] + .25 * ac[4 * k]) * np.exp(-.5 * (np.log2(60 * FPS / k / 118) / .8) ** 2) for k in lags]))]


def track(o, P, tight=400):
    a, b = int(round(P / 2)), int(round(P * 2))
    D = np.arange(-b, -a + 1)
    T, C, back = -tight * np.log(-D / P) ** 2, np.zeros(len(o)), np.full(len(o), -1)
    for i in range(len(o)):
        j = i + D
        ok = j >= 0
        if ok.any():
            v = C[j[ok]] + T[ok]
            m = int(np.argmax(v))
            if v[m] > 0:
                C[i], back[i] = v[m], j[ok][m]
        C[i] += o[i]
    i, r = len(o) - int(P) + int(np.argmax(C[-int(P):])), []
    while i >= 0:
        r.append(i)
        i = back[i]
    return np.array(r[::-1]) / FPS + N / 2 / SR


def stretches(b, tol=.03):
    """Straight lines from beat to beat, each beginning where the last one ended: no jump between two."""
    k = 9
    c = np.convolve(np.diff(b), np.ones(k) / k, "same")          # (the 10 ms grid ironed out)
    c[:k // 2], c[-(k // 2):] = c[k // 2], c[-(k // 2) - 1]
    b = np.concatenate([[0], np.cumsum(c)]) + b[0] + np.median(b - np.concatenate([[0], np.cumsum(c)]) - b[0])
    out, i = [], 0
    while i < len(b) - 1:
        j = i + 1
        while j + 1 < len(b) and np.abs(b[i:j + 2] - np.linspace(b[i], b[j + 1], j + 2 - i)).max() <= tol:
            j += 1
        out.append([round(float(b[i]), 3), round(float((b[j] - b[i]) / (j - i)), 5), j - i])
        i = j
    return out


def beats(f):
    o = onsets(load(f))
    return track(o, period(o))


if __name__ == "__main__":
    M = R + "3d/assets/music/"
    if "--check" in sys.argv:
        K = json.load(open(M + "shows.json"))
        for k in ["show-radiator", "show-kugel"]:
            b = np.concatenate([q + p * np.arange(n) for q, p, n in stretches(beats(M + k + ".mp3"))])
            e = np.array([np.abs(b - x / 100).min() for x in K[k]["beats"]])
            print(k, "off by (median, 80 %):", round(1000 * np.median(e)), round(1000 * np.quantile(e, .8)), "ms")
        sys.exit()
    rows = []
    for f in sorted(glob.glob(R + "*.mp3")) + sorted(glob.glob(M + "*.mp3")):
        k = os.path.basename(f)[:-4]
        if k in TALK or k.startswith("show-"):
            continue
        rows.append('    "%s": %s,' % (k, json.dumps(stretches(beats(f)), separators=(",", ":"))))
    p = R + "3d/js/beats.js"
    s = open(p).read()
    a, z = s.index("// <table>\n") + 11, s.index("// </table>")
    open(p, "w").write(s[:a] + "\n".join(rows) + "\n" + s[z:])
    print(len(rows), "songs")
