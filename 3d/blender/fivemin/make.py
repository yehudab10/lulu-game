"""python 3d/blender/fivemin/make.py mirel bubbe …   -> 3d/assets/five_<name>.glb (needs `pip install bpy`: the light in the corners, and 3d/blender/blend/fivemin.blend with --blend)"""
import importlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = os.path.normpath(os.path.join(HERE, "..", "..", "assets"))
import bpy, numpy as np, kit
ALL = ["mirel", "bubbe"]
for n in [a for a in sys.argv[1:] if not a.startswith("-")] or ALL:
    J, face, body, groups, ex = importlib.import_module(n).build(); kit.shade([face, body], groups); print("hidden:", kit.lean(face, ["all"]), kit.lean(body, ["hair"])); o = np.argsort(body.P, kind="stable"); body.T, body.P = body.T[o], body.P[o]          # (the parts one after the other: people.js chooses by range)
    parts, i = {}, 0
    for p in sorted(set(body.P)): c = int((body.P == p).sum()); parts[p] = [i * 3, c * 3]; i += c
    ex["parts"] = parts; print({k: v[1] // 3 for k, v in parts.items()}); kit.write(os.path.join(OUT, f"five_{n}.glb"), "Five" + n.capitalize(), kit.skeleton(J), face, body, ex)
if "--blend" in sys.argv:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for i, n in enumerate(ALL):
        had = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, f"five_{n}.glb"))
        for q in set(bpy.data.objects) - had:
            if q.parent is None: q.location.x += i * 1.0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.normpath(os.path.join(HERE, "..", "blend", "fivemin.blend")), compress=True)
