# ci/power — 🎩 wealth becomes power (roadmap 58)

## Plan (≤ 15 lines)
1. ONE standing, pure (`features/power/rules.js` › `standing(f)`): weight W = net worth/1000 (≤ 50) + lifetime spend/2000 (≤ 25) + homes×4 (≤ 16) + her shops×4 (≤ 12) + cars (≤ 6) + played days×0.4 (≤ 12) − a warrant 15 − a scandal (≤ 30, fades over 10 played days) − collections 10 − net below 0. Rungs: Nobody 0 · A Regular 10 · A Somebody 25 · A Macher 45 · A Big Macher 70 · A Gantzer Macher 100. `top` = the two parts that move it most (the credit score's way). Never a bar; 📱 one row.
2. Facts read from what exists: `ctx.bank.worth()` (net) · `ctx.realestate.owned()` · `ctx.playershops.mine()` · owned skins · law's warrants · bank facts (collections). Spend = her wallet's spends − bank deposits − casino / lottery stakes (own counter).
3. LANDING 1 — connections: rung 1 the bar's "the usual" · rung 2 Captain Ostrow (law/cops.js › notice: a 2nd petty strike → one more warning, 2 a real week, never a chase / warrant / court) · rung 3 the mayors take her calls (📱 Contacts › the Mayor's office, ONE favour a real week: a permit waved through, a camera ticket "lost" (≤ 150 owed, never a summons), a ribbon she cuts + the town's welcome line names her that day) · the hotel desk's "the usual" · rung 4 people greet her by name on the street + Sal's first look · rung 5 the maître d' holds a table. All `ctx.connect` rows (lines, never coins).
4. LANDING 2 — her name on things: 7 places (a bench on Ocean Pkwy 1,500 · the bowling league 4,000 · Carpool Lane Shul's kiddush room 8,000 · Young Israel's simcha hall 10,000 · the yeshiva's dormitory 18,000 · each hospital's wing 30,000). A pure sink; one sponsor a place; held 14–60 real days then outbid at 1.5×; the hospital wings are FOREVER. A bronze plaque on a brick plinth by each door; ✋ → the dedication card (a live drawn plaque, `accounts/rules.js` › `checkText`), the dinner, misspelt for a real day. 🚩 report.
5. Server-wide: `server/plaques.mjs` on `ci/power-server` ONLY; the client probes `/plaques/config`, local on 404. Friends: room notes.
6. LANDING 3 if budget remains; else stop after 2 and say so.

## What a player can do, per rung (the numbers — every one in `features/power/data.js`)
| rung | name | weight | opens |
|---|---|---|---|
| 0 | Nobody | 0 | (everything the game had before — nothing is locked) |
| 1 | A Regular | 10 | the bartender at the Thirsty Scholar pours "the usual" |
| 2 | A Somebody | 25 | Captain Ostrow: a second petty strike is one more warning, 2 a real week |
| 3 | A Macher | 45 | 📞 the Mayor's office: 1 favour a real week (permit / a camera ticket ≤ 150 lost / a ribbon she cuts) · the TKA desk's "the usual" |
| 4 | A Big Macher | 70 | hellos by name on the street (every 70–140 s on foot, the nearest townsperson ≤ 9 m) · Sal shows her a car first |
| 5 | A Gantzer Macher | 100 | the bartender holds her table (money alone tops out at 75 — the top needs homes / shops / days) |

Sponsorship is open to anyone who can pay (the price is the gate, not the rung).

## Hooks touched (file:line on ci/power)
- `3d/js/features/law/cops.js` › `notice` (~763): asks `ctx.power.pass(charge)` before a 2nd PETTY strike becomes a chase / call-in (never amount ≥ 1, never with a call-in out)
- `3d/js/features/cameras/index.js` › `ctx.cameras.lose(id, max)` (~512): waives a not-yet-summons ticket's bills, ≤ max
- `3d/js/features/cityhall/permits.js` › `wavePermit()` (~36) + `ctx.cityhall.permits.wave`; `cityhall/index.js` › `ctx.cityhall.cutRibbon(o)`; `cityhall/ribbon.js` › `startRibbon(at, { hers })` + `help()` (the mayor hands HER the scissors, waits 45 s) + the snip event's `hers`; `cityhall/data.js` › `RIBBON_HELP.hers*`
- `3d/js/features/community/calls.js` (~210): contacts take an optional `when()` (the Mayor's office from rung 3)
- `3d/js/features/town/index.js` (~515): the welcome sign's small line asks `ctx.power.welcome(town)`
- `3d/js/features/accounts/rules.js`: ONE new exported helper `checkText(text, max = 32)` (+ `tidyText`, `TEXT_MAX`, two `WHY` lines) — the SAME blocklists as `check()` (factored into `lists()`), spaces and ' . - & , allowed
- `ctx.connect.add` rows: powerUsual (bar), powerCaptain (police), powerDesk (hotelLobby), powerSal (greet:sal), powerTable (bar)

## The loop proof (golden rule 5)
`scripts/tests3d/powerrules.js`: 20,000 random power actions (sponsor, outbid, the mayor, the captain, reports) — coins
never rise because of power (a sponsorship is a pure sink; an outbid sponsor gets nothing back; nothing in the tables has a
coins / reward / refund field). The one money-ish favour, a lost camera ticket, only cancels a debt she ran up herself,
≤ 150 and once a real week (rolling). The standing carries no currency field.

## Multiplayer (golden rule 11)
Her plaques in the town she's in → room notes `pq:<place>` (≤ 1 per plaque per 25 min; a friend's note is re-checked by
`checkText` before it's drawn); her ribbon → `rb:<town>` once (friends see "ribbon cut today by …" on the welcome sign).
Standing / favours / the captain are her own. Everyone (not just friends) needs the server below.

## The server (branch `ci/power-server` — NOT on main, NOT deployed)
Adds (additive, backwards-compatible, beside `/shops/*` on the global Board object):
- `server/plaques.mjs` — ONE table `plaques (id, town, text, owner, at, price, reports, prev, textAt)` (7 rows max today)
- `GET /plaques/config` → `{ v, cfg: { places, perAccount, reportsToReplace, max } }` (or `{ off: 1 }` when the kill switch is off)
- `GET /plaques/list?town=midwood|lakewood[&pid=]` → `{ list: [{ id, text, at, price, o (owner's username), mine }] }`
- `POST /plaques/claim {pid, sec, id, text, price}` → the text through `accounts/rules.js › checkText` (the username lists;
  a refusal returns the filter's own WHY line as `w`), the GAME's own rules (`power/rules.js › quote`: held / forever /
  1.5× outbid), price ≥ the quote, ≤ 3 places an account
- `POST /plaques/release {id}` (within 60 s — the coins didn't move: the previous record comes back)
- `POST /plaques/text {id, text}` (owner only, the filter again, once per 20 h)
- `POST /plaques/report {id}` (3 different accounts → `A Friend, Knish4821`-style generated name, like a reported username)
- account deleted → her plaques keep the place, the name becomes the generated one
- limits: one write per 600 ms per account AND 200 ms per IP; auth = an account with a username (the same secret hash as /shops/*)
- kill switch `world.mjs › WORLD.plaques` (set to 1 on that branch)
- `mp-worker.js` routes `/plaques/*` to the Board; `local-relay.js` mirrors it (+ `/plaques/_clock`, `PLAQUES_OFF`, `PLAQUES_CFG`)
- test: `node server/test-plaques.mjs` (25 checks, all pass) — and test-accounts / test-shops / test-homes still pass
**How to deploy (when the owner says yes):** merge `ci/power-server` into `main` (after `ci/power` is on main), then the
usual relay deploy from the head of `main` ("Deploy Shared Road worker" workflow), reading production's `/world/config`
before and after (every flag still on + `plaques: 1`), then `node server/test-plaques.mjs` style checks against
production (`GET /plaques/config` answers). No client change needed: the game probes `/plaques/config` and starts using it.

## Ready What's New notes (not in notes.js — the coordinator adds them when the switch flips)
- `{ id: "power", date: "<flip day>", kind: "big", emoji: "🎩", title: "Be somebody in town", text: "Own homes, run shops, spend around town — and people notice. The mayor takes your calls. The captain lets one go." }`
- `{ id: "plaques", date: "<flip day>", kind: "big", emoji: "🏷️", title: "Your name on the building", text: "Sponsor a bench, the bowling league, a simcha hall or a hospital wing. There's a dinner. The plaque is spelt wrong. Once." }`

## Left / dropped
- LANDING 3 (corruption: a "donation" for zoning / a board seat / a contract with a real chance of the paper, I.A. or a
  hearing in 2B; the PRIVATE JET at JFK with upkeep, flying on her clock through `ctx.abroad`; the driver) — NOT built:
  stopped after landing 2. `ctx.power.scandal()` + the standing's scandal part are ready for it.
- The Little League: no ball field in either town — the bowling league stands in.
- "A few ask her for favours back" (a capped errand through features/earn): dropped — no existing earn hook fits without a new job.
- The dinner is a dialogue + the drawn journal page at the plaque, not a banquet room.
