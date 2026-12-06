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

## Landing 2 — credit cards (done)
- `cards.js` (the service half), `rules.js` (pure: `apply` · `charge` · `post` · `overdue` · `payCards` · `stmtLeft` · `redeem` ·
  `closeCard` · `worth`), `ui.js` (the statement card, the cards in 📱, a "Pay my statement" button on the account card).
- Hooks outside the bank: `garage/buy.js` › `pay(price, kind)` (card first, then pocket + debit) + `canPay(price, kind)`;
  dealers' `haggle.js` / `config.js` / `ev.js` (car + subscription) and `shops/card.js` + `clothes/limited.js` ask `canPay`
  instead of `wallet.coins`; Sal's desk (`dealers/index.js`) and Shira after a ticket (`abroad/jfk.js`) call `offerAt`; the
  Kugel Lounge lets a TKA / Onyx cardholder in with an economy ticket; `ctx.abroad.canUpgrade()` / `upgrade(why)` (points).

### The cards (`data.js` › `CARDS`)
| card | issuer · where | needs | limit | annual | rate / statement | late | points a coin | extras |
|---|---|---|---|---|---|---|---|---|
| Kugel Starter | the bank · teller | a deposit 100 / 250 / 500 | = the deposit | 0 | 3 % | 10 | 0 | the deposit back on closing |
| Plain Bagel | the bank · teller | score 640 | 300 + 4 × (score − 640), ≤ 1 500 | 0 | 3.5 % | 15 | 1 | — |
| TKA Kugel Miles | Trans Kugel Airlines · TKA counter (+ "hotel") | 670 + a TKA ticket / trip / hotel stay | 600 + 6 × (s − 670), ≤ 3 000 | 95 | 4 % | 20 | 2 (5 on TKA) | no foreign fee, the Kugel Lounge, points → business / a TKA Hotel night |
| Clothes Club | Shmatta Financial · the clothes counter | 520 | 250 (400 ≥ 700) | 0 | 7 % | 25 | 0 | 10 % off clothes |
| Mazelati Financial | Mazelati of Monsey · Sal | 720 + owns a Mazelati | 3 000 + 50 × (s − 720), ≤ 9 000 | 250 | 2.5 % | 25 | 1 (3 at the dealers) | Sal's concierge line |
| The Onyx | Onyx Kugel & Sons · teller | 800 + 60 played days + a home | 12 000 | 500 | 2 % | 25 | 3 | no foreign fee, the lounge |

Statement every 7 played days · due 3 played days later · minimum 10 % (≥ 10) · interest = rate × what was CARRIED past
the last statement (simple) · interest + late fees ≤ 25 % of all she borrowed on that card · 2 missed in a row → frozen.
Points: coffee 150 · spa-nap 300 · charm 1 500 (was 500 — 10 % off up to 150 was a 30 % rebate) · upgrade 1 200 · TKA night 2 000.

