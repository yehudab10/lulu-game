# ci/chases: every chase in the game, looked at and measured

Branch `ci/chases`. Test: `chases` (parts `road`, `sky`, `town`, `foot`: `CHASES_PART=…`). Every check in it was also run on the code
from before (main 1649465a) and is red there, except: the roadblock going UP the lap, "over her a few seconds later" and "he keeps up"
(right before too), and the walking-away one (she was arrested first on the old code, so number 5 below was read in the code, not measured).

## Slice 1: real faults, worst first (all fixed)

| # | What was wrong | How to see it (before) | Now |
|---|---|---|---|
| 1 | Driving DOWN the lap, the roadblock went up 280 m BEHIND her, under a banner that said ROADBLOCK AHEAD | far carriageway, 3 stars, 20 s | ahead of her both ways, the gap and the spikes on her side |
| 2 | Dogs and missiles appeared in the middle of an empty road (23 of 23 in the measured chases) | 3 stars and up | a cruiser waits on the shoulder up the road, lights on, and lets them go when she is close; or the cruiser already ahead of her does. Once she is past, it joins in if they are a car short |
| 3 | Cruisers drove through each other and through wrecks (up to 2.1 m deep; two sat inside each other for half a minute) | 4 stars, slow driver | two cars are two cars: a bump shoves, a fast one spins both (a cop pile-up) |
| 4 | The cop on foot ran straight through a block of houses, and through her own parked car (that half: slice 2) | Midwood, be round a corner from him | he follows her footsteps, or runs round the block; parked cars and hedges push him out |
| 5 | He gave up by walking AT her, then vanished in front of her | get 32 m away on foot | looks after her, turns, walks back the way he came, gone only far off or out of sight |
| 6 | The helicopter appeared over her head and blinked out; if she bailed out of the car it hung frozen in the sky | 5 stars | flies in from up the road, climbs away with its light off, and keeps flying while she is on foot |
| 7 | In town the first cruiser appeared on the empty street in front of her (40 of 40 at Ocean Parkway's end) | Midwood, any chase | from behind her or round a corner |
| 8 | Every chase OPENED with a banner that said BUSTED! | any chase | PULL OVER! |
| 9 | The K9 dog vanished the moment it bit | 3 stars | hangs on the bumper for two seconds, hops off to the side, wags |
| 10 | Down the lap, a hidden trap recognised a wanted driver from the wrong side; a fugitive's trap pulled out facing up the lap | far carriageway | both follow her direction |

## Is it still fair? (slice 1 alone; the numbers that count now are under slice 2)

`streets.debug.sim` (the getaway bot), escapes out of 10, before → after. "Before" already has the searchlight that works.

| | 4 stars day | 4 stars night | 5 stars day | 5 stars night |
|---|---|---|---|---|
| careful driver (looks ahead, dodges) | 7 → 10 | 8 → 7 | 3 → 8 | 3 → 8 |
| careless (late, own side only) | 4 → 2 | 2 → 4 | 0 → 0 | 1 → 1 |
| reckless (late, no dodging, cop on her bumper) | 2 → 3 | 4 → 4 | 0 → 0 | 0 → 0 |

1 to 3 stars by day, 8 runs each: nearly everybody still gets away, as before.
Ten runs a cell: a difference of two or three is noise. The careful driver at 5 stars is not (6 of 20 → 16 of 20): cruisers that bump
each other can't sit three deep on her, and she sees where a dog or a missile comes from. The bot is not a person: play it.
**The searchlight fix alone:** 5 stars at night, careful, was 5 of 8 with the broken light and 3 of 10 with the working one; with
this slice it is 8 of 10, the same as by day.

## Slice 2: seeing them, hearing them, hiding from them

1. **The cop behind her** (`law/glow.js`). At 1 to 3 stars a fast driver never SAW a cop: they are behind her and the camera looks ahead.
   Now the light of the nearest lit cruiser that is out of the picture falls on its edge, on the side it is on, stronger as it closes in.
   Red and blue change over about once a second (no strobe), and hold still for anybody who asked for less motion. No light in the scene.
2. **Their radio** (`law/data.js › RADIO`): the flat captions (COP DOWN, MORE UNITS, Back to cruising) became what they say to each other.
   Same places, same number of them: nothing new pops up.
3. **Hiding** (`law/tactics.js › lookAround`): a searching cruiser that comes by rolls past, brakes just ahead of her, has a look
   ("Hello? Anybody?") and drives on, and only then is it LOST 'EM. Only from further off than it could see her, so hiding is as safe as
   before. After an escape they drive off up the road with the lights out (they used to pull over and park beside her). In a town: as before.
4. The bank job's spike strip had fault 1 too (behind her, down the lap): fixed.
5. **Friends** (test `chasesfriends`, two real pages): in a group the friend sees the chasing cruisers, the one waiting up the road, all three of the
   roadblock's, a cruiser spinning out, and the helicopter coming, over her and leaving, each where it really is; no stars or hearts for the
   friend. On the existing update: `x.cp` is up to 6 poses (was 3), `x.hc` is the helicopter; no extra messages. Not drawn for a friend: the
   helicopter's light, the dogs, the missiles and the officers of a roadblock. Strangers get the waiting cruiser, the
   roadblock's cruisers and the helicopter through `ctx.mp.showMine` (3 things at most, within 110 m): test `chasesstrangers`.

### 5 stars, tuned (the careful driver of the bot, escapes)

| | 4 stars | 5 stars |
|---|---|---|
| day | 37 of 48 | 24 of 48 |
| night | 40 of 48 | 51 of 80 |

Careless and reckless drivers: 0 of 20 each at 5 stars, day and night (on main: 0 or 1 of 10).
At night the helicopter was simply slower than she is (34 m/s against her 38), so its light was off her most of the time. Now `TUNE.chopperSpeed`
0.98: it keeps up with her engine, not with her nitro; by day it sees 62 m, not 120 (at 120 it never let go: 17 of 48 chases had no end after
90 s). At 5 stars the cruisers also see further, look for longer and are replaced sooner; two of them have to meet harder before they spin out.
Tried and dropped: a wider searchlight (it filled half her picture and changed nothing). Batches of 20 swing from 9 to 15: change nothing on
less than 80 runs.

## Slice 3: the places not looked at before

Real faults, fixed:

| What was wrong | How to see it (before) | Now |
|---|---|---|
| Stopped in a rest area or driving through JFK, 190 m from the highway, she got ROADBLOCK AHEAD and SPIKE STRIP TOSSED, and they went up on the highway | 5 stars, a rest area's lot | nothing goes up on a road she isn't on (`ctx.law.onHighway`) |
| Six metres up in the Roadster the dog bit her, the missile hit, the net caught her and the spikes flattened her tires | Tushla Luftmensch, 4 stars, hold LIFT | all four pass under her (any ramp jump too) |
| Two Shomrim cars drove inside each other (76 of 750 steps), and cruisers through town cars they squeezed past | Lakewood, a stop sign | cars to each other (`ctx.law.alongside(fn)`); a real crash with traffic is as before |

Friends now also see a roadblock's barricades and spikes (`x.rb` on the existing update, at most 16 numbers, only near a roadblock). They are
scenery there: a friend drives through them.

Looked at, nothing wrong: rain by day and night, the bank job's net / spikes / flat tires, the Shomrim leading, the Roadster's chase, a
minivan's, JFK's roads (the dog on her bumper there is the airport guard's Rex, on purpose), two friends chased at once (each has her own cops,
sees the other's, one ending leaves the other's alone). Strangers see the waiting cruiser, the roadblock's cruisers and the helicopter where they
are (test `chasesstrangers`); their helicopter's rotor stands still, because those figures are drawn as one piece.

5 stars after it, careful driver: 26 of 48 by day, 32 of 48 at night: no change beyond noise.

## Still open

A real phone (the edge glow on an old one). A friend does not see the dogs, the missiles, the officers or the helicopter's light.

Pictures: three small ones in `ci-chases-pics/` (the roadblock ahead of her down the lap, a cop looking for her, the dog on the bumper). More: run
`chases` / `chasesfriends` with `--shots` → `smoke-shots/3d-chases-*.png` (not in the repo).

**For other features:** `ctx.law.handOver(result, { say, grace })` ends a pursuit where it stands (a line the local cops do not cross, another
agency taking over): they stop, lights out, no LOST 'EM; it returns `{ reason, charges, heat, t, seen, last }` or null. Filing warrants is the caller's.
