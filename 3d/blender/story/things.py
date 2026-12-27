"""Things for hands: python things.py <out dir>   → things.things (one file, each thing its own piece of it). Metres; the origin is where a hand holds it, up = up."""
import sys, os, json, struct, numpy as np, world as W, cloth as C
from sdf import *
import wear, body
def fromsdf(S, f, lo, hi, step, scale, tile, tint, at=(0, 0, 0), ratio=1.0, R=None):
    import person; X, T = C.solid(f, lo, hi, step); X, T = person.decimated(X, T, ratio) if ratio < 1 else (X, T); T = T[np.unique(np.sort(T, 1), axis=0, return_index=True)[1]]; X = X @ (R if R is not None else np.eye(3)).T * scale + np.array(at); S.mesh(X, T.tolist(), tile, tint, rough=0, smooth=True)
def shoe(S):
    """Luna's: new red-brown calf, cork in the sole"""
    f = lambda p: smin(ell(p, (0, 2.6, 4.2), (3.6, 2.7, 6.0)), ell(p, (0, 3.2, -4.6), (3.0, 3.6, 4.2)), 3.0); g = lambda p: smax(smax(smax(f(p), -(p[:, 1] - .9), .5), -(f(p) + .34), .15) if 0 else smax(f(p), -(p[:, 1] - .9), .5), -ell(p, (0, 6.4, -3.6), (2.35, 3.9, 4.6)), .35); s = lambda p: smax(f(p * v(.97, 1, .97) + v(0, .0, 0)), np.abs(p[:, 1] - .45) - .5, .15)
    fromsdf(S, g, (-5, -1, -10), (5, 8, 12), .35, .0082, 'plaster', '#7d4a33', (0, -.03, 0), .22); fromsdf(S, s, (-5, -1, -10), (5, 2, 12), .35, .0082, 'clay', '#d8ad7c', (0, -.03, 0), .12)
def boot(S):
    """a boot on its way: the sole is sewn half round, the shaft still stands open. For close up (the way in)"""
    foot = lambda p: smin(ell(p, (0, 2.7, 4.6), (3.55, 2.75, 6.6)), ell(p, (0, 3.6, -4.8), (3.0, 4.0, 4.1)), 3.2); leg = lambda p: smax(cap(p, (0, 4., -4.6), (0, 14., -5.4), 3.2, 3.5), p[:, 1] - 10.2 - .25 * p[:, 2] * .3, .3); out = lambda p: smin(foot(p), leg(p), 1.6); ins = lambda p: smin(foot(p) + .32, smin(cap(p, (0, 4., -4.6), (0, 17., -5.6), 2.85, 3.2), ell(p, (0, 3.7, -4.7), (2.45, 3.4, 3.4)), .4), .4)
    slit = lambda p: np.maximum(p[:, 2] + .2, _slit(p)); _slit = lambda p: smax(np.abs(p[:, 0]) - .16 - .16 * np.clip(p[:, 1] - 5.2, 0, 6) * .5, smax(5.0 - p[:, 1], -p[:, 2] - 4.6, .1), .1); up = lambda p: smax(smax(smax(out(p), -(p[:, 1] - .95), .4), -ins(p), .12), -slit(p), .10)
    ol = lambda p: np.hypot(p[:, 0] / 3.75, (p[:, 2] - np.clip(p[:, 2], -4.9, 5.0)) / np.where(p[:, 2] > 0, 6.4, 4.1)) - np.interp(p[:, 2], [-9, -4.9, 0, 5, 12], [1., .92, .80, 1.02, 1.]); sole = lambda p: smax(ol(p) * 3.4, np.abs(p[:, 1] - .45) - .46, .14)
    box_ = ((-5, -1, -10), (5, 11.5, 12.5)); fromsdf(S, up, *box_, .24, .0105, 'plaster', '#7a4a34', (0, -.04, 0), .15); fromsdf(S, sole, (-5, -1, -10), (5, 2, 12.5), .24, .0105, 'clay', '#b98e62', (0, -.04, 0), .10)
    for i, a in enumerate(np.linspace(-1.9, 1.75, 25)):                                          # the stitches along the welt, as far as he's got
        d = np.array([np.sin(a), 0, np.cos(a)]); q = np.linspace(2, 13, 220); P = np.stack([d[0] * q, 0 * q + .95, 1.0 + d[2] * q], -1).astype(np.float32); r = q[np.argmax(ol(P) > -.045)]; c = np.array([d[0] * r, 1.0, 1.0 + d[2] * r]) * .0105 + [0, -.04, 0]; S.cyl(tuple(c), .00072, .0062, 'straw', '#d9c7a0', n=6, turn=(90, float(np.degrees(a)) + 90 + (-1) ** i * 3, 0))
