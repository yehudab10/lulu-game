# ci-finance — the careers and the crooked side of Gelt Street (roadmap 74 D)

The owner (2026-12-21): "the stock market should start being built and should have the usual stuff of careers, retail
investing for newbs somehow either with a broker or something, hedge funds, corruption, etc and fitting everything into what
we have." (2026-12-20): "people should really have freedom to do a lot… We need more connections around the game… Even for
some coins corruption is fine" — with risk.

New feature `finance` (`features/finance/` → `ctx.finance`). Nothing rewritten in careers: the roles are registered from this
folder the way `features/corporate/roles.js` registers `corp` (rows put into careers' `ROLES`, `SWITCH.<role>` mirrored into
careers' switches, the uniforms into clothes' `PIECES`). Pay through careers' `payCareer` (CAREER_DAY 500 for ALL careers).
Played on careers' `INDOOR[<role>]` runners, staged in a room by `stage.js` (room-agnostic: a person walks up, sits, talks; a
DRAWN sheet beside the talk: the order ticket, the tape, the company's books, the pattern chart).

Siblings: `ci/tunnel` (A, `ctx.manhattan`), `ci/wallst` (B, `ctx.wallst.room(id)` + spots — the exchange, the brokerage, the
fund's floor, the regulator), `ci/stocks` (C, `ctx.stocks`). Everything of theirs is read GUARDED (`ctx.stocks?.…`,
`ctx.wallst?.…`) with a fallback, so each landing works before / without them.

## 1. The roles (five ladders, all PLAYED, never picked from a list)

