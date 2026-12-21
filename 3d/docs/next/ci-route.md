# ci/route — A ROUTE OF HER OWN (roadmap 79 B)

The owner, 2026-12-21: "come up with some more ways for players to make more money." Mid/late-game earners that scale with
what she puts in (capital, rounds, risk). `features/route/` — every number in `data.js`, its own `SWITCH` (`?route=0|1`).
Never a faucet (golden rule 5): coins come only from NPC customers buying HER stock; never a cap (rule 14): the world limits it.

## The pieces
1. **Vending machines she owns** (slices 1–2). Mottel Pushkin ("I'm getting out of the business") stands by Glatt Mahal's
   loading dock in each town: a dented machine (cheap, jams more) or a new one off his catalogue, and the dock's cases of
   stock at Glatt Mahal's prices (into her car — the trunk holds so many cases). At a SPOT (the hospital's doors, the precinct,
   City Hall, the courthouse, the yeshiva's coffee room, Glatt Mahal's front, Gelt Street's exchange lobby) a PERSON says yes or no
   and names the rent: a cut, a flat fee a day, or a favour (the precinct's desk drinks free). The machine stands there (one
   instanced model — two draws for every machine in town). It sells on the shared world clock by the hour + the weekday
   (pure `rules.js › settle`, computed when she comes back — nothing ticks in the background), only what is in it. She collects,
   refills, sets the price. Running costs: rent (rises when the landlord sees it doing well), stale stock, jams (a whack), theft
   (`ctx.route.thieves` — a tiny hook for ci/thieves), and Big Shloimy, whose route it was (slice 2).
2. **The food cart** (slice 3): a City Hall permit (fee + a wait she can pay to hurry + Inspector Pinchas; or the crooked road),
   a pitch (Midwood / Lakewood / Gelt Street's lunch rush), a short menu cooked from stock, the lunch line as a played moment.
3. **The helper** (slice 4): runs the cart while she's away for a wage, sometimes skims; she can catch him.

## The world limits it (no counters)
Every spot has only so many thirsty people by the hour; a second machine in the same building splits them; restocking takes her
time and her car's space; rent rises with sales; stale stock, jams and theft. No cap on how many she owns — and (rule 14 ›
More never makes less) every machine more makes her more in total, a little less than the one before.

## Lines
Cartoon; snacks and drinks only (no alcohol, no cigarettes, nothing 18+); nothing holy is a product or a gag; the yeshiva's
machine doesn't sell on Shabbos / Yom Tov, City Hall and the court are shut then; Dina's mode gets nothing; solo save only.

## Sim
`node scripts/route-sim.mjs` (pure Node, also run by the smoke test `route`; it imports the game's own `rules.js`): 30 game
days (15 played hours), dented machines at price 4, her rounds timed by `data.js › TIME` (dock 3 min, 2.5 a machine, the drive
to another town). With Big Shloimy + theft (2026-12-21, slice 2):

| machines | best playable round | coins / played hour | rounds (min / hour) | per coin of capital |
|---|---|---|---|---|
| 1 | every ½ game day | 92 | 22 | 2.13 |
| 3 | every game day | 172 | 35 | 1.32 |
| 10 | every 2 game days | 147 | 36 | 0.34 |

Neglected (filled once, never visited): nets +67 / +101 / −186 — it sells its first stock, then stale stock + theft eat it.
Buying Shloimy out (3 machines): 151/h over these 30 days at 0.7 per coin of capital — a longer-horizon buy. An honest hour
of earn's work ≈ 150–250.

### Retuned for the coordinator (2026-12-21): skill + capital buy a step up
New machines take a card reader (`MACHINES.fresh.pay` — people pay 0.8 more for the same snack) and hold 80; spots' people
doubled; her car's trunk holds 8 cases, the Kugeltruck (dealers' EV_CARS.tushla_kugel, 24,000 — the one truck she can own) 20 (`data.js › TRUNK`, by `selectedSkin`; the sim reads the same table). The truck only saves dock trips: in an ordinary car the excellent route earns the same 674/h with 34 min/h of rounds instead of 30. Operators (15 played hours; `ROUTE_DAYS=120` → 60):
- lazy (3 dented, price 4, a round every 3 game days): 71 / played hour
- decent (5 dented, price 4, daily rounds, 45 min/h): 269 / played hour ≈ earn's best honest hour
- excellent (5 new, Shloimy bought out, any car, price 6–7, a round every 1.5 game days, 30 min/h): 674 (833 over 60 h) ≈ 2.7–3.3× earn's best
- excellent with 10: 652 (1,090 over 60 h) — 111 a machine-hour against 167 with 5
- 🌭 the cart (slice 3): lazy (Midwood, serves 55 %, every other lunch) 83/h · decent (Midwood, 78 %) 281/h for 9.5 min · excellent (Gelt Street, 93 %) 651/h for 9.5 min = 70 a played minute (the machines: ~22)
- the excellent operator with both: ≈ 1,325 a played hour for ~40 min of each (1,496 over 60 h) → the penthouse ≈ 600–680 played hours
- the 900,000 penthouse (machines alone): ≈ 1,100 played hours of the excellent 5-machine route (≈ 810 with 10), on top of whatever else she does in the other half of each hour.

