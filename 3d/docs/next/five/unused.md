# What the second story can build on: house, influence, skipped things, carry-over

*Scout's page, 2026-12-29, read from `origin/main` at `24a2d78a4`. Paths are under `3d/js/features/` unless they say otherwise. "Assumed" is marked; everything else was read in the code. The house list comes from building Midwood once in a browser and reading `ctx.realestate.homes()`. The live server wasn't asked anything.*

## 1. The house

**Today.** Homes exist in Midwood and Lakewood only (`realestate/market.js`). Midwood has 198 front doors; two belong to family (142 E 15th, 174 E 34th), Ima's lot isn't one of them.

| | |
|---|---|
| Price | rowhouse 7,000, townhouse 9,000, duplex half 11,000, detached 16,000, times street, train and neighbors. In Midwood really 5,050 to 28,650 |
| Paying | cash, or a first home with 10 % down (`STARTER`). A day of play earns about 500–650 (comment in `realestate/data.js`) |
| Running costs | tax 0.2 % of the price a played day, at most 50 for all homes (`cityhall/data.js › TAX`). 14 days away: the town seizes it |
| Selling | today's value minus 10 % |
| Good for | her closet, starting her days there, going there from the phone, hiding from the cops, art on the walls, friends visiting, rent (1 % a day), +4 standing |

**Furnishing** (`decor/data.js`). Twelve fixed spots, one choice each: bed, wallpaper, wall art, rug, light, shelf (bedroom); couch, something to play (living room); front door, porch, mailbox, front yard. The dearest choice everywhere comes to 5,800. **The kitchen has no spot. Nothing can be pushed or turned.** Only art goes where she likes (`gallery/hang.js`). Every three-room house has the same inside: kitchen, living room, bedroom.

**Which house: 271 Ocean Pkwy,** `midwood:-277:181`. Detached, three rooms, 25,600, no quirky neighbor. Ocean Parkway is the prestige street (×1.6), and it stands in the only unbroken row of six detached houses there: 257, 263, 267, 271, 277, 281. That's the "nicest block" `second-story.md` needs. The outline wants twelve living rooms in a row; six are real. Spare doors: 267 and 277. A modest alternative is 202 E 34th St (`midwood:98:176`, 16,000), next to Ima's.

**What has to be written, once,** all in `lulu3dSave`:

| Where (`f.…`) | What |
|---|---|
| `realestate.owned["midwood:-277:181"]` | `{ town: "midwood", address: "271 Ocean Pkwy", street: "Ocean Pkwy", number: 271, kind: "house", label: "detached house", rooms: 3, model: "town_mw_house", lx: -277, lz: 181, price: 1, paid: 0, day, since, via: "story", story: true }` |
| `decor.owned[spot]` | add each chosen option. Without this it isn't shown (`placedHere` asks `decor.owns`) |
| `realestate.decor["midwood:-277:181"]` | `{ bed: "canopy", couch: "velvet", … }`, one option per spot |
| `gallery.own` | only for hung pictures: `{ u, id, paid: 0, v: 1, k: "house:midwood:-277:181", x, y, z, ry }`, and raise `gallery.n` |
| `home.startAt` | don't write it. It needs the town standing; let her choose "Start my days here" inside |

**`price: 1` does most of the work:** worth, tax and rent all read it (tax 1 a day, rent rounds to 0). Selling would pay 45, not 1, because values round up to 50 (`ROUND`). One coin needs a line in `rent.js › quote`. With the real price she could sell a present for about 23,000 coins, five weeks of play or more.

**The one real obstacle.** Homes are shared by everybody online (`realestate/server.js`, `server/homes.mjs`): one door, one owner. A story house is registered by itself at the next check. The second player to finish gets "taken", and `refundLost` removes the house **and the furniture in it**. So a `story: true` home has to stay off the server (`server.js`: the `onChange` claim and `reconcile`), and the door must never be for sale to anybody, like the family's (`market.js › isFamily`). A private copy per player already works in the code: `registry.ownerOf` looks at her own save first. Whoever bought that door before keeps it. If that's the player herself, use a spare.

## 2. Influence

| Feature | What one does | Way in and cost | Who |
|---|---|---|---|
| `power` | standing in six steps, from what she owns and spends; favors, a jet | steps at 10, 25, 45, 70, 100 points; a name on a place 1,500–30,000; jet 150,000 | the Mayor's office, Captain Ostrow |
| `secretary` | gets the Mayor's ear, or works for her | anybody: free in 1–2 days, or 180 today (`FEATURES.md` says 60); wage 40–85 a day | Mrs. Fein, Mrs. Gold |
| `cityhall` | permits, taxes, complaints | walk in | both mayors, Inspector Pinchas |
| `careers` (Mayor) | run for office | 1,000 and 16 signatures | Mr. Stempler |
| `gala` | an evening about herself; twelve guests, who sits where | Avenue M Ballroom; about 1,800–220,000 | Mrs. Tischler, most known people |
| `bigshot` | people who follow her; buy a shop; sue | by the bank; 50–120 a day each | Mr. Koppel, Berish, Lemel, Feitel |
| `highlife` | dinners, pitches, a private table, bills | 40,000 coins, standing 3, or 300 in a hand | Mr. Zeitlin, Mr. Faivel, Councilman Feffer |
| `hungry` | rich people watch poor ones eat, through glass | as a player: hungry; as a guest: standing 3 and 2,500 | Mr. Swain, Mr. Overby |
| `yacht` | a ship, its neighbors, its troubles | 240,000–1,500,000; a trial trip 150 | Mr. Knotkin, Mr. Langer |
| `richcrime` | a company on an island, community service | Avenue M, "Mailboxes"; 300 | Mr. Feifer, Agent Ziffer |
| `corporate` | up a company to CEO; the boss's file | an interview upstairs; free | Mr. Gelt, three other CEOs |
| `wallst` | exchange, fund, bank tower | Manhattan; the fund lets CEOs up | Shayna, Mr. Klinger |
| `scandal` | stories in the paper, about others or her | from what she finds or does | Yenta, twelve people with something to hide |
| `gallery` | buy and hang art | Broadway; postcards 24 | Mr. Nu |
| `evil`, `bunker` | nasty shops; a bunker and its guest list | 220–300; 6,500 or used 1,900 | Mr. Gesheft; Mendy Unterman |
| `bigjobs` | one very big job | somebody comes, about once a played week; pays 350–2,600 | a stranger with a problem |

