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
- `G.look({ camera, … })` has to run with the camera that draws: it also decides which hills are drawn. A second camera needs its own `look`.
- When a ride breaks off, the walk ends itself (`end(r, true)`, from the ride's trash): her last prints are saved, there.js isn't told that she went home.
- `renderer.info` forgets the shadow pass. Count `G.st.cast.calls` / `.tris` on top.

## Numbers (ground + her + her shadow, no ship; 390x844, walking)

| | draws | triangles | limit |
|---|---|---|---|
| LOW | 22 | 29–31 k | 32 k |
| MEDIUM | 28 | 59.6 k | 60 k |
| HIGH | 28 | 70–74 k | 105 k |

- Only the slices of the hills the camera sees are drawn (one range of one list, still one draw). Looking steeply down draws all of them: then LOW is about 39 k (worked out from the parts, not measured).
- Making it: 0.8–1.3 s in 800–930 pieces, the longest 10–25 ms on the loaded test machine.
- Jump: tapped 2.9 m / 3.8 s, held 7.5 m / 5.9 s, out of a run 6.7 m / 5.4 s. Lope 3.6 m/s, 71 % of it in the air. A boot that is down moves 1 mm.
- 200 prints are 1.6 KB in the save.

## Look at it

- `node scripts/space/moon-ground.js out.jpg [tier] [WxH] [views]`: the bare ground in seconds. `CAKE=60` compares the cut hills with the whole ones.
- `node scripts/space/moon-ground-walk.js out.jpg [tier] [WxH] '[plan]'`: her in the game, step by step.
- Tests: `moonground`, `moonprints` (helper `scripts/space/moonlib.js`).

## Left

- On HIGH the bubble round her head can't be seen in front of sunlit ground (it can on LOW and MEDIUM, and before the sky). It is drawn in `orbit/suit.js`, which the regular trip uses too.
- MEDIUM is just under its limit.
- When she squats deep, her trousers can come through the back of the tunic for a moment (landing uphill).
- Not measured on a real phone.
