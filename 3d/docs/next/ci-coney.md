# 🎡 Coney Island, the place (`ci/coney`, roadmap 50) — hand-over

What it is: FEATURES.md › coney · how: ARCHITECTURE › Coney Island, the place · the rides: `ci-coneypark.md` (merged into this
branch). Switch OFF. Look: `3d/?coney=1`, ▶ PLAY, Kings Hwy station — or `__lulu3d.ctx.coney.go("boardwalk")` in the console
(`station`, `hotdogs`, `pier`, `sand`, `coaster` … `layout.js › SPOTS`). Test knobs: `ctx.coney.debug.C.force =
{ shut, open, month, night, hour, sunset }`.

## Done
The Q there and back · the terminal, Stillwell, the boardwalk, beach, sea, pier, clock (winter + summer) · Bun Intended · gulls ·
five people, shells + castle, Zaidy's hat, the painter, the sunset · friends on one train + at the clock · pins.
Pictures: `3d/docs/qa/coney-*.jpg`.

## Speed (LOW, this machine, software WebGL, pairs run side by side, the rides included)
Two pairs, Coney Island's boardwalk against Manhattan's Broadway, on foot: scripts 8.7 + 9.3 ms against 10.1 + 9.7 ms;
triangles 189k against 274k; draws 165 against 136; the whole software frame 246 + 238 ms against 242 + 225 ms (about 4 % slower, inside the
spread between runs). Not measured on a real phone. The rides are ~50 of the draws: merging the wheel / coaster / booth parts on
LOW is the next saving.

## Left
1. A finger test on a phone: the ride, the order, a shell (the tests play by pad).
2. Friends don't see the food in her hand (needs a pose code: useit / foot, which wait for ci/landing).
3. A whatsnew note, on the day the switch goes on (golden rule 13: one note, big): "Stay on the Q past Kings Highway."
4. A summer look pass in May (light clothes + umbrellas are in; `force.month = 6` shows it).
5. By car: not built. Nobody finds parking there.

## Open on the merged branch (the rides': `ci/coneypark`)
`coneyparkpals` fails: a friend's connection drops while they ride the coaster together, and the other screen still sees her
seat taken 40 s later. Failed 3 of 3 full runs, one of them on `ci/coneypark` 749bc0fe8 itself. `coneyparkmp` (two strangers)
failed the same check once with six pages running and passed alone.

## Found on the way (not ours to fix)
Every `foot.start` leaves ~11 textures of her own figure on the graphics card (the bones of the skinned Lulu: no skeleton
`dispose()` in `lulu/person.js`, which is in ci/landing). `coneyleaks` measures it as its control.
