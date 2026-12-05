# ci/places2 — every place says what it's good for, and more places are good for something

## Plan (≤ 15 lines)
1. 📍 `ctx.pins.good(id | RegExp, line | fn)`: one plain line per place ("Sleep here → Rested: one crash forgiven") shown
   under the place's row on the 📱 🗺️ Map. Lines live in `features/goodfor/data.js`, each read from the code that does it.
2. ✨ The boosts say where they came from (the strip's title, the toast, 📱 › ✨ Boosts rows: "· from the bakery").
3. New uses (`features/goodfor/`, hooks only — no edits in the places' folders):
   🏥 hospital desk: a check-up, hearts to full (coins, once a real day) · 🚓 precinct: sign the Neighbourhood Watch sheet
   → 🕶️ (free, once a day, not while wanted) · 🏛️ city hall PERMITS window: a residents' parking permit → her cars in that
   town never towed for a real day (cars.safeSpot) · 🏦 bank: a safe-deposit box (rent once) = a 2nd stash · 🎳 lanes: a
   finished game → 😎 Charm (once a day) · 🎓 yeshiva coffee room: a free cup → ☕ (once a day, not Shabbos / fasts) ·
   🅿️ rest areas: stop the car a moment → a power nap → 😴 (once a day) · 🛒 shops' pins show TODAY's special.
4. 🏘️ More than one home: LOCALS' PRICE — 5 % off (≤ 20 a buy) at every till in a town where she owns a home; the realtor's
   line + the home pin say it. A home in each town = locals' price + a bed / fridge / stash / hide-out in each.
5. Test `scripts/tests3d/goodfor.js`… named `places2.js` per the brief. Nothing pays coins.

## Left
- The hotel (ci/hotel) isn't on main: its pin line is for that branch (`ctx.pins.good("jfk:hotel", "…")`).
