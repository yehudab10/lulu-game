# ci/stocks — 📈 the market itself (roadmap 74 (C), starts roadmap 68)

Feature `stocks` → `ctx.stocks` (`3d/js/features/stocks/`). Siblings: `ci/tunnel` (A, `manhattan`: the tunnel + lots),
`ci/wallst` (B, `wallst`: the exchange, the brokerage room, the people), `ci/finance` (D, `finance`: careers + the
crooked side, built on THIS API). The owner's words: 2026-12-08 "a working stock market which would also be by some
players who choose to go public and stuff"; 2026-12-21 "…the usual stuff of careers, retail investing for newbs somehow
either with a broker or something, hedge funds, corruption, etc and fitting everything into what we have."

Lines: in-game coins only — play money, nothing to cash out, never real money, never real investment advice; made-up
companies of THIS game only (no real company, exchange, index, ticker or price — every ticker is 6 letters, which no
real US listing uses); cartoon; no real-world politics; Dina's mode gets nothing; no new pop-ups; never from another real
player's wallet.

---------------------------------------------------------------------------------------------------------------------

## 1. THE API CONTRACT (stable — B and D build on this; additive changes only, announced in AGENTS §6)

Everything is on `ctx.stocks` (defined at import time, so `ctx.stocks && ctx.stocks.on` is the guard). While the switch
is OFF every reader still answers with the right SHAPES (quotes, history, board) and every writer answers
`{ ok: false, why: "off" }` — so B and D can build and test against it today (`?stocks=1` turns it on for a page; a
test page `?test&enable=stocks`).

| call | returns | notes |
|---|---|---|
| `ctx.stocks.on` | boolean | the switch (`data.js › SWITCH`), false in Dina's mode |
| `tickers()` | `[{ t, co, name, short, what, mark, color, sector }]` | `t` = the ticker ("KUMQAT"); `co` = the `ctx.corp` id when the company is one (else null); `mark` = a drawn mark the game already has (an emoji / corp `icon`) |
| `quote(t, T?)` | `{ t, price, open, change, mood, bid, ask, at }` | `price` coins (2 decimals); `open` = the price at the start of today's session; `change` = price/open − 1 (a fraction: 0.012 = +1.2%); `mood` = "up" \| "down" \| "flat" (the whole market today); bid/ask = what a sell / buy actually gets; `T` = ms (default now) |
| `history(t, n?, step?)` | `[{ at, price }]` oldest first | n points (default 48) `step` ms apart (default one tick = 10 min) ending now — what a drawn line reads |
| `open(T?)` | `{ open, why, who, line }` | `why`: "open" \| "night" \| "shabbos" \| "yomtov" \| "sunday"… \| "off"; `line` = what a person says ("Bell's at nine. Go home.") |
| `buy(t, n, opts?)` / `sell(t, n, opts?)` | `{ ok, n, price, paid, fee, deep, why }` | `price` = the average FILLED price (depth: a big order fills worse; `deep` = past the float); `paid` = coins that left (buy) / came in (sell), fee included; `opts.practice` (paper shares), `opts.dry` (a quote of the order, nothing moves — "a first press never spends"); `why` on a no: "off" "closed" "account" "adult" "coins" "shares" "size" (not a whole number) "ticker" "dina" — NO caps |
| `holdings(practice?)` | `{ cash?, rows: [{ t, n, cost, value, change }], value, cost }` | `cash` only for practice (the paper balance) |
| `move(t, pct, why, opts?)` | `{ ok, pct, why }` | THE ONLY WAY another feature changes a price: a jump of `pct` (fraction, capped ±`CAP.move`, ±`CAP.day` per ticker per day, the total squashed into ±`CAP.total`), logged, emits `stocks:move`. `opts.src` (your feature id), `opts.self` (she caused it → a `know` mark, see below), `opts.fade` (days — ONLY a rise may fade: a pump; a drop is permanent, so "buy the dip and wait" is never a sure thing) |
| `know(t, key, at?)` | the mark `{ t, key, at, src }` | SHE learned something about `t` before the tape did (`at` = when she learned). `knows(t, since?)` → her marks. D's insider check: a `buy` of `t` between a mark and the matching `move` is inside trading. `move(…, { self: true })` records one for her own deeds at the moment of the deed |
| `trades(since?)` | `[{ id, at, t, side, n, price, fee, paid, practice, knew }]` | her own tape (`knew` = keys of fresh marks on that ticker at the time) — for the regulator |
| `broker.desk(rt, who)` | Promise | runs the broker's conversation in ANY interiors room (B's ✋ at the brokerage desk calls it; `rt.say` / `rt.choose`; `who` = the person B drew there) |
| `broker.phone()` | Promise | the same conversation from 📱 (until Gelt Street stands) |
| `board(T?)` | `{ open, why, rows: [{ t, short, price, change, up, mark, color }], index, line }` | what B's big board shows; `index` = the whole market's own index (the "Kvetch-30", a number of our own) |

