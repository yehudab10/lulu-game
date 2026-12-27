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

If the flight's pieces come too late after a refresh, there.js puts her on a bare ground (`Ground.drop`). Then `warm` keeps its hands off her shadow, and when she wants to go home `adopt(r)` puts the Kneidel on that very ground and makes it the flight's: `m_in`, `m_back`, home, as always. (While she walks there is no ship to be seen.) If even then something is missing: the ride's own way home at once.

## The net

A part that breaks or takes too long (`MOST`, orbit/net.js): on the ground or on the ladder her own seat and the start (`m_back`); anywhere else, or a second time, over Earth, and the ride's own net has her from `belt` on.

## Windows, shadow, light

- While one can look in (`C.open(true)`) the hull has a real hole at every window and at the door (`CUT` in far-ship.js). A window without a hole shows the painted back of its own pane: a flat pale disc.
- The ship throws its shadow from 50 m up to 50 m up (`stand`, slot "live"; standing still, `G.pod`). `dark(G, o)` takes a shadow away **and** takes the thing off the shadow layer: `G.cast(o, false)` alone leaves it on, and then it is drawn into everybody else's shadow squares.
- The sun goes by behind her at `m_turn` 1.9 s: a slow swell on the brass (`F.swell`, about 1.5 s up and down), nothing at all with reduced motion.
- `F.ours` = how much of the cabin's light is ours: it comes in over the first two seconds of `m_burn` and leaves in the last two of `m_back`, so neither joint is a step.
- `warm(r)` makes the shadow pass' shaders before the flight. The people's and the visitors' own shaders are made on purpose in `m_coast` at 1.5 s (shared.js › `ready`), when only Earth is in the window.

## Measured

LOW, 390x844, picture and shadow pass of the same frame, the biggest of each part (plan: 45 k triangles, 35 draws):

| part | draws | triangles |
| --- | --- | --- |
| window | 27 | 39.8 k |
| m_burn, m_coast | 19 | 30.4 k |
| m_turn | 18 | 37.5 k |
| m_down | 29 | 37.5 k |
| m_out | 31 | 39.1 k |
| m_in | **40** | 42.7 k |
| m_back | 35 | 39.2 k |

(window: the shadow pass there is the warming up, once.)

MEDIUM (plan: 55 draws, 90 k): the most is `m_in` with 46 draws and about 98 k triangles (of these 15 k in the shadow pass, everybody's things together), `m_out` 41 and 89 k, everything else under 88 k. HIGH (80, 160 k): 46 draws, 111 k.

Seconds: there 57.2 (8 + 12.6 + 19 + 17.6), out 11.2, in 7.6, back 34. Who has been there presses once and is at the moon's edge after 14 s instead of 40.

One shot, at sixty steps a second (`cut:` in moon-far-game.js): from one step to the next the lens moves at most 0.25 m, the stars turn at most 1.9 degrees (in `m_in`, when she gets in), Earth's size changes at most 0.08 degrees. The only jump of Earth is in `m_turn` at 1.7 s, while it is behind her.

## Tests

`moonflight` (there and back, `land()` twice, nothing left behind, an ordinary flight after it), `moonnet` (every part breaks once; the skip). `scripts/space/moon-far-game.js` takes pictures (`m_down@14.5`), measures (`perf:a>b`, `"each":true` for every frame) and looks for cuts (`cut:a>b`).

## What is left

- `m_in` on LOW is 40 draws for a plan of 35, and on MEDIUM about 98 k triangles for a plan of 90 k: ground, cabin, hull, her and the picnic at once.
- On a bare ground (above) the Kneidel appears only when she steps to the ladder.
- Nothing here was measured on a real phone: software drawing only, so frame times are the script's own work, not the picture's.
- If the moon's pieces come so late that the straps are already on, their first drawing happens in flight and not behind the straps.
