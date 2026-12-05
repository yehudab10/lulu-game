# ci/roomdress — set-dressing the civic walk-in rooms (2026-12-05)

Landed on main: the precinct, the courthouse lobby, Courtroom 2B (panelling + drape behind the judge), the booking room's
wall, the hospital, city hall, the bank, the school hallway, the storefronts' one-joke shop room (baked: 92 → 37 calls, its shelves opened up), the pizza shop +
bakery (their soda fridge opened up). Helper: `3d/js/features/interiors/dress.js`
(ARCHITECTURE › Sets › Set dressing). Pictures: `3d/docs/qa/roomdress-<room>-{before,after}-*-2026-12-05.png`.

Draw calls on MEDIUM, as she walks in (before → after): precinct 86 → 101 · courthouse 60 → 72 · hospital 103 → 113 ·
city hall 74 → 80 · bank 65 → 73 · school 62 → 67. The test checks the dressing's own cost (`scripts/tests3d/roomdress.js` › BUDGET: its draws + triangles).

## Found (not from this branch) — worth a look
- **Rooms get ~2× the draw calls after a few visits in one session** (same triangles): on clean main, the bank is 65 calls
  on a first visit and 147 when walked into again after the courthouse, the precinct and the hospital (MEDIUM, quality set,
  no demotion). Players walk into many rooms in one session, so this is a real phone cost. Repro: `SMOKE3D_ONLY=roomdress
  ROOMDRESS_ROOMS=courthouse,bank,police,hospital,bank` and read the "roomdress perf" lines.
- **LOW draws MORE calls than MEDIUM in every room** (fresh visits): bank 65 vs 147, school 62 vs 112, hospital 103 vs 147,
  city hall 74 vs 160 — the opposite of what LOW is for.

## Left
- Wall clocks: `D.clock()` places features/alive's animated clock where the room wants it (it used to add a second one in
  the middle of the back wall, on top of signs); `D.hasClock()` for sets with their own modelled clock.
- The bar (The Thirsty Scholar) was already well dressed — left as it is.
- Also dressed: the roadside rooms (`places/roadrooms-set.js`), the beach (`interiors/beach-set.js`), the clothing shops
  (`clothes/shop-set.js`), the realtor's office (`realestate/office-set.js`); the shop room follows the shop's kind.
- The cell block in law's jail (`law/jail.js`, model `lawCell`) is fine; the precinct EXTERIOR shot (`lawStation`) not looked at.
- Pre-existing failures seen (identical on clean main, not from this branch): `courts` "hearing 2 plays line by line";
  `cityhall` "the visit: no jump glitch" (the camera jumps ~3 km as she walks out to footRun) + "using every hot-spot
  pays / costs nothing" (the Taxes window takes 20).

## Survey (2026-12-05 ~09:30 UTC, Midwood, door view) — what's still plain
Run it: `SMOKE3D_ONLY=roomdress ROOMDRESS_SURVEY=1` → `smoke-shots/3d-roomdress-survey-midwood-<id>.png` for every room
`ctx.interiors` can open. Left alone on purpose: the houses (`home`, `realestateHouse`, Ima's `luluHome` — ci/housetypes /
decor own them; Ima's house is the plainest of what's left: flat walls, a sofa, a rug), the hotel, casino, lanes, shul,
yeshiva, the JFK terminal, the player shop (shops2's own look layer), the salon cut-scene (`cameosSalon`: the survey's
enter() didn't open it as a room). The ballroom, Fayge's basement, the makolet, Refael's lot office and the car-care shops
aren't walk-in rooms on the interiors engine today (cards / households / storefront claims).
- Pizza shop: the server's speech bubble sits on the menu board (the bubble placer, not the set).
