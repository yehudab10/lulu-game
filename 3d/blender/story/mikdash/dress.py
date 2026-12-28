"""STONE AND LIGHT FOR HAR HABAYIS: reads the shapes of docs/story/places/2-jerusalem/mount.py (assets/story/mountwalk/shapes.glb), puts the front, the altar, the vine and the doors of study.py in their places, cuts everything fine enough to hold light, works the light out
(sky and one bounce of the sun by day; each of the four fires by itself by night) and packs it small.   python dress.py [day|night|both|far] [out dir]  -> mount_day.bin, mount_night.bin, read by js/features/story/look/mount.js
A piece = [name, detail, corners, triangles, scale, middle]; corners: place 3 x int16, normal 3 x int8, kind + seed 2 x uint8, uv 2 x int16 (1/50 m), light 4 x uint8 (square root)"""
import os, sys, json, struct, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(HERE + '/../../../..'); sys.path.insert(0, HERE)
import study as st
from study import A, MAT, M
from light import bake, bake_lamps, seen, eyes
SRC = ROOT + '/3d/assets/story/mountwalk/'; AM = .48; X, Z, Y = AM * .975, AM * .97, AM * 1.025; KOH, YIS, NAS, HEI = Y * 16, Y * 13.5, Y * 6, Y * 22
MAT.update(wall_big=16, tile=17, yard=18, home=19); ALB = {**st.ALB, 16: (.70, .60, .44), 17: (.50, .26, .15), 18: (.8, .5, .2), 19: (.6, .5, .36)}
KIND = dict(wall_big='wall_big', white='white', wave_a='white', wave_b='blue', wave_c='green', front='white', pave='pave', marble='pave', step='white', column='white', capital='white', cedar='cedar', tile='tile', gold='gold', copper='copper', wood='wood', dark='dark', fence='white', plaster='plaster', iron='iron', cloth='cloth')
# ---- read
def load():
    b = open(SRC + 'shapes.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; TY = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = TY[a['componentType']]; c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride', 0) or c * t().nbytes; r = np.stack([np.frombuffer(B, t, c, o + i * s) for i in range(a['count'])]) if s != c * t().nbytes else np.frombuffer(B, t, a['count'] * c, o).reshape(-1, c); r = r.astype(float)
        return r / np.iinfo(t).max if a.get('normalized') else r
    def rot(q, v): x, w = q[:3], q[3]; t = 2 * np.cross(np.broadcast_to(x, v.shape), v); return v + w * t + np.cross(np.broadcast_to(x, v.shape), t)
    out = []
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        p = j['meshes'][nd['mesh']]['primitives'][0]; at = p['attributes']; P, N, U, I = acc(at['POSITION']), acc(at['NORMAL']), acc(at['TEXCOORD_0']), acc(p['indices'])[:, 0].astype(int); ex = nd.get('extensions', {}).get('EXT_mesh_gpu_instancing'); nm = nd['name'].split('__'); mk = nd.get('scale', [1, 1, 1]); mt = nd.get('translation', [0, 0, 0]); mq = nd.get('rotation', [0, 0, 0, 1])
        if not ex: out.append((nm[0], nm[1], '', rot(np.array(mq), P * mk)[I] + mt, N[I], U[I])); continue
        a = ex['attributes']; T = acc(a['TRANSLATION']); R = acc(a['ROTATION']) if 'ROTATION' in a else np.tile([0, 0, 0, 1.], (len(T), 1)); S = acc(a['SCALE']) if 'SCALE' in a else np.ones((len(T), 3)); V = P * mk + mt
        for t, r, s in zip(T, R, S):
            Q = rot(r, V * s) + t; Nn = N[I]
            if nm[1] in ('column', 'capital'): c = Q[I] - t; c[:, 1] = 0; side = np.abs(N[I][:, 1]) < .75; Nn = np.where(side[:, None], c / (np.linalg.norm(c, axis=1)[:, None] + 1e-9) + [0, .0, 0], N[I]); 
            else: Nn = rot(r, N[I])
            out.append((nm[0], nm[1], nm[2], Q[I], Nn, U[I]))
    return out
