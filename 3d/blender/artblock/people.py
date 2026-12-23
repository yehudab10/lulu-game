"""ONE body for everybody on the block: every shirt, skirt, wig, hat and beard is in ONE mesh, each vertex knows its PART, and a person
wears a set of parts (features/artblock/people.js) - so a whole crowd is one draw. Lofted here, skinned to moves.py's 24 bones.
The face is the game's own: the big oval eyes with a shine, pink cheeks, a small mouth (flipbooks: they blink, talk, laugh)."""
import math
import numpy as np
from kit import Mesh, SIZE
from moves import BONES
from paint_people import CELL
B = {n: i for i, n in enumerate(BONES)}
B.update({n: 24 + i for i, n in enumerate(("skF1", "skF2", "skB1", "skB2", "hangL", "hangR"))})          # (driven by features/artblock/moves.js › cloth: a skirt's front + back above and below the knee, what hangs from a hand)
PARTS = ["body", "trousers", "skirt", "torsoM", "torsoW", "tails", "hairShort", "hairBob", "hairLong", "snood", "bun", "kippah", "blackHat", "cap", "ladyHat", "beard", "peyos", "glasses", "handbag", "phone", "book", "bag", "apron", "helmet", "shades", "hairLulu", "puffs", "sunglasses", "badge", "ears"]          # (new ones at the END: a part is its number)
PT = {n: i for i, n in enumerate(PARTS)}
SKIN, HAIR, TOP, BOT, ACC, TIGHTS, NONE = 1, 2, 3, 4, 5, 8, 0
SHIFT = {"torso": 1, "skirt": 2, "eyes": 3, "mouth": 4, "shoe": 5, "hat": 6, "scarf": 6}
A = math.radians(38); AD = np.array([math.sin(A), -math.cos(A), 0])
SH, UP, FO = np.array([.168, 1.262, -.008]), .235, .215
J = {"pelvis": (0, .86, 0), "spine1": (0, .94, 0), "spine2": (0, 1.03, 0), "chest": (0, 1.13, 0), "neck": (0, 1.315, -.008), "head": (0, 1.365, 0)}
for s, sg in (("L", 1), ("R", -1)):
    f = np.array([sg, 1, 1]); J["clav" + s] = tuple(np.array([.05, 1.27, 0]) * f); J["arm" + s] = tuple(SH * f); J["fore" + s] = tuple((SH + AD * UP) * f); J["hand" + s] = tuple((SH + AD * (UP + FO)) * f); J["fing" + s] = tuple((SH + AD * (UP + FO + .075)) * f)
    J["thigh" + s] = (sg * .088, .84, 0); J["calf" + s] = (sg * .088, .45, .012); J["foot" + s] = (sg * .088, .082, -.012); J["toe" + s] = (sg * .088, .022, .10)
HC, HR = np.array([0, 1.535, .006]), np.array([.190, .198, .184])

class Body(Mesh):
    def __init__(s, name, q=1.0): super().__init__(name); s.X = []; s.W = []; s.JJ = []; s.q = q; s.part = 0
    def sides(s, n): return max(5 if n > 5 else n, int(round(n * s.q)))
    def put(s, pts, uv, nrm, w, tris, cell, slot, kind=0, tint="#ffffff"):
        """cell-relative uv (0..1, v from the top); w: per vertex {bone: weight}"""
        x, y, cw, ch, _ = CELL[cell]; T = [((x + 1.5 + min(1, max(0, u)) * (cw - 3)) / 1024, (y + 1.5 + min(1, max(0, v)) * (ch - 3)) / 1024) for u, v in uv]
        s.add(pts, T, nrm, tint=tint, kind=kind, slot=slot, tris=tris)
        for q in w:
            it = sorted(q.items(), key=lambda t: -t[1])[:4]; tot = sum(v for _, v in it) or 1; it += [("pelvis", 0)] * (4 - len(it)); s.JJ.append([B[k] for k, _ in it]); s.W.append([v / tot for _, v in it])
            s.X.append((s.part, SHIFT.get(cell, 0)))
    def loft(s, rings, n, cell, slot, wf, a0=0.0, a1=1.0, caps="", kind=0, tint="#ffffff", vr=(0, 1), ur=(0, 1), sk=0, vs=None, uvf=None):
        """rings: (centre, U radius vec, V radius vec) in order; the seam at the back (angle 0 = -V); u = 0.5 is the front (+V); wf(p, i, j) -> {bone: w}"""
        n = s.sides(n) if a1 - a0 > .99 else max(3, int(round(n * max(s.q, .6)))); R = len(rings); P = np.zeros((R, n + 1, 3))
        for i, (c, U, V) in enumerate(rings):
            for j in range(n + 1): t = 2 * math.pi * (a0 + (a1 - a0) * j / n); P[i, j] = np.asarray(c) - np.asarray(V) * math.cos(t) - np.asarray(U) * math.sin(t)
        dj = np.zeros_like(P); full = a1 - a0 > .99
        for j in range(n + 1): dj[:, j] = P[:, (j + 1) % n if full and j == n else min(n, j + 1)] - P[:, (j - 1) if j > 0 else (n - 1 if full else 0)]
        if full: dj[:, 0] = P[:, 1] - P[:, n - 1]; dj[:, n] = dj[:, 0]
        di = np.zeros_like(P); di[1:-1] = P[2:] - P[:-2]; di[0] = P[1] - P[0]; di[-1] = P[-1] - P[-2]; N = np.cross(dj, di); L = np.linalg.norm(N, axis=2, keepdims=True)
        mid = np.array([r[0] for r in rings]).astype(float)
        bad = L[..., 0] < 1e-9; N = N / np.maximum(L, 1e-9)
        if ((P - mid[:, None]) * N).sum() < 0: N = -N; flip = True
        else: flip = False
        for i, j in zip(*np.nonzero(bad)): d = mid[i] - mid[1 if i == 0 else -2]; N[i, j] = d / max(1e-9, np.linalg.norm(d))
        if sk == 2: N = -N; flip = not flip
        ln = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(mid, axis=0), axis=1) + 1e-6)]); ln /= ln[-1]
        pts, uv, nn, ww = [], [], [], []
        for i in range(R):
            for j in range(n + 1): pts.append(P[i, j]); uv.append(uvf(P[i, j]) if uvf else (ur[0] + (ur[1] - ur[0]) * j / n, vs[i] if vs else vr[0] + (vr[1] - vr[0]) * ln[i])); nn.append(N[i, j]); ww.append(wf(P[i, j], i, j))
        tr = []
        for i in range(R - 1):
            for j in range(n):
                a, b, c, d = i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j; ta, tb = ((a, b, c), (a, c, d)) if not flip else ((a, c, b), (a, d, c))
                if np.linalg.norm(rings[i][1]) > 1e-4 or True:
                    if np.linalg.norm(P[i, j] - P[i, j + 1]) > 1e-6: tr.append(ta)
                    if np.linalg.norm(P[i + 1, j] - P[i + 1, j + 1]) > 1e-6: tr.append(tb)
        # (winding must agree with the normals)
        pa = np.array(pts); na = np.array(nn); tr = [t if np.cross(pa[t[1]] - pa[t[0]], pa[t[2]] - pa[t[0]]) @ (na[t[0]] + na[t[1]] + na[t[2]]) >= 0 else (t[0], t[2], t[1]) for t in tr]
        s.put(pts, uv, nn, ww, tr, cell, slot, kind, tint)
    def ball(s, c, r, n, m, cell, slot, bone, **k):
        c = np.asarray(c, float); rg = [(c + [0, r[1] * math.cos(t), 0], (r[0] * math.sin(t), 0, 0), (0, 0, r[2] * math.sin(t))) for t in (math.pi * i / m for i in range(m + 1))]; s.loft(rg, n, cell, slot, (lambda p, i, j: {bone: 1}) if isinstance(bone, str) else bone, **k)

