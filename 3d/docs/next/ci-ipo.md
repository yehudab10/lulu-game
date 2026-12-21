# ci/ipo — 🔔 going public (roadmap 77 A = roadmap 74 C stage 2)

The owner, 2026-12-08: "a working stock market which would also be by some players who choose to go public and stuff".
2026-12-21: "Shop owner should be able to earn from shares or at least have the regulatory needs and then be able to earn
from shares. For example to go public they'd [have] to comply with regulations and deal with the sec but it should be a
real tradable thing once on the market with moves that could affect the stock price — the owner can also pull off illegal
moves ofc with risk. Don't make the stock market too rigged against players — it should have some natural-ness to it… it
should all connect — money — bigger deals… wealth — corruption". Also: no hard limits; no 18+ switch.

Feature `ipo` → `ctx.ipo` (`3d/js/features/ipo/`), switch `data.js › SWITCH.on` (OFF until the coordinator deploys the
relay part and turns `WORLD.stocks` on). Server: `server/stocks.mjs` + `server/test-stocks.mjs` (handed over by ci/stocks).
Pure rules shared by the relay and the game: `features/ipo/rules.js` (Node sim `iporules`).

Lines: parody names only (the Fairness Commission, Inspector Gittel, the Gelt Street Exchange; no real agency, exchange,
company or person); in-game coins only, never real money or real advice; no child's / charity's / shul's money; never
sexual; cartoon; no politics; Dina's mode gets nothing; no new pop-ups (letters, a line someone says, a row in 📱).

---------------------------------------------------------------------------------------------------------------------

## 1. WHAT CAN BE LISTED

