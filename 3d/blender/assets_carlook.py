"""
CAR LOOK (ci/carlook) — the fleet in the look test's improved car style (lib_car.py). Each vehicle comes in two
builds with the SAME hook names, materials and size as its old model:
    carlook_<id>        the traffic build (many on screen; tiered: LOW keeps the old model)
    carlook_<id>_full   the one she drives (a carjacked sedan, Ima's minivan, a hailed taxi…)
Built by make_assets.py like everything else:  python 3d/blender/make_assets.py --only carlook
"""
import math
from lib import *
from lib_car import Spec, build_vehicle


def setup():
    global S
    S = shared()


def sedan_spec(name="Sedan", paint=("Paint", "#42A5F5")):
    return Spec(name=name, kind="car", L=2.2, W=0.90, zb=0.30, belt=0.95, hood=0.84, deck=0.90, roof=1.50,
                ws=(-0.88, -0.30), rw=(0.92, 1.38), tumble=0.13, nose_round=0.8, tail_round=0.7, box=3.2,
                R=0.34, TW=0.24, track=0.80, FY=-1.42, RY=1.42, paint=paint, head=(0.58, 0.74, "rect"),
                tail=(0.60, 0.80), grille=(0.70, 0.12), bumper="dark", doors=[(-0.42,), (0.45,), (1.20,)], handles=[-0.15, 0.75])


ASSETS = [
    ("carlook_sedan", lambda: build_vehicle(sedan_spec(), "traffic")),
    ("carlook_sedan_full", lambda: build_vehicle(sedan_spec(), "full")),
]
