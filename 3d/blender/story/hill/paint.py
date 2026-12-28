"""THE FLAT PICTURES: a painter in 2D. It knows corners of surfaces on a card (outline.json) and nothing else: no shape, no depth, no measures. python3 paint.py <sunrise|night|siege|burning> <out.png>"""
import json, math, sys, os
import numpy as np, cv2
from numba import njit
HERE = os.path.dirname(os.path.abspath(__file__)); KIND = sys.argv[1] if len(sys.argv) > 1 else "sunrise"; FILE = next(p for p in (os.path.join(HERE, "outline.json"), os.path.join(HERE, "../../../docs/story/places/2-jerusalem/outline.json")) if os.path.exists(p))
PL = json.load(open(FILE))["places"][1 if KIND == "steps" else 0]; W, H, SS = PL["pixels"]["w"], PL["pixels"]["h"], 2; X0, X1, Y0, Y1 = 0, PL["card"]["w"], 0, PL["card"]["h"]; w, h = W * SS, H * SS; PX = w / X1; FINE = 2.; SUB = 4
WIDE = dict(back_low=15.4, side_low=13.6, back_high=7, side_high=11.8, ulam_back=5.7, ulam_back_north=5.7, ulam_flank=2.9)          # how many bands' heights a surface is wide: only for the joints
NAME = dict(ulam_flank="ulam side", ulam_back="ulam back", ulam_back_north="ulam north", side_high="side high", back_high="back high", side_low="side low", back_low="back low"); O, ORDER = {}, []; RAILS = {}
for f_ in PL["paint_order"]:
    if "rail" in f_["name"]: RAILS[f_["name"]] = f_["corners"]
    else: ORDER.append(NAME[f_["name"]]); O[ORDER[-1]] = dict(quad=f_["corners"], wide=WIDE[f_["name"]] * SUB, rows=f_["rows"] * SUB)
SOUTH = {"ulam side", "side high", "side low"}
# (the rail belongs to the wall under it: a parapet of stone, and on it a fine row of points)
RO = dict(ulam_rail_north="ulam north", ulam_rail_flank="ulam side", ulam_rail_back="ulam back", rail_side="side high", rail_back="back high"); RAILH = 3
for k_, q_ in RAILS.items(): O[RO[k_]]["quad"] = O[RO[k_]]["quad"][:2] + [[a + (b - a) * .72 for a, b in zip(q_[1], q_[2])], [a + (b - a) * .72 for a, b in zip(q_[0], q_[3])]]; O[RO[k_]]["rows"] += RAILH
px = lambda p: [(p[0] - X0) * PX, (Y1 - p[1]) * PX]
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); mx = xx / PX + X0; my = Y1 - yy / PX
def noise(shape, cell, seed, oct=4, aniso=(1, 1)):
    r = np.random.default_rng(seed); out = np.zeros(shape, np.float32); a = 1; t = 0
    for o in range(oct):
        c = max(1.5, cell / 2 ** o); g = r.random((int(shape[0] / (c * aniso[1])) + 4, int(shape[1] / (c * aniso[0])) + 4)).astype(np.float32); out += a * cv2.resize(g, (shape[1], shape[0]), interpolation=cv2.INTER_CUBIC); t += a; a *= .5
    return out / t * 2 - 1
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
C = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32) ** 2.2
face = np.full((h, w), -1, np.int8); U = np.zeros((h, w), np.float32); V_ = np.zeros((h, w), np.float32); ANG = np.zeros((h, w), np.float32)
for i, n in enumerate(ORDER):
    F = O[n]; q = np.float32([px(p) for p in F["quad"]]); a, b = F["wide"], F["rows"]; M = cv2.getPerspectiveTransform(q, np.float32([[0, 0], [a, 0], [a, b], [0, b]])); m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.round(q * 16).astype(np.int32)], 1, shift=4); m = m > 0
    d = M[2, 0] * xx + M[2, 1] * yy + M[2, 2]; uu = (M[0, 0] * xx + M[0, 1] * yy + M[0, 2]) / d; vv = (M[1, 0] * xx + M[1, 1] * yy + M[1, 2]) / d; face[m] = i; U[m] = uu[m]; V_[m] = vv[m]
    t0 = math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]); t1 = math.atan2(q[2][1] - q[3][1], q[2][0] - q[3][0]); ANG[m] = (t0 + (t1 - t0) * np.clip(vv / b, 0, 1))[m]
