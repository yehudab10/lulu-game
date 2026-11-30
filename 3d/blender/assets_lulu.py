"""
LULU'S CAR + THE ANIMATED LULU (ci/animate — the owner, 2026-11-29: "Roll out animation you did" and "implement the
improved car graphics").

── HER CAR: the template every rebuilt car follows (ci/carlook builds the fleet from it) ──────────────────────────────
    lulu_car_full   the improved convertible (assets_looktest.build_good_car): ≤ 27k triangles incl. Lulu + hair (~4k)
    lulu_car_lite   the same script with LITE = True: ≤ 15k — seg(full, lite) halves every curve / ring / segment count,
                    every bevel gets 1 segment, the tiny interior bits (dials, piping, wheel nuts) are dropped
    lulu_car_far    LITE + FAR: ~0.6 × lite's counts, no wheel trim (≈ today's 9.3k) — MEDIUM's copies past ~40 m swap to it
                    in place (features/lulu/car.js: same part names + materials as lite, only the shapes change)
    lulu_car        (assets_core) today's car = the "base" build: weak phones' other copies, ?look=0
  Which build is drawn: features/lulu/car.js › ctx.carBuild.pick(driven) — HIGH full · MEDIUM full for the car she
  drives, lite for every copy · LOW lite for the car she drives, base for every copy · ?look=0 base.
  Part names every car must keep (the game finds them by name):
    LuluCar_body       the body object holding the Body + Chrome meshes (feel/damage dents, the dragging bumper)
    ws                 the windscreen pivot (the crack)
    Wheel_FL/FR/RL/RR  origin at the hub, unrotated (spin + steer)          SteeringWheel  origin at the hub
    Driver, Hair_*     Lulu at the wheel (banter rigs her; the salon swaps the hair)
    Anchor_hood / deck / front / rear / head / dash / passenger / mirrorL / mirrorR   (bling, hats, passengers)
    materials: Body / BodyLight / BodyDark (repaint), Chrome, Rim (the hubcap), Taillight (brake lights), Glass

── THE ANIMATED LULU ──────────────────────────────────────────────────────────────────────────────────────────────
 (ci/animate, roadmap: the owner's "Roll out animation you did") — Lulu on foot with a skeleton
(hips, spine, chest, neck, head, upper / lower arms, thighs, shins, feet; knees + elbows that bend, a skirt that
follows her legs) and three authored cycles the game cross-fades (Idle 3 s, Walk 0.8 s, Run 0.5 s), one model per
salon hairstyle. Same look and material names as lulu_person (features/clothes recolours her by name).

    lulu_rig           the sheitel (+ her shades pushed up)
    lulu_rig_bouncy    Fabio's BIG & BOUNCY (assets_cameos.hair_bouncy)
    lulu_rig_avigail   THE 'AVIGAIL' (assets_cameos.hair_avigail)

The head + neck ride the chest (no separate head bob): a hat / sunglasses the clothes put on her stay where they are.
The rig itself is assets_looktest.build_rigged_lulu (the look test's, where it was measured). The game side is
3d/js/features/lulu/ (budget by graphics level, animation LOD, a one-draw shadow, the old poses + gestures on top).

    python 3d/blender/make_assets.py --only lulu      (the 2 cars + the 3 Lulus)
"""
from lib import *
import assets_looktest as LT
import assets_cameos as C


def setup():
    LT.setup()


ASSETS = [
    ("lulu_car_full", LT.build_good_car),
    ("lulu_car_lite", LT.build_good_car_lite),
    ("lulu_car_far", LT.build_good_car_far),
    ("lulu_rig", lambda: LT.build_rigged_lulu("LuluRig", None, 0.0)),
    ("lulu_rig_bouncy", lambda: LT.build_rigged_lulu("LuluRigBouncy", C.hair_bouncy, 0.0)),
    ("lulu_rig_avigail", lambda: LT.build_rigged_lulu("LuluRigAvigail", C.hair_avigail, 0.0)),
]
