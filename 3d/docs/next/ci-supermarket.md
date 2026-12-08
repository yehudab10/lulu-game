# ci/supermarket — 🛒 roadmap 52, the big kosher supermarket (feature id `market`)

## Plan (≤ 15 lines)
1. **GLATT MAHAL** (a parody: its own name, no real brands) — one per town: Lakewood on Route 9 (block 0,2 west face), Midwood
   on Avenue L across from Midwood General (block 1,1 south face — first Coney Island Ave's store row; moved:
   a player shop's front is keyed by its lot, a house is bought back by realestate). A code-built building (`features/market/models.js`) as town
   data `uses.market` — only while THE SWITCH is on (`?market=1`; off = the old houses / stores, nothing changes).
2. Inside: ONE room on the interiors engine (`marketStore`, ~24 × 16 m): aisles of stocked shelves (merged boxes), produce,
   the deli counter + its take-a-number machine, the sushi counter, the bakery rack, the sample lady, checkout lanes, carts.
3. Goods through the shop kit (kit.js / goods.js / card.js: one buy card, special, rare, punch card, hours, keeper reactions);
   food gives a boost on the perks engine (`ctx.perks.give`). Coin sink only; samples are free flavour (no coins, no perk).
4. **The cart**: ✋ at the corral → she pushes it (luluPost); **the joyride**: hop on and ride the long aisle — a can pyramid at
   the end, the manager's line (once a visit, nothing paid).
5. **The deli number** (take one: 37 · NOW SERVING 12 — wait it out or give up), the sushi chef, the line that never moves at
   checkout (comedy, always skippable: the self-checkout that also never works, then does).
6. **Ima's list**: "the Thursday-night shopping at Glatt Mahal" — her 3 things glow on the shelves → into the cart → pay at a
   checkout (≈ 30 💰, more than the list pays: a sink) → the item ticks.
7. **The week**: Thursday night + the Friday rush = more shoppers + rush lines; closed on Shabbos / Yom Tov (kit hours).
8. **Player shops' stock runs**: the 📦 back-room pallet = Feldman's depot flow (same boxes, prices, car limit), groceries only.
9. Landings: (1) building + room + goods + cart (switch off) · (2) list + checkout + deli / sushi / samples + rush + stock run ·
   (3) look at the pictures, switch ON + one What's New. Test `market`.

## Left
- 2026-12-07 round 2: friends see each other's carts, the season dressing (Chanukah / Purim / before Pesach / closed for
  Pesach), drawn food icons. Nothing left on the list.
- 2026-12-07: LANDED (cdf4cd85, switch off) and SWITCHED ON the same day + one What's New (`glatt-mahal`, small: the day's 3 big were taken).
- 2026-12-07: built end to end (building in both towns, the room, deli / sushi / samples / cart + joyride / line + self-checkout,
  Ima's list, rush, stock run) in one go; test `market`. Left after the switch: friends see each other's carts (only the
  shared room now); a Pesach-aisle season dressing; the deli card uses the generic food icon.
