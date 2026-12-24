# ci/seenplay: she's in the picture, doing it (owner 2026-12-24)

"As of now to rob a bank Lulu isn't seen inside the bank by the camera. What if it was more interactive with more choices about
what to do? And see if elsewhere this can be done as well?" `ci/bankjob` has the bank and `features/heist`; this is the ELSEWHERE.

**How the list was made:** every feature's key action read in the code (two sweeps: crime, everything else). The robbery rows were
also looked at in the game's own pictures (`3d/docs/qa/robbery-*`); a row that gets changed is photographed before and after. The
other rows are from the code only. "Often" = judged from gates and spawn numbers, not play data.
Jobs: S = an hour or two, M = half a day, L = more.

## The ranked list

| # | moment (where) | what the player sees now | what it could be | job | met |
|---|---|---|---|---|---|
| 1 | A shop's till: `robbery/till.js` (pizza, bakery; the makolet's on the street) | a menu, a hidden roll, her BACK; the hand in the drawer lasts 0.7 s; the bakery's register stood inside the glass case | fistful by fistful while his back is turned, when to stop is hers; the inspector is asked a question; a ladle to duck | M | often |
| 2 | "Try the door" (`homes/index.js`) + the shop's back door (`storefronts/backdoor.js`) | two beeps and a toast / 1.3 s of *jiggle* and she's in | her hand on the handle, the lock worked by feel, somebody walking by | M | often |
| 3 | Lend a hand to a street crew (`earn/odd.js`) | one press, a bubble, coins; she touches no tool | she does the job with the tool, with them | S | often, early game |
| 4 | Pocketing goods in a shop ROOM (`shops/lift.js`) | a reach, a roll | wait till he looks away, then the way to the door | M | often |
| 5 | Pulled over: the cop at the window (`law/bust.js`) | he is filmed; the pie / the $20 / the tears are a label and a roll | she holds it out, he reacts, she can still take it back | M | often |
| 6 | The green lane at customs, JFK and Ben Gurion (`trade/index.js`) | a menu, a roll, one line | the walk past the officer with the bags | M | every import run |
| 7 | Malka's ticket, "get your cut", hush money (`crime/corrupt.js`) | a card, a roll, a toast | an envelope that changes hands | S | often on foot |
| 8 | Pickpocket, wallet bit, parcel, glovebox (`robbery/pocket.js`, `street.js`) | the pick is from behind and she's in the picture; over at once | (the walk behind them is the play already) | S | often |
| 9 | The precinct's sneak-out (`interiors/police.js`) | she tiptoes out by herself, then a roll | the player tiptoes | S | sometimes |
| 10 | The armored truck, the ATM's hatch (`robbery/truck.js`, `atm.js`) | a menu, a roll; the pictures are fair | the sack is lifted while he walks the other one in | M | sometimes |
| 11 | The casino cage (`robbery/cage.js`) | a menu, a roll (the carpet way is played) | the door behind her back, the tray | M | rare |
| 12 | Krupnik's bribe, Velvel (`underworld/`) | a good two-shot, no envelope | the envelope | S | sometimes |
| 13 | Haggling for a Mazelati (`dealers/haggle.js`) | twelve menus; "she walks to the door" is text | she really walks to the door | M | sometimes |
| 14 | The lab's phone, the badge (`campus/lab.js`) | a menu, a roll | the cloth, two engineers' backs | M | sometimes |
| 15 | Peeking at a secretary's desk, five places (`secretary/`) | a menu, a roll | she leans over while the secretary is on the phone | M | sometimes |
| 16 | The stash in a neighbor's house, the cut (`secrets/`) | found and revealed by hand; the take is one press | stuffing a bag with one ear on the stairs | S | sometimes |
| 17 | The house auction (`landlady/index.js`) | well filmed, the bidding is a menu | a paddle, "going, going" | M | sometimes |
| 18 | The hotel's stairs to the plane, the corridor lock (`hotel/gates.js`) | a roll | the lock from #2 | S | sometimes |
| 19 | The insurance round, Farfel's sit-down (`careers/blocks.js`) | a line and a roll; Farfel isn't there though he "sits down" | put him in the chair | S | rare |
| 20 | The paving crew's cone and photo (`cityhall/story.js`) | she never holds the cone | she holds the cone | S | once a town |
| 21 | Three choices that end the same: the lien (`cityhall/court.js`), the seized house (`realestate/index.js`), the air stand's pitches (`crime/air.js`), the form in triplicate (`cityhall/permits.js`) | the answer is thrown away | the answer moves the odds | S each | rare |
| 22 | The bell on the Exchange (`ipo/road.js`) | a menu row | she rings it | S | rare |
| 23 | "Fly out for three days" (`perks/jfk.js`) | a banner | a plane, a postcard | S | sometimes |
| 24 | Bribes and grafts at a desk (`careers/bent.js`, `crooked.js`, `highlife/`, `broadway/producer.js`, `corporate/work.js`) | a row and a toast | the envelope from #7 | S each | rare |
| 25 | Brisket's bribe and the plotting (`fedprison/`) | a menu, "out of the walk-in fridge" in words | (ci/feds is next door) | S | rare |

