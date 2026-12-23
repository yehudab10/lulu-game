"""THE NEW LULU as a model of her OWN skeleton (lulu_rig.glb's bones, its rest pose, its material names), cut from the new people's body (people.py) - so whatever
knows today's skinned Lulu knows this one: rooms, mirrors, friends, the wardrobe's colours (by material name), what hangs on her sockets, every clip and pose.
    python 3d/blender/artblock/luluskin.py            -> 3d/assets/lulu/lulu_new.glb, lulu_new_bouncy.glb, lulu_new_avigail.glb      (features/lulu/index.js, ?newlulu=1; OFF)
The picture is the people's sheet (assets/artblock/people.webp), beside the model; her cloth's four bones (SkF1 SkF2 SkB1 SkB2) hang from Hips (artblock/moves.js > cloth)."""
import json, math, os, struct, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = os.path.normpath(os.path.join(HERE, "..", "..", "assets"))
import bpy, people as P
TRIAL = os.path.normpath(os.path.join(OUT, "..", "assets", "lulu")); RIG = os.path.join(OUT, "lulu_rig.glb"); BN = list(P.B)
# my bone -> hers
TO = {"pelvis": "Hips", "spine1": "Spine", "spine2": "Spine", "chest": "Chest", "clavL": "Chest", "clavR": "Chest", "neck": "Neck", "head": "Head", "skF1": "SkF1", "skF2": "SkF2", "skB1": "SkB1", "skB2": "SkB2", "hangL": "ForeArm.L", "hangR": "ForeArm.R"}
for s in "LR": TO.update({"arm" + s: "UpperArm." + s, "fore" + s: "ForeArm." + s, "hand" + s: "ForeArm." + s, "fing" + s: "ForeArm." + s, "thigh" + s: "Thigh." + s, "calf" + s: "Shin." + s, "foot" + s: "Foot." + s, "toe" + s: "Foot." + s})
def rig():
    b = open(RIG, "rb").read(); l = struct.unpack("<I", b[12:16])[0]; return json.loads(b[20:20 + l]), b[28 + l:]
def lerp(x, xs, ys): return float(np.interp(x, xs, ys))
def fit(p, w):
    """a point of the A-pose body -> her rest pose (arms straight down from (.22, 1.30), hips .80, knees .44, ankles .085)"""
    out = np.zeros(3)
    for b, k in w.items():
        if k <= 0: continue
        s = b[-1]; sg = 1 if s == "L" else -1
        if b[:3] in ("arm", "for", "han", "fin"):
            o = P.SH * [sg, 1, 1]; d = P.AD * [sg, 1, 1]; v = p - o; t = v @ d; side = v @ np.array([d[1] * -sg, d[0] * sg, 0]) * sg; t *= .95 if t > 0 else 1; q = np.array([sg * .215 + sg * side * 1.0, 1.292 - t, v[2]])
        elif b[:3] in ("thi", "cal", "foo", "toe"):
            y = lerp(p[1], [0, .082, .45, .84, .95], [.0, .085, .44, .80, .92]); q = np.array([sg * .095 + (p[0] - sg * .088) * 1.02, y, p[2] * 1.02])
        elif b == "head": q = np.array([p[0] * 1.10, 1.385 + (p[1] - 1.345) * 1.10, (p[2] - .0) * 1.10])
        else:
            y = lerp(p[1], [.0, .45, .84, .95, 1.13, 1.262, 1.345], [.0, .44, .80, .925, 1.14, 1.290, 1.385]); wd = lerp(p[1], [.8, .95, 1.10, 1.20, 1.27, 1.34], [.97, .97, 1.0, 1.10, 1.16, 1.05]); q = np.array([p[0] * wd, y, p[2] * 1.0]); f = lerp(p[1], [.27, .60, .90], [1.12, 1.10, 1.0]) if p[1] < .90 else 1; q[0] *= f; q[2] *= f          # (her skirt is a fuller A than the others')
        out += k * q
    return out
def tuck(p, part):
    """her skirt's waist goes IN under the blouse (they crossed in a run: a dashed line)"""
    if part != P.PT["skirt"]: return p
    k = 1 - .10 * P.S(.80, .86, p[1]); return p * [k, 1, k]
