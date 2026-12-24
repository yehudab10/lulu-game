# ci/il-road — the sherut you ride, Kilometer 101, the worst rental car (roadmap 110)

Shared plan: `ISRAEL2.md`. Built in this order, each one its own landing.

## 1. THE SHERUT (`features/sherut/`, `ctx.sherut`; `?sherut=0` = the old black card)
**On the street** (each city's stop, `telaviv/sherut.js`): the driver asks where to. Then either "you're ten, get in", or he's short
one: three people stand about near the stop, she's told what the tenth looks like, asks, brings him over. Or she pays for the empty seat.
**On board** (`cabin.js`, a small room on the interiors engine, the Q's pattern): ten seats, real people, the road outside
(`outside.js`: land by the leg, day / dusk / night). The ride's clock stops while she is talking.
1. The fares: money comes forward hand to hand, then the change comes back in one pile and she gives each person theirs (read what they
   gave, for how many; pick the right little pile). All right = the driver takes 5 off hers. Wrong = the whole bus helps.
2. One or two scenes out of a big pool (`scenes.js`): people disagree, she picks a side; what she said is remembered and comes back.
3. 😴 Nap is a row in every question and the ✋ whenever nobody asks: one press → there.
**Saving**: `S.at` = where she's going from the moment the door shuts; the fare is paid then too. Page closed on the way = she starts there.
**Friends**: a ride has a start time in its key; a friend getting on for the same place in the first part of it joins that ride.

**The API (for every other part):**
- `ctx.sherut.stop({ id, name, emoji, line, land, secs, near, go, start, fare })`: a place on the line. `go()` puts her there on foot (a promise of
  true); `at` is accepted as another word for `go`. `land` = what the last stretch looks like: `"plain" | "hills" | "coast" | "desert" | "sea"`.
  `near` = which cities offer it (default all). Registers with `ctx.abroad.addDestination` by itself.
- `ctx.sherut.go(to)` → true when it set off (from the street or from inside a room). Works for a city, a stop, "benGurion".
- `ctx.sherut.ask(name?)`: "where to?" from any place's own ✋: that's how she gets home from it.
- Event `sherut:ride { phase: "on" | "off", from, to }`.

## 2. KILOMETER 101 (`features/km101/`) — next
## 3. THE RENTAL (`features/rental/`) — last; how the road stands on the engine is written here before it's built.

## Log
- 2026-12-24: the sherut landed; Kilometer 101 and the rental built + tested (`km101`, `ilroadleaks`, `rental`, `rentalrules`).

## How the rental's road stands on the engine (decided before building, 2026-12-24)
- **Its own scene, its own state, the game's own car.** The road is not a town and not the highway: both would bring exits, chases, fuel, law and
  the lap's metres with them, all of which ask "where on the lap is she?". `rental/drive.js` registers a state (`rentalDrive`) with a set of its own
  (`core/sets.js`) and a second `PlayerCar` (`car.js`): the same physics, springs, skids and stick curve as at home. Entering builds it, leaving
  disposes all of it. Her own cars, the highway and the towns are never touched.
- **The road**: one spline, ~4.4 km: Shuki's lot → two traffic lights → fields → the desert → Kilometer 101 → down to the sea. Two ways, a shoulder
  each side. Things come from the sherut's `outside.js` recipes, instanced, placed by the metre, only near her.
- **Shuki's lot** is a room under the open sky (like Kilometer 101): the 41 scratches, the desk, the way back.
- **Saving**: what she has out (car, metre, direction, gas, hits, photos, crates) is saved every few seconds; a page closed on the road starts her there
  (`ctx.abroad.addBed`, `S.at = "road"`).
- **Friends**: her own drive (a scene of its own; a friend sees her "on the road south" in the list). Kilometer 101 is shared.
- **Police**: none chase here. One camera takes her picture; Shuki has it on the desk when she's back.
- **Out of gas**: the light is always on. Past empty she coasts; a man on a tractor has a can. Never stuck.
- **Turning back**: any time, the road has two ways. **Leaving the car**: at Kilometer 101 she can take the sherut instead; Shuki keeps the deposit
  and has something to say. She can go back for the car.
- **Camels** cross in front; they always win: she's stopped softly before one is ever touched. Nobody is hurt; a bump is a scratch.
- **Coins**: rent + gas out; THE MILK RUN in (crates of The Milk north, kept cold and whole; buyers fill up, so the price goes down). Sim + a benchmark row.
- Shabbos rule (coordinator): nobody drives, a quiet free card everywhere (sherut, rental, Km 101); nap eyes shut + neighbor in the picture; bubbles off the hearts; `israeltrip` = one trip played from the flight.
