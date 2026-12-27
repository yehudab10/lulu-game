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
`all.js` imports them; the master owns it with `moon-data.js`, `index.js`.
**On the ground (W's proposal, taken 2026-12-27):**
1. `r.moon.me = { x, y, z, yaw, air }` in the ground's metres, written by G every frame; `begin(r, { x, z, yaw })` starts her there.
2. `r.moon.hold` = null | an object W sets while W has her (picnic, flag): G reads no stick and no jump and doesn't move, turn or pose her; W does, through `r.her.obj` / `r.act`. `hold.cam = { from, look, fov, rate }` → G's camera goes there. Null again → G carries on from where she stands.
3. `G.L` = the ground's light uniforms (as `newLight()` in `orbit/room.js`): things and other people are lit like the ground with `paint(G.L)`.
4. `G.prints.others(key, list)` = somebody else's prints (`[x, z, yaw]` …, empty = gone; many keys, one mesh for all of them together); `G.prints.last(n)` = her own last n, for the wire. The chicken's old prints W draws.
5. Refresh: `back()` calls `ride.go({ …, to: "moon", back: true })` behind closed eyelids, holds the lift phase still, waits for `r.ready >= 2`, then `Far.land(r)` once, then `G.begin(r, at)`. So `land(r)` works straight from the lift phase, with nothing of the flight having run.
   What the others see her do: `r.moon.hold.act` = "sit" | "eat" | "plant" | "shake" | "phone" | "catch" | "reach" | "look" (nothing = she stands or walks). Emotes: `ctx.space.moon.wave` (S), asked by `party/emotes.js`.
6. `groundSteps({ tier, small: true })` = the same place, very light (≤ 12 draws / 8 k triangles, no maps of its own if possible), for the screen in Times Square.

## 4. Who owns what
| part | branch, folder | files |
|---|---|---|
| master | `ci/moon` | `moon/{index,all,moon-data}.js`, the joints in `space/index.js`, `orbit/index.js`, `ways/index.js`; docs, whatsnew, landing; tests `moonplayer`, `moonwhole` |
| **F** the flight | `ci/moon-f`, `/home/user/space-b` | `moon/far*.js`, `3d/assets/space/moon-far*`, `scripts/space/moon-far*.js`, tests `moonflight`, `moonnet` |
| **G** the ground | `ci/moon-g`, `/home/user/space-a` | `moon/ground*.js`, `3d/assets/space/moon-ground*`, `scripts/space/moon-ground*.js`, tests `moonground`, `moonprints` |
| **S** one moon for everybody | `ci/moon-s`, `/home/user/space-d` | `moon/shared*.js`, `server/moon.mjs`, `server/test-moon.mjs` + its rows in `server/{world.mjs,mp-worker.js,local-relay.js}`, one small row in `multiplayer/index.js`; tests `moontwo`, `moonshared` |
| **T** the town watches | `ci/moon-t`, `/home/user/space-e` | `moon/live*.js`; rows in `timessq/` only through its hooks (needs one → ask the master); test `moonlive` |
| **W** why, what, who | `ci/moon-w`, `/home/user/space-c` | `moon/there*.js`, `moon/ways.js`, `moon/after.js`, tests `moonthere`, `moonways`, `moonback`; its rows (additive, listed in the report): `scripts/money-benchmark.mjs`, `estate/map.js`, `space/after/{sound,friends}.js` for what only they can do, `site/` only through its hooks |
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
- **Friends** fly on the same second as today, each their own flight. Who else is on the ground, friend or stranger, is section 10 (S).
- **🔖 A refresh.** (`features/pickup` is on main since 2026-12-27 and in `ci/moon`. As it really is: the mark is stamped every 3 s and at `pagehide`, on the ride too as long as an `about` entry's `now()` is true and there was a mark before; the FIRST entry whose `now()` is true wins, so the moon registers before `ways/index.js › on("boot")` does; after a reload `line()` and `at()` are asked on the title, `at()` = null → the last mark; then `pickup:back { town, big: "moon", car }`, with her standing there on foot, state `footRun`, foot's own line said; a second refresh within 120 s → home; a mark older than 3 h → home; the seat stays hers in both.) While she's on the flight or the ground, `S.moon.now = { way, role, at, did, t }` (small, saved as things happen, not every frame) says so. `ctx.pickup` (when it's there: `if (ctx.pickup)`) gets `about("moon", { now, line, at })`, registered so that the moon wins over `about("space")` while it's true; PLAY says "Back to the moon." and she wakes up up there, where she stood, with her prints, her flag, her basket as it was. How: `pickup:back { big: "moon" }` → `ctx.space.moon.back()`,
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

