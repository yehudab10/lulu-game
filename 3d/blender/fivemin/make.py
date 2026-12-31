"""python 3d/blender/fivemin/make.py mirel bubbe …   -> 3d/assets/fivemin/<name>.glb (needs `pip install bpy`: the light in the corners, and 3d/blender/blend/fivemin.blend with --blend)"""
import copy, importlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = os.path.normpath(os.path.join(HERE, "..", "..", "assets", "fivemin"))
import bpy, numpy as np, kit
ALL = ["mirel", "bubbe", "lulu", "ima", "dina", "fraidy", "leibish", "bathrobe", "neighbors", "mirel62", "ettie62", "fraidy62", "leibish62", "hatter", "passers", "benchbubby", "hydrant", "coats", "malka", "bride", "aunt", "knee", "guests", "men", "getz", "bunim", "zaidy", "nearear", "bubcoat", "asleep", "cart", "judge", "feldstein", "tuvia", "kaminer", "bagelman", "adler", "six", "homethings", "signman", "driver", "nurse", "oldman", "peg", "winston", "connie", "gus", "robe", "kid", "platz", "platzcar", "platzthings", "velvet", "wife", "husband", "marisol", "cranebox", "crowd", "clockman"]
for n in [a for a in sys.argv[1:] if not a.startswith("-")] or ALL:
    M = importlib.import_module(n); got = M.build()
    if hasattr(got, "bones"): kit.shade([got.m], M.groups, far=.30); kit.jointed(os.path.join(OUT, f"{n}.glb"), "Five" + n.capitalize(), got.bones, {"Car": got.m, "Glass": got.g}, got.extras); continue          # (stiff parts that move)
    if isinstance(got, kit.Mesh): got = {n: got}
    if isinstance(got, dict):          # (things: without bones)
        for k, q in got.items():
            if not isinstance(q, dict): kit.shade([q], getattr(M, "SEEN", lambda p: {"all"}), far=getattr(M, "FAR", .32))
            else:          # (several in one file: from very near. What TOGETHER names throws its shade on the others)
                g = [o for n, o in q.items() if n in getattr(M, "TOGETHER", ())]
                for o in [g] * bool(g) + [[o] for o in q.values() if not any(o is z for z in g)]: kit.shade(o, lambda p: {"all", "hair"}, far=getattr(M, "FAR", .32), soft=getattr(M, "SOFT", 0)); [kit.lean(z, ["all", "hair"], see=0) for z in o]
                getattr(M, "after", lambda k, q: None)(k, q)
            kit.still(os.path.join(os.path.dirname(OUT) if k == "velvetcouch" else OUT, f"{k}.glb"), "Five" + k.capitalize(), q, getattr(M, "EX", {}).get(k))
        continue
    J, face, body, groups, ex = got; faces = face if isinstance(face, list) else [face]; other = [(q, copy.deepcopy(body)) for q in faces[1:]]; kit.shade([faces[0], body], groups, also=getattr(M, "ALSO", ()))
    for q, b in other: kit.shade([q, b], groups, also=getattr(M, "ALSO", ())); body.vis = np.maximum(body.vis, b.vis)          # (each face under the same hair)
    for a, b in getattr(M, "MERGE", {}).items(): body.P[body.P == a] = b          # (a part only for the light in the corners: pockets don't blacken the coat between them)
    print("hidden:", *(kit.lean(q, ["all"]) for q in faces), kit.lean(body, ["hair", "hairB", "sheitel"]) + kit.lean(body, ["bouncy", "avigail"], ring=True))
    if hasattr(M, "LOOKS"): print("never seen, however they move:", kit.unseen(faces[0], body, kit.skeleton(J, getattr(M, "BONES", ())), M.LOOKS))
    o = np.argsort(body.P, kind="stable"); body.T, body.P = body.T[o], body.P[o]          # (the parts one after the other: people.js chooses by range)
    parts, i = {}, 0
    for p in sorted(set(body.P)): c = int((body.P == p).sum()); parts[p] = [i * 3, c * 3]; i += c
    ex["parts"] = parts; print({k: v[1] // 3 for k, v in parts.items()}); kit.write(os.path.join(OUT, f"{n}.glb"), "Five" + n.capitalize(), kit.skeleton(J, getattr(M, "BONES", ())), face, body, ex)
if "--blend" in sys.argv:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for i, n in enumerate([k for q in ALL for k in getattr(importlib.import_module(q), "THINGS", (q,))]):
        had = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, f"{n}.glb"))
        for q in set(bpy.data.objects) - had:
            if q.parent is None: q.location.x += i * 1.0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.normpath(os.path.join(HERE, "..", "blend", "fivemin.blend")), compress=True)