**Already played by hand (left alone):** the impound break-in, sneaking in a house and its safes, the jail's lock and tunnel, the
fixer's jobs, the porch pirate, the jeweler's case, Kalman's island, Night Court, the cinema shift, the big jobs, the gala.
Not touched on purpose: cards and casino tables, Dina's mode, driving, the bank (ci/bankjob), chases (ci/chases), the feds (ci/feds).

## Slices

**Slice 1, the till** (row 1; pizza, bakery, a shut shop's drawer): done. Money: `robberyrules` + `moneybench` green; careful a job
sneak 77 → 77, inspector 68 → 77, note 98 → 99; careless and back-to-back still lose. The makolet's street till still has the old menu.

**Slice 2, the lock** (row 2): done. Houses' "Try the door" and a shut shop's side door share `foot/lockplay.js`. No coins move in a house;
the shop's alarm: three clean clicks × 0.9, each rattle + 0.16 (robbery's sim plays it: careful 0 rattles, careless 1, reckless 2).
A window was always a free way into a house, so a lock that can be worked gives nothing new. Row 18's corridor lock can use the same.

**Slice 3, lending the crew a hand** (row 3): done. Pay 50-75 as before for 3 of 4 on the beat, 50-63 for less.

**Slice 4, a pocket in a shop** (row 4; pizza, bakery, Kumquat Park's store): done. The odds are the shop's own, × 1.1 / 0.95 / 0.85 by how long
she waits (still never under `LIFT.min`); a hand out while he looks is always seen. The street tables keep their own filmed clip.

**Slice 5, the officer at her window** (row 5): done. `law/window.js`: the thing is in her hand, out of the window, and she picks the moment. × 1.12 when
they look, × 0.76 over the writing (two right in three = the old odds), nothing done = honest. A deal with the underworld shows its envelope the same way
(rows 7 / 12, the part that came for free).

**Slice 6, nothing to declare** (row 6): done, JFK and Ben Gurion. `trade/walk.js › walkPast`. × 0.9 clean … × 1.35, ≈ 1 at a slip or two; at JFK and
at Ben Gurion alike ↩️ is always open and costs nothing. In Israel the officer only asks and waves.

**A friend beside her** (test `tillfriend`): two on the local relay, the same till and the same doorstep: each has their own keeper, drawer and camera.

**What's left, best first:** 7 + 12 + 14 + 24 (one envelope that changes hands, used everywhere a bribe is a row: `law/window.js` has the thing in
the hand), 15 (leaning over a secretary's desk: `grab`'s look-round fits), 1's makolet on the street, 21.