### Rule 5 — every buy → sell loop (`data.js` › `LOOPS`; `bankrules` runs each on every card × 3 players × 90 days)
| loop | through `pay()`? | gets coins back? | the card can't make it pay because |
|---|---|---|---|
| a home (realtor; sold at the office, today's value − 10 %, value drifts ≤ 7.3 %) | no — `wallet.spend` | ≤ 0.97 × | never on a card (REFUSE home / down) |
| a home's rent (≤ 150 a day for all homes) | no | yes | the home itself isn't on a card |
| a mortgage's down payment | no | — | REFUSE down |
| a car (Refael · Mazelati · Tushla) | yes | nobody buys a car back (dealers' `tradeIn` is unused) | 0 back |
| car options, F&I, care, tires, mufflers, Full Schlep | yes | no | 0 back |
| Velvel's garage (a service) | no | no | — |
| the chop shop (STOLEN cars only, a capped job) | no | for a stolen car | never a bought car |
| player-shop stock (Feldman's dock, cash) | no — `wallet.spend` | ≤ 450 profit a day | stock never on a card |
| items, horns, decor, clothes, goods, fuel, fares, hotel extras | yes | no resale anywhere | 0 back (the store card's 10 % off clothes can't be sold on) |
| the lottery | no — coins only | 0.5–0.71 | REFUSE bet |
| the casino | no — `purse.take` (pocket) | < 1 | REFUSE bet |
Result: best gain over a cash-only twin = 0 (and the annual fee counts as a cost); no fee ever over the cap, no balance over a limit, no refused kind charged, nothing below 0.

### Found
- The TKA Hotel's front desk is ci/hotel's file (hands off): `offerAt("hotel", io)` is ready for its desk to call — a one-line
  hook for that builder. The King Dovid's card: `ctx.bank.addCard({...})` from `features/abroad/ilhotel*` when it lands.
- Charging a card at a till is silent (calm budget): the HUD's coin counter doesn't move, the card's balance does; the
  📱 row badge counts unread bank mail.
- `ctx.perks`' Charm (10 % off ≤ 150) as a points reward is a real rebate — priced at 1 500 points so it's ≤ 10 %.

## Landing 3 — loans (done)
- `loans.js` (the service half: who may borrow, the financing screen's offer, sign, pay / pay what's due / pay off, the
  played-day ladder, repossession through `ctx.cars`, the hearing, the plan, Mendy's call, the carry-over, the device
  ledger), `rules.js` (pure: `loanQuote` · `openLoan` · `loanPost` · `loanPay` · `payoffOf` · `payOffLoan` · `loanCheck` ·
  `carryOver` · `loansOwed` · `inDefault`), `ui.js` › `showLoan` (THE financing screen, the same for every lender).
- Where she borrows: 🏦 Finance it on Sal's haggle table (`dealers/haggle.js`), a "finance" toggle on Tushla's tablet
  (`dealers/config.js`), a finance button on Refael's car card (`shops/dealer.js` — "Feivel, Refael's guy", +5 % fee), the
  bank lobby's desk (`realestate/mortgage.js` — the banker becomes the bank's LOAN OFFICER while the switch is on).
- Hooks: `garage/buy.js` › `buyCar(…, { financed })` takes only the down payment; `realestate/rent.js` › `quote` / `sell`
  (the sale pays the bank first; short → she brings the rest or keeps it); `realestate/index.js` (a lien blocks a sale / a
  buy, said plainly, the way out in the same choose); `cars/index.js` › `whereLine` ("held at … for the bank");
  `hotel/stay.js` + `ilhotel/rooms.js` (a card pitch AFTER the check-in / booking; the King Dovid's own card via `addCard`);
  `phone/inbox.js` (a pin's own `head` + `headIcon`: the 📱 screen says "Wallet", not "Messages").

### Numbers (`data.js` › `LOAN`)
| score ≥ | down | fee (flat, simple) |
|---|---|---|
| 740 | 10 % | 6 % |
| 670 | 20 % | 9 % |
| 600 | 30 % | 12 % |
| 540 | 40 % | 15 % |
| < 540 | declined — "your score is N; a loan needs 540" | |

A FIRST home: ≤ 10 % down. Terms (statements of 7 played days): a car 4 / 8, a home or a shop 4 / 8 / 12; the fee × 1 /
1.2 / 1.4 by term, never over 20 % of the loan; Refael's guy +5 %. Smallest loan 200. Fixed payment = (loan + fee) / terms
on every statement. Early payoff any day: half the fee not yet earned is waived (no penalty). Late: 5 % of the payment
(≥ 5) — fee + late fees ≤ 25 % of what she borrowed (THE CAP), then nothing more is ever added. One car loan at a time.

### The ladder (a payment behind = the statement's due day passed with something still due)
1 behind → 📬 a letter + a late fee + the score · 2 → FROZEN (no new loan, the cards frozen) · 3 → a car: HELD AT THE
DEALER (`ctx.cars.leaveAt(k, { kind: "repo" })` — never her last car, never while she's in it: it waits for `cars:change`) /
a home or shop: a LIEN (no selling, no new home) — and 📞 Mendy (collections) calls, ≤ once a played day, never abroad ·
4 → a hearing in Courtroom 2B (`ctx.civic.courts.addCase`) → the ruling: a PAYMENT PLAN (a tenth of every coin she earns
goes to what's due until she's caught up). Paying what's due at any step undoes all of it (the car back home, the lien
lifted, the plan over). The bank never takes a home, her last car, or a coin below 0. Golden rule 13: what's due is ONE
row ("💸 Pay what's due · N") on the teller's, Sal's and the officer's menus — a real block is one plain line with the way
out in the same choose; a card pitch away from the bank comes AFTER her business there.

### ONE mortgage system
While the switch is on, realestate's `tick()` hands every per-day mortgage to the bank at exactly what's left
(`carryOver`: the same total, the same fee, the rest in statements; missed payments carried, so 2 missed = frozen, never a
foreclosure) and `takeFor` (shops) signs a bank loan. Off: realestate's desk and mortgages exactly as before (tested).

### Rule 5 — loans × every buy → sell loop (`bankrules`)
Every lender × car loops (car, carExtras, items, Velvel, chop) / home loops (home, homeRent, mortgage, stock) × careful /
minimum-payer / never-pays / pays-early, 90 played days, against a twin who paid cash: best gain −137 (paying early still
costs half the fee) — no loop pays. Never-pays for 120 days: owes exactly borrowed + 25 % and no more. Nothing pays coins.

### Tests
`bankloans` (browser): Sal's financing screen (terms, fits 390 × 844 + 844 × 390, controls ≥ 44 × 40) → signed → the
statement → 📱 Wallet ("Wallet" header) → the ladder (letter, frozen, the car held at Mazelati, Mendy, the hearing, the
plan's tenth) → pay what's due undoes it → pay off early → the loan officer's mortgage screen → a lien stops a sale → a
financed sale pays the bank first → the carry-over → the switch off leaves the desk alone. `bankrules` (+ loans, Node).

### Found
- Selling a financed home in its first weeks is usually SHORT (the office's 10 % fee + the bank's payoff > the price):
  she brings the difference or keeps it. Said before she signs the sale.
- The repossessed car waits at the dealer as a `cars` record kind "repo" (not drawn, not towed); pickHome picks another car.
- Score after a repo + 4 behind ≈ 400: she can't borrow again till it fades — the officer says so in her own words.

### What's New note (ready, NOT added while the switch is off)
`{ id: "bank3", kind: "big", emoji: "🏦", title: "Loans", text: "Finance a car at Sal's, Tushla's or Refael's, or a home at the bank — the payments come on your statement." }`

## Left
- the owner flips the switch (`SWITCH.on`) and adds the three notes
