# 🏠 ci/polish-home — Midwood + Lakewood on foot, and life at home (roadmap 92, started 2026-12-23)

Played first (2026-12-23, a new save + `&enable=all`, phone sideways + upright, offline and on a local relay). What held this part back, best
first, and where it stands:

| # | what a player noticed | measured / seen | done |
|---|---|---|---|
| 1 | **The shopping streets were empty.** The shared walkers go round whole blocks; Kings Highway and Avenue J's north side have none, so no walker ever went there; the same people at 5 am and 5 pm | online, 5:30 pm, people within 25 m at seven shops: 2 · 5 · 3 · 2 · 0 · 2 · 0 → **13 · 9 · 9 · 7 · 7 · 10 · 12** (then a little denser) | ✅ `homes/avenue.js`: people with errands by the hour, the weekday, the shops' hours: bags, windows, phones, bakery lines, talkers, school kids |
| 2 | **Nobody knew who she is**: a passer-by knew one thing (a burglary), 💬 was one small pool | | ✅ `memory/talk.js`: 25 things she can be known for, said on the street, at doors, by Ima, Abba, Dina and herself |
| 3 | **Home had no time of day**: "dinner's at seven" and never a dinner; Ima at the stove + Dina at the TV at 3 am, and on Shabbos | | ✅ `decor/hours.js` |
| 4 | **Dead ends + sameness**: 37 fronts said COMING SOON; every one-joke shop had the same gift boxes inside, a barber too | COMING SOON 37 → 15 | ✅ 22 shops; every one-joke shop has its own thing (`room-wares.js`) |
| 5 | **Every room's camera** swept ~9,000 triangles with up to 73 rays every few frames | `fadeOccluders` × 60 in a house: 182 / 150 ms → **11 / 15 ms**, the same 189 hits of 189 | ✅ `core/raytree.js` |
| 6 | **The first minute**: on her own porch 4 of 6 directions looked down at the siding; the hedge filled the bottom of an upright phone; "Pop into a shop" ticked by her own door; "say hi to 2 people" never counted anybody in a town; "A car. Any car. Please." next to her car | pictures | ✅ |
| 7 | Walking into any room was one frame: 230–880 ms at a first visit, 60–300 at a second | landing 2 below | ✅ `interiors/slices.js` + a lighter dresser + instanced rays |
| 8 | **Lakewood by eye**: garages that opened onto grass, no path to any front door, bare lawns (what was made for them was drawn on HIGH only); snow on the grass and nowhere else; a man with a newspaper in the rain | pictures | ✅ landing 3 |
| 9 | **Half of the street's triangles were outside the picture** (crowds, meters, pigeons, the City Hall protest: an InstancedMesh is drawn whole) | Avenue J 17:30: 106–117k of ~225k | ✅ `core/instcull.js` |
| 10 | A few seconds after she came to town the whole crowd was thrown away and made again (every claim change did that): a hitch, everybody somewhere else | counted by ci/newlook | ✅ `crowd.js › crowdHomesNow`, test `avenue` |
| 11 | 34 doors "2nd floor" with one line between them | | ✅ `storefronts/bell.js` |

