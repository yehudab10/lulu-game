# The parts of the mount, read by mount.py. Marks: K found or written · L likely · O ours.
T = Z(5); AZW, AZE, NSE, WE, UB, UF = X(AZ_W), X(AZ_E), X(NS_E), X(W_END), X(HE_E), X(E_END); HW = Z(67.5)                       # UB, UF: back and front of the Ulam
TOPZ, TOPN, TOPS = Y(16 + 25), Y(13.5 + 25), Y(6 + 20)      # walls: round the Azarah (25 inside: War V.5.2) · between the courts · round the women's court (O: not given)
SOUTH, NORTH, EAST = 247.5, -235.5, 191.4; west = lambda z: cSW[0] + (cNW[0] - cSW[0]) * (SOUTH - z) / (SOUTH - NORTH)          # the south wall is set square to the axis (it's 4 degrees off)
PLAZA, SILL = -19.0, -12.4; GX = 12.0                       # the foot of the broad stairs, the gate's sill (L) · the western gate, about 100 m from the southwest corner (L: no source found)
OUT_Z, FOOT_Z, FOOT_Y, PW = 185.0, 203.0, -7.0, 8.0         # the passage: where its stair comes out, where it begins, how deep; half its width. LENGTH NOT KNOWN: ours, 45 m of dark (today 82 x 13 m, but it was lengthened for the mosque: facts/going-up.md)
TER, RUN, SOR = Z(10), Z(6), Z(6) + 3.0                     # the Cheil 10 wide, twelve steps of half an amah, the soreg 3 m before them
# ── shapes that repeat ──
def col(h, r, n, cap): return lambda: (lathe("column", [(r, .3), (r * .86, h - 1.3 * cap)], n), box("_", "column", -r * 1.3, r * 1.3, -r * 1.3, r * 1.3, 0, .3, "b"), lathe("capital", [(r * .86, h - 1.3 * cap), (r * 1.35, h - .22 * cap)], n), box("_", "capital", -r * 1.45, r * 1.45, -r * 1.45, r * 1.45, h - .22 * cap, h, "t"))
shape("pillar", "column", col(12.0, .55, 7, 1.1)); shape("pillar_big", "column", col(15.0, .78, 10, 1.6)); shape("pillar_dark", "column", col(1.0, .62, 10, .12))
shape("pillar_far", "column", lambda: (box("_", "column", -.48, .48, -.48, .48, 0, 10.7, "tb"), box("_", "capital", -.78, .78, -.78, .78, 10.7, 12, "t")))      # the same from far off: more than 100 m from where she walks
ROUTE_ = [(16, 185), (30, 130), (55, 95), (165, 50), (165, 0), (136, 0)]; far_off = lambda x, z: min(math.dist((x, z), q) for q in ROUTE_) > 100
def pillar(x, z): put("pillar_far" if far_off(x, z) else "pillar", "court", x, 0, z)
shape("post", "fence", lambda: (box("_", "fence", -.13, .13, -.13, .13, 0, .84, "b"),))
LEAN, RUNG, WIDE = 14, .30, .44      # the ladders: degrees from upright, rungs so far apart along the ladder, between the middles of the rails (the look session: so hands and feet fit)
TOP_R, TOP_Y = 1.9, Y(50) - .3; LFOOT = lambda: TOP_R + TOP_Y * math.tan(math.radians(LEAN))      # they end between two bowls, 30 cm under the rims, leaning on an arm of the stand
def _lamp():
    H = Y(50); lathe("gold", [(1.5, 0), (1.5, .35), (.9, .8), (.34, 1.6), (.30, H * .5), (.42, H * .5 + .2), (.28, H * .5 + .5), (.24, H - 2.2), (.6, H - 1.9), (.18, H - 1.5)], 12)
    for i in range(4):
        a = math.tau * (i + .5) / 4; cx, cz = 1.25 * math.cos(a), 1.25 * math.sin(a); t0 = {k: len(v[0]) for k, v in G.items()}; n0 = len(G.get(("_", "gold"), ([],))[0]); lathe("gold", [(.12, H - 1.2), (.75, H - .55), (.95, H), (.8, H - .02), (.1, H - .5)], 10); g = G[("_", "gold")]
        for k in range(n0, len(g[0])): g[0][k] = g[0][k] + np.array((cx, 0, cz))
        for s in (-1, 1): p, q = np.array((.0, H - 1.5, 0)), np.array((cx, H - 1.1, cz)); w = np.array((-math.sin(a), 0, math.cos(a))) * .08 * s; tri(("_", "gold"), (p + w, q + w, q + w * 0 + (0, .16, 0))); tri(("_", "gold"), (p + w, q + (0, .16, 0), p + (0, .16, 0)))
        b = math.tau * i / 4; ux, uz = math.cos(b), math.sin(b)      # a ladder on each side
        lo0, hi0, sv = np.array((LFOOT() * ux, 0, LFOOT() * uz)), np.array((TOP_R * ux, TOP_Y, TOP_R * uz)), np.array((-uz, 0, ux)); up = (hi0 - lo0) / np.linalg.norm(hi0 - lo0); n_ = np.cross(sv, up)
        def stick(a, b, rad, sides, m="wood"):      # a thin stick from a to b, open at its ends
            ax = (b - a) / np.linalg.norm(b - a); p = n_ if abs(ax @ n_) < .9 else sv; w = np.cross(ax, p); C = [p * math.cos(math.tau * k / sides) * rad + w * math.sin(math.tau * k / sides) * rad for k in range(sides)]
            for k in range(sides): c, d = C[k], C[(k + 1) % sides]; [tri(("_", m), t, n=c + d) for t in ((a + c, a + d, b + d), (a + c, b + d, b + c))]
        g_ = np.array((TOP_R * ux, TOP_Y - .3, TOP_R * uz)); stick(np.array((0, H - 1.7, 0)), g_, .045, 4, "gold"); stick(g_ - sv * .32, g_ + sv * .32, .035, 4, "gold")
        for q in (-1, 1): stick(lo0 + sv * WIDE / 2 * q, hi0 + sv * WIDE / 2 * q + up * .35, .035, 4)
        for k in range(1, int(np.linalg.norm(hi0 - lo0) / RUNG) + 1): c = lo0 + up * RUNG * k; stick(c - sv * WIDE / 2, c + sv * WIDE / 2, .016, 3)
shape("lampstand", "gold", _lamp)
def rows(place, x0, x1, z0, z1, u0, u1, faces="nesw", mats=("wave_a", "wave_b", "wave_a", "wave_c"), gap=None, out=.07, h=5, front=None):
    """a wall of the House in courses 5 amos high (War V.5.6), one out and one in (Sukkah 51b); how far out: O"""
    n = round((u1 - u0) / h); st = (u1 - u0) / n
    for i in range(n):
        k = out if i % 2 == 0 else 0; a, b = Y(u0 + i * st), Y(u0 + (i + 1) * st); m = (front or mats)[i % len(front or mats)]; skip = "b" + "".join(c for c in "nesw" if c not in faces) + ("" if k or i == n - 1 else "t"); X0, X1, Z0, Z1 = x0 - k * ("w" in faces), x1 + k * ("e" in faces), z0 - k * ("n" in faces), z1 + k * ("s" in faces)
        if k: skip = skip.replace("b", "")
        if gap and u0 + i * st < gap[1] - .01: [box(place, m, X0, X1, za, zb, a, b, skip) for za, zb in ((Z0, -gap[0]), (gap[0], Z1))]
        else: box(place, m, X0, X1, Z0, Z1, a, b, skip)
# ═ THE TOWN'S SIDE: the plaza, the broad stairs, the great wall ═
box("town", "pave", -90, 120, SOUTH, 330, PLAZA - .5, PLAZA, "bnesw"); floor("plaza", -60, 90, SOUTH + 24.5, 318, PLAZA)
z, y, S0 = SOUTH + 24.5, PLAZA, 30; rise = (SILL - PLAZA) / S0; z1 = z
for i in range(S0): d = .32 if i % 2 else .9; box("town", "step", GX - 32, GX + 32, SOUTH + 6, z1, y, y + rise, "bn"); z1 -= d; y += rise      # thirty steps, narrow and wide by turns (K), 64 m
floor("broad", GX - 32, GX + 32, z1, SOUTH + 24.5, SILL, PLAZA, "z"); floor("before_gate", GX - 32, GX + 32, SOUTH - 5, z1, SILL)
box("town", "pave", GX - 32, GX + 32, SOUTH, SOUTH + 6.1, SILL - .3, SILL, "bnew")
for a, b in ((-60, GX - 32), (GX + 32, 90)): box("town", "wall_big", a, b, SOUTH + 1, SOUTH + 20, PLAZA, SILL + (-2.6 if a < 0 else 1.2), "b"); solid("bath" + str(int(a)), a, b, SOUTH + 1, SOUTH + 20, PLAZA, 0)      # the bath house, the town's houses (O)
GAPS = [(GX - 7.0, GX - 1.5), (GX + 1.5, GX + 7.0)]
wall("town", "wall_big", west(SOUTH), EAST, SOUTH - 4.6, SOUTH, -30, 0, [(a, b, SILL, SILL + 6.2) for a, b in GAPS], arch=True, skip="bnt")
solid_wall("south_wall", -88, 190, SOUTH - 4.6, SOUTH, -30, 0, GAPS); solid("gate_pier", GX - 1.5, GX + 1.5, SOUTH - 4.6, SOUTH, SILL, 0)
W_ = [(west(SOUTH), SOUTH), (west(NORTH), NORTH), (EAST, NORTH), (EAST, SOUTH)]
for (a, b), (c, d) in zip(W_, W_[1:]): L = math.dist((a, b), (c, d)); q = [(a, -45, b), (c, -45, d), (c, 14.4, d), (a, 14.4, b)]; w = [(0, -45), (L, -45), (L, 14.4), (0, 14.4)]; n = np.cross(np.array(q[1]) - q[0], np.array(q[2]) - q[0]); out = np.array(((a + c) / 2 - 40, 0, (b + d) / 2)); q, w = (q, w) if n @ out > 0 else (q[::-1], w[::-1]); [tri(("town", "wall_big"), [q[i] for i in I], uv=[w[i] for i in I]) for I in ((0, 1, 2), (0, 2, 3))]
# ═ THE DARK: in by the right, out by the left (Middos 2:2) ═
x0, x1, zi = GX - PW, GX + PW, SOUTH - 4.6; ZV = 236.0; CEIL = -1.0
def slab(place, m, pts, to=None):      # `to`: a direction its face looks (else as the corners run)
    if to is not None and np.cross(np.array(pts[1], float) - pts[0], np.array(pts[2], float) - pts[0]) @ np.array(to) < 0: pts = pts[::-1]
    tri((place, m), pts[:3]); tri((place, m), (pts[0], pts[2], pts[3]))