Events: `stocks:move { t, pct, why, src, at, self }` · `stocks:trade { t, side, n, price, fee, paid, practice }` ·
`stocks:open { at }` · `stocks:close { at, why }` · `stocks:account { practice }`.
Test knobs: `ctx.stocks.debug` { T (pin the clock), FORCE { open }, S (the save), R (rules.js), D (data.js) }.

---------------------------------------------------------------------------------------------------------------------

## 2. THE LISTINGS (data.js › LIST)

| ticker | company | what they do (the game's voice) | mark |
|---|---|---|---|
| STICKR | Gold Star Behavioral Group (`corp: aba`) | "Every small win counts. They count them twice — once for the kid, once for the insurance." | ⭐ |
| NEBECH | Nebech Mutual Insurance (`corp: nebech`) | "Covers almost everything. Read page 40." | ☂️ |
| SHTARK | Shtark Holdings (`corp: shtark`) | "Owns a little of everything. Nobody's sure what. Including them." | 🏬 |
| ASFALT | Feldstein Paving & Sons (`corp: paving`) | "Every pothole in Midwood is a business plan." | 🚧 |
| KUMQAT | Kumquat (`corp: kumquat`) | "The phone with the fruit on it. The keynote is in the dome." | 🍊 |
| MAHALL | Glatt Mahal | "The supermarket. Twelve kinds of herring. Eleven are out." | 🛒 |
| KUGAIR | Kugel Air | "Flies to Tel Aviv. The kugel is extra. The legroom is legend." | ✈️ |
| TRAILZ | Mazel Trails | "The coach to Lakewood. On time, mostly, with a Tehillim." | 🚌 |
| SLICES | Slice of Sinai | "Pizza. The line is longer than the menu." | 🍕 |

A company the corporate world adds later (`ctx.corp.addCompany`) can be listed by adding one row. Prices start
between 8 and 120 coins.

## 3. PRICES THAT MEAN SOMETHING (rules.js, PURE — Node test `stocksrules`)

`price(t, T) = P0 × exp( β·MKT(T) + OWN_t(T) − ½σ²·ticks + EV_t(T) )`

- **The shared tape (MKT, OWN):** a random walk on the real clock, one step every 10 real minutes, seeded by
  (ticker, step) and built with the Brownian midpoint construction (Lévy) so ANY moment is computed in ~22 hashes — no
  `Math.random`, no history to store, the same tape on every friend's screen. A random walk is a fair game: given
  everything on the screen, the next step is as likely up as down; the −½σ² term makes the price (not its log) fair too.
  So the shared part alone gives momentum traders, dip buyers and holders an expected gain of exactly 0 — the fees make
  it negative. Yearly swing ~25% a ticker; β ties tickers to the market (`MKT`).
- **Her world (EV):** what she did and what happened in HER world moves her copy of the price, at once — the jump is
  in the price before she can act. Sources (each through `move()`, capped): `corp:caught` (a padded bill found: −6%),
  `corp:work` at the top rungs (a great / bad quarter she ran: ±1.5%), `careers:contract` (the mayor's road contract to
  Feldstein: +3%, a kicked-back one: +3% then −5% if caught), `rob:job` at that company's shop (−2%), `secrets:ring`
  raided (−4% SHTARK), Kumquat's keynote (±3%, seeded by the keynote's day), a Shmooze scoop (D), a strike, the season
  (Glatt Mahal before Pesach +2%). A drop is permanent (no "it always comes back"); a rise may fade only when declared
  (a pump). Her copy differs from a friend's by exactly her world's events — the shared tape is the same.