| role | where (stand-in → B's room) | ranks | a shift is… |
|---|---|---|---|
| 📞 `broker` — the retail desk | the bank lobby's corner desk → B's brokerage | Trainee · Broker · Senior broker · Branch manager · Partner | 3 clients walk up and sit (the nervous first-timer, the know-it-all, Bubbe with a tin, the young couple, the retiree): she LISTENS (what they say they want vs what they need — one line each), fills the ORDER TICKET (a drawn sheet: which, how much, a stop) — suiting the order to the person. Paid a small commission (the careers pay band). Crooked: CHURN (trade them in and out for commissions) / FRONT-RUN a big order. |
| 📣 `trader` — the floor | the bank lobby → B's exchange floor | Runner · Clerk · Trader · Specialist · Head of the floor | THE TAPE: a drawn ticker with the price moving (C's real quote, else the fallback tape); the desk calls an order ("buy 300 Feldstein under 41"), she SHOUTS it (a timing ring like the nurse's) when the price is in the band — early / late / wrong side = okay / bad. The closing bell ends the shift. |
| 🔍 `analyst` — research | a desk + a site visit | Junior analyst · Analyst · Senior analyst · Head of research · Partner | Pick a company the game really has (`ctx.corp` — Gold Star, Nebech, Shtark, Feldstein, Kumquat…): read its REAL books (`ctx.corp.books / history`) on a drawn sheet, ask its person one question, write BUY / HOLD / SELL. Kept in `S.calls`; checked against the real tape a few played days later (`judge`): right = service points + the boss's line, wrong = the boss's other line. |
| 🏦 `fund` — the hedge fund | B's fund floor (stand-in: the bank) | Junior · Associate · Portfolio manager · Partner · Founder | NPC clients' money only (`S.fund`: a book of NPC investors with names, the fund's NAV from her picks on the tape). The boss who wants "alpha", the morning meeting, the QUARTERLY LETTER (three lines she picks: honest / spin / a lie), REDEMPTIONS when she loses (an NPC asks for his money back — on the next Monday), from Partner on she RUNS IT (her name on the door). Pay is still the careers band (the fund's NAV is NPC paper, never her wallet). |
| 🕵️ `regulator` — the parody agency | B's regulator office (stand-in: City Hall's / the bank) | Clerk · Investigator · Senior investigator · Chief of enforcement · Commissioner | THE PATTERN: a drawn tape of trades (NPC cases: a trader who bought the day before the news, a rumour then a sell, a broker's churned client), she TAPS the suspicious rows; then the knock on the door (the suspect talks; she picks what to say: subpoena / let it go / the envelope he offers — the crooked regulator). Her cases are NPC cases (never another player). |

Ways in (rule 14: the world says no — a person, a price, a licence): the broker's LICENCE is played (a mock client at the
desk, the examiner watching: suit the order to her — `EXAMS.finLicence`; a fee, once a real day); the trader needs a floor
badge (a price at the exchange's desk, or — the crooked road — a borrowed badge that can be caught); the analyst is hired
from an interview of three questions about a real company's books; the fund takes a broker / trader / analyst of rank ≥ 3
(said by the fund's boss) or someone who buys in (a big price); the regulator is hired by an exam (a played pattern).

## 2. The crooked side (rule 5 › Corruption may pay — every coin)

ONE risk ledger in `rules.js` (pure, Node test `financerules`): `heat(play)` grows per take, fades a point a played day;
`odds(heat)`; found = a clawback ≥ max(min, claw × all she took through that play in 30 days) + the play's consequence.
Every take is sized against an honest hour (≤ the careers band of one shift), limited by the world (a tip comes ONCE; a
client stops answering; the fund's marks run out) and said by a person. The sim runs 20,000 takes per play: greedy = a loss,
careful = "some", never a faucet.

| play | where it is OFFERED (inside real play) | who notices | when found |
|---|---|---|---|
| INSIDER TRADING | she saw it first: Gold Star's file (corp rung ≥ 2 / CEO), the mayor's advisor's paving brief (`careers:contract`), a drawer in a neighbour's house (`secrets`), Kumquat's lab prototype (`ctx.campus`), a raid / a robbery she was at — C's `know(t, why)` marks it; a broker / fund / trader shift then offers "📈 Buy before it's out" | the regulator's pattern check on `trades()` | subpoena letter → INSIDER TRADING in court, clawback, banned from the floor |
| THE PUMP | from trader rank 2: a rumour through the Shmooze / KVETCH radio / the group chat, then she sells into it | the Shmooze finds who started it | MARKET MANIPULATION, page one, react `crooked` |
| FRONT-RUNNING | the broker's desk: a client's big order — buy hers first | the branch's compliance lady (Mrs. Tsivia) | strike 3 (fired), SECURITIES FRAUD |
| CHURNING | the broker's desk: a quiet client — trade his account for commissions | his daughter calls | clawback to the client, strike 2 |
| COOKED BOOKS | a CEO's earnings day (corporate's `cook` play): she can also trade on it | the audit (corporate's own) + the regulator | SECURITIES FRAUD on top of corporate's charge |
| THE PONZI | from fund rank 4: "pay the old marks with the new marks' money" (NPC marks only — never a tzedakah, a shul / yeshiva fund or a child's account) | it ALWAYS ends: the redemptions outrun the new money (seeded) | the doors chained with the marks outside, SECURITIES FRAUD, everything clawed back + a fine; how bad = when she stops |
| THE FAMILY'S WASH | a member (`ctx.careers.family.member()`) with HOT money (`ctx.rob.hot`) at the fund: run it through as "an investor" for a cut | the Bureau | RACKETEERING (CARTOON) + the hot money seized |
| THE ENVELOPE | the regulator role: the suspect slides one across (take it = coins; the next case's boss reads it) — and, the other way, a crooked investigator she can pay off when she's the one being read (can itself go wrong) | Internal review | BRIBERY (careers'), fired |

Consequences beyond coins: a SUBPOENA letter (mailbox, no pop-up), her tape read out in court (law's `addCharge`-style
registration on boot: INSIDER TRADING, MARKET MANIPULATION, SECURITIES FRAUD with cartoon lines), clawbacks, a ban from the
floor (`S.ban` — the guard at the exchange says it), the licence gone, page one of the Shmooze (react's `CHAT_EXTRA`), react
`crooked`.

## 3. Connections (small guarded emits / reads on others' documented hooks)

- the mayor's paving contract → `careers:contract` (already emitted) → Feldstein: the advisor knows first (`know`).
- a raid / a found ring / a robbery → `rob:job`, `secrets` finds → the cop / the thief knows first.
- the reporter's scoop → she can sit on it (one row in the reporter's shift through careers' `calls` of `reporter`? — no:
  an `addWork`-style hook if the reporter has one; else only the Shmooze read).
- a CEO's real quarter = her own earnings day (`corp:books`, `corp:caught` → a move).
- the guru's "Kvell Your Portfolio" seminar (a line in guru's seminar through a hook if one exists; else a flyer prop).
- the regulator's cases come from REAL tapes: her own trades (`ctx.stocks.trades()`) + NPC cases.

## 4. Landings (each behind `data.js › SWITCH.<piece>`)

1. the broker's desk + the licence (the stand-in room, the clients, the ticket, commissions) — `finance1`
2. the analyst + the trader (the tape, the shout, the call kept and judged) — `finance2`
3. the fund's ladder (NPC investors, the letter, redemptions, running it) — `finance3`
4. the regulator (the pattern, the knock, NPC cases) — `finance4`
5. the crooked side + court + the sim — `financerules`, `finance5`
6. the connections — `finance6`

Lines: parody names only (the agency's name is ONE string in `data.js › NAMES`, agreed with B/C); in-game coins only, the
characters say it's not advice; NPC clients / marks / cases only; no child, nothing holy, no charity fund; cartoon; no
politics; made-up paperwork; Shabbos / Yom Tov shut; Dina's mode nothing; no new pop-ups; real-coin wagers behind
`ctx.adult` as C does.

## 5. Decisions (my recommendation first)

1. **Five roles, not one ladder** (recommended): each job is its own careers row (MAX_ROLES 3 still holds) — a broker can
   stay a broker. Alternative: one `fin` ladder broker → trader → analyst → fund → founder (fewer rows, less freedom).
2. **The regulator is a careers role too** (recommended), with the same cap; its envelope is the crooked side's ONE way to
   be paid off.
3. **Stand-in room until B's rooms land: the bank lobby's free left corner** (a code-built desk + chair) for broker / fund /
   analyst; the trader + regulator use the same stand-in with their own sheet. When `ctx.wallst.room(id)` exists, the desk
   moves there (one line in `rooms.js`).

## Contract I build against (C's file wins when it lands)

`ctx.stocks` { tickers() → [{ t, co, name }], quote(t) → price, buy(t, n) / sell(t, n) → { ok, price, fee }, move(t, pct,
why), know(t, why) (marks inside knowledge for the regulator), trades() → [{ t, n, price, at, knew? }], events
`stocks:trade` / `stocks:move` }. Fallback (`tape.js`): a seeded tape per ticker per played day from `ctx.corp.history`
(no wallet, no buying — the careers work only needs prices).

## Status (2026-12-21) — all six landings on `main`, every switch ON

1. the broker's desk + the played licence — `finance1` · 2. the trader + the analyst — `finance2` · 3. the fund — `finance3` ·
4. the regulator — `finance4` · 5. the crooked side + the three court charges + the sim — `finance5`, `financerules` ·
6. the connections — `finance6`. The desks stand in ci/wallst's rooms when Gelt Street is on (`financerooms`), else in the
bank lobby. Names are ci/wallst's (Nickel & Dime Brokerage, Chutzpah Capital, the Fairness Commission).

### 📜 THE COMMISSION AS A SERVICE (2026-12-21, for ci/ipo) — LANDED
`commission.js` → `ctx.finance.commission = { name, boss, charges, room(), open(), file(def) → off(), case(def) → { charges }, banned(ticker?) }`.
`file({ id, label, when?, run(rt, g) })` adds a row at THE FILING WINDOW (one "📜 The filing window" row at Gittel's desk — or
the bank stand-in — while any when() is true; Gittel asks which; g = { who, o, say, choose }; run → true stays). `case({ charge,
ticker, why?, page?, ban?: { days, line } })`: law's charge on file, the subpoena in 📱, react's deed, page one for a week
(`SAVE.cm.page`), the listing ban recorded (`SAVE.cm.bans`; ci/ipo decides what it bars), `finance:case`. No money moves here.
Test `financecommission`. Item 5 below is DONE.

### 🪧 THE DESK READS FROM THE DOOR (2026-12-21) — LANDED
Every finance desk has a two-faced placard on a brass pole at its door-side corner, turned to the door (`stage.js › deskSign`:
"INVESTMENT DESK · Mr. Feivish", "THE FUND'S DESK · Chutzpah Capital", "INVESTIGATIONS · Inspector Gittel · the filing
window"); the host faces the door. Pictures retaken (no toast over the sheet): `3d/docs/qa/finance-l1-desk`, `-l3-fund`, `-l4-case`
(both shapes), `finance-rooms-*-door-844x390.png`, the upright fund floor `finance-rooms-fundfloor-390x844.png`. finance6 now
expects ci/stocks' news-over-two-days (part of the +4 % at the bell, the rest later). Item 2 below is DONE.

### 📞 LANDING 7: THE BOILER ROOM (2026-12-21) — LANDED (roadmap 77 B)
At any finance desk with the broker job: "📞 The phones in the back (Shtick & Sons Securities)" = a broker shift as Mr. Shtick's
morning (speech, chant, Tuvia's ⚡ Shvitz can via `ctx.buzz.take("shvitz")` — her choice, buzz's own crash), three cold calls to
NPC marks (`BOILER.marks`, want safe / rich / lonely) pushing GLTZ (a made-up junk ticker, NOT on ctx.stocks): honest fits safe +
lonely, the push fits rich (lonely too with ⚡ in her), the lie always sells = crooked play `boiler` (pay 40, heat 4, base 0.12,
found "wire": Tuvia + the Commission's van, SECURITIES FRAUD). The bell (a tone + a brass bell on her desk), the CALL SHEET with
THE BOARD (4 NPC rivals seeded by the shift; ties go to them) → top = the bonus envelope 40 via `payCareer` (thin past the day)
+ `finance:bonus`; ≥ 2 sales → the Gevaldik Grill dinner (120, a sink) + `finance:party`. Sim (`financerules`): boiler greedy
−13,367/yr, weekly +336, careful +572 (15/take, found 12 %). Test `finance7`; picture `3d/docs/qa/finance-l7-phones-844x390.png`.
Still open: a real ROOM for it — asked ci/wallst (addRoomHook in the brokerage's back, or a room of its own); today it stages at
the finance desk wherever that is. The fund's good-year bonus (item 4) not done yet.

### 🛣️ ci/tunnel's toll pass (2026-12-21) — LANDED
After a boiler shift Tuvia offers his cousin's Easy-Peasy (`ctx.manhattan.pass.give("borrowed")` — ci/tunnel decides when it's
reported); a broker of rank 3 gets the firm's OWN pass from Mr. Feivish once (`give("own")`, still bills by mail; `SAVE.n.firmPass`).
Event `finance:pass` { kind, from }. Test in `finance7`. Item 6 below is DONE.

### 🎁 + 💼 + 🗂️ (2026-12-21) — LANDED: the fund's good quarter, the way back past the ban, the contract-limited brief
- **The fund's bonus**: an HONEST quarterly letter when the NAV rose ≥ 3 % since the LAST letter (`SAVE.fund.qn`) → Mr. Kessler's
  envelope, min(60, gain × 600) through `payCareer` (thin past the day), `finance:bonus` { n, from: "fund", gain }. A lying letter,
  a flat or falling quarter: nothing. (The NAV is ci/stocks' real tape — it falls as well as rises.) Test in `finance3`.
- **The floor ban's crooked way back**: banned at the desk → Reb Feivel Lichtig, Esq. "has a word" (`CROOK.lawyer`: 150, +60 each
  try; odds 0.55 − 0.1 a try): works = the ban lifted; fails = the ban +7 days + BRIBERY on file. A sink with a gamble. `finance5`.
- **The advisor's brief is world-limited**: the city has a contract coming on about one real day in three (seeded, `LINKS.brief.odds`);
  no contract = nothing to brief. (No counter: a contract can only be heard first once.) `finance6`.
- **The sim after ci/limits + the fairer tape**: `financerules` re-run on main after both landed — every play greedy loses,
  careful "some" (boiler −13,367 / +572; churn −9,592 / +524; insider −21,053 / +545 …). Items 1 + 4 below are DONE.

### HANDED OVER AGAIN (2026-12-21, part 2 — the open list is DONE)
Everything in the earlier hand-over list below is landed (each has its own section above). What's still for the next session:
- **ci/ipo** uses `ctx.finance.commission` (file / case / banned / open / room). Its listing ban's crooked way back
  (a "compliance consultant") is ci/ipo's to add as a filing row — finance only records + says the ban. Add fields additively.
- **ci/highlife** hooks the events `finance:bonus` { n, from: "boiler" | "fund", … }, `finance:party` { cost }, `finance:pass`.
  Build nothing there from here. `finance:founder` (reaching Founder at the fund) was never emitted: careers promotes
  inside its engine — emit it from a `careers:rank`-style event if ci/highlife wants it.
- **The boiler room on Gelt Street** goes live the moment ci/wallst's `boiler` room is on main (`financerooms` then runs its step
  instead of skipping — check it once then).
- **Later ideas (not started):** the reporter's scoop she can sit on (`careers:news` → a delayed `ctx.stocks.move` + a `know` mark,
  like `links.js` › brief); COOKED BOOKS before an earnings day (needs a one-line `corp:crook` event in ci/corporate's file);
  the cop / thief knowing first (needs a delayed move in ci/stocks).
- Pictures: `3d/docs/qa/finance-*.png` (l1–l4, l7 phones, rooms + their door views, the upright fund floor, the boiler room).

### 📞 The boiler shift in ci/wallst's OWN room (2026-12-21) — LANDED (live once ci/wallst's `boiler` room is on main)
`index.js › boilerDesk` + `ctx.wallst.addDesk("boiler", { id: "finBoilerPhone", spot: "desk" })`: "📞 Grab a phone (Shtick & Sons)" —
Mr. Shtick (the room's `rt.byId.shtick`) turns away someone without a broker licence (→ the investment desk), else the SAME boiler
shift, seated at wallst's `spots("boiler").desk`, ringing the room's bell (`ctx.wallst.boiler.ring`) and writing its sales board
(`ctx.wallst.boiler.board`). careers' placeOk counts the room as work. The bank-desk version stays. Test step in `financerooms`
(skips until the room exists); picture `3d/docs/qa/finance-rooms-boiler-844x390.png` (taken on a merge with ci/wallst).

### HANDED OVER (2026-12-21, context full) — the coordinator's open asks for the next ci/finance session
Done since the status above: the exams have no once-a-day lock any more (each try costs its fee; after two flops in one hour
the person says "sleep on it": `index.js › flopped / flop`, `SAVE.fl`); "stock-market fraud" is already in the store note.
Still owed, in the coordinator's order (messages of 2026-12-21 06:17–06:26):
1. **No hard limits** (golden rule 14 › No hard limits either): ci/limits is turning careers' 500-a-day wall into thinning
   overtime — after its landing re-run `financerules` (takes are paid through `payCareer`). The 7-day floor ban needs its
   crooked way back in (a lawyer / a favour at the desk, said by a person, that can go wrong). The advisor brief's "once a
   real day" (`links.js`) should become world-limited (the mayor only briefs when there IS a contract).
2. **The desk reads from the door** (a sign on it, the host facing the room) + retake l3/l4 + an UPRIGHT fund-floor picture.
3. **Landing 7 — THE BOILER ROOM** (roadmap 77 B): cold calls to NPC marks pushing a junk ticker (pick the line that fits the
   mark, the bell, the board), the chant, the boss's speech, the bonus envelope, `ctx.buzz`'s made-up pills on the floor
   (existing effects), the after-work party, the way down (the Commission's van, a colleague with a wire). Culture parody
   only — no real man / film / lines, nothing sexual even by suggestion, NPC marks only. Room: ask ci/wallst
   (session_01U7J5HfqDaioKm2Z3UEgnJ2) for a key / `addRoomHook`.
4. **A fairer tape**: ci/stocks rebalanced so honest investing can win on average — re-run `financerules`; let the fund pay
   a real bonus on a good year; emit `finance:bonus` / `finance:founder` (seams for ci/highlife, build nothing there).
5. **ci/ipo hook** (session_01U7J5HgXGN5dj5p2H5WdriN): agree a small additive `ctx.finance.commission.{ file(def), case(def) }`
   (the listing's filing desk / audit at the Fairness Commission, Inspector Gittel; the owner's illegal moves → our charges).
6. **ci/tunnel's hook**: `ctx.manhattan.pass.give("own" | "borrowed")` — e.g. a broker's perk / a crooked borrowed pass.
7. Gate nothing on `ctx.adult` (done in the notes).

### What's left from the original plan
- The reporter's scoop she can sit on (`careers:news` → a delayed `ctx.stocks.move` + a `know` mark, like `links.js` › brief).
- The cop / the thief knows first: ci/stocks moves at the event itself (no edge to sit on) — would need a delayed move there.
- COOKED BOOKS before an earnings day: corporate's `cook` take emits nothing when not found; a `corp:crook` event there
  (one line, ci/corporate's file) would let `links.js` mark `know` and offer the trade.
- `store/RESUBMIT_18PLUS.md`: "stock-market fraud" in the CONTENT crime list — asked the coordinator who edits it.
- Pictures: `3d/docs/qa/finance-*.png` (the tape, the books, the ticket, the fund's sheet, the case file, the rooms).
