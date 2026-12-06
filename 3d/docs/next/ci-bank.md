# ci/bank — 🏦 bank accounts, cards and loans (roadmap 56; the owner 2026-12-06)

## Plan (≤ 15 lines)
1. `features/bank/` → `ctx.bank`; every number in `data.js`; the money rules PURE in `rules.js` (no DOM, no three);
   behind `SWITCH.on = false` (`?bank=1` for a page; off in other tests unless the page names it, the abroad/region.js way).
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

## Landing 1 — the account (done)
What she can do (switch on): ✋ the teller in either town's bank → open an account (free) → the account card (deposit
50 / 200 / all, withdraw 20 / 100 / all); the ATM out front ("🏧 USE THE ATM") opens the same card; short at any till
(every shop, dealer, garage buy — `garage/buy.js › pay()`) → the debit card covers the rest from the account, no prompt;
📈 the teller tells her score in words; 📱 💬 Messages › 💳 Wallet: both balances, the score on a gauge + the two
things moving it most.

### Numbers (all in `features/bank/data.js`)
| what | value |
|---|---|
| open an account | free, no minimum |
| interest on savings | **0** (golden rule 5) |
| the card's quick amounts | deposit 50 / 200 / all · withdraw 20 / 100 / all |
| own bank's ATM | free |
| abroad: a debit purchase | + 3 % (≥ 1 coin) — the TKA card (landing 2) has none |
| abroad: a foreign ATM | 3 coins a withdrawal (`ctx.bank.addAtm({ foreign: true })`) |
| score: a new account | 600 ("Fair") |
| + a played day with the account | +2 (≤ +60) |
| + a statement paid on time (L2) | +12 (≤ +150) |
| − a missed statement (L2) | −45 (≤ −180, fades over 30 played days) |
| card use (L2) | ≤ 10 % +40 · ≤ 30 % +20 · ≤ 50 % 0 · ≤ 90 % −30 · more −60 |
| a lien at City Hall / tax past its letter | −80 / −30 |
| an open warrant | −60 |
| camera tickets past due | −25 each (≤ −75) |
| a repossession (L3) / collections (L3) | −120 (fades over 30 played days) / −100 |
| tiers | 800 Excellent · 740 Very good · 670 Good · 580 Fair · below Poor |

### What takes coins off her today — and is the account safe from it? (decided per case)
| what | code | account? |
|---|---|---|
| pickpocket, road-rager's toll (underworld) | `underworld/common.js › takeCoins` | **safe** — her pocket only |
| the moped snatcher | `heist/snatch.js › grab` | **safe** |
| bail, the release fee, lawyers (a night in a cell) | `law/jail.js › chargeCoins` | **safe** — the desk takes cash; roadmap 56 says a night in a cell can't reach it |
| a COURT FINE (the verdict) | `law/court.js` → `levyCoins` | **reached** — the pocket first, then the account (never below 0) |
| the ER bill | `cameos` take-up-to-n | safe (the ER takes what's on her, as before) |
| a room's fee (lanes, bar…) / the casino / the lottery | `Room.pay` / `purse.take` / lottery `wallet.spend` | cash only — never the debit card |
| City Hall's taxes + fees, camera fines | `cityhall/pay.js` (wallet) | cash only (the state wants cash) — unchanged |
| a purchase (shops, dealers, garage, clothes, fuel…) | `garage/buy.js › pay()` | the DEBIT CARD covers a short pocket |

### Rule 5 (landing 1)
The bank adds no coin source: `rules.js` only moves coins between her pocket and the account (or takes a fee). Proven in
`bankrules`: four scripted players × 90 played days (a saver, a spender, a chaos player feeding NaN / negative / huge
amounts, one abroad) — pocket + account always equals earned − spent − fees − fines, to the coin; never below 0. No
interest. Restoring an old 💾 save code restores the account and the wallet TOGETHER (both are in the code), the same as
the wallet alone today — no new duplication. (Debt — landing 3 — gets the device ledger, because a code restore could
un-borrow.)

### Tests
`bank` (the switch OFF first: no change a player sees — the teller, the ATM, 📱, no debit; then on: open, deposit /
withdraw, the card upright + sideways, the debit card, a fine / a pickpocket / a bet, the score moving, 📱 › 💳, the ATM,
Dina) + `bankrules` (pure). Local: both green.

### Found — changes the design (said, not decided)
1. **A mortgage already exists** (`features/realestate/mortgage.js`, ci/realestate): a desk in the same bank lobby, 20 %
   down (10 % for a first home), a flat fee of 5 / 10 / 15 %, ONE payment per played day taken by itself, and after 3
   missed days a "friendly foreclosure" — **the house goes back**. Your decision says the bank NEVER takes a home. Landing 3
   plan: with the bank switch ON, that desk's mortgages move onto the bank's rules (the payment on the statement, the
   25 % cap, a missed payment → a lien instead of foreclosure); with it OFF, realestate stays exactly as it is. Its flat
   fee (≤ 15 %) is already inside the 25 % cap. Say if you'd rather leave realestate's own mortgage alone.
2. The bank lobby has a draw-call budget (heist test) and its third "person in line" already became the mortgage banker —
   the teller IS heist's teller (no new person), which is why the account lives at her window.
3. The ATM's foot camera, when she stands right at the machine, looks out between the bank's columns (the 📸
   `bank-atm` shot) — that's the street camera, not the card; noted, not changed.

### What's New note (ready, NOT added while the switch is off)
`{ id: "bank1", date: "<the day you flip it>", kind: "big", emoji: "🏦", title: "Your own bank account", text: "Gitty in Lakewood and Rhoda in Midwood open one for free. Coins in the bank are safe from pickpockets, and the card pays when your pocket's short." }`

## Left
- landing 2 (cards, statements, pay-with, points) and landing 3 (loans, the default ladder, the ledger, the full simulation)
