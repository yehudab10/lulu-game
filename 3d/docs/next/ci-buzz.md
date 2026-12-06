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

## Left
- everything (just started)
