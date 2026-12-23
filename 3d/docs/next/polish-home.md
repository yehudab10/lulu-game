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

## Next (hand-over, 2026-12-23: for the session that goes on from landing 3)
Landing 3 is commit 8711df78 (this branch); the coordinator lands it. Start from main once it's there.

1. **Doors: the other ~45 rooms.** 25 of ~70 measured on 8711df78 (`node scripts/perfdoor.js`, MEDIUM, two halves side by side: PD_PART=1/2 + 2/2; ms; this machine has no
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

2. **Her own house and street once more as a brand-new player sees them in the first five minutes.** Not started. polish-connect changed the first minute too (`firstten`).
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
- 2026-12-23 — landing 3: detail.js by cells, thin.js, Lakewood, snow, towhome.
- 2026-12-23 — the avenue: a way that began at a row's far corner jumped 1.1 m to the other lane once a lap (the 1-in-7 red of `avenue`); every way is checked now. The Dent's ✋ (red in `doors` on main).
- 2026-12-23 — the person who popped up 30 m away on the avenue (the coordinator's find): somebody coming back into sight was drawn for a frame or two where they had last been seen (15 m off in the test, 0.1 now). `refresh()` joined with ci/newlook's.
- 2026-12-23 — landing 2: rooms in slices, the culler, LOW's people, the bell, the crowd that started over, the NEW MOVE card after the move's word, American spelling (~100 lines in home's folders). `ctx.homes.refresh()` no longer rebuilds the crowd: a test that wants a new one calls `ctx.homes.debug.startCrowd()`.
- 2026-12-23 — landing 1. Joined with polish-connect's `ctx.talk`; found by the tests on the way: a new way was looked at from the old one (people stepped
  out of nothing), ten at night was over the triangle budget, a person without a row threw in the crowd's tick.
- 2026-12-23 — survey, plan; rows 1–6 built and tested.
