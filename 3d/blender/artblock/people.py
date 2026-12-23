"""ONE body for everybody on the block: every shirt, skirt, wig, hat and beard is in ONE mesh, each vertex knows its PART, and a person
wears a set of parts (features/artblock/people.js) - so a whole crowd is one draw. Lofted here, skinned to moves.py's 24 bones.
The face is the game's own: the big oval eyes with a shine, pink cheeks, a small mouth (flipbooks: they blink, talk, laugh)."""
import math
import numpy as np
from kit import Mesh, SIZE
from moves import BONES
from paint_people import CELL
B = {n: i for i, n in enumerate(BONES)}
PARTS = ["body", "trousers", "skirt", "torsoM", "torsoW", "tails", "hairShort", "hairBob", "hairLong", "snood", "bun", "kippah", "blackHat", "cap", "ladyHat", "beard", "peyos", "glasses", "handbag", "phone", "book", "bag", "apron", "helmet", "shades", "hairLulu", "puffs", "sunglasses", "badge"]          # (new ones at the END: a part is its number)
PT = {n: i for i, n in enumerate(PARTS)}
SKIN, HAIR, TOP, BOT, ACC, NONE = 1, 2, 3, 4, 5, 0
SHIFT = {"torso": 1, "skirt": 2, "eyes": 3, "mouth": 4, "shoe": 5, "hat": 6}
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
            it = sorted(q.items(), key=lambda t: -t[1])[:3]; tot = sum(v for _, v in it) or 1; it += [("pelvis", 0)] * (4 - len(it)); s.JJ.append([B[k] for k, _ in it]); s.W.append([v / tot for _, v in it])
            s.X.append((s.part, SHIFT.get(cell, 0)))
    def loft(s, rings, n, cell, slot, wf, a0=0.0, a1=1.0, caps="", kind=0, tint="#ffffff", vr=(0, 1), ur=(0, 1), sk=0, vs=None):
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
            for j in range(n + 1): pts.append(P[i, j]); uv.append((ur[0] + (ur[1] - ur[0]) * j / n, vs[i] if vs else vr[0] + (vr[1] - vr[0]) * ln[i])); nn.append(N[i, j]); ww.append(wf(P[i, j], i, j))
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
def torso_w(p, *_):
    w = band(p[1], TORSO); k = np.clip((abs(p[0]) - .085) / .07, 0, 1) * np.clip((p[1] - 1.15) / .08, 0, 1) * .55
    if k > 0: w = {b: v * (1 - k) for b, v in w.items()}; w["clavL" if p[0] > 0 else "clavR"] = k
    return w
def ring(y, rx, rz, z=0.0, x=0.0): return ((x, y, z), (rx, 0, 0), (0, 0, rz))

def torso(m, woman):
    m.part = PT["torsoW" if woman else "torsoM"]
    if woman: R = [ring(1.335, .056, .054, -.006), ring(1.305, .085, .072, -.006), ring(1.262, .148, .094, -.004), ring(1.19, .158, .116, .004), ring(1.12, .150, .130, .014), ring(1.05, .136, .114, .006), ring(.985, .141, .117, 0), ring(.93, .163, .135, 0), ring(.875, .184, .155, 0), ring(.873, .165, .136, 0)]
    else: R = [ring(1.338, .064, .060, -.006), ring(1.305, .100, .080, -.006), ring(1.262, .166, .102, -.004), ring(1.18, .178, .122, .002), ring(1.09, .172, .130, .008), ring(1.00, .168, .138, .012), ring(.92, .172, .140, .008), ring(.84, .182, .144, .002), ring(.785, .187, .146, 0), ring(.783, .165, .125, 0)]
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
        m.loft([at(-.055, .030), at(-.035, .062), at(.01, .077), at(.07, .071), at(.15, .061), at(L1 - .03, .056), at(L1 + .03, .054), at(L1 + .11, .050), at(L2 - .015, .046), at(L2 - .012, .038)], n, "sleeve", TOP, wa)
        # the hand: a mitt that curls (four fingers as one), a thumb
        hw = lambda p, i, j, s=s, o=o, d=d: (lambda t: {"hand" + s: 1 - t, "fing" + s: t})(np.clip(((p - o) @ d - L2 - .06) / .035, 0, 1))
        H = lambda t, r, rz: (o + d * (L2 + t), U * r, np.array([0, 0, rz])); m.loft([H(-.03, .030, .032), H(.012, .030, .036), H(.045, .027, .047), H(.085, .025, .047), H(.125, .022, .041), H(.152, .013, .026), H(.158, .0005, .0005)], n, "skin", SKIN, hw)
        tb = o + d * (L2 + .022) + np.array([0, 0, .034]); td = d * .62 + np.array([0, 0, .78]); td /= np.linalg.norm(td); tu = np.cross(td, U); tu /= np.linalg.norm(tu); Un = U / np.linalg.norm(U)
        m.loft([(tb - td * .012, Un * .017, tu * .019), (tb + td * .03, Un * .016, tu * .017), (tb + td * .052, Un * .011, tu * .012), (tb + td * .060, Un * .0005, tu * .0005)], 6, "skin", SKIN, lambda p, i, j, s=s: {"hand" + s: 1})