- **The books are read, not faded:** `ctx.corp.books` fade her deeds 0.85 a day; a price that faded with them would
  climb back predictably after every scandal (a free dip to buy). So the market reads the DEED (the event) once, as a
  permanent jump, and the board shows the books beside it.
- **Hours:** open Sunday–Friday 9–17 on the WORLD's clock (`storefronts/hours.js › worldNow` — the sky's hour in a
  Cruise day, the real date) and SHUT on Shabbos / Yom Tov (`holyNow`, from Friday evening) and at night; the broker (or
  the guard at the door) says so. The tape keeps walking while it's shut (what happened overnight is in the morning's
  price, like real gaps).

## 4. THE BROKER — retail investing for a beginner (broker.js)

**Mendy Gelbart, "your broker, not your adviser"**: three sentences ("A share is a slice of a company. If the company
does well, the slice is worth more; if not, less. I take a little every time you buy or sell — that's how I eat."),
then: open an account (PRACTICE first — paper shares, 1,000 practice coins, nothing real; the real-coin account only
with `ctx.adult`), take an order (buy / sell, safest first: "1 share" before "5"; the first press shows the price + the
fee and asks again — a first press never spends), his opinion (seeded, often wrong, says so: "This is not advice.
Nothing I say is advice. My wife says that too."). At B's desk (`broker.desk`) and from 📱 (`broker.phone`). 📱: ONE
pinned row in 💬 Messages — "📈 Stocks · 3 holdings · +1.2% today" — tap: the holdings, a drawn line per holding, "Call
Mendy". No pop-ups, no nagging. No dividends in stage 1 (a dividend is a coin with no wager behind it — rule 5).

## 5. COINS — a NATURAL market (golden rule 5 as amended 2026-12-21; for EVERYONE — no 18+ switch any more)

The owner: "Don't make the stock market too rigged against players — it should have some natural-ness to it." and
"get rid of this 18+ switch… Everything should be unlocked for all players." So:
- **Real risk both ways.** Each company (`data.js › LIST`) has `mu` (how fast the business grows a year: sound 7–8 %,
  Kumquat 12 %, the shaky ones 0 / −2 %), `div` (a dividend a year, paid quarterly — `index.js › settle`; the price drops
  by it that day: `rules.exDates` / `divsBetween`), and a seeded life a year, the same for everyone (`rules.yearEvents`):
  `boom` (+30–70 %), `crash` (−20–40 %), `bust` (the listing dies: holders' shares are 💀 wallpaper; after `LIFE.dark` 14
  days a NEW listing ("era", `rules.eraAt`) comes back at a fresh price). `lifeComp` gives the survivors back what busts
  and crashes take on average, so a company's expected year is its `mu` + `div`. `books` ("sound" / "risky" / "growth" /
  "shaky") is shown on the board, in 📱 and by Mendy: a player who reads it picks better.
- **News lands 40 % at once, the rest over three days** (`NEWS`): acting fast on public news pays, with risk.
- **Costs:** commission 0.5 % (min 1) + a spread of 0.4 % each side (wider on a wild day) + DEPTH (below). A careless
  over-trader still loses.
- **The yearly rate I tuned to: about +7 % a year on a basket of sound companies** (price + dividends), the whole market
  ≈ +2–7 % depending on the shaky ones, with real losing years. Next to the rest of the game: the bank pays no interest
  (`bank/data.js`: `interest: 0`) and its cards charge 2.5–7 % a statement, so borrowing to buy shares loses; an honest
  career day is 500 coins (`CAREER_DAY`) — 1,500 coins in sound shares make ~100 a year. A rate on capital over time,
  never a per-press step.
- **NO HARD LIMITS** (golden rule 14): depth, not caps. Each ticker's DEPTH (coins of shares near the price — Mazel Trails
  600, Kumquat 6,000): buying eats the offers (every share dearer: × e^(0.02·taken/depth)), selling hits the bids, past
  the float +0.2 per depth (Mendy: "Nobody's selling any more Kugel Air near this price today. I can get you more — at a
  worse price."); the two sides are SEPARATE (a climb she made never pays her way out); her pressure fades (half-life an
  hour). `stocks:trade` carries `size` (paid / depth) — size draws eyes (ci/finance).
