# ci/moon: further away · `features/space/moon/`, `ctx.space.moon`
The owner, 2026-12-27: "Build the moon for SCHLEP-X … Keep the regular space trip working exactly as it does now, and make a refresh on the moon bring her back with everything she paid for (3d/js/features/pickup)." The seed is section 12 of `ci-space.md`; everything in that file
(the people, the ship, budgets, the lines, "one shot") holds here too. Master: `ci/moon`. Parts: `ci/moon-f`, `ci/moon-g`, `ci/moon-w`. Switch `moon/moon-data.js › SWITCH`, OFF; `?moon=1` for a page.

## 1. What it is
Mr. Vayter at the hatch, to whoever has been up before: "Go further away." So there is *the Longer Schlep*: the same tubby ship with a second Shlepper strapped to its side. Up through the same cloud, the same silence, the same first look at Earth. Then, instead of Far Rockaway, a push, and Earth gets small.
**Three beats, no filler:**
1. **Earthrise.** Over a gray edge, small and blue and alone. The reason to go. The best picture of the whole game or it isn't done.
2. **The ground.** She climbs down. No air, no sound but her own breath and what comes through her boots. She jumps six times as high, comes down slowly, the dust falls straight. Her footprints stay, and are the same ones the next time.
3. **One silly thing.** The first picnic there: kugel only, on a tablecloth. The other tablecloth is the flag. And Getzel's chicken, which got there first, and won't say how.
Then the hatch, the way back (Earth grows until it fills the window), and the ordinary way home from `belt` on: three tablecloths, Getzel's field, the cow.
The whole of it about 8 to 11 minutes the first time; she can stay on the ground as long as she likes; "go home" is always one press.

## 2. The regular trip is not touched
- A flight without `to: "moon"` must run the same code as before. The moon's files are fetched only by `ride.go({ to: "moon" })`, before it starts. Nobody edits `orbit/**`, `site/**`, `ways/**`, `after/**` beyond the rows listed in section 4; what the moon needs from the ride it takes from `trip.js`'s exports
  (`phases`, `go`, `press`, `door`, `lulu`, `say`, `once`, `orbit`, `SHOT`, `clamp` …), `home.js › homeNow`, `net.js › MOST`, `outside.js` (`r.out`), `suit.js`, `actor.js`, `lens.js`. Need something that isn't exported → ask the master.
- **Because the moon's code stays loaded after a moon flight**, everything it adds must ask `r.to === "moon"` first. An ordinary flight right after a moon flight is part of the test.
- Proof: every `space*` test stays green unchanged, and the shot sheet of an ordinary trip before / after is the same.

