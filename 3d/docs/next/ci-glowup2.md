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

## How to look
`GLOW_AT` helpers: `__put(x, z, heading, pitch)` (town metres), `__farm` / `__campus(x, z, look x, look z, pitch)`, `__lap(s, d)`;
`GLOW_TIME=noon,night`; a name ending in `!` = a motion (its js runs once, then `GLOW_STRIP=<n>x<every>`). The farm, campus and tunnel need
`GLOW_QUERY="&enable=all&farm=1&campus=1&manhattan=1"`. The first two spots after a start may be taken before the town stands: put a throwaway first.
