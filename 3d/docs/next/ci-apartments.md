# 🏢 The Parkway Arms (`ci/apartments`): hand-over

What it is: FEATURES.md › apartments · how: ARCHITECTURE › The apartment house. Switch `3d/js/features/apartments/data.js › SWITCH` (ON), `?apartments=0`.
Look: Midwood, Ocean Parkway, block 0,2 west; or `__lulu3d.ctx.apartments`: `enter({ place: 14, unit: 3 })`, `goUp(id)`, `debug.anyDoor = true` (every door opens), `debug.grow(2)` (two more floors on the roof), `debug.riders.force = "bubby" | "none"`.

## For whoever uses it next
- `await ctx.apartments.give()` → `{ ok, id, label: "14C", said: "Fourteen C", again }`. One coin, once in a save; asked again, the one she has. **Nothing calls it yet.**
- `ctx.apartments.super.hand(id, line?)`: in the lobby the super takes a key off the board and says "Fourteen C." · `ctx.apartments.elevator.stopAt(floor)` → a promise of the arrival, from anywhere, in the middle of a ride too.
- A page without the game's services: `flat.js › herFlat(save3d.f)` → `buildFlat(R, { id, decor, hour })`; `parts.js › buildLobby / buildHall / buildCab`. Not yet tried inside `3d/story.html`.
- More floors: `FLOORS.top` in data.js. More happen by themselves when the three-room ones are gone.

## The relay
**Nothing to deploy.** Ids fit the pattern of `server/homes.mjs`. `/homes/list?town=midwood` sends every owned home of the town in one answer; the client reads the first 5,000. The table's ceiling is `maxRows` 20,000. The building at its tallest (98 floors) is 1,152 rows: far from both.

A bug found on the way, older than this branch, fixed in `realestate/server.js › claim`: told "taken", a client took the OWNER's label for its own, so whoever came second went on under the winner's name.

## The numbers (test `apartments` prints them)
Every one of the 168, bought on its cheapest day and sold on its dearest within 400 days: always a loss, at least 50 coins (2.17 %). The given one: back for one coin, given again for one coin, forty times round = 0 coins, never two.

## A page from before the building (main 81442362a against a local relay, one save going back and forth)
- **A stranger's apartment in the town's list:** ignored; buying a house works, no errors.
- **Her own, in her save:** nothing paid back, nothing dropped, the relay's row stays, a new day starts in Midwood without errors (where exactly wasn't looked at); back on the new page everything is as it was.
- **A new phone where only the relay remembers her** (no save code): the old page brings it home as "a house in Midwood" and, the next time she comes to town, lets go of it, 0 coins, relay row gone. The next new page gives it back and registers it again. **Open:** in between somebody else could take it; then it's gone, as nothing was paid on that phone.
- An apartment that only the relay remembers is worth 0 when sold (nobody knows what was paid; otherwise the one given for a coin would sell at full price on a new phone).

## Speed (Midwood on foot, LOW, software WebGL, off → on, draws / triangles of the same three frames)
At the door 281 / 133,572 → 279 / 138,331 · from the south 353 / 300,398 → 348 / 299,757 · north 237 / 149,006 → 237 / 154,413 · from above 314 / 195,153 → 300 / 194,391 · Avenue J 252 / 147,241 → 255 / 152,243. The town: 423,172 → 424,760 triangles.

## Decided
- On a phone where only the relay remembers her three-room apartment, `give()` takes that one for the given one: never a second.
- No renting out: the board says no (golden rule 5: no rent machine at 2,400 coins).
- Furnishing keeps the two outside spots (front door, beside it); they show in the hallway. No balcony.
- The super is Kaminer. He's in on Shabbos too, he just doesn't do business.