wide = np.array([O[n]["wide"] for n in ORDER] + [1], np.float32)[face]; rows = np.array([O[n]["rows"] for n in ORDER] + [1], np.float32)[face]; HOUSE = face >= 0; IS = lambda n: face == ORDER.index(n); south = np.isin(face, [ORDER.index(n) for n in SOUTH]); TOP = rows - V_                       # rows below the top
# ── the stone: rows of white, blue-gray, white, greenish, one a little out, one a little in; joints; every stone its own tone ──
R = np.floor(V_).astype(int); fv = V_ - R; stone = np.zeros((h, w), np.float32); joint = np.zeros((h, w), np.float32); rng = np.random.default_rng(4)
for i, n in enumerate(ORDER):
    m = face == i
    for r in range(O[n]["rows"] + 1):
        k = m & (R == r)
        if not k.any(): continue
        rr = np.random.default_rng(i * 100 + r); c = np.concatenate([[-1.], np.cumsum(rr.uniform(.9, 2.7, 80)) - 1 + rr.uniform(0, 1)]); u = U[k]; j = np.clip(np.searchsorted(c, u) - 1, 0, len(c) - 2); d = np.minimum(u - c[j], c[j + 1] - u); joint[k] = np.clip(1 - d / .07, 0, 1); stone[k] = rr.random(100)[j]