def band(y, stops):       # stops [(y, bone)] top to bottom -> smooth weights
    for (y0, b0), (y1, b1) in zip(stops, stops[1:]):
        if y >= y0: return {b0: 1}
        if y > y1: t = (y0 - y) / (y0 - y1); t = t * t * (3 - 2 * t); return {b0: 1 - t, b1: t}
    return {stops[-1][1]: 1}
TORSO = [(1.33, "neck"), (1.24, "chest"), (1.10, "chest"), (1.03, "spine2"), (.95, "spine1"), (.86, "pelvis")]
def S(a, b, x): x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def cloth_w(p, *_):
    """a skirt, a coat's tails, the hem of a shirt: the hips above, then its front and its back (moves.js › cloth), each in two halves at the knee"""
    y = p[1]; up = 1 - S(.78, .90, y); low = 1 - S(.38, .52, y); f = S(-.80, .80, p[2] / max(1e-6, math.hypot(p[0], p[2]))); return {"pelvis": 1 - up, "skF1": up * (1 - low) * f, "skB1": up * (1 - low) * (1 - f), "skF2": up * low * f, "skB2": up * low * (1 - f)}
def torso_w(p, *_):
    w = band(p[1], TORSO); k = np.clip((abs(p[0]) - .085) / .07, 0, 1) * np.clip((p[1] - 1.15) / .08, 0, 1) * .55
    if k > 0: w = {b: v * (1 - k) for b, v in w.items()}; w["clavL" if p[0] > 0 else "clavR"] = k
    if p[1] < .90: c = cloth_w(p); w = {b: v * c["pelvis"] for b, v in w.items()}; w["pelvis"] = w.get("pelvis", 0) + c["skB1"]; w["skF1"] = c["skF1"]          # (the hem goes with the thighs, or they come out through it)
    return w
def ring(y, rx, rz, z=0.0, x=0.0): return ((x, y, z), (rx, 0, 0), (0, 0, rz))

def torso_apron(p, *_): return torso_w(p) if p[1] > .90 else cloth_w(p)
def torso(m, woman):
    m.part = PT["torsoW" if woman else "torsoM"]
    if woman: R = [ring(1.338, .056, .054, -.006), ring(1.318, .084, .068, -.006), ring(1.292, .124, .082, -.005), ring(1.255, .154, .098, -.003), ring(1.19, .158, .116, .004), ring(1.12, .150, .130, .014), ring(1.05, .136, .114, .006), ring(.985, .141, .117, 0), ring(.93, .163, .135, 0), ring(.875, .184, .155, 0), ring(.873, .165, .136, 0)]
    else: R = [ring(1.342, .064, .060, -.006), ring(1.322, .096, .076, -.006), ring(1.296, .140, .090, -.005), ring(1.255, .174, .106, -.003), ring(1.18, .180, .122, .002), ring(1.09, .172, .130, .008), ring(1.00, .168, .138, .012), ring(.92, .173, .141, .008), ring(.84, .186, .150, .003), ring(.785, .194, .158, .002), ring(.783, .165, .125, 0)]
    m.loft(R, 14, "torso", TOP, torso_w)
