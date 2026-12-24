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
| 4 | The cop on foot ran straight through a block of houses | Midwood, be round a corner from him | he follows her footsteps, or runs round the block; parked cars and hedges push him out |
| 5 | He gave up by walking AT her, then vanished in front of her | get 32 m away on foot | looks after her, turns, walks back the way he came, gone only far off or out of sight |
| 6 | The helicopter appeared over her head and blinked out; if she bailed out of the car it hung frozen in the sky | 5 stars | flies in from up the road, climbs away with its light off, and keeps flying while she is on foot |
| 7 | In town the first cruiser appeared on the empty street in front of her (40 of 40 at Ocean Parkway's end) | Midwood, any chase | from behind her or round a corner |
| 8 | Every chase OPENED with a banner that said BUSTED! | any chase | PULL OVER! |
| 9 | The K9 dog vanished the moment it bit | 3 stars | hangs on the bumper for two seconds, hops off to the side, wags |
| 10 | Down the lap, a hidden trap recognised a wanted driver from the wrong side; a fugitive's trap pulled out facing up the lap | far carriageway | both follow her direction |

## Is it still fair?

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

## Seen, not faults, worth doing (slice 2)

1. At 1 to 3 stars a fast driver never SEES a cop: they are all behind her and the camera looks ahead. A chase of ten seconds can pass
   with an empty road. A red and blue glow at the edge of the picture on the side the nearest cruiser is on, stronger as it closes in.
2. The cruisers say nothing. A radio line now and then, about what is really happening (the pile-up, the lost car, the dog).
3. LOST 'EM comes as a number filling up. The cruiser that drives past her hiding place could slow down, look, and go on.

## Not looked at yet

The other pursuers (road-ragers, gang cars, Shomrim, the bank getaways, guards in rooms, the impound's man), JFK's roads, rain, and a
friend's screen during these chases. The waiting cruiser is a chase unit like the others, so friends should get it through the same
channel; that is not tested.
