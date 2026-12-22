"""python 3d/blender/assets_artblock.py [--only pics,atlas,kit] -> 3d/assets/artblock_*"""
import os, sys, subprocess, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = os.path.normpath(os.path.join(HERE, "..", "..", "assets")); CACHE = os.environ.get("ARTBLOCK_CACHE", os.path.join("/tmp", "artblock-pics"))
A = sys.argv; ONLY = set(A[A.index("--only") + 1].split(",")) if "--only" in A else {"pics", "atlas", "kit", "people"}
run = lambda *a: subprocess.run([sys.executable, *a], check=True)
if "pics" in ONLY: run(os.path.join(HERE, "pics.py"), CACHE)
if "atlas" in ONLY:
    png = os.path.join(CACHE, "atlas.png"); run(os.path.join(HERE, "paint.py"), png, CACHE); from PIL import Image
    im = Image.open(png); im.save(os.path.join(OUT, "artblock_atlas.webp"), quality=86, method=6, exact=True); im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, "artblock_atlas_lo.webp"), quality=86, method=6, exact=True)
    print("atlas", os.path.getsize(os.path.join(OUT, "artblock_atlas.webp")) // 1024, "KB, half", os.path.getsize(os.path.join(OUT, "artblock_atlas_lo.webp")) // 1024, "KB")
if "kit" in ONLY:
    import bpy, kit, store, street; t = time.time(); nodes = []; one = lambda m: [1] * len(m.P); dark = lambda m: [0] * len(m.P)
    for f in (store.storeA, store.storeB, store.storeC): m = f(); nodes.append((m.name, m, kit.occlusion(m), kit.lampglow(m, store.LAMPS[m.name])))
    m = street.pizza(); nodes.append((m.name, m, kit.occlusion(m), kit.lampglow(m, street.PLAMPS)))
    for m in (store.roller(), store.papered(), *(store.leaf(k) for k in range(4)), street.road(-66.9, -4.6), street.gap(), *street.walks()): nodes.append((m.name, m, one(m), dark(m)))
    for m in (street.kerb(), street.lamp(), street.hydrant(), street.mailbox(), street.bench(), street.basket(), street.crates(), *(street.car(s, f) for s in street.CARS for f in (False, True))): nodes.append((m.name, m, kit.occlusion(m, reach=1.1, k=.85), dark(m)))
    for m in (street.tree("tree", 1, 1), street.tree("tree2", 2, 1), street.tree("tree_far", 1, 0)): nodes.append((m.name, m, kit.occlusion(m, reach=2.2, k=.8), dark(m)))
    kit.glb(os.path.join(OUT, "artblock_kit.glb"), nodes); print("%.1f s" % (time.time() - t))
if "people" in ONLY:
    import bpy, numpy as np, kit, people; from PIL import Image
    png = os.path.join(CACHE, "people.png"); run(os.path.join(HERE, "paint_people.py"), png); im = Image.open(png); im.crop((0, 0, 1024, 1024)).save(os.path.join(OUT, "artblock_people.webp"), quality=88, method=6, exact=True)
    nodes = [(m.name, m, people.occ(m), [0] * len(m.P), (m.JJ, m.W)) for m in (people.build("near"), people.build("far", .5))]; kit.glb(os.path.join(OUT, "artblock_people.glb"), nodes); print("people sheet", os.path.getsize(os.path.join(OUT, "artblock_people.webp")) // 1024, "KB")
if "moves" in ONLY:      # needs the CC0 clips (CREDITS.md): ARTBLOCK_CLIPS = the unpacked .glb folder, ARTBLOCK_SKEL = the library's human/skeleton.glb
    import moves; moves.bake(os.environ["ARTBLOCK_SKEL"], os.environ["ARTBLOCK_CLIPS"], os.path.join(OUT, "artblock_moves.bin"))
