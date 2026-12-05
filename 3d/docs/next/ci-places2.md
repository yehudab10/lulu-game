# ci/places2 — every place says what it's good for, and more places are good for something

## Plan (≤ 15 lines) — built as planned
1. 📍 `ctx.pins.good(fn | id | RegExp, line?)` + `goodOf(p)`: one plain line per place under its row on the 📱 🗺️ Map.
   Lines live in `features/goodfor/data.js › LINES`, each read from the code that does it; shop lines add TODAY's special.
2. ✨ Boosts say where they came from (perks: the strip's title / aria-label, 📱 › ✨ Boosts rows; `FROM` in perks/data.js).
3. New uses (`features/goodfor/`, hooks only — no edits in the places' folders): 🏥 urgent care: a check-up (hearts to
   full, 15, once a real day, no charge when fine) · 🚓 precinct: the Neighbourhood Watch sheet → 🕶️ (free, once a day,
   not while wanted) · 🏛️ PERMITS window: a parking permit (20) → her cars in that town never towed for a real day ·
   🏦 bank: a safe-deposit box (40 once) = a 2nd stash of 6 · 🎳 a finished game → 😎 (once a day) · 🎓 the yeshiva's
   coffee room → ☕ (once a day, not Shabbos / fasts) · 🅿️ a rest area: the car stopped 5 s → 💤 😴 45 min (once a day).
   New ✋ stand on free floor beside one of the room's own (`placeNear`: rt.collide + clear of other ✋).
4. 🏘️ More than one home: the LOCALS' PRICE (perks `discount()`: 5 %, ≤ 20 a buy, on top of Charm) in a town where she owns
   a home; the realtor's line (perks HOME_LINE) + her homes' pin line say it.
5. Test `scripts/tests3d/places2.js`. Nothing pays coins.

## Left
- The hotel (ci/hotel) isn't on main: its line belongs on that branch — `ctx.pins.good("<its pin id>", "A room → Rested + breakfast · your stash")`.
- The Avenue M Ballroom + the Lookout got no new use (the ballroom is an evening outdoor scene in features/family; the
  Lookout has no pin). The bar has perks but no Map pin.
- The rest-area nap is checked in the test with the lot flag when the build has no rest area in reach of the test car.
