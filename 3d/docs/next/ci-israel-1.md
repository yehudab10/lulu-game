# ci/israel1 — Israel stage 1: the trip (roadmap 49; brief `ISRAEL.md`)

## Plan (≤ 15 lines)
- `features/abroad/` (every number + line in `data.js`) owns **`ctx.region`** (`"us"` | `"il"`, saved; one gate) and **`ctx.abroad`**
  (tickets, passport, the trip's step, the destinations registry stage 2 plugs into). Behind `?abroad=1` (SWITCH.on) until a city is in.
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
- Cabin + Ben Gurion (code-built rooms on the interiors engine); the kerb = `ctx.abroad.addDestination(...)`; the way back → JFK
  arrivals → Ima → `ctx.onegame.home`. Tests `abroad.js` (+ `abroadmp.js`).

## The overseas audit (one gate: `ctx.region` — `features/abroad/region.js` + `US_ONLY` in `data.js`)
Every row is one rule, asked of the gate; "test" = the `abroad.js` part (`ABROAD_PART=…`) or `abroadmp.js` that checks it.

| system | abroad behaviour | test |
|---|---|---|
| **friends › JOIN** (`friends/index.js`, `bell.js`) | the sealed knock carries `rg`; across regions → refused both ways ("she's overseas — fly there", 📍 JFK pinned for the one at home); same region → as today | abroadmp |
| **friends › presence** | "✈️ in Israel" (+ the town once a destination says) instead of a street | gate · abroadmp |
| **together › pointers / map dots** | follow party membership; a party can't span the ocean (below) → never point across it | abroadmp |
| **party** (`party/net.js`) | the room name gets an `IL` suffix abroad (client-chosen); crossing the ocean leaves the group with a toast | abroadmp |
| **EVERYONE / place rooms** (`multiplayer/net.js`) | `ILlobby` abroad (client-chosen name on the same relay — no server change); place rooms off abroad; hops on landing | gate |
| **cars** (`cars/index.js`) | runStart skips abroad: nothing picks up / moves a car; the car she boarded from is left where it stood (towing rules unchanged; JFK's lot = the safe spot) | trip |
| **phone › US contacts / help orgs** (`community/calls.js`) | towing, Chaverim, City Hall, the realtor, Hatzalah, Shomrim, police, I.A. answer "You're WHERE?" and do nothing | gate |
| **US-only offers** (jobs, Fixer, JFK taxi runs, Ima's list, robberies, underworld, crime, earn's deliveries / shifts / rides) | the "abroad" activity → `ctx.engaged()` is non-null → every scheduler that asks it stays quiet | gate |
| **realestate › go home** (`realestate/goto.js`) | "your homes are in America. Fly home first" | gate |
| **world › the home start** (`world/depart.js`) | skipped abroad; `abroad`'s runStart starts her where she sleeps (a destination's start, else Ben Gurion's hall) | reload |
| **onegame.home()** | abroad = where she sleeps there, never Midwood (wrapped from abroad's side) | reload |
| **law at JFK** | passport control reads the file (warrants · wanted · a chase · unpaid camera notices) → settle (the precinct's 50 + 40 a charge + the notices) or turned back through the exit lane | wanted |
| **law abroad** | ONE rule: arrested → the next flight home, the return forfeited (no second court) | deport |
| **a day abroad** | `ctx.region.ilTime()` = New York + 7 h with Shabbos by Israel's time (for stage 2) | gate |
| **never stranded** | round trips; missed = rebook (fee; business + the way home free) or standby (free, a seat if she waits); 0 coins still gets home | missed · broke |
| **money** | coins everywhere; nothing in the trip pays out | trip |
| **Dina's mode** | nothing: no counter, no 📱 row, no region change | reload |
| **reload** | `region` + ticket saved; ▶ PLAY abroad starts abroad | reload |

### The CLAUDE.md feature list, by name
- **Gated (by the activity / the table above)**: law, hustle, underworld, heist, crime, partners, earn, day (Ima's list), roadevents,
  cameos, banter, community, cars, realestate, friends, together, party, multiplayer, openworld, onegame, world, airport stage 3
  (taxi runs are jobs).
- **Unaffected (they live in America and only run there — she isn't there)**: coach (Mazel Trails), journey, garage, parking, streets, town, homes, rides,
  exits, airport (the trip uses it), hotel (America; its valet / concierge favours run in the hotel, which she can't reach abroad — hook
  if ever needed: `ctx.region.allows("valet")`, already in the table), casino, shops, dealers, fuel, carcare, cameras (notices still
  arrive by mail at home — read at JFK), impound, cityhall, places, yeshiva, shul, lanes, clothes, playershops, storefronts, family,
  safes, usables, useit, houseitems, seasons (follows the device's calendar; Israel's own season dressing is stage 2), life, decor.
- **Unaffected (whole-game, region-free)**: lulu, cardoors, looktest, nozoom, whatsnew, fresh, install, accounts, unstuck, moves,
  feel, atmos, music, meta, dualsense, native, pins.
- **Timers at home keep their own rules**: property tax counts days she PLAYS (a day abroad is a played day — fine, she owns the
  homes); hotel stays end on their own; player-shop orders lapse like any day away; speed-camera notices accrue and are read at
  JFK passport control next time. None needs a rule.

## Left
- **The switch** (`data.js` › `SWITCH.on`) stays OFF until Jerusalem (`ci/jerusalem`) is on main: Ben Gurion's kerb then
  lists it by itself (`index.js` registers `ctx.jerusalem.go` as a destination on boot) — flip SWITCH, add the What's New
  note, run `abroad` + `jerusalem`. The 📱 row offers 🚐 the sherut back to Ben Gurion from anywhere abroad.
- **The Mazel Trails coach** (`features/coach`, on main) runs Brooklyn ⇄ Lakewood; Israel's coach / sherut between cities is
  stage 2+ (a destination's own `go()`).
- **The ER abroad — DONE in `ci/israel1b`**: `index.js` wraps `ctx.er.admit` while she's abroad → 🚑 Ichud Kugel (data
  `MEDIC`): the ER's own bill (40, never below 0), hearts back, she wakes where she sleeps (`startAbroad()`), one medic line
  on the travel card; emits `abroad:medic` (test part `er`). When a city there gets its own hospital place, its feature
  claims `er:admit` first (or `MEDIC` routes to it) — the wrap is the one place to change.
- **A bed abroad**: `startAbroad()` = the destination's `start()` (Jerusalem: Yaffo St) else Ben Gurion's hall; the cousin's
  couch (ISRAEL.md › A day abroad) is the destination's to add.
- The terminal hall test (`airport-terminal`) has a pre-existing ✋ overlap at "the family with ten kids" (perks' duty-free cart
  is nearer) — not this branch's (abroad builds nothing in the hall with the switch off). Not a test-setup fix: the cart's
  hotspot (`features/perks/jfk.js` › `CART`, foodTalk + dz 3.4) stands where a player would reach for the family too.
- **The look (`ci/israel1b`)**: the cabin is a whole tube (both seat banks, a curved ceiling, the bins, the aisle light strips —
  the shell 1 draw, the lights 1) on its own lens (`cabin.js` › `seatCam`: the aisle shot, or 🪟 AT her window — the wing with
  TKA's winglet, the sky + the cloud deck streaming past, the coast in the last stretch; on by itself after takeoff + before
  landing, `CABIN.window`); Ben Gurion has the welcome banner (both faces, Hebrew drawn rtl), stone courses, the sloping
  ramp, palms, the fountain under the round skylight, TKA's arrivals board, the benches moved out of the first frame. Test:
  `CB.viewMix()` (a grid of rays: sky / wing / ground / cabin / void) + the screenshot's pixels, upright and sideways.
- Hotel favours (valet, concierge cab) are American; if the hotel ever offers one by phone, ask `ctx.region.allows("valet")`.