def arms(m):
    m.part = 0; n = 8
    for s, sg in (("L", 1), ("R", -1)):
        f = np.array([sg, 1, 1.]); o = SH * f; d = AD * f; U = np.cross(d, (0, 0, 1.)); at = lambda t, r, rz=None: (o + d * t, U * r, np.array([0, 0, rz or r]))
        L1, L2 = UP, UP + FO
        def wa(p, i, j, s=s, o=o, d=d):
            t = (p - o) @ d
            if t < .05: k = np.clip((t + .06) / .11, 0, 1); return {"arm" + s: .35 + .65 * k, "clav" + s: .65 * (1 - k)}
            k = np.clip((t - L1 + .045) / .09, 0, 1); k = k * k * (3 - 2 * k); k2 = np.clip((t - L2 + .02) / .04, 0, 1); return {"arm" + s: 1 - k, "fore" + s: k * (1 - k2), "hand" + s: k * k2}
        m.loft([at(-.050, .022), at(-.038, .046), at(-.010, .064), at(.035, .069), at(.09, .066), at(.15, .060), at(L1 - .03, .056), at(L1 + .03, .054), at(L1 + .11, .050), at(L2 - .015, .046), at(L2 - .012, .038)], n, "sleeve", TOP, wa)
        # the hand: a mitt that curls (four fingers as one), a thumb
        hw = lambda p, i, j, s=s, o=o, d=d: (lambda t: {"hand" + s: 1 - t, "fing" + s: t})(np.clip(((p - o) @ d - L2 - .06) / .035, 0, 1))
        H = lambda t, r, rz: (o + d * (L2 + t), U * r, np.array([0, 0, rz])); m.loft([H(-.03, .030, .032), H(.012, .030, .036), H(.045, .027, .047), H(.085, .025, .047), H(.125, .022, .041), H(.152, .013, .026), H(.158, .0005, .0005)], n, "skin", SKIN, hw)
        tb = o + d * (L2 + .022) + np.array([0, 0, .034]); td = d * .62 + np.array([0, 0, .78]); td /= np.linalg.norm(td); tu = np.cross(td, U); tu /= np.linalg.norm(tu); Un = U / np.linalg.norm(U)
        if m.q > .7: m.loft([(tb - td * .012, Un * .017, tu * .019), (tb + td * .03, Un * .016, tu * .017), (tb + td * .052, Un * .011, tu * .012), (tb + td * .060, Un * .0005, tu * .0005)], 6, "skin", SKIN, lambda p, i, j, s=s: {"hand" + s: 1})
def leg_w(s): return lambda p, i, j: band(p[1], [(.90, "pelvis"), (.78, "thigh" + s), (.50, "thigh" + s), (.40, "calf" + s), (.12, "calf" + s), (.07, "foot" + s)]) if p[1] < .90 else {"pelvis": 1}
def shoes(m, slim):
    for s, sg in (("L", 1), ("R", -1)):
        x = sg * .088; k = .86 if slim else 1; w = lambda p, i, j, s=s: (lambda t: {"foot" + s: 1 - t, "toe" + s: t})(np.clip((p[2] - .07) / .05, 0, 1))
        rr = [(-.078, .001, .03, .045), (-.070, .036, .045, .045), (-.02, .047 * k, .058 if not slim else .045, .050), (.045, .050 * k, .050 if not slim else .036, .046), (.10, .054 * k, .036, .036), (.150, .048 * k, .029, .031), (.174, .030 * k, .020, .025), (.183, .001, .010, .022)]
        m.loft([((x, cy, z), (rx, 0, 0), (0, ry if rx > .01 else .001, 0)) for z, rx, ry, cy in rr], 8, "shoe", ACC if slim else NONE, w, tint="#ffffff" if slim else "#5a4a48", uvf=lambda p: ((p[2] + .08) / .26, 1 - min(1, max(0, p[1] / .088))))
def trousers(m):
    m.part = PT["trousers"]
    for s, sg in (("L", 1), ("R", -1)): x = sg * .088; m.loft([ring(.90, .070, .105, 0, x * .9), ring(.82, .088, .112, 0, x), ring(.70, .084, .098, .002, x), ring(.56, .074, .082, .006, x), ring(.47, .068, .074, .012, x), ring(.40, .066, .072, .010, x), ring(.24, .064, .070, 0, x), ring(.075, .064, .074, -.004, x), ring(.072, .040, .040, -.004, x)], 9, "trouser", BOT, leg_w(s))
    shoes(m, False)
def skirt(m):
    m.part = PT["skirt"]; m.loft([ring(.95, .130, .105), ring(.90, .155, .127), ring(.83, .178, .150), ring(.72, .188, .166), ring(.60, .200, .181), ring(.51, .209, .192), ring(.44, .218, .201), ring(.36, .229, .211), ring(.275, .242, .223)], 16, "skirt", BOT, cloth_w); m.loft([ring(.395, .0005, .0005), ring(.385, .120, .110), ring(.345, .205, .188), ring(.277, .240, .221)], 16, "skirt", BOT, cloth_w, sk=2, tint="#fefefe", vs=[.45, .55, .75, .95], ur=(.03, .97))      # (its underside: CLOSED a hand above the hem, in its own cloth, the legs come through it: from no side, in no pose, is there anything to look up into)
    for s, sg in (("L", 1), ("R", -1)): x = sg * .088; m.loft([ring(.50, .056, .060, .008, x), ring(.36, .054, .060, .002, x), ring(.22, .046, .050, -.004, x), ring(.075, .036, .040, -.010, x)], 8, "plain", TIGHTS, leg_w(s))
    shoes(m, True)
def tails(m):          # a long coat's skirts, from a seam at the waist: OPEN in front, as the jacket above it is (closed, it was a skirt on a man)
    g = dict(a0=-.405, a1=.405); m.part = PT["tails"]; m.loft([ring(.935, .182, .151, .007), ring(.86, .197, .163, .003), ring(.76, .207, .174), ring(.64, .211, .179), ring(.54, .215, .183), ring(.455, .219, .187)], 14, "sleeve", TOP, cloth_w, **g); m.loft([ring(.86, .180, .145, .003), ring(.64, .196, .165), ring(.457, .209, .178)], 12, "plain", NONE, cloth_w, sk=2, tint="#1d1a20", **g)