def leg_w(s): return lambda p, i, j: band(p[1], [(.90, "pelvis"), (.78, "thigh" + s), (.50, "thigh" + s), (.40, "calf" + s), (.12, "calf" + s), (.07, "foot" + s)]) if p[1] < .90 else {"pelvis": 1}
def shoes(m, slim):
    for s, sg in (("L", 1), ("R", -1)):
        x = sg * .088; k = .86 if slim else 1; w = lambda p, i, j, s=s: (lambda t: {"foot" + s: 1 - t, "toe" + s: t})(np.clip((p[2] - .07) / .05, 0, 1))
        rr = [(-.078, .001, .03, .045), (-.070, .036, .045, .045), (-.02, .047 * k, .058 if not slim else .045, .050), (.045, .050 * k, .050 if not slim else .036, .046), (.10, .054 * k, .036, .036), (.15, .046 * k, .027, .028), (.178, .001, .018, .024)]
        m.loft([((x, cy, z), (rx, 0, 0), (0, ry if rx > .01 else .001, 0)) for z, rx, ry, cy in rr], 8, "shoe", ACC if slim else NONE, w, tint="#ffffff" if slim else "#5a4a48")
def trousers(m):
    m.part = PT["trousers"]
    for s, sg in (("L", 1), ("R", -1)): x = sg * .088; m.loft([ring(.90, .070, .105, 0, x * .9), ring(.82, .088, .112, 0, x), ring(.70, .084, .098, .002, x), ring(.56, .074, .082, .006, x), ring(.47, .068, .074, .012, x), ring(.40, .066, .072, .010, x), ring(.24, .064, .070, 0, x), ring(.075, .064, .074, -.004, x), ring(.072, .040, .040, -.004, x)], 9, "trouser", BOT, leg_w(s))
    shoes(m, False)
def skirt_w(p, *_):
    y = p[1]; t = np.clip((.88 - y) / .22, 0, 1); a = np.clip((p[0] / .15 + 1) / 2, 0, 1); a = a * a * (3 - 2 * a); q = np.clip((.46 - y) / .22, 0, 1) * .40; w = {"pelvis": 1 - t * .92, "thighL": t * .92 * a, "thighR": t * .92 * (1 - a)}
    b = "L" if a > .5 else "R"; c = w["thigh" + b] * q; w["thigh" + b] -= c; w["calf" + b] = c; return w
