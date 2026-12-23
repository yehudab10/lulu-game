"""MOTION: clips from the Mesh2Motion library (CC0 1.0 - see CREDITS.md) read straight from their .glb, retargeted onto the block's own
25-bone skeleton as WORLD rotations a frame (the game does the rest: any body's proportions, blends, feet) -> 3d/assets/artblock/moves.bin
    python moves.py <mesh2motion-app/static/assets/human> <out.bin>"""
import json, struct, sys, os, math
import numpy as np
BONES = ["pelvis", "spine1", "spine2", "chest", "neck", "head", "clavL", "armL", "foreL", "handL", "fingL", "clavR", "armR", "foreR", "handR", "fingR", "thighL", "calfL", "footL", "toeL", "thighR", "calfR", "footR", "toeR"]
PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 9, 3, 11, 12, 13, 14, 0, 16, 17, 18, 0, 20, 21, 22]
SRC = {"pelvis": "pelvis", "spine1": "spine_01", "spine2": "spine_02", "chest": "spine_03", "neck": "neck_01", "head": "head"}
for s, t in (("L", "_l"), ("R", "_r")): SRC.update({"clav" + s: "clavicle" + t, "arm" + s: "upperarm" + t, "fore" + s: "lowerarm" + t, "hand" + s: "hand" + t, "fing" + s: "middle_01" + t, "thigh" + s: "thigh" + t, "calf" + s: "calf" + t, "foot" + s: "foot" + t, "toe" + s: "ball" + t})
def qmul(a, b): ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0); return np.stack([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz], -1)
def qinv(a): return a * np.array([-1, -1, -1, 1.0])
def qrot(q, v): u = q[..., :3]; w = q[..., 3:]; t = 2 * np.cross(u, v); return v + w * t + np.cross(u, t)
def qfrom(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); q = np.append(np.cross(a, b), 1 + a @ b); return q / np.linalg.norm(q)
class Glb:
    def __init__(s, p):
        b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; s.j = json.loads(b[20:20 + n]); s.b = b[28 + n:]; s.names = [x.get("name", "") for x in s.j["nodes"]]; s.par = [-1] * len(s.names)
        for i, x in enumerate(s.j["nodes"]):
            for c in x.get("children", []): s.par[c] = i
    def acc(s, i):
        a = s.j["accessors"][i]; v = s.j["bufferViews"][a["bufferView"]]; c = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[a["type"]]; dt = {5126: np.float32, 5122: np.int16, 5121: np.uint8, 5123: np.uint16}[a["componentType"]]
        o = v.get("byteOffset", 0) + a.get("byteOffset", 0); sz = np.dtype(dt).itemsize * c; st = v.get("byteStride") or sz; raw = np.frombuffer(s.b, np.uint8, (a["count"] - 1) * st + sz, o)
        x = np.concatenate([raw[i * st:i * st + sz] for i in range(a["count"])]).copy().view(dt).reshape(-1, c).astype(float); return x / 32767 if dt == np.int16 else x
    def rest(s): return [(np.array(n.get("translation", [0, 0, 0]), float), np.array(n.get("rotation", [0, 0, 0, 1]), float)) for n in s.j["nodes"]]
    def world(s, times=None, an=0):
        R = s.rest(); F = 1 if times is None else len(times); T = [np.repeat(t[None], F, 0) for t, _ in R]; Q = [np.repeat(q[None], F, 0) for _, q in R]
        if times is not None:
            A = s.j["animations"][an]
            for c in A["channels"]:
                sm = A["samplers"][c["sampler"]]; k = s.acc(sm["input"])[:, 0]; v = s.acc(sm["output"]); 
                if sm.get("interpolation") == "CUBICSPLINE": v = v[1::3]
                n = c["target"]["node"]; p = c["target"]["path"]
                if p == "scale": continue
                i = np.clip(np.searchsorted(k, times, "right") - 1, 0, max(0, len(k) - 2)); f = np.clip((times - k[i]) / np.maximum(1e-6, k[np.minimum(i + 1, len(k) - 1)] - k[i]), 0, 1)[:, None]; a, b = v[i], v[np.minimum(i + 1, len(k) - 1)]
                if p == "rotation": b = np.where((a * b).sum(-1, keepdims=True) < 0, -b, b); x = a * (1 - f) + b * f; Q[n] = x / np.linalg.norm(x, axis=1, keepdims=True)
                else: T[n] = a * (1 - f) + b * f
        W = {}
        def go(i):
            if i in W: return W[i]
            if s.par[i] < 0: W[i] = (T[i], Q[i]); return W[i]
            pt, pq = go(s.par[i]); W[i] = (pt + qrot(pq, T[i]), qmul(pq, Q[i])); return W[i]
        for i in range(len(R)): go(i)
        return {s.names[i]: W[i] for i in W}
    def length(s, an=0): return max(s.acc(x["input"])[-1, 0] for x in s.j["animations"][an]["samplers"])
