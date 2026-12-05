# ci/housetypes — houses that are really different (plan)

1. New `features/homes/types.js` (data + small builders): 6 TYPES — bubbe, starter, bigfamily, basement, newbuild, twofamily.
   Each: the room list (+ new room kinds `hall`, `porch`, `bedroom`), per-room widths, depth D, ceiling height, open-plan
   partitions, the front door's room, windows per room, palette + floors, the lamp (colour/strength), and a `dress(k, room)`
   that adds the type's clutter as ONE merged Kit (bubbe: plastic couch cover, photo wall, china cabinet; starter: boxes,
   flat-pack; bigfamily: toys, shoe pile, the table's extension; basement: pipes, one high window, a pull-out; newbuild:
   marble island, pendants, bare walls; twofamily: closed-in porch + a narrow hall with stairs + radiators).
2. `typeOf(home)`: pure, from the stable door id + the cast (life.js) + the building model; `home.htype` forces it.
3. house.js: W/D/WALL → per-house numbers from the type (rooms keep their own furniture frames, so stage anchors / safes /
   usables / pickups still line up); stage.js + safes/usables get D from V. Fayge's basement → the basement type.
4. realestate viewings: the house for sale gets a type by its kind / price band (palette + size line) — light touch.
5. Outside: per-door seeded front variants (fence / garden / flower boxes / awning / shutters colour) merged into the town's
   cluster buffers (no new draw calls), clear of the door spots.
6. Tests: `housetypes.js` walks one house of every type (no error, door / pickups / safe peek reachable, nobody in a wall,
   camera rules); homes.js keeps its checks.

## Left
- The fronts' little things (shutters, planters, porch chairs) show on HIGH only — MEDIUM / LOW keep just the colours
  (the night town on a phone was already at its 120k-triangle budget).
- Realestate's houses for sale take the type's colours + a realtor line; their floor plan is still the classic one.
