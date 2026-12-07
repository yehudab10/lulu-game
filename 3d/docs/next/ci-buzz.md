# ci/buzz — substances with a purpose (roadmap 60)

## Plan (≤ 15 lines)
1. `features/buzz/` (`ctx.buzz`) behind `ctx.adult` AND `data.js › SWITCH` (lands OFF; `?buzz=1`, tests `&enable=…buzz…`); never in Dina's mode.
2. Every effect is a perks BOOST registered into `ctx.perks.BOOSTS` (the 📱 ✨ Boosts row + the strip show them for free); gives are quiet (no toast).
3. Engine: `take(id)` → tolerance (`rules.js`, pure) → boosts → an aftermath queued for when the "on" boost ends; a dose record per substance by real day (habit, landing 4).
4. Drinks: the Thirsty Scholar's old "liquid courage" spot (interiors/bar.js) becomes the drink; the TKA Hotel's bar wrapped on `interior:enter` (no hotel edit). 1–2 → Charm + Tipsy; 3+ → Nerve + Too many → Hangover (coffee / Fed clears it).
5. Old courage at the wheel (shield + 2×) is GONE; it now gives Nerve on foot (a knock forgiven — foot's new `footHit` veto hook).
6. At the wheel impaired: the car wanders (controls hook, scaled); now and then a DUI stop (`ctx.law.stop` → lawBust with a breath-test beat → DRIVING UNDER THE INFLUENCE → court). ⚡ AUTO (schlep) drives straight and is never a DUI.
7. Shvitz at the makolet + brownies at Shmerel's van: the shops kit gets an EXTRA-stock hook; `shops:good` → take().
8. Zoom: the Fixer, a 📞 contact (buy a pack, carried); possession at any stop (search), an arrest at JFK security (`airport:scanned`).
9. Landing 4: ceilings (blackout / heart races / sleeps through / the ER), the habit meter (3 stages), the way back (days off, Ima, a check-up, the help line, the meeting at City Hall's Room 4B), DUI escalation (suspension), too-much-of-a-good-thing for coffee + food.

## Done (2026-12-06)
All four landings are built, still OFF (`SWITCH.on = false`). Tests: `buzz` (landings 1–3), `buzzhabit` (landing 4 + `?adult=0`), `buzzrules` (pure).

## Left / not done
- "Shidduch dates go better" with Charm: no player date mechanic exists (the hotel's dates are people-watching) — Charm works at tills + doors.
- Shvitz is only on the makolet's shelf (gas stations have no shop shelf); the brownie only at Shmerel's van (no house party yet).
- Timing: the hotwire + darts read `ctx.buzz.timing()`; the safe dial / lockpick don't yet.
- DUI stops are highway-only (`law.stop` refuses in towns); the blackout doesn't move a game clock (the run just ends at home).
- The ER's own doctor doesn't say the line — it comes as a text from "the ER" after.
- The City Hall meeting is a choice off the notice board (scene of lines), not a separate room.
- `roadevents/zones.js` › `courage()` is an older, unused buff API (no callers) — untouched.
- 2026-12-06: the coordinator switched it ON for the web (`SWITCH.on`); the iPhone app stays off (`SWITCH.app = false`) until the owner's App Store age-rating answer (`store/OWNER_TODO.md`) is changed.
