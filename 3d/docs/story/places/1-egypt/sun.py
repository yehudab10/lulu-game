"""The sun and a full moon over the eastern Delta (30.8 N) on the 14th and 15th of a spring month. No year: the sun's declination is ASSUMED +6 deg (about two weeks after the equinox), the moon opposite it. True solar time (noon = the sun due south). python3 sun.py"""
import math
R, D = math.radians, math.degrees; LAT = R(30.8); SUN = 6.0
def altaz(dec, H):
    d, h = R(dec), R(H); a = math.asin(math.sin(LAT) * math.sin(d) + math.cos(LAT) * math.cos(d) * math.cos(h)); return D(a), D(math.atan2(-math.cos(d) * math.sin(h), math.sin(d) * math.cos(LAT) - math.cos(d) * math.sin(LAT) * math.cos(h))) % 360
sun = lambda t: altaz(SUN, (t - 12) * 15)
# the moon is full in the night of the 15th at midnight: it loses 12.2 deg a day against the sun
moon = lambda t, night=0: altaz(-SUN, (t - 24) * 15 - 12.2 * (night + (t - 24) / 24))      # t runs past 24; night -1 = the night before
if __name__ == "__main__":
    up = D(math.acos(-math.tan(LAT) * math.tan(R(SUN)))) / 15; print(f"sunrise {12-up:.2f}, sunset {12+up:.2f}")
    for n, t in (("1 before sunrise, 14th", 5.2), ("2 sunrise in the stubble", 6.1), ("2 half an hour later", 6.6), ("3 noon", 12), ("4 afternoon, drill", 14.5), ("4 neighbours", 16), ("5 the rope", 16.3), ("5 the door", 17.2), ("8 first light, 15th", 5.3), ("8 they stand and wait", 9), ("8 the road", 12)): print(f"{n:28} {t:5.2f}  sun alt {sun(t)[0]:5.1f} az {sun(t)[1]:4.0f}")
    for n, t, k in (("1 moon before sunrise, 14th", 29.2, -1), ("6 they stand", 19.5, 0), ("6 can't sleep", 22, 0), ("7 the knock", 23, 0), ("7 midnight", 24, 0), ("8 first light, 15th", 29.3, 0)): a = moon(t, k); print(f"{n:28} {t%24:5.2f}  moon alt {a[0]:5.1f} az {a[1]:4.0f}")
    for t in (6.5, 9, 12, 15, 16, 17, 17.5):
        a, z = sun(t); s = math.cos(R(z - 180)); print(t, "sun on the fronts:", "none" if s <= 0 else f"{D(math.asin(s*math.cos(R(a)))):.0f} deg to the wall; reaches {1.9/math.tan(R(a))*s:.1f} m into the front door" )