slab("passage", "pave", [(x0, SILL, SOUTH), (x1, SILL, SOUTH), (x1, SILL, ZV), (x0, SILL, ZV)], (0, 1, 0)); slab("passage", "pave", [(x0, SILL, ZV), (x1, SILL, ZV), (x1, FOOT_Y, FOOT_Z), (x0, FOOT_Y, FOOT_Z)], (0, 1, 0))
stairs("passage", x0, x1, OUT_Z, FOOT_Z, FOOT_Y, 0, 28, "n", solid=False)
for x_, f in ((x0, 1), (x1, -1)):
    q = [(x_, SILL, zi), (x_, SILL, ZV), (x_, CEIL, ZV), (x_, CEIL, zi)]; r = [(x_, SILL, ZV), (x_, SILL, FOOT_Z), (x_, CEIL, FOOT_Z), (x_, CEIL, ZV)]; s = [(x_, FOOT_Y - .1, FOOT_Z), (x_, FOOT_Y - .1, OUT_Z), (x_, 0, OUT_Z), (x_, 0, FOOT_Z)]
    for p in (q, r, s): slab("passage", "wall_big", p, (f, 0, 0))
    solid("side" + ("w" if f > 0 else "e"), x_ - (1 if f > 0 else 0), x_ + (0 if f > 0 else 1), OUT_Z + .2, SOUTH, -14, 1.05)
slab("passage", "plaster", [(x0, CEIL, zi), (x0, CEIL, FOOT_Z), (x1, CEIL, FOOT_Z), (x1, CEIL, zi)], (0, -1, 0)); box("passage", "wall_big", x0, x1, FOOT_Z, FOOT_Z + .8, -3.3, 0, "t")      # a low lintel: from inside one sees light, and not yet what stands in it
floor("vestibule", x0, x1, ZV, SOUTH, SILL); floor("ramp", x0, x1, FOOT_Z, ZV, FOOT_Y, SILL, "z"); floor("stair_out", x0, x1, OUT_Z, FOOT_Z, 0, FOOT_Y, "z")
fy = lambda z: SILL if z >= ZV else SILL + (FOOT_Y - SILL) * (ZV - z) / (ZV - FOOT_Z)
for i in range(5): z = 238 - i * 7.0; yb = fy(z); put("pillar_dark", "passage", GX, yb, z, 0, (1.15, CEIL - yb, 1.15)); solid(f"pass_pillar{i}", GX - .7, GX + .7, z - .7, z + .7, yb, CEIL)
box("passage", "white", GX - .2, GX + .2, OUT_Z + 1.5, FOOT_Z, FOOT_Y, FOOT_Y + .2, "b"); [box("passage", "white", GX - .2, GX + .2, OUT_Z + 1.5 + i * 1.65, OUT_Z + 1.5 + (i + 1) * 1.65, -7 + .1, -7 * (OUT_Z + 1.5 + i * 1.65 - OUT_Z) / 18 + .75, "b") for i in range(10)]; solid("stair_rail", GX - .2, GX + .2, OUT_Z + 1.5, FOOT_Z, -8, .8)
for a, b, c, d in ((x0 - .5, x0, OUT_Z, FOOT_Z + 1.3), (x1, x1 + .5, OUT_Z, FOOT_Z + 1.3), (x0, x1, FOOT_Z + .8, FOOT_Z + 1.3)): box("court", "white", a, b, c, d, 0, 1.05, "b"); solid(f"parapet{int(a*2)}{int(c)}", a, b, c, d, 0, 1.05)
# ═ THE GREAT COURT ═
for a, b, c, d in ((-128, x0, NORTH, SOUTH), (x1, EAST, NORTH, SOUTH), (x0, x1, NORTH, OUT_Z), (x0, x1, FOOT_Z + .8, SOUTH)):
    P = [(max(a, west(c)) if a < -100 else a, c), (b, c), (b, d), (west(d) if a < -100 else a, d)]; tri(("court", "pave"), [(P[0][0], 0, P[0][1]), (P[3][0], 0, P[3][1]), (P[2][0], 0, P[2][1])]); tri(("court", "pave"), [(P[0][0], 0, P[0][1]), (P[2][0], 0, P[2][1]), (P[1][0], 0, P[1][1])]); floor(f"court{int(a)}{int(c)}", a, b, c, d, 0)
# the halls round it: 30 amos deep, pillars 25 high, cedar over them (War V.5.2). Spacing: O
D_ = 14.4
box("court", "cedar", EAST - D_, EAST, NORTH, SOUTH - 35, 12, 12.9, "tn"); box("court", "white", EAST - D_ - .2, EAST - D_ + 1.4, NORTH + D_, SOUTH - 35, 12, 14.4, "b"); box("court", "white", EAST - 1.2, EAST, NORTH, SOUTH, 0, 14.4, "be")
box("court", "cedar", west(NORTH), EAST, NORTH, NORTH + D_, 12, 12.9, "t"); box("court", "white", west(NORTH) + D_, EAST - D_, NORTH + D_ - 1.4, NORTH + D_ + .2, 12, 14.4, "b"); box("court", "white", west(NORTH), EAST, NORTH, NORTH + 1.2, 0, 14.4, "bn")
P = [(west(z) + k, z) for k, z in ((0, NORTH), (D_, NORTH), (D_, SOUTH - 35), (0, SOUTH - 35))]; poly_prism("court", "cedar", P, 12, 12.9, skip="t"); poly_prism("court", "white", [(west(z) + k, z) for k, z in ((D_ - 1.4, NORTH + D_), (D_ + .2, NORTH + D_), (D_ + .2, SOUTH - 35), (D_ - 1.4, SOUTH - 35))], 12, 14.4); poly_prism("court", "white", [(west(z) + k, z) for k, z in ((0, NORTH), (1.2, NORTH), (1.2, SOUTH), (0, SOUTH))], 0, 14.4)
box("court", "tile", EAST - D_, EAST, NORTH, SOUTH - 35, 14.3, 14.45, "b"); box("court", "tile", west(NORTH), EAST, NORTH, NORTH + D_, 14.3, 14.45, "b"); poly_prism("court", "tile", P, 14.3, 14.45)
k = 0
for i in range(82):
    z = SOUTH - 38 - i * 5.3
    if z < NORTH + D_: break
    for q in (D_ - .6, D_ - 7.2): pillar(EAST - q, z); pillar(west(z) + q, z); solid(f"pe{k}", EAST - q - .6, EAST - q + .6, z - .6, z + .6, 0, 12); k += 1
for i in range(58):
    x = EAST - D_ + .6 - i * 5.3
    if x < west(NORTH) + D_: break
    for q in (D_ - .6, D_ - 7.2): pillar(x, NORTH + q)
# the royal hall in the south: 162 pillars in four rows, the fourth in the wall; 9, 13.5 and 9 m; the middle twice as high (Antiquities XV.11.5)
R0, R1, R2, R3 = SOUTH - 34, SOUTH - 24.2, SOUTH - 10.4, SOUTH - 1.0
for i in range(40):
    x = -83 + i * 6.95
    for j, z in enumerate((R0, R1, R2)): put("pillar_big", "court", x, 0, z); (j < 3) and solid(f"royal{i}_{j}", x - .85, x + .85, z - .85, z + .85, 0, 15)