# -- the head --
def hr(dy):      # the head's half-widths at a height above its middle (a fuller cheek, a rounder chin)
    v = np.clip(dy / HR[1], -1, 1); r = math.sqrt(max(0, 1 - abs(v) ** 2.25)); return HR[0] * r, HR[2] * r
def ears(m):          # (a part of their own: long hair and a tichel cover them, or they come out through it)
    m.part = PT["ears"]
    for sg in (-1, 1): m.ball(HC + [sg * (HR[0] + .002), -.012, -.004], (.017, .038, .028), 7, 4, "skin", SKIN, "head")
def head(m):
    m.part = 0; n = 16; ys = [math.cos(math.pi * i / 11) for i in range(12)]; m.loft([ring(HC[1] + HR[1] * v, max(1e-4, hr(HR[1] * v)[0]), max(1e-4, hr(HR[1] * v)[1]), HC[2]) for v in ys], n, "head", SKIN, lambda p, i, j: {"head": 1})
    m.loft([ring(1.40, .058, .058, -.004), ring(1.34, .060, .060, -.006), ring(1.29, .070, .066, -.006)], 8, "skin", SKIN, lambda p, i, j: band(p[1], [(1.40, "head"), (1.33, "neck"), (1.27, "chest")]))
    m.ball(HC + [0, -.022, HR[2] + .002], (.020, .017, .020), 7, 4, "skin", SKIN, "head", tint="#ffffff")
    def patch(cell, w, h, dy, nx, ny, lift):
        pts, uv, nn = [], [], []
        for j in range(ny + 1):
            for i in range(nx + 1):
                x, y = -w / 2 + w * i / nx, dy + h / 2 - h * j / ny; rx, rz = hr(y); z = rz * math.sqrt(max(.02, 1 - (x / max(rx, 1e-3)) ** 2)); nrm = np.array([x / HR[0] ** 2, y / HR[1] ** 2, z / HR[2] ** 2]); nrm /= np.linalg.norm(nrm); pts.append(HC + [x, y, z] + nrm * lift); uv.append((i / nx, j / ny)); nn.append(nrm)
        tr = []
        for j in range(ny):
            for i in range(nx): a = j * (nx + 1) + i; tr += [(a, a + nx + 1, a + nx + 2), (a, a + nx + 2, a + 1)]
        m.put(pts, uv, nn, [{"head": 1}] * len(pts), tr, cell, SKIN, kind=1)
    patch("eyes", .300, .150, .020, 8 if m.q > .7 else 4, 3 if m.q > .7 else 2, .0035); patch("mouth", .110, .092, -.098, 3, 2, .0045)
def shell(m, k, lo, n, cell, slot, rows=6, top=1.0, grow=lambda t, v: 0, w=None, u=(0, 1)):
    if m.q < .8: k *= 1.045 if k > 1.07 else 1.0          # (fewer sides cut inside the skull: the far figure's hair sits a little prouder)
    """a cap round the skull: k = how much bigger, lo(angle 0..1 round, .5 = the face) = where it ends (height over the middle, m)"""
    pts, uv, nn, ww = [], [], [], []; n = m.sides(n); rows = max(3, int(round(rows * m.q)))
    for i in range(rows + 1):
        for j in range(n + 1):
            t = j / n; f = lo(t); top = HR[1] * k; q90 = top * math.pi / 2; d = i / rows * (math.acos(min(1, f / top)) * top if f >= 0 else q90 - f); y = top * math.cos(d / top) if d < q90 else q90 - d; yy = min(HR[1] * .9999, y / k); rx, rz = hr(max(yy, -HR[1] * .55)); g = grow(t, y); a = 2 * math.pi * t; q = i / rows
            pts.append(HC + [-(rx * k + g) * math.sin(a) if i else 0, y, -(rz * k + g) * math.cos(a) if i else 0]); uv.append((u[0] + (u[1] - u[0]) * t, q)); ww.append(w(y) if w else {"head": 1})
    P = np.array(pts).reshape(rows + 1, n + 1, 3); tr = []
    for i in range(rows + 1):
        for j in range(n + 1):
            a = P[i, (j + 1) % n if j == n else j + 1] - P[i, j - 1 if j else n - 1]; b = P[min(rows, i + 1), j] - P[max(0, i - 1), j]; v = np.cross(b, a) if i else np.array([0, 1., 0]); L = np.linalg.norm(v); nn.append(v / L if L > 1e-9 else np.array([0, 1., 0]))
    na = np.array(nn); pa = np.array(pts)
    if (na * (pa - HC)).sum() < 0: na = -na
    na[:n + 1] = [0, 1, 0]
    for i in range(rows):
        for j in range(n):
            a, b, c, d = i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j
            for t in ((a, b, c), (a, c, d)):
                if np.linalg.norm(np.cross(pa[t[1]] - pa[t[0]], pa[t[2]] - pa[t[0]])) > 1e-9: tr.append(t if np.cross(pa[t[1]] - pa[t[0]], pa[t[2]] - pa[t[0]]) @ (na[t[0]] + na[t[1]] + na[t[2]]) > 0 else (t[0], t[2], t[1]))
    m.put(pts, uv, list(na), ww, tr, cell, slot)
