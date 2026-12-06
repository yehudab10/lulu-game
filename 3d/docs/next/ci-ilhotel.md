# ci/ilhotel — Israel stage 4: a place to stay in Israel (roadmap 49; brief `ISRAEL.md` › `ci/ilhotel`)

## Plan (≤ 15 lines)
- ONE stays engine: `features/hotel/stay.js › makeStays(SAVE, now, cfg)` — the booking core (`book()`: pay through
  `buyExtra(cfg.shop…)`, never below 0, a key, checkout at noon the next day on cfg's clock, events `cfg.ev:checkin/out`)
  is shared; what is TKA-only (comps, the day room, Doris's desk) stays a thin layer on top. TKA's cfg = today's numbers.
- `features/ilhotel/` reads a town's DATA: `hotel: { id, name, he, style, door, lot, rooms, shabbos, view }` (one or a list)
  + `beds: [{ id, kind: "hostel" | "couch", door, … }]` → builds the exterior on the lot (merged, jerusalem/geo.js Parts),
  the ✋ doors, the pins, and the rooms on the interiors engine (code-built, abroad/kit.js + the terminal's instanced crowd):
  `ilLobby` (grand / tower) · `ilRoom` (the window onto the walls / the balcony over the sea) · `ilHostel` · `ilCouch`.
- Lobby → room = the lift (abroad's travel card; on Shabbos the Shabbos lift, every floor). Sleep → Rested, jet lag gone.
- "Where she sleeps": `ctx.abroad.addBed(fn)` (a 3-line hook in abroad's startAbroad) → a stay in the city she's in starts
  her next run IN her room / bunk / Ruchie's salon (morning after a night), out of the door into that town.
- Jerusalem: The King Dovid on Yaffo's west side by Jaffa Gate (the strip there shortened), a hostel on HaNevi'im, Dodah
  Ruchie on Shivtei Israel (free, always). Stays end on the flight home / a deport. Separate save: never the TKA's / a home.
- Reasons (landing 2): breakfast (Fed), the concierge's tips (pins), late checkout, the safe gag, connect rows, Shabbos.
- Tel Aviv: not on main yet → a stub hotel entry in the test (style "tower", the sea) proves data alone is enough.

## Left
- Tel Aviv's seafront tower: `towns/telaviv.js` isn't on main yet (the other builder). The day it lands, its data adds
  `hotel: { id, style: "tower", view: "sea", lot, door, rooms }` (+ a `PLACES` entry in `features/ilhotel/data.js` for its
  name + lines) — nothing else; the test's `stub` part already builds a tower from data alone (the balcony measured: sea).