xa, xb = west(SOUTH), EAST
box("court", "white", xa, xb, SOUTH - 1, SOUTH, 0, 16.2, "b"); solid("royal_back", -88, 191, SOUTH - 1, SOUTH, 0, 16)
for a, b in ((R0 - 1, R1 + .8), (R2 - .8, SOUTH)): box("court", "cedar", xa, xb, a, b, 15, 15.6, "t"); box("court", "tile", xa, xb, a, b, 16.1, 16.3, "b")
box("court", "white", xa, xb, R0 - 1, R0 + .9, 15, 16.8, "b"); [box("court", "white", xa, xb, z - .8, z + .8, 15, 30, "bt") for z in (R1, R2)]; box("court", "cedar", xa, xb, R1, R2, 28.6, 29.4, "t")
for i in range(40): [box("court", "dark", -83 + i * 6.95 + 2.2, -83 + i * 6.95 + 4.7, z - .85, z + .85, 19.5, 26, "tbew") for z in (R1, R2)]
m_ = (R1 + R2) / 2; [slab("court", "tile", p) for p in ([(xa, 30, R1 - 1), (xa, 33, m_), (xb, 33, m_), (xb, 30, R1 - 1)], [(xa, 33, m_), (xa, 30, R2 + 1), (xb, 30, R2 + 1), (xb, 33, m_)])]
for x, n in ((xa, -1), (xb, 1)): q = [(x, 30, R1 - 1), (x, 33, m_), (x, 30, R2 + 1)]; tri(("court", "white"), q if n > 0 else q[::-1]); q = [(x, 15, R1), (x, 30, R1), (x, 30, R2), (x, 15, R2)]; slab("court", "white", q if n > 0 else q[::-1])
# ═ THE SOREG, the twelve steps, the Cheil (Middos 2:3) ═
ax0, ax1, az = AZW - T, NSE + T, HW + T; bx0, bx1, bz = ax0 - TER, ax1 + TER, az + TER
for i in range(12): e = RUN * (12 - i) / 12; box("women", "step", bx0 - e, bx1 + e, -bz - e, bz + e, NASHIM * i / 12, NASHIM * (i + 1) / 12, "b", "step" if i < 11 else "pave")
ZONES.append(dict(id="twelve", kind="pyramid", x0=round(bx0, 2), x1=round(bx1, 2), z0=round(-bz, 2), z1=round(bz, 2), run=round(RUN, 3), y=round(NASHIM, 3), y0=0))
sx0, sx1, sz = bx0 - SOR, bx1 + SOR, bz + SOR; WAYS = dict(s=[-4, 42, X(216)], n=[-4, 42, X(216)], e=[0], w=[0]); gw = 2.4       # thirteen ways through: how many is told of the bowings (Middos 2:3), where: O
def fence(a0, a1, at, ax, ways, id):
    cur = a0
    for c in sorted(ways) + [None]:
        e = a1 if c is None else c - gw; B4 = lambda p, q, w, h0, h1, m="fence": box("court", m, *((p, q, at - w, at + w) if ax == "x" else (at - w, at + w, p, q)), h0, h1, "b" if h0 == 0 else ""); B4(cur, e, .16, 0, .16); B4(cur, e, .1, .68, .8); solid(f"soreg_{id}{int(cur)}", *((cur, e, at - .15, at + .15) if ax == "x" else (at - .15, at + .15, cur, e)), 0, .85)
        n = max(1, round((e - cur) / .9)); [put("post", "court", *((cur + (e - cur) * i / n, 0, at) if ax == "x" else (at, 0, cur + (e - cur) * i / n))) for i in range(n + 1)]
        if c is not None: cur = c + gw; [box("court", "white", *((c + g * gw - .25, c + g * gw + .25, at - .2, at + .2) if ax == "x" else (at - .2, at + .2, c + g * gw - .25, c + g * gw + .25)), 0, 1.25, "b") for g in (-1, 1)]      # a stone with writing at each way (War V.5.2)
fence(sx0, sx1, sz, "x", WAYS["s"], "s"); fence(sx0, sx1, -sz, "x", WAYS["n"], "n"); fence(-sz, sz, sx1, "z", WAYS["e"], "e"); fence(-sz, sz, sx0, "z", WAYS["w"], "w")
# ═ THE WALLS OF THE COURTS ═
g5, h20 = Z(5), Y(20); GS = [X(-6), X(48), X(112)]        # three gates on each side (Middos 1:4-5), where exactly: O
def leaf(place, m, x0, x1, z0, z1, y0, y1): box(place, m, x0, x1, z0, z1, y0, y1, "b")
for s in (-1, 1):
    a, b = (HW, HW + T) if s > 0 else (-HW - T, -HW); wall("azarah", "white", AZW - T, AZE + T, a, b, NASHIM, TOPZ, [(c - g5, c + g5, YIS, YIS + h20) for c in GS]); box("azarah", "white", AZW - T - .3, AZE + T + .3, a - .3, b + .3, TOPZ, TOPZ + .7, "")
    solid(f"az_wall{s}", AZW - T, AZE + T, a, b, NASHIM, TOPZ)
    for c in GS: leaf("azarah", "gold", c - g5, c + g5, s * (HW + T * .45) - .12, s * (HW + T * .45) + .12, YIS, YIS + h20); r = Z(7.5); q = s * (HW + T); stairs("women", c - 3.4, c + 3.4, min(q, q + s * r), max(q, q + s * r), NASHIM, YIS, 15, "n" if s > 0 else "s"); solid(f"gate_stair{s}{int(c)}", c - 3.4, c + 3.4, min(q, q + s * r), max(q, q + s * r), NASHIM, YIS)
wall("azarah", "white", AZW - T, AZW, -HW, HW, NASHIM, TOPZ, skip="bns"); box("azarah", "white", AZW - T - .3, AZW + .3, -HW, HW, TOPZ, TOPZ + .7, "ns"); solid("az_west", AZW - T, AZW, -HW, HW, NASHIM, TOPZ)
# between the courts: Nikanor's gate, 20 high and 10 wide (Middos 2:3), a tower on each side (War V.5.3), its two leaves of bronze folded back against the wall inside (O: so that they hide nothing)
wall("azarah", "white", AZE, AZE + T, -HW, HW, NASHIM, TOPN, [(-g5, g5, YIS, YIS + h20)], skip="bns"); box("azarah", "white", AZE - .3, AZE + T + .3, -HW, HW, TOPN, TOPN + .7, "ns"); solid_wall("nik_wall", AZE, AZE + T, -HW, HW, NASHIM, TOPN, [(-g5, g5)])
for s in (-1, 1):
    a, b = sorted((s * (g5 + .5), s * (g5 + Z(8)))); box("azarah", "white", AZE - .8, AZE + T + .8, a, b, NASHIM, TOPN + Y(4), "b"); solid(f"tower{s}", AZE - .8, AZE + T + .8, a, b, NASHIM, 30); leaf("azarah", "copper", AZE - 1.12, AZE - .88, *sorted((s * g5 * 1.02, s * g5 * 1.98)), YIS + .03, YIS + h20 * .985)
    box("azarah", "gold", AZE + T, AZE + T + .18, *sorted((s * g5, s * (g5 + .5))), YIS, YIS + h20 + .5, "bw")
box("azarah", "gold", AZE + T, AZE + T + .18, -g5 - .5, g5 + .5, YIS + h20, YIS + h20 + .5, "w"); solid("gateway_end", AZE - .4, AZE - .1, -g5, g5, YIS, YIS + .5)      # (here she stops: the gateway isn't the Azarah, Pesachim 85b)
floor("gateway", AZE - .5, AZE + T, -g5, g5, YIS)
# the women's court: 135 x 135, four small yards of 40 in its corners, open to the sky (Middos 2:5)
xm = X(216); wx0 = AZE + T
for s in (-1, 1): a, b = (HW, HW + T) if s > 0 else (-HW - T, -HW); wall("women", "white", wx0, NSE + T, a, b, NASHIM, TOPS, [(xm - g5, xm + g5, NASHIM, NASHIM + h20)], skip="bw"); box("women", "white", wx0, NSE + T + .3, a - .3, b + .3, TOPS, TOPS + .7, "w"); solid_wall(f"wo{s}_", wx0, NSE + T, a, b, NASHIM, TOPS, [(xm - g5, xm + g5)]); [leaf("women", "gold", xm + k * g5 - .12, xm + k * g5 + .12, *sorted((s * (HW + .1), s * (HW - g5 * .9))), NASHIM, NASHIM + h20 * .985) for k in (-1, 1)]
wall("women", "white", NSE, NSE + T, -HW, HW, NASHIM, TOPS, [(-g5, g5, NASHIM, NASHIM + h20)], skip="bns"); box("women", "white", NSE - .3, NSE + T + .3, -HW, HW, TOPS, TOPS + .7, "ns"); solid_wall("wo_e", NSE, NSE + T, -HW, HW, NASHIM, TOPS, [(-g5, g5)])      # (its leaves are left out: the gallery crosses the gate)
yx, yz, yh, tw = X(40), Z(40), NASHIM + Y(13), .9
for s in (-1, 1):
    for x_, e in ((wx0, 1), (NSE, -1)):
        x2 = x_ + e * yx; a, b = sorted((x_, x2)); w = sorted((x2, x2 - e * tw)); z2 = s * (HW - yz); v = sorted((z2, z2 + s * tw)); c = (a + b) / 2; id = f"yard{s}{e}"
        wall("women", "white", a, b, *v, NASHIM, yh, [(c - 1.2, c + 1.2, NASHIM, NASHIM + 4)], skip="b"); wall("women", "white", *w, *sorted((z2, s * HW)), NASHIM, yh, skip="b"); solid_wall(id + "a", a, b, *v, NASHIM, yh, []); solid(id + "b", *w, *sorted((z2, s * HW)), NASHIM, yh); box("women", "dark", c - 1.2, c + 1.2, v[0] + .3, v[1] - .3, NASHIM, NASHIM + 4, "b")
        if e < 0: continue
        for i in range(7): t = a + (i + .5) * (b - a) / 7; abs(t - c) > 1.9 and put("pillar_dark", "women", t, NASHIM, z2 - s * 2.6, 0, (.8, yh - NASHIM - .6, .8)); (abs(t - c) > 1.9) and solid(f"{id}p{i}", t - .5, t + .5, z2 - s * 2.6 - .5, z2 - s * 2.6 + .5, NASHIM, yh)
        r = sorted((z2, z2 - s * 3.4)); box("women", "cedar", a, b, *r, yh - .6, yh - .2, "t"); box("women", "white", a, b, *r, yh - .2, yh, "b")      # a small porch along each yard (O; pillars inside the walls: War V.5.2)
