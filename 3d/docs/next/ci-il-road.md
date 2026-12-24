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
- 2026-12-24: the sherut built + tested (`sherut`, `sherutfriends`).
