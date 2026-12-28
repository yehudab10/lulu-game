"""HAR HABAYIS TO WALK ON, from outside the Heichal: python3 mount.py -> assets/story/mountwalk/shapes.glb (shapes), mount.json (ground, walls to bump into, spots, cameras) + the checks. Read mount.md.
Metres. 0,0,0 = the floor of the great court under the middle of the Kodesh HaKodashim; x east, z south, y up, along the building's own axis. Amos -> metres by X (east), Z (south), Y (up).
EVERY MAIN MEASURE OF THE BUILDING IS 2.5 TO 3 % OFF, ON PURPOSE, in one place: OFF. Nothing is modeled inside the Heichal: its door is a dark surface. Sources: measures.md, facts/bayis-check.md, facts/bayis-outside.md."""
import json, math, os, struct, sys
import numpy as np
from bayis import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUTDIR = os.path.normpath(os.path.join(HERE, "../../../../assets/story/mountwalk")); JSDIR = os.path.normpath(os.path.join(HERE, "../../../../js/features/story/mountwalk"))
OFF = dict(length=.975, width=.97, height=1.025)
X = lambda e: e * AMAH * OFF["length"]; Z = lambda s: s * AMAH * OFF["width"]; Y = lambda u: u * AMAH * OFF["height"]
HAR_, NASHIM, YIS, KOH, HEI = 0, Y(LV["nashim"]), Y(LV["yisrael"]), Y(LV["kohanim"]), Y(LV["heichal"])
on_axis = lambda p: (E_[0] * p[0] + E_[1] * p[1], S_[0] * p[0] + S_[1] * p[1]); cSW, cSE, cNE, cNW = map(on_axis, (SW, SE, NE, NW))      # the standing walls' corners (map) -> along the axis
# ── the mesh box: quads by place and material, instances of a few shapes ──
G, INST, SHAPES = {}, {}, {}
def tri(key, P, n=None, uv=None):
    P = [np.array(p, float) for p in P]; n = n if n is not None else np.cross(P[1] - P[0], P[2] - P[0]); L = np.linalg.norm(n)
    if L < 1e-9: return
    n = n / L; g = G.setdefault(key, ([], [], []))
    if uv is None: uv = [(p[0], p[2]) if abs(n[1]) > .7 else ((p[2] if abs(n[0]) > abs(n[2]) else p[0]), p[1]) for p in P]
    g[0].extend(P); g[1].extend([n] * 3); g[2].extend(uv)
def quad(place, m, a, b, c, d): k = (place, m); tri(k, (a, b, c)); tri(k, (a, c, d))      # counterclockwise as seen from outside
def box(place, m, x0, x1, z0, z1, y0, y1, skip="", top=None):
    x0, x1, z0, z1 = min(x0, x1), max(x0, x1), min(z0, z1), max(z0, z1)
    if x1 - x0 < 1e-4 or z1 - z0 < 1e-4 or y1 - y0 < 1e-4: return
    A = [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)]; B_ = [(p[0], y1, p[2]) for p in A]
    if "t" not in skip: quad(place, top or m, B_[0], B_[3], B_[2], B_[1])
    if "b" not in skip: quad(place, m, A[0], A[1], A[2], A[3])
    for s, i, j in (("n", 1, 0), ("e", 2, 1), ("s", 3, 2), ("w", 0, 3)):
        if s not in skip: quad(place, m, A[i], A[j], B_[j], B_[i])
def poly_prism(place, m, P, y0, y1, top=None, skip=""):      # P on the ground (x, z), any turn
    area = sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P))); P = P if area < 0 else P[::-1]; n = len(P)
    if "t" not in skip: [tri((place, top or m), [(P[0][0], y1, P[0][1]), (P[i][0], y1, P[i][1]), (P[i + 1][0], y1, P[i + 1][1])]) for i in range(1, n - 1)]
    for i in range(n): a, b = P[i], P[(i + 1) % n]; L = math.dist(a, b); k = (place, m); q = [(a[0], y0, a[1]), (b[0], y0, b[1]), (b[0], y1, b[1]), (a[0], y1, a[1])]; w = [(0, y0), (L, y0), (L, y1), (0, y1)]; tri(k, q[:3], uv=w[:3]); tri(k, [q[0], q[2], q[3]], uv=[w[0], w[2], w[3]])
def wall(place, m, x0, x1, z0, z1, y0, y1, gaps=(), arch=False, skip="b", lining=None):
    """a wall along its longer side with openings (from, to, sill, top); arch: the opening ends in a half circle over `top`"""
    along = "x" if x1 - x0 > z1 - z0 else "z"; a0, a1 = (x0, x1) if along == "x" else (z0, z1); put = lambda a, b, h0, h1, s="": box(place, m, *((a, b, z0, z1) if along == "x" else (x0, x1, a, b)), h0, h1, s); cur = a0
    for a, b, sill, top in sorted(gaps):
        put(cur, a, y0, y1, skip); put(a, b, y0, sill, skip); r = (b - a) / 2 if arch else 0; put(a, b, top + r, y1, "" if not arch else "b")
        if arch:
            c = (a + b) / 2; N_ = 8; T = [(c - r * math.cos(math.pi * i / N_), top + r * math.sin(math.pi * i / N_)) for i in range(N_ + 1)]; P3 = (lambda t, h, k: (t, h, (z0, z1)[k])) if along == "x" else (lambda t, h, k: ((x0, x1)[k], h, t))
            for (t0, h0), (t1, h1) in zip(T, T[1:]):
                f = [P3(t0, h0, 1), P3(t1, h1, 1), P3(t1, top + r, 1), P3(t0, top + r, 1)]; g = [P3(t0, h0, 0), P3(t0, top + r, 0), P3(t1, top + r, 0), P3(t1, h1, 0)]
                if along == "z": f, g = f[::-1], g[::-1]
                quad(place, m, *f); quad(place, m, *g); u = [P3(t0, h0, 0), P3(t1, h1, 0), P3(t1, h1, 1), P3(t0, h0, 1)]; quad(place, lining or m, *(u if along == "x" else u[::-1]))
        cur = b
    put(cur, a1, y0, y1, skip)