- **The sim (`stocksrules`, a year each; last run):** holding one company — STICKR +6 % (38 % of years losing), NEBECH +1 %
  (51 %), SHTARK +5 % (46 %), ASFALT −6 % (55 %), KUMQAT +20 % (49 %), MAHALL +8 % (38 %), KUGAIR −12 % (59 %), TRAILZ −9 %
  (59 %), SLICES +6 % (47 %); a basket of sound companies +7.0 % (37 % losing); diversified + patient (all 9) +1.9 %, ahead
  in 55 % of years; the news reader (sound + growth, sells on bad news, adds on good) +3.1 %; shaky basket −5.3 %; the
  careless over-trader −13.7 % (87 % losing); momentum −45.7 %; pump-and-dump −85 %; buying for a dividend −9 %; the
  keynote coin flip loses; the insider (before a 6 % move only she knows) +9.4 % (17 % losing) — ci/finance's crime.
  Whale on the sound basket: 1,000 → +5.2 %, 50,000 → −56 %, 500,000 → −100 % a year (depth). No riskless profit: every
  winning strategy loses in ≥ 37 % of years. A ticker a year later: −38 % / +1 % / +52 % (10th / median / 90th); 33 of 595
  ticker-years went bust, 66 boomed past +50 %.
- No loops: practice and real have separate pressure (paper never moves her coins' price); dividends are priced out;
  the keynote is a fair coin in the shared tape; the bank pays no interest.
- Practice shares stay as the way to LEARN (1,000 paper coins, offered beside the real account to everyone).

## 6. STAGE 2 — players go public (design; server code written + tested OFF) — HANDED TO `ci/ipo`

What it is: a player's shop / farm / company "goes public" — her business gets a ticker on a shared board; other players
can buy its shares with practice-free coins; the price is the same for everyone.
- **Stored on the relay:** listings { id, owner player id, owner username, business kind, ticker, shares out, a
  price + a 7-day series } and holdings { player id → { ticker → n, cost } }. Player id + username + numbers only.
- **Coins never go player → player.** Buying a player's share pays the MARKET (the house, a sink) — not the owner; the
  owner's business earns nothing from the share price (no faucet, no way to drain a friend). The price follows the
  business's own published numbers (the shop's sales the relay already sees) + a shared tape like stage 1. Whether an
  owner ever gets coins from going public (an "IPO") is THE OWNER's word — not built.
- Additive + backwards-compatible: `/stocks/*` routes, old clients never call them; kill switch `WORLD.stocks: 0`
  (deployed OFF); rate limits (≤ 1 request / 10 s a player, the board cached 60 s) inside the Free plan's budget; the
  filter on tickers (6 letters, a blocklist), report / block like every name.
- `server/stocks.mjs` + `server/test-stocks.mjs` — written and tested only once stage 1 is green. The coordinator
  deploys; nobody here flips a WORLD flag.
- Owner's word needed: any coins reaching a share's owner; listing other players' real businesses by default (opt-in
  only, proposed); turning `WORLD.stocks` on.

## 7. LANDINGS

1. **This doc + the stub API** (switch OFF, shapes right) — so B and D can start.
2. **Stage 1 engine:** rules.js (the tape, events, fees, limits), the save, buy / sell / holdings / move / know /
   trades / board, the 📱 row + the broker from the phone; tests `stocksrules` (sim) + `stocks` (played). Then ON
   (web + app; real coins behind `ctx.adult`), one What's New note, `store/RESUBMIT_18PLUS.md` a few words.
3. Broker at B's desk (when `ci/wallst` has it), events from the siblings, pictures.
4. Stage 2 server code (OFF).

## 8. Log

