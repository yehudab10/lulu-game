# The moon, part F: the flight there and back

Plan: `ci-moon.md`. This is what came of part F, where it is, and what it costs.

## What is where

| file | what |
| --- | --- |
| `moon/far.js` | the parts `m_burn m_coast m_turn m_down m_out m_in m_back m_land`, who draws the outside when (`take` / `give`), the change of axes (`rebase`), `land(r)`, `made(r)`, the net |
| `moon/far-data.js` | seconds (`PART DOWN UP`), the strip's numbers (`FAN R SUN`, the same as in the baking script), every word (`W`) |
| `moon/far-moon.js` | the moon from low up: one draw. `ball` = its edge bent so that it is a ball before it is a ground, `dawn` = the sun comes up over it, rims first |
| `moon/far-ship.js` | the Kneidel on its legs (`landerSteps`), the second booster (`second`), somebody else's Kneidel (`lightShip`, 406 triangles) |
| `scripts/space/moon-far.py` | bakes `3d/assets/space/moon-far-*.webp` (about 100 s) |
| `scripts/space/moon-far.js` | the far moon alone on a bare page, in seconds |
| `scripts/space/moon-far-game.js` | the whole flight in the real game, stepped by hand: pictures of any second, `land`, `perf:a>b` |

## How it is one shot

Three stages, one at a time: **earth** (she hangs over Earth, which gets small), **moon** (far-moon.js, Earth over its edge), **ground** (G's ground, in its own metres). Between them only the axes change, and only while nothing but stars and
Earth is in the window: `rebase(A)` turns the room, Earth, the sun and the stars by the same turn, so the picture stays. At the end of the coast Earth is as big and stands
as far from the sun as `ground-data.js › SKY` has it, so nothing jumps when the ground takes over. Where the ground's yaw and the strip's differ (136°) everything turns together.

- `r.mf` is this flight's own record, `r.moon` what everybody on the moon shares. An ordinary flight has neither.
- `take(r)` puts our `r.out.draw` and `r.skin` in place of the ride's; `give(r)` puts them back, the room over Earth, the bubble off. After it the ride's own `belt` begins.
- The station isn't built on a flight to the moon: our `later` entry wraps the ride's own ones. So `far.js` must stay the first line in `all.js`.
- `G.glow` follows the lens: 0 in the cabin, 1 outside, blended while it goes through the window.
- While `r.at === "out"` nobody can take the bubble off her.

## land(r)

For who comes back after a refresh. From the lift on, once `r.ready >= 2`: makes at once whatever isn't made yet (`made(r)` says whether everything is there), changes over without the flight, and she stands at the foot of the ladder. Then
`begin(r, at)`; left alone it does that itself after 0.6 s. The way home from there is the same as after a real flight.

## The net

A part that breaks or takes too long (`MOST`, orbit/net.js): on the ground or on the ladder her own seat and the start (`m_back`); anywhere else, or a second time, over Earth, and the ride's own net has her from `belt` on.

