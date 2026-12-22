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