MATS = {"Top": "#29b0d8", "Bottom": "#8d4fb5", "Skin": "#f3c6a2", "Hair": "#6b3f22", "Tights": "#4a3f4c", "Shoes": "#e91e63", "Shades": "#2a2230", "Cheek": "#f08aa6", "Eye": "#ffffff", "Mouth": "#ffffff"}
SLOT = {P.TOP: "Top", P.BOT: "Bottom", P.HAIR: "Hair", P.TIGHTS: "Tights", P.ACC: "Shoes"}
def theirs(file, mat):
    """a material's triangles out of one of today's rigs: (positions, normals, joints by name, weights, indices)"""
    b = open(os.path.join(OUT, file), "rb").read(); l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); d = b[28 + l:]; names = [j["nodes"][i]["name"] for i in j["skins"][0]["joints"]]
    def rd(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; t = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]; n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride", 0) or n * np.dtype(t).itemsize
        x = np.stack([np.frombuffer(d, t, n, o + k * st) for k in range(a["count"])]).astype(np.float64); return x / np.iinfo(t).max if a.get("normalized") else x
    me = next(m for m in j["meshes"] if any("JOINTS_0" in p["attributes"] for p in m["primitives"])); p = next(p for p in me["primitives"] if j["materials"][p["material"]]["name"] == mat); A = p["attributes"]; return rd(A["POSITION"]), rd(A["NORMAL"]), [[names[int(k)] for k in r] for r in rd(A["JOINTS_0"])], rd(A["WEIGHTS_0"]), rd(p["indices"]).astype(int).ravel()