def stairs(place, x0, x1, z0, z1, y0, y1, n, to, m="step", solid=True):
    """n steps from y0 up to y1; `to`: the side one climbs toward (n e s w)"""
    ax = to in "ew"; a0, a1 = (x0, x1) if ax else (z0, z1); f = 1 if to in "es" else -1; s = a0 if f > 0 else a1; d = (a1 - a0) / n * f; h = (y1 - y0) / n; P = (lambda t, y, k: (t, y, (z0, z1)[k])) if ax else (lambda t, y, k: ((x0, x1)[k], y, t))
    def face(*q): n_ = np.cross(np.array(q[1]) - q[0], np.array(q[2]) - q[0]); return q, n_
    for i in range(n):
        t, y = s + i * d, y0 + i * h; r = (P(t, y, 0), P(t, y, 1), P(t, y + h, 1), P(t, y + h, 0)); u = (P(t, y + h, 0), P(t, y + h, 1), P(t + d, y + h, 1), P(t + d, y + h, 0)); want = np.array((-f if ax else 0, 0, 0 if ax else -f)); nr = face(*r)[1]; quad(place, m, *(r if nr @ want > 0 else r[::-1])); nu = face(*u)[1]; quad(place, m, *(u if nu[1] > 0 else u[::-1]))
        if solid:
            for k in (0, 1):
                q = (P(t, y0, k), P(t + d, y0, k), P(t + d, y + h, k), P(t, y + h, k)); nq = face(*q)[1]; w = np.array((0, 0, -1 if k == 0 else 1) if ax else (-1 if k == 0 else 1, 0, 0)); quad(place, m, *(q if nq @ w > 0 else q[::-1]))
def shape(name, m, build):      # a thing that stands in many places: built once at 0,0,0, one unit = one metre
    n0 = {k: len(v[0]) for k, v in G.items()}; build(); SHAPES[name] = {k[1]: G.pop(k) for k in list(G) if k[0] == "_"}
def put(name, place, x, y, z, turn=0, s=(1, 1, 1)): INST.setdefault((place, name), []).append((x, y, z, turn, *s))
def lathe(m, prof, n): 
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        for i in range(n):
            a, b = i / n * math.tau, (i + 1) / n * math.tau; q = [(r0 * math.cos(a), y0, r0 * math.sin(a)), (r1 * math.cos(a), y1, r1 * math.sin(a)), (r1 * math.cos(b), y1, r1 * math.sin(b)), (r0 * math.cos(b), y0, r0 * math.sin(b))]; sl = (r0 - r1) / max(1e-6, math.hypot(r1 - r0, y1 - y0)); fl = math.sqrt(max(0, 1 - sl * sl)); N4 = [np.array((math.cos(t) * fl, sl, math.sin(t) * fl)) for t in (a, a, b, b)]
            for I in ((0, 1, 2), (0, 2, 3)):
                if np.linalg.norm(np.cross(np.array(q[I[1]]) - q[I[0]], np.array(q[I[2]]) - q[I[0]])) < 1e-9: continue
                g = G.setdefault(("_", m), ([], [], [])); g[0].extend(np.array(q[k]) for k in I); g[1].extend(N4[k] for k in I); g[2].extend(((k in (2, 3)) * math.tau * max(r0, r1) / n + i * math.tau * r0 / n, q[k][1]) for k in I)
# ── what she walks on and into ──
ZONES, SOL, SP, CAMS = [], [], [], []
def floor(id, x0, x1, z0, z1, y, y1=None, axis=None, **k): ZONES.append(dict(id=id, x0=round(min(x0, x1), 2), x1=round(max(x0, x1), 2), z0=round(min(z0, z1), 2), z1=round(max(z0, z1), 2), y=round(y, 3), **({} if y1 is None else dict(y1=round(y1, 3), axis=axis)), **k))      # flat, or rising from y (at x0 or z0) to y1 (at x1 or z1)
def solid(id, x0, x1, z0, z1, y0, y1, turn=0): SOL.append(dict(id=id, x=round((x0 + x1) / 2, 2), z=round((z0 + z1) / 2, 2), w=round(abs(x1 - x0), 2), d=round(abs(z1 - z0), 2), h=round(y1 - y0, 2), y=round(y0, 2), turn=turn))
def solid_wall(id, x0, x1, z0, z1, y0, y1, gaps=()):
    ax = x1 - x0 > z1 - z0; cur = x0 if ax else z0
    for i, (a, b) in enumerate(sorted(gaps) + [((x1 if ax else z1), None)]): (a > cur + .01) and solid(f"{id}{i}", *((cur, a, z0, z1) if ax else (x0, x1, cur, a)), y0, y1); cur = b
def spot(id, x, z, facing, what, y=None): SP.append(dict(id=id, x=round(x, 2), z=round(z, 2), facing=facing, what=what, **({} if y is None else dict(y=round(y, 2)))))
exec(open(os.path.join(HERE, "mount_parts.py")).read())
if __name__ == "__main__": finish()
