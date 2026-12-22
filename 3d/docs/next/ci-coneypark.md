# 🎢 Coney Island, the rides + games (`ci/coneypark`, roadmap 50) — hand-over

Look at it: `3d/?coney=1`, ▶ PLAY, `__lulu3d.ctx.coney.go("coaster")` (or `slow`, `skee`, `rings`, `prizes`). What it is: FEATURES.md ›
coneypark, how: ARCHITECTURE › Coney Island's rides. The place, the food, the beach, the people: `ci/coney` (merged in here).

## Done
All five attractions, played through their real controls by keys, by finger (upright + sideways phone) and by controller; alone,
with a friend, with a stranger. The ride's picture has a flash after dark and prints for her wall (3 coins). Bodies move with
the train. SCORE and "Find a car to borrow" are off in the whole place (`coney/index.js › quiet`).
Pictures: `3d/docs/qa/coneypark-*.jpg`.

## Speed (this machine, software WebGL; the rides shown / hidden, 6 pairs a spot; median frame)
| where she stands | LOW | MEDIUM | triangles LOW (rides hidden → shown) |
|---|---|---|---|
| the boardwalk by the clock, the whole park in view | 212 → 211 ms (pairs −7 … +8 %) | 302 → 312 ms (+3 %) | 88k → 119k |
| right in front of the coaster (measured last, after the pass below) | 172 → 190 ms (+10 %) | 260 → 296 ms (+14 %) | 78k → 112k |
| the beach, looking back | 164 → 172 ms (+5 %) | 232 → 245 ms (+5 %) | 89k → 117k |

The pass on the coaster: all planks in one draw, a light version of them from the boardwalk, matte materials below HIGH. It took LOW
from +12 to +10 %; MEDIUM didn't move (13 → 14 %, inside the spread). What costs there is the number of thin beams, not lights or draws;
merging by section made no difference. The whole place against Manhattan's Broadway (ci/coney's 4 pairs, before this pass): LOW level,
MEDIUM ~7 % faster, which the coordinator accepted.

15–22 draws more; all five updates together < 0.05 ms. Not measured on a real phone.

## Left
1. Giving a prize to a friend: the game has no way to hand a thing to another player yet, so nothing was built.
2. The `extra` plot has a fenced lot with a sign (`lot.js`): room for one more ride.
3. `kit.js › headUp`: levels her head before a ride's frame because `lulu/person.js` adds its nods up (fixed in ci/glowup3). Once
   main has that, take `headUp` out if the check "her chin is up" (`coneypark`) stays green without it.
4. A real phone: fingers + speed.
5. The station's roof doesn't keep the rain off (the booths do: `ctx.atmos.roof(on)` while she plays).

## Good to know
* With another player near, the train runs on the shared clock: she may wait up to ~40 s for the next one, or ~50 s for the next
  race. With nobody near she never waits.
* A test page with two players runs at ~6 frames a second here: `coneyparkmp` / `mp2` / `pals` take 5–10 minutes each.
