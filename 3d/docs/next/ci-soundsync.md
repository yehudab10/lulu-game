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
| 15 | subway doors | a chime on arrival, the doors themselves silent | S2 |
| 16 | riding the Q, a train coming in upstairs | silent; the rumble stayed on after she went through a door | S2 |
| 17 | the doorway of a room | latch + thump on entering | ok |
| 18 | rain, heard from inside | the street's rain stopped dead at every door | S4 |
| 19 | under the talk in a room | nothing at all | S4 |
| 20 | thunder after the flash | ok: later the further off it struck (`atmos/weather.js`) | ok |
| 21 | sirens passing | ok: positional, pitch bends (`spatial`) | ok |
| 22 | engine, gears, tires | ok (`updateEngine`, polish-road) | ok |
| 23 | the horn | ok: held as long as she holds it | ok |
| 24 | puddles, leaf piles, pigeons | ok: on the event | ok |
| 25 | the wallet, the phone, menus | ok (`ci-uisound.md`) | ok |
| 26 | the theater's songs and beats | ok (`broadway`: the recording is put back on the clock) | ok |
| 27 | item gestures (pan, broom, seltzer) | ok: on the gesture's own beat (`houseitems/act.js`) | ok |
| 28 | sitting down | none | S2 |
| 29 | elevators | none of them moves in the picture; nothing to sync | — |
| 30 | the sea at Coney Island and Tel Aviv | waves without a sound | S4 |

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

Before: a crash of half strength had a full crash's glass and length. Now the glass starts at 0.55, the length is 0.36 to 0.76 s.

## Slice 2 — trains, traffic, a seat
- **The Q** (`features/subway/sound.js`): doors heard as the leaves start and as they arrive, a knock pair at every 11.9 m of rail really covered, a second
  axle 2.1 m behind at the train's own speed. In the test: 4 door moments on their own frames, 5 knocks for 5 joints.
- **Passing traffic**: the swell was started 0.60 s ahead (trucks 0.85) whatever pitch it was played at, so its top came up to 0.10 s early or 0.08 s late;
  now by the pitch, and held back when the car is noticed too early.
- **Sitting down**: heard as the seat takes the weight (33 ms before the hips stop), for everybody.
- The train rumble in the street fades by itself half a second after nobody asks for it (it stayed on behind a door and in the pause menu).
- The hotel tubes' and the pickpocket's own fake steps are gone: their feet speak.

## Slice 3 — on the beat
`scripts/beats.py` tracks 34 songs (15 s) into `js/beats.js` (6 KB). Against the theater's two known songs: off by 17 and 19 ms (median), 57 and 50 (80 %).
The dancing and clapping poses take their pace from it: before 67 swings a minute under everything; now at most 15 ms off the table's beat, eased on
at most 1.6 times the pace (nobody jumps). Songs quicker than 167 a minute are danced at half. Two people start with different arms.

## Slice 4 — rooms and the sea
| | level, no music (dB) | |
|---|--:|---|
| a room's air | −50 | most rooms |
| a kitchen, a shop | −49 | a fridge |
| an office, a bank | −46 | vents |
| underground | −46 | |
| a plane | −43 | |
| rain on the windows | −43 | while it rains outside |

With music 4 dB less. 2 to 5 nodes in a room, 0 when she has left (made = freed in the test). The sea: gain follows the first strip of foam, 0.70 coming in,
0.40 going out on average; one voice.

## Cost
All of `life` (steps, sea and the rest) 0.1 ms a frame on this machine, at most 4 positional voices on her walk at Coney Island. Nothing allocated for a step but
one buffer source and its gain.

## Only an ear can judge
Whether carpet and sand read as carpet and sand on a phone's speaker · whether her steps under a room's music are too present in a long visit (`steps.js`, 0.84) ·
whether people's steps (0.34) are noticed at all · the fridge's hum on headphones · whether the clap is a clap. The beat of the songs with a rubato singer
('Mailbox', 'Kugel') is right on average and may lag a held note.

## Not done
The marching band's own dance (`roadevents`) keeps its pace: it has its own tune. Fountains stay silent.