face = lambda t: abs(t - .5) * 2             # 0 at the face .. 1 at the back
ROLL = 1.0          # (how heavy her fringe is: luluskin.py makes it lighter)
def hair(m):
    m.part = PT["hairShort"]; shell(m, 1.055, lambda t: .100 - .115 * S(.30, .46, face(t)) + .045 * S(.52, .62, face(t)) * (1 - S(.62, .7, face(t))) - .085 * S(.62, .85, face(t)) + .016 * math.sin(t * 12 * math.pi) * (1 - S(.2, .4, face(t))), 18, "hair", HAIR, rows=5)
    drop = lambda y: (lambda k: {"head": 1 - k, "chest": k})(S(-.17, -.34, y) * .75)
    m.part = PT["hairBob"]; shell(m, 1.10, lambda t: .078 + .03 * (t - .5) * 4 * (1 - S(.1, .3, face(t))) - .275 * S(.28, .42, face(t)) + .01 * math.sin(t * 16 * math.pi), 20, "hair", HAIR, rows=8, grow=lambda t, y: .030 * S(-.02, -.12, y) - .030 * S(-.13, -.20, y))
    m.part = PT["hairLong"]; shell(m, 1.09, lambda t: .080 - .03 * (t - .5) * 4 * (1 - S(.1, .3, face(t))) - .43 * S(.30, .46, face(t)) + .012 * math.sin(t * 18 * math.pi), 20, "hair", HAIR, rows=9, grow=lambda t, y: .022 * S(0, -.12, y) + .016 * math.sin(y * 42) * S(-.1, -.2, y) - .01 * S(-.25, -.36, y), w=drop)
    for part, lk in (("hairBob", [(.126, .150, .088, .026), (.160, .092, .082, .044), (.182, .020, .084, .036), (.190, -.045, .084, .030), (.184, -.120, .078, .028), (.168, -.178, .076, .008)]), ("hairLong", [(.126, .150, .088, .026), (.160, .092, .082, .044), (.181, .010, .084, .036), (.188, -.070, .084, .031), (.180, -.180, .084, .031), (.170, -.280, .092, .026), (.166, -.345, .098, .006)])):          # (its front edge has a body: a curtain seen edge-on was a thorn)
        m.part = PT[part]
        for sg in (-1, 1): m.loft([(HC + [sg * x, y, z], np.array([r * .80, 0, 0]), np.array([0, 0, r * 1.15])) for x, y, z, r in lk], 7, "hair", HAIR, lambda p, i, j: drop(p[1] - HC[1]) if part == "hairLong" else {"head": 1})
    m.part = PT["hairLulu"]          # her own: fuller, longer, a soft roll of fringe low on the forehead
    shell(m, 1.12, lambda t: .062 - .47 * S(.27, .43, face(t)) + .010 * math.sin(t * 16 * math.pi), 20, "hair", HAIR, rows=9, grow=lambda t, y: .034 * S(.02, -.14, y) + .012 * math.sin(y * 36) * S(-.1, -.2, y) - .014 * S(-.30, -.42, y), w=drop)
    fr = []
    for i in range(11):
        a = (i / 10 - .5) * 2; th = a * 1.16; g = max(.06, (1 - abs(a) ** 2.6) ** .6); fr.append((HC + [math.sin(th) * .190, .108 - .030 * a * a + .010 * a, math.cos(th) * .184], np.array([math.sin(th) * .050 * g, 0, math.cos(th) * .050 * g]) * ROLL, (0, .052 * g * ROLL, 0)))
    m.loft(fr, 10, "hair", HAIR, lambda p, i, j: {"head": 1}, caps="both")
    for sg in (-1, 1):               # the two front locks: round and full, from the temple to the shoulder
        lk = [(.168, .085, .092, .022), (.186, .020, .096, .036), (.196, -.060, .090, .043), (.192, -.140, .086, .046), (.180, -.215, .094, .044), (.170, -.285, .106, .034), (.166, -.335, .112, .012)]
        m.loft([(HC + [sg * x, y, z], np.array([r * .92, 0, 0]), np.array([0, 0, r * 1.12])) for x, y, z, r in lk], 8, "hair", HAIR, lambda p, i, j: drop(p[1] - HC[1]), caps="both")
    tichel(m, drop)
    m.part = PT["bun"]; m.ball(HC + [0, .075, -.200], (.072, .068, .060), 9, 5, "hair", HAIR, "head")
def tichel(m, drop):
    """a married woman's scarf: low on the forehead, over the ears, drawn back into a full gather at the nape, a rolled fold across the front, a knot with two ends (cells.hat = its pattern)"""
    m.part = PT["snood"]; back = lambda t, y: S(.40, .95, face(t)) * math.exp(-((y + .020) / .115) ** 2)
    shell(m, 1.085, lambda t: .094 - .125 * S(.30, .52, face(t)) - .125 * S(.55, .85, face(t)), 18, "scarf", ACC, rows=8, grow=lambda t, y: .058 * back(t, y) + .010 * S(.05, .16, y) * (1 - S(.0, .5, face(t))))
    rl = []
    for i in range(13):
        a = (i / 12 - .5) * 2; th = a * 1.90; b = abs(a); y = .104 - .118 * S(.30, .98, b); rx, rz = hr(y); g = .55 + .45 * (1 - b ** 3); rl.append((HC + [math.sin(th) * (rx * 1.075 + .004), y, math.cos(th) * (rz * 1.075 + .004)], np.array([math.sin(th), 0, math.cos(th)]) * .013 * g, (0, .023 * g, 0)))
    m.loft(rl, 7, "scarf", ACC, lambda p, i, j: {"head": 1})
    m.ball(HC + [0, -.085, -.205], (.098, .084, .072), 10, 6, "scarf", ACC, "head"); m.ball(HC + [0, -.160, -.196], (.034, .026, .028), 7, 4, "scarf", ACC, "head")
    for sg in (-1, 1): m.loft([(HC + [sg * x, y, z], np.array([w, 0, 0]), np.array([0, 0, .009])) for x, y, z, w in ((.006, -.158, -.206, .014), (.030, -.215, -.212, .026), (.044, -.285, -.198, .032), (.050, -.345, -.186, .024), (.054, -.372, -.182, .004))], 6, "scarf", ACC, lambda p, i, j: drop(p[1] - HC[1]))
