# What one hears while one plays (Jerusalem)

*108 files, 613 KB, 107 s; `3d/assets/story/jerusalem/sound/`. Made by [`make/play.py`](make/play.py) out of recordings anybody may use ([`CREDITS-PLAY.md`](CREDITS-PLAY.md)). When, how loud and on which side: `3d/js/features/story/play/heard.js`. No game's file is changed for it.*

## Plugging it in

```js
import { hear, withSounds } from "../play/heard.js";
toys:   ladder: hear("ladder", () => import("../play/ladder.js").then(m => m.playLadder)),     // the same for oven, stones, bed, race (= roofs)
script: { ...script, scenes: withSounds(script.scenes) },                                        // each scene also fetches what its games need (home = ladder + oven + stones)
```

Then make `ahead.js` anew. `toys/chapter.js` (the gray toys) does just this. `hear` goes around a game, reads its sums (`G.toy`, what `step()` gives back) and turns the stand-ins it asks for (`cloth`, `tk`, `door`, `water`, `slap`, `stone`, `fall-far`, `fire-near` …) into the right thing; a name it doesn't know, a song, a clap, a bed goes through as it was. **A game that renames an event or a number of its sums loses that sound silently**: the names it reads are in `EARS`, one block a game, and `storytoys` checks that each game is still heard.

For what is no game: `const m = mouth(X.sound); m.say("hop", .8, { pan: -.5 })`; files: `NEEDS.grasshopper`, `NEEDS.sleepers`, `NEEDS.drain`.

## Can the ear play it?

Players made of sums that get nothing but what is said to the mouth (name, how loud, which side), against the same ones deaf and with eyes:

| Game | deaf | by ear | with eyes |
|---|--:|--:|--:|
| ladder, first round: gets up | 0 % | 97 % (one speaker: 90 %) | 100 % |
| ladder, third round | 0 % | 47 % (one speaker: 43 %) | 100 % |
| oven, of 12 loaves: good / black | 2 / 2 | 9.6 / 0 | |
| stones, eyes shut: caught | 23 % | 96 % | |
| race: rows trodden on, of 4 | 1.9 | **1.4** | 0.35 |
| stream bed: times seen | 3.0 | 0 | |

They are sums, not people: they show that what one needs is in the sound, not that a child finds it. **The race is the weak one:** at three metres a second there is no time to hear out three men. There the ear only helps the eye.

## Not good yet

Nobody has listened to these; they were chosen by measuring and with a machine that names sounds. It takes the fire (`guard-torch`, `blaze`) for rain as readily as for fire (the recording itself, too), the higher creak for a coin as often as a creak, `blanket` for a dull bang, single snores for grunts. Ears first on those.

## The files

A round has .35 s of itself before and behind it (`heard.js › LOOPS`).