## 10. One moon for everybody (S)
The owner, 2026-12-27: "One moon for everybody, I feel like, should have been the default, no? Like, what if 2 people end up on the moon? Like, everyone should share the same moon." So there is ONE moon, as there is one Midwood. The ground is the same for everybody (`GROUND`'s seed is a constant: a hill, a crater, a boulder stand where they stand).
- **Who is up there now** is there on every screen: friend or stranger, in the suit, with her colors, her name as in a town, walking, jumping, sitting at a picnic. All of them in one place room of the relay (a fixed zone, as `together/rooms.js › ZONED` does for the camp: `me.w = ["moon", …]` → `WTMOON`; a full room splits by itself). **That works with the relay as it is.** Playing solo, or online switched off: she's alone up there, and nobody sees her.
  Two who land at the same second don't stand in each other: everybody's own Kneidel is drawn only for its owner at `SPOT.pod`; others' ships stand on a ring of landing places round it (by player, the same on every screen), and she climbs down at her own.
  Wave, dance and the emote wheel work as on a street. Nobody can push, take, trap, undo or block. The picnic: whoever sits down at a friend's or a stranger's cloth gets a piece too.
- **What stays**, so a moon with nobody else on it still isn't empty: everybody's flag and the prints around it. The flag is picked, never typed (a few cloths, a few edges), its name is the player's username, already filtered. The first player ever to land has a small sign, for good. One row an account (flag, place, ≤ 300 bytes of prints, when), no history, nothing about a person beyond id + username; gone with the account; blocked players' things aren't shown.
  Needs a small addition to the relay: `server/moon.mjs` in the way of `server/plaques.mjs` (`/moon/config · list · put`; the Free plan: one GET a visit, one PUT a trip; clamps, rate limits; `WORLD.moon: 0`). Written and tested here, **never deployed by us**: a hand-over for the coordinator. Without it: her own flag, her friends' (from their update), and whoever is there now.
  Shown: hers, her friends', the first ever, then the nearest and newest, as many as the tier has room for (LOW 16, MEDIUM 40, HIGH 90; one instanced draw a cloth). The sun bleaches them with the years: old ones go pale, none is thrown out for being old while there's room.
- Hers is always hers: what comes from others is checked when read, drawn, and never saved over anything of hers.

## 11. The town watches (T)
The owner, the same day: "I also like the whole town watches feature." While somebody walks on the moon, the biggest screens of Times Square show it, live, on every phone that is there: the gray ground, the black sky, the small figure in the suit, a name, LIVE. The crowd stops and looks up, cabs slow down, somebody sells moon kugel off a cart, somebody is sure it's fake ("That's Hoboken.").
- **How:** nobody sends a picture. A phone in the square listens to the moon's room (`moon/shared-net.js › listen()` → `{ walkers(), close() }`, S's, never `shared.js` or `all.js`: those bring the whole moon; a listen-only join, `multiplayer/place.js › Sub`; only while she stands in the bow-tie, one join a visit) and draws it itself, small and seldom (`timessq/live.js` is the model: 448 × 208, 7 / 12 / 20 a second) on `groundSteps({ small: true })`, with the camera on a slow rail. Several up there → it cuts between them every ~12 s. Nobody → the ads, as always. Shabbos and Yom Tov: nothing, as always.
- **Alone it works too:** the first time she comes to the square after her own trip, the screens show HER: her own walk, told from what she did (a short record in her save, ≤ 1.2 KB), "EARLIER". People turn round and see that it's her. Once a trip, not a loop.
- **Up there she knows:** Ima, on the phone, three seconds late: "I'm at the store window! Everybody's looking! Stand up straight!" She waves; down there they wave back. A shop window in Midwood has it too if it's cheap.
- Costs in the square ≤ 6 draws more and ≤ 2 ms a frame on average; freed when she leaves; the star on the plaza and `adspend` go on as they are (take the screens through `ctx.timessq.show / release`).

