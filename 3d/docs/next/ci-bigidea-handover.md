# 📐 ci/bigidea — hand-over (roadmap 88, part A)

The plan + the owner's words: `ci-bigidea.md`. How it works and how to add a row: ARCHITECTURE › The big idea.

## Where it stands
- **Step 1, 2026-12-22 (landed by the coordinator from `ci/bigidea`):** the contract (`ideas.js`), the data, the sentence screen, fights and answers, the towns' numbers with
  second effects, size 1–5 and who notices (street, paper, radio, chat, a picket line), the shareable row + `replay`. Sentences that need a building are left out until `ctx.works.raise` exists
  (`I.needsWorks`, `E.works()`).
- **Step 2, next — a fresh session takes it from here** (below: "Step 2, where to plug in").
- **Step 3 — building** with ci/works (they add lots with `addWhere`, we call `ctx.works.raise(idea, lot)` / `remove(id)`), no permit end to end.
- **Step 4 — other people's ideas** she fights with the same blocks.

## Decided
- A beat = 3 to 30 minutes of play while people fight over it (by size, `PACE`), 15 once it stands (a morning / an evening).
- The odds are real plays of the idea: once with nobody answering, once with a reasonable player (one answer a beat, 600 coins). Shown as "leave it to them" / "fight for it".
- Children and Ima: talk or meet halfway only (menu, `act()`, `cleanRow`).
- How hard a big idea is comes from the idea alone; who she is makes it LOUDER, not harder.
- "By order of the mayor" from somebody who isn't the mayor is allowed: it's forged, starts weaker, and may be found out.
- "Close" and "tear down" only take things we made up (the cart with the rude sign), never another feature's shop, never a player's.
- A shop of hers pays 1/240 of what she put in each calm beat (close to a house's yield); other people's money never pays her.

## Unsure of
- Nothing can fall before beat 4, and a beat of a fight lasts longer the bigger the idea is (`ideas.js › PACE`: 3 minutes of play for a small one, 25–30 for size 4–5 = about 2 hours at least). Ima texts her when the first fight comes and when she is losing. A coaster on her own money: left alone 11 %, fought for 73 %.
- `person().act` (stop, point, photo…) is decided but nobody plays it: it needs a hook into the crowds (homes / foot / life).
- Row votes (`c`) have no screen yet: other players' answers (back, fight) wait for the relay registry of ci/works.
- A funded or opened shop can't be seen in the street yet (step 2: a FOR LEASE front could carry its sign).
- Fighting for an idea may be too easy for a nobody (freezing the rents by a forged order: 83 %).
- The first cards for DO are sorted by what people care about most; the coordinator would like them grouped by where + who she is.

## Step 2, where to plug in (looked up, nothing wired yet)
`ctx.bigidea.town(id)` = the numbers, −100 … 100, `{}` = as always (also when switched off). Keep every effect in a small band and say the reason
on the thing itself (a price tag, a sign, a person). Run `scripts/money-benchmark.mjs` before and after: no number may become a faucet.
- **Shop prices** (`food`): `garage/buy.js` line ~46 already subtracts `ctx.perks.discount(price)` at the till; a town's price needs a sibling there
  that can also go UP, and the shop cards must show the same number.
- **Rents** (`rents`): `realestate` keeps hers in `S.rent[id]` (`ctx.realestate`'s `rentPile / collectRent / quote`; find the one place a day's rent is worked out). She may own the houses: a raise she orders herself must stay
  in the band and cost her tenants' patience.
- **Elections**: `careers/govern.js › record(town)` → `{ endorse, against }`, read by `election.js` line ~111. Trust + fun + rents belong there.
- **Protests**: done (`ties.js` wraps `TOPIC_HOOK.mayor / byId`).
- **Court**: `FIGHTS.lawsuit.court`, and `RISKS[].tie` arrives as `bigidea:event { ev: { t: "risk", tie } }`: forgery (a charge: `ctx.law.addCharge` at
  boot as `cameras/index.js` does) · owes (the family: `ctx.careers.family`; or a favour: `react`) · asked · nephew · fickle · mood · bill · stuck · line. None does anything outside bigidea yet.
- **Scandal**: a forged order found out → `ctx.power.scandal({ head, size })`. **Stocks**: `ctx.stocks.move(ticker, pct, why)` for size 5 only.
- **People stopping, pointing, taking a picture**: `notice.js › person(run, world, at, k)` gives `{ say, act, side, who }`; `act` = stop · point · photo · argue ·
  sign · look · pass. Needs a hook into the crowds (`homes`, `life`, `streets`) and a place to look at (`ctx.works.state(id).box` for a building).
- **✋ ways in**: the mayor's desk (`open({ how: "order" })`), a FOR LEASE front (`open({ do: "open", where })`), an empty lot (`open({ where: "coney:extra" })`).
- **The relay** (`server/ideas.mjs`, ci/works, OFF): `engine.js › rowOf(run)` gives the row; her client sends `b` and the whole `a`; other players' yes / no come back as `c`,
  which `beatRun` already counts. Missing here: sending it, showing other players' ideas, a yes / no on them, one letter a day about what happened.
  `ctx.works.paper(id, on)` doesn't exist yet; the engine calls it only when it does.

## Tests + tools
`bigidearules` (Node, ~20 s: every sentence, the row, the odds, who notices) · `bigidea` (played; `--shots`) · `node scripts/bigidea-read.mjs 50 [seed] [mayor's town]`:
read it after every row you add. `ctx.bigidea.debug.E.FORCE = { world, roll }` in tests. Keep `TUNE.earnest` (the coordinator: a coaster 11 → 73 % is right).
Rows are coming from ci/animals (a petting zoo, goats instead of lawnmowers, "ban roosters", Farmer Yankel as an interest) and later ci/ruckus (the fear way).