- 2026-12-21 — plan + API contract published; stub `ctx.stocks` behind `SWITCH.on = false`.
- 2026-12-21 — **stage 1 ON** (web + app): trading (practice + real behind `ctx.adult`), Mendy (`broker.js`: `desk(rt, who)` /
  `phone()`), the 📱 pin (`phone.js`: two-press orders, a drawn line a ticker), the world's events (`hooks.js`: corp:caught
  −6 %, corp:work ±1.5 % (her deed → a `know` mark), careers:contract +3 % ASFALT, rob:job at Midwood's pizza −2 % SLICES),
  the bell (`stocks:open` / `stocks:close`). API additions: `account(practice)`, `accounts()`. Sim (`stocksrules`, a year
  each): random −614, momentum −1,262, dip −477, hold −19, every public event −448, ahead of her own deeds −526 coins a
  year on average; the insider (before a 6 % move only she knows) +153 — ci/finance's risk prices against that.
  Not yet: a Shmooze scoop / secrets / the season as events (needs a small emit on their side; Kumquat's keynote LANDED in the shared tape: a fair ±0.6 % jump at every show's bow, rules.js › keyLog),
  the broker at ci/wallst's desk (their ✋ calls `broker.desk`), stage 2.
- 2026-12-21 — **stage 2 server code written + tested, OFF** (golden rule 3 › STANDING APPROVAL; not deployed):
  `server/stocks.mjs` (`/stocks/config` · `board` (cached a minute) · `mine` · POST `list` (her OWN shop only, opt-in, one an
  account, a 6-letter ticker through the username filter, never one of the game's 9) · `delist` · `order` (asks first, the
  phone pays / is paid by stage 1's fees; the owner can't trade her own listing; ≤ 400 at cost a listing) · `report` (3
  accounts → delisted)); two tables (listings: ticker + owner's player id + kind + ref; holdings: player id + numbers);
  the price = the same fair tape × the shop's standing (thumbs, seized) — the owner earns NOTHING from it, no coin moves
  between players; account deleted → both gone. Wired into `mp-worker.js` (route + `onDelete`) behind `WORLD.stocks: 0`.
  `node server/test-stocks.mjs`: 21 checks green. **For the coordinator's deploy:** it adds `/stocks/*` + tables
  `stock_list` / `stock_hold` to the global Board object, all refused while `WORLD.stocks` is 0. **The owner's word is
  needed** before turning it on (players' businesses on a shared board) and for anything that would pay an owner. Farms
  are not listable yet (no farm id the relay can check owner of). The client side (a "go public" row at her shop, the
  board's player rows) is not built — it waits for the owner's yes.
- 2026-12-21 — **no hard limits** (the owner's word): the four caps (400 a company, 1,500 in all, 800 of buys a day, 12
  trades a day) are GONE; depth + slippage + a float that runs dry (Mendy says so) + separate bid / ask pressure that
  fades + a wild-day spread instead. Sim (a year each, at 50 / 400 / 3,000 / 30,000 coins an order): random −1,081 /
  −3,013 / −90,007 / ruinous; momentum −1,050 / −6,396 / −289,375 / ruinous; dip −3,435 / −7,270 / …; hold −9 / −22 /
  −816 / −604,592; splitting a whale order over hours −1,554 / −1,649 / −4,924 / −813,249; pump-and-dump −1,982 / −6,843 /
  …; every public event −172 / −577 / …; good news honestly −362 / −1,129 / …; ahead of her own deeds −261 / −794 / ….
  Insider: −16 / +91 / −19,031 / ruinous a year — one tip's best take, by ticker: Kumquat 39, Shtark 26, Nebech /
  Glatt Mahal 15, Gold Star 7, Feldstein / Kugel Air 6, Slice of Sinai 5, Mazel Trails 2 coins (bounded by depth; the
  biggest order loses). A year later a ticker is −33 % / −3 % / +38 % (10th / median / 90th, the shared tape) and
  −13 % / +25 % / +77 % with a busy year of her world (good news lifts for good; no grind to the floor). Found + fixed on
  the way: with ONE pressure for both sides a whale could buy huge, sell after a tip into her own climb and take 6 % of
  any amount — the sides are separate now. Stage 2's server orders use the same depth (a shop is thin: 800).
- 2026-12-21 — **a natural market + no 18+ switch** (the owner's words): growth, dividends, booms / crashes / busts +
  relisting, news that lands over three days, cheaper trading (0.5 % + 0.4 %); the real account offered to everyone beside
  practice; the sim's targets in §5. Mendy's menu: `3d/docs/qa/stocks-broker-844x390.png`.

## 9. HAND-OVER for `ci/ipo` (stage 2, roadmap 77 A) — what exists, what must change, the traps

**What exists (`server/stocks.mjs`, tested by `node server/test-stocks.mjs`, wired into `mp-worker.js` behind
`WORLD.stocks: 0`, NOT deployed):**
- Tables in the global Board object: `stock_list (t PK, owner pid, kind, ref, at, reports)` and
  `stock_hold (pid, t, n, cost)`. Player id + numbers only; the owner's username is read from accounts when shown.
- Endpoints: `GET /stocks/config` (`{ off: 1 }` while off) · `GET /stocks/board` (cached 60 s: `{ t, kind, o (username),
  price, week[7] }`) · `GET /stocks/mine?pid=` · `POST /stocks/list` (her OWN shop — `opts.businessOf(kind, ref)` reads
  `shops (owner, thumbs, seized)`; 6-letter ticker through the username filter, never one of the game's 9; one listing
  an account) · `POST /stocks/delist` · `POST /stocks/order { t, side, n }` (the client asks HERE first, then pays / is
  paid on her phone; the owner can't trade her own listing) · `POST /stocks/report` (3 accounts → delisted). Account
  deleted → `releaseAll(pid)` drops her listing and holdings. Rate limits per account + IP.
- Price: `priceOf(r, T)` = stage 1's fair shared tape (`rules.priceAt` on a row `P:<ticker>`, p0 20 × the shop's standing:
  thumbs up to +30 %, seized −40 %). Orders fill through `rules.fill(…, cfg.depth = 800)` with in-memory per-player bid /
  ask pressure (a `Map`, fading).
- Coins stay on the device: today the server only records shares; `paid` comes back for the phone to move.

**What must CHANGE for the owner's word (2026-12-21: "Shop owner should be able to earn from shares… comply with
regulations and deal with the sec… a real tradable thing once on the market with moves that could affect the stock
price — the owner can also pull off illegal moves ofc with risk"):**
1. **The owner EARNS:** at listing she sells part of her shop (the float) — the coins buyers pay for THOSE shares go to
   her (today they go to the house); she keeps the rest and is paid dividends on it like any holder. This is the first
   path where coins move between players' wallets BECAUSE both acted (she listed, they bought) — rule 5's "never from
   another real player's wallet without both acting" holds; say it in the deploy note.
2. **The Fairness Commission (ci/finance)** before listing: a filing, an audit of the REAL books (playershops' sales the
   relay already sees), a lawyer, a fee; or cooked books at a risk. Add a `listing.state` (filed → audited → listed) and
   who audited it.
3. **The price follows the business:** her shop's real sales (relay data), not only thumbs; her legal moves (a sale, a
   new product) and illegal ones (a pump in the Shmooze, dumping before bad news, hiding a bad quarter) move the SHARED
   price through a server-side `move` with stage 1's caps (`CAP.move / day / total`) — never set.
4. **The Commission reads her tape:** store each listing's own trades by its owner + insiders (pid, side, n, at) so
   finance can check "sold before the bad quarter".
5. **A caught fraud makes REAL holders whole first** from the clawback (restitution), then fines.
6. Dividends for listed shops from real profit (relay sales − costs), paid by the server as a record the phone collects.

**The traps (found the hard way in stage 1):**
- **The 6 % whale exploit:** with ONE pressure number for both sides, a whale could buy huge (pushing her own price up),
  get a tip, and sell into her own climb — taking 6 % of ANY amount. Keep bid and ask pressure SEPARATE (`rules.fill`:
  buying eats offers, selling hits bids). `stocksrules` checks a 2,000,000-coin round trip on a tip loses.
- Practice must never move a real price (separate pressure).
- Dividends must drop the price on the day (else buy-for-a-day is free coins).
- A bust ends a listing: holders' shares of the old era are worth 0 (`h.era`); don't let a relisting revive them.
- News that only ever hurts (robberies, scandals) grinds a ticker to the floor — keep good and bad about even.
- Rounding: always round for the house (`Math.ceil` paid on a buy, `Math.floor` on a sell).
- The Free plan: the board is cached (60 s); never compute a price per request per listing without the cache.

**handed over** — ci/stocks, 2026-12-21.
