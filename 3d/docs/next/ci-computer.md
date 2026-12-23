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

## Part (d): the raid and computer crime — the plan (BUILT 2026-12-23; what differs: "Part (d): decided")

**In one line.** What she did sits in her computer; when it is enough, two agents knock in the morning with boxes and labels. She can see it coming, do something about it, and get everything back.

**What to stand on (all of it exists).** `phonestore/bureau.js` + `bureaurules.js`: the knock at home in the morning (solo, not hunted, not Shabbos / Yom Tov, not abroad, not the tutorial), Agent
Feinkuchen + Agent Brack on the porch, "come quietly / a lawyer", the fine through law's levy (never below 0), a Bureau case that opens step by step. THE RAID IS THE SAME AGENTS WITH ONE MORE STEP, never a second
agency and never both in one week (one `last` stamp between them). `ctx.fedprison.federal(charges)` (what counts as federal), `ctx.scandal`, `ctx.law.serveFed`, `law/data.js › LAWYER_TIERS`, `core/dialog.js`.

**1. What a computer keeps: EVIDENCE** (`evidence.js`, pure). A list of at most 12 items `{ what, weight, day }`, filled from events that exist, never from anything she typed or made: a power scandal / a bribe, robbery's
and trade's federal charges, insider trading in `finance` / `stocks`, the Remote's traced hacks, and the new computer crime. It fades (an item is gone after 10 played days). Under 6 = nobody is interested.

