"""ONE BLOCK OF AVENUE J, DONE PROPERLY (roadmap 91, features/artblock; OFF for players). Its models are laid by artblock/*.py
onto ONE painted atlas and written by its own small quantising .glb writer (kit.py), so this module exposes no ASSETS:
    python 3d/blender/assets_artblock.py            # atlas pictures, atlas, models, people (only what changed: --only kit,atlas,...)
See 3d/docs/next/ci-artblock.md."""
ASSETS = []
if __name__ == "__main__":
    import os, sys, runpy
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "artblock")); sys.argv = ["build.py"] + sys.argv[1:]
    runpy.run_path(os.path.join(sys.path[0], "build.py"), run_name="__main__")
