# 🎢 Coney Island, the rides + games (`ci/coneypark`, roadmap 50) — hand-over

Look at it: `3d/?coney=1`, ▶ PLAY, `__lulu3d.ctx.coney.go("coaster")` once ci/coney has `go`; until then the lines in
`scripts/tests3d/coneypark.js` (town.load → town.enter → foot.start). What it is: FEATURES.md › coneypark, how: ARCHITECTURE
(last section). The place, the food, the beach, the people: `ci/coney`.

## Done
All five attractions on their plots, played through their real controls by the test, pictures looked at (sideways + upright,
noon + night): `3d/docs/qa/coneypark-*.jpg`.

Speed (this machine, software WebGL, LOW, looking at the whole park, shown / hidden alternated 8 times): 156 → 174 ms a
frame, 38 → 55 draws, 28k → 78k triangles; all five updates together ~0.1 ms. Not measured on a real phone. After leaving:
nothing of the rides left on the graphics card.

## Left
1. Two players for real (`scripts/lib/party3d.js`): side by side in one train, across in one wheel car, in one race.
2. Give a prize to a friend (no channel for it yet: houseitems' GIVE is for neighbours).
3. A print of the ride photo for her wall (needs one read-back + a decor picture from the save).
4. Touch: every ride + booth by finger (the test plays by keys); the motion strip on a real phone.
5. The `extra` plot is empty.

## Found on the way (not ours to fix: `lulu/person.js` is in ci/landing)
Lulu's `talk` nod and her walking sway are multiplied onto the Head bone, but no clip writes that bone back, so they add up:
after a talk her head can stay ~60° forward. `kit.js › headUp` levels it on the rides. In person.js: set the head bone to its
rest before those two lines.