**2. Computer crime, cartoon only** (`gigs.js`; one tile on the desktop, "Odd jobs", only once somebody in the world has told her: `underworld`'s Fixer asks). Each is a small game on the screen, against made-up targets, and
explains nothing real: *the mayor's screensaver* (swap the picture at City Hall before the guard's dot comes round) · *the parking computer* (make a made-up ticket wall sneeze) · *Kumquat's queue* (push Moishe to the front of a
launch line). Never a player's wallet, account, shop or app; never a code, a password, a real method. PAY = rule 5's gamble: a stake to the Fixer first, seeded odds, a win pays from one weekly pot that shrinks with each go
(earn's SLOPE), a miss costs the stake and leaves evidence. Sim (`computercrimerules`): over 5,000 players the average is below zero and the best hour stays under moneybench's EXCELLENT line.

**3. Warnings, in the world, a day apart.** A line from her neighbor ("Two men asked me which floor") → the flower van down the block (the Bureau's own) → a letter in Messages with a date. Never a pop-up. What she can do, each at its
place, each able to go wrong: **wipe it** at the desk (evidence halves; one in four a file hides and weighs double) · **Getzel** keeps a box for a night (he may talk) · **a lawyer** (law's tiers: the case is smaller, he costs) ·
**a decoy**: the old Latke on the desk, the real one in her bag (they may ask why it's cold) · do nothing.

**4. The scene.** The bureau's knock + Agent Brack with a crate: they carry the computer off the desk and hold out a bag for the phone. She can always say "come in", "my lawyer", or close the door (then it is law's own chase, as
ever). After it the desk is empty with a label on it (`P.taken`), and the store's own "come quietly" answers the case: fine / hold / fedprison by what was in it.

**5. After it: living without.** (The clock in this section is out: see "decided".) `S.raid = { until (PLAYED time, 40 minutes at most), box }`. The computer: `index.js › place()` puts an empty desk + a note; To Go is in the box too; public computers work as always (her apps are on
them), so making never stops for real. **The phone**: Apps, Radio, Camera, the Remote are "in a box in Queens"; MAP, HELP, CONTACTS, MESSAGES, "I'm stuck" and the pause menu ALWAYS work (Mrs. Kern's old one from the drawer: `phone/ui.js ›
visibleApps` filters, `canOpen` doesn't change). **Four ways back, none of them waiting in front of a screen:** it runs out by itself while she plays · her lawyer brings it (coins) · the evidence room at the precinct: sign for it when the case is closed, or the
clerk who looks away (coins, may go wrong: +10 minutes) · Getzel sells another (the case doesn't care).

**6. Never.** A draft, an app, what an app remembers, or one in the Grove is lost, shown, read out or named: agents carry closed boxes, nobody opens the screen, `lulu3dAppDrafts / lulu3dApps / lulu3dAppsGot` are not
touched by any code of this part (a test compares them before and after). No child, no animal. Nothing on Shabbos / Yom Tov. Nothing in Dina's mode, in a party, abroad. Real time never counts. A raid at most once in 5 played days.

**7. Files + tests.** `features/computer/`: `evidence.js`, `gigrules.js` (pure), `gigs.js`, `raid.js`; switch `data.js › RAID.on` (its own, `?raid=1`, lands on when done). Tests `computerraidrules` (pure + the sim), `computergigs`, `computerraid` (warnings, the scene, each way back,
the phone's Map and help while it is gone, a reload in the middle, the three keys untouched), `computerraidtouch`. App Store note: one line, or none if the list in D already covers "cartoon crime and prison" (4,000 characters is the wall).

**8. The small door for other features** (ci/richcrime, evil, gallery, jewels, yacht): `ctx.computer?.evidence?.add({ what, weight, by, fed })` and the event `computer:raid { stage }`. The contract is in ARCHITECTURE › Her computer.

**Decide while building:** whether the Bureau's knock and the raid share `SV.bureau` or only its `last` stamp (the second is less risky: the Bureau is live and tested).

## Hand-over (2026-12-23): part (a) is built

**Read:** this file · ARCHITECTURE › Her computer · `features/apps/index.js` from `SEAT` down · `features/computer/screen.js`.

**Decided on the way**
- She walks to the classroom's computer when Mrs. Kern sends her; from the street nothing opens one (`ctx.computer.open` → false), the phone's row shows the way.
- Get up = beside the chair at once (the usables' glide got stuck on the chair's own collider; the screen is in front of it anyway).
- A reviewer reaches an app that is already in the Grove through Review › "Look through the Grove" (the phone's "Open it in Review" is gone with Review).
- A copy made on the phone ("Make my own copy") waits at the computer with "New" on it.

**(b) is built** (2026-12-23): the table above is what ships; a new model = a row in `rules.js › MODELS`, a look in `model.js`, a table in `store.js › STAND`. `TUNE.draftsKept` (48) must stay well over
the biggest `room`: what is beyond it is not read back.
**(d) is built** (2026-12-23), see "Part (d): decided" below.
**(c) more to do on it: not started.** The registry it needs exists: `programs.js` / `ctx.computer.add` (ARCHITECTURE › Another program on a computer). Ideas in order: stocks on the big screen (finance / stocks: read their pages first, never a second trade path),
her companies' books (playershops, realestate, route: `ctx.phone`'s "owned" rows say who has numbers), mail (the bank's, the co-op's and the Bureau's letters live in the phone's inbox: show the same messages, don't store them twice).

**Not tested:** a real phone (the keyboard over the text box upright), a real iPhone app, two players in one room at one computer (she sits like on any chair; both may sit), how the look is on a real TV.

## Part (d): decided (2026-12-23)
- The raid shares only the van, the two agents and the calendar with the Bureau (`bureau.js › SHARE`), not its case.
- The clock is a PLAYED day of 30 minutes (the game's own day); a night she sleeps counts as the night. No bank hold: that one runs on real time.
- Before the letter, little enough in the computer ends the case. After it they come anyway, for however little there is; nobody home for four days ends it too.
- **NO CLOCK on what they took** (the owner, 2026-12-23: "if there's actual ways for her to get it back then let that be the way"). It stays until she gets it. The evidence room is the way that must always work: free, played, never shut, and it remembers the form. What goes wrong elsewhere is something in the room (the sergeant, a chase), never minutes. (Section 5 of the plan above, "It runs out by itself", is out.)
- Shutting the door is a foot chase outside (law's own arrest) and one more note; they come again a day later.
- Everybody can make a decoy (a babka box) or rent Getzel's floor model (90), so nobody needs a second computer.
- The odd jobs are only on a computer of her own, and **played well they pay** (the owner, 2026-12-23: jobs that "lose on average are too strict"): about 21 coins a minute at 0.88, a perfect hour under 1,000, four perfect hours under the bar an hour; half-hearted, greedy, idle or hammering = a loss (`computerraidrules`: robots). The evidence is the price.

**Not tested in (d):** a real phone, the scene on a real TV, a home of her own with three rooms (Ima's and a two-room one were looked at; only Ima's is in a test).
