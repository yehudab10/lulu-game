# ci/space-c: the ways in (`features/space/ways/`)

Built: **the job, end to end**. Next, in order: rich · powerful · crooked · friends' offers (their numbers and sums are in `ways-data.js` / `rules.js`, tested; no scene yet).

## Files
`index.js` the service `ctx.space.ways`, `board()`, the hooks · `job.js` the careers row, the shift, moving up, the screw · `floor.js` rank 1 (floor, window, cow) · `ground.js` rank 2 (hoses, checklist, count) · `training.js` rank 3 (chair, soup, wall, suit; `overalls()`, `dress()` = the long suit on her own skinned body) · `stage.js` one played scene (`play()`), the hand, the lens, the people of a scene, sounds · `folk.js` who stands about · `props.js` things · `ways-data.js` numbers · `ways-lines.js` words · `rules.js` sums (pure).

## The job
Talk to Mrs. Besen by the hangar → "Ask about a job". A shift = three pieces of work; she walks to each (a light, one line on the screen), the person asks, she does it, the person says how it was. careers pays by okay / well.
Sweeper → Ground crew (three good floors; the screw in Faivish's hand is worth two) → Trainee (three good days) → Crew (all four of the coach's things) → Captain (three good flights). No number is said, a person says what's missing. Crew's and Captain's shift is one flight: `ride.go({ way: "job", role: "crew", job: "antenna" })`, its `job.grade` is the shift's grade; null = nothing paid.
The screw: from her second floor on. Give it, keep it, or sell it to Getsh once (60).

## Hooks: `space:way { id, step, … }`
| step | when | now |
|---|---|---|
| `hired` | Mrs. Besen takes her (id `job`) | fires |
| `promoted` `{ rank }` | a person says so | fires |
| `invited` `{ friend, seat }` | a friend from `ways.near()` goes up with her or into mission control | fires from `board()`; `near` is D's to set |
| `seat` `{ role }` · `caught` `{ charge }` · `aboard` · `launch` | bought or given a seat · seen through · sneaked in · her own launch | names fixed in `STEPS`; they fire when those ways are built |
Finer: `quit`, `fired`, `flew`, `back`, `stayed`, `flown { grade }`, each piece of work by its name `{ grade }`; id `screw`: `found / faivish / kept / sold`.

## For the others
- **A**: your people call `ways.talk(id, at)` (hello + what they have) or `ways.offers(at, id)`; at = gate, control, hangar, zev, tower. `site.person(id)` → the figure you have standing: the scenes hide it while their own copy plays, dialogs frame it, and my stand-ins stay away. Coach Springer + Yitta (6, 26) and Getsh by the fence (−14, 126) are mine. Where scenes stand: `ways-data.js › PLACES`; keep about 4 m round each clear.
- **B**: `dress(person)` in `training.js` puts the long suit on a person and returns its undoing: take it if you like it.
- **D**: `ways.near = () => [{ id, name }]`, `ways.seats()`, `ways.add(fn)`, `ways.ticket`.

## Money
Benchmark clean. Five ranks inside every other career's range a minute. The crooked numbers follow golden rule 5 › "Work played WELL pays" (the careful one a little ahead); see `spacemoney`'s printed table. One number moves them all: `PARCEL.pay`.

## Look and test
`scripts/testslot.sh node scripts/space/ways.js <out> sweep@3,12 wall@6 [up|flat] [strip] [low|high] [q=0.9]` one scene, played by a pair of hands · `scripts/space/job.js <out> [up]` the first shift with its talks and walking · tests `spacejobs`, `spacemoney`.

## Weight (one scene's own things, people not counted; the whole frame on the bare highway, people in it)
floor 11 draws / 19k triangles · window 6 / 8k · cow 14 / 10k · hoses 13 / 11k · checklist 21–23 / 20k · count 19 / 7k · chair 14 / 14k · soup 14 / 17k · wall about 15 / 16k (was 51 draws: one a button) · suit 20 / 14k. Frame 36–53 draws, 22–81k triangles, the same on LOW, MEDIUM, HIGH. Nothing is left behind after a second round of all ten.
Slowest single step of a scene's own code: 0.2–26 ms, the first time only for the high ones (software drawing machine; no real phone measured, and no longest drawn frame).
