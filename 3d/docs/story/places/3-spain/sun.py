"""Where the sun and the moon stood over Segovia (40.95 N) on the story's days. Julian dates of 1492, true solar time (what a sundial showed).
Low-precision formulas (sun ~0.02 deg, moon ~1 deg): good enough to light a scene, not to publish."""
import math
R = math.radians; D = math.degrees; LAT, LON = 40.95, -4.13
def jd(y, m, d, h):                       # Julian calendar -> Julian day; h = UT hours
    if m < 3: y, m = y - 1, m + 12
    return int(365.25 * (y + 4716)) + int(30.6001 * (m + 1)) + d + h / 24 - 1524.5
def eq(lam, bet, T):
    e = R(23.439 - .013 * T); l, b = R(lam), R(bet)
    return math.atan2(math.sin(l) * math.cos(e) - math.tan(b) * math.sin(e), math.cos(l)), math.asin(math.sin(b) * math.cos(e) + math.cos(b) * math.sin(e) * math.sin(l))
def sun(J):
    n = J - 2451545; T = n / 36525; g = R(357.528 + .9856003 * n); return (280.46 + .9856474 * n + 1.915 * math.sin(g) + .02 * math.sin(2 * g)) % 360, 0, T
def moon(J):
    T = (J - 2451545) / 36525; s = lambda a, b: math.sin(R(a + b * T))
    lam = 218.32 + 481267.881 * T + 6.29 * s(135, 477198.87) - 1.27 * s(259.3, -413335.36) + .66 * s(235.7, 890534.22) + .21 * s(269.9, 954397.74) - .19 * s(357.5, 35999.05) - .11 * s(186.5, 966404.03)
    return lam % 360, 5.13 * s(93.3, 483202.02) + .28 * s(228.2, 960400.89) - .28 * s(318.3, 6003.15) - .17 * s(217.6, -407332.21), T
def altaz(body, J):
    ra, de = eq(*body(J)); th = R((280.46062 + 360.98564737 * (J - 2451545) + LON) % 360); H = th - ra; p = R(LAT)
    alt = math.asin(math.sin(p) * math.sin(de) + math.cos(p) * math.cos(de) * math.cos(H)); az = math.atan2(-math.cos(de) * math.sin(H), math.sin(de) * math.cos(p) - math.cos(de) * math.sin(p) * math.cos(H)); return D(alt), D(az) % 360
def at(m, d, h):
    """h = sundial hours"""
    J = jd(1492, m, d, h - LON / 15)
    for _ in range(3):
        ra, _d = eq(*sun(J)); th = R((280.46062 + 360.98564737 * (J - 2451545) + LON) % 360); H = (D(th - ra) / 15 + 12) % 24; J += ((h % 24 - H + 12) % 24 - 12) / 24
    s, mo = altaz(sun, J), altaz(moon, J); e = (moon(J)[0] - sun(J)[0]) % 360
    return dict(sun=s, moon=mo, lit=(1 - math.cos(R(e))) / 2, age=e / 12.19)
if __name__ == "__main__":
    for n, m, d, h in (("1 May, morning", 5, 1, 9.5), ("1 May, gate shut", 5, 1, 19), ("mid-May night (15th)", 5, 15, 22.5), ("23 June, noon walk", 6, 23, 11), ("23 June, San Juan's fires", 6, 23, 20), ("10 July, market", 7, 10, 10), ("29 July, packing", 7, 29, 16), ("30 July, night", 7, 30, 22.5), ("31 July, evening", 7, 31, 18.3), ("1 August, day", 8, 1, 11), ("3 August, dark", 8, 3, 21), ("4 August, night", 8, 4, 21.5), ("5 August, first light", 8, 5, 4.6), ("10 August, afternoon", 8, 10, 15), ("mid-August, the border", 8, 16, 9)):
        a = at(m, d, h); print(f"{n:26} {h:5}h  sun alt {a['sun'][0]:5.1f} az {a['sun'][1]:5.0f} | moon alt {a['moon'][0]:5.1f} az {a['moon'][1]:5.0f} lit {a['lit']:.0%} age {a['age']:.1f} d")
    for m, d in ((5, 1), (6, 23), (7, 29), (8, 3)):
        up = [h / 20 for h in range(0, 480) if at(m, d, h / 20)["sun"][0] > -.6]; win = [h / 20 for h in range(80, 400) if at(m, d, h / 20)["sun"][0] > 2 and 100 < at(m, d, h / 20)["sun"][1] < 260]
        mo = [h / 20 for h in range(240, 720) if at(m, d, h / 20)["moon"][0] > 0]; print(m, d, "sunrise %.2f sunset %.2f; sun comes in a south window %.2f to %.2f; moon up %.1f .. %.1f" % (up[0], up[-1], win[0], win[-1], mo[0], mo[-1]))