(A correction to the first version of this file: my first online counts were taken at 3 am of the shared sky, which is why they were all zeros. The
numbers above are with the relay's clock set to 5:20 pm, before and after on the same spots.)

Pictures: `3d/docs/qa/polish-home/`.

## What it costs
5:30 pm, 844×390, the same frame without → with the avenue's people (`triangles`; draws within ± 20):

| | Kings Highway | Avenue J's corner |
|---|---|---|
| MEDIUM | ~100k → ~180k | ~180k → ~240k |
| LOW | ~95k → ~143k | ~172k → ~226k |

That is past the towns' 120k budget at rush hour (Avenue J was past it before, without them). What keeps it there: `AV.near` (at most 10 / 18 drawn
whole) and the thinned figure from 8.5 m, not 15 (`C.farAt`; HIGH keeps 15; side by side at 2× a phone's size nobody can tell at 5 m). At 10 pm the
budget holds (`nightlife`): `HOURS` has under a third of them out by then.
The crowd's own time ~0.15 → ~0.5 ms a frame here. Nothing is worked out for a row more than 120 m away. **Not measured: a real phone.** If a weak one
feels it, `AV.every` (metres of shopfront a person) is the one number to raise.
A one-joke shop: 35–38 meshes, 26–33k triangles.

## Decided
- The new street people are the SAME crowd (same figures, ✋, scatter, fights): two more draws (the bag, the phone). Where each is comes from the
  clock alone (golden rule 11 a), built only from what every screen has: not from who claimed a front (a test caught that), and from numbers
  rounded to the millimetre (a lap further on, −0 turned a south-facing row into another one: `townlaps`).
- Dinner gives one heart a real day (food, like cholent) and no coins.
- Shabbos + Yom Tov at Ima's: nobody at the stove, no TV. No table laid: nothing holy is a scene to play.
- Late at night Dina isn't on the porch; her mode's door in Lulu's room is always there.
- `ci/newlook` owns bodies, fronts and street furniture: only WHERE people are and WHAT they do changed.

- Somebody whose shop is shut, or whose front nobody has taken, takes another way (`ways`): asking for every door on her errand to be open kept
  half of Kings Highway at home, and the first test let it through because it only counted who was left.

- `features/connect/talk.js` (ci/polish-connect) landed the same idea the same day under the same name, `ctx.talk`. Both stay: theirs speaks to her
  face and goes first, mine became `ctx.blocktalk` (overheard, children, doors, the dinner table, herself). `ctx.talk.waiting(kind)` is new.

## Landing 2 (2026-12-23): doors without a hitch, streets at half the weight
**Walking into a room** (this machine, no graphics chip, two or three runs side by side, so ± 20 %; `node scripts/perfdoor.js`, `--compare`): the longest frame, first visit → second visit.

| room | before | after |
|---|--:|--:|
| Ima's house | 896 · 275 | 78–93 · 64–121 |
| the bar | 758 · 150 | 99 · 90 |
| the precinct | 700 · 179 | 110 · 84–101 |
| a house | 252 · 152 | 104 · 74 |
| the school | 885 · 173 | 103 · 112 |
| the hospital | 636 · 140 | 73 · 77 |
| the yeshiva | – · ~345 of build alone | 89 · 78 |

What is left of it is the ✋'s own frame: the street drawn once more for the held picture and read back (60–100 ms HERE, where reading back waits for a software
renderer; a phone's chip does that in its stride: not measured). The room itself is on screen ~15 % later at a second visit
(432 → 497 ms, four rooms) and ~30 % later at a first (2.0 → 2.6 s) on this machine, where one processor plays the graphics chip too; the shaders are asked
for earlier since then, not timed again. Where the time went, and what helps every visit on every device:
* **the dresser's sheet** (`interiors/dress.js`): each painted picture was read back from the 2048² sheet for its edges, so the browser copied all 16 MB, 10–40 times a room. Edges are smeared once at the end. Ima's house 134 → 58 ms, the precinct 95 → 33.
* **the dresser's shapes**: each little box was a geometry of its own first; now written straight into the merged arrays (bit for bit the same).
* **the camera's rays at things drawn many times** (the yeshiva's 101 hats): 300 → ~30 ms at the door, and the same saving every few frames inside (`core/raytree.js › instHits`).
* the ground's shading patches the materials before their shaders are made, not after: one set of shaders, not two.
12 heavy rooms build in steps (`sliced`); any other room's own build is one step (≤ 35 ms here). Next heaviest: the hotel lobby 37, casino 35, arcade 32, `ilRoom` 30.

**Avenue J + three more rows at half past five, both ways, 844×390** (`node scripts/smooth/who.js low 17.5`, exact, shadow pass included):