| File | Seconds | LUFS | Peak dB | KB | Game, and when |
|---|--:|--:|--:|--:|---|
| `rung-1` | 0.4 | -28 | -8 | 2 | **ladder.** his foot on a rung; the ladder's foot set down |
| `rung-2` | 0.4 | -28 | -8 | 2 | ″ |
| `rung-3` | 0.4 | -28 | -10 | 2 | ″ |
| `rung-4` | 0.4 | -29 | -5 | 2 | ″ |
| `ladder-slips` | 1.7 | -20 | -4 | 11 | **ladder.** it goes (stand-in `door`) |
| `jug-slosh-1` | 0.5 | -29 | -11 | 3 | **ladder.** the water swings to the other side, below the rim |
| `jug-slosh-2` | 0.5 | -29 | -13 | 3 | ″ |
| `jug-slosh-3` | 0.5 | -29 | -13 | 3 | ″ |
| `jug-slosh-4` | 0.6 | -29 | -9 | 3 | ″ |
| `jug-drip-1` | 0.3 | -30 | -11 | 2 | **ladder.** a drop over the rim (`drip`) |
| `jug-drip-2` | 0.2 | -30 | -7 | 2 | ″ |
| `jug-drip-3` | 0.2 | -30 | -6 | 2 | ″ |
| `wetted-1` | 0.8 | -24 | -5 | 4 | **ladder.** whoever stands under it (stand-in `cloth`) |
| `wetted-2` | 0.8 | -24 | -5 | 4 | ″ |
| `crust-tick-1` | 0.1 | -28 | -6 | 1 | **oven.** the crust, on the side of its place: .7 a second long before, 16 a second just before it is done |
| `crust-tick-2` | 0.1 | -27 | -7 | 1 | ″ |
| `crust-tick-3` | 0.1 | -27 | -7 | 1 | ″ |
| `crust-tick-4` | 0.1 | -28 | -5 | 1 | ″ |
| `crust-tick-5` | 0.1 | -27 | -7 | 1 | ″ |
| `crust-tick-6` | 0.1 | -27 | -7 | 1 | ″ |
| `crust-done-1` | 0.9 | -22 | -5 | 6 | **oven.** it is done: on the wrong note (`sour`) |
| `crust-done-2` | 0.9 | -22 | -5 | 6 | ″ |
| `crust-burns` | 4.0 round | -28 | -5 | 28 | **oven.** from then on, louder and lower the blacker |
| `smoke-puff-1` | 1.1 | -28 | -13 | 5 | **oven.** at half black. **bed.** the torch comes over the edge |
| `smoke-puff-2` | 1.1 | -28 | -13 | 5 | ″ |
| `loaf-good-1` | 0.5 | -24 | -6 | 3 | **oven.** out, and good: a hollow knock |
| `loaf-good-2` | 0.5 | -24 | -6 | 3 | ″ |
| `loaf-dry` | 0.6 | -26 | -5 | 4 | **oven.** out, brown |
| `loaf-black-1` | 0.9 | -24 | -4 | 6 | **oven.** out, black |
| `loaf-black-2` | 0.9 | -25 | -3 | 6 | ″ |
| `loaf-raw-1` | 0.7 | -23 | -3 | 3 | **oven.** too early: wet dough (stand-in `slap`) |
| `loaf-raw-2` | 0.7 | -23 | -5 | 3 | ″ |
| `stone-throw-1` | 0.4 | -30 | -13 | 2 | **stones.** up it goes |
| `stone-throw-2` | 0.4 | -30 | -15 | 2 | ″ |
| `stone-whirr` | 1.6 round | -26 | -13 | 12 | **stones.** in the air: higher = higher up; left or right of her hand; dull when the hand is off, clear when it is under it |
| `stone-palm-1` | 0.2 | -24 | -4 | 2 | **stones.** caught |
| `stone-palm-2` | 0.2 | -25 | -3 | 2 | ″ |
| `stone-palm-3` | 0.2 | -24 | -4 | 2 | ″ |
| `stone-got-1` | 0.2 | -26 | -6 | 2 | **stones.** one picked up, each a little higher than the last |
| `stone-got-2` | 0.2 | -26 | -6 | 2 | ″ |
| `stone-got-3` | 0.2 | -26 | -5 | 2 | ″ |
| `stones-hand-1` | 0.3 | -27 | -6 | 3 | **stones.** what is in the hand by now: two, three, four |
| `stones-hand-2` | 0.3 | -27 | -6 | 3 | ″ |
| `stones-hand-3` | 0.3 | -26 | -7 | 3 | ″ |
| `stone-away-1` | 0.8 | -26 | -4 | 6 | **stones.** knocked away |
| `stone-away-2` | 0.8 | -27 | -3 | 6 | ″ |
| `stone-drop-1` | 0.7 | -25 | -3 | 4 | **stones.** lets one fall |
| `stone-drop-2` | 0.6 | -25 | -3 | 4 | ″ |
| `stone-plop-1` | 2.0 | -24 | -6 | 10 | **stones.** into the well |
| `stone-plop-2` | 2.0 | -24 | -6 | 10 | ″ |
| `stone-tock` | 0.4 | -24 | -6 | 2 | **stones.** put down, tapped |
| `row-turns-1` | 1.4 | -23 | -6 | 7 | **race.** a sleeper trodden on grunts and turns, and the rows after them, dull. **sleepers.** **ladder:** Uncle after the jug |
| `row-turns-2` | 1.4 | -23 | -6 | 7 | ″ |
| `straw-step-1` | 0.3 | -30 | -17 | 2 | **race.** out of it |
| `straw-step-2` | 0.3 | -30 | -12 | 2 | ″ |
| `straw-step-3` | 0.3 | -30 | -13 | 2 | ″ |
| `lunch` | 1.7 | -21 | -6 | 11 | **race.** the potter's bowl, and his olives |
| `roof-land-1` | 0.5 | -25 | -6 | 2 | **race.** down from a jump |
| `roof-land-2` | 0.5 | -25 | -5 | 2 | ″ |
| `well-slap` | 1.1 | -24 | -3 | 6 | **race.** a hand on the well: there |
| `gravel-1` | 0.2 | -27 | -9 | 2 | **bed.** her steps, his |
| `gravel-2` | 0.2 | -27 | -8 | 2 | ″ |
| `gravel-3` | 0.2 | -27 | -7 | 2 | ″ |
| `gravel-4` | 0.2 | -27 | -6 | 2 | ″ |
| `gravel-5` | 0.2 | -27 | -8 | 2 | ″ |
| `gravel-6` | 0.2 | -27 | -10 | 2 | ″ |
| `gravel-down-1` | 0.9 | -24 | -6 | 6 | **bed.** flat on the ground |
| `gravel-down-2` | 0.9 | -24 | -7 | 6 | ″ |
| `gravel-up` | 0.7 | -28 | -10 | 4 | **bed.** and up |
| `beam-cracks-1` | 1.6 | -21 | -6 | 10 | **bed.** a beam behind them: down (stand-in `fall-far`) |
| `beam-cracks-2` | 1.6 | -21 | -7 | 10 | ″ |
| `caves-in` | 4.3 | -23 | -9 | 22 | **bed.** it falls in, sparks (stand-in `fire-near`) |
| `stream` | 6.0 round | -34 | -18 | 27 | **bed.** what water there is |
| `breath-scared-1` | 1.5 | -30 | -17 | 8 | **bed.** she lets her breath go when it is over; faster the likelier they are seen |
| `breath-scared-2` | 1.5 | -30 | -14 | 8 | ″ |
| `grit-1` | 1.0 | -32 | -12 | 5 | **bed.** a boot turns on the edge; he looks for them |
| `grit-2` | 1.0 | -32 | -12 | 5 | ″ |
| `knee` | 0.8 | -24 | -5 | 4 | **bed.** his knee |
| `drain-surge` | 4.8 | -24 | -8 | 24 | **drain**, no game yet: the drain runs over; it comes and goes by |
| `hop-1` | 0.3 | -27 | -5 | 2 | **grasshopper**, no game yet: off it goes |
| `hop-2` | 0.4 | -27 | -5 | 3 | ″ |
| `hop-3` | 0.2 | -28 | -5 | 2 | ″ |
| `hop-sits-1` | 0.1 | -31 | -8 | 1 | **grasshopper.** it sits |
| `hop-sits-2` | 0.1 | -31 | -10 | 1 | ″ |
| `hop-sings` | 1.1 | -33 | -18 | 7 | **grasshopper.** it sings |
| `creak-deep-1` | 1.2 | -22 | -6 | 6 | **ladder.** Three quarters of the way out and going: now |
| `creak-deep-2` | 1.2 | -22 | -5 | 6 | ″ |
| `jug-gush` | 2.2 | -19 | -6 | 14 | **ladder.** the whole jug: he falls; he bows; she walks off |
| `snore-1` | 1.2 | -27 | -14 | 6 | **race.** six men, each with his own; three to a row, on their side. Where nobody is heard is the gap. **sleepers.** |
| `snore-2` | 1.2 | -27 | -15 | 6 | ″ |
| `snore-3` | 1.2 | -27 | -8 | 6 | ″ |
| `snore-4` | 1.1 | -30 | -7 | 6 | ″ |
| `snore-5` | 1.2 | -27 | -9 | 6 | ″ |
| `snore-6` | 0.9 | -27 | -10 | 5 | ″ |
| `blanket` | 1.1 | -26 | -7 | 6 | **race.** the sheet pulled aside (`leaf`) |
| `straw-in-1` | 1.2 | -23 | -4 | 8 | **race.** into the straw |
| `straw-in-2` | 1.2 | -23 | -4 | 8 | ″ |
| `creak-left-1` | 0.7 | -24 | -6 | 4 | **ladder.** It leans left: low, long, on the left. Oftener (every .46 → .15 s), louder and higher the farther |
| `creak-left-2` | 0.7 | -24 | -6 | 4 | ″ |
| `creak-left-3` | 0.7 | -24 | -6 | 4 | ″ |
| `creak-right-1` | 0.6 | -25 | -4 | 4 | **ladder.** It leans right: higher, short, on the right. With one ear, too, they are two things |
| `creak-right-2` | 0.5 | -25 | -5 | 4 | ″ |
| `creak-right-3` | 0.6 | -25 | -4 | 4 | ″ |
| `guard-torch` | 5.0 round | -29 | -3 | 28 | **bed.** his torch over the edge, for as long as he looks |
| `blaze` | 6.0 round | -27 | -3 | 40 | **bed.** as loud as it is bright |
| `jug-spill-1` | 1.0 | -24 | -5 | 6 | **ladder.** over the rim (stand-in `water`): little, more, much |
| `jug-spill-2` | 1.1 | -24 | -8 | 7 | ″ |
| `jug-spill-3` | 1.1 | -24 | -7 | 7 | ″ |
