# ci/doors — out the door you came in (2026-12-21)

The owner, 2026-12-21: *"Exiting the walls street building teleported to the highway- plz fix there and anywhere else."*

## What was wrong (plain words)

1. **The cause.** `features/heist/bank.js` kept a hand-written list of rooms allowed to open *inside* a town
   (`TOWN_INTERIORS`). Any room NOT on it made the town pack itself away (`ctx.town.leave("quiet")`) the moment she
   went in. In Midwood / Lakewood (towns that stand by the road) that went unnoticed for listed rooms; but Manhattan,
   Jerusalem and Tel Aviv are *stand-alone* towns at their own far origin — packing one away puts her past "its exit"
   on the highway. None of Gelt Street's rooms (the Exchange, the brokerage, the fund, the Commission, the bank tower,
   the boiler room, the grill, the Goat, the residences) were on the list. **Fix:** a room she walks into on foot from a
   town (or reaches from another room — the fund's lift) keeps the town, whatever its id. The list now only matters for
   a room that opens while she isn't on foot there (driving, a scene).
2. **Walking into one door took her into another.** foot's walk-in (`features/foot/index.js › walkIn`) measured the
   doorway's width along `at.ux / at.uz`; Gelt Street's door spots give only their facing (`nx, nz`), so the width test
   was `NaN` → off, and walking into Chutzpah Capital's doorway entered the brokerage three doors down. **Fix:** a spot
   with only its facing gets its width axis from it (in foot, for every spot).
3. **Out of a ✋ door: where she stood.** The way out of a door entered by ✋ was rebuilt from road coordinates ("1.4 m
   toward the road from the doorway") — for a doorway set back off the street (Brooklyn Kollege's gate) that is inside
   the building. **Fix:** foot remembers where she stood when she pressed a door's ✋ (free ground by definition — the
   walk-in already did this) and she comes back out there, facing out (`doInteract` › "spot"; kept only if a room opens
   within 6 s).
4. **unstuck at a door.** Brooklyn Kollege's gate stands inside its block's footprint: a player who stopped at its door
   for 2 s was "inside a solid" and the quiet rescue took her to a lane. **Fix:** the ✋ she's offered right now is a
   door → she's on its step → ground (`features/unstuck › insideFoot`).
5. **Arrested inside a Gelt Street room** → the law's story fell back to "the old highway flow" (Manhattan has no
   precinct) and she walked out onto the road somewhere. **Fix:** `features/places/out.js › claim()` — a stand-alone town
   with no precinct of its own but a place on the lap (Manhattan's tunnel mouth: new `ctx.manhattan.lapS()`) takes her
   to the nearest precinct along the lap from there (Midwood's), the highway's own rule. Abroad keeps its own rule
   (deported).

## THE DOOR SWEEP

`scripts/lib/doorsweep.js` (the runner) + one file per world:
`doorsweep-manhattan`, `doorsweep-midwood`, `doorsweep-lakewood`, `doorsweep-jerusalem`, `doorsweep-telaviv`,
`doorsweep-road` (the airport's terminal + hotel + the plane, the campus).

- The door list comes from the engine's own registry — every ✋ spot `ctx.foot.spots()` that is a door (`door:` /
  `walkIn:` / a stranger's `HOUSE`), found by probing: where she stands, the town's named spots, both pavements of
  every street every 8 m, a few lived-in homes' doors, a frame-stepped pass for spots that pick "the nearest" in a
  per-frame hook, and a 5 m grid over the whole plan for doors off the streets (the sem). A door added tomorrow is swept.
- Each door: she stands on its step, goes in (walking into the doorway for a walk-in door; else the real ✋ — pad ✕ —
  when the prompt is that door; else its `act()`), short menus answered with the "go in" row, out by `room.leave()`.
  Then: footRun + walking, ≤ 4.5 m from the door's ✋ spot, the same town/world, unstuck's `badNow()` null, the rescue
  never fired, the camera ≤ 14 m away and finite.
- Doors that say no (a lock, a family that doesn't answer the knock, a counter that is a menu not a room) are LISTED
  with the reason, not failed.
- Manhattan also: the residences once as a plain door (the high life's switch off) — the fund's lift (lobby → floor →
  out) — arrested inside the Exchange.
- All features on, as a player has them (`S.ENABLE`: every feature folder minus the random / overlay ones).
- `DOORSWEEP_ONLY=<regex on the label>` runs just those doors.

Results on the landing head: Manhattan 12/12 (+ the lift + the arrest), Midwood 24, Lakewood 20, Jerusalem 3,
Tel Aviv 2, the road 5 — 0 wrong after the fixes. Before: every Gelt Street door wrong (616 km off, on the highway),
the fund's doorway → the brokerage, Kollege's step "inside", an arrest in Manhattan → the road.

Pictures: `3d/docs/qa/doors-gelt-before-2026-12-21.png` (a field by the highway) and `…-after-…` (Gelt Street's
sidewalk at the Exchange's door).

## Not reached / left (why)

- Listed by the sweep, not rooms: the impound lot (a gate menu), the makolet counter, Bling Bay, Shmerel's van, 99¢ &
  Up (a claimed front whose walk-in is shut / a menu) — and strangers' houses where nobody answers the knock (a person
  says no: the world's rule, not a door bug).
- **Not swept:** her own house (decor's door answers only on her own street at the start — `nearHome(true)`), real
  estate houses she owns, player shops she leases, a friend's shop, corporate offices (need a job), the federal prison
  visit, the farm (its rooms open from ✋ menus, no walk-in door), rest areas (pulled into, not walked into), the casino
  (its door wasn't within the airport probe grid this run). Each would need its own set-up (buy / lease / hire) before
  the sweep can find its door — a good next step: a `prep` per world in the sweep files.
- Second exits swept: the room-to-room hand-over (the fund's lift) and arrested inside (Manhattan). Not swept: closing
  time / Shabbos inside / thrown out — they leave through the same `exit()` → resume path the sweep proves.
- "walking in didn't take" for many shop doors in the sweep: the probe's stick push doesn't always carry her through
  those doorways' strip in time; the ✋ then goes in. Not a player-facing bug found; worth a look with `walkin`.

## How to run

```
NODE_PATH=/opt/node-tools/node_modules SMOKE3D_ONLY=doorsweep-manhattan node scripts/smoke3d.js
NODE_PATH=/opt/node-tools/node_modules SMOKE3D_ONLY=doorsweep-midwood DOORSWEEP_ONLY=kollege node scripts/smoke3d.js
```
Times on one machine (fast clock): Manhattan ~2 min, Midwood ~5–7, Lakewood ~4, Jerusalem / Tel Aviv < 1, road ~1.

## Round 2 (2026-12-21) — the doors she has to earn + the other ways out

**One bug found and fixed.** Mr. Zeitlin's town car (`features/highlife/evening.js`, from 📱, with an invitation) called
while she is DRIVING in Midwood or Manhattan → the grill → out → on the highway, 6–12 km off. Same cause as round 1: the
grill isn't on `heist/bank.js › TOWN_INTERIORS`, and round 1's rule only kept the town for a room she walks into. Fix, in the
shared engine: the interior state now carries how she got there (`setState("interior", { id, from })`, `interiors/engine.js`),
and `from: "car"` (a room that puts her back where she was) keeps the town. A new feature that drives her to a room and back
passes `from: "car"`. Rooms that really take her elsewhere (the plane, the camp bus) are unchanged.

**Swept, all already right** (same check: on foot, ≤ 3.5 m from the door unless said, same town, ground, camera, no rescue):

| file | what |
|---|---|
| `doorsweep-owned` | Ima's house, a house she bought, the same one rented out, a leased shop, Gold Star + the Kugelman Building's three companies, Borough Hall, the simcha hall |
| `doorsweep-homes` | the four Gelt Street residences as a resident (two bought, two leased) |
| `doorsweep-airport` | the casino, the TKA lobby, her hotel room, the tube hotel → Terminal 4½ → out, and back |
| `doorsweep-release` | town jail (time served → the precinct's door), federal camp (a reload stays inside; released → home) |
| `doorsweep-street` | Main Street's bar / school / clinic / precinct / beach (foot's own door list), the campus lab |
| `highlifevisit`, `playershopsfriends`, `realestatefriends` (+1 check each) | a visitor leaving a friend's loft / shop / house (and the owner too) → that door |

| the other ways out | Midwood (pizza) | Manhattan (Exchange, grill) | Jerusalem (King Dovid) |
|---|---|---|---|
| closing time inside | the door | the door | the door |
| Shabbos comes in inside | the door | the door | the door |
| thrown out | the ladle → the door | cut off at the bar → a blackout → HOME (buzz's rule) | no such mechanic; two rooms deep (room → lift → lobby) → the door |
| arrested inside | Midwood's precinct | Midwood's precinct (nearest on the lap) | deported: the plane home |
| page reloaded, then PLAY | home | home | Jerusalem, on foot |
| group opened / left / still on | stays in the room; the door | the same | the same |

Files `doorexits-{midwood,manhattan,jerusalem}`, `doorexits-car` (the fix), `doorexits-friends` (two pages: join from inside a
room Midwood ↔ Manhattan), `doorexits-friendsil` (Jerusalem). Runners: `scripts/lib/doorexits.js`, `scripts/lib/doorfriends.js`;
`doorsweep.js` gained `spotsHere()` + `{ doors }` (a ready list, no probing) and `outProbs()` (the one check).

Also read, not tested: every other game state that isn't allowed in a town (`town/index.js › TOWN_OK`) either can't start in one
or moves her on purpose.

**What the game does NOT do:** nobody puts her out at closing time or when Shabbos comes in — a room just goes on until she leaves.

**Still not covered:** JFK's private jet; Ben Gurion's hall; the farm (✋ menus, no room); the rest areas (pulled into); a real browser kill mid-fade.
Tel Aviv has only its plain doors; its other exits share Jerusalem's code.

**Tests at the landing:** the close set, 64 files: 63 green. `partners3` is red the same way on main without this work (the 4th
DOUBLE DARE never pays, "out on bail" times out in court) — not looked into here. `doorsweep-street` failed once in the set: it
picked a Main Street block the road has no room for (the game drops it when it's built); it now tries the next one, green twice.
