# Listening by numbers: tempo, beat grid, loudness by half bar, brightness — for cutting a film on the beat. python3 listen.py file.mp3 …
import sys, subprocess, numpy as np
from scipy.signal import stft
def load(f, sr=22050):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout, np.float32), sr
def onset(x, sr, hop=256):
    _, _, Z = stft(x, sr, nperseg=1024, noverlap=1024 - hop); M = np.log1p(200 * np.abs(Z)); d = np.maximum(0, np.diff(M, axis=1)).sum(0)
    k = 40; d = d - np.convolve(d, np.ones(k) / k, "same"); return np.maximum(0, d), sr / hop, M
def tempo(o, fr):
    best = []
    for bpm in np.arange(70, 185, 0.1):
        p = 60 * fr / bpm; n = int(len(o) / p) - 1; ph = np.arange(0, p, 1.0); idx = (ph[:, None] + p * np.arange(n)[None]).round().astype(int); s = o[np.minimum(idx, len(o) - 1)].mean(1); best.append((s.max(), bpm, ph[s.argmax()] / fr))
    best.sort(reverse=True); return best[0], best
if __name__ == "__main__":
    for f in sys.argv[1:]:
        x, sr = load(f); o, fr, M = onset(x, sr); (s, bpm, ph), b = tempo(o, fr); w = sr * 2; e = [20 * np.log10(np.sqrt((x[i:i + w] ** 2).mean()) + 1e-6) for i in range(0, len(x) - w, w)]
        lo = min(e); print(f"{f.split('/')[-1]:24s} {len(x)/sr:6.1f}s bpm {bpm:.1f} (score {s/o.mean():.2f}) phase {ph:.3f}\n   " + "".join("▁▂▃▄▅▆▇█"[int(max(0, min(7, (v + 32) / 3)))] for v in e))