floor("women", wx0, NSE, -HW, HW, NASHIM); [floor(f"way{s}", xm - g5, xm + g5, *sorted((s * HW, s * (HW + T))), NASHIM) for s in (-1, 1)]; floor("way_e", NSE, NSE + T, -g5, g5, NASHIM)
# the fifteen steps, round like half a threshing floor (Middos 2:5)
for i in range(15):
    r = Z(6 + .5 * (15 - i)) ; P = [(wx0 + r * math.sin(math.pi * k / 24), -r * math.cos(math.pi * k / 24)) for k in range(25)]; poly_prism("women", "step", P, NASHIM + (YIS - NASHIM) * i / 15, NASHIM + (YIS - NASHIM) * (i + 1) / 15, skip="")
ZONES.append(dict(id="fifteen", kind="round", x=round(wx0, 2), z=0, r0=round(Z(6.5), 3), r1=round(Z(13.5), 3), y=round(YIS, 3), y0=round(NASHIM, 3)))
# ═ THE AZARAH, seen from the gate (Middos 5:1, 2:6) ═
D1 = AZE - X(11)
slab("azarah", "marble", [(D1, YIS, -HW), (D1, YIS, HW), (AZE, YIS, HW), (AZE, YIS, -HW)], (0, 1, 0)); slab("azarah", "marble", [(AZE, YIS, -g5), (AZE, YIS, g5), (AZE + T, YIS, g5), (AZE + T, YIS, -g5)], (0, 1, 0))
h_ = [1, .5, .5, .5]; y_, x_ = YIS, D1
for h in h_: box("azarah", "marble", AZW, x_, -HW, HW, y_, y_ + Y(h), "bwns"); y_ += Y(h); x_ -= X(.5)
A0, A1, S0_, S1_ = X(95), X(127), -7, 25      # the altar: 22 amos from the Ulam (5:1); its ramp ends 12.5 from the southern wall: 62 + 12.5 + 60.5 = 135 (5:2; the 12.5: Rambam, Beis HaBechirah 5:15-16. Others put it in the middle or in the north: Yoma 16a, Zevachim 58a). So it stands a little south of the axis
for ins, u0, u1 in ((0, 0, 1), (1, 1, 6), (2, 6, 9)): box("azarah", "plaster", A0 + X(ins), A1 - X(ins), Z(S0_ + ins), Z(S1_ - ins), KOH + Y(u0), KOH + Y(u1), "b")
for a in (A0 + X(2), A1 - X(3)): [box("azarah", "plaster", a, a + X(1), Z(b), Z(b + 1), KOH + Y(9), KOH + Y(10), "b") for b in (S0_ + 2, S1_ - 3)]
rx0, rx1, rz0, rz1 = (A0 + A1) / 2 - X(8), (A0 + A1) / 2 + X(8), Z(S1_ - 1), Z(S1_ + 30)      # its ramp, from the south
q0, q1, q2, q3 = (rx0, KOH, rz1), (rx1, KOH, rz1), (rx1, KOH + Y(9), rz0), (rx0, KOH + Y(9), rz0); slab("azarah", "plaster", [q0, q1, q2, q3], (0, 1, 0)); tri(("azarah", "plaster"), [(rx1, KOH, rz1), (rx1, KOH, rz0), q2]); tri(("azarah", "plaster"), [(rx0, KOH, rz0), (rx0, KOH, rz1), q3])
EMPTY = dict(at__smoke=((A0 + A1) / 2, KOH + Y(9), Z((S0_ + S1_) / 2)))
# ═ THE HOUSE, from outside ═
hw, uw, gz = Z(HALF["body"]), Z(HALF["ulam"]), Z(10); UP = Z(HALF["upper"]); W2 = X(-(KK / 2 + WALL_H)); LOW_, TOPH = 76, 112; F = X(5)
runs = [1, 1, 3] * 4; x_, y_ = UF + X(sum(runs)), KOH          # twelve steps, the third always a broad landing (3:6)
for r in runs: box("house", "step", UF, x_, -Z(34), Z(34), y_, y_ + Y(.5), "bw"); y_ += Y(.5); x_ -= X(r)
box("house", "wave_a", WE, UF, -hw, hw, KOH, HEI, "be"); [box("house", "wave_a", UB, UF, *sorted((s * hw, s * uw)), KOH, HEI, "b") for s in (-1, 1)]
rows("house", WE, UB, -hw, hw, 22, LOW_, "nsw"); box("house", "white", WE, UB, -hw, hw, Y(LOW_), Y(LOW_) + .02, "bnesw")
rows("house", W2, UB, -UP, UP, LOW_, TOPH, "nsw")
rows("house", UB, UF, uw - F, uw, 22, TOPH, "sw"); rows("house", UB, UF, -uw, -uw + F, 22, TOPH, "nw"); rows("house", UB, UB + .4, hw, uw - F, 22, LOW_, "w"); rows("house", UB, UB + .4, -uw + F, -hw, 22, LOW_, "w"); [rows("house", UB, UB + .4, *sorted((s * UP, s * (uw - F))), LOW_, TOPH, "w") for s in (-1, 1)]
rows("front", UF - F, UF, -uw, uw, 22, TOPH, "e", gap=(gz, 62), front=("front",), out=.04); box("front", "front", UF - .01, UF + .05, -uw, uw, KOH, HEI, "bw")
for s in (-1, 1):      # four shallow half pillars, two on each side of the opening: after the coins of Bar Kochba (decided by the owner, 28 December). Middos and Josephus have none; the inner pair stands outside the longest beam (15 from the middle)
    for c in (19, 41):
        r_, a0, a1 = Z(2.6), HEI + Y(1.5), Y(104); P = [(UF + .04 + .55 * r_ * math.sin(math.pi * k / 8), Z(c) * s - r_ * math.cos(math.pi * k / 8)) for k in range(9)]; poly_prism("front", "front", P, a0, a1); box("front", "front", UF, UF + .55 * r_ + .35, Z(c) * s - r_ * 1.25, Z(c) * s + r_ * 1.25, HEI, a0, "bw"); box("front", "front", UF, UF + .55 * r_ + .45, Z(c) * s - r_ * 1.3, Z(c) * s + r_ * 1.3, a1, a1 + Y(2.2), "w")
box("front", "front", UF, UF + .9, -uw - .05, uw + .05, Y(106.4), Y(109), "w")      # the beam over them
for i in range(5): L = Z(11 + i); box("front", "cedar", UF, UF + .5, -L, L, Y(62 + 2 * i) + .05, Y(63 + 2 * i), "w")      # five beams, each longer than the one below, a course of stone between (3:7)
for s in (-1, 1): k = [(UF, HEI, s * gz), (UF - F, HEI, s * gz), (UF - F, Y(62), s * gz), (UF, Y(62), s * gz)]; slab("front", "front", k if s > 0 else k[::-1]); iz = Z(30); k = [(UF - F, HEI, s * iz), (UB, HEI, s * iz), (UB, Y(62), s * iz), (UF - F, Y(62), s * iz)]; slab("front", "marble", k if s > 0 else k[::-1])
slab("front", "front", [(UF - F, Y(62), -gz), (UF, Y(62), -gz), (UF, Y(62), gz), (UF - F, Y(62), gz)]); slab("front", "cedar", [(UB, Y(62), -iz), (UF - F, Y(62), -iz), (UF - F, Y(62), iz), (UB, Y(62), iz)]); slab("front", "marble", [(UB, HEI, -iz), (UB, HEI, iz), (UF, HEI, iz), (UF, HEI, -iz)])
dz, dh = Z(5), HEI + Y(20); wall("front", "gold", UB - .05, UB + .25, -iz, iz, HEI, Y(62), [(-dz, dz, HEI, dh)], skip="bwns"); slab("front", "dark", [(UB, HEI, dz), (UB, HEI, -dz), (UB, dh, -dz), (UB, dh, dz)]); slab("front", "cloth", [(UB + .12, HEI, dz * .99), (UB + .12, HEI, -dz * .99), (UB + .12, dh, -dz * .99), (UB + .12, dh, dz * .99)])      # the doorway of the Heichal: dark, a curtain before it. NOTHING BEHIND
EMPTY.update(at__vine=(UB + .8, dh + 1.2, 0), at__helene=(UB + 1.2, dh + 3.4, 0))
def rail(x0, x1, z0, z1, u, sides="nesw"):
    a, b, t = Y(u), Y(u + 3), .5
    for c, q in dict(n=(x0, x1, z0, z0 + t), s=(x0, x1, z1 - t, z1), w=(x0, x0 + t, z0, z1), e=(x1 - t, x1, z0, z1)).items():
        if c in sides:
            box("house", "white", *q, a, b, "b"); L = max(q[1] - q[0], q[3] - q[2]); n = int(L / 1.1); lx = q[1] - q[0] > q[3] - q[2]
            for i in range(n): p = (q[0] + (i + .5) * L / n, (q[2] + q[3]) / 2) if lx else ((q[0] + q[1]) / 2, q[2] + (i + .5) * L / n); w = .11; t_ = (p[0], Y(u + 4), p[1]); v = [(p[0] + w * a_, b, p[1] + w * b_) for a_, b_ in ((-1, -1), (-1, 1), (1, 1), (1, -1))]; [tri(("house", "iron"), (v[k], v[(k + 1) % 4], t_)) for k in range(4)]
