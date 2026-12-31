# What goes where

`js/features/fivemin/sound.js` holds it all. Put in one line per place; the simple tones and noises that stand there now go out (named in brackets). `X` = `import * as X from "./sound.js"`.
Nothing here has been heard by its maker. It was measured. If something sounds wrong to you, it is.

**Fetching.** `X.load("day" | "home" | "block" | "second" | "puddle" | "park" | "bench" | "late" | "road" | "tower" | "lamp")` one scene ahead (a beat before the picture is enough: 0.4 to 1.2 MB each), `X.free(place)` when it's over. What isn't there yet is silent, nothing breaks. Load `lamp` while they're still on the rope, and free `tower` when the light stands.

## The storm: `storm.js`, `nightroad.js`, `tower.js`

| where | line |
|---|---|
| `storm.js` and `nightroad.js`, `sound: sound()` | `sound: X.storm("yard")` in the one, `sound: X.storm("road")` in the other. `update(S)`, `thunder(v, late)`, `stop()` are called as before; `sound()` itself can go |
| `storm.js › strike()` | `S.sound.thunder(to ? 1 : 0.35 + Math.random() * 0.4, 0, to ? 0 : Math.hypot(x, z))`: the metres decide when it comes and how near it sounds |
| `nightroad.js › strike()` | `S.sound.thunder(loud \|\| 0.35 + Math.random() * 0.4, 0, D, Math.sin(side))`. The road makes them farther by itself (first one: a good three seconds) |
| `nightroad.js › update()` | before `S.sound.update(S)`: `S.v = v; S.sound.nearer(1 - clamp((D - 60) / 1500, 0, 1));` with `D` = metres to the light (it's worked out a few lines below, take that up) |
| `nightroad.js`, the gust | nothing to call: it sees `S.gust` begin, and what one hears arrives after 1.0 s, when the wind pushes. Out: `noise(0.5…)`, `tone(70…)` |
| `nightroad.js`, breakers | `S.sound.breaker(p, dir > 0 ? 0.6 : -0.6, sh + 6)` instead of `noise(1.1 + p…)` |
| `stage.js`, Mirel gets in | `S.sound.door(true)` / `door(false)` instead of `A.sfxCarDoor`; `S.sound.wipe()` when a sleeve wipes the seat or the pane |
| `tower.js › yardIn` / the rope begins / `lampIn` / `roundIn` / below | `S.sound.at("yard")` / `at("rope")` / `at("lamp")` / (`first()`, see below) / `at("ground")` |
| `tower.js`, gust on the rope | where `T.gust = { t: 0 }` is set: `S.sound.gust(0.4)`. It takes one second to arrive, as long as `ROPE.warn` |

`S.calm` now turns down only the weather, not her hands.

## The rope: `tower.js`. No music

`T.ears = X.rope(S.sound.M)` in `yardIn`.

| where | line |
|---|---|
| `yard()`, a strap / the hook | `T.ears.strap()` / `T.ears.hook()` [`A.sfxPop`, `noise`, `tone(180…)`] |
| `pull()`, a good one | `T.ears.pull(side, T.good)` [`noise(0.2…)`, both `tone`s] |
| `pull()`, too early or the same hand | `T.ears.slip(0.3, side)` [`noise(0.1…)`] |
| `pull()`, into the gust or on the swing | `T.ears.slip(1, side)` [`noise(0.3…)`, `tone(330…)`] |
| `pull()`, in the dark | **out:** `tone(NOTES…)`. What's left in the wire is a sound now that follows `T.ember`, not a melody |
| `rope()`, feet against the wall | `T.ears.kick()` [`tone(66…)`, `noise(0.13…)`] |
| `rope()`, `gap < 0`, `v > 0.5` | `T.ears.knock(v)`: crate and glass [`tone(1350…)`, `tone(88…)`] |
| `bird()` | `gull("in")` when `b.t` starts, `gull("sits")` at `b.sat = 1`, `gull("call")` once if the player idles by it, `gull("off")` at `b.off` [both `tone(980…)`, `noise(0.08…)`] |
| `rope()`, `T.wave = 0` | `T.ears.wave()`: at the car after 3.1 s, gone after 8.3 s. The `S.sound.thunder(0.5)` there may stay |
| `horn()` | seen from up there: `T.ears.horn()` instead of `A.sfxHorn` (all three at once: call it one time, at the first). In the car the game's own horn is right |
| `rope()`, lightning into the bulb | `T.ears.lit()` [`tone(2600…)`]; the thunder comes from `strike` with `to` |
| end of `rope()`, every frame | `T.ears.update(dt, { vx: T.vx, win: T.winK, ember: T.ember, dark: S.dark })`: creaking by how she swings, Mirel's room through the pane, the wire |
| leaving the rope | `T.ears.end()` |

## Bulb and light: `tower.js`

`T.lamp = X.lamp(S.sound); T.tune = X.tune(S.sound.M)` in `lampIn`.

| where | line |
|---|---|
| `lamp()`, `T.hands = "old"` / put down | `T.lamp.old()` [the four `tone`s] / `T.lamp.down()` [`noise(0.12…)`] |
| `seat()` | `T.lamp.seat()` |
| `wrestle()`, `s.depth` gets to 1 | `T.lamp.pushed()` |
| `wrestle()`, it turns | every frame `T.lamp.turning(dt, s.turn)` instead of the `s.sq` tones |
| `wrestle()`, a wrong try (`s.sq < 0`) | `T.lamp.wrong()` |
| `wrestle()`, `s.turn >= 1` | `T.lamp.click()`. Please nothing else in that half second: the storm holds its breath for it |
| `lamp()`, `T.hum = 1` | `T.lamp.lit()` [both `tone`s] |
| `roundIn()` | `T.lamp.first()` instead of `noise` and `tone(70…)`: 3.4 s with hardly a sound in them, then the storm comes back behind the glass |
| `round()`, every frame | `T.lamp.round(dt, T.om)` instead of the creaks: slower push, deeper and quieter |
| `round()`, a window lights up | `T.tune.window()` instead of the two `tone(NOTES…)` |
| `round()`, `T.end = 1` | `T.tune.her()` |
| `round()`, `T.end = 2` | `T.lamp.motor()` [both `tone`s, `noise(0.8…)`] |
| `round()`, `V.on = 1` | `T.lamp.van()` |
| on the ground again | `S.sound.at("ground"); T.lamp.below()`: up there it goes round, and somebody's worn-down cog goes long, short, short |

## The afternoon: `day.js`, `rows.js`

`D.ears = X.day()`; the regular music off while it lasts (`A.duckMusic(0)`, back at the end), because now there's a radio in the car.

| where | line |
|---|---|
| black picture, 2.3 s | `D.ears.update(18)` every frame and `D.ears.radio(1)` after 0.8 s: tires first, then the radio |
| every frame | `D.ears.update(car.speed, near, side)`: `near` 0…1 how close the washing is, `side` −1…1 |
| `rows.js › ring(c)` | `D.ears.coin(c.i, c.v)`; the whole row: `D.ears.row()` |
| `ring` / answered / `hangup` | `D.ears.ring()` / `D.ears.talk()` / `D.ears.hangup()` (the radio goes down and comes back by itself) |
| the end | `D.ears.stop()` |

## At home (1.2 to 1.4, `ci/five-home`)

`const E = X.home()`, every frame `E.update(dt)`, at the end `E.stop()`.

| where | line |
|---|---|
| Bubbe's dish | `E.at("dish")`, `E.foil()` each time the foil is touched |
| Lulu's room | `E.at("room")`: rain on the pane, a clock, now and then thunder a long way off; `E.window(k)` as it opens |
| the phone in the dark | `const r = E.ring()`, picked up: `r && r.end(); E.line(true)` (Bubbe's kitchen behind Bubbe), hung up: `E.line(false)` |
| the stairs | `E.at("stairs")`, one `E.stair(n)` a step, counted from 1. The third one creaks; `E.stair(3, true)` = she steps over it and it doesn't |
| the kitchen | stay on `stairs`; `E.slippers()` for a step in socks |
| out | `E.door()`, then `E.at("street")` |
| the garage | `E.at("garage")`, `E.umbrella(true)` while it's over the crate, `E.slide()` as it goes onto the trunk, `E.strap()` twice, `E.carDoor()` |

The scenes don't call these themselves: they say `cue("dish.brake")` and `ears.js` knows the rest (table `IS`). What the later ones are:

| cue | what's heard |
|---|---|
| `dish.street` | nothing to do, the bed belongs to the place `"dish"`: air, leaves, a sprinkler three lawns down |
| `dish.brake` `dish.coin` (0…8) `dish.give` `dish.tug` `dish.door` `dish.earring` | she has stopped: a last bit of gravel and the hand brake; the same rising coins as in 1.1; glass into two hands; a tea towel pulled tight; Bubbe's door in a hurry; a pearl, almost nothing |
| `home.light` | the **lighthouse** going over her ceiling, 2.3 s: a breath, no switch |
| `home.nolight` | the third time it **doesn't** come: rain and house step back for 2.2 s and leave the clock |
| `home.doorshut` `home.carkey` (metres) `home.beams` | the front door falls shut; the key in her hand and the car answering from over there, twice, no beep; one relay |
| `garage.lift` `garage.shuffle` `garage.setdown` `garage.trunk` | the big box with the glass in it: up, a hand's width over concrete, down; and it comes to lie on the trunk and the car goes down on its springs (there's no lid) |
| `kitchen.*` | the first of them turns the place into `"kitchen"`: fridge a little nearer, clock, rain far off. `stove` is knob, sparks and a small flame that burns on until the scene ends (or `E.stove(false)`). `spoon` has four takes |
| `doors.*` (2.4) | the place `"block"`, fetched on its own: `fetchHome("block")` in `need`, then `const snd = ears("block")`, `snd.update({ t })` every frame, `snd.stop()` at the end. The bed is noon after the rain: birds, one gutter still dripping. `doors.knock` is **one** knuckle and `doors.rub` **one** stroke, as the scene calls them; `doors.curtain` gets 0 (beside her) to 1 (the corner); the pipe complains until `doors.hold` |
| `second.*` (2.5) | street and bed of `"dish"`; its own six files are the place `"second"`, fetched on top of `"home"`: `fetchHome("second")` in `need`. `second.window` starts with the slide and lands 0.33 s later; `second.blind` is 0.75 s and ends on the sill; `second.hush` lets the street hold its breath (a trace of it stays) under the car's small engine and its valves, until the scene's `stop()` |

## East 8th Street (2.1, `eighth.js`)

They come with the place `"town"` and need no `ears()`: `cue("lot.…")` is enough. `lot.window` 0.6 s, from the left; `lot.torch` (true on, false off: two clicks that aren't quite the same); `lot.knob` only a sleeve, hardly there, 0.9 s, fullest in the middle; `lot.step` (`"mirel"` or `"lulu"`, pan, how near 0 to 1), one step each, three takes a pair; the foot lands 0.12 s after the call.

## The street in the puddle (2.3, `puddle.js`)

`fetchHome("puddle")` in `need`; `const snd = ears("puddle")`, every frame `snd.update({ t, k, wet })` (k: how fast, 0 to 1; wet: how much water is under the wheels, 0 to 1), at the end `snd.stop()`. Tires, water and beds are in there. Places: `"puddle"` today and wet, `"old"` 1962, `"dry"` today with birds; `tip` and `back` change them by themselves.

| cue | what's heard |
|---|---|
| (bed) `"puddle"` | drains and a drip; every 6 to 13 s a pigeon or a bus far off, once a shutter going up |
| (bed) `"old"` | a sidewalk full of shoes, a radio in a window (our own band from 1.1, small and dull, wandering past); every 3 to 7 s a ball on a wall or a bicycle bell. **No voices**: no file of ours has any |
| `puddle.splash` (k, pan) | four takes, never closer than 0.28 s, so it may be called for each wheel |
| `puddle.high` (pan) | the slow one; the last drop falls after 3.5 s |
| `puddle.lift` `puddle.steps` `puddle.down` (k) | the bakery. `steps` when it sets off (a = 0.9 in `moving`): eight wobbles, 0.349 s apart, where the picture has them. `down` 0.7 for the laundry is a bit higher |
| `puddle.bell` `puddle.trolley` | ding, ding, under water; and it passes under the seat, loudest after 2.6 s of 5.4 |
| `puddle.tip` `puddle.back` | 2.8 s. The street goes dull, water over the ears, a few bubbles; at 1.4 the streets change and the other one comes up clear |
| `puddle.tram` (pan) `puddle.skates` (pan) | the trolley above ground, 4.4 s, passes after 2; roller skates, 2.8 s, pass after 1.35 |
| `puddle.horn` | Mirel on Lulu's own two notes: long, short, short (1.45 s) |
| `puddle.answer` (0 to 5, pan, metres) | small, truck, hoarse, brand-new, lonely (1.1 s later, and not loud), bus. The way it has to come is in it: metres / 340 |
| `puddle.van` (pan, metres) `puddle.vanoff` | it stands there with its motor on; it turns and leaves, 6 s |

## Here you can always park (2.6, `parking.js`)

`fetchHome("park")` in `need`; `const snd = ears("parkway")`, every frame `snd.update({ t, v, row, still })`, at the end `snd.stop()`. The bed is old trees at noon and a town gone to lunch. **There's no bird in it**: there is only the one.

| cue | what's heard |
|---|---|
| `park.toot` (pan) `park.answer` | long, short, short at 0.25, 1.25 and 1.62 s after the cue, as the hand goes down: the dented car, one of its notes too low; and Lulu's own horn |
| `park.turn` (seconds forward, `k.d1`; without it 1) | 0.12 s after the forward part the 2.7 s back into the spot: rubber leaning on the road, and all of it at rest at once |
| `park.kerb` `park.still` | the tire touches; the motor shakes once and is off after 0.4 s, and the trees go down by half |
| `park.bird` | a cardinal, near, 2.5 s |

## The bench (chapter 3, `bench.js` and `late.js`)

`fetchHome("bench")` and `fetchHome("late")` in their `need`, on top of `"park"`; both use `ears("parkway")`. No music, and nothing for the title. Nothing in here rings, and nothing is louder than the rain.

| cue, by day | what's heard |
|---|---|
| `bench.steps` | seven steps in flat shoes, each a little nearer, 3.5 s |
| `bench.belt` | the belt runs, and it's in at 1.08 s, when the hand pushes |
| `bench.bag` `bench.sit` | leather off the bench and onto a lap, 1.4 s; slats that take somebody small |
| `bench.door` `bench.off` | the car door; the car takes itself up once and is down the row, 6 s |

**The rain at night has no names.** `update({ t, v, row, still, rain: 1 })` is enough: cloth overhead until she drives; after 1 to 4 m of driving the open car (drops on the hood, wipers, wet tires that go with `v`, on the Parkway the trees too); with `still` 1 the bench under its trees, and the lamp, very low; with `still` 0 again the car.

| cue, at night | what's heard |
|---|---|
| `late.cardoor` `late.getout` | the car door |
| `late.rain` | nothing of its own (see above) |
| `late.pat` | two soft ones, at 0.37 and 1.12 s, as the hand comes down |
| `late.coat` | carried for 2 s, then it comes down round her, the hem last: 3.4 s |
| `late.foil` | two little pulls, 1.3 s |
| `late.brush` | four strokes, one every 0.62 s |
| `late.clasp` | a sleeve, round and round, 0.7 s each like the hand; 17 s, the last four going away. `cue("late.clasp", null, false)` ends it earlier |
| `late.frontdoor` `late.backdoor` | a car door opens, one in front, one behind |
| `late.belt` | the door shuts softly, and the belt is in at 1.3 s |

## The road, by day (3.2 to 3.6, `drive.js`)

`fetchHome("park")` and `fetchHome("drive")`; `ears("drive")`, every frame `update({ t, v, row, still })`, and if you know it `truck` (how many metres away Getz is), `truckPan` (−1…1), `truckV` (m/s). Without them he drives off by himself. No voices, no music but the accordion.

| cue | what one hears |
|---|---|
| `drive.lights` (pan) | a parked car's lamps, the starter, it ticks over; at 3.0 s it pulls out |
| `drive.fits` | the motor's last shake, 0.4 s, a hand brake in it, then for half a second nothing, not even the trees; they come back when she drives |
| `drive.coin` (i, midi) | a finger on foil and a small round bell on that note, an octave up |
| `drive.sheets` (pan) | wet washing, once |
| `drive.bite` | foil, teeth |
| `drive.truck` `.beep` `.pothole` `.cough` (pan) | an old one, not running on all of them, as near as it is · twice, short, not angry · both axles, everything on the shelves, the back door, and gold pattering on the road · three coughs, a shudder, steam |
| `drive.box` `.tower` `.seat` | a carton on the back seat · the cake, very slowly · somebody with an accordion gets in |
| `drive.timer` (false: off) `drive.ring` | wound up, 1.7 s, then ticking, quietly, until it has rung: 2 s |
| `drive.lean` (k) | call it every frame if you like. It creaks every 2.2 s, at the very end every 0.8 |
| `drive.accordion` (midi, an octave up as you send it; seconds) | real reeds, each note recorded, so nothing gets shrill when she's fast. One call a note, in the order of the tune; the bass and the chords play themselves in between |
| `drive.answer` `drive.bus` (pan) | two notes and a lower one, short, long · the air lets go and it's off, 8 s |
| `drive.kitchen` | a steel door hits the wall; behind it a fan and plates, until the scene ends. The timer stops |
| `drive.flash` | a shutter |

## What you wrote: 5.5 (`write.js`)

`const K = X.cart(M)` with `M` the mouth `voice()` has already. The coins and their notes stay write.js's own; everything here lies under them.

| where | line |
|---|---|
| every frame | `K.update(dt, { v, left, high, beam })`: how fast it rolls (m/s) · what's still in it (0…1) · 1 from above, 0 beside it · the angle from the light to where the cart is. It makes the sea, the wheels, the rattling when it's getting empty (from .45 down), and the light going over |
| the cart's own words | `cart.on "squeak"`: `K.squeak(k)` · `"land"`: `K.land(k)` (with a load in it heavy, at the end a tin) |
| she pushes, it's stuck, the kicks, the sigh | `K.creak()` · `K.jam()` · `K.kick(k)` · `K.sigh()` |

## The night on the street: 5.1 to 5.4

`night-out` (it comes with `X.load("push")`): air between sleeping houses, and a gutter that isn't quite done. Every frame `N.V.to("night-out", 1, { tc: 0.3 })` in 5.1, 5.2 and 5.3; in 5.4 `(1 - 0.7 * cl(wv, 0, 1)) * (1 - sea)`: at the red light the wind of the ride is gone, and that's what is left. Nobody notices it; without it there's nothing at all between two steps.

5.1 and 5.3 are played in the world, and there Lulu's car idles as long as nobody turns it off: `A.updateEngine(0, 0, 0, 0, false, false)` every frame, as in `ringstreet.js`.

A scene with a set of its own starts the world for a moment, at night in the rain, and that rain is heard till the set draws its first picture (5.7 → 5.8: -47 → -34 dB, a good second here). `stage.js › setup`: `rainLoop(0)` (atmos/sfx.js) right before the set's `enter`.

## The street sweeper: 5.1

`X.load("sweeper")`, `const B = X.sweeper(M)` · every frame `B.update(dt, { m, v, pan })`: metres to him, his speed, where he is · `B.up()` in front of a coin, `B.down()` behind it. The brush loop stops and starts by itself with them. The lift is .75 s of hydraulics and then the clunk; coming down it's .85 s until it's on the street. Three lines are said here, so he should be 12 m away or more while somebody talks.

## Pushing the cart: 5.2 to 5.4 (`push.js`)

The squeak, the clank, the kick and the coins stay as they are. What was missing is the rolling: `const K = X.cart(M)` with the mouth `voice()` has, `X.load("push")` where the scene loads its sounds, and **every frame** `K.push(this.v)` (m/s). Slow it's low and dull, at a run louder and brighter; standing still it's silent, also while the cart is stuck. It has no beat of its own on purpose: that's the squeak's. Fast and downhill (5.4, the ride) it's `K.update(dt, { v, left: 1, high: 0 })` instead, the wheels of 5.5; that one brings the sea along.

## In the car with him: 5.6 (`minivan.js`)

`X.load("minivan")` · every frame `M.to("car-inside", vol, { rate })`: his own car with the windows up, the road a hum in the floor and next to no motor (rate .9 slow … 1.1 fast) · `M.play("his-laugh", { take })`, one man, three times:

| take | what | secs |
|---|---|---|
| 1 | one breath, he doesn't believe it | .3 |
| 2 | it gets him, quietly | 1.9 |
| 3 | out loud; at 1.2 s he gets his breath, and off again | 2.9 |

All three are equally loud as files, so the scene decides: about .35, .7 and 1.2. They come from a small room already; no filter on them.

## Hold it still: 5.7 (`hold.js`). No music

`W = X.storm("hold"), L = X.lamp(W), E = X.hold(W, L)`; its files: `X.load("hold")` after `fetchSounds("lamp")`.

| where | line |
|---|---|
| every frame | `E.update(dt, { cars, beam })`: the cars on the road (when they stand, the road is silent) and how bright the lamp is (0…1) |
| her hand on the brass · Mirel goes down · the light is back in its place | `E.hand()` · `E.steps()` (nine, 4.9 s) · `E.back()` |
| a gust starts | `E.gust(dir)`: one hears it come for two seconds (`HOLD.lead`), then it leans on the panes. Instead of `W.gust` |
| a car is through | `E.horn(i, pan)`, `E.horn("his", pan)`. Thirty different ones, by number |
| the last car | `E.door()`, and `E.leaves()` when it rolls |
| nobody comes any more | `E.closes()` when the water starts to come. From then on it gets quiet by itself: the storm, the hum of the lamp. What's left is the water far down |
| morning · the tea | `E.morning()` · `E.cup()` |

(`python trail.py <out>` makes them again, as `five.py` does.)

### 5.4, down to the water (`ride.js`)

| name | what |
|---|---|
| `ride-wind` | loop: thirty miles an hour in the ears. `to("ride-wind", 0.9 * k ** 1.5, { rate: 0.8 + 0.3 * k, hz: 500 + 4000 * k })`, k = v / 13; in the air a little more |
| `light-clunk` 1, 2 | the relay in the tin box on the pole: take 1 for red, 2 for green. Instead of `bulb-click` |

## The ring of cars: 6.3 (`bigwater.js`), made by `water.py`

`X.load("ringcars")`, on top of what the scene loads. No words of its own: `M.play(name, { take, pan, vol })` and `M.to(name, vol)`.

| name | what |
|---|---|
| `near-horn` 1…10 | those who answer, long, short, short, close by. 1 a truck · 2 a bicycle bell · 3 the one that can't stop (3.4 s) · 4…10 cars, 1.0 to 1.3 s. For a hundred of them: take `1 + i % 10`, rate .94…1.06, and 1, 2 and 3 only once each |
| `pip` 1…5 | over the eight on the road, .11 to .17 s, far off |
| `engines` | loop: eight engines ticking over, and rain on the hoods |
| `engines-far` | loop: the same from up there |
| `lens-turns` | loop: the big light over there. Every frame `X.lens(M, v, { vol, off })`: v 1 as fast as ever … 0 it stands, off: how far it points past her (rad). It goes by, and by again, slower, deeper, and then it doesn't any more. No sound for the stop itself; the rain, the wipers and the engines step back with it (× .4) until all of them answer |
| `tray-slides` · `tray-lands` | the board over the sill of the door (at .37 it hits) · into somebody's hands |
| `cart-wet` 1…3 | the squeak of chapter 5, the same wheel, only duller, and a little water; instead of `cart-squeak` |

## After the ring: the bagel, the film, the ramp, 6.3 (`bagel.js`, `schlepin.js`, `landfall.js`), made by `water.py`

They come with the scenes (`NEEDS.bagelsound`, `NEEDS.rampsound` are in the scenes' own lists).

| when | sound |
|---|---|
| out of the ring, before the first coin | nothing. From .35 s after she has left it everything goes down within half a second (`bigwater.js › hushed`), and it's quiet for more than a second; the DING of the first coin is the first thing one hears. After that the rest comes back, over two and a half seconds |
| the line stops | hers is `brake-soft`; then each of the others once, when it brakes in the picture: `brakes`, take 4 is Getz's truck, 5 a small one, and the very last. (`X.brakesback(M)` would play all of them at once, without a picture; it isn't used here) |
| the bagel comes, and goes | loop `bagel-drifts`: as loud as it's quick and as it's near |
| Tuvia hooks it on | `chain-up` when he takes it off his shoulder · `chain-hook` 1, 2 · the truck pulls away, and `chain-tight` begins in the same moment: the chain is .59 m too long, at 1.04 s it's tight, in the picture and in the sound |
| crumbs | `crumb` 1…3 when one falls into the water, and when Lulu pushes one aside |
| the film | 1.7 s they're there with all their noise; then it goes away, in less than a second. What's left is rain on her car, and a little of the water she drives through |
| out of the water | `tires-out`, once; `tires-dry` takes over from it |
| the accordion | single notes, 0.60 s a beat. The longest is two beats, the recordings are 1.6 s: they reach. The left hand plays the tune's own chords (`X.chordAt`), one bass and one chord a bar |

## A bowl of soup: 6.4 (`soup.js`), made by `water.py`

`NEEDS.soupsound`, on top of what the scene has.

| name | what, and when |
|---|---|
| `soup-street` | loop, 14 s, two channels: forty people in slippers in a dark street. They talk the way one talks when the lights are out (no word can be understood), a spoon here and there, somebody drinks, at the pot the next bowl is being filled. The shot says how near they are (`NEARBY`); while the light out there speaks, they're far away |
| `soup-hug` 1…3 | 1: Dina on her neck; a slipper scrapes, and then her feet aren't on the ground any more · 2, 3: the two neighbors; at .47 s a hand comes down on her back |
| `soup-wool` | the blanket comes round her; and once more, quietly, when Dina has it |
| `soup-given` | the hot bowl, out of two hands into two others |
| `soup-sip` 1…5 | from the rim, carefully and a little loudly, and one swallow. There's no spoon in her hand |
| `soup-crate` | she sits down on the milk crate |
| `soup-step` 1…5 | a slipper on the sidewalk: every foot that comes down in the picture, hers nearer than the others' |
| `soup-wall` | the bowl on the wall. The loudest thing in the scene |
| `soup-grip` | up there, when the two lights move: a hand closes round the brass. `on-brass` (chapter 5) when it has come off and goes back |

The road back has no engines but hers (`N.lone`). In the lamp room there's next to nothing: rain on the panes (.30), the lamp's hum (.45), the sea (.05).

**Measured** from the page itself (played in real time, voice and everything else on two tapes; nobody has listened to it). The voices of 6.3 and 6.4 weren't there yet: a recording of about the same length by the same or a like person stood in. Before the DING 1.2 s at -50 dB, then the coin 30 dB above it. At the film the noise falls by 20 dB within a second. While the bagel man and she call to each other, her engine is off and the rain and the brakes hold back (`N.soft`). Two-channel loops have .35 s of themselves before and after, like the others (`four.py › write2`); the older ones without it are played from their first moment (`M.to`).

## The way across: 6.6 (`rope.js`), made by `water.py`

`X.load("across")`, on top of what the scene loads.

| word | what |
|---|---|
| `W = X.wading(M)`, `W.step(who, { pan, vol, hz, out })` | a foot goes into the water; `out`: it comes out again, a few drops. `who`: zaidy (big slippers, slow, flat down) · leibish (feels for the ground first) · bubbe (short, firm) · bathrobe (the hem comes along behind) · fraidy (quick, on her toes). Anybody else walks like Bubbe, lighter. Five of them are nine steps a second: only whoever is nearest to the lens gets its full loudness, the others `(nearest / distance) ** 3` of it |

| name | what |
|---|---|
| `rope-tied` | wet rope round the bumper, pulled tight at .74 s |
| `rope-creak` 1…3 | five hands on it; every wave |
| `car-lifts` 1…3 | the water gets under the floor, and for a moment nothing holds the car |
| `kettle` · `kettle-off` | loop: upstairs it whistles · somebody takes it off, 5.4 s till it's quiet (for 6.6 A: `to("kettle", 0, { tc: 0.03 })` and `play("kettle-off")` in the same frame, equally loud) |
| `window-bangs` | once with all the wind behind it, at 1.02 s once more by itself |
| `lens-cracks` | rain on hot glass, and at .86 s the crack, quite small. Dark then, not before |
| `six-drink` | loop, 13 s: six people standing up with something hot. Nobody talks; seen from the car the rain on the roof goes down to .16 with it, or one hears nothing of it |

## The band (chapter 3, `band.js`)

`fetchHome("ring")` a scene ahead (3 MB, and 1 MB of people; about 44 MB unpacked at most, 10 of them the people, only what plays and what comes next. `b.start()` lets go of every other scene's sounds, and a while after `b.stop()` nothing is left of these). `const b = band()`, `b.start()`, every frame `b.update(dt)`.

One beat is 0.45 s, a bar 1.8 s, a part 8 bars. A, A again with the clarinet going its own way, B, B, and the verse C (12 bars, 21.6 s), which `b.verse = false` leaves out.

| word | what it does |
|---|---|
| `b.hands(n)` | 1 floor and claps · 2 accordion, chords · 3 accordion, the tune · 5 clarinet · 8 fiddle · 12 bass, piano, a small snare · 50 drum · 100 brass · 200 the clarinet at the very top, a second trumpet · 400 everybody's hands, tambourine, cymbals. In on the next beat, from fifty on with the next bar |
| `b.beat()` `b.next(n)` | beats since the first "one", with fractions, also without sound and unhurt by a pause; seconds until the next multiple of `n` beats |
| `b.at("hall" \| "street" \\| "boards" \| "roof")` | a big room · walls close by that answer · up the planks: forty pairs of feet on hollow wood join in · open air, little low end, an answer from across the town |
| `b.lift()` | one bar of nothing but clapping, from the next bar line, and then all of it. `{ in }` |
| `b.men(k, pan)` `b.away(k)` | how near the men are and on which side; how far away it all is |
| `b.finish()` | the ending, from the next four-bar line. `{ in, home, last, quiet }` in seconds. Then `b.over`, and nothing |
| `b.stop()` | when the scene is thrown away |

**The people come with it** (`sound.js › wedding()`; nobody has to call them): the hall is full of talk before the first note and quieter with every hand that joins; outside it's the street; somebody laughs, a child, a whistle; from six hands on they shout "hey!" where the tune holds its breath, and once more when `lift()` lets everything back in. With the last chord all of that is gone. On weak machines (`ctx.gfx.tier === "low"`) three layers stay away or leave early: `high`, the chords from 100 hands on, the floor from 400.

What happens once is a cue, `hear("ring.…")`, as long as there's a band:

| cue | what one hears |
|---|---|
| `ring.hand` (how-manieth, in how many seconds) | a palm on a palm, a little brighter each time; every eighth somebody is pleased |
| `ring.hop` (on the beat?) | her two feet. On the beat it runs away from her to the very last one: 0.9 s |
| `ring.stamp` (how hard) | all of them at once; at 1 with a cheer on top |
| `ring.whirl` `ring.cheer` (how near 0…1, pan) | the line winds itself up; a cheer |
| `ring.doors` `ring.chair` (which, pan) `ring.sheet` | both wings, the push bar and the wood · chairs out of the way · wet washing in the face, and one is through |
| `ring.horns` (pan) | one car, short, in one of the tune's own chords |
| `ring.bus` (pan) `ring.train` | a bus that can't go on, and everybody in it finds it funny · the train over the avenue, 9 s |
| `ring.confetti` (pan) `ring.flash` | paper out of a tube, and how it comes down · a shutter |
| `ring.cake` `ring.bag` | something heavy and soft on a table · a net of chocolate coins changes hands |
| `ring.night` | after the last chord: a few pairs of hands, 5 s, and from 3.4 s on good night, good night, further and further off |

While somebody speaks the band goes down by half. The notes for anybody else who plays the tune: `tune.js`. To hear it: `listen-band.js`.

## The lobby and the five strings: 4.3

`fetchHome("lobby")`, `const E = ears("lobby")`, every frame `E.update({ t, dark })`, at the end `E.stop()`. The air is there by itself.
Everything a string sets off is in D and begins at 0.000 with its beat: whatever falls on whatever, it's right, as fast as six a second. The scissors have four notes of their own and go on through them, pull by pull.

| cue | what one hears |
|---|---|
| `hall.pull(n)` | the string through its brass eye, 0 to 3 thin (D F sharp A B), 4 the thick one |
| `hall.snip` | steel scrapes along steel, 0.12 s after the call it meets, then the blades come apart. A real pair of scissors, and no room on it |
| `hall.clock(1)` `(0)` | seven teeth up to five o'clock · down again |
| `hall.shutter(1)` `(0)` | slat by slat up · down, and it's shut |
| `hall.paper(true)` `(false)` | it prints, twelve teeth in two seconds, until it's told to stop |
| `hall.stiff` | it creaks and doesn't give |
| `hall.ticket` · `hall.ding` | four teeth and the bell · the bell |
| `hall.all` | → `{ ding: 1.2 }`: everything at once, faster and faster; at 1.2 s comes `hall.ding(1)`, out of the door, down the street and back, 6 s |
| `hall.window` `hall.jerk` | across the street, small · from the other end, hard |
| `hall.out` · `hall.lampson` | → `{ dark: 1.25 }`: eight lamps, the last one takes a moment longer · they catch again |
| `hall.step(k)` `hall.door(open)` | a wet shoe · heavy glass |
| `hall.lace(n)` | 4.6, his shoe: left, right, a loop, round, through |
| `hall.bench` `.letter` `.cushion` | old wood · paper that's nearly cloth · he sits back |

## The hall of windows and the string: 4.4 and 4.5

`fetchHome("windows")` a scene ahead; `const E = ears("windows")`, every frame `E.update({ t, near, pan, open, on })`, at the end `E.stop()`. `near` 0 (4 m) to 1 (beside it), `pan` which side, `open` 0 the corridor to 1 the hall.
It frightens because it's quiet. So the beds stop by themselves: 1.2 s after a knock, and from `windows.all` until the last lamp. Please put nothing under those.

| cue | what one hears |
|---|---|
| `windows.door` | the little door behind the counter comes open |
| `windows.string` `.letgo` `.find` `.tug` | a hand further along · she lets go · she has it again · it pulls, gently |
| `windows.step(hard)` | one foot on marble. In the open hall it takes its time coming back |
| `windows.lamp(pan)` `windows.lampoff(pan)` | a tube catches at the second try · it's off. The humming goes by `near` |
| `windows.voice(pan, metres)` | a key, a hiss, "Five minutes.", behind the shutter; six tapes, none quite as fast as the next. In the open hall another one says it too, far off. `false` with the voices switched off |
| `windows.knock(pan)` | one knuckle; then nothing at all for a moment. `windows.voice` of the one behind her about 1.3 s later |
| `windows.opens` | hundreds of lamps go on, away from her. 9 s with what follows |
| `windows.all` | → `{ fall, shut, dark }`, seconds from now: 0 to 7 all of them, it rolls away and comes back; a second of silence; at `fall` 8.05 wood is on its way down, at `shut` 8.5 it's down, one stroke; nothing; at `dark` 11.7 the last lamp hums |
| `windows.last("late" \| "back" \| "with", pan)` | → `{ secs }`, for "back" also `{ door, back, up }`. `false` with the voices switched off |
| `windows.lastshut` | it comes down too, politely |
| `windows.crack` · `closet.in` | behind a door something turns, and there's a draft · she's inside, it's all round her |
| `closet.hum(k)` | every frame, 0 to 1: a tug on its way to her finger; 0 when it's over |
| `closet.jerk` · `closet.ding` | the tug · a bell a long way off |
| `ride-wind` | loop: thirty miles an hour in the ears. `to("ride-wind", 0.9 * k ** 1.5, { rate: 0.8 + 0.3 * k, hz: 500 + 4000 * k })`, k = v / 13; in the air a little more |
| `light-clunk` 1, 2 | the relay in the tin box on the pole: take 1 for red, 2 for green. Instead of `bulb-click` |

## 4.3 and 4.4, recorded from the page itself

Measured on what the page sends to the loudspeaker, played through once in real time (nobody has listened). The files arrive as loud as they were made, give or take three decibels. The bang: 0.53 at its highest, 8.5 s after `windows.all`, as the scene counts it; two seconds later there's hardly anything (−56 LUFS). Two things only showed there and are changed: the scissors, a dozen in a row, stood higher than the bang (0.75, now 0.56, rounder and quieter), and the windows went back and forth between the same two voices, on an exact beat (now none of the last three comes again, and each a little late).

4.8 and 4.9 too, once each, nobody touching anything. The screw was no louder than the clock: now it stands about 15 dB above the room (above 1500 Hz, where it is), and the clock is quieter. Under 4.9 lay the storm of chapter 1, because the house comes with it: `ears("couch")` now stops it, and the dark house went from −25 to −45 LUFS. Two people breathing are at −37, one at −43.

## The car, uptown: 4.1, 4.2, 4.7

`fetchHome("up")`, `const E = ears("up")`, every frame `E.update({ t, v, near })` (`v` metres a second; `near` 1 at the car to 0 at the door of City Hall: the timer stays in the car), `E.stop()`.

| cue | what one hears |
|---|---|
| `up.rain(k)` | how much rain there's left, 0 to 1 |
| `up.wipers` | one stroke and back |
| `up.key` | one key, out of one hand and into another |
| `up.wind(i)` | one tooth of the timer; the higher `i`, the tighter |
| `up.tick` `(false)` | it ticks · it's over |
| `up.shake` | it has stopped, she shakes it twice (0.75 s, one call) |
| `up.door()` `(true)` `(false)` | the car's door · somebody's front door opens, shuts |
| `up.laugh("mirel")` `("lulu")` | 4.7: Mirel has to laugh (2.5 s), then Lulu (2 s) |
| `up.knock` `up.towel` `up.bubbe` | knuckles on a pane, from inside · a towel · one knuckle on Bubbe's door |

## Bubbe's kitchen by night: 4.8

`fetchHome("nightkitchen")`, `ears("nightkitchen")`, `update({ t, hall })`. No music. The room is there by itself: the clock, the refrigerator (off once, after half a minute, and on again; after that only when Bubbe is silent), the tap, never regularly, and very little rain on the pane. At every touch of the screw all of that goes down for a second, as if one held one's breath.

| cue | what one hears |
|---|---|
| `earring.touch` `.slip` `.wait` | two fingers and very little metal · it slipped · hardly anything |
| `earring.give(i)` | 0 to 5: it gives, each time a little longer. 0.27 to 0.38 s, no room on it |
| `earring.click` | the seventh: push, and 0.25 s later left; it's out at 0.41 |
| `earring.hand` | into the palm |
| `earring.paper` `kitchen.chair` | the list, out of a wet pocket · Lulu draws the other chair up |
| `kitchen4.quiet(true)` `(false)` | the refrigerator stops as if by chance (still within 1 s); after 4 s the tap stops too: clock and rain · first the tap, after 2.6 s the refrigerator |
| `kitchen4.sit` `.coat(0/1)` `.lock` | a kitchen chair · the sleeves · a hand on brass, it does not turn |
| `kitchen4.drawer(true/false)` `.roll` `.pick(0/1)` | an old drawer, gold up to the top · one coin, 1.4 s, lies down · picked up, put back |
| `kitchen4.chair` | next door: he's lying quite still, only the chair isn't |

## The couch: 4.9

`fetchHome("couch")`, `ears("couch")`, `update({ t })`. No music.

| cue | what one hears |
|---|---|
| `couch.blanket` `.lamp` `.sit` | wool over feet · the switch by the door · down onto the floor |
| `couch.breath(2)` `(1)` `(0)` | how many are asleep |
| `couch.four` | the clock, four ticks, each nearer; behind the pane it's gray and wet |
| `couch.window` | up, and the wet street is in the room |
| `couch.squeak` | → `{ still: 8.2, secs: 9 }`: the wheel, once a turn, from round the corner, nearer and slower, and then it stands |

## Mirel's tune

Long, short, short, six times, and a long one. It begins and ends on A flat, the lower of the horn's two notes. It's there once, when the windows of Midwood light up: each window its bit. Slower light, slower tune; quicker than one can hear it doesn't go. The notes are `X.TUNE` (MIDI, length), if somebody wants to hum it later: then it's already known.

## Making them again

`CC0=<folder with the recordings of CREDITS.md> python five.py <out> [name …]`, then the .mp3 to `3d/assets/fivemin/sound/`. Chapter 4 is `four.py`, which also wants `DRY=<folder with the voices as they were spoken>`; it prints when the door and the shutter come in the last window (`sound.js › LAST`). A minute of the whole chapter as one file: `node listen.js out.mp3`.

## WIP: 6.7 (nothing rendered)

**6.7 (thirtynine.js, whohas.js on ci/five-six): nothing rendered.** Wanted: the shoe being emptied (`WHO.pour` 7.5 s, a second gulp after 3 s, then drops); the string going tight, thin and high, past the lens (before the cut at `WAY.far` 1.5 s); a fall far inside the building; the DING of chapter 4 (`four.py › bigding`) with more air; the tower clock's jerk (iron), and then a slow loop of it going, which may run on softly to the end; the bus rolling with its door open, the door 2.0 s later. Before the DING a second of real quiet: `lobby-air` and `rain-ground` down from the fall until the bell.
Sources looked up (Freesound, all CC0 by their page), not listened to or cut yet: tower clock 787509, 473818, 634290, 315753 · water poured on the ground 452656, 464577, 770039 · falls 213068, 875198, 128619 · bus 451690, 768513 · string 851872.

**Tools** (`tools/`, as they were used; they have paths of the old machine in them): `fs.py` search and fetch CC0 recordings · `make5.sh`, `make6.sh` render · `stems2.js` records a scene with voices and the rest apart · `ev6.py`, `clear.py`, `tl.py` measure it · `trace.js` who makes a sound · `peaks.py`. The raw recordings aren't in the repo; `fs.py get <id>` fetches them again by the numbers in the .py files and CREDITS.md.

## Season 2, 1.1 and 1.2 (`athome/lamp.js`, `athome/paper.js`), made by `home.py`

Played by `athome/lampears.js`; `X.NEEDS.homelamp`, `X.NEEDS.homepaper`. While somebody talks, everything goes down to .4 (8 dB). The house at night (`room-night`, .55), the street (`street-day`, .5) and the bird (`one-bird`, once) were there already.

| name | what, and when |
|---|---|
| `home-spins` | loop, 6 s: the record player with the lamp on it, a small tick once a round (3 s). As fast as it's turned; under the basket only its lowest part is left |
| `home-nudge` 1…3 | a finger on it, a tap, the first push of the stick |
| `home-sits` 1…3 | Dina throws the cover back and sits up; quieter when she drops again |
| `home-door`, `home-door-to` | Ima opens the door of the room, carefully, half a second before she says something · and closes it |
| `home-out`, `home-bare` 1…5 | Dina has had enough: two bare feet on the floor · her steps |
| `home-wash`, `home-basket` | the laundry falls out · the basket over the lamp: the loudest thing in the room |
| `curb-teeth` | loop, 5 s: Dina brushes her teeth. Not while she talks |
| `curb-flutter` | loop, 9 s: the paper under the wiper, with the wind one sees |
| `curb-drags` | loop, 3 s: it comes, and the blade holds on to it: as loud as one pulls fast |
| `curb-snap`, `curb-opens` | free: the paper cracks and the blade claps on the glass · it falls open |
| `curb-gust` | nobody pulls: at 1.3 s it's off |
| `curb-face`, `curb-off` | on Lulu's face · she takes it off |
| `curb-pot`, `curb-seat` | the pot goes out of two hands, the lid says something · it stands on the seat (.56 s later) |
| `curb-bed` 1…4 | every time Dina comes down on the bed, one floor up |