def lathe(m, prof, n, cell, slot, bone="head", c=(0, 0, 0), tilt=0.0, **k):
    c = np.asarray(c, float); ct, st = math.cos(tilt), math.sin(tilt); rot = lambda v: np.array([v[0], v[1] * ct - v[2] * st, v[1] * st + v[2] * ct])
    m.loft([(c + rot(np.array([0, y, 0.])), np.array([max(r, 1e-4), 0, 0]), rot(np.array([0, 0, max(r * z, 1e-4)]))) for r, y, z in prof], n, cell, slot, lambda p, i, j: {bone: 1}, **k)
def hats(m):
    t = HC + [0, .125, -.012]
    m.part = PT["kippah"]; lathe(m, [(1e-4, .050, 1), (.05, .046, 1), (.092, .026, 1), (.116, -.010, 1), (.110, -.012, 1)], 12, "plain", ACC, c=HC + [0, .162, -.038], tilt=-.32)
    m.part = PT["blackHat"]; lathe(m, [(1e-4, .148, 1.1), (.07, .140, 1.15), (.112, .156, 1.16), (.138, .146, 1.12), (.152, .080, 1.09), (.168, .012, 1.06), (.210, .000, 1.08), (.262, .012, 1.08), (.262, .004, 1.08), (.140, -.012, 1.12)], 18, "hat", ACC, c=t, tilt=-.06)
    # (every hat stands clear of the hair it is worn over - hairShort is 1.055 x the skull, a bob or long hair 1.10 - or the hair comes out through the crown; and as many sides as that hair, or the far figure's corners do)
    m.part = PT["cap"]; lathe(m, [(1e-4, .236, 1), (.016, .233, 1), (.020, .225, 1), (.052, .221, 1), (.092, .209, 1), (.132, .186, 1), (.166, .152, 1), (.192, .106, 1), (.206, .056, 1), (.200, .050, 1)], 18, "plain", ACC, c=HC + [0, 0, -.004], tilt=-.15)
    P, U, N = [], [], []
    for i in range(4):          # (the peak grows out of the crown, bends down at its sides and a little at its tip)
        for j in range(9): q = j / 4 - 1; th = q * 1.02; e = .184 + [0, .050, .088, .114][i] * math.cos(th * 1.22) ** .7; P.append(HC + [math.sin(th) * e * .99, .090 - .034 * q * q * (1 - .15 * i) - [0, .004, .014, .027][i], math.cos(th) * e - .004]); U.append((j / 8, i / 3)); N.append((.35 * math.sin(th), .9, .25 + .1 * i))
    tr = []
    for i in range(3):
        for j in range(8): a = i * 9 + j; tr += [(a, a + 9, a + 10), (a, a + 10, a + 1), (a, a + 10, a + 9), (a, a + 1, a + 10)]
    m.put(P, U, N, [{"head": 1}] * len(P), tr, "plain", ACC)
    m.part = PT["ladyHat"]; lathe(m, [(1e-4, .142, 1), (.070, .138, 1), (.130, .118, 1), (.178, .082, 1), (.204, .040, 1), (.212, .002, 1), (.212, .002, 1), (.250, -.014, 1), (.300, -.046, 1), (.300, -.053, 1), (.20, -.012, 1)], 20, "hat", ACC, c=t + [0, -.03, 0], tilt=-.10, vs=[0, .10, .25, .45, .60, .93, .08, .25, .45, .50, .55])
    m.part = PT["helmet"]; lathe(m, [(1e-4, .232, 1.06), (.060, .226, 1.06), (.118, .204, 1.06), (.166, .160, 1.06), (.198, .104, 1.06), (.212, .052, 1.05), (.206, .044, 1.05)], 18, "plain", ACC, c=HC + [0, 0, -.006], tilt=-.13)
def beard(m):
    """grows out of the skin: every edge sinks into the face, full in the middle, closed under the chin"""
    m.part = PT["beard"]; n = m.sides(14); prof = [(0, -.007), (.10, .012), (.32, .026), (.60, .034), (.84, .028), (1, .008)]; pts, uv, nn = [], [], []
    for i, (q, g) in enumerate(prof + [(1, -.03)]):
        for j in range(n + 1):
            a = (j / n - .5) * 2; b = abs(a); th = a * 1.50; top = .040 - .176 * (1 - S(.16, .74, b)); bot = -.232 + .215 * S(.30, 1.0, b) + (.012 if i > len(prof) - 1 else 0); y = top + (bot - top) * q; k = 1 - .55 * S(.62, 1.0, b); rx, rz = hr(max(y, -.150)); sh = 1 - 1.9 * max(0, -.150 - y)
            r = np.array([math.sin(th) * (rx * sh + g * k), y, math.cos(th) * (rz * sh + g * k * 1.15)]); pts.append(HC + r); uv.append((j / n, .20 + .75 * q)); nn.append(np.array([math.sin(th), .25 - .75 * q, math.cos(th)]))
    tr = []
    for i in range(len(prof)):
        for j in range(n): a = i * (n + 1) + j; tr += [(a, a + n + 1, a + n + 2), (a, a + n + 2, a + 1)]
    m.put(pts, uv, nn, [{"head": 1}] * len(pts), tr, "hair", HAIR)
    for sg in (-1, 1): m.loft([(HC + [sg * x, y, math.sqrt(max(0, 1 - (x / hr(y)[0]) ** 2)) * hr(y)[1] + .003], np.array([0, r, 0]), np.array([0, 0, r * .8])) for x, y, r in ((.000, -.048, .007), (.018, -.047, .0115), (.040, -.053, .010), (.060, -.068, .006), (.070, -.080, .0008))], 6, "hair", HAIR, lambda p, i, j: {"head": 1})
    m.part = PT["peyos"]; k = 13 if m.q > .7 else 6; st = 12 / (k - 1)          # (a curl, not a string)
    for sg in (-1, 1): m.loft([(HC + [sg * (HR[0] + .004 + .009 * math.sin(i * st * 1.05)), .030 - i * st * .0185, .050 + .011 * math.cos(i * st * 1.05)], (.0115 * (1 - (i / k) ** 3), 0, 0), (0, 0, .0115 * (1 - (i / k) ** 3))) for i in range(k)], 4, "hair", HAIR, lambda p, i, j: {"head": 1})
