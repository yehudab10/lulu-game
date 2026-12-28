"""THE FLAT PICTURES: a painter in 2D. It knows corners of surfaces on a card (outline.json) and nothing else: no shape, no depth, no measures. python3 paint.py <sunrise|night|siege|burning> <out.png>"""
# EVERY MEASURE IS CHANGED ON PURPOSE, each by another amount, in the outline this paints on (docs/story/places/2-jerusalem/view.md, outline.py): length x 0.90 · width behind x 1.10 · width of the Ulam x 0.92 · height x 0.94 · height at which it narrows x 0.88.
# Don't correct them. This knows only flat corners on a card; no shape is ever to be made from it (docs/story/facts/showing-the-mikdash.md).
import json, math, sys, os
import numpy as np, cv2
from numba import njit
HERE = os.path.dirname(os.path.abspath(__file__)); KIND = sys.argv[1] if len(sys.argv) > 1 else "sunrise"; FILE = next(p for p in (os.path.join(HERE, "outline.json"), os.path.join(HERE, "../../../docs/story/places/2-jerusalem/outline.json")) if os.path.exists(p))
PL = json.load(open(FILE))["places"][1 if KIND == "steps" else 0]; W, H, SS = PL["pixels"]["w"], PL["pixels"]["h"], 2; X0, X1, Y0, Y1 = 0, PL["card"]["w"], 0, PL["card"]["h"]; w, h = W * SS, H * SS; PX = w / X1; FINE = 1.; SUB = 2; WINDOWS = 0          # (rows and joints are ours. No windows: with the step at 60 amos, after Josephus, all of the wall above it is the upper chamber's, and nobody says that it had any: docs/story/facts/bayis-outside.md)
WIDE = dict(back_low=15.4, side_low=13.6, back_high=7, side_high=11.8, ulam_back=5.7, ulam_back_north=5.7, ulam_flank=2.9)          # how many bands' heights a surface is wide: only for the joints
NAME = dict(ulam_flank="ulam side", ulam_back="ulam back", ulam_back_north="ulam north", side_high="side high", back_high="back high", side_low="side low", back_low="back low"); O, ORDER = {}, []; RAILS = {}
for f_ in PL["paint_order"]:
    if "rail" in f_["name"]: RAILS[f_["name"]] = f_["corners"]
    else: ORDER.append(NAME[f_["name"]]); O[ORDER[-1]] = dict(quad=f_["corners"], wide=WIDE[f_["name"]] * SUB, rows=f_["rows"] * SUB)
SOUTH = {"ulam side", "side high", "side low"}
# (the rail belongs to the wall under it: a parapet of stone, and on it a fine row of points)
RO = dict(ulam_rail_north="ulam north", ulam_rail_flank="ulam side", ulam_rail_back="ulam back", rail_side="side high", rail_back="back high"); RAILH = 1
for k_, q_ in RAILS.items(): O[RO[k_]]["quad"] = O[RO[k_]]["quad"][:2] + [[a + (b - a) * .75 for a, b in zip(q_[1], q_[2])], [a + (b - a) * .75 for a, b in zip(q_[0], q_[3])]]; O[RO[k_]]["rows"] += RAILH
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
# ── the stone. Rows of three marbles, "one row out, one row in, like the waves of the sea" (Bava Basra 4a, Sukkah 51b); in each row stones of different lengths; joints; every stone its own tone, vein and polish; what rain and years do ──
R = np.floor(V_).astype(int); fv = V_ - R; BND = R // SUB; fb = (V_ - BND * SUB) / SUB; ULAM = IS("ulam side") | IS("ulam back"); uf = np.mod(V_ / SUB / .8, 1); out_ = np.where(ULAM, uf > .25, BND % 2 == 0); fb = np.where(ULAM, np.where(uf > .25, (uf - .25) / .75, uf / .25), fb); stone = np.zeros((h, w), np.float32); st2 = np.zeros((h, w), np.float32); st3 = np.zeros((h, w), np.float32); dj = np.full((h, w), 9., np.float32)
for i, n in enumerate(ORDER):
    m = face == i; 
    for r in range(O[n]["rows"] + 1):
        k = m & (R == r)
        if not k.any(): continue
        rr = np.random.default_rng(i * 100 + r); c = np.concatenate([[-1.], np.cumsum(rr.uniform(1.1, 2.2, 60) * rr.choice([1, 1, 1.7, 2.8], 60)) - 1.3 + rr.uniform(0, 1.6)]); u = U[k]; j = np.clip(np.searchsorted(c, u) - 1, 0, len(c) - 2); dj[k] = np.minimum(u - c[j], c[j + 1] - u); a = rr.random((3, 100)); stone[k], st2[k], st3[k] = a[0][j], a[1][j], a[2][j]