### More never makes less (2026-12-21, second session — golden rule 14, the owner: "punishing a player for owning more machines")
The old falling total (10 machines 652 vs 5 674) came from (a) the sim re-picking a slower rhythm for EVERY machine once her
hour filled up, (b) the buy-out of Big Shloimy taken out of the 15-hour net (while the machines were capital), (c) worse spots
added blindly, (d) "a second machine splits the lobby" — a lobby total that never rose. The MECHANISMS now: a second machine in
a lobby ADDS sales (`LOBBY`: × 1 + 0.35 + 0.28…); a round's next stop in the same town takes less (`TIME.cluster` 0.88, floor
1.1 min, same lobby 0.8); a round skips a machine that still holds most of its stock (`TIME.need`; 📱 shows each); the trunk is
the car she drives (`TRUNK` — the old 20-case "van" was sim-only: it is now Tushla's Kugeltruck, 24,000, a car she can buy;
the Ocean Blue wagon takes 12; at 5 machines the truck and the wagon pay the same — visit-on-need makes dock trips cheap);
buy-outs are capital like the machines. The 1…12 table runs the SAME operator (her price, her rhythm, her car), each next
machine where the sim says it adds the most, 60 game days × 4 seeded runs (`SIM.tableDays`, `SIM.seeds`):
- decent (dented, price 4, daily, pink car): 84 172 262 348 432 515 598 676 748 814 885 937 a played hour (rounds 11 → 56 min/h)
- excellent (new, Shloimy out, price 7, every 1.5 d, Kugeltruck): 222 446 634 799 975 1099 1222 1336 1458 1571 1671 1765 (7 → 57 min/h)
- with the helper (she turns up every 2 game days, ~6–7 min/h): decent 7 34 69 107 146 186 232 270 298 327 355 374 · excellent
  108 259 429 556 680 772 865 951 1034 1130 1194 1253
- every total higher (per played hour AND per game day); steps keep 92–96 % of the last on average, lowest 70 % (the 6th
  excellent machine: the hospitals are used up). Test `route` asserts total(n+1) > total(n), each step ≥ 65 % of the last and
  ≥ 85 % on average (helper: ≥ 60 %), and a per-machine average that only falls slowly.
- her ordinary car (8 cases) vs the Kugeltruck (20), the excellent route: the SAME coins at every size (the stock is the
  same); the truck saves her time — 26 vs 29 min/h at 4 machines, 57 vs 63 at 12 — so within ~36 min of rounds an hour
  the truck fits one more machine (8 vs 7). What it buys is minutes, which the helper buys more cheaply; a truck that should
  earn more would need a mechanic (bulk cases at the dock, a cooler) — not built.
- left ENTIRELY to the helper: the till is empty by week 2 (he leaves town with it or quits unpaid).
- penthouse (900,000 + the capital paid back): the excellent 5 + the cart herself ≈ 577 played hours (1,626/h for ~38 min);
  the excellent 12 + the cart run by the helper ≈ 656 h (1,456/h for ~7 of her minutes).

