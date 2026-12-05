# ci/redsweep3 — five reds from full suite #1 (run 47471694579, main 23f0bb0c) + cityhall, qa7

Each fix landed on main on its own; every commit message says whether the GAME or the TEST was wrong, and why.

| test | was wrong | cause → fix | commit |
|---|---|---|---|
| earnjobs (+ earnshared) | TEST tool | `ctx.earnRides.debug.spawn(true)` picked doors ≤ 300 m but the ride tick drops a waving person past 140 m → null rider; lost & found then failed from a random shop with no door within 40 m. Debug spawn stays inside 0.8 × R.lose; earnshared parks A on a house street first | 602dbe3 |
| home | GAME (camera) | cardoors walks her to the door by Ima's house; the line to the camera grazed the house's padded circle → "in at once" = 1.7 m in one frame. camClip reports where the line LEAVES the obstacle (`r.out`); a camera already clear of it glides in (≤ 30 m/s, `CLIP_IN` in core/camera.js) | b870067 |
| realdoors | TEST | the on / off windows were different frames; a shopper (~20 draws) walking by made the difference. Counts the door meshes' own draws per render (same ≤ 3 a cluster; doors = 2) | f39d6c5 |
| places | GAME (cost) | town/life.js e-bikes 200 m+ away drawn as 5.5k-tri far copies (the rider's whole NpcSkin) on top of +19k static from the housefronts. E-bikes not drawn past 96 m (the homes crowd's reach) | 0e4b7b6 |
| friendsride | GAME | "always" opens a group first (≤ 12 s) but a knock gives up at 6 s → "isn't playing right now". It now answers ask-me's wait first (`open: 1`, no "say yes" screen) | 7635352 |
| qa7 | GAME (camera) | camera in her open garage's doorway sat on the dark GarageInside panel (the garage's front corners stand out past its circle). world/home.js `houseCamHit`: the garage front is a wall for her free camera | 6102a39 |
| cityhall (+ qa15) | TEST | the PERMITS window now sells a parking permit (goodfor, ci/places2); tapping through picks "🅿️ Yes · 20". The test marks today's permit as held before using every hot-spot, like its tax bills | (this landing) |

## Left
- **sweepcamera** fails on plain main too: "lakewood: in every room (15)…" — house bubbe,dad,mom,baby (home), facing bubbe,
  the camera 0.09 m from a 6 × 2.6 m wall mesh (clipD 0.6). Probably ci/housetypes' restaged rooms. Not touched.
- **friendsride, later steps** (seen once, only in a batch run, not alone; CI passed them): after both leave the group, B's
  page received NO players in the everyone world (`peers: []`) for 60+ s → the "nobody" / "rush" / 🙈 steps time out.
- **friendsworld** failed once locally at "B: the same car on her screen" (flag & grab's shared claim). It joins by code, not
  through the knock path changed here; CI passed it.
- The "home 2.18 m in a batch" seen once came back 1.13 m in every later run (alone, in the same batch order, and after the
  garage-face check was limited to the foot camera); not seen again.
- The camera hand-over on walking out of rooms ("camera moved … m") belongs to ci/talkcam.
- **Not started** (the coordinator's earlier asks reached this session hours late, after "finish and stop"):
  `roomuse` (walk-off camera glide — likely the same family as `home`; the clip glide here may already help),
  `lanes` (50 draws vs 45 — find what was added since ci/nightlight's 44),
  `seasons` (decorated Lakewood 129.7k vs 115k + car) — probably the same cause as `places`: the town e-bikes' 5.5k far
  copies down the street + the house fronts' +19k static; re-run it on main after 0e4b7b6 before digging,
  `qafriends` (guest hops out of a friend's car while moving → the car moves 4.0 m in one frame; cardoors' passenger door
  is the suspect).