rail(UB, UF, -uw, uw, TOPH); rail(W2, UB, -UP, UP, TOPH, "nsw"); box("house", "white", UB, UF, -uw, uw, Y(TOPH), Y(TOPH) + .02, "bnesw"); box("house", "white", W2, UB, -UP, UP, Y(TOPH), Y(TOPH) + .02, "bnesw")
box("house", "dark", X(8), X(8) + X(4), UP, UP + .1, Y(LOW_), Y(LOW_ + 8), "bn")      # the door of the upper chamber, in the south, over the roofs of the cells (4:5)
# ═ BY NIGHT: four lampstands of 50 amos with four ladders each (Sukkah 5:2, 52b), a balcony for the women on three sides (Middos 2:5) ═
LAMPS = [(96.5, -8.8), (96.5, 8.8), (108.19, -11.5), (108.19, 11.5)]; TURN = [51, 39, 30, 60]      # the far pair nearer to the middle: from the gallery, on an upright phone, its fires must be in the picture      # (in the wide middle between the four yards: room for the ladders' feet, for the dancers and for the way from gate to gate. Where they stood: O)
for i, (x, z) in enumerate(LAMPS): put("lampstand", "lamps", x, NASHIM, z, 90 - TURN[i]); EMPTY[f"at__flame{i+1}"] = (x, NASHIM + Y(50) + .2, z); solid(f"lampstand{i}", x - 1.6, x + 1.6, z - 1.6, z + 1.6, NASHIM, NASHIM + 24)
bh, bd = NASHIM + Y(10), 3.6; arm = HW - yz
def balcony(a, b, c, d, side):      # boards on beams out of the wall (Sukkah 51b, Rashi); 10 amos up: O
    box("lamps", "cedar", a, b, c, d, bh - .35, bh, ""); lx = b - a > d - c; L = max(b - a, d - c); n = round(L / 3.2); e = dict(n=c, s=d, w=a, e=b)[side]
    for i in range(n + 1): t = (a if lx else c) + i * L / n; p = (t, e) if lx else (e, t); box("lamps", "wood", p[0] - .1, p[0] + .1, p[1] - .1, p[1] + .1, bh, bh + 1.1, "bt"); box("lamps", "wood", *((p[0] - .14, p[0] + .14, c, d) if lx else (a, b, p[1] - .14, p[1] + .14)), bh - .75, bh - .35, "")
    q = (a, b, e - .07, e + .07) if lx else (e - .07, e + .07, c, d); box("lamps", "wood", *q, bh + 1.0, bh + 1.15, ""); box("lamps", "wood", *q, bh + .45, bh + .55, "")
balcony(xm - X(27.5), xm + X(27.5), HW - bd, HW, "n"); balcony(xm - X(27.5), xm + X(27.5), -HW, -HW + bd, "s"); balcony(NSE - bd, NSE, -arm, arm, "w")
# the gold plates of the front, an amah square, taken down before the festival and laid on the steps of Har HaBayis for everybody to see (Tosefta Menachos 13:4; Pesachim 57a). On these twelve, on both sides of the way in: decided by the coordinator and the writer (which steps, nobody says)
shape("plate", "gold", lambda: tri(("_", "gold"), ((0, 0, -.23), (.33, -.33, .23), (.33, -.33, -.23))) or tri(("_", "gold"), ((0, 0, -.23), (0, 0, .23), (.33, -.33, .23))))
for s in (-1, 1):
    for i in range(44):
        for k in range(4): put("plate", "plates", bx1 + .12 + k * .68, NASHIM + .09 - k * .68 * NASHIM / RUN + .02 * (i % 3), s * (3.6 + i * .53 + .05 * (k % 2)), 0)
    solid(f"plates{s}", bx1, bx1 + RUN, *sorted((s * 3.3, s * 27)), 0, NASHIM + .3)
# basins at the foot, to wash one's feet: O
for i, x in enumerate((GX - 9, GX - 5.5, GX + 9.5, GX + 13)): z = SOUTH + 27.5; box("town", "white", x - 1.1, x + 1.1, z - .45, z + .45, PLAZA, PLAZA + .42, "b"); box("town", "dark", x - .95, x + .95, z - .3, z + .3, PLAZA + .42, PLAZA + .425, "bnesw"); solid(f"basin{i}", x - 1.1, x + 1.1, z - .45, z + .45, PLAZA, PLAZA + .5)
# the stairs up to the eastern gallery, one at each end (Middos 2:5 has the women above and the men below, so that they don't mix; the stairs: O), and where one stands up there
sx = NSE - bd
for k in (-1, 1): a, b = sorted((k * (arm - 1.75), k * (arm - .1))); stairs("lamps", sx - 6.2, sx, a, b, NASHIM, bh, 20, "e", "wood"); floor(f"gallery_stair{k}", sx - 6.2, sx, a, b, NASHIM, bh, "x"); solid(f"stair_side{k}", sx - 4.2, sx, *sorted((k * (arm - 1.75), k * (arm - 1.95))), NASHIM, bh + 1)
floor("gallery_e", sx, NSE, -arm, arm, bh); solid("rail_e", sx - .12, sx + .08, -arm + 1.8, arm - 1.8, bh, bh + 1.1)
for k in (-1, 1): a, b = sorted((k * (HW - bd), k * HW)); floor(f"gallery{k}", xm - X(27.5), xm + X(27.5), a, b, bh); solid(f"rail{k}", xm - X(27.5), xm + X(27.5), *sorted((k * (HW - bd) - .1, k * (HW - bd) + .1)), bh, bh + 1.1)
lad = lambda i, k: math.radians(TURN[i] + 90 * (k - 1)); LADDERS = [dict(lamp=i + 1, foot=[round(x + LFOOT() * math.cos(lad(i, k)), 2), round(NASHIM, 2), round(z + LFOOT() * math.sin(lad(i, k)), 2)], top=[round(x + TOP_R * math.cos(lad(i, k)), 2), round(NASHIM + TOP_Y, 2), round(z + TOP_R * math.sin(lad(i, k)), 2)]) for i, (x, z) in enumerate(LAMPS) for k in range(4)]      # the second one, toward the middle and the east, is Elazar's: one sees it from the gallery
for i, q in enumerate(LADDERS): solid(f"ladder{i}", q["foot"][0] - .3, q["foot"][0] + .3, q["foot"][2] - .3, q["foot"][2] + .3, NASHIM, NASHIM + 2)
# the town below, only roofs and courtyards, falling to the south: O. By night a light stands in every courtyard (Sukkah 5:3)
def _house():
    box("_", "wall_big", -5, 5, -4.5, 4.5, -7, 0, "b"); box("_", "wall_big", -5, -.6, -4.5, 4.5, 0, 2.7, "be"); slab("_", "yard_light", [(-.6, 0, -4.5), (-.6, 2.7, -4.5), (-.6, 2.7, 4.5), (-.6, 0, 4.5)], (1, 0, 0)); slab("_", "yard_light", [(-.6, .02, -3.6), (-.6, .02, 3.6), (3.8, .02, 3.6), (3.8, .02, -3.6)], (0, 1, 0))
shape("roof", "wall_big", _house)
rr = __import__("random").Random(8); hill_y = lambda x, z: -29 + max(0, -104 - x) * .205 + max(0, x + 84) * .10 - max(0, z - 330) * .05 - max(0, x - 10) * .13      # the valley, the western hill (there the baker lives), the ridge of the lower town
for j in range(25):
    for i in range(34):
        x, z = 100 - i * 14.5 + rr.uniform(-1.8, 1.8), 300 + j * 13.5 + rr.uniform(-1.5, 1.5) - (170 if i > 13 else 0); d_ = math.hypot(x - GX, z - SOUTH)
        if -106 < x < -88 or (x > -62 and z < 336) or z > 560 or z < 120 or d_ > 520 or rr.random() < .06: continue
        put("roof", "city", x, hill_y(x, z) + 3.2 + rr.uniform(-.8, 1.4), z, rr.uniform(-9, 9))
