# ci/space-c: the ways in (`features/space/ways/`)

Built: **the job, rich, powerful, crooked**, and what friends need from here.

## Files
`index.js` the service `ctx.space.ways`, `board()`, the hooks · `job.js` the careers row, the shift, moving up, the screw · `floor.js` rank 1 (floor, window, cow) · `ground.js` rank 2 (hoses, checklist, count) · `training.js` rank 3 (chair, soup, wall, suit; `overalls()`, `dress()` = the long suit on her own skinned body) · `stage.js` one played scene (`play()`), the hand, the lens, the people of a scene, sounds · `folk.js` who stands about · `props.js` things · `ways-data.js` numbers · `ways-lines.js` words · `rules.js` sums (pure).

## The job
Talk to Mrs. Besen by the hangar → "Ask about a job". A shift = three pieces of work; she walks to each (a light, one line on the screen), the person asks, she does it, the person says how it was. careers pays by okay / well.
Sweeper → Ground crew (three good floors; the screw in Faivish's hand is worth two) → Trainee (three good days) → Crew (all four of the coach's things) → Captain (three good flights). No number is said, a person says what's missing. Crew's and Captain's shift is one flight: `ride.go({ way: "job", role: "crew", job: "antenna" })`, its `job.grade` is the shift's grade; null = nothing paid; up and down without the antenna = the short pay, and Mrs. Tzenner says why.
The screw: from her second floor on. Give it, keep it, or sell it to Getsh once (60).

## Rich (`rich.js` at the start of the game, `richplay.js` when she's on the site)
**A seat**: Reb Zev shows her four lovely things over a little table and watches her face. Every smile he sees raises the slate (120,000 up to 240,000): hold to keep it straight, puffed cheeks, breathe in between. A second seat starts lower. Then the seat is hers, once.
**Her own rocket** (650,000): she paints a little one with a brush and five pots, picks what stands on the nose, picks its name. Again later for 4,000. It costs 700 a day through highlife's THE BILLS (`ctx.highlife.addBill`), also when she's away; two weeks behind and it's grounded, and Reb Zev says so; paid, it's back. 9,000 of fuel a launch, paid once even if she stays. `ways.hull()` → `{ paint, nose, name }` or null.
**The couch**: there's one beside hers (`OWN.seats` 1). On her own rocket she says whose it is, the others get mission control.

## Powerful (`power.js`, `powerplay.js`)
Somebody asks when her standing is there (power's rungs; asked too early, a person says who they're waiting for). Every favor leaves one person sore, who has a line instead of hello until she puts it right.
| favor | who asks | she does | who minds | made up by |
|---|---|---|---|---|
| the bench's ribbon | Reb Zev | times the scissors, three ribbons | Mrs. Besen, it's her floor | sweeping up the confetti |
| the photo | Mrs. Tzenner | steps into the frame and poses; the Polaroid is a real picture of it; the "photo seat" leaves with her in it | Yitta, she was next | after the next flight home: a sticker from up there |
| the nephew's seat | Shaya | peels his tape slowly, rubs hers on | Shaya | after the next flight home: a spoon that was up there |

