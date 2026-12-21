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

## Log
- 2026-12-21 slice 1 (Israel → home, honest customs) — landed: Kilo & Sons, the Shlepper, Ben Gurion's weigh-in,
  JFK's customs desk, Mr. Pinter / Chef Baruch / Faivel. Pictures `3d/docs/qa/trade-*`.
- 2026-12-21 slice 2 (home → Israel + named orders): Pinter's "📦 To take" rows, the outbound weigh-in, Ben Gurion's
  customs (abroad's `TRIP_HOOKS.customs` — one line added in bengurion.js), Shmulik buys at his stall, `ORDERS`.
- NEXT (slice 3): the green lane at JFK (rules.greenStop / caught are written + simmed; wire a 🟩 row at the desk:
  roll on declare-time, caught → seize + fine (highlife's `fine`/`owe` pattern) + `ctx.law.addWarrant(GREEN.charge |
  GREEN.fedCharge)` — the charge strings wait for the coordinator / ci/fedprison), heat = S.heat/heatAt (cool by
  GREEN.fade); the broker "who knows a guy" + the mislabeled box; the jet's hold (`JETHOLD`, no bag fees — hook power's
  jet legs). Slice 4: farm-to-table (Kugel Acres → the Grill / Glatt Mahal on a standing order).
