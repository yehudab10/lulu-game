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
time and her car's space; rent rises with sales; stale stock, jams and theft. No cap on how many she owns — the sim shows the
tenth machine is a worse deal than the third.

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
- [ ] slice 4 — the helper (designed above)