for a, b in ((-420, -104), (-104, -84), (-84, 10), (10, 190)): P = [(a, hill_y(a, 120) - .6, 120 if b <= -84 else 330), (a, hill_y(a, 330) - .6, 330), (b, hill_y(b, 330) - .6, 330), (b, hill_y(b, 120) - .6, 120 if b <= -84 else 330)]; b <= -84 and slab("city", "pave", P, (0, 1, 0)); slab("city", "pave", [(a, hill_y(a, 330) - .6, 330), (a, hill_y(a, 600) - .6, 600), (b, hill_y(b, 600) - .6, 600), (b, hill_y(b, 330) - .6, 330)], (0, 1, 0))
# ═ spots and cameras ═
for a in (("plaza", GX + 3, 300, 180, "from the lower town, before the broad stairs"), ("sandals", GX + 5, SOUTH + 27, 180, "at the foot: shoes off (Berachos 54a)"), ("basin", GX + 7.6, SOUTH + 29, 180, "washing their feet"), ("gold", bx1 + 1.3, 2.5, 0, "on the twelve steps, beside the gold plates"), ("broad_top", GX + 4.2, SOUTH + 5, 180, "before the gate"), ("gate_in", GX + 4.2, SOUTH - 2, 180, "in by the right"), ("dark", GX + 4.2, 224, 180, "in the dark, under the royal hall"), ("stair_foot", GX + 4.2, FOOT_Z + 2, 180, "the light, up there"), ("out", GX + 4.2, OUT_Z - 3, 180, "OUT: the long side, over a wall"), ("near", 55, 95, 200, "toward the right, like everybody (Middos 2:2)"), ("mourner", 104, 78, 260, "the one who walks the other way (Middos 2:2)"), ("corner", sx1 + 12, sz + 10, 215, "round the corner"), ("east", sx1 + 10, 0, 270, "before the east side"), ("soreg", sx1, 0, 270, "through the soreg"), ("east_gate", NSE + 1.2, 0, 270, "in the gate of the women's court"), ("women_back", NSE - 5, 0, 270, "the court, all the way back: the upper part stands over the wall"), ("women_mid", xm, 0, 270, "in the middle"), ("steps_foot", wx0 + Z(13.5) + 1.2, 0, 270, "at the fifteen steps: NOW IT'S HIDDEN"), ("nikanor", AZE + T * .5, 0, 270, "IN THE GATE: all of it at once"), ("ladder_foot", LADDERS[1]["foot"][0] + 1.4, LADDERS[1]["foot"][2] + 1.2, 230, "at the foot of a ladder: Elazar's"), ("gallery_foot", sx - 7, arm - .9, 90, "at the bottom of the gallery stairs"), ("gallery_top", NSE - 1.8, arm - .9, 0, "up on the gallery"), ("night_steps", GX - 18, SOUTH + 6.6, 300, "on the broad stairs by night: the western hill across the valley, a light in every courtyard"), ("balcony", NSE - 1.5, 2.5, 270, "the eastern gallery, by night: straight ahead the dancers, the fifteen steps, the gate, the House")): spot(*a)
def cam(id, what, f, a, fov, uf=None, ua=None, ufov=None, by=None): CAMS.append(dict(id=id, what=what, **{"from": [round(q, 2) for q in f]}, at=[round(q, 2) for q in a], fov=fov, up={"from": [round(q, 2) for q in (uf or f)], "at": [round(q, 2) for q in (ua or a)], "fov": ufov or fov}, night=bool(by)))
cam("plaza", "from below: stairs, wall, two gates, the royal hall. Of the House nothing", (GX + 2, PLAZA + 1.5, 306), (GX, -4, SOUTH), 52)
cam("dark", "in the passage: two rows of dark, the light at its end", (GX + 5, fy(240) + 1.5, 241), (GX + 3.6, fy(208) + 2.6, 208), 46)
cam("stair", "on the last stairs: a piece of sky, and its roof edge just comes up", (GX + 4.4, FOOT_Y + 1.5, FOOT_Z + 3), (GX + 4, 4, OUT_Z - 10), 54)
cam("out", "OUT INTO THE LIGHT", (GX + 5, 1.25, OUT_Z + .5), (GX + 10, 27, 0), 32, ua=(GX + 3, 28, 0), ufov=30)
cam("near", "nearer: its side, huge over the wall", (66, 1.3, 84), (22, 25, 6), 54, ufov=50)
cam("corner", "round the corner the front turns toward them", (sx1 + 22, 1.4, sz + 40), (UF + 10, 22, 0), 38, ufov=40)
cam("east", "from the east: gate behind gate", (sx1 + 26, 1.5, 0), (UF, 26, 0), 40, ufov=44)
cam("women_back", "the women's court from its back: over the wall the upper part, and through the gate the opening", (NSE - 3, NASHIM + 1.5, 0), (UF, NASHIM + 23, 0), 52, ufov=50)
cam("steps_foot", "at the steps: wall and gate, and nothing over them", (wx0 + Z(13.5) + 6, NASHIM + 1.4, 0), (AZE, YIS + 7, 0), 58, ufov=56)
cam("nikanor", "IN THE GATE: it frames the whole House, with a strip of sky (the graphics session's point)", (75.4, 7.85, .35), (34.16, 27.4, .1), 64, ufov=59.4)      # (an upright phone multiplies by 1.28: 76)
cam("nikanor_free", "one step on: nothing in between any more", (AZE + .4, YIS + 1.45, 0), (UF, YIS + 21, 0), 66, ufov=64)
cam("night", "the women's court by night, from the eastern gallery, over the rail", (129.75, 9.3, 1.2), (80, 14.5, 0), 62, ua=(80, 18, 0), ufov=61, by=1)
cam("gold", "she bends down to the gold plates on the twelve steps", (bx1 + 2.7, NASHIM * .5 + .75, 1.7), (bx1 + 1.0, NASHIM * .62, 5.6), 50, ufov=46)
cam("ladder_day", "up a ladder, all the way to the top", (LADDERS[1]["foot"][0] + 2.6, NASHIM + 1.2, LADDERS[1]["foot"][2] + 3.4), (LAMPS[0][0], NASHIM + 15, LAMPS[0][1]), 66, ufov=62)
cam("ladder_night", "from the gallery: Elazar on his ladder, the second", (129.75, 9.3, 1.2), (LAMPS[0][0] + 2.2, NASHIM + 11.5, LAMPS[0][1] + 3.6), 40, ufov=40, by=1)
cam("city", "out on the broad stairs by night: every roof, every courtyard, all the way down the hill", (GX - 20, SILL + 2.0, SOUTH + 6), (-250, 1, 370), 44, ua=(-250, 4, 380), ufov=44, by=1)
cam("night_low", "among the people, up at the lampstands and the fifteen steps", (NSE - 12, NASHIM + 1.4, 5), (wx0, NASHIM + 14, -2), 60, ufov=58, by=1)
# ═ the crowd: areas, and ways left free ═ y null = by the ground (stairs). n = how many when it's full
THRONG = []
def throng(id, x0, x1, z0, z1, n, face, y=None, night=False): THRONG.append(dict(id=id, x0=round(min(x0, x1), 1), z0=round(min(z0, z1), 1), x1=round(max(x0, x1), 1), z1=round(max(z0, z1), 1), y=None if y is None else round(y, 2), n=n, face=face, **(dict(night=True) if night else {})))
throng("plaza", -30, 60, SOUTH + 26, 316, 500, 180, PLAZA); throng("stairs_w", GX - 31, GX, z1, SOUTH + 24, 260, 180); throng("stairs_e", GX + 7, GX + 31, z1, SOUTH + 24, 200, 180)
throng("dark", GX + 1.2, GX + PW - .6, FOOT_Z, SOUTH - 6, 40, 180); throng("dark_out", GX - PW + .6, GX - 1.2, FOOT_Z, SOUTH - 6, 40, 0)
throng("south_a", -70, 20, sz + 4, OUT_Z - 3, 900, 90, 0)
for i, (cx, cz, k) in enumerate(((11, 153, 8), (9, 140, 14), (19, 141, 12), (2, 158, 14), (-8, 150, 18), (27, 160, 12), (33, 149, 20), (5, 141, 22), (-20, 143, 16), (22, 136, 16), (47, 152, 14), (-3, 130, 24), (44, 134, 22), (-30, 128, 20), (14, 127, 18), (-14, 120, 22), (60, 140, 16))): throng(f"clump{i}", cx - 2.6, cx + 2.6, cz - 1.8, cz + 1.8, k, (180, 200, 170, 90, 160)[i % 5], 0)      # 20 to 60 m before her when she comes out: people stand together and look up; by them one sees how big it is
throng("south_b", 20, 130, sz + 4, OUT_Z - 3, 1500, 90, 0); throng("royal", -60, 170, OUT_Z + 22, SOUTH - 6, 500, 90, 0); throng("southeast", 130, EAST - D_ - 1, sz + 4, 150, 500, 180, 0); throng("east", sx1 + 2.5, EAST - D_ - 1, -sz, sz + 4, 500, 270, 0); throng("gold", bx1 + RUN + .4, sx1 - .6, -25, 25, 70, 270, 0); throng("porch_e", EAST - D_ + 1, EAST - 2, -80, 180, 250, 270, 0)
throng("women", wx0 + 8.5, NSE - 4.5, -arm + .5, arm - .5, 420, 270, NASHIM); [throng(f"women{k}", xm - X(26), xm + X(26), *sorted((k * (arm + .5), k * (HW - 1))), 160, 270, NASHIM) for k in (-1, 1)]; throng("israel", AZE - X(10.5), AZE - 1.4, -HW + 2, HW - 2, 420, 270, YIS)
throng("men_night", wx0 + 8.5, NSE - 5, -arm + .5, arm - .5, 520, 270, NASHIM, True); [throng(f"men_night{k}", xm - X(26), xm + X(26), *sorted((k * (arm + .5), k * (HW - bd - .5))), 220, 180 if k > 0 else 0, NASHIM, True) for k in (-1, 1)]; throng("gallery_e", sx + .5, NSE - .4, -arm + .6, arm - .6, 70, 270, bh, True); [throng(f"gallery{k}", xm - X(27), xm + X(27), *sorted((k * (HW - bd + .5), k * (HW - .4))), 90, 180 if k > 0 else 0, bh, True) for k in (-1, 1)]
throng("levites", wx0 + .4, wx0 + 6, -5.5, 5.5, 36, 90, None, True)
AISLES = [[15, 316, 17, 272, 2.2], [17, 272, 16.2, 245, 1.8], [16.2, 245, 16.2, 182, 1.4], [16.2, 184, 16.2, 170, 6], [16.2, 170, 55, 95, 2.6], [55, 95, 104, 78, 2.6], [104, 78, round(sx1 + 12, 1), round(sz + 10, 1), 2.6], [round(sx1 + 12, 1), round(sz + 10, 1), round(sx1 + 10, 1), 0, 2.6], [round(sx1 + 26, 1), 0, round(AZE, 1), 0, 1.8], [round(LADDERS[1]["foot"][0], 1), 0, round(LADDERS[1]["foot"][0] + 1.4, 1), round(LADDERS[1]["foot"][2] + 1.2, 1), 1.6]]      # x, z, x, z, half the width: nobody stands there
DANCE = dict(x=105.5, z=0, r=4.4, y=round(NASHIM, 2))      # by night free in the middle, between the lampstands, for the dancers with the torches; and the way from Nikanor to the east stays free for the two with the trumpets (Sukkah 51b)
# ═ out ═
COLOR = dict(wall_big="#c9b78e", white="#ece6d8", wave_a="#efece4", wave_b="#dfe5e8", wave_c="#e2e8dc", front="#f4f0e6", pave="#cbbd9e", marble="#d9d3c6", step="#d8ccb2", column="#ebe5d6", capital="#e2d3a8", cedar="#7d4f30", tile="#a5653f", gold="#d9a93f", copper="#b9763c", wood="#6b4a2f", dark="#17120e", fence="#e4dcc8", plaster="#f3efe6", iron="#3b3a3c", cloth="#5a3c7a", yard_light="#ffbe66")
def standing(x, z, y=0.):      # the same sum as in mountwalk/ground.js
    best = None
    for q in ZONES:
        k = q.get("kind")
        if k == "pyramid": d = max(q["x0"] - x, x - q["x1"], q["z0"] - z, z - q["z1"], 0); h = None if d > q["run"] else q["y"] - (q["y"] - q["y0"]) * d / q["run"]
        elif k == "round": d = math.hypot(x - q["x"], z - q["z"]); h = None if x < q["x"] or d > q["r1"] else q["y"] - (q["y"] - q["y0"]) * max(0, d - q["r0"]) / (q["r1"] - q["r0"])
        else: h = None if not (q["x0"] <= x <= q["x1"] and q["z0"] <= z <= q["z1"]) else q["y"] if "y1" not in q else q["y"] + (q["y1"] - q["y"]) * ((x - q["x0"]) / (q["x1"] - q["x0"]) if q["axis"] == "x" else (z - q["z0"]) / (q["z1"] - q["z0"]))
        if h is not None and h <= y + .75 and (best is None or h > best): best = h
    return best
