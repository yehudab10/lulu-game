# ci/computer — 💻 her computer (roadmap 93)

The owner, 2026-12-23: "a computer into the game, which would be a little more sophisticated than the in-game phone. And to make apps, you would have to
use the computer. But you would still need a newer phone to test apps." Then: better computers do some things better; a raid; computer crime.

This file is the plan for part (a) and, at the end, the hand-over for (b), (d), (c).

## Part (a): decided

**The laptop.** A made-up brand: **Dreidel**, the Latke 14 ("It runs hot"). Its mark is a little spinning top without letters; it spins when the lid opens. It
stands closed on the desk in her room. ✋ → she sits down, the lid opens, the screen lights, and the wide screen comes up. Closing it: she stands up.

**One set of pages, two boxes.** The Apps folder (`features/apps`) already draws into a box it is given. It gets a second box (`SEAT`, index.js): the
computer. Which box is open decides which pages there are:

| | the phone | a computer |
|---|---|---|
| open, use, keep, take off apps; what they may see; the Grove; report | yes | no |
| her own apps: run them (a Kumquat 7 up, or the phone on loan) | yes | yes, in the phone drawn beside the code |
| make by hand, "Describe it", the lessons, send one in, Review | one row: where it is, tap = on her Map | yes |

Nothing is moved or copied: the drafts, the lesson she is in and a sentence that is still being written live where they lived. With the switch off the phone
is exactly what it was.

**The wide screen on an upright phone** (solved first, most players are there). The laptop fills the phone from edge to edge: no picture of a keyboard eating
the space. An app's window has the tabs App · Steps · Pip · Book. On Steps / Pip / Book a band on top holds the running app as a small live phone, and the
code has the full width below in the same large type as before. A touch on the small phone makes it big (= the App tab). So she always sees both, and
nothing has to be read small.
Anything wider (sideways phone, desktop, TV) has the two side by side, both working. Code never gets wider than a comfortable line.

**What she needs.** Nothing: every player has the laptop from the first minute, with room for 12 apps of her own (what the dearest phone had, so nobody is over
the line). To have an app on her OWN phone she needs a Kumquat 7 up. The line under the drawn phone says which it is.

**Far from home.** Every computer has her things on it. They stand in the world: her room · any home of her own · the greenhouse at Kumquat Park (Mrs. Kern's
classroom) · City Hall in both towns ("the public computer") · the Kollege · the TKA Hotel by JFK · the hotel and the hostel in Israel. The row on the phone names
the nearest and puts it on her Map. No gate anywhere.

**The lessons** run on the classroom's computer, or on hers. Mrs. Kern lends no more phones (the owner: "you would still need a newer phone to test apps"); whoever
has one on loan keeps it. A lesson begun on the phone goes on at the same line.

**Not in (a):** mail, stocks, books, buying a computer, the raid.

## Lines
- The iPhone app asks once before "Describe it", the website never does (describe.js, unchanged). Players read "tries", never "builds".
- Closed = nothing runs. The 3D laptop's screen is one small picture, painted when the lid opens and when it closes.
- Not in Dina's mode. No coins. No pop-up. No change in `server/`.
- With friends: she sits like on any chair (the usables' own pose). Her screen is hers.

## Files
`features/computer/` — `data.js` the switch, words, places · `index.js` the service + sitting down · `screen.js` the wide screen (the box, the desktop, focus, back) ·
`style.js` · `model.js` the laptop and the desk computer in 3D · `places.js` where they stand, the nearest.
`features/apps/` — `index.js › SEAT`, `workshop.js › drawDesk`, the phone's row.
`features/appschool/data.js › PLACE`.
Tests: `computer` (the room, sitting, the look, the places, the phone's row) · `computermake` (making, Describe it, lessons) · `computergrove` (sending in, Review) ·
`computertouch` (a thumb, upright and sideways).

## Part (b): better computers, decided

**The store.** DREIDEL, on Kings Hwy in Midwood, across from Kumquat: a papered "coming soon" front. **Getzel** owns it, sells it and shouts it; he has never used one. He ASKS
(a new one · sell him one · which one stands on her desk · nothing). A buy is two presses on the shops' own card, every coin through `garage/buy.js`.

| | price | where | what she feels |
|---|---|---|---|
| Latke 14 | hers, free | her desk | everything there is, as it was: 12 apps, one open |
| Latke 16 Extra Crispy | 600 | her desk | two apps open at once, room for 16, a bigger screen, new pictures for the desktop |
| The Kugel (a desk machine) | 1,400 | her desk | four apps open, room for 24, the biggest screen, every picture; it fills the desk |
| Latke To Go | 1,100 | her bag | open it on a bench, a chair, in the parked car; two apps open |

- "Open at once" = tabs in the bar on top: a touch is back in the other app, at the card she was on. They are there again next time.
- Her room for apps is the most any of hers gives, at every computer. Selling one never takes an app away: she can't start a new one until there is room.
- Getzel buys back at 40 % of the price; the free one isn't for sale. No discount in the game reaches 60 %, so buying to sell always loses (test `computerrules`).
- To Go is opened from the phone's row (Apps) or 🔑 My stuff; standing up it says what she needs: a seat. Friends outdoors see it on her lap (`x.lt`, on the update she already sends).
- Not promised anywhere: a faster "Describe it". Later idea: a longer app on a better machine (`LIMITS.src` is the relay's file too).

## Hand-over (2026-12-23): part (a) is built

**Read:** this file · ARCHITECTURE › Her computer · `features/apps/index.js` from `SEAT` down · `features/computer/screen.js`.

**Decided on the way**
- She walks to the classroom's computer when Mrs. Kern sends her; from the street nothing opens one (`ctx.computer.open` → false), the phone's row shows the way.
- Get up = beside the chair at once (the usables' glide got stuck on the chair's own collider; the screen is in front of it anyway).
- A reviewer reaches an app that is already in the Grove through Review › "Look through the Grove" (the phone's "Open it in Review" is gone with Review).
- A copy made on the phone ("Make my own copy") waits at the computer with "New" on it.

**(b) is built** (2026-12-23): the table above is what ships; a new model = a row in `rules.js › MODELS`, a look in `model.js`, a table in `store.js › STAND`. `TUNE.draftsKept` (48) must stay well over
the biggest `room`: what is beyond it is not read back.
**(d) the raid.** Take a place's computer away by not placing it (`index.js › place`, `placeOf`), and the phone by `phone/ui.js › canOpen`. Her drafts live in localStorage `lulu3dAppDrafts` /
`lulu3dApps` / `lulu3dAppsGot`: never touch them, only what opens them; the public computers stay (that is her way to live without). Existing cases: `law`, `fedprison` › FEDERAL, `scandal`, `finance`.
**(c) more to do on it.** The desktop is `apps/index.js › drawDesktop`: before a second kind of program comes, give features/computer a small registry (`ctx.computer.add({ id, tile, render, back })`) and let the
apps be its first entry; `screen.js` already asks only for `render / back / title`.

**Not tested:** a real phone (the keyboard over the text box upright), a real iPhone app, two players in one room at one computer (she sits like on any chair; both may sit), how the look is on a real TV.