## Hand-over (2026-12-21) — what the next builder picks up
Code map: `data.js` (every number, the SWITCH) · `rules.js` (pure: `settle` / `collect` / `refill` / `whack` / `maybeRaise` /
`worthDay` / `holyGuess`) · `model.js` (4 InstancedMeshes: shell (instance colour) + trim + snacks + the state light) ·
`index.js` (Mottel's ✋ by the `market` spot, ✋ ASK / MY MACHINE / SHLOIMY by each spot's doors, the dialogs, the 📱 pin,
`ctx.route`). Save `store("route")`: `machines[]`, `loose[]` (on Mottel's truck), `car` (loose items), `bought{}`, `ledger[]`.

**Machines in other features' rooms (left from slice 2).** They stand beside the doors now (`slotPos`: spot + u·(2.9 + 1.15 i)
− n·1.5). Inside: add an optional `ctx.route.rooms[roomId] = (scene) => [{x, z, rot}]` contract and ask the room owners
(yeshiva coffee room, hospital waiting room, precinct hall) for an additive hook that calls it on room build — then draw the
same `makeMachines` set into the room scene and add a room ✋. Keep the door machines as the fallback.

**Slice 3 — the food cart.** `features/route/cart.js` + a code-built cart (one baked mesh: a steel box, an umbrella, a griddle).
- PERMIT, the official road: City Hall's Permits window via `addWindowHook("permits", fn, prio, offer)` (`features/cityhall/
  lobby.js`; test `windowmenu` fails without an offer): a fee (~250), "ready in 3 game days" — or pay to hurry (+150, rule 14:
  a price, not a gate) — then Inspector Pinchas (crime's) comes to the pitch once: clean griddle → passes. The CROOKED road:
  no permit / a forged one (Velvel) / an envelope to Pinchas — trading without one is a risk each lunch (Malka the meter maid
  or Pinchas: a fine + the cart towed to the impound, Tuvia's towing) that grows with how often she does it.
- PITCH: a corner per town as data (Midwood, Lakewood; Gelt Street's lunch rush pays most, rent most). The pitch's rent is a
  person too (the shop owner whose corner it is).
- MENU: 3 dishes (a parody hot dog, a knish, a falafel) cooked from stock bought at Glatt Mahal's dock (Mottel's cases have a
  cart kind); each dish's cost + price in data.js; stock spoils by the day.
- THE LUNCH LINE (the played moment): 12:00–14:00 on the world's hour; NPCs queue (homes' crowd figures), each shows a dish
  over the head; tap the matching dish button (three big thumb buttons along the bottom, keys 1/2/3, pad □△○) before their
  patience ring runs out; a wrong one = a frown, the next in line; coins per served customer (`addCoins(n, "route")`) — the
  line itself is the only thing that pays (no offline income for the cart without the helper). Shabbos / Yom Tov: no trade.
- SIM: add the cart to `route-sim.mjs` (an hour of lunch line ≈ N served × margin − permit amortised − rent − spoilage).

**Slice 4 — the helper.** Hire someone (a seeded name) to run the cart while she's away: a wage a game day, the cart then
sells on the clock like a machine (`settle` with the pitch's lunch traffic), and each day a seeded chance he skims a share of
the till (grows the longer nobody checks). She catches him by turning up at lunch unannounced (the till vs what the line
sold) → fire him / a warning / call it in (law). Sim: with and without the helper.

## Status
- [x] slice 1 — one machine: buy → a spot → stock → collect (+ price, jams, rent rises, stale stock)
- [x] slice 2 — Big Shloimy (undercut, gum, buy-out), theft (`ctx.route.thieves`) — NOT done: machines INSIDE other features' rooms (they stand by the doors)
- [x] slice 3 — cart + permit + lunch line (`cart.js`, test `routecart`). NOT done: Inspector Pinchas's visit after the permit; Velvel's forged permit; the line's people are 4 reused npcMan figures (no per-dish bubble over their heads — the order is in the bottom panel); the helper (slice 4).
- [x] slice 4 — the helper (`rules.js › helper / helperWalk / turnUp / wageOf / lunchTake`, `index.js › helperWork / turnUp /
  hireHelper`; Mottel's HIRE A HELPER / Let him go; turning up at a machine, the cart or the dock; test `route`)
- [x] rule 14 › More never makes less + the trunk from her car (above)
- [ ] next: Inspector Pinchas's visit after the permit + Velvel's forged permit; machines INSIDE the rooms; per-dish bubbles
  over the lunch line; the sideways lunch camera (the dish panel hides Lulu); the helper as a person standing at a machine at
  his round's hour (today he is a ledger line + the 📱 row + a dialog speaker)