def finish():
    bad = []; at = {s["id"]: s for s in SP}; route = ["plaza", "sandals", "broad_top", "gate_in", "dark", "stair_foot", "out", "near", "corner", "east", "soreg", "east_gate", "women_back", "women_mid", "steps_foot", "nikanor"]
    side = [["sandals", "basin"], ["soreg", "gold"], ["near", "mourner", "corner"], ["women_mid", "ladder_foot"], ["women_back", "gallery_foot", "gallery_top", "balcony"]]
    for way in [route] + side:
      y = at[way[0]].get("y", PLAZA)
      for a, b in zip(way, way[1:]):      # she walks from spot to spot in a straight line: always ground under her, never a wall
          p, q = at[a], at[b]; n = int(math.hypot(q["x"] - p["x"], q["z"] - p["z"]) / .2) + 1; p.setdefault("y", round(y, 2))
          for i in range(n + 1):
              x, z = p["x"] + (q["x"] - p["x"]) * i / n, p["z"] + (q["z"] - p["z"]) * i / n; h = standing(x, z, y)
              if h is None or h < y - .9: bad.append(f"{a} > {b}: no ground at {x:.1f} {z:.1f} (from {y:.2f}, found {h})"); break
              y = h; hit = next((s["id"] for s in SOL if s["y"] < y + 1.6 and s["y"] + s["h"] > y + .35 and abs(x - s["x"]) < s["w"] / 2 + .3 and abs(z - s["z"]) < s["d"] / 2 + .3), None)
              if hit: bad.append(f"{a} > {b}: {hit} in the way at {x:.1f} {z:.1f} y {y:.1f}"); break
          q["y"] = round(y, 2)
    at["night_steps"]["y"] = SILL
    if abs(at["balcony"]["y"] - bh) > .05: bad.append("she doesn't get up to the gallery")
    lim = lambda x, y_, z, yt: math.degrees(math.atan2(yt - y_, x)); eye = 1.25
    print(f"House: front {2*uw:.1f} x {Y(116)-KOH:.1f} m over its court; top {Y(116):.1f} over the great court. In the gate: {AZE-UF:.1f} m from the front, top {lim(AZE+T*.5-UF, YIS+eye, 0, Y(116)):.0f} degrees up. From the back of the women's court: top {lim(NSE-5-UF, NASHIM+eye, 0, Y(116)):.0f}, wall {lim(NSE-5-AZE-T, NASHIM+eye, 0, TOPN+.7):.0f}. At the steps: top {lim(wx0+Z(13.5)+1.2-UF, NASHIM+eye, 0, Y(116)):.0f}, wall {lim(Z(13.5)+1.2, NASHIM+eye, 0, TOPN+.7):.0f}. Coming out: top {lim(OUT_Z-3-uw, eye, 0, Y(116)):.0f}, on the last stair {lim(FOOT_Z-uw, FOOT_Y+eye, 0, Y(116)):.0f} against the edge {lim(FOOT_Z-OUT_Z, FOOT_Y+eye, 0, 0):.0f}")
    ey = YIS + eye; ex = AZE + T * .5; edge = max((KOH + Y(9) - ey) / (ex - A1 + X(3)), (KOH + Y(9) - ey) / (ex - A0 - X(2))); see = ey + edge * (ex - UF); print(f"In the gate, over the altar: one sees the opening from {(see - HEI) / Y(40) * 100:.0f} % of its height up; of the inner doorway (20 of 40 amos high, 16 farther) from {(ey + edge * (ex - UB) - HEI) / Y(20) * 100:.0f} % up; north of the altar, from amah 7 to 10, all of it")
    a_ = 1.25 / math.sqrt(2); beyond = TOP_R - .3 * math.tan(math.radians(LEAN)) - a_; d0 = math.hypot(a_, beyond); print(f"Elazar pours: the nearest point of the rim, at its height, lies {a_ * (1 - .95 / d0) * 100:.0f} cm to the side of the ladder's middle and {beyond * (1 - .95 / d0) * 100:.0f} cm beyond it; 50 cm to the side it's {(beyond - math.sqrt(.95 ** 2 - (a_ - .5) ** 2)) * 100:.0f} cm beyond")
    for q in LADDERS:      # their feet: off her way, out of the dancers' ring, not in a wall, not in each other
        x, _, z = q["foot"]; hit = [b["id"] for b in SOL if abs(x - b["x"]) < b["w"] / 2 + .25 and abs(z - b["z"]) < b["d"] / 2 + .25 and b["y"] < NASHIM + 1 and b["y"] + b["h"] > NASHIM + .2 and b["id"] != f"ladder{LADDERS.index(q)}"]
        if abs(z) < 2.3 or math.hypot(x - DANCE["x"], z) < DANCE["r"] or hit: bad.append(f"ladder {LADDERS.index(q)} at {x} {z}: {hit or 'in the way'}")
    size = write_glb(os.path.join(OUTDIR, "shapes.glb")); print("\n".join(bad) or "she walks from the plaza to Nikanor's gate, always on ground, through no wall")
    json.dump(dict(about="The mount: ground, walls to bump into, spots, cameras. Metres, x east, z south, y up, 0,0,0 = the great court's floor under the Kodesh HaKodashim. Measures changed on purpose. Made by 2-jerusalem/mount.py", zones=ZONES, solids=SOL, throng=THRONG, aisles=AISLES, dance=DANCE, ladders=LADDERS, ladder=dict(lean=LEAN, rung=RUNG, wide=WIDE, bowls=[[[round(x + 1.25 * math.cos(lad(i, k) + math.pi / 4), 2), round(NASHIM + Y(50), 2), round(z + 1.25 * math.sin(lad(i, k) + math.pi / 4), 2)] for k in range(4)] for i, (x, z) in enumerate(LAMPS)], bowl_radius=.95), spots=SP, cams=CAMS, at={k: [round(q, 2) for q in v] for k, v in EMPTY.items()}, colors=COLOR), open(os.path.join(OUTDIR, "mount.json"), "w"), separators=(",", ":"))
    os.makedirs(JSDIR, exist_ok=True); open(os.path.join(JSDIR, "cams.js"), "w").write("// Made by 3d/docs/story/places/2-jerusalem/mount.py: don't edit.\nexport default " + json.dumps(CAMS, separators=(",", ":")).replace("},{\"id", "},\n    {\"id") + ";\n")
    print("court:", court()); print("far:", far()); print(len(ZONES), "floors", len(SOL), "solids", len(SP), "spots", len(CAMS), "cams", size)