def skirt(m):
    m.part = PT["skirt"]; m.loft([ring(.95, .130, .105), ring(.90, .155, .127), ring(.83, .178, .150), ring(.72, .188, .166), ring(.60, .197, .178), ring(.48, .207, .190), ring(.37, .218, .200), ring(.275, .228, .210)], 16, "skirt", BOT, skirt_w); m.loft([ring(.66, .150, .130), ring(.48, .198, .181), ring(.277, .226, .208)], 12, "plain", NONE, skirt_w, sk=2, tint="#3b3038")      # (its lining: seen from under, it isn't see-through)
    for s, sg in (("L", 1), ("R", -1)): x = sg * .088; m.loft([ring(.50, .056, .060, .008, x), ring(.36, .054, .060, .002, x), ring(.22, .046, .050, -.004, x), ring(.075, .036, .040, -.010, x)], 8, "plain", NONE, leg_w(s), tint="#4a3f4c")
    shoes(m, True)
def tails(m):
    m.part = PT["tails"]; m.loft([ring(.86, .180, .143, .002), ring(.79, .192, .152), ring(.66, .196, .162), ring(.54, .203, .170), ring(.47, .208, .176)], 14, "sleeve", TOP, skirt_w); m.loft([ring(.72, .150, .120), ring(.472, .205, .173)], 12, "plain", NONE, skirt_w, sk=2, tint="#1d1a20")
# -- the head --
def hr(dy):      # the head's half-widths at a height above its middle (a fuller cheek, a rounder chin)
    v = np.clip(dy / HR[1], -1, 1); r = math.sqrt(max(0, 1 - abs(v) ** 2.25)); return HR[0] * r, HR[2] * r
def head(m):
    m.part = 0; n = 16; ys = [math.cos(math.pi * i / 11) for i in range(12)]; m.loft([ring(HC[1] + HR[1] * v, max(1e-4, hr(HR[1] * v)[0]), max(1e-4, hr(HR[1] * v)[1]), HC[2]) for v in ys], n, "head", SKIN, lambda p, i, j: {"head": 1})
    m.loft([ring(1.40, .058, .058, -.004), ring(1.34, .060, .060, -.006), ring(1.29, .070, .066, -.006)], 8, "skin", SKIN, lambda p, i, j: band(p[1], [(1.40, "head"), (1.33, "neck"), (1.27, "chest")]))
    m.ball(HC + [0, -.022, HR[2] + .002], (.020, .017, .020), 7, 4, "skin", SKIN, "head", tint="#ffffff")
    for sg in (-1, 1): m.ball(HC + [sg * (HR[0] + .002), -.012, -.004], (.017, .038, .028), 7, 4, "skin", SKIN, "head")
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
            t = j / n; f = lo(t); y = HR[1] * k + (f - HR[1] * k) * (i / rows) ** 1.25; yy = min(HR[1] * .9999, y / k); rx, rz = hr(max(yy, -HR[1] * .55)); g = grow(t, y); a = 2 * math.pi * t; q = i / rows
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
def S(a, b, x): x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def hair(m):
    m.part = PT["hairShort"]; shell(m, 1.055, lambda t: .100 - .115 * S(.30, .46, face(t)) + .045 * S(.52, .62, face(t)) * (1 - S(.62, .7, face(t))) - .085 * S(.62, .85, face(t)) + .016 * math.sin(t * 40) * (1 - S(.2, .4, face(t))), 18, "hair", HAIR, rows=5)
    drop = lambda y: (lambda k: {"head": 1 - k, "chest": k})(S(-.17, -.34, y) * .75)
    m.part = PT["hairBob"]; shell(m, 1.10, lambda t: .078 + .03 * (t - .5) * 4 * (1 - S(.1, .3, face(t))) - .275 * S(.28, .42, face(t)) + .01 * math.sin(t * 50), 20, "hair", HAIR, rows=8, grow=lambda t, y: .030 * S(-.02, -.12, y) - .030 * S(-.13, -.20, y))
    m.part = PT["hairLong"]; shell(m, 1.09, lambda t: .080 - .03 * (t - .5) * 4 * (1 - S(.1, .3, face(t))) - .43 * S(.30, .46, face(t)) + .012 * math.sin(t * 55), 20, "hair", HAIR, rows=9, grow=lambda t, y: .022 * S(0, -.12, y) + .016 * math.sin(y * 42) * S(-.1, -.2, y) - .01 * S(-.25, -.36, y), w=drop)
    m.part = PT["hairLulu"]          # her own: fuller, longer, a soft roll of fringe low on the forehead
    shell(m, 1.12, lambda t: .062 - .47 * S(.27, .43, face(t)) + .010 * math.sin(t * 50), 20, "hair", HAIR, rows=9, grow=lambda t, y: .034 * S(.02, -.14, y) + .012 * math.sin(y * 36) * S(-.1, -.2, y) - .014 * S(-.30, -.42, y), w=drop)
    fr = []
    for i in range(11):
        a = (i / 10 - .5) * 2; th = a * 1.16; g = max(.06, (1 - abs(a) ** 2.6) ** .6); fr.append((HC + [math.sin(th) * .190, .108 - .030 * a * a + .010 * a, math.cos(th) * .184], np.array([math.sin(th) * .050 * g, 0, math.cos(th) * .050 * g]), (0, .052 * g, 0)))
    m.loft(fr, 10, "hair", HAIR, lambda p, i, j: {"head": 1}, caps="both")
    for sg in (-1, 1):               # the two front locks: round and full, from the temple to the shoulder
        lk = [(.168, .085, .092, .022), (.186, .020, .096, .036), (.196, -.060, .090, .043), (.192, -.140, .086, .046), (.180, -.215, .094, .044), (.170, -.285, .106, .034), (.166, -.335, .112, .012)]
        m.loft([(HC + [sg * x, y, z], np.array([r * .92, 0, 0]), np.array([0, 0, r * 1.12])) for x, y, z, r in lk], 8, "hair", HAIR, lambda p, i, j: drop(p[1] - HC[1]), caps="both")
    m.part = PT["snood"]; shell(m, 1.075, lambda t: .098 - .15 * S(.30, .5, face(t)) - .06 * S(.6, .8, face(t)), 18, "plain", ACC, rows=5); m.ball(HC + [0, -.035, -.215], (.088, .082, .060), 9, 6, "plain", ACC, "head")
    m.part = PT["bun"]; m.ball(HC + [0, .075, -.200], (.072, .068, .060), 9, 5, "hair", HAIR, "head")