def far(out):
    """THE HOUSE FROM AFAR: from the baker's roof and from the steps in the lane, southwest of it and below (farplace.json: a third of the size, a third as far). Only its back, its southern side and the walls round it, nobody up there.
    Four lights apart: the open sky, the rising sun, the lamps of the women's court behind it, and the fire. -> mount_far.bin"""
    st.FINE = 5.; toF = lambda P: P * [X / A, Y / A, Z / A] + [X * 73, KOH, 0]; L = []
    for place, mat, sh, V, N, U in load():
        if place in ('house', 'azarah') and (place, mat) != ('azarah', 'plaster') or place == 'women' and mat == 'white' or (place, mat) == ('court', 'white') and 0: L.append((V.reshape(-1, 3, 3), N.reshape(-1, 3, 3), U.reshape(-1, 3, 2), MAT['cedar' if mat == 'dark' else KIND.get(mat, 'white')], .31))
    m = st.build(True, 'front', (19, 41)); P, N, U, K, T = (np.concatenate(q) for q in (m.P, m.N, m.U, m.K, m.T)); P = toF(P); L.append((P[T], N[T], U[T], K[T[:, 0], 0].astype(int), K[T[:, 0], 1])); D = [[], [], [], []]
    for V, n, u, k, s in L:
        r = refine(np.concatenate([V], 1), n, u, lambda p: np.where(p[:, 1] > 20, 3.2, 6.)) if np.isscalar(k) else [V, n, u]; [D[i].append(q) for i, q in enumerate(r)]; D[3].append(np.stack([np.broadcast_to(k, len(r[0])), np.broadcast_to(s, len(r[0]))], 1))
    P, N, U, K = (np.concatenate(q) for q in D); N = N / (np.linalg.norm(N, axis=-1)[..., None] + 1e-9); fp = json.load(open(SRC + 'farplace.json')); E = []
    for w, eyes_ in ((fp['roof'], [(x, y, z) for x in (0, 3, 6, 9) for z in (-9, -5, -1) for y in (1.4, 1.9)]), (fp['steps'], [(x, y, z) for x in (38, 44.4, 48) for z in (-13, -5, 3) for y in (1.5, 3.)])):
        t = np.radians(w['turn']); d = (np.array(eyes_) - w['position']) / w['scale']; E.append(np.stack([d[:, 0] * np.cos(t) - d[:, 2] * np.sin(t), d[:, 1], d[:, 0] * np.sin(t) + d[:, 2] * np.cos(t)], 1))
    fl = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); fl *= np.sign((fl * N[:, 0]).sum(1))[:, None]; key = lambda P, N, U, K: np.concatenate([np.round(P.reshape(-1, 3) * 200), np.round(N.reshape(-1, 3) * 30), np.round(U.reshape(-1, 2) * 20), np.repeat(np.round(K * [1, 250]), 3, 0)], 1).astype(np.int64)
    see = eyes(P, fl, np.concatenate(E)) | ((P[:, :, 0].min(1) > 33.) & (P[:, :, 1].min(1) > 40) & (P[:, :, 2].mean(1) > 14)); full = [P, N, U, K]; _, f_, inv = np.unique(key(*full), axis=0, return_index=True, return_inverse=True); T = inv.reshape(-1, 3); Q, M_, W, C = P.reshape(-1, 3)[f_], N.reshape(-1, 3)[f_], U.reshape(-1, 2)[f_], np.repeat(K, 3, 0)[f_]; alb = np.array([ALB[int(i)] for i in range(20)])[C[T[:, 0], 0].astype(int)]
    # (the sun a little farther south than the town's own, so that the long side gets its share)
    at = json.load(open(SRC + 'mount.json'))['at']; sun = np.array([.885, .17, .43]); sky = bake(Q, M_, T, alb, sun, [0, 0, 0], [1, 1, 1], [1, 1, 1], 96)[:, 0]; ray = seen(Q, M_, T, sun, .08) * np.clip((M_ * sun).sum(1), 0, 1) + bake(Q, M_, T, alb, sun, [1, 1, 1], [0, 0, 0], [0, 0, 0], 48)[:, 0] * .6
    lamp = bake_lamps(Q, M_, T, alb, [[*np.add(at[f'at__flame{i}'], [0, .9, 0]), 1.9] for i in (1, 2, 3, 4)], 32).sum(1) * 900
    # where it burns: on the roof of the House, and between its walls and those of the court round it
    fires = [(-6, 57, 4, 5), (12, 58, -6, 6), (23, 59, 6, 5), (4, 48, 17, 4), (-14, 45, 12, 5), (-24, 21, 8, 6), (-6, 19, 25, 6), (16, 20, 26, 6), (38, 20, 25, 6), (52, 24, 10, 7)]; fire = bake_lamps(Q, M_, T, alb, fires, 32).sum(1) * 260
    T = T[see[:]] ; use = np.unique(T); re = np.zeros(len(Q), int); re[use] = np.arange(len(use)); T = re[T]; Q, M_, W, C = Q[use], M_[use], W[use], C[use]; q8 = lambda v: np.round(np.sqrt(np.clip(v, 0, 1)) * 255).astype(np.uint8); L8 = np.stack([q8(v[use]) for v in (sky, ray, lamp / 2.5, fire / 2.5)], 1); print('far: triangles', len(T), 'corners', len(Q), 'light', [round(float(v[use].mean()), 3) for v in (sky, ray, lamp, fire)])
    mid = (Q.max(0) + Q.min(0)) / 2; sc = (Q.max(0) - Q.min(0)).max() / 2; b = np.concatenate([np.round((Q - mid) / sc * 32767).astype('<i2'), np.zeros((len(Q), 1), '<i2')], 1).tobytes() + np.concatenate([np.round(M_ * 127).astype(np.int8).view(np.uint8), np.zeros((len(Q), 1), np.uint8)], 1).tobytes() + np.concatenate([C[:, :1].astype(np.uint8), np.round(C[:, 1:] * 255).astype(np.uint8), np.zeros((len(Q), 2), np.uint8)], 1).tobytes() + np.round(np.clip(W * 50, -32767, 32767)).astype('<i2').tobytes() + L8.tobytes() + T.astype('<u2').tobytes()
    assert len(Q) < 65536; h = json.dumps(dict(n=len(Q), t=len(T), scale=round(float(sc), 5), mid=[round(float(q), 4) for q in mid], fires=fires, at=at, place=fp)).encode(); h += b' ' * (-len(h) % 4); open(out + '/mount_far.bin', 'wb').write(struct.pack('<I', len(h)) + h + b); print(os.path.getsize(out + '/mount_far.bin') // 1024, 'KB')
def refine(V, N, U, step):
    """cut every edge longer than step(middle) in two, until none is left: neighbours agree, since the rule asks only the edge"""
    keep = [[], [], []]
    for _ in range(60):
        e = [np.linalg.norm(V[:, (i + 1) % 3] - V[:, i], axis=1) / step((V[:, (i + 1) % 3] + V[:, i]) / 2) for i in range(3)]; e = np.stack(e, 1); L = np.argmax(e, 1); big = e.max(1) > 1
        [k.append(q[~big]) for k, q in zip(keep, (V, N, U))]
        if not big.any(): break
        V, N, U, L = V[big], N[big], U[big], L[big]; r = np.arange(len(V)); out = []
        for Q in (V, N, U): a, b, c = Q[r, L], Q[r, (L + 1) % 3], Q[r, (L + 2) % 3]; m = (a + b) / 2; out.append(np.concatenate([np.stack([a, m, c], 1), np.stack([m, b, c], 1)]))
        V, N, U = out
    return [np.concatenate(k) for k in keep]
def main(when, out):
    night = when == 'night'; src = load(); soup, roofs = {}, []          # piece -> list of (V, N, U, kind, seed)
    zone = lambda V: 'near' if (np.abs(V[..., 2]).max() < 45 and V[..., 0].min() > -30 and V[..., 0].max() < 150) else 'far'
    for place, mat, sh, V, N, U in src:
        V, N, U = (q.reshape(-1, 3, q.shape[1]) for q in (V, N, U))
        if place == 'city' and night: (roofs.append(V.reshape(-1, 3).max(0) * [0, 1, 0] + V.reshape(-1, 3).mean(0) * [1, 0, 1]) if sh == 'roof' and mat == 'wall_big' else None); place = 'pave_' if mat == 'pave' else 'city'
        if place == 'city' or (place == 'pave_' and not night) or (night and place == 'plates') or place == 'front' or (place, mat) in (('azarah', 'copper'), ('azarah', 'plaster')): continue
        if night and (place == 'passage' or (place == 'court' and sh != '' )): continue
        k = 'cedar' if (place, mat) == ('house', 'dark') else 'goldplate' if (place, mat) in (('azarah', 'gold'), ('women', 'gold')) else KIND.get(mat, "yard")
        if (place, mat) == ('house', 'step'): U = np.stack([V[..., 2], V[..., 1] + V[..., 0]], -1)
        c = V.reshape(-1, 3).mean(0); name = place
        if place == 'pave_': name = 'city'; k = 'home'; U = np.stack([V[..., 0] + V[..., 2], V[..., 1] - V[..., 1].min() + (9 if mat == 'pave' else 0)], -1)
        if place == 'court':          # the great court in quarters, or nothing of it ever falls out of the picture
            big = np.abs(V).max() > 100 and sh == ''
            if big or sh: name = 'court'
        if place == 'lamps' and sh and not night: rung = np.linalg.norm(V.max(1) - V.min(1), axis=1) < .7 if mat == 'wood' else np.zeros(len(V), bool); soup.setdefault('lamps_far', []).append((V[~rung], N[~rung], U[~rung], MAT[k], .31))          # (from outside one sees only their tips over the wall: no rungs)
        soup.setdefault(name, []).append((V, N, U, MAT[k], float(abs(hash((mat, sh, int(c[0] * 3), int(c[2] * 3)))) % 97) / 97 if sh else .31))
    def own(m, name, f, seed=None):
        P, N, U, K, T = (np.concatenate(q) for q in (m.P, m.N, m.U, m.K, m.T)); P, N = f(P), N; soup.setdefault(name, []).append((P[T], N[T], U[T], K[T[:, 0], 0].astype(int), K[T[:, 0], 1]))
    st.FINE = 1.8; UF = FRONTX(src); toF = lambda P: P * [X / A, Y / A, Z / A] + [UF, KOH, 0]; own(st.build(True, 'front', (19, 41)), 'front', toF); own(st.vine(M(), A, 6 * A), 'vine', toF); st.SPARE = 4; own(st.vine(M(), A, 6 * A), 'vine_far', toF); st.SPARE = 1
    toA = lambda P: (P - [38 * A, 0, -3.5 * A]) * [X / A, Y / A, Z / A] + [X * 111, KOH, Z * 9]
    m = M(); st.altar(m, False, True); own(m, 'altar', toA); m = M(); st.altar(m, True, False); own(m, 'willows', toA); st.SPARE = 4; m = M(); st.altar(m, True, False); own(m, 'willows_far', toA); st.SPARE = 1
    AZE, AZT = GATE(src); m = M(); st.doors(m, 0, YIS, AZT - .15 - Z * 9.75, A, Z * 5, Y * 20, Z * 9.75); own(m, 'doors', lambda P: P); m = M(); m.quad((AZE - .5, YIS + Y * 20 - .02, -Z * 5), (AZT - AZE + .5, 0, 0), (0, 0, Z * 10), MAT['cedar'], .8); own(m, 'doors', lambda P: P)
    if night: import city; m, town_lamps = city.build(np.array(roofs)); own(m, 'city', lambda P: P)
    # ---- cut fine, near her way finer
    way = np.array([[12, 300], [12, 250], [16, 215], [16, 180], [60, 95], [165, 85], [160, 0], [130, 0], [72, 0], [36, 0]], float)
    def dist(p): d = np.full(len(p), 1e9); q = p[:, [0, 2]]; [np.minimum(d, np.linalg.norm(q - (a + np.clip(((q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)[:, None] * (b - a)), axis=1), out=d) for a, b in zip(way, way[1:])]; return d
    step = (lambda p: np.where((p[:, 0] > 70) & (p[:, 0] < 136) & (np.abs(p[:, 2]) < 34), np.where(p[:, 1] < 7, 2.6, 4.2), np.where((p[:, 0] > 28) & (p[:, 0] < 72) & (np.abs(p[:, 2]) < 34), 5., 18.))) if night else (lambda p: np.where((p[:, 0] > 26) & (p[:, 0] < 136) & (np.abs(p[:, 2]) < 34) & (p[:, 1] > .1), np.where((p[:, 0] < 36) & (p[:, 1] > 9) | (np.abs(p[:, 2]) > 31.9) & (p[:, 0] < 70) & (p[:, 1] > .2), 3.4, 6.5), np.clip(4.5 + .16 * np.maximum(dist(p) - 6, 0), 4.5, 22.)))
    fine = ('city', 'vine', 'willows', 'vine_far', 'willows_far', 'doors', 'altar', 'front'); P, N, U, K, piece = [], [], [], [], []; names = []
    for name, L in soup.items():
        for V, n, u, k, s in L:
            if name == 'women' and k == MAT['white'] and len(V):          # (the twelve steps all round are twelve slabs lying on one another: of each only a strip is seen)
                big = np.linalg.norm(V.max(1) - V.min(1), axis=1) > 60; up = big & (n[:, 0, 1] > .9); m = M()
                for y in np.unique(V[up][:, 0, 1].round(3)): q = V[up & (np.abs(V[:, 0, 1] - y) < .002)].reshape(-1, 3); x0, z0, x1, z1 = q[:, 0].min(), q[:, 2].min(), q[:, 0].max(), q[:, 2].max(); w = .3; F1 = st.FINE; st.FINE = 1; [m.quad(o, a_, b_, k, 11., (o[0] + o[2], 0), .31) for o, a_, b_ in (((x0, y, z1), (x1 - x0, 0, 0), (0, 0, -w)), ((x0, y, z0 + w), (x1 - x0, 0, 0), (0, 0, -w)), ((x0, y, z1), (w, 0, 0), (0, 0, z0 - z1)), ((x1 - w, y, z1), (w, 0, 0), (0, 0, z0 - z1)))]; st.FINE = F1
                if up.any(): P_, N_, U_, T_ = (np.concatenate(q) for q in (m.P, m.N, m.U, m.T)); r_ = refine(V[big & ~up], n[big & ~up], u[big & ~up], lambda p: np.full(len(p), 11.)); V, n, u = V[~big], n[~big], u[~big]; [Q.append(q) for Q, q in ((P, np.concatenate([P_[T_], r_[0]])), (N, np.concatenate([N_[T_], r_[1]])), (U, np.concatenate([U_[T_], r_[2]])))]; nn_ = len(P[-1]); K.append(np.tile([k, .31], (nn_, 1))); piece.append(np.array(['rim'] * nn_, dtype=object))
            if name not in fine and len(V): c0 = len(V); small = np.linalg.norm(V.max(1) - V.min(1), axis=1).max() < 1.2 or (0 < s < 1 and s != .31); far_ = (np.abs(V[:, :, 2]).min(1) > 33.2) & (np.linalg.norm(V.max(1) - V.min(1), axis=1) < 9) if name == 'women' and k == MAT['white'] and V[:, :, 1].max() < 7 else np.zeros(len(V), bool); one = refine(V[~far_], n[~far_], u[~far_], step) if not small else (V, n, u); V, n, u = one if small or not far_.any() else [np.concatenate([a_, b_[far_]]) for a_, b_ in zip(one, (V, n, u))]          # (the stairs outside, at the side gates, stay as they are)
            k = np.broadcast_to(k, len(V)); s = np.broadcast_to(s, len(V)); c = V.mean(1)
            sub = np.array([name] * len(V), dtype=object)
            if name == 'court': sub = np.array(['court_' + ('e' if x > 95 else 'w' if x < -50 else 'm') + ('h' if z > 172 else 's' if z > 60 else 'n' if z < -60 else 'm') for x, z in zip(c[:, 0], c[:, 2])], dtype=object)
            elif name == 'women': sub = np.array(['rim' if abs(z) > 33.2 or x > 134.6 or (x < 68 and abs(z) > 32) else 'women_' + ('w' if x < 100 else 'e') + ('s' if z > 0 else 'n') for x, z in zip(c[:, 0], c[:, 2])], dtype=object)
            elif name == 'azarah': sub = np.array(['rim' if abs(z) > 31.9 or x < -18.2 else name for x, y, z in c], dtype=object)
            elif name in ('passage', 'town'): sub = np.array([name + ('_a' if z > (200 if name == 'passage' else 249) else '_b') for z in c[:, 2]], dtype=object)
            P.append(V); N.append(n); U.append(u); K.append(np.stack([k, s], 1)); piece.append(sub)
    P, N, U, K, piece = (np.concatenate(q) for q in (P, N, U, K, piece)); N = N / (np.linalg.norm(N, axis=-1)[..., None] + 1e-9)
    # ---- what nobody sees who walks there falls away
    Q = json.load(open(SRC + 'mount.json')); E = []; r = np.random.default_rng(2)
    for z in Q['zones']:
        if z.get('kind') == 'pyramid' and not night:          # (all round on its twelve steps, or treads are missing)
            for t in (.15, .5, .85, 1.):
                q, h = z['run'] * (1 - t), z['y0'] + (z['y'] - z['y0']) * t; X0, X1, Z0, Z1 = z['x0'] - q, z['x1'] + q, z['z0'] - q, z['z1'] + q; E += [[X1, h, v] for v in np.arange(Z0, Z1, 4.)] + [[u, h, w] for u in np.arange(X0, X1, 7.) for w in (Z0, Z1)] + [[X0, h, v] for v in np.arange(Z0, Z1, 9.)]
        if z.get('kind') == 'round': E += [[z['x'] + q * np.cos(a), z['y0'] + (z['y'] - z['y0']) * (1 - max(0, q - z['r0']) / (z['r1'] - z['r0'])), q * np.sin(a)] for q in (1.5, 4, 6) for a in (-1.2, -.4, .4, 1.2)]; continue
        if night and not (z['id'].startswith(('women', 'gateway', 'way', 'gallery', 'broad', 'before'))): continue
        w, d = z['x1'] - z['x0'], z['z1'] - z['z0']; n = int(np.clip(w * d / 160, 6, 130)); x, y = z['x0'] + w * r.random(n), z['z0'] + d * r.random(n); f = 0 * x if 'y1' not in z else (x - z['x0']) / w if z.get('axis') == 'x' else (y - z['z0']) / d; h = z['y'] + (z.get('y1', z['y']) - z['y']) * f if z.get('kind') != 'pyramid' else np.where((np.abs(y) > z['z1']) | (x < z['x0']) | (x > z['x1']), z['y0'], z['y']); E += list(np.stack([x, h, y], 1))
    E = np.array([e for e in E]); E = np.concatenate([E + [0, 1.2, 0], E[::3] + [0, 1.9, 0], [c['from'] for c in Q['cams'] if c['night'] == night], [c['up']['from'] for c in Q['cams'] if c['night'] == night]] + ([[[NSE - 1., NAS + Y * 10 + h, z] for h in (1.1, 1.6) for z in np.arange(-12, 13, 3.)], [[x, NAS + Y * 10 + 1.3, s * 29.5] for s in (1, -1) for x in np.arange(92, 116, 4.)]] if night else [])); fl = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); fl *= np.sign((fl * N[:, 0]).sum(1))[:, None]; thin = np.isin(piece, ('vine', 'willows', 'vine_far', 'willows_far', 'lamps', 'lamps_far')); see = eyes(P, fl, E) | thin
    for _ in range(2):          # (a few places to stand are a few: what touches seen stone with two corners, in the same plane, stays too, or there'd be holes)
        k3 = np.concatenate([np.round(P.reshape(-1, 3) * 50), np.repeat(np.round(fl / (np.linalg.norm(fl, axis=1)[:, None] + 1e-9) * 10), 3, 0)], 1).astype(np.int64); _, vi = np.unique(k3, axis=0, return_inverse=True); vi = vi.reshape(-1, 3); hit = np.zeros(vi.max() + 1, bool); hit[vi[see].ravel()] = True; see = see | (hit[vi].sum(1) >= 2)
    print(len(E), 'eyes, of', len(P), 'triangles seen', int(see.sum()), flush=True); P, N, U, K, piece = (q[see] for q in (P, N, U, K, piece))
    # ---- one corner for every place + way it looks + picture + kind
    key = np.concatenate([np.round(P.reshape(-1, 3) * 500), np.round(N.reshape(-1, 3) * 40), np.round(U.reshape(-1, 2) * 50), np.repeat(np.round(K * [1, 250]), 3, 0)], 1).astype(np.int64); order = list(dict.fromkeys(piece)); pid = np.array([order.index(q) for q in piece]); key = np.concatenate([key, np.repeat(pid, 3)[:, None]], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); T = inv.reshape(-1, 3); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; P1, N1, U1, K1, G1 = P.reshape(-1, 3)[first], N.reshape(-1, 3)[first], U.reshape(-1, 2)[first], np.repeat(K, 3, 0)[first], np.repeat(pid, 3)[first]
    alb = np.array([ALB[int(i)] for i in range(20)])[K1[T[:, 0], 0].astype(int)]; print(when, 'triangles', len(T), 'corners', len(P1), {n: int((G1[T[:, 0]] == i).sum()) for i, n in enumerate(order)}, flush=True); rays = int(os.environ.get('RAYS', 64)); at = json.load(open(SRC + 'mount.json'))['at']
    if night: lamps = [[*np.add(at[f'at__flame{i}'], [0, .9, 0]), 1.9] for i in (1, 2, 3, 4)]; L = bake_lamps(P1, N1, T, alb, lamps, rays) * 400; far_ = P1[:, 0] < 68; L[far_] = bake_lamps(P1, N1, T, alb, [[*l[:3], 6.5] for l in lamps], rays, only=far_)[far_] * 2000; h_ = np.isin(K1[:, 0], (MAT['home'], MAT['willow'], MAT['wood'])) & (P1[:, 2] > 110); L[h_] = 0; L[h_, 0] = city.light(P1[h_], N1[h_], town_lamps); top = 6.; sun = dict(dir=st.SUN, color=[0, 0, 0], up=[.010, .018, .050], low=[.026, .036, .075])          # (the House over the wall five times as bright as the lamps alone would make it: there were lamps enough in its court, and it is what one looks at)
    else:
        lamps = [[x, s['y'] + 3.1, s['z'] - 3.5, .25] for s in Q['solids'] if s['id'].startswith('pass_pillar') for x in (4.6, 19.4)]; sun = dict(dir=st.SUN, color=[3.9, 3.05, 2.05], up=[.12, .25, .62], low=[.66, .74, .84]); L = bake(P1, N1, T, alb, sun['dir'], sun['color'], sun['up'], sun['low'], rays); inn = (P1[:, 1] < -.5) & (P1[:, 2] > 184) & (P1[:, 2] < 250) & (P1[:, 0] > 2) & (P1[:, 0] < 22)
        if inn.any(): q = bake_lamps(P1, N1, T, alb, lamps, 16); z = P1[inn, 2]; L[inn] *= np.where(z < 203, .30 + .70 * np.clip((203 - z) / 18, 0, 1) ** 1.5, .025 + .28 * np.exp(-(z - 203) / 6) + .5 * np.exp(-np.maximum(247 - z, 0) / 3.5))[:, None]; L[inn] += (q[inn].sum(1)[:, None]) * [3.6, 1.55, .42]          # (daylight comes only from both ends)
        L = np.concatenate([L, seen(P1, N1, T, sun['dir'])[:, None]], 1); top = 3.
    q8 = lambda v: np.round(np.sqrt(np.clip(v, 0, 1)) * 255).astype(np.uint8); L8 = q8(L / top); L8 = L8 if night else np.concatenate([L8[:, :3], np.round(L[:, 3:] * 255).astype(np.uint8)], 1)
    head, blob = [], []; o = 0
    for i, n in enumerate(order):
        t = T[G1[T[:, 0]] == i]; ids = np.unique(t); back = np.zeros(len(P1), int); back[ids] = np.arange(len(ids)); p = P1[ids]; mid = (p.max(0) + p.min(0)) / 2; sc = max((p.max(0) - p.min(0)).max() / 2, 1e-3); uo = np.round(U1[ids].mean(0) / 1) * 0
        # triangles in the order of their corners, so that the phone's small memory for corners is used well
        big = len(ids) > 65535; b = [np.round((p - mid) / sc * 32767).astype('<i2'), np.zeros((len(ids), 1), '<i2')]; pos = np.concatenate(b, 1).tobytes(); nk = np.concatenate([np.round(N1[ids] * 127).astype(np.int8).view(np.uint8), np.zeros((len(ids), 1), np.uint8)], 1).tobytes(); kk = np.concatenate([K1[ids, :1].astype(np.uint8), np.round(K1[ids, 1:] * 255).astype(np.uint8), np.zeros((len(ids), 2), np.uint8)], 1).tobytes(); uv = np.round(np.clip(U1[ids] * 50, -32767, 32767)).astype('<i2').tobytes(); ix = back[t].astype('<u4' if big else '<u2').tobytes(); ix += b'\0' * (-len(ix) % 4); d = pos + nk + kk + uv + L8[ids].tobytes() + ix; r = np.linalg.norm(p - mid, axis=1).max(); head.append(dict(name=n, n=len(ids), t=len(t), o=o, big=int(big), scale=round(sc, 5), mid=[round(float(q), 4) for q in mid], r=round(float(r), 2), box=[[round(float(q), 2) for q in p.min(0)], [round(float(q), 2) for q in p.max(0)]])); blob.append(d); o += len(d)
    h = json.dumps(dict(pieces=head, sun=sun, top=top, lamps=lamps, bowls=Q.get('ladder', {}).get('bowls') if night else None, at=at, front=[UF, KOH, 0, X / A, Y / A, Z / A], gate=[AZE, AZT], night=night)).encode(); h += b' ' * (-len(h) % 4); f = f'{out}/mount_{when}.bin'; open(f, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(blob)); print(f, os.path.getsize(f) // 1024, 'KB')
NSE = 132.91          # the women's court ends there
FRONTX = lambda src: X * 73          # the outer face of the Ulam: 22 amos before the altar (mount_parts.py: UF)
GATE = lambda src: (69.73, 72.06)          # Nikanor's wall, inside and outside (AZE)
if __name__ == '__main__': t = __import__('time').time(); [far(sys.argv[2] if len(sys.argv) > 2 else SRC)] if sys.argv[1:2] == ['far'] else [main(w, sys.argv[2] if len(sys.argv) > 2 else SRC) for w in ([sys.argv[1]] if len(sys.argv) > 1 and sys.argv[1] != 'both' else ['day', 'night'])]; print(round(__import__('time').time() - t, 1), 's')
