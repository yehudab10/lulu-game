# ci/limits — limits that come from the world, not a counter (roadmap 76, golden rule 14 › No hard limits either)


> **✅ DONE (ci/benchmark, 2026-12-21): `scripts/money-benchmark.mjs` + its rules test `moneybench` — see AGENTS.md §4. The spec it was built from:**
> Pure Node, importable + printable, importing the REAL data / rules modules (no copied numbers). Coins per PLAYED hour, with
> the minutes each takes, for: earn (a lazy / decent / excellent honest hour — hour 1 has the first-job bonus 100, Ima's list,
> full-pay shifts; hours 2–4 ride `earn/data.js › SLOPE` — and a grinder's day), careers by rank (`careers/rules.js › payroll /
> capPay / roleMult`, bands in `careers/roles/*.js`), real estate by houses (`realestate/data.js › netShare`), the route
> (reuse `scripts/route-sim.mjs`), trade (traderules' sim), the farm, a player shop's keen hour (`playershops/data.js ›
> ORDERS`, `slope`), safes / heist / crime's best hour with their risk (`homes/safes-data.js › takeOf`, `heist/data.js ›
> thinOf`, `crime/data.js › dayCurve`) — each with the capital it needs and the hours to the 85,000 / 340,000 / 900,000 /
> 2,200,000 homes on Gelt Street (`features/highlife/residences.js`). Plus a tiny rules test (scripts/tests3d, pure) that FAILS
> if a LAZY line of any earner out-earns a DECENT line of earn. Also print the PART 3 before/after table from the sims with
> `SLOPE.keep` as a parameter so another `keep` can be compared in one run (SLOPE {keep, floor} is THE one knob; the floor
> test — ≤ 250 a played hour at the fastest pace — guards rule 5). Builder of ci/limits ran out of budget before this.
The owner, 2026-12-21: "I'm personally not a huge fan of limits for the stock market or anywhere in the game really.
Remember it's supposed to be world limited naturally rather than hard limits." This file is THE AUDIT (every hard cap a
player can run into) and the build log. Paths are under `3d/js/features/`. Sister audit: `ci-freedom.md` (invisible
GATES, done) — its KEPT / OWNER rows are not redone here.

**Verdicts:** CONVERT = replace with a world mechanic (supply, price, shrinking returns, her state, people's patience,
risk) with the feature's rule-5 sim still green · SAY IT = already the world, but silent or reads as a rule → one plain
line from a person · KEEP = technical / other real players / calm budget / Dina / 18+ / App Store / a consequence she
earned / already said by the world · OWNER = his call (recommendation first) · NOT MINE = a feature in flight (asked by
message) or not ours.

**Counts (2026-12-21):** (DONE: 1–15, 17–19 + the NOT MINE → MINE rows in landing 5; 16 KEPT) · CONVERT 19 · SAY IT 6 · KEEP 52 · OWNER 7 · NOT MINE 8.

## CONVERT — sorted by how often a real player meets it

| # | Where | The cap today | What she sees | Protects | The world instead | Status |
|---|---|---|---|---|---|---|
| 1 | careers/data.js:17 `CAREER_DAY` 500 (rules.js `capPay`, engine.js `payCareer`; farm sales, envelopes, graft inside it) | all career pay ≤ 500 a real day, then 0 | "The payroll office closed for the day. Come back tomorrow for more pay." | rule 5 | OVERTIME PAYS THIN: the first 500 of a day's work pays in full; past it each coin of work is worth less (×e^(−over/100)) — the payroll office pays out of what's left in the drawer. A whole day of grinding tops out near 600 (each extra shift ≈ a third of the last). Said by the payroll line on the clock-out. | **DONE (landing 1)** |
| 2 | careers/data.js:19 `PER_ROLE_DAY` 2 (rules.js:169) | 2 shifts a role a real day | "That's two shifts today. Come back tomorrow." | rule 5 | THE SLOW CALLS: a third shift is allowed; the boss says only the slow calls are left — it pays half, a fourth a quarter (on top of #1). The candidate's petition rounds + the mayor's office hours keep 2 (the shared ballot: other players). | **DONE (landing 1)** |
| 3 | earn/data.js:60 `SHIFT` 3 a day, 1 a place | the HELP WANTED board says covered | "We're covered today, sweetheart…" / "Try another place." | rule 5 | Each place needs fewer hands after the first: a second shift at the same place pays half (the boss: "I can use you in the back. It's half, though"); past 3 a day the slow hours (½ each). | **DONE (landing 1)** |
| 4 | earn/data.js:113 `TOWN_RIDE` 6 | wavers stop appearing | silence | rule 5 | People still wave; past 6 each ride pays ½ (short hops). | **DONE (landing 1)** |
| 5 | earn/data.js:110 `DELIVERY` 4 | Feldman's job stops | silence | rule 5 | Past 4 Feldman has only the small boxes: ½ each ("· one of Feldman's small boxes"). | **DONE (landing 1)** |
| 6 | earn/data.js:118–130 `LOST` 3 · `CREW` 3 · `PHOTO` 2 · `FAMILY` 2 | stop appearing | silence | rule 5 | Lost + crew never stop: past 3 each pays ½ (the foreman: "You again? I already tipped you. Here's lunch money." · "A small thank-you — the whole town's been losing things today."). Photo (the paper's list of places) + family asks (each ask once) are supply already → KEEP. | **DONE (landing 1)** |
| 7 | homes/visits.js:26–35 per-job caps + 120 a day | toast "No coins for that one today — just the warm fuzzies." | a rule | rule 5 | Neighbours' patience: the same job again pays less ("you again? here's a little something"). | **DONE (landing 2)** — full to 120, then small change (tail 40); a type past its cap ½ each; "They're out of small change today — a rugelach and a big thank-you instead." |
| 8 | playershops/data.js:174–200 orders ≤ 450 profit a day · 3 standing · 2 special · catering 1 a venue | offers stop; pay trimmed silently | silence | rule 5 | Demand: each order of the day pays a thinner margin; the caterer "has a guy" after one. (The relay's 750 / 400 / 8 stay: other players.) | **DONE (landing 3)** — standing / special keep coming; past capOf ½ the margin each ("It's late in the day — they haggle"); all profit past 450 × e^(−over/150) (tends to 600); she always gets her goods' cost back. `purpose`'s imported shelf keeps its "shopped out" (a world line). |
| 9 | parking/refael.js:24 4 jobs a day | "(n LEFT TODAY)" label | a counter | rule 5 | Refael's lot runs out of cars; he says so. | **DONE (landing 2)** — the trade-ins keep coming, the tip halves ("I've paid for the good ones today"). |
| 10 | farm/data.js:91 egg stand ≤ 20 a day | "That's all the eggs I can move today…" | a cap | rule 5 | The price per egg drops as the block fills its fridges. | **DONE (landing 2)** — full price to 20, then 2 an egg ("Feivel takes those"); a week ≤ the eggs that existed. |
| 11 | crime/data.js:6–19 jaywalk 12 · park 16 · porch 12/4 · herring 8 · air 10 · tags 12 · cut/hush 8 · IA 20 | some say a line, others silence | mixed | rule 5 | Shrinking returns + growing heat (a cop notices a regular); the silent ones get their line. | **DONE (landing 3)** — `crime/data.js › dayCurve`: every kind full to its cap, then each coin × e^(−over / (cap/3)) — a day of one kind < cap × 4/3; jaywalk's silent line → "(the crowd stopped cheering a while ago)". The gates that are already a person's line stay (the cart kids, monte, the watch guy, air "THIS MORNING"). |
| 12 | cameos/crash.js:461 Hillel once a day | "Two claims in a day and the fraud desk calls ME." | a rule said by a person | rule 5 | A second claim is allowed and the fraud desk's odds grow (a clawback + INSURANCE FRAUD). | **DONE (landing 2)** — a 2nd claim: the fraud desk flags it 50 % (+25 % each more, ≤ 90 %): flagged = today's payouts back + 60. EV of a 2nd claim < 0. |
| 13 | careers/data.js:62 `EXAM_TRIES_DAY` 1 | "You already tried today. Come back tomorrow." | a rule | pacing | A resit today pays the exam fee again (a price, not a lock). | **DONE (landing 2)** — the proctor stays late: a same-day resit for the exam's fee (≥ 20). |
| 14 | moves/common.js:147 combo coins ≤ 200 a day | silence | silence | rule 5 | Shrinking returns per combo of the day. | **DONE (landing 3)** — past 200 a day each combo coin × e^(−over/60); 40 more big combos add < 60 (test `sweeplogic`). |
| 15 | partners/index.js:31–33 dare 3 a day · flag / ring 2 a run | the toast loses its coins | silence | rule 5 | The pot shrinks with each one. | **DONE (landing 3)** — the pot halves past perDay / perRun (earn's `thin`), test `partners3`. |
| 16 | tamper/data.js:111 3 a day | "Third one today. We're WATCHING the boxes now." | already half-world | other / pacing | A 4th is possible; the odds of being seen climb. | **KEPT** — a city worker guarding the boxes IS the world (a person), and tamper touches what other players see → KEEP. |
| 17 | impound/data.js:22 3 break-in tries a day | "Bruno's onto me. Tomorrow." | a lock | pacing | More tries, worse odds + Bruno calls it in (like law's jail lock). | **DONE (landing 4)** — past 3 tries the panel isn't zip-tied: Bruno is WIDE awake (the extra-alert guard: a longer light, no sandwich) — "Bruno's onto me now. Wide awake. This is a bad idea… but it's MY car." (test `impoundfix`). |
| 18 | purpose/data.js:309 2 lost tours a day | the group stops appearing | silence | rule 5 | The guide has them now ("we're fine, we have a map now"); fewer groups. | **DONE (landing 4)** — lost groups keep turning up; past 2 a day the tip halves (earn's `thin`). |
| 19 | careers/graft.js:30 Mendel once a day · family.js:253 the Capo's offer 1 a day · sedan 2 a day | the row disappears | silence | rule 5 | Their heat curve already prices it; say it. | **DONE (landing 5)** — Mendel comes back ("Twice in one day, people TALK"), each repeat today × (1 + n) heat (a grinder keeps LESS: sim); the Capo's second job today = Aunt Frumie's warning + underworld heat 6 × n; the sedan's 2 a day KEPT (calm budget: it moves nothing). |

## SAY IT — already the world; give it a person's line

| Where | Today | Line |
|---|---|---|
| goodfor/data.js:12–18 | greyed "(done today)" rows | the nurse / the barista says it |
| family/avigail.js:191 bouquet once a day | silence | Avigail: "One bouquet a day, Bruck. I'm not a florist." |
| crime jaywalk / porch / herring / cut (silent ones) | silence | covered by #11 |
| earn firsts' day cap (index.js:35) | silence (pays another day) | see OWNER 1 |
| careers rank waits (data.js:24) | silence | see OWNER 3 |
| power/data.js:50 the captain's 2 a week | silence, normal law happens | **DONE (landing 5)**: odds ½, ¼… past two (he counts every strike he sees) + his sigh line |

## KEEP (with the reason)

- **Other real players / the relay:** playershops relay caps (750 a day owner, 400 a buyer, 8 a shop, 3 played days → the
  stranger's surcharge, 8 shops, per-town counts), careers FAIR heavyPerDay + one per target, vote TERM / FILE / SPEND,
  clothes' numbered pieces, accounts rename a month, pets rename a day, lanes 4 bowlers, heist "someone's already robbing
  this one", arcade jackpot show, realestate 14-day idle seizure (server), friends 30 / blocks 50, party 8.
- **Technical:** apps' phone-tier slots + Pip limits, phone inbox 50, memory caps, notes rows, lottery history 30, arcade
  card 999, playershops shelf / back-room sizes, closet looks.
- **Protects her (a cap on what the world can take):** cityhall tax ≤ 50 / fees ≤ 10, bank interest ≤ 25 %, cameras ≤ 3
  tickets, law bounty ≤ 400.
- **Calm budget / pacing that never stops her:** react ≤ 5 situations, memory texts, soldiers' gaps, ribbon cuttings,
  corrupt moments a run, porch pirate a run, community heals, coach nap, connect perk timing, the streak's ×7.
- **A consequence she earned:** fired 7 days, suspended 3, the comeback rank, the valet ban, the resale ban, DMV points +
  suspension, buzz (her own state), underworld's heat 85, the hot Fixer, the depot ban.
- **The world already says it (supply / a person / the calendar):** valet "every car's parked", Yankel "bought all I can
  today" (his cash; after #1 it follows the same payroll), the shed full, shops' daily special (3), the rare good,
  souvenirs' deal of the day, realestate listings, the watch guy's "one per customer", monte's "too good for me", the
  cart kids gone home, "Nobody honks anymore", air "THIS MORNING", cityhall's cones, secrets' "business is slow", the
  family's circle time + Fayge's bags, the seasons' stall ("no gelt this time"), Ima's list (a new list tomorrow), the
  Shabbos rush (Fridays), sem's chessed + classes, the shul lollipop (holy place), the kollege's two classes ("the
  lecture room needs to air out"), hotel's valet / day room / concierge / room service, ilhotel's tip, corporate's
  interview, campus' prototype (already shrinking 0.55^n), Sol's tips + darts + the lay-low (ci/freedom), the bed + the
  fridge, cholent hearts, couch coins ("pockets closed"), bank card limits, the passport's 3 days (expedite exists),
  TKA's flight times, Chaverim's free splash (then a price), the farm pen + basket.
- **Dina / Shabbos:** (the 18+ switch is GONE — the owner 2026-12-21: "Everything should be unlocked for all players"; `ctx.adult` is always true → DONE by the owner's word, not this branch) every Shabbos / Yom Tov closing.

## OWNER — his call (recommendation first) · ANSWERED by the coordinator for the owner, 2026-12-21

**Answers:** (1) firsts' day cap → LIFTED (landing 4). (2) real estate → vacancies + upkeep / tax per house BUILT (landing
4; the curve below) — the 10-house count is ALSO the relay's (`server/homes.mjs › cap` 10, a shared world of doors): lifting
it is a relay change for the coordinator + the owner; the client no longer needs it. (3) rank waits → KEPT, said by the desk
("You're on the list. The review board meets in N days.") + the crooked way: ✉️ hurry the review (REVIEW: fee 60, the bent
risk 25 % + 15 % each, ≤ 75 %; found out = no promotion, −80, 2 strikes) — landing 4. (4)–(6) KEEP. (7) fine.
**The rent curve (houses of 10,000, coins a played day for 1 … 20 houses):** 95, 140, 159, 167, 168, 165, 161, 156, 151,
146, 140, 134, 129, 123, 118, 113, 107, 101, 95, 90 (the old cap: 100, 150, 150, 150 …). Each house adds 95, 45, 19, 8, 1,
then −3 … −6: from the 6th, one more LOSES money (test `realestaterent`).


1. **earn's firsts: ≤ 300 a day (+ small firsts ≤ 60)** — each first pays ONCE EVER, the day cap only spreads them out
   (silently). *Recommend: lift it* — once-ever rewards can't be a faucet; a new player gets her firsts the day she earns
   them. (It changes how fast a brand-new player gets rich in her first days — that is why it is his.)
2. **realestate: all rent ≤ 150 a played day + 10 buildings** — *Recommend:* rent that depends on tenants (a vacancy
   now and then) and upkeep + property tax that grow with each house past the third (the clerk's line becomes the tax
   bill), instead of the 150 trim and the 10 wall. Needs new numbers → his.
3. **careers' rank waits (rank 4 after 7 real days in rank 3, rank 5 after 14 + a connection)** — a time gate, silent.
   *Recommend: keep the wait but make it the world's* — "Reviews are on Sunday; you're on the list" from the boss.
4. **Three jobs at once (careers MAX_ROLES, corporate "when do you sleep?")** — *Recommend: keep*, it is a person's line
   and the day has hours; alternative: a 4th job allowed with missed-shift strikes.
5. **Lottery: 10 Kvetch 5 tickets a night ("the paper roll")** — *Recommend: keep* — it is said by the machine and it is
   a wager under rule 5's exception; lifting it only lets her lose faster.
6. **Casino table maximums (100 / 250, 8 chips a spin)** — *Recommend: keep* — a table limit is the world's own (a real
   casino has one) and the dealer says it.
7. **The payroll's tail in #1** — overtime can add up to ≈ +100 on a day of many hours (the old wall was 500, the curve
   tends to 600; a 4th shift pays ≈ a third of a normal one). Shape only, inside "a little" — flagged so he knows.

Standing from ci-freedom (not redone): the pet cap (4), the second knish / day room / concierge / valet / Israel tip /
DMV photo at a price, the loan shark's rate, the DMV express class.

## NOT MINE → MINE (the coordinator, 2026-12-21): heist, crime, underworld, insides' safes, careers-mayor are finished
sessions — their rows are this branch's (send ci/robbery ONE line before touching heist; never `features/robbery/`; the jet
rows are ci/highlife's). The candidate's rounds + the mayor's office hours keep two (a shared ballot) — decided.

## NOT MINE (in flight, or not ours) — the original list

- heist/data.js:31,51–52,22 + heist/public.js:27 (20-min vault timer, one heist a run, foot robberies 2 a run / 4 a day,
  the snatcher's 3, public catches 3) → ci/robbery's ground (ci-freedom #16).
- homes/safes-data.js:23–25 (4 safes / 1,000 a day, same safe after 3 days) → ci/insides.
- airport/stage3-data.js:8–10 (JFK taxi 3, the suitcase, Dovid Dov's gas money) → features/airport is the owner's other
  account's (ci-freedom).
- stocks, finance, wallst, manhattan, houseitems, robbery → already on the rule in their own work.

## Landings

- **1 — 💼 Overtime pays thin** (careers): `CAREER_DAY` becomes where overtime starts (`PAYROLL.tail` 100: each coin of
  work past 500 is worth e^(−over/100)); the ledger counts the WORK (`w`) as well as the coins; the third shift in a role
  is allowed at half pay (`PAYROLL.role` 0.5 a shift past two; `PAYROLL.twice`: the candidate + the mayor keep two). The
  clock-out says "· overtime pays thin" instead of "the payroll office closed"; the boss's third-shift line. Farm sales
  (Yankel, her stall) still take only what the full-pay room holds (his cash). Test `careersrules` (the loop proof now
  asserts the worst day ≤ 500 + tail, a grinder's 12-shift day: 280, 265, 41, 7, 2, … = 597; an honest day's first 500
  untouched), `careers1`, `careersworld3`.
- **1b — 🐢 The slow hours** (earn): `data.js › THIN` ½ + `thin(n, free)`; shifts (`mult`: the back room × the slow
  hours), deliveries, rides, lost & found, the crew never stop — past the full-pay ones each pays ½, said in the job's own
  line. Test `earnlimits` (pure: 200 of a kind in a day ≤ (free + 1) full ones; an hour of grinding past the free ones
  ≤ ONE full job), `earnshifts`, `earnjobs`. OWNER FYI: a day of endless grinding can reach one more full job of each kind
  (shifts +175, deliveries +150, rides +75, lost +100, crew +75) — shape, not a richer game for an honest hour.
- **2 — 🤝 Small change** (2026-12-21): homes' favours (`visits.js › DAY_TAIL`, test `earn`: 60 favours = 15, 15, 8, 4, 2, 1, 0… ),
  the egg stand's half price (`farm/data.js › halfPrice`, tests `farmrules`, `farm`), Refael's halved tips (`parking/refael.js`,
  test `parkinglot2`), Hillel's fraud desk (`cameos/crash.js › FRAUD`, test `cameos`), the exam resit (`careers/data.js ›
  EXAM_RESIT`, `desks.js`, test `careers1`).
- **3 — 📉 Thinner margins** (2026-12-21): player-shop orders (`playershops/data.js › ORDERS.tail / haggle`, `orders.js ›
  pay`, test `shops2orders`), crime's small kinds (`crime/data.js › dayCurve / TAIL`, `common.js › payCapped`, tests
  `earnlimits`, `crimefriends`), combo coins (`moves/common.js › COMBO_COINS.tail`, test `sweeplogic`), partners' pots
  (`partners/index.js › payShare`, test `partners3`).
- **4 — 📅 The review board + the landlord's life** (2026-12-21): earn's firsts lifted (`earn/index.js`, test `earn`); the
  rank wait said + ✉️ hurry the review (`careers/data.js › REVIEW`, `rules.js › reviewWait`, `engine.js › hurryReview`,
  `desks.js`, test `careersrules`); the impound's wide-awake Bruno (`impound/breakin.js › awake`, test `impoundfix`); lost
  tours (`purpose/tourjob.js`); real estate's vacancies + upkeep/tax (`realestate/data.js › RENT.vacancy / half, keep,
  netRent`, `rent.js`: a mailbox in the red is the tax office's letter; test `realestaterent`).

- **5 — 📣 The town notices** (2026-12-21): homes' safes (`safes-data.js › NOTICED / takeOf`: past 4 safes a day ×½ each,
  past 1,000 each coin × e^(−over/250) — 200 fat safes in a day = 1,227, the old wall 1,000; an honest day untouched;
  said by the Shomrim's line; the same-safe-after-3-days stays: supply) · careers' graft (`graft.js › REPEAT`,
  `simulateDays`: a week of N takes every day keeps 105 / 1 / 0 / 0 / 0 for N = 1 / 2 / 3 / 5 / 10 — greed loses) · the
  Capo's second job today (`family.js › offer / took`: Aunt Frumie's "AGAIN today?" + underworld heat `TURF.repeatHeat` 6 × n)
  · heist (`data.js › thinOf / THIN_LINE`: walking foils, the snatcher's bonus, a stranger's catches never stop — past
  the day's full ones ½, ¼…; 200 in a day ≤ (free + 1) full ones: foils 675 (old 540), the bonus 60 (old 45), catches
  480 (old 360); the one-heist-a-run + the vault timer SAID by Bubbe / Velvel) · power (`rules.js › againPrice /
  againOdds / mark`: the mayor's favour again this week = a re-election donation 250, 500, 1,000… — a sink always above
  the ≤ 150 ticket it can lose; the captain's odds 1, 1, ½, ¼… — 100 strikes in a week ≤ 3 warnings; Shmuel for anyone,
  a stranger ×2) · the re-audit: finance's "sleep on it" (two flops in an hour) now names the way round — a sitting
  now, after hours, 2× the fee (`finance/data.js › AGAIN`). All proven in `limitsrules` (pure, Node).
  **Re-audit of today's features (finance, stocks, wallst, manhattan, highlife, ipo, robbery L5, houseitems):** highlife's
  invitation every 3 played days → fine (a person's patience + the way round is already there: slip Mr. Faivel 300, he
  may keep it); stocks' "closed — tomorrow" = market hours (the world's clock); the IPO's 4 weeks of books → the RELAY's
  (`b.ready` from the server; a shared market: other players) — FOR THE OWNER; robbery L5's once-a-days are the world's
  (payday, the round day) per ci-robbery §8.1; houseitems already world-timed. Nothing else found.

## LEFT

- Nothing of the CONVERT / NOT MINE → MINE list. KEPT by decision: 3 jobs at once, the lottery's 10 tickets, casino
  table maximums, the shared ballot's 2 rounds, the grey sedan's 2 a day (a calm budget), relay caps (`server/*`).
- FOR THE OWNER (relay-side, not this branch's): the 10-house count (`server/homes.mjs › cap`), the IPO's 28 days of
  books (`b.ready`), playershops' relay caps (750 / 400 / 8).

## PART 3 — MORE NEVER MAKES LESS (golden rule 14, the owner 2026-12-21) — the audit of every quantity curve + the fixes

The owner, on "ten vending machines earn less than five" / "a sixth house loses": *"Diminishing returns that slowly decrease
are fine but it doesn't make sense logically that they'll make less."* THE RULE: owning / doing more of something honest
never lowers her total; the next unit may add a little less (each step ≥ ~80 % of the last), never nothing; rule 5 is held
by what more COSTS (capital, upkeep, time, risk) and by a FLOOR whose coins per played minute are no better than an honest
hour of `earn` (≤ 250 an hour). A crooked act may be a worse and worse GAMBLE she can see — never a sure loss.

**THE slope of the game** (`earn/data.js › SLOPE { keep 0.8, floor 0.03 }`): `thin(n, free, floor?, keep?)` for a count
(1 … 1, then 0.8, 0.64, 0.51 … the floor) and `slope(x, full, unit, keep?, floor?)` for an amount (full up to `full`, then
each `unit` keeps 0.8 of the last, down to the floor, linear at the floor for ever). Where TWO tapers met (a count + an
amount, the back room + the slow hours, the slow calls + overtime) a unit now pays the THINNER of the two — two slopes
multiplied are a cliff (0.64 a step). Out of scope (other builders): route, trade, fedprison, underworld, highlife,
wallst/penthouse.

| Feature | What scales | The curve before → now | Total ever FALL (before)? | A cliff (before)? | Status |
|---|---|---|---|---|---|
| **realestate** (`data.js › netShare / keep`) | houses she owns | n-th house nets 0.95 − (1 − ½ⁿ) → **0.95 × 0.8ⁿ ≥ 0.1**. Houses of 10,000, a played day: 95, 140, 159, 167, 168, **165, 161 …** → **95, 171, 231, 280, 319, 349 … 10 houses 421, 50 → 798** | **YES — from the 6th house each LOST money** | yes (each house ½ the last) | **FIXED (a)** — test `realestaterent`, `realestate` |
| **careers › graft** (`graft.js › REPEAT / HEAT.trail / cold`) | Mendel's takes a day | repeat heat × (1 + n) → × (1 + ¼ n); a scandal claws back the WHOLE pot → only what's still traceable (each cold day 10 % of the ledger goes cold). A week of N a day kept: 105 / **1 / 0 / 0 / 0** → **155 / 68 / 37 / 14 / 15** (N = 1 / 2 / 3 / 5 / 10) | **YES — a 2nd take a day wiped out the 1st (a sure loss)** | — | **FIXED (a)** — a worse and worse gamble (kept ÷ taken falls with N), never a wipe-out; Mendel says the heat ("115 % the heat") — `limitsrules`, `careersmayorrules`, `careersmayor4` |
| **campus › the leak** (`labrules.js › LEAK`) | prototypes sold to Moti | 240 × 0.55ⁿ → 0 (a sale for NOTHING at a 90 % trace risk) → **240 × 0.85ⁿ, ≥ 40** | the pay reached 0 while the risk stayed (a sure loss) | yes (0.55) | **FIXED** — still a losing gamble on average (test `campuslab`) |
| **careers › overtime** (`data.js › PAYROLL`, `rules.js › payroll / capPay / roleMult`) | a day's work in all careers | full to 500, then ×e^(−over/100) (→ 600, a wall) and a 3rd shift a role ½, ¼ MULTIPLIED → full to 500, then **0.8 a 250 of work, floor 0.03**; the slow calls 0.8 a shift ≥ ¼; a shift pays the thinner. Top rank (280) a day: 12 shifts **597 → 1,517**, 50 shifts **≈ 600 → 1,844**; shift by shift 280, 278, 224, 179, 142, 111, 86 … 8 | no | **yes** (a 4th shift ≈ ⅓ of the 3rd; ½ × e^(−…) stacked) | **FIXED (b)** — `careersrules` (total(n+1) > total(n), each ≥ ~80 %, the floor 8 a shift ≈ 126 an hour) |
| **earn** (`data.js › SLOPE / thin`; shifts, deliveries, rides, lost & found, crew) | jobs of a kind a day | past the free ones ½, ¼ … → **0.8, 0.64 … floor 0.03** (crew 0.015); shifts' back room × slow hours → the thinner. A day of n at the top pay, 10 / 50 / 200: shift **699 → 1,079 / 700 → 1,361 / 700 → 2,111**; delivery 748 → 1,042 / 1,332 / 2,082; ride 521 → 627 / 798 / 1,098; lost 400 → 616 / 782 / 1,232; crew 300 → 463 / 549 / 699 | no | **yes** (½) | **FIXED (b)** — `earnlimits` (the floor hour at the FASTEST pace: shift 200, delivery 150, ride 120, lost 180, crew 180 — each ≤ 250) |
| **homes › favours** (`visits.js › DAY_UNIT / dayF`) | favours a day | full to 120, then ×e^(−over/40) (→ 160) and a type past its cap ½ MULTIPLIED → the gentle slope (unit 30), the thinner of the two, **≥ 1 a favour** | no | yes | **FIXED (b)** — test `earn` |
| **homes › safes** (`safes-data.js › NOTICED / takeOf`) | safes a day | past 4 safes ×½ each AND past 1,000 ×e^(−over/250) (→ 1,250 a wall) → the thinner of 0.8 a safe / 0.8 a 320 of cash, floor 2 %. Fat safes a day, 5 / 10 / 50 / 200: **≈ 1,140 / 1,200 / 1,227 / 1,227 → 1,490 / 2,125 / 2,581 / 3,481** | no | **yes** (½ × e^(−…)) | **FIXED (b)** — `limitsrules` (floor 6 a safe ≈ 180 an hour at a safe every 2 min) |
| **crime** small kinds (`data.js › dayCurve`) | sprees of a kind a day | full to the cap, then ×e^(−over/(cap/3)) (→ cap × 4/3) → **0.8 a cap's worth, floor 3 %**. 100 in a day: jaywalk 16 → 70, park 21 → 102, porch 16 → 76, air 13 → 66, I.A. 27 → 127 | no | yes (steep e^) | **FIXED (b)** — `earnlimits` (floor ≤ 54 an hour) |
| **moves › combo coins** (`common.js › comboDay`) | combo coins a day | ×e^(−over/60) past 200 (→ 260) → 0.8 a top combo (40) | no | yes | **FIXED (b)** — `sweeplogic` |
| **playershops › orders** (`orders.js`, `data.js › ORDERS.unit`) | orders a day | standing/special ½ the margin past the count × profit ×e^(−over/150) (→ 600) → the thinner of the two, 0.8 a step, ≥ 1 | no | yes | **FIXED (b)** — `shops2orders` |
| **heist** thank-yous (`data.js › thinOf`) | walking foils · the snatcher's bonus · a stranger's catches a day | ½, ¼ … → earn's thin, ≥ 1. 200 in a day: foils 675 → 1,783, bonus 60 → 287, catches 480 → 1,549 | no | yes | **FIXED (b)** — `limitsrules` |
| **partners** pots (`index.js › payShare`) · **parking** Refael's tips · **purpose** lost tours | dares / grabs / rings · trade-ins · tours | ½ each past the count (→ 0) → earn's thin, ≥ 1 coin | no | yes | **FIXED (b)** (all through `thin`) |
| **farm** eggs past the day's room (`rules.js › overPrice / overCoins`) | eggs sold a day | 4 → 2 an egg → 3.2, 2.56, 2.05, 2 … (≥ 2). A 12-egg basket the same day: 28 → 30 | no | yes (½) | **FIXED (b)** — `farmrules`, `farm` |
| power › the mayor's favour again (`power/rules.js › againPrice`) | favours a week | 250, 500, 1,000 … | — a PRICE she chooses, never pay | (a price) | KEPT — what more COSTS her is the rule's own lever |
| power › the captain (`againOdds`) | petty strikes a week | odds of a warning 1, 1, ½, ¼ … | — risk on a crooked act | (risk) | KEPT — a gamble she sees ("he counts every strike") |
| careers › the Capo's repeat (`family.js › TURF.repeatHeat`) | his jobs a day | underworld heat + 6 × n | no (a growing risk, linear) | no | KEPT |
| cameos › Hillel's fraud desk | claims a day | 2nd claim 50 % flagged (+25 %, ≤ 90 %) | a gamble (EV < 0), never sure | — | KEPT (a gamble she sees) |
| impound › Bruno wide awake | tries a day | a more alert guard | risk | — | KEPT |
| moves › a repeated move's SCORE (`common.js:115`, × 0.72^rep, ≤ 4) | the same trick again | score points, not coins | no | — | KEPT (no coins) |
| stocks' depth (`stocks/rules.js › impact`) | coins bought / sold at once | the price walks against her (e^(a·u + b·over)); proceeds of selling more never fall (the price stays > 0) | no | — | KEPT (a market; ci/limits doesn't touch stocks) |
| robbery's repeats (`features/robbery`) · finance bonuses · the IPO | — | the world's supply (a till, payday) + growing suspicion — gambles | no | — | NOT TOUCHED (listed; `features/robbery` is not this branch's) |
| casino / lottery / the family's cards | — | wagers | — | — | rule 5's recorded exception |

**Relay-side numbers (NOT touched — `server/`, for the owner):** `server/homes.mjs › cap` 10 houses (now the only thing
that stops a landlord's curve at 421 a played day on 100,000 of houses), shops' 750 / 400 / 8 (`server/shops.mjs`), the
IPO's 28 days of books (`b.ready`).

**What a grinder's best day changes by (the honest numbers — more than ~25 % almost everywhere, because a gentle slope
adds ≈ 4 full units before its floor where a halving added 1):** careers 600 → ~1,500 (12 top shifts) · one earn job kind
all day 300–750 → 460–1,100 for 10 of them, ~2,100 for 200 · safes 1,250 → ~2,100 for 10 · real estate 168 (peak) → 421
on 10 houses (each house still costs ~10,000) · crime's small kinds ×4–5 (crumbs: 16 → 70) · heist foils 675 → 1,783 for
200. What still holds rule 5: every unit needs her TIME (the floor pays ≤ 250 a played hour at the fastest pace), houses
and shops need CAPITAL, crime + safes + graft carry growing RISK, and the honest day's first coins are unchanged.

## 2026-12-22 — the 10-house limit is gone (the owner: "Should I remove the 10-house limit? … Yes")
- Client: `realestate/data.js › CAP` deleted; the realtor, both bank desks, the registry and the restore from the relay ask nothing about a count.
- Relay: `server/homes.mjs › cap: 0` = no limit (> 0 = the switch back: new claims only, nobody loses a house). An older app keeps its own 10.
- What holds it now: the price of each house, the few listings a day, `RENT.step` / `floor` (the 11th adds ~11 a played day on 11,000 of price; 60 houses =
  933 a played day on 645,000 coins, under one decent honest hour), the taxes and bills, and the 14-day Ordinance.
- `hello` writes a house's "last seen" once an hour (`seenGapMs`), so a landlord of 60 doesn't write 60 rows every ten minutes.
- In a party a message still carries 10 homes: the ten nearest to her (`party.js › nearest`); the relay's list knows them all.
- Tests: `server/test-homes.mjs`, `realestate` ("as many as she can pay for"), `moneybench` (the curve to 60).