def things(m):
    m.part = PT["glasses"]
    for sg in (-1, 1):
        c = HC + [sg * .067, .012, .186]; pts, nn, uv, tr = [], [], [], []; k = 12 if m.q > .7 else 8
        for j in range(k):
            a = 2 * math.pi * j / k
            for r in (.043, .051): pts.append(c + [math.cos(a) * r, math.sin(a) * r * 1.06, .004 - abs(math.cos(a) * r + sg * .067) * .16]); nn.append((0, 0, 1)); uv.append((j / k, .5))
        for j in range(k): a, b = j * 2, ((j + 1) % k) * 2; tr += [(a, a + 1, b + 1), (a, b + 1, b)]
        m.put(pts, uv, nn, [{"head": 1}] * len(pts), tr, "plain", NONE, tint="#3a2d2b")
        m.loft([(HC + [sg * .116, .020, .170], (.004, 0, 0), (0, .005, 0))] + [(HC + [sg * math.sin(a) * (HR[0] + .006), .019, math.cos(a) * (HR[2] + .006)], (.004, 0, 0), (0, .005, 0)) for a in (.86, 1.14, 1.42, 1.60)], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#3a2d2b")
    was = m.part; m.part = PT["shades"]          # (Lulu's: pushed up on her hair, and her two pink cheeks)
    for sg in (-1, 1):
        c = HC + [sg * .066, .196, .118]; k = 12; up = np.array([0, .55, -.835]); side = np.array([1, 0, -.16 * sg]); out = np.array([0, .835, .55])
        rim = [c + side * (math.cos(2 * math.pi * j / k) * .056) + up * (math.sin(2 * math.pi * j / k) * .040) for j in range(k)]
        m.put([c + out * .012] + rim + [q - out * .020 for q in rim], [(.5, .4)] * (2 * k + 1), [tuple(out)] * (k + 1) + [tuple(-out * .3 + (q - c) / np.linalg.norm(q - c)) for q in rim], [{"head": 1}] * (2 * k + 1), [t for j in range(k) for t in ((0, j + 1, (j + 1) % k + 1), (j + 1, j + 1 + k, (j + 1) % k + 1), ((j + 1) % k + 1, j + 1 + k, (j + 1) % k + 1 + k))], "plain", NONE, tint="#2a2230")
        def on(th, y, off): rx, rz = hr(y / 1.12); return HC + [sg * math.sin(th) * (rx * 1.12 + off), y, math.cos(th) * (rz * 1.12 + off)]          # (the arms lie ON the hair, back over the ear)
        m.loft([(q, (.006, 0, 0), (0, .007, 0)) for q in [HC + [sg * .112, .190, .110]] + [on(*q) for q in ((1.00, .176, .005), (1.22, .156, .003), (1.42, .134, .001), (1.62, .108, -.014))]], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#2a2230")
        rx, rz = hr(-.052); th = .60 * sg; m.ball(HC + [math.sin(th) * rx * .985, -.052, math.cos(th) * rz * .985], (.030, .022, .014), 8, 5, "plain", NONE, "head", tint="#f08aa6")
    m.loft([(HC + [-.018, .200, .122], (0, .007, 0), (0, 0, .007)), (HC + [.018, .200, .122], (0, .007, 0), (0, 0, .007))], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#2a2230")
    m.part = PT["puffs"]
    for sd in ("L", "R"): m.ball(np.array(J["arm" + sd], float) + [.022 if sd == "L" else -.022, -.012, 0], (.074, .070, .070), 10, 6, "plain", TOP, "arm" + sd)
    m.part = was
    m.loft([(HC + [-.018, .016, .188], (0, .004, 0), (0, 0, .004)), (HC + [.018, .016, .188], (0, .004, 0), (0, 0, .004))], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#3a2d2b")
    def box(part, c, sx, sy, sz, cell, slot, bone, tint="#ffffff"):
        m.part = PT[part]; c = np.asarray(c, float)
        for ax, sg in ((0, 1), (0, -1), (1, 1), (1, -1), (2, 1), (2, -1)):
            n = np.zeros(3); n[ax] = sg; u = np.array([0, 0, -sg]) if ax == 0 else np.array([1., 0, 0]) if ax == 1 else np.array([sg, 0, 0.]); u = u.astype(float); v = np.cross(n, u); h = np.array([sx, sy, sz]) / 2; q = [c + n * h + u * h * a + v * h * b for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; m.put(q, [(0, 1), (1, 1), (1, 0), (0, 0)], [n * .8 + (p - c) * 1.2 for p in q], [{bone: 1}] * 4, [(0, 1, 2), (0, 2, 3)], cell, slot, tint=tint)
    hl, hrr = np.array(J["handL"]), np.array(J["handR"]); g = AD * .085
    box("handbag", hl + g + [.005, -.17, 0], .075, .15, .22, "bag", ACC, "hangL"); m.loft([(hl + g + [.005, -.095, z], (.006, 0, 0), (0, .004, .006)) for z in (-.09,)] + [(hl + g + [.005, .0, z], (.006, 0, 0), (0, .006, .002)) for z in (-.05, .05)] + [(hl + g + [.005, -.095, .09], (.006, 0, 0), (0, .004, .006))], 4, "plain", ACC, lambda p, i, j: {"hangL": 1})
    gr = g * np.array([-1, 1, 1.]); box("bag", hrr + gr + [-.005, -.23, 0], .13, .27, .24, "plain", NONE, "hangR", "#e8d9b8"); box("bag", hrr + gr + [-.005, -.045, 0], .02, .10, .10, "plain", NONE, "hangR", "#cdb98f")
    ph = hrr + gr * .8 + [.031, .0, .012]; box("phone", ph, .012, .128, .068, "plain", NONE, "handR", "#23222c")
    m.put([ph + [.0066, y, z] for y, z in ((-.056, .028), (-.056, -.028), (.056, -.028), (.056, .028))], [(.5, .4)] * 4, [(1, 0, 0)] * 4, [{"handR": 1}] * 4, [(0, 1, 2), (0, 2, 3)], "plain", NONE, kind=2, tint="#bfe3ff"); box("book", hl + g + [-.045, .02, .06], .035, .15, .11, "plain", NONE, "handL", "#7d3b34")
    m.part = PT["apron"]; off = .013          # (on the shirt's own corners, or the shirt comes through; a loop round the neck, a band tied behind)
    m.loft([ring(1.17, .180 + off, .124 + off, .003), ring(1.09, .172 + off, .130 + off, .008), ring(1.00, .168 + off, .138 + off, .012), ring(.92, .173 + off, .141 + off, .008), ring(.84, .188 + off, .152 + off, .003), ring(.74, .198 + off, .164 + off), ring(.60, .204 + off, .174 + off)], 14, "plain", NONE, torso_apron, a0=4 / 14, a1=10 / 14, tint="#fbf3e2")
    m.loft([ring(1.012, .168 + off * 1.35, .138 + off * 1.35, .012), ring(.978, .169 + off * 1.35, .139 + off * 1.35, .011)], 14, "plain", NONE, torso_w, tint="#e9dcc0")
    for sg in (-1, 1): m.loft([(np.array(c), np.array([.012, 0, 0]), np.array([0, .003, .004])) for c in ((sg * .098, 1.165, .122), (sg * .094, 1.235, .118), (sg * .084, 1.292, .086), (sg * .076, 1.332, .020), (sg * .050, 1.336, -.052), (0, 1.330, -.082))], 4, "plain", NONE, torso_w, tint="#e9dcc0")
    m.part = PT["sunglasses"]          # (worn, not pushed up: two dark glasses in front of the eyes, a bridge, the arms)
    for sg in (-1, 1):
        k = 12; dz = lambda x: -abs(x) * .20; c = HC + [sg * .068, .010, .200]; at = lambda j, f, z: c + [math.cos(2 * math.pi * j / k) * .056 * f, math.sin(2 * math.pi * j / k) * .048 * f + (.006 if math.sin(2 * math.pi * j / k) > 0 else 0), z + dz(math.cos(2 * math.pi * j / k) * .056 * f + sg * .068) + .0136]
        P = [c + [0, 0, .006 + dz(.068) + .0136]] + [at(j, .86, .004) for j in range(k)] + [at(j, 1.0, .002) for j in range(k)] + [at(j, 1.0, -.016) for j in range(k)]; N = [(0, .25, .97)] * (k + 1) + [(math.cos(2 * math.pi * j / k) * .6, math.sin(2 * math.pi * j / k) * .6, .5) for j in range(k)] * 2
        tr = [t for j in range(k) for a in (1 + j,) for b in (1 + (j + 1) % k,) for t in ((0, a, b), (a, a + k, b + k), (a, b + k, b), (a + k, a + 2 * k, b + 2 * k), (a + k, b + 2 * k, b + k))]
        m.put(P, [(.5, .4)] * len(P), N, [{"head": 1}] * len(P), tr, "plain", NONE, tint="#1d1a24")
        m.loft([(HC + [sg * .118, .022, .182], (.005, 0, 0), (0, .007, 0))] + [(HC + [sg * math.sin(a) * (HR[0] + .007), .020, math.cos(a) * (HR[2] + .007)], (.005, 0, 0), (0, .006, 0)) for a in (.86, 1.14, 1.42, 1.60)], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#1d1a24")
    m.loft([(HC + [-.020, .020, .206], (0, .005, 0), (0, 0, .005)), (HC + [.020, .020, .206], (0, .005, 0), (0, 0, .005))], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#1d1a24")
    m.part = PT["badge"]; c = np.array([.068, 1.165, .142]); star = [c + [math.sin(math.pi * j / 5) * (.030 if j % 2 == 0 else .016), math.cos(math.pi * j / 5) * (.030 if j % 2 == 0 else .016), -.006] for j in range(10)]          # (a gold star on the chest)
    m.put([c + [0, 0, .006]] + star, [(.5, .4)] * 11, [(0, .2, .98)] + [(math.sin(math.pi * j / 5) * .5, .1 + math.cos(math.pi * j / 5) * .5, .8) for j in range(10)], [{"chest": 1}] * 11, [(0, (j + 1) % 10 + 1, j + 1) for j in range(10)], "plain", NONE, tint="#f4c64a")
def build(name="people", q=1.0):
    m = Body(name, q); torso(m, False); torso(m, True); arms(m); trousers(m); skirt(m); tails(m); head(m); ears(m); hair(m); hats(m); beard(m); things(m); return m
def occ(m):
    """occlusion from the plain body only (nobody is shaded by a hat she isn't wearing)"""
    import kit
    base = {PT["body"], PT["torsoM"], PT["trousers"]}; P = m.P; T = [t for t in m.I if m.X[t[0]][0] in base]; full = m.I; m.I = T; a = kit.occlusion(m, ground=False, rays=48, reach=.32, k=.9); m.I = full
    return np.maximum(a, .30)
