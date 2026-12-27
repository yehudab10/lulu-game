#!/usr/bin/env python3
"""The moon from low up (3d/js/features/space/moon/far-moon.js): our own ground, made of craters, and the light of one low sun on it, baked.

    python3 scripts/space/moon-far.py [--quick] [--out 3d/assets/space]     -> moon-far-light.webp (2 sizes), moon-far-high.webp (its heights), moon-far-grain.webp (small craters, tiles)

A strip of ground ahead of the ship, km: s along the way she flies, x to the right. The picture is a fan: narrow and fine near by, wide and coarse far off, so a dot of the picture is about a dot on the screen all the way to the horizon.
Nothing here is a real place. The numbers of FAN and SUN are read by far-data.js too: change one = change both (tests/moonflight checks it).
"""
import sys, os, json, numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image

R = 1737.0
FAN = dict(s0=16.0, s1=470.0, z0=64.0, w0=30.0, w1=300.0, k=150.0)
# where the sun is, seen from s = 100 km: degrees over the ground there, degrees to the right of straight ahead
SUN = dict(at=80.0, up=15.0, az=-112.0)
rng = np.random.default_rng(20)

def fan_s(v): F = FAN; K = np.log((F['s1'] - F['s0']) / F['z0'] + 1); return F['s0'] + F['z0'] * (np.exp(v * K) - 1)
def fan_v(s): F = FAN; K = np.log((F['s1'] - F['s0']) / F['z0'] + 1); return np.log(np.maximum(1e-6, (s - F['s0']) / F['z0'] + 1)) / K
def fan_w(s): F = FAN; return F['w0'] + F['w1'] * (1 - np.exp(-np.maximum(s, 0) / F['k']))

def sun_vec():
    a, u = np.radians(SUN['az']), np.radians(SUN['up']); return np.array([np.cos(u) * np.sin(a), np.sin(u), np.cos(u) * np.cos(a)])      # right, up, ahead, at s = at