def make(name, hair, shades=True, take=None):
    J, BIN = rig(); P.ROLL = .74; m = P.build("near"); keep = {P.PT[k] for k in ["body", "torsoW", "puffs", "skirt"] + [hair or "hairShort"] + ["shades"]}          # ("shades" has her two pink cheeks in it)
    ao = P.occ(m); src = {n["name"]: n for n in J["nodes"]}
    mats = [x["name"] for x in J["materials"]]; col = {x["name"]: x["pbrMetallicRoughness"].get("baseColorFactor", [1, 1, 1, 1]) for x in J["materials"]}; EY, MO = P.CELL["eyes"], P.CELL["mouth"]
    tris = {}
    for t in m.I:
        a = t[0]; part, sh = m.X[a]; kind, slot = m.K[a]
        if part not in keep: continue
        if kind == 1 and sh == P.SHIFT["mouth"]: continue          # (her own small red lips instead of the drawn smile: below)
        if kind == 1: n = "Eye" if sh == P.SHIFT["eyes"] else "Mouth"
        elif slot == P.SKIN: n = "Skin"
        elif slot in SLOT: n = SLOT[slot]
        elif part == P.PT["shades"]: n = "Cheek" if m.C[a][0] > .6 else "Shades"
        else: n = "Lining"          # (vertex colours are linear in a .glb)
        if n == "Shades" and not shades: continue
        tris.setdefault(n, []).append(t)
    nodes = [dict(n) for n in J["nodes"]]; base = J["skins"][0]; joints = [nodes[i]["name"] for i in base["joints"]]; ib = J["accessors"][base["inverseBindMatrices"]]; bv = J["bufferViews"][ib["bufferView"]]; IB = np.frombuffer(BIN, np.float32, ib["count"] * 16, bv.get("byteOffset", 0) + ib.get("byteOffset", 0)).reshape(-1, 16)
    hips = next(i for i, n in enumerate(nodes) if n["name"] == "Hips"); ident = IB[joints.index("Hips")].copy()
    for k in ("SkF1", "SkF2", "SkB1", "SkB2"): nodes.append({"name": k}); nodes[hips].setdefault("children", []).append(len(nodes) - 1); joints.append(k); IB = np.vstack([IB, ident]); base["joints"].append(len(nodes) - 1)
    nodes.append({"name": "Lap"}); nodes[hips]["children"].append(len(nodes) - 1)          # (features/lulu/person.js › addLap: "she has a lap of her own")
    jn = {n: i for i, n in enumerate(joints)}; pr, views, accs, buf = [], [], [], bytearray()
    def put(a, ct, ty, norm=False, tgt=34962, mm=False):
        while len(buf) % 4: buf.append(0)
        views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": a.nbytes, **({"target": tgt} if tgt else {})}); buf.extend(a.tobytes()); d = {"bufferView": len(views) - 1, "componentType": ct, "count": len(a) if ty != "SCALAR" else a.size, "type": ty}
        if norm: d["normalized"] = True
        if mm: d["min"] = [float(x) for x in a.min(0)]; d["max"] = [float(x) for x in a.max(0)]
        accs.append(d); return len(accs) - 1
    out = []
    for n, T in tris.items():
        ids = sorted({i for t in T for i in t}); at = {v: i for i, v in enumerate(ids)}; W = [{BN[j]: w for j, w in zip(m.JJ[i], m.W[i]) if w > 0} for i in ids]; pos = np.array([fit(tuck(np.asarray(m.P[i], float), m.X[i][0]), w) for i, w in zip(ids, W)], np.float32); idx = np.array([at[i] for t in T for i in t], np.uint16)
        nr = np.zeros_like(pos); f = idx.reshape(-1, 3); fn = np.cross(pos[f[:, 1]] - pos[f[:, 0]], pos[f[:, 2]] - pos[f[:, 0]]); [np.add.at(nr, f[:, k], fn) for k in range(3)]; key = {}
        for i, p in enumerate(pos): key.setdefault(tuple(np.round(p, 4)), []).append(i)          # (one smooth skin across a seam)
        for l in key.values():
            if len(l) > 1: nr[l] = nr[l].sum(0)
        old = np.array([m.N[i] for i in ids]); bad = np.linalg.norm(nr, axis=1) < 1e-9; nr[bad] = old[bad]; nr /= np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-9)
        if n in ("Eye", "Mouth"): nr = old.astype(np.float32)
        jj, ww = np.zeros((len(ids), 4), np.uint8), np.zeros((len(ids), 4))
        for i, w in enumerate(W):
            q = {}
            for b, k in w.items(): q[jn[TO[b]]] = q.get(jn[TO[b]], 0) + k
            for c, (b, k) in enumerate(sorted(q.items(), key=lambda t: -t[1])[:4]): jj[i, c] = b; ww[i, c] = k
        ww = (ww / ww.sum(1, keepdims=True)).astype(np.float32); a = np.array([ao[i] for i in ids]); tint = np.array([m.C[i] for i in ids]) ** 2.2 if n in ("Lining",) else np.ones((len(ids), 3)); c = np.concatenate([tint * (np.array([.50, .36, .40]) + (1 - np.array([.50, .36, .40])) * a[:, None]) if n not in ("Eye", "Mouth", "Shades") else tint, np.ones((len(ids), 1))], 1)
        at2 = {"POSITION": put(pos, 5126, "VEC3", mm=True), "NORMAL": put(nr.astype(np.float32), 5126, "VEC3"), "TEXCOORD_0": put(np.array([m.T[i] for i in ids], np.float32), 5126, "VEC2"), "COLOR_0": put((np.clip(c, 0, 1) * 255 + .5).astype(np.uint8), 5121, "VEC4", True), "JOINTS_0": put(jj, 5121, "VEC4"), "WEIGHTS_0": put(ww, 5126, "VEC4")}
        mat = {"name": n, "pbrMetallicRoughness": {"baseColorFactor": col.get(n, [1, 1, 1, 1]) if n not in ("Eye", "Mouth", "Lining") else [1, 1, 1, 1], "metallicFactor": 0, "roughnessFactor": .9, "baseColorTexture": {"index": 0}}}
        if n in ("Eye", "Mouth"): mat.update(alphaMode="MASK", alphaCutoff=.72)
        if n in ("Shades", "Cheek"): mat["pbrMetallicRoughness"].pop("baseColorTexture")
        out.append(mat); pr.append({"attributes": at2, "indices": put(idx, 5123, "SCALAR", tgt=34963), "material": len(out) - 1}); print("   %-8s %5d tris" % (n, len(T)))
    ps, ns, js, ws, ix = theirs("lulu_rig.glb", "Mouth"); c0 = (ps.max(0) + ps.min(0)) / 2; rz = P.hr(-.092)[1]; to = fit(P.HC + [0, -.092, rz], {"head": 1}); ps = (ps - c0) * [1.0, 1.0, .7] + to + [0, 0, .001]
    out.append({"name": "Mouth", "pbrMetallicRoughness": {"baseColorFactor": col["Mouth"], "metallicFactor": 0, "roughnessFactor": .6}}); pr.append({"attributes": {"POSITION": put(ps.astype(np.float32), 5126, "VEC3", mm=True), "NORMAL": put(ns.astype(np.float32), 5126, "VEC3"), "JOINTS_0": put(np.array([[jn["Head"], 0, 0, 0]] * len(ps), np.uint8), 5121, "VEC4"), "WEIGHTS_0": put(np.array([[1, 0, 0, 0]] * len(ps), np.float32), 5126, "VEC4")}, "indices": put(ix.astype(np.uint16), 5123, "SCALAR", tgt=34963), "material": len(out) - 1})
    if take:          # (Fabio's hair as he makes it, a touch wider: the new head is)
        ps, ns, js, ws, ix = theirs(take, "Hair"); ps = np.where(ps[:, 1:2] > 1.30, (ps - [0, 1.58, 0]) * [1.05, 1.04, 1.05] + [0, 1.58, 0], ps); C = P.CELL["hair"]; uv = np.stack([(C[0] + 4 + (np.arctan2(ps[:, 0], -ps[:, 2]) / 2 / math.pi + .5) * (C[2] - 8)) / 1024, (C[1] + 4 + np.clip((1.80 - ps[:, 1]) / .75, 0, 1) * (C[3] - 8)) / 1024], 1)
        at2 = {"POSITION": put(ps.astype(np.float32), 5126, "VEC3", mm=True), "NORMAL": put(ns.astype(np.float32), 5126, "VEC3"), "TEXCOORD_0": put(uv.astype(np.float32), 5126, "VEC2"), "COLOR_0": put(np.full((len(ps), 4), 255, np.uint8), 5121, "VEC4", True), "JOINTS_0": put(np.array([[jn[k] for k in r] for r in js], np.uint8), 5121, "VEC4"), "WEIGHTS_0": put(ws.astype(np.float32), 5126, "VEC4")}
        out.append({"name": "Hair", "pbrMetallicRoughness": {"baseColorFactor": col["Hair"], "metallicFactor": 0, "roughnessFactor": .9, "baseColorTexture": {"index": 0}}}); pr.append({"attributes": at2, "indices": put(ix.astype(np.uint16), 5123, "SCALAR", tgt=34963), "material": len(out) - 1}); print("   Hair     %5d tris (%s)" % (len(ix) // 3, take))
    ibm = put(IB.astype(np.float32), 5126, "MAT4", tgt=None); mesh = next(i for i, n in enumerate(nodes) if "mesh" in n); g = {k: J[k] for k in ("scene", "scenes") if k in J}
    # her clips come from today's rig (index.js hands them over): the same bones, nothing doubled in the download
    g.update(asset={"version": "2.0", "generator": "Lulu artblock luluskin"}, nodes=nodes, meshes=[{"name": "LuluBody", "primitives": pr}], materials=out, skins=[{**base, "inverseBindMatrices": ibm}], images=[{"uri": "../../assets/artblock/people.webp", "mimeType": "image/webp"}], samplers=[{"magFilter": 9729, "minFilter": 9987}], textures=[{"extensions": {"EXT_texture_webp": {"source": 0}}, "sampler": 0}], extensionsUsed=["EXT_texture_webp"], extensionsRequired=["EXT_texture_webp"], accessors=accs, bufferViews=views)
    while len(buf) % 4: buf.append(0)
    g["buffers"] = [{"byteLength": len(buf)}]; js = json.dumps(g, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); f = os.path.join(TRIAL, name + ".glb"); open(f, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(buf)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(buf), 0x004E4942) + bytes(buf)); print("wrote", name, os.path.getsize(f) // 1024, "KB", sum(len(t) for t in tris.values()), "tris")
if __name__ == "__main__": make("lulu_new", "hairLulu"); make("lulu_new_bouncy", None, False, "lulu_rig_bouncy.glb"); make("lulu_new_avigail", None, False, "lulu_rig_avigail.glb")
