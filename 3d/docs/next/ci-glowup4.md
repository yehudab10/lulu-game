# ci/glowup4 — hand-over (motion, round 4, started 2026-12-22; stacked on ci/glowup3)

| what a player sees | where | how |
|---|---|---|
| Handing over: both hands go out and meet, the thing passes, she eats it or puts it away | pizza shop, bakery, makolet, Shmerel's van, Glatt Mahal (counters + sample), the shuk, giving a neighbour something, the food delivery | `core/handover.js`, `shops/goods.js › serve` |
| Eating: the hand is at her mouth (it was out in front of her) | everywhere | `lulu/person.js › gesture` |
| A door she walks through opens ahead of her, her nearer hand on it | shops, the precinct, home | `town/doors.js › REACHING`, foot's `walkIn` (entry spot + timing unchanged) |
| The dog is on a leash, keeps by her side, turns back and sits when she stops | on foot outdoors, hers + other players' | `pets/leash.js` |
| In / out of the car: hips first onto the seat (she stood up on it), a hand on the door | every car with a door | `foot/index.js › handOn, hipY` (same times) |

Looked at: `3d/docs/qa/glowup4-*.jpg`. Strips: `POSE_TAG=after POSE_ONLY=hand,shop,door,car,walk SMOKE3D_ONLY=posepics node scripts/smoke3d.js`.

**Tested so far:** `posemotion` (extended), `cardoors`, `realdoors`, `lookpass5pet`, `shops3` green. **Still to do before landing:** `runlocal.js --close`, ci/glowup3 on main first, then merge main.

**Speed (ci/glowup3 at 3a47ae5 → here, LOW, alternated, software rendering: only the comparison counts):** medians, on foot (8 runs a side) 189 → 189
draws, script + render 7.9 → 7.6 ms; party (8) 219 → 216 draws, 9.1 → 9.1 ms; town (3) 151 → 152, 8.2 → 7.2 ms; interior (3) 42 → 42, 7.0 → 6.7 ms.
One of the 8 runs on foot here drew 226 (the highest of all 16; the old side ranges 139–202); it didn't come back. The bench has no dog in it: a leash is one draw more. NOT measured: MEDIUM, HIGH, a phone.

**Not looked at in a picture:** the makolet, the shuk, Glatt Mahal, GIVE to a neighbour, the food delivery, Ima's front door, another player's leash.
**Known:** a door far behind its spot (the precinct, 4.6 m) opens ahead of her but is out of her hand's reach. A house entered with ✋ (not walked into)
goes in on the press as before, so no reach is seen. Other players don't see a purchase change hands (they didn't see the old gesture either).
**Not started:** dark cars flat at noon · route's helper never seen · hand-overs in gifts at home (`purpose/gifts.js` has its own two-handed one), clothes, tips.
