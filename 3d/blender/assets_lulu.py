"""
THE ANIMATED LULU (ci/animate, roadmap: the owner's "Roll out animation you did") — Lulu on foot with a skeleton
(hips, spine, chest, neck, head, upper / lower arms, thighs, shins, feet; knees + elbows that bend, a skirt that
follows her legs) and three authored cycles the game cross-fades (Idle 3 s, Walk 0.8 s, Run 0.5 s), one model per
salon hairstyle. Same look and material names as lulu_person (features/clothes recolours her by name).

    lulu_rig           the sheitel (+ her shades pushed up)
    lulu_rig_bouncy    Fabio's BIG & BOUNCY (assets_cameos.hair_bouncy)
    lulu_rig_avigail   THE 'AVIGAIL' (assets_cameos.hair_avigail)

The head + neck ride the chest (no separate head bob): a hat / sunglasses the clothes put on her stay where they are.
The rig itself is assets_looktest.build_rigged_lulu (the look test's, where it was measured). The game side is
3d/js/features/lulu/ (budget by graphics level, animation LOD, a one-draw shadow, the old poses + gestures on top).

    python 3d/blender/make_assets.py --only lulu
"""
from lib import *
import assets_looktest as LT
import assets_cameos as C


def setup():
    LT.setup()


ASSETS = [
    ("lulu_rig", lambda: LT.build_rigged_lulu("LuluRig", None, 0.0)),
    ("lulu_rig_bouncy", lambda: LT.build_rigged_lulu("LuluRigBouncy", C.hair_bouncy, 0.0)),
    ("lulu_rig_avigail", lambda: LT.build_rigged_lulu("LuluRigAvigail", C.hair_avigail, 0.0)),
]