db = np.minimum(fv, 1 - fv); joint = np.clip(1 - dj / .045, 0, 1); bed = np.clip(1 - db / .045, 0, 1); gr = np.maximum(joint, bed)
grain = noise((h, w), 9, 7, 4, (1.6, 1)); vein = noise((h, w), 60, 8, 6, (2.6, 1)); veins = np.exp(-(noise((h, w), 70, 18, 6, (1.4, 1)) / .035) ** 2); big = noise((h, w), 260, 9, 4)
tint = np.where((st2 > .80)[..., None], C("#e3e8de"), np.where((st2 < .15)[..., None], C("#e4e9ee"), C("#f5f1e8"))); alb = tint * (1 + (stone[..., None] - .5) * .17) * (1 + (st3[..., None] - .5) * np.array([.05, 0, -.07], np.float32)); alb *= (1 + .05 * vein + .05 * big + .035 * grain - .10 * veins * (st3 > .45))[..., None]
# (how far a place stands out of the wall: rows, stones, grooves, dents)
streak = np.clip(noise((h, w), 34, 61, 4, (1, 7)) * 1.6, -.2, 1); HGT = np.where(out_, 1., 0) * 1.9 + (st3 - .5) * .55 - 1.5 * gr + .22 * grain; HGT = cv2.GaussianBlur(HGT.astype(np.float32), (0, 0), .8); gy, gx = np.gradient(HGT); inside = cv2.erode(HOUSE.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
for i in range(len(ORDER)): e_ = cv2.erode((face == i).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; gx[(face == i) & ~e_] = 0; gy[(face == i) & ~e_] = 0
relief = lambda lx, ly, k: np.clip(1 + k * (gx * lx + gy * ly), .35, 1.9)[..., None]          # light from there: whatever turns to it is brighter
TOP = rows - V_; capped = ~(IS("side low") | IS("back low")); WHITE = KIND in ("sunrise", "night"); pt = np.where(capped, RAILH, -.4); overhang = np.exp(-np.maximum(TOP - pt, 0) / .55) * (TOP > pt) * capped; lipl = np.clip(1 - np.abs(TOP - pt + .10) / .14, 0, 1) * capped
under = np.where(~out_, sm(.60, 1., fb), 0)          # (the row above stands out and shades this one's upper part)
rain = np.exp(-np.maximum(TOP - pt, 0) / 5.) * np.clip(streak, 0, 1) * (.35 if WHITE else 1.); alb *= (1 - .26 * gr - .17 * under - .34 * overhang - .20 * rain + .10 * lipl)[..., None] * (1 - rain[..., None] * np.array([0, .03, .07], np.float32)); alb[~HOUSE] = 0; lip = np.where(out_, sm(.86, 1., fb), 0); railline = overhang
win = np.zeros((h, w), np.float32); WK = np.zeros((h, w), np.int8); WX, WY = np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
for k in range(WINDOWS):
    a_ = (U - O["side high"]["wide"] * (.13 + .235 * k)) / (.46 * SUB); b_ = (V_ - (O["side high"]["rows"] - RAILH) * .66) / (.98 * SUB); m = IS("side high") & (np.maximum(np.abs(a_), np.abs(b_)) < 1); WK[m] = k + 1; WX[m] = a_[m]; WY[m] = b_[m]
rw = np.maximum(np.abs(WX), np.abs(WY)); HOLE = (WK > 0) & (np.abs(WX) < .34) & (np.abs(WY) < .66); REV = (WK > 0) & ~HOLE; sideR = REV & ((np.abs(WX) - .34) / .66 > (np.abs(WY) - .66) / .34); alb[REV] = (C("#efe9dc") * np.where(sideR, np.where(WX > 0, .62, .95), np.where(WY > 0, .42, 1.05))[..., None])[REV]; alb[HOLE] = C("#2a2a30"); gx[WK > 0] = 0; gy[WK > 0] = 0
near = lambda n, d: np.clip(1 - d, 0, 1) * IS(n)                 # shade in the corners
corner = .45 * near("side high", (wide - U) / 4.5) + .35 * near("ulam back", U / 3.5) + .35 * near("side high", V_ / 4.5) + .35 * near("back high", V_ / 4.5)
wobble = noise((h, w), 60, 31, 3)
WSH = (WK > 0)
def sunlit(az, el):          # where the light reaches when it comes so many degrees past the wall, so high (only strips of shadow on flat surfaces)
    t = math.tan(math.radians(max(az, .5))); lit = np.zeros((h, w), np.float32); up = math.tan(math.radians(max(el, .1))) / math.cos(math.radians(az)); fl = sm(0, 1.4, V_ - 12 * (1 - el / 15) - 1)
    lit = np.where(IS("ulam side"), 1, lit)
    d = wide - U; ext = 3.4 * FINE / t; s = (d - ext) + .06 * wobble; lit = np.where(IS("side low"), sm(-.16, .16, s), lit)                    # (the Ulam's shadow on the lower wall)
    ext = 11.4 * FINE / t; s = np.maximum(d - ext, (V_ - (rows - d * up)) * .8) + .06 * wobble; lit = np.where(IS("side high"), sm(-.16, .16, s), lit)
    return lit * np.where(IS("side low") | IS("ulam side"), fl, 1)
def when():      # two numbers for each place: how much of the sun it has in the end, and when that comes (0 at once … 1 last)
    F = sunlit(25, 15); t0 = np.ones((h, w), np.float32); got = np.zeros((h, w), bool)
    for k in range(64): t = k / 63; L = sunlit(6 + 19 * t, 1 + 14 * t); n = ~got & (L >= .5 * np.maximum(F, .04)); t0[n] = t; got |= n
    m = (F > .3).astype(np.float32); a, b = cv2.GaussianBlur(t0 * m, (0, 0), 5), cv2.GaussianBlur(m, (0, 0), 5); t0 = np.where(m > 0, t0, np.where(b > .01, a / (b + 1e-5), 1.)); return np.dstack([F * HOUSE, cv2.GaussianBlur(t0.astype(np.float32), (0, 0), 2.5), np.zeros_like(F)])
glowup = lambda n, s: IS(n) * np.exp(-V_ / s / FINE)          # light that wells up from behind the lower roofs
mix_ = lambda a, b, k: a * (1 - k) + b * k
def scene(kind):
    N1 = noise((h, w), 420, 21, 5, (2.2, 1)); N2 = noise((h, w), 160, 22, 5, (3, 1)); y = (Y1 - my) / (Y1 - Y0); x = (mx - X0) / (X1 - X0); A = alb; ao = (1 - corner)[..., None]
    rel = V_ / rows
    if kind == "sunrise":
        L = sunlit(25, 15)[..., None]; low = np.exp(-np.maximum(my - 3, 0) / 4.)[..., None]
        shade = C("#8d9bc4") * (.62 + .30 * rel)[..., None] + C("#c79ab0") * (.10 + .10 * (1 - x))[..., None] * .8 + C("#ffbf8a") * .26 * low
        shade = shade * (1 + .10 * N1[..., None]); sun = C("#ffe2b4") * (1.14 + .16 * rel + .05 * N1)[..., None] * (np.where(IS("ulam side"), 1.22, 1) * (1 + .10 * lip - .05 * joint))[..., None] + C("#ff9d62") * .16 * low
        glint = np.where(st2 > .80, 1.12, 1.)[..., None]; return A * (shade * 1.42 * ao * (1 - .25 * L) * relief(-.25, -.9, .30) + sun * 1.02 * L * relief(1., -.45, .62) * glint), L[..., 0]
    if kind == "night":
        # the lamps stand behind the hall, low, to the right: they reach only what looks that way, and one edge
        g = np.exp(-np.hypot(mx - 28, (my - 3) * .8) / 9.)[..., None]; amb = C("#2c3564") * (.34 + .26 * (1 - rel) + .10 * south)[..., None] * (1 + .15 * N1[..., None]); air = C("#d9853a") * .30 * g + C("#c9803c") * .05 * np.exp(-np.maximum(my - 3, 0) / 3.)[..., None]
        fl = IS("ulam side")[..., None] * C("#ffb45e") * (.26 + .55 * np.clip(1 - (21.71 - mx) / 1.6, 0, 1) ** 2)[..., None] * (1.25 - .55 * rel)[..., None]; rimr = np.exp(-(21.70 - mx) / .10)[..., None] * IS("ulam side")[..., None] * C("#ffd28a") * 1.9 * (1.15 - .45 * rel)[..., None]
        sk = ((IS("side low") | IS("side high")) * np.clip((mx - 9) / 11, 0, 1) * .10)[..., None] * C("#ffb45e") * (1 - .8 * corner)[..., None]; top_ = np.exp(-TOP / .8)[..., None] * C("#e79a4c") * (.10 + .30 * np.clip((mx - 5) / 16, 0, 1))[..., None]
        return A * (amb * ao + air + fl + rimr + sk + top_), None
    if kind in ("siege", "steps"):
        # by day, through the dust of the town: still there, a bit gray
        w_ = kind == "steps"; sun = C("#ffe3b0" if w_ else "#fff1d2"); west = np.where(south, .30 if w_ else .74, .86 if w_ else .30); L = west[..., None] * sun; sky_ = C("#b9bdc0") * .42 + C("#d8c39a") * .22 * np.exp(-np.maximum(my - 4, 0) / 5)[..., None]
        sh = IS("side high") * sm(9.5, 7.5, wide - U) * .0; col = A * (sky_ * ao + L * (1 - .55 * corner)[..., None] * (1 + .05 * N1)[..., None] * (1 + .06 * lip)[..., None]) * (1 - .10 * np.clip(N2 + .2, 0, 1) * np.exp(-TOP / 14))[..., None]; dust = C("#cdbd9c" if w_ else "#c6bba4") * (.60 if w_ else .56)
        k = np.clip((.40 if w_ else .44) + .30 * np.exp(-np.maximum(my - 4, 0) / 3.2) + .07 * N1, 0, .85)[..., None]; gray = col.mean(2, keepdims=True); return mix_(mix_(gray * np.array([1.03, 1., .95], np.float32), col, .45) * .92, dust, k * .72), None
    if kind == "burning":
        # the light is its own: it wells up behind the upper edges, more here, less there, and runs down the walls; the smoke above throws it back, dull and red
        d = TOP * 2.0; line = lambda c, sd: noise((1, w), c, sd, 3)[0][None, :] * .5 + .5; lo_ = IS("side low") | IS("back low"); far = IS("ulam side") | IS("ulam back"); X_ = lambda a, b: np.exp(-((mx - a) / b) ** 2)
        # strong in three places, nearly gone in between; what shines is behind and inside, one sees only what comes over the edge
        run = np.where(lo_, 1.0 * X_(8.9, 1.5) + .8 * X_(15.6, 1.2) + .22 * X_(4.2, .8), 1.05 * X_(7.2, .9) + .95 * X_(12.6, 1.7) + .55 * X_(18.4, .8) + .12 * X_(10., .6)) * (.55 + .9 * line(46, 43)) * np.where(far, .8, 1); fl = np.clip(.85 + .7 * N2, .2, 1.6); N3 = noise((h, w), 260, 77, 4, (1.6, 1)); tongue = np.clip(.62 + .40 * noise((h, w), 150, 79, 3, (2.2, 1)), .2, 1.1)
        edge = np.exp(-d / (.35 + 1.0 * run)) * run * (.5 + .8 * tongue); fall = np.exp(-d / (3 + 9 * run)) * (.16 + 1.0 * run); led = IS("side high") * (.55 * np.exp(-np.maximum(V_ - 2, 0) / 2.2) + .45 * np.exp(-V_ / 7.5)) * (.55 * X_(12.8, 3.6) + .36) + IS("back high") * (.55 * np.exp(-np.maximum(V_ - 2, 0) / 2.2) + .45 * np.exp(-V_ / 6.5)) * (.42 * X_(8.8, 2.8) + .30) + IS("ulam back") * np.exp(-np.maximum(V_ - 15, 0) / 8.) * (V_ > 14) * .45 * X_(17.2, 1.2); led = led * (.45 + .75 * tongue) * fl
        amb = C("#6d3340") * (.42 + .30 * south + .30 * rel)[..., None]; warm = C("#ff6a2a") * ((.55 * fall * np.where(south, 1., .85) * fl + 1.15 * led))[..., None] + C("#ffb257") * (1.5 * edge * fl + .62 * led ** 2)[..., None] + C("#ffe3a8") * (.9 * edge ** 2)[..., None]
        soot = np.clip(np.exp(-np.maximum(d - .6, 0) / (5 + 9 * run)) * (d > .5) * np.clip(cv2.GaussianBlur(noise((h, w), 34, 81, 5, (1, 7)), (0, 0), 3) * 1.25 + .12 + .55 * run, 0, 1) * .58 + .14 * N1, 0, .86); gl_ = np.array([0, .16, .80, .07, .42, .3])[WK]; below = sum(np.exp(-((U - O["side high"]["wide"] * (.13 + .235 * k)) / (.45 * SUB)) ** 2) * np.where(V_ > (O["side high"]["rows"] - RAILH) * .66, np.exp(-np.abs(V_ - (O["side high"]["rows"] - RAILH) * .66) / 3.2), np.exp(-np.abs(V_ - (O["side high"]["rows"] - RAILH) * .66) / 1.4)) * g_ for k, g_ in enumerate((.5, 1, .35, .8)[:WINDOWS])) * IS("side high") * (WK == 0) if WINDOWS else 0; soot = np.clip(soot + .75 * below * np.clip(.6 + 1.2 * tongue - .6, .3, 1), 0, .9)
        flow = np.clip(.75 - .75 * WY + .5 * grain, .08, 1.7); fire = C("#ff5a1e") * (1.25 * gl_ * flow)[..., None] + C("#ffb060") * (.85 * gl_ ** 2 * flow ** 2)[..., None]; A = np.where(HOLE[..., None], 0, A) ; warm = warm + np.where(REV[..., None], C("#ff7a30") * (1.1 * gl_ * np.clip(1.5 - rw, 0, 1) * flow)[..., None], 0)
        return np.where(HOLE[..., None], fire + C("#2a0d0a") * .5, 0) + A * (1 - soot)[..., None] * (amb * relief(-.2, -.9, .45) + warm * relief(0, .9, .55)) * (1 - .45 * corner)[..., None], None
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
        lo = [[p + (t - p) * .74 for p, t in zip(q[0], q[3])], [p + (t - p) * .74 for p, t in zip(q[1], q[2])]]; n = max(4, int(math.dist(px(q[0]), px(q[1])) / 15))
        for i in range(n):
            t = (i + .5) / n; b = px([lo[0][z] + (lo[1][z] - lo[0][z]) * t for z in (0, 1)]); e = px([q[3][z] + (q[2][z] - q[3][z]) * t for z in (0, 1)]); cv2.fillConvexPoly(c, np.int32(np.round(np.array([[b[0] - 3.1, b[1] + 2], [b[0] + 3.1, b[1] + 2], [e[0] + .5, e[1]], [e[0] - .5, e[1]]]) * 16)), 1., cv2.LINE_AA, 4)
    c = np.clip(c, 0, 1) * ~HOUSE; return img * (1 - c[..., None]) + dark * c[..., None], np.maximum(a, c)
wx = [p[0] for p in PL["wall_top"]]; wy = [p[1] for p in PL["wall_top"]]; CUT = sm(-.15, .15, my - (np.interp(mx, wx, wy) - .8)).astype(np.float32)
if __name__ == "__main__":
    kind = KIND; col, L = scene(kind); col = np.clip(np.where(HOUSE[..., None], col, 0), 0, 6).astype(np.float32); img = brush(col, [(46, 12, 5, .92, 0), (24, 6, 6, .85, .03), (12, 3.2, 8, .8, .06), (7, 1.8, 9, .8, .07)]); img = img * .42 + col * .58; img = np.where(cv2.dilate(WSH.astype(np.uint8), np.ones((3, 3), np.uint8))[..., None] > 0, col, img)
    img, a = points(img, HOUSE.astype(np.float32), dict(sunrise=C("#6d6a80"), burning=C("#3a1412"), night=C("#1a1620"), siege=C("#6f685a"), steps=C("#6f685a"))[kind]); a = a * CUT; spread = cv2.GaussianBlur(img * a[..., None], (0, 0), 3) / (cv2.GaussianBlur(a, (0, 0), 3)[..., None] + 1e-4); img = np.where(a[..., None] > .5, img, spread)
    np.save(sys.argv[2] + ".npy", cv2.resize(np.dstack([img, a]), (W * 3 // 2, H * 3 // 2), interpolation=cv2.INTER_AREA))
    if kind == "sunrise": cv2.imwrite(sys.argv[2] + "-when.png", cv2.resize((when() * 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_AREA))
