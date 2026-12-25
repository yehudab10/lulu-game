# ci/soundsync — sound lands with the picture

The game had plenty of sounds. What it didn't have was a sound made BY the picture: most were started by a clock or a guess beside it. The rule
now: **the animation (or the event) says it in the frame it happens**; nobody guesses. Shared places first, so every scene gains at once.
Nobody here can hear: everything below is measured (when, how loud, how long, how bright). What only an ear can judge is at the end.

## The list, most heard first
S = the slice it is done in · "ok" = looked at, already right.

| # | moment | what was wrong | |
|--:|---|---|---|
| 1 | her steps in the street | a clock of its own (2.2 + 2.4 v rad/s), the walk was re-timed since: up to 300 ms off, 7 sounds for 12 steps at a stroll | S1 |
| 2 | her steps in every room (130 rooms) | none at all | S1 |
| 3 | people walking past her, in the street and inside | none | S1 |
| 4 | walking up to her car, out of it, scenes that walk her | none (only `foot`'s own speed was read) | S1 |
| 5 | the ground: boardwalk, beach, paving off the sidewalk, stairs | asphalt / lawn / a car's roof | S1 |
| 6 | landing from a jump | the same thud on everything | S1 |
| 7 | hit by a car on foot | a windshield's glass; no sound when she comes down | S1 |
| 8 | clapping, sweeping, setting down, eating, writing, digging, throwing (everybody's gestures) | mostly silent | S1 |
| 9 | a bump against a car / a wall | the same thud for a nudge and for nearly a crash | S1 |
| 10 | a crash | same length + always four bits of glass, however light | S1 |
| 11 | dancing, applauding | a clock of 67 a minute, whatever plays | S3 |
| 12 | a car passing | the peak late or early by the pitch it was played at | S2 |
| 13 | the car's own doors | ok: latch as it starts to turn, thunk as it shuts (`cardoors`) | ok |
| 14 | a truck / bus passing | as 12 | S2 |
| 15 | subway doors: the chime | on arrival, not when the doors move | S2 |
| 16 | subway / train rolling | | S2 |
| 17 | the doorway of a room | latch + thump on entering | ok |
| 18 | rain, heard from inside | none: the street's rain stops at the door | S4 |
| 19 | a silent room (no music of its own) | nothing at all under the talk | S4 |
| 20 | thunder after the flash | see S2 | S2 |
| 21 | sirens passing | ok: positional, pitch bends (`spatial`) | ok |
| 22 | engine, gears, tires | ok (`updateEngine`, polish-road) | ok |
| 23 | the horn | ok: held as long as she holds it | ok |
| 24 | puddles, leaf piles, pigeons | ok: on the event | ok |
| 25 | the wallet, the phone, menus | ok (`ci-uisound.md`) | ok |
| 26 | the theater's songs and beats | ok (`broadway`: the recording is put back on the clock) | ok |
| 27 | item gestures (pan, broom, seltzer) | ok: on the gesture's own beat (`houseitems/act.js`) | ok |
| 28 | sitting down | none | S2 |
| 29 | an elevator | see S2 | S2 |
| 30 | fountains, the sea | see S4 | S4 |

## Slice 1 — feet, hands, knocks
`core/bodysound.js`: `Person.update` (everybody) and `LookPerson.plantFeet` (Lulu, friends) call `BODY.foot` in the frame a foot is put down, and
`BODY.hand` where a gesture's own curve has the contact. `features/life/steps.js` decides how it sounds: the ground under it, how near, how many.
Inside, `spatial.flat` (the positional voices are shut behind a door), the floor from `score.js › FLOORS` / `def.floorSound`.

| off by, worst of a walk (60 frames a second) | before | now |
|---|--:|--:|
| Lulu 1.2 m/s | 300 ms | 0 |
| Lulu 2.2 | 200 | 0 |
| Lulu 3.4 (her walk) | 150 | 0 |
| Lulu 5.5 / 7.6 (running) | 100 / 67 | 0 / 17 |
| anybody else 1.2 … 7.6 | no sound (150 … 233 had they used it) | ≤ 17 |
| a clap, palms together | no sound | ≤ 17 |

A strike at a run is measured by HEIGHT (the foot touches), not by its speed: it slows down 13 to 17 cm above the ground, before it lands.
Limits: people close by share 7 steps a second (2 at once), a room's own sounds 6 at once, the nodes go when they end. Loudness: no step or
hand is louder than the old steps; a full crash is level with before (−21 LUFS), a half one 3 lower.