def lathe(m, prof, n, cell, slot, bone="head", c=(0, 0, 0), tilt=0.0, **k):
    c = np.asarray(c, float); ct, st = math.cos(tilt), math.sin(tilt); rot = lambda v: np.array([v[0], v[1] * ct - v[2] * st, v[1] * st + v[2] * ct])
    m.loft([(c + rot(np.array([0, y, 0.])), np.array([max(r, 1e-4), 0, 0]), rot(np.array([0, 0, max(r * z, 1e-4)]))) for r, y, z in prof], n, cell, slot, lambda p, i, j: {bone: 1}, **k)
def hats(m):
    t = HC + [0, .125, -.012]
    m.part = PT["kippah"]; lathe(m, [(1e-4, .050, 1), (.05, .046, 1), (.092, .026, 1), (.116, -.010, 1), (.110, -.012, 1)], 12, "plain", ACC, c=HC + [0, .162, -.038], tilt=-.32)
    m.part = PT["blackHat"]; lathe(m, [(1e-4, .148, 1.1), (.07, .140, 1.15), (.110, .156, 1.18), (.130, .146, 1.16), (.140, .080, 1.14), (.146, .012, 1.12), (.200, .000, 1.10), (.262, .012, 1.08), (.262, .004, 1.08), (.150, -.012, 1.12), (.10, -.012, 1.1)], 18, "hat", ACC, c=t, tilt=-.06)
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
    m.part = PT["helmet"]; lathe(m, [(1e-4, .12, 1.12), (.12, .10, 1.12), (.195, .03, 1.1), (.212, -.05, 1.08), (.204, -.056, 1.08)], 14, "plain", ACC, c=HC + [0, .10, -.012], tilt=-.10)