def hammer(S): S.cyl((0, .05, 0), .011, .24, 'wood', '#7a5434', n=8); S.lathe((0, .17, 0), [(.0, -.035), (.019, -.033), (.017, .0), (.012, .02), (.009, .045), (0, .046)], 'iron', '#a29d96', n=10, turn=(90, 0, 0))
def awl(S): S.lathe((0, -.03, 0), [(.0, -.03), (.012, -.028), (.015, -.01), (.010, .02), (.006, .034), (0, .035)], 'wood', '#6b3f26', n=9); S.cyl((0, .035, 0), .0022, .07, 'iron', '#c2beb8', r2=.0006, n=5)
def candil(S): S.lathe((0, -.02, 0), [(.018, 0), (.050, .012), (.062, .034), (.054, .034), (.0, .012)], 'iron', '#7a6d60', n=14); S.box((0, .05, -.052), (.010, .13, .006), 'iron', '#6d655e', bevel=0); S.box((0, .112, -.030), (.008, .006, .05), 'iron', '#6d655e', bevel=0); S.lathe((0, .012, .052), [(.004, 0), (.004, .012), (0, .013)], 'straw', '#33291f', n=5)
def jug(S): S.lathe((0, -.16, 0), [(.055, 0), (.10, .07), (.115, .14), (.095, .22), (.045, .27), (.040, .30), (.055, .325), (.046, .325), (.034, .29), (.036, .25), (0, .2)], 'clay', '#d9cdb6', n=16); [S.cyl((0, .10 + .035 * np.sin(a), -.085 - .035 * np.cos(a)), .009, .035, 'clay', '#cdbfa6', n=6, turn=(90 - np.degrees(a), 0, 0)) for a in (-1.1, -.4, .3, 1.0)]
def basket(S):
    for i in range(9): r = .135 + .055 * np.sin(i / 8 * 1.6); S.lathe((0, -.12 + i * .021, 0), [(r - .010, 0), (r + .004, .004), (r + .006, .012), (r + .002, .021), (r - .012, .02)], 'straw', '#c9a873' if i % 2 else '#b89560', n=22, rough=.004)
    S.cyl((0, -.118, 0), .135, .01, 'straw', '#a98754', n=18); n = 13; a = np.linspace(0, np.pi, n); P = np.stack([np.cos(a) * .185, .06 + np.sin(a) * .17, 0 * a], -1)
    for p, q in zip(P[:-1], P[1:]): m = (p + q) / 2; d = q - p; S.cyl(tuple(m), .010, np.linalg.norm(d) * 1.15, 'straw', '#b08c58', n=6, turn=(0, 0, np.degrees(np.arctan2(-d[0], d[1]))))
def bundle(S):
    f = lambda p: smin(ell(p, (0, 0, 0), (17, 12, 15)) + .7 * np.sin(p[:, 0] * .35 + p[:, 1] * .22) * np.cos(p[:, 2] * .33) + .45 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 9 + p[:, 1] * .15) * step(2, 11, p[:, 1]), smin(cap(p, (0, 11, 0), (3, 17, 1), 2.6, 1.5), cap(p, (0, 11, 0), (-5, 15.5, 3), 2.4, 1.2), 2), 5); fromsdf(S, f, (-20, -14, -18), (20, 20, 18), 1.0, .01, 'plaster', '#b3a68e', (0, -.02, 0), .25)
def spindle(S): S.cyl((0, 0, 0), .0045, .26, 'wood', '#a97e4f', r2=.0032, n=7); S.lathe((0, -.105, 0), [(.004, 0), (.015, .001), (.0172, .008), (.015, .016), (.004, .017)], 'stone', '#dcd3c0', n=16); S.lathe((0, -.085, 0), [(.005, 0), (.017, .02), (.020, .045), (.012, .075), (.004, .085)], 'straw', '#d9d2c2', n=12)
def wax(S): S.lathe((0, -.022, 0), [(0, 0), (.018, .006), (.024, .022), (.018, .039), (0, .044)], 'clay', '#2a2320', n=10)
def cloth(S):
    """a kitchen cloth, gathered in the hand that holds it"""
    n, m = 15, 14; X = []
    for j in range(m):
        v_ = j / (m - 1); w = .035 + .15 * v_ ** .7
        for i in range(n): u = i / (n - 1) - .5; X.append((u * w * 1.3 + .012 * np.sin(v_ * 5 + u * 3), .03 - .27 * v_ - .035 * abs(u) * v_ + .012 * np.sin(u * 14), (.010 + .032 * v_) * np.sin(u * 19 + 1.2 * np.sin(v_ * 3)) * (1 - .3 * v_)))
    T = [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]; S.mesh(np.array(X), T, 'plaster', '#cfc3aa', rough=0, smooth=True)