def far():
    """THE LIGHT VERSION, for the baker's roof, the steps of the lane and the burning: only what stands over the great wall there, in the same measures and axes as the big one. farplace.json says where it goes in those pieces: at a third of the size, a third as far"""
    global G, INST, EMPTY; keep = G, INST, EMPTY; G, INST = {}, {}; EMPTY = dict(at__smoke=EMPTY["at__smoke"], at__fire=((W2 + UF) / 2, Y(118), 0), at__lamps=(xm, NASHIM + Y(50), 0))
    box("far", "white", AZW - T, NSE + T, -HW - T, HW + T, 0, TOPS, "b"); box("far", "white", AZW - T, AZE + T, -HW - T, HW + T, TOPS, TOPZ + .7, "b")
    rows("far", WE, UB, -hw, hw, 40, LOW_, "nsw", h=6); rows("far", W2, UB, -UP, UP, LOW_, TOPH, "nsw", h=6); rows("far", UB, UF, -uw, uw, 40, TOPH, "nsw", h=6); box("far", "front", UF, UF + .02, -uw, uw, Y(40), Y(TOPH), "tbwns")
    box("far", "white", WE, UB, -hw, hw, Y(LOW_), Y(LOW_) + .05, "bnesw")
    for a, b, c, d in ((UB, UF, -uw, uw), (W2, UB, -UP, UP)): box("far", "white", a, b, c, d, Y(TOPH), Y(TOPH + 3), "b"); box("far", "iron", a + .1, b - .1, c + .1, d - .1, Y(TOPH + 3), Y(TOPH + 3.7), "b")
    box("far", "dark", X(8), X(12), UP, UP + .1, Y(LOW_), Y(LOW_ + 8), "bn")
    size = write_glb(os.path.join(OUTDIR, "far.glb")); G, INST, EMPTY = keep; hx, hy, hz = HOUSE; P = {}
    for id, (ox, oy, oz), eye in (("roof", (6.1, 1.5, -8.3), (hx, hy, hz + 4.7)), ("steps", (17, -1.29, 12.4), (hx + 19, hy, hz - 1.6))): P[id] = dict(position=[round(ox - eye[0] / 3, 3), round(oy + (COURT - eye[2]) / 3, 3), round(oz + eye[1] / 3, 3)], turn=round(90 - AXIS, 2), scale=round(1 / 3, 5))
    json.dump(dict(about="far.glb goes into the pieces `roof` and `way` (for the camera `steps`) of ch2-graybox.json with this position, turn (degrees round y) and scale. Made by mount.py", **P), open(os.path.join(OUTDIR, "farplace.json"), "w"), indent=1); return size
def court():
    """THE COURT BY NIGHT as a piece of its own: only what one sees from in there"""
    global G, INST; keep = G, INST; P = ("women", "azarah", "front", "house", "lamps"); G, INST = {k: v for k, v in G.items() if k[0] in P}, {k: v for k, v in INST.items() if k[0] in P}; size = write_glb(os.path.join(OUTDIR, "court.glb")); G, INST = keep; return size
def write_glb(path):
    os.makedirs(os.path.dirname(path), exist_ok=True); J = dict(asset=dict(version="2.0", generator="mount.py"), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[], accessors=[], bufferViews=[], buffers=[{}], extensionsUsed=["KHR_mesh_quantization", "EXT_mesh_gpu_instancing"], extensionsRequired=["KHR_mesh_quantization"]); blob = bytearray(); mats = {}
    srgb = lambda h: [round((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4), 4) for v in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))] + [1]
    def mat(n):
        if n not in mats: mats[n] = len(J["materials"]); J["materials"].append(dict(name=n, pbrMetallicRoughness=dict(baseColorFactor=srgb(COLOR[n]), metallicFactor=0, roughnessFactor=.95)))
        return mats[n]
    def view(a, target=None, stride=None): 
        while len(blob) % 4: blob.append(0)
        J["bufferViews"].append(dict(buffer=0, byteOffset=len(blob), byteLength=a.nbytes, **({"target": target} if target else {}), **({"byteStride": stride} if stride else {}))); blob.extend(a.tobytes()); return len(J["bufferViews"]) - 1
    def acc(v, ct, n, ty, **k): J["accessors"].append(dict(bufferView=v, componentType=ct, count=n, type=ty, **k)); return len(J["accessors"]) - 1
    tris = [0]; per = {}
    def mesh(name, prims, scale_node=True):
        P0 = np.concatenate([np.array(g[0]) for _, g in prims]); lo, hi = P0.min(0), P0.max(0); s = float((hi - lo).max()) / 2 or 1; c = (lo + hi) / 2; out = []
        for m, (p, n, uv) in prims:
            p = np.round((np.array(p) - c) / s * 32767).astype(np.int16); n = np.round(np.array(n) * 127).astype(np.int8); uv = np.array(uv, np.float32); rec = np.zeros(len(p), dtype=[("p", "<i2", 4), ("n", "i1", 4), ("u", "<f4", 2)]); rec["p"][:, :3] = p; rec["n"][:, :3] = n; rec["u"] = np.round(uv, 3); uq, ix = np.unique(rec, return_inverse=True); ix = ix.reshape(-1); k = len(uq); big = k > 65535
            vp = view(uq["p"].copy(), 34962, 8); vn = view(uq["n"].copy(), 34962, 4); vu = view(uq["u"].copy(), 34962, 8); vi = view(ix.astype(np.uint32 if big else np.uint16), 34963); pq = uq["p"][:, :3]
            out.append(dict(attributes=dict(POSITION=acc(vp, 5122, k, "VEC3", normalized=True, min=[int(q) for q in pq.min(0)], max=[int(q) for q in pq.max(0)]), NORMAL=acc(vn, 5120, k, "VEC3", normalized=True), TEXCOORD_0=acc(vu, 5126, k, "VEC2")), indices=acc(vi, 5125 if big else 5123, len(ix), "SCALAR"), material=mat(m)))
        J["meshes"].append(dict(name=name, primitives=out)); return len(J["meshes"]) - 1, [float(q) for q in c], s
    def node(**k): J["nodes"].append(k); J["scenes"][0]["nodes"].append(len(J["nodes"]) - 1)
    for (place, m), g in sorted(G.items()): i, c, s = mesh(f"{place}__{m}", [(m, g)]); node(name=f"{place}__{m}", mesh=i, translation=c, scale=[s] * 3); tris[0] += len(g[0]) // 3; per[place] = per.get(place, 0) + len(g[0]) // 3
    for (place, name), L in sorted(INST.items()):
        for m, g in SHAPES[name].items():
            i, c, s = mesh(f"{place}__{m}__{name}", [(m, g)]); T_, R_, S_2 = [], [], []
            for x, y, z, t, a, b, d in L: r = math.radians(t); T_.append((x + c[0] * a * math.cos(r) + c[2] * d * math.sin(r), y + c[1] * b, z - c[0] * a * math.sin(r) + c[2] * d * math.cos(r))); R_.append((0, math.sin(r / 2), 0, math.cos(r / 2))); S_2.append((a * s, b * s, d * s))
            n = len(L); node(name=f"{place}__{m}__{name}", mesh=i, extensions=dict(EXT_mesh_gpu_instancing=dict(attributes=dict(TRANSLATION=acc(view(np.array(T_, np.float32)), 5126, n, "VEC3"), ROTATION=acc(view(np.array(R_, np.float32)), 5126, n, "VEC4"), SCALE=acc(view(np.array(S_2, np.float32)), 5126, n, "VEC3"))))); q = len(g[0]) // 3 * n; tris[0] += q; per[place + " (instances)"] = per.get(place + " (instances)", 0) + q
    for k, v in EMPTY.items(): node(name=k, translation=[float(q) for q in v])
    while len(blob) % 4: blob.append(0)
    J["buffers"][0]["byteLength"] = len(blob); j = json.dumps(J, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); open(path, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(blob), 0x004E4942) + bytes(blob)); import gzip
    return f"| {tris[0]} triangles {per} | {len(J['nodes']) - len(EMPTY)} draws | {os.path.getsize(path) / 1e6:.2f} MB, zipped {len(gzip.compress(open(path, 'rb').read(), 6)) / 1e6:.2f}"