def beard(m):
    m.part = PT["beard"]; n, rows, pts, uv, nn = 14, 4, [], [], []
    n = m.sides(n)
    for i in range(rows + 1):
        for j in range(n + 1):
            a = (j / n - .5) * 2; q = i / rows; top = -.005 - .132 * (1 - S(.22, .60, abs(a))); bot = -.02 - .215 * (1 - abs(a) ** 2.2); y = top + (bot - top) * q; th = a * math.pi * .50; rx, rz = hr(max(y, -.135)); g = .016 + .030 * math.sin(math.pi * min(1, q * 1.15)) * (1 - abs(a) ** 3); below = max(0, -.135 - y); rx, rz = rx * (1 - below * 2.4) + g, rz * (1 - below * 1.4) + g
            pts.append(HC + [math.sin(th) * rx, y, math.cos(th) * rz]); uv.append((j / n, .25 + .7 * q)); v = np.array([math.sin(th), -.35 * q + .05, math.cos(th)]); nn.append(v / np.linalg.norm(v))
    tr = []
    for i in range(rows):
        for j in range(n): a = i * (n + 1) + j; tr += [(a, a + n + 1, a + n + 2), (a, a + n + 2, a + 1)]
    m.put(pts, uv, nn, [{"head": 1}] * len(pts), tr, "hair", HAIR)
    for sg in (-1, 1): m.loft([(HC + [sg * x, y, z], np.array([.003, .010 * k, 0]) * 1.0, np.array([0, .003, .011 * k])) for x, y, z, k in ((.004, -.058, .196, 1), (.028, -.060, .192, 1.1), (.052, -.070, .180, .9), (.072, -.086, .166, .2))], 6, "hair", HAIR, lambda p, i, j: {"head": 1})
    m.part = PT["peyos"]
    for sg in (-1, 1): m.loft([(HC + [sg * (HR[0] * 1.0 + .004 + .010 * math.sin(i * 1.9)), .02 - i * .040, .062 + .012 * math.cos(i * 1.9)], (.0125 * (1 - i * .09), 0, 0), (0, 0, .0125 * (1 - i * .09))) for i in range(6)], 6, "hair", HAIR, lambda p, i, j: {"head": 1})
