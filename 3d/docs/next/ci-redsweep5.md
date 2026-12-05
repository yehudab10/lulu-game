# ci/redsweep5 — red sweep 5 (full suite #4, main 2408ba13)

| test | GAME / TEST | cause → fix |
|---|---|---|
| sweeproad3 "no flat glitch" (f20592 / f20676, lap ≈ 12.9 km) | GAME | On the highway the chase cam checked NOTHING between the car and the lens (`cam.carClip` only works in towns / rest areas / JFK). After a spin, or with a vehicle tailgating, the lens sat INSIDE a traffic vehicle: one flat colour (the CI picture: a dark road-coloured wall; a local lap: near-black frames twice), and a lap log showed the lens inside a tailgating gang car for ~150 frames (~5 s), plus cops / the school bus / a road-rager passing through it. → `core/camera.js` › `trafficClip`: an upright padded box per nearby traffic vehicle (`ctx.traffic.cars`, its `spec.len` / `halfW`; tall if mass ≥ 2.5 or len > 6.5) on the line pivot → lens brings the lens in to her side (≥ 1 m), easing back out like the town walls. Everywhere, not just the highway. New test `lenstraffic.js` (truck / sedan / bus / van stopped right behind her: the lens is outside them, and the picture isn't flat; without the fix the truck + bus cases fail). |
| qacar "on the highway the chase cam has no walls to check" | TEST | follow-up to the above: a car behind her now (rightly) brings the lens in → the check clears traffic first. |
| unstuck2 "guest inside a tree: the automatic rescue" | TEST | the nearest tree (r ≥ 0.8) to the guest's spot now lies past the fence line (highwaylook's roadside); foot's bounds walk her back ~9 m from there, so she was never inside anything → the check picks a tree with \|d\| ≤ 36 m (the walkable verge). A diag prints on failure. Reproduced 3/3 before, green after. |
| unstuck "ramp + rest area: no flat glitch" | — | green in full suite #4 (job unstuck,…) and in the gate run on this branch; redsweep4's 68da70b (sample her spot on foot) covered the snow-white stretch. |
| friendsride "RIDE WITH never appeared" | — | not reproduced: passes alone (383 s). Batch-only, as redsweep3 noted (B's page gets `peers: []` in the everyone world after a batch). Left open. |

## Left
- cardoors "OUT: walking as fast as before (≤ 0.75 s)" was 1.03 s once on a CI machine (0.5 locally) — a slow-machine timing, watch it.
- The chase cam still has no check against the highway's STATIC roadside things (barns, billboards, tree lines from highwaylook) — the probe found
  none near the failing spot, and the lens sits ~6 m behind the car on the road, so only a car that leaves the road could reach them.