def noise(x, y, f, seed, oct=5, gain=0.5):
    r = np.random.default_rng(seed); T = r.random((256, 256)); out = np.zeros_like(x); a = 1.0; t = 0
    for o in range(oct):
        u, v = x * f + o * 17.3, y * f + o * 9.1; i, j = np.floor(u).astype(int), np.floor(v).astype(int); p, q = u - i, v - j; p = p * p * p * (p * (p * 6 - 15) + 10); q = q * q * q * (q * (q * 6 - 15) + 10)
        h = lambda a_, b_: T[a_ & 255, b_ & 255]
        out += a * ((h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q - 0.5); t += a; a *= gain; f *= 2.03
    return out / t

def crater(d, D, age, peak=0.0, terr=0.0):
    """Height (km) of a bowl of width D at d = distance / radius. age 0 fresh .. 1 nearly gone."""
    r = d; simple = D < 14; dep = (0.20 * D if simple else 0.62 * D ** 0.58 * 0.95) * (1 - 0.80 * age); rim = (0.040 * D if simple else 0.16 * D ** 0.62) * (1 - 0.72 * age)
    soft = 0.05 + 0.20 * age
    # the bowl: a parabola in small ones, a flat floor and a stepped wall in big ones
    if simple: bowl = -(dep) * (1 - np.clip(r, 0, 1) ** 2.1)
    else:
        fl = 0.60 - 0.05 * age; w = np.clip((r - fl) / (1 - fl), 0, 1); wall = w * w * (3 - 2 * w); wall = wall + terr * (1 - age) * 0.055 * np.sin(w * np.pi * 5.0) * w * (1 - w) * 4; bowl = -dep * (1 - wall)
        bowl += peak * dep * 0.62 * np.exp(-(r / 0.115) ** 2) * (1 - age)
    up = rim * np.exp(-((np.abs(r - 1.0)) / (0.13 + soft * 0.9)) ** 1.6)
    out = rim * 0.55 * np.clip(r, 1, None) ** -3.2 * np.clip((2.6 - r) / 1.0, 0, 1)
    k = 1 / (1 + np.exp(-(r - 1.0) / (soft * 0.28 + 0.012)))
    return (bowl + rim * 0.0) * (1 - k) + up + out * k

def ground(S, X, quick=False):
    """Heights over the strip, km; albedo; made in the fan's own dots."""
    ny, nx = S.shape; H = 2.4 * noise(S, X, 1 / 150, 1, 5, 0.5) + 1.7 * noise(S, X, 1 / 34, 2, 4, 0.5) + 0.42 * noise(S, X, 1 / 8.5, 12, 3, 0.5)
    # old mountains in a bow across the far end: what stands on the edge when Earth comes up behind it
    m = np.exp(-(((S - 318 - 0.00055 * (X + 20) ** 2) / 26) ** 2)) + 0.55 * np.exp(-(((S - 236 + 0.0009 * (X + 90) ** 2) / 14) ** 2)); rg = np.clip(0.62 + 1.9 * noise(S, X, 1 / 30, 21, 5, 0.55), 0, 1.5); H = H + 4.6 * m * rg ** 1.6; A = 0.5 + 0.55 * noise(S, X, 1 / 120, 3, 4) + 0.25 * noise(S, X, 1 / 18, 4, 4)
    # a dark old sea, far off to the left: fewer craters in it, lower, smooth
    sea = 1 / (1 + np.exp(-(noise(S, X, 1 / 150, 8, 4) * 2.6 + 0.9 * np.exp(-(((S - 205) / 60) ** 2 + ((X + 95) / 85) ** 2)) - 0.62) * 9)); H = H * (1 - 0.75 * sea) - 1.0 * sea; A = A * (1 - 0.42 * sea)
    L = []
    def add(s, x, D, age, pk=0.0, te=0.0, ray=0.0): L.append((s, x, D, age, pk, te, ray))
    lo = 1.1 if quick else 0.9; D = lo; n = 0
    while D < 44:
        area = (FAN['s1'] + 60) * 2 * (FAN['w0'] + FAN['w1'] + 30); cnt = int((0.06 if D < 1.7 else 0.085 if D < 4 else 0.12 if D < 9 else 0.10) * area / (1.54 * D * D))
        for _ in range(cnt):
            d = D * 2 ** rng.random(); s = rng.uniform(-10, FAN['s1'] + 20); w = fan_w(np.array(s)) + d; x = rng.uniform(-1, 1) * (FAN['w0'] + FAN['w1'] + 30)
            if abs(x) > w: continue
            age = 1 - rng.random() ** 2.7 * (0.95 if d < 14 else 0.62); age = min(age, 0.97); L.append((s, x, d, age, 0.7 if d > 24 and rng.random() < 0.6 else 0.0, 0.7, 0.0)); n += 1
        D *= 2
    # the ones the picture is built on: a great old walled plain ahead on the right with a peak in it, a sharp young one by it, a chain on the left
    HERO = [(172, 52, 50, 0.12, 0.95, 1.0, 0.0), (96, -34, 21, 0.25, 0.5, 0.8, 0.0), (206, -30, 27, 0.5, 0.4, 0.6, 0.0), (122, 3, 7.5, 0.04, 0, 0, 0.9), (70, 21, 5.5, 0.12, 0, 0, 0.0), (250, 100, 38, 0.3, 0.5, 0.7, 0), (62, -8, 3.6, 0.05, 0, 0, 0.6)] + [(150 + i * 5.6, -50 - i * 3.4 + 1.4 * np.sin(i * 2.1), 5.2 - 0.35 * i, 0.25, 0, 0, 0) for i in range(7)]
    L.sort(key=lambda c: -c[2] * (0.75 + 0.5 * ((c[0] * 7.13 + c[1] * 3.7) % 1))); L = [c for c in L if not (c[2] > 9 and any(np.hypot(c[0] - h[0], c[1] - h[1]) < 0.5 * (h[2] + c[2]) * 1.02 for h in HERO))]
    big = [h for h in HERO if h[2] > 18]; small = [h for h in HERO if h[2] <= 18]; order = [c for c in L if c[2] > 18] + big + [c for c in L if 8 < c[2] <= 18] + small + [c for c in L if c[2] <= 8]
    vs = np.linspace(0, 1, ny); ss = fan_s(vs); ray = np.zeros_like(H)
    for s, x, Dm, age, pk, te, ry in order:
        q = Dm / 2; reach = q * 2.62; a, b = np.searchsorted(ss, [s - reach, s + reach]);
        if b <= a: continue
        a = max(0, a - 1); b = min(ny, b + 1); wmin = fan_w(ss[a:b]).min(); wmax = fan_w(ss[a:b]).max(); c0 = min((x - reach) / wmin, (x - reach) / wmax); c1 = max((x + reach) / wmin, (x + reach) / wmax); i0 = int(np.floor((c0 + 1) / 2 * (nx - 1))); i1 = int(np.ceil((c1 + 1) / 2 * (nx - 1))) + 1
        if i1 <= 0 or i0 >= nx: continue
        i0 = max(0, i0); i1 = min(nx, i1); dS = S[a:b, i0:i1] - s; dX = X[a:b, i0:i1] - x
        if dS.size == 0: continue
        inb = 1 - 0.8 * (sea[min(ny - 1, (a + b) // 2), min(nx - 1, (i0 + i1) // 2)] if Dm < 40 and ry == 0 else 0)
        if inb < 0.9 and rng.random() > inb: continue
        an = np.arctan2(dX, dS); wob = 1 + 0.045 * np.sin(an * 3 + s) + 0.03 * np.sin(an * 5 + x * 2) + (0.018 * np.sin(an * 11 + s * 3) if Dm > 12 else 0); d = np.hypot(dS, dX) / q / wob
        if Dm > 7:      # (a big one wipes out what was there)
            k = np.clip(1.05 - d, 0, 1); k = np.clip(k * 6, 0, 1) * (1 - 0.55 * age); base = (H[a:b, i0:i1] * k).sum() / max(1e-6, k.sum()) if k.sum() > 0 else 0; H[a:b, i0:i1] = H[a:b, i0:i1] * (1 - k) + (base * 0.8 + (H[a:b, i0:i1] - base) * 0.12) * k
        H[a:b, i0:i1] += crater(d, Dm, age, pk, te)
        if age < 0.30: ray[a:b, i0:i1] = np.maximum(ray[a:b, i0:i1], (0.30 - age) * 1.6 * np.exp(-np.clip(d - 0.7, 0, None) * 2.2))
        if ry: ray[a:b, i0:i1] = np.maximum(ray[a:b, i0:i1], ry * np.exp(-np.clip(d - 0.8, 0, None) * 1.3) * (0.55 + 0.45 * np.sin(an * 9 + 2 * np.sin(an * 4))))
    H += 0.05 * noise(S, X, 1 / 6.0, 11, 2, 0.5)
    return H, np.clip(A + 0.55 * ray, 0.15, 1.4), sea

def shade(H, S, X, A):
    """The sun's light on it, with the shadows the ground throws: soft at the edge, longer the farther they fall."""
    ny, nx = H.shape; sv = sun_vec(); th = (S - SUN['at']) / R; ph = X / R
    # the ground's own up, ahead and right at each dot, in the axes at s = at
    up = np.stack([np.sin(ph), np.cos(th) * np.cos(ph), np.sin(th) * np.cos(ph)], -1); ah = np.stack([np.zeros_like(th), -np.sin(th), np.cos(th)], -1); ri = np.cross(up, ah); ri /= np.linalg.norm(ri, axis=-1, keepdims=True); ah = np.cross(ri, up)
    su, sa, sr = (up @ sv), (ah @ sv), (ri @ sv); fl = np.hypot(sa, sr); tane = su / fl; da, dr = sa / fl, sr / fl
    vs = np.linspace(0, 1, ny); ss = fan_s(vs); wv = fan_w(ss)
    # slopes
    dHdv = np.gradient(H, axis=0); dHdu = np.gradient(H, axis=1); dsdv = np.gradient(ss)[:, None]; w = wv[:, None]; dw = np.gradient(wv)[:, None]; U = np.linspace(-1, 1, nx)[None, :]; dxdu = 2 * w / (nx - 1); Hx = dHdu / dxdu; Hs = (dHdv - Hx * U * dw) / dsdv
    n = 1 / np.sqrt(1 + Hx ** 2 + Hs ** 2); mu0 = np.clip((su - sa * Hs - sr * Hx) * n, 0, 1)
    vis = np.full(H.shape, 9.0); t = 0.35
    while t < 170:
        s2 = S + da * t; x2 = X + dr * t; v2 = fan_v(np.clip(s2, FAN['s0'], FAN['s1'])) * (ny - 1); u2 = (x2 / fan_w(np.clip(s2, FAN['s0'], FAN['s1'])) + 1) / 2 * (nx - 1); h2 = map_coordinates(H, [v2, u2], order=1, mode='nearest'); ray = H + t * tane + t * t / (2 * R); vis = np.minimum(vis, (ray - h2) / t); t *= 1.085
    k = 0.013; lit = np.clip(vis / k * 0.5 + 0.55, 0, 1); lit = lit * lit * (3 - 2 * lit)
    # dust throws the light back flat: a slope toward the sun isn't as bright as chalk would be
    I = A * lit * mu0; return I, lit, mu0

def grain(n=512, quick=False):
    """Small craters that tile: heights, and the same sun on them. Used at several sizes at once."""
    y, x = np.mgrid[0:n, 0:n] / n; H = np.zeros((n, n)); r2 = np.random.default_rng(5); D = 0.018
    L = []
    while D < 0.30:
        for _ in range(int(0.16 / (1.54 * D * D))): L.append((r2.random(), r2.random(), D * 2 ** r2.random(), 1 - r2.random() ** 1.8))
        D *= 2
    L.sort(key=lambda c: -c[2])
    for cy, cx, d, age in L:
        q = d / 2; dy = (y - cy + 0.5) % 1 - 0.5; dx = (x - cx + 0.5) % 1 - 0.5; m = (np.abs(dy) < q * 2.4) & (np.abs(dx) < q * 2.4); r = np.hypot(dy[m], dx[m]) / q; H[m] += crater(r, d * 10, min(age, 0.95)) / 10 * 0.8
    r3 = np.random.default_rng(9).random((n, n)); f = np.zeros((n, n))
    for sg, a in [(1.0, 0.0010), (2.5, 0.0022), (7, 0.005)]: g = gaussian_filter(r3, sg, mode='wrap'); f += (g - g.mean()) / g.std() * a
    H += f * 0.32; sv = sun_vec(); tane = np.tan(np.radians(24)); a = np.radians(SUN['az']); da, dr = np.cos(a), np.sin(a); e = 1 / n
    Hy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * e); Hx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * e); el = np.radians(24); I = np.clip((np.sin(el) - np.cos(el) * (da * Hy + dr * Hx)) / np.sqrt(1 + Hx ** 2 + Hy ** 2), 0, 1); vis = np.full((n, n), 9.0); t = 0.004
    while t < 0.5: h2 = map_coordinates(H, [(y + da * t) * n, (x + dr * t) * n], order=1, mode='grid-wrap'); vis = np.minimum(vis, (H + t * tane - h2) / t); t *= 1.12
    lit = np.clip(vis / 0.08 * 0.5 + 0.6, 0, 1); I = I * lit; I = I / I.mean() * 0.42; return np.clip(I, 0, 1), H

def main():
    quick = '--quick' in sys.argv; out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(os.path.dirname(__file__), '../../3d/assets/space'); os.makedirs(out, exist_ok=True)
    nx, ny = (1024, 1024) if quick else (3072, 3072); v = np.linspace(0, 1, ny); s = fan_s(v); U = np.linspace(-1, 1, nx); S = np.repeat(s[:, None], nx, 1); X = U[None, :] * fan_w(s)[:, None]
    H, A, sea = ground(S, X, quick); I, lit, mu0 = shade(H, S, X, A); print('heights', H.min(), H.max(), 'light', I.mean(), np.percentile(I, [1, 50, 99]))
    I = np.clip(I / np.percentile(I, 99.7), 0, 1); im = Image.fromarray((np.sqrt(I) * 255).astype(np.uint8)[::-1])          # (row 0 of the picture = the far end)
    for name, w, h, q in [('moon-far-light', 1088, 1152, 30), ('moon-far-light-1k', 640, 768, 26)]: f = os.path.join(out, name + '.webp'); im.resize((w, h), Image.LANCZOS).convert('RGB').save(f, quality=q, method=6); print(name, os.path.getsize(f))
    h0, h1 = float(H.min()), float(H.max()); hh = Image.fromarray(((H - h0) / (h1 - h0) * 255).astype(np.float32)[::-1], mode='F').resize((192, 256), Image.BOX); f = os.path.join(out, 'moon-far-high.webp'); Image.fromarray(np.clip(np.asarray(hh) + 0.5, 0, 255).astype(np.uint8)).convert('RGB').save(f, quality=82, method=6); print('high', os.path.getsize(f), 'km', round(h0, 3), round(h1, 3))
    G, _ = grain(256 if quick else 512); f = os.path.join(out, 'moon-far-grain.webp'); Image.fromarray((np.sqrt(G) * 255).astype(np.uint8)).resize((192, 192), Image.LANCZOS).convert('RGB').save(f, quality=50, method=6); print('grain', os.path.getsize(f), 'mean', G.mean())
main()
