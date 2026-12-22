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
    import bpy, kit, store; t = time.time(); nodes = []
    for f in (store.storeA, store.storeB, store.storeC, store.roller, store.papered, *(lambda k=k: store.leaf(k) for k in range(4))): m = f(); st = m.name.startswith("store"); nodes.append((m.name, m, kit.occlusion(m) if st else [1] * len(m.P), kit.lampglow(m, store.LAMPS[m.name]) if st else [0] * len(m.P)))
    kit.glb(os.path.join(OUT, "artblock_kit.glb"), nodes); print("%.1f s" % (time.time() - t))
if "people" in ONLY:
    import bpy, numpy as np, kit, people; from PIL import Image
    png = os.path.join(CACHE, "people.png"); run(os.path.join(HERE, "paint_people.py"), png); im = Image.open(png); im.crop((0, 0, 1024, 1024)).save(os.path.join(OUT, "artblock_people.webp"), quality=88, method=6, exact=True)
    nodes = [(m.name, m, people.occ(m), [0] * len(m.P), (m.JJ, m.W)) for m in (people.build("near"), people.build("far", .5))]; kit.glb(os.path.join(OUT, "artblock_people.glb"), nodes); print("people sheet", os.path.getsize(os.path.join(OUT, "artblock_people.webp")) // 1024, "KB")
if "moves" in ONLY:      # needs the CC0 clips (CREDITS.md): ARTBLOCK_CLIPS = the unpacked .glb folder, ARTBLOCK_SKEL = the library's human/skeleton.glb
    import moves; moves.bake(os.environ["ARTBLOCK_SKEL"], os.environ["ARTBLOCK_CLIPS"], os.path.join(OUT, "artblock_moves.bin"))
