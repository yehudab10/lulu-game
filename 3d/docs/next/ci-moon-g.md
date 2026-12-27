# ci/moon-g: the ground of the moon, her walk, her prints

What it looks like up there and how she moves. The joints with the others are in `ci-moon.md` §3; this is what lies behind them.

## Where what is (`3d/js/features/space/moon/`)

| file | what |
|---|---|
| `ground-data.js` | all numbers: sun, Earth, ball, walk, bloom (`GLOW`), her words |
| `ground-form.js` | the heights, craters, 300 stones, how much sun every place gets. Only from `GROUND.seed`: the same on every screen and every quality |
| `ground-look.js` | light (`TONE`), dust map, hills (one draw), boulders, the shadow map's lookup |
| `ground-scene.js` | puts it together → `G`; the shadow pass (four squares in one map) |
| `ground-walk.js` | `Walker` (where she is) and `Stepper` (how her legs do it) |
| `ground-prints.js`, `ground-dust.js` | prints (hers, other people's), dust that flies in a bow and falls |
| `ground.js` | begin / end, the camera, `m_walk`, the way home |

## For the others

- `paint(G.L)` gives the sunlight. Don't tune white by hand: `G.L.uRSunC` is right for all three qualities (the ground itself is a little darker on LOW and MEDIUM, `TONE.tier`, because it has fewer fine shadows there).
- `G.glow(u)`: 0 = the ride's soft glow, 1 = no air, only lamps and the sun bloom (HIGH). `begin` sets 1, `end` and `dispose` 0. When she goes home it stays 1 for `m_in`: the flight takes it down.
- `G.cast(obj, "her" | "ship" | "still" | "live" | false)`: real shadows. While she has one, the game's soft spot under the feet (LOW) is left out.
- The bubble round her head has a stronger rim, a streak and a spot of sun out here: `uGlass` in `orbit/suit.js`, 0 everywhere else, and 0 is the old picture to the pixel. The ground sets it to 1 for whoever is cast as "her" and back to 0 when the walk ends or the ride breaks off. Another figure in the same suit can have it with `material.uniforms.uGlass.value = 1`.
- `G.look({ camera, … })` has to run with the camera that draws: it also decides which hills are drawn. A second camera needs its own `look`.
- When a ride breaks off, the walk ends itself (`end(r, true)`, from the ride's trash): her last prints are saved, there.js isn't told that she went home.
- `renderer.info` forgets the shadow pass. Count `G.st.cast.calls` / `.tris` on top.

## Numbers (ground + her + her shadow, no ship)

The heaviest view a player can turn the camera to: 60 places standing and 20 of them at the top of a held jump, 8 directions, 9 pitches (test `moonworst`).

| | draws | triangles | limit |
|---|---|---|---|
| LOW | 21 | 31.1 k (844x390), 30.4 k (390x844), 31.0 k (1280x720) | 32 k |
| MEDIUM | 29 | 56.9 k (844x390) | 60 k |
| HIGH | 29 | 76.8 k (844x390) | 105 k |

- Looking steeply down happens in play: the drag goes to 60°, and half the lens comes on top.
- Drawn: the slices of the hills the camera sees or the rings round her, whichever is less, and always the nearest ring (`Moon_near`). Stones outside the picture are left out one by one (`pick`). On LOW and MEDIUM pebbles farther away than 200 times their size are left out too; they shrink to nothing over the last quarter of the way there, so none pops.
- On LOW her small pieces and the box on her back throw no shadow.
- Lunch and the flag on LOW, the whole picture with the things on the table: at most 29.9 k and 36 draws.
- Making it: 0.8–1.3 s in 800–930 pieces, the longest 10–25 ms on the loaded test machine.
- Jump: tapped 2.9 m / 3.8 s, held 7.5 m / 5.9 s, out of a run 6.7 m / 5.4 s. Lope 3.6 m/s, 71 % of it in the air. A boot that is down moves 1 mm.
- 200 prints are 1.6 KB in the save.

## Look at it

- `node scripts/space/moon-ground.js out.jpg [tier] [WxH] [views]`: the bare ground in seconds. `CAKE=60` compares the cut hills with the whole ones.
- `node scripts/space/moon-ground-walk.js out.jpg [tier] [WxH] '[plan]'`: her in the game, step by step.
- `node scripts/space/moon-glass.js outdir [tier] [rev]`: the regular walk outside with the bubble of `rev` and with today's, compared dot by dot.
- Tests: `moonground`, `moonprints`, `moonworst` (TIER, VW, VH; helper `scripts/space/moonlib.js`).

## Left

- When she squats deep, her trousers can come through the back of the tunic for a moment (landing uphill).
- Not measured on a real phone.