def things(m):
    m.part = PT["glasses"]
    for sg in (-1, 1):
        c = HC + [sg * .067, .012, .186]; pts, nn, uv, tr = [], [], [], []; k = 12
        for j in range(k):
            a = 2 * math.pi * j / k
            for r in (.043, .051): pts.append(c + [math.cos(a) * r, math.sin(a) * r * 1.06, .004 - abs(math.cos(a) * r + sg * .067) * .16]); nn.append((0, 0, 1)); uv.append((j / k, .5))
        for j in range(k): a, b = j * 2, ((j + 1) % k) * 2; tr += [(a, a + 1, b + 1), (a, b + 1, b)]
        m.put(pts, uv, nn, [{"head": 1}] * len(pts), tr, "plain", NONE, tint="#3a2d2b")
        m.loft([(HC + [sg * .118, .020, .160], (.004, 0, 0), (0, .005, 0)), (HC + [sg * .188, .018, .02], (.004, 0, 0), (0, .005, 0))], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#3a2d2b")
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
    box("handbag", hl + g + [.005, -.17, 0], .075, .15, .22, "bag", ACC, "handL"); m.loft([(hl + g + [.005, -.095, z], (.006, 0, 0), (0, .004, .006)) for z in (-.09,)] + [(hl + g + [.005, .0, z], (.006, 0, 0), (0, .006, .002)) for z in (-.05, .05)] + [(hl + g + [.005, -.095, .09], (.006, 0, 0), (0, .004, .006))], 4, "plain", ACC, lambda p, i, j: {"handL": 1})
    gr = g * np.array([-1, 1, 1.]); box("bag", hrr + gr + [-.005, -.23, 0], .13, .27, .24, "plain", NONE, "handR", "#e8d9b8"); box("bag", hrr + gr + [-.005, -.045, 0], .02, .10, .10, "plain", NONE, "handR", "#cdb98f")
    box("phone", hrr + gr * .8 + [.020, .0, .018], .012, .125, .066, "plain", NONE, "handR", "#23222c"); box("book", hl + g + [-.045, .02, .06], .035, .15, .11, "plain", NONE, "handL", "#7d3b34")
    m.part = PT["apron"]; m.loft([ring(1.18, .100, .131, .008), ring(1.05, .150, .142, .012), ring(.92, .176, .146, .010), ring(.75, .186, .160, .004), ring(.58, .190, .172)], 8, "plain", NONE, skirt_w if False else (lambda p, i, j: torso_w(p) if p[1] > .9 else skirt_w(p)), a0=.27, a1=.73, tint="#fbf3e2")
    m.part = PT["sunglasses"]          # (worn, not pushed up: two dark glasses in front of the eyes, a bridge, the arms)
    for sg in (-1, 1):
        k = 12; dz = lambda x: -abs(x) * .20; c = HC + [sg * .068, .010, .200]; at = lambda j, f, z: c + [math.cos(2 * math.pi * j / k) * .056 * f, math.sin(2 * math.pi * j / k) * .048 * f + (.006 if math.sin(2 * math.pi * j / k) > 0 else 0), z + dz(math.cos(2 * math.pi * j / k) * .056 * f + sg * .068) + .0136]
        P = [c + [0, 0, .006 + dz(.068) + .0136]] + [at(j, .86, .004) for j in range(k)] + [at(j, 1.0, .002) for j in range(k)] + [at(j, 1.0, -.016) for j in range(k)]; N = [(0, .25, .97)] * (k + 1) + [(math.cos(2 * math.pi * j / k) * .6, math.sin(2 * math.pi * j / k) * .6, .5) for j in range(k)] * 2
        tr = [t for j in range(k) for a in (1 + j,) for b in (1 + (j + 1) % k,) for t in ((0, a, b), (a, a + k, b + k), (a, b + k, b), (a + k, a + 2 * k, b + 2 * k), (a + k, b + 2 * k, b + k))]
        m.put(P, [(.5, .4)] * len(P), N, [{"head": 1}] * len(P), tr, "plain", NONE, tint="#1d1a24")
        m.loft([(HC + [sg * .120, .022, .176], (.005, 0, 0), (0, .007, 0)), (HC + [sg * .190, .018, .02], (.005, 0, 0), (0, .006, 0))], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#1d1a24")
    m.loft([(HC + [-.020, .020, .206], (0, .005, 0), (0, 0, .005)), (HC + [.020, .020, .206], (0, .005, 0), (0, 0, .005))], 4, "plain", NONE, lambda p, i, j: {"head": 1}, tint="#1d1a24")
    m.part = PT["badge"]; c = np.array([.068, 1.165, .142]); star = [c + [math.sin(math.pi * j / 5) * (.030 if j % 2 == 0 else .016), math.cos(math.pi * j / 5) * (.030 if j % 2 == 0 else .016), -.006] for j in range(10)]          # (a gold star on the chest)
    m.put([c + [0, 0, .006]] + star, [(.5, .4)] * 11, [(0, .2, .98)] + [(math.sin(math.pi * j / 5) * .5, .1 + math.cos(math.pi * j / 5) * .5, .8) for j in range(10)], [{"chest": 1}] * 11, [(0, (j + 1) % 10 + 1, j + 1) for j in range(10)], "plain", NONE, tint="#f4c64a")
def build(name="people", q=1.0):
    m = Body(name, q); torso(m, False); torso(m, True); arms(m); trousers(m); skirt(m); tails(m); head(m); hair(m); hats(m); beard(m); things(m); return m
def occ(m):
    """occlusion from the plain body only (nobody is shaded by a hat she isn't wearing)"""
    import kit
    base = {PT["body"], PT["torsoM"], PT["trousers"]}; P = m.P; T = [t for t in m.I if m.X[t[0]][0] in base]; full = m.I; m.I = T; a = kit.occlusion(m, ground=False, rays=48, reach=.32, k=.9); m.I = full
    return np.maximum(a, .30)
