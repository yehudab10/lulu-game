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
5. Friends now get the waiting cruiser in the same field as the others. Read in the code, not tried with two players.

Escapes out of 14 with slice 2: careful 13 (4 stars day), 10 (5 day, one more got away through Paint & Pray), 8 (5 night); careless 6, 0, 5; reckless 9, 0, 1.

## Not looked at

Shomrim and the bank getaway as a player sees them, guards in rooms, the impound's man, JFK's roads, rain, two friends in one chase.
The road-ragers and gang cars were read: they stay away when she drives down the lap, so fault 1 does not touch them.

Pictures: `ci-chases-pics/` (before / after of the roadblock, the helicopter arriving, the waiting cruiser, the dog, the glow, the look).
