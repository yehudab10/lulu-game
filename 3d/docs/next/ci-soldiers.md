# ci/soldiers — 🪖 soldiers on the streets of Israel (roadmap 62, the owner 2026-12-07)

## Plan (≤ 15 lines)
1. `features/soldiers/` behind `data.js › SWITCH` (off; `?soldiers=1`; a test page only with `&enable=…soldiers…`); live only in an
   `il` town (`ctx.region` il + Jerusalem / Tel Aviv), never Dina, never a party.
2. Figures: ONE instanced rig of the crowd's own `npcMan` (homes/rig.js — ~6 draws for every soldier) in olive + a merged kit per
   piece (cap, beret in the strap, radio, daypack, the huge pack, ponytail, boots on the legs, a hand prop) — drawn only ≤ 60 m.
3. Routes + posts + off-duty people + scenes are DATA in `data.js` (street-relative, the town's local frame).
4. Trouble abroad today (inventory below) → a soldier who SEES it (range + cone + `plan.js › sightBlocked`, like the crowd's) →
   a whistle + the pair walks over + a warning bubble; again within 4 min → a black card, she's sat on the nearest bench, 20 s
   cool-down (trouble refused with a line), a react deed (Dodah Ruchie hears) / else one text; the 3rd that day → "You again?".
5. ✋ on any soldier (not the Kotel's two): say hi · ask the way (they point + 📍 ping) · (react on) be nice / pull rank.
6. Ambient scenes (≤ 1 every 5 min, she's near, nothing else on): the scooter on Ben Yehuda, the falafel line, the runaway ball.
7. Pure rules in `rules.js` (strike ladder, sight, scene gate) → `soldiersrules`; played checks `soldiers`.