if __name__ == "__main__" and len(sys.argv) == 2:
    d = sys.argv[1]; g = Glb(d + "/skeleton.glb"); w = g.world()
    for b in BONES: print(b.ljust(8), np.round(w[SRC[b]][0][0], 3), np.round(w[SRC[b]][1][0], 2))
    for n in ("ball_leaf_l", "head_leaf", "middle_03_l", "root", "Armature"): print(n, np.round(w[n][0][0], 3))
    for c in sorted(x[:-4] for x in os.listdir(os.environ["CLIPS"])):
        a = Glb(os.environ["CLIPS"] + "/" + c + ".glb"); L = a.length(); t = np.linspace(0, L, 25); W = a.world(t); p = W["pelvis"][0]; f = W["ball_l"][0]; print(c.ljust(18), "%.2fs" % L, "pelvis travel", np.round(p[-1] - p[0], 2), "y", np.round([p[:, 1].min(), p[:, 1].max()], 2), "foot z range", np.round([f[:, 2].min(), f[:, 2].max()], 2))
# -- the clips the game gets: (its name, the file, frames a second kept, loops?, seconds from, to)
CLIPS = [("walkM", "walk-formal", 20, 1), ("walkW", "walk-female", 20, 1), ("walkY", "walk-relaxed", 20, 1), ("walkText", "texting-walk", 18, 1), ("walkPush", "walk-carry", 18, 1), ("jog", "jog", 24, 1),
         ("idleA", "idle-subtle", 10, 1), ("idleB", "idle-listening", 10, 1), ("idleFold", "idle-foldarms", 10, 1), ("talk", "idle-talking", 15, 1), ("phone", "idle-talkingphone", 12, 1), ("wave", "greeting", 15, 0), ("insult", "insult", 15, 0), ("confused", "confused", 15, 0), ("cheer", "cheer-one-arms", 15, 0), ("yes", "yes", 15, 0), ("reject", "reject", 15, 0),
         ("turnL", "turn-left-90", 15, 0), ("turnR", "turn-right-90", 15, 0), ("sitDown", "sitting-enter", 15, 0), ("sit", "sitting-idle", 10, 1), ("sitTalk", "sitting-talking", 12, 1), ("standUp", "sitting-exit", 15, 0),
         ("shove", "melee-hook", 24, 0), ("hit", "hit-chest", 24, 0), ("fall", "hit-knockback", 24, 0), ("getUp", "laytoidle", 18, 0)]
def bake(skel, clipdir, out):
    import people
    J = people.J; g = Glb(skel); W = g.world(); src = {b: (W[SRC[b]][0][0], W[SRC[b]][1][0]) for b in BONES}
    ends = {}
    for s, t in (("L", "_l"), ("R", "_r")): ends["arm" + s] = "fore" + s; ends["fore" + s] = "hand" + s; ends["hand" + s] = "fing" + s; ends["thigh" + s] = "calf" + s; ends["calf" + s] = "foot" + s
    align = {}
    for b in BONES:
        if b in ends: align[b] = qfrom(np.array(J[ends[b]]) - np.array(J[b]), src[ends[b]][0] - src[b][0])
        elif b.startswith("fing"): align[b] = align["hand" + b[-1]]
        else: align[b] = np.array([0, 0, 0, 1.0])
    k = (J["thighL"][1] - J["footL"][1]) / (src["thighL"][0][1] - src["footL"][0][1]); rest = src["pelvis"][0]; blob, head = [], []
    for name, f, fps, loop in CLIPS:
        c = Glb(os.path.join(clipdir, f + ".glb")); L = c.length(); n = max(2, int(round(L * fps)) + (0 if loop else 1)); t = np.arange(n) / fps * (L / (n / fps)) if loop else np.linspace(0, L, n); w = c.world(t)
        Q = np.stack([qmul(qmul(w[SRC[b]][1], qinv(src[b][1])[None]), align[b][None]) for b in BONES], 1); p = (w["pelvis"][0] - rest) * k
        for i in range(1, n): s = (Q[i] * Q[i - 1]).sum(-1, keepdims=True); Q[i] = np.where(s < 0, -Q[i], Q[i])
        a = np.concatenate([np.concatenate([p * 8192, np.zeros((n, 1))], 1)[:, None], Q * 32767], 1); blob.append(np.clip(np.round(a), -32767, 32767).astype("<i2")); head.append(dict(n=name, f=n, s=round(L, 3), l=loop))
    js = json.dumps(dict(bones=BONES, parent=PARENT, joints=[[round(float(x), 4) for x in J[b]] for b in BONES], parts=people.PARTS, clips=head), separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); data = b"".join(b.tobytes() for b in blob)
    open(out, "wb").write(struct.pack("<I", len(js)) + js + data); print("moves", len(CLIPS), "clips", sum(h["f"] for h in head), "frames", os.path.getsize(out) // 1024, "KB")
if __name__ == "__main__" and len(sys.argv) > 2: bake(sys.argv[1], sys.argv[2], sys.argv[3])
