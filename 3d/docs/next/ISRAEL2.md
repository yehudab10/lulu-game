# ISRAEL, THE SECOND ROUND — the shared plan (coordinator, 2026-12-24)

The owner, 2026-12-24: "I want to send out 2 or 3 agents to look into Israel and to see what they could add, with all our
rules, obviously, about immersion and stuff. I want to hear some ideas, and I'll give you the green light for the ones that I
like best." Then, about the list below: **"Tbh I like 6-17. And yes money is allowed to be made there."**

So: build 6–17. **Not chosen, do not build:** a cousin as a guide, the lost-tourist story, the basket on a rope, Thursday
cholent at Ruchie's, guests who come for Shabbos and stay. The first round's plan is `ISRAEL.md`; this file wins where they differ.

## What the owner's word changed
- **Money may be earned in Israel** (it replaces "Israel stays a trip, not a farm", `ci-purpose.md` decision 7). Golden rule 5
  still holds: played by hand, careful play ahead, careless about even, greedy loses; nothing free, nothing unattended,
  proven by a sim (`scripts/money-benchmark.mjs`). Aim: a good hour there is worth about a good hour at home, not more.
- **One police station and one judge in Israel** (number 10; it replaces "arrested → home on the next flight, no second court
  system"). The flight home stays as the LAST resort for somebody who keeps at it.

## What a scout saw, playing it (2026-12-24)
Best: the look, the writing, the shuk, What There Is, the sem, the beach. Weak: 0 shop doors open in either city (Midwood has
166 working fronts); Agrippas, Frishman, Allenby and HaNevi'im are empty; Tel Aviv has little to do; city to city is a black
card; being abroad counts as "busy" (`abroad/region.js`), so no walk-ups, regulars or street scenes. The shuk's hours, the
sem's hours, a wrong job card and buttons at car-less crossings are being fixed by the coordinator (`ctx.il.ilHour` will
follow the game's sky; Shabbos stays on the real calendar): don't fix those.

## The twelve, and who builds them
| Branch | Builds | Roadmap row |
|---|---|---|
| `ci/il-office` | 6 Window 4 (the government office), 7 I know a guy | 107 |
| `ci/il-trouble` | 10 the station and the judge, 9 the beach chair boss | 108 |
| `ci/il-street` | 8 the falafel war, 16 real shops behind the painted doors, 17 one flake | 109 |
| `ci/il-road` | 13 the sherut you really ride, 14 the desert rest stop, 15 the worst rental car in Israel + the road south | 110 |
| `ci/il-sea` | 12 the Dead Sea, 11 an apartment on paper | 111 |

- **6 WINDOW 4.** City Hall on Yaffo gets a door. No numbers inside, only "who's last?": she remembers whom she's behind, holds
  her place, spots the man who "only has a question". Window 2 needs Window 4's stamp, Window 4 needs Window 2's. Geula has the
  stamp and a glass of tea. Waiting is always PLAYED (never a timer to sit out). The crooked way: a homemade stamp; Geula knows her own
  stamp's scratch. "You're missing the form that says you're not missing a form." (Midwood already has "stuck on 37": no number machine.)
- **7 I KNOW A GUY.** Favors are Israel's second currency: held by people, told by people, never a number on the screen. Carry
  Zvika's table up three floors and his nephew at Window 4 looks up. Each favor opens one door, once; then THEY call, at the
  worst moment. Using one guy twice, naming a guy who isn't speaking to this guy, or name-dropping somebody she never met goes
  wrong. Favors never turn into coins. "I'm not the guy. I'm the guy who has the guy."
- **8 THE FALAFEL WAR.** FALAFEL SHMALAFEL and THE OTHER FALAFEL on Yaffo belong to two brothers who haven't spoken since one
  said "more salt". Work for one (catch the balls, build the order, shout louder), spy for both, swap signs at night, make
  peace, take over, or open a third stand. Both find out: banned from falafel citywide.
- **9 THE BEACH CHAIR BOSS.** The Tel Aviv beach is free, so she ropes off sand and sells "Row A". More rows, more money, more
  complaints. The inspector's whistle: twenty seconds to make it look like a family birthday. A rival with towels on every
  chair; the lifeguard on the megaphone: "THE PINK GIRL DOES NOT OWN THE SEA!"
- **10 THE STATION AND THE JUDGE.** Sergeant Mizrahi brings her in: tea, sunflower seeds and why she isn't calling her mother.
  Ways out, each played: argue before one judge who argues back, scrub crates in the shuk, somebody vouches for her (and is then the
  punishment), slip out during the shift's birthday cake. One room, one judge. "You have the right to remain silent. Nobody here
  has ever used it."
- **11 AN APARTMENT ON PAPER.** Tel Aviv only. She buys a flat that is a poster, pays floor by floor; Kobi the contractor says
  "after the holidays". Visit the hole, push him, sell the paper early, or wait and move in; then the building's committee makes
  her chairwoman. Real risk, not free profit. The crooked extra floor can come down.
- **12 THE DEAD SEA (Ein Kvetch, an invented beach on the southern shore).** She can't sink: she bobs, rolls and rights herself.
  One splash and it's a blind walk to the shower with six strangers directing her. Mud: she dries stiff and walks like a statue
  until she rinses. "Shower's on the left. Your OTHER left!"
- **13 THE SHERUT.** Leaves when it's full, so she finds the tenth passenger. Fares go hand to hand and the right change goes
  back. Six people argue about her life; she picks a side, dozes, or gets off at the rest stop. A nap is always one press away.
- **14 KILOMETER 101.** A desert gas station whose food shames every restaurant: twenty salads she didn't order, chocolate milk
  people drive hours for, a camel outside who watches her eat (petted, never ridden or hurt).
- **15 THE WORST RENTAL CAR IN ISRAEL.** Shuki photographs 41 scratches. Then a real road south with Israeli drivers: honks
  before the light is green, somebody reversing down the shoulder because he missed his exit, camels crossing. At the desk
  Shuki finds scratch 42. Its own far-off stretch (like Manhattan is its own place), not the American highway.
- **16 REAL SHOPS.** A few painted doors in each city open, each with one person and one thing to DO (the hummus man judges how she
  wipes the plate; a café where she buys a coffee an hour or loses the socket). Few and good. Fill the empty side streets first.
- **17 ONE FLAKE.** Israel gets its own weather, and on a rare day it snows in Jerusalem: one flake and the city stops. The tram
  halts, plastic bags on shoes, grown men build a tiny snowman on a car roof. Rare, light on weak phones, the same for friends together.

## How they plug into each other (each works alone; ask the other through an optional call, `ctx.x?.y?.()`)
- `ctx.misrad` (il-office; **in, tested**): `has(paper)` → bool (a homemade one counts, until somebody looks), `want(paper, who)` = somebody
  tells her where to go (Ruchie texts once, the office is on her Map, the paper is on Window 4's list). Papers: `"stand"` (a food
  stand), `"beach"` (a row of chairs), `"building"` (a flat, an extra floor). `papers.kind(paper)` → `"real" | "homemade" | null`.
  **New: `check(paper)` → `{ ok, kind, line }`** = somebody official LOOKS at it: `line` is what they say; a homemade one may be found
  out (it is torn up there and then, and wears a little every time). Also `papers.tear(paper, why)`, `papers.name(paper)`. Events `misrad:paper { paper, kind }`,
  `misrad:torn { paper, kind, why }`. With the feature off (`ctx.misrad?.on` false) nobody should ask for a paper at all.
- `ctx.guys` (il-office; **in, tested**): `add({ id, name, does: [doors], asks, feuds?, owesLine?, … })` for a person who can owe her one (`asks` = what he
  says when HE calls), `owe(id)` = she just did something for him (→ `{ how, line }`), `owes(id)`, `use(id, door)` →
  `{ ok, line, why }`. Doors others may offer: `"judge"`, `"inspector"`, `"contractor"`, `"rental"`, `"window"`.
  **New and easiest: `await ctx.guys?.drop?.(door, { name, emoji, color, person })`** at your person: it asks her whose name she says
  (the ones she met, and one she never did) and speaks the answer; `null` = she said nothing, `.ok` = open your door. Say
  `ctx.guys.met(id)` when she has really talked to somebody. After a favor is used he calls; `ctx.guys.owe(id)` (she did it) makes them
  even, `letDown(id)` = he isn't speaking to her. Your own person's payback is yours to build: listen for `guys:answer { id, what: "coming" }`.
- `ctx.iltrouble` (il-trouble): `caught({ what, where, who, cost })` = the station takes over. Until it is on main everybody uses
  `ctx.abroad.deport` through this one check: `(ctx.iltrouble?.caught || ctx.abroad.deport)`. (ci/il-trouble: built. Optional extras `kind`, `back`; a plain
  string works; `ctx.abroad.trouble({ … })` is that same check in one call; what it takes + what comes back: `ci-il-trouble.md`.)
- `ctx.sherut` (il-road): `stop({ id, name, at })` adds a place to the ride; `go(to)`. `ctx.abroad.intercity(to)` stays as the way in.
  A new place (12, 14) registers with `ctx.abroad.addDestination` too, so it can be reached before the sherut lands.
- `ctx.region.weather()` (il-street): Israel's own weather; nobody else touches `features/atmos` or `seasons`.
- Earned coins go through the game's one wallet and into the benchmark with a line of their own.
- The world of BIG shared files (`town/towns/jerusalem.js`, `telaviv.js`, `abroad/index.js`, `abroad/data.js`): small marked blocks only. New code lives in
  each feature's own folder. A lot is claimed in AGENTS.md › Town lots BEFORE building on it.

## Lines that hold (besides AGENTS.md's golden rules)
- Everything happens in the world: a person, a place, a line. No menu of modes, no new pop-ups.
- Nothing holy is a prop, a gag, a reward or a hiding place; the Kotel, its plaza and every shul stay out of all twelve.
- No borders, no conflict, no terrorism, no real-world politics, no real people, parody brands only. No map of the country is ever drawn;
  invented place names on the road; protektzia never touches the army, an election or a real party.
- Soldiers are friendly teenagers without weapons; they never arrest, never fight and are never targets.
- Jokes by insiders, never at Jews (no greed jokes) and never at anybody else. A desert host is the wise one, never the joke.
- Modest always: a full swim dress in and out of the water, no lens from below. No child in a crime. No animal hurt or ridden.
- Closed on Shabbos and Yom Tov by Israel's clock (`ctx.il.shabbosIL`), and she is never stranded: a bed is within reach.
- No betting of any kind. Dina's mode gets nothing. A phone on LOW holds its frame rate (count draws and triangles before and after).
