"""The sun and the moon over Yerushalayim (31.78 N, 35.23 E) on the nights of the story: python3 sky.py. The days are today's Hebrew calendar reckoned back (then the month was fixed by witnesses: a day either way is possible). Low-precision formulas (sun .02, moon about .5 degrees), local sun time: 12 = the sun due south.
Azimuth 0 = north, 90 = east. In the gray box the lane's x is east, so it can be used as it is."""
import math
R, D = math.radians, math.degrees; LAT, LON = R(31.78), 35.23
def elapsed(y):      # days before 1 Tishrei of year y
    m = (235 * y - 234) // 19; p = 12084 + 13753 * m; d = 29 * m + p // 25920; return d + 1 if (3 * (d + 1)) % 7 < 3 else d
def newyear(y):
    a, b, c = elapsed(y - 1), elapsed(y), elapsed(y + 1); return 347997.5 + b + (2 if c - b == 356 else 1 if b - a == 382 else 0)      # JD at midnight before the day
tishrei = lambda y, d: newyear(y) + d - 1
av = lambda y, d: newyear(y + 1) - 29 - 30 + d - 1      # Av has 30 days, Elul 29
def julian(jd):
    c = int(jd + .5) + 32082; d = (4 * c + 3) // 1461; e = c - 1461 * d // 4; m = (5 * e + 2) // 153; return e - (153 * m + 2) // 5 + 1, m + 3 - 12 * (m // 10), d - 4800 + m // 10
week = lambda jd: ["Mon", "Tue", "Wed", "Thu", "Fri", "Shabbos", "Sun"][int(jd + .5) % 7]
def body(jd, which):
    d = jd - 2451543.5; w, e, M = 282.9404 + 4.70935e-5 * d, .016709 - 1.151e-9 * d, 356.047 + .9856002585 * d; E = M + D(e) * math.sin(R(M)) * (1 + e * math.cos(R(M))); x, y = math.cos(R(E)) - e, math.sin(R(E)) * math.sqrt(1 - e * e); Ls = D(math.atan2(y, x)) + w; ob = R(23.4393 - 3.563e-7 * d)
    lon, lat = Ls, 0
    if which == "moon":
        N, i, w2, a, e2, Mm = 125.1228 - .0529538083 * d, 5.1454, 318.0634 + .1643573223 * d, 60.2666, .0549, 115.3654 + 13.0649929509 * d; E = R(Mm)
        for _ in range(6): E -= (E - e2 * math.sin(E) - R(Mm)) / (1 - e2 * math.cos(E))
        x, y = a * (math.cos(E) - e2), a * math.sqrt(1 - e2 * e2) * math.sin(E); v, r = math.atan2(y, x), math.hypot(x, y); u = v + R(w2); X = r * (math.cos(R(N)) * math.cos(u) - math.sin(R(N)) * math.sin(u) * math.cos(R(i))); Y = r * (math.sin(R(N)) * math.cos(u) + math.cos(R(N)) * math.sin(u) * math.cos(R(i))); Z = r * math.sin(u) * math.sin(R(i))
        lon, lat = D(math.atan2(Y, X)), D(math.asin(Z / r)); Lm = N + w2 + Mm; el = R(Lm - (w + M)); F = R(Lm - N); ms, mm = R(M), R(Mm)
        lon += -1.274 * math.sin(mm - 2 * el) + .658 * math.sin(2 * el) - .186 * math.sin(ms) - .059 * math.sin(2 * mm - 2 * el) - .057 * math.sin(mm - 2 * el + ms) + .053 * math.sin(mm + 2 * el); lat += -.173 * math.sin(F - 2 * el)
    l, b = R(lon), R(lat); ra = math.atan2(math.sin(l) * math.cos(ob) - math.tan(b) * math.sin(ob), math.cos(l)); dec = math.asin(math.sin(b) * math.cos(ob) + math.cos(b) * math.sin(ob) * math.sin(l)); return ra, dec, lon, Ls
def altaz(day, hour, which):      # hour: local sun time, may run past 24
    jd = day + hour / 24 - LON / 360; ra, dec, lon, Ls = body(jd, which); rs = body(jd, "sun")[0]; H = R((hour - 12) * 15) + rs - ra
    a = math.asin(math.sin(LAT) * math.sin(dec) + math.cos(LAT) * math.cos(dec) * math.cos(H)); z = D(math.atan2(-math.cos(dec) * math.sin(H), math.sin(dec) * math.cos(LAT) - math.cos(dec) * math.sin(LAT) * math.cos(H))) % 360; return round(D(a) - (.95 * math.cos(a) if which == "moon" else 0), 1), round(z), round((1 - math.cos(R(lon - Ls))) / 2, 2)
def cross(day, h0, h1, which, level=-.8):
    t = h0
    while t < h1:
        a, b = altaz(day, t, which)[0], altaz(day, t + 1 / 30, which)[0]
        if (a - level) * (b - level) <= 0: yield f"{'up' if b > a else 'down'} {int(t) % 24}:{int(t % 1 * 60):02d}"
        t += 1 / 30
SUKKOS, AV9 = tishrei(3822, 18), av(3830, 9)
if __name__ == "__main__":
    for n, d in (("18 Tishrei 3822, the fourth day of Sukkos", SUKKOS), ("9 Av 3830", AV9), ("10 Av", AV9 + 1)): print(f"{n}: {week(d)}, {'%d.%d.%d' % julian(d)} (Julian)", "| sun", *cross(d, 3, 21, "sun"), "| moon", *cross(d, 12, 36, "moon", 0))
    for n, d, h in (("1 oven", SUKKOS, 5.2), ("1 roof, first sun", SUKKOS, 6.2), ("2 street", SUKKOS, 8), ("3 half a loaf", SUKKOS, 8.4), ("4 wheat", SUKKOS, 18.6), ("4 roof", SUKKOS, 20), ("4 two trumpets", SUKKOS, 28.8), ("5 the line", AV9 - 5, 7.5), ("6 street, toward evening", AV9 - 4, 17), ("7 Elazar", AV9 - 4, 22), ("8 cellar", AV9 - 3, 23), ("9 the wall", AV9, 19.4), ("9 the roof", AV9, 22.5), ("10 the cellar", AV9, 26.5), ("10 the hollow", AV9, 27.2), ("10 field, dark", AV9, 28.2), ("10 field, sun", AV9, 29.35)):
        s, m = altaz(d, h, "sun"), altaz(d, h, "moon"); print(f"{n:26} {int(h) % 24:2}:{int(h % 1 * 60):02d}  sun {s[0]:6} az {s[1]:3} | moon {m[0]:6} az {m[1]:3}, {m[2]:.0%} lit")
