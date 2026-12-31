# Nobody gets stuck in a scene

*For whoever builds a scene. Read it before you build. It comes from playing every scene of season 1 and season 2 chapter 1 the wrong way: the same button over and over, hammering the middle, one finger held down, the wrong direction, pausing and turning the phone. All of the code below is on `ci/five-opening`, in `3d/js/features/fivemin/` unless it says otherwise.*

**The rule.** Whatever somebody does or doesn't do, the scene ends, and at most about 60 seconds later than for somebody who does it right. No line is said twice on the way.

**First, two things every scene needs**
- It helps whoever does nothing: after a while Lulu walks, drives or does it by herself.
- `lap.js` then does the rest: the same hand for 12 s with nothing new coming of it counts as no hand (`LAP.patience`). It only works while `ctx.state` is `playing`, `athome` or begins with `sm`, and `S.beat` is set. A state with another name gets no help.

## What went wrong, and what's right

**1. Any hand at all sets the clock back.** `idle = hands ? 0 : idle + dt`: a thumb against a wall, and the help never comes. lap.js empties the hand for you, but only in `input`. So:
- Whatever is allowed only "when she does something" also has to count `given()` (lap.js): `if (D.coast > 30 || given()) D.selfT = 1;` (day.js).
- If her hand gets somewhere while the lens stands still and nobody speaks (a bulb turns, a pane gets clean), say so, or it's taken from her: `works(howFar)`.
- On foot, count steps nearer to the goal, not movement: `new Headway()`, `w.tick(dt, metresLeft) > HEAD.patience` (headway.js; used in drive.js, 3.4).

*Found by:* `held` and `wrong`. fiveodd13, fiveodd17, fiveodd19.

**2. Taps that never go through `input`.** If your scene has its own `pointerdown`, lap.js can't take the tap away. Ask it: `if (hammering(true)) return;` (same place; write.js, them.js), `hammering()` (anywhere; sit.js).
*Found by:* `middle`. fiveodd25, fiveodd27.

**3. A hand from the scene before.** She sits down, the thumb is still on the stick, and she gets up again at once, for good. A held stick only counts once it has been let go: `if (!on) S.rest = true;` and then `on && S.rest` (sit.js, `moves`).
*Found by:* `held`, over the join between two scenes. fiveodd13.

**4. "Arrived" exactly at the edge.** She walks to 2 cm before the place, and then `d <= stop` is a matter of rounding: from about every second starting point she never arrived. Always leave a margin: `if (d <= stop + 1e-4) return 0;` (tower.js, `stepTo`). Or walk to the point itself and count `d < 0.05` as there.
*Found by:* `held`, fiveodd11. Then fiveyard, which starts her from eight places: with the old line only one of them failed, so one starting place proves nothing.

**5. The brake becomes reverse.** The same pedal brakes, and 0.6 s after the car stands it backs up (`BRAKE_STOP`, core/driving.js). Wherever she should stop, hold the car while the goal is ahead or beside her: `ctl.hold = true;` (stage.js, `controls`). Once it's behind her, leave the pedal alone, or nobody can back up to it.
*Found by:* `wrong`, fiveodd17. Then fivestops (early, beside, too far on, past; pedals, keys, triggers).

**6. A ✋ that isn't there.** Presses come all the time, also when nothing is offered. A press counts only while its ✋ is up: check that in the scene. lap.js drops the others only after 12 s. And the other way round: the ✋ may not be the only way on, because some people never press it.
*Found by:* `same` and `nobody`.

**7. Waiting for somebody who's no longer there.** The car kept driving back to Mirel although the story had gone on without her. Every wait asks first whether it can still come true: `her: S.beat !== "alone" && (…) ? W.ms : null` (stage.js). The same goes for a bus, a truck or a driver who only reacts from one side: count "right beside him" too (drive.js, 3.6).
*Found by:* `wrong`, fiveodd17, fiveodd19. fivepassed plays just that stretch.

**8. The car drives by itself and something is in the way.** It pushes against it for good. `new Jam()` and `JAM.tick(ctl, dt, ctx.car, hands, ctx.traffic)` after your own controls (headway.js; stage.js) backs it up. If it can end up crosswise, it has to turn round by itself (`round` in nightdrive.js).
*Found by:* fivejam (`FIVEJAM=off` shows it red). `wrong` on the road in 1.7.

**9. "It ends by itself after x seconds", but that clock only starts once she has done something.** In 5.7 the five minutes began after the last car, and with the light held to one side no car ever came through: 539 s and still there. A way out has to run from the scene's first second, or everything before it needs a way out of its own. There the young hand now takes the light back after 12 s (`HOLD.astray` in hold.js).
*Found by:* `held` on the controller, fiveodd54. fivehold4 plays it.

## Playing your own chapter

Kit: `scripts/tests3d/five/stubborn.js`. Its header explains the players and what's printed. Enter your scenes in `WAY`, the facts in `FACTS`, and raise `open=7` in the page address to your chapter's number. Then a file with one line: `module.exports = require("./five/stubborn.js")("<file>", "held", <chapter>);`

1. `nobody` and `hand` first. The quicker of the two goes into `BY`; everybody else is measured against it.
2. Then `same`, `middle`, `held`, `wrong`, `away`. At least one of them with `{ dev: "pad" }` and one with `{ dev: "keys" }`, because the pedals, keys and triggers reach the car in different ways.
3. `FIVE_FROM` / `FIVE_TO` play a stretch, `FIVE_DT=0.05` the longest step a slow phone ever takes.
4. A scene that's red gets a test of its own, seen red before the repair and green after.

If a scene is meant to take longer, write the measured seconds and the reason beside it in `LONG`. That's an exception, not a target.

Three more questions wait on the branch `ci/five-slow` (merge it into a throwaway copy of your branch; `FIVE_FROM` / `FIVE_TO` as above, the hands are explained in each kit's header):
- *Slow, but right* (does lap.js take a hand that's getting somewhere?): `module.exports = require("./five/slow.js")("fiveslow<n>", <chapter>, ["up"], { ends: true });`, then `"soft"` and `"hold"` (✋ held at every sign). `STAYS` can also be this test's own limit: play it again with `{ most: 250 }` before you call a scene stuck.
- *Does a new hand count at once?* `five/sure.js`, hands `"keys"`, `"drift"`, `"thumb"`. *Away in a cut, the menu, the phone turned round:* `five/parted.js`, `("fivepart<n>", <chapter>)`.
