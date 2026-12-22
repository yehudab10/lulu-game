# ci/glowup2 — hand-over (look + motion, round 2, started 2026-12-22)

## Batch 1 — outdoors

| # | what a player saw | cause → fix |
|---|---|---|
| 1 | Grass flashing over streets and squares for a frame at a time (Jaffa Gate, Tel Aviv, the farm's dirt gone at night) | the ground was ONE 1.8 km quad, streets one 500 m quad: no depth precision near the lens → a grid / pieces ≤ 36 m (`world.js › buildGround`, `town/build.js › strip`) |
| 2 | The Wall at night: a flat orange slab | a glow painted over the stones → their own colours turned up warm (`oldcity.js › tick`) |
| 3 | Kumquat Park: blank blue / cream bands for windows | panes, frames, blinds, lit + dark rooms (`campus/build.js › panes`), the signs' own shader |
| 4 | Night streets with no light on the ground | wider, warmer pools (`town/build.js`), lamps every 25 m in Jerusalem / Tel Aviv (`lampGap`), a place's own lamps (`ctx.atmos.addLamps`) |
| 5 | The tunnel mouth: a black triangle either side | the bank's open end → a stone wing wall (`tube.js`) |
| 6 | Jerusalem / Tel Aviv: bare sand between the buildings | `pave: 1` |

Surveyed and left alone: the farm by day, inside the tunnel. Pictures: `3d/docs/qa/glowup2-*.jpg` (before left, after right).

**What it costs (main → here; software rendering, only the comparison counts).** The ground alone, old / new swapped 120 × in one page (LOW,
highway): 8.60 → 8.60 ms a draw of the scene. perf3d MEDIUM: cruise 224 → 214 draws, highway 265 → 249, town 151 → 151, on foot 330 → 332; LOW
(3 runs each): highway 252–259 → 251–261, on foot 253–264 → 255–268; triangles ± 2 %. Shader programs level (3 runs each). perfroute, the
longest frame (3 runs each, ms): PLAY 1010–1235 → 669–1175, Lakewood 421–543 → 356–905, JFK 510–806 → 620–1046: the machine's noise is as big
as the differences; JFK's longest frame does the same work on both sides (20 programs, 51 textures, 439 buffers). perfstart, PLAY → control:
desktop 2.0–2.8 → 2.3–2.5 s, app 4.7–7.1 → 4.8–5.6 s. Garbage a frame: level. Jerusalem's / Tel Aviv's streets: the town's own draws level at the same spot
(all lamps = 2). NOT measured: HIGH, a real phone, the campus / farm at night as a perf scene, the campus's one-sided glass after its last fix.
`towntraffic` (Midwood: moving cars overlap) is red on plain main too (1 of 2 runs; here 3 of 3): the obstacles are identical on both sides
(8,257, same positions); it's what `ci/traffichit` fixes.

## Batch 2 — motion: reviewed, repaired and carried on in `ci-glowup3.md` (what follows is how it stood before)

`ci/glowup2` = main + these files only. **Tested: one run of `posemotion` (2026-12-22), 7 of 8 checks green, one RED:** Lulu's wrists are 0.18 m from
the cuffs (the limit is 0.17; the cop's 0.13): tune `CUFFED` for her rig and look at it, don't loosen the limit. Green there: no hand or foot jumps
through a pose change (worst 0.29 m a frame), the sit's time and end, straight into it after a jump, bubbles apart.
**Not run at all:** every other test, the crouch and the stroke, the bench, the real arrest scenes; no picture or strip has been looked at.

| what | where | to check first |
|---|---|---|
| Poses ease into each other (they switched in one frame, for everyone): a change keeps where the limbs were and lets the difference fade, 0.24 s; sit / stand 0.42 s with the weight forward; moved > 0.9 m in one frame or unseen 0.6 s = straight in | `core/people.js` (`poseKey`, `smooth01`, `actWeight`, `SIT_S`, `POSE_S`; `Person.update` › `from`) · `lulu/person.js` › `blendPose`, `sitK` | rooms full of seated people on entry; `talk` flicking on / off; tests that read a pose one frame after asking |
| `cuffed: true`: hands together in front (the cuffs floated, her arms hung) | `people.js › CUFFED` (angles GUESSED), arrest / jail / crew / places/out / foot's arrest | the wrists really meet the cuffs at (0, 0.86, 0.2): `posemotion` measures it; tune `CUFFED` on both rigs |
| Sitting on a bench: real steps to it (no sliding), the last of the turn eased | `useit/index.js › stepTo`, `sit` | `useAt` everywhere: the "both palms up" before each gesture is gone |
| Petting: she crouches and strokes (it was hearts over a stiff girl); a hen / lamb at the farm too | `useit › GESTURES.stroke`, `crouch` in `lulu/person.js`, `pets/world.js › doPet`, `farm/live.js › petIt` | the skirt while crouching (always modest); her hand reaches the animal; `free: true` = the stick ends it |
| Two street bubbles never lie on each other (the thieves' pictures) | `foot/bubbles.js › updateBubbles` | upright phone, three speakers |

Test for all of it: `posemotion`. Strips: `GLOW_STRIP=12x3`, before = the same command in a worktree of main.
Then `node scripts/runlocal.js --close`, and perf before landing: `perfroute` + `perf3d` LOW + MEDIUM (rooms full of people) + `perfstart`.

## Not started

Handing something over (the giver's and the taker's hands meeting), opening a door by hand, walking a pet, getting in / out of the car
(both have a door beat already: `foot/index.js › updateGetIn / updateGetOut`) · dark cars flat at noon · route's helper never seen ·
Manhattan's window grid + empty pavements · draws of a stranger's house (~170) and the pet shop (~100).
Not to touch while it waits for the owner's yes: `ci/traffichit`'s files (`openworld/towntraffic.js`, `homes/crowd.js`, `core/idles.js`, `interiors/fx.js`).

## How to look
`GLOW_AT` helpers: `__put(x, z, heading, pitch)` (town metres), `__farm` / `__campus(x, z, look x, look z, pitch)`, `__lap(s, d)`;
`GLOW_TIME=noon,night`; a name ending in `!` = a motion (its js runs once, then `GLOW_STRIP=<n>x<every>`). The farm, campus and tunnel need
`GLOW_QUERY="&enable=all&farm=1&campus=1&manhattan=1"`. The first two spots after a start may be taken before the town stands: put a throwaway first.
