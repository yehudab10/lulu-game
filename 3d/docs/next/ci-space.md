# ci/space: SCHLEP-X (roadmap 121) · `features/space/`, `ctx.space`

The owner, 2026-12-25: "Let's add a parody … to the game … I guess off the highway with space stuff and a rocket launch with Lulu maybe being able to go to space in different circumstances like maybe
as a job or if she's really rich or powerful with all our immersion. Animation and graphics would have to be smooth and nice tho. It should be pretty beautiful to see earth from afar. It would have to be
interesting. And rlly cool."

**One line:** the rocket Reb Zev Volt built across the road from a cow, and what a girl from Midwood sees out of its window. **The heart is the window.** Every other part exists so that arriving there means something.

## 1. The place, the people
- **SCHLEP-X** ("Up. And back. Usually in that order."), **lap 10305, LEFT of the road**, straight across from Getzel's Field (10230, right). Free, measured 2026-12-25 from the live `world.reserved` list: the balloons end at
  10215 (left, out to 125 m), the Big Cholent begins at 10395 (left, out to 40 m); behind them nothing for 900 m. So: the front is 10217 … 10393; deeper than 130 m the ground may widen to x ±130. No other free front that close to him.
- **The feud.** Getzel's sign says NOTHING FLIES HERE. Reb Zev's thing flies. The kugel carts rattle, the cow has stopped looking up on principle, and the Kneidel always comes down in HIS field, because it's soft. Getzel keeps
  every chute that lands there: his wife has tablecloths for the next forty years. He is the first face she sees after space. (Getzel, his field, his man and cow are `features/roadster/field.js`'s: use `ctx.roadster`, `sayAt`; never two Getzels.)
- **Reb Zev Volt** is `dealers/data.js › ZEV`: import name and emoji. Sure of everything, wrong about dates, delighted by failure ("It fell over! We've NEVER had it fall over in that direction!"), kind to her. A cartoon founder and nobody real: no
  real name, face, quote, family, politics, company or logo, anywhere, in code either.
- `data.js › WHO`: **Zanvil** (the gate, last year's list) · **Mrs. Besen** (the floor; brooms) · **Mrs. Tzenner** (the countdown; at FOUR she stops and asks if everybody ate) · **Faivish** (builds it; always one screw left over) · **Coach Springer**
  (trains the crew, has never been higher than a ladder) · **Mr. Vayter** (up on the station: went for two weeks, a while ago; has a couch, a plant, a system; annoyed, secretly glad).
- **The ship**: *the Long Schlep* = booster *the Shlepper* + capsule *the Kneidel* (a round one, it floats). Tubby, retro, cream + tomato + teal, a checkered belt, four round fins (`data.js › PAINT, SHIP`). It must look like a teapot that got into
  college: **never slim, never gray or olive, never pointed, never on a truck, nothing like a missile, no siren, no red alarm lamps, no klaxon.** The countdown is a voice and a bell.
- **Far Rockaway** ("very far"): the tiny station, three cans and a porch.
- **The X** of the logo is two crossed brooms. (Mrs. Besen is why.)

## 2. The launch is an event in the world
`clock.js` (built): a slot every 15 minutes on the shared clock; ends seeded: go 62 % · the booster lands and tips over 13 % · scrubbed 25 % (reasons: the cow is standing on the cable · somebody is still in the bathroom · the wind is from
Bubbe's side · Faivish found the screw · Mrs. Tzenner's soup). Somebody flying herself = `clock.book({ t0 })` + ONE `ctx.mp.event`, everybody sees that launch at that second, the slot's own stands back. `path.js` (built) is the
flight for everybody: `up(t)`, `booster(t)`, `tip(s)`, `fall(t)`. What is seen from the road and from her window is the same function of the same second.
On the highway near it: brake lights, people out of their cars at the fence, heads up, a rumble in the pad, dust, the light on everything. From the towns: a light that rises over the roofs with a trail, the sound seconds later, windows that hum, people on the
sidewalk stop and look up, Ima writes. Never on Shabbos, Yom Tov, a fast or the afternoon before (`clock.rest()`), never in Israel, never in Dina's mode.

## 3. The ride: one shot
About 6 to 9 minutes the first time, all of it hers to look around in; `quick` (she's been up) trims the talk, never the window. No cut, no fade to black, no loading, no card: every change of world hides inside something white or bright that belongs there.
1. **the tower** (world): walk in at the foot, the lift goes up with her (18 s): the highway gets small, the towns are over there, Getzel shakes a broom. The arm. She touches the hull. In.
2. **straps** (world, inside the Kneidel): hands on the buckles (hold · hold · one sticks), the window, Mrs. Tzenner's voice, the lamps. Whoever is next to her.
3. **the count** (world): the shared clock. At four: "Did everybody eat?" The answer is hers. Then it goes.
4. **the climb** (world to `T.swap` = 27.4 s, inside the cloud → the space scene): slow, slow, then not. Her hair, the pencil on a string, cheeks back, the pad's light on the ceiling. White on the glass. Out of the top of the cloud into sun; blue, dark blue, black.
5. **the cut** (`T.cut`): the engines stop, and so does EVERY sound. Two seconds of nothing. The pencil turns on its string. Then her own breath. Then one strap lifts by itself. The booster lets go behind them, silent, and falls back toward the blue.
6. **the window**: she unbuckles, floats, pulls herself to it. Earth. No prompt for the first eight seconds, no music for the first three. Then the quiet music, and she can look as long as she likes: a slow camera in the player's hand, nothing on the screen but a small way on.
7. **Far Rockaway**: a soft bump, a hatch, Mr. Vayter: "You're letting the air out." Floating about in it (push off a wall, turn, catch the rail), his plant, the soup that got away (catch it with her mouth or a spoon), the phone rings: Ima. The table of things to do, each once a flight:
   **find Midwood** (a telescope and a coast she has to know: the reward is a tiny grid of lights) · **the walk** · **the soup** · **Ima** · **sit with Mr. Vayter at the big window and say nothing**.
8. **the walk**: the suit goes on by hand, the lock hums down to silence, the door, and the whole thing under her feet. A tether; she pushes, drifts, pulls herself in. The job: the antenna gets only KVETCH 1450; three bolts, one of them flies off and has to be caught before it reaches Africa. Skill, a grade, no fail
   state that hurts: too far = the tether hums and Mr. Vayter reels her in like laundry.
9. **going home**: the seats, the flip, a glow at the edge of the window, orange, the shaking, the pencil falls DOWN, blue. White cloud (→ the world), three tablecloths, the highway, the cow, the player steers the drift, a puff, grass.
10. **the field**: the hatch, Getzel, her legs don't work yet (a wobble that wears off), everybody near sees it come down.
**She can always stop:** before the zero she can get out (the lift down, Mrs. Tzenner: "She didn't eat. I knew."); up there, "go home" is always one press.

## 4. Earth: the bar
Make a player stop and stare. A shader on ≤ 4 draws: ground with recognizable continents (public-domain coasts, no border, no label, no country anything), sea with the sun's glint, clouds on their own layer that move and shade the ground, air: a soft blue rim, thin at the limb, thicker toward it, warm at the terminator; city lights on the
night side (warm, along coasts, dimmed under cloud); the sun coming round the edge (the "eyelid" of light, a small tasteful flare, no lens rainbow), stars that are points and not noise, a moon with seas. Light and time move: an orbit takes ~9 minutes of play: day · evening · city night · sunrise, and the flight is timed so the first look is
day-side ocean and coast, and the sunrise comes while she's outside. Colors in linear light with ACES as the game has it; no banding (dither); no shimmer at the limb; coast sharp at the closest view.
LOW: 1 k maps, no cloud shadow, no halo pass, still beautiful. HIGH: everything. Judge it next to a photograph taken from the real station, then at 390 × 844, 844 × 390, 1280 × 720.

## 5. Ways in (`ways/`), each a story with a person in it and a way to go wrong
- **The job** (a careers row registered from here, as corporate does): Sweeper (Mrs. Besen) → Ground crew (Faivish, Mrs. Tzenner) → Trainee (Coach Springer: the chair that spins, the soup in the dark, the wall of 40 buttons of which one matters, the long suit in the small closet; funny, played with hands, a grade) → Crew → Captain. A shift is
  work in the place, seen. Crew = her work is the ride itself.
- **Rich**: a seat (Reb Zev in person; the price is an evening of its own: he raises it when she looks happy), later HER launch: paint, name on the hull, who sits next to her, what stands on the nose (a kugel).
- **Powerful** (`ctx.power`): a ribbon to cut, a photo op that takes off, a favor for the mayor's nephew, whose seat it was.
- **Crooked**: a stranger's suit from the laundry · papers from Mr. Presser · in the soup locker as a stowaway · a rival who gets a very important phone call. Seen through = Zanvil, a chase, a charge, the Bureau ("the Office of Up"); up there Mr. Vayter counts, and counts one too many.
- **With friends**: seats beside her (≤ 4); one flies and one sits in mission control with the real numbers and a microphone.
Nobody says "level 4 needed". People, prices, locks, laws. More never makes less. Honest work = the honest hour for its rank; crooked = a gamble; a flight is a sink for everybody who isn't crew. Every coin has a row in `scripts/money-benchmark.mjs`.

## 6. It connects (`after/`): see the brief of part D. Both ways, or it's a ride at a fair.

## 7. Contracts (the code of them is in the skeleton; change one = tell the master first)
- `data.js` SWITCH, N, WHO, PAINT, SITE, SHIP, HOME · `path.js` · `clock.js` · `place.js › frame(), home(), inside()` · `index.js`: **the master's.** Parts read them.
- `ctx.space.live()` before anything. Events: the list at the top of `index.js`; payloads as written there; add fields, never rename.
- **A → B:** `site/rocket.js` exports `makeShip({ tier, paint })` → `{ obj (origin = the pad's top, y up), booster, capsule (groups; capsule's origin = its middle), flame(k, t), legs(k), hatch(k 0..1), vent(k), dispose() }`, usable in any scene (B hangs the capsule in space). `ctx.space.site`: `rocket()`, `hold("ride")` / `release("ride")`, `lift(k)`,
  `arm(k)`, `built()`. Until A has it B works with its own stand-in of the same shape.
- **B → A, C, D:** `ctx.space.ride.go(o)` → `Promise<result|null>` (shape in `orbit/index.js`). B calls `clock.book()` and emits `space:board / orbit / window / walk / job / home`. A draws every flight, hers too, from `clock.at()` + `path.up()`: B never moves the ship in the world, it only sits in it.
- **C → B:** nobody but C (and D for friends) calls `ride.go`. **C → A:** `ctx.space.ways.offers(at)` is what A's people ask when she talks to them (golden rule 13: they ask, she picks); A never invents a way in.
- **D** listens to events and owns `after/`, `friends.js`, `sound.js`. Until D's sound is in, a part may put a plain `tone()`; one place each, so D can take it over.
- Save: `store("space")`, one drawer a part (`S.site`, `S.orbit`, `S.ways`, `S.after`), small numbers only; `S.flights` counts whole flights (B). One line in `estate/map.js` (D).

## 8. Who owns what
| part | branch | files (nobody else edits them) |
|---|---|---|
| master | `ci/space` | the files above, `3d/js/features/index.js`'s line, this plan, AGENTS / CLAUDE / FEATURES / ARCHITECTURE rows, whatsnew, landing |
| A the place and the rocket | `ci/space-a` | `space/site/**`, `scripts/space/site.js`, tests `spacesite`, `spacelaunch` |
| B the ride and space | `ci/space-b` | `space/orbit/**`, `3d/assets/space/**`, `scripts/space/earth*.js`, `ride.js`, tests `spaceearth`, `spaceride`, `spacewalk` |
| C the ways in | `ci/space-c` | `space/ways/**`, its rows in `scripts/money-benchmark.mjs`, tests `spacejobs`, `spaceways`, `spacemoney` |
| D the connections | `ci/space-d` | `space/after/**`, rows in other features' data files where they ask for one, tests `spaceafter`, `spacefriends`, `spacewhole` |
Outside `features/space/`: only additive rows through a feature's own hook, listed in the report. Never `core/people.js`, `core/feet.js`, `homes/skinrig.js`, `lod.js` (ci/glowup6's), nor what `ci/polish48` has open.

## 9. Budgets
| | LOW | MEDIUM | HIGH |
|---|---|---|---|
| the site from the road (added draws / triangles) | 6 / 18 k | 9 / 40 k | 12 / 60 k |
| standing in it, people too | 40 / 45 k | 60 / 90 k | 80 / 140 k |
| space, window or walk | 35 / 45 k | 55 / 90 k | 80 / 160 k |
| Earth's own maps, download · on the card | 180 KB · 6 MB | 450 KB · 14 MB | 450 KB · 24 MB |
| what stays after she's home, second trip against first | 0 draws, ≤ 0.3 MB | same | same |
The longest frame from the arm to the window ≤ 1.5 × the longest frame of the same machine standing still on the pad; shaders of space compiled while she's in the lift (`renderer.compileAsync`, core/warm.js), never at the swap. The site is built in steps (≤ 3 ms each) from its road chunk; nothing of space is loaded until she's on the tower.
Reduced motion / ⚙️ Calm screen: no shake, no roll; the light and the sound carry it.

## 10. Tests
`spacerules` (the master's: clock, path, place, words) · each part's own · D's `spacewhole`: gate → job talk → tower → up → window → walk → home → what changed, one page, no error, no leak, on LOW and MEDIUM. Pictures: `scripts/space/*.js`, looked at in three shapes, and strips of frames for everything that moves.

## 11. The lines (AGENTS.md and DARK.md win)
No real person, company or accident; nobody dies, nothing blows up with anybody near, no "we have a problem". Flight suit from the arm to the field: trousers, sealed, no camera problem possible; everyone modest, Mr. Vayter too. Nothing holy up there: no candles, no siddur, no davening gag, no "which way is east" joke. No borders, no countries named, no war, and Israel
is a coast like the others: never pointed at, never joked about. No missile look, no siren, no bunker. No smoking, no drink. No child in a seat. Nobody hurts, traps or takes from a friend. No new pop-ups, no title tile. Whatever is on the wire is ≤ 1 event a flight + what the update already carries.

## 12. The moon (later: the plan, not built)
Stage M1 once the ride is excellent: a second, longer flight on *the Longer Schlep* (two boosters, asked for by Mr. Vayter: "Go further away"). Three beats and no filler: **earthrise** over the gray edge (Earth's shader as it is, small and blue; the reason to go) · **the ground**: low gravity on foot (jump 6×, dust that falls straight, her own footprints that STAY,
saved, the same ones next time) · **one silly thing to do**: the first picnic there, kugel only, a flag that is a tablecloth, and Getzel's chicken, which got there first. Way in: captain (rank 5), her own launch, or the crate marked CHEESE. Needs: a height-field patch + crater maps (~150 KB), Earth at distance (same shader, one draw), the foot rig with its gravity as a number,
a black-sky light with hard shadows. Risks: length (keep the way there under 60 s, told through the window), and footprints on LOW (one instanced decal mesh, ≤ 200). A friend's footprints are seen beside hers (one event).

## State
2026-12-25: skeleton, rules and contracts; switch OFF.
2026-12-25, slice 2: A's site, rocket and launch and C's job (broom → captain) merged; switch OFF. Crooked pay follows golden rule 5 (careful ahead, careless about even, greedy loses). D has started (`ci/space-d`).
2026-12-25, today: all four parts are finished and merged on `ci/space` (A the place and the launch · B the ride, Earth, the station, the way home · C the job, rich, powerful, crooked · D what it changes, friends, sound); switch OFF. The first trip in the test takes about six minutes with everything done up there. Section 3's numbers are the plan; what is true now is in the code and in ARCHITECTURE › SCHLEP-X. The papers for the day the switch goes on are written; the note for ✨ What's new waits as the last commit of `ci/space-d`.
2026-12-26: **LIVE, switch ON** (`?space=0` off). Played through by keys alone from the highway to space and home (`spaceplayer`): that found the six named people invisible to whoever drove up (`folk.js` › `ours`), and a lift that said nothing while a rocket was out (`spacelift`). The place is lighter on LOW and drawn in nine areas.

**Known and left**
- **No real phone.** Every number in the notes comes from software drawing on a shared machine. Nobody has held a phone through a launch or a ride.
- **No ear.** The sounds were measured, not listened to, from a launch's first bell to the field.
- **By day** the glow over the roofs is hardly there. In town the people who look up and the sound tell her.
- **The lookers' heads:** whoever is more than 11 to 13 m away is one of the crowd's plain figures, without a face (behind the rope they have one). Faces for all would cost HIGH its budget.
- **Triangles in C's wide scenes:** up to 122,000 on MEDIUM (budget 90,000), 131,000 on HIGH, 66,000 to 88,000 on LOW (budget 45,000), people and site included. The yard with nobody working: 82,000 LOW, 107,000 MEDIUM, 157,000 HIGH. From the yard toward the road there are 202 to 229 draws; about 160 are the highway's own.
- **Building the place** while she drives by: most steps are short, the longest took 16 to 27 ms on the software machine.
- **A friend's paint:** on the ground a friend sees the owner's own rocket once she has climbed in, if nothing is about to fly. Beside her as a guest they never see it change.
- **`connect/tales.js`** has no `quiet()` for a tale, so the trip is told through doors with a `when` and not the way other news travels.
- **The moon** (section 12) is a plan only. Nothing of it is in the code.
- **The full run of 2026-12-26 (51964800488, 71543968e, the first with SCHLEP-X on), read against the day before (51809942197):** every `space*` file green; 25 other files newly red. On 598c6c488, on one machine, 18 of them pass with SCHLEP-X on; the other seven are red with `SWITCH.on = false` too, so not ours, open for the bug hunters:
  - `bankline`: "B is out of the split", nobody is paid the take · `doorexits-friends`: B joins A from a Manhattan room and stands 468 km from the door · `houseswalk`: lakewood Goldberg / Lipschitz, the armchair's prompt is the zeidy's / the chicken's · `nudnikcaught`: "he gets her: it's gone for good" · `ruckusfly`: throws (reading 'pos' of null) · `abroadjoin`: the friend's scooter in Tel Aviv never shows
  - `friendsswitch`: now and then ("A's first game: it can start"), red and green on the same code, with SCHLEP-X on and off
  - `together` was red on main before the landing; green since d54b36cdb.
