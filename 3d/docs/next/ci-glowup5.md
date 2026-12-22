# ci/glowup5 — hand-over (the leftovers of the glowup rounds, 2026-12-22)

| what a player sees | where | before → now |
|---|---|---|
| Black, navy and wine-red kerb cars have a shape at noon | `town/carshape.js` (the near build's shader) | a flat dark cut-out → more sky mirrored in dark paint, a soft line of light along the shoulder; by the sky's own light, so next to nothing at night; light paint untouched |
| The route's helper is there | `route/index.js › HE'S REALLY THERE` | a line in the books → 19:00–22:00 game time (not Shabbos / Yom Tov) he stands at the machine of hers nearest to her (≤ 45 m) and works on it, a case by his feet. A picture only: what he collects is `rules.js`, untouched. Her screen only, like her machines |
| Townsmen have knees | `homes/skinrig.js › cutTube` (from `ci/glowup3-knees`, kept) | a trouser leg was one straight stick, sitting and walking → a thigh and a shin (two rings cut into the leg at the bake; no new model, no new draw) |
| Mottel, the lunch line and the helper wear their own colours | `route/index.js`, `route/cart.js` | the colours were given to `Shirt` / `Pants`; this model calls them `Top` / `Bottom` |

Pictures (before on top, now below): `3d/docs/qa/glowup5-darkcars.jpg`, `-knees-sit`, `-knees-walk`; `-helper` is now only.
Strips: `POSE_TAG=after POSE_ONLY=cars` · `=people` · `=helper` with `POSE_QUERY=",route,market"`.
Not done, on purpose: the two-player prison scheme (optional). Other rooms' `npcMan` given a `Shirt` colour still wear white (one place outside route: `playershops/depot.js`).

**Tested:** `runlocal.js --close` 70 of 70 green; after merging main: core, platform, posemotion, route, routecart, whatsnew, town, towntraffic, trafficyield, homes, alive, shops3, cardoors green.
**Speed (LOW, software rendering; main → here).** On foot, final code, 8 balanced pairs: 190 → 189 draws, script + render 8.5 → 8.1 ms. Before that, 9 pairs whose order was not balanced said
9.5 → 10.1 (worse in 6 of 9): not seen again. Midwood's sidewalk (9 pairs) 10.15 → 10.15 ms. 3 pairs each, medians: town 7.3 → 7.9, interior 6.9 → 7.0, party 8.9 → 9.4 ms, runs overlapping.
The knees: +100 vertices / +200 triangles a man, 30 walking people draw in 14.7 → 14.8 ms, making one 0.1–0.4 ms longer, once. NOT measured: MEDIUM, HIGH, a phone, the helper on screen (one person + one box).
