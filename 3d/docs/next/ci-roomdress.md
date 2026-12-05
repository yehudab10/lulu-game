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
- The bar (The Thirsty Scholar) was already well dressed — left as it is.
- The beach boardwalk, the roadside rooms (`places/roadrooms.js`: Trooper Post 7, the Highway Traffic Court trailer,
  Hatzalah, the Weigh Station, Doc-in-a-Box) are box-built and still plain — next candidates for `dresser`.
- The cell block in law's jail (`law/jail.js`, model `lawCell`) is fine; the precinct EXTERIOR shot (`lawStation`) not looked at.
- City hall's window signs still use emoji in their labels (`cityhall/lobby.js` › WINDOWS) — rule 12 (a): draw them.
- Pre-existing failures seen (identical on clean main, not from this branch): `courts` "hearing 2 plays line by line";
  `cityhall` "the visit: no jump glitch" (the camera jumps ~3 km as she walks out to footRun) + "using every hot-spot
  pays / costs nothing" (the Taxes window takes 20).
