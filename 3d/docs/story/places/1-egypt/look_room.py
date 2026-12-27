"""The room in the look session's coordinates: python3 look_room.py -> look-room.md. Its room (3d/blender/story/house.py) is ours turned by 180 degrees: x' = -(x + 2.37), z' = -(z + 2.23), turn' = turn + 180. So its back wall (inner face z' = -1.88) is our SOUTH wall with the front door."""
import json, os
from plan import BL, SP, CAMS, SETS, W, TF, TP, TW, D, H, DX, BX, PZ, DOOR
X, Z = (lambda x: round(-(x + 2.37), 2) + 0), (lambda z: round(-(z + 2.23), 2) + 0); o = ["# Atara's room, for the look session", "", "Made by `look_room.py` from the table, in the coordinates of `3d/blender/story/house.py`: **x' = -(x + 2.37), z' = -(z + 2.23)**, heights the same, every turn + 180°. In the names of things, back, west and north are still ours. Its back wall stays the back wall: it is our south wall, with the front door and the moon behind it.", "", "## The shell (inner faces)", "", "| Part | Where |", "|---|---|"]
row = lambda *a: o.append("| " + " | ".join(str(q) for q in a) + " |")
f, w = X(-W + DX["atara"]), X(-1.7)
row("Room", f"x' {X(-TW/2)} to {X(-W+TP/2)}, z' {Z(-TF)} to {Z(-D+TF)}: 4.56 wide, 7.1 deep, 2.3 under the beams"); row("**THE WALL**", f"the left one, x' {X(-TW/2)}, 18 cm thick, plastered. The patch: round, 58 cm, middle at z' {Z(PZ)}, 0.37 up"); row("Front door", f"back wall, middle x' **{f}** (right of the window), {DOOR} wide, 1.9 high; frame 12 cm; the leaf turns beside the frame on the right side and stands at a right angle when open"); row("Window", f"back wall, middle x' {w}, 0.7 wide, 1.0 to 1.7 up, shutter of five slats"); row("Back door", f"the wall behind the camera, z' {Z(-D+TF)}, middle x' {X(-W+BX['atara'])}, {DOOR} wide, 1.9 high. By it the gray of scene 1 comes in")
o += ["", "## What stands and lies in it", "", "| Thing | x' | z' | wide x deep x high |", "|---|--:|--:|---|"]
for b in BL:
    if b["id"].startswith("a_") and b["id"] != "a_nail": row(b["id"][2:] + ": " + b["name"], X(b["x"]), Z(b["z"]), f"{b['w']} x {b['d']} x {b['h']}")
row("the nail for the brick mold", X(-4.62), Z(-1.3), "1.6 up"); [row(f"meal: {p['id']}", X(p["x"]), Z(p["z"]), f"{p['w']} x {p['d']} x {p['h']}, from {p['y']} up") for p in SETS["meal"]["parts"]]
o += ["", "## The lights, one bake each", "", "| Scene | Light |", "|---|---|", f"| 1, before sunrise | gray-blue sky in the back door (z' {Z(-D+TF)}); one lamp. **No moon in the front door:** it stands low in the west, behind the stair wall |", "| 3, noon | sun 65° high, straight in at window and front door: strips on the floor 0.1 to 0.5 m from the back wall. All else is light from the floor |", "| 5, the door | red sky in door and window, no sun on them; the hearth, 0.6 up |", "| 6, the meal | the lamp on the board; the moon only as a line under the door |", "| 6 and 7, the patch | the lamp on the floor at x' %s, z' %s; the moon (44° to 51°, south-southeast) under the front door |" % (X(-1.0), Z(-3.45)), "", "`glow` in `house.py` (the moon in the door's cracks) is right for 6 and 7, not for 1.", "", "## The cameras in this room", "", "| Camera | Scene | from | at | fov | upright: from | at | fov |", "|---|---|---|---|--:|---|---|--:|"]
P = lambda p: f"{X(p[0])}, {p[1]}, {Z(p[2])}"
for c in CAMS:
    if -4.7 < c["from"][0] < -.09 and -7.45 < c["from"][2] < -.35: u = c["up"]; row(c["id"], c["scene"], P(c["from"]), P(c["at"]), c["fov"], P(u["from"]), P(u["at"]), u["fov"])
o += ["", "## The people in this room", "", "| Spot | Scene | x' | z' | turn' | who |", "|---|---|--:|--:|--:|---|"]
for s in SP:
    if s["piece"] == "row" and -4.7 < s["x"] < -.09 and -7.45 < s["z"] < -.35: row(s["id"], s["scene"], X(s["x"]), Z(s["z"]), (s["facing"] + 180) % 360, s["what"])
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "look-room.md"), "w").write("\n".join(o) + "\n")
