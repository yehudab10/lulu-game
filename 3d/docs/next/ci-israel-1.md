# ci/israel1 — Israel stage 1: the trip (roadmap 49; brief `ISRAEL.md`)

## Plan (≤ 15 lines)
- `features/abroad/` (every number + line in `data.js`) owns **`ctx.region`** (`"us"` | `"il"`, saved; one gate) and **`ctx.abroad`**
  (tickets, passport, the trip's step, the destinations registry stage 2 plugs into). Behind `?abroad=1` (ABROAD.on) until a city is in.
- THE GATE: `ctx.region.abroad` + `ctx.region.allows(kind)` (one table `US_ONLY` in data.js) + an activity "abroad" in core's
  one-activity rule → every scheduler that asks `ctx.engaged()` goes quiet abroad. Edits elsewhere are one-line asks of the gate.
- Friends: the knock carries `rg` (sealed, client data — no relay change) → JOIN across regions = "she's overseas: fly there" (+ a
  JFK ping), presence "✈️ in Israel"; party rooms + the EVERYONE room get a region suffix (client-chosen room names) → no cross-ocean
  teleports, pointers or ghosts. Cars: nothing moves a car while abroad (contacts gated; cars' runStart skips).
- Passport: a City Hall Permits-window errand (photo · form · 165, 3 real days or +60 expedite → 10 min).
- Tickets: the TKA island in Terminal 4½ + 📱 Messages › ✈️ TKA (a pin row — no new app tile). Round trips, timetable on the
  shared clock (a departure every 20 real min), eco 1,200 / biz 4,000 / last-minute ×1.25 / red-eye ×0.75; two presses, never < 0.
- JFK process (terminal builder): TKA check-in line → security (the snake gag, now a step) → passport control (law check:
  pay or turned back) → gate 18 boarding by groups → the cabin. Lines = instanced line-mates, step every few s, ≤ 90 s, ✋ line-mates.
- Missed: check-in closes −4:00, gate −1:00 → the agent's sympathy → rebook (fee; business free) or standby (free; wait it out).
- Cabin (code-built room): her window seat, the sky, the seat-back map, the kosher tray, sleep after a few s; friends on the same
  flight share it. Landing → jet lag (a perks entry, data) → Ben Gurion (code-built): brisk passport, the balloons hall, the kerb.
- Kerb: `ctx.abroad.addDestination({ id, name, go })` (stage 2's Jerusalem registers; coach later) — none yet = the hall + fly home.
- Way back: BG's TKA desk → the same steps → land at JFK → Ima at arrivals → home (`ctx.onegame.home`). Courier favours (batch 3).
- Tests `abroad.js` (+ `abroadmp.js`); notes' audit table below.

## Left
- (filled in as batches land)
