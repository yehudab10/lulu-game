# ci/bank — 🏦 bank accounts, cards and loans (roadmap 56; the owner 2026-12-06)

## Plan (≤ 15 lines)
1. `features/bank/` → `ctx.bank`; every number in `data.js`; the money rules PURE in `rules.js` (no DOM, no three);
   behind `SWITCH.on = false` (`?bank=1` for a page; off in other tests unless `&enable=bank`, the abroad/region.js way).
2. Landing 1 — THE ACCOUNT: heist's bank lobby (no second bank) — the teller's ✋ becomes "the teller · your account"
   (open an account, deposit / withdraw on the account card, the score explained by her); useit's ATM opens the same
   card; a debit card: `garage/buy.js › pay()` tops up a short wallet from the account (no prompt); a court FINE reaches
   the account (`law/rules.js › levyCoins`), pickpockets / snatchers / bail / the ER don't; 📱 💬 Messages › 💳 Wallet
   (one pinned row); the CREDIT SCORE 300–850 from what the game tracks (pure `score()`); connect rows (the teller).
3. Landing 2 — CARDS: `CARDS` + `ctx.bank.addCard`; apply at the teller (a person approves / declines); "pay with" in
   📱; the statement every 7 played days in the mailbox (cameras' pattern) + autopay; points → perks / a stay / an
   upgrade (never coins); never for a bet / bail / a fine / a tax / another card.
4. Landing 3 — LOANS: Sal's F&I + Tushla + Refael's guy, the realtor's mortgage on the same rules; the 25 % cap; the
   default ladder (letter → frozen → the collector → Courtroom 2B → a payment plan); repossession via Tuvia; a lien
   for a mortgage; a device ledger; the economy simulation test.

## Left
- everything below landing 1 (see the plan)