def sandals(S):
    """a pair of plaited reed, never worn, for an old man's foot, 25 cm: the sole edge bound, a strap between the toes and one round the heel. One is chewed: wet, darker, shorter"""
    for sd, (dx, dy, dz, ry, rx) in ((1, (.050, 0, 0, -5, 0)), (-1, (-.050, .004, .012, 7, 0))):
        t = np.linspace(-1, 1, 15); half = lambda z: np.interp(z, [-1, -.93, -.75, -.3, .2, .62, .86, .97, 1], [.0, .55, .80, .72, .86, 1.0, .82, .42, .0]) * .046; zz = np.concatenate([-np.cos(np.linspace(0, np.pi, 29))]); a, z = np.meshgrid(t, zz); toe = .010 * np.clip(z - .55, 0, 1) ** 2 * 4; X = np.stack([a * half(z) - sd * .006 * np.cos(z * 1.6), toe + .0022 * np.cos(z * 60) * (1 - np.abs(a)), z * .126], -1); c_, s_ = np.cos(np.radians(ry)), np.sin(np.radians(ry)); put = lambda P: np.stack([P[..., 0] * c_ + P[..., 2] * s_ + dx, P[..., 1] + dy, -P[..., 0] * s_ + P[..., 2] * c_ + dz], -1)
        import house; house.sheet(S, put(X), 'brick', '#fff2d0' if sd > 0 else '#f3e2ba', .009)
        def rope(Q, r, tint, k=16, n=5):
            Q = np.array(Q, float); from scipy.interpolate import CubicSpline; u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; P = put(CubicSpline(u, Q)(np.linspace(0, u[-1], k)))
            for i in range(k - 1): p, q = P[i], P[i + 1]; d = q - p; l = np.linalg.norm(d); S.cyl(tuple((p + q) / 2), r, l * 1.25, 'straw', tint, n=n, turn=(float(np.degrees(np.arccos(np.clip(d[1] / l, -1, 1)))), float(np.degrees(np.arctan2(d[0], d[2]))), 0))
        rim = [X[i, 14] for i in range(1, 28, 2)] + [X[i, 0] for i in range(27, 0, -2)]; rope([q + [0, -.003, 0] for q in rim + [rim[0]]], .0040, '#e0c48e', 44, 4); wet = sd < 0; tn = '#8a6a44' if wet else '#d8b27c'; hgt = .024 if wet else .034
        for s in (1, -1): rope([(sd * .012, .002, .080), (sd * .008 + s * .010, hgt * .80, .052), (s * .026, hgt, .010), (s * .037, .022, -.030), (s * .035, .000, -.044)], .0042, tn, 14)
        if not wet: rope([(.034, .014, -.032), (.038, .022, -.075), (.0, .030, -.112), (-.038, .022, -.075), (-.034, .014, -.032)], .0038, tn, 18)
        else: rope([(.034, .018, -.032), (.036, .030, -.070), (.020, .030, -.100), (.024, .012, -.128)], .0040, tn, 12); rope([(-.034, .018, -.032), (-.038, .014, -.055), (-.046, .003, -.066)], .0040, '#7b5d3a', 7)
def claylamp(S): S.lathe((0, -.02, 0), [(.018, 0), (.042, .006), (.052, .020), (.056, .030), (.050, .029), (.030, .014), (0, .011)], 'clay', '#c9a27c', n=16)
def pebble(S): S.lathe((0, -.004, 0), [(0, 0), (.009, .0008), (.0125, .004), (.0095, .0078), (0, .0086)], 'plaster', '#fff4dc', n=16)
EGYPT = ('sandals', 'claylamp', 'pebble')
ALL = dict(cloth=cloth, shoe=shoe, boot=boot, hammer=hammer, awl=awl, candil=candil, jug=jug, basket=basket, bundle=bundle, spindle=spindle, wax=wax, sandals=sandals, claylamp=claylamp, pebble=pebble)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); parts = []; meta = dict(tiles=W.TILES, things={})
    def put(A): o = sum(map(len, parts)); b = A.tobytes(); parts.append(b + b'\0' * (-len(b) % 4)); return [o, int(A.size), A.dtype.name]
    only = sys.argv[3:]                                                                  # (the boot has a file of its own: python things.py <wayin dir> boot.things boot; Egypt too: <things dir> egypt.things sandals claylamp pebble)
    for name, fn in ALL.items():
        if (only and name not in only) or (not only and name in ('boot',) + EGYPT): continue
        S = W.Set(2); fn(S); 
        for o in S.o: o['rough'] = min(o['rough'], .0015); o['bevel'] = min(o['bevel'], .002)
        S.gather(); a = np.concatenate([np.round(S.P.reshape(-1, 3) * 10000), np.round(S.N.reshape(-1, 3) * 127), np.repeat(S.K, 3)[:, None], np.round(np.clip(np.repeat(S.C, 3, 0), 0, 1) * 255)], 1).astype(np.int64); u, inv = np.unique(a, axis=0, return_inverse=True); p4 = np.zeros((len(u), 4), np.int16); p4[:, :3] = u[:, :3]; p4[:, 3] = u[:, 6]; n4 = np.zeros((len(u), 4), np.int8); n4[:, :3] = u[:, 3:6]; c4 = np.zeros((len(u), 4), np.uint8); c4[:, :3] = u[:, 7:10]; meta['things'][name] = dict(pos=put(p4), nrm=put(n4), col=put(c4), idx=put(inv.astype(np.uint16).ravel())); print(name, len(u), len(inv) // 3)
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); open(out + '/' + (sys.argv[2] if len(sys.argv) > 2 else 'things.things'), 'wb').write(b'LULU' + struct.pack('<I', len(h)) + h + b''.join(parts))