| | before | after |
|---|--:|--:|
| LOW | 231 209 223 237 207 217 265 218k | 108 95 108 114 123 109 143 90k |
| LOW, draws | 184 134 142 184 172 141 225 141 | 161 111 117 148 150 117 195 96 |
| MEDIUM (six of them, ci/newlook merged in, its people not timed in) | ~180–240k (landing 1's numbers) | 156 146 148 162 197 173k |

* `core/instcull.js`: the same picture byte for byte (test `instcull` compares them), −44k a frame on average on MEDIUM.
* LOW's crowd is on the skinned rig now (one draw a look, not five; knees and elbows) with a thinned figure from 6 m (970–1,320 triangles, whole 4.7–5.8k). MEDIUM's thinned figure is a third lighter and starts at 7 m. Side by side at 2×: nobody can tell at 3–5 m.
* The far figure 161 → 93 triangles (its lids were inside the skirt and under the coat), so no second one past 40 m was needed.
* The protest at City Hall: today's figures whole, thinned from 12 m, the far figure from 50.

## Landing 3 (2026-12-23): the town's blocks cell by cell, Lakewood lived in, Tuvia comes to her
**MEDIUM at half past five, 844×390, six views of three rows** (Avenue J, Kings Highway; exact, shadow pass included; traffic off):

| | before (e32fa3346) | after |
|---|--:|--:|
| triangles | 148 144 157 193 202 175k | 105 96 102 129 125 132k |
| of it the town's blocks | 67k | ~36k |
| of it their shadows | 25k | ~4k |
| draws | 197 131 133 180 180 166 | 193 131 129 173 172 166 |

What is still over 120k in three of the six is people right next to her (a whole woman is 5.8k). Lakewood at midday: 50–90k with its lawns filled.
* The same picture: cells alone 0–8 of 329,000 pixels differ, with the small pieces left out and the lighter lists far off 0–63 (test `blocksight`).
* Everywhere that uses `town/detail.js` got it too: Tel Aviv's street 190–206 → 95k, Jerusalem's → 66k.
* `core/thin.js`: her car's far copy 14.9 → 6.1k, a far police car 1,548 → 936, Lulu's shadow 6.7 → 3.1k. `core/instcull.js`: the sun's pass draws only the copies in its box.
* The first version left out whole houses (two lists in one index joined the wrong way round): seen in a picture, not in a number. `blocksight` would catch it now.
* A kerb car near her is lifted out of its block (all its corners on one point). A block sorted at that moment filed it as a speck: back at its kerb it was missing from
  far off and threw no shadow. Came and went; found because `blocksight` asks for 0 different pixels, not "a few". The sort now reads where lifted things stand.
* **`features/artblock` swaps the triangle list of the same blocks** (it cuts its stretch of Avenue J out of them, and puts it back). Whichever came last won: whole shop walls
  went missing about one run in three, and the first `detail.js` (on main since polish-away's landing) has the same clash. Now a swap says so (`reindexed`), a sort that was
  overtaken starts over, and a list that isn't ours is drawn whole. For ci/newlook: three small changes in `artblock/cut.js`.
* 0.03 ms a frame here; a town's 190 blocks take ~0.6 s of sorting in all, 1.5 ms a frame, the nearest first. Not measured: a real phone.

**The houses inside** (all seven kinds, sideways + upright): the wall she comes in through was nothing at all, a beige backdrop as soon as she turned round: now a wall with the
door, coats on hooks, windows on the street with curtains, photographs, the children's drawings (`interiors/frontwall.js › houseFront`, one draw). Lakewood's windows showed
Brooklyn's towers (`windowView(…, { suburb })`). Every bearded father wore a plum or a green SKIRT (since 2026-12-05: `people.js › readableSkirt` took him for a woman). "Grab
the leaf blower" was the first thing five houses of seven said. Her own porch's posts thin out between the lens and her (`camfix` › GET IN, passed on by polish-road).

**Decided:** `towhome` was the game (Lakewood's kerbs are full, the next 20 m were 115 m off): Tuvia double-parks beside a gap for one car, at the road's edge on Route 9.
homes' "peds scatter" was the test (in 3 of 45 tries it dropped her car onto something solid). The NEW MOVE card: seen both ways, nothing lies over it.
**Tests:** 47 of 51 files green on 7eb0ef0c; the four red ones, green on d3dc002c: `town` (a cop happened to be in sight; not touched here, seen once), `townlaps` (two screens could send
the same person on two errands when a front was claimed just after the town was built: fixed in `avenue.js › wanted`), `homes` (a wrong new check). `jerusalem`: the tram keeps
real time and the test waited 40 s of game time, which now pass sooner because the picture is lighter: waits longer.

**For ci/newlook:** the corner houses' side walls in Lakewood are one blank wall up to 9 m high right at the sidewalk (Lake Dr, 14th St, County Line Rd): windows or a vine would do.

## Landing 4 (2026-12-23): every door, and her first five minutes
**Doors, all rooms, in and out** (`node scripts/perfdoor.js`, three halves side by side, ms, no graphics chip here: compare only runs made the same way). What was
wrong was never the build, it was how late a room SHOWED at a first visit: the street's picture stood there 1–5 s. In order of what it cost:
* a shader is made for a number of lamps, and rooms have 0–8 of them: each room's shaders were its own. Now all rooms share one set, and the shared ones are made ahead (ARCHITECTURE › The shaders rooms share).
* the pet shop: the camera's rays bent its twenty animals corner by corner, 1.7 s at the door and at every visit, 40–100 ms a frame inside: now 0.5 ms.
* the held picture was drawn without HIGH's glow and LOW's nearer fog: a jump in the frame she pressed ✋. It is the same picture now, and it never stops moving.
The way out was measured for the first time: one frame of 35–120 ms, nothing else. Nothing to fix. Memory after a visit: the pictures on the card go back to where they were (24 → 24–37 over 25 rooms); the shapes of a room's own model stay, like every loaded model's (about 10–30 a room, once, not at every visit). In MB: not measured.
Still slow at a first visit: Schmaltz (its two spotlights make its shaders its own), the terminal, the beach, the shul, the school, the bar: what's left is their pictures going to the card. **Not measured: a real phone.**

| room | 1st visit: longest frame | on screen after | 2nd: longest | on screen after | out, 1st · 2nd |
|---|--:|--:|--:|--:|--:|
| bar | 179 → 162 | 4379 → 2157 | 148 → 102 | 575 → 489 | 88 · 116 |
| police | 221 → 120 | 3406 → 1074 | 115 → 129 | 817 → 891 | 83 · 84 |
| home | 191 → 170 | 2715 → 1134 | 110 → 137 | 548 → 514 | 92 · 78 |
| realty | 121 → 103 | 2459 → 508 | 100 → 118 | 351 → 568 | 60 · 47 |
| courthouse | 114 → 119 | 3085 → 1133 | 96 → 128 | 641 → 469 | 72 · 81 |
| roadsideHatzalah | 146 → 102 | 859 → 394 | 111 → 124 | 425 → 340 | 46 · 59 |
| roadsideClinic | 121 → 137 | 429 → 331 | 118 → 148 | 404 → 390 | 37 · 58 |
| shopsBakery | 181 → 154 | 910 → 723 | 117 → 101 | 696 → 468 | 70 · 54 |
| arcade | 182 → 172 | 2393 → 1442 | 107 → 136 | 556 → 627 | 75 · 90 |
| hotelLobby | 173 → 173 | 1762 → 1973 | 166 → 144 | 670 → 632 | 100 · 71 |
| yeshiva | 161 → 135 | 1544 → 1739 | 113 → 139 | 470 → 514 | 72 · 58 |
| benGurion | 145 → 162 | 1490 → 505 | 116 → 130 | 475 → 495 | 62 · 59 |
| ilHostel | 137 → 113 | 447 → 370 | 89 → 140 | 353 → 373 | 42 · 57 |
| semDorm | 96 → 102 | 369 → 338 | 111 → 126 | 337 → 392 | 40 · 44 |
| dmv | 131 → 126 | 704 → 408 | 135 → 128 | 388 → 370 | 52 · 69 |
| purposeSimcha | 102 → 120 | 677 → 383 | 108 → 109 | 315 → 307 | 67 · 78 |
| campusCafe | 106 → 118 | 339 → 414 | 97 → 134 | 314 → 332 | 68 · 47 |
| kollege | 147 → 156 | 2374 → 767 | 129 → 113 | 450 → 369 | 82 · 82 |
| manhattanQ | 156 → 147 | 626 → 668 | 159 → 150 | 421 → 437 | 63 · 85 |
| schmaltz | 235 → 216 | 2948 → 3710 | 196 → 197 | 701 → 717 | 44 · 40 |
| wallstExchange | 144 → 174 | 1532 → 1110 | 150 → 168 | 538 → 513 | 75 · 74 |
| wallstFundFloor | 93 → 140 | 275 → 353 | 126 → 138 | 329 → 334 | 62 · 46 |
| wallstBoiler | 134 → 95 | 333 → 427 | 118 → 136 | 346 → 340 | 49 · 69 |
| wallstPenthouse | 140 → 128 | 346 → 366 | 137 → 104 | 388 → 306 | 58 · 55 |
| wallstResCrown | 96 → 118 | 363 → 381 | 92 → 128 | 290 → 372 | 67 · 52 |
| school | 136 → 90 | 4057 → 2298 | 126 → 84 | 622 → 518 | 73 · 71 |
| beach | 134 → 201 | 2652 → 3145 | 104 → 114 | 692 → 1488 | 65 · 50 |
| bank | 133 → 118 | 1447 → 813 | 85 → 106 | 477 → 586 | 66 · 78 |
| realestateHouse | 93 → 107 | 1578 → 308 | 78 → 122 | 242 → 365 | 54 · 52 |
| roadsideTrooper | 133 → 125 | 1995 → 477 | 102 → 128 | 325 → 389 | 46 · 49 |
| roadsideFirstAid | 136 → 92 | 445 → 308 | 118 → 122 | 319 → 337 | 40 · 32 |
| shul | 113 → 139 | 1467 → 2276 | 102 → 132 | 312 → 369 | 44 · 36 |
| clothesShop | 147 → 163 | 1379 → 686 | 105 → 143 | 438 → 666 | 55 · 59 |
| terminal | 170 → 159 | 2894 → 2982 | 132 → 119 | 508 → 488 | 102 · 80 |
| hotelPlane | 101 → 142 | 598 → 769 | 131 → 123 | 365 → 430 | 58 · 74 |
| tkaBridge | 135 → 126 | 1206 → 841 | 113 → 169 | 314 → 494 | 67 · 80 |
| ilLobby | 167 → 159 | 1807 → 608 | 117 → 167 | 499 → 774 | 102 · 97 |
| ilCouch | 120 → 120 | 364 → 274 | 94 → 91 | 255 → 216 | 45 · 42 |
| powerJet | 124 → 126 | 287 → 276 | 90 → 120 | 263 → 273 | 39 · 45 |
| phonestore | 130 → 105 | 1945 → 367 | 81 → 153 | 283 → 368 | 61 · 44 |
| campusStore | 138 → 144 | 633 → 364 | 86 → 157 | 313 → 382 | 52 · 63 |
| campusKeynote | 101 → 132 | 715 → 430 | 107 → 111 | 368 → 582 | 63 · 54 |
| corpOffice | 172 → 141 | 2378 → 474 | 114 → 167 | 342 → 434 | 74 · 45 |
| coneyQ | 116 → 169 | 717 → 490 | 133 → 133 | 355 → 388 | 80 · 65 |
| potatoCellar | 125 → 164 | 724 → 973 | 102 → 145 | 346 → 461 | 99 · 99 |
| wallstBroker | 128 → 139 | 764 → 342 | 130 → 157 | 333 → 323 | 51 · 65 |
| wallstRegulator | 136 → 113 | 349 → 317 | 125 → 122 | 327 → 279 | 56 · 47 |
| wallstGrill | 140 → 115 | 411 → 365 | 86 → 157 | 256 → 345 | 76 · 61 |
| wallstResShaft | 100 → 146 | 473 → 352 | 120 → 133 | 269 → 311 | 36 · 118 |
| ruckusgym | 130 → 175 | 366 → 426 | 99 → 124 | 295 → 299 | 74 · 48 |
| hospital | 320 → 124 | 4363 → 2271 | 147 → 112 | 641 → 535 | 76 · 71 |
| storefront | 106 → 90 | 766 → 206 | 120 → 87 | 201 → 161 | 22 · 25 |
| luluHome | 118 → 122 | 2946 → 1079 | 95 → 110 | 541 → 719 | 72 · 60 |
| playershop | 97 → 107 | 1514 → 602 | 112 → 84 | 326 → 258 | 34 · 36 |
| roadsideCourt | 117 → 115 | 585 → 432 | 113 → 120 | 422 → 442 | 39 · 39 |
| roadsideWeigh | 126 → 103 | 276 → 370 | 89 → 101 | 286 → 345 | 55 · 40 |
| shopsPizza | 100 → 106 | 1686 → 671 | 109 → 100 | 453 → 476 | 48 · 65 |
| lanes | 99 → 136 | 754 → 1020 | 121 → 119 | 398 → 367 | 56 · 46 |
| casino | 182 → 157 | 790 → 766 | 157 → 133 | 695 → 604 | 79 · 58 |
| cityhall | 118 → 143 | 758 → 837 | 94 → 107 | 564 → 478 | 69 · 121 |
| tkaCabin | 130 → 130 | 1208 → 921 | 109 → 144 | 425 → 376 | 57 · 61 |
| ilRoom | 215 → 221 | 1915 → 1083 | 172 → 170 | 623 → 609 | 56 · 43 |
| semMain | 163 → 169 | 686 → 513 | 123 → 136 | 555 → 453 | 60 · 85 |
| marketStore | 86 → 134 | 663 → 614 | 90 → 131 | 492 → 588 | 68 · 79 |
| petstore | 239 → 248 | 5326 → 1871 | 194 → 149 | 2272 → 554 | 74 · 78 |
| campusAtrium | 126 → 110 | 1470 → 334 | 107 → 102 | 319 → 341 | 66 · 57 |
| campusLab | 100 → 123 | 269 → 294 | 99 → 106 | 241 → 290 | 57 · 35 |
| fedprison | 133 → 142 | 842 → 851 | 99 → 116 | 413 → 437 | 72 · 69 |
| subwayOld | 141 → 191 | 725 → 1034 | 142 → 149 | 380 → 377 | 62 · 59 |
| dent | 186 → 215 | 1173 → 1562 | 190 → 139 | 664 → 493 | 78 · 85 |
| wallstFund | 106 → 100 | 339 → 379 | 97 → 126 | 284 → 295 | 48 · 47 |
| wallstBank | 109 → 121 | 320 → 334 | 123 → 222 | 335 → 400 | 43 · 50 |
| wallstGoat | 99 → 186 | 291 → 400 | 120 → 126 | 356 → 334 | 62 · 58 |
| wallstResLoft | 123 → 131 | 296 → 305 | 95 → 145 | 240 → 348 | 56 · 43 |
| worksRoom | 163 → 189 | 918 → 956 | 112 → 138 | 554 → 509 | 87 · 82 |
| **middle** | 133 → 134 | 790 → 513 | 113 → 128 | 388 → 400 | 62 · 59 |
| **worst** | 320 → 248 | 5326 → 3710 | 196 → 222 | 2272 → 1488 | 102 · 121 |

(One run each, so ± 25 % a room; the first room of each third pays for the others: bar, school, hospital. "out" was not measured before.)

**Her first five minutes** (a new save, thumb, upright + sideways, 8:30 in the morning; a controller only through the tests). Fixed:
- The title told a phone to press Enter until it had been touched once (`input.js`).
- The first screen said three things: Ima "the car's all yours", the biggest button GO INSIDE, the goal line "Side job 53 m". Now: the thumb on WALK, and nothing else until she takes a
  step; the goal line comes when Ima has read out her list (`world/depart.js › ctx.firstStart`). ✋ pressed early still works.
- Gas pressed like a beginner does it: a stop sign missed, Shomrim, handcuffs, inside the first minute. Nobody calls in her first two minutes' stop signs (`ctx.firstDrive`); Lulu still says what she did.
- That traffic stop was filmed from inside her windshield (no heads) whenever her nose was to a wall: the lens takes the first free side (`law/bust.js › talkShot`, `ctx.cam.clear`).
- A fifth of Midwood's shop windows had their cards mirrored (33 fronts of 165): OPEN, FOR LEASE, COMING SOON.
- **Her own house** had no street wall inside: landing 3 gave every house one but hers. Windows, curtains, coats, her drawings; the street through an open front door (every house).
- Upright, the goal line ran through the radio's name.
- Seventeen doors fetched their room only when pressed, so a first visit went black (all of Gelt Street's, the theater's, The Dent, the Potato Cellar): `foot/index.js › warmAhead`
  asks for every door's now; a spot that isn't walked straight into says `room: id`.
- The beach's cabana (passed on by newlook-lulu): she lies on the lounger, seen from beside her head, both ways.
Tests `roomkit`, `firstscreen` new. The run on ce1aee5b: 71 of 75 at once; `firstten` + `day` had to wait for Ima's list, `phonestore2` = mine (a phone with a controller
already connected began on touch: `input.guessed`), `uisound` once, green alone.
**`blocksight`, red once by one dot on main:** not reproduced: 130 pictures of Avenue J (40 directions, then 90 with her place and the moment changing), 0 dots; the same
comparison with a hole made on purpose sees 186,000. The check stays at 0; a red run now prints `why` (does a wider edge cure it, or did something in the street move).
**Looked at and left:** walking through a doorway sideways the partition hides half of her for a second; upright a room's upper third is plain ceiling.

## Landing 5 (2026-12-23): a sea, people who see her, the last slow doors
**The slow doors were real, not noise.** `node scripts/roomkit.js --check` said why: not ONE of the shul's thirteen shaders was a shared one. The shul, the yeshiva and Schmaltz switched their sun's
shadow off, the terminal had a fog that began behind its far wall: each a set of shaders of its own, and longer ones since landing 4. Now `flatSun(set)`, no fog; Schmaltz's and the beach's own lists
are asked for as she comes near (`stageLights`; perfdoor waits for them, a player who runs straight in may not).

| first visit, on screen after (ms; no graphics chip; main and this branch in turn, nothing else running) | main | after |
|---|--:|--:|
| shul | 1073 · 1113 | 737 · 722 |
| Schmaltz | 1755 · 1770 | 1133 · 985 · 1059 |
| the terminal | 1961 · 1912 | 748 · 811 |
| the school (nothing changed for it) | 966 · 1010 | 961 · 889 |
| the beach | 1251 · 1335 | 994 (one run; 1850 · 1602 before its shaders were asked for ahead) |

(Lower all round than landing 4's table: that one ran three browsers at once. The bar and the hospital: 14–15 shaders, none of their own; not timed again.)

**The people right next to her:** nobody saw her, and she walked through them. `homes/aside.js`: they go round, step back, look up. Lines only when she runs into them, once a person in 25 s.
On Avenue J at half past five the closest anybody walking came to her was 0.68 m in 238 frames (she walking), 0.82 standing still.
**The beach:** she came in with her back to the sea, the lifeguard stood walled in a red box with his hair out of the roof and watched the boardwalk, every chair faced away from the water. All turned round.
A sea with waves in one shader (the game's thread moved 1,891 corners a frame before), a shore, dunes and beach houses behind the boardwalk, a mother, her boy, a zaidy. She can wade in to the ankles.
**Lakewood (and Midwood):** the bank, the hospital, the precinct, the shul and City Hall stood behind lawn: a walk to each; the shops' paving goes right up to the glass and across the gaps; no
lamppost in front of a front door (`town/build.js › PAVE_PUBLIC`, `T.entries`).

**`broadwaytalk`** (her own show) was red once with three lanes running, then green here and on main alone: cause not found.
**Not done:** MEDIUM's weight with people right next to her (a whole woman is still 5.8k); Lakewood was only looked at (16 places, noon, five and night, on foot), not played for a while and
not driven; its shul's door is one flat dark panel (`town_yeshiva`'s Door box: one instanced box, `town/doors.js` swings it); the beach was not seen at real night (the sky was still at sunset).
**Never measured: a real phone**, the sea's shader above all.

## After landing 5 (2026-12-23): under the umbrella, the corners, the shul's door
- **The beach's umbrellas** are a piece each now and turn see-through over the lens (the set's own three were part of meshes as long as the beach); a wall clock two metres wide hung over the
  sand (features/alive gives every room one): gone. Test `beachroom`: ≤ 3 % of the picture is cloth, three places.
- **Town:** the shops' paving goes on to the corner; `town_yeshiva` (the yeshivas, Lakewood's shul) has a wooden frame, a lit window over the door and two lanterns. The door itself is still one flat panel.
- **MEDIUM's crowd next to her: looked at, left.** The thinned figure (2.1k against 5.8k) at 4–5 m, side by side at 2×: dents in the hair and holes in the face. It would take a figure between the two, a third
  pool in `skinrig.js`, thinner in the hair (1,800 of a woman's 5.8k) and whole in the face.
- **Lakewood by car**, noon and evening, one stretch of Route 9 into 14th St: full and alive, nothing to fix found. Not driven further.
- The new Lulu in her own house, a stranger's, the shul, the bank, the beach: right in all of them.
- **Seen, not fixed:** (road) once, upright, a moment after a wreck in town the lens was inside her car; a second try (upright) came to rest 8 m behind her as it should. (whoever owns the
  first-visit coins) upright, "First time here +25" lies on her speech bubble in the shul for a moment.

## Next (hand-over, 2026-12-23: for the session that goes on from landing 3)
Landing 3 is commit 8711df78 (this branch); the coordinator lands it. Start from main once it's there.

1. *(Done in landing 4.)* **Doors: the other ~45 rooms.** 25 of ~70 measured on 8711df78 (`node scripts/perfdoor.js`, MEDIUM, two halves side by side: PD_PART=1/2 + 2/2; ms; this machine has no
   graphics chip, so compare only with runs made the same way). **No room had a frame over 140 ms, and none over 105 ms at a second visit.** What stands out is how LATE
   some rooms show at a first visit: 2.0–2.5 s (the bar, the hospital, the school, the courthouse, Ima's house), 1.4–1.9 s (the airport terminal, the beach, the trooper's post, the realty office).
   Look there first: what they wait for (models, shaders), not the build. The run was stopped, so nothing says yet that the rest are as good.

| room | longest frame, 1st visit (of it: waiting for shaders) | on screen after | longest, 2nd | on screen after |
|---|--:|--:|--:|--:|
| bar | 138 (127) | 2509 | 80 | 317 |
| beach | 137 (0) | 1820 | 91 | 584 |
| terminal | 130 (0) | 1906 | 80 | 327 |
| home | 122 (0) | 2073 | 93 | 366 |
| roadsideHatzalah | 122 (0) | 312 | 103 | 251 |
| roadsideCourt | 115 (0) | 343 | 84 | 257 |
| roadsideWeigh | 113 (0) | 269 | 91 | 215 |
| clothesShop | 113 (0) | 361 | 87 | 336 |
| bank | 109 (82) | 846 | 81 | 350 |
| roadsideTrooper | 106 (0) | 1554 | 99 | 241 |
| shopsBakery | 105 (0) | 510 | 81 | 367 |
| hospital | 104 (0) | 2346 | 80 | 376 |
| lanes | 99 (0) | 580 | 74 | 260 |
| realty | 99 (0) | 1412 | 104 | 363 |
| courthouse | 98 (0) | 2221 | 76 | 358 |
| realestateHouse | 96 (0) | 1171 | 74 | 239 |
| luluHome | 95 (0) | 1031 | 79 | 453 |
| roadsideClinic | 94 (0) | 262 | 80 | 220 |
| shopsPizza | 90 (0) | 1041 | 98 | 366 |
| school | 88 (87) | 2242 | 72 | 382 |
| roadsideFirstAid | 88 (0) | 270 | 77 | 202 |
| shul | 85 (0) | 1179 | 87 | 232 |
| storefront | 82 (0) | 431 | 89 | 155 |
| police | 73 (0) | 927 | 78 | 467 |
| playershop | 71 (0) | 591 | 84 | 236 |

2. *(Done in landing 4.)* **Her own house and street once more as a brand-new player sees them in the first five minutes.** polish-connect changed the first minute too (`firstten`).
3. MEDIUM is still over 120k in three of the six rush-hour views, when people stand right next to her (a whole woman 5.8k, a child 4.7k). The street itself is ~40k now, so it's
   the crowd or nothing. A few thousand are left in what stands still: Lulu's shadow 3.1k, the coins' and `OnePaint`'s shadows 2–4k.
4. **Never measured: a real phone.** Neither the cells nor the crowds.
5. `camfix` timed out at the airport and the hotel on two commits of this branch (54db7b21, b39c42e0) and never since engine batch 4 was merged. The cause was not found.
   `town` › "unwitnessed" and `atmos` › "no scene objects leak" were each red once in many runs, green on every rerun.
6. An intermittent NaN position under her on foot (error "reading 'base'", plan.js › fill): one cause fixed 2026-12-23 (The Dent's door had no along-the-wall direction).
   Seen once in `unstuck`'s random run too, where that wasn't shown to be the cause.
7. The way OUT of a room is still one dissolve frame (not measured).
8. For ci/newlook: Lakewood's blank side walls (above); near cars that drive don't carry snow, the parked ones do.

**What cost the most time, so it doesn't again:** a picture test that allows "a few pixels" hides real holes: ask for 0 and look at the picture when it isn't. A failure that comes and
goes (1 in 3) needs six runs, not one. Test on a clean checkout (`git worktree`), not in the folder you're editing. And never chain a commit behind a merge.

(What was worked out for the triangles before landing 3, and turned down: hiding what's behind buildings, 3–10k: the chunks are too wide.)

## Sync log
- 2026-12-23 — landing 5: aside.js, beach-sea.js, flatSun, the walks to the public doors.
- 2026-12-23 — landing 3: detail.js by cells, thin.js, Lakewood, snow, towhome.
- 2026-12-23 — the avenue: a way that began at a row's far corner jumped 1.1 m to the other lane once a lap (the 1-in-7 red of `avenue`); every way is checked now. The Dent's ✋ (red in `doors` on main).
- 2026-12-23 — the person who popped up 30 m away on the avenue (the coordinator's find): somebody coming back into sight was drawn for a frame or two where they had last been seen (15 m off in the test, 0.1 now). `refresh()` joined with ci/newlook's.
- 2026-12-23 — landing 2: rooms in slices, the culler, LOW's people, the bell, the crowd that started over, the NEW MOVE card after the move's word, American spelling (~100 lines in home's folders). `ctx.homes.refresh()` no longer rebuilds the crowd: a test that wants a new one calls `ctx.homes.debug.startCrowd()`.
- 2026-12-23 — landing 1. Joined with polish-connect's `ctx.talk`; found by the tests on the way: a new way was looked at from the old one (people stepped
  out of nothing), ten at night was over the triangle budget, a person without a row threw in the crowd's tick.
- 2026-12-23 — survey, plan; rows 1–6 built and tested.