## Crooked (`crook.js` at the start of the game, `crookplay.js` on the site, words `crook-lines.js`)
Everything here is found or heard, never listed. Each trick is played by hand; how well it goes sets the odds that somebody looks twice (`rules.js › seen`), and so do faces that remember (heat, it cools by itself) and kugel up the sleeves (`rattles`). The verdict is said there and then, by the person standing there.
| trick | where | she does | fooled |
|---|---|---|---|
| the suit | a laundry cart on the grass | stretches along with the crew in a suit that says MOISH: ↑ ← → ↓ | Zanvil: "it was three last year" |
| the papers (45 at Getsh's, Mr. Presser made them, good once) | the gate | keeps a thumb on the silly lines while Zanvil reads | Zanvil loves a stamp |
| the soup crate | by the hangar | puts eleven jars out while Faivish's back is turned, till the scale says forty | Faivish; role `stow` |
| the call | Getsh's idea, behind the washing | the Library of Elbows, played on a lid, a glass, a fan and a duck | Yitta: a speech, a cake, a lovely afternoon. The seat is Lulu's; after the flight Yitta has the bill for the cake (180) and no hello till it's paid |
| things for Getsh | the fence, only without a ticket | stuffs kugel into a suit until she says enough; every one shows | paid when they've been up, less when his blanket is full |
**Seen through**: Zanvil or Faivish says what he saw, and runs after her with a list, sixty-one years old; she hops buckets and hoses. Caught: he stands a step away and has to breathe first, asks what to do with her, and then it's `ctx.law.arrest([charge], { onFoot })`. Away: `ctx.law.addWarrant([charge])` ("how do you SPELL it?"). Kugel in the suit is gone and a charge of its own. Court lines are added to law's lists at boot, the way robbery's and evil's are.

## Hooks: `space:way { id, step, … }`
| step | when | now |
|---|---|---|
| `hired` | Mrs. Besen takes her (id `job`) | fires |
| `promoted` `{ rank }` | a person says so | fires |
| `invited` `{ friend, seat }` | a friend from `ways.near()` goes up with her or into mission control | fires from `board()`; `near` is D's to set |
| `seat` `{ role }` · `launch` | bought or given a seat · her own launch | fire |
| `caught` `{ charge, trick, who }` · `away` · `aboard` `{ trick, n }` (id `crooked`) | seen through · and got away · nobody looked twice | fire |
| `sewn` · `sold` `{ n, pay }` (id `parcels`) · `seat` / `even` (id `call`) | kugel for Getsh · the Library of Elbows, and its bill paid | fire |
| `bought` · `painted` · `late` · `even` (id `own`) | her rocket is hers · new paint · two weeks behind · paid again | fire: **the site should repaint the rocket** |
| `asked` · `cut` · `minds { who }` · `even { who }` | favors, and who is sore or not any more | fire |
Finer: `quit`, `fired`, `flew`, `back`, `stayed`, `flown { grade }`, each piece of work by its name `{ grade }`; id `screw`: `found / faivish / kept / sold`.

## For the others
- **Foot's goal** ("Find a car") is hidden the ride's way, by a class on the page: `space-way` while a scene plays, `space-errand` while a way is going on (a talk, the walk to a job, a shift, a trick). Ride: `sp-ride`. Same rule for all: `.foot-goal { display: none }`.
- **A**: your people call `ways.talk(id, at)` (hello + what they have) or `ways.offers(at, id)`; at = gate, control, hangar, zev, tower. `site.person(id)` → the figure you have standing: the scenes hide it while their own copy plays, dialogs frame it, and my stand-ins stay away. Coach Springer + Yitta (6, 26) and Getsh by the fence (−14, 126) are mine. Where scenes stand: `ways-data.js › PLACES`; keep about 4 m round each clear.
- **B**: `dress(person)` in `training.js` puts the long suit on a person and returns its undoing: take it if you like it.
- **D**: `ways.near = () => [{ id, name }]`, `ways.seats()`, `ways.add(fn)`, `ways.ticket` (an owner and a captain count as having a seat, so they can ask a friend along; an owner can also go up from the tower).

## Money
Benchmark clean. Five ranks inside every other career's range a minute. The crooked numbers follow golden rule 5 › "Work played WELL pays" (the careful one a little ahead); see `spacemoney`'s printed table. One number moves them all: `PARCEL.pay`.

## Look and test
`spacecrook` plays the crooked roads whole (real ride, arrest, cell, court, page reloads; ten minutes; `CROOK_ONLY=soup,suit,kugel,call`, `SPACE_TIER=low|medium`); `spaceways` the tricks alone, `spacehands` real fingers. Her name goes on the wanted list the moment she's seen through, so shutting the game is no way out of the run.
`scripts/testslot.sh node scripts/space/ways.js <out> sweep@3,12 wall@6 [up|flat] [strip] [low|high] [q=0.9]` one scene, played by a pair of hands · `scripts/space/job.js <out> [up]` the first shift with its talks and walking · `scripts/space/crew.js <out> [none]` the crew's day on the real ride · tests `spacejobs`, `spaceways`, `spacehands` (real finger, controller, keys), `spacemoney`.

## Weight
Crooked, whole frame, MEDIUM, upright: papers 40 draws / 77k triangles · suit 49 / 88k · crate 43–47 / 76k · call 44 / 88k · kugel 39–53 / 75–83k · run 43–46 / 76–78k. 1280×720: 43–81 / 78–119k. 844×390: 45–79 / 87–122k (suit 60 / 116k). LOW, upright: suit 49 / 79k · papers 36 / 57k · crate 43 / 65k · call 40 / 65k · kugel 50 / 61k · run 44 / 64k.
One scene's own things, people not counted: floor 11 draws / 19k triangles · window 6 / 8k · cow 14 / 10k · hoses 13 / 11k · checklist 21–23 / 20k · count 19 / 7k · chair 14 / 14k · soup 14 / 17k · wall about 15 / 16k · suit 20 / 14k.
The whole frame during a scene, site and people in it: MEDIUM 39–55 draws, 82–121k triangles; LOW 40–49 / 66–88k; HIGH 39–55 / 96–131k. The yard with nobody working: LOW 50 / 82k, MEDIUM 52 / 107k, HIGH 69 / 157k. Looking from the yard toward mission control and the road: 202–229 draws, of which about 160 are the highway's chunks that were there before and about 14 all of SCHLEP-X (`yard.js` prints who draws).
Software drawing machine; no real phone measured, no longest drawn frame.
