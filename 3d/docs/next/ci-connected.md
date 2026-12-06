# ci/connected — a world that knows her (the owner 2026-12-06: "make the whole game feel more connected … in a way that makes sense")

## Plan
`features/connect/` → `ctx.connect`: standing DERIVED from counters features keep; word = memory's log (`w:<id>`); connections
= data rows (`data.js` › ROWS) delivered by the person at the place / a 📱 text / a place's `greet()`; ≤ 1 offer waiting;
effects through perks / a waived fee / a till price / a lead / a refusal; 📱 💬 Messages › 🤝 Who knows you. Test `connected`.

## Landed (15 rows) · hooks in other features' files (a few lines each)
- `interiors/engine.js` Room.pay asks `ctx.connect.waive(room, n)` · `garage/buy.js` pay asks `discount` / `discounted`
- `shops/dealer.js` canTest + canTestFrom ask `refused("testdrive")`; openLot shows `greet("refael")` · `dealers/haggle.js` `take("sal")`
- Nothing edited in `features/hotel/`, `casino/`, `airport/` (their rooms get a line through `interior:enter`; casino /
  lottery events are only listened to). Rows fired by person id: lanes `sheldon`, bar `bartender`, police `deskcop`,
  clothesShop `clerk`, shopsBakery / shopsPizza `server`, hotelLobby `sid`, hotelPlane `lou`, shul `candy`.

## For the owner of features/hotel (ci/hotel2)
- If the lobby bar's person id changes from `sid` (or the plane's from `lou`), change `person:` in `connect/data.js` rows
  `hotelRoller` / `louGuest` — or keep the old id. Desk turn-away for a WANTED Lulu who isn't a regular: one line in the
  desk's check-in → `if (ctx.connect && ctx.connect.greet("hotelDesk")) …` and a row `where: "greet:hotelDesk"`.
## For the owner of features/casino
- A hotel guest waved past the high-limit rope: `ctx.connect.greet("casinoRope")` where the rope is checked + one row.

## Dropped seeds (why)
- ER "frequent flyer": the ER already has Nurse Tammy's family discount — a second price rule would fight it.
- City hall / mayor after a jackpot: no effect that a mayor would really give (a selfie already exists) — a line only.
- A safe-house warning the block / Shmira patrols more: no clean hook without editing homes' patrol code.
- The makolet tab, the bank box free, the Ballroom guest list by outfit: each needs new mechanics, not a connection.
- JFK taxi fares talking about the hotel/casino: airport folder (hands-off).

## Left
- Nothing blocking. More rows = one entry in `ROWS` + one test step in `scripts/tests3d/connected.js`.