**What hangs together.** `scandal` is the hub: gala, bigshot, highlife, richcrime, evil, hungry, secretary and others all report to it through `ctx.power.scandal`. `power`'s standing opens doors in highlife, hungry, gala and careers. `highlife`'s bills carry bigshot, the yacht and the helicopter. **What doesn't:** `gala` and `richcrime` are only gossiped about elsewhere (`connect/tales.js`); nothing opens or closes because of them. No club, no membership and no single "most powerful person" exist.

**Too close for comfort:** `hungry` already has rich people in evening clothes behind glass, watching. The mirror in `second-story.md` has to know that, or it looks like a repeat.

## 3. What most players probably miss

*There is no usage data. This is my judgment from price, distance, steps and pointers.*

| Thing | Why I think it's missed | One scene that teaches it by doing |
|---|---|---|
| Furnishing a home | needs a home first (from 5,050); Ima's can't be decorated | she furnishes the house, spot by spot |
| Hanging art | Manhattan plus a home; prices look absurd, yet a postcard is 24 | one picture, any wall, somebody next door claps |
| The Mayor's calendar | hidden in a talk with a secretary; nobody says it works for a nobody | wait, pay or charm Mrs. Fein, then ask for one favor |
| The seating chart | behind a stranger by a kitchen door and 1,800 coins | she seats her housewarming and sees who can't look at whom |
| Her name on a place | from 1,500; only seen standing at the spot | the club puts her name on a bench, misspelled |
| People for hire | Mr. Koppel looks like scenery; daily wages | she gets Berish for one evening and he clears the way |
| The guest's side at SECONDS | standing 3 and 2,500; most know only the table | she's handed a card and may send one thing down |
| The Grill and private table | Manhattan, 40,000 or an invitation, or a trick (300) | she reaches for the bill, slowly |
| The boss's file | an office upstairs, then snooping; four ways to use it | she finds a page about a neighbor: tell, sell, or keep it |
| The yacht's trial trip | the price tag says 240,000; steering costs 150; Coney Island isn't on the highway | the club lends her the wheel for one round |

## 4. Carrying over

**How it works today** (`fivemin/door.js`). The story page has its own save (`…:storymode`) and never writes the regular one. It writes a list, `luluStoryLedger`: which coins, by number, and what was bought. The regular game reads it at boot and when its page comes back into view, and books what's new. `storyBooked` lies beside `totalCoins` in `luluSaveV2`, so both are written at once or neither. **Coins work. Nothing else does:** the shop list is empty. The switch is off, and the iPhone app doesn't have the story page.

| Gift | Exists | To build |
|---|---|---|
| Any gift | the ledger idea | a list of gift ids in the ledger. `ledger()` keeps only coins and purchases, so today every coin picked up would wipe other entries |
| House | record, rooms, mailbox | section 1: off the server, never for sale, one-coin sale |
| Furniture | `decor.grant()` for `earned` things, never sold | write the list from section 1; story-only pieces go at the **end** of a spot's options (friends' screens count positions) |
| Picture, clothing | `gallery.take()`, `clothes.give()` | small; hanging it means filling in the place |
| Contact | `ctx.phone.addPin({ kind: "person", visible })` | a row shown once booked, and what the person can do. `ctx.power.mayor(kind, { meeting: true })` already gives a favor without standing |
| Title | none; only the names of the six steps | a line on the "Who you are in town" card |
| Influence | standing is worked out fresh each time | one more part in `power/rules.js`, read from the booked gift. A step is 10 to 30 points; the house alone gives 4 |
| Free parking spot | the town can keep a kerb clear (`noPark` in `town/build.js`) | new |

**Once per save.**
- The house lives in another save (`lulu3dSave`) than `storyBooked`. Two writes can come apart. So the mark for house, furniture and contact belongs in `lulu3dSave`, in the same write as the things.
- The mark says "given", not "owns it". Otherwise selling the house brings it back.
- Apply it only in the tab that owns the save (`ownSave()`), after the features have loaded, through their own objects. Writing the storage directly gets overwritten.
- `estate/map.js` needs a line for a new saved name.
- Golden rule 5 holds if the price is 1 and no gift can be resold.

**If the story page itself uses `realestate`:** it isn't in the story's cast today (`fivemin/cast.js`), nor are `decor` and `gallery`. Its server part must stay off there, or the story would claim real doors.

## Checked and assumed

- **Checked:** every number and path above; Midwood's doors, addresses and prices (they match the addresses in `scripts/tests3d/realestategone.js` and the family's two houses).
- **From `FEATURES.md`, not from the code:** the gala's and big jobs' price ranges, and most one-line descriptions in section 2.
- **Assumed:** that the six houses look good as one block (I read positions, I didn't look); that 271 isn't already somebody's online; everything under "why I think it's missed".