## 12. The moon town (next, after the landing)
The owner, 2026-12-27, of the six ideas offered: "I like 2 and 6 btw." 2 = "Build a moon town together. Every visitor carries up one thing: a chair, a lamp, a samovar. Over the weeks it becomes a real little place that all players made." Plan only: built once the moon itself is live, not before, and in its own files (`moon/town*.js`).
- **One trip, one thing.** Before she goes, somebody at the site asks what she's bringing ("You don't come to a house with empty hands. It's a moon. Same thing."). She picks from about twenty: a folding chair, a lamp, a samovar, a plastic-covered sofa, a hat stand, a stroller, a mailbox, a street sign, a potted plant under a pickle jar, a card table, a radiator… It costs what it costs in a shop, nothing comes back (golden rule 5). With nothing in her hands she goes too: Mrs. Besen gives her a broom or a bucket to leave there.
- **It rides along and she sets it down herself:** out of the ship with it in her arms (light as a feather, slow to stop), a place for it lights up, she puts it down and turns it. Her thing keeps her username on a small tag.
- **It's a street, not a pile.** Places are made by a rule from one constant, as the hills are: a short street with a square, away from the picnic, the flags, the chicken and the ring of ships. A new thing gets the next free place from the server, so two never land in each other. Nobody can move, take or break anybody's thing.
- **It grows for everybody.** What the whole town has carried up so far decides what stands there besides the things: string lights, a bench, a second street, a gazebo, a sign with the count of who has been. Steps by the total, never back. An empty moon has a first lamp and a sign that says it's waiting.
- Things can be used: sit on the chairs, light the lamps, tea from the samovar (through a straw). Two who are there use them together.
- Bringing more is always more: every trip adds one of hers; past what a phone can draw, hers, her friends' and the newest are the ones in full, the rest are the far houses of the street (one instanced draw a kind). Budgets of section 8 hold with the town in them.
- Not: anything holy as a thing to bring, typed names or signs, coins for bringing.
- **Needs the relay** (one row a thing: whose, which of the twenty, which place, which way; no free text). Without it: her own things and her friends'.

## 13. A message in a jar (next, with the town)
The same words of the owner. 6 = "Leave a small thing on the moon for the next person who comes, and take the one you find."
- A pickle jar (LUFT'S PICKLES, as the chicken's). She puts in **one small thing and a note she TYPES herself**. The thing is picked from what's there (a button, a marble, a wrapped candy, a bus ticket, a moon stone, a slice of kugel that has seen better days).
- **The note is real words by a real person.** The owner, 2026-12-27, about the ready-made lines this plan had first: "Btw the leaving notes should be real things people type". So: a small paper and the keyboard, up to about 140 characters, her own words; a gray example in the empty field, never a list to pick from. On the paper in her handwriting, with her username under it.
- **Strangers read it, so it goes the way of all typed text here** (`server/plaques.mjs`, `petnames.mjs`, `apps.mjs`): an account with a username; the game's one word filter on the phone AND again on the server, on the whole text and not only word by word, with no links, addresses, phone numbers or handles ("come find me at …"); refused with the filter's friendly reason and her text still there to change, never quietly swapped. **TWO reports needed** (the owner, the same day: "Make it 2 reports needed"). A jar has one finder, so one note is read by one person and can't collect two: the reports count against whoever WROTE it. The first 🚩: whoever reported doesn't see that note any more (it leaves her own book), nothing else happens to the writer. The second, from a different account, about any note of the same writer within 14 days: all her notes that still wait on the moon are taken out (the jars and the things stay) and she can't put a note in until somebody has looked. Reporting accounts at least a day old, as for names. Blocked, either way = never gets her jar. Rate limits as everywhere; notes and reports are gone with the account.
- Dina's mode never sees any of it. `store/RESUBMIT_18PLUS.md` (user-generated content, "no chat") and the privacy page name the notes in the same landing. No jar is answered from inside the game: it is a note, not a chat.
- She finds one that somebody left, half in the dust with its lid shining. She opens it: the thing, the note, the username, a small 🚩. The thing goes home with her on a shelf; the note stays in a little book of jars. No coins, worth nothing, can't be sold.
- **Leave and take are separate:** she may take one without leaving one (somebody says something about it), and leave one when there is none to take. One jar goes to ONE finder. Her own never comes back to her, nor one of somebody she blocked or who blocked her.
- **The one who left it hears about it,** once, as a row in the phone: "KugelFan18 opened your jar on the moon."
- With nobody's jar there: one from somebody of the site, a few of them, told over the trips.
- **Needs the relay** (one row a jar until it is found, then one small notice until its owner has read it; capped, clamped, gone with the account). Without it: the site people's jars, and her friends'.
- The server part of 12 and 13 is written together with `server/moon.mjs`' rules and handed over in one note, so that the coordinator has it in one deploy. If `moon.mjs` is ready first, it goes first.

