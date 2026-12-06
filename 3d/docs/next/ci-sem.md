# ci/sem — 🍋 Midreshet Tequila, a parody sem in Jerusalem where Lulu is ENROLLED (owner, 2026-12-06)

> "Add Midreshet Tehila and parody it as Midreshet tequila sem in Jerusalem where Lulu is in sem somehow."

## Plan (≤ 15 lines)
1. LANDING 1 — the campus + the office + her bed. `features/sem/` (id `sem`, `SWITCH.on = false`, `?sem=1`; a test page only
   with `&enable=…sem…`). The lot: across Yaffo St from the shuk (local x 30…118, z −228…−132 — empty ground behind the
   Yaffo shops + the skyline row; claimed in AGENTS › Town lots); a 20 m lane from Yaffo's sidewalk (z −180…−160, opposite
   Machane Yehuda St, where the tram's trackway is open) to the arched gate with THE SIGN + the small sign correcting it.
   Code-built in Jerusalem stone (jerusalem/geo.js Parts, a few draw calls): the main building (office · classroom · dining
   room), the dorm, "the other sems" (three closed doors), the guard's booth (Avi knows every girl by name), olives,
   benches, terraces stepping up behind. 📍 on the 📱 Map with its "good for" line. Inside on the interiors engine:
   `semMain` (the menaheles' office: the list — "You're on the list. You're also eleven weeks late." — / "what do I have
   today") and `semDorm` (the Eim Bayit's desk, the hall, HER room: three roommates, a bunk, a too-small closet, a window).
   Her bed is one of Jerusalem's `beds` (kind `dorm`, owner `sem`) on THE ONE stays engine (ilhotel): free, sleep → Rested,
   the next run abroad starts there; booked elsewhere → the same "cancel and stay here" the other desks use.
2. LANDING 2 — curfew (the Eim Bayit's door after 23:30 Israel's; on time → a warm line; late → she owns up or sneaks to her
   room past the Eim Bayit's view cone — caught = a talking-to + tea, never a fine, always her bed), a class on its hours
   (the comedy is the FORM: the tangent, "is this on the test", the highlighters → ☕ Coffee from the urn, once a class),
   her chessed (Mrs. Ganz next door: a small visit a day → 🍽️ Fed + her name on the board; the first one is earn's small
   first — no repeatable coins), Ima's texts about sem, Dodah Ruchie on "the sem girls", the dining room's schnitzel.
3. LANDING 3 — polish from my own screenshots (phone upright + sideways), docs, What's New (small).

## Landed
- Landings 1 + 2 went in together (the campus, the office + the list, both rooms, her bunk on the ONE stays engine, curfew
  + the sneak, class, the schnitzel, Mrs. Ganz's chessed, Ima's texts, Ruchie's desk row, the area sign) — behind the switch.

## Left
- (done 2026-12-06: the coordinator looked at the pictures, THE SWITCH is ON and the note below is in notes.js.) It was: THE SWITCH is off: the owner looks first. When it goes on, add this ONE What's New note (small, at the top of that day):
  `{ id: "sem", date: "<that day>", kind: "small", emoji: "🍋", title: "You're in sem!", where: "sem:campus", text: "Ima
  signed you up for Midreshet Tequila in Jerusalem. Go to class, sleep in your bunk, help Mrs. Ganz. Curfew is 11:30!" }`
  (it isn't in notes.js yet: a note for a page nobody can see would be a note about nothing).
- Not done: a shared (party) sem — the rooms are solo; Shabbos at sem (the dorm just says it's Shabbos); a Shana Bet track.
- Couldn't verify on a real phone — only the test browser's 390 × 844 / 844 × 390 screenshots.