- **Now: a player's shop** (playershops stage 2 — the relay already keeps its real books: every real sale, its till share,
  the cost of the good, the 👍, seized, since). One listing per SHOP (no "one an account" cap any more — rule 14: each
  listing needs its own shop with four weeks of audited books, which is the world's own limit).
- **Later: her farm** — when the farm has sales the relay records (today `server/farmpens.mjs` keeps only what is in the
  pen; the egg stand is on her phone). **Later: her company** — when a business she OWNS exists on the relay (ci/finance's
  "Lulu Kapital" is NPC paper on her phone; corporate's companies are NPC companies she works for, never hers to list).
  Both plug into the same `businessOf(kind, ref)` + books feed; nothing else changes.

## 2. THE VALUE — from the relay's own records, never from what a client says

**The books** (`stock_books`, one row a shop a real day + `stock_cust`, one row a shop a buyer a real day): fed by
`server/shops.mjs` at the moment of each REAL sale through one small additive callback (`opts.onSale(id, owner, buyer,
share, margin, now)` — wired in `mp-worker.js` + `local-relay.js`). The client never reports a sale.
- `margin` = the till share − what the good cost (shops.mjs already computes it).
- **Clean margin M** over the last 28 real days = Σ margin − sales to **related parties** (a buyer who holds or held its
  shares) − the part of any ONE buyer above 20 % of the window ("one customer isn't a business" — the auditor).
- **Age**: the shop's `since` ≥ 28 days — the auditor's line: "Come back when you've got four weeks of books."
- **Value** `V = MULT × M`, `MULT = 8 + min(4, age days / 90)` (eight months of profit for a young shop, up to a year for
  an old one). 1,000 shares. Offering price `p = V / 1000 × d` (d = the roadshow's demand, §3). (Retuned by the sim from
  3–5: at three months a holder's dividend yield was ~300 % a year.)

## 3. THE ROAD (rule 14: people and paper, never a menu gate) — all played, said by people

1. **The filing window** at the Fairness Commission (ci/wallst's room; ci/finance's AGENCY name + Inspector Gittel — a hook
   asked of ci/finance, not copied): Form G-1, a fee (**80**, a sink). Gittel says what's needed: an audit, a lawyer, an
   underwriter.
2. **The audit** — Mr. Shpitzer, CPA, VISITS her shop (✋ at her counter at an hour he names): reads the relay's books
   (`POST /stocks/audit`) on a drawn sheet — sales, margin, who the customers are, the clean figure. Fee **100**.
   Crooked: **the friendly auditor** (his nephew Yossi, **300**): "Some of next month is basically this month" — cooked
   books ×1.3 or ×1.6 (corporate's `cook` play, same words) at a heat (§6).
3. **The lawyer** — Reb Feivel Lichtig, Esq. (the prospectus, **150**): one question — "What do we say about the risks?"
   (the whole truth / the short version). The underwriter — **Kessler Brothers** takes **7 %** of the money raised.
4. **The roadshow** — three NPC funds (Chutzpah Capital, the Cholent Fund, Bubbe Raizy's Family Office): one pitch each,
   three lines (modest / honest / hype). Demand `d` = the average of 0.92 / 1.00 / 1.20 — the relay computes it from the
   three picks (a closed list; a lying client can only pick "hype", which the relay remembers). Hype opens higher and is
   REMEMBERED: each results week that misses, the premium is cut hard (§4). Crooked: **a rumour before the roadshow** (the
   Shmooze, a KVETCH caller) → d + 0.05, heat.
5. **How much she sells** — Kessler: "Twenty, thirty, forty-five percent. You keep the rest. You keep control." She keeps
   ≥ 55 %. **The lock-up** — Kessler says it: "You don't sell a share of yours for four weeks. That's the deal."
6. **The bell** — listing day at the Gelt Street Exchange (ci/wallst's `bell`, friends in the room hear it); the ticker
   (her 6 letters through the username filter) on the big board + Mendy's list for everyone.

## 4. THE PRICE — one price for every player, from the relay

`price(T) = F × π × tape(T) × flow(T)` (rules.js › `quote`, pure):
- **F (fundamentals)** = `MULT × M / 1000` re-read once a real week on her **results day** (the listing's weekday): a good
  week lifts it, a bad one drops it — the Shmooze runs the line. Between results F holds still.
- **π (the pitch premium)** starts at d. A results week AT or above the pitched figure: π drifts toward 1 slowly; BELOW it:
  `π ← 1 + (π − 1) × 0.3 − 0.03` (hype is punished, honesty barely).
- **tape** = stage 1's fair shared walk (`stocks/rules.js › priceAt`, seeded by the ticker, 30 % a year) — fair, the same
  for all.
- **flow** = everyone's orders: net coins bought − sold, fading (half-life an hour), through stage 1's `impact` on a thin
  depth (800 coins) — a big order walks the price for everyone, then it fades. Squashed to ±25 %.
- **What she does (honest)** — checked by the relay, never claimed: **a second branch** (she owns another shop on the relay:
  its books join, +3 %), **a price cut** (her shelf's average sits in the bottom third of the band: −1 % now, more sales
  later), **a dividend raised** (she pays an extra dividend from her till, the relay checks the till: +2 % fading over a
  week). A **good quarter** is never claimed: it's the books.
- **What she does (illegal)** — §6: pump, hide a bad week, dump before a bad week she knows about, wash trades with an alt.

## 5. EVERY COIN — the ledger

Coins live on the phone, as everywhere; the relay keeps what must be shared + honest: the books, the escrow, what each
player is DUE (`stock_due`), the Commission's Restitution Fund. A due is collected with `POST /stocks/collect` (zeroed on the
relay, added on the phone — the shop till's pattern).

| flow | from → to | notes |
|---|---|---|
| filing fee 80, audit 100 (friendly 300), lawyer 150 | her phone → nobody (sinks) | paid before the relay lists |
| **listing proceeds** `f × 1000 × p` | the NPC funds (the house) → ESCROW on the relay | the funds BUY the float |
| underwriter 7 % + Restitution Fund 1 % of proceeds | escrow → nobody / → the Fund | |
| escrow release | escrow → her due: **a quarter at the bell**, the rest over `26 × d × cook` real weeks (half a year), each week scaled by the shop's real margin now ÷ at listing (≤ 1) | only while the shop is open + no case; closing the doors with weeks left = a BREACH: the bell money becomes a debt + a ban |
| **dividends** | every REAL sale at her shop: `0.06 × f_float × margin` (one running index a listing, settled per holder when touched) is cut from her till share (shops.mjs subtracts what `onSale` returns) → each REAL holder's due by shares; the funds' part → nobody (the house is repaid) | dividends come only out of real profit |
| a trade (buy / sell her shares) | buyer's phone → the house (the float) / the house → seller's phone | stage 1's fee (1 %, min 1) + spread (0.75 %) + depth; counterparty = the float, never another player's wallet |
| her own stake after the lock-up | the house buys at the bid, depth applies | the Commission reads her tape (§6) |
| extra dividend (an honest move) | her till → holders' dues / the house | checked against the till on the relay |
| **a caught fraud** | CLAWBACK: unreleased escrow + everything released + her stake (sold at the post-truth price) + her till → the case pool; **RESTITUTION first** → each real holder's due (back to what they paid for shares bought since the first crooked act, incl. losses already taken); then the FINE (→ nobody); what's still owed stays as a debt, cut from every later sale's till share | the Restitution Fund tops up if the pool is short — a real holder is NEVER short |
| delisting (shop gone / seized / she buys out) | the house buys every real holder out at the last price | |

**Why none of it is a faucet (golden rule 5 › the market lines, as amended):**
1. **Proceeds are a share of future profit she gives up.** The house pays `f × MULT × M × d` (less 8 %) and takes back
   `0.06 × f × M` every 28 days in dividends for as long as the shop sells (and her stake, if she sells it, the same way).
   A quarter is paid at the bell; the rest streams over half a year, scaled down when the shop earns less than it did.
   Closing the doors while money is still coming is a BREACH: everything the funds paid her, less what her dividends paid
   them back, becomes a debt (cut from any later sale at any shop) + a year's ban. So a walk-away is the fees, never a
   profit, and the repeat loop (list → cash out → close → a new shop) loses (sim below).
2. **Dividends come out of the shop's real profit**, which is already the relay's capped, net-sink economy (buyers lose
   ≥ 2.4 coins for each coin of margin). No dividend without a real sale by a real player.
3. **Trades have a counterparty and a spread**: the float. The shared tape is fair (stage 1's proof); the fee + spread +
   depth make churn lose; a round trip by a whale walks the price both ways against him.
4. **No self-dealing loop**: (a) the owner can't trade her own listing except selling her stake after the lock-up, read by
   the Commission; (b) **related-party check** — sales to a holder never count in M, and no one buyer counts above 20 %, so
   an alt buying goods to lift the price lifts nothing (and loses the 15 % tax + the cost margin on every coin); (c) an
   alt's wash round trip pays fee + spread both ways and moves only the fading flow; (d) dividends to an alt are HER OWN
   profit moved, not new coins; (e) depth: the float is thin (800 coins) — buying a lot of it is expensive.
5. **A caught fraud makes REAL holders whole first** — restitution from the clawback, then the Fund; the NPC funds' part
   is never restored (the house is not a player). One player's scheme is never another player's lost coins.

The sim `iporules` (Node, a year, thousands of owners + holders): honest owners of a good shop end ahead of not listing
(the advance + the stake's growth), walk-away cycles ≤ running the shop, frauds lose on average once the Commission's odds
are counted, every real holder ≥ what they paid after a caught fraud, and an alt loop (owner + alt buying goods + washing
shares) mints nothing. The numbers go in §9 and in the report.

## 6. THE CROOKED ROAD — each with a growing risk and the Commission's knock

ONE heat per listing on the relay (rules.js › `heat`): cooked books ×1.3 → +3, ×1.6 → +6; the friendly auditor +1; a
rumour before the roadshow +1.5; **a pump** (a rumour through the Shmooze / KVETCH after listing: +6 % fading over 2 days)
+2 × the count so far; **hiding a bad week** (F keeps last week's figure; the truth lands DOUBLE when found) +3; **dumping
before a bad week she knows about** (she sells her stake within 2 real days before a results week that falls ≥ 10 %: the
relay sees it) +4; **wash trades** (an account that bought goods at her shop trades her ticker during a pump) +2. Heat
fades 10 % a real day. Each real day the Commission looks: `p = 1 − e^(−heat/12)`, seeded by (ticker, day) — the same
answer every time it's asked. Caught → a CASE: trading halted a day ("Halted. Pending news." — Mendy), the clawback +
restitution + fine (§5) on the relay, the truth in the price (cooked books → the real M; hidden weeks → both), and on her
phone: a SUBPOENA letter, the charge in court (ci/finance's registered SECURITIES FRAUD / MARKET MANIPULATION / INSIDER
TRADING), page one of the Shmooze, a ban from listing said by Inspector Gittel ("Not in this building. Not for a year.")
— with its crooked way back (a "compliance consultant", a big fee, heat on the next listing).

## 7. THE OWNER EARNS — and can lose

Proceeds (released weekly), the dividends she keeps on her own stake (they stay in her till — nothing changes for her
part), her stake's value (sell after the lock-up at the market's price — up if the shop grew). The board: NPC shareholders
write (a letter) when the price is 30 % under the offering; two missed weeks running → **an activist fund** (Mr. Kessler's
cousin) demands a dividend or a sale; a long fall (under 25 % of the offering a real week) or the shop seized / gone →
**delisted**: the house buys real holders out at the last price. A takeover offer (an NPC buyer, at F, for the whole shop)
— later landing.

## 8. THE SERVER (golden rule 3 › STANDING APPROVAL — additive, OFF, tested; the coordinator deploys)

Extends `server/stocks.mjs` (v2), behind `WORLD.stocks` (stays 0). New tables: `stock_books (ref, day, m, rp, n)`,
`stock_cust (ref, pid, day, m)`, `stock_due (pid, coins)`, `stock_case (t, at, kind, claw, rest, fine)`, `stock_fund (k, v)`;
new columns on `stock_list` (f, ipo, mult, d, cook, heat, F, pi, week, hidden, esc, rel, state) + `stock_hold` (lost).
Endpoints (POST unless said): `audit` (her books as the auditor reads them), `list` (now with f / pitches / cook / rumour —
the IPO itself; a v1 body still works), `move` (honest + crooked moves, a closed list, each checked), `order` (now: the
shared flow; the owner may SELL her stake after the lock-up), `collect`, GET `board` (+ F, state, a week line), GET
`mine` (+ due, cases, her listing's books). Stored: player id + username (read, not stored) + numbers; the ticker is the
only text (6 letters, the username filter, report → gone); the company name shown = the shop's existing checked name
or the ticker — NO new free text.
**Budget (Free plan: 100 k requests a day):** the board cached a minute server-side; the client asks the board only while
a board / 📱 is on screen (≤ 1 a minute) and `mine` on boot + after an action; writes rate-limited (1.5 s an account, 0.3 s
an address); results, releases, dividends and the Commission's look are computed LAZILY when a listing is read (no timer,
no cron); `onSale` adds ≤ 2 row writes a real sale. ~200 daily players ≈ 4–6 k requests a day.
Tests `server/test-stocks.mjs`: every endpoint incl. abuse — a client lying about sales (it can't send any), an alt wash
trade, a related-party buyer, a flood of orders (rate), replay of an order (rate + idempotent `n` per request id), a
caught fraud with three real holders made whole.

## 9. LANDINGS

1. **This plan** (+ a message to the coordinator).
2. **The relay + the rules**: `rules.js` (pure) + `stocks.mjs` v2 + `shops.mjs`' `onSale` (+ a check in `test-shops.mjs`) +
   `test-stocks.mjs` + the `iporules` sim. OFF.
3. **The road on the client** (`features/ipo/`, SWITCH OFF, works against a local relay): the window, the audit at her shop,
   the lawyer + underwriter, the roadshow, the bell; her ticker on the board (ci/stocks' `board()` + Mendy) — test `ipo`
   (played) + `ipomp` (two clients: she lists, a friend buys, a sale pays a dividend).
4. **Moves + the crooked road + the case** (letters, court through ci/finance, the ban) — test `ipocrook`.
5. READY TO DEPLOY → the coordinator; then the switch ON, one What's New note, the store note, pictures.

## 10. Decisions (my recommendation first)

1. **Shop first; farm + company when they have books on the relay** (recommended) — vs. listing a farm on the pen's size
   (no real numbers: every price would be a guess).
2. **Proceeds released over 12 weeks from an escrow** (recommended: a walk-away is never a faucet, and a caught fraud has
   something to claw back) — vs. paid at the bell (more fun once, an open faucet for walk-aways).
3. **The house (NPC funds) is the counterparty to every trade** (recommended: never coins player → player through a trade,
   like stage 1) — vs. a real order book between players (thin, and a real player's loss would be another's gain).

## 11. Log

- 2026-12-21 — plan written.
- 2026-12-21 — **landing 2: the relay v2 + the rules + the sim (all OFF).** `features/ipo/{data,rules}.js` (pure);
  `server/stocks.mjs` v2 (audit, list, order with the shared flow + replay ids, move, collect, delist, report, lazy settle,
  the Commission, restitution, breach); `shops.mjs` gains ONE additive `opts.onSale` (checked in `test-shops.mjs`);
  `stockShopLinks` shared by `mp-worker.js` + `local-relay.js` (`STOCKS=1`, `POST /stocks/_since`). `node server/test-stocks.mjs`
  green (every endpoint + a client claiming sales (no such door), a related-party buyer, the one-buyer rule, a replay, a
  flood, an alt's wash trades, a caught fraud with three real holders made whole, a breach, an account deleted).
  **The sim (`iporules`, 24 owners a line, a year each, on the relay's own code):** not listing vs listed honestly — good
  shop 47,696 vs cash 47,031 + stake 29,182 (**+28,517**), average 19,955 vs 20,273 + 7,865 (+8,183), bad 8,003 vs 8,239 +
  609 (+844); holders a year: good +1,030 (best +2,545), average +141, bad −200 (a market, not a slot machine). **Walking
  away** at week 2 / 6 / 12 (honest or hyped): −358 / −367 / −380 — always the fees, never ahead (best −344). **Fraud**
  (cooked ×1.6 + nephew + rumour + pumps + hiding + dumping): −8,724 vs honesty, caught 24/24; **one rumour then selling
  200 of hers into it**: −3,796 vs selling honestly, caught 14/24, best +65, worst −10,826 — a gamble. **No real holder
  short** after any caught case (0 of 72 + 0 of 42). **Alt loop** (goods every day + weekly wash trades): the ring ends
  −6,071 vs her alone (best −5,867). Retuned on the way: the multiple 3–5 → 8–12 months (holders' yield was ~300 %), a
  dividend payout of a quarter, the escrow stream tied to the dividends + a breach debt (an old shop could list, collect
  and walk), fractions carried on the dividend (per-sale rounding paid the funds nothing).
- 2026-12-21 — **landing 3: the client road (OFF, `?ipo=1`).** `features/ipo/{net,road,index}.js`: Inspector Gittel's
  Window 3 + Reb Feivel's bench (ci/wallst's `addDesk("regulator", …)` at its `counter` / `bench` spots), Kessler Brothers on
  the Exchange floor (`addDesk("exchange", …)`), the auditor at HER counter (`ctx.playershops.addRoomHook` — a small additive
  hook, checked in `playershops`), THE BELL (`/stocks/list`; the bell money collected at once; `ctx.mp.event("ipobell")` for
  friends), 📱 › 🔔 Going public (her listing + moves with two presses, crooked ones in grey; Collect; players' shops: Buy 1 /
  Buy 5 / Sell), letters (the subpoena + `ctx.law.addWarrant` with ci/finance's SECURITIES FRAUD / MARKET MANIPULATION /
  INSIDER TRADING; the board; the activist; a breach; a holder made whole), player rows appended to ci/stocks' `board()`
  (so ci/wallst's big board shows up to 3). Tests: `ipo` (the whole road on scripted people against the local relay, the
  coins −330 +bell, the board, lock-up, a cooked listing caught → holder whole, letter, warrant, ban) and `ipomp` (two
  pages: one price, he buys 60 from the float, none of his coins reach her, her real sales pay HIS dividend into HIS
  wallet, a week of her escrow). Pictures `3d/docs/qa/ipo-phone-{844x390,390x844}.png`.

## 12. WHEN IT GOES ON (the coordinator's deploy → then this session)

- **The deploy adds** to the global Board object: `/stocks/*` v2 (audit · list · order · move · collect · delist · report ·
  board · mine · config) and tables `stock_books`, `stock_cust`, `stock_due`, `stock_case`, `stock_kv` + columns
  `stock_list.s`, `stock_hold.lost`, `stock_hold.acc`; `shops.mjs` calls `onSale` at each real sale (a no-op while
  `WORLD.stocks` is 0). Off = `/stocks/config` says `{ off: 1 }` and the client stays quiet.
- **Then** (this session): `data.js › SWITCH.on = true`, ONE What's New note, and:
- **`store/RESUBMIT_18PLUS.md`** — the STOCKS line becomes: "STOCKS: Phone > Messages > Stocks: a broker character trades
  shares of made-up in-game companies for coins, with fees; a practice account too. A player's in-game shop can be listed
  (a 6-letter ticker picked from a fixed list) and other players can buy its shares for coins; coins only ever move
  between a player and the game." (≈ +150 characters — trim elsewhere to stay ≤ 4,000.) No new typed text: the ticker
  is picked from a list, the shop's name is the one it already has.
- **The privacy table** (row "User Content → Other User Content"): add "a listed shop: its ticker (picked from a list),
  who holds how many shares, coins the game owes a player" — player id + numbers only.
- 2026-12-21 — **retuned for the coordinator's "+7 % feel" + the cash-out lines.** Dividends a tenth of the float's margin
  (holders' yield ~10–15 % a year before the price moves), the escrow over half a year, a breach = (all the funds paid her −
  what they got back) as a debt; the nephew can "backdate" a young shop's books (+3 heat) — the auditor SAYS four weeks,
  the crooked way round can go wrong. ci/finance's hook used: Window 3 is `ctx.finance.commission.file`, a caught case goes
  through `ctx.finance.commission.case` (warrant, subpoena, page one, Gittel's ban); the wallst desk + my own letter are the
  fallback. **Sim (24 a line, a year):** honest listing vs never listing — good shop cash +3,145 (+ stake 16,413), average
  +2,149 (+ 7,892), bad +1,476 (+ 2,930); patient holders: good +58 %, **average +11.7 % (median +8.2 %)**, bad −43 %.
  What she can take out in coins vs never listing: good shop, whole stake sold at the lock-up's end +9,215 (27 % of the
  shop's year), 50 every 4 weeks +11,183 (33 %, + 2,336 left); average +6,421 (32 %) / +6,806 (34 %). The repeat loop
  −4,528 (best −4,494). Walk-away −338 / −355 / −380 (honest or hyped). Heavy fraud −10,575 vs honest (24/24 caught); one
  rumour + selling into it −5,577 (14/24 caught, best +131). No real holder short (0 of 114). Alt ring −5,835.
- 2026-12-21 — **the independent review's blockers fixed (the coordinator held the deploy).** B1 stacked moves: each repeat
  of a move believed half as much (`rules.js › believed`), everything she does inside −15…+20 % of the books
  (`IPO.fadeBand`), crooked moves (and repeated cuts) raise heat AT ONCE and the Commission looks at once (`lookNow`), a sale
  that profits from her move within 3 days is read off the tape (heat; on a case that gain is clawed back from the
  relay's dues first), a last-resort payout guard (10 × the offering a share). B2 reports never delist (heat + a look);
  a shop / owner that listed before gets no second bell; a delisted tape is still read for 90 days and holders' losses
  are kept for it. B3 going private is settled only from money the relay holds for her; buy-outs use the sell side's
  price (`exitPrice` — a buyer's own push never pays him on the way out). Should-fixes: the board filters delisted rows
  before its limit; tickers only from the fixed word list (a delisted one is archived and freed); `mine` needs the
  secret (POST); no tables while the flag is 0; `releaseAll` guarded + the worker's call wrapped; dividends one index a
  listing (a sale with 40 holders writes 3 rows); a new share earns only from the moment it is bought. Dividend payout
  6 % (holders' yield ~9 % before fees + price). New tests in `server/test-stocks.mjs`: off = no tables · word list ·
  mine needs the secret · collect replay · bad n · reports never delist · B1 stacked cuts ×400 · B1 stacked rumours ×1,200 ·
  the tape (swing) · B2 alts' reports + breach + no second bell · B2 a case after a delisting · B3 going private · the
  board after 65 delisted · O(1) writes a sale · no dividend capture. Sim (60 a line): honest listing vs never — good
  +3,512 cash (+ 17,265 stake), average +2,363 (+ 8,320), bad +1,591 (+ 3,046); patient holders: average **+10.8 %**
  (median +9.6 %), good +58 %, bad −45 %; take-out: whole stake at the lock-up's end 31 % / 36 % of the shop's year,
  slowly 36 % / 37 %; repeat loop −4,625 (best −4,484); stacked moves + a friend −10,940 (best −6,941, caught 60/60);
  walk-away −334 / −345 / −360; heavy fraud −11,215 (60/60); one rumour + selling −6,240 (36/60 caught, best +132); no
  real holder short; alt ring −5,843.


## 13. HAND-OVER (ci/ipo, 2026-12-21) — the round-2 review, VERBATIM, and where everything is

**State:** main 17bd679 holds everything (relay v2 + client road, all OFF: `WORLD.stocks` 0, `features/ipo/data.js › SWITCH.on`
false). The round-1 fixes HOLD per the reviewer. The relay is NOT deployable to ON until the round-2 list below is done.
Tests: `node server/test-stocks.mjs` (in memory, every endpoint + the round-1 attacks), `node server/test-shops.mjs`,
`SMOKE3D_ONLY=ipo,ipomp,iporules` (played on a local relay with `STOCKS=1`; the sim also runs directly:
`node <runner> scripts/tests3d/iporules.js` with `IPO_SIM_N`). Coordinator: session_01U7J5Hg32EbkGg1GBdKEbcu;
ci/finance (Commission hook `ctx.finance.commission`): session_01U7J5HfK8adCBawJk8ztzTa; ci/wallst:
session_01U7J5HfqDaioKm2Z3UEgnJ2. Line refs below (S:…) are to `server/stocks.mjs` at 17bd679.

**The coordinator's round-2 message, verbatim:**

> Round-2 review of 17bd679: your round-1 fixes HOLD (cut ×400 → case at cut 3; pump ×1200 → case at pump 5, friend made whole; three reports do nothing; pay:true closed; collect replay; dividend index exact; flag 0 runs zero SQL). Still NOT deployable to ON — five new blockers, each reproduced in memory by the reviewer (S = server/stocks.mjs):
> N1. THE SWING CHECK FRAMES HONEST OWNERS (S:411-417; L.mv at S:451 counts honest moves). G buys 100; the books grow 40 % over four weeks; the owner posts move {m:"dividend",coins:20}; G sells 10 ×3 → the owner gets a case ["swing"]: 365-day ban, pool 19,004 taken, fine 1,311 — 12 of 12 tickers. Two `cut` presses give heat 2 (S:435) and then 1–8 /stocks/report calls open a case, 12 of 12 (S:354). Three cuts alone open one with kinds: []. An honest owner must NEVER get a case: a case needs a crooked act on her tape (pump / hide / backdate / wash); honest moves (a dividend, an honest cut) and other people's reports can at most bring a look that finds nothing.
> N2. THE SALE THAT TRIGGERS A CASE PAYS TWICE: S:417 returns before S:419 updates the holding, and delist buys out the same shares (S:173-174). Friend buys 100 for 1,181; owner pumps ×2; friend sells 100 → paid 1,250 + case, plus due 1,140 = 2,390 (the client credits `paid`, features/ipo/index.js:125).
> N3. THE HALVING RESETS: L.mv keeps only 40 moves (S:451) and `hide` adds no heat. [cut + 40×hide] ×18 in 18 min → 11.65 → 9.89 at heat 0; friend buys 200 for 2,013, sells after 3 days + 1 min for 2,382 (+18 %). Dividend variant: 12 × 10 coins → +20 %, friend +236 on 2,373.
> N4. DELETING THE ACCOUNT GIVES A SECOND BELL and wipes ban, debt and cases (S:465-466) while the lot's books survive: [list → collect → /acct/delete → /acct/hello + name → /shops/claim same lot → list {friendly, backdate}] ×3 = 1,205 + 3 × 1,155.
> N5. BOUGHT BOOKS ARE WORTH MORE THAN THEY COST: friend buys the float for 11,112; eight buyer accounts lift the margin to 744 a day for 29 days; friend sells for 100,687 (+90,180) against a ring spend of roughly 46,800.
> Should-fix: "branch" — seven empty shops claimed then released → +23.9 % and bx stays 1.231 (S:430); the swing clawback reaches dues only (S:198) while the proceeds are already on the phone; POST /stocks/mine is unthrottled and writes once per holding per call (S:271, S:102); an eleventh reporter is never stored (S:353) so can repeat heat + look.
> MY DIRECTION — stop patching attack by attack; add ONE invariant the relay enforces at every point where it tells a client to credit coins: a per-LOT ledger (keyed to the lot / shop place, surviving delist and account deletion, holding no player data) of coins IN for that listing (share purchases, fees, fines, clawbacks actually collected from relay-held money) and coins OUT (bell proceeds, sale proceeds, dividends, buy-outs, restitution), with OUT ≤ IN + α × (the clean margin of real sales recorded for that lot, lifetime), α well below the point where buying goods to pump the books can pay (your own sim's take-out is ~⅓ of the shop's year — start there and prove a ring buying its own goods always loses). When the ledger has no room, the world says so naturally: "no buyers at this price today" (the funds' bid is thin) — a sell fills partly or not at all; the bell pays what there is and the rest later. Then no stack of moves, resets, deletions, branches or bought books can mint, whatever the price formula does. On top of that: fix N1 (cases only from crooked acts), N2 (update the holding before the case path returns; one share is paid once), N4 (bell / ban / debt remembered per lot; a deleted account's debt and ban carried by the lot), and the should-fixes. Add each N1–N5 + branch as a test that fails on 17bd679, and a property test: random action sequences by 3 colluding accounts for a simulated year → ledger OUT never exceeds IN + α·margin and no honest owner is ever banned. Then "READY TO DEPLOY: <head>" again — I will have it attacked a third time.

**My notes for whoever picks this up (where to cut):**
- The ledger: a `stock_lot (ref PK, inC, outC, mLife, bellPaid, ban, owe, cases)` table keyed by the shop's lot id
  (`ref`, e.g. `lakewood:57:133`) — no player id. `onSale` adds the clean margin to `mLife` (related-party + one-buyer rules as
  in `books()`). Every place that returns coins to a phone or adds to `stock_due` goes through ONE `pay(ref, pid, want)` →
  `min(want, inC + α·mLife − outC)` (the rest: "no buyers at this price today" / paid later). Places: the bell + escrow weeks
  (S `list`, settle's stream loop), owner stake sales, every sell order (`c.paid`), dividends (accrue), delist buy-outs,
  restitution in `caught` (the Restitution Fund can stay a backstop ONLY for holders' own paid-in coins — check it against
  the ledger's IN), going private. IN: every buy order's `paid`, fees the relay sees (uw, fund cut), till coins taken
  (`tillTake`), clawbacks actually collected.
- N1: heat only from crooked acts (pump, hide, backdate, cook, wash, rumour, consultant); `lookNow` may run on reports /
  swings but `caught` must require `L.crooked` (a crooked act recorded) — else "a look that finds nothing". Drop `cutRepeat`
  heat; the halving alone + the band handle cuts.
- N2: in `/stocks/order` sell, update `stock_hold` BEFORE `lookNow("swing")`, then return.
- N3: `believed()` must count ALL moves of a kind in the window without the `.slice(-40)` cap (keep a per-kind count +
  last time instead of a list), `hide` adds heat; extra dividends below a sensible size don't move the price at all.
- N4: bell / ban / debt / cases keyed by the LOT (and also by pid); `releaseAll` must NOT clear the lot's memory.
- N5: falls out of the ledger cap (α·mLife) — and `mLife` only counts clean margin (related parties out).
- Should-fix: branch counts only shops held ≥ 28 days with sales, `bx` recomputed (not ratcheted) from the current count;
  `/stocks/mine` rate-limited + accrue only on collect; reporters stored as a count + a seeded set (no cap at 10).
- Then: the property test (3 colluding accounts, random actions, a simulated year) in `scripts/tests3d/iporules.js` or a
  new `server/test-stocks-prop.mjs`; report "READY TO DEPLOY: <head>" with the test names.

**handed over** — ci/ipo, 2026-12-21. (→ §14: done, round 3.)


## 14. ROUND 3 (ci/ipo, 2026-12-21) — unmintable by construction: THE FUNDS' THIN BID

**The invariant** (`server/stocks.mjs` › THE LEDGER; `data.js › IPO.ledger.alpha` = ⅓). One `stock_lot` row a shop's PLACE (its
lot id; JSON of numbers only — no player id), surviving delisting and account deletion. Coins IN for that lot, in three buckets:
`h` share buys (+ a case's clawbacks of her dues / till) — pays holders' PRINCIPAL only (cost + losses taken); `d` the real
holders' part of each dividend cut / extra dividend — pays dividends only; `a` the funds' part of the cut, the rest of her
extra dividends, her money for going private. THE ROOM = `a` IN + α × the lot's clean margin this ERA (per 28-day stretch, the
auditor's rules: related parties + any one buyer over a fifth out; a stretch already counted while open never shrinks). ONE
gate `pay(K, want, kind)` for every coin the market credits: principal ← h then the room; dividends ← d then the room;
everything else (the bell, the escrow weeks, her stake's sale, a holder's GAIN, going private's premium) ← the room only. So
OUT ≤ IN + α·margin whatever the price formula does. No room → the world says so: a sell fills partly or not at all
(`why: "thin"` — "No buyers at this price today — the funds' bid is thin"); the bell pays what there is, `L.later` waits
for the next results weeks. A new ERA (the shop's `since` moves: it changed hands / was given up and claimed again) keeps the
place's debt, never its unused room. Debts cut from sales are a SINK (never room).

**α = ⅓ and why.** (1) It is what an honest owner takes out anyway: the sim's "sells her whole stake at the lock-up's end"
= 31–32 % of the shop's year, so α never pinches an honest listing that has a few months of books (a young one's bell waits).
(2) A ring buying its own goods: per sale it loses `price − ⌊0.85·price⌋ + cost` and adds at most `⌊0.85·price⌋ + tip − cost` of
margin; the worst case in the band (a balloon, cost 6, at 10 with the 10-coin tip) is 12 margin for 8 lost → ≤ 1.5 margin a
coin lost → the room it buys ≤ α × 1.5 = 0.5 of what it spent. It always loses; the property test checks the strong form
(the ring's coins + EVERY coin of room left on the relay ≤ 0).

**The round-2 list, each a test in `server/test-stocks.mjs` that FAILED on 6818965 and passes now:**
- `N1 an honest owner is never framed` — `rules.js › crooked(L)`: a case needs cook / rumour / backdate / consultant / pump /
  hide / wash on HER tape; otherwise `caught()` is "a look that finds nothing" (heat → 0). `cutRepeat` heat is 0; a cut never looks.
- `N2 one share is paid once` — the holding is updated BEFORE the Commission looks; a swing's gain is HELD on the relay three
  days (`stock_hold.cg/gat`), so a case takes it back (the should-fix "clawback reaches dues only" is gone with it).
- `N3 …` (three checks) — per-kind move counts (`L.mk`, `rules.js › noteMove`), no 40-move list to push out; `hide` is heat +3
  and looks; an extra dividend under 0.2 % of the company's value moves nothing (`IPO.divSensible`), bigger ones scale.
- `N4 [list → collect → delete → …] ×3` — the lot remembers bells / ban / debt (`releaseAll` carries them to the place,
  then deletes hers; listings + cases keep no owner id; her customer rows get a random tag so the one-buyer rule still holds).
- `N5 bought books …` — falls out of the ledger (the friend's gain ≤ α·margin; the pump loses ~24k beyond the honest room).
- `branch: …` — a branch = another of her shops ≥ 28 days old that sold in its last 28 days (`shopRefsOf` link), `bx`
  recomputed each results week (never a ratchet).
- `should-fix: POST /stocks/mine reads only … throttled` (0 writes; `pending()` shows what collect would bring) ·
  `should-fix: after ten reporters …` (an eleventh adds no heat, no look).
- Delisting / restitution are LAZY: no per-holder loop anywhere; each holder's claim (`cp` principal, `cg` gain) is made and
  paid through the gate when she collects. Going private short of money → `why: "short"` (no debt, no ban).
- `PROPERTY (a ring of 3 …)` + `PROPERTY (an owner who makes only honest moves …)`: random sequences (list with every option,
  buy / sell, every move, reports, collect, private, delete-and-reclaim, extra shops claimed / released, buying the shop's goods
  with tips) for a simulated year; `PROP_SEEDS` (default 30; 200 run clean: 1,511 listings, 1,364 cases, best ring −589;
  honest: 1,042 listings, 0 cases, 0 bans).

**Tuning:** dividends 6 → 7.5 % of the float's share of margin (`IPO.payout`) — at N = 200 the average shop's patient holders
were +5.5 %/yr (the N = 24 "19 %" was noise); now see the sim lines in the READY message. Client: `kNo.thin`, `kNo.short`,
the bell's "later" in `kRang`, a partial sale / held gain said in 📱 (`index.js`). Local relay: `releaseAll` now wired.

**Not done / for the third attack:** the deploy (the coordinator). Free plan: per sale ≤ 1 extra read (the lot) + a write only
when a 28-day stretch closes; per request ≤ a handful of lots; no scans beyond one listing's holders for a case's letter numbers.

### 14b. After the third attack (86517df: no blocker) — the coordinator's four, done

1. **Every real holder ends whole after a case** (`R4-1`): restitution no longer skips accounts on the swing list; a swing
   trader loses only her GAIN (held three days, clawed), never her principal. Partial sellers end ≥ what they paid in total.
2. **A holder can always exit** (`R4-2`): a sell fills ALL its shares; the principal (min(sell value, her cost)) is paid at once
   from bucket h; only the gain above cost waits (`cg`, reply `thin: 1, owed`) — and waiting holders' gains (`K.gq`) rank AHEAD
   of the owner's money: `pay(…, "o")` (the bell, the escrow weeks, her stake, her dividend share, a private refund) only uses
   room beyond the queue. `kNo.thin`: "you got your money back now; the rest comes when there are buyers".
3. **Privacy** (`R4-3`): `releaseAll` replaces every copy of the id — `stock_list.reports`, swing / swungP ids inside `s`,
   `stock_case.s`, customer rows — with one random 16-char tag (counts still work). (One `LIKE` pass over listings per deletion.)
4. **Rings through the real shops.mjs** (`R4-4`): 2-, 5- and 8-buyer rings (stock at depot cost, top of the band, the 10 tip at
   her counter, ~200 days, the friend takes the float, both sell along) — net always < 0 with goods worthless, and ≤ 0 even
   counting every coin of room left; break-even 7.7–9.0 coins a good (more than the goods cost). The closed-form table over
   EVERY good × price × tip: worst is the balloon at 10 + a 10 tip — a bought one must be worth 4 of its 6 coins (67 %) before
   a ring gains. No route turns a bought shop good back into coins (props; restock only at the depot at cost) — if one ever
   does at ≥ that share, move `shops.mjs` bandMax or `IPO.ledger.alpha`.
