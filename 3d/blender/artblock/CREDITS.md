# One block of Avenue J: where everything comes from (roadmap 91)

| what | source | author | licence |
|---|---|---|---|
| Every texture, shop interior, building, prop, body, garment and sign | made here: `3d/blender/artblock/*.py`, `3d/js/features/artblock/*.js` (numpy, PIL, Blender Cycles; no photo, no outside picture) | this repo | this repo's |
| Motion: 27 clips (walks, idles, talking, sitting, turns, a shove, a fall…), retargeted onto our own skeleton → `3d/assets/artblock/moves.bin` | **Mesh2Motion**, https://github.com/scottpetrovic/mesh2motion-app, commit `342da14956893dab0d2a4687588c2ce09f423e01`, `static/assets/human/animations/*.glb` + `static/assets/human/skeleton.glb` (the file names: `moves.py` › CLIPS) | Scott Petrovic and contributors; the base rig and part of the clips by Quaternius (the app's own credits) | **CC0 1.0** — read in the repository's `LICENSE-CC0.MD` ("All 3d models, blend files, rigs, animations"). None of its models are used, only the motion. |
| `unpack.mjs` (build time only) uses three.js' copy of the meshopt decoder | https://github.com/zeux/meshoptimizer, via three r170 | Arseny Kapoulkine | MIT |

These clips are animators' work, and we have found no statement that any of them is motion CAPTURE — so call them "professional motion", not "recorded" with certainty.

Rebuild: `python 3d/blender/assets_artblock.py --only pics,atlas,kit,people` (needs `pip install bpy pillow numpy`). The motion: clone the repository above, `node unpack.mjs <three r170 dir> <clips dir> <out dir> <names>`, then `ARTBLOCK_CLIPS=<out dir> ARTBLOCK_SKEL=<…/human/skeleton.glb> python 3d/blender/assets_artblock.py --only moves`.