## 3. The ride's joints (contract; the code of them stands in `orbit/`)
`r` = the ride record. `r.to === "moon"`. `r.moon = { on: she's on the ground, G: the ground, … }` is made by F at the branch.
| phase (one function in `phases` + a row in `MOST`) | whose | what |
|---|---|---|
| `window` (wrapped, not edited: it runs as it is; when it wants to go to `dock` and `r.to` is the moon it goes to `m_burn`) | F | the first look at Earth stays exactly what it is |
| `m_burn` | F | back in the couch or a hand on the rail; the second push, felt, silent; Earth starts to shrink |
| `m_coast` | F | the long quiet, told through the window: Earth a plate, a coin, a marble. The radio gets worse and worse. One thing to do or to look at, not a wait |
| `m_turn` | F | the Kneidel turns round and the moon is THERE, huge, gray, sharp, close; then **earthrise** over its edge. Nothing on the screen |
| `m_down` | F | the way down: her hands steer the drift (soft: she can't crash; too hard = everything in the cabin jumps), dust blown flat and straight, a bump, the engine stops, the dust falls |
| `m_out` | F → G | gloves, the hatch, the ladder; the sound goes away with the air. Ends in `G.begin(r)` |
| `m_walk` | G | on the ground: the stick, the jump, the camera, the prints. Calls `There.step(r, dt, P)` every frame: what there is to do is W's |
| `m_in` | G → F | back up the ladder, the hatch |
| `m_back` | F | up off the ground (her prints and the tablecloth get small), the moon behind, Earth grows; ends in the ride's own `homeNow(r)` |
`there + back` in the window ≤ `WAY` seconds together with nothing dull in it; `quick` (she's been) shortens the talk, never the view. A long part or a fault → the net: before the ground `belt`; on the ground **her seat, never the grass by the tower**.
**`moon/ground.js` (G) exports** `groundSteps({ tier })` → a generator (as `cabinSteps`; `steps.js › slow`) → `{ scene, obj, h(x, z) the ground's height, n(x, z, out) its slope, look({ camera, dt, earth }), dust(x, z, k, dir), prints, pod(obj) where the Kneidel stands, dispose() }`, `begin(r, at?)`, `end(r)`. F may show the same ground from above on the way down (one ground, no second model of it that jumps).
**`moon/there.js` (W) exports** `step(r, dt, P)`, `start(r)`, `stop(r)`, `words(r)` → what the hand offers now | null, `back()`. **`moon/far.js` (F) exports** `land(r)`: the state right after `m_out`, made without the flight (for `back()` and the tests).
`all.js` imports the three; the master owns it with `moon-data.js`, `index.js`.

## 4. Who owns what
| part | branch, folder | files |
|---|---|---|
| master | `ci/moon` | `moon/{index,all,moon-data}.js`, the joints in `space/index.js`, `orbit/index.js`, `ways/index.js`; docs, whatsnew, landing; tests `moonplayer`, `moonwhole` |
| **F** the flight | `ci/moon-f`, `/home/user/space-b` | `moon/far*.js`, `3d/assets/space/moon-far*`, `scripts/space/moon-far*.js`, tests `moonflight`, `moonnet` |
| **G** the ground | `ci/moon-g`, `/home/user/space-a` | `moon/ground*.js`, `3d/assets/space/moon-ground*`, `scripts/space/moon-ground*.js`, tests `moonground`, `moonprints` |
| **W** why, what, who | `ci/moon-w`, `/home/user/space-c` | `moon/there*.js`, `moon/ways.js`, `moon/after.js`, tests `moonthere`, `moonways`, `moonback`, `moontwo`; its rows (additive, listed in the report): `scripts/money-benchmark.mjs`, `estate/map.js`, `space/after/{sound,friends}.js` for what only they can do, `site/` only through its hooks |
Never `core/people.js`, `core/feet.js`, `homes/skinrig.js`, `lod.js`, `features/foot/**`, `features/pickup/**` (another builder's), `scripts/pack.js`, `3d/play/**`, `3d/index.html`.

## 5. The ground (G)
- **Look.** Not a gray plane with noise on it. Soft old hills, craters of every size with real rims, boulders with long hard shadows, glittering dust close to her boots, the tubby Kneidel on its legs with the checkered belt, footprints with a hem of light. Sky black, sun low and white, no haze: distance is told by size and by the curve of the horizon. Fill light: Earth's blue, very faint.
  Shadows are black but never unreadable: she and the things to do are always seen. Earth stands over the rim of the crater at `SPOT.view`, with the real shader (one draw), and goes on turning.
- **Walking.** `LOW`. She lopes: long, floating steps, a lean into it, arms a little out; a jump goes up six times as high as at home with the same legs, hangs, comes down on bent knees with a ring of dust that flies flat and falls straight. Weight, never skating: feet planted. No fall hurts. The camera is the game's (behind her, a finger or the right stick turns it), never lower than her belt, never inside a hill or the ship.
  The flight suit all the time, helmet on; no picture from below, ever.
- **Prints.** ≤ `PRINTS.max`, one instanced mesh that takes the ground's slope; saved small (≤ 1.6 KB, a string in `S.moon.prints`: packed numbers, checked when read), the same ones the next time. LOW too.
- The edge: past `turn` the ground rises to a rim she can't climb and she turns round by herself with a line. No wall in the air.

## 6. What there is to do, how she gets there, what it changes (W)
- **The picnic:** she takes the basket off the ship, shakes the tablecloth out (it doesn't flutter: it opens like a slow plate and stays there), three pieces of kugel. A bite: helmet problem, and its solution is the joke. **The flag:** a tablecloth on a mop handle, with a wire in the hem because nothing blows; it stays there for good (`S.moon.flag`). **The chicken:** Getzel's, in a jar; it has its own footprints, older than hers. She can follow
  them, she can try to catch it (a six-times-as-high chicken), she can give it kugel. It never comes home with her; next time it has a house. **Ima** calls, and it takes three seconds till each of them hears the other: both talk, both stop, both say "you go".
  Each of the three is played with hands, has weight and an end, and is never asked for twice in one trip. Nothing pops up: things are there, the hand offers.
- **Ways in** (golden rule 14: a person, a lock, a price, a law; never "level 5 needed"): **captain** (rank 5: Mrs. Tzenner needs somebody who's been further than the hallway; honest work, honest hour) · **her own launch** (Faivish straps on a second Shlepper: fuel, a sink) · **the crate marked CHEESE** (crooked: she goes as cheese; checked on by Zanvil; caught = the existing law, `CROOK.charge`-like, its own words) · a friend beside her as in any flight.
  Who has never been up is told so by a person ("First you go up. Then we talk about further."), who sends her to a seat. Every coin: `scripts/money-benchmark.mjs`, rule 5: no way pays more an hour than its honest rank, no repeatable free coins, crooked = a gamble that a greedy player loses.
- **It changes:** Getzel misses one chicken and asks no questions; Reb Zev ("Further! I SAID further!"); Mr. Vayter is a little proud; Bubbe wants to know if there was a table. People greet her with it. One souvenir (a gray stone that looks like a potato). The moon over the towns has one tiny checkered spot after her flag (`atmos` only through its hooks; if there's no hook, ask).
- **Friends:** both on the same second as today, each their own flight. On the ground whoever is up there at the same time sees the other: a figure where the wire says (`rkt` has a place already), prints beside hers. Nobody can touch, take, undo or trap: a friend's prints and flag are shown, never saved over hers.
- **🔖 A refresh.** While she's on the flight or the ground, `S.moon.now = { way, role, at, did, t }` (small, saved as things happen, not every frame) says so. `ctx.pickup` (when it's there: `if (ctx.pickup)`) gets `about("moon", { now, line, at })`, registered so that the moon wins over `about("space")` while it's true; PLAY says "Back to the moon." and she wakes up up there, where she stood, with her prints, her flag, her basket as it was. How: `pickup:back { big: "moon" }` → `ctx.space.moon.back()`,
  behind closed eyelids that open when everything is ready (≤ 1 frame of the tower seen = a fault). If it can't (rest(), offline, a fault, refreshed again within two minutes) she's by the tower and **the seat to the moon is still hers**, not paid twice, not lost. A seat is used up only when she's home on the grass. Nothing earned up there is paid twice or lost. Refresh in every phase is the test (`moonback`), and the crooked way pays nothing extra for it.
  `features/pickup` stands on `origin/ci/comeback` and is not on main yet: test against a throwaway merge of it, never land it for them, never edit it.

## 7. The lines
AGENTS.md, DARK.md, `ci-space.md` §11 win. US only, nothing in Dina's mode, shut with `clock.rest()`. Nobody dies, nothing real: no real mission, astronaut, flag of a country, quote or date. Nothing holy: no blessing, prayer, new moon, calendar joke anywhere near this. No weapon, no siren. The words follow `3d/docs/words.md`. No new pop-up. Everything shut down again: a second trip leaves nothing the first didn't.

## 8. Budgets
| | LOW | MEDIUM | HIGH |
|---|---|---|---|
| on the ground, everything in the picture | 35 draws / 45 k triangles | 55 / 90 k | 80 / 160 k |
| the moon's own maps, download | 90 KB | 180 KB | 180 KB |
No long frame at a joint: the ground and its shaders are made in pieces during `m_burn` / `m_coast` (`steps.js › slow`, `renderer.compileAsync`), never at the landing. Reduced motion / Calm screen: no shake, no roll.

## 9. Tests
Every part its own (section 4), under the fast clock, each ≤ ~3 min. Pictures at 390 × 844, 844 × 390, 1280 × 720 on LOW and HIGH, and strips of frames for everything that moves, LOOKED at. The master's: `moonplayer` (keys only, from the highway to the moon and home), `moonwhole` (LOW + MEDIUM, no leak, an ordinary flight right after).
How: `NODE_PATH=/opt/node-tools/node_modules SMOKE3D_ONLY='^name$' scripts/testslot.sh node scripts/smoke3d.js`. Three slots for everybody on four cores: one test at a time each, only what you touched.

## State
2026-12-27: plan, contracts, skeleton; switch OFF.
