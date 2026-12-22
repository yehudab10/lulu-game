# ci/scandal — roadmap 66 (🗂️ a secretary) + 67 (📰 scandals), woven into what exists

The owner: (2026-12-08) "a secretary and scandals and eventually a working stock market which would also be by some players
who choose to go public"; (2026-12-21) "66 and 67 should be added and Incooperated with existing game features."

**The brief is "incorporated": nothing here is an island.** Every piece below names the hook it uses. Two feature ids:
`scandal` (67, `features/scandal/` → `ctx.scandal`) and `secretary` (66, `features/secretary/` → `ctx.secretary`, from slice 2).

## 1. What already exists (read before building — the survey, 2026-12-21)

| piece | where | what it gives us |
|---|---|---|
| power's `scandal()` | `features/power/index.js` (`S.scandal = played` → −30 standing, fading over 10 played days) | THE door. 6 callers today (power's envelopes, react's `b.scandal`, the player mayor, highlife ×2, the Bureau). |
| power's exposé | `power/deals.js › expose` | the template: undo the favour → `scandal()` → a 🗞️ inbox row from *The Midwood Shmooze* → a warrant → street gossip 3 days |
| the player mayor's scandal | `careers/mayoroffice.js › scandal(story, line)` (+ `graft.js` audits, `crooked.js`) | 2 in a term = removed; it already calls `power.scandal()` |
| the recall | `careers/vote.js › RECALL / recallPasses`, `server/civic.mjs /civic/recall` (not deployed) | rules exist, nothing in the client |
| the paper | *The Midwood Shmooze*, editor Yenta Kvetchman (react cast `kvetchman`); `careers/newsboard.js` (the A-frame out front, only while the reporter role is live); react's `CHAT_EXTRA` (the 📱 group chat's paper line) | where a story is SEEN |
| the radio | KVETCH 1450 AM (`hustle/data.js`, Dr. Feh); `ctx.hustle.radio.topical(fn)` | where a story is HEARD (in the car) |
| the street | `ctx.react.addLine({ line, when })`, `ctx.react.did(kind, marks, witnesses, group)`; power's `STORY.gossip` | where a story is SAID |
| found-out paths | react's mayor chain (`mayorPaper` → `spill`), `cityhall:story` (the paving photo → the paper), `corp:file` (the corner office's file), `corp:caught`, `finance:caught`, `ipo:caught`, `route:caught`, `secrets:tip` | where a LEAK comes from |
| markets | `ctx.stocks.move(t, pct, why)` (capped ±8 %), `ctx.stocks.know(t, key)` (→ finance's insider-trading crime), `ctx.corp.effect(co, {rep})` | what a scandal MOVES |
| the court | `ctx.law.addWarrant`, `ctx.civic.courts.addCase` (Courtroom 2B), `ctx.fedprison.tag` | where a scandal can END |
| secretaries | City Hall's Mrs. Rivky Fein (Midwood) / Mrs. Tziporah Gold (Lakewood) — `cityhall/data.js`, hot `secretary` in the lobby; corporate's FRONT DESK rung (`corporate/roles.js`: the phone, who gets in, the boss's calendar) is "roadmap 66's start" | 66 builds on these two |
| the route helper | `route:turnup {caught}` — "someone close keeps the books" | the secretary's book-keeping (slice 2) |

## 2. The shape

### 67 — one scandal engine (`features/scandal`), entered through power's door

- **`ctx.power.scandal(story?)`** stays THE door. With no argument it does exactly what it did (her standing drops) and the
  engine also records a story about her. With a story `{ who, kind, head, size, src }` it opens that story. The engine
  never keeps a second standing: her standing hit is still power's `S.scandal`.
- **A story** = who it is about (`lulu` or an NPC official), what (a headline from data, absurd and local), how big
  (1–3), where it came from (`leak` / `whistle` / `paper` / `audit` / `world`), who caused it (`lulu` or nobody), the
  played day it broke. Everything else is DERIVED by pure rules (`rules.js`, run in Node by the test): its heat today
  (fades every played day, faster on the way back), its stage (breaks → runs → the consequence → the way back → gone),
  whether it is the FRONT PAGE (only the hottest story is; a bigger story pushes a smaller one to page 6 — the "bigger
  story" way back), and the consequence's outcome (seeded by the story: cleared · censured · steps aside).
- **It RUNS** where people already read and hear the news: the Shmooze's A-frame front page (`newsboard.js` gets one small
  additive hook: `FRONT` — a running story takes the front page and the board stands even without a reporter), the 📱
  group chat's paper line (`CHAT_EXTRA`), KVETCH 1450 (`radio.topical`: Dr. Feh's callers have opinions), the street
  (`react.addLine` while it runs; the official's own group's react facts move by `did`), and ONE 🗞️ Messages row only
  for a story SHE caused or one about her (`ctx.phone.add({ kind: "notice" })`). No pop-up.
- **NPC officials get scandals on their own:** a WORLD story every ~9 days of the world's date, seeded (the same for every
  player and friend, 0 messages — golden rule 11 (a)). The ones she causes are hers (her save), seen by friends through
  the same seeded board only when it's the world's; hers are her own result (rule 11's exception) until a later slice.
- **Consequences, through each owner's hook** (an official "under fire" is `ctx.scandal.under(id)`):
  the mayor of a town — his office does no favours that week (power's `mayor()` asks; a person says why); Captain
  Ostrow — no envelopes, no "extra warning" while I.A. is in his drawers (power's deals + `pass` ask); Inspector
  Pinchas — no donut fund; a company's CEO — `corp.effect(co, { rep: − })` + `stocks.move(ticker, −)` at the bell (the
  listed price moves; capped by stocks' own caps); the hearing in Courtroom 2B is the consequence beat (reported in the
  paper + on KVETCH; slice 4 makes her own a real docket case); steps aside = the official is benched a few played days
  (his favours / envelopes closed, a deputy's line).
- **The way back:** time (heat fades), the apology tour (the official's line on the street, a ribbon), a bigger story.
- **She causes them** (slice 1): she LEARNS a piece of dirt (an official's file — `corp:file`; the mayor's chain's
  "spill"; the paving photo; later the secretary's desk) → a 🗞️ notice row: 📰 give it to Yenta (a tip — paid only if it
  checks out; shaky dirt that runs wrong is a libel fine) · 💸 sell it to his rival (more, and he may learn who) · 🤫 ask
  the official for something to keep quiet (the most, EXTORTION if it goes wrong — and then it runs with HER name in it)
  · 🤐 keep it (react: trusted with that group). Dirt on a listed company also marks `stocks.know(t)` — trading on it
  before it breaks is finance's insider trading, with its own risk. Supply is the world's: each official has a few
  pieces, re-seeded by the world's month (rule 14: no caps, no cooldowns).

### 66 — the secretary (`features/secretary`, slice 2–3)

- **At officials' doors:** the mayor (City Hall's Mrs. Fein / Mrs. Gold — the existing NPC, wrapped, not replaced), a
  judge, the don (Aunt Frumie already texts for him), a CEO (corporate's front desk), the Commission. When she wants
  something from an official, HIS secretary is the person in the way: she asks what Lulu needs (rule 13), names the
  price of a slot on the calendar (the official's real time), takes a favour or an envelope (rule 14 — a crooked road
  that can go wrong), and sometimes leaves a folder on the desk (dirt → 67).
- **Hiring her own** when Lulu is a boss (shops / mayor / a route / listed / the farm): a named person with a SEEDED
  character (loyal ↔ leaky, sharp ↔ sloppy) and a wage; keeps her calendar (rows in 📱 › My stuff through
  `phone.add({ kind: "owned" })`), screens callers (react's walk-ups / texts wait for her), keeps the books (catches the
  route helper's skim sooner — `route:turnup`), and can be bribed by others or leak (→ a story about Lulu).
- **Working as one** (slice 3): corporate's front-desk rung — the desk's pieces get a "what you saw" beat: the boss's
  file, the calendar's odd lunch → sell it / leak it / keep quiet and be trusted (`corp` rep + a promotion's odds).

## 3. Money (golden rule 5 › Corruption may pay; rule 14)

Tip fees and hush money are SOME coins, sized against an honest shift (90–280 for ~10 min). Each choice is a gamble
whose odds are said on the row; expected value per piece ≤ an honest shift for the time it takes to find one, the
greedy path (always ask for hush money) loses on average, nothing is riskless. Proven by a seeded sim in the rules test
(`scandalrules`), which also proves "more never makes less" for the honest path (each extra tip adds, a little less). No
coins ever leave another real player.

## 4. Slices

1. **The engine + one full NPC loop** (this landing): power's door, stories + rules, the world's seeded NPC stories,
   the channels (board, chat, KVETCH, street, one notice), consequences for the mayors / Ostrow / Pinchas / the four
   CEOs (+ tickers), the way back; she causes them from the corner-office file, the mayor's chain and the paving photo,
   and decides in a 🗞️ row. Tests `scandalrules` (Node, the sim) + `scandal` (played).
2. **The secretary at officials' doors + hiring her own.**
3. **Working as a secretary** (corporate's rung) + selling / leaking / keeping quiet.
4. **Her own scandals:** as mayor (the recall's client side over careers' rules; the hearing as a 2B case), shop owner
   (customers stay away a while — playershops' orders get one additive multiplier hook), listed company (a story is a
   `stocks.move` on her ticker only where the relay allows — else the Commission's look), trader; her apology tour.
5. What is left (friends seeing her story, the Lakewood paper's name, polish).

## 5. Decisions I need (I carry on with my pick meanwhile)

1. **Recall of a PLAYER mayor** needs the relay (`/civic/recall` is written, not deployed). Slice 4 builds the client on
   it, kill switch OFF; the coordinator deploys. (My pick: yes, as careers' plan §6.7 says.)
2. **Two small additive hooks in another builder's files:** `careers/newsboard.js` (an exported `FRONT` list the board
   asks, and it stands while a story runs) — and, slice 4, one multiplier hook in `playershops/orders.js`.
3. **Phone:** only existing kinds (`notice` for dirt she holds / her story running; `owned` for her secretary in slice
   2). No new icon, no new top-level row.

## 6. Content lines (hard)

Cartoon; made-up people and absurd LOCAL issues (parking permits, kugel recipes, fake certificates, a hot tub on the
council's budget); no sexual content even by suggestion (no affairs); no child in any crime; nothing holy a prop / gag /
reward / target; no guns; no real person, no real-world politics; Dina's mode gets nothing; shut on Shabbos / Yom Tov
(the paper doesn't print; a story that would break waits); in-game coins only.

## 7. Status + hand-over (2026-12-21)

**LANDED on main** (all ON; `?scandal=0` / `?secretary=0` turn a page off):

| slice | head | what a player sees | tests |
|---|---|---|---|
| 1 | 423c51e | the engine through power's door; the world's own NPC stories (seeded by the world's date); the Shmooze A-frame / group chat / KVETCH 1450 / passers-by; the 🗞️ notice (Yenta · the rival · hush money · keep it); under-fire lines (mayor's favours, the aide, Ostrow); a CEO's rep + ticker; the hearing; the way back | `scandalrules`, `scandal` |
| 2 | 423c51e | City Hall's secretary (Mrs. Fein / Mrs. Gold) in the way: the mayor's calendar (a slot or the 60 "scheduling fund"), a leaky one's gossip, the desk; ONE menu with careers' advisor desk (`desks.js › EXTRA`); her own secretary when she's a boss (agency, wage, calendar, books, raise, a leak) | `secretary` |
| 3 | 1ed8556 | Lulu AS the secretary: the boss's file + the visitor with an envelope on every company's front desk (`ctx.corp.addWork`) | `secretarywork` |
| 4 | 4bc0b4a | her own scandals: react, her shop's orders thin (`playershops/orders.js` asks `shoppers()`), the co-op board reads the paper (`highlife/penthouse.js`), her company if she's CEO; the way back (say sorry on KVETCH, make it right) | `scandalher` |
| 5 | 622118c | the courthouse clerk as the judge's secretary: gossip on Judge Pfeffer; "could a page go missing?" (80 + rugelach) → law's `court.js › EVENT_HOOKS` at her next solo hearing: the lightest charge drops, or found → BRIBING A PUBLIC SERVANT (federal) + her name in the paper | `secretaryclerk` |
| A+ | 0e5a952 | (part 2) a scandal line in the money benchmark; City Hall's scheduling fund 180, the clerk's page 150, making it right 150 × size | `moneybench`, `scandalrules` |
| B | 0f26cce | 📜 the player mayor's RECALL over the live `/civic/recall`: her story → a room note in her town → voters of that election get ONE 📱 row → sign; she hears it (secretary / Yenta), her row counts the names beside the way back; enough → careers' `remove("recalled")`, the deputy texts, the street says it | `scandalrecall` (two pages, local relay) |
| C | 13d618b | more secretaries at doors: Mr. Gornisht at the Commission's window (appeal / the bottom of the pile on her listing ban) + the four receptionists (the boss's opening or tulips; a good word toward her next title) — hooks wallst `CLERK_ROWS`, corporate `DESK_EXTRA` | `secretarydoors` |
| D | 13d618b | friends see HER story: a room note `sh:<id>` where she is → passers-by say her headline | `scandalrecall` |

**Lines changed in other features' files (all additive):** `power/index.js` (scandal(story) → the engine; `mayor(kind, { meeting })`;
under-fire in `mayor()` + `pass()`), `power/deals.js` (under-fire in `offers`), `careers/newsboard.js` (`FRONT`), `careers/desks.js`
(`EXTRA`), `playershops/orders.js` (`pay`: shoppers), `highlife/penthouse.js` (`story`: the board's heat). The clerk's court event sits at the FRONT of law's `EVENT_HOOKS` (`unshift`: purpose3court reads Heshy's as the last one).

**Left (slice 5 and after) — in order of value:**
1. ~~The player mayor's RECALL~~ — DONE (part 2, `recall.js`; careers hooks: `civic.js › recall` export, `town` + `term` on
   careers:election's vote event, `remove("recalled")` counts as removed). Not done: a mayor who never comes to her own town
   never puts the note up (rooms by place) — a voter only hears of the petition in that town while the note lives (30 min,
   renewed while the mayor is there); a petition she saw stays on her phone 48 h.
2. **More secretaries at doors** — PART DONE (part 2, `secretary/doors.js`): Mr. Gornisht at the Commission's window (wallst
   `CLERK_ROWS`) and the four companies' receptionists (corporate `DESK_EXTRA`), test `secretarydoors`; and the Don's Aunt Frumie
   (ci/smallthings 2026-12-22, `secretary/frumie.js`, test `secretaryfrumie`). The shape she was built from: the Don's
   **Aunt Frumie** at Shpilkis Appetizing (careers' storefront dress — `careers/mafia.js › ROW`, the room's `interior:enter` like
   `family.js`'s card table). Not built because ci/careers part 4 is editing the family's files right now. Shape: a seated
   person by the counter, loyal (leak 0.1) + sharp (0.9); 🎩 "I need to see Zalman" — after the Sunday delivery (a wait) or the
   knitting fund (an envelope, a cop across the street: a story about HER); the audience = the Don's favour through careers'
   own family API (ask its builder for a door); 🗞️ she never talks about Zalman (dirt only on the Kishke brothers' side).
3. **The reporter writes it herself:** with careers' reporter role, the 🗞️ notice could offer "write it up" (her byline on the
   A-frame through careers' own `file()` — needs a ctx door on careers' reporter; ask its builder).
4. **A listed shop (ipo) in the paper:** her ticker is the relay's — the client may only ask the Commission to look
   (`ipo/net.js › report` is not on ctx); needs the ipo builder.
5. ~~Friends see HER story~~ — DONE (part 2, `scandal/shared.js`: a room note `sh:<id>` → passers-by say it; tested in `scandalrecall`).
6. Her own secretary screening react's "… wants a word" texts (react's waiting text could ask `ctx.secretary.mine()`).

**Money (retuned 2026-12-21, 04dbf28):** against the measured decent honest hour (951 — `scripts/money-benchmark.mjs`):
tip 100–250 (never a loss), rival 400–800 (1 in 4), hush 1,000–2,500 once a story (~1 in 3; bust 1.4 × the take), × 0.6 for
the smaller officials; `scandalrules` proves it. A `moneybench` line for scandal is NOT added yet (the coordinator asked for one).
`careers:scandal { kind: family | badArrest | bench }` (ci/careers part 4) gives careers' own story its headline.

**Known red not caused here:** `careerslaw` › "a third shift the same day: one plain line, no hearing" fails with or without
this branch's last slice (ci/limits' "no hard limits" lets a third shift run — the test's expectation is careers' to update).

**Part 2 notes (2026-12-21):** `financecommission` › "…off() unregisters" fails on clean main too (not this branch). Under heavy
parallel load `corporate` › "her picks are drawn on her monitor's calendar" and `finance3` › "flat since the last letter" can fail;
both pass alone. Next in value: Aunt Frumie (after ci/careers part 4 lands), then her own secretary screening react's texts.
