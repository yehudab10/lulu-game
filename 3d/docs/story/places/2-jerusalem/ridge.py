"""The hills behind Har HaBayis as one sees them from the baker's roof and from the steps: python3 ridge.py <N31E035.hgt> -> ridge.json (for every whole degree the slope over eye level, how far, how high). Ground: SRTM 1", NASA, public domain (tile from the public "Terrain Tiles" bucket). It is TODAY'S ground: towers and trees of today are partly in it, so each point is the middle one of its neighbors within 60 m. The ridge itself hasn't moved."""
import array, json, math, os, sys
from bayis import HOUSE, ROCK
D = array.array("h", open(sys.argv[1], "rb").read()); D.byteswap(); N = math.isqrt(len(D)); LA, LO = 111320 * .9961, 111320 * math.cos(math.radians(ROCK[0])) * 1.0009
def raw(x, y): return D[round((32 - ROCK[0] - y / LA) * (N - 1)) * N + round((ROCK[1] - 35 + x / LO) * (N - 1))]
def h(x, y): v = sorted(raw(x + a, y + b) for a in (-60, -30, 0, 30, 60) for b in (-60, -30, 0, 30, 60)); return v[12]
out = {}
for n, (ex, ey, ez) in dict(roof=(HOUSE[0], HOUSE[1], HOUSE[2] + 4.7), steps=(HOUSE[0] + 19, HOUSE[1], HOUSE[2] - 1.6)).items():
    out[n] = []
    for az in range(-30, 131):
        a = math.radians(az); s, d = max(((h(ex + math.sin(a) * d, ey + math.cos(a) * d) - ez) / d, d) for d in range(560, 7000, 20)); out[n].append([az, round(s, 4), d, h(ex + math.sin(a) * d, ey + math.cos(a) * d)])
json.dump(dict(note="azimuth, slope above eye level, metres away, height above the sea. Made by ridge.py from SRTM (NASA, public domain), today's ground, smoothed", **out), open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ridge.json"), "w"), separators=(",", ":"))
if __name__ == "__main__":
    print("check: rock", h(0, 0), "SW corner street", h(-75, -270)); 
    for n in out: print(n, *[f"{q[0]}:{math.degrees(math.atan(q[1])):.1f}deg@{q[2]}m/{q[3]}" for q in out[n][::6]])
