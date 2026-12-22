# ci/glowup4 — hand-over (motion, round 4, started 2026-12-22; stacked on ci/glowup3)

| what a player sees | where | how |
|---|---|---|
| Handing over: both hands go out and meet, the thing passes, she eats it or puts it away | pizza shop, bakery, makolet, Shmerel's van, Glatt Mahal (counters + sample), the shuk, giving a neighbour something, the food delivery | `core/handover.js`, `shops/goods.js › serve` |
| Eating: the hand is at her mouth (it was out in front of her) | everywhere | `lulu/person.js › gesture` |
| A door she walks through opens ahead of her, her nearer hand on it | shops, the precinct, home | `town/doors.js › REACHING`, foot's `walkIn` (entry spot + timing unchanged) |
| The dog is on a leash, keeps by her side, turns back and sits when she stops | on foot outdoors, hers + other players' | `pets/leash.js` |
| In / out of the car: hips first onto the seat (she stood up on it), a hand on the door | every car with a door | `foot/index.js › handOn, hipY` (same times) |

Looked at: `3d/docs/qa/glowup4-*.jpg`. Strips: `POSE_TAG=after POSE_ONLY=hand,shop,door,car,walk SMOKE3D_ONLY=posepics node scripts/smoke3d.js`.

**Pictures:** `glowup4-carin`, `-carout`, `-imadoor` = before (top row) / after (bottom row); the others are after only (before: nothing changed hands, no leash).

**Tested:** `runlocal.js --close` (71 files, 2026-12-22): 66 green at once; `useit`, `multiplayer`, `towntraffic` green on a second run (so is ci/glowup3);
`looktest` ("an old pose (wave) still moves her arm") is red on ci/glowup3 too: it reads one frame after asking and a pose now eases in; `farm`'s eggs were
fixed in ci/glowup3 after I had merged it. After that merge green: `posemotion` (extended), `cardoors`, `realdoors`, `shops3`, `lookpass5pet`, `trafficyield`, `houseitems`,
`petsmp` (new: the leash on the other player's screen), `hustle`; `farm` once red (Mrs. Ganz at the pond), then green 3 of 3, as on ci/glowup3. **Still to do:** ci/glowup3 on main, merge main, those once more, land.

**Speed (ci/glowup3 at 3a47ae5 → here, LOW, alternated, software rendering: only the comparison counts):** medians, on foot (8 runs a side) 189 → 189
draws, script + render 7.9 → 7.6 ms; party (8) 219 → 216 draws, 9.1 → 9.1 ms; town (3) 151 → 152, 8.2 → 7.2 ms; interior (3) 42 → 42, 7.0 → 6.7 ms.
One of the 8 runs on foot here drew 226 (the highest of all 16; the old side ranges 139–202); it didn't come back. The bench has no dog in it: a leash is one draw more. NOT measured: MEDIUM, HIGH, a phone.

**A dog on screen, same scene with and without it (one page, taking turns, LOW):** 114 draws → 116 with the dog → 117 with its leash; the leash's step 3 µs a frame, the
dog's 6 µs; drawing 246 / 248 / 255 ms a frame in software (noise ± a few ms).

**Looked at too:** the makolet, the supermarket's deli, the shuk, a gift to a neighbour (fixed: it hung in the air while they waved; a passer-by walked off with it),
the food delivery, Ima's front door, a friend's leash from a second client (fixed: a slack line ran through the dog's body when it faces away).
**Not looked at:** Shmerel's van, the bakery, the supermarket's sushi + sample, HIGH graphics.
**Known:** a door far behind its spot (the precinct, 4.6 m) opens ahead of her but is out of her hand's reach. A house entered with ✋ (not walked into)
goes in on the press as before, so no reach is seen. Other players don't see a purchase change hands (they didn't see the old gesture either).
**Not started:** dark cars flat at noon · route's helper never seen · hand-overs in gifts at home (`purpose/gifts.js` has its own two-handed one), clothes, tips.
