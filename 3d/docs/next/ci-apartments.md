# 🏢 The Parkway Arms (`ci/apartments`): hand-over

What it is: FEATURES.md › apartments · how: ARCHITECTURE › The apartment house. Switch `3d/js/features/apartments/data.js › SWITCH` (ON), `?apartments=0`.
Look: Midwood, Ocean Parkway, block 0,2 west; or `__lulu3d.ctx.apartments`: `enter({ place: 14, unit: 3 })`, `goUp(id)`, `debug.anyDoor = true` (every door opens), `debug.grow(2)` (two more floors on the roof), `debug.riders.force = "bubby" | "none"`.

## For whoever uses it next
- `await ctx.apartments.give()` → `{ ok, id, label: "14C", said: "Fourteen C", again }`. One coin, once in a save; asked again, the one she has. **Nothing calls it yet.**
- `ctx.apartments.super.hand(id, line?)`: in the lobby the super takes a key off the board and says "Fourteen C." · `ctx.apartments.elevator.stopAt(floor)` → a promise of the arrival, from anywhere, in the middle of a ride too.
- A page without the game's services: `flat.js › herFlat(save3d.f)` → `buildFlat(R, { id, decor, hour })`; `parts.js › buildLobby / buildHall / buildCab`. Not yet tried inside `3d/story.html`.
- More floors: `FLOORS.top` in data.js. More happen by themselves when the three-room ones are gone.

## The relay
**Nothing to deploy.** Ids fit the pattern of `server/homes.mjs`. `/homes/list?town=midwood` sends every owned home of the town in one answer; the client reads the first 5,000. The table's ceiling is `maxRows` 20,000. One building of 98 floors is 1,164 rows: far from both.

## The numbers (test `apartments` prints them)
Every one of the 168, bought on its cheapest day and sold on its dearest within 400 days: always a loss, at least 50 coins (2.17 %). The given one: back for one coin, given again for one coin, forty times round = 0 coins, never two.

## A page from before the building (yesterday's version, tried against a local relay)
See the last section of the report in the branch's commits; in short: a stranger's apartment in the list is ignored, her own stays in the save untouched. A NEW phone that opens the OLD page first lets go of it (paid back 0): the next new page brings it back.

## Decided
- No renting out: the board says no (golden rule 5: no rent machine at 2,400 coins).
- Furnishing keeps the two outside spots (front door, beside it); they show in the hallway. No balcony.
- The super is Kaminer. He's in on Shabbos too, he just doesn't do business.