BAND = np.stack([C("#f3eee3"), C("#e6e9ec"), C("#f3eee3"), C("#e7ebe3")]); alb = BAND[(R // SUB) % 4] * (1 + (stone[..., None] - .5) * .11)
vein = noise((h, w), 26, 7, 5, (3, 1)); big = noise((h, w), 240, 9, 4); alb = alb * (1 + .05 * vein[..., None] + .05 * big[..., None]); out_ = (R // SUB) % 2 == 0
bed = np.clip(1 - np.minimum(fv, 1 - fv) / .06, 0, 1); lip = np.where(R % SUB == SUB - 1, sm(.80, .97, fv), 0) * out_; under = np.where(R % SUB == SUB - 1, sm(.75, 1., fv), 0) * ~out_                       # (the row that stands out catches light on its upper edge and shades the one under it)
alb *= (1 - .27 * np.maximum(joint * .7, bed) - .16 * under)[..., None]; alb[~HOUSE] = 0
capped = ~(IS("side low") | IS("back low")); railline = np.clip(1 - np.abs(TOP - np.where(capped, RAILH, 1.6)) / .28, 0, 1); alb *= (1 - .24 * railline)[..., None]
near = lambda n, d: np.clip(1 - d, 0, 1) * IS(n)                 # shade in the corners
corner = .45 * near("side high", (wide - U) / 9) + .35 * near("ulam back", U / 7) + .35 * near("side high", V_ / 9) + .35 * near("back high", V_ / 9)
wobble = noise((h, w), 60, 31, 3)
def sunlit(az, el):          # where the light reaches when it comes so many degrees past the wall, so high (only strips of shadow on flat surfaces)
    t = math.tan(math.radians(max(az, .5))); lit = np.zeros((h, w), np.float32); up = math.tan(math.radians(max(el, .1))) / math.cos(math.radians(az)); fl = sm(0, 1.4, V_ - 24 * (1 - el / 15) - 2)
    lit = np.where(IS("ulam side"), 1, lit)
    d = wide - U; ext = 3.4 * FINE / t; s = (d - ext) + .16 * wobble; lit = np.where(IS("side low"), sm(-.35, .35, s), lit)                    # (the Ulam's shadow on the lower wall)
    ext = 11.4 * FINE / t; s = np.maximum(d - ext, (V_ - (rows - d * up)) * .8) + .16 * wobble; lit = np.where(IS("side high"), sm(-.35, .35, s), lit)
    return lit * np.where(IS("side low") | IS("ulam side"), fl, 1)
def when():      # 0 = the light never gets there; otherwise the later, the darker
    a = np.zeros((h, w), np.float32)
    for k in range(48): t = k / 47; L = sunlit(6 + 19 * t, 1 + 14 * t); a = np.maximum(a, L * (1 - .8 * t))
    return a
glowup = lambda n, s: IS(n) * np.exp(-V_ / s / FINE)          # light that wells up from behind the lower roofs
def scene(kind):
    N1 = noise((h, w), 420, 21, 5, (2.2, 1)); N2 = noise((h, w), 160, 22, 5, (3, 1)); y = (Y1 - my) / (Y1 - Y0); x = (mx - X0) / (X1 - X0); A = alb; ao = (1 - corner)[..., None]
    rel = V_ / rows
    if kind == "sunrise":
        L = sunlit(25, 15)[..., None]; low = np.exp(-np.maximum(my - 3, 0) / 4.)[..., None]
        shade = C("#8d9bc4") * (.62 + .30 * rel)[..., None] + C("#c79ab0") * (.10 + .10 * (1 - x))[..., None] * .8 + C("#ffbf8a") * .26 * low
        shade = shade * (1 + .10 * N1[..., None]); sun = C("#ffe2b4") * (1.14 + .16 * rel + .05 * N1)[..., None] * (np.where(IS("ulam side"), 1.22, 1) * (1 + .10 * lip - .05 * joint))[..., None] + C("#ff9d62") * .16 * low
        return A * (shade * ao * (1 - .25 * L) + sun * L), L[..., 0]
    if kind == "burning":
        # the light is its own: it wells up behind the upper edges, more here, less there, and runs down the walls; the smoke above throws it back, dull and red
        d = TOP / FINE; run = noise((1, w), 330, 41, 4)[0][None, :] * .5 + .5; run = np.repeat(sm(.22, .80, run), h, 0); fine = noise((1, w), 70, 43, 3)[0][None, :]; lo_ = (IS("side low") | IS("back low")); wideg = np.exp(-((mx - 12.5) / 7.5) ** 2) * .55 + .45; N3 = noise((h, w), 300, 77, 4, (1.6, 1)); run = np.clip(run * .75 + .25 * (N3 * .5 + .5) * 1.6, 0, 1) * np.where(IS("ulam side") | IS("ulam back"), .75, 1); fl = np.clip(.8 + .8 * N2, .15, 1.6)
        edge = np.exp(-d / (.35 + 1.5 * run)) * np.clip(.10 + 1.15 * run + .45 * fine, .05, 1.5) * np.where(lo_, .7, 1); fall = np.exp(-d / 9.) * np.clip(.55 + .30 * run + .7 * N3, .1, 1.4) * wideg; led = (glowup("side high", 6.5) + glowup("back high", 5.)) * np.clip(.62 + .8 * N3 + .2 * run, .12, 1.5) * wideg; amb = C("#5c2530") * (.62 + .36 * south + .25 * rel)[..., None]
        warm = C("#ff6a2a") * ((.50 * fall * np.where(south, 1., .8) * fl + 1.15 * led))[..., None] + C("#ffb257") * (1.7 * edge * fl + .85 * led ** 2)[..., None] + C("#ffe3a8") * (1.1 * edge ** 3)[..., None]
        soot = np.clip(np.exp(-np.maximum(d - 1.2 - 2.5 * N2, 0) / 5.) * .62 * (d > .8) * (1 - .5 * run) + .22 * N1, 0, .8); return A * (1 - soot)[..., None] * (amb + warm) * (1 - .55 * corner)[..., None], None
@njit(cache=True)
def strokes(img, src, face, P, brist):
    H_, W_, _ = img.shape
    for k in range(P.shape[0]):
        cx, cy, a, L, B, r0, g0, b0, op, f, sd = P[k]; c, s = math.cos(a), math.sin(a); R_ = int(L + B) + 2; nb = brist.shape[1]
        for yy in range(max(0, int(cy) - R_), min(H_, int(cy) + R_ + 1)):
            for xx in range(max(0, int(cx) - R_), min(W_, int(cx) + R_ + 1)):
                if face[yy, xx] != f: continue
                dx, dy = xx - cx, yy - cy; u = (dx * c + dy * s) / L; v = (-dx * s + dy * c) / B
                if abs(v) >= 1: continue
                br = brist[int(sd), int((v + 1) * .5 * (nb - 1))]; end = 1 - .45 * br - .12 * v * v
                if abs(u) > end: continue
                al = op * min(1., (end - abs(u)) * 6) * min(1., (1 - abs(v)) * 3.5) * (.72 + .28 * br); t = 1 + (br - .5) * .10
                img[yy, xx, 0] += (r0 * t - img[yy, xx, 0]) * al; img[yy, xx, 1] += (g0 * t - img[yy, xx, 1]) * al; img[yy, xx, 2] += (b0 * t - img[yy, xx, 2]) * al
def brush(src, layers, seed=1, wob=.05):
    """the picture once more, with a brush: big strokes first, small ones where something is"""
    r = np.random.default_rng(seed); img = cv2.GaussianBlur(src, (0, 0), 14); m = cv2.erode(HOUSE.astype(np.uint8), None); img[~HOUSE] = 0; brist = cv2.GaussianBlur(r.random((64, 48)).astype(np.float32), (0, 0), .8); brist = (brist - brist.min()) / (brist.max() - brist.min())
    for L, B, dens, op, thr in layers:
        bl = cv2.GaussianBlur(src, (0, 0), B * .55); lum = src.mean(2); n = int(HOUSE.sum() / (L * B) * dens); ys, xs = np.nonzero(HOUSE); k = r.integers(0, len(ys), n); ys, xs = ys[k], xs[k]
        if thr: e = np.abs(img[ys, xs] - bl[ys, xs]).mean(1) / (bl[ys, xs].mean(1) + .05); g = e > thr; ys, xs = ys[g], xs[g]
        c = bl[ys, xs] * (1 + r.normal(0, .035, (len(ys), 1)) + r.normal(0, .035, (len(ys), 1)) * np.array([[1, .1, -1]])); P = np.column_stack([xs, ys, ANG[ys, xs] + r.normal(0, wob, len(ys)), L * r.uniform(.6, 1.3, len(ys)), B * r.uniform(.7, 1.2, len(ys)), c, np.full(len(ys), op), face[ys, xs], r.integers(0, 64, len(ys))]).astype(np.float64); strokes(img, src, face, P, brist)
    return img
def points(img, a, dark):
    """the row of points on the rail: thin, close together, dark; from afar a soft dark hem"""
    c = np.zeros((h, w), np.float32)
    for k, q in RAILS.items():
        if k == "ulam_rail_north": continue
        lo = [[p + (t - p) * .70 for p, t in zip(q[0], q[3])], [p + (t - p) * .70 for p, t in zip(q[1], q[2])]]; n = max(4, int(math.dist(px(q[0]), px(q[1])) / 7.5))
        for i in range(n):
            t = (i + .5) / n; b = px([lo[0][z] + (lo[1][z] - lo[0][z]) * t for z in (0, 1)]); e = px([q[3][z] + (q[2][z] - q[3][z]) * t for z in (0, 1)]); cv2.fillConvexPoly(c, np.int32([[b[0] - 1.5, b[1]], [b[0] + 1.5, b[1]], [e[0], e[1]]]) , 1., lineType=cv2.LINE_AA) if False else cv2.line(c, (round(b[0] * 16), round(b[1] * 16)), (round(e[0] * 16), round(e[1] * 16)), .85, 2, cv2.LINE_AA, 4)
    c = np.clip(c, 0, 1) * ~HOUSE; return img * (1 - c[..., None]) + dark * c[..., None], np.maximum(a, c)
wx = [p[0] for p in PL["wall_top"]]; wy = [p[1] for p in PL["wall_top"]]; CUT = sm(-.15, .15, my - (np.interp(mx, wx, wy) - .8)).astype(np.float32)
if __name__ == "__main__":
    kind = KIND; col, L = scene(kind); col = np.clip(col, 0, 6).astype(np.float32); img = brush(col, [(60, 17, 5, .92, 0), (30, 8, 5, .85, .03), (15, 4, 6, .8, .10), (8, 2.0, 9, .8, .09)]); img = img * .74 + col * .26
    img, a = points(img, HOUSE.astype(np.float32), dict(sunrise=C("#6d6a80"), burning=C("#3a1412"), night=C("#1a1620"), siege=C("#6f685a"), steps=C("#6f685a"))[kind]); a = a * CUT; spread = cv2.GaussianBlur(img * a[..., None], (0, 0), 3) / (cv2.GaussianBlur(a, (0, 0), 3)[..., None] + 1e-4); img = np.where(a[..., None] > .5, img, spread)
    np.save(sys.argv[2] + ".npy", cv2.resize(np.dstack([img, a]), (W, H), interpolation=cv2.INTER_AREA))
    if kind == "sunrise": cv2.imwrite(sys.argv[2] + "-when.png", cv2.resize((when() * 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_AREA))