## 14. Who builds the town and the jars (2026-12-27, after the landing b3b356eb1)
Two parts, each in its own files, each behind its own switch in `moon-data.js` (`TOWN = { on }`, `JARS = { on }`: `?moontown=1`, `?moonjars=1` until they land; the master flips them). The trip that is live stays exactly as it is with both off, and nothing of it gets slower or fuller with both on.
- **N, the town (§12):** branch `ci/moon-w` (worktree space-c). Client `moon/town*.js`, server `server/moontown.mjs` + its tests. Owns the street's place: picked from `ground` so that it is away from the picnic, the flags, the chicken, the potato and the ring of ships; writes the place into `moon-data.js › SPOT.town` first, so J can keep off it.
- **J, the jars (§13):** branch `ci/moon-s` (worktree space-d). Client `moon/jar*.js`, server `server/moonjars.mjs` + its tests, the lines for `store/RESUBMIT_18PLUS.md` and the privacy page.
- **The relay for both:** routes `/moon/town/*` and `/moon/jar/*`, hung into `server/moon.mjs` by one line each; own flags `WORLD.moontown: 0`, `WORLD.moonjars: 0`, asked by nobody while they are 0; the local relay runs them for the tests. ONE hand-over for everything of the moon: `ci-moon-s.md` › Hand-over gets a part for each. Never deployed from here.
- **Typed words never travel from phone to phone.** Not in a room's notes, not in the presence row: only through the relay, which filters them again, keeps who wrote them and answers the reports. So with the flag at 0 nobody sees a stranger's or a friend's note, only the site people's jars; the place to write says so in the game's voice, or isn't there.
- **Reports, the owner's word: "Make it 2 reports needed."** The first one takes the note away for whoever reported it, at once. The second, from a different account within 14 days, takes away everything that writer has waiting and lets them write no more notes until somebody has looked (say in the hand-over how one looks and how one lets them write again). Nobody can count twice; the writer isn't told who.
- Shared files (`there.js`, `shared.js`, `ways.js`, `all.js`, `ground*.js`, `moon.mjs`): one hook line each, said in the report. Budgets of section 8 with both of them on: together ≤ 6 draws / 4 k on LOW, 10 / 10 k MEDIUM, 14 / 20 k HIGH on top of what is there, and the worst view still inside.
- A refresh up there (pickup) brings back what she carried and what she had begun to write. `?moon=0` and an old page know nothing of either.

## State
2026-12-27: plan, contracts, skeleton; switch OFF. The same day: one moon for everybody (section 10) and the town watches (section 11) are part of it from the start, the owner's word. Of the six ideas offered later that day the owner picked the moon town and the message in a jar (sections 12 and 13): planned, not begun, built after the landing.

The same day: LIVE since b3b356eb1 (checked on lulu.boats: she stands on the moon there, no page errors). All five parts are in and the switch is ON. The one thing that waits for somebody else is the relay (`ci-moon-s.md` › Hand-over). Known and left: a weak phone held upright draws 36 at lunch (plan 35), 40 while she climbs back in; MEDIUM about 98 k triangles there (plan 90 k); nothing was tried on a real phone.
