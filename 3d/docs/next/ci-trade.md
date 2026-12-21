# ci/trade — 🧳 the suitcase trade (roadmap 79 A)

The owner (2026-12-21): "come up with some more ways for players to make more money." TRADE is the mid/late-game earner
that scales with what she puts in — capital, trips, knowledge (who wants what, when), and risk — and connects places that
already exist: the shuk in Jerusalem, Ben Gurion, JFK's arrivals hall, Glatt Mahal, the Gevaldik Grill, her jet.

## What already exists (and is NOT duplicated)
- `purpose` owns HER suitcase (4 / 8 slots, personal gifts, Tzvika's "for the suitcase" stall, the IMPORTED shelf that
  resells at cost + markup through playershops' 450-a-day ledger) and the courier box (40). Trade never touches it.
- `highlife`'s Benny Shpilkis cheese case (2,500 on landing or SMUGGLING) — one favour aboard the jet; trade is her own
  business, bought and sold by her.
- `earn` (shifts, deliveries…) — trade has no shifts, no deliveries-for-pay; she buys goods and sells them to NPC buyers.

## The shape
1. **Kilo & Sons — wholesale** (a new stall row at the end of the shuk's lane, its own ✋): goods by the carton —
   halva bricks, snack cartons, za'atar sacks, dates, silver-plate candy dishes from a named silversmith, painted
   glass. She needs a TRADE BAG first ("the Shlepper", 23 kg, sold at the stall); a second / third bag is just another
   Shlepper — the check-in desk's baggage fee doubles with each (75, 150, 300…): the price says no, not a counter.
2. **Ben Gurion check-in** (abroad's `TRIP_HOOKS.checkin`, dir back): the bags are weighed; the fee; can't pay → the bag
   waits at TKA's counter for her next trip (nothing lost).
3. **JFK customs** (a desk in the arrivals hall, `ctx.airport.terminal.addBuilder`): 🟥 RED — declare: duty on what she
   paid over a personal allowance, a short line. (Slice 3: 🟩 GREEN — walk through; an officer may stop her.) Leaves
   without stopping at customs → the bags are held in customs' cage until she comes back and pays the duty + storage.
4. **Buyers at home** (their own people, ✋ wrapped with a short menu — rule 13): Mr. Pinter (Glatt Mahal), Chef
   Baruch through Faivel at the Gevaldik Grill, and (slice 2) the gift shop + a grocer. Each pays less for every next
   unit (depth) and REMEMBERS a flood (it fades over played days); prices drift with the Jewish calendar (Purim's
   baskets, Chanukah gifts, the weeks before Pesach) and spoil / break: dates go off, glass breaks in the hold.
5. **Orders with a name on them** (slice 2): a cousin's list, Pinter's standing wish — pays over the cold price.
6. **Home → Israel** (slice 2): cereal, a made-up sneaker, vitamins for the cousins and a kiosk in Tel Aviv.
7. **The green lane + the federal charge** (slice 3), the broker "who knows a guy", the mislabeled box.
8. **The jet's hold** (slice 3): 400 kg, no baggage fees — but the jet's own bills.
9. **Farm-to-table** (slice 4): Kugel Acres → the Grill / Glatt Mahal on a standing order.

## Money (golden rule 5 + 14)
Every number in `features/trade/data.js`; maths in `rules.js` (pure). Coins only from NPC buyers. No caps, no cooldowns:
depth (price falls per unit), memory (a flood lingers), fees that double per bag, duty, the ticket, play time, spoilage,
breakage. Test `traderules` plays 30 played days of the best honest / crooked / jet strategies and prints coins per
played hour and per coin of capital.

## Slices
1. Israel → home, honest customs (this landing).
2. Home → Israel + orders with names.
3. The green lane + the federal smuggling charge (id agreed with the coordinator / ci/fedprison) + the jet's hold.
4. Farm-to-table.

## The sim (test `traderules`, 30 played days, the greedy trader who stays home when a trip won't pay its ticket)
| strategy | trips | net | played h | per played hour | capital | per coin of capital |
|---|---|---|---|---|---|---|
| honest, 1 trip a day (TKA red-eye, red lane) | 16 | +12,669 | 14.7 | 864 | 5,505 | ×2.3 |
| honest, 2 a day | 17 | +12,180 | 15.6 | 782 | 5,505 | ×2.2 |
| crooked: the green lane every time | 28 | −110,009 (mean of 8 seeds −61,425) | 25.7 | −4,286 | 6,943 | — |
| her jet, 3 a day (fuel 1,200 a leg + the crew) | 8 | +5,882 | 4.7 | 1,261 | 8,613 | ×0.7 |
| honest at Purim | 18 | +18,668 | 16.5 | 1,131 | 5,297 | ×3.5 |
The FIRST trip pays the most (≈ +4,400 in ~55 min of play); after it the buyers remember the flood and a trip pays
≈ 300–1,000, so a trader who knows them waits days between trips — returns shrink, no counter. Slice 2 (home → Israel,
named orders, more buyers) is what widens the market. For comparison: earn's best honest hour is roughly 1,000 (3 shifts
at 125–175 + the first job of the day + Ima's list), falling to half pay after.

## Slice 2 (both ways + named orders) — the sim again
| strategy | trips | net | per played hour | capital | per coin |
|---|---|---|---|---|---|
| slice 1 only (one way, no orders), 1 a day | 16 | +12,669 | 864 | 5,982 | ×2.1 |
| honest both ways + orders, 1 a day | 16 | +20,561 | 1,186 | 5,982 | ×3.4 |
| honest both ways + orders, 2 a day | 17 | +19,956 | 1,084 | 5,982 | ×3.3 |
| green lane every time | 30 | −98,321 (8 seeds: −75,001) | −3,073 | 11,405 | — |
| her jet, 3 a day | 11 | +10,636 | 1,289 | 9,500 | ×1.1 |
| honest at Purim | 21 | +21,931 | 964 | 5,743 | ×3.8 |
First round trip ≈ +5,900; after that ≈ 500–1,600 a trip while the buyers remember.

## A — "more never makes less" (2026-12-21, the owner: "it doesn't make sense logically that they'll make less")
The slice-2 sim broke the rule: 2 trips a day netted LESS than 1 (19,956 < 20,561), her jet at 3 a day far less than a
suitcase. Why: (1) a buyer's price fell toward ZERO with every unit (e^(−n/depth)) and a flood took days to fade, so one
greedy trip poisoned the next week's trips; (2) the wholesaler's climb carried over the played day, so the next trip the
same day bought dear; (3) each bag's fee doubled (a wall, not a slope); (4) the jet's crew bills were charged to trade.
The mechanism now (data.js, rules.js — all honest units):
- **the jobber's floor** (`JOBBER`, `rules.floorOf`): a flooded buyer still takes it at Kilo's dearest + the duty + 1 coin a
  kilo ("Feldman's price — his van takes it to Lakewood") — one more carton never LOSES, and a kilo at the floor earns ~1 coin, never a
  bag's fee (3.3 a kilo) or a jet's fuel (3 a kilo): no floor faucet (asserted).
- **appetite that refills** (`rules.refill`): what's MISSING of a buyer's appetite halves every played day AND every flight
  leg (`CLOCK.leg` = 1: they sell while she's in the air) — a big flood is forgotten as fast as a small one.
- **Kilo's truck** restocks every flight (`land()` clears `S.stall`); his climb tops out at `STALL.cap` × his first price.
- **bag fees** 75, 85, 95… (`BAGS.step` 10).
- **her jet**: the trade pays the legs' fuel only (the crew + hangar are standing bills); a jet owner flies whichever pays.
- prices rescaled so the money stays sane: the buyers' first prices halved, depth a quarter.

(An earlier retune the same day on main — a floor at ½ the first price, `BUYERS.feldman`, `JETHOLD.pallet`, 4f4991a — was
superseded by this one: its 2nd trip a day added nothing, the doubling bag fee stayed, the jet ran 3,319 a played hour.
Its green-lane numbers + the charge strings are kept: `GREEN`.)

### The sim (test `traderules`, 30 played days; deterministic — glass breakage at its expected value)
| she does | 30-day total | each step keeps | per played hour |
|---|---|---|---|
| 1 / 2 / 3 / 4 trips a day | 31,526 · 51,499 · 71,409 · 91,389 | 63 %, 100 %, 100 % | 970 → 792 → 732 → 703 |
| 1…6 bags (1 trip a day) | 8,814 · 20,344 · 26,746 · 30,261 · 31,526 · 31,526 | 56 %, 55 %, 36 % (a 6th bag doesn't pay its fee: left home) | — |
| her jet (or TKA), 1…4 a day | 39,291 · 64,803 · 90,318 · 115,833 | 65 %, 100 %, 100 % | 1,746 → 1,287 |
| slice 1 only (one way, no orders) | 20,652 | | 751 |
| a month-long Purim, 2 a day | 98,688 | | 1,518 |
Every total is higher than the one before (asserted: trips ≥ 50 % of the last step, bags never less, jet ≥ suitcase at every
trips-a-day). The jet's standing bills (power's 350 a played day + highlife's crew 1,500 a week ≈ 564 a day) are NOT in these:
at 1 trip a day they take ~17,000 of the jet's 39,291 → ≈ 990 a played hour; it pays back its 150,000 in ~5 months of daily runs.
**The ceiling (golden rule 5):** suitcase ≤ 1,600 / played hour (the worst case — a Purim that lasted a month), ordinary ≈ 700–970;
jet ≤ 2,000 before its bills (asserted). `scripts/money-benchmark.mjs` is not on main yet, so compared with route's and earn's
sims: earn's best honest hour ≈ 150–250, a decent vending route ≈ 269, an excellent one 674 (penthouse 1,626), a keen
player-shop hour measured 2,190 — trade sits between the excellent route and the shop, with capital, a ticket and play at risk.

## B — slice 3: the green lane as a REAL gamble (2026-12-21)
Before: "green lane every time" meant −75,001 a month (a sure loss — rule 14 forbids it as much as a faucet): a catch took the
whole load + a fine as big as what she paid. Now (data.js › `GREEN`, rules.js › `greenStop` / `caught` / `heatNow` / `dutyOn`):
- **stop chance** = 17 % (+2 % a bag beyond the first, +15 % with a file at law) + Officer Plotz's INTEREST (heat: +1 a walk,
  halves every 2 played days, worth up to +15 %). She can SEE it: Plotz's line at the desk changes ("…a second longer than he
  needs to" → "You again. Nice bags." → "I'm starting a little file on you. With a sticker."), the 📱 Trade card says "👀 Officer
  Plotz remembers your face".
- **not stopped** → she saved the duty. **Stopped** → the load is SEIZED into the customs cage (the existing one): to get it out
  she pays the duty she skipped + a fine of 35 % of what she paid for it (+ the cage's storage a played day) — and a charge on
  her sheet: `ctx.law.addWarrant(["UNDECLARED GOODS (CUSTOMS FINE)"])` (a town matter, not federal), past 3,000 paid exactly
  "SMUGGLING (FEDERAL)" (→ fedprison / Shlufy Pines).
- **the ways past**: 🟩 the green lane row at JFK's desk + at Ben Gurion's (Israel's: stopped → the duty + fine on the spot, or
  they keep goods to the value) · 🤝 Shimmy "knows a guy" by JFK's arrivals doors (8 % of what she paid; stop chance × ½; her
  face warms up half as fast) · 📦 a box marked BOOKS from Kilo & Sons (15 coins; up to 10 kg in it isn't declared at the red
  desk, the rest is; looked at twice: × 1.3) · ✈️ her jet's hold (flying N-LULU the Shleppers ride in the hold — no check-in,
  no bag fees; at JFK her stand has fewer eyes: × 0.8, but a hold counts its kilos in Shlepper-loads).
- shut on Shabbos / Yom Tov: Kilo's stall, the buyers' rows, both desks ("Closed — Shabbos / Yom Tov…"; no storage that day).

### The sim (test `traderules`, 30 played days, 1 trip a day, 40 seeds each)
| she… | mean | % of honest | worst month | best | stopped / crossings | federal |
|---|---|---|---|---|---|---|
| never (declares every time) | 31,526 | 100 % | 31,526 | 31,526 | — | — |
| sometimes (⅓ of crossings) | 31,155 | 99 % | 23,280 | 38,160 | 5 / 20 | 3 |
| always the green lane | 28,368 | 90 % | 16,124 | 39,975 | 17 / 60 | 10 |
| always the box marked BOOKS | 30,757 | 98 % | 26,911 | 34,758 | 20 / 60 | 0 |
| always Shimmy's guy | 29,048 | 92 % | 22,616 | 35,564 | 8 / 60 | 5 |
| her jet, always green | 28,368 | 90 % | 16,124 | 39,975 | 17 / 60 | 10 |
The sim's smuggler sees the risk (she packs what's worth the gamble; a jet owner going green flies TKA — a full hold is
stopped too often). Asserted: always-green below honest but above 70 % of it, the unluckiest month still ahead, every
crooked way's long run ≤ honest, the jet never worse. (The federal count is the charge; its prison time isn't in coins.)

## C — slice 4: farm-to-table (2026-12-21)
`features/trade/farm.js` (+ `farmdata.js`): Farmer Yankel's own ✋ menu at Kugel Acres gets "🧺 Crates for town
(farm-to-table)" (farm's `YANKEL_ROWS`, rule 13) — egg crates, goat cheese wheels, apple crates, by the crate into her TRUNK
(route's `TRUNK` by the car she drives: 8 in most, a wagon 12, the Kugeltruck 20); his price climbs a little as she clears him
(toward `STALL.cap`), restocked each played day. In town Chef Baruch (the Gevaldik Grill) and Mr. Pinter (Glatt Mahal) buy them
through trade's own buyer menu — the same refilling appetite and Feldman's floor (no duty on farm goods). THE STANDING ORDER:
the first egg crate she sells Chef Baruch, he texts (📱, no pop-up): 3 crates a played day at × 1.2; kept 3 days → 4 (the next
growth a day longer), missed → a crate less (never below 2, never cancelled); Shabbos / Yom Tov count neither way. Eggs go
off in 3 played days, apples in 6. Nothing on Shabbos / Yom Tov (the row isn't there; the buyers are shut).

### The sim (test `traderules` › farmSim, 30 played days; a round = drive to the farm, Yankel, drive to town, the kitchen ≈ 24 min)
| she… | 30-day total | per played hour |
|---|---|---|
| trunk 4 · 6 · 8 · 10 · 12 · 16 · 20 crates (1 round a day) | 3,723 · 4,772 · 5,891 · 6,961 · 7,864 · 9,500 · 10,984 | 310 → 915 |
| 1 · 2 · 3 · 4 rounds a day (8 crates) | 5,891 · 9,577 · 12,328 · 14,649 (steps keep 63 %, 75 %, 84 %) | 491 → 305 |
| without the standing order | 5,235 | 436 |
Asserted: a bigger trunk and more rounds never make less; the order pays more than cold and grows when kept; Feldman's floor
clears Yankel's dearest crate; no faucet — the best hour (the Kugeltruck) ≤ 1,000, an ordinary trunk ≤ 700. Between earn's
best honest hour (150–250) and an excellent vending route (674) — a steady, low-capital earner next to the suitcase trade.

## Log
- 2026-12-21 slice 1 (Israel → home, honest customs) — landed: Kilo & Sons, the Shlepper, Ben Gurion's weigh-in,
  JFK's customs desk, Mr. Pinter / Chef Baruch / Faivel. Pictures `3d/docs/qa/trade-*`.
- 2026-12-21 slice 2 (home → Israel + named orders): Pinter's "📦 To take" rows, the outbound weigh-in, Ben Gurion's
  customs (abroad's `TRIP_HOOKS.customs` — one line added in bengurion.js), Shmulik buys at his stall, `ORDERS`.
- 2026-12-21 A (more never makes less): the jobber's floor, refilling appetite, Kilo's truck every flight, bag fees +10,
  the jet pays fuel only; the sim's trips / bags / jet monotone test. Section A above.
- 2026-12-21 B (slice 3): the 🟩 rows at JFK + Ben Gurion, Shimmy, the box marked BOOKS, her jet's hold, Plotz's interest,
  holy-day closures; caught = the cage + duty + fine + the charge. Section B above. Pictures `3d/docs/qa/trade-g-*`.
- 2026-12-21 C (slice 4): farm-to-table — Yankel's row, her trunk, Chef Baruch's standing order. Section C. Test `tradefarm`,
  pictures `3d/docs/qa/trade-h-*`.
- (was NEXT) slice 3: the green lane at JFK (rules.greenStop / caught are written + simmed; wire a 🟩 row at the desk:
  roll on declare-time, caught → seize + fine (highlife's `fine`/`owe` pattern) + `ctx.law.addWarrant(GREEN.charge |
  GREEN.fedCharge)` — the charge strings wait for the coordinator / ci/fedprison), heat = S.heat/heatAt (cool by
  GREEN.fade); the broker "who knows a guy" + the mislabeled box; the jet's hold (`JETHOLD`, no bag fees — hook power's
  jet legs). Slice 4: farm-to-table (Kugel Acres → the Grill / Glatt Mahal on a standing order).

## Follow-ups from the coordinator (2026-12-21, after C)
- **The benchmark landed** (`scripts/money-benchmark.mjs`, test `moneybench`): earn's DECENT honest hour measures 951 (lazy 557,
  a grinder's 8-h day 610/h). Trade there: lazy (one bag, 1 trip a day) 291/h · decent 970 · 2…4 trips 792 → 703 · jet 1,746 →
  1,287 before its bills · the green lane every crossing at 2 trips a day +758/h. (One way + no orders + one bag never covers a
  900 ticket: that trader stays home — 0, never a loss.)
- **The "−47,521 a played hour" green-lane cliff** was the benchmark reading the sim from BEFORE slice 3 (a catch then took the
  whole load + a fine as big as it). With the cage it is no cliff: always green at 2 trips a day = 42,582 a month on average
  (83 % of honest 51,499; worst of 40 months 29,527; stopped 38 of 120, 12 federal) — asserted in `traderules`.
- **A bag that won't pay is said out loud before she pays:** Kilo & Sons, when a carton starts another bag: "That one starts
  bag number N, motek. At the airport that bag is F 💰 — the buyers in New York had better be hungry."
- **The greeters' signs** in JFK's arrivals hall read mirrored from the hall's camera (airport's `terminal.js › makeSigns`):
  turned to face the arrivals doors (one line).

## Left (for whoever picks ci/trade up next)
- The benchmark is on main (above); the coordinator: don't tune trade DOWN further. Today's ceilings: suitcase ≤ 1,600 / played hour (a month-long Purim; ordinary 700–970), jet ≤ 2,000 before its
  standing bills, farm ≤ 1,000 (the Kugeltruck; ordinary trunk ≈ 490).
- Bags: each extra bag keeps 56 % / 55 % / 36 % of the last one's gain (the coordinator aimed ~65 %): the buyers' appetite is what
  fills, not a fee — more buyers (another town's kitchen / gift shop) would widen it.
- `GREEN.file` (+15 % with a file at law) is in the maths and the sim's assertions but the game passes no file yet (law has no
  simple "has a record" query) — wire it when law grows one.
- Her jet + the green lane: the hold rides in on `power:jet` and lands at JFK's terminal like TKA; only the unit-level path is
  tested (traderules + the trade test's green step), not a played jet flight with Shleppers aboard.
- Ben Gurion's green lane fines on the spot (no warrant abroad — law is the home town's).
- Farm crates and route's vending cases share one trunk in the fiction but not in the code (each counts its own).
- Slice-1 log note: the first retune on main the same day (4f4991a, floor ×½, `BUYERS.feldman`, `JETHOLD.pallet`) is superseded.

